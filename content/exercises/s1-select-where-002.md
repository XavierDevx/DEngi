---
id: s1-select-where-002
concepto: s1-select-where
tipo: pregunta
dificultad: 1
opciones:
  - COUNT(*) y COUNT(ciudad) siempre dan lo mismo.
  - COUNT(ciudad) no cuenta las filas donde ciudad es NULL.
  - COUNT(*) no cuenta las filas donde alguna columna es NULL.
  - COUNT(ciudad) cuenta solo ciudades distintas.
correcta: 1
estado: borrador
origen: claude
licencia: propia
pistas:
  - Piensa en qué hace COUNT con una columna que tiene valores que faltan.
---
## Enunciado
Sobre la tabla clientes, ¿qué diferencia hay entre COUNT(*) y COUNT(ciudad)?

## Explicación
COUNT(*) cuenta filas. COUNT(columna) cuenta solo las filas donde esa columna no es NULL.
