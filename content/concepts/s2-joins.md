---
id: s2-joins
tema: sql
titulo: Combinar tablas con JOIN
prerrequisitos: [s1-select-where]
estado: revisado
origen: claude
licencia: propia
---
Los `JOIN` combinan filas de dos o más tablas mediante una condición de emparejamiento (`ON`).

Puntos críticos en ingeniería de datos:
- `INNER JOIN` devuelve únicamente las filas con coincidencia en ambas tablas; las filas sin pareja desaparecen silenciosamente.
- `LEFT JOIN` conserva todas las filas de la tabla izquierda y rellena con `NULL` las columnas de la tabla derecha cuando no hay coincidencia.
- Al contar filas relacionadas tras un `LEFT JOIN`, usa `COUNT(derecha.id)` y nunca `COUNT(*)`, porque `COUNT(*)` contaría como `1` a las entidades que en realidad tienen `0` registros relacionados.
- Evita filtrar columnas de la tabla derecha en el `WHERE` tras un `LEFT JOIN`, ya que descartaría los `NULL` y convertiría el `LEFT JOIN` en un `INNER JOIN`.
