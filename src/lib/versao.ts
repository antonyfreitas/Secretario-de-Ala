import { useEffect, useState } from 'react';

/** Confere de tempos em tempos se saiu uma versão nova do site. Nunca recarrega sozinho. */
export function useNovaVersao(): boolean {
  const [nova, setNova] = useState(false);
  useEffect(() => {
    if (import.meta.env.DEV) return;
    let vivo = true;
    const checar = async () => {
      try {
        const r = await fetch(`/versao.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!r.ok) return;
        const j = (await r.json()) as { id?: string };
        if (vivo && j.id && j.id !== __BUILD_ID__) setNova(true);
      } catch {
        /* sem rede ou arquivo ausente: não avisa */
      }
    };
    const primeira = window.setTimeout(() => void checar(), 8000);
    const ciclo = window.setInterval(() => void checar(), 10 * 60 * 1000);
    const aoVoltar = () => { if (document.visibilityState === 'visible') void checar(); };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      vivo = false;
      window.clearTimeout(primeira);
      window.clearInterval(ciclo);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, []);
  return nova;
}
