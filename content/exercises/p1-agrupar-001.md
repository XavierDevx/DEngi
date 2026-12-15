---
id: p1-agrupar-001
concepto: p1-diccionarios
tipo: python
dificultad: 2
funcion: total_por_cliente
codigo_inicial: |
  def total_por_cliente(pedidos):
      # Acumula el monto total por cada cliente
      ...
casos:
  - args: [[{"cliente": "a", "monto": 10}, {"cliente": "a", "monto": 5}, {"cliente": "b", "monto": 7}]]
    esperado: {"a": 15, "b": 7}
casos_ocultos:
  - args: [[]]
    esperado: {}
  - args: [[{"cliente": "z", "monto": 0}]]
    esperado: {"z": 0}
librerias: []
solucion_referencia: |
  def total_por_cliente(pedidos):
      out = {}
      for p in pedidos:
          out[p["cliente"]] = out.get(p["cliente"], 0) + p["monto"]
      return out
pistas:
  - Necesitas un diccionario que acumule el monto por cada clave p["cliente"].
  - Usar out.get(clave, 0) devuelve 0 si el cliente aún no existe en el diccionario.
  - Devuelve el diccionario acumulado al terminar el ciclo.
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Escribe `total_por_cliente(pedidos)`, que recibe una lista de diccionarios con las claves `"cliente"` y `"monto"`, y devuelve un diccionario con el monto total acumulado por cliente.

## Explicación
Se recorre la lista de pedidos y se acumula por `p["cliente"]` usando `.get(clave, 0)` para inicializar cada cliente sin condicionales adicionales.
