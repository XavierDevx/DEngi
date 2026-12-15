import { useMemo, useState } from 'react';
import type { EjercicioContenido } from '../../content';
import styles from './SqlSchemaDiagram.module.css';

interface ColumnaDef {
  nombre: string;
  tipo: string;
  clave?: 'PK' | 'FK';
}

interface TablaDef {
  nombre: 'clientes' | 'pedidos' | 'lineas_pedido' | 'productos';
  columnas: ColumnaDef[];
}

interface RelacionDef {
  desdeTabla: TablaDef['nombre'];
  desdeCol: string;
  hastaTabla: TablaDef['nombre'];
  hastaCol: string;
  cardinalidad: string;
}

const TABLAS: TablaDef[] = [
  {
    nombre: 'clientes',
    columnas: [
      { nombre: 'id', tipo: 'INT', clave: 'PK' },
      { nombre: 'nombre', tipo: 'TEXT' },
      { nombre: 'ciudad', tipo: 'TEXT NULL' },
      { nombre: 'fecha_alta', tipo: 'DATE' },
    ],
  },
  {
    nombre: 'pedidos',
    columnas: [
      { nombre: 'id', tipo: 'INT', clave: 'PK' },
      { nombre: 'cliente_id', tipo: 'INT', clave: 'FK' },
      { nombre: 'fecha', tipo: 'DATE' },
      { nombre: 'estado', tipo: 'TEXT' },
    ],
  },
  {
    nombre: 'lineas_pedido',
    columnas: [
      { nombre: 'pedido_id', tipo: 'INT', clave: 'FK' },
      { nombre: 'producto_id', tipo: 'INT', clave: 'FK' },
      { nombre: 'cantidad', tipo: 'INT' },
    ],
  },
  {
    nombre: 'productos',
    columnas: [
      { nombre: 'id', tipo: 'INT', clave: 'PK' },
      { nombre: 'nombre', tipo: 'TEXT' },
      { nombre: 'categoria', tipo: 'TEXT' },
      { nombre: 'precio', tipo: 'INT' },
    ],
  },
];

const RELACIONES: RelacionDef[] = [
  {
    desdeTabla: 'clientes',
    desdeCol: 'id',
    hastaTabla: 'pedidos',
    hastaCol: 'cliente_id',
    cardinalidad: '1 ──▶ N',
  },
  {
    desdeTabla: 'pedidos',
    desdeCol: 'id',
    hastaTabla: 'lineas_pedido',
    hastaCol: 'pedido_id',
    cardinalidad: '1 ──▶ N',
  },
  {
    desdeTabla: 'productos',
    desdeCol: 'id',
    hastaTabla: 'lineas_pedido',
    hastaCol: 'producto_id',
    cardinalidad: '1 ──▶ N',
  },
];

export interface SqlSchemaDiagramProps {
  ejercicio: EjercicioContenido;
}

export function SqlSchemaDiagram({ ejercicio }: SqlSchemaDiagramProps) {
  const [mostrarTodas, setMostrarTodas] = useState(false);

  const contexto = useMemo(() => {
    const texto = `${ejercicio.enunciado}\n${ejercicio.solucion_referencia ?? ''}`.toLowerCase();
    const activas = new Set<TablaDef['nombre']>();
    for (const t of TABLAS) {
      if (new RegExp(`\\b${t.nombre}\\b`, 'i').test(texto)) {
        activas.add(t.nombre);
      }
    }
    if (activas.size === 0) {
      TABLAS.forEach((t) => activas.add(t.nombre));
    }
    return { texto, activas };
  }, [ejercicio.enunciado, ejercicio.solucion_referencia]);

  const tablasVisibles = mostrarTodas
    ? TABLAS
    : TABLAS.filter((t) => contexto.activas.has(t.nombre));

  const relacionesVisibles = RELACIONES.filter((rel) =>
    mostrarTodas
      ? true
      : contexto.activas.has(rel.desdeTabla) && contexto.activas.has(rel.hastaTabla),
  );

  return (
    <section className={styles.wrapper} aria-label="Diagrama ER del ejercicio SQL">
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.title}>Diagrama ER del ejercicio</h3>
          <span className={styles.badge}>
            {contexto.activas.size} {contexto.activas.size === 1 ? 'tabla' : 'tablas'}
          </span>
        </div>

        {contexto.activas.size < TABLAS.length && (
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => setMostrarTodas((prev) => !prev)}
          >
            {mostrarTodas ? 'Solo tablas del ejercicio' : 'Ver esquema completo (4)'}
          </button>
        )}
      </div>

      <div className={styles.tablesGrid}>
        {tablasVisibles.map((tabla) => {
          const esActiva = contexto.activas.has(tabla.nombre);
          const cardClass = [
            styles.tableCard,
            esActiva ? styles.tableActive : styles.tableDimmed,
          ].join(' ');

          return (
            <div key={tabla.nombre} className={cardClass}>
              <div className={styles.tableHead}>
                <span>{tabla.nombre}</span>
                {esActiva && <span className={styles.activeDot} title="Usada en este ejercicio" />}
              </div>
              <ul className={styles.colList}>
                {tabla.columnas.map((col) => {
                  const mencionada = new RegExp(`\\b${col.nombre}\\b`, 'i').test(
                    ejercicio.enunciado,
                  );
                  return (
                    <li
                      key={`${tabla.nombre}.${col.nombre}`}
                      className={`${styles.colItem} ${mencionada ? styles.colMentioned : ''}`}
                    >
                      <span className={styles.colLeft}>
                        {col.clave === 'PK' && <span className={styles.keyTagPk}>PK</span>}
                        {col.clave === 'FK' && <span className={styles.keyTagFk}>FK</span>}
                        <span>{col.nombre}</span>
                      </span>
                      <span className={styles.colType}>{col.tipo}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {relacionesVisibles.length > 0 && (
        <div className={styles.relationsBox} aria-label="Relaciones entre tablas">
          {relacionesVisibles.map((rel) => (
            <div
              key={`${rel.desdeTabla}-${rel.hastaTabla}`}
              className={styles.relationRow}
            >
              <span className={styles.relationNode}>
                {rel.desdeTabla}.{rel.desdeCol}
              </span>
              <span className={styles.relationArrow}>{rel.cardinalidad}</span>
              <span className={styles.relationNode}>
                {rel.hastaTabla}.{rel.hastaCol}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
