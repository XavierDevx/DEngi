# Plataforma de estudio: plan de ejecución e insumos de desarrollo

Dec 14, 2026 · @Javier Ignacio Pastén Salinas

## Cómo usar este documento

La versión 1 se construye en seis fases secuenciales, de la 0 a la 5, y cada una termina con un criterio que se puede comprobar. No se empieza una fase sin cumplir el criterio de la anterior. Este documento fija el alcance de cada fase, los insumos que Claude Code necesita para trabajarla y lo que queda fuera.

- **Fijo:** las decisiones del documento de arquitectura (Vite, React, TypeScript, IndexedDB, FSRS, DuckDB WASM, Pyodide, repositorio público con `app` y `content`) y el esquema del contenido de la sección 3.
- **Provisorio:** la fórmula de dominio, el umbral de habilitación y los parámetros de FSRS. Se ajustan con datos propios después de la fase 2.
- **Sin fechas:** el avance se mide por criterios cumplidos, no por calendario.
- **Regla contra el riesgo principal:** desde que termina la fase 2, el estudio diario se hace en la app, aunque las fases 3 a 5 sigan en construcción. Construir sin estudiar es el modo de fallo más probable de este proyecto.
- **Cada fase se ejecuta con pruebas primero:** la prueba que describe el criterio se escribe antes del código que la hace pasar, y cada tarea cierra con un commit propio.

## Insumos comunes a todas las fases

Un solo repositorio público con dos carpetas de código y contenido separadas, y un validador en Python. Las versiones exactas de cada dependencia se fijan en la fase 0 y se registran en `CLAUDE.md`; este documento no inventa números de versión.

| Pieza | Herramienta | Para qué |
| --- | --- | --- |
| Interfaz | Vite, React, TypeScript en modo estricto | Aplicación estática |
| Pruebas del motor | Vitest | Dominio, repaso, exportación e importación |
| Repaso espaciado | Biblioteca de FSRS para TypeScript (`ts-fsrs`) | Estado y fecha de repaso por ítem |
| Persistencia | IndexedDB mediante una capa fina (Dexie o `idb`, se elige en la fase 1) | Progreso y apuntes locales |
| SQL | `@duckdb/duckdb-wasm` | Ejecutar consultas en el navegador |
| Python | Pyodide | Ejecutar ejercicios y sus pruebas en el navegador |
| Validación del contenido | Python con `pyyaml`, `jsonschema`, `duckdb`, `pytest` | Esquema, prerrequisitos y soluciones de referencia |
| Integración y despliegue | GitHub Actions y GitHub Pages | Pruebas, validación y publicación |

```text
/
├─ app/
│  ├─ src/
│  │  ├─ domain/      motor de dominio: funciones puras, sin React ni navegador
│  │  ├─ storage/     IndexedDB, exportar e importar
│  │  ├─ engines/     DuckDB WASM y Pyodide, carga bajo demanda
│  │  ├─ content/     tipos y carga del contenido compilado
│  │  └─ ui/          componentes React
│  ├─ scripts/        compilar contenido (Markdown + YAML a JSON)
│  └─ tests/
├─ content/
│  ├─ concepts/       un archivo por concepto
│  ├─ exercises/      un archivo por ejercicio
│  ├─ datasets/       esquema común y datos sintéticos
│  └─ schema/         esquema de validación del encabezado YAML
├─ tools/validate/     validador y pruebas en Python
├─ .github/workflows/  ci.yml y deploy.yml
└─ CLAUDE.md          contexto para Claude Code
```

Convenciones que valen para todo el código:

- El motor de dominio no importa React, el DOM ni IndexedDB. Recibe el reloj como parámetro, para que las pruebas de repaso y decaimiento no dependan de la fecha real.
- El contenido nunca vive en el código. Agregar un concepto o un ejercicio es agregar un archivo en `content/`.
- Los apuntes personales viven solo en IndexedDB y en el archivo exportado. Nada de eso entra al repositorio.
- Todo texto de `content/` está en palabras propias. Se prohíbe copiar lecciones, ejercicios o enunciados de DataCamp u otras plataformas.
- Comandos esperados: `npm run dev`, `npm test`, `npm run build` dentro de `app/`, y `python -m pytest tools/validate` en la raíz.

