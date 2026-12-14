import type { RegistroApunte } from './types';

export function buscarApuntes(apuntes: RegistroApunte[], consulta: string): RegistroApunte[] {
  const termino = consulta.trim().toLowerCase();
  if (termino.length === 0) {
    return [...apuntes];
  }
  return apuntes.filter(
    (apunte) =>
      apunte.contenido.toLowerCase().includes(termino) ||
      apunte.conceptoId.toLowerCase().includes(termino),
  );
}

export function formatearApunteMarkdown(apunte: RegistroApunte, tituloConcepto?: string): string {
  const encabezado = tituloConcepto ? `${tituloConcepto} (${apunte.conceptoId})` : apunte.conceptoId;
  return [
    `# ${encabezado}`,
    '',
    `- Concepto: \`${apunte.conceptoId}\``,
    `- Actualizado: ${apunte.actualizadoEn}`,
    '',
    apunte.contenido.trim(),
    '',
  ].join('\n');
}
