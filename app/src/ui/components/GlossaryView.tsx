import { useMemo, useState } from 'react';
import styles from './GlossaryView.module.css';

type StackFilter = 'Todos' | 'SQL' | 'Python' | 'CI/CD' | 'Docker' | 'AWS';

interface TerminoGlosario {
  id: string;
  termino: string;
  stack: Exclude<StackFilter, 'Todos'>;
  colorVar: string;
  definicion: string;
  ejemplo: string;
  docUrl: string;
  docLabel: string;
}

const TERMINOS: TerminoGlosario[] = [
  {
    id: 'null-3vl',
    termino: 'NULL y lógica de tres valores (3VL)',
    stack: 'SQL',
    colorVar: 'var(--stack-sql)',
    definicion:
      'NULL representa ausencia de dato o valor desconocido. Comparar con = o <> produce UNKNOWN, por lo que WHERE descarta la fila; usa IS NULL, IS NOT NULL o IS DISTINCT FROM.',
    ejemplo: "SELECT id, nombre\nFROM clientes\nWHERE ciudad IS NULL;",
    docUrl: 'https://www.postgresql.org/docs/current/functions-comparison.html',
    docLabel: 'PostgreSQL Docs · Comparison & NULL',
  },
  {
    id: 'left-anti-join',
    termino: 'LEFT JOIN y Anti-Join',
    stack: 'SQL',
    colorVar: 'var(--stack-sql)',
    definicion:
      'LEFT JOIN conserva todas las filas de la tabla izquierda. Si filtras WHERE derecha.clave IS NULL obtienes un Anti-Join: registros de la izquierda sin ninguna coincidencia en la derecha.',
    ejemplo:
      'SELECT pr.id, pr.nombre\nFROM productos pr\nLEFT JOIN lineas_pedido lp ON lp.producto_id = pr.id\nWHERE lp.pedido_id IS NULL;',
    docUrl: 'https://duckdb.org/docs/sql/query_syntax/from.html',
    docLabel: 'DuckDB Docs · JOIN Clauses',
  },
  {
    id: 'cte-with',
    termino: 'CTE (Common Table Expression · WITH)',
    stack: 'SQL',
    colorVar: 'var(--stack-sql)',
    definicion:
      'Consulta temporal nombrada al inicio de un SELECT que divide una transformación compleja en pasos legibles y reutilizables.',
    ejemplo:
      "WITH activos AS (\n  SELECT cliente_id, COUNT(*) AS n\n  FROM pedidos\n  WHERE estado <> 'cancelado'\n  GROUP BY cliente_id\n)\nSELECT * FROM activos WHERE n >= 5;",
    docUrl: 'https://duckdb.org/docs/sql/query_syntax/with.html',
    docLabel: 'DuckDB Docs · WITH Clause',
  },
  {
    id: 'window-dense-rank',
    termino: 'Funciones de ventana (DENSE_RANK / ROW_NUMBER)',
    stack: 'SQL',
    colorVar: 'var(--stack-sql)',
    definicion:
      'Calculan métricas o rankings sobre un conjunto de filas relacionadas sin colapsarlas como GROUP BY. DENSE_RANK() preserva todos los empates con el mismo rango.',
    ejemplo:
      'SELECT cliente_id, total,\n       DENSE_RANK() OVER (ORDER BY total DESC) AS rk\nFROM resumen_clientes;',
    docUrl: 'https://duckdb.org/docs/sql/window_functions.html',
    docLabel: 'DuckDB Docs · Window Functions',
  },
  {
    id: 'dict-get',
    termino: 'dict.get(clave, defecto)',
    stack: 'Python',
    colorVar: 'var(--stack-python)',
    definicion:
      'Accede de forma segura a una clave en un diccionario devolviendo un valor por defecto si no existe, evitando excepciones KeyError al acumular conteos o limpiar JSON.',
    ejemplo:
      'totales = {}\nfor fila in filas:\n    k = fila.get("categoria", "desconocida")\n    totales[k] = totales.get(k, 0) + fila.get("monto", 0)',
    docUrl: 'https://docs.python.org/3/library/stdtypes.html#dict.get',
    docLabel: 'Python Docs · dict.get()',
  },
  {
    id: 'list-comprehension',
    termino: 'List Comprehension con filtrado',
    stack: 'Python',
    colorVar: 'var(--stack-python)',
    definicion:
      'Expresión concisa para transformar y filtrar colecciones en memoria sin mutar la lista original, muy usada en limpieza previa a cargar datos.',
    ejemplo:
      'validos = [\n    r["ciudad"].strip().lower()\n    for r in registros\n    if isinstance(r.get("ciudad"), str) and r["ciudad"].strip()\n]',
    docUrl: 'https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions',
    docLabel: 'Python Docs · List Comprehensions',
  },
  {
    id: 'dag',
    termino: 'DAG (Grafo Acíclico Dirigido)',
    stack: 'CI/CD',
    colorVar: 'var(--stack-cicd)',
    definicion:
      'Estructura de dependencias sin ciclos usada en orquestadores de datos (Airflow, dbt, Dagster) y en DEngi para garantizar que cada tarea o concepto se ejecute después de sus prerrequisitos.',
    ejemplo:
      'extract_raw -> clean_staging -> build_marts -> run_quality_tests',
    docUrl: 'https://docs.getdbt.com/terms/dag',
    docLabel: 'dbt Docs · DAG Concept',
  },
  {
    id: 'dockerfile-multistage',
    termino: 'Contenedor reproducible (Docker)',
    stack: 'Docker',
    colorVar: 'var(--stack-docker)',
    definicion:
      'Empaqueta código, dependencias y runtime en una imagen inmutable para que un pipeline corra igual en local, CI y producción.',
    ejemplo:
      'FROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["python", "pipeline.py"]',
    docUrl: 'https://docs.docker.com/get-started/docker-overview/',
    docLabel: 'Docker Official Docs',
  },
  {
    id: 's3-parquet',
    termino: 'Data Lake en S3 + Formato Parquet',
    stack: 'AWS',
    colorVar: 'var(--stack-aws)',
    definicion:
      'Almacenar particiones en S3 usando Parquet (columnar y comprimido) reduce drásticamente el volumen escaneado y el costo en motores analíticos como Athena, Redshift o DuckDB.',
    ejemplo:
      "SELECT categoria, SUM(monto)\nFROM read_parquet('s3://mi-bucket/ventas/anio=2026/*.parquet')\nGROUP BY categoria;",
    docUrl: 'https://docs.aws.amazon.com/athena/latest/ug/columnar-storage.html',
    docLabel: 'AWS Docs · Columnar Storage (Parquet)',
  },
];

