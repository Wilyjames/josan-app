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

/** La règle, sans React (banc) : `onSicht()` une fois à l'entrée en vue ; rend le nettoyage. */
export function sichtBeobachten(el, onSicht, { marge = "300px", IO = typeof IntersectionObserver === "function" ? IntersectionObserver : null } = {}) {
  let fertig = false;
  const los = () => { if (fertig) return; fertig = true; try { if (onSicht) onSicht(); } catch (e) { console.warn("[SichtAnker]", e); } };
  if (!el || !IO) { los(); return () => {}; }
  const io = new IO((eintraege) => {
    if (eintraege.some((e) => e.isIntersecting)) { los(); io.disconnect(); }
  }, { rootMargin: marge });
  io.observe(el);
  return () => io.disconnect();
}

export default function SichtAnker({ onSicht, marge = "300px" }) {
  const ref = useRef(null);
  const fn = useRef(onSicht);
  fn.current = onSicht;
  useEffect(() => sichtBeobachten(ref.current, () => fn.current && fn.current(), { marge }), [marge]);
  return <span ref={ref} aria-hidden="true" data-sicht-anker="" style={{ display: "block", height: 0 }} />;
}
