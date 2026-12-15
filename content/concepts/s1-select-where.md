---
id: s1-select-where
tema: sql
titulo: Seleccionar y filtrar filas
prerrequisitos: []
estado: revisado
origen: claude
licencia: propia
---
### Modelo mental y orden lógico de evaluación
Aunque escribes `SELECT` al principio, el motor SQL evalúa la consulta en este orden lógico:
`FROM` → `WHERE` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`.

### Sintaxis base
```sql
SELECT DISTINCT columna1, columna2
FROM tabla
WHERE condicion
ORDER BY columna1 DESC;
```

### Puntos críticos en ingeniería de datos
- **Lógica de tres valores (`NULL`):** `NULL` significa dato desconocido, no cero ni cadena vacía. `ciudad = NULL` y `ciudad <> 'Santiago'` evalúan a `UNKNOWN` para filas nulas; usa siempre `IS NULL`, `IS NOT NULL` o `IS DISTINCT FROM`.
- **`COUNT(*)` vs `COUNT(columna)`:** `COUNT(*)` cuenta filas totales; `COUNT(columna)` ignora las filas donde esa columna es `NULL`.
- **Precedencia booleana:** `AND` se evalúa antes que `OR`. Usa paréntesis explícitos al mezclar ambos operadores.
- **Rangos de fecha/timestamp:** Prefiere rangos semiabiertos (`fecha >= '2026-02-01' AND fecha < '2026-03-01'`) en vez de `BETWEEN` para no perder eventos del último día.

### Documentación oficial y referencias
- [DuckDB Docs — SELECT Statement](https://duckdb.org/docs/sql/statements/select.html)
- [DuckDB Docs — WHERE Clause](https://duckdb.org/docs/sql/query_syntax/where.html)
- [PostgreSQL Official Docs — Table Expressions & WHERE](https://www.postgresql.org/docs/current/queries-table-expressions.html)
- [PostgreSQL Official Docs — Comparison Functions & NULL](https://www.postgresql.org/docs/current/functions-comparison.html)
