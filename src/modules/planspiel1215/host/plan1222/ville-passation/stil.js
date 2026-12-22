// PLANSPIEL 1222 · ville-passation (K5) — la feuille du paquet (rem ; 1px permis). Portée : .ps1215 seulement.
export const STIL = `
.ps1215 .vp-lien{outline:none}
.ps1215 .vp-lien>path{pointer-events:none}
.ps1215 .vp-schild{cursor:pointer}
.ps1215 .vp-lien:focus-visible .vp-schild rect{stroke-width:3.4}
.ps1215 .pl-seite:has(.vp){overflow:auto;overscroll-behavior:contain}
.ps1215 .vp-platz{flex:none}
.ps1215 .vp-innen .vp,.ps1215 .vp-oben .vp{padding:.75rem 0}
.ps1215 .vp{display:grid;gap:.75rem;padding:1rem;color:#DCE7EE;font-size:.9375rem;line-height:1.4}
.ps1215 .vp :is(h3,h4,h5,p,ol,ul){margin:0;padding:0}
.ps1215 .vp h3{font-size:1.0625rem;color:#F2F7FA}
.ps1215 .vp h4{font-size:1rem;color:#F2F7FA}
.ps1215 .vp h5{font-size:.875rem;color:#C6D6E2}
.ps1215 .vp-karte{display:grid;gap:.625rem;padding:.875rem;border:1px solid #2E4A60;border-radius:.875rem;background:#0D1D29}
.ps1215 .vp-karte header{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between}
.ps1215 .vp-marke{padding:.125rem .625rem;border-radius:999rem;border:1px solid #C9B8FF;color:#E4DBFF;font-size:.8125rem;font-weight:700}
.ps1215 .vp-karte[data-phase=zurueck] .vp-marke{border-color:#7FF0CC;color:#7FF0CC}
.ps1215 .vp-karte[data-phase=geplant] .vp-marke{border-color:#9FB6C6;color:#C6D6E2}
.ps1215 .vp :is(.vp-zeit,.vp-leise){color:#B3C3D0;font-size:.875rem}
.ps1215 .vp-haus{container-type:inline-size}
.ps1215 .vp-weg{list-style:none;display:grid;gap:.25rem}
.ps1215 .vp-weg li{position:relative;display:grid;grid-template-columns:7.5rem minmax(0,1fr);gap:0 .75rem;align-content:center;align-items:end}
.ps1215 .vp-weg li>span{align-self:start}
.ps1215 .vp-raum{grid-row:1/3;width:100%;height:auto;display:block}
.ps1215 .vp-weg li:not(:last-child)::after{content:"";position:absolute;left:3.625rem;bottom:-.625rem;width:.25rem;height:1rem;border-radius:.125rem;background:#3B5A70}
.ps1215 .vp-weg li[data-nach]:not(:last-child)::after{background:#7FF0CC}
@container (min-width:44rem){
.ps1215 .vp-weg{grid-template-columns:repeat(5,minmax(0,1fr));gap:1rem}
.ps1215 .vp-weg li{grid-template-columns:minmax(0,1fr);align-content:start;text-align:center;gap:.125rem}
.ps1215 .vp-raum{grid-row:auto}
.ps1215 .vp-weg li:not(:last-child)::after{left:auto;right:-1rem;bottom:auto;top:3.5rem;width:1rem;height:.25rem}
}
.ps1215 .vp-weg span{color:#B3C3D0;font-size:.875rem}
.ps1215 .vp-weg li[data-stand=fehlt] span,.ps1215 .vp-warn,.ps1215 .vp [data-eng]{color:#FFD08A}
.ps1215 .vp-nur-leser{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ps1215 .vp-rueck{display:grid;gap:.5rem;padding-top:.625rem!important;border-top:1px solid #2E4A60}
.ps1215 .vp-gruppe>button{display:flex;justify-content:space-between;align-items:center;width:100%}
.ps1215 .vp button:not(.vp-notiz button){min-height:2.75rem;padding:.375rem .875rem;border-radius:.75rem;border:1px solid #2E4A60;background:#101F2B;color:#F2F7FA;font:inherit;text-align:left}
.ps1215 .vp button:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
.ps1215 .vp-gruppe ul{list-style:none;display:grid;gap:.5rem;padding:.625rem .25rem 0}
.ps1215 .vp-gruppe li{display:grid;gap:.125rem;color:#B3C3D0}
.ps1215 .vp-gruppe li b{color:#F2F7FA}
.ps1215 .vp-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
.ps1215 .vp-zeile{display:flex;justify-content:space-between;gap:.75rem}
`;