## Esquema del contenido

Cada concepto y cada ejercicio es un archivo Markdown con un encabezado YAML. El encabezado lleva los metadatos y los datos verificables; el cuerpo lleva el texto que lee el usuario. Los nombres de campo van en español y son parte del contrato: el validador y la interfaz dependen de ellos.

Concepto, en `content/concepts/s2-joins.md`:

```yaml
---
id: s2-joins
tema: sql                  # sql | python | aws | cicd
titulo: Combinar tablas con JOIN
prerrequisitos: [s1-select-where]
estado: borrador           # borrador | revisado
origen: propio
licencia: propia
---
Explicación breve del concepto, en palabras propias.
```

Ejercicio SQL, en `content/exercises/s2-joins-001.md`:

```yaml
---
id: s2-joins-001
concepto: s2-joins
tipo: sql
dificultad: 2              # 1 a 5
verificacion: resultado    # resultado | resultado_y_datos_ocultos
orden_relevante: false     # true solo si el enunciado pide ORDER BY
pistas:
  - Piensa qué clientes no tienen pedidos.
  - Un JOIN interno descarta esas filas.
  - Usa LEFT JOIN desde clientes.
solucion_referencia: |
  SELECT c.id, COUNT(p.id) AS pedidos
  FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id
  GROUP BY c.id
estado: borrador
origen: claude
licencia: propia
---
## Enunciado
Cuenta los pedidos por cliente, incluyendo los que no tienen ninguno.

## Explicación
Por qué el LEFT JOIN conserva a los clientes sin pedidos.
```

Ejercicio Python, en `content/exercises/p1-agrupar-001.md`. Las pruebas son datos, no código: se ejecutan igual en el validador y en Pyodide.

```yaml
---
id: p1-agrupar-001
concepto: p1-diccionarios
tipo: python
dificultad: 2
funcion: total_por_cliente
codigo_inicial: |
  def total_por_cliente(pedidos):
      ...
casos:                     # visibles para el usuario
  - args: [[{"cliente": "a", "monto": 10}, {"cliente": "a", "monto": 5}]]
    esperado: {"a": 15}
casos_ocultos:
  - args: [[]]
    esperado: {}
librerias: []              # vacío = solo biblioteca estándar
solucion_referencia: |
  def total_por_cliente(pedidos):
      out = {}
      for p in pedidos:
          out[p["cliente"]] = out.get(p["cliente"], 0) + p["monto"]
      return out
estado: borrador
origen: claude
licencia: propia
---
```

Preguntas de AWS y de teoría (`tipo: pregunta`) llevan `opciones`, `correcta`, `servicio`, `via` (`practica` o `teorica`) y, si la vía es práctica, `no_reproduce`: qué parte del comportamiento real no cubre la herramienta local.

El validador debe fallar en cualquiera de estos casos:

- El encabezado no cumple el esquema de `content/schema/`.
- Un `prerrequisitos` o un `concepto` apunta a un id que no existe, o los prerrequisitos forman un ciclo.
- La `solucion_referencia` de un ejercicio SQL no devuelve lo declarado al ejecutarse sobre el conjunto de datos, o falla en un caso con trampa.
- La `solucion_referencia` de un ejercicio Python no cumple sus `casos` y `casos_ocultos`.
- Un ejercicio `revisado` no tiene `origen` ni `licencia`.

## Conjunto de datos sintético

