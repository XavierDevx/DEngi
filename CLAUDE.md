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
