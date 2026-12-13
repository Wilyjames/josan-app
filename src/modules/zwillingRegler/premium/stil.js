// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LE LANGAGE VISUEL PREMIUM COMMUN DU MODULE « REGLER » (et des écrans Zwilling voisins).
//  Une seule feuille (classes `zp-*`) que Regler, « Digitaler Zwilling » et « Mein digitaler Zwilling » peuvent reprendre.
//  Le même langage que la « Kette der Stunde » premium (HF1, kettePremium/KettePremium.jsx) : œil doré en capitales,
//  titre fort, chiffres tabulaires, barre Ist noire, « offen » hachuré, perte rouge, repère Soll doré, goulot encadré de
//  rouge, carte « nuit » pour le chiffre qui compte. Seulement les jetons de la maison (--tbd-*, --fs-*), clair et sombre.
//  Aucune règle ne sort de `.zp` (sauf le polissage de l'en-tête du panneau Regler, limité à un panneau qui contient `.zp`).
// ============================================================

export const PREMIUM_CSS = `
.zp{display:flex;flex-direction:column;gap:var(--tbd-s5);min-width:0;hyphens:manual;-webkit-hyphens:manual;container-type:inline-size;container-name:zp;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zp *{box-sizing:border-box}
.zp :is(h2,h3,h4,p){margin:0}
.zp-auge{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zp-leise{font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
.zp-text{font-size:var(--tbd-t-sm);line-height:1.55;color:var(--tbd-body)}

/* — le HÉROS : une phrase, un chiffre fort — */
.zp-held{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:linear-gradient(135deg,color-mix(in oklab,var(--tbd-gold) 9%,var(--tbd-card)),var(--tbd-card) 58%);box-shadow:var(--tbd-schatten);overflow:hidden}
@container zp (min-width:760px){.zp-held{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s6);padding:var(--tbd-s6)}}
.zp-held h2{margin-top:6px;font-size:var(--tbd-t-xl);font-weight:750;letter-spacing:-.015em;line-height:1.25;color:var(--tbd-ink);max-width:40ch}
@container zp (min-width:760px){.zp-held h2{font-size:var(--tbd-t-xxl)}}
.zp-held .zp-text{margin-top:var(--tbd-s2);max-width:62ch}
.zp-held-zahl{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0}
@container zp (min-width:760px){.zp-held-zahl{align-items:flex-end;text-align:right;min-width:12rem}}
.zp-held-zahl b{font-size:var(--fs-5xl,44px);font-weight:800;letter-spacing:-.03em;line-height:1;color:var(--tbd-ink)}
.zp-held-zahl span{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
.zp-held-zahl small{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zp-held-zahl small[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zp-held-zahl small[data-ton=ok]{color:var(--tbd-ok)}
.zp-held-chips{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin-top:var(--tbd-s3)}

/* — les CHIFFRES CLÉS — */
.zp-zahlen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@container zp (min-width:760px){.zp-zahlen{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zp-zahl{display:flex;flex-direction:column;gap:4px;min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zp-zahl>span{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zp-zahl>b{font-size:var(--tbd-t-xxl);font-weight:750;letter-spacing:-.02em;line-height:1.1;color:var(--tbd-ink);overflow-wrap:anywhere}
.zp-zahl>small{font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-body)}
.zp-zahl[data-ton=gefahr]{background:var(--tbd-gefahr-fl);border-color:color-mix(in oklab,var(--tbd-gefahr) 30%,transparent)}
.zp-zahl[data-ton=gefahr]>:is(b,span){color:var(--tbd-gefahr)}
.zp-zahl[data-ton=ok]>b{color:var(--tbd-ok)}
.zp-zahl[data-ton=nacht]{background:var(--tbd-nacht);border-color:transparent}
.zp-zahl[data-ton=nacht]>span{color:color-mix(in oklab,var(--tbd-nacht-text) 70%,transparent)}
.zp-zahl[data-ton=nacht]>:is(b,small){color:var(--tbd-nacht-text)}

/* — titres de partie — */
.zp-teil{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--tbd-s2) var(--tbd-s4);min-width:0}
.zp-teil>div{display:flex;flex-direction:column;gap:4px;min-width:0}
.zp-teil h3{font-size:var(--tbd-t-lg);font-weight:750;letter-spacing:-.01em;color:var(--tbd-ink)}
.zp-karte{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
@container zp (max-width:520px){.zp-karte{padding:var(--tbd-s4)}}

/* — la BARRE (même sémantique que la Kette premium) — */
.zp-balken{position:relative;display:flex;height:12px;min-width:0;border-radius:999px;background:var(--tbd-line-weich)}
.zp-balken>i{display:block;height:100%;flex:none}
.zp-balken>i:first-child{border-radius:999px 0 0 999px}
.zp-balken>i:last-of-type{border-radius:0 999px 999px 0}
.zp-balken>i:only-of-type{border-radius:999px}
.zp-b-ist{background:var(--tbd-ink)}
.zp-b-gut{background:var(--tbd-ok)}
.zp-b-warn{background:var(--tbd-warn)}
.zp-b-gefahr{background:var(--tbd-gefahr)}
.zp-b-offen{background:repeating-linear-gradient(135deg,var(--tbd-warn) 0 3px,var(--tbd-warn-fl) 3px 6px)}
.zp-b-verlust{background:color-mix(in oklab,var(--tbd-gefahr) 38%,transparent)}
.zp-balken[data-leer]{background:transparent;border:1px dashed var(--tbd-line)}
.zp-balken[data-duenn]{height:8px}
.zp-soll{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;border-radius:2px;background:var(--tbd-gold);box-shadow:0 0 0 2px var(--tbd-card)}
.zp-legende{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zp-legende span{display:inline-flex;align-items:center;gap:6px}
.zp-legende i{display:inline-block;width:14px;height:8px;border-radius:3px}
.zp-legende i.zp-l-soll{width:3px;height:12px;border-radius:2px;background:var(--tbd-gold)}

/* — MARQUES et BOUTONS — */
.zp-marke{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:0 10px;border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-bg);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-body);white-space:nowrap}
.zp-marke[data-ton=gefahr]{background:var(--tbd-gefahr);border-color:transparent;color:#fff}
.zp-marke[data-ton=gefahr-leise]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}
.zp-marke[data-ton=warn]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zp-marke[data-ton=ok]{background:var(--tbd-ok-fl);border-color:transparent;color:var(--tbd-ok)}
.zp-marke[data-ton=info]{background:var(--tbd-info-fl);border-color:transparent;color:var(--tbd-info)}
.zp-marke[data-ton=gold]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zp-marke[data-ton=leer]{border-style:dashed;background:transparent;color:var(--tbd-muted)}
.zp-knopf{display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:40px;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;cursor:pointer;white-space:nowrap;text-decoration:none;transition:background var(--tbd-tr),border-color var(--tbd-tr)}
.zp-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zp-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zp-knopf[data-haupt]:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-ink) 86%,var(--tbd-gold));color:var(--tbd-card)}
.zp-knopf[data-leise]{border-color:transparent;background:transparent;color:var(--tbd-gold-tief);padding:0 var(--tbd-s2)}
.zp-knopf[data-leise]:hover:not(:disabled){background:var(--tbd-gold-blass)}
.zp-knopf:disabled{opacity:.45;cursor:default}
.zp :is(button,a,input):focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zp-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zp-reihe[data-ende]{justify-content:flex-end}
@media(pointer:coarse){.zp-knopf{min-height:44px}}

/* — FILTRES (contrôle segmenté, jamais de liste déroulante) et RECHERCHE — */
.zp-filter{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:4px;border-radius:14px;background:var(--tbd-line-weich);width:max-content;max-width:100%}
.zp-filter button{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 var(--tbd-s3);border:0;border-radius:10px;background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zp-filter button small{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zp-filter button[aria-checked=true]{background:var(--tbd-card);color:var(--tbd-ink);box-shadow:0 1px 2px color-mix(in oklab,var(--tbd-ink) 14%,transparent),0 0 0 1px color-mix(in oklab,var(--tbd-ink) 5%,transparent)}
.zp-filter button[aria-checked=true] small{color:var(--tbd-gold-tief)}
@media(pointer:coarse){.zp-filter button{min-height:40px}}
.zp-suche{display:flex;align-items:center;gap:var(--tbd-s2);min-height:44px;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-muted);min-width:0}
.zp-suche input{flex:1;min-width:0;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);outline:none}
.zp-suche:focus-within{border-color:var(--tbd-ring)}

/* — DÉPLIABLE en une ligne (jamais une grille de cartes vides) — */
.zp-auf{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);width:100%;min-height:52px;padding:var(--tbd-s3) var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;text-align:left;cursor:pointer}
.zp-auf:hover{background:var(--tbd-card);border-style:solid}
.zp-auf>span:nth-child(2){min-width:0}
.zp-auf small{display:block;margin-top:2px;font-weight:500;color:var(--tbd-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zp-auf>i{font-style:normal;font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-gold-tief);white-space:nowrap}
.zp-auf-ikon{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--tbd-line-weich);color:var(--tbd-muted)}
.zp-wolke{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:var(--tbd-s3) var(--tbd-s4);list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zp-wolke li{display:inline-flex;max-width:100%}
.zp-wolke button,.zp-wolke span{max-width:100%;min-height:30px;padding:0 10px;border:1px solid var(--tbd-line-weich);border-radius:999px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-xs);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center}

/* — ÉTAT VIDE et ÉCHEC élégants — */
.zp-leer{display:flex;flex-direction:column;align-items:center;gap:var(--tbd-s2);padding:var(--tbd-s6) var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-xl);background:var(--tbd-bg);text-align:center}
.zp-leer-ikon{display:inline-grid;place-items:center;width:52px;height:52px;margin-bottom:var(--tbd-s2);border-radius:16px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief)}
.zp-leer[data-ton=fehler] .zp-leer-ikon{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zp-leer b{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
.zp-leer p{max-width:46ch;font-size:var(--tbd-t-sm);line-height:1.55;color:var(--tbd-body)}
.zp-leer .zp-reihe{justify-content:center;margin-top:var(--tbd-s2)}
.zp-meldung{padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm);font-weight:600}
.zp-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zp-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zp-skelett{display:flex;flex-direction:column;gap:var(--tbd-s3)}
.zp-skelett i{display:block;height:64px;border-radius:var(--tbd-r-l);background:linear-gradient(90deg,var(--tbd-line-weich),color-mix(in oklab,var(--tbd-line-weich) 40%,var(--tbd-card)),var(--tbd-line-weich));background-size:200% 100%;animation:zp-schimmer 1.4s ease-in-out infinite}
.zp-skelett i:first-child{height:120px}
@keyframes zp-schimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}
@media(prefers-reduced-motion:reduce){.zp-skelett i{animation:none}}

/* — TENDANCE (sparkline) — */
.zp-trend{display:inline-flex;align-items:center;gap:6px;font-size:var(--tbd-t-xs);font-weight:700;white-space:nowrap;color:var(--tbd-muted)}
.zp-trend[data-ton=gut]{color:var(--tbd-ok)}
.zp-trend[data-ton=schlecht]{color:var(--tbd-gefahr)}
.zp-trend svg{display:block;overflow:visible}

/* — ÉCHELLE de niveaux (Selbstständigkeit) — */
.zp-leiter{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:0;padding:0;list-style:none;min-width:0}
.zp-leiter>li{display:flex;min-width:0}
.zp-stufe{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:2px;width:100%;min-height:44px;padding:6px 8px;border:1px solid var(--tbd-line-weich);border-radius:10px;background:var(--tbd-bg);color:var(--tbd-muted);font:inherit;font-size:var(--tbd-t-xs);font-weight:650;text-align:left;cursor:default}
.zp-stufe b{font-size:var(--tbd-t-sm);font-weight:800;line-height:1}
.zp-stufe span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-xxs);font-weight:650;letter-spacing:-.01em}
.zp-stufe[data-zustand=erreicht]{border-color:transparent;background:color-mix(in oklab,var(--tbd-ink) 82%,var(--tbd-card));color:var(--tbd-card)}
.zp-stufe[data-zustand=aktuell]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card);box-shadow:0 0 0 3px color-mix(in oklab,var(--tbd-gold) 55%,transparent)}
.zp-stufe[data-zustand=naechste]{border:1px dashed var(--tbd-gold);background:var(--tbd-gold-blass);color:var(--tbd-gold-tief)}
.zp-stufe[data-zustand=gesperrt]{background:repeating-linear-gradient(135deg,var(--tbd-bg) 0 6px,var(--tbd-line-weich) 6px 7px);color:var(--tbd-muted);opacity:.85}
button.zp-stufe{cursor:pointer}
button.zp-stufe:disabled{cursor:default}
button.zp-stufe:not(:disabled):hover{border-color:var(--tbd-gold)}
@container zp (max-width:520px){.zp-stufe span{display:none}.zp-stufe{align-items:center;justify-content:center;min-height:40px}}

/* — LIGNES d'un tableau premium (grille, pas de <table> qui déborde) — */
.zp-tabelle{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);overflow:hidden;box-shadow:var(--tbd-schatten)}
.zp-tabelle>li{min-width:0;border-top:1px solid var(--tbd-line-weich)}
.zp-tabelle>li:first-child{border-top:0}
.zp-tabelle>li[data-kopf]{background:var(--tbd-bg);font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tbd-muted)}

/* — le POLISSAGE de l'en-tête du panneau Regler, seulement quand un écran premium y est posé — */
.zrg-panel:has(.zp) .zrg-kopf{gap:var(--tbd-s4);padding-top:var(--tbd-s6)}
.zrg-panel:has(.zp) .zrg-kopf h2{font-size:var(--tbd-t-xxl);font-weight:800;letter-spacing:-.02em}
.zrg-panel:has(.zp) .zrg-kopf h2::before{content:"Leitstand";display:block;margin-bottom:6px;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zrg-panel:has(.zp) .zrg-tab{font-size:var(--tbd-t-md)}
.zrg-panel:has(.zp) .zrg-tab[aria-selected=true]::after{height:3px}
.zrg-panel:has(.zp) .zrg-koerper{padding:var(--tbd-s6);gap:var(--tbd-s5);background:var(--tbd-bg)}
.zrg-panel:has(.zp) .zrg-meldung{padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r-l);font-weight:650}
@media(max-width:640px){.zrg-panel:has(.zp) .zrg-tabs{flex-wrap:wrap;overflow:visible;row-gap:0}.zrg-panel:has(.zp) .zrg-tab{font-size:var(--tbd-t-sm);padding:0 var(--tbd-s2)}.zp-auf>i{display:none}.zp-auf{grid-template-columns:auto minmax(0,1fr)}.zrg-panel:has(.zp) .zrg-kopf{padding-top:var(--tbd-s5)}.zrg-panel:has(.zp) .zrg-koerper{padding:var(--tbd-s4)}.zrg-panel:has(.zp) .zrg-kopf h2{font-size:var(--tbd-t-xl)}}
`;
