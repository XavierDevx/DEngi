import type { EjercicioContenido } from '../content';
import {
  compararResultados,
  TOLERANCIA_NUMERICA_SQL,
  type Fila,
  type ResultadoComparacionSql,
} from '../domain';
import { ensureDuckDb } from './duckdbSmoke';

export const TABLAS_DATASET = ['clientes', 'productos', 'pedidos', 'lineas_pedido'] as const;

export interface ResultadoConsultaSql {
  columnas: string[];
  filas: Fila[];
  tiempoMs: number;
}

export interface ResultadoVerificacionSql {
  paso: boolean;
  pasoVisible: boolean;
  pasoOculto?: boolean;
  resultadoUsuario: ResultadoConsultaSql;
  comparacionVisible: ResultadoComparacionSql;
  mensaje: string;
}

export interface ResultadoImportacionTabla {
  tabla: string;
  filas: number;
  columnas: string[];
}

const datasetsCargados = new Set<'visible' | 'oculto'>();

function normalizarValor(valor: unknown): unknown {
  if (valor === null || valor === undefined) {
    return null;
  }
  if (typeof valor === 'bigint') {
    const num = Number(valor);
    return Number.isSafeInteger(num) ? num : valor.toString();
  }
  return valor;
}

function normalizarFila(raw: Record<string, unknown>): Fila {
  const salida: Fila = {};
  for (const [clave, valor] of Object.entries(raw)) {
    salida[clave] = normalizarValor(valor);
  }
  return salida;
}

function sanitizarNombreTabla(nombreArchivo: string): string {
  const sinExt = nombreArchivo.replace(/\.(csv|parquet)$/i, '');
  const limpio = sinExt
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!limpio) {
    return 'tabla_importada';
  }
  return /^[0-9]/.test(limpio) ? `t_${limpio}` : limpio;
}

async function asegurarDataset(variante: 'visible' | 'oculto'): Promise<void> {
  if (datasetsCargados.has(variante)) {
    return;
  }

  const { session } = await ensureDuckDb();
  const baseUrl = import.meta.env.BASE_URL || '/';
  const schema = variante === 'oculto' ? 'oculto' : 'main';
  const conn = await session.db.connect();

  try {
    if (schema !== 'main') {
      await conn.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
    }

    for (const tabla of TABLAS_DATASET) {
      const url = `${baseUrl}datasets/${variante}/${tabla}.csv`;
      const resp = await fetch(url);
      if (!resp.ok) {
        throw new Error(`No se pudo descargar el dataset ${variante}/${tabla}.csv (HTTP ${resp.status}).`);
      }
      const csvText = await resp.text();
      const virtualPath = `${variante}_${tabla}.csv`;
      await session.db.registerFileText(virtualPath, csvText);
      await conn.query(
        `CREATE OR REPLACE TABLE ${schema}.${tabla} AS SELECT * FROM read_csv_auto('${virtualPath}', header=true)`,
      );
    }

    datasetsCargados.add(variante);
  } finally {
    await conn.close();
  }
}

export async function ejecutarConsultaSql(
  sql: string,
  variante: 'visible' | 'oculto' = 'visible',
): Promise<ResultadoConsultaSql> {
  const consulta = sql.trim();
  if (!consulta) {
    throw new Error('Escribe una consulta SQL antes de ejecutar.');
  }

  await asegurarDataset(variante);
  const { session } = await ensureDuckDb();
  const schema = variante === 'oculto' ? 'oculto' : 'main';

  const inicio = performance.now();
  const conn = await session.db.connect();
  try {
    await conn.query(`SET search_path = '${schema}'`);
    const tabla = await conn.query(consulta);
    const columnas = tabla.schema.fields.map((field: { name: string }) => field.name);
    const filas = tabla
      .toArray()
      .map((row: { toJSON: () => Record<string, unknown> }) => normalizarFila(row.toJSON()));
    const tiempoMs = Math.round(performance.now() - inicio);
    return { columnas, filas, tiempoMs };
  } catch (err) {
    const detalle = err instanceof Error ? err.message : String(err);
    throw new Error(`Error SQL: ${detalle}`);
  } finally {
    await conn.close();
  }
}

