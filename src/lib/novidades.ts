import { INICIO_AVISOS, NOVIDADES, type Novidade } from '../dados/novidades';

export interface Recursos { entrevistas: boolean }

export const visivel = (n: Novidade, r: Recursos) => !n.requer || r[n.requer];
export const chaveVisto = (uid?: string) => `novidades:visto:${uid ?? 'visitante'}`;

export function lerVisto(uid?: string): string | null {
  try { return localStorage.getItem(chaveVisto(uid)); } catch { return null; }
}
export function gravarVisto(uid: string | undefined, id: string): void {
  try { localStorage.setItem(chaveVisto(uid), id); } catch { /* sem armazenamento */ }
}

/** Novidades que a pessoa ainda não viu (da mais nova para a mais antiga). */
export function naoVistas(visto: string | null, r: Recursos, lista: Novidade[] = NOVIDADES): Novidade[] {
  let novas: Novidade[];
  if (visto === null) novas = lista.filter((n) => n.data >= INICIO_AVISOS);
  else {
    const i = lista.findIndex((n) => n.id === visto);
    novas = i < 0 ? [] : lista.slice(0, i);
  }
  return novas.filter((n) => visivel(n, r));
}

/** Marca tudo como visto (guarda a novidade mais recente). */
export const marcarTudoVisto = (uid: string | undefined, lista: Novidade[] = NOVIDADES) => {
  if (lista[0]) gravarVisto(uid, lista[0].id);
};
