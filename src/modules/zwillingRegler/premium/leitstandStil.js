// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LE LANGAGE VISUEL PREMIUM COMMUN DU MODULE « REGLER » (et des écrans Zwilling voisins).
//  Classes `zpl-*` (« premium Leitstand ») : le préfixe `zp-` appartient à la feuille commune de D1 (premium/stil.js,
//  posée dans <head>) — deux feuilles au même nom de classe se seraient contaminées. Reprise possible par HF4 et D1.
//  Le même langage que la « Kette der Stunde » premium (HF1, kettePremium/KettePremium.jsx) : œil doré en capitales,
//  titre fort, chiffres tabulaires, barre Ist noire, « offen » hachuré, perte rouge, repère Soll doré, goulot encadré de
//  rouge, carte « nuit » pour le chiffre qui compte. Seulement les jetons de la maison (--tbd-*, --fs-*), clair et sombre.
//  Aucune règle ne sort de `.zpl` (sauf le polissage de l'en-tête du panneau Regler, limité à un panneau qui contient `.zpl`).
// ============================================================

export const PREMIUM_CSS = `
.zpl{display:flex;flex-direction:column;gap:var(--tbd-s5);min-width:0;hyphens:manual;-webkit-hyphens:manual;container-type:inline-size;container-name:zpl;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zpl *{box-sizing:border-box}
.zpl :is(h2,h3,h4,p){margin:0}
.zpl-auge{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zpl-leise{font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
.zpl-text{font-size:var(--tbd-t-sm);line-height:1.55;color:var(--tbd-body)}

/* — le HÉROS : une phrase, un chiffre fort — */
.zpl-held{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:linear-gradient(135deg,color-mix(in oklab,var(--tbd-gold) 9%,var(--tbd-card)),var(--tbd-card) 58%);box-shadow:var(--tbd-schatten);overflow:hidden}
@container zpl (min-width:760px){.zpl-held{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s6);padding:var(--tbd-s6)}}
.zpl-held h2{margin-top:6px;font-size:var(--tbd-t-xl);font-weight:750;letter-spacing:-.015em;line-height:1.25;color:var(--tbd-ink);max-width:40ch}
@container zpl (min-width:760px){.zpl-held h2{font-size:var(--tbd-t-xxl)}}
.zpl-held .zpl-text{margin-top:var(--tbd-s2);max-width:62ch}
.zpl-held-zahl{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0}
@container zpl (min-width:760px){.zpl-held-zahl{align-items:flex-end;text-align:right;min-width:12rem}}
.zpl-held-zahl b{font-size:var(--fs-5xl,44px);font-weight:800;letter-spacing:-.03em;line-height:1;color:var(--tbd-ink)}
.zpl-held-zahl span{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
.zpl-held-zahl small{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zpl-held-zahl small[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zpl-held-zahl small[data-ton=ok]{color:var(--tbd-ok)}
.zpl-held-chips{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin-top:var(--tbd-s3)}

/* — les CHIFFRES CLÉS — */
.zpl-zahlen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@container zpl (min-width:760px){.zpl-zahlen{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zpl-zahl{display:flex;flex-direction:column;gap:4px;min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zpl-zahl>span{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zpl-zahl>b{font-size:var(--tbd-t-xxl);font-weight:750;letter-spacing:-.02em;line-height:1.1;color:var(--tbd-ink);overflow-wrap:anywhere}
.zpl-zahl>small{font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-body)}
.zpl-zahl[data-ton=gefahr]{background:var(--tbd-gefahr-fl);border-color:color-mix(in oklab,var(--tbd-gefahr) 30%,transparent)}
.zpl-zahl[data-ton=gefahr]>:is(b,span){color:var(--tbd-gefahr)}
.zpl-zahl[data-ton=ok]>b{color:var(--tbd-ok)}
.zpl-zahl[data-ton=nacht]{background:var(--tbd-nacht);border-color:transparent}
.zpl-zahl[data-ton=nacht]>span{color:color-mix(in oklab,var(--tbd-nacht-text) 70%,transparent)}
.zpl-zahl[data-ton=nacht]>:is(b,small){color:var(--tbd-nacht-text)}

/* — titres de partie — */
.zpl-teil{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--tbd-s2) var(--tbd-s4);min-width:0}
.zpl-teil>div{display:flex;flex-direction:column;gap:4px;min-width:0}
.zpl-teil h3{font-size:var(--tbd-t-lg);font-weight:750;letter-spacing:-.01em;color:var(--tbd-ink)}
.zpl-karte{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
@container zpl (max-width:520px){.zpl-karte{padding:var(--tbd-s4)}}

/* — la BARRE (même sémantique que la Kette premium) — */
.zpl-balken{position:relative;display:flex;height:12px;min-width:0;border-radius:999px;background:var(--tbd-line-weich)}
.zpl-balken>i{display:block;height:100%;flex:none}
.zpl-balken>i:first-child{border-radius:999px 0 0 999px}
.zpl-balken>i:last-of-type{border-radius:0 999px 999px 0}
.zpl-balken>i:only-of-type{border-radius:999px}
.zpl-b-ist{background:var(--tbd-ink)}
.zpl-b-gut{background:var(--tbd-ok)}
.zpl-b-warn{background:var(--tbd-warn)}
.zpl-b-gefahr{background:var(--tbd-gefahr)}
.zpl-b-offen{background:repeating-linear-gradient(135deg,var(--tbd-warn) 0 3px,var(--tbd-warn-fl) 3px 6px)}
.zpl-b-verlust{background:color-mix(in oklab,var(--tbd-gefahr) 38%,transparent)}
.zpl-balken[data-leer]{background:transparent;border:1px dashed var(--tbd-line)}
.zpl-balken[data-duenn]{height:8px}
.zpl-soll{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;border-radius:2px;background:var(--tbd-gold);box-shadow:0 0 0 2px var(--tbd-card)}
.zpl-legende{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zpl-legende span{display:inline-flex;align-items:center;gap:6px}
.zpl-legende i{display:inline-block;width:14px;height:8px;border-radius:3px}
.zpl-legende i.zpl-l-soll{width:3px;height:12px;border-radius:2px;background:var(--tbd-gold)}

/* — MARQUES et BOUTONS — */
.zpl-marke{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:0 10px;border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-bg);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-body);white-space:nowrap}
.zpl-marke[data-ton=gefahr]{background:var(--tbd-gefahr);border-color:transparent;color:var(--tbd-card,#fff)}
.zpl-marke[data-ton=gefahr-leise]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}
.zpl-marke[data-ton=warn]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zpl-marke[data-ton=ok]{background:var(--tbd-ok-fl);border-color:transparent;color:var(--tbd-ok)}
.zpl-marke[data-ton=info]{background:var(--tbd-info-fl);border-color:transparent;color:var(--tbd-info)}
.zpl-marke[data-ton=gold]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zpl-marke[data-ton=leer]{border-style:dashed;background:transparent;color:var(--tbd-muted)}
.zpl-knopf{display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:40px;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;cursor:pointer;white-space:nowrap;text-decoration:none;transition:background var(--tbd-tr),border-color var(--tbd-tr)}
.zpl-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zpl-knopf[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zpl-knopf[data-haupt]:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-ink) 86%,var(--tbd-gold));color:var(--tbd-card)}
.zpl-knopf[data-leise]{border-color:transparent;background:transparent;color:var(--tbd-gold-tief);padding:0 var(--tbd-s2)}
.zpl-knopf[data-leise]:hover:not(:disabled){background:var(--tbd-gold-blass)}
.zpl-knopf:disabled{opacity:.45;cursor:default}
.zpl :is(button,a,input):focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zpl-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.zpl-reihe[data-ende]{justify-content:flex-end}
@media(pointer:coarse){.zpl-knopf{min-height:44px}}

/* — FILTRES (contrôle segmenté, jamais de liste déroulante) et RECHERCHE — */
.zpl-filter{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:4px;border-radius:14px;background:var(--tbd-line-weich);width:max-content;max-width:100%}
.zpl-filter button{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 var(--tbd-s3);border:0;border-radius:10px;background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zpl-filter button small{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zpl-filter button[aria-checked=true]{background:var(--tbd-card);color:var(--tbd-ink);box-shadow:0 1px 2px color-mix(in oklab,var(--tbd-ink) 14%,transparent),0 0 0 1px color-mix(in oklab,var(--tbd-ink) 5%,transparent)}
.zpl-filter button[aria-checked=true] small{color:var(--tbd-gold-tief)}
@media(pointer:coarse){.zpl-filter button{min-height:40px}}
.zpl-suche{display:flex;align-items:center;gap:var(--tbd-s2);min-height:44px;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-muted);min-width:0}
.zpl-suche input{flex:1;min-width:0;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);outline:none}
.zpl-suche:focus-within{border-color:var(--tbd-ring)}

/* — DÉPLIABLE en une ligne (jamais une grille de cartes vides) — */
.zpl-auf{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);width:100%;min-height:52px;padding:var(--tbd-s3) var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;text-align:left;cursor:pointer}
.zpl-auf:hover{background:var(--tbd-card);border-style:solid}
.zpl-auf>span:nth-child(2){min-width:0}
.zpl-auf small{display:block;margin-top:2px;font-weight:500;color:var(--tbd-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zpl-auf>i{font-style:normal;font-size:var(--tbd-t-xs);font-weight:700;color:var(--tbd-gold-tief);white-space:nowrap}
.zpl-auf-ikon{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--tbd-line-weich);color:var(--tbd-muted)}
.zpl-wolke{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:var(--tbd-s3) var(--tbd-s4);list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zpl-wolke li{display:inline-flex;max-width:100%}
.zpl-wolke button,.zpl-wolke span{max-width:100%;min-height:30px;padding:0 10px;border:1px solid var(--tbd-line-weich);border-radius:999px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-xs);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center}

/* — ÉTAT VIDE et ÉCHEC élégants — */
.zpl-leer{display:flex;flex-direction:column;align-items:center;gap:var(--tbd-s2);padding:var(--tbd-s6) var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-xl);background:var(--tbd-bg);text-align:center}
.zpl-leer-ikon{display:inline-grid;place-items:center;width:52px;height:52px;margin-bottom:var(--tbd-s2);border-radius:16px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief)}
.zpl-leer[data-ton=fehler] .zpl-leer-ikon{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zpl-leer b{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
.zpl-leer p{max-width:46ch;font-size:var(--tbd-t-sm);line-height:1.55;color:var(--tbd-body)}
.zpl-leer .zpl-reihe{justify-content:center;margin-top:var(--tbd-s2)}
.zpl-meldung{padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm);font-weight:600}
.zpl-meldung[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zpl-meldung[data-ton=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zpl-skelett{display:flex;flex-direction:column;gap:var(--tbd-s3)}
.zpl-skelett i{display:block;height:64px;border-radius:var(--tbd-r-l);background:linear-gradient(90deg,var(--tbd-line-weich),color-mix(in oklab,var(--tbd-line-weich) 40%,var(--tbd-card)),var(--tbd-line-weich));background-size:200% 100%;animation:zpl-schimmer 1.4s ease-in-out infinite}
.zpl-skelett i:first-child{height:120px}
@keyframes zpl-schimmer{0%{background-position:100% 0}100%{background-position:-100% 0}}
@media(prefers-reduced-motion:reduce){.zpl-skelett i{animation:none}}

/* — TENDANCE (sparkline) — */
.zpl-trend{display:inline-flex;align-items:center;gap:6px;font-size:var(--tbd-t-xs);font-weight:700;white-space:nowrap;color:var(--tbd-muted)}
.zpl-trend[data-ton=gut]{color:var(--tbd-ok)}
.zpl-trend[data-ton=schlecht]{color:var(--tbd-gefahr)}
.zpl-trend svg{display:block;overflow:visible}

/* — ÉCHELLE de niveaux (Selbstständigkeit) — */
.zpl-leiter{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:0;padding:0;list-style:none;min-width:0}
.zpl-leiter>li{display:flex;min-width:0}
.zpl-stufe{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:2px;width:100%;min-height:44px;padding:6px 8px;border:1px solid var(--tbd-line-weich);border-radius:10px;background:var(--tbd-bg);color:var(--tbd-muted);font:inherit;font-size:var(--tbd-t-xs);font-weight:650;text-align:left;cursor:default}
.zpl-stufe b{font-size:var(--tbd-t-sm);font-weight:800;line-height:1}
.zpl-stufe span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-xxs);font-weight:650;letter-spacing:-.01em}
.zpl-stufe[data-zustand=erreicht]{border-color:transparent;background:color-mix(in oklab,var(--tbd-ink) 82%,var(--tbd-card));color:var(--tbd-card)}
.zpl-stufe[data-zustand=aktuell]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card);box-shadow:0 0 0 3px color-mix(in oklab,var(--tbd-gold) 55%,transparent)}
.zpl-stufe[data-zustand=naechste]{border:1px dashed var(--tbd-gold);background:var(--tbd-gold-blass);color:var(--tbd-gold-tief)}
.zpl-stufe[data-zustand=gesperrt]{background:repeating-linear-gradient(135deg,var(--tbd-bg) 0 6px,var(--tbd-line-weich) 6px 7px);color:var(--tbd-muted);opacity:.85}
button.zpl-stufe{cursor:pointer}
button.zpl-stufe:disabled{cursor:default}
button.zpl-stufe:not(:disabled):hover{border-color:var(--tbd-gold)}
@container zpl (max-width:520px){.zpl-stufe span{display:none}.zpl-stufe{align-items:center;justify-content:center;min-height:40px}}

/* — LIGNES d'un tableau premium (grille, pas de <table> qui déborde) — */
.zpl-tabelle{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);overflow:hidden;box-shadow:var(--tbd-schatten)}
.zpl-tabelle>li{min-width:0;border-top:1px solid var(--tbd-line-weich)}
.zpl-tabelle>li:first-child{border-top:0}
.zpl-tabelle>li[data-kopf]{background:var(--tbd-bg);font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tbd-muted)}

/* — le POLISSAGE de l'en-tête du panneau Regler, seulement quand un écran premium y est posé — */
.zrg-panel:has(.zpl) .zrg-kopf{gap:var(--tbd-s4);padding-top:var(--tbd-s6)}
.zrg-panel:has(.zpl) .zrg-kopf h2{font-size:var(--tbd-t-xxl);font-weight:800;letter-spacing:-.02em}
.zrg-panel:has(.zpl) .zrg-kopf h2::before{content:"Leitstand";display:block;margin-bottom:6px;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zrg-panel:has(.zpl) .zrg-tab{font-size:var(--tbd-t-md)}
.zrg-panel:has(.zpl) .zrg-tab[aria-selected=true]::after{height:3px}
.zrg-panel:has(.zpl) .zrg-koerper{padding:var(--tbd-s6);gap:var(--tbd-s5);background:var(--tbd-bg)}
.zrg-panel:has(.zpl) .zrg-meldung{padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r-l);font-weight:650}
@media(max-width:640px){.zrg-panel:has(.zpl) .zrg-tabs{flex-wrap:wrap;overflow:visible;row-gap:0}.zrg-panel:has(.zpl) .zrg-tab{font-size:var(--tbd-t-sm);padding:0 var(--tbd-s2)}.zpl-auf>i{display:none}.zpl-auf{grid-template-columns:auto minmax(0,1fr)}.zrg-panel:has(.zpl) .zrg-kopf{padding-top:var(--tbd-s5)}.zrg-panel:has(.zpl) .zrg-koerper{padding:var(--tbd-s4)}.zrg-panel:has(.zpl) .zrg-kopf h2{font-size:var(--tbd-t-xl)}}
`;
