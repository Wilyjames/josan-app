// =============================================================================
//  20.11.2026 · PLANUNG NACH VERTRAG — la feuille de l'écran des Stammdaten et
//  du panneau de la pastille (clé planung:vertrag_kontingent_durchgehend_1120).
//  Une CHAÎNE posée une fois dans <head> (patron stilEinsetzen, comme
//  dateien/postfachTelefon.js) : styles.js garde sa taille (21440 lignes), aucun
//  chunk CSS de plus. Les classes d'ici sont toujours posées À CÔTÉ d'une classe
//  de la maison (tbl, wchip, card, seg…) : sans la feuille, rien ne casse.
//  Jetons de la maison seulement, pas de couleur en dur, pas de :has.
// =============================================================================
export const STIL_ID = "planung-nach-vertrag-stil";

export const PLANUNG_NACH_VERTRAG_CSS = [
  ".pnv-wurzel{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp-3)}.pnv-wurzel>.pnv-teil{grid-template-columns:minmax(0,1fr)}",
  ".card.pnv-teil{display:grid;gap:var(--sp-2)}",
  ".pnv-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3)}",
  ".pnv-zeile>.pnv-name{font-weight:700;flex:1 1 220px;min-width:0}",
  ".inp.pnv-tol{width:6em}",
  ".pnv-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2)}",
  ".pnv-woche{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}",
  ".pnv-woche>b{min-width:0;overflow-wrap:anywhere}",
  ".tbl.pnv-tabelle td{vertical-align:top}",
  ".pnv-klein{display:block;font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}",
  ".pnv-freigabe{display:grid;gap:var(--sp-1);justify-items:start}",
  ".wchip.kontingent-knopf{cursor:pointer;border:0;font:inherit;font-size:inherit}",
  ".wchip.kontingent-knopf:focus-visible{outline:2px solid var(--st-ok);outline-offset:2px}",
  ".kontingent-anker{position:relative;display:inline-block;max-width:100%}",
  ".card.kontingent-panel{position:fixed;z-index:1200;max-height:calc(100vh - 2rem);max-height:calc(100dvh - 2rem);overflow-y:auto;",
  "background:var(--flaeche-hoch);box-shadow:var(--sh-3);display:grid;gap:var(--sp-2);text-align:left;white-space:normal}",
  ".kontingent-panel dl{display:grid;grid-template-columns:auto 1fr;gap:var(--sp-1) var(--sp-2);margin:0}",
  ".kontingent-panel dt{color:var(--tx-muted);font-size:var(--fs-xs)}",
  ".kontingent-panel dd{margin:0;font-weight:700;overflow-wrap:anywhere}",
  // 22.11 (2) · la pastille à deux sommes et les barres du panneau (clé planung:vertrag_kontingent_monat_1122)
  ".kt2{display:inline-flex;align-items:stretch;max-width:100%;margin:0 0 0 6px;padding:0;border:1px solid var(--linie);border-radius:var(--r-voll);",
  "overflow:hidden;background:var(--flaeche-hoch);color:var(--tx-muted);font:inherit;font-size:var(--fs-xxs);font-weight:600;line-height:1.3;",
  "font-variant-numeric:tabular-nums;text-transform:none;letter-spacing:0;vertical-align:middle;white-space:nowrap}",
  "button.kt2{cursor:pointer}",
  "button.kt2:hover{border-color:var(--tx-muted)}",
  "button.kt2:focus-visible{outline:2px solid var(--st-info);outline-offset:2px}",
  ".kt2-seg{display:inline-flex;align-items:baseline;gap:4px;padding:2px 8px;min-width:0}",
  ".kt2-seg+.kt2-seg{border-left:1px solid var(--linie)}",
  ".kt2-seg>i{font-style:normal;font-weight:800;font-size:var(--fs-3xs);text-transform:uppercase;letter-spacing:.4px;opacity:.7}",
  ".kt2-seg>u{text-decoration:none;font-weight:500;opacity:.75}",
  ".kt2-seg[data-massgeblich]{font-weight:800;color:var(--st-ok)}",
  ".kt2-seg[data-massgeblich][data-stufe=toleranz]{color:var(--st-warn)}",
  ".kt2-seg[data-massgeblich][data-stufe=ueber]{color:var(--st-gefahr)}",
  ".kt2-seg[data-massgeblich][data-stufe=toleranz]{background:var(--st-warn-fl)}",
  ".kt2-seg[data-massgeblich][data-stufe=ueber]{background:var(--st-gefahr-fl)}",
  ".kt2-summen{display:grid;gap:var(--sp-2);padding:var(--sp-2);border:1px solid var(--linie-weich);border-radius:var(--r-m);background:var(--flaeche-tief)}",
  ".kt2-zeile{display:grid;gap:3px;color:var(--st-ok)}",
  ".kt2-zeile[data-stufe=toleranz]{color:var(--st-warn)}",
  ".kt2-zeile[data-stufe=ueber]{color:var(--st-gefahr)}",
  ".kt2-zeile:not([data-massgeblich]){color:var(--tx-muted)}",
  ".kt2-kopf{display:flex;justify-content:space-between;gap:var(--sp-2);font-size:var(--fs-sm);font-variant-numeric:tabular-nums;color:var(--tx-body)}",
  ".kt2-kopf>span{font-weight:700}",
  ".kt2-balken{display:block;height:6px;border-radius:var(--r-voll);background:var(--linie-weich);overflow:hidden}",
  ".kt2-balken>span{display:block;height:100%;border-radius:var(--r-voll);background:currentColor}",
  ".kt2-rolle{font-size:var(--fs-3xs);text-transform:uppercase;letter-spacing:.4px;color:var(--tx-muted)}",
  ".kt2-zeile[data-massgeblich] .kt2-rolle{font-weight:800;color:inherit}",
  ".kt2-grund{margin:0;padding:var(--sp-1) var(--sp-2);border-left:3px solid var(--st-gefahr);background:var(--st-gefahr-fl);border-radius:var(--r-s);font-size:var(--fs-sm);font-weight:600}",
].join("\n");

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = PLANUNG_NACH_VERTRAG_CSS;
  doc.head.appendChild(st);
  return true;
}
