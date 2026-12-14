---
id: s1-select-where-003
concepto: s1-select-where
tipo: pregunta
dificultad: 1
opciones:
  - WHERE ciudad = NULL
  - WHERE ciudad == NULL
  - WHERE ciudad IS NULL
  - WHERE ciudad = ''
correcta: 2
estado: revisado
origen: claude
licencia: propia
pistas:
  - En SQL, NULL no es igual a ningún valor, ni siquiera a otro NULL.
  - Una cadena vacía '' es un valor conocido de longitud cero, distinto de NULL.
  - SQL provee un predicado específico con la palabra clave IS para detectar valores nulos.
---
## Enunciado
Necesitas listar los clientes cuya columna `ciudad` no tiene ningún dato cargado (`NULL`). ¿Qué cláusula `WHERE` funciona en SQL estándar?

## Explicación
En lógica de tres valores de SQL, `ciudad = NULL` siempre evalúa a `UNKNOWN`, por lo que `WHERE` descarta todas las filas. El operador correcto es `IS NULL` (o `IS NOT NULL` para el caso inverso).
