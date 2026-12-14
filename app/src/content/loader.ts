import contenidoBruto from './generated/content.json';
import type { ContenidoCompilado } from './types';

export function filtrarContenidoPublicado(compilado: ContenidoCompilado): ContenidoCompilado {
  const conceptos = compilado.conceptos.filter((concepto) => concepto.estado === 'revisado');
  const idsConceptosPublicados = new Set(conceptos.map((concepto) => concepto.id));
  const ejercicios = compilado.ejercicios.filter(
    (ejercicio) =>
      ejercicio.estado === 'revisado' && idsConceptosPublicados.has(ejercicio.concepto),
  );
  return { conceptos, ejercicios };
}

export function cargarContenidoPublicado(): ContenidoCompilado {
  return filtrarContenidoPublicado(contenidoBruto as ContenidoCompilado);
}
