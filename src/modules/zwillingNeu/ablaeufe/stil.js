// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : la feuille unique de l'écran « Abläufe » (préfixe abn-). Mêmes cartes, titres et mesures que
// « Mein digitaler Zwilling » (Z1). Seulement les jetons de l'app (clair et sombre), rem, 1px pour les filets.
export const ABN_CSS = `
.abn{display:flex;flex-direction:column;gap:1rem;min-width:0;color:var(--tinte);font-size:var(--fs-md);line-height:1.4;font-variant-numeric:tabular-nums}
.abn *,.abn *::before{box-sizing:border-box}
.abn h2,.abn h3,.abn h4,.abn p,.abn ol,.abn ul{margin:0;padding:0;list-style:none}
.abn h2{font-size:var(--fs-2xl);font-weight:750;line-height:1.2;letter-spacing:-.01em;overflow-wrap:anywhere}
.abn h3{font-size:var(--fs-lg);font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.abn-wahl{display:flex;gap:.25rem;padding:.25rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--linie-weich)}
.abn-wahl button{white-space:nowrap;flex:1 1 0;min-width:0;min-height:2.75rem;padding:.25rem;border:0;border-radius:.625rem;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:650;line-height:1.15;cursor:pointer}
.abn-wahl button[aria-pressed=true]{background:var(--flaeche);color:var(--tinte);font-weight:750;box-shadow:var(--sh-1)}
.abn-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:.625rem;min-width:0}
.abn-karte{display:flex;flex-direction:column;gap:.375rem;width:100%;min-width:0;padding:.75rem .875rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:inherit;font:inherit;text-align:start}
button.abn-karte{cursor:pointer}
.abn-oben{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.25rem .75rem;font-size:var(--fs-sm);color:var(--tx-muted)}
.abn-stand{display:inline-flex;align-items:center;gap:.375rem;font-weight:700;color:var(--tinte)}
.abn-stand::before{content:"";width:.5rem;height:.5rem;border-radius:50%;background:var(--st-ok)}
.abn-stand[data-z=orange]::before{border-radius:.125rem;background:var(--st-warn)}
.abn-stand[data-z=rot]{color:var(--st-gefahr)}
.abn-stand[data-z=rot]::before{border-radius:.125rem;transform:rotate(45deg);background:var(--st-gefahr)}
.abn-name{font-size:var(--fs-lg);font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.abn-klein{font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
.abn-satz{color:var(--tx-body);overflow-wrap:anywhere}
.abn-satz b{color:var(--tinte);font-weight:650}
.abn-weg{display:flex;gap:.1875rem;height:.375rem}
.abn-weg i{flex:1 1 0;border-radius:1rem;background:var(--linie-stark,var(--linie))}
.abn-weg i[data-s=fertig]{background:var(--st-ok)}
.abn-weg i[data-s=jetzt]{background:var(--tinte)}
.abn .abn-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:650;line-height:1.2;text-align:center;cursor:pointer}
.abn .abn-knopf[data-art=prim]{border-color:var(--akzent);background:var(--akzent);color:var(--auf-akzent)}
.abn .abn-knopf[data-art=text]{align-self:flex-start;border-color:transparent;background:transparent;color:var(--akzent-tx);padding-inline:0}
.abn button:focus-visible,.abn input:focus-visible,.abn textarea:focus-visible{outline:.125rem solid var(--fokus);outline-offset:.125rem}
.abn-knopf:disabled{opacity:.55;cursor:default}
.abn-reihe{display:flex;flex-wrap:wrap;gap:.5rem}
.abn-schritte{display:flex;flex-direction:column;min-width:0}
.abn-schritt{position:relative;display:grid;grid-template-columns:1.75rem minmax(0,1fr);column-gap:.75rem;padding-bottom:1rem}
.abn-schritt:last-child{padding-bottom:0}
.abn-schritt:not(:last-child)::before{content:"";position:absolute;left:.8125rem;top:1.75rem;bottom:0;width:.125rem;background:var(--linie-stark,var(--linie))}
.abn-schritt[data-s=fertig]:not(:last-child)::before{background:var(--st-ok)}
.abn-nr{display:grid;place-items:center;width:1.75rem;height:1.75rem;border:1px solid var(--linie-stark,var(--linie));border-radius:50%;background:var(--flaeche);font-size:var(--fs-sm);font-weight:700}
.abn-schritt[data-s=fertig] .abn-nr{border-color:var(--st-ok);background:var(--st-ok-fl);color:var(--st-ok)}
.abn-schritt[data-s=jetzt] .abn-nr{border-color:var(--tinte);background:var(--tinte);color:var(--flaeche)}
.abn-schritt b{display:block;font-weight:600;line-height:1.35;padding-top:.1875rem;overflow-wrap:anywhere}
.abn-schritt[data-s=jetzt] b{font-weight:750}
.abn-schritt[data-s=storniert] b{text-decoration:line-through;color:var(--tx-muted)}
.abn-feld{width:100%;min-height:2.75rem;padding:.5rem .75rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit}
.abn-ruhe{padding:.875rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tx-body)}
.abn-nicht{padding:.625rem .875rem;border:1px dashed var(--st-warn);border-radius:.875rem;color:var(--tx-body);font-size:var(--fs-sm)}
.abn-meldung{padding:.625rem .875rem;border-radius:.875rem;background:var(--st-ok-fl)}
.abn-meldung[data-fehler]{background:var(--st-gefahr-fl)}
@media (min-width:45rem){.abn-wahl{align-self:flex-start;min-width:26rem}.abn-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:75rem){.abn-liste{grid-template-columns:repeat(3,minmax(0,1fr))}.abn-zwei{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:1rem;align-items:start}}
.abn-zwei{gap:1rem}
@media (max-width:74.99rem){.abn-zwei{display:flex;flex-direction:column}}
`;
export function stilSetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || doc.getElementById("abn-stil")) return;
  const s = doc.createElement("style"); s.id = "abn-stil"; s.textContent = ABN_CSS; doc.head.appendChild(s);
}
