// REFONTE 2026-11 — Mitarbeiter-App au téléphone (planches 75-81, canvas v32).
// Aspect seulement : aucune règle métier, aucun texte, aucune ancre changés ; aucune ancre lue.
//
// PORTÉE : tout vit sous `.maapp` (la racine de l'app du Mitarbeiter, App.jsx#MA) — la tête
// `.mahead`, la barre d'onglets `.tabbar` et le contenu `.macontent` ; rien ne sort de là.
// Les feuilles de la maison pour l'app (maPremium.js, maPlanFein.js, maWoche.js, ma-start.js,
// startseiteReal.js…) restent intactes : celle-ci passe APRÈS elles et ne fait que les reprendre.
//
// RÉFÉRENCES : 75 MaHeute, 77 MaStunden, 78 MaChat, 79 MaMaterial, 80 MaAntraege, 81 MaProfil
// (dossier maquette du brief) ; 76 MaPlan : UNIQUEMENT la version validée du commit c32f2cf6
// (REFONTE-CANVAS-V32/maquette/MaPlan.dc.html), pas la retouche ultérieure de la rangée d'actions.
//
// Le langage commun des sept planches :
//  · tête nuit #1B2537 de 56 px : la date en or (10,5 px, capitales espacées), le nom en blanc ;
//    les boutons d'icône nus, blancs (44 px gardés au pouce, la planche dessine 40) ;
//  · barre d'onglets blanche, filet #E6E1D6, libellés 10 px ardoise ; l'onglet actif en or foncé
//    #8A6A1F, son icône dans une pilule 40 × 28 #F8EFD8 ; pastilles de compte rouge #8E2A2A ;
//  · cartes blanches, filet #E6E1D6, rayon 16 (18 pour le plan), ombre douce ; en-tête de carte
//    en phrase (15 px, 650), plus de capitales espacées ; lignes séparées par #EEEAE1 ;
//  · sélecteur segmenté blanc (filet, rayon 12), le choix actif en nuit #1B2537, texte blanc ;
//  · gros boutons 48 px, rayon 14 ; puces 999 px aux tons de la maison (ok/warn/bad/neu) ;
//  · la carte « nächste Schicht » : nuit à l'accueil (75), bordeaux #8B2A2A au plan (76).
// Les couleurs sont les valeurs EXACTES des planches, posées une fois en jetons sur .maapp,
// et reprises en sombre sous [data-theme=dark] (surfaces sombres de la maison, contrastes AA).
// Tailles de texte : px exacts des planches (à 390 px) ; sous 11 px (10 ; 10,5 ; 9), 11 px : le plancher de la maison dans
// la MA-App jusqu'à 1024 px (banc ext11) — la date de la tête, les onglets, leur pastille, les surtitres d'or, l'heure des jours.

const M = ".maapp";
// .macontent doublé : passe devant maPremium.js, qui préfixe par .macontent:not(…):not(…)
const C = `${M} .macontent.macontent`;

