// ============================================================
//  12.11.2026 · M3.css-cibles-2 — wagon W5c, reprise de W5-cibles ③.
//  Le « ⓘ » d'un titre d'Entscheidungsfeld (13 × 14 px, tabindex) :
//  zone de toucher de 44 px, ::after transparent. La taille visible du
//  signe ne bouge pas.
//
//  POURQUOI UNE CHAÎNE ET PAS UN .css : `Entscheidungsfeld.jsx` est dans
//  un morceau (GfCockpit) qui n'a AUCUNE feuille. Un `import "./x.css"`
//  y créait un fichier de plus dans dist/assets (GfCockpit-*.css) —
//  mesuré : 134 → 135. La coque borne ses assets (MAX_ASSETS de
//  public/sw.js). Posée une fois dans <head> par `stilEinsetzen`
//  (patron de gemeinsam/modulSucheStil.js) : pas de fichier de plus.
//
//  FICHIER À MOI : M3.css-divers (W4, puis M3.css-divers-2) pose sa
//  propre règle de lisibilité sur le MÊME composant
//  (entscheidungsfeldLesbar.css). Deux fichiers séparés, et ma ligne
//  d'import est posée en FIN de bloc d'imports, loin de la sienne :
//  aucune des deux branches ne touche la ligne de l'autre.
// ============================================================

export const ENTSCHEIDUNGSFELD_ZIEL_CSS = `
.ef-kopf-t .ef-h3 .ef-info{position:relative}
.ef-kopf-t .ef-h3 .ef-info::after{content:"";position:absolute;left:50%;top:50%;width:var(--tap,44px);height:var(--tap,44px);transform:translate(-50%,-50%)}
`;

export const STIL_ID = "entscheidungsfeld-ziel-stil";

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = ENTSCHEIDUNGSFELD_ZIEL_CSS;
  doc.head.appendChild(st);
  return true;
}
