// ============================================================
//  M3.css-fuhrpark-kw · 12.11.2026 — Datencenter : cibles ≥ 44 px à 768/820
//  (les règles de la maison ne les donnent qu'au téléphone ≤ 640 ou au doigt).
//  Banc : src/__tests__/css-fuhrpark-kw-1111/ziele-und-kontrast.test.js
//
//  POURQUOI UNE CHAÎNE ET PAS UN .css (M3.chef-css, 12.11, rejeu sur la 33a) :
//  `DatencenterView.jsx` est chargé à part ; un `import "./x.css"` y créait un
//  fichier de plus dans dist/assets (DatencenterView-*.css) — mesuré : 135 → 136,
//  au-delà de « prod + 1 ». La feuille est posée une fois dans <head> par
//  `stilEinsetzen` (patron de gemeinsam/modulSucheStil.js et audit/nkInfoZielStil.js).
// ============================================================

export const DATENCENTER_ZIELE_CSS = `
.rf-dispo-datencenter .kf-lt-akt > button.linkbtn.del{min-width:var(--tap,44px);display:inline-flex;align-items:center;justify-content:center}
.rf-dispo-datencenter .kf-lt-akt.dz-leiste > .fsearch-bar input{min-height:var(--tap,44px)}
`;

export const STIL_ID = "datencenter-ziele-stil";

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = DATENCENTER_ZIELE_CSS;
  doc.head.appendChild(st);
  return true;
}
