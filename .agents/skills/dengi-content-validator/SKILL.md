---
name: dengi-content-validator
description: >-
  Use this skill when creating, editing, compiling, or validating DEngi concepts, exercises,
  synthetic CSV datasets, or Python pytest validation suites under content/ and tools/validate/.
---

# DEngi Content & Dataset Validator Runbook

Procedimiento para garantizar integridad de esquemas, grafos acíclicos, reproducibilidad de datasets y cero plagio en `content/`.

## Reglas de Contenido
1. Todo contenido de estudio vive en `content/concepts/` y `content/exercises/` (nunca dentro de `app/`).
2. Cada archivo usa Markdown con frontmatter YAML en español, estrictamente conforme a `content/schema/concept.schema.json` o `content/schema/exercise.schema.json`.
3. Redacción 100% en palabras propias. Prohibido copiar enunciados o explicaciones de DataCamp u otras plataformas.
4. Todo ítem con `estado: revisado` debe declarar `origen` y `licencia`. El cargador de la app descarta cualquier `estado: borrador`.
5. Para conceptos del bloque `C2` (Docker), usar `tema: cicd` (para respetar el enum del esquema) con prefijo `c2-` en el `id`.

## Regeneración Determinista de Datasets
Ejecutar desde `content/datasets/`:
```bash
python3 generar.py
python3 generar.py --semilla 2 --salida oculto
```
El script valida todas las trampas (`NULL`, filas sin pareja, nombres repetidos, empates, cancelados y fin de mes) mediante `assert`.

## Validación Obligatoria
Desde la raíz del repositorio:
```bash
python3 -m pytest tools/validate
```
Debe fallar si:
- Hay errores contra `concept.schema.json` o `exercise.schema.json`.
- Existe un `concepto` o `prerrequisitos` inexistente, o un ciclo en el DAG.
- La `solucion_referencia` SQL no ejecuta correctamente en `duckdb` sobre `visible/` (y `oculto/` si aplica).
- La `solucion_referencia` Python no satisface todos los `casos` y `casos_ocultos`.
