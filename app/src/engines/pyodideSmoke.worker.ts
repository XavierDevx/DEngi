interface PyodideLike {
  runPythonAsync: (code: string) => Promise<unknown>;
}

interface PyodideModule {
  loadPyodide: (options: { indexURL: string }) => Promise<PyodideLike>;
}

interface WorkerRequest {
  id: number;
  cdnUrl: string;
  code: string;
}

let pyodideInstance: PyodideLike | null = null;
let firstInitMs = 0;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, cdnUrl, code } = event.data;
  try {
    let initMs = 0;
    if (!pyodideInstance) {
      const initStart = performance.now();
      const mod = (await import(/* @vite-ignore */ `${cdnUrl}pyodide.mjs`)) as PyodideModule;
      pyodideInstance = await mod.loadPyodide({ indexURL: cdnUrl });
      initMs = Math.round(performance.now() - initStart);
      firstInitMs = initMs;
    }

    const execStart = performance.now();
    const raw = await pyodideInstance.runPythonAsync(code);
    const execMs = Math.round(performance.now() - execStart);

    self.postMessage({
      id,
      ok: true,
      value: String(raw),
      initMs,
      execMs,
      firstInitMs,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    self.postMessage({
      id,
      ok: false,
      error: message,
    });
  }
};
