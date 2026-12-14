---
name: dengi-ui-design-system
description: >-
  Use this skill whenever creating or modifying React UI components, CSS Modules, tokens.css,
  SVG logos, DAG roadmaps, code editors, or execution consoles in DEngi.
---

# DEngi UI Design System Runbook

Garantiza fidelidad estricta a `dengi_brand_identity_ui_guidelines.md` en todos los componentes de `app/src/ui/`.

## Tokens y Temas
- Todos los colores deben provenir de `app/src/ui/styles/tokens.css`. Nunca uses `#000000` ni `#FFFFFF` puro como lienzo principal.
- El tema inicial es **Dark Mode** (`document.documentElement.dataset.theme = 'dark'`), persistiendo cambios en `localStorage` (`dengi-theme`).
- **Regla WCAG AA en Modo Claro:** Prohibido usar `#00FF88` como texto o borde delgado sobre `#F8FAFC`. En modo claro mapea siempre a `--accent-primary` (`#00A86B`) y `--accent-secondary` (`#0088CC`), o usa `#00FF88` únicamente como fondo sólido con texto `#0B0F19`.

## Semántica por Tecnología y Canal Púrpura
- `SQL`: `--stack-sql` (`#00E5FF` / `#0088CC` en texto claro)
- `Python`: `--stack-python` (`#00FF88` / `#00A86B` en texto claro)
- `CI/CD`: `--stack-cicd` (`#8B5CF6`)
- `Docker` (bloque `c2-*`): `--stack-docker` (`#0284C7`)
- `AWS`: `--stack-aws` (`#FF9900`)
- **Canal `--accent-ai` (`#8B5CF6` Dark / `#7C3AED` Light):** Reservado exclusivamente para el sistema de Pistas Graduadas con compromiso previo y bloques de Explicación en v1 (100% estático, sin llamadas a IA en vivo). Nunca usar verde ni ámbar para tarjetas de pista/tutor.

## Tipografía, Geometría y Logo
- UI/Títulos: `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` (títulos `800`, `letter-spacing: -0.02em`; cuerpo `400`/`600`, `line-height: 1.6`).
- Código/CLI/Métricas/Atajos: `'JetBrains Mono', 'Fira Code', monospace` con `font-variant-ligatures: contextual`.
- **Bordes sobre sombras:** Usa `1px solid var(--border-subtle)` en lugar de sombras pesadas.
- **Radios fijos:** `4px` (inputs, tags inline, atajos `⌘K`), `6px` (botones, badges), `8px` (bloques de código, paneles, modales).
- **Imagotipo SVG:** Adapta `.wordmark-text` entre `#FFFFFF`/`#F8FAFC` (Dark) y `#0B0F19` (Light), sin `drop-shadow` neón artificial en la barra superior. A `< 24px` usa solo `#dengi-symbol` (a `16x16px` omite la curva paralela interna).

## Micro-interacciones de Consola
- **Ejecutando:** Borde superior animado con gradiente `#00FF88 -> #00E5FF -> #8B5CF6`.
- **Éxito:** Destello de borde `--brand-green` por `300ms` y prefijo monoespaciado `[PASS]`.
- **Advertencias no bloqueantes:** Ámbar (`#FF9900`).
- **Errores / fallos de aserción:** Carmesí (`#F43F5E`).
