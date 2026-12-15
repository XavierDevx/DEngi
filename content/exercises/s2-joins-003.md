---
id: s2-joins-003
concepto: s2-joins
tipo: sql
dificultad: 2
verificacion: resultado
orden_relevante: false
pistas:
  - Parte desde la tabla productos y haz LEFT JOIN con lineas_pedido por producto_id.
  - Un producto sin ventas tendrá NULL en las columnas de lineas_pedido.
  - Filtra con WHERE lp.pedido_id IS NULL (patrón anti-join).
solucion_referencia: |
  SELECT pr.id, pr.nombre
  FROM productos pr
  LEFT JOIN lineas_pedido lp ON lp.producto_id = pr.id
  WHERE lp.pedido_id IS NULL
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Encuentra el `id` y `nombre` de todos los productos que nunca aparecen en ninguna fila de `lineas_pedido`.

## Explicación
El patrón **anti-join** (`LEFT JOIN ... WHERE derecha.clave IS NULL`) conserva todos los productos y luego se queda únicamente con aquellos que no encontraron ninguna coincidencia en `lineas_pedido`.
