// ============================================================
//  ma-v19-angleich 2d (07.11.2026) — LANGE TEXTE DE L'APP MA : WISCHBAR.
//
//  Chaque élément qui était coupé par « … » devient horizontalement
//  glissant ; un dégradé au bord (classes ovf / mid / end, CSS dans
//  styles/maV21.js) dit qu'il y a une suite. Le texte n'est jamais modifié.
//
//  Le sélecteur nomme les onze endroits de `.maapp` qui coupaient. Les onglets
//  du bas (`.tabbar button span`) n'y sont PAS : une étiquette d'onglet ne
//  glisse pas.
// ============================================================

import { MA_V21_CSS } from "../styles/maV21.js";

export const MA_LANGE_TEXTE_SEL = [
  ".maapp .warn-zeile-t", ".maapp .jd-zeile-text", ".maapp .ma-blick-ort",
  ".maapp .next-card .next-kick", ".maapp .macontent .mcard .mc-r .mc-k",
  ".maapp .mwk-aktion-text small", ".maapp .sx-ort b", ".maapp .sx-ort-k",
  ".maapp .sx-mehr-wer", ".maapp .ma-name", ".maapp .ma-sub",
].join(",");

/** Marge d'arrondi : 2 px de débordement ne sont pas un débordement. */
const TOL = 2;

/** Les classes de bord d'UN élément : `mid` au milieu, `end` tout au bout. */
export function kante(e) {
  const a = e.scrollLeft > TOL, z = e.scrollLeft + e.clientWidth >= e.scrollWidth - TOL;
  e.classList.toggle("mid", a && !z);
  e.classList.toggle("end", a && z);
}

/** Pose `xs`, et `ovf` seulement quand le texte déborde vraiment. */
export function markiere(wurzel) {
  const liste = wurzel.querySelectorAll(MA_LANGE_TEXTE_SEL);
  liste.forEach((e) => {
    e.classList.add("xs");
    const o = e.scrollWidth > e.clientWidth + TOL;
    e.classList.toggle("ovf", o);
    if (o) kante(e);
  });
  return liste.length;
}

/** Pose la feuille v21 UNE fois, en dernier dans <head> : elle passe donc après
 *  toutes les feuilles de l'app sans toucher la cascade partagée
 *  (styles/qualitaet.js, que d'autres trains modifient aussi). */
export function stilEinsetzen(doc) {
  if (!doc || !doc.head || doc.getElementById("ma-v21-lange-texte")) return false;
  const st = doc.createElement("style");
  st.id = "ma-v21-lange-texte";
  st.textContent = MA_V21_CSS;
  doc.head.appendChild(st);
  return true;
}

/** Branche le marquage une fois ; sans `document` (serveur, tests), rien. */
export function installiereLangeTexte(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!doc || !win || doc.__maLangeTexte) return false;
  doc.__maLangeTexte = true;
  let t = 0;
  // Rien à faire hors de l'app MA : pas de feuille, pas de lecture de mise en page
  // (les autres rôles ne paient ni le querySelectorAll ni les scrollWidth).
  const lauf = (ms) => { win.clearTimeout(t); t = win.setTimeout(() => { if (!doc.querySelector(".maapp")) return; stilEinsetzen(doc); markiere(doc); }, ms); };
  if (typeof win.MutationObserver === "function") {
    new win.MutationObserver(() => lauf(30)).observe(doc.body, { childList: true, subtree: true });
  }
  doc.addEventListener("scroll", (ev) => {
    const e = ev.target;
    if (e && e.classList && e.classList.contains("ovf")) kante(e);
  }, true);
  win.addEventListener("resize", () => lauf(60));
  lauf(200);
  return true;
}

installiereLangeTexte();
