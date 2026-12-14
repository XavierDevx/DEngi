---
id: s2-joins-001
concepto: s2-joins
tipo: sql
dificultad: 2
verificacion: resultado
orden_relevante: false
pistas:
  - Piensa qué clientes no tienen pedidos.
  - Un JOIN interno descarta esas filas.
  - Usa LEFT JOIN desde clientes.
solucion_referencia: |
  SELECT c.id, COUNT(p.id) AS pedidos
  FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id
  GROUP BY c.id
estado: borrador
origen: claude
licencia: propia
---
## Enunciado
Cuenta los pedidos por cliente, incluyendo los clientes que no tienen ninguno.

## Explicación
El LEFT JOIN conserva a los clientes sin pedidos, y COUNT(p.id) los cuenta como 0 porque no cuenta NULL. Con un JOIN interno esos clientes desaparecerían.
