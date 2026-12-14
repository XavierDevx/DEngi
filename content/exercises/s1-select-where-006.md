---
id: s1-select-where-006
concepto: s1-select-where
tipo: pregunta
dificultad: 2
opciones:
  - Incluye las filas donde ciudad es NULL porque NULL es distinto de 'Santiago'.
  - Excluye las filas donde ciudad es 'Santiago' y también excluye las filas donde ciudad es NULL.
  - Reemplaza automáticamente NULL por cadena vacía antes de comparar.
  - Lanza una excepción en tiempo de ejecución al encontrar un NULL.
correcta: 1
estado: revisado
origen: claude
licencia: propia
pistas:
  - Evalúa qué devuelve la expresión NULL <> 'Santiago' en lógica de tres valores.
  - WHERE solo conserva las filas cuya condición evalúa estrictamente a TRUE.
  - Si quieres conservar los nulos junto con otras ciudades, necesitas añadir OR ciudad IS NULL.
---
## Enunciado
Al ejecutar `SELECT id, ciudad FROM clientes WHERE ciudad <> 'Santiago'` sobre una tabla que tiene filas con `ciudad` en `NULL`, ¿qué ocurre con esas filas nulas?

## Explicación
La comparación `NULL <> 'Santiago'` devuelve `UNKNOWN`, no `TRUE`. Como `WHERE` únicamente deja pasar las filas evaluadas como `TRUE`, los clientes sin ciudad desaparecen silenciosamente del resultado salvo que agregues `OR ciudad IS NULL` (o uses `IS DISTINCT FROM 'Santiago'`).