Todos los ejercicios SQL comparten un solo conjunto de datos pequeño, con cuatro tablas y trampas puestas a propósito. Se genera con un script determinista (semilla fija) y se guarda como CSV en `content/datasets/`. Claude lo diseña y tú lo revisas antes de usarlo en un ejercicio. El tamaño es de decenas a pocos cientos de filas por tabla; el número exacto lo fija la fase 3.

| Tabla | Columnas | Propósito |
| --- | --- | --- |
| `clientes` | `id`, `nombre`, `ciudad`, `fecha_alta` | Dimensión de personas |
| `productos` | `id`, `nombre`, `categoria`, `precio` | Dimensión de artículos |
| `pedidos` | `id`, `cliente_id`, `fecha`, `estado` | Hechos de compra |
| `lineas_pedido` | `pedido_id`, `producto_id`, `cantidad` | Detalle de cada pedido |

Trampas que el conjunto debe contener, cada una con un ejercicio que la ejerza:

| Trampa | Dónde | Qué detecta |
| --- | --- | --- |
| Valores `NULL` | `clientes.ciudad` | Comparaciones con `NULL`, `COUNT(*)` contra `COUNT(columna)` |
| Filas sin pareja | clientes sin pedidos, productos sin ventas | `JOIN` interno contra `LEFT JOIN` |
| Nombres repetidos | dos clientes con el mismo `nombre` | Agrupar por nombre en vez de por `id` |
| Empates | dos clientes con el mismo total | `LIMIT` o `RANK` sin criterio de desempate |
| Estados mezclados | `pedidos.estado` con `cancelado` | Filtros olvidados |
| Fechas de borde | pedidos el último día de un mes | Rangos con `<` contra `<=` |

La corrección compara el resultado de la consulta del usuario con el de la solución de referencia. El orden de las filas solo cuenta si el ejercicio declara `orden_relevante: true`. Los ejercicios `resultado_y_datos_ocultos` también se ejecutan sobre una segunda versión del conjunto, con otras filas, para descartar consultas que solo funcionan con los datos visibles; esa versión se usa solo en dificultad alta o cuando la salida exacta es única.

## Fase 0: Esqueleto

La fase 0 termina cuando una URL pública, desplegada por el pipeline, ejecuta una consulta en DuckDB y una línea de Python en Pyodide. Es la prueba que decide si GitHub Pages sirve o si hay que pasar a Cloudflare Pages.

**Entra:** repositorio en tu cuenta de GitHub (`XavierDevx`), estructura de carpetas de la sección 2, `CLAUDE.md` inicial, CI, despliegue y una página de prueba de humo.

**No entra:** motor de dominio, pantallas reales, contenido.

1. Crear el repositorio con la estructura de carpetas. Configurar Vite con la ruta base que exige una página de proyecto en GitHub Pages (`/Dengi/`).
2. Agregar Vitest con una prueba trivial y comprobar que `npm test` pasa.
3. Escribir `ci.yml` (instalar, probar, compilar en cada push) y `deploy.yml` (publicar `main` en GitHub Pages).
4. Hacer la página de humo con dos botones: uno ejecuta `SELECT 42` en DuckDB WASM y otro ejecuta `1 + 1` en Pyodide, y ambos muestran el resultado.
5. Abrir la URL pública, pulsar ambos botones y registrar en `CLAUDE.md`: versiones fijadas, tamaño de descarga de cada motor y tiempo de carga medido.
6. Decidir y registrar si Pyodide se sirve desde el propio sitio o desde una CDN. Desde el propio sitio no hay dependencia externa, pero el despliegue pesa más.

**Insumos que debes aportar:** ninguno pendiente. El repositorio se llama Dengi y la cuenta ya tiene otra aplicación desplegada, así que Pages está disponible. Que Actions pueda publicar este repositorio se comprueba en la tarea 3.

**Criterio de término**

- El pipeline está en verde y la URL pública carga.
- Ambos botones devuelven resultado en la URL desplegada, no en local.
- Si alguno falla por cabeceras HTTP, se migra a Cloudflare Pages y se repite la prueba hasta que pasen; el motivo queda anotado.

