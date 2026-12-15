import { describe, expect, it, vi } from 'vitest';
import type { CasoPruebaPython } from '../src/content';
import { TIEMPO_MAX_PYTHON_MS } from '../src/domain';
import { ejecutarCasos, type PythonWorkerLike } from '../src/engines/pythonEngine';

function crearWorkerSimulado(
  handler: (payload: {
    id: number;
    codigo: string;
    funcion: string;
    casos: CasoPruebaPython[];
  }) => Array<{ ok: boolean; obtenido?: unknown; error?: string }> | 'hang',
): PythonWorkerLike & { terminated: boolean } {
  const listeners = new Set<(event: { data: unknown }) => void>();
  const worker: PythonWorkerLike & { terminated: boolean } = {
    terminated: false,
    onmessage: null,
    onerror: null,
    addEventListener(type: string, listener: (event: { data: unknown }) => void) {
      if (type === 'message') {
        listeners.add(listener);
      }
    },
    removeEventListener(type: string, listener: (event: { data: unknown }) => void) {
      if (type === 'message') {
        listeners.delete(listener);
      }
    },
    postMessage(data: unknown) {
      const msg = data as {
        id: number;
        codigo: string;
        funcion: string;
        casos: CasoPruebaPython[];
      };
      const out = handler(msg);
      if (out === 'hang') {
        return;
      }
      queueMicrotask(() => {
        if (worker.terminated) return;
        const event = { data: { id: msg.id, resultados: out } };
        worker.onmessage?.(event as MessageEvent);
        for (const fn of listeners) {
          fn(event);
        }
      });
    },
    terminate() {
      worker.terminated = true;
    },
  };
  return worker;
}

const CASOS_EJEMPLO: CasoPruebaPython[] = [
  {
    args: [[{ cliente: 'a', monto: 10 }, { cliente: 'a', monto: 5 }]],
    esperado: { a: 15 },
  },
  {
    args: [[]],
    esperado: {},
  },
];

describe('Fase 4 — Ejecutor Python (Pyodide Web Worker + timeout)', () => {
  it('1. con la solución de referencia todos los casos devuelven ok: true', async () => {
    const worker = crearWorkerSimulado(({ casos }) =>
      casos.map((c) => ({ ok: true, obtenido: c.esperado })),
    );

    const resultados = await ejecutarCasos(
      'def total_por_cliente(pedidos):\n    return {}',
      'total_por_cliente',
      CASOS_EJEMPLO,
      { tiempoMaxMs: TIEMPO_MAX_PYTHON_MS, crearWorker: () => worker },
    );

    expect(resultados).toHaveLength(2);
    expect(resultados.every((r) => r.ok)).toBe(true);
  });

  it('2. con un valor distinto el caso afectado falla mostrando obtenido y esperado', async () => {
    const worker = crearWorkerSimulado(() => [
      { ok: false, obtenido: { a: 10 } },
      { ok: true, obtenido: {} },
    ]);

    const resultados = await ejecutarCasos(
      'def total_por_cliente(pedidos):\n    return {"a": 10}',
      'total_por_cliente',
      CASOS_EJEMPLO,
      { tiempoMaxMs: TIEMPO_MAX_PYTHON_MS, crearWorker: () => worker },
    );

    expect(resultados[0]?.ok).toBe(false);
    expect(resultados[0]?.obtenido).toEqual({ a: 10 });
    expect(resultados[0]?.esperado).toEqual({ a: 15 });
    expect(resultados[1]?.ok).toBe(true);
  });

  it('3. con while True: pass corta por timeout, termina el worker y recrea uno nuevo en la siguiente ejecución', async () => {
    const workersCreados: Array<PythonWorkerLike & { terminated: boolean }> = [];
    const crearWorker = vi.fn(() => {
      const w = crearWorkerSimulado(({ codigo, casos }) => {
        if (codigo.includes('while True')) {
          return 'hang';
        }
        return casos.map((c) => ({ ok: true, obtenido: c.esperado }));
      });
      workersCreados.push(w);
      return w;
    });

    const resTimeout = await ejecutarCasos(
      'def bucle(x):\n    while True: pass',
      'bucle',
      [{ args: [1], esperado: 1 }],
      { tiempoMaxMs: 40, crearWorker },
    );

    expect(resTimeout[0]?.ok).toBe(false);
    expect(resTimeout[0]?.error).toMatch(/tiempo|timeout/i);
    expect(workersCreados[0]?.terminated).toBe(true);

    const resDespues = await ejecutarCasos(
      'def bucle(x):\n    return x',
      'bucle',
      [{ args: [1], esperado: 1 }],
      { tiempoMaxMs: 200, crearWorker },
    );

    expect(crearWorker).toHaveBeenCalledTimes(2);
    expect(resDespues[0]?.ok).toBe(true);
  });

  it('4. con error de sintaxis devuelve el mensaje de Python y no una pila interna de la app', async () => {
    const worker = crearWorkerSimulado(() => [
      { ok: false, error: 'SyntaxError (línea 1): invalid syntax' },
    ]);

    const resultados = await ejecutarCasos(
      'def rota(:\n    pass',
      'rota',
      [{ args: [], esperado: null }],
      { tiempoMaxMs: TIEMPO_MAX_PYTHON_MS, crearWorker: () => worker },
    );

    expect(resultados[0]?.ok).toBe(false);
    expect(resultados[0]?.error).toContain('SyntaxError');
    expect(resultados[0]?.error).not.toMatch(/node_modules|\.tsx|pyodideWorker/i);
  });
});
