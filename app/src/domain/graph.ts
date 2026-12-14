import type { Concepto } from './types';

export function hayCiclo(conceptos: Concepto[]): string[] | null {
  const porId = new Map<string, Concepto>();
  for (const c of conceptos) {
    porId.set(c.id, c);
  }

  // 0 = no visitado, 1 = visitando (en pila actual), 2 = completado
  const color = new Map<string, 0 | 1 | 2>();
  const pila: string[] = [];

  function dfs(id: string): string[] | null {
    color.set(id, 1);
    pila.push(id);

    const nodo = porId.get(id);
    if (nodo) {
      for (const prereq of nodo.prerrequisitos) {
        if (!porId.has(prereq)) {
          continue;
        }
        const estadoPrereq = color.get(prereq) ?? 0;
        if (estadoPrereq === 1) {
          const inicio = pila.indexOf(prereq);
          return [...pila.slice(inicio), prereq];
        }
        if (estadoPrereq === 0) {
          const ciclo = dfs(prereq);
          if (ciclo) {
            return ciclo;
          }
        }
      }
    }

    pila.pop();
    color.set(id, 2);
    return null;
  }

  for (const c of conceptos) {
    if ((color.get(c.id) ?? 0) === 0) {
      const ciclo = dfs(c.id);
      if (ciclo) {
        return ciclo;
      }
    }
  }

  return null;
}
