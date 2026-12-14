---
id: s1-select-where-004
concepto: s1-select-where
tipo: pregunta
dificultad: 2
opciones:
  - Devuelve únicamente los pedidos cancelados de Santiago y Valparaíso.
  - Devuelve todos los pedidos de Santiago (aunque no estén cancelados) más los pedidos cancelados de Valparaíso.
  - Produce un error de sintaxis por mezclar OR y AND sin paréntesis.
  - Devuelve todos los pedidos de cualquier ciudad que estén cancelados.
correcta: 1
estado: revisado
origen: claude
licencia: propia
pistas:
  - Recuerda qué operador lógico tiene mayor precedencia entre AND y OR.
  - AND se agrupa antes que OR, de forma similar a la multiplicación frente a la suma.
  - Reescribe mentalmente la expresión agrupando primero la parte con AND.
---
## Enunciado
Un analista escribe `WHERE ciudad = 'Santiago' OR ciudad = 'Valparaíso' AND estado = 'cancelado'` sin paréntesis. ¿Qué filas devuelve realmente esa condición?

## Explicación
En SQL, `AND` tiene mayor precedencia que `OR`, por lo que el motor interpreta `ciudad = 'Santiago' OR (ciudad = 'Valparaíso' AND estado = 'cancelado')`. Para exigir el estado cancelado en ambas ciudades se necesitan paréntesis explícitos o usar `ciudad IN ('Santiago', 'Valparaíso') AND estado = 'cancelado'`.
