// ZWILLING NACH PLANSPIEL 1223 · Z1-MEIN : la feuille unique de « Mein digitaler Zwilling » (préfixe mzn-), pour la page, la carte du
// Tagesbericht et la page du Mitarbeiter. Seulement les jetons de l'app (clair et sombre), mesures en rem, 1px pour les filets.
export const MZN_CSS = `
.mzn{display:flex;flex-direction:column;gap:1.25rem;min-width:0;color:var(--tinte);font-size:var(--fs-md);line-height:1.4;font-variant-numeric:tabular-nums}
.mzn *,.mzn *::before{box-sizing:border-box}
.mzn h2,.mzn h3,.mzn p,.mzn ol,.mzn ul{margin:0;padding:0;list-style:none}
.mzn-teil{display:flex;flex-direction:column;gap:.625rem;min-width:0}
.mzn-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:.75rem;min-width:0}
.mzn-kopf h2{font-size:var(--fs-2xl);font-weight:750;line-height:1.2;letter-spacing:-.01em}
.mzn-kopf h3{font-size:var(--fs-lg);font-weight:700;line-height:1.25}
.mzn-kopf span{flex:none;font-size:var(--fs-sm);color:var(--tx-muted)}
.mzn-liste{display:flex;flex-direction:column;gap:.625rem;min-width:0}
.mzn-fall{display:grid;grid-template-columns:minmax(0,1fr);gap:.375rem;min-width:0;padding:.75rem .875rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche)}
.mzn-fall[data-dringend]{border-color:color-mix(in srgb,var(--st-gefahr) 45%,var(--linie))}
.mzn-oben{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.25rem .75rem;font-size:var(--fs-sm);color:var(--tx-muted)}
.mzn-bis{display:inline-flex;align-items:center;gap:.375rem;font-weight:700;color:var(--tinte)}
.mzn-bis::before{content:"";width:.5rem;height:.5rem;border-radius:50%;background:var(--st-warn)}
[data-dringend] .mzn-bis{color:var(--st-gefahr)}
[data-dringend] .mzn-bis::before{border-radius:.125rem;background:var(--st-gefahr)}
.mzn-was{font-size:var(--fs-lg);font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.mzn-satz{color:var(--tx-body);overflow-wrap:anywhere}
.mzn-ort{display:flex;flex-wrap:wrap;column-gap:.75rem}
.mzn-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:650;line-height:1.2;text-align:center;cursor:pointer}
.mzn-knopf[data-art=prim]{border-color:var(--akzent);background:var(--akzent);color:var(--auf-akzent)}
.mzn-knopf[data-art=text]{border-color:transparent;background:transparent;color:var(--akzent-tx);justify-content:flex-start;padding-inline:0}
.mzn-knopf:focus-visible{outline:.125rem solid var(--fokus);outline-offset:.125rem}
.mzn-knopf:disabled{opacity:.55;cursor:default}
.mzn-fall .mzn-knopf{margin-top:.25rem}
.mzn-reihen{border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);min-width:0}
.mzn-reihe{display:grid;grid-template-columns:3.25rem minmax(0,1fr) auto;align-items:center;gap:.25rem .625rem;min-width:0;padding:.625rem .875rem}
.mzn-reihe+.mzn-reihe{border-top:1px solid var(--linie-weich)}
.mzn-reihe time{align-self:start;font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted);padding-top:.0625rem}
.mzn-reihe[data-ohne-zeit]{grid-template-columns:minmax(0,1fr) auto}
.mzn-reihe b{display:block;font-weight:650;overflow-wrap:anywhere}
.mzn-reihe small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
.mzn-reihe .mzn-knopf{padding-inline:.75rem;font-size:var(--fs-sm)}
.mzn-ruhe{padding:.875rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tx-body)}
.mzn-ruhe b{display:block;color:var(--tinte)}
.mzn-nicht{padding:.625rem .875rem;border:1px dashed var(--st-warn);border-radius:.875rem;color:var(--tx-body);font-size:var(--fs-sm)}
.mzn-meldung{padding:.625rem .875rem;border-radius:.875rem;background:var(--st-ok-fl);color:var(--tinte)}
.mzn-meldung[data-fehler]{background:var(--st-gefahr-fl)}
@media (max-width:29.99rem){.mzn-reihe[data-knopf]:not([data-ohne-zeit]){grid-template-columns:3.25rem minmax(0,1fr)}.mzn-reihe[data-knopf]:not([data-ohne-zeit]) .mzn-knopf{grid-column:2;justify-self:start}}
@media (min-width:45rem){.mzn-fall{grid-template-columns:minmax(0,1fr) auto;column-gap:1.25rem}.mzn-fall>*{grid-column:1}.mzn-fall .mzn-knopf{grid-column:2;grid-row:1/span 4;align-self:center;margin:0;min-width:11rem}}
@media (min-width:75rem){.mzn[data-seite]{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start;gap:1.5rem}.mzn[data-seite]>.mzn-spalte{display:flex;flex-direction:column;gap:1.5rem;min-width:0}}
@media (max-width:74.99rem){.mzn-spalte{display:contents}}
`;
export function stilSetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || doc.getElementById("mzn-stil")) return;
  const s = doc.createElement("style"); s.id = "mzn-stil"; s.textContent = MZN_CSS; doc.head.appendChild(s);
}
