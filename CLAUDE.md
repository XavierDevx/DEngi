# DEngi

Página estática para estudiar SQL, Python, CI/CD, Docker y AWS orientados a datos (Data Engineer).
Repositorio: `XavierDevx/DEngi`. Plan base: `docs/plan.md`. Plan detallado de implementación: `docs/implementation_plan.md`. Identidad visual: `dengi_brand_identity_ui_guidelines.md`.
Trabaja solo la fase indicada por el usuario.

## Reglas
- Escribe primero la prueba que describe el criterio y luego el código (TDD estricto). Un commit por tarea.
- El motor de dominio (`app/src/domain`) no importa React, DOM ni IndexedDB. El reloj (`ahora: Date`) entra siempre como parámetro.
- El contenido vive en `content/`. Nunca se escribe contenido de estudio dentro de `app/`.
- No copies texto de DataCamp ni de otras plataformas. Todo en palabras propias.
- No toques fases posteriores. Si algo del plan parece incorrecto, detente y dilo.
- Los números marcados provisorios son constantes configurables en `app/src/domain/config.ts`, no valores mágicos.
- Los apuntes personales no se escriben en el repositorio (solo viven en IndexedDB y en exportaciones del usuario).
- Una fase no está cerrada sin evidencia verificable: salida de las pruebas, URL pública o captura.
- Mantén sincronizado el bloque `## Estado` entre `CLAUDE.md` y `AGENTS.md`.

## Convenciones
- Ruta base de GitHub Pages: `/DEngi/` (configurar en `app/vite.config.ts`).
- Estilos: Dark Mode por defecto (`data-theme="dark"` con toggle Light/Dark), CSS Modules + `tokens.css` nativo.
- Canal púrpura (`--accent-ai`): 100% estático en v1 para Pistas Graduadas con compromiso previo y bloques de Explicación.
- Stack técnico fijado: `idb` (IndexedDB), `CodeMirror 6` modular (editor), `Pyodide` desde CDN oficial `jsDelivr` en Web Worker, `@duckdb/duckdb-wasm` bajo demanda.
- Esquemas del contenido: `content/schema/`. Datos: `content/datasets/` (`generar.py`, carpetas `visible/` y `oculto/`).
- Comandos esperados: `npm run dev`, `npm test`, `npm run build` dentro de `app/`; `python3 -m pytest tools/validate` en la raíz.

## Estado
- Fase vigente: 0 (en progreso — pendiente verificación en URL pública de GitHub Pages)
- Versiones fijadas: `node 24`, `react 19.3.1`, `react-dom 19.3.1`, `vite 6.4.6`, `typescript 5.9.3`, `vitest 3.2.7`, `@duckdb/duckdb-wasm 1.32.0`, `pyodide 314.0.8` (CDN jsDelivr)
- Mediciones de DuckDB y Pyodide (peso y tiempo de carga): (pendiente medir en `https://xavierdevx.github.io/DEngi/`)
- Pyodide propio o desde CDN: CDN oficial jsDelivr (versión fijada; confirmar tras medición en Fase 0, tarea 6)
- Decisiones tomadas durante el desarrollo:
  - 2026-12-14: Repositorio fijado como `XavierDevx/DEngi` con ruta base `/DEngi/`.
  - 2026-12-14: Interfaz v1 100% estática; `--accent-ai` (`#8B5CF6`/`#7C3AED`) dedicado a Pistas Graduadas y Explicaciones.
  - 2026-12-14: Dark Mode por defecto (`[data-theme="dark"]`) con CSS Modules + `tokens.css` nativo.
  - 2026-12-14: Stack abierto confirmado: `idb`, `CodeMirror 6` modular y `Pyodide` fijado desde CDN `jsDelivr`.
  - 2026-12-14: Gobernanza agéntica dual (`AGENTS.md` + `.agents/skills/` + `CLAUDE.md` sincronizado) para orquestar Neon (dev) e Hydrogen (QA).