export const REFONTE_MAAPP_CSS = `
/* == jetons de la planche, bornés à l'app == */
${M}{--rf-ma-nacht:#1B2537;--rf-ma-nacht-linie:#2F3C57;--rf-ma-nacht-rand:#3B4A68;--rf-ma-nacht-text:#C9D1DC;--rf-ma-nacht-hell:#EDE6D3;
 --rf-ma-gold:#C9A44C;--rf-ma-gold-tx:#8A6A1F;--rf-ma-gold-fl:#F8EFD8;--rf-ma-heute-fl:#FFFBF0;--rf-ma-chevron:#8A919C;--rf-ma-rand-stark:#D9D3C6;
 --rf-ma-held-rot:#8B2A2A;--rf-ma-held-gold:#E3C77A;--rf-ma-held-text:#F3DCDC;--rf-ma-held-rand:rgba(255,255,255,.35);--rf-ma-held-filet:rgba(255,255,255,.2);
 --rf-ma-badge:#8E2A2A;--rf-ma-badge-tx:#FFFFFF;--rf-ma-notfall-rand:#E9C9C5;--rf-ma-ok:#2A6B45;--rf-ma-ok-tx:#FFFFFF;
 --rf-ma-tab-fl:#FFFFFF;--rf-ma-seg-on:#1B2537;--rf-ma-seg-on-tx:#FFFFFF;--rf-ma-schatten:0 1px 2px rgba(28,32,39,.04),0 10px 24px -20px rgba(28,32,39,.25);--rf-ma-schatten-plan:0 1px 2px rgba(28,32,39,.04),0 12px 28px -22px rgba(28,32,39,.28)}
[data-theme=dark] ${M}{--rf-ma-nacht:#1B2537;--rf-ma-nacht-linie:#2F3C57;--rf-ma-nacht-rand:#3B4A68;--rf-ma-nacht-text:#C9D1DC;--rf-ma-nacht-hell:#EDE6D3;
 --rf-ma-gold:#D4BC85;--rf-ma-gold-tx:#D4BC85;--rf-ma-gold-fl:#26221A;--rf-ma-heute-fl:#26221A;--rf-ma-chevron:#7E8B9C;--rf-ma-rand-stark:#3A4656;
 --rf-ma-held-rot:#7A2626;--rf-ma-held-gold:#E3C77A;--rf-ma-held-text:#F3DCDC;--rf-ma-held-rand:rgba(255,255,255,.35);--rf-ma-held-filet:rgba(255,255,255,.2);
 --rf-ma-badge:#C04848;--rf-ma-badge-tx:#FFFFFF;--rf-ma-notfall-rand:#4A2A28;--rf-ma-ok:#2A6B45;--rf-ma-ok-tx:#FFFFFF;
 --rf-ma-tab-fl:#1B222D;--rf-ma-seg-on:#D4BC85;--rf-ma-seg-on-tx:#1B2537;--rf-ma-schatten:0 1px 2px rgba(0,0,0,.28);--rf-ma-schatten-plan:0 1px 2px rgba(0,0,0,.28)}

/* == la tête : nuit, 56 px, date en or, nom en blanc == */
${M} .mahead,[data-theme=dark] ${M} .mahead{background:var(--rf-ma-nacht);box-shadow:none;border-bottom:1px solid var(--rf-ma-nacht-linie);min-height:56px;padding:calc(6px + env(safe-area-inset-top)) 12px 6px 16px;gap:8px}
${M} .mahead .ma-gruss{color:var(--rf-ma-gold);font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;line-height:1.15}
${M} .mahead .ma-name{color:#FFFFFF;font-size:16px;font-weight:700;line-height:1.15;letter-spacing:0}
${M} .mahead-r{gap:2px}
${M} .mahead-r .iconbtn,${M} .mahead .nbell,${M} .mahead .nbell.has{width:44px;height:44px;min-width:44px;border-radius:10px;background:transparent;border:0;color:#FFFFFF;box-shadow:none}
${M} .mahead-r .iconbtn svg,${M} .mahead .nbell svg{width:20px;height:20px}
${M} .mahead-r .iconbtn:hover,${M} .mahead .nbell:hover{background:rgba(255,255,255,.08);color:#FFFFFF}
${M} .mahead .nbell-badge{background:var(--rf-ma-badge);color:var(--rf-ma-badge-tx);box-shadow:none}

/* == la barre d'onglets : blanche, libellés 10 px, l'actif en or dans sa pilule == */
${M} .tabbar,[data-theme=dark] ${M} .tabbar{background:var(--rf-ma-tab-fl);backdrop-filter:none;border-top:1px solid var(--linie);box-shadow:none}
${M} .tabbar button,[data-theme=dark] ${M} .tabbar button{gap:3px;padding:8px 0 4px;min-height:52px;color:var(--tx-muted);font-size:11px;font-weight:600;transform:none}
${M} .tabbar button svg{box-sizing:border-box;width:40px;height:28px;padding:3px 9px;border-radius:14px;background:transparent;filter:none}
${M} .tabbar button.on,[data-theme=dark] ${M} .tabbar button.on{color:var(--rf-ma-gold-tx);transform:none}
${M} .tabbar button.on svg,[data-theme=dark] ${M} .tabbar button.on svg{background:var(--rf-ma-gold-fl);filter:none}
${M} .tabbar button.on:after,${M} .tabbar button.on::before{display:none}
${M} .tabbar .tab-badge{top:4px;right:calc(50% - 18px);left:auto;min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:var(--rf-ma-badge);color:var(--rf-ma-badge-tx);font-size:11px;font-weight:700;line-height:15px;box-shadow:none}

/* == le contenu : papier, cartes blanches == */
${C}{background:var(--grund)}
${C} :is(.sec,.card,.sx-karte,.chat-abt,.antr-list,.ma-an-item,.lma,.notfall,.mam-liste){background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;box-shadow:var(--rf-ma-schatten)}
${C} .sec>.sec-h{min-height:0;padding:12px 14px;gap:8px;border-bottom:1px solid var(--linie-weich);background:transparent}
${C} .sec>.sec-h:after{display:none}
${C} .sec>.sec-h .sec-t{color:var(--tinte);text-shadow:none} /* taille, graisse, casse : ceux de la coque (basis.js) */
${C} .sec>.sec-sub{padding:12px 14px 0;color:var(--tx-muted);font-size:12px}
${C} .sec>.sec-b{padding:12px 14px 14px}

/* sélecteur segmenté (Stunden, Chat, Anträge) : blanc, choix actif en nuit */
${C} .seg2{padding:3px;gap:2px;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);box-shadow:none}
${C} .seg2 button{min-height:44px;border-radius:9px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none}
${C} .seg2 button.on,[data-theme=dark] ${C} .seg2 button.on{background:var(--rf-ma-seg-on);color:var(--rf-ma-seg-on-tx);box-shadow:none}

/* gros boutons : 48 px, rayon 14 */
${C} :is(.btn-prim,.btn-ghost):not(.sm){min-height:48px;border-radius:14px;font-size:14.5px;font-weight:650}
${C} .btn-ghost:not(.sm){background:var(--flaeche);border:1px solid var(--linie);color:var(--tinte);box-shadow:none}

/* puces : 22 px, rayon plein, tons de la maison */
${C} :is(.wchip,.kf-chip,.sm-chip,.sx-zaehler,.sx-pille){border-radius:999px;font-weight:600;letter-spacing:0;text-transform:none}

/* == 75 · Heute == */
${C} .sx-ma{gap:14px}
${C} .sx-kopf-ma .sx-gruss{font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--tinte)}
${C} .sx-kopf-ma .sx-wo{font-size:13px;color:var(--tx-muted)}
${C} .sx-kopf-ma .sx-stand{font-size:12px;color:var(--st-ok)}
${C} .sx-raster-ma{gap:14px}
${C} button.sx-held,${C} .sx .sx-held{background:var(--rf-ma-nacht);border-color:var(--rf-ma-nacht);color:#FFFFFF;padding:16px 16px 14px;gap:10px;box-shadow:var(--rf-ma-schatten)}
${C} .sx-held .sx-eyebrow{min-height:28px;color:var(--rf-ma-gold);font-size:11px;font-weight:700;letter-spacing:.1em}
${C} .sx-held .sx-live{background:var(--rf-ma-gold)}
${C} .sx-held .sx-countdown{height:28px;padding:0 9px;background:transparent;border:1px solid var(--rf-ma-nacht-rand);color:#FFFFFF;font-size:12px;font-weight:600}
${C} .sx-held .sx-held-ort{font-size:22px;font-weight:700;letter-spacing:-.02em;line-height:1.15;color:#FFFFFF}
${C} .sx-held .sx-fakt{color:var(--rf-ma-nacht-text);font-size:14px}
${C} .sx-held .sx-fakt-zeit{color:#FFFFFF}
${C} .sx-held .sx-fakt .sx-ic,${C} .sx-held .sx-fakt svg{color:var(--rf-ma-gold)}
${C} .sx-held .sx-held-fuss{border-top:1px solid var(--rf-ma-nacht-linie);padding-top:10px}
${C} .sx-held .sx-link,${C} .sx-held .sx-link-still{color:var(--rf-ma-gold);font-weight:650}
${C} .sx-karte-kopf .sx-h{font-size:15px;font-weight:650;letter-spacing:0;text-transform:none;color:var(--tinte)}
${C} .sx-karte-kopf .sx-h svg{color:var(--rf-ma-gold-tx)}
${C} .sx-zaehler{background:var(--linie-weich);color:var(--tx-muted)}
${C} .sx-tun-li+.sx-tun-li{border-top:1px solid var(--linie-weich)}
${C} .sx-tun-ic{width:40px;height:40px;border-radius:12px}
${C} .sx-tun-verb{font-size:14px;font-weight:650;color:var(--tinte)}
${C} .sx-tun-sub{font-size:12px;color:var(--tx-muted)}
${C} .sx-tun-n{font-size:18px;font-weight:700;color:var(--tinte)}
${C} .sx-tun-zeile>svg:last-child{color:var(--rf-ma-chevron)}
/* les sept jours : les tuiles de 92 px (.m-day de la planche), en grille qui passe à la ligne
   (inventaire 06.11 : plus de rangée qui défile hors écran ni de lieu coupé par « … » — le texte entier, comme l'original) */
${C} .sx-woche .sx-tage{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px;padding-bottom:2px}
${C} .sx-woche .sx-tag{display:flex;width:auto;min-width:0;min-height:0;box-shadow:none;flex-direction:column;align-items:stretch;gap:2px;padding:8px 10px;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche)}
${C} .sx-woche .sx-tag:first-child{border-top:1px solid var(--linie)}
${C} .sx-woche .sx-tag-heute{border-color:var(--rf-ma-gold);background:var(--rf-ma-heute-fl)}
${C} .sx-woche .sx-tag .sx-tag-kopf,${C} .sx-woche .sx-tag-heute .sx-tag-kopf{flex-direction:row-reverse;justify-content:flex-end;align-items:baseline;gap:4px;padding:0;background:transparent}
${C} .sx-woche .sx-tag-nr{font-size:17px;font-weight:700;letter-spacing:-.02em}
${C} .sx-woche .sx-tag-wt{font-size:11px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--tx-muted)}
${C} .sx-woche .sx-tag-heute .sx-tag-wt{color:var(--rf-ma-gold-tx)}
${C} .sx-woche .sx-tag-schicht{display:block;padding:0;min-width:0;white-space:normal;overflow-wrap:break-word;font-size:11px;color:var(--tx-muted)}
/* l'heure puis le lieu, chacun sur sa ligne : « 06:00 » et « Mannheim Strecke » ne se collent plus en un seul mot coupé */
${C} .sx-woche .sx-tag-schicht>*{display:block}
${C} .sx-woche .sx-tag-schicht>.sx-tag-offen{display:inline-block}
${C} .sx-woche .sx-tag-offen{display:inline-block;position:static;margin:0 0 1px 4px;vertical-align:middle}
${C} .sx-woche .sx-tag-zeit,${C} .sx-woche .sx-tag-ort,${C} .sx-woche .sx-tag-frei{font-size:11px;font-weight:400;color:var(--tx-muted);white-space:normal;overflow-wrap:break-word;-webkit-line-clamp:unset}
${C} .sx-woche .sx-tag-frei{color:var(--st-ok);font-weight:600}

/* == 76 · Plan (version validée c32f2cf6) == */
${C} .next-card,${C} .next-card:is(.today,.d1,.d3),[data-theme=dark] ${C} .next-card{background:var(--rf-ma-held-rot);border:0;border-radius:18px;padding:18px 18px 16px;gap:10px;color:#FFFFFF;box-shadow:var(--rf-ma-schatten-plan)}
${C} .next-card::before,${C} .next-card::after{display:none}
${C} .next-card .next-top{gap:8px}
${C} .next-card .next-kick{min-width:0;white-space:normal;overflow-wrap:break-word;color:var(--rf-ma-held-gold);font-size:11px;font-weight:700;letter-spacing:.06em}
${C} .next-card .next-count{background:transparent;border:1px solid var(--rf-ma-held-rand);color:#FFFFFF;font-size:12.5px;font-weight:600;padding:4px 9px}
${C} .next-card .next-main b{font-size:23px;font-weight:700;letter-spacing:-.02em;line-height:1.15;color:#FFFFFF}
${C} .next-card .next-main span{font-size:15px;color:var(--rf-ma-held-text);font-weight:400}
${C} .next-card:is(.today,.d1,.d3,.next-card) .next-psa:not(.tp-zeile){background:transparent;border:0;border-top:1px solid var(--rf-ma-held-filet);border-radius:0;padding:10px 0 0;color:var(--rf-ma-held-text);font-size:13px;font-weight:400;line-height:1.5}
${C} .next-card:is(.today,.d1,.d3,.next-card) .next-psa.tp-zeile{margin-top:0;border-top:0;padding-top:0;color:var(--rf-ma-held-text);font-size:14px}
${C} .next-card .tp-link{background:var(--rf-ma-gold);color:var(--rf-ma-nacht);border:0;border-radius:999px;min-height:44px;padding:0 14px;font-size:13px;font-weight:650;box-shadow:none}
${C} .next-card .next-count{flex:none}
/* la semaine : sept tuiles blanches (.dp de la planche), aujourd'hui en or */
${C} .mwk-tage{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
${C} .mwk-tag{min-width:0;width:auto;margin:0;padding:0;justify-self:stretch}
${C} .mwk-knopf{width:100%;gap:3px;padding:9px 0 8px;border:1px solid var(--linie);border-radius:14px;background:var(--flaeche);min-height:44px}
${C} .mwk-tag .mwk-datum,${C} .mwk-tag.belegt .mwk-datum,${C} .mwk-tag.frei .mwk-datum{width:auto;height:auto;background:transparent;box-shadow:none;color:var(--tinte);font-size:17px;font-weight:700;letter-spacing:-.02em;line-height:1.1}
${C} .mwk-kurz{font-size:11px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--tinte)}
${C} .mwk-zeit{font-size:11px;color:var(--tx-muted)}
${C} .mwk-punkt{width:7px;height:7px}
${C} .mwk-tag.heute .mwk-knopf{border-color:var(--rf-ma-gold);background:var(--rf-ma-heute-fl)}
${C} .mwk-tag.heute :is(.mwk-datum,.mwk-kurz,.mwk-zeit){background:transparent;box-shadow:none;color:var(--rf-ma-gold-tx)}
/* rappels : une carte de rangées de 52 px (.row48 de la planche) */
${C} .ma-erinnerungen{border:1px solid var(--linie);border-radius:18px;background:var(--flaeche);box-shadow:none}
${C} .ma-erinnerungen .wecker-row{gap:0;margin:0}
${C} .ma-erinnerungen :is(.btn-ics,.btn-notif,.autochip){display:flex;align-items:center;gap:12px;width:100%;min-height:52px;margin:0;padding:0 18px;border:0;border-radius:0;background:transparent;box-shadow:none;color:var(--tinte);font-size:14px;font-weight:600;text-align:left}
${C} .ma-erinnerungen :is(.btn-notif,.autochip){border-top:1px solid var(--linie-weich)}
${C} .ma-erinnerungen :is(.btn-ics,.btn-notif) .ma-er-t{color:var(--tinte)}
${C} .ma-erinnerungen :is(.btn-ics,.btn-notif) :is(small,.ma-ic,.warn-zeile-pfeil){color:var(--tx-muted)}
${C} .frei-strip{min-height:44px;padding:8px 18px}
${C} .mcard{border:1px solid var(--linie);border-radius:18px;background:var(--flaeche);box-shadow:var(--rf-ma-schatten-plan)}
${C} .mwk{border:1px solid var(--linie);border-radius:16px;box-shadow:var(--rf-ma-schatten)}
${C} .frei-strip{background:var(--grund);border:1px dashed var(--rf-ma-rand-stark);border-radius:14px;box-shadow:none}
${C} .warn-zeile{border:1px solid var(--rf-ma-notfall-rand);border-radius:14px;box-shadow:none}
${C} .notfall{border-color:var(--rf-ma-notfall-rand)}
${C} .notfall .btn-wa{background:var(--rf-ma-badge);color:var(--rf-ma-badge-tx)}

/* == 77 · Stunden : le chiffre du mois en carte blanche == */
${C} .geld-hero,[data-theme=dark] ${C} .geld-hero{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:12px 14px;box-shadow:var(--rf-ma-schatten);color:var(--tinte)}
${C} .geld-hero:before{display:none}
${C} .geld-hero .gh-l{color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.04em;opacity:1}
${C} .geld-hero .gh-v,[data-theme=dark] ${C} .geld-hero .gh-v{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--tinte);font-size:22px;font-weight:700;letter-spacing:-.02em;margin:4px 0 2px}
${C} .geld-hero .gh-m{color:var(--tx-muted);font-size:11px;font-weight:400;opacity:1}

/* == 78 · Chat == */
${C} .ma-an-item.ungelesen{border-color:var(--rf-ma-gold);background:var(--rf-ma-heute-fl)}

/* == 79 · Material : la tête devient le titre de page + bouton nuit « QR scannen » == */
${C} .ma-mat-hero,[data-theme=dark] ${C} .ma-mat-hero{background:transparent;border:0;box-shadow:none;padding:0;margin:0 0 4px;color:var(--tinte)}
${C} .ma-mat-hero:after,${C} .ma-mat-hero:before{display:none}
${C} .ma-mat-hero h2{color:var(--tinte);font-size:26px;font-weight:700;letter-spacing:-.02em}
${C} .ma-mat-hero p{color:var(--tx-muted);font-size:13px}
${C} .ma-mat-hero .ma-mat-eyebrow{color:var(--rf-ma-gold-tx)}
${C} .ma-mat-scan,[data-theme=dark] ${C} .ma-mat-scan{background:var(--rf-ma-nacht);border:1px solid var(--rf-ma-nacht);color:#FFFFFF;border-radius:14px;min-height:52px;box-shadow:none}
${C} .ma-mat-scan small{color:var(--rf-ma-nacht-text);opacity:1}
${C} .ma-mat-stats>div{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;padding:12px}
${C} .ma-mat-stats strong{color:var(--tinte);font-size:22px;font-weight:700}
${C} .ma-mat-stats span{color:var(--tx-muted);font-size:11px;font-weight:400}

/* == 80 · Anträge : tuiles de la planche (rayon 14, plus basses). Le fond crème des tuiles .kf-entry est
   est imposé (priorité forcée) par styles.js : les autres tuiles gardent le leur pour rester d'une seule famille. == */
${C} .antr-btns>button{min-height:88px;padding:12px 6px;gap:6px;border-radius:14px;font-size:20px;box-shadow:none}
/* le pictogramme garde sa taille (20 px, le carré de la planche) ; seul le libellé passe à 11,5 px et revient à la ligne */
${C} .antr-btns>button>span{font-size:11.5px;font-weight:600;line-height:1.3;text-align:center;overflow-wrap:break-word}
/* lignes « Leistungsnachweis fehlt … » : le texte entier, sur deux lignes s'il le faut (l'original le coupait par « … ») */
${C} .warn-zeile-t{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
${C} .mwk-aktion-text small{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
/* Chat · cartes « An eine Abteilung schreiben » : le nom long (Lohnbuchhaltung) passe à la ligne dans sa carte au lieu de déborder sur la pastille */
${C} .chat-abt-karte .cak-txt{min-width:0}
${C} .chat-abt-karte .cak-txt>b{overflow-wrap:break-word;hyphens:auto}.maapp.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra,.mx-team-gruppe,.mx-team-alle) .mx-txt{overflow-wrap:break-word}
`;
