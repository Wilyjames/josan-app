// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LA FEUILLE PROPRE AUX ONGLETS DU REGLER PREMIUM (classes `zr-*`), au-dessus de
//  premium/leitstandStil.js. Seulement les jetons de la maison ; conteneur `zpl` (requêtes de conteneur : 390 → 1440 px).
// ============================================================

export const REGLER_CSS = `
/* — la CHAÎNE comme objectifs : un flux continu, maillon par maillon — */
.zr-kette{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.zr-kette>li{display:flex;flex-direction:column;min-width:0}
.zr-drop{display:flex;align-items:center;gap:var(--tbd-s2);min-height:24px;padding-left:calc(var(--tbd-s4) + 15px);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zr-drop::before{content:"";flex:none;width:2px;height:24px;border-radius:1px;background:var(--tbd-line)}
.zr-drop[data-ton=verlust]{color:var(--tbd-gefahr)}.zr-drop[data-ton=verlust]::before{background:color-mix(in oklab,var(--tbd-gefahr) 50%,var(--tbd-line))}
.zr-drop[data-ton=engpass]{color:var(--tbd-gefahr);font-weight:800}.zr-drop[data-ton=engpass]::before{width:4px;background:var(--tbd-gefahr)}
.zr-drop[data-ton=leer]::before{background:repeating-linear-gradient(180deg,var(--tbd-line) 0 3px,transparent 3px 6px)}
.zr-glied{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name zahl" "balken balken" "fuss fuss";align-items:center;gap:var(--tbd-s2) var(--tbd-s3);width:100%;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
@container zpl (min-width:760px){.zr-glied{grid-template-columns:minmax(180px,230px) minmax(0,1fr) minmax(130px,170px) minmax(120px,150px);grid-template-areas:"name balken zahl delta" "name fuss zahl delta";row-gap:6px;padding:var(--tbd-s3) var(--tbd-s5)}}
.zr-glied:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten)}
.zr-glied[aria-expanded=true]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten-hoch)}
.zr-glied[data-engpass]{border:2px solid var(--tbd-gefahr);background:color-mix(in oklab,var(--tbd-gefahr-fl) 70%,var(--tbd-card));box-shadow:0 0 0 4px color-mix(in oklab,var(--tbd-gefahr) 12%,transparent)}
.zr-glied[data-leer]{background:var(--tbd-bg)}
.zr-name{grid-area:name;display:flex;align-items:center;gap:var(--tbd-s3);min-width:0}
.zr-nr{display:inline-grid;place-items:center;flex:none;width:30px;height:30px;border-radius:999px;background:var(--tbd-ink);color:var(--tbd-card);font-size:var(--tbd-t-xs);font-weight:800}
.zr-glied[data-leer] .zr-nr{background:var(--tbd-line-weich);color:var(--tbd-muted)}
.zr-glied[data-engpass] .zr-nr{background:var(--tbd-gefahr);color:#fff}
.zr-name>span{display:flex;flex-direction:column;min-width:0}
.zr-name b{font-size:var(--tbd-t-md);font-weight:750;line-height:1.2;color:var(--tbd-ink)}
.zr-name small{font-size:var(--tbd-t-xs);line-height:1.35;color:var(--tbd-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zr-glied>.zpl-balken{grid-area:balken}
.zr-zahl{grid-area:zahl;display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0;text-align:right}
.zr-zahl b{font-size:var(--tbd-t-lg);font-weight:800;line-height:1.1;color:var(--tbd-ink);white-space:nowrap}
@container zpl (min-width:760px){.zr-zahl b{font-size:var(--tbd-t-xl)}}
.zr-zahl small{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted);white-space:nowrap}
.zr-glied[data-leer] .zr-zahl b{font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-muted);white-space:normal;max-width:8.5rem}
.zr-name b{overflow-wrap:normal;word-break:normal}
@container zpl (max-width:520px){.zr-glied[data-leer] .zr-zahl b{max-width:5.5rem;font-size:var(--tbd-t-xs)}}
.zr-delta{grid-area:delta;display:none;flex-direction:column;align-items:flex-end;gap:2px;text-align:right}
@container zpl (min-width:760px){.zr-delta{display:flex}}
.zr-delta b{font-size:var(--tbd-t-md);font-weight:800;white-space:nowrap;color:var(--tbd-ok)}
.zr-delta b[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zr-delta b[data-ton=leer]{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-muted)}
.zr-delta small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);white-space:nowrap}
.zr-fuss{grid-area:fuss;display:flex;flex-wrap:wrap;align-items:center;gap:6px var(--tbd-s2);min-width:0}
.zr-nur-schmal{display:inline-flex}
@container zpl (min-width:760px){.zr-nur-schmal{display:none}}

/* — le détail d'un objectif (sous sa ligne) — */
.zr-detail{display:flex;flex-direction:column;gap:var(--tbd-s3);margin-top:var(--tbd-s2);padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-left:4px solid var(--tbd-ink);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zr-detail[data-engpass]{border-left-color:var(--tbd-gefahr)}
.zr-hilft{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--tbd-s3);align-items:start;padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);background:var(--tbd-gold-blass)}
.zr-hilft>span:first-child{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:999px;background:var(--tbd-card);color:var(--tbd-gold-tief);font-weight:800}
.zr-hilft b{display:block;font-size:var(--tbd-t-xs);font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zr-hilft p{margin-top:2px;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-ink)}
.zr-soll{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zr-feld{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zr-feld input{width:4.5rem;border:0;background:transparent;color:var(--tbd-ink);font:inherit;text-align:right;outline:none}
@media(pointer:coarse){.zr-feld{min-height:44px}}

/* — les objectifs d'Ablauf : une liste triée par écart — */
.zr-ziele{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zr-ziel{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name zahl" "balken balken" "hilft hilft";align-items:center;gap:var(--tbd-s2) var(--tbd-s3);width:100%;min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
@container zpl (min-width:760px){.zr-ziel{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(110px,130px) minmax(130px,150px);grid-template-areas:"name balken zahl trend" "hilft hilft hilft hilft";padding:var(--tbd-s4) var(--tbd-s5)}}
.zr-ziel:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten)}
.zr-ziel[data-unter]{border-left:4px solid var(--tbd-gefahr)}
.zr-ziel-name{grid-area:name;display:flex;flex-direction:column;gap:2px;min-width:0}
.zr-ziel-name b{font-size:var(--tbd-t-md);font-weight:700;line-height:1.3;color:var(--tbd-ink);overflow-wrap:anywhere}
.zr-ziel-name small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zr-ziel>.zpl-balken{grid-area:balken}
.zr-ziel-zahl{grid-area:zahl;display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:right}
.zr-ziel-zahl b{font-size:var(--tbd-t-xl);font-weight:800;line-height:1;white-space:nowrap;color:var(--tbd-ink)}
.zr-ziel-zahl small{font-size:var(--tbd-t-xs);font-weight:700;white-space:nowrap;color:var(--tbd-ok)}
.zr-ziel-zahl small[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zr-ziel-trend{grid-area:trend;display:none;justify-content:flex-end}
@container zpl (min-width:760px){.zr-ziel-trend{display:flex}}
.zr-ziel-hilft{grid-area:hilft;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px var(--tbd-s3);min-width:0;padding-top:var(--tbd-s2);border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zr-ziel-hilft>span{min-width:0;flex:1 1 260px}
.zr-ziel-hilft>span>b{color:var(--tbd-gold-tief);font-weight:800}
.zr-ziel-hilft>i{font-style:normal;font-weight:700;color:var(--tbd-ink);white-space:nowrap}

/* — DÉTAIL d'un objectif d'Ablauf — */
.zr-wochen{position:relative;display:flex;align-items:flex-end;gap:6px;height:150px;padding:var(--tbd-s4) var(--tbd-s4) 26px;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zr-woche{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;height:100%}
.zr-woche>i{display:block;width:100%;max-width:36px;margin:0 auto;border-radius:6px 6px 2px 2px;background:color-mix(in oklab,var(--tbd-ink) 80%,var(--tbd-card))}
.zr-woche[data-unter]>i{background:color-mix(in oklab,var(--tbd-gefahr) 55%,var(--tbd-card))}
.zr-woche>small{position:absolute;bottom:-20px;left:0;right:0;text-align:center;font-size:var(--fs-3xs);color:var(--tbd-muted);white-space:nowrap;overflow:hidden}
.zr-sollinie{position:absolute;left:var(--tbd-s4);right:var(--tbd-s4);height:0;border-top:2px dashed var(--tbd-gold);pointer-events:none}
.zr-sollinie>span{position:absolute;right:0;top:-20px;padding:0 6px;border-radius:6px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief);font-size:var(--fs-3xs);font-weight:800}
.zr-hebel{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
.zr-hebel>li{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zr-hebel-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s2)}
.zr-hebel-kopf b{font-size:var(--tbd-t-md);font-weight:750;overflow-wrap:anywhere}
.zr-varianten{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zr-variante{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:100%;min-height:72px;padding:var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-bg);color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer}
.zr-variante b{font-size:var(--tbd-t-sm);font-weight:750}
.zr-variante span{font-size:var(--tbd-t-lg);font-weight:800;line-height:1}
.zr-variante small{font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-muted)}
.zr-variante small[data-ton=gut]{color:var(--tbd-ok)}.zr-variante small[data-ton=schlecht]{color:var(--tbd-gefahr)}
.zr-variante[aria-pressed=true]{border-color:var(--tbd-ink);background:var(--tbd-ink);color:var(--tbd-card)}
.zr-variante[aria-pressed=true] small{color:color-mix(in oklab,var(--tbd-card) 80%,transparent)}
.zr-variante:hover:not([aria-pressed=true]){border-color:var(--tbd-gold)}

/* — AVANT / APRÈS côte à côte — */
.zr-vergleich{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);align-items:stretch}
@container zpl (min-width:620px){.zr-vergleich{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}}
.zr-seite{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zr-seite[data-nachher]{border-color:var(--tbd-ink);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.zr-seite>span:first-child{font-size:var(--tbd-t-xs);font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.zr-seite>b{font-size:var(--fs-4xl,36px);font-weight:800;letter-spacing:-.02em;line-height:1.05}
.zr-seite>small{font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zr-vergleich[data-kompakt]{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:var(--tbd-s2)}
.zr-vergleich[data-kompakt] .zr-seite{padding:var(--tbd-s3)}
.zr-vergleich[data-kompakt] .zr-seite>b{font-size:var(--tbd-t-xxl)}
.zr-vergleich[data-kompakt] .zr-pfeil{display:grid}
.zr-vergleich[data-kompakt] .zr-seite>small{font-size:var(--tbd-t-xs)}
.zr-vergleich[data-kompakt] .zr-effekt{font-size:var(--tbd-t-xs);padding:0 8px}
.zr-seite>small{overflow-wrap:normal;word-break:normal}
.zr-pfeil{display:none;place-items:center;color:var(--tbd-muted);font-size:var(--tbd-t-xl);font-weight:800}
@container zpl (min-width:620px){.zr-pfeil{display:grid}}
.zr-effekt{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;min-height:28px;padding:0 12px;border-radius:999px;font-size:var(--tbd-t-sm);font-weight:800;background:var(--tbd-line-weich);color:var(--tbd-body)}
.zr-effekt[data-ton=gut]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zr-effekt[data-ton=schlecht]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zr-profilwahl{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.zr-profil{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer}
.zr-profil[aria-pressed=true]{border-color:var(--tbd-gefahr);background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zr-profil[aria-pressed=true]::before{content:"";width:8px;height:8px;border-radius:999px;background:var(--tbd-gefahr)}
@media(pointer:coarse){.zr-profil{min-height:42px}}
.zr-zeilen{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zr-zeilen>li{display:grid;grid-template-columns:minmax(0,9rem) minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);font-size:var(--tbd-t-sm)}
.zr-zeilen>li>span:first-child{font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zr-zeilen>li>b{font-weight:800;white-space:nowrap}
.zr-zeilen .zr-doppel{display:flex;flex-direction:column;gap:3px;min-width:0}
.zr-ab{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--tbd-s3)}
@container zpl (max-width:620px){.zr-ab{grid-template-columns:minmax(0,1fr)}}
.zr-sz{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--tbd-s2) var(--tbd-s3);align-items:start;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zr-sz[data-wahl]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten)}
.zr-sz-buchstabe{display:inline-grid;place-items:center;justify-self:start;min-width:32px;height:32px;padding:0 6px;border-radius:10px;background:var(--tbd-line-weich);color:var(--tbd-muted);font-weight:800}
.zr-sz[data-wahl] .zr-sz-buchstabe{background:var(--tbd-ink);color:var(--tbd-card)}
.zr-sz h4{font-size:var(--tbd-t-sm);font-weight:700;line-height:1.4;overflow-wrap:anywhere;color:var(--tbd-ink)}
.zr-sz>div{display:flex;flex-direction:column;gap:6px;min-width:0}

/* — SELBSTSTÄNDIGKEIT — */
.zr-verteilung{display:flex;height:16px;border-radius:999px;overflow:hidden;background:var(--tbd-line-weich)}
.zr-verteilung>i{display:block;height:100%}
.zr-v1{background:color-mix(in oklab,var(--tbd-ink) 25%,var(--tbd-card))}
.zr-v2{background:color-mix(in oklab,var(--tbd-ink) 50%,var(--tbd-card))}
.zr-v3{background:color-mix(in oklab,var(--tbd-ink) 78%,var(--tbd-card))}
.zr-v4{background:var(--tbd-gold)}
.zr-stufen-leg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s2) var(--tbd-s4);margin:0;padding:0;list-style:none}
@container zpl (min-width:760px){.zr-stufen-leg{grid-template-columns:repeat(5,minmax(0,1fr))}}
.zr-stufen-leg li{display:flex;flex-direction:column;gap:2px;min-width:0}
.zr-stufen-leg b{display:flex;align-items:center;gap:6px;font-size:var(--tbd-t-sm);font-weight:750}
.zr-stufen-leg b i{display:inline-block;width:10px;height:10px;border-radius:3px}
.zr-stufen-leg small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);line-height:1.35}
.zr-auto{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
.zr-auto>li{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
@container zpl (min-width:900px){.zr-auto>li{grid-template-columns:minmax(0,1fr) minmax(360px,420px);align-items:center;column-gap:var(--tbd-s5)}}
.zr-auto h4{font-size:var(--tbd-t-md);font-weight:700;line-height:1.35;overflow-wrap:anywhere}
.zr-auto-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px var(--tbd-s2);margin-top:6px;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zr-auto-rechts{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zr-fehlt{display:flex;align-items:flex-start;gap:6px;font-size:var(--tbd-t-xs);line-height:1.45;color:var(--tbd-body)}
.zr-fehlt[data-zustand=bereit]{color:var(--tbd-ok);font-weight:700}
.zr-fehlt[data-zustand=frei]{color:var(--tbd-muted)}
.zr-fehlt[data-zustand=grenze],.zr-fehlt[data-zustand=spaeter]{color:var(--tbd-muted)}

/* — ÜBERSICHT — */
.zr-ue-kopf,.zr-ue-zeile{display:grid;grid-template-columns:minmax(0,1.1fr) 70px minmax(0,1fr) 70px minmax(0,2.2fr);align-items:center;gap:var(--tbd-s3);padding:var(--tbd-s3) var(--tbd-s5)}
.zr-ue-kopf>span:nth-child(2),.zr-ue-kopf>span:nth-child(4),.zr-ue-zeile>span:nth-child(2),.zr-ue-zeile>span:nth-child(4){text-align:right} @container zpl (min-width:761px){.zpl-tabelle:has(.zrr-tit)>:is(.zr-ue-kopf,.zr-ue-zeile){grid-template-columns:minmax(0,1.2fr) minmax(0,1.5fr) minmax(0,1fr) 70px minmax(0,1.5fr)}.zpl-tabelle:has(.zrr-tit)>:is(.zr-ue-kopf,.zr-ue-zeile)>span:nth-child(2){text-align:left}}@container zpl (max-width:760px){.zpl-tabelle:has(.zrr-tit)>.zr-ue-zeile{grid-template-areas:"profil profil" "konten konten" "vertretung fristen" "zeilen zeilen"}.zpl-tabelle:has(.zrr-tit)>.zr-ue-zeile>span:nth-child(2){text-align:left}}/* ULTRA HOTFIX 14.12 : la grille à 5 colonnes des lignes à Titulare, posée sans condition, écrasait la grille du téléphone ; au téléphone, les noms ont leur propre ligne */.zpl-tabelle .zr-ue-zeile .zrr-tit{justify-content:flex-start}
.zr-ue-zeile{font-size:var(--tbd-t-sm)}
.zr-ue-zeile[data-abwesend]{background:color-mix(in oklab,var(--tbd-warn-fl) 55%,var(--tbd-card))}
.zr-ue-profil{display:flex;flex-direction:column;gap:2px;min-width:0}
.zr-ue-profil b{font-weight:750;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zr-ue-profil small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zr-ue-zeilen{display:flex;flex-direction:column;gap:4px;min-width:0}
.zr-ue-zeilen>span{display:flex;justify-content:space-between;gap:var(--tbd-s2);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zr-ue-zeilen>span b{color:var(--tbd-ink);font-weight:750;white-space:nowrap}
/* Z1 HF2 (13.12) : « Zeilen und Stufen » a la plus grande part de la ligne (les niveaux tiennent sur une ligne à 1920 en page) ; le total ne se coupe jamais */
.zr-ue-zeilen>span>span{min-width:0}
.zr-ue-vertretung{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@container zpl (max-width:760px){
  .zr-ue-kopf{display:none}
  .zr-ue-zeile{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"profil konten" "vertretung fristen" "zeilen zeilen";gap:var(--tbd-s2) var(--tbd-s3);padding:var(--tbd-s4)}
  .zr-ue-zeile>:nth-child(1){grid-area:profil}.zr-ue-zeile>:nth-child(2){grid-area:konten}.zr-ue-zeile>:nth-child(3){grid-area:vertretung}.zr-ue-zeile>:nth-child(4){grid-area:fristen}.zr-ue-zeile>:nth-child(5){grid-area:zeilen}
}
.zr-schmal-label{display:none;font-size:var(--tbd-t-xs);color:var(--tbd-muted);font-weight:600}
@container zpl (max-width:760px){.zr-schmal-label{display:inline}}

/* — VERLAUF (chronologie) — */
.zr-tage{display:flex;flex-direction:column;gap:var(--tbd-s5);margin:0;padding:0;list-style:none}
.zr-tag>h4{margin:0 0 var(--tbd-s2);font-size:var(--tbd-t-xs);font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.zr-chrono{position:relative;display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0 0 0 22px;list-style:none}
.zr-chrono::before{content:"";position:absolute;left:6px;top:8px;bottom:8px;width:2px;border-radius:1px;background:var(--tbd-line-weich)}
.zr-ereignis{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px var(--tbd-s3);padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zr-ereignis::before{content:"";position:absolute;left:-21px;top:18px;width:12px;height:12px;border-radius:999px;background:var(--tbd-card);border:3px solid var(--tbd-ink)}
.zr-ereignis[data-art=frist]::before{border-color:var(--tbd-info)}
.zr-ereignis[data-art=soll]::before{border-color:var(--tbd-gold)}
.zr-ereignis[data-art=autonomie]::before{border-color:var(--tbd-ok)}
.zr-ereignis[data-art=szenario]::before{border-color:var(--tbd-warn)}
.zr-ereignis>div{display:flex;flex-direction:column;gap:4px;min-width:0}
.zr-ereignis b{font-size:var(--tbd-t-sm);font-weight:750;color:var(--tbd-ink)}
.zr-ereignis small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:anywhere}
.zr-ereignis time{font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-muted);white-space:nowrap}
.zr-wechsel{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:var(--tbd-t-sm)}
.zr-wechsel>s{color:var(--tbd-muted);text-decoration-thickness:1px}
.zr-wechsel>b{padding:0 8px;border-radius:6px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief)}
/* — LE MONITEUR DU BUREAU (2560 × 1080, 21:9) et 1920 : la page s'élargit, le contenu passe en deux colonnes — */
.zrg-ueber[data-seite].tb-modul[data-design]:has(.zpl){max-width:none}
.zrg-ueber[data-seite]:has(.zpl) .zrg-panel{max-width:min(2320px,100%)}
@media(min-width:1800px){
  .zpl:is([data-anker="zwilling.regler.premium.ziele"],[data-anker="zwilling.regler.premium.szenarien"],[data-anker="zwilling.regler.premium.ziel"]){display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:start;column-gap:var(--tbd-s5)}
  .zpl:is([data-anker="zwilling.regler.premium.ziele"],[data-anker="zwilling.regler.premium.szenarien"],[data-anker="zwilling.regler.premium.ziel"])>:is(style,.zpl-held,.zpl-zahlen,.zpl-knopf,.zpl-leer,.zpl-skelett){grid-column:1/-1}
  .zpl[data-anker="zwilling.regler.premium.ziel"]{grid-auto-flow:row dense}
  .zpl[data-anker="zwilling.regler.premium.autonomie"] .zr-stufen-leg{grid-template-columns:repeat(2,minmax(0,1fr))}
  .zpl[data-anker="zwilling.regler.premium.autonomie"] .zr-auto{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .zpl[data-anker="zwilling.regler.premium.autonomie"] .zr-auto>li{grid-template-columns:minmax(0,1fr)}
  .zpl .zpl-held{padding:var(--tbd-s5) var(--tbd-s6)}
  .zpl .zpl-held .zpl-text{max-width:110ch}
  .zpl .zpl-held h2{max-width:none}
  .zpl .zr-glied{padding-block:10px}
  .zpl[data-anker="zwilling.regler.premium.verlauf"] .zr-tage{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));align-items:start;gap:var(--tbd-s5)}
}

/* — Z1 HF2 (13.12) : Übersicht et Selbstständigkeit passent en deux colonnes selon la LARGEUR RÉELLE du Regler (conteneur zp, le cadre premium autour de .zpl — un conteneur ne se règle pas lui-même),
     plus selon l'écran : le Regler en fenêtre garde 1180 px même sur le 2560 × 1080, sa colonne de tête tombait à ~370 px (titre
     coupé mot à mot). En deux colonnes, la tête s'empile (titre, phrase, puis le chiffre) dans sa colonne. — */
@container zp (min-width:1500px){
  .zpl:is([data-anker="zwilling.regler.premium.autonomie"],[data-anker="zwilling.regler.premium.uebersicht"]){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);grid-template-rows:auto 1fr;align-items:start;column-gap:var(--tbd-s5)}
  .zpl:is([data-anker="zwilling.regler.premium.autonomie"],[data-anker="zwilling.regler.premium.uebersicht"])>.zpl-karte:last-of-type{grid-column:2;grid-row:1/span 2}
  .zpl:is([data-anker="zwilling.regler.premium.autonomie"],[data-anker="zwilling.regler.premium.uebersicht"])>:is(.zpl-held,.zpl-zahlen,.zpl-karte:not(:last-of-type)){grid-column:1}
  .zpl[data-anker="zwilling.regler.premium.uebersicht"]>.zpl-zahlen{grid-template-columns:repeat(2,minmax(0,1fr))}
  .zpl[data-anker="zwilling.regler.premium.uebersicht"]{grid-template-rows:auto auto 1fr}
  .zpl[data-anker="zwilling.regler.premium.uebersicht"]>.zpl-karte:last-of-type{grid-row:1/span 3}
  .zpl:is([data-anker="zwilling.regler.premium.autonomie"],[data-anker="zwilling.regler.premium.uebersicht"])>.zpl-held{grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--tbd-s4)}
  .zpl:is([data-anker="zwilling.regler.premium.autonomie"],[data-anker="zwilling.regler.premium.uebersicht"])>.zpl-held .zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0;padding-top:var(--tbd-s4);border-top:1px solid var(--tbd-line-weich)}
}

/* — GLIEDER (Regler complet) : la chaîne d'un coup d'œil puis chaque maillon, dépliable — */
.zpl .zp-kette{margin:0}
.zrv-erst{padding:0;overflow:hidden}
.zrv-erst>.zp-erst{margin:0;border:0;border-radius:inherit}
/* kit D1 (premium/stil.js l. 66-68) : une règle tronquée met chaque valeur en rouge — ici seule la valeur d'un goulot l'est */
.zpl .zp-glied-wert{color:var(--tbd-muted)}
.zpl .zp-glied[data-stand=gefahr] .zp-glied-wert{color:var(--tbd-gefahr)}
.zpl .zp-glied[data-stand=warn] .zp-glied-wert{color:var(--tbd-warn)}
.zrv-kopf .zr-name small{white-space:normal;overflow:visible}
.zrv-glieder{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zrv-glied{display:flex;flex-direction:column;min-width:0;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zrv-glied[data-stand=ungemessen]{background:var(--tbd-bg)}
.zrv-glied[data-engpass]{border:2px solid var(--tbd-gefahr);box-shadow:0 0 0 4px color-mix(in oklab,var(--tbd-gefahr) 12%,transparent)}
.zrv-glied[data-engpass] .zr-nr{background:var(--tbd-gefahr);color:#fff}
.zrv-glied[data-stand=ungemessen] .zr-nr{background:var(--tbd-line-weich);color:var(--tbd-muted)}
.zrv-kopf{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"name zahl" "balken balken" "status status";align-items:center;gap:var(--tbd-s2) var(--tbd-s3);width:100%;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:0;border-radius:inherit;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.zrv-kopf>.zr-name{grid-area:name}.zrv-kopf>.zpl-balken{grid-area:balken}.zrv-kopf>.zr-zahl{grid-area:zahl}
.zrv-status{grid-area:status;display:flex;flex-wrap:wrap;align-items:center;gap:6px var(--tbd-s3);min-width:0}
@container zpl (min-width:760px){.zrv-kopf{grid-template-columns:minmax(190px,240px) minmax(0,1fr) minmax(150px,180px) minmax(170px,210px);grid-template-areas:"name balken zahl status"}.zrv-status{flex-direction:column;align-items:flex-start;gap:4px}}
.zrv-kopf[aria-expanded=true]{border-bottom:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l) var(--tbd-r-l) 0 0}
.zrv-mehr{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);padding:var(--tbd-s4)}
.zrv-drei{grid-template-columns:repeat(3,minmax(0,1fr))}
@container zpl (min-width:760px){.zrv-drei{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zrv-drei .zpl-zahl{padding:var(--tbd-s3)}
.zrv-drei .zpl-zahl small{overflow-wrap:anywhere}
.zrv-hebel-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px var(--tbd-s3)}
.zrv-hebel-kopf b{font-size:var(--tbd-t-sm);font-weight:750;color:var(--tbd-ink)}
.zrv-hebel-kopf small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrv-quer{display:flex;flex-direction:column;gap:2px;margin:0;padding:var(--tbd-s3);border-radius:var(--tbd-r);border:1px dashed var(--tbd-line);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zrv-quer b{font-size:var(--tbd-t-xs);font-weight:750;color:var(--tbd-gold-tief)}
.zrv-quer small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrv-hebel{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zrv-hebel>li{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);padding:var(--tbd-s3);border-radius:var(--tbd-r);background:var(--tbd-bg);min-width:0}
.zrv-hebel-text,.zrv-hebel-wert{display:flex;flex-direction:column;gap:2px;min-width:0}
.zrv-hebel-text b{font-size:var(--tbd-t-sm);font-weight:700;line-height:1.35;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrv-hebel-text small,.zrv-hebel-wert small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrv-hebel-wert{align-items:flex-end;text-align:right}
.zrv-hebel-wert b{font-size:var(--tbd-t-md);font-weight:800;white-space:nowrap;color:var(--tbd-ink)}

/* — FRISTEN — */
.zrv-fristen-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s5);align-items:start;min-width:0} .zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr)}.zrv-fristen-raster>.zpl-held .zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0}
@container zpl (min-width:1000px){.zrv-fristen-raster{grid-template-columns:minmax(0,1.7fr) minmax(380px,1fr);grid-template-rows:auto 1fr}.zrv-fristen-raster>.zpl-held{grid-column:2;grid-row:1}.zrv-fristen-raster>.zrv-form{grid-column:2;grid-row:2}.zrv-fristen-raster>[data-anker="zwilling.regler.fristen"]{grid-column:1;grid-row:1/span 2}}@container zpl (min-width:1000px){.zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--tbd-s4)}.zrv-fristen-raster>.zpl-held .zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0}}/* Q10 : la colonne de droite (380-725 px) gardait 12rem au chiffre et 90 px au titre à 1440 (« eingesteIlt » coupé) — empilé comme Autonomie/Übersicht */
/* Revue d'intégration 13.12 : dans la colonne de droite (380–400 px), le Held suivait la largeur de TOUTE la page (container zpl ≥ 760 px) :
   texte et chiffre côte à côte, le chiffre à 12rem, le titre à ~90 px (« Standa-rd. »). Dans cette colonne, il s'empile toujours. */
@container zpl (min-width:1000px){.zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3)}.zrv-fristen-raster>.zpl-held>.zpl-held-zahl{align-items:flex-start;text-align:left;min-width:0}}
.zrv-fristen{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zrv-frist{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zrv-frist[data-eigen]{border-left:4px solid var(--tbd-gold)}
.zrv-frist[data-gewaehlt]{border-color:var(--tbd-ink);box-shadow:var(--tbd-schatten)}
.zrv-frist-text{display:flex;flex-direction:column;gap:4px;min-width:0}
.zrv-frist-oben{display:flex;flex-wrap:wrap;align-items:center;gap:6px var(--tbd-s2);min-width:0}
.zrv-frist-oben small,.zrv-frist-text>small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrv-frist-text>b{font-size:var(--tbd-t-md);font-weight:700;line-height:1.35;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrv-frist-wert{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0;text-align:right}
.zrv-frist-wert>b{font-size:var(--tbd-t-lg);font-weight:800;white-space:nowrap;color:var(--tbd-ink)}
.zrv-frist[data-eigen] .zrv-frist-wert>b{color:var(--tbd-gold-tief)}
.zrv-frist-wert>small{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zrv-feldgruppe{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zrv-feldgruppe>span,.zrv-feldname{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.04em;color:var(--tbd-muted)}
.zrv-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.zrv-chip{display:inline-flex;align-items:center;min-height:36px;max-width:100%;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;line-height:1.25;text-align:left;cursor:pointer;overflow-wrap:anywhere}
.zrv-chip[aria-pressed=true]{border-color:var(--tbd-ink);background:var(--tbd-ink);color:var(--tbd-card)}
@media(pointer:coarse){.zrv-chip{min-height:42px}}
.zrv-feld{width:100%;min-width:0;min-height:40px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm)}
.zrv-feld:focus{outline:2px solid var(--tbd-ink);outline-offset:1px}
.zrv-wert{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);min-width:0}
.zrv-wert>.zrv-feld{width:7rem;flex:none}
.zrv-aktionen{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--tbd-s2)}
.zrv-aktionen[data-mitte]{justify-content:center}
.zrv-grund{text-align:right}
.zrv-grund[data-mitte]{text-align:center;margin-top:calc(-1 * var(--tbd-s2))}

/* — VERGLEICH — */
.zrv-seite>div{gap:var(--tbd-s2)}
.zrv-vtab{display:flex;flex-direction:column;min-width:0}
.zrv-vzeile{display:grid;grid-template-columns:minmax(0,1.6fr) repeat(3,minmax(0,1fr));align-items:center;gap:var(--tbd-s3);padding:var(--tbd-s3) 0;border-top:1px solid var(--tbd-line-weich)}
.zrv-vkopf{border-top:0;padding-top:0}
.zrv-vkopf>span{font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-muted)}
.zrv-vkopf>span:not(:first-child){text-align:right}
.zrv-v-name{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrv-v-name small{font-size:var(--tbd-t-xs);font-weight:500;color:var(--tbd-muted)}
.zrv-v-wert{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0;text-align:right}
.zrv-v-wert b{font-size:var(--tbd-t-lg);font-weight:800;color:var(--tbd-ink);white-space:nowrap}
.zrv-v-wert[data-spalte=heute] b{font-weight:650;color:var(--tbd-body)}
.zrv-v-wert small{display:inline-flex;align-items:center;gap:6px;font-size:var(--tbd-t-xs);color:var(--tbd-muted);white-space:nowrap}
.zrv-v-wert[data-ton=gut] b{color:var(--tbd-ok)}
.zrv-besser{font-style:normal;padding:0 6px;border-radius:999px;background:var(--tbd-ok-fl);color:var(--tbd-ok);font-size:var(--tbd-t-xs);font-weight:700}
.zrv-v-wert[data-ton=schlecht] b{color:var(--tbd-body)}

/* — le moniteur large pour les trois onglets du Regler complet — */
@media(min-width:1800px){
  .zpl[data-anker="zwilling.regler.premium.glieder"]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.1fr);grid-template-rows:auto auto auto 1fr;align-items:start;column-gap:var(--tbd-s5)}
  .zpl[data-anker="zwilling.regler.premium.glieder"]>:is(style,.zpl-skelett){grid-column:1/-1}
  .zpl[data-anker="zwilling.regler.premium.glieder"]>:is(.zpl-held,.zpl-leer,.zrv-erst,.zrv-ueberblick,.zrv-gesamt){grid-column:1}
  .zpl[data-anker="zwilling.regler.premium.glieder"]>.zrv-liste{grid-column:2;grid-row:1/span 4}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-kopf{padding-block:10px}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-mehr{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:start;column-gap:var(--tbd-s5);padding:var(--tbd-s3) var(--tbd-s4)}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-mehr>.zrv-drei{grid-column:1;grid-row:1/span 2}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-mehr>.zrv-quer{grid-column:1;grid-row:3}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-mehr>.zpl-reihe{grid-column:1;grid-row:4}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-mehr>.zrv-hebel-kopf{grid-column:2;grid-row:1}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-mehr>:is(.zrv-hebel,p.zpl-leise){grid-column:2;grid-row:2/span 3}
  .zpl[data-anker="zwilling.regler.premium.glieder"] .zrv-drei .zpl-zahl{padding:10px var(--tbd-s3)}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-fristen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-frist{grid-template-columns:minmax(0,1fr) auto;row-gap:2px;padding:10px var(--tbd-s4)}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-frist>.zpl-knopf{min-height:34px}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-frist-text{gap:2px}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-frist-wert>b{font-size:var(--tbd-t-md)}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-frist-text{grid-column:1/-1}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-frist-wert{flex-direction:row;align-items:center;justify-content:flex-start;gap:var(--tbd-s2);text-align:left}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-fristen-raster{grid-template-columns:minmax(0,1.9fr) minmax(400px,1fr)}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-fristen-raster>.zpl-held{padding:var(--tbd-s5)}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-fristen-raster>.zpl-held h2{font-size:var(--tbd-t-xl)}
  .zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-form .zrv-chip{min-height:32px}
  @media(min-width:2400px){.zpl[data-anker="zwilling.regler.premium.fristen"] .zrv-fristen{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .zpl[data-anker="zwilling.regler.premium.vergleich"]{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);align-items:start;column-gap:var(--tbd-s5)}
  .zpl[data-anker="zwilling.regler.premium.vergleich"]>:is(style,.zpl-held,.zpl-skelett){grid-column:1/-1}
}

/* — les règles étroites, en dernier (elles l'emportent sur les règles de base) — */
@container zpl (max-width:520px){.zrv-modul{display:none}.zrv-hebel>li{grid-template-columns:minmax(0,1fr) auto}.zrv-hebel>li>.zpl-knopf{grid-column:1/-1;justify-self:start}.zrv-frist{grid-template-columns:minmax(0,1fr) auto}.zrv-frist-text{grid-column:1/-1}.zrv-frist-wert{flex-direction:row;align-items:center;justify-content:flex-start;gap:var(--tbd-s2);text-align:left}.zrv-drei{grid-template-columns:minmax(0,1fr)}.zrv-drei .zpl-zahl{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:var(--tbd-s3)}.zrv-drei .zpl-zahl small{grid-column:1/-1}.zrv-vzeile{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:6px}.zrv-vzeile>.zrv-v-name{grid-column:1/-1}.zrv-v-wert small{flex-wrap:wrap;justify-content:flex-end;row-gap:2px}.zrv-vkopf>span:first-child{display:none}.zrv-grund{text-align:left}.zr-sz{grid-template-columns:minmax(0,1fr)}.zr-zeilen>li{grid-template-columns:minmax(0,1fr) auto;row-gap:4px}.zr-zeilen .zr-doppel{grid-column:1/-1;grid-row:2}}
`;
