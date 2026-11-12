// ============================================================
//  12.11.2026 · M3.css-cibles-2 — wagon W5c, reprise de W5-cibles ③.
//  Le « ⓘ » du titre du registre (13 × 14 px) est une cible (tabindex,
//  title) : zone de toucher de 44 px, ::after transparent, le signe ne
//  change pas. Même en tactile il restait à 13 px (le hotfix bureau ①
//  ne le couvre pas).
//
//  POURQUOI UNE CHAÎNE ET PAS UN .css : `NkRegister.jsx` est la tête de
//  son morceau, et ce morceau n'a AUCUNE feuille. Un `import "./x.css"`
//  y créait un fichier de plus dans dist/assets (NkRegister-*.css) —
//  mesuré : 134 → 135. La coque borne ses assets (MAX_ASSETS de
//  public/sw.js) et la règle du train est « prod + 1 » au plus pour tout
//  le wagon. La feuille est donc posée une fois dans <head> par
//  `stilEinsetzen` (patron de gemeinsam/modulSucheStil.js et
//  maHeute/stil.js) : pas de fichier de plus, et ni styles.js ni
//  qualitaet.js ne sont touchés.
// ============================================================

export const NK_INFO_ZIEL_CSS = `
.nk-kopf .nk-h3 .nk-info{position:relative}
.nk-kopf .nk-h3 .nk-info::after{content:"";position:absolute;left:50%;top:50%;width:var(--tap,44px);height:var(--tap,44px);transform:translate(-50%,-50%)}
`;

export const STIL_ID = "nk-info-ziel-stil";

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = NK_INFO_ZIEL_CSS;
  doc.head.appendChild(st);
  return true;
}
