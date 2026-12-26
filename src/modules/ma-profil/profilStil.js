// ============================================================
//  PROFIL · feuille propre à l'écran, posée en <style> par ProfilMaquette
//  (même manière que PW_STIL, App.jsx:3535), lue par design.klassen-existieren.
// ============================================================
export const PROFIL_STIL = `
/* 14.11.2026 · P104 (ORDRES-LOT-17 l.115, preuves-ma-c1 T2/T3) — UNE PLAQUE NE SE COUPE PAS AU TRAIT D'UNION.
   « BS-014 » et le Kennzeichen (« GG-JS … ») revenaient à la ligne après le tiret dans Mein Fahrzeug : la
   valeur qui porte une plaque reçoit .mx-plak et reste d'un seul tenant. Affichage seul, aucune donnée lue. */
.maapp .mx-kv b.mx-plak{white-space:nowrap}
/* ============================================================
   PROFIL · les règles de mise en page que la palette n'a pas reprises.
   Source : prototype Mitarbeiter-App, blocs « v19 · Profil » et « v20 · Profil »
   (.pf-ac .pf-foto .pf-soc .pf-fr .pf-row .pf-add .pf-u .pf-fg .pf-fgh .pf-foot),
   converties comme le reste de la palette (INTEGRATION.md) : classe « mx- »,
   rattachées à .maapp, couleurs et tailles en jetons (table ma-app-tokens.json :
   --muted → --tx-muted, --line → --linie, --line-s → --linie-weich ;
   12,5 px → --fs-sm, 13 px → --fs-md, 14 px → --fs-lg). 0 hex, 0 rgba, 0 dégradé,
   0 !important. Décidé par A (7y0p) : elles vivent dans ce module. La base
   (boutons nus, svg.mx-i) vient de la palette d'A1, pas d'ici.
   ============================================================ */
.maapp .mx-prof-ac{display:flex;gap:var(--sp-2);margin-top:calc(var(--sp-1)*1.5);flex-wrap:wrap}
.maapp .mx-prof-ac label{cursor:pointer}
.maapp .mx-prof-foto{display:flex;align-items:center;gap:var(--r-m)}
.maapp .mx-prof-soc{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--sp-2)}
.maapp .mx-prof-soc .mx-btn{min-width:0;padding:0 calc(var(--sp-1)*1.5);font-size:var(--fs-md)}
.maapp .mx-prof-fr{display:grid;grid-template-columns:1fr auto;gap:var(--sp-2);align-items:end}
/* T44.9 P64 + FZ-08 : le bloc « Meine Meldungen » (Fahrzeug et Fahrgemeinschaft), en lecture seule.
   La zone morte d'App.jsx l'écrivait en style EN LIGNE (marginTop:10) ; cette feuille-ci ne porte aucun px
   brut et aucun style en ligne n'est admis dans le JSX du Profil (banc design.px-brut-profil). La marge
   passe donc par l'échelle de la maison. */
.maapp .mx-prof-meld{margin-top:var(--sp-2)}
.maapp .mx-prof-fr>*{min-width:0}.maapp .mx-prof-fr>:only-child{grid-column:1 / -1}
.maapp .mx-prof-row{display:flex;align-items:center;justify-content:space-between;gap:var(--r-s);flex-wrap:wrap;font-size:var(--fs-lg)}
.maapp .mx-prof-add{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--r-s);border-radius:var(--sp-3);background:var(--linie-weich)}
/* ex-styles en ligne de ProfilMaquette (08.11) : des classes, aucun style en ligne ne fixe plus de jeton. */
.maapp .mx-prof-page .mx-tx>small.mx-prof-sm{display:block}
.maapp .mx-prof-page .mx-tx>small.mx-prof-sm.mx-prof-sm-m{color:var(--tx-muted)}
.maapp .mx-prof-page .mx-inp2.mx-prof-font{max-width:calc(var(--sp-7)*3 + var(--sp-5) + var(--sp-1)/2)}
.maapp .mx-prof-page .mx-prof-end{height:calc(var(--sp-1)*1.5)}
.maapp .mx-prof-u .mx-tx small+small{margin-top:calc(var(--sp-1)/2)}
.maapp .mx-prof-fg{display:flex;flex-direction:column;gap:var(--sp-1);padding:var(--r-s) var(--sp-3);border-radius:var(--sp-3);box-shadow:inset 0 0 0 calc(var(--sp-1)/4) var(--linie)}
.maapp .mx-prof-fgh{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--sp-1) var(--sp-2);align-items:center}
.maapp .mx-prof-fgh>:first-child{flex:1 1 calc(var(--sp-7)*3 + var(--sp-1)*1.5);min-width:0}
.maapp .mx-prof-fg small{color:var(--tx-muted);font-size:var(--fs-sm);overflow-wrap:anywhere}
.maapp .mx-prof-foot{display:flex;flex-direction:column;gap:var(--r-s);align-items:center;padding:var(--sp-3) var(--sp-4) var(--sp-4);font-size:var(--fs-md);color:var(--tx-muted)}

/* Responsive (Proprietaire, 14 tailles) : deux boutons côte à côte dans .mx-fg-a ne
   sont jamais coupés — même geste que la palette pour .mx-sh-f>.mx-btn. */
.maapp .mx-prof-page .mx-fg-a .mx-btn{white-space:normal;line-height:1.15;text-align:center}
/* Verfügbarkeit (C.rel-css M1, fyz4) : 7 colonnes qui peuvent rétrécir sous leur contenu (minmax(0,1fr)),
   et la taille suit la LARGEUR DE LA CARTE (container query), pas celle de l'écran : avec .mx-side,
   la colonne du bureau entre 1024 et ~1150 px est aussi étroite qu'un téléphone. */
.maapp .mx-prof-page .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}
/* La règle maison de cible tactile du bureau (:is(…,.maapp,…) :is(button…){min-width:var(--tap)}) tiendrait
   chaque case à 44 px : 7 × 44 + 6 gaps > la carte entre 1024 et ~1150 px. Son :is() pèse (0,5,1) (input:not()…),
   d où le poids (0,6,0) ici. La case garde sa hauteur ≥ 44 px. */
.maapp.maapp .mx-prof-page .mx-vgrid > .mx-vd.mx-vd{min-width:0}
.maapp .mx-prof-page .mx-pfs-b:has(> .mx-vgrid){container-type:inline-size}
@container (max-width:340px){.maapp .mx-prof-page .mx-vgrid{gap:calc(var(--sp-1)*.75)}.maapp .mx-prof-page .mx-vd b{font-size:var(--fs-3xs);letter-spacing:-.02em}}
/* Sous 390 px (C.rel-css C1, décision B) : 7 colonnes de 44 px ne tiennent pas (carte de 256 px à 320 < 308). La semaine passe en 4 + 3 :
   Mo Di Mi Do puis Fr Sa So, ordre des jours conservé, chaque case ≥ 44×44, écart par jeton. Chaque lundi (1re case d'une semaine) rouvre une ligne. */
@media (max-width:389px){
  .maapp .mx-prof-page .mx-vgrid{grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-1)}
  .maapp .mx-prof-page .mx-vgrid>.mx-vd:nth-child(7n+1){grid-column-start:1}
}

/* Cible tactile (C.rel-css C1) : « Schrift kleiner / größer » à 44×44 (jeton --mx-ziel), écart par jeton (ils se touchaient). */
.maapp .mx-prof-page .mx-seg.mx-prof-segf{gap:var(--sp-1)}
.maapp .mx-prof-page .mx-seg.mx-prof-segf button{min-width:var(--mx-ziel);min-height:var(--mx-ziel)}

/* Charte premium (A l34o) : tout geste du Profil fait 44 px de haut au moins, à TOUTES les largeurs (au bureau, la règle maison de la palette
   laissait .sm2 à 38 px, Hell/Dunkel à 31 px, les liens texte à 21 px). Le lien reste en ligne (inline-flex), centré. */
.maapp .mx-prof-page :is(.mx-btn,.mx-seg button){min-height:var(--mx-ziel)}
.maapp .mx-prof-page .mx-lnk{display:inline-flex;align-items:center;min-height:var(--mx-ziel)}

/* États (charte premium, A l34o) : erreur, désactivé / nurLesen. Le focus existe déjà (palette : anneau --mx-gold sur .mx-fld input, outline --akzent
   au clavier). Erreur = anneau --st-gefahr (aria-invalid posé par ProfilMaquette) ; désactivé = voilé et curseur « refusé » — la palette ne
   dessinait aucun état désactivé pour .mx-btn / .mx-lnk / .mx-file / .mx-vd, un bouton gesperrt avait donc l'air actif. Le « 100 % » (désactivé
   par nature, sans aria-label) reste net. */
.maapp .mx-prof-page .mx-fld :is(input,textarea)[aria-invalid="true"]{box-shadow:inset 0 0 0 calc(var(--sp-1)*.375) var(--st-gefahr)}
.maapp .mx-prof-page .mx-fld :is(input,textarea)[aria-invalid="true"]:focus{box-shadow:inset 0 0 0 calc(var(--sp-1)/2) var(--st-gefahr)}
.maapp .mx-prof-page :is(.mx-btn,.mx-lnk,.mx-file,.mx-vd):disabled,.maapp .mx-prof-page .mx-seg button[aria-label]:disabled{opacity:.45;cursor:not-allowed}
.maapp .mx-prof-page .mx-fld :is(input,textarea):disabled{opacity:.6;cursor:not-allowed}
.maapp .mx-prof-page .mx-fld .mx-prof-dat:has(input:disabled){opacity:.6;cursor:not-allowed}

/* Champ date (DatumFeld de la maison, calque TT.MM.JJJJ) dans un .mx-fld : la boîte de la
   palette passe sur l'enveloppe, le natif (format du navigateur) reste transparent sous le calque. */
.maapp .mx-prof-page .mx-prof-dat{width:100%;height:calc(var(--sp-7) - var(--sp-1)/2);box-sizing:border-box;border-radius:var(--sp-3);box-shadow:inset 0 0 0 calc(var(--sp-1)*.375) var(--linie);background:var(--flaeche);font-size:var(--fs-lg);color:var(--tinte)}
.maapp .mx-prof-page .mx-fld .mx-prof-dat input[type=date]{position:absolute;inset:0;width:100%;height:100%;padding:0 var(--sp-3);box-sizing:border-box;border-radius:inherit;box-shadow:none;background:transparent;color:transparent}
.maapp .mx-prof-page .mx-fld .mx-prof-dat input[type=date]:focus{color:var(--tinte);box-shadow:inset 0 0 0 calc(var(--sp-1)/2) var(--akzent)}
.maapp .mx-prof-page .mx-prof-dat .datum-anzeige{font-size:var(--fs-lg);color:var(--tinte)} .maapp .mx-prof-page .mx-prof-dat{container-type:inline-size} @container (max-width:170px){.maapp .mx-prof-page .mx-prof-dat .datum-icon{display:none}.maapp.maapp .mx-prof-page .mx-prof-dat .datum-anzeige{left:var(--sp-2);right:var(--sp-2);font-size:var(--fs-sm)}}
.maapp .mx-prof-page .mx-prof-dat.leer .datum-anzeige{color:var(--tx-muted)}
.maapp .mx-prof-page .mx-prof-fr .mx-prof-dat{flex:1;min-width:0}
/* Ce que l'hôte rend après le Profil (« Meine Unterschriften ») : même colonne et même carte
   que les blocs mx- du Profil, sans toucher App.jsx. */
.maapp .mx-prof-page ~ .sec{margin:var(--r-m) var(--sp-4) 0;border:0;border-radius:var(--mx-r);box-shadow:var(--sh-2);background:var(--flaeche)}
@media (min-width:1024px){.maapp .mx-prof-page ~ .sec{margin:var(--r-l) var(--sp-6) var(--sp-6)}}
/* FIX-TANK 08.11 (n°26) : « Meine Unterschriften » (modules/ma/MeineUnterschriften.jsx, montée par App.jsx) prend la carte de section
   du Profil (.mx-card .mx-pfs, en-tête .mx-pfs-h, pastille au trait) au lieu de .sec / .sec-h ✍ / citations à filet gauche */
.maapp .macontent.macontent .mx-prof-unters>.sec{margin:0;background:var(--flaeche);border-radius:var(--mx-r);box-shadow:var(--sh-2);padding:calc(var(--sp-3) + var(--sp-1) / 2) var(--sp-4);display:flex;flex-direction:column;gap:calc(var(--sp-2) + var(--sp-1) / 2);border:0}
.maapp .macontent.macontent .mx-prof-unters>.sec>.sec-h{display:flex;gap:calc(var(--sp-2) + var(--sp-1) / 2);align-items:center;padding:0;margin:0;border:0;box-shadow:none;background:none}
.maapp .macontent.macontent .mx-prof-unters .sec-h::after{display:none}
.maapp .macontent.macontent .mx-prof-unters .sec-h .sec-n{padding:0;min-width:0;line-height:0;overflow:hidden;flex:none;justify-content:center;align-items:center;width:calc(var(--sp-6) - var(--sp-1) / 2);height:calc(var(--sp-6) - var(--sp-1) / 2);border-radius:calc(var(--sp-2) + var(--sp-1) / 4);display:flex;background:var(--akzent-weich);font-size:0;color:transparent}
.maapp .macontent.macontent .mx-prof-unters .sec-n::before{content:"";width:var(--mx-ic-m,1.125em);height:var(--mx-ic-m,1.125em);background:var(--mx-gold-tief);-webkit-mask:var(--pf-feder) center/contain no-repeat;mask:var(--pf-feder) center/contain no-repeat;--pf-feder:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z'/%3E%3Cpath d='M13.5 6.5l4 4M14 20h6'/%3E%3C/svg%3E")}
.maapp .macontent.macontent .mx-prof-unters .sec-t{flex:1 1 0;min-width:0;padding:0;font-size:var(--mx-fs-sm);letter-spacing:.06em;font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .macontent.macontent .mx-prof-unters .sec-b{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:0}
.maapp .macontent.macontent .mx-prof-unters .hint{margin:0;padding:0;border:0;background:none;font-size:var(--mx-fs-sm);color:var(--tx-muted);line-height:1.4}
.maapp .macontent.macontent .mx-prof-unters .drow{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);padding:calc(var(--sp-2) + var(--sp-1) / 2) var(--sp-3);border-radius:var(--sp-3);background:var(--grund);border:0;box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) var(--linie-weich)}
.maapp .macontent.macontent .mx-prof-unters .drow .b{flex:1 1 100%;min-width:0;width:auto;font-weight:600;color:var(--tinte)}
.maapp .macontent.macontent .mx-prof-unters .drow .mono{font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .macontent.macontent .mx-prof-unters .drow .fns{flex:1 1 100%;margin:0;padding:0;border:0;font-size:var(--mx-fs-sm);color:var(--tx-muted)}
.maapp .macontent.macontent .mx-prof-unters .drow .linkbtn{color:var(--mx-gold-tief);font-weight:var(--fw-text);margin-left:auto}
/* FIX-TANK 08.11 (n°35) : « Datum wählen » (DatumFeld vide) droit comme les autres placeholders du Profil, plus en italique ; le natif reste */
.maapp .mx-prof-page .datum-feld.leer .datum-anzeige{font-style:normal;color:var(--tx-muted)}

/* B.finitions-ma 09.11.2026 (ordre de A via B) — ① les Lesebestätigungen du Team-Chat (ProfilTeamNachweise) au dessin de la palette :
   un sur-titre à pastille dorée, puis des lignes .mx-mat comme les Unterweisungen ; le texte d'une consigne tient en 3 lignes au plus. */
.maapp .mx-prof-page .mx-prof-tn{display:flex;flex-direction:column;gap:var(--sp-2);margin-top:var(--sp-1);padding-top:var(--sp-3);border-top:calc(var(--sp-1) / 4) solid var(--linie-weich)}
.maapp .mx-prof-page .mx-prof-tn-h{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.maapp .mx-prof-page .mx-prof-tn-h .mx-i{width:var(--sp-5);height:var(--sp-5);padding:calc(var(--sp-1) * 1.25);box-sizing:content-box;border-radius:50%;color:var(--mx-gold-tief);background:color-mix(in srgb,var(--mx-gold) 16%,var(--flaeche))}
.maapp .mx-prof-page .mx-prof-tn-h b{font-size:var(--mx-fs-md);font-weight:var(--mx-fw-stark);color:var(--tinte)}
.maapp .mx-prof-page .mx-prof-tn-h small{font-size:var(--mx-fs-xs);color:var(--tx-muted)}
.maapp .mx-prof-page .mx-prof-tn-z{align-items:flex-start;gap:var(--sp-3)}
.maapp .mx-prof-page .mx-prof-tn-z .mx-tx>b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.4}
.maapp .mx-prof-page .mx-prof-tn-z .mx-mst{flex:none;white-space:nowrap}
/* ② « Schriftart » : plus un select natif, une pilule de la palette, sœur de « Hell | Dunkel » et de « A− 100 % A+ » :
   anneau --linie, fond --flaeche, coin 999em, chevron doré dessiné (le ▾ texte s'efface), anneau doré au survol et au clavier. */
.maapp .mx-prof-page .mx-inp2.mx-prof-font{height:auto;padding:0;border-radius:999em;background:var(--flaeche);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) var(--linie);min-width:calc(var(--sp-7) * 3)}
.maapp .mx-prof-page .mx-prof-font .jw-knopf{display:flex;align-items:center;justify-content:space-between;gap:var(--sp-3);width:100%;min-height:var(--mx-ziel);padding:0 var(--sp-4) 0 calc(var(--sp-4) + var(--sp-1));border:0;border-radius:inherit;background:none;box-shadow:none;color:var(--tinte);font-size:var(--mx-fs-md);font-weight:600;cursor:pointer;transition:box-shadow .15s,background-color .15s}
.maapp .mx-prof-page .mx-prof-font .jw-knopf:hover:not(:disabled){background:var(--mx-hover);box-shadow:inset 0 0 0 calc(var(--sp-1) / 4) color-mix(in srgb,var(--mx-gold) 55%,var(--linie))}
.maapp .mx-prof-page .mx-prof-font .jw-knopf:focus-visible,.maapp .mx-prof-page .mx-prof-font .jw-knopf[aria-expanded="true"]{outline:none;box-shadow:inset 0 0 0 calc(var(--sp-1) / 2) var(--mx-gold)}
.maapp .mx-prof-page .mx-prof-font .jw-pfeil{font-size:0;flex:none;width:var(--sp-2);height:var(--sp-2);margin-top:calc(var(--sp-1) * -1);border-right:calc(var(--sp-1) / 2) solid var(--mx-gold-tief);border-bottom:calc(var(--sp-1) / 2) solid var(--mx-gold-tief);border-radius:calc(var(--sp-1) / 4);transform:rotate(45deg);transition:transform .15s}
.maapp .mx-prof-page .mx-prof-font .jw-knopf[aria-expanded="true"] .jw-pfeil{transform:translateY(calc(var(--sp-1) * 1.25)) rotate(-135deg)}
/* ③ Téléphone (< 1024 px) : la page se resserre (4541 px en monde vide à 412) sans rien retirer : cartes et écarts un cran plus serrés,
   et (règle imbriquée @media 360 px) les paires de champs côte à côte dès 360 px (Nachweis : Bezeichnung | Ablaufdatum, Datei | Speichern ; Passwort : Neu | Wiederholen ;
   Notfallkontakt : Name | Telefon). Le bureau garde ses deux colonnes (spalten.js, HOEHEN_1440) telles quelles. */
@media (max-width:1023px){
  .maapp .mx-prof-page{gap:var(--sp-3)}
  .maapp .mx-prof-page .mx-pfs{padding:var(--sp-3) var(--sp-4);gap:var(--sp-2)}
  .maapp .mx-prof-page .mx-pfs-h p{margin-top:calc(var(--sp-1) / 2);line-height:1.35}
  .maapp .mx-prof-page .mx-prof-foot{padding:var(--sp-2) var(--sp-4) var(--sp-3);gap:var(--sp-2)}
  .maapp .mx-prof-page .mx-fld{gap:var(--sp-1)}
  /* l'aide (« Diese drei Einstellungen… », « Mindestens 6 Zeichen… ») partage sa ligne avec son bouton au lieu d'en prendre une à elle */
  .maapp .mx-prof-page .mx-prof-row:has(>.mx-hint2){flex-wrap:nowrap}
  .maapp .mx-prof-page .mx-prof-row>.mx-hint2{flex:1 1 0;min-width:0;margin:0}
  .maapp .mx-prof-page .mx-prof-row>:is(.mx-btn,.mx-lnk){flex:none}@media (max-width:560px){.maapp .mx-prof-page #pf-nachw .mx-mat{flex-wrap:wrap}.maapp .mx-prof-page #pf-nachw .mx-mat .mx-tx{flex:1 1 100%}.maapp .mx-prof-page #pf-lohn .mx-mat{flex-wrap:wrap}.maapp .mx-prof-page #pf-lohn .mx-mat .mx-tx{flex:1 1 calc(100% - 5rem)}}/* M8 21.11 : au téléphone le nom d'un Nachweis prend sa ligne (deux pastilles + × l'écrasaient à 29 px) */
  @media (min-width:360px){
  .maapp .mx-prof-page .mx-prof-add:not([data-anker="fuhrpark-schaden-blatt"]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:end}
  .maapp .mx-prof-page .mx-prof-add>:is(.mx-file,.mx-btn.full){grid-column:1 / -1;min-height:var(--mx-ziel)}
  .maapp .mx-prof-page #pf-pw .mx-pfs-b,.maapp .mx-prof-page #pf-notf .mx-pfs-b{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:end}
  .maapp .mx-prof-page :is(#pf-pw,#pf-notf) .mx-pfs-b>:not(label.mx-fld){grid-column:1 / -1}
  }
  /* 26.12 (MA-TELEFON) : bis 480 px bekommt jedes Feld seine ganze Zeile, sonst sind die Adresse und « z. B. Ehepartner, Eltern … » abgeschnitten */
  @media (max-width:480px){.maapp .mx-prof-page #pf-notf .mx-pfs-b{grid-template-columns:minmax(0,1fr)}.maapp .mx-prof-page .mx-prof-fr:has(#pdA){grid-template-columns:minmax(0,1fr)}}
}
/* AUDIT 08.12 (c, clé fuhrpark:audit_fix_1208) — « Schaden / Panne / Unfall » : en sombre, le choix (.mx-btn.pri = --mx-nacht)
   se fondait dans les autres. Même bascule que .mx-pres (ma-app.js) : le choix prend --mx-auf-nacht, son texte --mx-nacht. */
[data-theme="dark"] .maapp .mx-fg-a.fp1208-art>.mx-btn.pri{background:var(--mx-auf-nacht);color:var(--mx-nacht)}
`;