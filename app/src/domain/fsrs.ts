import { createEmptyCard, fsrs, Rating, type Grade } from 'ts-fsrs';
import { FSRS_CONFIG } from './config';
import type { Calificacion, EstadoItem } from './types';

const scheduler = fsrs(FSRS_CONFIG);

const MAPA_CALIFICACION: Record<Calificacion, Grade> = {
  otra_vez: Rating.Again,
  dificil: Rating.Hard,
  bien: Rating.Good,
  facil: Rating.Easy,
};

export function revisar(
  estado: EstadoItem | null,
  nota: Calificacion,
  ahora: Date,
): EstadoItem {
  const tarjetaActual = estado ?? createEmptyCard(ahora);
  const grade = MAPA_CALIFICACION[nota];
  const resultado = scheduler.next(tarjetaActual, ahora, grade);
  return resultado.card;
}

export function recuerdo(estado: EstadoItem | null, ahora: Date): number {
  if (!estado) {
    return 0;
  }
  const valor = scheduler.retrievability(estado, ahora);
  if (!Number.isFinite(valor)) {
    return 0;
  }
  return Math.min(1, Math.max(0, valor));
}
