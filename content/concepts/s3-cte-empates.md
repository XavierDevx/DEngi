---
id: s3-cte-empates
tema: sql
titulo: CTE, agregación y manejo de empates
prerrequisitos: [s2-joins]
estado: revisado
origen: claude
licencia: propia
---
### Modelo mental: dividir para transformar
Las **CTEs** (`WITH paso AS (...)`) permiten estructurar transformaciones en etapas legibles y testeables (similar a un pipeline paso a paso) antes de calcular rankings o filtros finales.

### Patrón para agregación y empates
```sql
WITH resumen AS (
  SELECT cliente_id, COUNT(*) AS n
  FROM pedidos
  WHERE estado <> 'cancelado'
  GROUP BY cliente_id
)
SELECT cliente_id, n
FROM resumen
WHERE n = (SELECT MAX(n) FROM resumen);
```
También puedes usar funciones de ventana (`DENSE_RANK() OVER (ORDER BY n DESC)`), que asignan rango `1` a todos los registros empatados en el máximo.

### Trampas frecuentes en producción
- **`LIMIT 1` oculta empates:** si dos clientes empatan en el máximo, `ORDER BY ... LIMIT 1` descarta arbitrariamente a uno de ellos.
- **Filtros de negocio olvidados:** excluye registros inválidos o `estado = 'cancelado'` en el `WHERE` *antes* de agrupar.
- **Agrupar por nombre en vez de ID:** dos clientes distintos pueden compartir el mismo `nombre`; agrupa siempre por la clave única (`cliente_id`).

### Documentación oficial y referencias
- [DuckDB Docs — WITH Clause (CTEs)](https://duckdb.org/docs/sql/query_syntax/with.html)
- [DuckDB Docs — Window Functions & QUALIFY](https://duckdb.org/docs/sql/window_functions.html)
- [PostgreSQL Official Docs — WITH Queries (CTEs)](https://www.postgresql.org/docs/current/queries-with.html)
- [PostgreSQL Official Docs — Window Functions](https://www.postgresql.org/docs/current/tutorial-window.html)
