import { Link } from 'react-router-dom';
import { fd } from '../lib/datas';
import type { Indice } from '../lib/oradores';
import type { EstadoDomingo } from '../lib/temas';
import type { Ata } from '../lib/tipos';
import OradorInput from './OradorInput';

export type Trio = [string, string, string];
export interface Plano { temas: Trio; oradores: Trio }

const ROTULO: Record<EstadoDomingo, string> = { jejum: 'Jejum e testemunhos', vazio: 'Nada planejado', parcial: 'Parcial', completo: 'Completo' };
const ORDINAL = ['Primeiro', 'Segundo', 'Último'] as const;

interface Props {
  data: string;
  ata?: Ata;
  estado: EstadoDomingo;
  aberto: boolean;
  sujo: boolean;
  salvando: boolean;
  forcado: boolean;
  valores: Plano;
  indice: Indice;
  aoAlternar: () => void;
  aoMudar: (campo: keyof Plano, i: 0 | 1 | 2, v: string) => void;
  aoSalvar: () => void;
  aoForcar: () => void;
}

/** Um domingo do planejador: resumo numa linha, que abre para editar orador e tema de cada discurso. */
export default function CartaoDomingo({ data, ata, estado, aberto, sujo, salvando, forcado, valores, indice, aoAlternar, aoMudar, aoSalvar, aoForcar }: Props) {
  const editavel = estado !== 'jejum' || forcado;
  const linhas = [0, 1, 2].filter((i) => valores.oradores[i].trim() || valores.temas[i].trim());
  return (
    <div className={'dom ' + estado}>
      <button className="dom-cab" type="button" aria-expanded={aberto} onClick={aoAlternar}>
        <span><b>{fd(data)}</b> <small>domingo</small></span>
        <span className={'selo ' + estado}>{ROTULO[estado]}{sujo ? ' · não salvo' : ''}</span>
      </button>
      {!aberto && linhas.length > 0 && (
        <div className="resumo">
          {linhas.map((i) => (
            <p key={i}><b>{i + 1}º</b> {valores.oradores[i].trim() || 'sem orador'} <span>· {valores.temas[i].trim() || 'sem tema'}</span></p>
          ))}
        </div>
      )}
      {aberto && (
        <div className="edit">
          {!editavel ? (
            <p className="sub">Sem discursos programados neste domingo. <button className="lnk2" type="button" onClick={aoForcar}>Planejar mesmo assim</button></p>
          ) : (
            <div className="col">
              {ORDINAL.map((rot, i) => (
                <div className="discurso" key={rot}>
                  <b>{rot} discurso</b>
                  <label htmlFor={`o-${data}-${i}`}>Orador (opcional)</label>
                  <OradorInput id={`o-${data}-${i}`} valor={valores.oradores[i]} aoMudar={(x) => aoMudar('oradores', i as 0 | 1 | 2, x)} indice={indice} dataAta={data} ataId={ata?.id ?? null} outros={valores.oradores.filter((_, k) => k !== i)} />
                  <label htmlFor={`t-${data}-${i}`}>Tema</label>
                  <input id={`t-${data}-${i}`} type="text" maxLength={200} autoComplete="off" value={valores.temas[i]} onChange={(e) => aoMudar('temas', i as 0 | 1 | 2, e.target.value)} />
                </div>
              ))}
              <div className="acts">
                <button className="btn peq p" type="button" disabled={!sujo || salvando} onClick={aoSalvar}>{salvando ? 'Salvando…' : sujo ? 'Salvar' : 'Salvo'}</button>
                {ata ? <Link className="btn peq" to={`/atas/${ata.id}`}>Abrir a ata</Link> : <Link className="btn peq" to={`/gerador?data=${data}`}>Criar a ata</Link>}
              </div>
            </div>
          )}
        </div>
      )}
      {!aberto && estado === 'vazio' && <p className="resumo sub">Toque para planejar.</p>}
    </div>
  );
}
