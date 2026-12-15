---
id: s1-select-where-001
concepto: s1-select-where
tipo: sql
dificultad: 1
verificacion: resultado
orden_relevante: false
pistas:
  - Los valores faltantes en SQL son NULL, no cadenas vacías.
  - Comparar con = o <> frente a NULL nunca devuelve verdadero.
  - Filtra usando WHERE ciudad IS NULL.
solucion_referencia: |
  SELECT id, nombre
  FROM clientes
  WHERE ciudad IS NULL
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Lista el `id` y el `nombre` de todos los clientes que no tienen ciudad registrada en la tabla `clientes`.

## Explicación
En SQL, un valor ausente se almacena como `NULL`. Como cualquier comparación con `=` frente a `NULL` evalúa a `UNKNOWN`, es obligatorio utilizar `IS NULL`.
