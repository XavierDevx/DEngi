---
id: s1-select-where-007
concepto: s1-select-where
tipo: pregunta
dificultad: 2
opciones:
  - Incluye exactamente todo febrero sin importar la hora de la columna timestamp.
  - Puede excluir pedidos del 28 de febrero con hora posterior a las 00:00:00 si la columna es TIMESTAMP.
  - En SQL, BETWEEN es exclusivo en ambos extremos.
  - BETWEEN no funciona con fechas ni marcas de tiempo.
correcta: 1
estado: revisado
origen: claude
licencia: propia
pistas:
  - Recuerda que BETWEEN incluye ambos límites tal como están escritos.
  - Cuando comparas un TIMESTAMP con una fecha sin hora ('2026-02-28'), se interpreta como medianoche 00:00:00.
  - El patrón semiabierto >= '2026-02-01' AND < '2026-03-01' evita perder eventos del último día.
---
## Enunciado
Tienes una columna `creado_en` de tipo `TIMESTAMP` y filtras febrero con `WHERE creado_en BETWEEN '2026-02-01' AND '2026-02-28'`. ¿Cuál es el riesgo principal en producción?

## Explicación
`BETWEEN` es inclusivo en ambos extremos, pero `'2026-02-28'` convertido a `TIMESTAMP` equivale a `'2026-02-28 00:00:00'`. Cualquier evento registrado durante el día 28 después de medianoche queda fuera. En pipelines de datos es más seguro usar rangos semiabiertos: `creado_en >= '2026-02-01' AND creado_en < '2026-03-01'`.
