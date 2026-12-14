import type { SmokeRunResult } from './types';

export const PYODIDE_VERSION = '314.0.8';
export const PYODIDE_CDN_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

interface WorkerResponse {
  id: number;
  ok: boolean;
  value?: string;
  initMs?: number;
  execMs?: number;
  firstInitMs?: number;
  error?: string;
}

let workerInstance: Worker | null = null;
let nextRequestId = 1;

function getWorker(): Worker {
  if (!workerInstance) {
    workerInstance = new Worker(new URL('./pyodideSmoke.worker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return workerInstance;
}

export function runPythonSmoke(): Promise<SmokeRunResult> {
  return new Promise<SmokeRunResult>((resolve, reject) => {
    const worker = getWorker();
    const id = nextRequestId++;

    const handleMessage = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.id !== id) return;
      cleanup();
      if (event.data.ok) {
        const initMs = event.data.initMs ?? 0;
        const firstInitMs = event.data.firstInitMs ?? initMs;
        resolve({
          value: event.data.value ?? '',
          initMs,
          execMs: event.data.execMs ?? 0,
          engineLabel: `Pyodide v${PYODIDE_VERSION}`,
          detail:
            initMs === 0
              ? `Worker reutilizado (carga inicial: ${firstInitMs} ms)`
              : `Cargado bajo demanda en Web Worker desde jsDelivr (${PYODIDE_CDN_URL})`,
        });
      } else {
        reject(new Error(event.data.error ?? 'Error desconocido al ejecutar Pyodide.'));
      }
    };

    const handleError = (event: ErrorEvent) => {
      cleanup();
      workerInstance?.terminate();
      workerInstance = null;
      reject(new Error(event.message || 'Fallo al iniciar el Web Worker de Pyodide.'));
    };

    const cleanup = () => {
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);
    worker.postMessage({
      id,
      cdnUrl: PYODIDE_CDN_URL,
      code: '1 + 1',
    });
  });
}
