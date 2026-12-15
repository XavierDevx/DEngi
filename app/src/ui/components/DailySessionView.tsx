import { useEffect, useState } from 'react';
import type { ConceptoContenido, EjercicioContenido } from '../../content';
import type { Calificacion } from '../../domain';
import { getStackBadge } from '../stackBadge';
import { HintPanel } from './HintPanel';
import { MarkdownText } from './MarkdownText';
import { PythonExercisePane } from './PythonExercisePane';
import { SqlExercisePane } from './SqlExercisePane';
import { SqlSchemaDiagram } from './SqlSchemaDiagram';
import styles from './DailySessionView.module.css';

export interface ItemColaSesion {
  ejercicio: EjercicioContenido;
  categoria: 'Repaso' | 'Ejercicio' | 'Nuevo' | 'Práctica extra';
}

export interface DailySessionViewProps {
  cola: ItemColaSesion[];
  conceptosPorId: Map<string, ConceptoContenido>;
  dominiosPorConcepto: Map<string, number>;
  apuntesPorConcepto: Map<string, string>;
  racha: number;
  completadosHoy: number;
  disparadorHabito: string;
  onCalificar: (ejercicioId: string, nota: Calificacion) => Promise<void>;
  onGuardarApunte: (conceptoId: string, contenido: string) => Promise<void>;
  onGuardarHabito: (texto: string) => Promise<void>;
  onIniciarRondaExtra: () => void;
  onIrAlMapa: () => void;
}

const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];

const BOTONES_FSRS: Array<{ nota: Calificacion; label: string; styleKey: keyof typeof styles }> = [
  { nota: 'otra_vez', label: 'Otra vez', styleKey: 'fsrsAgain' },
  { nota: 'dificil', label: 'Difícil', styleKey: 'fsrsHard' },
  { nota: 'bien', label: 'Bien', styleKey: 'fsrsGood' },
  { nota: 'facil', label: 'Fácil', styleKey: 'fsrsEasy' },
];

