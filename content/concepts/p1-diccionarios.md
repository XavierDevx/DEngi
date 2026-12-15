---
id: p1-diccionarios
tema: python
titulo: Funciones y diccionarios para datos
prerrequisitos: []
estado: revisado
origen: claude
licencia: propia
---
### Modelo mental en ingeniería de datos
En pipelines Python, los registros JSON/CSV suelen representarse como **listas de diccionarios** (`list[dict]`). Los diccionarios (`dict`) permiten agrupar, indexar y acumular métricas en tiempo promedio `O(1)`.

### Patrones esenciales
```python
conteos = {}
for evento in eventos:
    conteos[evento] = conteos.get(evento, 0) + 1
```
- **`.get(clave, valor_por_defecto)`:** evita `KeyError` cuando una clave aparece por primera vez o falta en un registro semi-estructurado.
- **Limpieza defensiva:** valida siempre valores `None`, espacios sobrantes (`.strip()`) y colecciones vacías (`[]`) antes de transformar.
- **Funciones puras:** recibe datos como parámetros y devuelve nuevas estructuras en vez de mutar variables globales.

### Documentación oficial y referencias
- [Python Official Docs — Data Structures (Dictionaries)](https://docs.python.org/3/tutorial/datastructures.html#dictionaries)
- [Python Official Docs — Mapping Types (`dict`)](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)
- [Python Official Docs — Defining Functions](https://docs.python.org/3/tutorial/controlflow.html#defining-functions)
