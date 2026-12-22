//  C2-KONZEPT-RECHTE (22.12.2026) — l'habillage de la ville pour les écrans de l'app montés au pied d'un bâtiment. rem seulement, sauf 1px.
/** La ville retire ce qui ressemble à du code (« a.b ») : une adresse garde ses points grâce à un signe invisible (U+2060). */
export const adresseHalten = (s) => String(s).replace(/\./g, ".\u2060");
export const ORT_CSS = `
.ps1215 .pli-rechte{display:grid;gap:.75rem;min-width:0;margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md)}
.ps1215 .pli-rechte h2{margin:0;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,.9375rem)}
.ps1215 .pli-rechte h3{margin:.25rem 0 0;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-rechte p{margin:0}
.ps1215 .pli-rechte b{color:var(--tinte,#F2F7FA)}
.ps1215 .pli-rechte .muted,.ps1215 .pli-rechte .sec-sub,.ps1215 .pli-rechte .hint,.ps1215 .pli-rechte .lbl{padding:0;margin:0;border:0;background:transparent;color:var(--tx-body,#B9CEDC);font-size:var(--fs-md)}
.ps1215 .pli-rechte .chk{display:flex;align-items:center;gap:.625rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-rechte input[type=checkbox]{width:1.25rem;height:1.25rem;flex:none;accent-color:var(--akzent,#D8A84E)}
.ps1215 .pli-rechte .jw{width:100%;padding:0;border:0;background:transparent}
.ps1215 .pli-rechte .jw-knopf,.ps1215 .pli-rechte input[type=search]{width:100%;min-height:2.75rem;box-sizing:border-box;padding:.5rem .75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;background:var(--ps-flaeche,#0B1824);color:var(--tinte,#F2F7FA);font:inherit;text-align:left}
.ps1215 .pli-rechte .btn-prim,.ps1215 .pli-rechte .btn-ghost{min-height:2.75rem;padding:.5rem 1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:62.5rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-weight:650;cursor:pointer}
.ps1215 .pli-rechte .btn-prim{border-color:var(--akzent,#D8A84E)}
.ps1215 .pli-rechte button:disabled{opacity:.5;cursor:default}
.ps1215 .pli-rechte .sec{margin:0;padding:0;border:0;background:transparent;box-shadow:none}.ps1215 .pli-rechte .sec-h{display:none}.ps1215 .pli-rechte .sec-b{padding:0}
.ps1215 .pli-rechte table{width:100%;border-collapse:collapse;font-size:var(--fs-md)}
.ps1215 .pli-rechte th,.ps1215 .pli-rechte td{padding:.5rem .5rem .5rem 0;border-bottom:1px solid var(--ps-rand,#1D3549);text-align:left;vertical-align:top;color:var(--tx-body,#B9CEDC);background:transparent}
`;
