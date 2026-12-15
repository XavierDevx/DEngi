import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react';
import type { EjercicioContenido } from '../../content';
import type { Calificacion, Fila } from '../../domain';
import {
  ejecutarConsultaSql,
  importarArchivoTabla,
  verificarEjercicioSql,
  type ResultadoConsultaSql,
  type ResultadoVerificacionSql,
} from '../../engines/sqlEngine';
import { SqlCodeEditor } from './SqlCodeEditor';
import styles from './SqlExercisePane.module.css';

export interface SqlExercisePaneProps {
  ejercicio: EjercicioContenido;
  onCalificar?: (nota: Calificacion) => Promise<void>;
}

const BOTONES_FSRS: Array<{ nota: Calificacion; label: string; styleKey: keyof typeof styles }> = [
  { nota: 'otra_vez', label: 'Otra vez', styleKey: 'fsrsAgain' },
  { nota: 'dificil', label: 'Difícil', styleKey: 'fsrsHard' },
  { nota: 'bien', label: 'Bien', styleKey: 'fsrsGood' },
  { nota: 'facil', label: 'Fácil', styleKey: 'fsrsEasy' },
];

function TablaFilas({ filas, limite = 25 }: { filas: Fila[]; limite?: number }) {
  if (filas.length === 0) {
    return <p className={styles.statusMuted}>(0 filas)</p>;
  }
  const columnas = Object.keys(filas[0] ?? {});
  const visibles = filas.slice(0, limite);

  return (
    <div className={styles.tableScroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columnas.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibles.map((fila, idx) => (
            <tr key={`row-${idx}`}>
              {columnas.map((col) => {
                const val = fila[col];
                return (
                  <td key={`${idx}-${col}`}>
                    {val === null || val === undefined ? (
                      <span className={styles.nullCell}>NULL</span>
                    ) : (
                      String(val)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SqlExercisePane({ ejercicio, onCalificar }: SqlExercisePaneProps) {
  const [codigo, setCodigo] = useState('SELECT *\nFROM clientes\nLIMIT 5;');
  const [ejecutando, setEjecutando] = useState(false);
  const [consultaLibre, setConsultaLibre] = useState<ResultadoConsultaSql | null>(null);
  const [verificacion, setVerificacion] = useState<ResultadoVerificacionSql | null>(null);
  const [errorSql, setErrorSql] = useState<string | null>(null);
  const [dragActivo, setDragActivo] = useState(false);
  const [tablasExtra, setTablasExtra] = useState<string[]>([]);
  const [mensajeImport, setMensajeImport] = useState<string | null>(null);

  useEffect(() => {
    setCodigo('SELECT *\nFROM clientes\nLIMIT 5;');
    setConsultaLibre(null);
    setVerificacion(null);
    setErrorSql(null);
  }, [ejercicio.id]);

  const handleEjecutar = async () => {
    setEjecutando(true);
    setErrorSql(null);
    setVerificacion(null);
    try {
      const res = await ejecutarConsultaSql(codigo, 'visible');
      setConsultaLibre(res);
    } catch (err) {
      setConsultaLibre(null);
      setErrorSql(err instanceof Error ? err.message : String(err));
    } finally {
      setEjecutando(false);
    }
  };

  const handleVerificar = async () => {
    setEjecutando(true);
    setErrorSql(null);
    setConsultaLibre(null);
    try {
      const res = await verificarEjercicioSql(codigo, ejercicio);
      setVerificacion(res);
    } catch (err) {
      setVerificacion(null);
      setErrorSql(err instanceof Error ? err.message : String(err));
    } finally {
      setEjecutando(false);
    }
  };

  const procesarArchivo = async (file: File) => {
    setEjecutando(true);
    setErrorSql(null);
    setMensajeImport(null);
    try {
      const res = await importarArchivoTabla(file);
      setTablasExtra((prev) => Array.from(new Set([...prev, res.tabla])));
      setMensajeImport(
        `[PASS] Tabla "${res.tabla}" cargada (${res.filas} filas: ${res.columnas.join(', ')}).`,
      );
    } catch (err) {
      setErrorSql(err instanceof Error ? err.message : String(err));
    } finally {
      setEjecutando(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActivo(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void procesarArchivo(file);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void procesarArchivo(file);
    }
  };

  const consoleClasses = [
    styles.console,
    ejecutando ? styles.consoleRunning : '',
    verificacion?.paso ? styles.consolePass : '',
    errorSql || (verificacion && !verificacion.paso) ? styles.consoleError : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={styles.pane} aria-label="Editor y consola SQL">
      <div className={styles.toolbar}>
        <span className={styles.schemaBar}>
          Tablas: clientes, productos, pedidos, lineas_pedido
          {tablasExtra.length > 0 ? `, ${tablasExtra.join(', ')}` : ''}
        </span>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.runBtn}
            onClick={() => void handleEjecutar()}
            disabled={ejecutando}
          >
            Ejecutar consulta
          </button>
          <button
            type="button"
            className={styles.verifyBtn}
            onClick={() => void handleVerificar()}
            disabled={ejecutando}
          >
            Verificar solución
          </button>
        </div>
      </div>

      <SqlCodeEditor
        value={codigo}
        onChange={setCodigo}
        onRunShortcut={() => void handleEjecutar()}
      />

      <div
        className={`${styles.dropzone} ${dragActivo ? styles.dropzoneActive : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActivo(true);
        }}
        onDragLeave={() => setDragActivo(false)}
        onDrop={handleDrop}
      >
        <span>Arrastra un .csv o .parquet aquí para cargarlo como tabla en DuckDB</span>
        <label className={styles.fileLabel}>
          o selecciona un archivo
          <input
            type="file"
            accept=".csv,.parquet"
            className={styles.fileInput}
            onChange={handleFileInput}
            disabled={ejecutando}
          />
        </label>
      </div>

      {mensajeImport && <p className={styles.statusPass}>{mensajeImport}</p>}

      <div className={consoleClasses} data-testid="sql-exercise-console" role="status">
        {ejecutando && (
          <p className={styles.statusMuted}>Ejecutando en DuckDB WASM bajo demanda...</p>
        )}

        {!ejecutando && errorSql && (
          <p className={styles.statusFail} role="alert">
            [ERROR] {errorSql}
          </p>
        )}

        {!ejecutando && consultaLibre && (
          <>
            <p className={styles.statusMuted}>
              Consulta ejecutada en {consultaLibre.tiempoMs} ms · {consultaLibre.filas.length}{' '}
              {consultaLibre.filas.length === 1 ? 'fila' : 'filas'}
            </p>
            <TablaFilas filas={consultaLibre.filas} />
          </>
        )}

        {!ejecutando && verificacion && (
          <>
            <p className={verificacion.paso ? styles.statusPass : styles.statusFail}>
              {verificacion.paso ? '[PASS]' : '[FAIL]'} {verificacion.mensaje} (
              {verificacion.resultadoUsuario.tiempoMs} ms)
            </p>

            <TablaFilas filas={verificacion.resultadoUsuario.filas} />

            {!verificacion.paso && verificacion.comparacionVisible.faltantes.length > 0 && (
              <div className={styles.diffSection}>
                <h3 className={styles.diffTitle}>
                  Filas faltantes ({verificacion.comparacionVisible.faltantes.length})
                </h3>
                <TablaFilas filas={verificacion.comparacionVisible.faltantes} limite={10} />
              </div>
            )}

            {!verificacion.paso && verificacion.comparacionVisible.sobrantes.length > 0 && (
              <div className={styles.diffSection}>
                <h3 className={styles.diffTitle}>
                  Filas sobrantes ({verificacion.comparacionVisible.sobrantes.length})
                </h3>
                <TablaFilas filas={verificacion.comparacionVisible.sobrantes} limite={10} />
              </div>
            )}
          </>
        )}

        {!ejecutando && !errorSql && !consultaLibre && !verificacion && (
          <p className={styles.statusMuted}>
            Pulsa &ldquo;Ejecutar consulta&rdquo; para explorar o &ldquo;Verificar solución&rdquo;
            para comparar contra la solución de referencia.
          </p>
        )}
      </div>

      {verificacion?.paso && (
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
