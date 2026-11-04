// ============================================================
//  SichtAnker — appelle `onSicht` UNE fois, quand l'ancre approche de la vue.
//  04.11.2026 · Business-Audit AUD-D01-G1-012 (seconde moitié, lot
//  perf-transverse) : « Mein Konto » lisait la liste des comptes
//  (admin-accounts list, la requête la plus lente de l'écran) au MONTAGE,
//  même quand personne ne descendait jusqu'à TEAM & ROLLEN. L'ancre, posée
//  en tête du bloc, la fait lire quand le bloc arrive à l'écran (marge
//  `marge`, 300 px par défaut). Sans IntersectionObserver (banc, vieux
//  navigateur) : tout de suite, comme avant.
// ============================================================
import { useEffect, useRef } from "react";
import { sichtBeobachten } from "../lib/sichtBeobachten.js";

export default function SichtAnker({ onSicht, marge = "300px" }) {
  const ref = useRef(null);
  const fn = useRef(onSicht);
  useEffect(() => { fn.current = onSicht; }, [onSicht]);
  useEffect(() => sichtBeobachten(ref.current, () => fn.current && fn.current(), { marge }), [marge]);
  return <span ref={ref} aria-hidden="true" data-sicht-anker="" style={{ display: "block", height: 0 }} />;
}
