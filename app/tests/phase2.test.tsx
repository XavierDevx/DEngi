import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { filtrarContenidoPublicado, type ContenidoCompilado } from '../src/content';
import { actualizarRacha, necesitaRecordatorioExportacion } from '../src/domain';
import { buscarApuntes, type RegistroApunte } from '../src/storage';
import { HintPanel } from '../src/ui/components/HintPanel';

describe('Fase 2 — Sesión diaria (racha, filtro borrador, apuntes y pistas)', () => {
  it('1. actualizarRacha mantiene la racha con un día de pausa en la semana y la rompe con dos', () => {
    const hoy = new Date('2026-12-14T12:00:00.000Z'); // Lunes

    // Estudió hoy (14), ayer (13), pausó el 12 (1 día), estudió 11, 10, 9 -> racha de 5 días estudiados
    const conUnaPausa = [
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-13',
      '2026-12-14',
    ];
    expect(actualizarRacha(conUnaPausa, hoy)).toBe(5);

    // Pausó 12 y 11 (2 días de pausa en la misma semana) -> se rompe antes de esa pausa
    const conDosPausas = [
      '2026-12-09',
      '2026-12-10',
      '2026-12-13',
      '2026-12-14',
    ];
    expect(actualizarRacha(conDosPausas, hoy)).toBe(2);
  });

  it('recordatorio de exportación se activa cuando pasan 7 o más días desde la última exportación', () => {
    const ahora = new Date('2026-12-14T12:00:00.000Z');
    expect(necesitaRecordatorioExportacion(null, ahora)).toBe(false);
    expect(necesitaRecordatorioExportacion('2026-12-08T12:00:00.000Z', ahora)).toBe(false);
    expect(necesitaRecordatorioExportacion('2026-12-07T12:00:00.000Z', ahora)).toBe(true);
  });

  it('2. El cargador de contenido descarta cualquier archivo borrador', () => {
    const compilado: ContenidoCompilado = {
      conceptos: [
        {
          id: 's1-select-where',
          tema: 'sql',
          titulo: 'Seleccionar y filtrar filas',
          prerrequisitos: [],
          estado: 'revisado',
          origen: 'propio',
          licencia: 'propia',
          cuerpo: 'Explicación revisada.',
        },
        {
          id: 's2-joins',
          tema: 'sql',
          titulo: 'Combinar tablas',
          prerrequisitos: ['s1-select-where'],
          estado: 'borrador',
          origen: 'claude',
          licencia: 'propia',
          cuerpo: 'Borrador que no debe mostrarse.',
        },
      ],
      ejercicios: [
        {
          id: 's1-q1',
          concepto: 's1-select-where',
          tipo: 'pregunta',
          dificultad: 1,
          opciones: ['Opción A', 'Opción B'],
          correcta: 0,
          pistas: ['Pista 1'],
          estado: 'revisado',
          origen: 'propio',
          licencia: 'propia',
          enunciado: 'Pregunta revisada.',
          explicacion: 'Por qué es A.',
        },
        {
          id: 's1-q2-borrador',
          concepto: 's1-select-where',
          tipo: 'pregunta',
          dificultad: 1,
          opciones: ['Opción A', 'Opción B'],
          correcta: 1,
          pistas: ['Pista'],
          estado: 'borrador',
          origen: 'claude',
          licencia: 'propia',
          enunciado: 'Pregunta en borrador.',
          explicacion: 'No debe aparecer.',
        },
      ],
    };

    const publicado = filtrarContenidoPublicado(compilado);
    expect(publicado.conceptos.map((c) => c.id)).toEqual(['s1-select-where']);
    expect(publicado.ejercicios.map((e) => e.id)).toEqual(['s1-q1']);
  });

  it('3. La búsqueda de apuntes encuentra un término en el cuerpo y no distingue mayúsculas', () => {
    const apuntes: RegistroApunte[] = [
      {
        conceptoId: 's1-select-where',
        contenido: 'Usar IS NULL en lugar de = NULL al filtrar columnas.',
        actualizadoEn: '2026-12-14T10:00:00.000Z',
      },
      {
        conceptoId: 'p1-diccionarios',
        contenido: 'El método get evita KeyError al acumular conteos.',
        actualizadoEn: '2026-12-14T10:05:00.000Z',
      },
    ];

    const encontrados = buscarApuntes(apuntes, 'is null');
    expect(encontrados).toHaveLength(1);
    expect(encontrados[0]?.conceptoId).toBe('s1-select-where');

    expect(buscarApuntes(apuntes, 'KEYERROR').map((a) => a.conceptoId)).toEqual([
      'p1-diccionarios',
    ]);
  });

  it('4. Una pista no se revela si el intento está vacío y se desbloquea tras registrar un intento', () => {
    render(
      <HintPanel
        pistas={[
          'Piensa en cómo SQL trata los valores desconocidos.',
          'Usa IS NULL en la cláusula WHERE.',
        ]}
      />,
    );

    const botonPista = screen.getByRole('button', { name: /Ver pista/i });
    fireEvent.click(botonPista);

    expect(
      screen.queryByText('Piensa en cómo SQL trata los valores desconocidos.'),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/escribe un intento/i)).toBeInTheDocument();

    const campoIntento = screen.getByLabelText(/Tu intento/i);
    fireEvent.change(campoIntento, { target: { value: 'Creo que WHERE ciudad = NULL' } });
    fireEvent.click(botonPista);

    expect(
      screen.getByText('Piensa en cómo SQL trata los valores desconocidos.'),
    ).toBeInTheDocument();
  });
});
