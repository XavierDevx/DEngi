---
id: s1-select-where-009
concepto: s1-select-where
tipo: sql
dificultad: 1
verificacion: resultado
orden_relevante: true
pistas:
  - Consulta la tabla productos y proyecta id, nombre y precio.
  - Filtra los precios mayores o iguales a 15000 con >=.
  - Ordena con ORDER BY precio DESC, id ASC para desempatar de forma determinista.
solucion_referencia: |
  SELECT id, nombre, precio
  FROM productos
  WHERE precio >= 15000
  ORDER BY precio DESC, id ASC
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Obtén `id`, `nombre` y `precio` de los productos con `precio` mayor o igual a `15000`, ordenados del más caro al más barato (y por `id` ascendente en caso de empate).

## Explicación
Cuando el enunciado exige un orden específico (`ORDER BY`), el verificador activa `orden_relevante: true`. Añadir `id ASC` como segundo criterio garantiza un orden determinista ante precios repetidos.
