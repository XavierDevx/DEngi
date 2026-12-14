import { useEffect, useState } from 'react';
import { runSqlSmoke as defaultRunSqlSmoke } from '../engines/duckdbSmoke';
import { PYODIDE_VERSION, runPythonSmoke as defaultRunPythonSmoke } from '../engines/pyodideSmoke';
import type { SmokeEngines, SmokeRunResult } from '../engines/types';
import { BrandLogo } from './components/BrandLogo';
import { applyTheme, getInitialTheme, subscribeThemeSync, toggleTheme, type ThemeMode } from './theme';
import styles from './App.module.css';

type ConsoleState =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'pass'; result: SmokeRunResult }
  | { status: 'error'; message: string };

interface AppProps {
  engines?: SmokeEngines;
}

const defaultEngines: SmokeEngines = {
  runSqlSmoke: defaultRunSqlSmoke,
  runPythonSmoke: defaultRunPythonSmoke,
};

export function App({ engines = defaultEngines }: AppProps) {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [sqlState, setSqlState] = useState<ConsoleState>({ status: 'idle' });
  const [pyState, setPyState] = useState<ConsoleState>({ status: 'idle' });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => subscribeThemeSync(setTheme), []);

  const handleRunSql = async () => {
    setSqlState({ status: 'running' });
    try {
      const result = await engines.runSqlSmoke();
      setSqlState({ status: 'pass', result });
    } catch (err) {
      setSqlState({
        status: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const handleRunPython = async () => {
    setPyState({ status: 'running' });
    try {
      const result = await engines.runPythonSmoke();
      setPyState({ status: 'pass', result });
    } catch (err) {
      setPyState({
        status: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const renderConsole = (state: ConsoleState, testId: string, idleHint: string) => {
    const classNames = [
      styles.console,
      state.status === 'running' ? styles.consoleRunning : '',
      state.status === 'pass' ? styles.consolePass : '',
      state.status === 'error' ? styles.consoleError : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classNames} data-testid={testId} role="status" aria-live="polite">
        {state.status === 'idle' && <span className={styles.mutedLine}>{idleHint}</span>}
        {state.status === 'running' && (
          <span className={styles.metaLine}>Inicializando motor WASM bajo demanda...</span>
        )}
        {state.status === 'pass' && (
          <>
            <div>
              <span className={styles.passTag}>[PASS]</span> Resultado:{' '}
              <strong>{state.result.value}</strong>
            </div>
            <div className={styles.metaLine}>
              Motor: {state.result.engineLabel} · init: {state.result.initMs} ms · exec:{' '}
              {state.result.execMs} ms
            </div>
            {state.result.detail && <div className={styles.metaLine}>{state.result.detail}</div>}
          </>
        )}
        {state.status === 'error' && (
          <>
            <div>
              <span className={styles.errorTag}>[ERROR]</span> {state.message}
            </div>
            <div className={styles.metaLine}>
              Revisa la pestaña Network/Console de DevTools para verificar cabeceras HTTP o CORS.
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.brandGroup}>
          <BrandLogo height={30} />
          <span className={styles.phaseBadge}>FASE 0 · SMOKE TEST</span>
        </div>
        <button
          type="button"
          className={styles.themeButton}
          onClick={() => setTheme((curr) => toggleTheme(curr))}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? 'Tema: Dark' : 'Tema: Light'}
        </button>
      </header>

      <main className={styles.main}>
        <section className={styles.intro}>
          <h1 className={styles.title}>Verificación de Motores WebAssembly en GitHub Pages</h1>
          <p className={styles.subtitle}>
            Ambos motores se cargan bajo demanda al pulsar cada botón. Usa esta página en{' '}
            <code>/DEngi/</code> para comprobar ejecución sin cabeceras COOP/COEP y registrar peso y
            tiempo de carga en <code>AGENTS.md</code> y <code>CLAUDE.md</code>.
          </p>
        </section>

        <section className={styles.grid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>SQL Engine</h2>
              <span className={styles.stackBadgeSql}>DuckDB WASM</span>
            </div>
            <div className={styles.panelBody}>
              <pre className={styles.snippet}>SELECT 42 AS resultado;</pre>
              <button
                type="button"
                className={styles.runButtonSql}
                onClick={() => void handleRunSql()}
                disabled={sqlState.status === 'running'}
              >
                Ejecutar SELECT 42
              </button>
              {renderConsole(
                sqlState,
                'sql-console',
                'Pendiente de ejecución. DuckDB WASM no se descarga hasta pulsar el botón.',
              )}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>Python Engine</h2>
              <span className={styles.stackBadgePython}>Pyodide v{PYODIDE_VERSION}</span>
            </div>
            <div className={styles.panelBody}>
              <pre className={styles.snippet}>1 + 1</pre>
              <button
                type="button"
                className={styles.runButtonPython}
                onClick={() => void handleRunPython()}
                disabled={pyState.status === 'running'}
              >
                Ejecutar 1 + 1
              </button>
              {renderConsole(
                pyState,
                'python-console',
                'Pendiente de ejecución. Pyodide se inicia en Web Worker desde jsDelivr al pulsar.',
              )}
            </div>
          </article>
        </section>

        <aside className={styles.footerNote}>
          <strong>Criterio de Fase 0:</strong> ambos botones deben devolver <code>[PASS]</code>{' '}
          (<code>42</code> y <code>2</code>) en la URL pública desplegada por GitHub Actions antes
          de iniciar la Fase 1 (motor de dominio).
        </aside>
      </main>
    </div>
  );
}
