//  PLANSPIEL 1222 · K7 — le style de l'en-tête et des 28 jours, sur les jetons de la ville. Portée .va ; le bâtiment garde sa feuille (.el).
//  Rem seulement (1px pour les traits), aucune animation.
export const AUTOPILOT_CSS = `
.va{color:var(--tinte,#F2F7FA);font-size:var(--fs-md,.875rem);line-height:1.45;min-width:0;margin:0 0 1.5rem;padding:1rem;container-type:inline-size}
.va :is(h3,p,dl,dd,figure){margin:0;padding:0}
.va>h3{font-size:var(--fs-xl,1.25rem);margin:0 0 .75rem}
.va .va-lauf{display:flex;flex-wrap:wrap;gap:.75rem 1.5rem;align-items:center;justify-content:space-between;padding:.75rem 1rem;background:#0E1E2A;border:1px solid #1C3345;border-radius:.75rem}
.va .va-lauf[data-ueberfaellig]{border-color:var(--st-warn,#FFB547)}
.va .va-lauf dl{display:flex;flex-wrap:wrap;gap:.5rem 2rem;min-width:0}
.va .va-lauf dt,.va .va-leise,.va .va-tag,.va figcaption span{color:var(--tx-body,#B9CEDC)}
.va .va-lauf dd{font-weight:650;font-variant-numeric:tabular-nums}
.va button{font:inherit;color:inherit;cursor:pointer}
.va :is(button,summary):focus-visible{outline:.1875rem solid var(--ps-cyan,#9FEAFF);outline-offset:.125rem}
.va a.va-knopf{box-sizing:border-box;display:inline-flex;align-items:center;color:inherit;text-decoration:none}.va a:focus-visible{outline:.1875rem solid var(--ps-cyan,#9FEAFF);outline-offset:.125rem}
.va :is(.va-knopf,.va-alle){min-height:2.75rem;padding:.375rem 1rem;border:1px solid #3A5A72;border-radius:.75rem;background:#13283A}
.va .va-meldung{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;justify-content:space-between;margin-top:.75rem;padding:.5rem 1rem;border:1px solid var(--st-ok,#3DDC97);border-radius:.75rem;background:#0C2019}
.va .va-meldung[data-fehler]{border-color:var(--st-gefahr,#FF6B5E);background:#2A1216}
.va .va-tage{margin:.75rem 0 1rem;padding:.75rem 1rem;background:#0E1E2A;border:1px solid #1C3345;border-radius:.75rem;min-width:0}
.va figcaption{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;margin-bottom:.5rem}
.va figcaption i{display:inline-block;width:.625rem;height:.625rem;border-radius:.125rem;margin-right:.375rem}
.va i[data-art=getan]{background:#3987E5}.va i[data-art=korrigiert]{background:#C98500}.va i[data-art=fehler]{background:#D03B3B}
.va .va-roll{overflow-x:auto}
.va .va-saeulen{display:grid;grid-template-columns:repeat(28,minmax(1.75rem,1fr));min-width:100%}
.va .va-saeulen button{display:grid;grid-template-rows:4.5rem auto;justify-items:center;gap:.25rem;padding:.25rem 0;border:0;border-radius:.375rem;background:none}
.va .va-saeulen button:hover{background:#152C3D}
.va .va-saeulen button[aria-pressed=true]{background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D)}
.va .va-stapel{display:flex;flex-direction:column;justify-content:flex-end;gap:.125rem;width:.875rem;height:100%;border-bottom:1px solid #3A5A72}
.va .va-stapel i{display:block;min-height:.1875rem}.va .va-stapel i:first-child{border-radius:.25rem .25rem 0 0}
.va .va-saeulen small{font-size:var(--fs-xs,.75rem);font-variant-numeric:tabular-nums}
.va .va-tag{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;min-height:2.75rem}
.va .va-tabelle summary{min-height:2.75rem;display:flex;align-items:center;cursor:pointer;color:#9AD0FF;text-decoration:underline;text-underline-offset:.2em}
.va table{border-collapse:collapse;width:100%}.va :is(th,td){text-align:right;padding:.375rem .5rem;border-top:1px solid #1C3345;font-variant-numeric:tabular-nums}.va :is(th,td):first-child{text-align:left}
.va .pi-innen{min-height:0}
.va>h3:focus{outline:0}.va h3{scroll-margin-top:5rem}.va .va-raus{margin-bottom:.75rem}
.va .va-treppe{margin-top:1rem}.va :is(.va-strasse,.va-treppe,.va-wache,.va-gerade,.va-zahlen){padding:.75rem 1rem 1rem;background:#0E1E2A;border:1px solid #1C3345;border-radius:.75rem}
.va .va-strasse{margin-top:.75rem}.va :is(h4,h5){margin:0;font-size:var(--fs-md,.875rem)}
.va .vs-reihe{display:grid;grid-template-columns:repeat(auto-fit,minmax(7.5rem,1fr));gap:.5rem;margin:.5rem 0}
.va .vs-reihe button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-width:0;padding:.5rem;border:1px solid #1C3345;border-bottom-width:.1875rem;border-radius:.75rem;background:#0A1822;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.va .vs-reihe button:hover{background:#152C3D}
.va .vs-reihe button[data-z=getan]{border-bottom-color:#3987E5}.va .vs-reihe button[data-z=korrigiert]{border-bottom-color:#C98500}.va .vs-reihe button[data-z=fehler]{border-bottom-color:#D03B3B}.va .vs-reihe button[data-z=unbekannt]{border-style:dashed}
.va .vs-reihe svg{width:100%;max-width:7rem;height:auto;margin-bottom:.25rem}
.va .vs-reihe span{color:var(--tx-body,#B9CEDC)}.va .vs-reihe em{font-style:normal;color:#9AD0FF}
.va .vt-stufen{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:end;gap:.125rem;margin:.75rem 0}
.va .vt-stufen button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:.125rem;min-width:0;padding:.625rem;border:1px solid #3A5A72;border-top:.25rem solid #6FA3C4;border-radius:.25rem .25rem 0 0;background:#13283A;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.va .vt-stufen button:nth-child(1){min-height:9rem}.va .vt-stufen button:nth-child(2){min-height:11rem}.va .vt-stufen button:nth-child(3){min-height:13rem}.va .vt-stufen button:nth-child(4){min-height:15rem}.va .vt-stufen button:nth-child(5){min-height:17rem}
.va .vt-stufen button:not(:disabled):not([aria-expanded=true]):hover{background:#1D3B50}.va .vt-stufen button:disabled{cursor:default;border-top-color:#3A5A72}
.va .vt-stufen button[aria-expanded=true]{background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D)}.va .vt-stufen button[aria-expanded=true] :is(span,em){color:inherit}
.va :is(.vt-stufen,.vt-liste) :is(span,small){color:var(--tx-body,#B9CEDC)}.va :is(.vt-stufen,.vt-liste) em{font-style:normal;color:#9AD0FF}
.va .vt-liste ul{list-style:none;margin:.5rem 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:.5rem}
.va .vt-liste li{display:grid;gap:.125rem;align-content:start;min-width:0;padding:.625rem .75rem;border:1px solid #1C3345;border-radius:.5rem;background:#0A1822;overflow-wrap:anywhere}
.va .vt-liste li[data-art=runter]{border-color:var(--st-gefahr,#FF6B5E)}.va .vt-liste small{font-size:var(--fs-xs,.75rem)}
.va .vt-liste p{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center}
.va .vt-liste input{font:inherit;color:inherit;min-height:2.75rem;min-width:0;flex:1 1 12rem;max-width:24rem;padding:0 .75rem;border:1px solid #6F8FA5;border-radius:.75rem;background:#0A1822}
.va .vt-liste input:focus-visible{outline:.1875rem solid var(--ps-cyan,#9FEAFF);outline-offset:.125rem}
.va :is(.va-wache,.va-gerade,.va-zahlen){margin-top:.75rem}.va .va-wache[data-gut]{border-color:var(--st-ok,#3DDC97)}
.va .vw-karte{margin-top:.5rem;padding:.625rem .75rem;border:1px solid var(--st-warn,#FFB547);border-radius:.5rem;background:#0A1822;overflow-wrap:anywhere}.va .vw-karte[data-art=fehler]{border-color:var(--st-gefahr,#FF6B5E)}
.va .vw-gesten{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;margin-top:.5rem}
.va .vz-reihe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin:.5rem 0}
.va .vz-reihe button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-height:4rem;min-width:0;padding:.5rem .75rem;border:1px solid #3A5A72;border-radius:.5rem;background:#13283A;font-variant-numeric:tabular-nums}
.va .vz-reihe strong{font-size:var(--fs-xl,1.25rem)}.va .vz-reihe button[aria-expanded=true]{background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D)}
.va :is(.va-gerade,.vz-offen) ul{list-style:none;margin:.375rem 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:.5rem}
.va :is(.va-gerade,.vz-offen) li{display:grid;gap:.125rem;align-content:start;min-width:0;padding:.625rem .75rem;border:1px solid #1C3345;border-radius:.5rem;background:#0A1822;overflow-wrap:anywhere}
.va :is(.va-gerade,.vz-offen) li span{color:var(--tx-body,#B9CEDC)}.va .va-gerade h5{margin-top:.5rem}
.va .vt-karte dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:.5rem 1.5rem;margin:.5rem 0}.va .vt-karte dt{color:var(--tx-body,#B9CEDC)}
.va .vs-weg,.va .vs-hoch{fill:none;stroke:#3A5A72;stroke-width:1.5}.va .vs-hoch{stroke:#9AD0FF;stroke-width:2.5}
.va .vs-wand{fill:#1D3B50}.va .vs-seite{fill:#142C3D}.va .vs-dach{fill:#2C5169}.va .vs-tuer{fill:#0A1822}.va .vs-an{fill:#FFD479}.va .vs-aus{fill:#122838}
.va button.el-geste:not([data-neben]){border:0;width:100%;text-align:left}.va button.el-geste:disabled{opacity:.6;cursor:progress}
@container (max-width:34rem){.va .vz-reihe{grid-template-columns:repeat(2,minmax(0,1fr))}.va .vt-stufen{grid-template-columns:minmax(0,1fr);gap:.25rem}.va .vt-stufen button:nth-child(n){min-height:2.75rem;border-radius:.25rem}.va .vt-stufen button:nth-child(5){order:1}.va .vt-stufen button:nth-child(4){order:2;margin-right:8%}.va .vt-stufen button:nth-child(3){order:3;margin-right:16%}.va .vt-stufen button:nth-child(2){order:4;margin-right:24%}.va .vt-stufen button:nth-child(1){order:5;margin-right:32%}.va .va-lauf dl{display:grid;gap:.375rem;width:100%}.va .va-lauf dl>div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 .75rem}.va .va-lauf .va-knopf{width:100%}}
`;