## Fase 1: Motor de dominio

La fase 1 termina cuando el motor, sin ninguna pantalla, calcula repasos, dominio y habilitación con pruebas en verde y guarda y recupera el progreso sin pérdida. Todo el código va en `app/src/domain/` y `app/src/storage/`.

**Entra:** tipos del dominio, repaso con FSRS, dominio por concepto, habilitación por prerrequisitos, grafo de prerrequisitos, armado de la sesión, almacenamiento en IndexedDB y exportación e importación versionadas.

**No entra:** interfaz, ejecución de código, contenido real.

Firmas que las fases siguientes dan por existentes (los nombres son contrato):

```ts
type Calificacion = 'otra_vez' | 'dificil' | 'bien' | 'facil';

revisar(estado: EstadoItem | null, nota: Calificacion, ahora: Date): EstadoItem
recuerdo(estado: EstadoItem | null, ahora: Date): number            // 0 a 1
dominioConcepto(idsItems: string[], estados: Map<string, EstadoItem>, ahora: Date): number  // 0 a 100
habilitado(concepto: Concepto, dominios: Map<string, number>, umbral: number): boolean
hayCiclo(conceptos: Concepto[]): string[] | null                     // ids del ciclo, o null
sesionDeHoy(entrada: EntradaSesion, ahora: Date): Sesion
exportar(db: Almacen): Promise<ArchivoProgreso>
importar(db: Almacen, archivo: unknown): Promise<void>               // lanza ErrorImportacion
```

Reglas provisorias, escritas como constantes configurables en un solo archivo:

- `dominioConcepto` promedia el `recuerdo` de **todos** los ítems del concepto y los ítems nunca vistos cuentan 0. Efecto: el dominio crece a medida que se ven ítems y un concepto con muchos ítems tarda más en subir.
- `umbral` de habilitación: valor inicial 60 de 100. Es un número sin respaldo en datos; se ajusta tras usar la app.
- `sesionDeHoy` devuelve hasta 5 repasos vencidos, 1 ejercicio y 1 ítem nuevo de un concepto habilitado, intercalando temas cuando hay más de uno.

**Pruebas que se escriben primero (Vitest):**

1. Un ítem nunca visto tiene `recuerdo` 0.
2. Con `bien` la próxima fecha queda más lejos que con `otra_vez`, sobre el mismo estado inicial.
3. Con el mismo estado, `recuerdo` a los 30 días es menor que a los 2 días.
4. Un concepto sin prerrequisitos siempre está habilitado; uno con dos prerrequisitos solo si ambos superan el umbral.
5. `hayCiclo` detecta A→B→A y devuelve `null` en un grafo acíclico.
6. Exportar e importar 200 ítems simulados, con apuntes, deja el estado idéntico.
7. Importar un archivo con versión de esquema desconocida lanza `ErrorImportacion` con mensaje legible y no modifica nada.
8. Importar un archivo corrupto o vacío falla sin tocar los datos existentes.
9. Si IndexedDB no está disponible (modo privado), el almacén lo informa con un error explícito y no guarda en silencio.

**Insumos que debes aportar:** confirmar o cambiar las tres reglas provisorias de arriba. Si no respondes, se usan como están.

**Criterio de término:** las nueve pruebas pasan en el pipeline, el archivo exportado lleva un número de versión y la importación rechaza versiones desconocidas.

## Fase 2: Sesión diaria

La fase 2 termina cuando puedes abrir la app, hacer una sesión de 5 a 10 minutos con contenido real revisado y volver a ver esos ítems en un repaso otro día. Desde aquí la app se usa para estudiar, aunque falten las fases 3 a 5.

**Entra:**

