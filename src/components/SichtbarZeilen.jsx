// ============================================================
//  R3.4 · PERF (27.10.2026) — UNE LIGNE DE TABLEAU NE SE DESSINE QUE QUAND
//  ELLE APPROCHE DE L'ÉCRAN.
//
//  BANC (boot-bank --ma 100 --cpu 4, master) : 1 425 champs → 254, 6 073 nœuds → 2 832,
//  plus longue tâche 1 155 ms → ~300 ms (1re ouverture), 443 → 130–200 ms (retour).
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
import { useEffect, useRef, useState } from "react";

let druckt = false;
const aufrufe = new Set();
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("beforeprint", () => { druckt = true; for (const f of [...aufrufe]) f(); });
}

/** Le premier ancêtre qui défile verticalement, ou null (la fenêtre). Cherché
 *  UNE fois par corps de tableau : chaque getComputedStyle/scrollHeight force
 *  le layout (mesuré : 170 ms à CPU×4 pour 100 lignes quand chaque ligne
 *  cherchait elle-même). */
const WURZEL = new WeakMap();
function scrollWurzel(el) {
  const tb = el && el.parentElement;
  if (tb && WURZEL.has(tb)) return WURZEL.get(tb);
  let w = null;
  for (let p = tb; p; p = p.parentElement) {
    const s = typeof getComputedStyle === "function" ? getComputedStyle(p) : null;
    if (s && /(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) { w = p; break; }
  }
  if (tb) WURZEL.set(tb, w);
  return w;
}

/** Un seul IntersectionObserver par (racine, vorlauf), partagé par toutes les lignes. */
const BEOBACHTER = new Map();
function beobachten(el, vorlauf, auf) {
  const wurzel = scrollWurzel(el);
  let proWurzel = BEOBACHTER.get(wurzel);
  if (!proWurzel) { proWurzel = new Map(); BEOBACHTER.set(wurzel, proWurzel); }
  let b = proWurzel.get(vorlauf);
  if (!b) {
    const rufe = new Map();
    const io = new IntersectionObserver((eintraege) => {
      for (const x of eintraege) if (x.isIntersecting) { const f = rufe.get(x.target); if (f) f(); }
    }, { root: wurzel, rootMargin: `${vorlauf}px 0px` });
    b = { io, rufe };
    proWurzel.set(vorlauf, b);
  }
  b.rufe.set(el, auf);
  b.io.observe(el);
  return () => {
    b.io.unobserve(el);
    b.rufe.delete(el);
    if (!b.rufe.size) { b.io.disconnect(); proWurzel.delete(vorlauf); if (!proWurzel.size) BEOBACHTER.delete(wurzel); }
  };
}

export default function SichtbarZeilen({ spalten, hoehe = 54, vorlauf = 250, children }) {
  const [sichtbar, setSichtbar] = useState(() => druckt || typeof IntersectionObserver === "undefined");
  const ref = useRef(null);
  useEffect(() => {
    if (sichtbar) return undefined;
    const auf = () => setSichtbar(true);
    aufrufe.add(auf);
    const el = ref.current;
    // Après le premier dessin : chercher la racine force le layout ; posé dans
    // l'effet, il s'ajoutait à la tâche du rendu (152 ms de plus à CPU×4).
    let ab = null, raf = 0, zeit = 0;
    const los = () => { zeit = setTimeout(() => { if (el && el.isConnected !== false) ab = beobachten(el, vorlauf, auf); }, 0); };
    if (typeof requestAnimationFrame === "function") raf = requestAnimationFrame(los); else los();
    return () => { if (raf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf); clearTimeout(zeit); if (ab) ab(); aufrufe.delete(auf); };
  }, [sichtbar, vorlauf]);
  if (sichtbar) return <>{children}</>;
  return (
    <tr ref={ref} className="zeile-platzhalter" aria-hidden="true" data-platzhalter="1" style={{ height: hoehe }}>
      <td colSpan={spalten} />
    </tr>
  );
}
