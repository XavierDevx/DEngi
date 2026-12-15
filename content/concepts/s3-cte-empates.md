---
id: s3-cte-empates
tema: sql
titulo: CTE, agregación y manejo de empates
prerrequisitos: [s2-joins]
estado: revisado
origen: claude
licencia: propia
---
Las Expresiones de Tabla Común (`WITH nombre AS (...)`) permiten descomponer consultas analíticas complejas en pasos legibles y reutilizables.

Puntos críticos en ingeniería de datos:
- `ORDER BY ... LIMIT 1` descarta empates arbitrariamente. Cuando el requerimiento pide todos los líderes en caso de empate, compara contra `MAX(...)` desde una CTE o usa `DENSE_RANK() OVER (ORDER BY ...) = 1`.
- Verifica siempre los filtros de estado de negocio (por ejemplo excluir `estado = 'cancelado'`) antes de agregar.
- Agrupa siempre por identificadores únicos (`cliente_id`) y no por atributos que pueden repetirse (`nombre`).
