// PLANSPIEL 1222 · ville-passation (K5) — la feuille du paquet (rem ; 1px permis). Portée : .ps1215 seulement.
export const STIL = `
.ps1215 .vpa-lien{outline:none}
.ps1215 .vpa-lien>path{pointer-events:none}
.ps1215 .vpa-schild{cursor:pointer}
.ps1215 .vpa-lien:focus-visible .vpa-schild rect{stroke-width:3.4}
.ps1215 .pl-seite:has(.vpa){overflow:auto;overscroll-behavior:contain}
.ps1215 .vpa-platz{flex:none}
.ps1215 .vpa-innen .vpa,.ps1215 .vpa-oben .vpa{padding:.75rem 0}
.ps1215 .vpa{display:grid;gap:.75rem;padding:1rem;color:#DCE7EE;font-size:.9375rem;line-height:1.4}
.ps1215 .vpa :is(h3,h4,h5,p,ol,ul){margin:0;padding:0}
.ps1215 .vpa h3{font-size:1.0625rem;color:#F2F7FA}
.ps1215 .vpa h4{font-size:1rem;color:#F2F7FA}
.ps1215 .vpa h5{font-size:.875rem;color:#C6D6E2}
.ps1215 .vpa-karte{display:grid;gap:.625rem;padding:.875rem;border:1px solid #2E4A60;border-radius:.875rem;background:#0D1D29}
.ps1215 .vpa-karte header{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between}
.ps1215 .vpa-marke{padding:.125rem .625rem;border-radius:999rem;border:1px solid #C9B8FF;color:#E4DBFF;font-size:.8125rem;font-weight:700}
.ps1215 .vpa-karte[data-phase=zurueck] .vpa-marke{border-color:#7FF0CC;color:#7FF0CC}
.ps1215 .vpa-karte[data-phase=geplant] .vpa-marke{border-color:#9FB6C6;color:#C6D6E2}
.ps1215 .vpa :is(.vpa-zeit,.vpa-leise){color:#B3C3D0;font-size:.875rem}
.ps1215 .vpa-haus{container-type:inline-size}
.ps1215 .vpa .vpa-flur{padding-right:1rem}
.ps1215 .vpa-weg{list-style:none;display:grid;gap:.25rem}
.ps1215 .vpa-weg li{position:relative;display:grid;grid-template-columns:7.5rem minmax(0,1fr);gap:0 .75rem;align-content:center;align-items:end}
.ps1215 .vpa-weg li>span{align-self:start}
.ps1215 .vpa-raum{grid-row:1/3;width:100%;height:auto;display:block}
.ps1215 .vpa-weg li:not(:last-child)::after{content:"";position:absolute;left:3.625rem;bottom:-.625rem;width:.25rem;height:1rem;border-radius:.125rem;background:#3B5A70}
.ps1215 .vpa-weg li[data-nach]:not(:last-child)::after{background:#7FF0CC}
@container (min-width:44rem){
.ps1215 .vpa-weg{grid-template-columns:repeat(5,minmax(0,1fr));gap:1rem}
.ps1215 .vpa-weg li{grid-template-columns:minmax(0,1fr);align-content:start;text-align:center;gap:.125rem}
.ps1215 .vpa-raum{grid-row:auto}
.ps1215 .vpa-weg li:not(:last-child)::after{left:auto;right:-1rem;bottom:auto;top:3.5rem;width:1rem;height:.25rem}
}
.ps1215 .vpa-weg span{color:#B3C3D0;font-size:.875rem}
.ps1215 .vpa-weg li[data-stand=fehlt] span,.ps1215 .vpa-warn,.ps1215 .vpa [data-eng]{color:#FFD08A}
.ps1215 .vpa-nur-leser{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.ps1215 .vpa-rueck{display:grid;gap:.5rem;padding-top:.625rem!important;border-top:1px solid #2E4A60}
.ps1215 .vpa-gruppe>button{display:flex;justify-content:space-between;align-items:center;width:100%}
.ps1215 .vpa button:not(.vpa-notiz button){min-height:2.75rem;padding:.375rem .875rem;border-radius:.75rem;border:1px solid #2E4A60;background:#101F2B;color:#F2F7FA;font:inherit;text-align:left}
.ps1215 .vpa button:focus-visible{outline:.125rem solid #9FEAFF;outline-offset:.125rem}
.ps1215 .vpa-gruppe ul{list-style:none;display:grid;gap:.5rem;padding:.625rem .25rem 0}
.ps1215 .vpa-gruppe li{display:grid;gap:.125rem;color:#B3C3D0}
.ps1215 .vpa-gruppe li b{color:#F2F7FA}
.ps1215 .vpa-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
.ps1215 .vpa-zeile{display:flex;justify-content:space-between;gap:.75rem}
.ps1215 .vpa-etage{display:grid;gap:.75rem}
.ps1215 .vpa-lift{display:flex;flex-wrap:wrap;gap:.5rem}
.ps1215 .vpa .vpa-lift>button:is([aria-selected=true],[aria-pressed=true]){background:#1F3E51;border-color:#9FEAFF;font-weight:700}
.ps1215 .vpa .vpa-lift>button[data-eng]{border-color:#FFD08A}
.ps1215 .vpa-dossier{display:grid;gap:.75rem;container-type:inline-size}
.ps1215 .vpa-tueren{display:flex;gap:.5rem;overflow-x:auto;padding:.125rem .125rem .5rem;scroll-snap-type:x proximity}
.ps1215 .vpa .vpa-tueren>button{flex:0 0 12.5rem;display:grid;gap:.25rem;align-content:start;scroll-snap-align:start;border-radius:.75rem .75rem .25rem .25rem;border-bottom:.25rem solid #2E4A60}
.ps1215 .vpa .vpa-tueren>button[data-eng]{border-bottom-color:#FFD08A}
.ps1215 .vpa .vpa-tueren>button[aria-pressed=true]{background:#1F3E51;border-color:#9FEAFF}
.ps1215 .vpa-tueren span{color:#B3C3D0;font-size:.8125rem}
.ps1215 .vpa-punkte{display:flex;gap:.25rem}
.ps1215 .vpa-punkte i{width:.625rem;height:.625rem;border-radius:.1875rem}
.ps1215 .vpa-paar{display:grid;gap:1rem;align-items:start}
.ps1215 .vpa-flur{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(8.25rem,1fr));gap:.5rem 1rem;padding-right:1rem}
.ps1215 .vpa-flur li{position:relative;min-width:0}
.ps1215 .vpa-flur li:not(:last-child)::after{content:"";position:absolute;right:-1rem;top:3.75rem;width:1rem;height:.25rem;background:#3B5A70}
.ps1215 .vpa-flur li[data-stand=erledigt]:not(:last-child)::after{background:#7FF0CC}
.ps1215 .vpa .vpa-flur li>:is(button,.vpa-stelle){display:grid;gap:.125rem;width:100%;padding:.375rem;text-align:center;align-content:start;background:none;border-color:transparent;overflow-wrap:anywhere}
.ps1215 .vpa .vpa-flur li>button[aria-pressed=true]{background:#12283A;border-color:#9FEAFF}
.ps1215 .vpa-flur span{color:#B3C3D0;font-size:.8125rem}
.ps1215 .vpa-flur li:is([data-stand=hakt],[data-stand=wartet]) span{color:#FFD08A}
.ps1215 .vpa-zimmer{display:grid;gap:.625rem;padding:.875rem;border:1px solid #2E4A60;border-radius:.875rem;background:#0D1D29}
.ps1215 .vpa-zimmer dl{display:grid;gap:.375rem;margin:0}
.ps1215 .vpa-zimmer dl>div{display:grid;grid-template-columns:8rem minmax(0,1fr);gap:.5rem}
.ps1215 .vpa-zimmer dt{color:#B3C3D0}
.ps1215 .vpa-zimmer dd{margin:0;color:#F2F7FA;overflow-wrap:anywhere}
.ps1215 .vpa-zimmer dd[data-eng]{color:#FFD08A}
.ps1215 .vpa-wieder{display:grid;gap:.375rem;padding-top:.625rem;border-top:1px solid #2E4A60}
.ps1215 .vpa .vpa-ja{border-color:#7FF0CC;background:#0F3D31;font-weight:700}
.ps1215 .vpa-gut{color:#7FF0CC}
.ps1215 .vpa-treppe{overflow-x:auto}
.ps1215 .vpa-treppe svg{display:block;width:100%;max-width:38rem;height:auto}
.ps1215 .welt:has(>.vpa-weg-ebene)>.vpa-ebene{display:none}
.ps1215 .vpa-kiste{cursor:pointer;outline:none}
.ps1215 .vpa-kiste:focus-visible rect{stroke:#9FEAFF;stroke-width:3}
@container (min-width:52rem){.ps1215 .vpa-paar{grid-template-columns:minmax(0,1fr) 21rem}}
`;
