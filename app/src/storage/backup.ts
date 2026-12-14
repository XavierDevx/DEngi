import { ErrorImportacion } from './errors';
import {
  VERSION_ESQUEMA_PROGRESO,
  type Almacen,
  type ArchivoProgreso,
  type EstadoItemSerializado,
  type MetadatosUsuario,
  type RegistroApunte,
  type RegistroEstadoItem,
} from './types';

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esFechaIsoValida(valor: unknown): valor is string {
  return typeof valor === 'string' && !Number.isNaN(Date.parse(valor));
}

function validarEstadoSerializado(valor: unknown, indice: number): EstadoItemSerializado {
  if (!esObjeto(valor)) {
    throw new ErrorImportacion(`El estado del ítem #${indice} está corrupto.`);
  }
  const {
    due,
    stability,
    difficulty,
    scheduled_days,
    learning_steps,
    reps,
    lapses,
    state,
    last_review,
  } = valor;

  if (
    !esFechaIsoValida(due) ||
    typeof stability !== 'number' ||
    !Number.isFinite(stability) ||
    typeof difficulty !== 'number' ||
    !Number.isFinite(difficulty) ||
    typeof scheduled_days !== 'number' ||
    !Number.isFinite(scheduled_days) ||
    typeof learning_steps !== 'number' ||
    !Number.isFinite(learning_steps) ||
    typeof reps !== 'number' ||
    !Number.isFinite(reps) ||
    typeof lapses !== 'number' ||
    !Number.isFinite(lapses) ||
    typeof state !== 'number'
  ) {
    throw new ErrorImportacion(`Campos FSRS inválidos en el estado del ítem #${indice}.`);
  }

  if (last_review !== undefined && !esFechaIsoValida(last_review)) {
    throw new ErrorImportacion(`Fecha last_review inválida en el estado del ítem #${indice}.`);
  }

  const limpio: EstadoItemSerializado = {
    due,
    stability,
    difficulty,
    scheduled_days,
    learning_steps,
    reps,
    lapses,
    state: state as EstadoItemSerializado['state'],
  };
  if (last_review !== undefined) {
    limpio.last_review = last_review;
  }
  return limpio;
}

function validarMeta(valor: unknown): MetadatosUsuario | undefined {
  if (valor === undefined) {
    return undefined;
  }
  if (!esObjeto(valor)) {
    throw new ErrorImportacion('El bloque de metadatos del archivo de progreso es inválido.');
  }
  const { fechasSesion, ultimaExportacion, disparadorHabito } = valor;
  if (
    !Array.isArray(fechasSesion) ||
    !fechasSesion.every((f) => typeof f === 'string') ||
    (ultimaExportacion !== null && !esFechaIsoValida(ultimaExportacion)) ||
    typeof disparadorHabito !== 'string'
  ) {
    throw new ErrorImportacion('Campos de metadatos inválidos en el archivo de progreso.');
  }
  return {
    fechasSesion: [...fechasSesion],
    ultimaExportacion,
    disparadorHabito,
  };
}

function validarArchivoProgreso(entrada: unknown): {
  estados: RegistroEstadoItem[];
  apuntes: RegistroApunte[];
  meta?: MetadatosUsuario;
} {
  let payload: unknown = entrada;

  if (typeof entrada === 'string') {
    if (entrada.trim().length === 0) {
      throw new ErrorImportacion('El archivo de progreso está vacío.');
    }
    try {
      payload = JSON.parse(entrada);
    } catch {
      throw new ErrorImportacion('El archivo de progreso está corrupto o no es JSON válido.');
    }
  }

  if (!esObjeto(payload)) {
    throw new ErrorImportacion('Formato de archivo de progreso inválido.');
  }

  if (typeof payload.version !== 'number' || !Number.isInteger(payload.version)) {
    throw new ErrorImportacion('El archivo de progreso no declara una versión de esquema válida.');
  }

  if (payload.version !== VERSION_ESQUEMA_PROGRESO) {
    throw new ErrorImportacion(
      `Versión de esquema desconocida (${payload.version}). Esta aplicación soporta la versión ${VERSION_ESQUEMA_PROGRESO}.`,
    );
  }

  if (!Array.isArray(payload.estados) || !Array.isArray(payload.apuntes)) {
    throw new ErrorImportacion('El archivo de progreso debe contener listas válidas de estados y apuntes.');
  }

  const estados: RegistroEstadoItem[] = payload.estados.map((item, idx) => {
    if (!esObjeto(item) || typeof item.id !== 'string' || item.id.length === 0) {
      throw new ErrorImportacion(`Registro de estado inválido en la posición ${idx}.`);
    }
    return {
      id: item.id,
      estado: validarEstadoSerializado(item.estado, idx),
    };
  });

  const apuntes: RegistroApunte[] = payload.apuntes.map((item, idx) => {
    if (
      !esObjeto(item) ||
      typeof item.conceptoId !== 'string' ||
      item.conceptoId.length === 0 ||
      typeof item.contenido !== 'string' ||
      !esFechaIsoValida(item.actualizadoEn)
    ) {
      throw new ErrorImportacion(`Registro de apunte inválido en la posición ${idx}.`);
    }
    return {
      conceptoId: item.conceptoId,
      contenido: item.contenido,
      actualizadoEn: item.actualizadoEn,
    };
  });

  const meta = validarMeta(payload.meta);

  return { estados, apuntes, meta };
}

export async function exportar(
  db: Almacen,
  ahora: Date = new Date(),
): Promise<ArchivoProgreso> {
  const [estados, apuntes, meta] = await Promise.all([
    db.listarEstados(),
    db.listarApuntes(),
    db.obtenerMeta(),
  ]);
  return {
    version: VERSION_ESQUEMA_PROGRESO,
    exportadoEn: ahora.toISOString(),
    estados,
    apuntes,
    meta,
  };
}

export async function importar(db: Almacen, archivo: unknown): Promise<void> {
  const { estados, apuntes, meta } = validarArchivoProgreso(archivo);
  await db.reemplazarTodo(estados, apuntes, meta);
}
