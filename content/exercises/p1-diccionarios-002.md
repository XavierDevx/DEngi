---
id: p1-diccionarios-002
concepto: p1-diccionarios
tipo: python
dificultad: 1
funcion: contar_eventos
codigo_inicial: |
  def contar_eventos(eventos):
      # Devuelve un diccionario con el conteo de cada evento
      ...
casos:
  - args: [["login", "click", "login"]]
    esperado: {"login": 2, "click": 1}
  - args: [["error"]]
    esperado: {"error": 1}
casos_ocultos:
  - args: [[]]
    esperado: {}
  - args: [["a", "b", "a", "b", "a"]]
    esperado: {"a": 3, "b": 2}
librerias: []
solucion_referencia: |
  def contar_eventos(eventos):
      conteos = {}
      for evento in eventos:
          conteos[evento] = conteos.get(evento, 0) + 1
      return conteos
pistas:
  - Crea un diccionario vacío antes de recorrer la lista.
  - Por cada elemento, suma 1 al conteo actual usando conteos.get(evento, 0) + 1.
  - Si la lista llega vacía, el diccionario vacío {} se devuelve sin errores.
estado: revisado
origen: claude
licencia: propia
---
## Enunciado
Implementa `contar_eventos(eventos)`, que recibe una lista de strings con nombres de eventos y devuelve un diccionario con la frecuencia de cada evento.

## Explicación
Recorrer la lista acumulando con `conteos.get(evento, 0) + 1` maneja automáticamente la primera aparición de cada clave y devuelve `{}` cuando la entrada está vacía.
