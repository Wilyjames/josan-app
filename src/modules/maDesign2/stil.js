// ============================================================
//  08.11.2026 · MA-DESIGN-2b — LA FEUILLE DE PLAN ET STUNDEN (A, verdict C.rel-cets / C.rel-k4).
//
//  Plus aucun style en ligne dans Plan.jsx / Stunden.jsx / Blatt.jsx (seules restent les largeurs
//  CALCULÉES des barres Urlaub : ce sont des données). Classes `mx-q-*`, sous la portée `.maapp`,
//  JETONS seulement : couleurs (--st-*, --tx-*, --mx-*), tailles (--mx-fs-*, posées par 1b à la racine
//  .maapp, ma-app.js), espaces (--sp-*). Aucun px brut, aucun hex.
//  Posée une fois dans <head> par `mq2StilEinsetzen` (appelée par Plan, Stunden, Blatt), comme
//  maHeute/stil.js : la feuille de la coque (ma-app.js, 1b) n'est pas touchée.
// ============================================================

import { C } from "../../styles/tokens.js";

/** La cible tactile de 44 px (règle de la maison), en jetons : 48 − 4. */
const ZIEL = "calc(var(--sp-7) - var(--sp-1))";

export const MQ2_CSS = `
.maapp{--mx-team-ma14:${C.teamMa14};--mx-team-ma16:${C.teamMa16};--mx-team-ma18:${C.teamMa18};--mx-av-ma15:var(--mx-team-held-b);--mx-av-ma17:var(--mx-team-unterweisung)}
html[data-theme="dark"] .maapp{--mx-team-ma14:${C.teamMa14Nacht};--mx-team-ma16:${C.teamMa16Nacht};--mx-team-ma18:${C.teamMa18Nacht};--mx-av-ma15:${C.teamMa15Nacht};--mx-av-ma17:${C.teamMa17Nacht}}
.maapp .mq2-schirm{min-width:0}
.maapp .mx-q-luft2{height:var(--sp-2)}
.maapp .mx-tic.mx-q-gold{--c:var(--mx-gold-tief);--c-s:var(--akzent-weich)}
.maapp .mx-tic.mx-q-rot{--c:var(--st-gefahr);--c-s:var(--st-gefahr-fl)}
.maapp .mx-tic.mx-q-ok{--c:var(--st-ok);--c-s:var(--st-ok-fl)}
.maapp .mx-tic.mx-q-blau{--c:var(--st-info);--c-s:var(--mx-info-fl)}
.maapp .mx-tic.mx-q-amber{--c:var(--st-warn);--c-s:var(--st-warn-fl)}
.maapp .mx-av.mx-q-av{color:var(--flaeche);padding:0}
.maapp .mx-av.mx-q-av0{background:var(--mx-av-ma15)}
.maapp .mx-av.mx-q-av1{background:var(--mx-team-ma16)}
.maapp .mx-av.mx-q-av2{background:var(--mx-av-ma17)}
.maapp .mx-av.mx-q-av3{background:var(--mx-team-ma18)}
.maapp .mx-av.mx-q-av4{background:var(--mx-team-ma14)}
.maapp .mx-av.mx-q-ich{background:var(--mx-nacht3);padding:0}
.maapp .mx-avs .mx-av.mx-q-av:not(:first-child){margin-left:calc(var(--sp-1) / 2)}
html:not([data-theme=dark]) .maapp .mx-avs .mx-av.mx-q-av{box-shadow:0 0 0 calc(var(--sp-1) / 2) var(--flaeche),inset 0 0 0 var(--sp-6) color-mix(in srgb,var(--tinte) 25%,transparent)}
/* 24.12 : le violet restait à 4,15 pour 1 sous l'initiale blanche ; même teinte, un peu plus foncé (4,5) */
html:not([data-theme=dark]) .maapp .mx-avs .mx-av.mx-q-av1{box-shadow:0 0 0 calc(var(--sp-1) / 2) var(--flaeche),inset 0 0 0 var(--sp-6) color-mix(in srgb,var(--tinte) 33%,transparent)}
.maapp .mx-q-leise{color:var(--tx-muted)}
.maapp .mx-q-voll{grid-column:1 / -1;align-items:center}
.maapp .mx-q-pb0{padding-bottom:0}
.maapp .mx-q-fill{flex:1}
.maapp details.mx-q-stretch{align-items:stretch}
/* 9nzm ② (C.rel-css) : la rangée « PSA & Sicherheit » (summary du détail, 20–23 px) → cible --mx-ziel par la zone
   invisible centrée de M20 (::after, au moins --mx-ziel de haut, toute la largeur) : le dessin de la maquette ne bouge
   pas (une vraie hauteur de 44 poussait le bas du panneau : dk-plan 4,23 → 5,02 %), le titre se replie librement et
   rien n'est rogné (aucune hauteur fixe, leçon ti4p). */
/* N112 (C.rel-css, bloquant sécurité) : dans les feuilles de 2b (.mx-q-blatt), un bouton du corps (.mx-sh-b, colonne
   qui défile) gardait le flex:1 de .mx-btn.gold → base 0 → « 112 » écrasé à 19 px. Il garde sa hauteur (flex:none)
   et au moins --mx-ziel. La croix « Schließen » (.mx-x, 34) : zone invisible centrée --mx-ziel (M20). */
.maapp .mx-q-blatt .mx-sh-b > .mx-btn{flex:none;min-height:var(--mx-ziel)}
/* 2c (C, css2 pdan) : EN SOMBRE, le bouton principal des feuilles de 2b (.mx-btn.pri = --mx-nacht) se fondait dans la
   feuille (1,12:1). Il prend l'or de la palette (comme « Urlaub beantragen ») : fond ≥ 3:1 sur la
   feuille, texte ≥ 4,5:1 sur le fond (sonde ma-ln-blatt, état « kontrast »). En clair : inchangé. */
html[data-theme="dark"] .maapp .mx-q-blatt .mx-sh-f .mx-btn.pri{background:var(--akzent);color:var(--auf-akzent)}
.maapp .mx-q-blatt .mx-sh-h .mx-x{position:relative}
.maapp .mx-q-blatt .mx-sh-h .mx-x::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)}
.maapp details.mx-q-stretch > summary{position:relative}
.maapp details.mx-q-stretch > summary::after{content:"";position:absolute;left:0;right:0;top:50%;height:max(100%,var(--mx-ziel));transform:translateY(-50%)}
.maapp .mx-q-leer{padding:var(--sp-2) var(--sp-4)}
.maapp .mx-kpi.mx-kpi.mx-kpi small.mx-q-titel{white-space:normal;overflow:visible;text-overflow:clip;hyphens:manual}
.maapp .mx-kpi.mx-kpi b.mx-q-saldo{white-space:nowrap;font-size:var(--mx-fs-2xl)}
.maapp .mx-kpi.mx-kpi b.mx-q-neg,.maapp .mx-ur b.mx-q-neg{color:var(--st-gefahr)}
.maapp .mx-seg.mx-q-rechts{margin-left:auto}
.maapp .mx-info.mx-q-klein{font-size:var(--mx-fs-sm)}
.maapp .mx-mnav button.mx-q-ziel{width:${ZIEL};height:${ZIEL};padding:calc((${ZIEL} - var(--sp-6)) / 2);margin:calc((var(--sp-6) - ${ZIEL}) / 2);background-clip:content-box}
.maapp .mx-wk-c.mx-q-wk b{line-height:1.2}
.maapp .mx-sd-links.mx-q-links{align-items:stretch}
.maapp .mx-sd-links.mx-q-links button{height:auto;min-height:calc(var(--sp-6) + var(--sp-2));padding:var(--sp-2);text-align:start;line-height:1.25;min-width:0;overflow-wrap:break-word;hyphens:manual}
.maapp .mx-sd-links.mx-q-links button svg{flex:none}
/* 44 px de cible (règle de la maison) sans bouger la page ni le rond de 40 : bord transparent de 2, fond au padding-box,
   marge négative (40 − 44) / 2. */
.maapp .mx-wk .mx-ib.mx-q-wkziel{width:${ZIEL};height:${ZIEL};border:calc((${ZIEL} - var(--sp-6) - var(--sp-2)) / 2) solid transparent;background-clip:padding-box;margin:calc((var(--sp-6) + var(--sp-2) - ${ZIEL}) / 2)}
/* « Auftraggeber A · A-2291 » : repli plutôt que coupe (320) ; le numéro reste entier. */
.maapp .mx-sc-k.mx-q-kunde{flex-wrap:wrap;white-space:normal;row-gap:var(--sp-1)}
.maapp .mx-sc-k.mx-q-kunde .mx-q-anr,.maapp .mx-sc-k.mx-q-kunde .mx-fnc{white-space:nowrap}
.maapp .mx-sc-f>.mx-pc{max-width:100%;min-width:0;white-space:normal}
.maapp .mx-nub.mx-q-andere-wo{flex-direction:column;align-items:flex-start;gap:0}
.maapp .mx-pl-empty .mx-btn.mx-q-verf{min-height:${ZIEL};margin-top:var(--sp-2);align-self:center}
/* M20 (A, inventaire MA) : cible 44 px dans Plan et Stunden, par le jeton --mx-ziel de la coque (1b) et la même zone
   invisible centrée (::after) : pied du Plan « Wecker laden / Push aufs Handy / Notfall » (42 au bureau), liens du
   panneau de la Schicht, « … kopieren » (.mx-cpy, 26 × 26, déjà en position absolue), « Tag / Woche / Monat » (25 au
   bureau). Les segments se touchent : la zone d'un segment mordrait sur son voisin → largeur vraie --mx-ziel + --sp-1 (à 44 juste, le
   point du bord tombe chez le voisin à l'arrondi). */
.maapp :is(.mx-pl-foot button,.mx-sd-links button,.mx-seg.mx-q-rechts button){position:relative}
.maapp :is(.mx-pl-foot button,.mx-sd-links button,.mx-cpy,.mx-seg.mx-q-rechts button)::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,var(--mx-ziel));height:max(100%,var(--mx-ziel));transform:translate(-50%,-50%)}
.maapp .mx-seg.mx-q-rechts button{min-width:calc(var(--mx-ziel) + var(--sp-1))}
/* M16 (A, inventaire MA) : « 150 SA » (.mx-fnc.v) et « vorbei » de la KW (.mx-wk-c b i), petits libellés or sur
   --akzent-weich : en clair 3,75:1 (--mx-gold-tief) → 4,91:1 par le jeton C.maGoldText ; en sombre ils restent sur
   --mx-gold-tief (= --ma-gold-hell, 8,54:1 sur le fond sombre). */
html:not([data-theme="dark"]) .maapp :is(.mx-fnc.v,.mx-wk-c b i){color:${C.maGoldText}}html:not([data-theme="dark"]) .maapp .mx-q-plan .mx-wk-c b i{color:var(--mx-nacht)}   /* audit 11.11 : dans l en-tête nuit du Plan la pastille est sur --mx-gold — M16 y posait or sur or (1,8:1) */
.maapp .mx-ur.mx-q-genommen b{justify-content:flex-end;text-align:right;margin-left:auto;row-gap:var(--sp-1)}
/* MA-DESIGN-2c (CHARTE PREMIUM) : l'émoticône de la palette (Emo.jsx) — même boîte partout (--mx-ic-m, glyphe aux 5/6),
   police d'émoticône nommée (aucun carré vide), centrée sur la ligne (middle), jamais rétrécie dans un flex. */
.maapp .mx-emo{display:inline-flex;align-items:center;justify-content:center;width:var(--mx-ic-m);height:var(--mx-ic-m);font-size:calc(var(--mx-ic-m) * 5 / 6);flex:none;line-height:1;vertical-align:middle;font-style:normal;font-weight:400;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
/* Variante texte (Emo text) : un signe que la maquette dessine en GLYPHE noir (⚠ de « Problem … melden », dk-plan.png). */
.maapp .mx-emo.mx-emo-t{font-family:inherit;font-size:inherit;color:currentColor}
/* MA-DESIGN-2c (CHARTE PREMIUM) : les champs de la palette (.mx-fld) — les champs de date et d'heure de la maison (DatumFeld,
   ZeitFeld de KOMM-11) prennent la forme de l'input de la palette (46 de haut = cible + 2, rayon 12 = (r-s + r-m) / 2, liseré --linie, fond --flaeche, texte --tinte) ; l'input natif
   remplit le cadre, sans liseré propre. États, en clair comme en sombre (jetons seulement) : focus → --akzent ;
   erreur (aria-invalid) → --st-gefahr ; désactivé → fond --grund, texte --tx-muted ; lecture seule → liseré pointillé. */
.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit){display:flex;width:100%;height:calc(var(--mx-ziel) + var(--sp-1) / 2);min-height:var(--mx-ziel);border-radius:calc((var(--r-s) + var(--r-m)) / 2);box-shadow:inset 0 0 0 calc(var(--sp-1) * 3 / 8) var(--linie);background:var(--flaeche);color:var(--tinte);font-size:var(--fs-lg);font-weight:400}
.maapp .mx-fld :is(.mx-q-datum input[type=date],.mx-q-zeit input[type=time]){position:absolute;inset:0;width:100%;height:100%;min-height:var(--mx-ziel);padding:0 var(--sp-3);border-radius:inherit;box-shadow:none;background:transparent;color:transparent}
.maapp .mx-fld :is(.mx-q-datum input[type=date],.mx-q-zeit input[type=time]):focus{background:transparent;color:var(--tinte);box-shadow:none}   /* transparent : l'anneau du cadre (focus, erreur) reste visible */
.maapp .mx-fld :is(.mx-q-datum .datum-anzeige,.mx-q-zeit .zeit-anzeige){color:var(--tinte);font-size:var(--fs-lg)}
.maapp .mx-fld :is(.mx-q-datum.leer .datum-anzeige,.mx-q-zeit.leer .zeit-anzeige){color:var(--tx-muted)}
.maapp .mx-fld :is(.mx-q-datum .datum-icon,.mx-q-zeit .zeit-icon){color:var(--tx-muted);opacity:1;display:inline-flex}
.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):focus-within{box-shadow:inset 0 0 0 calc(var(--sp-1) / 2) var(--akzent)}
.maapp .mx-fld :is(input,textarea)[aria-invalid="true"],.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):has(input[aria-invalid="true"]){box-shadow:inset 0 0 0 calc(var(--sp-1) / 2) var(--st-gefahr)}
.maapp .mx-fld :is(input,textarea):disabled,.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit).aus{background:var(--grund);color:var(--tx-muted);opacity:1;cursor:not-allowed}
.maapp .mx-fld :is(input,textarea):read-only:not([type=date]):not(:disabled){box-shadow:inset 0 0 0 calc(var(--sp-1) * 3 / 8) var(--linie);background:var(--grund);outline:calc(var(--sp-1) * 3 / 8) dashed var(--linie);outline-offset:calc(var(--sp-1) * -3 / 8)}
.maapp .mx-fld :is(.mx-q-datum,.mx-q-zeit):has(input[readonly]){background:var(--grund);outline:calc(var(--sp-1) * 3 / 8) dashed var(--linie);outline-offset:calc(var(--sp-1) * -3 / 8)}
/* 2c (inventaire n°24) : « Datei wählen & hochladen » tient sur une ligne à 390 (le libellé ne se replie pas)… */
.maapp .mx-q-einzeilig{white-space:nowrap}
/* 2c (A 17:41Z, porte bureau du Plan 7,43 % → < 5) : le Plan au bureau comme dk-plan.png. « .maapp:has(.mx-side) » = le bureau
   (la barre latérale n'existe qu'à ≥ 1024 px) ; le téléphone ne bouge pas.
   · colonnes 1,3 : 1 (dk-plan : 547 / 421 CSS ; la coque partagée garde 1,25 : 1 pour les autres écrans) ;
   · Ablehnen / Noch unsicher / Bestätigen : la grille 1 : 1 : 1,35 de la maquette (la rangée flexible de 2b reste au téléphone) ;
   · la colonne détail : 14 de marge comme la carte de la maquette (au lieu des 22 latéraux des feuilles), le pied y colle ;
   · PSA : icône et marge plus serrées, les libellés tiennent sur trois lignes comme l'image. */
.maapp:has(.mx-side) .mx-page.mx-q-plan{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}
.maapp:has(.mx-side) .mx-q-plan .mx-sc-a{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:calc(var(--sp-1) * 1.5);padding:0 calc(var(--sp-2) + var(--sp-1) / 2) calc(var(--sp-2) + var(--sp-1) / 2) var(--sp-4)}
.maapp:has(.mx-side) .mx-q-plan .mx-sc-a .mx-sa{min-width:0;padding:0 calc(var(--sp-1) * 1.5);gap:calc(var(--sp-1) * 1.5);font-size:var(--mx-fs-md)}
.maapp:has(.mx-side) .mx-q-plan .mx-card>.mx-sd-in{padding:calc(var(--sp-3) + var(--sp-1) / 2) calc(var(--sp-3) + var(--sp-1) / 2) var(--sp-1)}
.maapp:has(.mx-side) .mx-q-plan .mx-sd-links.mx-q-links button{padding:calc(var(--sp-1) * 1.5);gap:var(--sp-1)}
.maapp:has(.mx-side) .mx-q-plan .mx-sd-links.mx-q-links button svg{width:calc(var(--sp-3) + var(--sp-1) / 2);height:calc(var(--sp-3) + var(--sp-1) / 2)}
/* « Route » est un lien (a.mx-mini) : l'encre du bouton, jamais le bleu du navigateur (dk-plan.png). */
.maapp a.mx-mini{color:var(--tinte);text-decoration:none}
/* 2c (Proprietaire en prod 09.11) : la semaine vide reste une semaine — résumé court en tête, puis les 7 jours « frei ». */
.maapp .mx-q-leerwoche .mx-pl-days{margin-top:var(--sp-1)}
.maapp .mx-q-leer{display:flex;align-items:center;gap:var(--sp-3);flex-wrap:wrap;padding:var(--sp-3) var(--sp-4)}
.maapp .mx-q-leer .mx-tic{flex:none}
.maapp .mx-q-leer-t{display:flex;flex-direction:column;gap:calc(var(--sp-1) / 2);flex:1 1 calc(var(--sp-7) * 3);min-width:0}
.maapp .mx-q-leer-t b{font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-q-leer-t small{font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.35}
.maapp .mx-q-leer .mx-btn.mx-q-verf{min-height:var(--mx-ziel);flex:none;margin-inline-start:auto}
.maapp:has(.mx-side) .mx-q-leer{flex-direction:column;align-items:flex-start;padding:var(--sp-5)}
.maapp:has(.mx-side) .mx-q-leer-t{flex:none}
.maapp:has(.mx-side) .mx-q-leer .mx-btn.mx-q-verf{margin-inline-start:0;align-self:stretch;justify-content:center}
.maapp .mx-q-vtag{display:inline-flex;align-items:center;gap:var(--sp-1);margin-inline-start:var(--sp-2);padding:0 var(--sp-2);border-radius:var(--r-voll);font-size:var(--mx-fs-xs);font-weight:var(--fw-text);line-height:1.6}
.maapp .mx-q-vtag.b{color:var(--st-info);background:var(--st-info-fl)}
.maapp .mx-q-vtag.r{color:var(--st-gefahr);background:var(--st-gefahr-fl)}
/* 2c (recette APRÈS-A) : le nom d'un bouton-icône aussi en TEXTE, masqué à l'œil (flèches de semaine du Plan) — la
   recette et les lecteurs le trouvent ; le dessin ne bouge pas. */
.maapp .mx-q-sr{position:absolute;inline-size:0;block-size:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
/* 2c : Unterkunft du Plan — le numéro de la maison en lien tel: à l'encre du texte, souligné au liseré (pas le bleu du navigateur). */
.maapp .mx-q-uk .mx-kv2 a{color:inherit;text-decoration:underline;text-decoration-color:var(--linie);text-underline-offset:calc(var(--sp-1) / 2)}
.maapp .mx-q-uk .mx-kv2 a:focus-visible{outline:calc(var(--sp-1) / 2) solid var(--akzent);outline-offset:calc(var(--sp-1) / 2);border-radius:calc(var(--sp-1) / 2)}
/* … et pour qu'elle tienne entière (rien de rogné, 320 compris), le pied de la feuille LN empile ses deux boutons,
   l'action principale au-dessus, chacun sur toute la largeur. */
.maapp .mx-sh-f.mx-q-stapel{flex-direction:column-reverse}
.maapp .mx-sh-f.mx-q-stapel .mx-btn{flex:none;width:100%}
.maapp .mx-q-fehler{margin:0;color:var(--st-gefahr);font-size:var(--fs-md);font-weight:500}
/* A 08.11 (porte bureau, dk-stunden.png, protocole 1285 × 1,069) : au bureau seulement, le chiffre du héros Stunden
   reprend la taille de l'image (« 31:55 » ≈ 108 px CSS de large, contre 80) ; le téléphone et les autres écrans ne changent pas. */
.maapp:has(.mx-side) .mx-q-stunden .mx-hero h2{font-size:calc(var(--mx-fs-5xl) * 4 / 3)}
/* 09.11 MA-DESIGN-2c (A, audit de parité) — la bande Unterwegs (file hors ligne) remonte dans Heute : habit palette. */
.maapp .mx-q-uw{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-4)}
.maapp .mx-q-uw .sm-abs-h{display:flex;align-items:center;gap:var(--sp-2);margin:0;font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-q-uw .sm-chip{display:inline-grid;place-items:center;min-width:calc(var(--sp-5) + var(--sp-1));padding:0 var(--sp-2);border-radius:var(--sp-4);background:var(--mx-hover);color:var(--mx-gold-tief);font-size:var(--mx-fs-xs)}
.maapp .mx-q-uw p{margin:0;font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.45}
.maapp .mx-q-uw .sm-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:var(--sp-2)}
.maapp .mx-q-uw .sm-liste>li{padding:var(--sp-3);border-radius:var(--sp-3);background:var(--grund);font-size:var(--mx-fs-sm)}
.maapp .mx-q-uw button{min-height:var(--mx-ziel)}
.maapp .mx-q-uw .btn-ghost{padding:0 var(--sp-4);border:0;border-radius:var(--sp-5);background:var(--flaeche);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) var(--linie);color:var(--tinte);font-weight:var(--mx-fw-stark)}
.maapp .mx-q-uw .btn-ghost:disabled{color:var(--tx-muted);box-shadow:none;background:var(--grund)}
.maapp .mx-q-uw .sm-akt{display:flex;justify-content:flex-end;margin:0}
/* 09.11 MA-DESIGN-2c (A 00:17Z) — Stunden, MA sans aucune heure : une carte vide compacte (tuile, phrase), pas de zéros. */
.maapp .mx-q-std-leer{display:flex;align-items:center;gap:var(--sp-3);padding:var(--sp-4)}
.maapp .mx-q-buero{margin-top:var(--sp-3);min-width:0}
.maapp .mx-q-std-leer-i{flex:none;display:grid;place-items:center;width:calc(var(--sp-7) + var(--sp-1));height:calc(var(--sp-7) + var(--sp-1));border-radius:var(--sp-3);background:var(--mx-hover);color:var(--mx-gold-tief)}
.maapp .mx-q-std-leer-i svg{width:var(--sp-5);height:var(--sp-5)}
.maapp .mx-q-std-leer-t{display:flex;flex-direction:column;gap:calc(var(--sp-1) / 2);min-width:0}
.maapp .mx-q-std-leer-t b{font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-q-std-leer-t small{font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.45}
/* M9 (02.12) Stundenkonto erklärt r2 (hier : feuille « Welche Wochen? », clé stunden:konto_erklaerung_1202 — pas de style en ligne, mq2-keine-px) :
   la petite ligne Soll · Ist · Gutschrift passe à la ligne au lieu d'être coupée (.mx-srow small = nowrap + ellipse) ;
   le titre de la feuille ne se coupe pas (.maapp b = hyphens:auto). Rien d'autre ne porte ces classes. */
.maapp .mx-srow .mx-tx small.mx-q-umbruch{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
.maapp .mx-sh-h .mx-q-ohne-trennung{hyphens:none;-webkit-hyphens:none}
/* 09.11 MA-DESIGN-2c (A, audit de parité) — « Deine Lage » revient dans Heute : carte repliable, rangées palette. */
.maapp .mx-q-lage>summary{display:flex;align-items:center;gap:var(--sp-3);min-height:var(--mx-ziel);padding:var(--sp-3) var(--sp-4);cursor:pointer;list-style:none}
.maapp .mx-q-lage>summary::-webkit-details-marker{display:none}
.maapp .mx-q-lage>summary .mx-i{flex:none;width:var(--sp-5);height:var(--sp-5);color:var(--tx-muted);transition:transform .2s}
.maapp .mx-q-lage[open]>summary .mx-i{transform:rotate(90deg)}
.maapp .mx-q-lage-t{flex:1;display:flex;align-items:baseline;gap:var(--sp-2);min-width:0;flex-wrap:wrap}
.maapp .mx-q-lage-t b{font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-q-lage-t small,.maapp .mx-q-lage-hk small,.maapp .mx-q-lage-g{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-q-lage>section{display:flex;flex-direction:column;gap:var(--sp-3);padding:0 var(--sp-4) var(--sp-4)}
.maapp .mx-q-lage ul{list-style:none;margin:0;padding:0}
.maapp .mx-q-lage-hz{display:flex;flex-direction:column;gap:var(--sp-2)}
.maapp .mx-q-lage-h{padding:var(--sp-3);border-radius:var(--sp-3);background:var(--grund)}
.maapp .mx-q-lage-hk{display:flex;flex-direction:column;gap:calc(var(--sp-1) / 2)}
.maapp .mx-q-lage-hk b{font-size:var(--mx-fs-sm);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-q-lage-p{margin-top:var(--sp-2)!important;display:flex;flex-direction:column;gap:var(--sp-1);font-size:var(--mx-fs-sm);color:var(--tinte)}
.maapp .mx-q-lage-p span,.maapp .mx-q-lage-mehr{color:var(--tx-muted)}
.maapp .mx-q-lage-d{display:flex;flex-wrap:wrap;gap:var(--sp-2)}
.maapp .mx-q-lage-d li>button,.maapp .mx-q-lage-d li>span,.maapp .mx-q-lage-d li{font-size:var(--mx-fs-sm)}
.maapp .mx-q-lage-d li>button{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--mx-ziel);padding:0 var(--sp-3);border:0;border-radius:var(--sp-5);background:var(--grund);color:var(--tinte);font:inherit;cursor:pointer}
.maapp .mx-q-lage-d b{font-weight:var(--mx-fw-stark);color:var(--mx-gold-tief)}
.maapp .mx-q-lage-d em{font-style:normal;color:var(--tx-muted)}
.maapp .mx-q-lage-g{margin:0}
/* 09.11 MA-DESIGN-2c (A, audit de parité) — « Weitere Schichten heute » : les autres Schichten de la Mappe. */
.maapp .mx-q-ws{display:flex;flex-direction:column;gap:var(--sp-2);padding-bottom:var(--sp-4)}
.maapp .mx-q-ws-s{display:flex;flex-direction:column;gap:var(--sp-2);margin:0 var(--sp-4);padding:var(--sp-3);border-radius:var(--sp-3);background:var(--grund)}
.maapp .mx-q-ws-s header{display:flex;align-items:baseline;justify-content:space-between;gap:var(--sp-2)}
.maapp .mx-q-ws-s header b{font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-q-ws-s header span,.maapp .mx-q-ws-k,.maapp .mx-q-ws-leer{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .mx-q-ws-leer{margin:0}
.maapp .mx-q-ws-p{list-style:none;margin:var(--sp-1) 0 0;padding:0;display:flex;flex-direction:column;gap:var(--sp-1);font-size:var(--mx-fs-sm);color:var(--tinte)}
.maapp .mx-q-ws-p li.rot{color:var(--st-gefahr)}
.maapp .mx-q-ws-p span{color:var(--tx-muted)}
.maapp .mx-q-ws-f{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--sp-1) var(--sp-3);margin:0;font-size:var(--mx-fs-sm)}
.maapp .mx-q-ws-f dt{color:var(--tx-muted)}
.maapp .mx-q-ws-f dd{margin:0;color:var(--tinte);overflow-wrap:anywhere}
.maapp .mx-q-ws-f em{font-style:normal;color:var(--tx-muted)}
/* 09.11 MA-DESIGN-2c (feuille démo, monde réel) — Heute « Diese Woche » : un nom de Baustelle sans code (« Kaiserslautern
   Hbf ») débordait de la tuile du jour. Il tient sur une ligne, coupé par « … » ; le nom entier reste au survol (title). */
.maapp .mx-week .mx-day i{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
/* 09.11 MA-DESIGN-2c (APRÈS-A 01:08Z, monde réel) — la bande Josan de fin de page (.jd-band-ende) collait aux bords
   (412 : x 0 ; 1440 : 232 → 1440), le panneau « Frage an Josan » aussi : ils suivent la gouttière des cartes
   (téléphone 16, bureau 32 de chaque côté). */
.maapp .macontent>.jd-band-ende,.maapp .macontent>[data-anker="assistent.feld"]{margin-inline:var(--sp-4)}
.maapp:has(.mx-side) .macontent>.jd-band-ende,.maapp:has(.mx-side) .macontent>[data-anker="assistent.feld"]{margin-inline:calc(var(--sp-4) * 2)}
/* 09.11 MA-DESIGN-2c (finitions, clair) — Tank « Meine Woche », tuile « Rest » de nuit : un montant négatif (b.neg)
   restait en rouge de jour (rouge de jour sur nachtblau, contraste 2,6). Il prend le rouge de nuit, comme button.neg b. */
.maapp .mx-tkwk button.mx-on b.neg{color:var(--mx-rot-nacht)}.maapp.maapp .mx-tkwk button{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch}.maapp .mx-wk-c.mx-q-wk small{display:block;text-wrap:balance}
/* 11.11 M3.css-ma (balayage CSS, W3-ma ①) — Plan › « Meine Verfügbarkeit » (.mx-q-plan .mx-q-verf, ma-app.js) :
   de nuit, l'or de la coque s'éclaircit (--mx-gold-tief = clair) et le libellé restait BLANC (--mx-auf-nacht) :
   1,85:1, mesuré dans l'app. Le texte prend l'encre des fonds d'or (--auf-akzent), comme .mx-btn.gold : 9,3:1.
   Seule la nuit change ; de jour l'or est sombre et le blanc reste (4,77:1). */
html[data-theme="dark"] .maapp .mx-q-plan .mx-q-verf{color:var(--auf-akzent)}
/* MA-TELEFON 23.12 : im Dunkeln war der Schatten der Karten so hell wie die Schrift (--tinte) ; nachts dunkel. « LN: geprüft » allein steht auf der Linie der anderen Marken */
html[data-theme="dark"] .maapp .mx-q-plan .mx-sc:not(.today){box-shadow:0 var(--sp-4) var(--sp-6) calc(var(--sp-5)*-1) var(--mx-nacht),inset 0 0 0 calc(var(--sp-1) / 4) color-mix(in srgb,var(--bc,var(--mx-gold)) 22%,transparent)}
html[data-theme="dark"] .maapp .mx-q-plan .mx-pd.free .mx-pd-d:not(.td)+.mx-pd-c .mx-pd-free,html[data-theme="dark"] .maapp .mx-q-plan .mx-pl-foot{box-shadow:0 var(--sp-2) var(--sp-4) calc(var(--sp-4)*-1) var(--mx-nacht),inset 0 0 0 calc(var(--sp-1) / 4) var(--linie)}
.maapp .mx-q-plan .mx-sc-a:not(:has(.mx-sa)){padding-left:var(--sp-4)}
/* 09.11 MA-DESIGN-2c (finitions, monde réel) — Heute « Alles zur Schicht » › Kontakte : des initiales en LETTRES
   (« FM », « FN ») se chevauchaient, la 2e lettre cachée sous l'avatar suivant. Elles s'alignent sans se recouvrir ;
   les numéros de la palette (2, 14, 17) gardent le chevauchement de l'image. */
.maapp .mx-avs:has(.mx-av[data-buchst]) .mx-av:not(:first-child){margin-left:calc(var(--sp-1) / 2)}
/* 10.11 HOTFIX (capture de Proprietaire, téléphone, panneau d'une Schicht passée) :
   ① « Nach der Schicht › Zeiten erfassen » : von / bis tombaient à la largeur de leur icône (deux pilules vides) à côté de
      « speichern ». Deux colonnes égales pour von et bis, « speichern » en dessous sur toute la largeur ;
   ② la rangée « Problem … melden / Kann nicht — Einsatzleitung informieren / Notfall » : au téléphone, trois boutons côte à
      côte coupaient « Einsatzleitung » contre le bord. Au téléphone (sans la colonne du bureau, .mx-side) ils s'empilent, pleine largeur, texte à la suite de l'icône. */
.maapp .mx-sd-r[data-anker="mitarbeiter-ist-zeit"]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--sp-2);align-items:end}
.maapp .mx-sd-r[data-anker="mitarbeiter-ist-zeit"]>.mx-fld{min-width:0;width:100%}
.maapp .mx-sd-r[data-anker="mitarbeiter-ist-zeit"]>button{grid-column:1 / -1;width:100%;justify-content:center;min-height:var(--mx-ziel)}
.maapp:not(:has(.mx-side)) .mx-sd-links.mx-q-links{flex-direction:column}
.maapp:not(:has(.mx-side)) .mx-sd-links.mx-q-links button{flex:none;width:100%;justify-content:flex-start;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3)}
/* 10.11 (capture de Proprietaire, téléphone, « Nach der Schicht ») : « hochladen » et « digital erfasst ✓ » écrasaient le mot
   « Leistungsnachweis » (coupé en « Leistungsnachw »). Au téléphone le libellé prend sa ligne entière, les boutons passent
   dessous, à parts égales et à la hauteur d'un doigt. La rangée Ist-Zeit peut aussi passer à la ligne (pastille + bouton). */
.maapp [data-testid="mc-ln-ist"]>.mx-sd-r{flex-wrap:wrap}
.maapp:not(:has(.mx-side)) .mx-sd-r[data-testid="mc-ln-nachweis"]>span:not(.mx-pc):not(.mx-av){flex:1 1 100%}
.maapp:not(:has(.mx-side)) .mx-sd-r[data-testid="mc-ln-nachweis"]>button{flex:1 1 0;justify-content:center;min-height:var(--mx-ziel);height:auto}
/* 18.11.2026 · HOTFIX (captures du propriétaire, téléphone ~390, Plan › fiche de la Schicht du jour, Sakra) :
   ① « Zeiterfassung — mein Team » (sakraTeil, [data-anker="ma-sakra-zeit"]) : sa règle de la page (styles.js : max-height
      clamp(240px,44vh,480px) + overflow-y:auto) la faisait, dans la colonne flex de la fiche (.mx-sh-b), RÉTRÉCIR à ~28 px :
      titre rogné, contenu invisible, « Problem auf dieser Baustelle melden » posé dessus. Dans la fiche, la carte garde
      toute sa hauteur (flex:none, sans plafond) et c'est la fiche qui défile — un seul défilement, pas deux ;
   ② « Team melden (Sakra) » : .mx-pres est une grille de TROIS colonnes ; pour deux boutons, chacun tombait à ~49 px
      (« anwese|abwesend », pastille au-dessus du mot). Ici : deux colonnes, pastille + mot sur une ligne, et la rangée
      passe sous le nom quand la place manque (390, 360). */
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"]{flex:none;max-height:none;overflow:visible;margin-bottom:0}
/* 18.11.2026 (suite R9 de 3bdc, M6) : dans la fiche, la table de la Zeiterfassung (.tbl-wrap, plafond de la page
   min(64vh,600px) + overflow:auto) gardait SON défilement dans la fiche qui défile déjà : deux défilements imbriqués.
   Dans la fiche seulement, la table prend sa hauteur ; la fiche fait le seul défilement (la largeur de la fiche reste
   sous la requête de conteneur ze-tbl ≤ 1279 : la table y est en cartes, rien ne déborde en largeur). */
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .tbl-wrap.ze-tbl-wrap{max-height:none;overflow:visible}
/* 18.11.2026 · HOTFIX DESIGN (ordre du propriétaire, 08:30Z : « très mal designé… à la hauteur, comme le design de Team »).
   La Zeiterfassung de la Sakra, DANS LA FICHE seulement, parle le langage des fiches et de Team MA :
   ① actions = de vrais boutons (deux secondaires en contour, « Monat abschließen » principal sur toute la largeur), ≥ 44 ;
   ② les « → … » deviennent une note discrète sur fond de fiche ;
   ③ les quatre compteurs = une liste en carte (rangées séparées, libellé à gauche, compteur en pastille à droite,
      pastille or quand il y a quelque chose à faire : [data-voll]) ; les choix Baustelle / Person / Erfasst von = des champs ;
   ④ partout dans la carte (en-tête, Kasten, fiche de chaque personne, pied) : .btn-ghost = bouton contour, .btn-prim = bouton
      principal, .btn-danger = contour rouge, .jw-knopf = champ ; la fiche d'une personne = UNE carte de fiche (fond --grund), plus de carte dans la carte. Aucun texte ni geste ne change. */
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-kopf{display:grid;gap:var(--sp-3)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-akt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:var(--sp-2)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-akt>:not(button){grid-column:1 / -1}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button:is(.btn-ghost,.btn-prim,.btn-danger){display:inline-flex;align-items:center;justify-content:center;min-width:0;min-height:var(--mx-ziel);margin:0;padding:var(--sp-2) var(--sp-3);border:0;border-radius:calc(var(--sp-3) + var(--sp-1) / 2);font-size:var(--mx-fs-md);font-weight:var(--fw-text);line-height:1.25;white-space:normal;text-align:center;text-decoration:none}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button.btn-ghost{background:var(--flaeche);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) var(--linie);color:var(--tinte)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-akt>button.btn-prim{grid-column:1 / -1}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button.btn-danger{background:var(--flaeche);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) color-mix(in srgb,var(--st-gefahr) 45%,transparent);color:var(--st-gefahr)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button.btn-prim{background:var(--mx-nacht);box-shadow:none;color:var(--mx-auf-nacht)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button:is(.btn-ghost,.btn-prim,.btn-danger):disabled{opacity:.5;cursor:not-allowed}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button.btn-ghost:not(:disabled){box-shadow:inset 0 0 0 calc(var(--sp-1) * 3 / 8) var(--tinte)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] button:is(.btn-ghost,.btn-prim,.btn-danger):not(:disabled):active{transform:scale(.98)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-wo{display:grid;gap:var(--sp-1);margin:0;padding:var(--sp-2) var(--sp-3);border-radius:var(--sp-3);background:var(--grund);color:var(--tx-muted);font-size:var(--mx-fs-xs);line-height:1.4}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-wo span::before{color:var(--mx-gold-tief)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter{display:grid;gap:0;padding:0}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);width:100%;min-height:calc(var(--mx-ziel) + var(--sp-1));margin:0;padding:var(--sp-2) var(--sp-4);border:0;border-radius:0;background:var(--grund);box-shadow:none;color:var(--tinte);font-size:var(--mx-fs-md);font-weight:var(--fw-text);text-align:left;transform:none}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f:first-child{border-top-left-radius:var(--sp-4);border-top-right-radius:var(--sp-4)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f:not(:has(+ .ze-f)){border-bottom-left-radius:var(--sp-4);border-bottom-right-radius:var(--sp-4);margin-bottom:var(--sp-3)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f+.ze-f{box-shadow:inset 0 calc(var(--sp-1) / 4) 0 var(--linie)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f:hover:not(:disabled){background:var(--mx-hover);transform:none}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f.ze-f-an{background:var(--akzent-weich);color:var(--tinte)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter .ze-f-z{flex:none;display:inline-grid;place-items:center;min-width:calc(var(--sp-5) + var(--sp-1));height:calc(var(--sp-5) + var(--sp-1) / 2);padding:0 var(--sp-2);border-radius:var(--sp-5);background:var(--flaeche);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) var(--linie);color:var(--tx-muted);font-size:var(--mx-fs-sm);font-weight:var(--mx-fw-stark);font-variant-numeric:tabular-nums}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter .ze-f-z[data-voll]{background:var(--mx-gold);box-shadow:none;color:var(--mx-nacht)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-filter>.ze-f-feld{display:grid;gap:var(--sp-1);margin:0 0 var(--sp-2)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .jw-knopf{min-height:var(--mx-ziel);padding:0 var(--sp-3);border-radius:var(--sp-3);background:var(--flaeche);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) var(--linie);color:var(--tinte)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-kasten-akt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:var(--sp-2)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-gruppe{padding:0;border:0;background:none;box-shadow:none}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-tbl tr.ze-zeile{margin:0 0 var(--sp-3);padding:var(--sp-3);border-radius:var(--sp-4);background:var(--grund);box-shadow:none}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-tbl tr.ze-zeile>td{background:none}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-tbl tr.ze-zeile button.btn-ghost{width:100%}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-tbl tr.ze-zeile td.ze-mehr{display:grid;gap:var(--sp-2)}
.maapp .mx-sh-b>[data-anker="ma-sakra-zeit"] .ze-unten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2);padding:var(--sp-3) 0 0}
.maapp [data-anker="mitarbeiter-sakra-team"]>.mx-sd-r{flex-wrap:wrap;row-gap:var(--sp-2)}
.maapp .mx-sh-b [data-anker="mitarbeiter-sakra-team"]>.mx-sd-r>span:not(.mx-pres){flex:1 1 auto;min-width:0}
.maapp .mx-sh-b [data-anker="mitarbeiter-sakra-team"]>.mx-sd-r>span.mx-pres{flex:1 1 calc(var(--sp-7) * 5);grid-template-columns:repeat(2,minmax(0,1fr))}
.maapp [data-anker="mitarbeiter-sakra-team"] .mx-pres button{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-1);min-width:0;min-height:var(--mx-ziel);height:auto;padding:0 var(--sp-2);white-space:nowrap}
`;

/** Avatar : la classe de couleur PAR PERSON (stable sur toutes les cartes) — numéro en fin de nom,
 *  sinon somme de contrôle ; cinq jetons de la palette (MA-14 bleu, 15 vert, 16 violet, 17 vert, 18 brun). */
export const avKlasse = (n) => {
  const s = String(n || "");
  const z = s.match(/(\d+)\s*$/);
  const k = z ? +z[1] : [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return `mx-q-av mx-q-av${k % 5}`;
};

export function mq2StilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById("mq2-stil")) return false;
  const st = doc.createElement("style");
  st.id = "mq2-stil";
  st.textContent = MQ2_CSS;
  doc.head.appendChild(st);
  return true;
}
