# Plan Maestro de Implementación — DEngi (v1)

## Objetivo y Visión General

Construir **DEngi**, una plataforma estática de aprendizaje activo y repaso espaciado para Ingeniería de Datos (`SQL` • `Python` • `CI/CD` • `Docker` • `AWS`), desplegada en **GitHub Pages** (`https://xavierdevx.github.io/DEngi/`), combinando:

1. **Arquitectura y disciplina de ingeniería de `dengi-kit`** (`docs/plan.md` y `CLAUDE.md`): desarrollo incremental en **6 fases secuenciales (Fase 0 a Fase 5)** guiadas por **TDD estricto** (prueba antes que código, un commit por tarea, evidencia verificable antes de cerrar cada fase), motor de dominio puro sin dependencias del navegador, persistencia 100% local en IndexedDB y motores WebAssembly bajo demanda (`@duckdb/duckdb-wasm` y `Pyodide`).
2. **Identidad visual y experiencia UX tipo IDE/DAG** ([dengi_brand_identity_ui_guidelines.md](file:///Users/javierpastensalinas/proyectos/DEngi/dengi_brand_identity_ui_guidelines.md)): interfaz inspirada en editores modernos y grafos acíclicos dirigidos (DAG), con paneles divididos redimensionables (*Split-Pane*), modo oscuro por defecto (`[data-theme="dark"]`) con selector accesible a modo claro (WCAG AA), tipografía `Inter` + `JetBrains Mono` con ligaduras, y micro-interacciones de ejecución en consola (`[PASS]`, advertencias Ámbar y errores Carmesí).
3. **Orquestación multi-modelo en Antigravity**: estructura de reglas (`AGENTS.md` sincronizado con `CLAUDE.md`) y **Skills locales del proyecto** (`.agents/skills/`) diseñadas para coordinar a **Hydrogen** (autoría TDD en rojo, pruebas unitarias/integración y auditoría de criterios de término) con **Neon** (implementación en verde, UI/UX y refactorización limpia).

---

## Decisiones Cerradas y Revisión Requerida

### Decisiones Confirmadas para el Plan

| Eje | Decisión Fijada | Impacto Técnico |
| :--- | :--- | :--- |
| **Repositorio y Ruta Base** | `XavierDevx/DEngi` con `base: '/DEngi/'` en Vite | Se actualiza `/Dengi/` → `/DEngi/` en `CLAUDE.md` y `AGENTS.md` para evitar errores 404 en carga de chunks JS/CSS y binarios `.wasm` en GitHub Pages. |
| **Canal Púrpura (`--accent-ai`)** | **100% estático en v1** (sin llamadas a LLMs en vivo) | El color `--accent-ai` (`#8B5CF6` en Dark / `#7C3AED` en Light) identifica exclusivamente el sistema de **Pistas Graduadas (1 a 3) con compromiso previo** y las tarjetas de **`## Explicación`** post-respuesta. |
| **Tema y Arquitectura CSS** | **Dark Mode por defecto** + **CSS Modules + `tokens.css` nativo** | `document.documentElement.dataset.theme` inicia en `"dark"` con switch persistente en `localStorage`. Cero peso de frameworks CSS externos. |
| **Stack Abierto de `docs/plan.md`** | `idb` (~1.2 KB) + `CodeMirror 6` modular + `Pyodide` vía CDN `jsDelivr` | Paquete inicial ultraligero; versión exacta de Pyodide fijada por URL inmutable y auditada en Fase 0. |
| **Gobernanza Agéntica** | `AGENTS.md` + `.agents/skills/` + `CLAUDE.md` sincronizado | Permite orquestar **Neon** (desarrollo) e **Hydrogen** (pruebas) con procedimientos repetibles sin perder compatibilidad con el paquete base. |

> [!IMPORTANT]
> **Constantes provisorias del dominio (`app/src/domain/config.ts`)**: De acuerdo con `docs/plan.md`, los siguientes parámetros se implementarán en un único módulo de configuración sin valores mágicos para calibrarse tras las primeras sesiones reales en Fase 2:
> - `UMBRAL_HABILITACION = 60` (dominio mínimo `0–100` en cada prerrequisito para desbloquear un concepto).
> - `CUOTA_SESION = { maxRepasos: 5, maxEjercicios: 1, maxNuevos: 1 }` (intercalando temas cuando hay más de uno habilitado).
> - `DIAS_PAUSA_RACHA_POR_SEMANA = 1` y `DIAS_RECORDATORIO_EXPORTACION = 7`.
> - `TOLERANCIA_NUMERICA_SQL = 1e-9` y `TIEMPO_MAX_PYTHON_MS = 5000`.

### Reglas Inquebrantables de Ejecución

- **Aislamiento del dominio:** `app/src/domain/` solo contiene TypeScript puro (`strict: true`) y `ts-fsrs`. Prohibido importar React, APIs del DOM, `window`, `localStorage` o `IndexedDB`. El tiempo siempre entra inyectado (`ahora: Date`).
- **Separación código vs. contenido:** Ningún enunciado, pista o concepto se escribe dentro de `app/`. Todo material de estudio reside en `content/` en palabras propias (prohibido copiar texto de DataCamp u otras plataformas) y solo los ítems con `estado: revisado` llegan a la sesión de estudio.
- **Privacidad de apuntes:** Los apuntes personales viven exclusivamente en IndexedDB y en los respaldos exportados por el usuario (`.json` / `.md`), nunca en Git.
- **Mapeo semántico de Docker sin romper `concept.schema.json`:** El esquema JSON fija `tema` en `["sql", "python", "aws", "cicd"]`. Para respetar simultáneamente el esquema fijo y la tabla cromática de la guía de marca, los conceptos del bloque `C2` mantienen `tema: cicd` en YAML, pero el selector visual de badges mapea el prefijo `c2-*` al token **Container Blue (`#0284C7`)** de Docker y `c1-*` a **Pipeline Purple (`#8B5CF6`)** de CI/CD.

---

## Ecosistema de Skills, Plugins y Orquestación (Neon + Hydrogen)

### Protocolo de Trabajo entre Hydrogen (Pruebas) y Neon (Desarrollo)

```mermaid
sequenceDiagram
    participant U as "Usuario (Orquestador)"
    participant H as "Hydrogen (Agente QA / TDD)"
    participant N as "Neon (Agente Desarrollo)"
    participant CI as "GitHub Actions / Pages"

    U->>H: "Inicia Fase N / Tarea K (lee AGENTS.md y docs/plan.md)"
    H->>H: "Propone plan en 5 líneas y escribe pruebas que fallan (RED)"
    H-->>U: "Entrega suite Vitest/Pytest fallando con criterio exacto"
    U->>N: "Implementa código mínimo para pasar las pruebas de la Tarea K"
    N->>N: "Implementa dominio/UI/motor respetando tokens.css y reglas (GREEN)"
    N->>N: "Ejecuta tests locales y crea commit atómico de la tarea"
    N-->>U: "Tarea K completada"
    U->>H: "Audita Criterio de Término de Fase N"
    H->>CI: "Verifica pipeline en verde, URL /DEngi/, métricas WASM y accesibilidad"
    H-->>U: "Reporte de evidencia (logs, tiempos, capturas) -> Habilita actualizar Estado"
```

### Skills Locales a Crear en `.agents/skills/`

Durante la preparación de la Fase 0 se incorporarán cuatro skills específicas en el repositorio para guiar a Neon e Hydrogen mediante *progressive disclosure*:

1. **`.agents/skills/dengi-tdd-orchestrator/SKILL.md`**: Define el flujo Red → Green → Commit → Gate por fase. Incluye listas de chequeo para que **Hydrogen** valide que ninguna prueba dependa del reloj del sistema (`new Date()` prohibido en `domain/`) y exija evidencia real antes de actualizar el bloque `## Estado` tanto en `AGENTS.md` como en `CLAUDE.md`.
2. **`.agents/skills/dengi-ui-design-system/SKILL.md`**: Runbook visual con las reglas de [dengi_brand_identity_ui_guidelines.md](file:///Users/javierpastensalinas/proyectos/DEngi/dengi_brand_identity_ui_guidelines.md): uso estricto de variables de `tokens.css`, prohibición de `#00FF88` como color de texto sobre fondos claros (`#F8FAFC`), aislamiento del canal `--accent-ai`, bordes de `1px solid var(--border-subtle)` sin sombras pesadas, radios `4px`/`6px`/`8px`, conectores DAG con terminales cuadrados de `6px` y estados de consola (`[PASS]`, Ámbar `#FF9900`, Carmesí `#F43F5E`).
3. **`.agents/skills/dengi-content-validator/SKILL.md`**: Procedimiento para compilar `content/` a JSON, regenerar CSVs deterministas con `generar.py` (semillas 1 y 2) y ejecutar `python -m pytest tools/validate` verificando esquemas JSON, ausencia de ciclos en prerrequisitos y ejecución real de cada `solucion_referencia` en DuckDB nativo y Python.
4. **`.agents/skills/dengi-gh-pages-deploy/SKILL.md`**: Runbook de configuración de Vite (`base: '/DEngi/'`), carga asíncrona de `@duckdb/duckdb-wasm` y `Pyodide` en Web Workers sin requerir `SharedArrayBuffer` (evitando bloqueos COOP/COEP en GitHub Pages), auditoría de tamaño de chunks y plan de contingencia documentado hacia Cloudflare Pages si algún navegador bloquea cabeceras WASM.

> [!TIP]
> **Skills integradas en Antigravity ya disponibles en tu entorno**:
> - `generative_ui`: Útil durante las Fases 2 y 3 si deseas previsualizar prototipos interactivos del grafo DAG o del layout Split-Pane directamente en el chat antes de codificarlos.
> - `run-workflow`: Útil en la Fase 5 para paralelizar la validación y revisión de los 11 bloques curriculares (~55 ítems) mediante subagentes.

---

## Arquitectura del Sistema e Interfaz de Aprendizaje

### Diagrama de Capas y Flujo de Datos

```mermaid
flowchart LR
    subgraph Repo["Repositorio Estático (/DEngi/)"]
        MD["content/ (Conceptos + Ejercicios YAML/MD)"]
        DS["content/datasets/ (visible/ y oculto/ CSV)"]
        SC["content/schema/ (JSON Schema 2020-12)"]
    end

    subgraph Build["Build & CI Pipeline"]
        PYV["tools/validate/ (Pytest + DuckDB + JSONSchema)"]
        CMP["app/scripts/compile-content.ts"]
        JSON["app/public/compiled/content.json"]
    end

    subgraph Browser["Navegador del Usuario (100% Client-Side)"]
        UI["app/src/ui/ (React + CSS Modules + tokens.css)"]
        DOM["app/src/domain/ (TS Puro + ts-fsrs + Reloj Inyectado)"]
        STO["app/src/storage/ (idb IndexedDB + Export/Import JSON & MD)"]
        DUCK["app/src/engines/sql/ (DuckDB WASM Worker)"]
        PYO["app/src/engines/python/ (Pyodide Web Worker + Timeout)"]
    end

    MD --> PYV
    DS --> PYV
    SC --> PYV
    MD --> CMP
    CMP --> JSON
    JSON --> UI
    DS --> DUCK
    UI --> DOM
    UI --> STO
    UI --> DUCK
    UI --> PYO
```

### Arquitectura Visual de la Interfaz (Fusión UX Funcional + Guía de Marca)

La aplicación tendrá tres vistas principales conectadas por una barra superior minimalista (`Navbar` de `48px` de alto, fondo `--bg-surface`, borde inferior `1px solid var(--border-subtle)`):

1. **Barra Superior (IDE Chrome)**:
   - **Imagotipo SVG (`DEngi`)**: Renderizado inline con adaptación reactiva de `.wordmark-text` (`#F8FAFC` en Dark Mode, `#0B0F19` en Light Mode), respetando el espacio libre equivalente al nodo superior (`14px` a escala base `100px`) y sin `drop-shadow` artificial. Favicon SVG dedicado con `#dengi-symbol` simplificado a `16x16px`.
   - **Navegación rápida**: Pestañas `Sesión de Hoy`, `Mapa DAG` y `Apuntes` con atajos tipo IDE (`⌘1`, `⌘2`, `⌘3` en tipografía `JetBrains Mono` y radio `4px`).
   - **Estado y Utilidades**: Indicador de **Racha activa** (con tolerancia de 1 día/semana), botón de **Exportar/Importar progreso** (con badge Ámbar `#FF9900` si pasaron $\ge 7$ días desde la última exportación) y toggle de tema **Dark / Light**.

2. **Vista 1 — Mapa Curricular en Grafo (DAG Roadmap)**:
   - Visualiza los **11 bloques de la v1** (`S1–S4`, `P1–P3`, `A1–A2`, `C1–C2`) conectados mediante líneas ortogonales/curvas de `1px` con terminales cuadrados de `6px`.
   - Cada tarjeta de nodo (`border-radius: 8px`, `1px solid var(--border-subtle)`) muestra: badge semántico de tecnología (`SQL` `#00E5FF`, `Python` `#00FF88`/`#00A86B`, `CI/CD` `#8B5CF6`, `Docker` `#0284C7`, `AWS` `#FF9900`), barra de dominio (`0–100%`), estado (`Bloqueado` si prerrequisitos `< 60%`, `Habilitado`, o `Dominado` manteniéndose siempre visible) y fecha relativa del próximo repaso FSRS.

3. **Vista 2 — Workspace de Estudio (Split-Pane IDE)**:
   - Se abre directamente al iniciar la app con la cola generada por `sesionDeHoy`.
   - **Panel Izquierdo (Teoría, Enunciado, Pistas en Canal Púrpura y Apuntes)**:
     - Encabezado con badge tecnológico, dificultad (`1–5`) y progreso de la sesión (`Ítem 3 de 7`).
     - Cuerpo Markdown del concepto/enunciado (`Inter` 400/600, `line-height: 1.6`).
     - **Módulo de Pistas Graduadas (`1/3`, `2/3`, `3/3`) en Canal `--accent-ai` (`#8B5CF6` / `#7C3AED`)**: Permanece bloqueado hasta que el usuario registre un compromiso previo (intento escrito no vacío en el área de respuesta o editor).
     - **Tarjeta de Explicación y Calificación FSRS**: Tras verificar la respuesta, despliega `## Explicación` enmarcada en `--accent-ai` y los 4 botones de recuerdo (`Otra vez`, `Difícil`, `Bien`, `Fácil`).
     - **Pestaña acoplada de Apuntes del Concepto**: Editor Markdown local persistido en IndexedDB para consultar o editar notas propias sin salir del ejercicio.
   - **Panel Derecho Superior (Editor CodeMirror 6 / Selector de Pregunta)**:
     - En `tipo: pregunta`: Tarjetas seleccionables por clic o teclado, mostrando advertencia Ámbar (`#FF9900`) cuando `via === 'practica'` con el detalle de `no_reproduce`.
     - En `tipo: sql` y `tipo: python`: Instancia modular de **CodeMirror 6** con `JetBrains Mono` (`font-variant-ligatures: contextual`), resaltado de sintaxis mapeado a `tokens.css`, botón primario de alto contraste (`Ejecutar` — `⌘Enter`) y zona de arrastre (*drag & drop*) de archivos `.csv`/`.parquet` adicionales en modo SQL.
   - **Panel Derecho Inferior (Consola de Ejecución e Inspector de Diferencias)**:
     - **Ejecutando**: Borde superior animado con gradiente `#00FF88 → #00E5FF → #8B5CF6`.
     - **Éxito (`[PASS]`)**: Destello de borde en `--brand-green` durante `300ms`, etiqueta monoespaciada `[PASS]` y tabla de resultados o casos superados (incluyendo validación silenciosa contra `oculto/` o `casos_ocultos`).
     - **Advertencia**: Mensajes no bloqueantes en Ámbar (`#FF9900`).
     - **Fallo / Error**: Borde y etiqueta en Carmesí (`#F43F5E`), mostrando mensaje limpio del motor (sin trazas internas de React/WASM) o tabla comparativa exacta de filas `faltantes` y `sobrantes` (SQL) / `esperado` vs `obtenido` (Python).

4. **Vista 3 — Gestor de Apuntes y Resumen Fin de Sesión**:
   - Buscador instantáneo insensible a mayúsculas/minúsculas sobre todos los apuntes en IndexedDB y exportación individual o masiva a archivos `.md`.
   - Pantalla de cierre de sesión con resumen compacto: ítems repasados, variación de dominio por concepto y estado de la racha semanal.

---

## Cambios Propuestos por Componentes

> [!NOTE]
> Actualmente el directorio de trabajo solo contiene [dengi-kit.zip](file:///Users/javierpastensalinas/proyectos/DEngi/dengi-kit.zip) y [dengi_brand_identity_ui_guidelines.md](file:///Users/javierpastensalinas/proyectos/DEngi/dengi_brand_identity_ui_guidelines.md). Todos los archivos listados a continuación se desempaquetarán o crearán siguiendo estrictamente el orden de las Fases 0 a 5.

### 1. Raíz del Repositorio, Paquete Base y Gobernanza Agéntica

#### [NEW] `README.md`, `docs/plan.md`, `content/*` (extraídos desde `dengi-kit.zip`)
Desempaquetado íntegro de esquemas JSON (`concept.schema.json`, `exercise.schema.json`), generador determinista (`content/datasets/generar.py`), datasets CSV (`visible/` y `oculto/`) y borradores iniciales en la raíz del repositorio Git.

#### [MODIFY] `CLAUDE.md` y [NEW] `AGENTS.md`
Actualización de la ruta base a `/DEngi/` (repositorio `XavierDevx/DEngi`) y creación de `AGENTS.md` con las reglas de diseño visual, arquitectura pura de dominio y registro sincronizado de `## Estado`.

#### [NEW] `.agents/skills/*/SKILL.md`
Creación de las cuatro skills operativas del workspace:
- `.agents/skills/dengi-tdd-orchestrator/SKILL.md`
- `.agents/skills/dengi-ui-design-system/SKILL.md`
- `.agents/skills/dengi-content-validator/SKILL.md`
- `.agents/skills/dengi-gh-pages-deploy/SKILL.md`

---

### 2. Pipeline CI/CD y Configuración Base de Aplicación (Fase 0)

#### [NEW] `app/package.json`, `app/tsconfig.json`, `app/vite.config.ts`
Configuración de React + TypeScript en modo estricto (`strict: true`, `noUncheckedIndexedAccess: true`) y Vite con ruta base de proyecto para GitHub Pages:

```ts
// app/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/DEngi/',
  plugins: [react()],
  worker: {
    format: 'es',
  },
  optimizeDeps: {
    exclude: ['@duckdb/duckdb-wasm'],
  },
});
```

#### [NEW] `.github/workflows/ci.yml` y `.github/workflows/deploy.yml`
- `ci.yml`: Ejecuta `python -m pytest tools/validate` (desde que entra el validador) y `npm ci && npm test && npm run build` en `app/` en cada `push` y `pull_request`.
- `deploy.yml`: Compila `app/dist` (incluyendo datasets CSV públicos y `content.json` compilado) y publica automáticamente la rama `main` en GitHub Pages mediante `actions/upload-pages-artifact` y `actions/deploy-pages`.

---

### 3. Motor de Dominio Puro (Fase 1 y extensiones puras de Fases 2–3)

#### [NEW] `app/src/domain/config.ts`
 Único punto de verdad para constantes provisorias (`UMBRAL_HABILITACION`, `CUOTA_SESION`, `DIAS_PAUSA_RACHA_POR_SEMANA`, `DIAS_RECORDATORIO_EXPORTACION`, `TOLERANCIA_NUMERICA_SQL`, `TIEMPO_MAX_PYTHON_MS`).

#### [NEW] `app/src/domain/types.ts`, `fsrs.ts`, `mastery.ts`, `graph.ts`, `session.ts`, `streak.ts`, `sqlComparator.ts`
Implementación pura de los contratos exactos exigidos por `docs/plan.md`:

```ts
// Contratos públicos inmutables en app/src/domain/index.ts
export type Calificacion = 'otra_vez' | 'dificil' | 'bien' | 'facil';

export function revisar(estado: EstadoItem | null, nota: Calificacion, ahora: Date): EstadoItem;
export function recuerdo(estado: EstadoItem | null, ahora: Date): number; // 0..1
export function dominioConcepto(
  idsItems: string[],
  estados: Map<string, EstadoItem>,
  ahora: Date
): number; // 0..100 (ítems no vistos cuentan como 0)
export function habilitado(
  concepto: Concepto,
  dominios: Map<string, number>,
  umbral?: number
): boolean;
export function hayCiclo(conceptos: Concepto[]): string[] | null;
export function sesionDeHoy(entrada: EntradaSesion, ahora: Date): Sesion;
export function actualizarRacha(fechasISO: string[], hoy: Date): number;
export function compararResultados(
  obtenido: Fila[],
  esperado: Fila[],
  opciones: { ordenRelevante: boolean; tolerancia: number }
): { igual: boolean; faltantes: Fila[]; sobrantes: Fila[] };
```

---

### 4. Persistencia Local, Exportación e Importación Versionada (Fase 1 y Fase 2)

#### [NEW] `app/src/storage/db.ts`, `backup.ts`, `notes.ts`
Capa sobre IndexedDB usando `idb` con detección explícita de indisponibilidad (modo privado restringido o bloqueo de almacenamiento, lanzando error tipado nunca silencioso):
- Stores: `itemStates` (estados FSRS por ítem), `notes` (apuntes Markdown por `conceptoId` + `updatedAt`), `sessionHistory` (fechas ISO de sesiones completadas y disparador de hábito) y `meta` (`lastExportedAt`, preferencias).
- `exportar(db: Almacen): Promise<ArchivoProgreso>` genera un JSON con `schemaVersion: 1`, timestamp y todos los registros.
- `importar(db: Almacen, archivo: unknown): Promise<void>` valida estructura y `schemaVersion` **antes** de abrir la transacción de escritura; ante versión desconocida o payload corrupto lanza `ErrorImportacion` sin alterar los datos existentes.
- Búsqueda de apuntes insensible a mayúsculas y exportador de apuntes a `.md`.

---

### 5. Compilador de Contenido y Validador en Python (Fases 2, 3 y 4)

#### [NEW] `app/scripts/compile-content.ts` y `app/src/content/loader.ts`
Script de pre-build (`predev` / `prebuild`) que parsea los archivos Markdown + YAML de `content/concepts/` y `content/exercises/`, filtra estrictamente `estado === 'revisado'` en el cargador de la aplicación y genera el manifiesto estático tipado para el cliente (incluyendo las soluciones/resultados esperados o empaquetado de verificación local).

#### [NEW] `tools/validate/validate_content.py` y `tools/validate/test_validate.py`
Suite `pytest` que verifica en CI y en local:
1. Cumplimiento estricto de `concept.schema.json` y `exercise.schema.json`.
2. Integridad referencial (`concepto` existente en cada ejercicio, `prerrequisitos` existentes y `hay_ciclo == None`).
3. Presencia obligatoria de `origen` y `licencia` en todo archivo `revisado`.
4. Ejecución de `solucion_referencia` SQL con `duckdb` nativo sobre `content/datasets/visible/` y `content/datasets/oculto/`.
5. Ejecución de `solucion_referencia` Python contra `casos` y `casos_ocultos`.

---

### 6. Motores de Ejecución en Navegador Bajo Demanda (Fases 0, 3 y 4)

#### [NEW] `app/src/engines/sql/duckdbEngine.ts`
- Carga diferida (`import()`) de `@duckdb/duckdb-wasm` seleccionando el bundle `eh` / `mvp` en Web Worker dedicado solo cuando el usuario abre un ejercicio SQL (o en la prueba de humo de Fase 0).
- Registra automáticamente las 4 tablas CSV (`clientes`, `productos`, `pedidos`, `lineas_pedido`) para la instancia `visible` y, cuando `verificacion === 'resultado_y_datos_ocultos'`, valida en una segunda conexión/esquema aislado contra los CSV de `oculto/`.
- Soporta registro dinámico de archivos `.csv` o `.parquet` arrastrados por el usuario para exploración libre.

#### [NEW] `app/src/engines/python/pyodideWorker.ts` y `pythonEngine.ts`
- Carga diferida de Pyodide desde URL fijada en `cdn.jsdelivr.net/pyodide/vX.Y.Z/full/` dentro de un **Web Worker dedicado**.
- `ejecutarCasos(codigo, funcion, casos, { tiempoMaxMs })`: arma un temporizador con `setTimeout`; si el código del usuario entra en un bucle infinito (`while True: pass`), ejecuta `worker.terminate()`, recrea limpiamente la instancia en segundo plano para la siguiente ejecución y resuelve con error legible de tiempo excedido sin congelar el hilo principal de React.
- Evalúa la igualdad dentro de Python (`obtenido == esperado`) y formatea `SyntaxError` / excepciones extrayendo únicamente tipo, mensaje y línea del código del usuario.

---

### 7. Sistema de Diseño e Interfaz React (Fases 0, 2, 3 y 4)

#### [NEW] `app/src/ui/styles/tokens.css` y `global.css`
Implementación literal de los tokens de [dengi_brand_identity_ui_guidelines.md](file:///Users/javierpastensalinas/proyectos/DEngi/dengi_brand_identity_ui_guidelines.md), carga de fuentes `Inter` (400, 600, 800) y `JetBrains Mono` (400, 600 con ligaduras contextuales), tokens adicionales semánticos (`--stack-sql`, `--stack-python`, `--stack-cicd`, `--stack-docker: #0284C7`, `--stack-aws`) y animación CSS para el borde superior de consola en ejecución.

#### [NEW] Componentes en `app/src/ui/components/`
- `BrandLogo.tsx`: Imagotipo SVG oficial adaptable a `[data-theme]` + variante compacta.
- `AppHeader.tsx`: Navegación, racha, alerta de exportación (>7 días) y toggle Dark/Light.
- `SplitWorkspace.tsx`: Contenedor IDE redimensionable (izquierda: teoría/pistas/apuntes; derecha arriba: pregunta/CodeMirror 6; derecha abajo: consola de salida).
- `HintPanel.tsx`: Pistas graduadas `1..3` con bloqueo por compromiso previo y estética exclusiva `--accent-ai`.
- `ConceptDagMap.tsx`: Grafo curricular SVG/HTML de los 11 bloques con conectores ortogonales de `1px` y nodos cuadrados de `6px`.
- `CodeEditor.tsx`: Wrapper liviano sobre CodeMirror 6 (`@codemirror/lang-sql`, `@codemirror/lang-python`) tematizado con `tokens.css`.
- `ExecutionConsole.tsx`: Tabla de resultados, diff de filas `faltantes`/`sobrantes`, visor de casos Python y micro-interacciones `[PASS]` / Ámbar / Carmesí.
- `NotesDrawer.tsx` & `NotesPage.tsx`: Editor y buscador de apuntes Markdown locales con exportación `.md`.

---

## Hoja de Ruta por Fases y Criterios de Término

| Fase | Alcance Principal | Pruebas Primero (Hydrogen — RED) | Implementación (Neon — GREEN) | Evidencia de Cierre Exigida |
| :--- | :--- | :--- | :--- | :--- |
| **Fase 0: Esqueleto** | Repo, estructura, `AGENTS.md` + skills, Vite `/DEngi/`, Actions CI/Deploy, humo WASM | Test Vitest base + script de verificación de carga de motores | Página de humo con tokens DEngi (`SELECT 42` en DuckDB WASM y `1 + 1` en Pyodide) + workflows | Pipeline verde + URL pública `/DEngi/` ejecutando ambos motores + pesos/tiempos anotados en `AGENTS.md` y `CLAUDE.md`. |
| **Fase 1: Motor de Dominio** | `domain/` (FSRS, dominio, grafo, sesión) + `storage/` (`idb`, export/import v1) | Las **9 pruebas obligatorias** en Vitest (recuerdo 0, intervalos FSRS, decaimiento 2d vs 30d, habilitación, ciclos, roundtrip 200 ítems, versión inválida, corrupto, sin IndexedDB) | Funciones puras con reloj inyectado + almacén `idb` transaccional | 9 suites en verde en CI; rechazo limpio de esquemas desconocidos sin mutar estado previo. |
| **Fase 2: Sesión Diaria** | UI completa de sesión, preguntas, pistas con compromiso, apuntes `.md`, mapa DAG, racha | Las **4 pruebas obligatorias** (`actualizarRacha`, filtro de `borrador`, búsqueda de apuntes, bloqueo de pista sin intento) + ~6 preguntas S1 revisadas | Layout Split-Pane/Sesión, `ConceptDagMap`, `HintPanel` (`--accent-ai`), `NotesDrawer`, banner 7 días | Ciclo real de estudio en 3 días distintos + roundtrip completo exportar → borrar navegador → importar. |
| **Fase 3: SQL Ejecutable** | `compararResultados`, DuckDB WASM lazy, CodeMirror 6 SQL, drag & drop CSV/Parquet, validador SQL | Las **5 pruebas del comparador** (orden, duplicados, `NULL`, tolerancia `1e-9`, diff faltantes/sobrantes) + `pytest` SQL | Integración DuckDB WASM (`visible` y `oculto`), `CodeEditor` SQL, `ExecutionConsole` con `[PASS]` y diffs | 3 ejercicios SQL (`NULL`, empates, datos ocultos) pasando con 2 consultas equivalentes y rechazando falsos positivos en `oculto/`. |
| **Fase 4: Python Ejecutable** | Worker Pyodide con timeout, `ejecutarCasos`, CodeMirror 6 Python, prueba de `pandas`, validador Python | Las **5 pruebas de ejecución** (solución ok, fallo con esperado/obtenido, `while True: pass` cortado a 5s, `SyntaxError` limpio, `pytest` nativo) | Worker Pyodide rescindible y recreable + medición de carga de `pandas` | 3 ejercicios Python pasando en app y `pytest`; bucle infinito cortado sin colgar la pestaña; tiempos de `pandas` registrados. |
| **Fase 5: Contenido Inicial** | Los 11 bloques v1 (`S1–S4`, `P1–P3`, `A1–A2`, `C1–C2`) con $\ge 5$ ítems `revisado` cada uno | Validación integral `pytest tools/validate` sobre los ~55 ítems y grafo acíclico completo | Autoría asistida desde tus apuntes propios + tu revisión y marcado a `revisado` | 11 conceptos y $\ge 55$ ítems revisados en verde en CI, 0 texto copiado, ejecución verificada en la app. |

---

## Plan de Verificación

### Pruebas Automatizadas

1. **Motor de dominio, almacenamiento y componentes UI (Vitest + Testing Library + `fake-indexeddb`)**:
   ```bash
   cd app && npm test
   ```
2. **Compilación estricta de TypeScript y empaquetado de producción para GitHub Pages (`/DEngi/`)**:
   ```bash
   cd app && npm run build
   ```
3. **Regeneración determinista y verificación de trampas (`assert`) del dataset sintético**:
   ```bash
   python3 content/datasets/generar.py
   python3 content/datasets/generar.py --semilla 2 --salida oculto
   ```
4. **Validador integral de esquemas YAML, grafo de prerrequisitos y soluciones de referencia SQL/Python**:
   ```bash
   python3 -m pytest tools/validate
   ```

### Verificación Manual y Auditoría en Producción

- **Prueba de humo en URL real (Fase 0)**: Abrir `https://xavierdevx.github.io/DEngi/` en navegador limpio, abrir DevTools → Network, pulsar ambos botones (`SELECT 42` y `1 + 1`), comprobar código HTTP 200 en todos los assets bajo `/DEngi/` y registrar MB transferidos y milisegundos de inicialización en `AGENTS.md` / `CLAUDE.md`.
- **Auditoría visual y contraste WCAG AA (Fase 2)**: Alternar entre `[data-theme="dark"]` y `[data-theme="light"]`, verificando que en modo claro ningún texto ni icono delgado use `#00FF88` directo sobre `#F8FAFC` (debe usar `--accent-primary: #00A86B`), que el imagotipo cambie `.wordmark-text` a `#0B0F19` y que el canal `--accent-ai` se limite a pistas y explicaciones.
- **Resiliencia ante bloqueo y pérdida de datos (Fases 2 y 4)**:
  - Exportar progreso con apuntes, limpiar `IndexedDB` del sitio en el navegador, reimportar el archivo `.json` y comprobar restauración idéntica.
  - Ejecutar `while True: pass` en un ejercicio Python, verificar corte a los `5000 ms` con feedback Carmesí (`#F43F5E`), corregir la función y volver a ejecutar obteniendo `[PASS]` sin recargar la página.
