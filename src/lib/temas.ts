import { ymd } from './datas';
import { vazio, type Ata } from './tipos';

/** Os próximos domingos a partir de hoje (hoje, se for domingo). */
export function proximosDomingos(hoje: Date, quantos: number): string[] {
  const t = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 12);
  t.setDate(t.getDate() + ((7 - t.getDay()) % 7));
  return Array.from({ length: quantos }, (_, i) => {
    const d = new Date(t);
    d.setDate(t.getDate() + 7 * i);
    return ymd(d);
  });
}

/** Primeiro domingo do mês: em geral, jejum e testemunhos (sem discursos programados). */
export const primeiroDomingo = (data: string) => Number(data.slice(8, 10)) <= 7;

/** A ata mais recente de cada data (se houver mais de uma). */
export function atasPorData(atas: Ata[]): Map<string, Ata> {
  const m = new Map<string, Ata>();
  for (const a of [...atas].sort((x, y) => y.atualizado.localeCompare(x.atualizado))) {
    if (a.d.data && !m.has(a.d.data)) m.set(a.d.data, a);
  }
  return m;
}

/**
 * Grava os temas na ata da data: atualiza a ata existente (sem mexer no resto) ou cria um rascunho só com os temas.
 * Devolve a lista nova de atas e a ata alterada.
 */
export function aplicarTemas(
  atas: Ata[],
  data: string,
  temas: [string, string, string],
  op: { ala: string; agora: string; novoId: () => string },
): { atas: Ata[]; ata: Ata } {
  const [tema1, tema2, tema3] = temas.map((t) => t.trim()) as [string, string, string];
  const lista = [...atas];
  const atual = atasPorData(atas).get(data);
  if (atual) {
    const ata: Ata = { ...atual, d: { ...atual.d, tema1, tema2, tema3 }, atualizado: op.agora };
    lista[lista.findIndex((x) => x.id === atual.id)] = ata;
    return { atas: lista, ata };
  }
  const ata: Ata = { v: 1, id: op.novoId(), criado: op.agora, atualizado: op.agora, d: { ...vazio(data), ala: op.ala, tema1, tema2, tema3 } };
  lista.push(ata);
  return { atas: lista, ata };
}
