import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { novoId, useAtas } from '../lib/armazem';
import { useAuth } from '../lib/auth';
import { fd, MESES } from '../lib/datas';
import { aplicarTemas, atasPorData, primeiroDomingo, proximosDomingos } from '../lib/temas';

type Edicao = [string, string, string];

export default function Temas() {
  const { perfil, nuvem, org } = useAuth();
  const { atas, salvar, carregando } = useAtas(perfil?.id, nuvem, perfil?.org_id);
  const [quantos, setQuantos] = useState(12);
  const [edit, setEdit] = useState<Record<string, Edicao>>({});
  const [forcar, setForcar] = useState<Record<string, boolean>>({});
  const [salvando, setSalvando] = useState('');
  const [msg, setMsg] = useState({ t: '', err: false });
  const aviso = (t: string, err = false) => {
    setMsg({ t, err });
    window.setTimeout(() => setMsg((m) => (m.t === t ? { t: '', err: false } : m)), 6000);
  };

  const domingos = useMemo(() => proximosDomingos(new Date(), quantos), [quantos]);
  const porData = useMemo(() => atasPorData(atas), [atas]);

  const valores = (data: string): Edicao => {
    const a = porData.get(data);
    return edit[data] ?? [a?.d.tema1 ?? '', a?.d.tema2 ?? '', a?.d.tema3 ?? ''];
  };
  const mudar = (data: string, i: 0 | 1 | 2, v: string) => {
    const atual = [...valores(data)] as Edicao;
    atual[i] = v;
    setEdit({ ...edit, [data]: atual });
  };
  const guardar = async (data: string) => {
    const e = edit[data];
    if (!e) return;
    setSalvando(data);
    const { atas: nova } = aplicarTemas(atas, data, e, { ala: org ? org.nome.replace(/^ala\s+/i, '') : '', agora: new Date().toISOString(), novoId });
    const ok = await salvar(nova);
    setSalvando('');
    if (ok) {
      const { [data]: _, ...resto } = edit;
      setEdit(resto);
      aviso(`Temas de ${fd(data)} salvos ${nuvem ? 'na nuvem' : 'neste aparelho'}.`);
    } else {
      aviso('Não foi possível salvar. Recarregue a página e tente de novo.', true);
    }
  };

  let mesAtual = '';
  return (
    <main>
      <Link className="back" to="/">‹ Início</Link>
      <h1>Temas dos discursos</h1>
      <p className="mut">Adiante os temas dos próximos domingos. Ficam salvos na ata daquele domingo (como rascunho) e aparecem na criação da ata, mas <b>não saem no PDF</b>.</p>
      {carregando && <p className="mut">Carregando…</p>}

      {domingos.map((data) => {
        const ata = porData.get(data);
        const mes = `${MESES[+data.slice(5, 7) - 1]} de ${data.slice(0, 4)}`;
        const cabecalho = mes !== mesAtual ? <h2 key={'m' + mes}>{mes}</h2> : null;
        mesAtual = mes;
        const testemunhos = ata ? ata.d.testemunhos : primeiroDomingo(data);
        const mostrar = !testemunhos || forcar[data];
        const v = valores(data);
        const sujo = !!edit[data];
        return (
          <div key={data}>
            {cabecalho}
            <div className="bloco">
              <div className="secao">
                <b>Domingo {fd(data)}</b>
                <span className="sub">{ata ? (ata.d.pronta ? 'Ata pronta' : 'Ata em rascunho') : 'Sem ata ainda'}</span>
              </div>
              {!mostrar ? (
                <p className="sub">Jejum e testemunhos: sem discursos programados. <button className="lnk2" type="button" onClick={() => setForcar({ ...forcar, [data]: true })}>Planejar temas mesmo assim</button></p>
              ) : (
                <div className="col">
                  {(['Primeiro', 'Segundo', 'Último'] as const).map((rot, i) => {
                    const orador = [ata?.d.orador1, ata?.d.orador2, ata?.d.orador3][i];
                    return (
                      <div key={rot}>
                        <label htmlFor={`t-${data}-${i}`}>{rot} discurso{orador ? ` · ${orador}` : ''}</label>
                        <input id={`t-${data}-${i}`} type="text" maxLength={200} autoComplete="off" value={v[i]} onChange={(e) => mudar(data, i as 0 | 1 | 2, e.target.value)} />
                      </div>
                    );
                  })}
                  <div className="acts">
                    <button className="btn peq p" type="button" disabled={!sujo || salvando === data} onClick={() => void guardar(data)}>{salvando === data ? 'Salvando…' : sujo ? 'Salvar temas' : 'Salvo'}</button>
                    {ata && <Link className="btn peq" to={`/atas/${ata.id}`}>Abrir a ata</Link>}
                    {!ata && <Link className="btn peq" to={`/gerador?data=${data}`}>Criar a ata</Link>}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div className="acts"><button className="btn" type="button" onClick={() => setQuantos(quantos + 8)}>Mostrar mais domingos</button></div>
      {msg.t && <div className={'toast' + (msg.err ? ' err' : '')} role="status" aria-live="polite">{msg.t}</div>}
    </main>
  );
}
