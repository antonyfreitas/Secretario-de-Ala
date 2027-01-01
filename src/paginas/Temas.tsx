import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CartaoDomingo, { type Plano, type Trio } from '../componentes/CartaoDomingo';
import { novoId, useAtas } from '../lib/armazem';
import { useAuth } from '../lib/auth';
import { MESES, fd } from '../lib/datas';
import { indexarOradores } from '../lib/oradores';
import { aplicarTemas, atasPorData, domingosDoMes, estadoDomingo, primeiroDomingo, proximosMeses } from '../lib/temas';

export default function Temas() {
  const { perfil, nuvem, org } = useAuth();
  const { atas, salvar, carregando } = useAtas(perfil?.id, nuvem, perfil?.org_id);
  const meses = useMemo(() => proximosMeses(new Date(), 12), []);
  const [idx, setIdx] = useState(() => Math.max(0, meses.findIndex((m) => domingosDoMes(m.ano, m.mes, new Date()).length > 0)));
  const [aberto, setAberto] = useState<string | null>(null);
  const [edit, setEdit] = useState<Record<string, Plano>>({});
  const [forcar, setForcar] = useState<Record<string, boolean>>({});
  const [salvando, setSalvando] = useState('');
  const [msg, setMsg] = useState({ t: '', err: false });
  const aviso = (t: string, err = false) => {
    setMsg({ t, err });
    window.setTimeout(() => setMsg((m) => (m.t === t ? { t: '', err: false } : m)), 6000);
  };

  const { ano, mes } = meses[idx];
  const domingos = useMemo(() => domingosDoMes(ano, mes, new Date()), [ano, mes]);
  const porData = useMemo(() => atasPorData(atas), [atas]);
  const indice = useMemo(() => indexarOradores(atas, perfil?.org_id ?? undefined), [atas, perfil?.org_id]);

  const valores = (data: string): Plano => {
    const a = porData.get(data);
    return edit[data] ?? { temas: [a?.d.tema1 ?? '', a?.d.tema2 ?? '', a?.d.tema3 ?? ''], oradores: [a?.d.orador1 ?? '', a?.d.orador2 ?? '', a?.d.orador3 ?? ''] };
  };
  const mudar = (data: string, campo: keyof Plano, i: 0 | 1 | 2, v: string) => {
    const atual = valores(data);
    const novo = [...atual[campo]] as Trio;
    novo[i] = v;
    setEdit({ ...edit, [data]: { ...atual, [campo]: novo } });
  };
  const guardar = async (data: string) => {
    const e = edit[data];
    if (!e) return;
    setSalvando(data);
    const { atas: nova } = aplicarTemas(atas, data, e.temas, { ala: org ? org.nome.replace(/^ala\s+/i, '') : '', agora: new Date().toISOString(), novoId }, e.oradores);
    const ok = await salvar(nova);
    setSalvando('');
    if (ok) {
      const { [data]: _, ...resto } = edit;
      setEdit(resto);
      aviso(`Domingo ${fd(data)} salvo ${nuvem ? 'na nuvem' : 'neste aparelho'}.`);
    } else {
      aviso('Não foi possível salvar. Recarregue a página e tente de novo.', true);
    }
  };
  const trocarMes = (n: number) => { setIdx(n); setAberto(null); };

  const estados = domingos.map((d) => estadoDomingo(porData.get(d), (porData.get(d) ? porData.get(d)!.d.testemunhos : primeiroDomingo(d)) && !forcar[d]));
  const planejaveis = estados.filter((e) => e !== 'jejum').length;
  const completos = estados.filter((e) => e === 'completo').length;

  return (
    <main>
      <Link className="back" to="/">‹ Início</Link>
      <h1>Temas dos discursos</h1>
      <p className="mut">Planeje o orador e o tema de cada discurso. Fica salvo na ata daquele domingo, em rascunho. O tema não sai no PDF.</p>
      {carregando && <p className="mut">Carregando…</p>}

      <div className="mesnav">
        <button className="ib" type="button" disabled={idx === 0} onClick={() => trocarMes(idx - 1)} aria-label="Mês anterior">‹</button>
        <b>{MESES[mes]} de {ano}</b>
        <button className="ib" type="button" disabled={idx === meses.length - 1} onClick={() => trocarMes(idx + 1)} aria-label="Próximo mês">›</button>
      </div>
      <p className="sub centro">{domingos.length === 0 ? 'Sem domingos restantes neste mês.' : planejaveis === 0 ? 'Só domingos de jejum e testemunhos neste mês.' : `${completos} de ${planejaveis} ${planejaveis === 1 ? 'domingo completo' : 'domingos completos'} (orador e tema nos três discursos)`}</p>

      {domingos.map((data, k) => {
        const ata = porData.get(data);
        return (
          <CartaoDomingo
            key={data}
            data={data}
            ata={ata}
            estado={estados[k]}
            aberto={aberto === data}
            sujo={!!edit[data]}
            salvando={salvando === data}
            forcado={!!forcar[data]}
            valores={valores(data)}
            indice={indice}
            aoAlternar={() => setAberto(aberto === data ? null : data)}
            aoMudar={(campo, i, v) => mudar(data, campo, i, v)}
            aoSalvar={() => void guardar(data)}
            aoForcar={() => setForcar({ ...forcar, [data]: true })}
          />
        );
      })}
      {msg.t && <div className={'toast' + (msg.err ? ' err' : '')} role="status" aria-live="polite">{msg.t}</div>}
    </main>
  );
}
