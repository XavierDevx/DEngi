import type { ConceptoContenido, EjercicioContenido } from '../../content';
import { habilitado, UMBRAL_HABILITACION, type EstadoItem } from '../../domain';
import { getStackBadge } from '../stackBadge';
import styles from './ConceptDagMap.module.css';

export interface ConceptDagMapProps {
  conceptos: ConceptoContenido[];
  ejercicios: EjercicioContenido[];
  estados: Map<string, EstadoItem>;
  dominios: Map<string, number>;
}

function agruparPorNivel(conceptos: ConceptoContenido[]): ConceptoContenido[][] {
  const porId = new Map(conceptos.map((c) => [c.id, c]));
  const memo = new Map<string, number>();

  const nivelDe = (id: string, visitando = new Set<string>()): number => {
    const cached = memo.get(id);
    if (cached !== undefined) return cached;
    if (visitando.has(id)) return 0;
    visitando.add(id);
    const concepto = porId.get(id);
    if (!concepto || concepto.prerrequisitos.length === 0) {
      memo.set(id, 0);
      return 0;
    }
    const maxPre = Math.max(
      ...concepto.prerrequisitos.map((pre) => (porId.has(pre) ? nivelDe(pre, visitando) : -1)),
    );
    const nivel = maxPre + 1;
    memo.set(id, nivel);
    return nivel;
  };

  const grupos = new Map<number, ConceptoContenido[]>();
  for (const concepto of conceptos) {
    const n = nivelDe(concepto.id);
    const lista = grupos.get(n) ?? [];
    lista.push(concepto);
    grupos.set(n, lista);
  }

  return Array.from(grupos.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, lista]) => lista);
}

function proximoRepasoConcepto(
  conceptoId: string,
  ejercicios: EjercicioContenido[],
  estados: Map<string, EstadoItem>,
): Date | null {
  let masTemprano: Date | null = null;
  for (const ej of ejercicios) {
    if (ej.concepto !== conceptoId) continue;
    const estado = estados.get(ej.id);
    if (!estado) continue;
    if (!masTemprano || estado.due.getTime() < masTemprano.getTime()) {
      masTemprano = estado.due;
    }
  }
  return masTemprano;
}

export function ConceptDagMap({
  conceptos,
  ejercicios,
  estados,
  dominios,
}: ConceptDagMapProps) {
  const niveles = agruparPorNivel(conceptos);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Mapa de Conceptos (DAG)</h1>
          <p className={styles.subtitle}>
            Umbral de habilitación: {UMBRAL_HABILITACION}% de dominio en cada prerrequisito. Los
            conceptos dominados permanecen visibles para seguir su retención FSRS.
          </p>
        </div>
      </div>

      <div className={styles.dagColumn}>
        {niveles.map((nivel, idx) => (
          <div key={`nivel-${idx}`}>
            {idx > 0 && (
              <div className={styles.connector} aria-hidden="true">
                <span className={styles.connectorDot} />
                <span className={styles.connectorLine} />
                <span className={styles.connectorDot} />
              </div>
            )}

            <div className={styles.levelRow}>
              {nivel.map((concepto) => {
                const dominio = Math.round(dominios.get(concepto.id) ?? 0);
                const estaHabilitado = habilitado(concepto, dominios, UMBRAL_HABILITACION);
                const estaDominado = dominio >= UMBRAL_HABILITACION;
                const badge = getStackBadge(concepto.tema, concepto.id);
                const proximo = proximoRepasoConcepto(concepto.id, ejercicios, estados);
                const totalItems = ejercicios.filter((e) => e.concepto === concepto.id).length;

                const cardClasses = [
                  styles.nodeCard,
                  !estaHabilitado ? styles.nodeLocked : '',
                  estaDominado ? styles.nodeMastered : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                const estadoTexto = estaDominado
                  ? 'Dominado'
                  : estaHabilitado
                    ? 'Habilitado'
                    : 'Bloqueado';

                const estadoClase = estaDominado
                  ? `${styles.stateTag} ${styles.stateMastered}`
                  : estaHabilitado
                    ? `${styles.stateTag} ${styles.stateUnlocked}`
                    : styles.stateTag;

                return (
                  <article key={concepto.id} className={cardClasses}>
                    <div className={styles.nodeTop}>
                      <span className={styles.stackBadge} style={{ color: badge.colorVar }}>
                        {badge.label}
                      </span>
                      <span className={estadoClase}>{estadoTexto}</span>
                    </div>

                    <div>
                      <h2 className={styles.nodeTitle}>{concepto.titulo}</h2>
                      <span className={styles.nodeId}>{concepto.id}</span>
                    </div>

                    <div
                      className={styles.progressTrack}
                      role="progressbar"
                      aria-valuenow={dominio}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Dominio de ${concepto.titulo}`}
                    >
                      <div className={styles.progressFill} style={{ width: `${dominio}%` }} />
                    </div>

                    <div className={styles.nodeFooter}>
                      <span>
                        Dominio: {dominio}% · Ítems publicados: {totalItems}
                      </span>
                      <span>
                        Próximo repaso:{' '}
                        {proximo ? proximo.toLocaleDateString('es-CL') : 'Sin repasar aún'}
                      </span>
                      {concepto.prerrequisitos.length > 0 && (
                        <span>Prerrequisitos: {concepto.prerrequisitos.join(', ')}</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
