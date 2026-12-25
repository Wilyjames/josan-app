// ============================================================
//  EIN GEDÄCHTNIS · la feuille de la page « Das habe ich gelernt » (ZWILLING-SMART-4, T6 lot 7, 24.12.2026). PUR.
//  Tailles en rem (1px pour les traits seulement).
// ============================================================
export const GL_CSS = ".gl .gl-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1rem}.gl .gl-kopf h3{margin:0;font-size:var(--fs-lg,1.25rem);line-height:1.25}"
  + ".gl .gl-zahl{flex:none;display:inline-grid;place-items:center;min-width:3rem;height:3rem;padding:0 .75rem;border-radius:1.5rem;background:color-mix(in oklab,var(--akzent) 18%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-xl,1.5rem);font-weight:750;font-variant-numeric:tabular-nums}"
  + ".gl .gl-kopf>div{display:flex;flex-direction:column;min-width:0;flex:1 1 14rem}.gl .gl-kopf p{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}"
  + ".gl .gl-fehlt{margin:0;font-size:var(--fs-sm);color:var(--st-warn)}"
  + ".gl .gl-gruppe{display:flex;flex-direction:column;gap:0;padding-top:.75rem;border-top:1px solid var(--linie-weich)}"
  + ".gl .gl-gruppe>h4{display:flex;align-items:baseline;justify-content:space-between;gap:.75rem;margin:0 0 .25rem;font-size:var(--fs-sm);font-weight:700;color:var(--tx-muted);letter-spacing:.01em}.gl .gl-gruppe>h4 span{font-variant-numeric:tabular-nums;font-weight:600}"
  + ".gl .gl-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:.25rem .75rem;padding:.625rem 0;border-top:1px solid var(--linie-weich)}.gl .gl-gruppe>h4+.gl-zeile{border-top:0}"
  + ".gl .gl-text{display:flex;flex-direction:column;gap:.125rem;min-width:0}.gl .gl-text b{font-size:var(--fs-md);font-weight:600;line-height:1.4;overflow-wrap:anywhere}.gl .gl-text small{font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.4;overflow-wrap:anywhere}"
  + ".gl .gl-zeile[data-zaehlt=nein] .gl-text b{color:var(--tx-muted);font-weight:500}"
  + ".gl .gl-zeile .v2e-knopf{min-height:2.75rem}"
  + ".gl .gl-korr{grid-column:1/-1;display:flex;flex-direction:column;gap:.5rem;padding:.75rem;border:1px solid var(--akzent-tx);border-radius:.75rem;background:var(--flaeche)}.gl .gl-korr p{margin:0;font-size:var(--fs-sm)}"
  + ".gl .gl-korr label{display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-xs);color:var(--tx-muted)}"
  + ".gl .gl-korr input{min-height:2.75rem;padding:0 .75rem;border:1px solid var(--linie);border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);max-width:28rem}"
  + ".gl .gl-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}.gl .gl-fehler{color:var(--st-gefahr);font-size:var(--fs-sm);font-weight:600;margin:0}.gl .gl-ok{color:var(--st-ok);font-size:var(--fs-sm);font-weight:600;margin:0}"
  + ".gl .gl-frage{align-items:center;justify-content:flex-end}.gl .gl-frage>span{font-size:var(--fs-sm);font-weight:600}"
  + ".gl details>summary{font-size:var(--fs-sm);font-weight:600;min-height:2.75rem;display:flex;align-items:center}"
  + "@container v2e (max-width:34rem){.gl .gl-zeile{grid-template-columns:minmax(0,1fr)}.gl .gl-zeile>.v2e-knopf{justify-self:start}.gl .gl-frage{justify-content:flex-start}.gl .gl-frage>span{flex-basis:100%}.gl .gl-zeile>span:empty{display:none}}"
  + ".gl .gl-leer{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}";

/** Les groupes dans l'ordre de la liste : [{ quelle, titel, zahl, offen: [...], zu: [...] }] ; une source lue sans ligne reste, avec « noch nichts ». */
export function gruppenAus(g, QUELLEN) {
  if (!g) return [];
  return g.gelesen.map((q) => {
    const l = g.eintraege.filter((e) => e.quelle === q);
    return { quelle: q, titel: QUELLEN[q] || q, zahl: g.jeQuelle[q] || 0, offen: l.filter((e) => e.zaehlt), zu: l.filter((e) => !e.zaehlt) };
  });
}
export const KORR_WORT = { lehre_schliessen: "Stimmt nicht mehr", lehre_oeffnen: "Gilt wieder", wily_zuruecksetzen: "Zurücksetzen", knoepfe_vergessen: "Vergessen" };
export const KORR_JA = { lehre_schliessen: "Lehre schließen", lehre_oeffnen: "Lehre wieder öffnen", wily_zuruecksetzen: "Ja, zurücksetzen", knoepfe_vergessen: "Ja, vergessen" };
export const KORR_SATZ = { lehre_schliessen: "Die Lehre wird geschlossen und nicht mehr vorgeschlagen. Sie bleibt mit ihrem Grund lesbar.", lehre_oeffnen: "Die Lehre gilt wieder und wird wieder vorgeschlagen.", wily_zuruecksetzen: "Wily zeigt diese Beispiele wieder wie vorher.", knoepfe_vergessen: "Die Lösungen stehen wieder in der Reihenfolge vom Anfang." };
