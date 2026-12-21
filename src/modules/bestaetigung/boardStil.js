// ============================================================
//  04.12.2026 · M40-BV1 — PORTE VISUELLE du lot B1 (ordre de la propriétaire, travail/M10/PORTE-VISUELLE-1204.md) :
//  le board « Unbestätigt » (UnbestaetigtBoard.jsx), que la correction nue B1 #2 touche. PRÉSENTATION SEULEMENT :
//  aucun texte, aucune donnée, aucun droit ; le CSS commun (styles.js, refonte/*) n'est pas touché — cette feuille ne
//  vise QUE le board (`.ub.rf-komm-best`), jetons --t-*/--fw-*/--sp-* seulement.
//  Vu sur les captures (travail/M10/captures-visuel-1204/B1/) :
//   ① « Stufe 1 » : <Hinweis> lui donne role=button, la règle des cibles tactiles en fait un ovale de 44 px au texte
//     collé en haut, à côté de puces de 20 px. → même pastille que ses voisines ; la zone tactile de 44 px reste, en
//     ::after transparent, au doigt seulement (pointer:coarse).
//   ② cinq graisses dans la première carte (400/600/650/800/900). → deux : le texte (400) et --fw-text.
//   ③ le bouton WhatsApp porte un halo vert que n'a aucun autre bouton. → sans halo.
//   ④ trois encadrés en pointillés empilés pour dire « rien » (règle 7). → une note pleine, discrète.
//   ⑤ en 390, la case d'icône de l'en-tête occupe seule sa ligne, le titre passe dessous (flex-basis 100 % - 48 px
//     plus l'écart). → icône et titre sur une ligne ; le bouton « Alle erinnern » passe dessous, aligné à droite.
//   ⑥ (D3 de M40) emoji ⏰ 📤 ⏳ 💬 → icônes du design system (LinienIcon, .ub-ic), alignées sur le texte, chacune collée à son texte (.ub-nw : `.ub-meta` est un flex) ; le 📤 de
//     `ub-erst-senden` reste : deux bancs le figent (audit1011-board-widerspricht-sich-nicht:18, audit-1011-m4-…:15).
//  UNE CHAÎNE POSÉE DANS <head>, PAS UN .css : un `import "./x.css"` dans un morceau sans feuille ajoute un fichier à
//  dist/assets (MAX_ASSETS 140). Posée une fois, au PREMIER MONTAGE du board (décision 118 de M10, 05.12 : plus à l'import,
//  les autres écrans restent identiques à hier jusque dans <head>) ; sans document (rendu serveur des bancs) : rien.
// ============================================================
export const BOARD_STIL_ID = "ub-board-format-1204";
const B = ".ub.rf-komm-best";
const N = ":not(#ub-format-1204)";   // l'id absent porte la spécificité au-dessus de `[class*=rf-komm] …:not(#rf-komm-44)`
export const BOARD_CSS = `
${B} .ub-stufe[role=button]${N}{display:inline-flex;align-items:center;min-height:0;min-width:0;padding:3px var(--sp-2);line-height:1.2;font-size:var(--fs-xxs);font-weight:var(--fw-text);border-radius:999px;position:relative;vertical-align:middle}
@media (pointer:coarse){${B} .ub-stufe[role=button]${N}::after{content:"";position:absolute;left:0;right:0;top:50%;height:var(--tap,44px);transform:translateY(-50%)}}
${B} .sec :is(b,strong,.btn-dark,.btn-dark span,.btn-wa,.sec-n,.ub-stufe,.ub-chip,.kf-chip,.bst-pill,.sec-t,.linkbtn,.btn-ghost)${N}{font-weight:var(--fw-text)}
${B} .btn-wa${N}{box-shadow:none}
${B} .ub-ic${N}{display:inline-block;vertical-align:-2px;flex:0 0 auto;opacity:.85}
${B} .ub-nw${N}{white-space:nowrap}
${B} .ub-btns .btn-ghost .ub-ic${N}{margin-right:calc(var(--sp-1) * -1)}
${B} .sec>.sec-h>.sec-t${N}{flex:1 1 0}
${B} .sec>.sec-h>.sec-act${N}{margin-left:auto}
@media (max-width:560px){${B} .sec>.sec-h>.sec-act${N}{flex:1 0 100%;display:flex;justify-content:flex-end}}
${B} .sec .hint${N}{border-style:solid;border-color:transparent}
`;

/** Pose la feuille une fois. `false` : pas de document, ou déjà posée. */
export function boardStilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || typeof doc.getElementById !== "function" || doc.getElementById(BOARD_STIL_ID)) return false;
  const st = doc.createElement("style"); st.id = BOARD_STIL_ID; st.textContent = BOARD_CSS; doc.head.appendChild(st);
  return true;
}
