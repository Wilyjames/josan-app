// ZWILLING NACH PLANSPIEL 1223 · Z3 : la feuille unique des « Entscheidungen » (préfixe zne-). Seulement les jetons de l'app (clair et sombre), rem, 1px pour les filets.
export const ZNE_CSS = `
.zne{display:flex;flex-direction:column;gap:1.25rem;min-width:0;color:var(--tinte);font-size:var(--fs-md);line-height:1.4;font-variant-numeric:tabular-nums}
.zne *,.zne *::before{box-sizing:border-box}
.zne :is(h2,h3,h4,p,ol,ul,dl,dd){margin:0;padding:0;list-style:none}
.zne-teil{display:flex;flex-direction:column;gap:.625rem;min-width:0}
.zne-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 .75rem;min-width:0}
.zne-kopf h2{font-size:var(--fs-2xl);font-weight:750;line-height:1.2;letter-spacing:-.01em}
.zne-kopf span{flex:0 1 auto;min-width:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-liste{display:flex;flex-direction:column;gap:.625rem;min-width:0}
.zne-fall{min-width:0;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);overflow-wrap:anywhere}
.zne-fall[data-dringend]{border-color:color-mix(in srgb,var(--st-gefahr) 45%,var(--linie))}
.zne-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.125rem .75rem;align-items:center;width:100%;min-height:2.75rem;padding:.75rem .875rem;border:0;border-radius:.875rem;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}
.zne-zeile>*{grid-column:1}
.zne-zeile>.zne-pfeil{grid-column:2;grid-row:1/span 4;width:.625rem;height:.625rem;border:solid var(--tx-muted);border-width:0 .125rem .125rem 0;transform:rotate(45deg)}
.zne-zeile[aria-expanded=true]>.zne-pfeil{transform:rotate(225deg)}
.zne-oben{display:flex;flex-wrap:wrap;gap:.125rem .75rem;font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-bis{display:inline-flex;align-items:center;gap:.375rem;font-weight:700;color:var(--tinte)}
.zne-bis::before{content:"";width:.5rem;height:.5rem;border-radius:50%;background:var(--st-warn)}
[data-dringend] .zne-bis{color:var(--st-gefahr)}
[data-dringend] .zne-bis::before{border-radius:.125rem;background:var(--st-gefahr)}
.zne-titel{font-size:var(--fs-lg);font-weight:700;line-height:1.3}
.zne-kurz{font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-innen{display:flex;flex-direction:column;gap:.625rem;padding:0 .875rem .875rem}
.zne-innen>.zne-knopf{align-self:stretch}
.zne-satz{color:var(--tx-body)}
.zne-weg{display:flex;flex-direction:column;gap:.5rem;min-width:0;padding:.75rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--grund)}
.zne-weg[data-erst]{border-color:var(--akzent)}
.zne .zne-vorschlag{display:flex;flex-direction:column;gap:.125rem;padding:.625rem .75rem;border-radius:.75rem;background:var(--grund)}
.zne-vorschlag small{font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-vorschlag span{color:var(--st-ok);font-weight:650}
.zne-vorschlag span[data-huerde]{color:var(--tinte)}
.zne-vorschlag span[data-nicht]{color:var(--tx-muted)}
.zne-vorschlag em{font-style:normal;font-size:var(--fs-sm);color:var(--st-warn)}
.zne-weg-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.125rem .75rem}
.zne-weg-kopf h4{font-size:var(--fs-md);font-weight:700;line-height:1.3}
.zne-weg-kopf b{color:var(--st-ok)}
.zne-weg-kopf b[data-huerde]{color:var(--tinte)}
.zne-weg-kopf b[data-nicht]{color:var(--tx-muted);font-weight:600}
.zne-werte{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:.125rem .75rem;font-size:var(--fs-sm);line-height:1.35}
.zne-werte dt{color:var(--tx-muted)}
.zne-werte dd[data-nicht]{color:var(--tx-muted);font-style:italic}
.zne-werte dd[data-zu]{color:var(--st-warn);font-weight:650}
.zne-werte small{display:block;font-size:inherit;color:var(--st-warn)}
.zne-werte small[data-ruhig]{color:var(--tx-muted)}
.zne-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:650;line-height:1.2;text-align:center;cursor:pointer}
.zne-knopf[data-art=prim]{border-color:var(--akzent);background:var(--akzent);color:var(--auf-akzent)}
.zne-knopf[data-art=text]{align-self:flex-start;border-color:transparent;background:transparent;color:var(--akzent-tx);padding-inline:0}
.zne :is(.zne-knopf,.zne-zeile,summary):focus-visible{outline:.125rem solid var(--fokus);outline-offset:.125rem}
.zne-klappen{display:flex;flex-wrap:wrap;gap:0 1.5rem}
.zne-klappen>details{min-width:0}
.zne-klappen>details[open]{flex:1 0 100%}
.zne-mehr>summary{display:flex;align-items:center;min-height:2.75rem;color:var(--akzent-tx);font-weight:650;cursor:pointer}
.zne-mehr>:not(summary)+*{margin-top:.5rem}
.zne-mehr>.zne-knopf{display:flex;width:100%}
.zne-mehr li+li{margin-top:.375rem}
.zne-reihen{border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);min-width:0}
.zne-reihe{padding:.75rem .875rem;overflow-wrap:anywhere}
.zne-reihe+.zne-reihe{border-top:1px solid var(--linie-weich)}
.zne-reihe time{display:block;font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-reihe b{display:block;font-weight:650}
.zne-reihe small{display:block;font-size:var(--fs-sm);color:var(--tx-body)}
.zne .zne-ruhe{padding:.875rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);color:var(--tx-body)}
.zne .zne-nicht{padding:.625rem .875rem;border:1px dashed var(--st-warn);border-radius:.875rem;color:var(--tx-body);font-size:var(--fs-sm)}
@media (min-width:45rem){.zne-innen .zne-knopf:not([data-art=text]){align-self:flex-start;min-width:14rem}.zne-mehr>.zne-knopf{width:fit-content}}
@media (min-width:75rem){.zne{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start;gap:1.5rem}}
`;
export function stilSetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || doc.getElementById("zne-stil")) return;
  const s = doc.createElement("style"); s.id = "zne-stil"; s.textContent = ZNE_CSS; doc.head.appendChild(s);
}
