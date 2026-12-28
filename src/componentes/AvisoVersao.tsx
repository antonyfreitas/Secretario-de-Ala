import { useState } from 'react';
import { useNovaVersao } from '../lib/versao';

/** Faixa no topo quando há versão nova. Só oferece o botão: quem decide é a pessoa (pode estar no meio de uma ata). */
export default function AvisoVersao() {
  const nova = useNovaVersao();
  const [depois, setDepois] = useState(false);
  if (!nova || depois) return null;
  return (
    <div className="faixa" role="status">
      <span>Há uma versão nova do site. Salve o que estiver fazendo antes de atualizar.</span>
      <span className="acts">
        <button className="btn sw" type="button" onClick={() => window.location.reload()}>Atualizar</button>
        <button className="btn sw" type="button" onClick={() => setDepois(true)}>Depois</button>
      </span>
    </div>
  );
}
