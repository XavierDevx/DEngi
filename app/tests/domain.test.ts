import { describe, expect, it } from 'vitest';
import {
  UMBRAL_HABILITACION,
  dominioConcepto,
  habilitado,
  hayCiclo,
  recuerdo,
  revisar,
  sesionDeHoy,
  type Concepto,
  type EntradaSesion,
  type EstadoItem,
} from '../src/domain';

describe('Fase 1 — Motor de dominio puro (FSRS, dominio, grafo y sesión)', () => {
  const baseDate = new Date('2026-12-14T10:00:00.000Z');

  it('1. Un ítem nunca visto tiene recuerdo 0', () => {
    expect(recuerdo(null, baseDate)).toBe(0);
  });

  it('2. Con "bien" la próxima fecha queda más lejos que con "otra_vez", sobre el mismo estado inicial', () => {
    const estadoInicial = revisar(null, 'bien', baseDate);
    const fechaRevision = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);

    const trasBien = revisar(estadoInicial, 'bien', fechaRevision);
    const trasOtraVez = revisar(estadoInicial, 'otra_vez', fechaRevision);

    expect(trasBien.due.getTime()).toBeGreaterThan(trasOtraVez.due.getTime());
  });

  it('3. Con el mismo estado, recuerdo a los 30 días es menor que a los 2 días', () => {
    const estado = revisar(null, 'bien', baseDate);
    const aLos2Dias = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000);
    const aLos30Dias = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    const r2 = recuerdo(estado, aLos2Dias);
    const r30 = recuerdo(estado, aLos30Dias);

    expect(r2).toBeGreaterThan(0);
    expect(r30).toBeLessThan(r2);
  });

  it('4. Un concepto sin prerrequisitos siempre está habilitado; uno con dos prerrequisitos solo si ambos superan el umbral', () => {
    const sinPrereq: Concepto = {
      id: 's1-consultar',
      tema: 'sql',
      titulo: 'Consultar',
      prerrequisitos: [],
    };
    const conDosPrereq: Concepto = {
      id: 's3-analizar',
      tema: 'sql',
      titulo: 'Analizar',
      prerrequisitos: ['s1-consultar', 's2-combinar'],
    };

    expect(habilitado(sinPrereq, new Map(), UMBRAL_HABILITACION)).toBe(true);

    const soloUnoSupera = new Map<string, number>([
      ['s1-consultar', 85],
      ['s2-combinar', 59],
    ]);
    expect(habilitado(conDosPrereq, soloUnoSupera, UMBRAL_HABILITACION)).toBe(false);

    const ambosSuperan = new Map<string, number>([
      ['s1-consultar', 60],
      ['s2-combinar', 75],
    ]);
    expect(habilitado(conDosPrereq, ambosSuperan, UMBRAL_HABILITACION)).toBe(true);
  });

  it('5. hayCiclo detecta A→B→A y devuelve null en un grafo acíclico', () => {
    const ciclico: Concepto[] = [
      { id: 'A', tema: 'sql', titulo: 'A', prerrequisitos: ['B'] },
      { id: 'B', tema: 'sql', titulo: 'B', prerrequisitos: ['A'] },
    ];
    const ciclo = hayCiclo(ciclico);
    expect(ciclo).not.toBeNull();
    expect(ciclo).toEqual(expect.arrayContaining(['A', 'B']));

    const aciclico: Concepto[] = [
      { id: 's1', tema: 'sql', titulo: 'S1', prerrequisitos: [] },
      { id: 's2', tema: 'sql', titulo: 'S2', prerrequisitos: ['s1'] },
      { id: 'p1', tema: 'python', titulo: 'P1', prerrequisitos: [] },
    ];
    expect(hayCiclo(aciclico)).toBeNull();
  });

  it('calcula dominioConcepto promediando todos los ítems (no vistos = 0) en escala 0..100', () => {
    const estadoVisto = revisar(null, 'facil', baseDate);
    const estados = new Map<string, EstadoItem>([['item-1', estadoVisto]]);
    const dominio = dominioConcepto(['item-1', 'item-2'], estados, baseDate);

    expect(dominio).toBeGreaterThan(0);
    expect(dominio).toBeLessThanOrEqual(50);
    expect(dominioConcepto([], estados, baseDate)).toBe(0);
  });

  it('arma sesionDeHoy con hasta 5 repasos vencidos, 1 ejercicio y 1 ítem nuevo de conceptos habilitados intercalando temas', () => {
    const concepts: Concepto[] = [
      { id: 's1', tema: 'sql', titulo: 'S1', prerrequisitos: [] },
      { id: 'p1', tema: 'python', titulo: 'P1', prerrequisitos: [] },
      { id: 's2', tema: 'sql', titulo: 'S2 bloqueado', prerrequisitos: ['s1'] },
    ];

    const vencidoBase = revisar(null, 'otra_vez', new Date('2026-12-01T10:00:00.000Z'));
    const estados = new Map<string, EstadoItem>([
      ['s1-q1', vencidoBase],
      ['s1-q2', vencidoBase],
      ['p1-q1', vencidoBase],
      ['s1-q3', vencidoBase],
      ['p1-q2', vencidoBase],
      ['s1-q4', vencidoBase],
    ]);

    const entrada: EntradaSesion = {
      conceptos: concepts,
      items: [
        { id: 's1-q1', conceptoId: 's1', tipo: 'pregunta' },
        { id: 's1-q2', conceptoId: 's1', tipo: 'pregunta' },
        { id: 's1-q3', conceptoId: 's1', tipo: 'pregunta' },
        { id: 's1-q4', conceptoId: 's1', tipo: 'pregunta' },
        { id: 'p1-q1', conceptoId: 'p1', tipo: 'pregunta' },
        { id: 'p1-q2', conceptoId: 'p1', tipo: 'pregunta' },
        { id: 's1-ej1', conceptoId: 's1', tipo: 'sql' },
        { id: 'p1-nuevo', conceptoId: 'p1', tipo: 'pregunta' },
        { id: 's2-bloqueado', conceptoId: 's2', tipo: 'sql' },
      ],
      estados,
    };

    const sesion = sesionDeHoy(entrada, baseDate);
    expect(sesion.repasos.length).toBeLessThanOrEqual(5);
    expect(sesion.ejercicios.length).toBe(1);
    expect(sesion.nuevos.length).toBe(1);
    expect(sesion.nuevos[0]?.id).toBe('p1-nuevo');
    expect([...sesion.repasos, ...sesion.ejercicios, ...sesion.nuevos].map((i) => i.id)).not.toContain(
      's2-bloqueado',
    );
  });
});
