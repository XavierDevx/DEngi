"""Validador de contenido, esquemas, grafo DAG y ejercicios SQL de DEngi."""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import duckdb
import jsonschema
import yaml

FRONTMATTER_RE = re.compile(r"^---\n(.*?)\n---\n?(.*)$", re.DOTALL)
TABLAS_DATASET = ("clientes", "productos", "pedidos", "lineas_pedido")


def _leer_markdown(path: Path) -> dict[str, Any]:
    texto = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    match = FRONTMATTER_RE.match(texto)
    if not match:
        raise ValueError(f"{path}: falta frontmatter YAML delimitado por ---")
    data = yaml.safe_load(match.group(1))
    if not isinstance(data, dict):
        raise ValueError(f"{path}: el frontmatter YAML debe ser un objeto")
    return {"path": path, "data": data, "body": match.group(2).strip()}


def cargar_conceptos(concepts_dir: Path) -> list[dict[str, Any]]:
    return [_leer_markdown(p) for p in sorted(concepts_dir.glob("*.md"))]


def cargar_ejercicios(exercises_dir: Path) -> list[dict[str, Any]]:
    return [_leer_markdown(p) for p in sorted(exercises_dir.glob("*.md"))]


def validar_esquemas(
    schema_dir: Path,
    conceptos: list[dict[str, Any]],
    ejercicios: list[dict[str, Any]],
) -> list[str]:
    errores: list[str] = []
    concept_schema = json.loads((schema_dir / "concept.schema.json").read_text(encoding="utf-8"))
    exercise_schema = json.loads((schema_dir / "exercise.schema.json").read_text(encoding="utf-8"))

    concept_validator = jsonschema.Draft202012Validator(concept_schema)
    exercise_validator = jsonschema.Draft202012Validator(exercise_schema)

    for item in conceptos:
        for err in concept_validator.iter_errors(item["data"]):
            errores.append(f"{item['path'].name}: {err.message}")
        if item["data"].get("estado") == "revisado":
            if not item["data"].get("origen") or not item["data"].get("licencia"):
                errores.append(f"{item['path'].name}: revisado sin origen o licencia")

    for item in ejercicios:
        for err in exercise_validator.iter_errors(item["data"]):
            errores.append(f"{item['path'].name}: {err.message}")
        if item["data"].get("estado") == "revisado":
            if not item["data"].get("origen") or not item["data"].get("licencia"):
                errores.append(f"{item['path'].name}: revisado sin origen o licencia")

    return errores


def validar_grafo_prerrequisitos(
    conceptos: list[dict[str, Any]],
    ejercicios: list[dict[str, Any]],
) -> list[str]:
    errores: list[str] = []
    por_id = {c["data"]["id"]: c["data"] for c in conceptos}

    for c in conceptos:
        cid = c["data"]["id"]
        for pre in c["data"].get("prerrequisitos", []):
            if pre not in por_id:
                errores.append(f"Concepto {cid}: prerrequisito inexistente '{pre}'")

    for ej in ejercicios:
        cid = ej["data"].get("concepto")
        if cid not in por_id:
            errores.append(f"Ejercicio {ej['data'].get('id')}: concepto inexistente '{cid}'")

    estado_visita: dict[str, int] = {}  # 0=no visitado, 1=en pila, 2=cerrado

    def dfs(nodo: str, pila: list[str]) -> None:
        estado_visita[nodo] = 1
        for pre in por_id[nodo].get("prerrequisitos", []):
            if pre not in por_id:
                continue
            est = estado_visita.get(pre, 0)
            if est == 1:
                errores.append(f"Ciclo detectado en prerrequisitos: {' -> '.join(pila + [pre])}")
            elif est == 0:
                dfs(pre, pila + [pre])
        estado_visita[nodo] = 2

    for cid in por_id:
        if estado_visita.get(cid, 0) == 0:
            dfs(cid, [cid])

    return errores


def _ejecutar_sql_en_dataset(sql: str, dataset_dir: Path) -> list[tuple[Any, ...]]:
    con = duckdb.connect(database=":memory:")
    try:
        for tabla in TABLAS_DATASET:
            csv_path = dataset_dir / f"{tabla}.csv"
            if not csv_path.exists():
                raise FileNotFoundError(f"Falta archivo de dataset: {csv_path}")
            con.execute(
                f"CREATE TABLE {tabla} AS SELECT * FROM read_csv_auto('{csv_path.as_posix()}', header=true)"
            )
        return con.execute(sql).fetchall()
    finally:
        con.close()


def validar_ejercicios_sql(
    ejercicios_sql: list[dict[str, Any]],
    datasets_dir: Path,
) -> list[str]:
    errores: list[str] = []
    visible_dir = datasets_dir / "visible"
    oculto_dir = datasets_dir / "oculto"

    for item in ejercicios_sql:
        data = item["data"]
        ej_id = data["id"]
        sql = data.get("solucion_referencia", "")
        try:
            filas_visibles = _ejecutar_sql_en_dataset(sql, visible_dir)
            if len(filas_visibles) == 0:
                errores.append(f"{ej_id}: solucion_referencia devolvió 0 filas en visible/")
        except Exception as exc:  # noqa: BLE001
            errores.append(f"{ej_id}: error ejecutando en visible/: {exc}")
            continue

        if data.get("verificacion") == "resultado_y_datos_ocultos":
            try:
                filas_ocultas = _ejecutar_sql_en_dataset(sql, oculto_dir)
                if len(filas_ocultas) == 0:
                    errores.append(f"{ej_id}: solucion_referencia devolvió 0 filas en oculto/")
            except Exception as exc:  # noqa: BLE001
                errores.append(f"{ej_id}: error ejecutando en oculto/: {exc}")

    return errores


def validar_ejercicios_python(ejercicios_py: list[dict[str, Any]]) -> list[str]:
    errores: list[str] = []
    for item in ejercicios_py:
        data = item["data"]
        ej_id = data["id"]
        nombre_fn = data.get("funcion", "")
        codigo = data.get("solucion_referencia", "")
        ns: dict[str, Any] = {}
        try:
            exec(compile(codigo, f"<{ej_id}>", "exec"), ns)
        except Exception as exc:  # noqa: BLE001
            errores.append(f"{ej_id}: error compilando/ejecutando solucion_referencia: {exc}")
            continue

        fn = ns.get(nombre_fn)
        if not callable(fn):
            errores.append(f"{ej_id}: solucion_referencia no define la función '{nombre_fn}'")
            continue

        todos_casos = list(data.get("casos", [])) + list(data.get("casos_ocultos", []))
        for idx, caso in enumerate(todos_casos):
            try:
                obtenido = fn(*caso["args"])
                if obtenido != caso["esperado"]:
                    errores.append(
                        f"{ej_id} caso #{idx}: obtenido={obtenido!r} != esperado={caso['esperado']!r}"
                    )
            except Exception as exc:  # noqa: BLE001
                errores.append(f"{ej_id} caso #{idx}: excepción {exc}")

    return errores
