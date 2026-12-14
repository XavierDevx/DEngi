---
id: s1-select-where-001
concepto: s1-select-where
tipo: sql
dificultad: 1
verificacion: resultado
orden_relevante: false
pistas:
  - Los valores que faltan no son cadenas vacías.
  - Comparar con = no funciona con valores que faltan.
  - Usa IS NULL.
solucion_referencia: |
  SELECT id, nombre FROM clientes WHERE ciudad IS NULL
estado: borrador
origen: claude
licencia: propia
---
## Enunciado
Lista el id y el nombre de los clientes que no tienen ciudad registrada.

## Explicación
Un valor que falta es NULL. Ninguna comparación con = o <> da verdadero con NULL, por eso hay que usar IS NULL.
