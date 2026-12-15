---
id: s3-cte-empates-002
concepto: s3-cte-empates
tipo: sql
dificultad: 3
verificacion: resultado
orden_relevante: false
pistas:
  - Filtra primero los pedidos donde estado <> 'cancelado'.
  - Agrupa por estado usando GROUP BY estado.
  - Calcula el conteo con COUNT(*) AS total.
solucion_referencia: |
  SELECT estado, COUNT(*) AS total
  FROM pedidos
  WHERE estado <> 'cancelado'
  GROUP BY estado
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Calcula la cantidad de pedidos (`total`) por cada `estado` de la tabla `pedidos`, excluyendo los pedidos con estado `'cancelado'`.

## Explicación
`WHERE` filtra las filas antes de formar los grupos de `GROUP BY estado`. Así `COUNT(*)` cuenta únicamente los pedidos válidos de cada estado restante.
