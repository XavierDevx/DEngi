"""Pruebas del validador de contenido y datasets (Fase 3)."""
from pathlib import Path
import pytest

from tools.validate.validate_content import (
    cargar_conceptos,
    cargar_ejercicios,
    validar_esquemas,
    validar_grafo_prerrequisitos,
    validar_ejercicios_sql,
    validar_ejercicios_python,
)

REPO_ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIR = REPO_ROOT / "content"


def test_esquemas_y_grafo_contenido_actual():
    conceptos = cargar_conceptos(CONTENT_DIR / "concepts")
    ejercicios = cargar_ejercicios(CONTENT_DIR / "exercises")

    errores_esquema = validar_esquemas(CONTENT_DIR / "schema", conceptos, ejercicios)
    assert errores_esquema == []

    errores_grafo = validar_grafo_prerrequisitos(conceptos, ejercicios)
    assert errores_grafo == []


def test_ejercicios_sql_ejecutan_en_duckdb_sobre_visible_y_oculto():
    ejercicios = cargar_ejercicios(CONTENT_DIR / "exercises")
    ejercicios_sql = [e for e in ejercicios if e["data"]["tipo"] == "sql"]
    assert len(ejercicios_sql) >= 3

    errores_sql = validar_ejercicios_sql(ejercicios_sql, CONTENT_DIR / "datasets")
    assert errores_sql == []


def test_ejercicios_python_cumplen_casos_y_casos_ocultos():
    ejercicios = cargar_ejercicios(CONTENT_DIR / "exercises")
    ejercicios_py = [e for e in ejercicios if e["data"]["tipo"] == "python"]
    assert len(ejercicios_py) >= 3

    errores_py = validar_ejercicios_python(ejercicios_py)
    assert errores_py == []
