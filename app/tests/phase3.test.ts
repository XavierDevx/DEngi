import { describe, expect, it } from 'vitest';
import {
  compararResultados,
  TOLERANCIA_NUMERICA_SQL,
  type Fila,
} from '../src/domain';

describe('Fase 3 — Comparador de resultados SQL (dominio puro)', () => {
  it('1. mismas filas en distinto orden son iguales si ordenRelevante es false y distintas si es true', () => {
    const esperado: Fila[] = [
      { id: 1, nombre: 'Ana' },
      { id: 2, nombre: 'Benja' },
    ];
    const obtenido: Fila[] = [
      { id: 2, nombre: 'Benja' },
      { id: 1, nombre: 'Ana' },
    ];

    const sinOrden = compararResultados(obtenido, esperado, {
      ordenRelevante: false,
      tolerancia: TOLERANCIA_NUMERICA_SQL,
    });
    expect(sinOrden.igual).toBe(true);
    expect(sinOrden.faltantes).toEqual([]);
    expect(sinOrden.sobrantes).toEqual([]);

    const conOrden = compararResultados(obtenido, esperado, {
      ordenRelevante: true,
      tolerancia: TOLERANCIA_NUMERICA_SQL,
    });
    expect(conOrden.igual).toBe(false);
  });

  it('2. filas duplicadas cuentan: [a, a] no es igual a [a]', () => {
    const a: Fila = { id: 1, ciudad: 'Santiago' };

    const res = compararResultados([a, { ...a }], [a], {
      ordenRelevante: false,
      tolerancia: TOLERANCIA_NUMERICA_SQL,
    });
    expect(res.igual).toBe(false);
    expect(res.faltantes).toEqual([]);
    expect(res.sobrantes).toEqual([a]);
  });

  it('3. NULL es igual a NULL, y distinto de 0 y de cadena vacía', () => {
    const esperado: Fila[] = [{ id: 1, ciudad: null, monto: null }];

    const conNull = compararResultados(
      [{ id: 1, ciudad: null, monto: null }],
      esperado,
      { ordenRelevante: false, tolerancia: TOLERANCIA_NUMERICA_SQL },
    );
    expect(conNull.igual).toBe(true);

    const conCero = compararResultados(
      [{ id: 1, ciudad: null, monto: 0 }],
      esperado,
      { ordenRelevante: false, tolerancia: TOLERANCIA_NUMERICA_SQL },
    );
    expect(conCero.igual).toBe(false);

    const conVacio = compararResultados(
      [{ id: 1, ciudad: '', monto: null }],
      esperado,
      { ordenRelevante: false, tolerancia: TOLERANCIA_NUMERICA_SQL },
    );
    expect(conVacio.igual).toBe(false);
  });

  it('4. números se comparan con tolerancia de modo que 1 y 1.0 (o dentro de 1e-9) coinciden', () => {
    const esperado: Fila[] = [{ total: 1 }, { promedio: 2.5 }];
    const obtenido: Fila[] = [{ total: 1.0 }, { promedio: 2.5 + 1e-11 }];

    const dentro = compararResultados(obtenido, esperado, {
      ordenRelevante: false,
      tolerancia: TOLERANCIA_NUMERICA_SQL,
    });
    expect(dentro.igual).toBe(true);

    const fuera = compararResultados(
      [{ total: 1.01 }, { promedio: 2.5 }],
      esperado,
      { ordenRelevante: false, tolerancia: TOLERANCIA_NUMERICA_SQL },
    );
    expect(fuera.igual).toBe(false);
  });

  it('5. el informe lista exactamente las filas faltantes y las sobrantes', () => {
    const esperado: Fila[] = [
      { id: 1, nombre: 'Ana' },
      { id: 2, nombre: 'Benja' },
      { id: 3, nombre: 'Carla' },
    ];
    const obtenido: Fila[] = [
      { id: 2, nombre: 'Benja' },
      { id: 4, nombre: 'Diego' },
    ];

    const res = compararResultados(obtenido, esperado, {
      ordenRelevante: false,
      tolerancia: TOLERANCIA_NUMERICA_SQL,
    });

    expect(res.igual).toBe(false);
    expect(res.faltantes).toEqual([
      { id: 1, nombre: 'Ana' },
      { id: 3, nombre: 'Carla' },
    ]);
    expect(res.sobrantes).toEqual([{ id: 4, nombre: 'Diego' }]);
  });
});
