---
description: Reglas del proyecto DEngi, arquitectura por fases y protocolo de orquestación TDD entre Neon (desarrollo) e Hydrogen (pruebas).
---

# DEngi — Workspace Rules (`AGENTS.md`)

Plataforma estática de estudio y refuerzo para Data Engineers (`SQL` • `Python` • `CI/CD` • `Docker` • `AWS`), desplegada en GitHub Pages bajo `/DEngi/`.

- Plan base y criterios por fase: `docs/plan.md`
- Plan técnico de implementación: `docs/implementation_plan.md`
- Sistema de diseño e identidad visual: `dengi_brand_identity_ui_guidelines.md`

## Orquestación de Roles (Neon + Hydrogen)
- **Hydrogen (QA / TDD / Auditor de Fase):**
  - Escribe primero las pruebas que describen el criterio de la tarea (fase **RED** en Vitest o Pytest).
  - Audita el criterio de término al finalizar cada fase con evidencia real (salida de tests, `npm run build`, verificación en navegador vía Chrome DevTools y comprobación en la URL pública `/DEngi/`).
  - Ninguna fase se marca cerrada sin evidencia ejecutada y registrada.
- **Neon (Desarrollo / Arquitectura / UI):**
  - Implementa el código mínimo y limpio para pasar las pruebas en **GREEN** siguiendo las skills locales en `.agents/skills/`.
  - Realiza un commit atómico por tarea.
  - Actualiza el bloque `## Estado` de `AGENTS.md` y `CLAUDE.md` solo tras validar la evidencia con Hydrogen.

## Reglas Inquebrantables
1. **Solo la fase vigente:** Nunca implementes pantallas, motores o contenido de fases posteriores. Si detectas una inconsistencia en el plan, detente y repórtala.
2. **TDD estricto:** Primero la prueba que falla, luego la implementación, luego el commit de esa tarea.
3. **Dominio puro (`app/src/domain/`):** Prohibido importar React, DOM, `window`, `localStorage` o IndexedDB. El reloj entra siempre como parámetro (`ahora: Date`).
4. **Constantes configurables:** Todo parámetro marcado como provisorio vive en `app/src/domain/config.ts` (nunca valores mágicos dispersos).
5. **Separación de contenido y privacidad:** El material de estudio vive exclusivamente en `content/` en palabras propias (cero copias de DataCamp u otras plataformas). Los apuntes personales viven solo en IndexedDB y archivos exportados por el usuario; nunca en Git.
6. **Identidad visual DEngi:** Dark Mode por defecto (`data-theme="dark"` con selector Light/Dark persistente), CSS Modules + `tokens.css` nativo, `--accent-ai` (`#8B5CF6`/`#7C3AED`) exclusivo para pistas graduadas y explicaciones estáticas (v1 sin llamadas a IA en vivo), y contraste WCAG AA en modo claro (prohibido texto `#00FF88` sobre `#F8FAFC`).
7. **Ruta base GitHub Pages:** `base: '/DEngi/'` en `app/vite.config.ts`.

## Skills del Workspace (`.agents/skills/`)
Activa la skill correspondiente antes de trabajar en su área:
- `dengi-tdd-orchestrator`: Flujo Red → Green → Commit → Gate de fase entre Hydrogen y Neon.
- `dengi-ui-design-system`: Tokens, contraste Light/Dark, layout Split-Pane, conectores DAG y micro-interacciones de consola.
- `dengi-content-validator`: Compilación de contenido, datasets deterministas y validación `pytest tools/validate`.
- `dengi-gh-pages-deploy`: Vite `/DEngi/`, DuckDB WASM/Pyodide sin requerir `SharedArrayBuffer`, GitHub Actions y contingencia Cloudflare Pages.

## Comandos Estándar
- App (`app/`): `npm run dev`, `npm test`, `npm run build`
- Validador (raíz): `python3 -m pytest tools/validate`
- Datasets (en `content/datasets/`): `python3 generar.py` y `python3 generar.py --semilla 2 --salida oculto`

