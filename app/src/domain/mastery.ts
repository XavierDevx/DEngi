import { UMBRAL_HABILITACION } from './config';
import { recuerdo } from './fsrs';
import type { Concepto, EstadoItem } from './types';

export function dominioConcepto(
  idsItems: string[],
  estados: Map<string, EstadoItem>,
  ahora: Date,
): number {
  if (idsItems.length === 0) {
    return 0;
  }

  let suma = 0;
  for (const id of idsItems) {
    const estado = estados.get(id) ?? null;
    suma += recuerdo(estado, ahora);
  }

  return (suma / idsItems.length) * 100;
}

export function habilitado(
  concepto: Concepto,
  dominios: Map<string, number>,
  umbral: number = UMBRAL_HABILITACION,
): boolean {
  if (concepto.prerrequisitos.length === 0) {
    return true;
  }

  return concepto.prerrequisitos.every((prereqId) => {
    const dominio = dominios.get(prereqId) ?? 0;
    return dominio >= umbral;
  });
}
