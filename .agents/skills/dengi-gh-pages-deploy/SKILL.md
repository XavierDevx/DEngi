---
name: dengi-gh-pages-deploy
description: >-
  Use this skill when configuring Vite for GitHub Pages (/DEngi/), managing GitHub Actions CI/deploy workflows,
  auditing DuckDB WASM or Pyodide loading on GitHub Pages, or evaluating Cloudflare Pages fallback.
---

# DEngi GitHub Pages & WASM Deployment Runbook

Asegura que el sitio estático, sus Web Workers y los motores WebAssembly funcionen en `https://xavierdevx.github.io/DEngi/`.

## Configuración Crítica de Vite
- `base: '/DEngi/'` en `app/vite.config.ts` (sensible a mayúsculas/minúsculas en GitHub Pages).
- `worker: { format: 'es' }` para compatibilidad con Web Workers ES Module (requerido por Pyodide).
- Nunca referenciar assets públicos con rutas raíz absolutas `/archivo`; usar siempre `import.meta.env.BASE_URL` o imports `?url` de Vite.

## Restricción de Cabeceras en GitHub Pages
GitHub Pages no permite definir cabeceras personalizadas `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` (`crossOriginIsolated === false`):
- **DuckDB WASM:** Usar `selectBundle` con bundles `mvp`/`eh` o `base` (sin `pthreadWorker` / `SharedArrayBuffer`), importando `.wasm?url` y `.worker.js?url` desde `@duckdb/duckdb-wasm/dist/` o bundles jsDelivr compatibles.
- **Pyodide:** Cargar dentro de un Web Worker `{ type: 'module' }` apuntando a `indexURL` fijado en `https://cdn.jsdelivr.net/pyodide/v<version>/full/`.

## Verificación Post-Despliegue (Fase 0 y regresiones)
1. Verificar que `.github/workflows/ci.yml` y `.github/workflows/deploy.yml` finalizan en verde.
2. Abrir `https://xavierdevx.github.io/DEngi/` en navegador limpio (o vía Chrome DevTools MCP).
3. Ejecutar `SELECT 42` (DuckDB WASM) y `1 + 1` (Pyodide) en la URL pública.
4. Registrar en `AGENTS.md` y `CLAUDE.md`: versiones exactas, MB transferidos en Network y tiempo de carga de cada motor.
5. **Contingencia:** Si algún motor falla por cabeceras HTTP en GitHub Pages, documentar el error exacto y migrar el despliegue a Cloudflare Pages (con soporte de `_headers` COOP/COEP) antes de continuar a la Fase 1.
