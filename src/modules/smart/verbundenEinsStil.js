// S4-VERBUNDEN · 23.12.2026 — LA feuille du volet « Verbunden » neuf (`vbe-`), en jetons de l'app : clair et sombre suivent.
// Une chaîne dans <style>, pas un .css de plus dans dist (MAX_ASSETS). Aucun px, sauf le trait de 1px.
export const VERBUNDEN_EINS_CSS = `
.vbe{display:grid;align-content:start;gap:var(--sp-3);container-type:inline-size;color:var(--tinte);font-size:var(--fs-sm);font-weight:400;text-align:left;min-width:0;max-width:64rem}
td>.vbe{position:sticky;left:var(--sp-3)}
.vbe-leiste{display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;align-content:start;align-items:start;gap:var(--sp-3);width:100%;flex:1 1 100%;grid-column:1/-1;margin-top:var(--sp-2)}
.vbe-leiste>.vbe,.vbe-leiste>p{width:100%}
.vbe-kurz{white-space:nowrap}
.vbe-stand{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);margin:0;color:var(--tx-muted)}
.vbe-stand b{color:var(--tinte);font-variant-numeric:tabular-nums}
.vbe-klaeren{min-height:var(--tap);padding:0 var(--sp-3);border:0;border-radius:var(--r-m);background:var(--st-gefahr-fl);color:var(--st-gefahr);font:inherit;font-weight:600;cursor:pointer}
.vbe-gruppen{display:grid;gap:var(--sp-4);align-items:start}
@container (min-width:44rem){.vbe-gruppen{grid-template-columns:repeat(2,minmax(0,1fr))}}
.vbe-gruppe{min-width:0}
.vbe-gruppe h5{margin:0 0 var(--sp-1);font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.vbe-gruppe ul{list-style:none;margin:0;padding:0;border-top:1px solid var(--linie-weich)}
.vbe-gruppe li{border-bottom:1px solid var(--linie-weich)}
.vbe-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 var(--sp-3);align-items:center;width:100%;min-height:var(--tap);padding:var(--sp-2) 0;border:0;background:none;color:inherit;font:inherit;text-align:left}
button.vbe-zeile{cursor:pointer}
button.vbe-zeile:hover{background:var(--akzent-weich)}
.vbe-zeile:focus-visible,.vbe-klaeren:focus-visible{outline:.125rem solid var(--akzent);outline-offset:.125rem}
.vbe-haupt{min-width:0;overflow-wrap:anywhere;font-weight:600}
.vbe-neben{display:block;font-weight:400;color:var(--tx-muted);font-size:var(--fs-xs)}
.vbe-text{color:var(--tx-muted);font-weight:400}
.vbe-rot{color:var(--st-gefahr);font-weight:600}
.vbe-gelb{color:var(--st-warn);font-weight:600}
.vbe-ok{color:var(--st-ok);font-weight:600}
.vbe-rechts{display:flex;align-items:center;gap:var(--sp-2);color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.vbe-pfeil{color:var(--akzent-tx)}
.vbe-still{margin:0;color:var(--tx-muted);font-size:var(--fs-xs);line-height:1.5}
.vbe-schirm{margin:0 auto;padding:var(--sp-3);gap:var(--sp-4)}
.vbe-kopf{display:grid;gap:var(--sp-1);justify-items:start}
.vbe-gross{margin:0;font-size:var(--fs-md);color:var(--tx-muted)}
.vbe-gross b{font-size:var(--fs-3xl,2rem);color:var(--tinte);font-variant-numeric:tabular-nums}
.vbe-zahl{font-size:var(--fs-md)}
.vbe-still button{min-height:var(--tap);border:0;background:none;color:var(--akzent-tx);font:inherit;font-weight:600;cursor:pointer;padding:0 var(--sp-2)}
`;
const ID = "verbunden-eins-1223";
export function verbundenEinsStil(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || typeof doc.getElementById !== "function" || doc.getElementById(ID)) return;
  const st = doc.createElement("style"); st.id = ID; st.textContent = VERBUNDEN_EINS_CSS; doc.head.appendChild(st);
}
