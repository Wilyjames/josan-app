// MA-TELEFON 23.12.2026 — la liste d'attente (lib/warteliste.js) lue par un écran ; `beiWeniger` : une ligne est arrivée (ou retirée).
import { useEffect, useRef, useState } from "react";
export function useWartende(liste, beiWeniger = null) {
  const [zeilen, setZeilen] = useState([]);
  const n = useRef(0); const ruf = useRef(beiWeniger);
  useEffect(() => { ruf.current = beiWeniger; });
  useEffect(() => {
    let da = true;
    const holen = () => { liste.wartende().then((l) => { if (!da) return; setZeilen(l); if (l.length < n.current && ruf.current) ruf.current(); n.current = l.length; }).catch(() => {}); };
    holen(); const ab = liste.auf(holen);
    return () => { da = false; ab(); };
  }, [liste]);
  return zeilen;
}
