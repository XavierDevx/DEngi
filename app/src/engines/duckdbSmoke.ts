import type { AsyncDuckDB } from '@duckdb/duckdb-wasm';
import type { SmokeRunResult } from './types';

interface DuckDbSession {
  db: AsyncDuckDB;
  bundleName: string;
  firstInitMs: number;
}

let cachedSession: DuckDbSession | null = null;

export async function ensureDuckDb(): Promise<{ session: DuckDbSession; initMs: number }> {
  if (cachedSession) {
    return { session: cachedSession, initMs: 0 };
  }

  const initStart = performance.now();
  const [duckdb, mvpWasm, mvpWorker, ehWasm, ehWorker] = await Promise.all([
    import('@duckdb/duckdb-wasm'),
    import('@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url'),
    import('@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url'),
    import('@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url'),
    import('@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url'),
  ]);

  // Only MVP and EH bundles are registered so GitHub Pages works without COOP/COEP headers.
  const manualBundles = {
    mvp: {
      mainModule: mvpWasm.default,
      mainWorker: mvpWorker.default,
    },
    eh: {
      mainModule: ehWasm.default,
      mainWorker: ehWorker.default,
    },
  };

  const bundle = await duckdb.selectBundle(manualBundles);
  if (!bundle.mainWorker) {
    throw new Error('No se encontró un Web Worker compatible para DuckDB WASM.');
  }

  const worker = new Worker(bundle.mainWorker);
  const logger = new duckdb.VoidLogger();
  const db = new duckdb.AsyncDuckDB(logger, worker);
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);

  const initMs = Math.round(performance.now() - initStart);
  const bundleName = bundle.mainModule.includes('-eh') ? 'eh' : 'mvp';
  cachedSession = { db, bundleName, firstInitMs: initMs };
  return { session: cachedSession, initMs };
}

export async function runSqlSmoke(): Promise<SmokeRunResult> {
  const { session, initMs } = await ensureDuckDb();

  const execStart = performance.now();
  const conn = await session.db.connect();
  try {
    const table = await conn.query('SELECT 42 AS resultado');
    const rows = table.toArray().map((row: { toJSON: () => Record<string, unknown> }) => row.toJSON());
    const firstRow = rows[0];
    const value = firstRow && 'resultado' in firstRow ? String(firstRow.resultado) : '';
    const execMs = Math.round(performance.now() - execStart);

    return {
      value,
      initMs,
      execMs,
      engineLabel: `DuckDB WASM (${session.bundleName})`,
      detail:
        initMs === 0
          ? `Motor reutilizado (carga inicial: ${session.firstInitMs} ms)`
          : 'Cargado bajo demanda desde bundle same-origin sin COOP/COEP',
    };
  } finally {
    await conn.close();
  }
}
