---
id: s2-joins-002
concepto: s2-joins
tipo: sql
dificultad: 2
verificacion: resultado
orden_relevante: false
pistas:
  - Relaciona pedidos (p) con clientes (c) mediante p.cliente_id = c.id.
  - Usa INNER JOIN porque cada pedido tiene un cliente asociado.
  - Filtra los pedidos con WHERE p.estado = 'cancelado'.
solucion_referencia: |
  SELECT p.id, c.nombre, p.fecha
  FROM pedidos p
  INNER JOIN clientes c ON p.cliente_id = c.id
  WHERE p.estado = 'cancelado'
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Lista `id` (del pedido), `nombre` (del cliente) y `fecha` de todos los pedidos cuyo `estado` sea `'cancelado'`.

## Explicación
Un `INNER JOIN` enlaza cada pedido con su cliente usando la clave foránea `pedidos.cliente_id = clientes.id`. Al filtrar `p.estado = 'cancelado'` obtenemos el detalle legible de los pedidos cancelados.
