---
id: p1-diccionarios-003
concepto: p1-diccionarios
tipo: python
dificultad: 2
funcion: limpiar_ciudades
codigo_inicial: |
  def limpiar_ciudades(registros):
      # Filtra registros sin ciudad válida y normaliza espacios y minúsculas
      ...
casos:
  - args: [[{"id": 1, "ciudad": " Santiago "}, {"id": 2, "ciudad": null}, {"id": 3, "ciudad": "  "}]]
    esperado: [{"id": 1, "ciudad": "santiago"}]
casos_ocultos:
  - args: [[]]
    esperado: []
  - args: [[{"id": 5}, {"id": 6, "ciudad": "Valparaíso"}]]
    esperado: [{"id": 6, "ciudad": "valparaíso"}]
librerias: []
solucion_referencia: |
  def limpiar_ciudades(registros):
      limpios = []
      for reg in registros:
          ciudad = reg.get("ciudad")
          if isinstance(ciudad, str) and ciudad.strip():
              limpios.append({"id": reg["id"], "ciudad": ciudad.strip().lower()})
      return limpios
pistas:
  - Usa reg.get("ciudad") porque algunos registros pueden no traer la clave "ciudad".
  - Verifica que el valor sea un string no vacío tras aplicar .strip().
  - 'Devuelve nuevos diccionarios con {"id": reg["id"], "ciudad": ciudad.strip().lower()}.'
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Escribe `limpiar_ciudades(registros)`, que recibe una lista de diccionarios con `"id"` y opcionalmente `"ciudad"`. Descarta los registros cuya ciudad sea `None`, falte o solo tenga espacios, y devuelve una lista nueva con `"ciudad"` recortada (`.strip()`) y en minúsculas (`.lower()`).

## Explicación
Al ingerir datos reales es común encontrar claves ausentes, `None` o cadenas con solo espacios. Usar `reg.get("ciudad")` y validar `isinstance(ciudad, str) and ciudad.strip()` evita `KeyError` y `AttributeError`.
