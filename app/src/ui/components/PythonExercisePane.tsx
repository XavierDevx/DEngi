import { useEffect, useState } from 'react';
import type { EjercicioContenido } from '../../content';
import { TIEMPO_MAX_PYTHON_MS, type Calificacion } from '../../domain';
import {
  verificarEjercicioPython,
  type ResultadoVerificacionPython,
} from '../../engines/pythonEngine';
import { PythonCodeEditor } from './PythonCodeEditor';
import styles from './SqlExercisePane.module.css';

export interface PythonExercisePaneProps {
  ejercicio: EjercicioContenido;
  onCalificar?: (nota: Calificacion) => Promise<void>;
}

const BOTONES_FSRS: Array<{ nota: Calificacion; label: string; styleKey: keyof typeof styles }> = [
  { nota: 'otra_vez', label: 'Otra vez', styleKey: 'fsrsAgain' },
  { nota: 'dificil', label: 'Difícil', styleKey: 'fsrsHard' },
  { nota: 'bien', label: 'Bien', styleKey: 'fsrsGood' },
  { nota: 'facil', label: 'Fácil', styleKey: 'fsrsEasy' },
];

function formatearJson(valor: unknown): string {
  try {
    return JSON.stringify(valor);
  } catch {
    return String(valor);
  }
}

export function PythonExercisePane({ ejercicio, onCalificar }: PythonExercisePaneProps) {
  const [codigo, setCodigo] = useState(ejercicio.codigo_inicial ?? '');
  const [ejecutando, setEjecutando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoVerificacionPython | null>(null);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  useEffect(() => {
    setCodigo(ejercicio.codigo_inicial ?? '');
    setResultado(null);
    setErrorGeneral(null);
  }, [ejercicio.id, ejercicio.codigo_inicial]);

  const handleEjecutar = async () => {
    setEjecutando(true);
    setErrorGeneral(null);
    try {
      const res = await verificarEjercicioPython(codigo, ejercicio, TIEMPO_MAX_PYTHON_MS);
      setResultado(res);
    } catch (err) {
      setResultado(null);
      setErrorGeneral(err instanceof Error ? err.message : String(err));
    } finally {
      setEjecutando(false);
    }
  };

  const consoleClasses = [
    styles.console,
    ejecutando ? styles.consoleRunning : '',
    resultado?.paso ? styles.consolePass : '',
    errorGeneral || (resultado && !resultado.paso) ? styles.consoleError : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={styles.pane} aria-label="Editor y consola Python">
      <div className={styles.toolbar}>
        <span className={styles.schemaBar}>
          Función: {ejercicio.funcion}() · Límite: {TIEMPO_MAX_PYTHON_MS / 1000}s (Web Worker
          aislado)
        </span>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.runBtn}
            onClick={() => setCodigo(ejercicio.codigo_inicial ?? '')}
            disabled={ejecutando}
          >
            Restablecer plantilla
          </button>
          <button
            type="button"
            className={styles.verifyBtn}
            style={{
              borderColor: 'var(--accent-primary)',
              color: 'var(--accent-primary)',
              background: 'color-mix(in srgb, var(--accent-primary) 14%, transparent)',
            }}
            onClick={() => void handleEjecutar()}
            disabled={ejecutando}
          >
            Ejecutar casos
          </button>
        </div>
      </div>

      <PythonCodeEditor
        value={codigo}
        onChange={setCodigo}
        onRunShortcut={() => void handleEjecutar()}
      />

      <div className={consoleClasses} data-testid="python-exercise-console" role="status">
        {ejecutando && (
          <p className={styles.statusMuted}>
            Ejecutando en Pyodide Web Worker (corta automáticamente tras {TIEMPO_MAX_PYTHON_MS} ms)...
          </p>
        )}

        {!ejecutando && errorGeneral && (
          <p className={styles.statusFail} role="alert">
            [ERROR] {errorGeneral}
          </p>
        )}

        {!ejecutando && resultado && (
          <>
            <p className={resultado.paso ? styles.statusPass : styles.statusFail}>
              {resultado.paso ? '[PASS]' : '[FAIL]'} {resultado.mensaje} ({resultado.tiempoMs} ms)
            </p>

            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Caso</th>
                    <th>Estado</th>
                    <th>Entrada</th>
                    <th>Esperado</th>
                    <th>Obtenido / Error</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.visibles.map((casoRes, idx) => {
                    const entrada = ejercicio.casos?.[idx]?.args ?? [];
                    return (
                      <tr key={`py-case-${idx}`}>
                        <td>#{idx + 1}</td>
                        <td
                          style={{
                            color: casoRes.ok ? 'var(--accent-primary)' : 'var(--brand-crimson)',
                            fontWeight: 700,
                          }}
                        >
                          {casoRes.ok ? '[PASS]' : '[FAIL]'}
                        </td>
                        <td>{formatearJson(entrada)}</td>
                        <td>{formatearJson(casoRes.esperado)}</td>
                        <td>
                          {casoRes.error ? casoRes.error : formatearJson(casoRes.obtenido)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {resultado.ocultos.length > 0 && (
              <p className={resultado.pasoOcultos ? styles.statusPass : styles.statusFail}>
                Casos ocultos: {resultado.ocultos.filter((c) => c.ok).length}/
                {resultado.ocultos.length} aprobados.
              </p>
            )}
          </>
        )}

        {!ejecutando && !errorGeneral && !resultado && (
          <p className={styles.statusMuted}>
            Pulsa &ldquo;Ejecutar casos&rdquo; o <code>Ctrl/Cmd + Enter</code> para probar tu
            función en Pyodide.
          </p>
        )}
      </div>

      {resultado?.paso && (
        <>
          {ejercicio.explicacion && (
            <article className={styles.explanationCard} aria-label="Explicación">
              <h2 className={styles.explanationTitle}>Explicación</h2>
              <p className={styles.explanationText}>{ejercicio.explicacion}</p>
            </article>
          )}

          {onCalificar && (
            <div className={styles.fsrsBox}>
              <p className={styles.fsrsPrompt}>
                ¿Qué tan fácil fue resolverlo? (programa el próximo repaso FSRS)
              </p>
              <div className={styles.fsrsGrid}>
                {BOTONES_FSRS.map((btn) => (
                  <button
                    key={btn.nota}
                    type="button"
                    className={`${styles.fsrsBtn} ${styles[btn.styleKey]}`}
                    onClick={() => void onCalificar(btn.nota)}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
