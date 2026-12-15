---
id: s1-select-where-008
concepto: s1-select-where
tipo: sql
dificultad: 1
verificacion: resultado
orden_relevante: false
pistas:
  - Necesitas consultar únicamente la tabla productos.
  - Proyecta las columnas nombre y precio en el SELECT.
  - Filtra con WHERE categoria = 'Libros'.
solucion_referencia: |
  SELECT nombre, precio
  FROM productos
  WHERE categoria = 'Libros'
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Lista el `nombre` y el `precio` de todos los productos cuya `categoria` sea `'Libros'`.

## Explicación
Este es el patrón fundamental de proyección y filtrado: `FROM productos` define la tabla fuente, `WHERE categoria = 'Libros'` conserva solo las filas que coinciden exactamente con el texto, y `SELECT nombre, precio` devuelve únicamente las columnas solicitadas.
