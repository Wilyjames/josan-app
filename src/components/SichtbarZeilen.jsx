// ============================================================
//  R3.4 · PERF (27.10.2026) — UNE LIGNE DE TABLEAU NE SE DESSINE QUE QUAND
//  ELLE APPROCHE DE L'ÉCRAN.
//
//  MESURÉ (Staging, master, CPU×4, trace de rendu du Deploy-Agent) : l'écran
//  « Stundenlöhne » (App.jsx, LohnSaetze) porte 7 406 nœuds, dont 1 780
//  champs de saisie — chaque Mitarbeiter × chaque Funktion. Son ouverture
//  coûte un Layout COMPLET du document de 1,36 s, plus 0,9 s de recalcul de
//  style, et 8 s de « (program) » au total ; le JavaScript, lui, est presque
//  nul. Ce qui coûte, c'est le nombre de champs posés d'un coup.
//
//  CE QUI CHANGE. Le groupe de lignes d'un Mitarbeiter (la ligne et, s'il est
//  ouvert, son détail ± Zusätze) est posé tel qu'avant — mêmes champs, mêmes
//  gestes, même apparence — dès qu'il arrive à moins de `vorlauf` pixels du
//  bord visible (le conteneur qui défile, sinon la fenêtre). Avant cela, une
//  ligne vide de même hauteur tient sa place : la barre de défilement ne
//  saute pas, le tableau garde sa largeur. Une ligne posée le reste.
//  L'impression pose tout (beforeprint) ; sans IntersectionObserver
//  (vieux navigateur, banc), tout est posé comme avant.
// ============================================================
import React, { useEffect, useRef, useState } from "react";

let druckt = false;
const aufrufe = new Set();
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("beforeprint", () => { druckt = true; for (const f of [...aufrufe]) f(); });
}

/** Le premier ancêtre qui défile verticalement, ou null (la fenêtre). */
function scrollWurzel(el) {
  for (let p = el && el.parentElement; p; p = p.parentElement) {
    const s = typeof getComputedStyle === "function" ? getComputedStyle(p) : null;
    if (s && /(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

export default function SichtbarZeilen({ spalten, hoehe = 54, vorlauf = 800, children }) {
  const [sichtbar, setSichtbar] = useState(() => druckt || typeof IntersectionObserver === "undefined");
  const ref = useRef(null);
  useEffect(() => {
    if (sichtbar) return undefined;
    const auf = () => setSichtbar(true);
    aufrufe.add(auf);
    const el = ref.current;
    let io = null;
    if (el) {
      io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) auf(); },
        { root: scrollWurzel(el), rootMargin: `${vorlauf}px 0px` });
      io.observe(el);
    }
    return () => { if (io) io.disconnect(); aufrufe.delete(auf); };
  }, [sichtbar, vorlauf]);
  if (sichtbar) return <>{children}</>;
  return (
    <tr ref={ref} className="zeile-platzhalter" aria-hidden="true" data-platzhalter="1" style={{ height: hoehe }}>
      <td colSpan={spalten} />
    </tr>
  );
}
