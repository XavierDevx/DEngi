---
id: s1-select-where-010
concepto: s1-select-where
tipo: sql
dificultad: 1
verificacion: resultado
orden_relevante: false
pistas:
  - Usa DISTINCT para evitar ciudades repetidas en el resultado.
  - Recuerda excluir los clientes cuya ciudad es NULL.
  - Combina SELECT DISTINCT ciudad FROM clientes WHERE ciudad IS NOT NULL.
solucion_referencia: |
  SELECT DISTINCT ciudad
  FROM clientes
  WHERE ciudad IS NOT NULL
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Devuelve la lista de valores únicos de `ciudad` registrados en la tabla `clientes`, excluyendo los valores `NULL`.

## Explicación
`SELECT DISTINCT ciudad` elimina duplicados, pero conservaría una fila con `NULL` si no se filtra explícitamente con `WHERE ciudad IS NOT NULL`.
