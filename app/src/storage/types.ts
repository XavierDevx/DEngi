import type { EstadoItem } from '../domain';

export const VERSION_ESQUEMA_PROGRESO = 1;

export interface EstadoItemSerializado {
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: EstadoItem['state'];
  last_review?: string;
}

export interface RegistroEstadoItem {
  id: string;
  estado: EstadoItemSerializado;
}

export interface RegistroApunte {
  conceptoId: string;
  contenido: string;
  actualizadoEn: string;
}

export interface ArchivoProgreso {
  version: number;
  exportadoEn: string;
  estados: RegistroEstadoItem[];
  apuntes: RegistroApunte[];
}

export interface Almacen {
  guardarEstadoItem(id: string, estado: EstadoItem): Promise<void>;
  obtenerEstadoItem(id: string): Promise<EstadoItem | null>;
  listarEstados(): Promise<RegistroEstadoItem[]>;
  guardarApunte(conceptoId: string, contenido: string, ahora?: Date): Promise<void>;
  obtenerApunte(conceptoId: string): Promise<RegistroApunte | null>;
  listarApuntes(): Promise<RegistroApunte[]>;
  reemplazarTodo(estados: RegistroEstadoItem[], apuntes: RegistroApunte[]): Promise<void>;
  cerrar(): Promise<void>;
}
