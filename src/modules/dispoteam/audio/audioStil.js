// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHTEN, LE STYLE (dans le module).
//  Mêmes règles que styles/dispoTeam.js : UNIQUEMENT des jetons (var(--…),
//  color-mix), aucun hex, aucun rgba, aucune position fixe, aucun z-index.
//  `audioStilEinhaengen()` pose la feuille une seule fois dans <head>.
// ============================================================
export const AUDIO_CSS = `
.dta-ic{flex:0 0 auto;display:block}
.dta-knopf{min-height:0;display:inline-grid;place-items:center;flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);cursor:pointer;padding:0}
.dta-knopf:hover{background:var(--flaeche-hoch)}
.dta-knopf:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.dta-knopf[disabled]{opacity:.5;cursor:default}
.dta-knopf.dta-haupt{background:var(--akzent);color:var(--akzent-tinte);border-color:var(--akzent)}
.dta-knopf.dta-gefahr{color:var(--st-gefahr)}
.dta-mikro[aria-pressed="true"][disabled]{opacity:1}
.dta-mikro[aria-pressed="true"]{background:var(--st-gefahr);color:var(--flaeche);border-color:var(--st-gefahr)}
.dta-leiste{display:flex;align-items:center;gap:8px;min-width:0;padding:6px 8px;border:1px solid var(--linie);border-radius:24px;background:var(--flaeche-tief);box-sizing:border-box;width:100%;max-width:560px}
.dta-zeit{font-variant-numeric:tabular-nums;font-size:var(--fs-sm);color:var(--tinte);min-width:3.2em}
.dta-punkt{width:10px;height:10px;border-radius:50%;background:var(--st-gefahr);flex:0 0 auto;animation:dta-puls 1.2s ease-in-out infinite}
@keyframes dta-puls{50%{opacity:.35}}
.dta-pegel{display:flex;align-items:center;gap:2px;height:24px;flex:1 1 auto;min-width:40px;overflow:hidden}
.dta-pegel i{display:block;width:3px;border-radius:2px;background:var(--akzent);min-height:3px;transition:height .1s linear}
.dta-status{flex:1 1 auto;min-width:0;font-size:var(--fs-sm);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dta-hinweis{font-size:var(--fs-xs);color:var(--tx-muted);white-space:nowrap}
@media(max-width:480px){.dta-leiste{gap:4px;padding:4px 6px}.dta-leiste .dta-pegel{min-width:24px}}
.dta-fehler{font-size:var(--fs-sm);color:var(--st-gefahr);background:var(--st-gefahr-fl);border-radius:12px;padding:8px 12px;max-width:42em}
.dta-vorhoeren{flex:1 1 0;width:100%;min-width:0;height:32px}
/* — Bulle — */
.dta-blase{display:flex;align-items:center;gap:8px;min-width:0;width:100%;max-width:340px;padding:6px 10px 6px 6px;border-radius:16px;background:color-mix(in srgb,var(--akzent) 10%,var(--flaeche));border:1px solid var(--linie);box-sizing:border-box;color:var(--tinte)}
.dta-blase[data-zustand="fehlt"]{color:var(--tx-muted)}
.dta-blase[data-zustand="fehlt"] .dta-knopf.dta-haupt{background:var(--flaeche);color:var(--st-gefahr);border-color:var(--linie);opacity:1}
.dta-welle{position:relative;display:flex;align-items:center;gap:2px;flex:1 1 auto;min-width:0;height:32px;cursor:pointer;background:none;border:0;padding:0}
.dta-welle:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:4px}
.dta-welle i{display:block;flex:1 1 0;max-width:4px;min-width:2px;border-radius:2px;background:color-mix(in srgb,var(--tinte) 28%,transparent);min-height:3px}
.dta-welle i.dta-gespielt{background:var(--akzent)}
.dta-meta{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex:0 0 auto}
.dta-dauer{font-variant-numeric:tabular-nums;font-size:var(--fs-xs);color:var(--tx-muted)}
.dta-tempo{min-height:0;height:auto;line-height:1.4;font-size:var(--fs-xs);font-weight:700;border:1px solid var(--linie);border-radius:8px;background:var(--flaeche);color:var(--tinte);padding:1px 6px;cursor:pointer;min-width:3.2em}
.dta-tempo:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
`;

export function audioStilEinhaengen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || doc.getElementById("dta-audio-css")) return;
  const s = doc.createElement("style"); s.id = "dta-audio-css"; s.textContent = AUDIO_CSS; doc.head.appendChild(s);
}
