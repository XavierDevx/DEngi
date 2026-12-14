---
id: s1-select-where
tema: sql
titulo: Seleccionar y filtrar filas
prerrequisitos: []
estado: revisado
origen: claude
licencia: propia
---
`SELECT` proyecta las columnas o expresiones que deseas devolver, mientras que `WHERE` filtra las filas antes de cualquier agregación.

Puntos críticos en ingeniería de datos:
- `NULL` representa un valor desconocido, no cero ni cadena vacía. Toda comparación con `=`, `<>` o `!=` frente a `NULL` evalúa a desconocido; usa siempre `IS NULL` o `IS NOT NULL`.
- `COUNT(*)` cuenta filas completas, mientras que `COUNT(columna)` ignora las filas donde `columna` es `NULL`.
- `WHERE` se evalúa lógicamente antes que `SELECT`, por lo que los alias creados en `SELECT` no siempre están disponibles en `WHERE` en SQL estándar.
- Al combinar `AND` y `OR`, `AND` tiene mayor precedencia; usa paréntesis explícitos para evitar filtros silenciosamente incorrectos.
