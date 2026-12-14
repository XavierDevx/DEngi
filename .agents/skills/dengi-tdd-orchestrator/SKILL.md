---
name: dengi-tdd-orchestrator
description: >-
  Use this skill whenever starting, executing, testing, or closing any phase (0 to 5) of DEngi,
  or when coordinating TDD work between Hydrogen (tests and phase gate) and Neon (implementation).
---

# DEngi TDD & Phase Gate Orchestrator

Protocolo obligatorio para ejecutar cada fase de `docs/plan.md` y `docs/implementation_plan.md` sin romper el alcance ni cerrar fases sin evidencia real.

## Paso 1: Arranque de Fase (Lectura y Contrato)
1. Lee `AGENTS.md` (o `CLAUDE.md`) y confirma la `Fase vigente`.
2. Lee únicamente la sección de la fase activa en `docs/plan.md` y `docs/implementation_plan.md`.
3. Antes de escribir código, resume en máximo 5 líneas qué se construirá en esta fase y qué pruebas se escribirán primero.
4. No implementes funcionalidades ni archivos de fases posteriores.

## Paso 2: Ciclo RED → GREEN → COMMIT por Tarea
1. **RED (Hydrogen):** Escribe la prueba en `app/tests/` (Vitest) o `tools/validate/` (pytest) que capture exactamente el criterio de la tarea. Ejecútala y confirma que falla por el motivo esperado.
2. **GREEN (Neon):** Implementa el código mínimo y tipado (`strict: true`) para hacer pasar la prueba:
   - Si el código pertenece a `app/src/domain/`, verifica que no importe React, DOM ni IndexedDB y que reciba `ahora: Date` como parámetro.
   - Si hay constantes provisorias, colócalas en `app/src/domain/config.ts`.
3. **Verificación local:** Ejecuta `npm test` (y `npm run build` / `python3 -m pytest tools/validate` según corresponda).
4. **Commit atómico:** Haz un commit limpio por tarea completada con mensaje claro (`fase-N: descripcion`).

## Paso 3: Criterio de Término (Gate de Cierre — Hydrogen)
Una fase NO está cerrada hasta recopilar evidencia real de cada punto del criterio de término en `docs/plan.md`:
- Salida real de `npm test` y `npm run build` dentro de `app/`.
- Salida real de `python3 -m pytest tools/validate` (a partir de Fase 3).
- Evidencia de navegador o URL pública (`https://xavierdevx.github.io/DEngi/`) cuando el criterio lo exija (usar Chrome DevTools MCP si está disponible).

## Paso 4: Cierre y Sincronización
Solo cuando todos los criterios se cumplan con evidencia:
1. Actualiza el bloque `## Estado` en `AGENTS.md` y `CLAUDE.md` (versiones, mediciones, decisiones con fecha y siguiente fase vigente).
2. Registra el commit de cierre de fase.
