import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { lerVisto, marcarTudoVisto, naoVistas } from '../lib/novidades';

/** Aviso discreto na tela inicial quando há novidades que a pessoa ainda não viu. */
export default function AvisoNovidade() {
  const { perfil, org } = useAuth();
  const [visto, setVisto] = useState<string | null>(() => lerVisto(perfil?.id));
  if (!perfil) return null;
  const novas = naoVistas(visto, { entrevistas: !!org?.entrevistas });
  if (novas.length === 0) return null;
  const dispensar = () => {
    marcarTudoVisto(perfil.id);
    setVisto(lerVisto(perfil.id));
  };
  return (
    <div className="novidade" role="status">
      <p><b>{novas.length === 1 ? 'Novidade:' : `${novas.length} novidades:`}</b> {novas[0].titulo}{novas.length > 1 ? ` e mais ${novas.length - 1}` : ''}.</p>
      <div className="acts">
        <Link className="btn sw" to="/novidades">Ver novidades</Link>
        <button className="btn sw" type="button" onClick={dispensar}>Dispensar</button>
      </div>
    </div>
  );
}
