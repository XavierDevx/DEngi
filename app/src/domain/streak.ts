import { DIAS_PAUSA_RACHA_POR_SEMANA, DIAS_RECORDATORIO_EXPORTACION } from './config';

const MS_POR_DIA = 86_400_000;

function fechaUtcDia(fecha: Date): number {
  return Math.floor(
    Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth(), fecha.getUTCDate()) / MS_POR_DIA,
  );
}

function parsearDiaUtc(entrada: string): number | null {
  const recorte = entrada.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(recorte);
  if (match) {
    const anio = Number(match[1]);
    const mes = Number(match[2]) - 1;
    const dia = Number(match[3]);
    return Math.floor(Date.UTC(anio, mes, dia) / MS_POR_DIA);
  }
  const ms = Date.parse(recorte);
  if (Number.isNaN(ms)) {
    return null;
  }
  return Math.floor(ms / MS_POR_DIA);
}

export function formatearFechaDiaUtc(fecha: Date): string {
  const anio = fecha.getUTCFullYear();
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getUTCDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function actualizarRacha(fechas: string[], hoy: Date): number {
  const hoyDia = fechaUtcDia(hoy);
  const diasEstudiados = new Set<number>();
  let diaMasAntiguo = hoyDia;

  for (const fecha of fechas) {
    const dia = parsearDiaUtc(fecha);
    if (dia !== null && dia <= hoyDia) {
      diasEstudiados.add(dia);
      if (dia < diaMasAntiguo) {
        diaMasAntiguo = dia;
      }
    }
  }

  if (diasEstudiados.size === 0) {
    return 0;
  }

  const ancla = diasEstudiados.has(hoyDia) ? hoyDia : hoyDia - 1;
  const maxOffset = ancla - diaMasAntiguo;
  if (maxOffset < 0) {
    return 0;
  }

  let racha = 0;
  const pausas: number[] = [];

  for (let offset = 0; offset <= maxOffset; offset += 1) {
    const diaActual = ancla - offset;
    if (diasEstudiados.has(diaActual)) {
      racha += 1;
    } else {
      const pausasEnSemana = pausas.filter((p) => offset - p < 7).length + 1;
      if (pausasEnSemana > DIAS_PAUSA_RACHA_POR_SEMANA) {
        break;
      }
      pausas.push(offset);
    }
  }

  return racha;
}

export function necesitaRecordatorioExportacion(
  ultimaExportacion: string | null,
  ahora: Date,
): boolean {
  if (!ultimaExportacion) {
    return false;
  }
  const msExportacion = Date.parse(ultimaExportacion);
  if (Number.isNaN(msExportacion)) {
    return false;
  }
  const diasTranscurridos = (ahora.getTime() - msExportacion) / MS_POR_DIA;
  return diasTranscurridos >= DIAS_RECORDATORIO_EXPORTACION;
}
