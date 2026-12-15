---
id: s2-joins-001
concepto: s2-joins
tipo: sql
dificultad: 2
verificacion: resultado
orden_relevante: false
pistas:
  - Existen clientes en la tabla clientes que nunca hicieron un pedido.
  - Un INNER JOIN elimina a los clientes sin pareja en pedidos.
  - Usa LEFT JOIN desde clientes y cuenta con COUNT(p.id) agrupando por c.id.
solucion_referencia: |
  SELECT c.id, COUNT(p.id) AS pedidos
  FROM clientes c
  LEFT JOIN pedidos p ON p.cliente_id = c.id
  GROUP BY c.id
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Devuelve `id` y `pedidos` (cantidad total de pedidos) para cada cliente, incluyendo con `0` a los clientes que no registran ningún pedido.

## Explicación
`LEFT JOIN` preserva a todos los clientes aunque no tengan filas en `pedidos`, y `COUNT(p.id)` devuelve `0` cuando `p.id` es `NULL` (mientras que `COUNT(*)` devolvería `1` por error).