export async function verificarEjercicioSql(
  sqlUsuario: string,
  ejercicio: EjercicioContenido,
): Promise<ResultadoVerificacionSql> {
  const referencia = ejercicio.solucion_referencia?.trim();
  if (!referencia) {
    throw new Error('Este ejercicio SQL no declara una solucion_referencia.');
  }

  const opciones = {
    ordenRelevante: Boolean(ejercicio.orden_relevante),
    tolerancia: TOLERANCIA_NUMERICA_SQL,
  };

  const [resultadoUsuario, resultadoEsperado] = await Promise.all([
    ejecutarConsultaSql(sqlUsuario, 'visible'),
    ejecutarConsultaSql(referencia, 'visible'),
  ]);

  const comparacionVisible = compararResultados(
    resultadoUsuario.filas,
    resultadoEsperado.filas,
    opciones,
  );

  if (!comparacionVisible.igual) {
    const msgOrden =
      opciones.ordenRelevante &&
      comparacionVisible.faltantes.length === 0 &&
      comparacionVisible.sobrantes.length === 0
        ? 'Las filas coinciden, pero el orden no coincide con el ORDER BY esperado.'
        : `Resultado distinto al esperado (${comparacionVisible.faltantes.length} faltantes, ${comparacionVisible.sobrantes.length} sobrantes).`;

    return {
      paso: false,
      pasoVisible: false,
      resultadoUsuario,
      comparacionVisible,
      mensaje: msgOrden,
    };
  }

  if (ejercicio.verificacion === 'resultado_y_datos_ocultos') {
    const [ocultoUsuario, ocultoEsperado] = await Promise.all([
      ejecutarConsultaSql(sqlUsuario, 'oculto'),
      ejecutarConsultaSql(referencia, 'oculto'),
    ]);

    const comparacionOculto = compararResultados(
      ocultoUsuario.filas,
      ocultoEsperado.filas,
      opciones,
    );

    if (!comparacionOculto.igual) {
      return {
        paso: false,
        pasoVisible: true,
        pasoOculto: false,
        resultadoUsuario,
        comparacionVisible,
        mensaje:
          'Coincide con los datos visibles, pero falló al evaluarse sobre el conjunto de datos ocultos. Revisa filtros, empates o valores fijos.',
      };
    }

    return {
      paso: true,
      pasoVisible: true,
      pasoOculto: true,
      resultadoUsuario,
      comparacionVisible,
      mensaje: 'Solución verificada en datos visibles y datos ocultos.',
    };
  }

  return {
    paso: true,
    pasoVisible: true,
    resultadoUsuario,
    comparacionVisible,
    mensaje: 'Resultado idéntico a la solución de referencia.',
  };
}

export async function importarArchivoTabla(file: File): Promise<ResultadoImportacionTabla> {
  const lower = file.name.toLowerCase();
  const esCsv = lower.endsWith('.csv');
  const esParquet = lower.endsWith('.parquet');
  if (!esCsv && !esParquet) {
    throw new Error('Formato no soportado. Arrastra o selecciona un archivo .csv o .parquet.');
  }

  await asegurarDataset('visible');
  const { session } = await ensureDuckDb();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const tabla = sanitizarNombreTabla(file.name);
  const virtualPath = `user_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

  await session.db.registerFileBuffer(virtualPath, bytes);
  const conn = await session.db.connect();
  try {
    const lector = esCsv
      ? `read_csv_auto('${virtualPath}', header=true)`
      : `read_parquet('${virtualPath}')`;
    await conn.query(`CREATE OR REPLACE TABLE main."${tabla}" AS SELECT * FROM ${lector}`);
    const preview = await conn.query(`SELECT * FROM main."${tabla}" LIMIT 1`);
    const columnas = preview.schema.fields.map((field: { name: string }) => field.name);
    const countRes = await conn.query(`SELECT COUNT(*) AS n FROM main."${tabla}"`);
    const first = countRes.toArray()[0]?.toJSON() as Record<string, unknown> | undefined;
    const filas = first ? Number(first.n ?? 0) : 0;
    return { tabla, filas, columnas };
  } catch (err) {
    const detalle = err instanceof Error ? err.message : String(err);
    throw new Error(`No se pudo importar ${file.name}: ${detalle}`);
  } finally {
    await conn.close();
  }
}
