import 'fake-indexeddb/auto';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { revisar } from '../src/domain';
import {
  abrirAlmacen,
  ErrorAlmacenNoDisponible,
  ErrorImportacion,
  exportar,
  importar,
  type Almacen,
} from '../src/storage';

describe('Fase 1 — Almacenamiento IndexedDB, exportación e importación versionadas', () => {
  const originalIndexedDB = globalThis.indexedDB;
  const originalIDBKeyRange = globalThis.IDBKeyRange;
  let db: Almacen | null = null;

  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory();
    globalThis.IDBKeyRange = IDBKeyRange;
  });

  afterEach(async () => {
    if (db) {
      await db.cerrar();
      db = null;
    }
    globalThis.indexedDB = originalIndexedDB;
    globalThis.IDBKeyRange = originalIDBKeyRange;
  });

  it('6. Exportar e importar 200 ítems simulados, con apuntes, deja el estado idéntico', async () => {
    db = await abrirAlmacen('dengi-test-roundtrip');
    const baseDate = new Date('2026-12-14T10:00:00.000Z');

    for (let i = 0; i < 200; i += 1) {
      const nota = i % 2 === 0 ? 'bien' : 'dificil';
      const estado = revisar(null, nota, new Date(baseDate.getTime() + i * 60_000));
      await db.guardarEstadoItem(`item-${i}`, estado);
    }
    await db.guardarApunte('s1-select-where', 'Mis apuntes propios de SELECT y WHERE.');
    await db.guardarApunte('p1-diccionarios', 'Uso de .get(clave, 0) en Python.');

    const respaldo = await exportar(db);
    expect(respaldo.version).toBeTypeOf('number');
    expect(respaldo.estados).toHaveLength(200);
    expect(respaldo.apuntes).toHaveLength(2);

    const dbDestino = await abrirAlmacen('dengi-test-destino');
    try {
      await importar(dbDestino, respaldo);
      const reexportado = await exportar(dbDestino);

      expect(reexportado.version).toBe(respaldo.version);
      expect(reexportado.estados).toEqual(respaldo.estados);
      expect(reexportado.apuntes).toEqual(respaldo.apuntes);
    } finally {
      await dbDestino.cerrar();
    }
  });

  it('7. Importar un archivo con versión de esquema desconocida lanza ErrorImportacion con mensaje legible y no modifica nada', async () => {
    db = await abrirAlmacen('dengi-test-bad-version');
    const estadoPrevio = revisar(null, 'bien', new Date('2026-12-14T10:00:00.000Z'));
    await db.guardarEstadoItem('item-previo', estadoPrevio);
    await db.guardarApunte('s1', 'Apunte intacto');

    const archivoVersionDesconocida = {
      version: 999,
      exportadoEn: '2026-12-14T10:00:00.000Z',
      estados: [],
      apuntes: [],
    };

    await expect(importar(db, archivoVersionDesconocida)).rejects.toThrow(ErrorImportacion);
    await expect(importar(db, archivoVersionDesconocida)).rejects.toThrow(/versión/i);

    const actual = await exportar(db);
    expect(actual.estados).toHaveLength(1);
    expect(actual.estados[0]?.id).toBe('item-previo');
    expect(actual.apuntes[0]?.contenido).toBe('Apunte intacto');
  });

  it('8. Importar un archivo corrupto o vacío falla sin tocar los datos existentes', async () => {
    db = await abrirAlmacen('dengi-test-corrupt');
    const estadoPrevio = revisar(null, 'facil', new Date('2026-12-14T10:00:00.000Z'));
    await db.guardarEstadoItem('item-seguro', estadoPrevio);

    await expect(importar(db, null)).rejects.toThrow(ErrorImportacion);
    await expect(importar(db, {})).rejects.toThrow(ErrorImportacion);
    await expect(importar(db, '{corrupto')).rejects.toThrow(ErrorImportacion);

    const actual = await exportar(db);
    expect(actual.estados).toHaveLength(1);
    expect(actual.estados[0]?.id).toBe('item-seguro');
  });

  it('9. Si IndexedDB no está disponible (modo privado), el almacén lo informa con un error explícito y no guarda en silencio', async () => {
    // @ts-expect-error Simulación de entorno sin IndexedDB
    globalThis.indexedDB = undefined;

    await expect(abrirAlmacen('dengi-test-unavailable')).rejects.toThrow(
      ErrorAlmacenNoDisponible,
    );
  });
});
