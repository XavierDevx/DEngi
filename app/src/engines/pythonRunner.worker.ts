/// <reference lib="webworker" />

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  loadPackage: (packages: string | string[]) => Promise<void>;
  globals: {
    set: (key: string, value: unknown) => void;
    delete: (key: string) => void;
  };
}

interface WorkerRequest {
  id: number;
  tipo?: 'casos' | 'pandas_check';
  cdnUrl: string;
  codigo?: string;
  funcion?: string;
  casos?: Array<{ args: unknown[]; esperado: unknown }>;
  librerias?: string[];
}

let pyodidePromise: Promise<PyodideInstance> | null = null;
const loadedPackages = new Set<string>();

async function ensurePyodide(cdnUrl: string): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      const moduleUrl = `${cdnUrl}pyodide.mjs`;
      const mod = (await import(/* @vite-ignore */ moduleUrl)) as {
        loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInstance>;
      };
      return mod.loadPyodide({ indexURL: cdnUrl });
    })();
  }
  return pyodidePromise;
}

const HARNESS_PY = `
import json
import traceback

def _dengi_run(codigo_str, nombre_funcion, casos_json):
    casos = json.loads(casos_json)
    ns = {}
    try:
        compiled = compile(codigo_str, "<usuario>", "exec")
        exec(compiled, ns)
    except SyntaxError as exc:
        linea = f" (línea {exc.lineno})" if exc.lineno else ""
        msg = f"SyntaxError{linea}: {exc.msg}"
        return json.dumps([{"ok": False, "error": msg} for _ in casos])
    except Exception as exc:
        msg = f"{type(exc).__name__}: {exc}"
        return json.dumps([{"ok": False, "error": msg} for _ in casos])

    fn = ns.get(nombre_funcion)
    if not callable(fn):
        msg = f"NameError: no se encontró la función '{nombre_funcion}'"
        return json.dumps([{"ok": False, "error": msg} for _ in casos])

    resultados = []
    for caso in casos:
        args = caso["args"]
        esperado = caso["esperado"]
        try:
            obtenido = fn(*args)
            ok = bool(obtenido == esperado)
            resultados.append({
                "ok": ok,
                "obtenido": obtenido,
                "esperado": esperado,
            })
        except Exception as exc:
            tb = traceback.extract_tb(exc.__traceback__)
            user_frames = [f for f in tb if f.filename == "<usuario>"]
            linea = f" (línea {user_frames[-1].lineno})" if user_frames else ""
            resultados.append({
                "ok": False,
                "esperado": esperado,
                "error": f"{type(exc).__name__}{linea}: {exc}",
            })
    return json.dumps(resultados, default=str)
`;

let harnessReady = false;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  try {
    const pyodide = await ensurePyodide(req.cdnUrl);

    if (req.tipo === 'pandas_check') {
      const start = performance.now();
      await pyodide.loadPackage('pandas');
      loadedPackages.add('pandas');
      const loadMs = Math.round(performance.now() - start);
      const version = String(
        await pyodide.runPythonAsync('import pandas as pd; pd.__version__'),
      );
      self.postMessage({ id: req.id, pandas: { version, loadMs } });
      return;
    }

    if (req.librerias && req.librerias.length > 0) {
      const pendientes = req.librerias.filter((lib) => !loadedPackages.has(lib));
      if (pendientes.length > 0) {
        await pyodide.loadPackage(pendientes);
        for (const lib of pendientes) {
          loadedPackages.add(lib);
        }
      }
    }

    if (!harnessReady) {
      await pyodide.runPythonAsync(HARNESS_PY);
      harnessReady = true;
    }

    pyodide.globals.set('_dengi_code', req.codigo ?? '');
    pyodide.globals.set('_dengi_fn', req.funcion ?? '');
    pyodide.globals.set('_dengi_cases', JSON.stringify(req.casos ?? []));

    const rawJson = String(
      await pyodide.runPythonAsync('_dengi_run(_dengi_code, _dengi_fn, _dengi_cases)'),
    );

    pyodide.globals.delete('_dengi_code');
    pyodide.globals.delete('_dengi_fn');
    pyodide.globals.delete('_dengi_cases');

    const resultados = JSON.parse(rawJson);
    self.postMessage({ id: req.id, resultados });
  } catch (err) {
    const detalle = err instanceof Error ? err.message : String(err);
    self.postMessage({
      id: req.id,
      error: `Error en entorno Pyodide: ${detalle}`,
    });
  }
};
