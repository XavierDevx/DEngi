import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { EstadoItem } from '../domain';
import { ErrorAlmacenNoDisponible } from './errors';
import type {
  Almacen,
  EstadoItemSerializado,
  RegistroApunte,
  RegistroEstadoItem,
} from './types';

const DB_DEFAULT_NAME = 'dengi-progreso';
const DB_VERSION = 1;

interface DengiDBSchema extends DBSchema {
  estados: {
    key: string;
    value: RegistroEstadoItem;
  };
  apuntes: {
    key: string;
    value: RegistroApunte;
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
      },
    });
  } catch (err) {
    const detalle = err instanceof Error ? err.message : String(err);
    throw new ErrorAlmacenNoDisponible(
      `No se pudo abrir IndexedDB para guardar el progreso local: ${detalle}`,
    );
  }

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

    async reemplazarTodo(
      estados: RegistroEstadoItem[],
      apuntes: RegistroApunte[],
    ): Promise<void> {
      const tx = db.transaction(['estados', 'apuntes'], 'readwrite');
      const estadosStore = tx.objectStore('estados');
      const apuntesStore = tx.objectStore('apuntes');
      await estadosStore.clear();
      await apuntesStore.clear();
      for (const reg of estados) {
        await estadosStore.put(reg);
      }
      for (const apunte of apuntes) {
        await apuntesStore.put(apunte);
      }
      await tx.done;
    },

    async cerrar(): Promise<void> {
      db.close();
    },
  };
}
