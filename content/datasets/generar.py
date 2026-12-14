"""Genera el conjunto de datos sintético común de Dengi.

Uso:
    python generar.py                          -> escribe en ./visible (semilla 1)
    python generar.py --semilla 2 --salida oculto

Es determinista: la misma semilla produce los mismos archivos.
La versión "oculta" usa otra semilla y conserva todas las trampas, para
descartar consultas que solo funcionan con los datos visibles.

Trampas garantizadas (se comprueban con asserts al final):
  - clientes.ciudad con NULL
  - clientes sin pedidos y productos sin ventas
  - dos clientes con el mismo nombre
  - empate en el máximo de pedidos no cancelados (clientes 1 y 2)
  - un cliente (3) que lidera solo si se cuentan los pedidos cancelados
  - pedidos en el último día de un mes
"""
import argparse
import csv
import random
from datetime import date, timedelta
from pathlib import Path

NOMBRES = ["Ana", "Benja", "Carla", "Diego", "Elena", "Fabi", "Gael", "Hugo", "Iris",
           "Joaquín", "Karen", "Luis", "Marta", "Nico", "Olga", "Pablo", "Quela",
           "Rosa", "Sergio", "Tamara", "Ulises", "Vale", "Waldo", "Ximena", "Yeray", "Zoe"]
APELLIDOS = ["Rojas", "Soto", "Pérez", "Silva", "Muñoz", "Díaz", "Vera", "Lagos"]
CIUDADES = ["Santiago", "Valparaíso", "Concepción", "Copiapó", "La Serena", "Temuco"]
CATEGORIAS = ["Electrónica", "Hogar", "Libros", "Deportes"]
PRODUCTOS = ["Audífonos", "Teclado", "Lámpara", "Mochila", "Novela", "Manual SQL",
             "Pelota", "Cuerda", "Cargador", "Taza", "Cuaderno", "Botella"]
N_CLIENTES = 40
FIN_MES = [date(2026, 1, 31), date(2026, 2, 28), date(2026, 3, 31), date(2026, 4, 30)]


def generar(semilla: int, salida: Path) -> None:
    r = random.Random(semilla)
    salida.mkdir(parents=True, exist_ok=True)

    # clientes: 40; ciudad NULL en ~15 %; clientes 5 y 6 comparten nombre
    clientes = []
    for i in range(1, N_CLIENTES + 1):
        nombre = f"{r.choice(NOMBRES)} {r.choice(APELLIDOS)}"
        ciudad = None if r.random() < 0.15 else r.choice(CIUDADES)
        alta = date(2025, 6, 1) + timedelta(days=r.randint(0, 200))
        clientes.append([i, nombre, ciudad, alta.isoformat()])
    clientes[5][1] = clientes[4][1]  # mismo nombre, ids 5 y 6
    clientes[0][2] = None            # al menos un NULL seguro

    # productos: 12; los dos últimos nunca se venden
    productos = []
    for i, nom in enumerate(PRODUCTOS, start=1):
        productos.append([i, nom, r.choice(CATEGORIAS), r.randint(3, 60) * 500])
    vendibles = [p[0] for p in productos[:-2]]

    # plan de pedidos no cancelados por cliente
    # 1 y 2 empatan en el máximo (9); 3 tiene 8 + 2 cancelados (10 en total)
    no_canc = {1: 9, 2: 9, 3: 8}
    canc = {3: 2}
    sin_pedidos = {38, 39, 40}  # clientes sin ningún pedido
    for c in range(4, N_CLIENTES + 1):
        if c in sin_pedidos:
            continue
        no_canc[c] = r.randint(1, 7)
        if r.random() < 0.25:
            canc[c] = 1

    no_canc[7] = min(no_canc[7], 4)  # con los 4 pedidos de fin de mes sigue por debajo del máximo
    canc.pop(7, None)

    pedidos, lineas = [], []
    pid = 0

    def nuevo_pedido(cliente: int, estado: str, fecha: date) -> None:
        nonlocal pid
        pid += 1
        pedidos.append([pid, cliente, fecha.isoformat(), estado])
        for prod in r.sample(vendibles, r.randint(1, 3)):
            lineas.append([pid, prod, r.randint(1, 4)])

    base = date(2026, 1, 1)
    for c, n in no_canc.items():
        for _ in range(n):
            nuevo_pedido(c, r.choice(["entregado", "pendiente"]),
                         base + timedelta(days=r.randint(0, 119)))
    for c, n in canc.items():
        for _ in range(n):
            nuevo_pedido(c, "cancelado", base + timedelta(days=r.randint(0, 119)))
    # pedidos en el último día de cada mes (el cliente 7 existe y no está en sin_pedidos)
    for d in FIN_MES:
        nuevo_pedido(7, "entregado", d)

    # reasigna ids por fecha para que no se note la construcción
    pedidos.sort(key=lambda p: (p[2], p[0]))
    mapa = {viejo: nuevo for nuevo, viejo in enumerate((p[0] for p in pedidos), start=1)}
    pedidos = [[mapa[p[0]], p[1], p[2], p[3]] for p in pedidos]
    lineas = sorted(([mapa[l[0]], l[1], l[2]] for l in lineas), key=lambda l: (l[0], l[1]))

    # comprobación de las trampas
    cnt = {}
    for _, cli, _, est in pedidos:
        if est != "cancelado":
            cnt[cli] = cnt.get(cli, 0) + 1
    maximo = max(cnt.values())
    assert sorted(c for c, n in cnt.items() if n == maximo) == [1, 2], "empate esperado entre 1 y 2"
    tot = {}
    for _, cli, _, _ in pedidos:
        tot[cli] = tot.get(cli, 0) + 1
    assert max(tot, key=tot.get) == 3 and tot[3] > maximo, "el cliente 3 lidera solo con cancelados"
    assert any(c[2] is None for c in clientes)
    assert not (sin_pedidos & set(tot))
    vendidos = {l[1] for l in lineas}
    assert {11, 12}.isdisjoint(vendidos)
    assert clientes[4][1] == clientes[5][1]
    assert any(p[2] in {d.isoformat() for d in FIN_MES} for p in pedidos)

    def escribir(nombre, cabecera, filas):
        with open(salida / f"{nombre}.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(cabecera)
            for fila in filas:
                w.writerow(["" if v is None else v for v in fila])

    escribir("clientes", ["id", "nombre", "ciudad", "fecha_alta"], clientes)
    escribir("productos", ["id", "nombre", "categoria", "precio"], productos)
    escribir("pedidos", ["id", "cliente_id", "fecha", "estado"], pedidos)
    escribir("lineas_pedido", ["pedido_id", "producto_id", "cantidad"], lineas)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--semilla", type=int, default=1)
    ap.add_argument("--salida", default="visible")
    a = ap.parse_args()
    generar(a.semilla, Path(__file__).parent / a.salida)
