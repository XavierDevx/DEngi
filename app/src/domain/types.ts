import type { Card } from 'ts-fsrs';

export type Calificacion = 'otra_vez' | 'dificil' | 'bien' | 'facil';

export type Tema = 'sql' | 'python' | 'aws' | 'cicd';

export type TipoItem = 'sql' | 'python' | 'pregunta';

export type EstadoItem = Card;

export interface Concepto {
  id: string;
  tema: Tema;
  titulo: string;
  prerrequisitos: string[];
}

export interface ItemEstudio {
  id: string;
  conceptoId: string;
  tipo: TipoItem;
}

export interface EntradaSesion {
  conceptos: Concepto[];
  items: ItemEstudio[];
  estados: Map<string, EstadoItem>;
  umbral?: number;
}

export interface Sesion {
  repasos: ItemEstudio[];
  ejercicios: ItemEstudio[];
  nuevos: ItemEstudio[];
}

export type Fila = Record<string, unknown>;

export interface OpcionesComparacionSql {
  ordenRelevante: boolean;
  tolerancia: number;
}

export interface ResultadoComparacionSql {
  igual: boolean;
  faltantes: Fila[];
  sobrantes: Fila[];
}
