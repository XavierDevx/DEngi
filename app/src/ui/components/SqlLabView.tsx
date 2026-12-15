import { useState } from 'react';
import type { ConceptoContenido, EjercicioContenido } from '../../content';
import type { Calificacion } from '../../domain';
import { getStackBadge } from '../stackBadge';
import { HintPanel } from './HintPanel';
import { SqlExercisePane } from './SqlExercisePane';
import styles from './DailySessionView.module.css';

export interface SqlLabViewProps {
  ejerciciosSql: EjercicioContenido[];
  conceptosPorId: Map<string, ConceptoContenido>;
  dominiosPorConcepto: Map<string, number>;
  onCalificar: (ejercicioId: string, nota: Calificacion) => Promise<void>;
}

export function SqlLabView({
  ejerciciosSql,
  conceptosPorId,
  dominiosPorConcepto,
  onCalificar,
}: SqlLabViewProps) {
  const [seleccionadoId, setSeleccionadoId] = useState<string>(ejerciciosSql[0]?.id ?? '');
  const [ultimoRegistro, setUltimoRegistro] = useState<string | null>(null);

  const ejercicio =
    ejerciciosSql.find((e) => e.id === seleccionadoId) ?? ejerciciosSql[0];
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
          <span className={styles.queueTag}>LABORATORIO SQL · DUCKDB WASM</span>
          {ejerciciosSql.map((ej) => (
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
              {ej.id}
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
              Resumen del concepto ({concepto.id})
            </summary>
            <p className={styles.conceptBody}>{concepto.cuerpo}</p>
          </details>

          <div className={styles.promptBlock}>
            <div className={styles.promptMeta}>
              <span>
                EJERCICIO SQL ·{' '}
                {ejercicio.verificacion === 'resultado_y_datos_ocultos'
                  ? 'DATOS VISIBLES + OCULTOS'
                  : 'DATOS VISIBLES'}
              </span>
              <span>Dificultad {ejercicio.dificultad}/5</span>
            </div>
            <p className={styles.promptText}>{ejercicio.enunciado}</p>
          </div>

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
