# DEngi — Brand Identity & Frontend Design System

> **AI-Powered Learning & Reinforcement Platform for Data Engineers**  
> Core Stack: `SQL` • `Python` • `CI/CD` • `Docker` • `AWS`

---

## 1. Brand Concept & Visual Philosophy

**DEngi** bridges the gap between structured data pipelines and command-line execution. The visual identity is directly inspired by modern IDEs (VS Code, JetBrains), terminal interfaces (CLI), and Directed Acyclic Graphs (DAGs). 

* **Tone:** Technical, sharp, high-contrast, and developer-first.
* **Core Metaphor:** Data flowing through nodes, represented geometrically by the terminal prompt (`>_`) morphing into a `D`-shaped pipeline contour with input/output nodes and an AI processing matrix.

---

## 2. Imagotipo & SVG Assets

### Primary Imagotipo (Dark & Light Mode Ready)
The symbol combines three core elements:
1. **Input Nodes (Top/Bottom Left):** Represent raw data ingestion and dependencies.
2. **Terminal Prompt (`>`):** Represents active coding, CLI execution, and hands-on learning.
3. **Pipeline Contour (`D`) & AI Node (Right):** Represents data transformation and AI-assisted reinforcement.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 100" fill="none">
  <defs>
    <!-- Primary Brand Gradient -->
    <linearGradient id="dengi-gradient" x1="10" y1="10" x2="110" y2="90" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#00FF88" />
      <stop offset="50%" stop-color="#00E5FF" />
      <stop offset="100%" stop-color="#8B5CF6" />
    </linearGradient>
    
    <!-- Terminal Prompt Gradient -->
    <linearGradient id="prompt-gradient" x1="20" y1="30" x2="55" y2="70" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#00FF88" />
      <stop offset="100%" stop-color="#00E5FF" />
    </linearGradient>
  </defs>

  <!-- ISOTIPO (Pipeline + CLI Symbol) -->
  <g id="dengi-symbol">
    <!-- Top Left Input Node -->
    <rect x="16" y="14" width="14" height="14" rx="3" stroke="#00FF88" stroke-width="4" />
    
    <!-- Bottom Left Input Node -->
    <rect x="16" y="72" width="14" height="14" rx="3" stroke="#00E5FF" stroke-width="4" />

    <!-- Outer D-Shaped Data Pipeline -->
    <path d="M 38 21 H 54 C 76 21 88 34 88 50 C 88 66 76 79 54 79 H 38" 
          stroke="url(#dengi-gradient)" 
          stroke-width="6.5" 
          stroke-linecap="round" />

    <!-- Inner Parallel Data Flow -->
    <path d="M 46 31 H 53 C 68 31 76 39 76 50 C 76 61 68 69 53 69 H 46" 
          stroke="url(#dengi-gradient)" 
          stroke-width="4.5" 
          stroke-linecap="round" 
          opacity="0.85" />

    <!-- Chevron / Terminal Prompt ">" -->
    <path d="M 22 36 L 40 50 L 22 64" 
          stroke="url(#prompt-gradient)" 
          stroke-width="6.5" 
          stroke-linecap="round" 
          stroke-linejoin="round" />

    <!-- Right AI Matrix Node -->
    <rect x="78" y="41" width="18" height="18" rx="4" fill="#8B5CF6" />
    <path d="M 87 45 V 55 M 82 50 H 92" stroke="#0B0F19" stroke-width="2" stroke-linecap="round"/>
  </g>

  <!-- WORDMARK -->
  <g id="dengi-wordmark" transform="translate(118, 69)">
    <text font-family="'Inter', 'Helvetica Neue', Arial, sans-serif" font-weight="800" font-size="56" letter-spacing="-2">
      <tspan fill="url(#dengi-gradient)">D</tspan><tspan class="wordmark-text" fill="#FFFFFF">Engi</tspan>
    </text>
  </g>
</svg>
```

### Logo Usage Rules
* **Theme Adaptation:** Change `.wordmark-text` fill from `#FFFFFF` (Dark Mode) to `#0B0F19` (Light Mode).
* **Clear Space:** Maintain a minimum padding around the imagotipo equal to the height of the top-left square node (`14px` at base `100px` height scale).
* **Favicon / Small Sizes (`< 24px`):** Use only `#dengi-symbol`. At `16x16px`, omit the inner parallel line to preserve legibility.
* **No Artificial Glows:** Do not apply CSS `drop-shadow` neon glows in the navbar; the native hex luminance provides sufficient contrast against `#0B0F19`.

---

## 3. Color System & CSS Design Tokens

Pure black (`#000000`) and pure white (`#FFFFFF` as a primary canvas) are avoided to reduce eye strain during extended coding sessions.

### CSS Variables (`tokens.css`)

