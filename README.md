<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/dengi-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/dengi-logo-light.svg" />
    <img alt="DEngi" src="./docs/assets/dengi-logo-dark.svg" height="72" />
  </picture>

  <p><strong>A static, local-first active-learning &amp; spaced-repetition IDE for Data Engineers</strong><br />
  <code>SQL</code> · <code>Python</code> · <code>CI/CD</code> · <code>Docker</code> · <code>AWS</code></p>

  <p>
    <a href="https://github.com/XavierDevx/DEngi/actions/workflows/ci.yml"><img src="https://github.com/XavierDevx/DEngi/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="https://github.com/XavierDevx/DEngi/actions/workflows/deploy.yml"><img src="https://github.com/XavierDevx/DEngi/actions/workflows/deploy.yml/badge.svg" alt="Deploy to GitHub Pages" /></a>
    <a href="https://xavierdevx.github.io/DEngi/"><img src="https://img.shields.io/badge/Live%20App-GitHub%20Pages-00A86B?style=flat" alt="Live App" /></a>
  </p>
</div>

---

## Vision & Core Principles

Most learning platforms optimize for passive video completion and lock progress behind accounts and subscriptions. **DEngi** is built around four non-negotiable principles:

1. **Active Recall & Spaced Repetition (FSRS):** Every concept and exercise is scheduled by a pure TypeScript Free Spaced Repetition Scheduler (`ts-fsrs`) with prerequisite gating (`≥ 60%` mastery) over a Directed Acyclic Graph (DAG).
2. **Real In-Browser Execution (Zero Backend):** SQL queries execute directly against DuckDB WASM (`@duckdb/duckdb-wasm`), and Python functions execute in an isolated Pyodide Web Worker—lazy-loaded on demand with zero server-side code execution.
3. **Result-Based Grading, Not String Matching:** SQL exercises compare result multisets (handling `NULL`, duplicate rows, numeric tolerance `1e-9`, optional `ORDER BY`, and hidden datasets to catch hardcoded or edge-case-failing queries).
4. **100% Local-First Privacy:** Study progress, FSRS card states, streaks, and personal Markdown notes stay strictly inside browser IndexedDB (`idb`) with versioned JSON export/import and `.md` note export.

---

## Architecture

DEngi enforces a strict boundary between pure domain logic, browser persistence, lazy-loaded WebAssembly engines, and React UI:

```mermaid
flowchart LR
  C["content/ (Markdown + YAML + Synthetic CSVs)"] -->|"prebuild compile-content.mjs"| G["content.json + public/datasets/"]
  C -->|"CI pytest tools/validate"| V["Schema, DAG & DuckDB Validator"]
  G --> UI["app/src/ui/ (React 19 + CSS Modules)"]
  UI <--> D["app/src/domain/ (Pure TS: FSRS, Mastery, DAG, SQL Comparator)"]
  UI <--> S["app/src/storage/ (IndexedDB via idb + Versioned JSON Backup)"]
  UI -->|"Lazy-loaded on demand"| E["app/src/engines/ (DuckDB WASM + Pyodide Worker)"]
```

### Layer Breakdown

- **Pure Domain (`app/src/domain/`):** Zero imports from React, DOM, `window`, `localStorage`, or IndexedDB. Every time-dependent function accepts `ahora: Date` as an explicit parameter, and all tunable constants live in `app/src/domain/config.ts`.
  - `fsrs.ts` — Review scheduling & retrievability calculation.
  - `mastery.ts` & `graph.ts` — Concept mastery (`0–100%`), prerequisite unlocking, and cycle detection (`hayCiclo`).
  - `session.ts` & `streak.ts` — Daily session queue (`sesionDeHoy`), weekly-tolerant streak (`actualizarRacha`), and 7-day backup reminder.
  - `sqlComparator.ts` — Multiset/ordered result comparison (`compararResultados`) with `faltantes`/`sobrantes` row diffing.
- **Local Persistence (`app/src/storage/`):** IndexedDB wrapper (`idb`) with explicit private-mode/unavailable error handling, case-insensitive note search (`buscarApuntes`), Markdown export, and versioned JSON backup (`version: 1`) validated before any write transaction.
- **Lazy WASM Engines (`app/src/engines/`):**
  - Initial page load transfers ~165 KB (`7` assets) with zero WASM overhead.
  - **DuckDB WASM (`eh` / `mvp`):** Same-origin bundles (~7.71 MB compressed `eh`), running without COOP/COEP headers on GitHub Pages. Registers `visible/` and `oculto/` synthetic datasets and supports drag-and-drop `.csv` / `.parquet` table imports.
  - **Pyodide (`v314.0.8`):** Loaded from official jsDelivr CDN inside a dedicated Web Worker (~5.95 MB compressed).
