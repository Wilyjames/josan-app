// FENÊTRE P · H6 (clé planspiel:liste_1218) — les styles de la vue Liste et du bandeau (nuit de l'Entwurf, rem, 1px seulement).
export const LISTE_CSS = `.ps-liste-tor{display:block}
.ps-liste-band{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:0 0 .5rem;padding:.5rem .75rem;border-radius:.75rem;border:1px solid #25435A;background:#13283A;color:#E8F0F6;font-size:var(--fs-md);line-height:1.4}
.ps-liste-band b{display:inline-flex;align-items:center;gap:.375rem;padding:.125rem .5rem;border-radius:999rem;background:rgba(61,220,151,.14);color:#3DDC97;font-weight:600}
.ps-liste-band[data-art="simulation"]{border-color:rgba(255,181,71,.55);background:#2A2110}
.ps-liste-band[data-art="simulation"] b{background:rgba(255,181,71,.18);color:#FFB547}
.ps-liste-band[data-art="nicht_gelesen"] b{background:#1D3549;color:#B9CEDC}
.ps-liste-band span{color:#B9CEDC}
.ps-liste-wahl{display:inline-flex;gap:.25rem;margin:0 0 .5rem;padding:.25rem;border-radius:.75rem;background:#13283A;box-shadow:inset 0 0 0 1px #25435A}
.ps-liste-wahl button,.ps-liste button.kn{min-height:2.5rem;border:1px solid transparent;background:transparent;color:#B9CEDC;border-radius:.5rem;padding:.375rem .875rem;font:inherit;font-size:var(--fs-md);cursor:pointer}
.ps-liste-wahl button[aria-pressed="true"]{background:#E9FBFF;color:#06141D}
.ps-liste{background:#0B1722;border:1px solid #16293A;border-radius:1rem;padding:1rem;color:#F2F7FA}
.ps-liste h3{margin:0;font-size:var(--fs-xl)}
.ps-liste .pl-unter{margin:.25rem 0 .75rem;color:#B9CEDC;font-size:var(--fs-md)}
.ps-liste .pl-reihe{display:flex;flex-wrap:wrap;gap:.375rem;align-items:center;margin:0 0 .5rem}
.ps-liste .pl-reihe>span{color:#8FA6B8;font-size:var(--fs-sm);margin-right:.25rem}
.ps-liste button.kn{border-color:#25435A;background:#13283A;color:#E8F0F6;min-height:2.25rem;padding:.25rem .75rem}
.ps-liste button.kn[aria-pressed="true"]{background:#E9FBFF;color:#06141D;border-color:#E9FBFF}
.ps-liste button.kn em{font-style:normal;opacity:.75;margin-left:.25rem}
.ps-liste input[type="search"]{flex:1 1 12rem;min-width:0;min-height:2.5rem;border-radius:.625rem;border:1px solid #25435A;background:#101F2B;color:#F2F7FA;padding:.375rem .75rem;font:inherit;font-size:var(--fs-lg)}
.ps-liste ul{list-style:none;margin:.5rem 0 0;padding:0;display:grid;gap:.375rem}
.ps-liste .pl-zeile{display:grid;grid-template-columns:2rem 1fr auto;gap:.25rem .625rem;align-items:center;width:100%;text-align:left;background:#101F2B;border:1px solid #1C3345;border-radius:.75rem;padding:.625rem .75rem;color:inherit;font:inherit;cursor:pointer}
.ps-liste .pl-zeile:hover,.ps-liste .pl-zeile:focus-visible{background:#13283A;border-color:#3A6280}
.ps-liste .pl-zeile[aria-disabled="true"]{cursor:default;opacity:.8}
.ps-liste .pl-zeile i{grid-row:span 2;display:grid;place-items:center;width:2rem;height:2rem;border-radius:999rem;background:#1D3549;color:#9FEAFF;font-style:normal;font-weight:700}
.ps-liste .pl-zeile[data-zustand="offen"] i{background:rgba(255,181,71,.18);color:#FFB547}
.ps-liste .pl-zeile[data-zustand="ok"] i{background:rgba(61,220,151,.14);color:#3DDC97}
.ps-liste .pl-zeile[data-zustand="fuer_mich"] i{background:rgba(255,210,122,.16);color:#FFD27A}
.ps-liste .pl-zeile[data-zustand="geschuetzt"] i{background:#1A2A38;color:#B9CEDC}
.ps-liste .pl-zeile b{font-weight:600;min-width:0;overflow-wrap:anywhere}
.ps-liste .pl-zeile small{grid-column:2/4;color:#B9CEDC;font-size:var(--fs-md);overflow-wrap:anywhere}
.ps-liste .pl-zeile em{font-style:normal;font-size:var(--fs-sm);color:#8FA6B8;white-space:nowrap}
.ps-liste .pl-wort{display:block;color:#E8F0F6}
.ps-liste .pl-leer,.ps-liste .pl-nicht{color:#B9CEDC;font-size:var(--fs-md);margin:.5rem 0 0}
.ps-liste .pl-mehr{margin-top:.75rem}
.ps-liste .pl-kwwahl{gap:.5rem;padding:.375rem .5rem;border-radius:.75rem;background:#101F2B;border:1px solid #1C3345}
.ps-liste .pl-kwwahl b{min-width:4.5rem;text-align:center;color:#FFD27A}
.ps-liste .pl-kwwahl button.kn{min-width:2.5rem;font-size:var(--fs-xl)}
.ps-liste .pl-kwwahl button.kn:disabled{opacity:.4;cursor:default}
.ps-liste .pl-kwwahl span{color:#B9CEDC;font-size:var(--fs-md);margin:0}
.ps-liste .pl-kwwahl span[data-zeit="zukunft"]{color:#9FEAFF}
.ps-liste .pl-kwwahl span[data-zeit="vergangen"]{color:#8FA6B8}
.ps-liste .pl-kw{display:block;color:#9FEAFF}
.ps-liste li.pl-mitinnen{display:grid;grid-template-columns:1fr auto;gap:.375rem;align-items:stretch}
.ps-liste button.kn.pl-innen{align-self:center;min-height:2.5rem;color:#9FEAFF;border-color:#2A4A61}
.ps-liste-laedt{color:#B9CEDC;font-size:var(--fs-md);margin:.5rem 0}
@media (max-width:30rem){.ps-liste{padding:.75rem}.ps-liste .pl-zeile{grid-template-columns:2rem 1fr}.ps-liste .pl-zeile em{grid-column:2}}`;
const STIL_ID = "ps-liste-stil";
export function stilSetzen() {
  if (typeof document === "undefined" || document.getElementById(STIL_ID)) return;
  const s = document.createElement("style"); s.id = STIL_ID; s.textContent = LISTE_CSS; document.head.appendChild(s);
}
