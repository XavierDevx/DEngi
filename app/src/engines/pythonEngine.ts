import type { CasoPruebaPython, EjercicioContenido } from '../content';
import { TIEMPO_MAX_PYTHON_MS } from '../domain';
import { PYODIDE_CDN_URL } from './pyodideSmoke';

export interface PythonWorkerLike {
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  addEventListener: (type: string, listener: (event: { data: unknown }) => void) => void;
  removeEventListener: (type: string, listener: (event: { data: unknown }) => void) => void;
  postMessage: (data: unknown) => void;
  terminate: () => void;
}

export interface ResultadoCaso {
  ok: boolean;
  obtenido?: unknown;
  esperado?: unknown;
  error?: string;
}

export interface OpcionesEjecucionPython {
  tiempoMaxMs: number;
  librerias?: string[];
  crearWorker?: () => PythonWorkerLike;
}

export interface ResultadoVerificacionPython {
  paso: boolean;
  pasoVisibles: boolean;
  pasoOcultos: boolean;
  visibles: ResultadoCaso[];
  ocultos: ResultadoCaso[];
  tiempoMs: number;
  mensaje: string;
}

interface WorkerResponse {
  id: number;
  resultados?: ResultadoCaso[];
  pandas?: { version: string; loadMs: number };
  error?: string;
}

const defaultFactory = (): PythonWorkerLike =>
  new Worker(new URL('./pythonRunner.worker.ts', import.meta.url), {
    type: 'module',
  }) as unknown as PythonWorkerLike;

const workerCache = new WeakMap<() => PythonWorkerLike, PythonWorkerLike>();
let nextRequestId = 1;

function obtenerWorker(factory: () => PythonWorkerLike): PythonWorkerLike {
  const existente = workerCache.get(factory);
  if (existente) {
    return existente;
  }
  const nuevo = factory();
  workerCache.set(factory, nuevo);
  return nuevo;
}

function destruirWorker(factory: () => PythonWorkerLike): void {
  const existente = workerCache.get(factory);
  if (existente) {
    existente.terminate();
    workerCache.delete(factory);
  }
}

export async function ejecutarCasos(
  codigo: string,
  funcion: string,
  casos: CasoPruebaPython[],
  opciones: OpcionesEjecucionPython = { tiempoMaxMs: TIEMPO_MAX_PYTHON_MS },
): Promise<ResultadoCaso[]> {
  const factory = opciones.crearWorker ?? defaultFactory;
  const worker = obtenerWorker(factory);
  const requestId = nextRequestId;
  nextRequestId += 1;

  return new Promise<ResultadoCaso[]>((resolve) => {
    let finalizado = false;

    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      clearTimeout(timer);
    };

    const onMessage = (event: { data: unknown }) => {
      const msg = event.data as WorkerResponse;
      if (!msg || msg.id !== requestId || finalizado) {
        return;
      }
      finalizado = true;
      cleanup();

      if (msg.error) {
        resolve(
          casos.map((c) => ({
            ok: false,
            esperado: c.esperado,
            error: msg.error,
          })),
        );
        return;
      }

      const lista = msg.resultados ?? [];
      resolve(
        casos.map((caso, idx) => {
          const r = lista[idx];
          if (!r) {
            return {
              ok: false,
              esperado: caso.esperado,
              error: 'No se recibió resultado para este caso.',
            };
          }
          return {
            ok: Boolean(r.ok),
            obtenido: r.obtenido,
            esperado: r.esperado !== undefined ? r.esperado : caso.esperado,
            error: r.error,
          };
        }),
      );
    };

    const timer = setTimeout(() => {
      if (finalizado) return;
      finalizado = true;
      worker.removeEventListener('message', onMessage);
      destruirWorker(factory);
      resolve(
        casos.map((c) => ({
          ok: false,
          esperado: c.esperado,
          error: `Tiempo máximo excedido (${opciones.tiempoMaxMs} ms, posible bucle infinito). El entorno Python se reinició.`,
        })),
      );
    }, opciones.tiempoMaxMs);

    worker.addEventListener('message', onMessage);
    worker.postMessage({
      id: requestId,
      tipo: 'casos',
      cdnUrl: PYODIDE_CDN_URL,
      codigo,
      funcion,
      casos,
      librerias: opciones.librerias ?? [],
    });
  });
}

export async function verificarEjercicioPython(
  codigo: string,
  ejercicio: EjercicioContenido,
  tiempoMaxMs: number = TIEMPO_MAX_PYTHON_MS,
): Promise<ResultadoVerificacionPython> {
  const funcion = ejercicio.funcion;
  if (!funcion) {
    throw new Error('Este ejercicio Python no declara el nombre de la función.');
  }

  const casosVisibles = ejercicio.casos ?? [];
  const casosOcultos = ejercicio.casos_ocultos ?? [];
  const librerias = ejercicio.librerias ?? [];

  const inicio = performance.now();
  const visibles = await ejecutarCasos(codigo, funcion, casosVisibles, {
    tiempoMaxMs,
    librerias,
  });
  const pasoVisibles = visibles.every((r) => r.ok);

  let ocultos: ResultadoCaso[] = [];
  let pasoOcultos = true;
  if (pasoVisibles && casosOcultos.length > 0) {
    ocultos = await ejecutarCasos(codigo, funcion, casosOcultos, {
      tiempoMaxMs,
      librerias,
    });
    pasoOcultos = ocultos.every((r) => r.ok);
  }

  const tiempoMs = Math.round(performance.now() - inicio);
  const paso = pasoVisibles && pasoOcultos;

  let mensaje = 'Todos los casos visibles y ocultos pasaron.';
  if (!pasoVisibles) {
    const fallidos = visibles.filter((r) => !r.ok).length;
    mensaje = `Fallaron ${fallidos} de ${visibles.length} casos visibles.`;
  } else if (!pasoOcultos) {
    const fallidos = ocultos.filter((r) => !r.ok).length;
    mensaje = `Pasó los casos visibles, pero fallaron ${fallidos} de ${ocultos.length} casos ocultos (revisa casos borde como listas vacías o nulos).`;
  }

  return {
    paso,
    pasoVisibles,
    pasoOcultos,
    visibles,
    ocultos,
    tiempoMs,
    mensaje,
  };
}
