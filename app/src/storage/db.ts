import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { EstadoItem } from '../domain';
import { ErrorAlmacenNoDisponible } from './errors';
import type {
  Almacen,
  EstadoItemSerializado,
  MetadatosUsuario,
  RegistroApunte,
  RegistroEstadoItem,
} from './types';

const DB_DEFAULT_NAME = 'dengi-progreso';
const DB_VERSION = 2;
const META_KEY_PRINCIPAL = 'usuario';

const META_POR_DEFECTO: MetadatosUsuario = {
  fechasSesion: [],
  ultimaExportacion: null,
  disparadorHabito: '',
};

interface RegistroMeta {
  clave: string;
  valor: MetadatosUsuario;
}

interface DengiDBSchema extends DBSchema {
  estados: {
    key: string;
    value: RegistroEstadoItem;
  };
  apuntes: {
    key: string;
    value: RegistroApunte;
  };
  meta: {
    key: string;
    value: RegistroMeta;
  };
}

export function serializarEstado(estado: EstadoItem): EstadoItemSerializado {
  const base: EstadoItemSerializado = {
    due: estado.due.toISOString(),
    stability: estado.stability,
    difficulty: estado.difficulty,
    scheduled_days: estado.scheduled_days,
    learning_steps: estado.learning_steps,
    reps: estado.reps,
    lapses: estado.lapses,
    state: estado.state,
  };
  if (estado.last_review) {
    base.last_review = estado.last_review.toISOString();
  }
  return base;
}

export function deserializarEstado(raw: EstadoItemSerializado): EstadoItem {
  const card: EstadoItem = {
    due: new Date(raw.due),
    stability: raw.stability,
    difficulty: raw.difficulty,
    scheduled_days: raw.scheduled_days,
    learning_steps: raw.learning_steps,
    reps: raw.reps,
    lapses: raw.lapses,
    state: raw.state,
  };
  if (raw.last_review !== undefined) {
    card.last_review = new Date(raw.last_review);
  }
  return card;
}

export async function abrirAlmacen(nombreDb: string = DB_DEFAULT_NAME): Promise<Almacen> {
  if (typeof globalThis.indexedDB === 'undefined' || globalThis.indexedDB === null) {
    throw new ErrorAlmacenNoDisponible(
      'IndexedDB no está disponible en este navegador (posible modo privado restringido). El progreso no puede guardarse.',
    );
  }

  let db: IDBPDatabase<DengiDBSchema>;
  try {
    db = await openDB<DengiDBSchema>(nombreDb, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains('estados')) {
          database.createObjectStore('estados', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('apuntes')) {
          database.createObjectStore('apuntes', { keyPath: 'conceptoId' });
        }
        if (!database.objectStoreNames.contains('meta')) {
          database.createObjectStore('meta', { keyPath: 'clave' });
        }
      },
    });
  } catch (err) {
    const detalle = err instanceof Error ? err.message : String(err);
    throw new ErrorAlmacenNoDisponible(
      `No se pudo abrir IndexedDB para guardar el progreso local: ${detalle}`,
    );
  }

  const obtenerMeta = async (): Promise<MetadatosUsuario> => {
    const registro = await db.get('meta', META_KEY_PRINCIPAL);
    if (!registro) {
      return { ...META_POR_DEFECTO, fechasSesion: [] };
    }
    return {
      fechasSesion: [...registro.valor.fechasSesion],
      ultimaExportacion: registro.valor.ultimaExportacion,
      disparadorHabito: registro.valor.disparadorHabito,
    };
  };

  const guardarMeta = async (meta: MetadatosUsuario): Promise<void> => {
    await db.put('meta', {
      clave: META_KEY_PRINCIPAL,
      valor: {
        fechasSesion: Array.from(new Set(meta.fechasSesion)).sort(),
        ultimaExportacion: meta.ultimaExportacion,
        disparadorHabito: meta.disparadorHabito,
      },
    });
  };

  return {
    async guardarEstadoItem(id: string, estado: EstadoItem): Promise<void> {
      await db.put('estados', { id, estado: serializarEstado(estado) });
    },

    async obtenerEstadoItem(id: string): Promise<EstadoItem | null> {
      const registro = await db.get('estados', id);
      return registro ? deserializarEstado(registro.estado) : null;
    },

    async listarEstados(): Promise<RegistroEstadoItem[]> {
      const todos = await db.getAll('estados');
      return todos.sort((a, b) => a.id.localeCompare(b.id));
    },

    async guardarApunte(
      conceptoId: string,
      contenido: string,
      ahora: Date = new Date(),
    ): Promise<void> {
      await db.put('apuntes', {
        conceptoId,
        contenido,
        actualizadoEn: ahora.toISOString(),
      });
    },

    async obtenerApunte(conceptoId: string): Promise<RegistroApunte | null> {
      const registro = await db.get('apuntes', conceptoId);
      return registro ?? null;
    },

    async listarApuntes(): Promise<RegistroApunte[]> {
      const todos = await db.getAll('apuntes');
      return todos.sort((a, b) => a.conceptoId.localeCompare(b.conceptoId));
    },

    obtenerMeta,
    guardarMeta,

    async registrarSesionHoy(fechaDia: string): Promise<MetadatosUsuario> {
      const actual = await obtenerMeta();
      const fechas = Array.from(new Set([...actual.fechasSesion, fechaDia])).sort();
      const siguiente: MetadatosUsuario = {
        ...actual,
        fechasSesion: fechas,
      };
      await guardarMeta(siguiente);
      return siguiente;
    },

    async registrarExportacion(ahora: Date = new Date()): Promise<MetadatosUsuario> {
      const actual = await obtenerMeta();
      const siguiente: MetadatosUsuario = {
        ...actual,
        ultimaExportacion: ahora.toISOString(),
      };
      await guardarMeta(siguiente);
      return siguiente;
    },

    async reemplazarTodo(
      estados: RegistroEstadoItem[],
      apuntes: RegistroApunte[],
      meta?: MetadatosUsuario,
    ): Promise<void> {
      const tx = db.transaction(['estados', 'apuntes', 'meta'], 'readwrite');
      const estadosStore = tx.objectStore('estados');
      const apuntesStore = tx.objectStore('apuntes');
      const metaStore = tx.objectStore('meta');
      await estadosStore.clear();
      await apuntesStore.clear();
      for (const reg of estados) {
        await estadosStore.put(reg);
      }
      for (const apunte of apuntes) {
        await apuntesStore.put(apunte);
      }
      if (meta) {
        await metaStore.put({
          clave: META_KEY_PRINCIPAL,
          valor: {
            fechasSesion: Array.from(new Set(meta.fechasSesion)).sort(),
            ultimaExportacion: meta.ultimaExportacion,
            disparadorHabito: meta.disparadorHabito,
          },
        });
      }
      await tx.done;
    },

    async cerrar(): Promise<void> {
      db.close();
    },
  };
}
