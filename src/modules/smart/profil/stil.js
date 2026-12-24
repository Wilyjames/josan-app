// `data-oben` : juste sous le salut, devant l'ordre de css:neu_unten_1221 ; pas chez la direction ni l'Administrator, où le
// Leitstand vient d'abord (ordre du Chef).
// S3-PROFILE (23.12.2026) — LA feuille de la carte « Dein Tag » (classes pt-*), posée une fois. Des jetons seulement, clair et sombre.
export const PROFIL_TAG_STIL_ID = "smart-profil-tag-1223";
export const PROFIL_TAG_CSS = `
.pt{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;margin:0;padding:var(--sp-4);border:1px solid var(--linie-weich);border-radius:var(--r-l);background:var(--flaeche);color:var(--tinte);text-align:start}
[data-anker="lage.schirm"][data-anker="lage.schirm"][data-anker="lage.schirm"]>.pt[data-oben]{order:-2}
.macontent>.pt{margin:var(--sp-2) var(--sp-4) 0}
@media (min-width:1024px){.macontent>.pt{margin:var(--sp-1) var(--sp-6) var(--sp-4)}}
.pt-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3)}
.pt h3,.pt h4{margin:0;color:var(--tinte)}
.pt h3{font-size:var(--t-kopf);font-weight:var(--fw-zahl)}
.pt h4{font-size:var(--fs-sm);font-weight:var(--fw-stark);color:var(--tx-muted)}
.pt-leise{margin:0;font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
.pt ul{list-style:none;margin:0;padding:0;min-width:0}
.pt-z{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--sp-1) var(--sp-3);inline-size:100%;min-height:var(--tap);padding:var(--sp-2) var(--sp-3);border:0;border-inline-start:var(--sp-1) solid var(--pt-ton,var(--linie-weich));background:transparent;font:inherit;color:inherit;text-align:start}
.pt li+li .pt-z{border-top:1px solid var(--linie-weich)}
button.pt-z{cursor:pointer}
button.pt-z:hover{background:var(--akzent-weich)}
.pt button:focus-visible,.pt summary:focus-visible{outline:none;box-shadow:var(--ring)}
.pt-w{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;overflow-wrap:anywhere}
.pt-w b{font-weight:var(--fw-stark)}
.pt-n{font-variant-numeric:tabular-nums;font-weight:var(--fw-zahl)}
.pt-rot{--pt-ton:var(--st-gefahr)}.pt-gelb{--pt-ton:var(--st-warn)}.pt-info{--pt-ton:var(--st-info)}.pt-ok{--pt-ton:var(--st-ok)}
.pt-erste{border-radius:var(--r-s);background:var(--akzent-weich)}
.pt-josan{display:block;margin:0 var(--sp-3) var(--sp-2);min-height:var(--tap);max-inline-size:calc(100% - 2 * var(--sp-3));padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-s);background:var(--flaeche);font:inherit;font-size:var(--fs-sm);font-weight:var(--fw-stark);color:var(--tinte);text-align:start;overflow-wrap:anywhere;cursor:pointer}
.pt-josan:hover{background:var(--akzent-weich)}
.pt-knoepfe{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.pt-knoepfe button{min-height:var(--tap);max-inline-size:100%;padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie-weich);border-radius:var(--r-s);background:var(--flaeche);font:inherit;font-size:var(--fs-sm);color:var(--tinte);text-align:start;cursor:pointer;overflow-wrap:anywhere}
.pt summary{display:flex;align-items:center;min-height:var(--tap);font-size:var(--fs-sm);color:var(--tx-muted);cursor:pointer}
`;
export function profilTagStil(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || (doc.getElementById && doc.getElementById(PROFIL_TAG_STIL_ID))) return false;
  const st = doc.createElement("style");
  st.id = PROFIL_TAG_STIL_ID; st.textContent = PROFIL_TAG_CSS;
  doc.head.appendChild(st);
  return true;
}