- Pantalla "sesión de hoy" que abre directo, armada con `sesionDeHoy`.
- Preguntas con opciones (`tipo: pregunta`), explicación tras responder y calificación del recuerdo con las cuatro opciones de `Calificacion`.
- Pistas graduadas de 1 a 3, con compromiso previo: antes de ver una pista hay que escribir un intento, aunque sea breve.
- Apuntes en Markdown por concepto, visibles al repasar ese concepto, con búsqueda de texto y exportación a archivos `.md`.
- Mapa de conceptos con dominio, estado de habilitación y próximo repaso. Lo dominado sigue visible.
- Racha con tolerancia: un día de pausa por semana no la rompe. Resumen de una pantalla al terminar la sesión.
- Recordatorio de exportar el progreso cuando pasan 7 días desde la última exportación.
- Solo se muestra contenido con `estado: revisado`.

**No entra:** ejecución de SQL o Python, desafíos con riesgo, modo examen.

**Contenido mínimo para probarla:** el concepto S1 Consultar con unas 6 preguntas de opción múltiple escritas en palabras propias y marcadas `revisado` por ti. Se cargan a mano en `content/`.

**Pruebas primero (Vitest):**

1. `actualizarRacha(fechas: string[], hoy: Date): number` mantiene la racha con un día de pausa en la semana y la rompe con dos.
2. El cargador de contenido descarta cualquier archivo `borrador`.
3. La búsqueda de apuntes encuentra un término en el cuerpo y no distingue mayúsculas.
4. Una pista no se revela si el intento está vacío (prueba de componente).

**Insumos que debes aportar:** las \~6 preguntas de S1 revisadas, y decidir en qué momento del día y dónde haces la sesión. La app registra ese disparador.

**Criterio de término**

- Un concepto completo pasa por leer, responder, ver la explicación, calificar, entrar al repaso y volver otro día.
- Haces tres sesiones en días distintos con contenido real. Sirve para detectar fricción antes de construir más; lo que moleste se corrige antes de la fase 3.
- Exportas el progreso, borras los datos del navegador, lo importas y todo reaparece igual.

## Fase 3: SQL ejecutable

La fase 3 termina cuando un ejercicio SQL se escribe, se ejecuta en el navegador y se corrige comparando el resultado, no el texto de la consulta. Dos formas correctas de escribir la misma consulta deben pasar.

**Entra:** DuckDB WASM cargado solo al abrir un ejercicio SQL, editor de código, carga del conjunto de datos común, ejecución con resultado en tabla o error legible, comparación con la solución de referencia, informe de filas que faltan o sobran, importación manual de CSV o Parquet por arrastre, y la parte SQL del validador en Python.

**No entra:** Python, datos ocultos para más de unos pocos ejercicios de ejemplo, conexión a Kaggle.

**Decisión que debe estar tomada antes de empezar la fase:** el editor. CodeMirror 6 es liviano y modular; Monaco trae más funciones pero pesa bastante más, y la página ya carga dos motores WebAssembly. Mi recomendación es CodeMirror 6, sujeta a que midas el peso del paquete en la fase 0.

Firma del comparador, en `domain/` y sin dependencia del navegador:

```ts
compararResultados(
  obtenido: Fila[], esperado: Fila[],
  opciones: { ordenRelevante: boolean; tolerancia: number }
): { igual: boolean; faltantes: Fila[]; sobrantes: Fila[] }
```

**Pruebas primero (Vitest):**

1. Mismas filas en distinto orden son iguales si `ordenRelevante` es `false` y distintas si es `true`.
2. Filas duplicadas cuentan: `[a, a]` no es igual a `[a]`.
3. `NULL` es igual a `NULL`, y distinto de cero y de cadena vacía.
4. Números se comparan con `tolerancia` (valor inicial 1e-9, provisorio), de modo que `1` y `1.0` coinciden.
5. El informe lista exactamente las filas faltantes y las sobrantes.

**Pruebas del validador (pytest):** cada ejercicio de ejemplo ejecuta su `solucion_referencia` con `duckdb` y el resultado coincide con lo declarado. Las versiones de DuckDB nativo y de DuckDB WASM pueden diferir en detalles; registra ambas en `CLAUDE.md` y, si aparece una diferencia, anota en el ejercicio qué motor manda.

