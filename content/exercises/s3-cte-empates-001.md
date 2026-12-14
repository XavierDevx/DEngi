---
id: s3-cte-empates-001
concepto: s3-cte-empates
tipo: sql
dificultad: 4
verificacion: resultado_y_datos_ocultos
orden_relevante: false
pistas:
  - Los pedidos cancelados no cuentan.
  - Más de un cliente puede alcanzar el máximo.
  - Calcula el conteo por cliente en una CTE y compara con su máximo.
solucion_referencia: |
  WITH t AS (
    SELECT cliente_id, COUNT(*) AS n
    FROM pedidos WHERE estado <> 'cancelado' GROUP BY cliente_id
  )
  SELECT cliente_id, n FROM t WHERE n = (SELECT MAX(n) FROM t)
estado: borrador
origen: claude
licencia: propia
---
## Enunciado
Devuelve el cliente, o los clientes, con más pedidos no cancelados, junto con esa cantidad.

## Explicación
Con LIMIT 1 se pierde a quien empata. Comparar con el máximo devuelve a todos los que lo alcanzan. Además, contar los cancelados cambiaría quién lidera.
