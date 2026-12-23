// Z2-STEUERUNG : la feuille unique de « Zwilling-Steuerung » (préfixe zst-). Seulement les jetons de l'app (clair et sombre), mesures en rem, 1px pour les filets.
export const ZST_CSS = `
.zst{display:flex;flex-direction:column;gap:1.25rem;min-width:0;max-width:80rem;margin:0 auto;color:var(--tinte);font-size:var(--fs-md);line-height:1.4;font-variant-numeric:tabular-nums}
.zst *,.zst *::before{box-sizing:border-box}
:where(.zst) :is(h2,h3,h4,p,ul,fieldset){margin:0;padding:0;list-style:none;min-width:0}
.zst fieldset{border:0}
.zst-teil{display:flex;flex-direction:column;gap:.625rem;min-width:0}
.zst-teil>h2{font-size:var(--fs-lg);font-weight:700;line-height:1.25}
.zst-lage{display:grid;grid-template-columns:minmax(0,1fr);gap:.625rem;padding:.875rem;border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche)}
.zst-lage[data-steht]{border-color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.zst-lage h2{font-size:var(--fs-xl);font-weight:750;line-height:1.2}
.zst-lage p{color:var(--tx-body)}
.zst-paar{display:flex;flex-wrap:wrap;gap:.5rem;min-width:0}
.zst-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:650;line-height:1.2;text-align:center;cursor:pointer}
.zst-knopf[data-art=prim]{border-color:var(--akzent);background:var(--akzent);color:var(--auf-akzent)}
.zst-knopf[data-art=stopp]{border-color:var(--st-gefahr);color:var(--st-gefahr)}
.zst-knopf[data-art=stoppja]{border-color:var(--st-gefahr);background:var(--st-gefahr);color:var(--flaeche)}
.zst-knopf[data-art=text]{border-color:transparent;background:transparent;color:var(--akzent-tx);padding-inline:0;align-self:flex-start;text-align:left}
.zst-knopf:disabled{opacity:.55;cursor:default}
.zst-knopf:focus-visible,.zst-zeile:focus-visible,.zst-eingabe:focus-visible,.zst-wahl input:focus-visible+span{outline:.125rem solid var(--fokus);outline-offset:.125rem}
.zst-karte{border:1px solid var(--linie);border-radius:.875rem;background:var(--flaeche);min-width:0;overflow:hidden}
.zst-karte>li+li{border-top:1px solid var(--linie-weich)}
.zst-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.125rem .75rem;width:100%;min-height:3.75rem;padding:.625rem .875rem;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.zst-zeile b{font-weight:650;overflow-wrap:anywhere}
.zst-zeile small{grid-column:1;font-size:var(--fs-sm);color:var(--tx-body);overflow-wrap:anywhere}
.zst-zeile[data-steht] small{color:var(--st-gefahr);font-weight:650}
.zst-mass{grid-row:1/span 2;grid-column:2;display:flex;align-items:flex-end;gap:.1875rem}
.zst-mass i{width:.375rem;border-radius:.125rem;background:var(--linie)}
.zst-mass i:nth-child(1){height:.5rem}.zst-mass i:nth-child(2){height:.75rem}.zst-mass i:nth-child(3){height:1rem}.zst-mass i:nth-child(4){height:1.25rem}
.zst-mass i[data-an]{background:var(--akzent)}
.zst-auf{display:flex;flex-direction:column;gap:.75rem;padding:.25rem .875rem .875rem}
.zst-wahl{display:flex;flex-direction:column;gap:.375rem}
.zst .zst-wahl label{display:block;width:100%;margin:0;cursor:pointer}
.zst-wahl input{position:absolute;opacity:0;width:1px;height:1px}
.zst-wahl span{display:flex;width:100%;align-items:center;justify-content:space-between;gap:.75rem;min-height:2.75rem;padding:.5rem .75rem;border:1px solid var(--linie);border-radius:.625rem}
.zst-wahl em{flex:none;font-style:normal;font-size:var(--fs-sm);color:var(--tx-muted)}
.zst-wahl input:checked+span{border-color:var(--akzent);background:var(--akzent-weich);font-weight:650}
.zst-wahl input:disabled+span{color:var(--tx-muted);cursor:default}
.zst-folge{display:flex;flex-direction:column;gap:.25rem;padding:.75rem;border-radius:.625rem;background:var(--grund);border:1px solid var(--linie-weich);color:var(--tx-body)}
.zst-folge>:first-child{color:var(--tinte);font-weight:700}
.zst-folge small,.zst-leise{font-size:var(--fs-sm);color:var(--tx-muted)}
.zst-eingabe{width:100%;min-height:2.75rem;padding:.5rem .75rem;border:1px solid var(--linie-stark,var(--linie));border-radius:.625rem;background:var(--flaeche);color:var(--tinte);font:inherit}
.zst-feld{display:flex;flex-direction:column;gap:.25rem;font-size:var(--fs-sm);color:var(--tx-body)}
.zst-innen{border:1px solid var(--linie-weich);border-radius:.625rem;overflow:hidden}
.zst-innen>li+li{border-top:1px solid var(--linie-weich)}
.zst-reihe{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.25rem .75rem;padding:.625rem .875rem}
.zst-reihe b{display:block;font-weight:650;overflow-wrap:anywhere}
.zst-reihe small{display:block;font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
.zst-reihe .zst-knopf{padding-inline:.75rem;font-size:var(--fs-sm)}
.zst-meldung{padding:.625rem .875rem;border-radius:.875rem;background:var(--st-ok-fl);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.25rem .75rem}
.zst-meldung[data-fehler]{background:var(--st-gefahr-fl)}
.zst-nicht{padding:.625rem .875rem;border:1px dashed var(--st-warn);border-radius:.875rem;color:var(--tx-body);font-size:var(--fs-sm)}
@media (min-width:45rem){.zst-lage{grid-template-columns:minmax(0,1fr) auto;align-items:center}}
@media (min-width:75rem){.zst-raster{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start;gap:1.5rem}.zst-spalte{display:flex;flex-direction:column;gap:1.5rem;min-width:0}}
@media (max-width:74.99rem){.zst-raster{display:flex;flex-direction:column;gap:1.25rem}.zst-spalte{display:contents}}
`;
export function stilSetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || doc.getElementById("zst-stil")) return;
  const s = doc.createElement("style"); s.id = "zst-stil"; s.textContent = ZST_CSS; doc.head.appendChild(s);
}
