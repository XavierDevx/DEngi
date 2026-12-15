---
id: s3-cte-empates-001
concepto: s3-cte-empates
tipo: sql
dificultad: 4
verificacion: resultado_y_datos_ocultos
orden_relevante: false
pistas:
  - Los pedidos con estado 'cancelado' deben quedar fuera del conteo.
  - Más de un cliente puede empatar en el máximo, así que LIMIT 1 falla.
  - Calcula el conteo por cliente en una CTE y filtra donde n = (SELECT MAX(n) FROM t) o usa DENSE_RANK().
solucion_referencia: |
  WITH t AS (
    SELECT cliente_id, COUNT(*) AS n
    FROM pedidos
    WHERE estado <> 'cancelado'
    GROUP BY cliente_id
  )
  SELECT cliente_id, n
  FROM t
  WHERE n = (SELECT MAX(n) FROM t)
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Devuelve `cliente_id` y `n` del cliente o los clientes con mayor cantidad de pedidos no cancelados. Si existe empate en el máximo, deben aparecer todos los empatados.

## Explicación
Usar `LIMIT 1` descarta a los clientes empatados y omitir el filtro `estado <> 'cancelado'` cambia al líder. Comparar contra el máximo calculado en una CTE (o usar `DENSE_RANK() = 1`) resuelve correctamente tanto los datos visibles como los ocultos.