**Insumos que debes aportar:** revisar el conjunto de datos de la sección 4 y los ejercicios de ejemplo, y decidir el editor.

**Criterio de término**

- Tres ejercicios de ejemplo en `content/`: uno con `NULL`, uno con empates y uno `resultado_y_datos_ocultos`.
- Dos soluciones correctas escritas de forma distinta pasan en cada uno.
- Una solución incorrecta que acierta con los datos visibles falla con los datos ocultos.
- Una consulta con error de sintaxis muestra un mensaje legible y no rompe la página.
- El pipeline está en verde con las pruebas del comparador y del validador.

## Fase 4: Python ejecutable

La fase 4 termina cuando una función de Python escrita en la app se ejecuta contra los casos del ejercicio, muestra cuáles pasan y cuáles fallan, y un bucle infinito no congela la pestaña.

**Entra:** Pyodide cargado solo al abrir un ejercicio de Python, ejecución dentro de un Web Worker que se termina si supera un tiempo máximo, ejecución de `casos` y `casos_ocultos`, mensaje de error legible (tipo de excepción y línea), verificación de qué librerías cargan y la parte Python del validador.

**No entra:** `boto3` con credenciales reales (no corre en el navegador), librerías sin verificar, ejercicios de AWS prácticos.

Firma del ejecutor, en `engines/`:

```ts
ejecutarCasos(
  codigo: string, funcion: string, casos: Caso[],
  opciones: { tiempoMaxMs: number }
): Promise<ResultadoCaso[]>   // cada uno: { ok, obtenido?, error? }
```

**Pruebas primero:**

1. Con la solución de referencia de un ejercicio de ejemplo, todos los casos dan `ok`.
2. Con una solución que devuelve un valor distinto, el caso afectado falla y el informe muestra lo obtenido y lo esperado.
3. Con `while True: pass`, la promesa termina por tiempo (valor inicial 5000 ms, provisorio), el worker se recrea y la página sigue respondiendo.
4. Con un error de sintaxis, el resultado trae el mensaje de Python y no una pila interna de la aplicación.
5. Pytest en `tools/validate`: la misma lista de casos se ejecuta con Python nativo contra la solución de referencia y coincide con lo declarado.

La comparación de valores devueltos usa igualdad de Python, de modo que el validador y Pyodide dan el mismo veredicto. Las librerías de un ejercicio van en `librerias`; en esta fase solo se prueba que `pandas` carga en Pyodide y cuánto tarda, y se registra el resultado en `CLAUDE.md` antes de escribir cualquier ejercicio que lo use.

**Insumos que debes aportar:** revisar los ejercicios de ejemplo y decidir si el límite de tiempo inicial te sirve.

**Criterio de término**

- Tres ejercicios de ejemplo en `content/` pasan con la solución de referencia en la app y en el validador.
- El bucle infinito se corta sin congelar la pestaña y se puede volver a ejecutar después.
- Está registrado en `CLAUDE.md` qué librerías cargan y con qué tiempo.
- El pipeline está en verde.

## Fase 5: Contenido inicial

La fase 5 termina cuando cada bloque del alcance de la v1 tiene su concepto y un mínimo de cinco ítems revisados. Es la única fase que puede avanzar por bloques mientras ya estudias en la app: no hay que esperar a terminarla para usarla.

| Bloque | Nombre en el mapa | Prerrequisito | Tipo de ítems |
| --- | --- | --- | --- |
| S1 | Consultar | ninguno | SQL |
| S2 | Combinar | S1 | SQL |
| S3 | Analizar | S2 | SQL |
| S4 | Modelar | S1 | Preguntas |
| P1 | Leer y escribir código | ninguno | Python |
| P2 | Obtener datos | P1 | Python y preguntas |
| P3 | Limpiar y transformar | P1 | Python |
| A1 | Fundamentos de AWS | ninguno | Preguntas |
| A2 | Almacenar datos | A1 | Preguntas |
| C1 | CI/CD | ninguno | Preguntas y tarea en repositorio propio |
| C2 | Docker | ninguno | Preguntas y tarea en repositorio propio |