const FILTROS: StackFilter[] = ['Todos', 'SQL', 'Python', 'CI/CD', 'Docker', 'AWS'];

export function GlossaryView() {
  const [consulta, setConsulta] = useState('');
  const [stackActivo, setStackActivo] = useState<StackFilter>('Todos');
  const [copiadoId, setCopiadoId] = useState<string | null>(null);

  const filtrados = useMemo(() => {
    const q = consulta.trim().toLowerCase();
    return TERMINOS.filter((item) => {
      if (stackActivo !== 'Todos' && item.stack !== stackActivo) return false;
      if (!q) return true;
      return (
        item.termino.toLowerCase().includes(q) ||
        item.definicion.toLowerCase().includes(q) ||
        item.ejemplo.toLowerCase().includes(q)
      );
    });
  }, [consulta, stackActivo]);

  const handleCopy = async (id: string, texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoId(id);
      setTimeout(() => setCopiadoId((curr) => (curr === id ? null : curr)), 1500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Glosario y Ejemplos de Referencia</h1>
        <p className={styles.subtitle}>
          Términos clave de ingeniería de datos con patrones reutilizables similares a los
          ejercicios de SQL Lab y Python Lab.
        </p>
      </div>

      <div className={styles.controls}>
        <input
          type="search"
          className={styles.searchInput}
          aria-label="Buscar término en el glosario"
          placeholder="Buscar término, patrón o palabra clave (ej. LEFT JOIN, NULL, dict.get)..."
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
        />

        <div className={styles.filters} role="group" aria-label="Filtrar por tecnología">
          {FILTROS.map((f) => (
            <button
              key={f}
              type="button"
              className={`${styles.filterBtn} ${stackActivo === f ? styles.filterBtnActive : ''}`}
              onClick={() => setStackActivo(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.grid}>
        {filtrados.map((item) => (
          <article key={item.id} className={styles.card}>
            <div className={styles.cardTop}>
              <h2 className={styles.term}>{item.termino}</h2>
              <span className={styles.stackTag} style={{ color: item.colorVar }}>
                {item.stack}
              </span>
            </div>

            <p className={styles.definition}>{item.definicion}</p>

            <div className={styles.exampleWrap}>
              <div className={styles.exampleLabel}>
                <span>Ejemplo de patrón</span>
                <button
                  type="button"
                  className={styles.copyBtn}
                  onClick={() => void handleCopy(item.id, item.ejemplo)}
                >
                  {copiadoId === item.id ? 'Copiado' : 'Copiar'}
                </button>
              </div>
              <pre className={styles.code}>
                <code>{item.ejemplo}</code>
              </pre>
            </div>

            <a
              href={item.docUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.docLink}
            >
              {item.docLabel} ↗
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
