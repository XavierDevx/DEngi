---
id: s2-joins
tema: sql
titulo: Combinar tablas con JOIN
prerrequisitos: [s1-select-where]
estado: revisado
origen: claude
licencia: propia
---
### Modelo mental de combinación entre tablas
Un `JOIN` relaciona filas de una tabla de hechos (`pedidos`, `lineas_pedido`) con dimensiones (`clientes`, `productos`) usando claves primarias (`PK`) y foráneas (`FK`).

### Tipos esenciales en pipelines analíticos
- **`INNER JOIN`:** conserva solo las filas que tienen coincidencia en ambas tablas. Útil cuando únicamente interesan registros emparejados (por ejemplo, pedidos con su cliente).
- **`LEFT JOIN`:** conserva todas las filas de la tabla izquierda y rellena con `NULL` las columnas de la derecha cuando no hay pareja.
- **Anti-Join (`LEFT JOIN ... WHERE derecha.id IS NULL`):** patrón estándar para detectar entidades huérfanas (clientes sin pedidos o productos sin ventas).

### Trampas frecuentes
- **Conteo tras `LEFT JOIN`:** usa `COUNT(p.id)` y nunca `COUNT(*)`, porque `COUNT(*)` cuenta la fila con `NULL` como `1` en lugar de `0`.
- **Filtro en `WHERE` sobre la tabla derecha:** colocar `WHERE p.estado = 'entregado'` después de un `LEFT JOIN` descarta los `NULL` y convierte silenciosamente el `LEFT JOIN` en `INNER JOIN`. Pon ese filtro en la cláusula `ON` si deseas conservar las filas sin pareja.

### Documentación oficial y referencias
- [DuckDB Docs — FROM & JOIN Clauses](https://duckdb.org/docs/sql/query_syntax/from.html)
- [PostgreSQL Official Docs — Joined Tables](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN)
- [PostgreSQL Official Docs — Aggregate Functions (COUNT, SUM)](https://www.postgresql.org/docs/current/functions-aggregate.html)