Quedan fuera de la v1 los bloques S5, S6, S0, P0, P4 a P6, A3 a A11. Tampoco hay ejercicios Python de P2 que llamen a una API real: Pyodide corre en el navegador y no es seguro suponer que alcanza cualquier servidor, así que esa parte entra como preguntas y no como ejecución. P2 y P3 dependen de que `pandas` cargue, lo que se verifica en la fase 4.

**Flujo de producción de cada bloque**

1. Estudias el tema en DataCamp o en la documentación oficial.
2. Escribes tu apunte con tus palabras en la app.
3. Claude genera el concepto y los ítems a partir del nombre del concepto y de tu apunte, no del material del curso.
4. Lees cada ítem, ejecutas su solución de referencia y marcas `revisado` o lo corriges. Esa lectura es práctica de revisión de código.
5. El validador confirma que el bloque no rompe el esquema ni el grafo de prerrequisitos.

**Tareas de C1 y C2:** el pipeline de esta misma aplicación es la práctica de C1, y un `Dockerfile` que sirva el sitio compilado puede ser la de C2. Se registran como `tipo: pregunta` con un criterio de "listo" que tú marcas al cumplirlo en tu repositorio. La app no las verifica.

**Insumos que debes aportar:** tus apuntes de cada bloque, y la revisión de cada ítem. Sin revisión el ítem no aparece.

**Criterio de término**

- Los 11 bloques tienen un concepto y al menos 5 ítems con `estado: revisado`, unos 55 en total.
- El grafo de prerrequisitos de la tabla pasa el validador sin ciclos ni ids faltantes.
- Al menos un ítem por bloque SQL y Python se ejecuta en la app y pasa con su solución de referencia.
- Ningún ítem contiene texto copiado de DataCamp ni de otra plataforma.

## Instrucciones para Claude Code

El repositorio lleva este documento copiado como `docs/plan.md` y un `CLAUDE.md` en la raíz. Claude Code lee `CLAUDE.md` en cada sesión, así que ahí va lo que no debe olvidar. Contenido inicial sugerido:

```markdown
# Plataforma de estudio

Página estática para estudiar SQL, Python y AWS orientados a datos.
Plan completo: docs/plan.md. Trabaja solo la fase indicada por el usuario.

## Reglas
- Escribe primero la prueba que describe el criterio y luego el código. Un commit por tarea.
- El motor de dominio (app/src/domain) no importa React, DOM ni IndexedDB. El reloj entra como parámetro.
- El contenido vive en content/. Nunca se escribe contenido de estudio dentro de app/.
- No copies texto de DataCamp ni de otras plataformas. Todo en palabras propias.
- No toques fases posteriores. Si algo del plan parece incorrecto, detente y dilo.
- Los números marcados provisorios son constantes configurables, no valores mágicos.
- Los apuntes personales no se escriben en el repositorio.

## Estado
- Fase vigente: 0
- Versiones fijadas: (se completan en la fase 0)
- Mediciones de DuckDB y Pyodide: (se completan en la fase 0)
- Decisiones tomadas durante el desarrollo: (una línea por decisión, con fecha)
```

Prompt de arranque para cada fase (se cambia el número):

```text
Lee CLAUDE.md y la sección "Fase N" de docs/plan.md. Trabaja solo esa fase.
Antes de escribir código, dime en cinco líneas qué vas a construir y qué pruebas
escribirás primero. Después implementa tarea por tarea, con su commit.
Al terminar, ejecuta el criterio de término y dime cuáles se cumplen y cuáles no,
con la evidencia de cada uno. No marques la fase como cerrada sin esa evidencia.
```

