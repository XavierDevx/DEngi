import { CUOTA_SESION, UMBRAL_HABILITACION } from './config';
import { dominioConcepto, habilitado } from './mastery';
import type { EntradaSesion, ItemEstudio, Sesion, Tema } from './types';

function intercalarPorTema(
  candidatos: ItemEstudio[],
  temaPorConcepto: Map<string, Tema>,
  limite: number,
): ItemEstudio[] {
  if (candidatos.length === 0 || limite <= 0) {
    return [];
  }

  const colasPorTema = new Map<Tema, ItemEstudio[]>();
  const ordenTemas: Tema[] = [];

  for (const item of candidatos) {
    const tema = temaPorConcepto.get(item.conceptoId) ?? 'sql';
    let cola = colasPorTema.get(tema);
    if (!cola) {
      cola = [];
      colasPorTema.set(tema, cola);
      ordenTemas.push(tema);
    }
    cola.push(item);
  }

  const resultado: ItemEstudio[] = [];
  let indice = 0;

  while (resultado.length < limite && ordenTemas.length > 0) {
    const temaActual = ordenTemas[indice % ordenTemas.length]!;
    const cola = colasPorTema.get(temaActual);
    if (cola && cola.length > 0) {
      resultado.push(cola.shift()!);
    }
    if (!cola || cola.length === 0) {
      ordenTemas.splice(indice % ordenTemas.length, 1);
      if (ordenTemas.length > 0) {
        indice = indice % ordenTemas.length;
      }
    } else {
      indice = (indice + 1) % ordenTemas.length;
    }
  }

  return resultado;
}

function elegirConIntercalado(
  candidatos: ItemEstudio[],
  temaPorConcepto: Map<string, Tema>,
  ultimoTema: Tema | null,
  limite: number,
): ItemEstudio[] {
  if (candidatos.length === 0 || limite <= 0) {
    return [];
  }

  const ordenados = [...candidatos];
  if (ultimoTema) {
    ordenados.sort((a, b) => {
      const temaA = temaPorConcepto.get(a.conceptoId);
      const temaB = temaPorConcepto.get(b.conceptoId);
      const distintoA = temaA !== ultimoTema ? 0 : 1;
      const distintoB = temaB !== ultimoTema ? 0 : 1;
      return distintoA - distintoB;
    });
  }

  return intercalarPorTema(ordenados, temaPorConcepto, limite);
}

export function sesionDeHoy(entrada: EntradaSesion, ahora: Date): Sesion {
  const { conceptos, items, estados, umbral = UMBRAL_HABILITACION } = entrada;

  const temaPorConcepto = new Map<string, Tema>();
  const itemsPorConcepto = new Map<string, string[]>();

  for (const concepto of conceptos) {
    temaPorConcepto.set(concepto.id, concepto.tema);
    itemsPorConcepto.set(concepto.id, []);
  }
  for (const item of items) {
    const lista = itemsPorConcepto.get(item.conceptoId);
    if (lista) {
      lista.push(item.id);
    }
  }

  const dominios = new Map<string, number>();
  for (const concepto of conceptos) {
    const ids = itemsPorConcepto.get(concepto.id) ?? [];
    dominios.set(concepto.id, dominioConcepto(ids, estados, ahora));
  }

  const conceptosHabilitados = new Set<string>();
  for (const concepto of conceptos) {
    if (habilitado(concepto, dominios, umbral)) {
      conceptosHabilitados.add(concepto.id);
    }
  }

  const itemsHabilitados = items.filter((item) => conceptosHabilitados.has(item.conceptoId));
  const usados = new Set<string>();

  // 1. Repasos vencidos (hasta maxRepasos), ordenados por fecha due e intercalando temas
  const vencidos = itemsHabilitados
    .filter((item) => {
      const estado = estados.get(item.id);
      return estado !== undefined && estado.due.getTime() <= ahora.getTime();
    })
    .sort((a, b) => {
      const dueA = estados.get(a.id)!.due.getTime();
      const dueB = estados.get(b.id)!.due.getTime();
      return dueA - dueB;
    });

  const repasos = intercalarPorTema(vencidos, temaPorConcepto, CUOTA_SESION.maxRepasos);
  for (const r of repasos) {
    usados.add(r.id);
  }

  const ultimoTemaRepaso =
    repasos.length > 0 ? (temaPorConcepto.get(repasos[repasos.length - 1]!.conceptoId) ?? null) : null;

  // 2. Ejercicio práctico (sql o python) de concepto habilitado
  const candidatosEjercicio = itemsHabilitados.filter(
    (item) => !usados.has(item.id) && (item.tipo === 'sql' || item.tipo === 'python'),
  );
  const ejercicios = elegirConIntercalado(
    candidatosEjercicio,
    temaPorConcepto,
    ultimoTemaRepaso,
    CUOTA_SESION.maxEjercicios,
  );
  for (const ej of ejercicios) {
    usados.add(ej.id);
  }

  const ultimoTemaPrevio =
    ejercicios.length > 0
      ? (temaPorConcepto.get(ejercicios[ejercicios.length - 1]!.conceptoId) ?? ultimoTemaRepaso)
      : ultimoTemaRepaso;

  // 3. Ítem nuevo (sin estado previo) de concepto habilitado
  const candidatosNuevos = itemsHabilitados.filter(
    (item) => !usados.has(item.id) && !estados.has(item.id),
  );
  const nuevos = elegirConIntercalado(
    candidatosNuevos,
    temaPorConcepto,
    ultimoTemaPrevio,
    CUOTA_SESION.maxNuevos,
  );

  return { repasos, ejercicios, nuevos };
}
