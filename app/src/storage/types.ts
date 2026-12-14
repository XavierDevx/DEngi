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

export interface MetadatosUsuario {
  fechasSesion: string[];
  ultimaExportacion: string | null;
  disparadorHabito: string;
}

export interface ArchivoProgreso {
  version: number;
  exportadoEn: string;
  estados: RegistroEstadoItem[];
  apuntes: RegistroApunte[];
  meta?: MetadatosUsuario;
}

export interface Almacen {
  guardarEstadoItem(id: string, estado: EstadoItem): Promise<void>;
  obtenerEstadoItem(id: string): Promise<EstadoItem | null>;
  listarEstados(): Promise<RegistroEstadoItem[]>;
  guardarApunte(conceptoId: string, contenido: string, ahora?: Date): Promise<void>;
  obtenerApunte(conceptoId: string): Promise<RegistroApunte | null>;
  listarApuntes(): Promise<RegistroApunte[]>;
  obtenerMeta(): Promise<MetadatosUsuario>;
  guardarMeta(meta: MetadatosUsuario): Promise<void>;
  registrarSesionHoy(fechaDia: string): Promise<MetadatosUsuario>;
  registrarExportacion(ahora?: Date): Promise<MetadatosUsuario>;
  reemplazarTodo(
    estados: RegistroEstadoItem[],
    apuntes: RegistroApunte[],
    meta?: MetadatosUsuario,
  ): Promise<void>;
  cerrar(): Promise<void>;
}
