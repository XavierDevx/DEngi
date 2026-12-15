import type { Fila, OpcionesComparacionSql, ResultadoComparacionSql } from './types';

function esNulo(valor: unknown): boolean {
  return valor === null || valor === undefined;
}

function aNumero(valor: unknown): number | null {
  if (typeof valor === 'number') {
    return valor;
  }
  if (typeof valor === 'bigint') {
    return Number(valor);
  }
  return null;
}

function valoresIguales(a: unknown, b: unknown, tolerancia: number): boolean {
  if (esNulo(a) || esNulo(b)) {
    return esNulo(a) && esNulo(b);
  }

  const numA = aNumero(a);
  const numB = aNumero(b);
  if (numA !== null && numB !== null) {
    if (Number.isNaN(numA) && Number.isNaN(numB)) {
      return true;
    }
    return Math.abs(numA - numB) <= tolerancia;
  }
  if (numA !== null || numB !== null) {
    return false;
  }

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  if (typeof a === 'object' && typeof b === 'object') {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  return a === b;
}

function filasIguales(a: Fila, b: Fila, tolerancia: number): boolean {
  const clavesA = Object.keys(a);
  const clavesB = Object.keys(b);
  if (clavesA.length !== clavesB.length) {
    return false;
  }
  for (const clave of clavesA) {
    if (!Object.prototype.hasOwnProperty.call(b, clave)) {
      return false;
    }
    if (!valoresIguales(a[clave], b[clave], tolerancia)) {
      return false;
    }
  }
  return true;
}

function calcularDiferenciasMulticonjunto(
  obtenido: Fila[],
  esperado: Fila[],
  tolerancia: number,
): { faltantes: Fila[]; sobrantes: Fila[] } {
  const usadosObtenido = new Array<boolean>(obtenido.length).fill(false);
  const faltantes: Fila[] = [];

  for (const filaEsperada of esperado) {
    let encontrado = false;
    for (let j = 0; j < obtenido.length; j += 1) {
      if (usadosObtenido[j]) continue;
      const filaObtenida = obtenido[j];
      if (filaObtenida !== undefined && filasIguales(filaObtenida, filaEsperada, tolerancia)) {
        usadosObtenido[j] = true;
        encontrado = true;
        break;
      }
    }
    if (!encontrado) {
      faltantes.push(filaEsperada);
    }
  }

  const sobrantes: Fila[] = [];
  for (let j = 0; j < obtenido.length; j += 1) {
    if (!usadosObtenido[j]) {
      const filaObtenida = obtenido[j];
      if (filaObtenida !== undefined) {
        sobrantes.push(filaObtenida);
      }
    }
  }

  return { faltantes, sobrantes };
}

export function compararResultados(
  obtenido: Fila[],
  esperado: Fila[],
  opciones: OpcionesComparacionSql,
): ResultadoComparacionSql {
  const { ordenRelevante, tolerancia } = opciones;
  const { faltantes, sobrantes } = calcularDiferenciasMulticonjunto(
    obtenido,
    esperado,
    tolerancia,
  );

  if (!ordenRelevante) {
    return {
      igual: faltantes.length === 0 && sobrantes.length === 0,
      faltantes,
      sobrantes,
    };
  }

  const igualPosicional =
    obtenido.length === esperado.length &&
    obtenido.every((fila, idx) => {
      const filaEsperada = esperado[idx];
      return filaEsperada !== undefined && filasIguales(fila, filaEsperada, tolerancia);
    });

  return {
    igual: igualPosicional,
    faltantes,
    sobrantes,
  };
}