- **Content Pipeline & Validator (`content/` & `tools/validate/`):**
  - All study material lives outside `app/` as Markdown + YAML frontmatter validated against JSON Schemas (`concept.schema.json`, `exercise.schema.json`).
  - Deterministic dataset generator (`content/datasets/generar.py`) embeds intentional data traps (`NULL` cities, orphan customers, duplicate names, ties, cancelled orders, month-end timestamps).
  - Draft items (`estado: borrador`) are stripped at load time; only `revisado` content reaches learners.

---

## Application & Visual Design

DEngi uses an **IDE-inspired Split-Pane workspace** built with native CSS Modules and design tokens (`app/src/ui/styles/tokens.css`):

- **Dark Mode First (`data-theme="dark"`):** `#0B0F19` canvas, `#131926` surfaces, `#263045` `1px` crisp structural borders, plus a persistent **WCAG AA Light Mode** (`#F8FAFC` canvas with high-contrast `#00A86B` / `#0088CC` accents).
- **Typography:** `Inter` (`400`, `600`, `800`) for UI and `JetBrains Mono` (`400`, `600` with contextual ligatures) for SQL, metrics, and console output.
- **Semantic Stack Tokens:** Distinct visual channels for `SQL` (`#00E5FF`), `Python` (`#00FF88`), `CI/CD` (`#8B5CF6`), `Docker` (`#0284C7`), and `AWS` (`#FF9900`).
- **Graduated Hints (`--accent-ai` Purple Channel):** Hints `1..3` and `## Explicación` cards are strictly static and gated by a **prior commitment** step—learners must record a brief attempt before unlocking a hint.
- **Modular Code Editor:** CodeMirror 6 (`@codemirror/lang-sql`) themed directly to DEngi tokens with `Ctrl/Cmd + Enter` execution.

---

## Repository Structure

```text
DEngi/
├── app/
│   ├── scripts/compile-content.mjs   # Compiles content/ MD+YAML & syncs CSV datasets
│   ├── src/
│   │   ├── domain/                   # Pure TypeScript domain engine (no browser deps)
│   │   ├── storage/                  # IndexedDB persistence & versioned JSON backup
│   │   ├── engines/                  # Lazy DuckDB WASM & Pyodide Worker adapters
│   │   ├── content/                  # Content types & borrador-filtering loader
│   │   └── ui/                       # React 19 Split-Pane IDE, DAG Map, Notes, Editor
│   └── tests/                        # Vitest + Testing Library + fake-indexeddb suite
├── content/
│   ├── concepts/                     # Concept notes (Markdown + YAML)
│   ├── exercises/                    # SQL, Python, and conceptual questions
│   ├── datasets/                     # Deterministic generator + visible/ & oculto/ CSVs
│   └── schema/                       # JSON Schemas (Draft 2020-12)
├── tools/validate/                   # Pytest suite (schemas, DAG, DuckDB SQL checks)
├── docs/                             # Execution & implementation plans
└── .github/workflows/                # CI (Vitest, Vite build, Pytest) & Pages deploy
```

---

## Local Development

### Frontend (`app/`)

```bash
cd app
npm ci
npm test        # Compiles content & runs Vitest suite
npm run dev     # Starts Vite dev server
npm run build   # Runs strict tsc -b && vite build for /DEngi/
```

### Content Validator & Synthetic Datasets (root)

```bash
# Regenerate visible & hidden datasets deterministically
cd content/datasets
python3 generar.py
python3 generar.py --semilla 2 --salida oculto

# Run Python schema, DAG, and DuckDB SQL validation (from repo root)
python3 -m pytest tools/validate
```

---

## Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| **0 · Skeleton** | Vite `/DEngi/`, CI/CD, tokens, DuckDB WASM + Pyodide smoke test | Closed |
| **1 · Domain & Storage** | Pure FSRS engine, mastery, DAG, session builder, IndexedDB + JSON backup | Closed |
| **2 · Daily Session** | Daily Session UI, commitment-gated hints, Markdown notes, DAG map, streak | Closed |
| **3 · Executable SQL** | Pure SQL comparator, DuckDB SQL Lab, CodeMirror 6, CSV/Parquet drop, Pytest validator | Closed |
| **4 · Executable Python** | Pyodide test runner with timeout worker termination & Python validator | Planned |
| **5 · Initial Curriculum** | Full v1 blocks (`S1–S4`, `P1–P2`, `C1–C2`, `A1–A3`) with 5+ reviewed items each | Planned |
