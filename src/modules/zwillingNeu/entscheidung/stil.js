// ZWILLING NACH PLANSPIEL 1223 · Z3 : la feuille unique des « Entscheidungen » (préfixe zne-). Seulement les jetons de l'app (clair et sombre), rem, 1px pour les filets.
export const ZNE_CSS = `
.zne{display:flex;flex-direction:column;gap:1.25rem;min-width:0;color:var(--tinte);font-size:var(--fs-md);line-height:1.4;font-variant-numeric:tabular-nums}
.zne *,.zne *::before{box-sizing:border-box}
.zne :is(h2,h3,h4,p,ol,ul,dl,dd){margin:0;padding:0;list-style:none}
.zne-teil{display:flex;flex-direction:column;gap:.625rem;min-width:0}
.zne-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 .75rem;min-width:0}
.zne-kopf h2{font-size:var(--fs-2xl);font-weight:750;line-height:1.2;letter-spacing:-.01em}
.zne-kopf span{flex:0 1 auto;min-width:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-liste{border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);min-width:0;overflow:hidden}
.zne-fall{position:relative;min-width:0;overflow-wrap:anywhere}
.zne-fall+.zne-fall{border-top:1px solid var(--linie-weich)}
.zne-fall::before{content:"";position:absolute;inset:0 auto 0 0;width:.25rem;background:var(--st-warn)}
.zne-fall[data-dringend]::before{background:var(--st-gefahr)}
/* une ligne par chose : 44 à 56 px, la chose puis le jour et le lieu ; ouverte, le titre se lit en entier */
.zne-zeile{display:flex;align-items:center;gap:.625rem;width:100%;min-height:3rem;padding:.375rem .625rem .375rem .875rem;border:0;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}
.zne-titel{flex:1 1 auto;min-width:0;font-size:var(--fs-md);font-weight:650;line-height:1.3}
.zne-was{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zne-titel>small{display:flex;gap:.25rem;min-width:0;font-size:var(--fs-sm);font-weight:450;color:var(--tx-muted);white-space:nowrap}
.zne-titel>small>b{flex:none;font-weight:600}.zne-titel>small>span{min-width:0;overflow:hidden;text-overflow:ellipsis}
@media (max-width:40rem){.zne-was{white-space:normal;overflow-wrap:break-word;hyphens:auto}.zne-titel>small{display:block;white-space:normal;overflow-wrap:break-word}.zne-titel>small>b{white-space:nowrap;margin-inline-end:.25rem}}
.zne-tun{flex:none;display:inline-flex;align-items:center;min-height:2.125rem;padding:.25rem .625rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.625rem;font-size:var(--fs-sm);font-weight:650}
.zne-hoer{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.zne-oben{display:flex;flex-wrap:wrap;gap:.125rem .75rem;font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-bis{display:inline-flex;align-items:center;gap:.375rem;font-weight:700;color:var(--tinte)}
.zne-bis::before{content:"";width:.5rem;height:.5rem;border-radius:50%;background:var(--st-warn)}
[data-dringend] .zne-bis{color:var(--st-gefahr)}
[data-dringend] .zne-bis::before{border-radius:.125rem;background:var(--st-gefahr)}
.zne-kurz{font-size:var(--fs-sm);color:var(--tx-muted)}
.zne-innen{display:flex;flex-direction:column;gap:.625rem;padding:.125rem .875rem .875rem}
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
.zne .zne-zeile:focus-visible{outline-offset:-.1875rem}
.zne-klappen{display:flex;flex-wrap:wrap;gap:0 1.5rem}
.zne-klappen>details{min-width:0}
.zne-klappen>details[open]{flex:1 0 100%}
.zne-bisher{margin-bottom:2rem}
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
.zne-unten>.zne-teil+.zne-teil,.zne-lohn-auf>*{margin-top:1.25rem}
@media (min-width:75rem){.zne{max-width:64rem}}
`;
export function stilSetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || doc.getElementById("zne-stil")) return;
  const s = doc.createElement("style"); s.id = "zne-stil"; s.textContent = ZNE_CSS; doc.head.appendChild(s);
}
