import { ymd } from './datas';
import { vazio, type Ata, type Dados } from './tipos';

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
  oradores?: [string, string, string],
): { atas: Ata[]; ata: Ata } {
  const [tema1, tema2, tema3] = temas.map((t) => t.trim()) as [string, string, string];
  // Sem a lista de oradores, os nomes que já estão na ata não são tocados.
  const nomes = (oradores ? { orador1: oradores[0].trim(), orador2: oradores[1].trim(), orador3: oradores[2].trim() } : {}) as Partial<Dados>;
  const lista = [...atas];
  const atual = atasPorData(atas).get(data);
  if (atual) {
    const ata: Ata = { ...atual, d: { ...atual.d, ...nomes, tema1, tema2, tema3 }, atualizado: op.agora };
    lista[lista.findIndex((x) => x.id === atual.id)] = ata;
    return { atas: lista, ata };
  }
  const ata: Ata = { v: 1, id: op.novoId(), criado: op.agora, atualizado: op.agora, d: { ...vazio(data), ala: op.ala, ...nomes, tema1, tema2, tema3 } };
  lista.push(ata);
  return { atas: lista, ata };
}

/** Domingos de um mês (mes de 0 a 11) a partir de hoje: meses futuros vêm inteiros, o atual só do dia de hoje em diante. */
export function domingosDoMes(ano: number, mes: number, hoje: Date): string[] {
  const limite = ymd(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 12));
  const d = new Date(ano, mes, 1, 12);
  d.setDate(1 + ((7 - d.getDay()) % 7));
  const saida: string[] = [];
  while (d.getMonth() === mes) {
    const s = ymd(d);
    if (s >= limite) saida.push(s);
    d.setDate(d.getDate() + 7);
  }
  return saida;
}

/** O mês de hoje e os seguintes. */
export function proximosMeses(hoje: Date, quantos: number): { ano: number; mes: number }[] {
  return Array.from({ length: quantos }, (_, i) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1, 12);
    return { ano: d.getFullYear(), mes: d.getMonth() };
  });
}

export type EstadoDomingo = 'jejum' | 'vazio' | 'parcial' | 'completo';

/** Situação do planejamento de um domingo: completo = os três discursos com orador e tema. */
export function estadoDomingo(ata: Ata | undefined, testemunhos: boolean): EstadoDomingo {
  if (testemunhos) return 'jejum';
  const o = [ata?.d.orador1, ata?.d.orador2, ata?.d.orador3];
  const t = [ata?.d.tema1, ata?.d.tema2, ata?.d.tema3];
  const algum = [0, 1, 2].filter((i) => (o[i] ?? '').trim() || (t[i] ?? '').trim()).length;
  const cheio = [0, 1, 2].filter((i) => (o[i] ?? '').trim() && (t[i] ?? '').trim()).length;
  return algum === 0 ? 'vazio' : cheio === 3 ? 'completo' : 'parcial';
}
