# Dengi

Plataforma de estudio propia para SQL, Python y AWS orientados a datos.

## Contenido de este paquete
- CLAUDE.md: contexto y reglas para Claude Code.
- docs/plan.md: plan de ejecución, fases 0 a 5, con alcance, pruebas y criterios de término.
- content/schema/: esquemas JSON Schema de conceptos y ejercicios.
- content/datasets/: generador determinista (generar.py) y los CSV visible/ y oculto/.
- content/concepts/ y content/exercises/: ejemplos en estado borrador, por revisar y reemplazar.

## Cómo empezar
1. Crea el repositorio Dengi en GitHub (cuenta XavierDevx) y clónalo.
2. Copia todo este paquete a la raíz del repositorio.
3. Abre Claude Code en esa carpeta y pega este prompt:

   Lee CLAUDE.md y la sección "Fase 0" de docs/plan.md. Trabaja solo esa fase.
   Antes de escribir código, dime en cinco líneas qué vas a construir y qué pruebas
   escribirás primero. Después implementa tarea por tarea, con su commit.
   Al terminar, ejecuta el criterio de término y dime cuáles se cumplen y cuáles no,
   con la evidencia de cada uno. No marques la fase como cerrada sin esa evidencia.

4. Al cerrar cada fase, actualiza el bloque Estado de CLAUDE.md antes de pasar a la siguiente.

## Regenerar los datos
    cd content/datasets
    python generar.py                          # visible, semilla 1
    python generar.py --semilla 2 --salida oculto
Requiere solo Python 3 (biblioteca estándar).
