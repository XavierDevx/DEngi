---
id: s3-cte-empates-003
concepto: s3-cte-empates
tipo: sql
dificultad: 3
verificacion: resultado
orden_relevante: false
pistas:
  - Une pedidos (p), lineas_pedido (lp) y productos (pr) usando pedido_id y producto_id.
  - Excluye pedidos cancelados con WHERE p.estado <> 'cancelado'.
  - Agrupa por pr.categoria y suma lp.cantidad * pr.precio como ingreso_total.
solucion_referencia: |
  SELECT pr.categoria, SUM(lp.cantidad * pr.precio) AS ingreso_total
  FROM pedidos p
  INNER JOIN lineas_pedido lp ON lp.pedido_id = p.id
  INNER JOIN productos pr ON pr.id = lp.producto_id
  WHERE p.estado <> 'cancelado'
  GROUP BY pr.categoria
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Calcula el `ingreso_total` (`SUM(cantidad * precio)`) por cada `categoria` de producto considerando únicamente pedidos no cancelados.

## Explicación
En un modelo estrella/transaccional, el monto de venta se obtiene uniendo `pedidos` (para filtrar el estado), `lineas_pedido` (que aporta `cantidad`) y `productos` (que aporta `categoria` y `precio`), agregando finalmente con `SUM(lp.cantidad * pr.precio)`.