## Estado
- Fase vigente: 5 (Fase 4 cerrada con evidencia en GitHub Actions CI + Pytest, Vitest 31/31 y auditoría Python Lab en vivo sobre `/DEngi/`)
- Versiones fijadas: `node 24`, `react 19.3.1`, `react-dom 19.3.1`, `vite 6.4.6`, `typescript 5.9.3`, `vitest 3.2.7`, `@duckdb/duckdb-wasm 1.32.0`, `duckdb (Python CI) 2.0.1`, `pyodide 314.0.8` (CDN jsDelivr), `ts-fsrs 6.0.1`, `idb 8.0.4`, `fake-indexeddb 6.2.9`, `@codemirror/view 6.44.3`, `@codemirror/lang-sql 6.10.0`, `@codemirror/lang-python 6.2.1`
- Mediciones de DuckDB y Pyodide (peso y tiempo de carga):
  - Carga inicial de página: `7` assets, `169,466` bytes (~165 KB transferidos).
  - DuckDB WASM (`eh`): `8,079,481` bytes (~7.71 MB comprimidos; `duckdb-eh.wasm` 7.48 MB), `init: 2122 ms`, `exec: 60 ms` (`[PASS] 42`).
  - Pyodide `v314.0.8` (Web Worker): `6,239,155` bytes (~5.95 MB comprimidos; `pyodide.asm.wasm` 3.44 MB + `python_stdlib.zip` 2.51 MB), `init: 2623 ms`, `exec: 1 ms` (`[PASS] 2`).
- Pyodide propio o desde CDN: Confirmado **CDN oficial jsDelivr** (`v314.0.8`); GitHub Pages sirvió ambos motores sin COOP/COEP y con `0` errores de consola.
- Decisiones tomadas durante el desarrollo:
  - 2026-12-14: Repositorio fijado como `XavierDevx/DEngi` con ruta base `/DEngi/`.
  - 2026-12-14: Interfaz v1 100% estática; `--accent-ai` (`#8B5CF6`/`#7C3AED`) dedicado a Pistas Graduadas y Explicaciones.
  - 2026-12-14: Dark Mode por defecto (`[data-theme="dark"]`) con CSS Modules + `tokens.css` nativo.
  - 2026-12-14: Stack abierto confirmado: `idb`, `CodeMirror 6` modular y `Pyodide` fijado desde CDN `jsDelivr`.
  - 2026-12-14: Gobernanza agéntica dual (`AGENTS.md` + `.agents/skills/` + `CLAUDE.md` sincronizado) para orquestar Neon (dev) e Hydrogen (QA).
  - 2026-12-14: Fase 0 cerrada en GitHub Pages (`https://xavierdevx.github.io/DEngi/`) sin necesidad de migrar a Cloudflare Pages.
  - 2026-12-14: Fase 1 cerrada con motor puro (`ts-fsrs 6.0.1`) y persistencia IndexedDB (`idb 8.0.4`, respaldo `version: 1`) verificados en CI.
  - 2026-12-14: Fase 2 cerrada con Sesión Diaria, pistas con compromiso previo, apuntes Markdown, mapa DAG, racha, recordatorio de exportación y preguntas S1 revisadas verificadas en `/DEngi/` (`0` errores de consola).
  - 2026-12-14: Fase 3 cerrada con comparador SQL puro, validador Python (`duckdb 2.0.1` en CI), CodeMirror 6, DuckDB WASM (`@duckdb/duckdb-wasm 1.32.0`) con datasets `visible`/`oculto`, importación CSV/Parquet y 3 ejercicios SQL revisados verificados en `/DEngi/`.
  - 2026-12-14: Fase 4 cerrada con ejecutor Pyodide Web Worker (`5000 ms` timeout + recreación), validador Python en CI, 3 ejercicios Python revisados, Footer y Glosario verificados en vivo en `/DEngi/` (`0` errores de consola).