Dos precauciones al usarlo:

- Claude Code puede afirmar que algo funciona sin haberlo ejecutado. El criterio de cada fase pide evidencia: salida de las pruebas, URL pública, captura. Si no la trae, la fase no está cerrada.
- Cuando termina una fase, se actualiza el bloque "Estado" de `CLAUDE.md` antes de empezar la siguiente.

## Fuera de alcance y decisiones abiertas

Nada de lo siguiente se construye en la v1. Quedan fuera para mantener las seis fases acotadas: desafíos con riesgo y recompensa, material complementario con enlaces verificados, los bloques de AWS posteriores a A2, el simulador de exámenes, la conexión a Kaggle, la persistencia en la nube, las explicaciones con IA y el uso de una cuenta real de AWS.

Las decisiones que siguen abiertas tienen una opción inicial para no bloquear el trabajo y el momento en que hay que cerrarlas:

| Decisión | Se cierra antes de | Opción inicial |
| --- | --- | --- |
| Pyodide propio o desde CDN | Fase 0, tarea 6 | Se decide con la medición de peso y tiempo |
| Capa sobre IndexedDB: Dexie o `idb` | Fase 1 | La que dé menos código para la exportación |
| Valores de dominio, umbral y sesión | Fase 2 | 60 de 100 y 5 repasos; se ajustan al usar la app |
| Editor de código | Fase 3 | CodeMirror 6, si el peso medido lo permite |
| Herramientas locales para la vía práctica de AWS | v2 | Sin elegir; se verifica licencia y alcance de cada una |
| Cuándo y con qué límite de gasto se usa una cuenta real de AWS | v3 | Sin cuenta; con alerta de presupuesto creada antes de cualquier recurso |

Un límite de este plan: no hay datos propios para calibrar la fórmula de dominio ni el umbral, y la evidencia revisada no incluye a adultos profesionales que estudian por su cuenta SQL, Python o AWS. Por eso los valores son constantes que se ajustan después de unas semanas de uso, y la fase 2 incluye tres sesiones reales antes de seguir.

## Paquete de arranque

El repositorio se llama Dengi y estos archivos se copian a su raíz antes de la fase 0. Se entregan aparte, en un archivo comprimido, junto con este documento.

| Archivo | Contenido | Estado |
| --- | --- | --- |
| `README.md` | Pasos para empezar | Listo |
| `CLAUDE.md` | Reglas y estado para Claude Code, de la sección de instrucciones | Listo; se completa en la fase 0 |
| `docs/plan.md` | Este documento exportado | Listo |
| `content/schema/concept.schema.json` y `exercise.schema.json` | Esquemas JSON Schema del encabezado YAML | Listos y comprobados contra los ejemplos |
| `content/datasets/generar.py` | Generador determinista del conjunto de datos, con las trampas comprobadas por `assert` | Listo |
| `content/datasets/visible/` y `oculto/` | Los CSV generados, con semillas 1 y 2 | Listos |
| `content/concepts/` | 4 conceptos de ejemplo (S1, S2, S3, P1) | Borrador; reemplazar por tus apuntes |
| `content/exercises/` | 5 ejercicios de ejemplo: 3 SQL, 1 Python, 1 pregunta | Borrador; falta tu revisión |

Comprobado antes de entregarlo: los esquemas son válidos y aceptan los 9 archivos de ejemplo; los prerrequisitos y conceptos referenciados existen; las soluciones SQL se ejecutan con DuckDB nativo sobre los dos conjuntos de datos; las soluciones de Python cumplen todos sus casos. Los datos son reproducibles: generar dos veces con la misma semilla da archivos idénticos.

No está incluido, porque son trabajo de las fases: el validador del pipeline, los flujos de GitHub Actions, la aplicación y el comparador de resultados. Tampoco se probó DuckDB WASM ni Pyodide; eso es la fase 0.