```css
:root {
  /* Core Brand Accents */
  --brand-green: #00FF88;
  --brand-cyan: #00E5FF;
  --brand-purple: #8B5CF6;
  --brand-amber: #FF9900;
  --brand-crimson: #F43F5E;

  /* LIGHT MODE (Default / [data-theme="light"]) */
  --bg-canvas: #F8FAFC;
  --bg-surface: #FFFFFF;
  --bg-elevated: #F1F5F9;
  --border-subtle: #E2E8F0;
  --border-focus: #00B4D8;

  --text-primary: #0B0F19;
  --text-secondary: #475569;
  --text-muted: #94A3B8;

  /* WCAG AA Accessible Accents for Light Backgrounds */
  --accent-primary: #00A86B;
  --accent-secondary: #0088CC;
  --accent-ai: #7C3AED;
}

[data-theme="dark"] {
  /* DARK MODE (Primary IDE Workspace) */
  --bg-canvas: #0B0F19;
  --bg-surface: #131926;
  --bg-elevated: #1E2638;
  --border-subtle: #263045;
  --border-focus: #00E5FF;

  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;

  /* High-Visibility Neon Accents */
  --accent-primary: #00FF88;
  --accent-secondary: #00E5FF;
  --accent-ai: #8B5CF6;
}
```

### Semantic Stack Mapping
Use consistent color coding across curriculum tracks, badges, and sandbox environments:

| Technology | Color Name | Hex Code | Semantic Meaning |
| :--- | :--- | :--- | :--- |
| **SQL** | IDE Cyan | `#00E5FF` | Queries, schemas, and data flow |
| **Python** | Terminal Green | `#00FF88` | Scripts, ETL logic, and execution |
| **CI/CD** | Pipeline Purple | `#8B5CF6` | Automation, testing, and AI orchestration |
| **Docker** | Container Blue | `#0284C7` | Isolation, images, and environments |
| **AWS** | Cloud Amber | `#FF9900` | Cloud infrastructure, alerts, and scaling |

---

## 4. Typography & Visual Styling

### Font Stack
* **UI & Display:** `'Inter', -apple-system, BlinkMacSystemFont, sans-serif`
  * Headings: Weight `800` (ExtraBold), tracking `-0.02em`.
  * Body & Instructions: Weight `400` (Regular) and `600` (SemiBold), line-height `1.6`.
* **Code, CLI & Metrics:** `'JetBrains Mono', 'Fira Code', monospace`
  * Enable font ligatures (`font-variant-ligatures: contextual;`) for arrows (`->`, `=>`) and comparison operators (`!=`, `>=`).
  * Used in code editors, terminal logs, badges, and keyboard shortcuts.

### Geometry & Surfaces
* **Borders over Shadows:** Use `1px solid var(--border-subtle)` to separate panels and cards instead of heavy drop shadows.
* **Border Radius:**
  * `4px` — Inputs, inline code tags, keyboard shortcuts (`⌘K`).
  * `6px` — Primary/secondary buttons, technology badges.
  * `8px` — Code blocks, modal dialogs, workspace panels.
* **DAG Connectors:** Use `1px` orthogonal or curved lines with `6px` square endpoints to connect learning modules and roadmap steps.

---

## 5. Frontend Usability & UX Guidelines

### 1. Workspace Attention Hierarchy
* **Split-Pane Layout:** Structure interactive lessons in resizable IDE-style panes: left pane for theory and AI coaching; right pane split horizontally between the code/SQL editor and execution output/logs.
* **Color Restraint:** Keep the workspace chrome neutral (`--bg-canvas` and `--bg-surface`). Reserve high-saturation neon colors (`#00FF88`, `#00E5FF`) strictly for primary CTAs (e.g., `Run Query`, `Deploy Pipeline`), active focus rings, and syntax highlighting.

### 2. AI Tutor Visual Identity
* **Dedicated AI Channel:** Pipeline Purple (`#8B5CF6` / `--accent-ai`) is reserved exclusively for AI-generated hints, query optimization suggestions, and automated code reviews.
* **Never Mix System States:** Do not use Green or Amber for the AI avatar or chat bubbles, as those colors must remain unambiguous indicators of code execution status.

### 3. Light Mode Contrast Rules
* Fluorescent `#00FF88` fails WCAG contrast requirements as text on `#F8FAFC`.
* In Light Mode, always map text and thin icons to `--accent-primary` (`#00A86B`) and `--accent-secondary` (`#0088CC`), or use `#00FF88` strictly as a solid badge background paired with `#0B0F19` dark text.

### 4. Execution Feedback & Micro-interactions
* **Running State:** Display a subtle animated top border gradient (`#00FF88` $\rightarrow$ `#00E5FF` $\rightarrow$ `#8B5CF6`) on the output console while queries or containers are executing.
* **Success (`[PASS]`):** Flash the console border in `--brand-green` for `300ms` and prefix output with a monospaced `[PASS]` tag.
* **Warnings vs. Errors:**
  * Use **Amber (`#FF9900`)** for non-blocking performance warnings (e.g., `SELECT *` without `LIMIT`, uncached Docker layers).
  * Use **Crimson (`#F43F5E`)** for syntax errors, failed assertions, or broken builds.