// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — la feuille propre (classes `zls-*`), au-dessus du kit commun (`zp-*`) et
//  des pièces du Regler premium (`zpl-*`). Seulement les jetons de la maison ; requêtes de conteneur `zpl`.
// ============================================================
export const LEITSTAND_CSS = `
.zls.tb-modul[data-design]{max-width:none;margin:0;padding:0;min-width:0;container-type:inline-size}
.zls-kacheln{grid-template-columns:repeat(2,minmax(0,1fr))}
@container zpl (min-width:760px){.zls-kacheln{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zls-kacheln .zpl-zahl{padding:var(--tbd-s3) var(--tbd-s4)}
.zls-rechts{display:flex;flex-direction:column;gap:var(--tbd-s5);min-width:0}
.zls-rechts>.zpl-karte{align-self:stretch;width:100%;max-width:none;box-sizing:border-box}
.zls-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s5);align-items:start;min-width:0}
@container zpl (min-width:1000px){.zls-raster{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}.zls-rechts{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s5);align-items:start}}
@container zpl (min-width:1500px){.zls-raster{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,.8fr)}.zls-rechts{grid-column:auto;display:flex;flex-direction:column}}

/* — la chaîne en flux — */
.zls-kette{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.zls-kette>li{display:flex;flex-direction:column;min-width:0}
.zls-drop{display:flex;align-items:center;gap:var(--tbd-s2);min-height:20px;padding-left:calc(var(--tbd-s4) + 13px);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zls-drop::before{content:"";flex:none;width:2px;height:20px;border-radius:1px;background:var(--tbd-line)}
.zls-drop[data-ton=verlust]{color:var(--tbd-gefahr)}
.zls-drop[data-ton=engpass]{color:var(--tbd-gefahr);font-weight:800}.zls-drop[data-ton=engpass]::before{width:4px;background:var(--tbd-gefahr)}
.zls-drop[data-ton=null]{color:var(--tbd-ok)}
.zls-drop[data-ton=leer]::before{background:repeating-linear-gradient(180deg,var(--tbd-line) 0 3px,transparent 3px 6px)}
.zls-glied{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name zahl" "balken balken";align-items:center;gap:6px var(--tbd-s3);width:100%;min-width:0;padding:10px var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
@container zpl (min-width:560px){.zls-glied{grid-template-columns:minmax(150px,190px) minmax(0,1fr) minmax(110px,140px);grid-template-areas:"name balken zahl"}}
.zls-glied:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten)}
.zls-glied[aria-expanded=true]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch)}
.zls-glied[data-engpass]{border:2px solid var(--tbd-gefahr);background:color-mix(in oklab,var(--tbd-gefahr-fl) 70%,var(--tbd-card));box-shadow:0 0 0 4px color-mix(in oklab,var(--tbd-gefahr) 12%,transparent)}
.zls-glied[data-leer]{background:var(--tbd-bg)}
.zls-glied>.zpl-balken{grid-area:balken}
.zls-name{grid-area:name;display:flex;align-items:center;gap:var(--tbd-s3);min-width:0}
.zls-name>span:last-child{display:flex;flex-direction:column;min-width:0}
.zls-name b{font-size:var(--tbd-t-md);font-weight:750;line-height:1.2;color:var(--tbd-ink)}
.zls-name small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zls-nr{display:inline-grid;place-items:center;flex:none;width:26px;height:26px;border-radius:999px;background:var(--tbd-ink);color:var(--tbd-card);font-size:var(--tbd-t-xs);font-weight:800}
.zls-glied[data-engpass] .zls-nr{background:var(--tbd-gefahr);color:#fff}
.zls-glied[data-leer] .zls-nr{background:var(--tbd-line-weich);color:var(--tbd-muted)}
.zls-zahl{grid-area:zahl;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0;text-align:right}
.zls-zahl b{font-size:var(--tbd-t-lg);font-weight:800;line-height:1.1;color:var(--tbd-ink);white-space:nowrap}
.zls-glied[data-leer] .zls-zahl b{color:var(--tbd-muted)}
.zls-zahl small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);white-space:nowrap}
.zls-detail{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:6px 0 0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zls-drei{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3)}
@container zpl (min-width:560px){.zls-drei{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zls-spalte{display:flex;flex-direction:column;gap:6px;min-width:0}
.zls-spalte>b{font-size:var(--tbd-t-xs);font-weight:750;letter-spacing:.04em;color:var(--tbd-muted)}
.zls-spalte ul{display:flex;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none}
.zls-spalte li{display:flex;justify-content:space-between;gap:var(--tbd-s2);font-size:var(--tbd-t-sm);min-width:0}
.zls-spalte li span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zls-spalte li b{color:var(--tbd-gefahr);white-space:nowrap}
.zls-soll{display:flex;flex-direction:column;gap:var(--tbd-s2);padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.zls-soll-text{display:flex;flex-wrap:wrap;align-items:center;gap:6px var(--tbd-s2)}
.zls-soll-text>b{font-size:var(--tbd-t-md);font-weight:800;color:var(--tbd-ink)}
.zls-soll-text>small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zls-soll-gesten{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zls-feld{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.zls-feld input{width:4.5rem;border:0;background:transparent;color:var(--tbd-ink);font:inherit;outline:none;text-align:right}

/* — les exceptions — */
.zls-aus{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zls-aus>li{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zls-aus>li[data-erst]{border-left:4px solid var(--tbd-gefahr)}
.zls-aus-kopf{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.zls-aus-text{display:flex;flex-direction:column;gap:6px;min-width:0}
.zls-aus-text>b{font-size:var(--tbd-t-md);font-weight:750;line-height:1.3;color:var(--tbd-ink);overflow-wrap:break-word}
.zls-aus-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px var(--tbd-s2);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zls-aus-meta>span:not(.zpl-marke)+span:not(.zpl-marke)::before{content:"·";margin-right:var(--tbd-s2)}
.zls-aus-h{display:flex;flex-direction:column;align-items:flex-end;flex:none;text-align:right}
.zls-aus-h b{font-size:var(--tbd-t-xl);font-weight:800;line-height:1.1;color:var(--tbd-gefahr);white-space:nowrap}
.zls-aus-h small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zls-aus-optionen{display:flex;flex-wrap:wrap;gap:var(--tbd-s2)}
.zls-aus-optionen .zp-aktion{width:auto}

/* — poids et conditions — */
.zls-gewichte{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
.zls-gewichte li{display:flex;flex-direction:column;gap:4px;min-width:0}
.zls-gew-kopf{display:flex;justify-content:space-between;gap:var(--tbd-s2);font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.zls-gew-kopf b{font-weight:800}
.zls-gew-balken{display:block;height:6px;border-radius:999px;background:var(--tbd-line-weich);overflow:hidden}
.zls-gew-balken i{display:block;height:100%;border-radius:999px;background:var(--tbd-gold)}
.zls-gewichte small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zls-bed{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zls-bed li{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);min-width:0}
.zls-bed li b{font-size:var(--tbd-t-sm);font-weight:800;color:var(--tbd-gefahr);white-space:nowrap}
.zls-bed-ruhig{display:flex;flex-wrap:wrap;gap:6px;margin:0}
.zls-bed-ruhig .zp-st{font-weight:600}

/* — Q6 : du fait à la prévision — */
.zls-fp{gap:var(--tbd-s3);border-left:4px solid var(--tbd-gefahr)}
.zls-fp-drei{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);align-items:center;min-width:0}
@container zpl (min-width:760px){.zls-fp-drei{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}.zls-fp-optionen{grid-column:1/-1}}
@container zpl (min-width:1300px){.zls-fp-drei{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto}.zls-fp-optionen{grid-column:auto;justify-content:flex-end}}
.zls-fp-teil{display:flex;flex-direction:column;gap:4px;min-width:0}
.zls-fp-teil>b{font-size:var(--tbd-t-md);font-weight:750;line-height:1.3;color:var(--tbd-ink);overflow-wrap:break-word}
.zls-fp-teil>small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:break-word}
.zls-fp-auge{font-size:var(--tbd-t-xs);font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zls-fp-zahl{font-size:var(--tbd-t-xl);font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zls-fp-zahl[data-ton=gefahr]{color:var(--tbd-gefahr)}.zls-fp-zahl[data-ton=ok]{color:var(--tbd-ok)}
.zls-fp-pfeil{font-size:var(--tbd-t-xl);font-weight:700;color:var(--tbd-muted);text-align:center}
@container zpl (max-width:759px){.zls-fp-pfeil{transform:rotate(90deg);justify-self:start}}

/* — Q6 15.6 : le curseur libre — */
.zqz{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);padding:4px;border-radius:14px;background:var(--tbd-line-weich);max-width:100%}
.zqz-pfeil{display:inline-flex;align-items:center;justify-content:center;width:40px;min-height:40px;border:0;border-radius:10px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-lg);font-weight:700;cursor:pointer}
.zqz-pfeil:disabled{opacity:.4;cursor:default}
.zqz-pfeil:focus-visible,.zqz-heute:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zqz-woche{display:flex;flex-direction:column;align-items:center;min-width:10.5rem;padding:0 var(--tbd-s2);text-align:center}
.zqz-woche b{font-size:var(--tbd-t-sm);font-weight:750;color:var(--tbd-ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.zqz-woche small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zqz-heute{min-height:40px}

/* — Q6 16.3 : trois options prêtes pour chaque Ausfall — */
.zqa-karte{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zqa-faelle{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0}
@container zpl (min-width:900px){.zqa-faelle{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zpl (min-width:1500px){.zqa-faelle{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zqa-fall{display:flex;flex-direction:column;align-items:flex-start;gap:var(--tbd-s2);padding:var(--tbd-s3);border-radius:14px;background:var(--tbd-line-weich);min-width:0;overflow-wrap:anywhere}
.zqa-fall>b{font-size:var(--tbd-t-sm);font-weight:750;color:var(--tbd-ink)}
.zqa-optionen{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0 0 0 1.25rem;min-width:0;width:100%}
.zqa-optionen li{display:flex;flex-direction:column;gap:2px;min-width:0}
.zqa-name{font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink)}
.zqa-optionen small,.zqa-fuss{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}

/* — Q6 16.6 : la prévision tirée des faits — */
.zqv-karte{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zqv-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
@container zpl (min-width:900px){.zqv-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zpl (min-width:1500px){.zqv-liste{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zqv-liste li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:2px var(--tbd-s2);padding:var(--tbd-s2) var(--tbd-s3);border-radius:12px;background:var(--tbd-line-weich);min-width:0;overflow-wrap:anywhere}
.zqv-liste li>b{font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink);min-width:0}
.zqv-zahl{font-size:var(--tbd-t-lg);font-weight:750;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zqv-liste li>small{grid-column:1/-1;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zqv-liste li[data-ton=gefahr] .zqv-zahl,.zqv-liste li[data-ton=gefahr]>b{color:var(--tbd-gefahr)}

/* — écran large : l'essentiel sous 1080 px — */
@container zpl (min-width:1500px){.zls .zpl-held{padding:var(--tbd-s4) var(--tbd-s6)}.zls-aus>li{gap:var(--tbd-s2);padding:var(--tbd-s2) var(--tbd-s4)}.zls-aus-optionen .zpl-knopf,.zls-aus-optionen .zp-aktion{min-height:36px}}

/* — étroit, en dernier — */
@container zpl (max-width:520px){.zls-aus-kopf{flex-direction:column}.zls-aus-h{flex-direction:row;align-items:baseline;gap:6px}.zls-aus-optionen>*{flex:1 1 100%}.zls .zpl-filter{width:100%;flex-wrap:nowrap}.zls .zpl-filter button{flex:1 1 0;justify-content:center;padding:0 6px}}
`;
