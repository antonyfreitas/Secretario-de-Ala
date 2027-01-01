/** O que mudou no sistema, da mais nova para a mais antiga. Uma entrada por novidade que o usuário percebe. */
export interface Novidade {
  id: string;
  data: string;
  titulo: string;
  texto: string;
  link?: string;
  /** Só aparece para alas com este recurso ligado. */
  requer?: 'entrevistas';
}

/** Quem nunca viu o aviso recebe só as novidades desta data em diante. */
export const INICIO_AVISOS = '2026-11-25';

export const NOVIDADES: Novidade[] = [
  { id: '2026-12-30-oradores-nos-temas', data: '2026-12-30', titulo: 'Orador junto com o tema', texto: 'No planejamento dos temas, escreva também o nome de quem vai falar. O sistema mostra quando a pessoa falou pela última vez. Na ata de jejum, a lista de testemunhos ficou maior.', link: '/temas' },
  { id: '2026-12-27-temas', data: '2026-12-27', titulo: 'Temas dos discursos', texto: 'Adiante os temas dos próximos domingos em um calendário só deles. Na criação da ata, o tema aparece abaixo de cada orador e não sai no PDF.', link: '/temas' },
  { id: '2026-11-28-pronuncia', data: '2026-11-28', titulo: 'Como se lê o nome', texto: 'Nas falas de apoio, desobrigação e boas-vindas, escreva como se lê o nome. A dica aparece acima da fala, na ata e na folha de falas.', link: '/gerador' },
  { id: '2026-11-25-falas', data: '2026-11-25', titulo: 'Falas prontas na ata', texto: 'Em "Assuntos da ala e da estaca", adicione apoio, desobrigação ou boas-vindas a novo membro. A fala aparece pronta e vai para o PDF. Os nomes ficam só no seu aparelho.', link: '/gerador' },
  { id: '2026-11-08-manual', data: '2026-11-08', titulo: 'Estudo do Manual', texto: 'Um ponto do Manual Geral por semana, sorteado para a ala estudar, com progresso e prioridades.', link: '/manual' },
  { id: '2026-11-01-jejum', data: '2026-11-01', titulo: 'Jejum e testemunhos na ata', texto: 'Botão na ata para o domingo de jejum e testemunhos: sai sem oradores e sem hino intermediário.', link: '/gerador' },
  { id: '2026-11-01-entrevistas-pdf', data: '2026-11-01', titulo: 'Entrevistas em PDF', texto: 'Exporte as entrevistas em PDF, em resumo por pessoa ou a lista completa.', link: '/entrevistas', requer: 'entrevistas' },
  { id: '2026-10-30-oradores', data: '2026-10-30', titulo: 'Último discurso de cada orador', texto: 'Ao escolher o orador, o sistema mostra quando foi o último discurso dele. A página Oradores guarda o histórico.', link: '/oradores' },
];
