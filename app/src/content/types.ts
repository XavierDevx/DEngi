import type { Tema, TipoItem } from '../domain';

export type EstadoContenido = 'borrador' | 'revisado';
export type OrigenContenido = 'propio' | 'claude';

export interface ConceptoContenido {
  id: string;
  tema: Tema;
  titulo: string;
  prerrequisitos: string[];
  estado: EstadoContenido;
  origen: OrigenContenido;
  licencia: string;
  cuerpo: string;
}

export interface CasoPruebaPython {
  args: unknown[];
  esperado: unknown;
}

export interface EjercicioContenido {
  id: string;
  concepto: string;
  tipo: TipoItem;
  dificultad: number;
  pistas?: string[];
  estado: EstadoContenido;
  origen: OrigenContenido;
  licencia: string;
  enunciado: string;
  explicacion: string;
  opciones?: string[];
  correcta?: number;
  servicio?: string;
  via?: 'practica' | 'teorica';
  no_reproduce?: string;
  verificacion?: 'resultado' | 'resultado_y_datos_ocultos';
  orden_relevante?: boolean;
  solucion_referencia?: string;
  funcion?: string;
  codigo_inicial?: string;
  casos?: CasoPruebaPython[];
  casos_ocultos?: CasoPruebaPython[];
  librerias?: string[];
}

export interface ContenidoCompilado {
  conceptos: ConceptoContenido[];
  ejercicios: EjercicioContenido[];
}
