import { useMemo, useState } from 'react';
import type { ConceptoContenido, EjercicioContenido } from '../../content';
import type { Calificacion } from '../../domain';
import { getStackBadge } from '../stackBadge';
import { HintPanel } from './HintPanel';
import { MarkdownText } from './MarkdownText';
import { SqlExercisePane } from './SqlExercisePane';
import { SqlSchemaDiagram } from './SqlSchemaDiagram';
import styles from './DailySessionView.module.css';

export interface SqlLabViewProps {
  ejerciciosSql: EjercicioContenido[];
  conceptosPorId: Map<string, ConceptoContenido>;
  dominiosPorConcepto: Map<string, number>;
  onCalificar: (ejercicioId: string, nota: Calificacion) => Promise<void>;
}

const ETIQUETA_NIVEL: Record<number, string> = {
  1: 'Nivel 1 · Básico',
  2: 'Nivel 2 · Intermedio',
  3: 'Nivel 3 · Avanzado',
  4: 'Nivel 4 · Desafío',
  5: 'Nivel 5 · Experto',
};

export function SqlLabView({
  ejerciciosSql,
  conceptosPorId,
  dominiosPorConcepto,
  onCalificar,
}: SqlLabViewProps) {
  const ejerciciosOrdenados = useMemo(
    () =>
      [...ejerciciosSql].sort((a, b) =>
        a.dificultad !== b.dificultad ? a.dificultad - b.dificultad : a.id.localeCompare(b.id),
      ),
    [ejerciciosSql],
  );

  const [seleccionadoId, setSeleccionadoId] = useState<string>(ejerciciosOrdenados[0]?.id ?? '');
  const [ultimoRegistro, setUltimoRegistro] = useState<string | null>(null);

  const ejercicio =
    ejerciciosOrdenados.find((e) => e.id === seleccionadoId) ?? ejerciciosOrdenados[0];
  const concepto = ejercicio ? conceptosPorId.get(ejercicio.concepto) : undefined;

  if (!ejercicio || !concepto) {
    return (
      <div className={styles.container}>
        <p className={styles.progressText}>No hay ejercicios SQL publicados aún.</p>
      </div>
    );
  }

  const badge = getStackBadge(concepto.tema, concepto.id);
  const dominioActual = Math.round(dominiosPorConcepto.get(concepto.id) ?? 0);

  return (
    <div className={styles.container}>
      <div className={styles.sessionBar}>
        <div className={styles.sessionMeta}>
          <span className={styles.queueTag}>LABORATORIO SQL · PROGRESIÓN GRADUAL</span>
          {ejerciciosOrdenados.map((ej) => (
            <button
              key={ej.id}
              type="button"
              className={styles.saveNoteBtn}
              style={
                ej.id === ejercicio.id
                  ? { borderColor: 'var(--accent-secondary)', color: 'var(--accent-secondary)' }
                  : undefined
              }
              onClick={() => {
                setSeleccionadoId(ej.id);
                setUltimoRegistro(null);
              }}
            >
              N{ej.dificultad} · {ej.id}
              {ej.verificacion === 'resultado_y_datos_ocultos' ? ' (ocultos)' : ''}
            </button>
          ))}
        </div>
        {ultimoRegistro && <span className={styles.notesSaved}>{ultimoRegistro}</span>}
      </div>

      <div className={styles.splitPane}>
        <section className={styles.pane} aria-label="Enunciado del ejercicio SQL">
          <div className={styles.conceptHeader}>
            <div className={styles.conceptTitleGroup}>
              <span className={styles.stackBadge} style={{ color: badge.colorVar }}>
                {badge.label}
              </span>
              <h1 className={styles.conceptTitle}>{concepto.titulo}</h1>
            </div>
            <span className={styles.masteryPill}>Dominio: {dominioActual}%</span>
          </div>

          <details className={styles.conceptDetails}>
            <summary className={styles.conceptSummary}>
              Resumen del concepto y documentación oficial ({concepto.id})
            </summary>
            <div style={{ marginTop: '0.65rem' }}>
              <MarkdownText content={concepto.cuerpo} />
            </div>
          </details>

          <div className={styles.promptBlock}>
            <div className={styles.promptMeta}>
              <span>
                EJERCICIO SQL ·{' '}
                {ejercicio.verificacion === 'resultado_y_datos_ocultos'
                  ? 'DATOS VISIBLES + OCULTOS'
                  : 'DATOS VISIBLES'}
              </span>
              <span>{ETIQUETA_NIVEL[ejercicio.dificultad] ?? `Nivel ${ejercicio.dificultad}/5`}</span>
            </div>
            <p className={styles.promptText}>{ejercicio.enunciado}</p>
          </div>

          <SqlSchemaDiagram ejercicio={ejercicio} />

          <HintPanel pistas={ejercicio.pistas ?? []} itemId={ejercicio.id} />
        </section>

        <SqlExercisePane
          ejercicio={ejercicio}
          onCalificar={async (nota) => {
            await onCalificar(ejercicio.id, nota);
            setUltimoRegistro(`[PASS] Calificación FSRS (${nota}) guardada para ${ejercicio.id}`);
          }}
        />
      </div>
    </div>
  );
}
