---
id: s1-select-where-005
concepto: s1-select-where
tipo: pregunta
dificultad: 2
opciones:
  - SELECT se ejecuta primero y luego WHERE filtra sobre los alias definidos.
  - FROM y WHERE se evalúan antes que SELECT, por lo que WHERE filtra filas antes de proyectar columnas.
  - ORDER BY se evalúa antes que WHERE para acelerar la búsqueda.
  - DISTINCT se aplica antes de FROM para reducir el tamaño de la tabla.
correcta: 1
estado: revisado
origen: claude
licencia: propia
pistas:
  - Piensa en el orden lógico de evaluación de una consulta SQL, no en el orden en que la escribes.
  - Antes de calcular columnas de salida, el motor necesita saber de qué tabla lee y qué filas sobreviven.
  - El orden lógico básico comienza por FROM, sigue con WHERE y recién después proyecta SELECT.
---
## Enunciado
¿Por qué en SQL estándar suele fallar filtrar en `WHERE` usando un alias calculado recién en `SELECT` (por ejemplo `SELECT precio * 1.19 AS total ... WHERE total > 100`)?

## Explicación
Aunque `SELECT` se escribe al principio, el orden lógico de evaluación en SQL ejecuta `FROM` y luego `WHERE` antes de evaluar las expresiones de `SELECT`. Por eso en SQL portable debes repetir la expresión en `WHERE` o envolver el cálculo en una CTE o subconsulta.
