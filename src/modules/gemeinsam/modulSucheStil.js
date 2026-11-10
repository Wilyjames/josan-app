// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — LA FEUILLE DE <ModulSuche>.
//  La barre est celle de la maison (.fsearch-bar, styles.js) ; ici, le
//  panneau des résultats et l'objet retrouvé. Jetons seulement : le clair et
//  le sombre suivent :root. Posée une fois dans <head> par `stilEinsetzen`
//  (patron de maHeute/stil.js) : pas de fichier .css de plus — la coque
//  borne ses assets (MAX_ASSETS de public/sw.js) — et ni styles.js ni
//  qualitaet.js ne sont touchés.
// ============================================================

export const MODUL_SUCHE_CSS = `
.msuche{position:relative}
.msuche .fsearch-bar{min-width:0}
/* le contour de la barre (:focus-within, styles.js .fsearch-bar) dit déjà le focus : pas de second anneau dans le champ */
.msuche .fsearch-bar input:focus-visible{outline:none}
.msuche-kbd{flex-shrink:0;font:inherit;font-size:var(--fs-xs);font-weight:700;line-height:1.4;color:var(--tx-muted);background:var(--flaeche-tief);border:1px solid var(--linie);border-radius:6px;padding:1px 7px}
.msuche-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.msuche-pop{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:30;max-height:min(62vh,460px);overflow-y:auto;overscroll-behavior:contain;padding:6px;background:var(--flaeche-hoch);color:var(--tinte);border:1px solid var(--linie);border-radius:var(--r);box-shadow:var(--sh-2)}
.msuche-gruppe+.msuche-gruppe{border-top:1px solid var(--linie-weich);margin-top:4px;padding-top:4px}
.msuche-gk{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px 4px;font-size:var(--fs-xs);font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.msuche-n{font-variant-numeric:tabular-nums;letter-spacing:0}
.msuche-o{display:flex;align-items:center;gap:8px;min-width:0;min-height:var(--tap);padding:6px 10px;border-radius:10px;cursor:pointer}
.msuche-o[aria-selected=true]{background:var(--akzent-weich);box-shadow:inset 3px 0 0 var(--akzent)}
.msuche-art{flex-shrink:0;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-xs);font-weight:800;color:var(--akzent-tx);background:var(--akzent-weich);border:1px solid var(--linie);border-radius:999px;padding:2px 8px}
.msuche-t{flex-shrink:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;color:var(--tinte)}
.msuche-b{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-sm);color:var(--tx-muted)}
.msuche-mehr,.msuche-leer{padding:6px 10px 8px;font-size:var(--fs-sm);color:var(--tx-muted)}
.msuche-leer{padding:12px 10px}
/* <ListenFilter> (lot 2) : la même barre, plus discrète, dans le corps d'une liste */
.lfilter{margin:10px 0;min-width:0}
.lfilter .fsearch-bar{min-width:0;box-shadow:none;padding:6px 10px}
.lfilter .fsearch-bar input:focus-visible{outline:none}
.lfilter .lfilter-feld{flex:1;min-width:0;border:none;background:transparent;color:var(--tinte);outline:none;font-family:inherit;font-weight:600}
.lfilter .lfilter-feld[role=textbox]{white-space:nowrap;overflow:hidden;line-height:1.6}
.lfilter-n{flex-shrink:0;white-space:nowrap;font-size:var(--fs-sm);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.lfilter-leer{margin-top:8px}
.lfilter-t{margin:0 0 4px;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted)}
[data-suchziel=an]{outline:2px solid var(--fokus);outline-offset:3px;border-radius:var(--r);scroll-margin-block:96px}
/* une ligne de tableau : les cellules s'éclairent par une ombre intérieure (le fond des cellules est tenu par la maison ;
   un contour arrondi sur <tr> se dessine mal au bureau) */
tr[data-suchziel=an]{outline:none}
.tbl tr[data-suchziel=an]>td{box-shadow:inset 0 0 0 100vmax var(--akzent-weich)}
.tbl tr[data-suchziel=an]>td:first-child{box-shadow:inset 3px 0 0 var(--akzent),inset 0 0 0 100vmax var(--akzent-weich)}
/* sous 620 px la ligne est une CARTE (.tbl-karten) : on cercle la carte */
@media (max-width:620px){
  .tbl-karten tr[data-suchziel=an]>td,.tbl-karten tr[data-suchziel=an]>td:first-child{box-shadow:none}
  .tbl-karten tr[data-suchziel=an][tabindex],.tbl-karten tr[data-suchziel=an][tabindex]:focus{outline:2px solid var(--fokus);outline-offset:-2px}
}
@media (max-width:560px){
  .msuche-kbd{display:none}
  .msuche-pop{max-height:min(56vh,420px)}
  .msuche-t{max-width:62%}
}
@media (prefers-reduced-motion:no-preference){.msuche-o{transition:background-color var(--tr-ein,.12s)}}
`;

export const STIL_ID = "modul-suche-stil";

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = MODUL_SUCHE_CSS;
  doc.head.appendChild(st);
  return true;
}
