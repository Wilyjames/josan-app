// Z1-HF4 (13.12.2026) : la feuille de ReglerReste.jsx, à l'octet, partagée avec StoerungMelden.jsx — sortie du module pour rompre le
// cycle d'import BandReste → ReglerReste → reglerPremium/index.jsx → … → StundenKette → KettePremium → PremiumReste → BandReste
// (paquet rolldown d'un seul tenant : « init_BandReste is not a function », banc anciens-39/a1-stamm-konten-404).
export const ZRR_CSS = `
.zrr-tit{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px 6px;min-width:0}
.zrr-tit>span{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:0 10px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zrr-tit>span[data-abwesend]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zrr-tit>em{font-style:normal;font-size:var(--tbd-t-sm);color:var(--tbd-gefahr);font-weight:650}
.zrr-tit>small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
/* Revue d'intégration 13.12 : dans Regler › Übersicht, la colonne « Getragen von » reçoit des NOMS (hier : un nombre de
   Konten, 70 px) — elle s'élargit, la cellule peut rétrécir, le nom trop long finit en « … » (titre au survol). */
@container zpl (min-width:761px){.zpl-tabelle:has(.zrr-tit)>:is(.zr-ue-kopf,.zr-ue-zeile){grid-template-columns:minmax(0,1.2fr) minmax(0,1.4fr) minmax(0,1fr) 56px minmax(0,1.5fr)}}
.zr-ue-zeile>span:has(>.zrr-tit){min-width:0}
.zrr-tit>span{display:inline-block;line-height:24px}
.zrr-dossier{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zrr-hinweis{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);max-width:90ch}
.zrr-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zrr-liste>li{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"was quelle" "wert wert" "wer wer";gap:4px var(--tbd-s3);align-items:baseline;padding:var(--tbd-s3) var(--tbd-s4);border-top:1px solid var(--tbd-line-weich);min-width:0}
.zrr-liste>li:first-child{border-top:0}
@container zrr (min-width:900px){.zrr-liste>li{grid-template-columns:minmax(150px,190px) minmax(200px,1.1fr) minmax(200px,1fr) 150px;grid-template-areas:"wer was wert quelle";align-items:center}}
.zrr-was{grid-area:was;font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrr-wert{grid-area:wert;font-size:var(--tbd-t-md);font-weight:600;font-variant-numeric:tabular-nums;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrr-wert i{font-style:normal;color:var(--tbd-muted);padding:0 6px}
.zrr-wer{grid-area:wer;display:flex;flex-direction:column;gap:1px;font-size:var(--tbd-t-xs);color:var(--tbd-muted);min-width:0}
.zrr-wer b{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body);font-variant-numeric:tabular-nums}
.zrr-quelle{grid-area:quelle;justify-self:end;display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-body);white-space:nowrap}
.zrr-quelle[data-quelle=kette]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zrr-leer{margin:0;padding:var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zrr-huelle{container-type:inline-size;container-name:zrr;min-width:0}
.zrr-warn{margin:0;padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r);background:var(--tbd-warn-fl);color:var(--tbd-warn);font-size:var(--tbd-t-sm)}
.zrr-st{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.zrr-st .zrr-k{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 12px;border:1px solid var(--linie);border-radius:999px;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zrr-st .zrr-k[aria-pressed=true]{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}
.zrr-st .zrr-k[data-haupt]{border-color:transparent;background:var(--tinte);color:var(--flaeche)}
.zrr-st .zrr-k:disabled{opacity:.55;cursor:default}
.zrr-st .zrr-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zrr-frage{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund);font-size:var(--fs-md);color:var(--tinte)}
.zrr-frage small{flex:1 1 100%;font-size:var(--fs-sm);color:var(--tx-muted)}
.zrr-antwort{flex:1 1 100%;margin:0;font-size:var(--fs-md);font-weight:600}
.zrr-antwort[data-ton=ok]{color:var(--st-ok)}.zrr-antwort[data-ton=fehler]{color:var(--st-gefahr)}
@media(pointer:coarse){.zrr-st .zrr-k{min-height:44px}}
.zrr-ziele{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;container-type:inline-size;container-name:zrz}
.zrr-ziele h3{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px var(--tbd-s3);margin:0;font-size:var(--tbd-t-lg);font-weight:750;color:var(--tbd-ink)}
.zrr-ziele h3 small{font-size:var(--tbd-t-xs);font-weight:500;color:var(--tbd-muted)}
.zrr-ziele>ul{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@container zrz (min-width:700px){.zrr-ziele>ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zrz (min-width:1100px){.zrr-ziele>ul{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container zrz (min-width:1600px){.zrr-ziele>ul{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zrr-ziele>ul>li{display:flex;flex-direction:column;gap:6px;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zrr-ziele>ul>li>b{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}.zrr-ziele .zrz-herkunft{display:none}.zrr-ziele .zrz-liste{gap:0}.zrr-ziele .zrz-liste>li{padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich)}.zrr-ziele .zrz-liste>li:first-child{border-top:0}.zrr-ziele .zrz-liste>li>span{font-weight:600}.zrr-ziele .zrz-liste>li[data-messbar=nein]>span{font-weight:500}.zrr-ziele .zrz-liste>li[data-messbar=nein]>small{font-style:italic}
`;
