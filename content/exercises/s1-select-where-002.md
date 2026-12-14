---
id: s1-select-where-002
concepto: s1-select-where
tipo: pregunta
dificultad: 1
opciones:
  - COUNT(*) y COUNT(ciudad) siempre devuelven el mismo número.
  - COUNT(ciudad) excluye las filas donde ciudad es NULL.
  - COUNT(*) excluye las filas que tienen algún NULL en cualquier columna.
  - COUNT(ciudad) cuenta únicamente ciudades distintas.
correcta: 1
estado: revisado
origen: claude
licencia: propia
pistas:
  - Piensa en qué representa NULL dentro de una columna específica.
  - COUNT(*) cuenta filas completas sin inspeccionar columnas individuales.
  - COUNT(columna) solo suma filas donde esa columna tiene un valor no nulo.
---
## Enunciado
Sobre la tabla `clientes`, ¿qué diferencia real existe entre `COUNT(*)` y `COUNT(ciudad)` cuando hay clientes sin ciudad registrada?

## Explicación
`COUNT(*)` cuenta todas las filas del resultado sin importar si contienen valores `NULL`. En cambio, `COUNT(ciudad)` evalúa únicamente la columna `ciudad` y omite las filas donde su valor es `NULL`. Para contar ciudades únicas hace falta `COUNT(DISTINCT ciudad)`.