export function DailySessionView({
  cola,
  conceptosPorId,
  dominiosPorConcepto,
  apuntesPorConcepto,
  racha,
  completadosHoy,
  disparadorHabito,
  onCalificar,
  onGuardarApunte,
  onGuardarHabito,
  onIniciarRondaExtra,
  onIrAlMapa,
}: DailySessionViewProps) {
  const [indice, setIndice] = useState(0);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [comprobado, setComprobado] = useState(false);
  const [guardandoNota, setGuardandoNota] = useState(false);
  const [notaGuardada, setNotaGuardada] = useState(false);
  const [textoApunte, setTextoApunte] = useState('');
  const [habitoLocal, setHabitoLocal] = useState(disparadorHabito);
  const [habitoGuardado, setHabitoGuardado] = useState(false);

  const actual = cola[indice];
  const conceptoActual = actual ? conceptosPorId.get(actual.ejercicio.concepto) : undefined;

  useEffect(() => {
    setIndice(0);
    setSeleccion(null);
    setComprobado(false);
  }, [cola]);

  useEffect(() => {
    if (conceptoActual) {
      setTextoApunte(apuntesPorConcepto.get(conceptoActual.id) ?? '');
      setNotaGuardada(false);
    }
  }, [conceptoActual?.id, apuntesPorConcepto]);

  useEffect(() => {
    setHabitoLocal(disparadorHabito);
  }, [disparadorHabito]);

  if (!actual || !conceptoActual) {
    return (
      <div className={styles.container}>
        <section className={styles.summaryCard} aria-label="Resumen de sesión">
          <h1 className={styles.summaryTitle}>
            {completadosHoy > 0
              ? 'Sesión de hoy completada'
              : 'No tienes repasos pendientes por ahora'}
          </h1>

          <div className={styles.metricsRow}>
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Ítems revisados hoy</span>
              <span className={styles.metricValue}>{completadosHoy}</span>
            </div>
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Racha activa</span>
              <span className={styles.metricValue}>
                {racha} {racha === 1 ? 'día' : 'días'}
              </span>
            </div>
            <div className={styles.metricBox}>
              <span className={styles.metricLabel}>Conceptos publicados</span>
              <span className={styles.metricValue}>{conceptosPorId.size}</span>
            </div>
          </div>

          <div className={styles.habitBox}>
            <label htmlFor="disparador-habito" className={styles.notesLabel}>
              Disparador de hábito diario (se guarda localmente en IndexedDB)
            </label>
            <div className={styles.habitInputRow}>
              <input
                id="disparador-habito"
                type="text"
                className={styles.habitInput}
                value={habitoLocal}
                onChange={(e) => {
                  setHabitoLocal(e.target.value);
                  setHabitoGuardado(false);
                }}
                placeholder="Ej. Después del café de la mañana, 10 minutos en DEngi"
              />
              <button
                type="button"
                className={styles.saveNoteBtn}
                onClick={async () => {
                  await onGuardarHabito(habitoLocal);
                  setHabitoGuardado(true);
                }}
              >
                Guardar hábito
              </button>
            </div>
            {habitoGuardado && <span className={styles.notesSaved}>[PASS] Hábito guardado</span>}
          </div>

          <div className={styles.summaryActions}>
            <button type="button" className={styles.checkBtn} onClick={onIniciarRondaExtra}>
              Practicar ronda extra
            </button>
            <button type="button" className={styles.saveNoteBtn} onClick={onIrAlMapa}>
              Ver Mapa DAG
            </button>
          </div>
        </section>
      </div>
    );
  }

  const { ejercicio, categoria } = actual;
  const opciones = ejercicio.opciones ?? [];
  const indiceCorrecto = ejercicio.correcta ?? 0;
  const esCorrecto = comprobado && seleccion === indiceCorrecto;
  const badge = getStackBadge(conceptoActual.tema, conceptoActual.id);
  const dominioActual = Math.round(dominiosPorConcepto.get(conceptoActual.id) ?? 0);

  const handleCalificar = async (nota: Calificacion) => {
    await onCalificar(ejercicio.id, nota);
    setSeleccion(null);
    setComprobado(false);
    setIndice((prev) => prev + 1);
  };

  const handleGuardarApunteClick = async () => {
    setGuardandoNota(true);
    try {
      await onGuardarApunte(conceptoActual.id, textoApunte);
      setNotaGuardada(true);
    } finally {
      setGuardandoNota(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.sessionBar}>
        <div className={styles.sessionMeta}>
          <span className={styles.queueTag}>{categoria}</span>
          <span className={styles.progressText}>
            Ítem {indice + 1} de {cola.length} · Completados hoy: {completadosHoy}
          </span>
        </div>
        <span className={styles.progressText}>ID: {ejercicio.id}</span>
      </div>

      <div className={styles.splitPane}>
        <section className={styles.pane} aria-label="Contexto del concepto y pistas">
          <div className={styles.conceptHeader}>
            <div className={styles.conceptTitleGroup}>
              <span className={styles.stackBadge} style={{ color: badge.colorVar }}>
                {badge.label}
              </span>
              <h1 className={styles.conceptTitle}>{conceptoActual.titulo}</h1>
            </div>
            <span className={styles.masteryPill}>Dominio: {dominioActual}%</span>
          </div>

          <details className={styles.conceptDetails}>
            <summary className={styles.conceptSummary}>
              Resumen del concepto y documentación oficial ({conceptoActual.id})
            </summary>
            <div style={{ marginTop: '0.65rem' }}>
              <MarkdownText content={conceptoActual.cuerpo} />
            </div>
          </details>

          <div className={styles.promptBlock}>
            <div className={styles.promptMeta}>
              <span>
                {ejercicio.tipo === 'sql'
                  ? 'EJERCICIO SQL'
                  : ejercicio.tipo === 'python'
                    ? 'EJERCICIO PYTHON'
                    : 'PREGUNTA CONCEPTUAL'}
              </span>
              <span>Dificultad {ejercicio.dificultad}/5</span>
            </div>
            <p className={styles.promptText}>{ejercicio.enunciado}</p>
          </div>

          {ejercicio.tipo === 'sql' && <SqlSchemaDiagram ejercicio={ejercicio} />}

          <HintPanel pistas={ejercicio.pistas ?? []} itemId={ejercicio.id} />

          <div className={styles.notesBox}>
            <div className={styles.notesHeader}>
              <label htmlFor={`apunte-${conceptoActual.id}`} className={styles.notesLabel}>
                Tus apuntes Markdown para {conceptoActual.id}
              </label>
              {notaGuardada && <span className={styles.notesSaved}>[PASS] Guardado</span>}
            </div>
            <textarea
              id={`apunte-${conceptoActual.id}`}
              className={styles.notesArea}
              value={textoApunte}
              onChange={(e) => {
                setTextoApunte(e.target.value);
                setNotaGuardada(false);
              }}
              placeholder="Anota trampas, reglas mentales o ejemplos propios en Markdown..."
            />
            <button
              type="button"
              className={styles.saveNoteBtn}
              onClick={() => void handleGuardarApunteClick()}
              disabled={guardandoNota}
            >
              {guardandoNota ? 'Guardando...' : 'Guardar apunte'}
            </button>
          </div>
        </section>

        {ejercicio.tipo === 'sql' ? (
          <SqlExercisePane
            ejercicio={ejercicio}
            onCalificar={async (nota) => {
              await handleCalificar(nota);
            }}
          />
        ) : ejercicio.tipo === 'python' ? (
          <PythonExercisePane
            ejercicio={ejercicio}
            onCalificar={async (nota) => {
              await handleCalificar(nota);
            }}
          />
        ) : (
        <section className={styles.pane} aria-label="Opciones de respuesta y calificación FSRS">
          <div className={styles.optionsList} role="radiogroup" aria-label="Opciones de respuesta">
            {opciones.map((opcion, idx) => {
              const classes = [styles.optionBtn];
              if (!comprobado && seleccion === idx) {
                classes.push(styles.optionSelected);
              } else if (comprobado && idx === indiceCorrecto) {
                classes.push(styles.optionCorrect);
              } else if (comprobado && seleccion === idx && idx !== indiceCorrecto) {
                classes.push(styles.optionWrong);
              }

              return (
                <button
                  key={`${ejercicio.id}-opt-${idx}`}
                  type="button"
                  role="radio"
                  aria-checked={seleccion === idx}
                  className={classes.join(' ')}
                  disabled={comprobado}
                  onClick={() => setSeleccion(idx)}
                >
                  <span className={styles.optionKey}>{LETRAS[idx] ?? idx + 1}</span>
                  <span>{opcion}</span>
                </button>
              );
            })}
          </div>

          {!comprobado && (
            <button
              type="button"
              className={styles.checkBtn}
              disabled={seleccion === null}
              onClick={() => setComprobado(true)}
            >
              Comprobar respuesta
            </button>
          )}

          {comprobado && (
            <>
              <div className={esCorrecto ? styles.feedbackPass : styles.feedbackFail} role="status">
                {esCorrecto
                  ? '[PASS] Respuesta correcta.'
                  : `[FAIL] Respuesta incorrecta. Opción correcta: ${LETRAS[indiceCorrecto] ?? indiceCorrecto + 1}.`}
              </div>

              {ejercicio.explicacion && (
                <article className={styles.explanationCard} aria-label="Explicación">
                  <h2 className={styles.explanationTitle}>Explicación</h2>
                  <p className={styles.explanationText}>{ejercicio.explicacion}</p>
                </article>
              )}

              <div className={styles.fsrsBox}>
                <p className={styles.fsrsPrompt}>
                  ¿Qué tan fácil fue recordarlo? (programa el próximo repaso FSRS)
                </p>
                <div className={styles.fsrsGrid}>
                  {BOTONES_FSRS.map((btn) => (
                    <button
                      key={btn.nota}
                      type="button"
                      className={`${styles.fsrsBtn} ${styles[btn.styleKey]}`}
                      onClick={() => void handleCalificar(btn.nota)}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
        )}
      </div>
    </div>
  );
}
