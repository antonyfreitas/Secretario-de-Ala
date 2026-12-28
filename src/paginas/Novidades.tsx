import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { NOVIDADES } from '../dados/novidades';
import { useAuth } from '../lib/auth';
import { fd } from '../lib/datas';
import { marcarTudoVisto, visivel } from '../lib/novidades';

export default function Novidades() {
  const { perfil, org } = useAuth();
  useEffect(() => { marcarTudoVisto(perfil?.id); }, [perfil?.id]);
  const lista = NOVIDADES.filter((n) => visivel(n, { entrevistas: !!org?.entrevistas }));
  return (
    <main>
      <Link className="back" to="/">‹ Início</Link>
      <h1>Novidades</h1>
      <p className="mut">O que mudou no sistema, da mais recente para a mais antiga.</p>
      {lista.map((n) => (
        <div className="bloco" key={n.id}>
          <div className="secao"><b>{n.titulo}</b><span className="sub">{fd(n.data)}</span></div>
          <p>{n.texto}</p>
          {n.link && <Link className="btn sw" to={n.link}>Abrir</Link>}
        </div>
      ))}
    </main>
  );
}
