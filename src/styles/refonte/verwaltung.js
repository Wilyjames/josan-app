// REFONTE 2026-11 · domaine VERWALTUNG — canvas v32, planches 70 à 74
// (Stammdaten, Speicher, System-Health, Mein Konto, Tutorial).
// ASPECT SEULEMENT : aucune règle métier, aucun texte, aucune ancre changés.
// Chaque règle est bornée par la classe racine de son écran :
//   70 Stammdaten     .stamm-schirm        (racine existante ; un test fige son HTML, aucune classe ajoutée)
//   71 Speicher       .rf-verwaltung-speicher
//   72 System-Health  fieldset.diagnose    (racine existante ; un test fige la ligne, aucune classe ajoutée)
//   73 Mein Konto     .rf-verwaltung-konto (posée à côté de .konto-schirm)
//   74 Tutorial       .rf-verwaltung-tutorial (posée à côté de .tut-blatt)
// Couleurs : les jetons de la maison quand ils valent EXACTEMENT la planche (--flaeche, --linie,
// --linie-weich, --tinte, --tx-muted, --akzent, --st-*), sinon des jetons LOCAUX --rf-vw-* posés
// sur les cinq racines ci-dessus (filet des boutons #D9D3C6, papier clair #FAF8F3, ombre de carte,
// texte de pastille neutre #4B5563, texte sur or #1B2537, lien or #8A6A1F, ligne en cours #FFFBF0,
// bandeau nuit #1B2537), chacun repris sous [data-theme=dark]. Cibles tactiles : 44 px (--tap)
// gardés sous 820 px. Branchée dans REFONTE_CSS (index.js).
// Repris et vérifié par K3 (dom-d) : couleurs exactes, tuiles rayon 16, Tutorial (groupes écrasés).
export const REFONTE_VERWALTUNG_CSS = `
/* ===== Jetons locaux (valeurs exactes des planches 70-74), clair puis sombre ===== */
.stamm-schirm,.rf-verwaltung-speicher,fieldset.diagnose,.rf-verwaltung-konto,.rf-verwaltung-tutorial{--rf-vw-rahmen:#D9D3C6;--rf-vw-feld:color-mix(in srgb,var(--rf-vw-neu) 65%,var(--rf-vw-rahmen));--rf-vw-hell:#FAF8F3;--rf-vw-neu:#4B5563;--rf-vw-auf-gold:#1B2537;--rf-vw-gold-tx:#8A6A1F;--rf-vw-warn-zeile:#FFFBF0;--rf-vw-hinweis-linie:#E9D9AE;--rf-vw-nacht:#1B2537;--rf-vw-nacht-balken:#2F3C57;--rf-vw-schatten:0 1px 2px rgba(28,32,39,.04),0 14px 36px -24px rgba(28,32,39,.22)}
[data-theme=dark] .stamm-schirm,[data-theme=dark] .rf-verwaltung-speicher,[data-theme=dark] fieldset.diagnose,[data-theme=dark] .rf-verwaltung-konto,[data-theme=dark] .rf-verwaltung-tutorial{--rf-vw-rahmen:var(--linie-stark);--rf-vw-feld:color-mix(in srgb,var(--rf-vw-neu) 55%,var(--rf-vw-rahmen));--rf-vw-hell:var(--flaeche-tief);--rf-vw-neu:var(--st-neutral);--rf-vw-auf-gold:#1B2537;--rf-vw-gold-tx:var(--akzent-tx);--rf-vw-warn-zeile:var(--akzent-weich);--rf-vw-hinweis-linie:var(--linie);--rf-vw-nacht:#1B2537;--rf-vw-nacht-balken:#2F3C57;--rf-vw-schatten:var(--sh-2)}
/* ===== Cartes de section communes (.sech maquette) ===== */
.stamm-schirm>section.sec,
.rf-verwaltung-speicher>.sec,
fieldset.diagnose .sec,
.rf-verwaltung-konto .sec{background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-l);box-shadow:var(--rf-vw-schatten);min-width:0}
.stamm-schirm>section.sec:hover,
.rf-verwaltung-speicher>.sec:hover,
fieldset.diagnose .sec:hover,
.rf-verwaltung-konto .sec:hover{box-shadow:var(--rf-vw-schatten)}
.stamm-schirm>section.sec>.sec-h,
.rf-verwaltung-speicher>.sec>.sec-h,
fieldset.diagnose .sec>.sec-h,
.rf-verwaltung-konto .sec>.sec-h{background:var(--flaeche);border-bottom:1px solid var(--linie-weich);border-radius:var(--r-l) var(--r-l) 0 0}
.stamm-schirm>section.sec>.sec-h:after,
.rf-verwaltung-speicher>.sec>.sec-h:after,
fieldset.diagnose .sec>.sec-h:after,
.rf-verwaltung-konto .sec>.sec-h:after{display:none}
.stamm-schirm>section.sec .sec-t,
.rf-verwaltung-speicher>.sec .sec-t,
fieldset.diagnose .sec .sec-t,
.rf-verwaltung-konto .sec .sec-t{color:var(--tinte);padding-left:var(--sp-2)} /* taille, graisse, interlettrage : ceux de la coque (basis.js, 14 px / 700) */
.stamm-schirm>section.sec .sec-n,
.rf-verwaltung-speicher>.sec .sec-n,
fieldset.diagnose .sec .sec-n,
.rf-verwaltung-konto .sec .sec-n{color:var(--rf-vw-gold-tx)}
.stamm-schirm>section.sec>.sec-sub,
.rf-verwaltung-speicher>.sec>.sec-sub,
fieldset.diagnose .sec>.sec-sub,
.rf-verwaltung-konto .sec>.sec-sub{font-size:12.5px;line-height:1.5}

/* ===== 70 · Stammdaten (.stamm-schirm) ===== */
.stamm-schirm{gap:var(--sp-4)}
.stamm-schirm>section.sec{margin:0}
/* Sprungleiste = segment .seg de la maquette (des sauts, pas des onglets : aucun état actif) */
.stamm-schirm .stamm-kopf>.rowbtns{display:flex;flex-wrap:wrap;gap:var(--sp-1);padding:3px;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--rf-vw-hell);width:fit-content;max-width:100%}
.stamm-schirm .stamm-kopf>.rowbtns>.btn-ghost{height:auto;min-height:30px;padding:0 12px;border:0;border-radius:var(--r-s);background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none}
.stamm-schirm .stamm-kopf>.rowbtns>.btn-ghost:hover{background:var(--flaeche);color:var(--tinte)}
.stamm-schirm .stamm-kopf>.rowbtns>.btn-ghost:focus-visible{outline:2px solid var(--fokus);outline-offset:1px}
.stamm-schirm .stamm-kopf [data-stamm="rechte-zeile"]{font-size:12.5px;color:var(--tx-muted)}
/* Barre d'outils de la liste : recherche, compteur, + Mitarbeiter */
.stamm-schirm .ma-suche>input[type=search]{height:38px;padding:0 12px;border:1px solid var(--rf-vw-feld);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte);font-size:13px}
.stamm-schirm .ma-suche>input[type=search]:hover:not(:disabled):not(:focus){border-color:var(--rf-vw-neu)}
.stamm-schirm .ma-suche>input[type=search]:focus{border-color:var(--fokus);box-shadow:0 0 0 1px var(--fokus)}
.stamm-schirm .ma-suche>.btn-addp+span.muted{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:var(--r-voll);background:var(--st-neutral-fl);color:var(--rf-vw-neu);font-weight:600}
.stamm-schirm .ma-suche>.btn-addp{min-height:38px;border-radius:var(--r-s);border-style:solid;border-color:var(--akzent);background:var(--akzent);color:var(--rf-vw-auf-gold);font-weight:650}
.stamm-schirm .fiche-luecken{background:var(--st-warn-fl);color:var(--tinte);border:1px solid var(--linie);border-radius:var(--r-m);padding:10px 14px}
/* Table des Mitarbeiter (au-dessus de 620 px ; en dessous, les cartes .tbl-karten de la maison) */
.stamm-schirm .sec-b .tbl th{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:var(--tx-muted);font-weight:600;background:var(--rf-vw-hell);border-bottom:1px solid var(--linie)}
.stamm-schirm .stamm-mitarbeiter td{border-bottom:1px solid var(--linie-weich);vertical-align:middle}
.stamm-schirm .stamm-mitarbeiter .inp.cell,
.stamm-schirm .stamm-mitarbeiter .inp{border:1px solid var(--rf-vw-feld);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte)}
.stamm-schirm .stamm-mitarbeiter .inp:hover:not(:disabled):not(:focus){border-color:var(--rf-vw-neu)}
.stamm-schirm .stamm-mitarbeiter .inp:focus{border-color:var(--fokus);box-shadow:0 0 0 1px var(--fokus)}
.stamm-schirm .stamm-mitarbeiter .btn-ghost.sm{border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);font-size:12px;font-weight:600;box-shadow:none}
.stamm-schirm .sec-b .hint{border-radius:var(--r-s)}
@media(min-width:621px){
 .stamm-schirm .stamm-mitarbeiter tbody tr:hover>td{background:var(--rf-vw-hell)}
 /* 09.11.2026 (CSS bureau Dispo) : les largeurs suivent les colonnes reelles (5 Eintritt, 6 E-Mail) ; l E-Mail n est plus un carre de 45 px */
 .stamm-schirm .stamm-mitarbeiter td:nth-child(1)>.inp{min-width:22ch}
 .stamm-schirm .stamm-mitarbeiter td:nth-child(5)>.datum-feld.inp{min-width:calc(16ch + 36px)}
 .stamm-schirm .stamm-mitarbeiter td:nth-child(6)>.inp{min-width:22ch}
}
@media(max-width:620px){
 .stamm-schirm .stamm-kopf>.rowbtns>.btn-ghost{min-height:40px}
 .stamm-schirm .ma-suche>.btn-addp{min-height:40px}
 .stamm-schirm .table-scroll.ts-karten{max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
 .stamm-schirm .sec-b .inp{max-width:100%;box-sizing:border-box}
 .rf-verwaltung-konto .sec-b .rf-verwaltung-konto-foto .filebtn.btn-ghost{min-height:40px}
 .stamm-schirm .stamm-mitarbeiter tr{border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche)}
}

/* ===== 71 · Speicher (.rf-verwaltung-speicher) ===== */
.rf-verwaltung-speicher{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.rf-verwaltung-speicher>.sec{margin:0}
.rf-verwaltung-speicher>.sec>.sec-h>.sec-t{flex:1 1 0}
.rf-verwaltung-speicher .rf-verwaltung-speicher-messen{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte);font-weight:600;text-decoration:none}
.rf-verwaltung-speicher .rf-verwaltung-speicher-messen:disabled{opacity:.6}
.rf-verwaltung-speicher .rf-verwaltung-speicher-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:14px;margin-bottom:var(--sp-3)}
.rf-verwaltung-speicher .rf-verwaltung-speicher-kpis>.kpi{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:16px 18px;gap:6px;box-shadow:none;min-width:0}
.rf-verwaltung-speicher .rf-verwaltung-speicher-kpis .ka{display:none}
.rf-verwaltung-speicher .rf-verwaltung-speicher-kpis .kl{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
.rf-verwaltung-speicher .rf-verwaltung-speicher-kpis .kv{font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1.05}
.rf-verwaltung-speicher .rf-verwaltung-speicher-ey{color:var(--tx-muted);font-weight:600}
.rf-verwaltung-speicher .rf-verwaltung-speicher-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"n a" "f a";column-gap:12px;row-gap:2px;align-items:center;padding:10px 2px;border-top:1px solid var(--linie-weich);min-width:0}
.rf-verwaltung-speicher .rf-verwaltung-speicher-zeile>.b{grid-area:n;width:auto;min-width:0;font-weight:650;color:var(--tinte)}
.rf-verwaltung-speicher .rf-verwaltung-speicher-zeile>.fns{grid-area:f;font-size:12px;color:var(--tx-muted);min-width:0}
.rf-verwaltung-speicher .rf-verwaltung-speicher-zeile>.grow{display:none}
.rf-verwaltung-speicher .rf-verwaltung-speicher-zeile>.linkbtn{grid-area:a;min-height:28px;padding:0 10px;border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600;text-decoration:none}
.rf-verwaltung-speicher .hint{background:var(--rf-vw-hell);color:var(--tx-muted);border-radius:var(--r-s);font-size:12px}
.rf-verwaltung-speicher .rf-verwaltung-speicher-wartung{flex-wrap:wrap;gap:var(--sp-2)}
.rf-verwaltung-speicher .rf-verwaltung-speicher-wartung>.btn-ghost{min-height:36px;border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);box-shadow:none}
.rf-verwaltung-speicher .empty{color:var(--tx-muted)}
/* 06.11 (exigence du propriétaire : en-têtes de même largeur d'un écran à l'autre) : plus de colonne latérale de 300 px
   au bureau — les deux cartes (Übersicht, Wartung) prennent toute la largeur, comme partout ailleurs et comme l'original. */
@media(max-width:820px){
 .rf-verwaltung-speicher .rf-verwaltung-speicher-messen,
 .rf-verwaltung-speicher .rf-verwaltung-speicher-zeile>.linkbtn,
 .rf-verwaltung-speicher .rf-verwaltung-speicher-wartung>.btn-ghost{min-height:var(--tap)}
}
@media(max-width:640px){
 .rf-verwaltung-speicher .rf-verwaltung-speicher-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
 .rf-verwaltung-speicher .rf-verwaltung-speicher-kpis .kv{font-size:19px;white-space:normal;overflow-wrap:break-word}
 .rf-verwaltung-speicher .rf-verwaltung-speicher-wartung>.btn-ghost{flex:1 1 100%;white-space:normal}
}

/* ===== 72 · System-Health (fieldset.diagnose) ===== */
fieldset.diagnose{gap:var(--sp-4)}
fieldset.diagnose .sec{margin-bottom:0}
fieldset.diagnose .dg-gesamt{border-width:1px;border-radius:16px;padding:16px 18px;min-width:0}
fieldset.diagnose .dg-gesamt-t{font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1.1}
fieldset.diagnose .dg-gesamt-s{font-size:12px}
fieldset.diagnose .kpis{gap:14px}
fieldset.diagnose .kpi{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:16px 18px;gap:6px;box-shadow:none;min-width:0}
fieldset.diagnose .kpi .ka{display:none}
fieldset.diagnose .kpi .kl{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
fieldset.diagnose .kpi .kv{font-size:28px;font-weight:700;letter-spacing:-.025em}
fieldset.diagnose .dg-card{background:var(--flaeche);border-width:1px;border-radius:var(--r-l);box-shadow:var(--rf-vw-schatten);min-width:0}
fieldset.diagnose .dg-card-top{padding:14px 18px;border-bottom:1px solid var(--linie-weich)}
/* 08.11.2026 B.css-mobile : en sombre, le fond pale du feu (C.*Soft) restait creme sous un texte clair (1,2:1 a 2:1, System-Health). La surface sombre du theme le remplace ; le liseré coloré garde le feu.
   A 08.11 : le fond du feu n'est plus un style en ligne mais la variable --dg-soft (DiagnoseView.jsx), donc le sombre la remplace sans !important (plafond p2 à 99). */
.dg-card-top,.dg-gesamt{background:var(--dg-soft)}
[data-theme=dark] fieldset.diagnose .dg-card-top,[data-theme=dark] fieldset.diagnose .dg-gesamt{background:var(--flaeche-hoch)}
fieldset.diagnose .dg-card-t{font-size:16px;font-weight:650;letter-spacing:0}
fieldset.diagnose .dg-card-b{padding:12px 18px}
fieldset.diagnose .dg-ampel{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:var(--r-voll);background:var(--flaeche);font-size:12px;font-weight:600}
fieldset.diagnose .dg-kv{padding:8px 0;border-top:1px solid var(--linie-weich);flex-wrap:wrap;min-width:0}
fieldset.diagnose .dg-kv>b{min-width:0;overflow-wrap:break-word}
fieldset.diagnose .kf-item{background:var(--flaeche);border:0;border-top:1px solid var(--linie-weich);border-left:3px solid var(--st-neutral);border-radius:0;box-shadow:none;padding:12px 18px}
fieldset.diagnose .kf-item.rot{border-left-color:var(--st-gefahr)}
fieldset.diagnose .kf-item.orange{border-left-color:var(--st-warn)}
fieldset.diagnose .kf-item.gruen{border-left-color:var(--st-ok)}
fieldset.diagnose .kf-item-t{font-weight:650;color:var(--tinte)}
fieldset.diagnose .kf-item-z{font-size:12px;color:var(--tx-muted);min-width:0;overflow-wrap:break-word}
fieldset.diagnose .kf-chip{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:var(--r-voll);font-size:12px;font-weight:600}
fieldset.diagnose .dg-mini{background:var(--flaeche);border-top:1px solid var(--linie);border-right:1px solid var(--linie);border-bottom:1px solid var(--linie);border-radius:var(--r-s);min-width:0}
fieldset.diagnose .dg-mini-v{font-weight:700}
fieldset.diagnose .dg-mini-l{font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
fieldset.diagnose .dg-err{background:var(--st-gefahr-fl);border:1px solid var(--linie);border-left:3px solid var(--st-gefahr);border-radius:var(--r-s)}
fieldset.diagnose .dg-err-m{color:var(--tinte)}
fieldset.diagnose .dg-kat{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:var(--r-voll);background:var(--st-neutral-fl);color:var(--rf-vw-neu);font-size:12px;font-weight:600}
fieldset.diagnose .sec-b .btn-ghost.sm{border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);font-weight:600;box-shadow:none}
fieldset.diagnose .sec-b .hint:not(.orange){background:transparent;border:1px dashed var(--rf-vw-rahmen);border-radius:var(--r-s);color:var(--tx-muted)}
fieldset.diagnose .dg-mono{overflow-wrap:break-word;min-width:0}

/* ===== 73 · Mein Konto (.rf-verwaltung-konto) ===== */
.rf-verwaltung-konto .sec{margin-bottom:var(--sp-4)}
.rf-verwaltung-konto .rf-verwaltung-konto-foto .filebtn{min-height:32px;border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);font-size:12.5px;font-weight:600;box-shadow:none}
.rf-verwaltung-konto .rf-verwaltung-konto-feld{display:flex;flex-direction:column;align-items:stretch;gap:4px;font-size:13.5px;font-weight:600;color:var(--tinte);text-transform:none;letter-spacing:0;min-width:0}
.rf-verwaltung-konto .rf-verwaltung-konto-feld>input.inp{min-height:38px;padding:0 12px;border:1px solid var(--rf-vw-feld);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte);font-weight:400}
.rf-verwaltung-konto .rf-verwaltung-konto-feld>input.inp:hover:not(:disabled):not(:focus){border-color:var(--rf-vw-neu)}
.rf-verwaltung-konto .rf-verwaltung-konto-feld>input.inp:focus{border-color:var(--fokus);box-shadow:0 0 0 1px var(--fokus)}
.rf-verwaltung-konto .rf-verwaltung-konto-rolle{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border:0;border-radius:var(--r-voll);background:var(--st-neutral-fl);color:var(--rf-vw-neu);font-size:12px;font-weight:600;text-transform:none;letter-spacing:0;box-shadow:none}
.rf-verwaltung-konto .rf-verwaltung-konto-benachrichtigungen .drow{padding:12px 0;border-top:1px solid var(--linie-weich)}
.rf-verwaltung-konto .sec-b .hint{background:var(--rf-vw-hell);color:var(--tx-muted);border-radius:var(--r-s)}
.rf-verwaltung-konto .konto-suche .inp{min-height:38px;border:1px solid var(--rf-vw-feld);border-radius:var(--r-s)}
.rf-verwaltung-konto .konto-suche .inp:hover:not(:disabled):not(:focus){border-color:var(--rf-vw-neu)}
/* le champ date (Geburtstag, Stammdaten) : 44 px comme la cible maison (styles.js .datum-feld), sans le rembourrage de .inp qui le portait à 58 px ; même filet que les champs */
.rf-verwaltung-konto .sec-b .datum-feld.inp,.stamm-schirm .datum-feld.inp{box-sizing:border-box;height:44px;padding-top:0;padding-bottom:0;border:1px solid var(--rf-vw-feld);border-radius:var(--r-s)}
.rf-verwaltung-konto .sec-b .datum-feld.inp:hover:not(:disabled):not(:focus),.stamm-schirm .datum-feld.inp:hover:not(:disabled):not(:focus){border-color:var(--rf-vw-neu)}
.rf-verwaltung-konto .sec-b .rowbtns .btn-ghost{border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);box-shadow:none}
.rf-verwaltung-konto .sec-b .btn-prim{border:0;border-radius:var(--r-s);background:var(--akzent);color:var(--rf-vw-auf-gold);font-weight:650;box-shadow:none}
.rf-verwaltung-konto .sec-b .btn-ghost{border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);color:var(--tinte);font-weight:600;box-shadow:none}
@media(min-width:821px){
 .rf-verwaltung-konto .sec-b .btn-prim,.rf-verwaltung-konto .sec-b .btn-ghost:not(.sm){min-height:36px;height:auto;padding:0 14px;font-size:13.5px}
}
/* grand écran : un paragraphe garde une longueur de ligne lisible */
.rf-verwaltung-konto .sec-sub,.rf-verwaltung-konto .hint{max-width:80ch}
@media(min-width:481px){
 .rf-verwaltung-konto .rf-verwaltung-konto-ident .rf-verwaltung-konto-feld>input.inp{max-width:360px}
}

/* ===== 74 · Tutorial (.rf-verwaltung-tutorial, feuille d'accueil) ===== */
.rf-verwaltung-tutorial .tut-blatt-kopf{width:min(1100px,calc(100% - 2 * var(--sp-4)));margin:var(--sp-4) auto 0;border-radius:var(--r-l);border:1px solid var(--rf-vw-nacht);background:var(--rf-vw-nacht);background-image:none;padding-left:28px;padding-right:28px;padding-bottom:var(--sp-5)}
.rf-verwaltung-tutorial .tut-blatt-kopf .tut-balken{background:var(--rf-vw-nacht-balken)}
.rf-verwaltung-tutorial .tut-blatt-t{font-size:11.5px;font-weight:600;letter-spacing:.09em}
.rf-verwaltung-tutorial .tut-blatt-kopf .tut-leitsatz{color:var(--akzent);font-size:11.5px;font-weight:600;letter-spacing:.09em}
.rf-verwaltung-tutorial .tut-blatt-kopf .tut-profil{font-weight:700;letter-spacing:-.02em}
.rf-verwaltung-tutorial .tut-medaille{width:48px;height:48px;font-size:var(--fs-3xl);border-width:1px;box-shadow:none}
.rf-verwaltung-tutorial .tut-balken{height:8px;max-width:320px;border-radius:4px}
.rf-verwaltung-tutorial .tut-balken>span{border-radius:4px;background:var(--akzent)}
.rf-verwaltung-tutorial .tut-blatt-koerper{width:min(1100px,100%)}
.rf-verwaltung-tutorial .tut-fortschritt{color:var(--rf-vw-gold-tx);font-size:12.5px;font-weight:600}
.rf-verwaltung-tutorial .tut-beruf-karten>li{border:1px solid var(--linie);border-radius:var(--r-m);box-shadow:none}
.rf-verwaltung-tutorial .tut-gruppe{flex-shrink:0;gap:0;background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-l);box-shadow:var(--rf-vw-schatten)}
.rf-verwaltung-tutorial .tut-zwischen{margin:0;padding:14px 18px;border-bottom:1px solid var(--linie-weich);font-size:16px;font-weight:650;letter-spacing:0;text-transform:none;color:var(--tinte)}
.rf-verwaltung-tutorial .tut-kap-liste{gap:0}
.rf-verwaltung-tutorial .tut-kap{border:0;border-top:1px solid var(--linie-weich);border-radius:0;box-shadow:none;padding:14px 18px;background:var(--flaeche)}
.rf-verwaltung-tutorial .tut-kap-liste>.tut-kap:first-child,.rf-verwaltung-tutorial .tut-zwischen+.tut-kap{border-top:0}
.rf-verwaltung-tutorial .tut-kap:hover{transform:none;box-shadow:none;background:var(--rf-vw-hell)}
.rf-verwaltung-tutorial .tut-kap::before{display:none}
.rf-verwaltung-tutorial .tut-kap-hier{background:var(--rf-vw-warn-zeile);box-shadow:inset 3px 0 0 var(--akzent)}
.rf-verwaltung-tutorial .tut-kap-hier .tut-kap-ic{background:var(--akzent)}
.rf-verwaltung-tutorial .tut-kap-hier .tut-kap-ic>.tut-kap-rang{color:var(--rf-vw-auf-gold);border-color:transparent}
.rf-verwaltung-tutorial .tut-kap-ic{width:34px;height:34px;border-radius:50%;background:var(--st-neutral-fl)}
.rf-verwaltung-tutorial .tut-kap:has(.tut-pille-gesehen,.tut-pille-wiederholt) .tut-kap-ic{background:var(--st-ok-fl)}
.rf-verwaltung-tutorial .tut-kap-zeichen{font-size:var(--fs-xl)}
.rf-verwaltung-tutorial .tut-kap-ic>.tut-kap-rang{border-color:var(--rf-vw-rahmen);color:var(--rf-vw-neu);font-weight:700}
.rf-verwaltung-tutorial .tut-kap-t{font-weight:650}
.rf-verwaltung-tutorial .tut-kap-wozu{font-size:12px;color:var(--tx-muted)}
.rf-verwaltung-tutorial .tut-kap-modul{font-size:11.5px;font-weight:600;letter-spacing:.09em}
.rf-verwaltung-tutorial .tut-kap-kopf{justify-content:space-between}
.rf-verwaltung-tutorial .tut-pille{min-height:22px;display:inline-flex;align-items:center;padding:0 10px;border:0;border-radius:var(--r-voll);background:var(--st-neutral-fl);color:var(--rf-vw-neu);font-size:12px;font-weight:600;letter-spacing:0;text-transform:none}
.rf-verwaltung-tutorial .tut-pille-gesehen,.rf-verwaltung-tutorial .tut-pille-wiederholt{background:var(--st-ok-fl);color:var(--st-ok)}
.rf-verwaltung-tutorial .tut-kap-pfeil{color:var(--tx-muted)}
.rf-verwaltung-tutorial .tut-hinweis{padding:14px 18px;border:1px solid var(--rf-vw-hinweis-linie);border-radius:var(--r-l);background:var(--rf-vw-warn-zeile);color:var(--tx-muted);font-size:13px;line-height:1.5}
.rf-verwaltung-tutorial .tut-akt .tut-btn{min-height:36px;border:1px solid var(--rf-vw-rahmen);border-radius:var(--r-s);background:var(--flaeche);box-shadow:none}
@media(max-width:820px){
 .rf-verwaltung-tutorial .tut-akt .tut-btn{min-height:var(--tap)}
}
@media(max-width:640px){
 .rf-verwaltung-tutorial .tut-blatt-kopf{width:auto;margin:0;border-radius:0 0 var(--r-m) var(--r-m);padding-left:var(--sp-4);padding-right:var(--sp-4)}
 .rf-verwaltung-tutorial .tut-balken{height:6px}
 .rf-verwaltung-tutorial .tut-kap{padding:12px 14px}
 .rf-verwaltung-tutorial .tut-kap-ic{width:34px;height:34px}
 .rf-verwaltung-tutorial .tut-zwischen{padding:12px 14px}
}
/* == ANKER-css-seite-stamm == La note sous les paramètres (« Verbrauch und Kraftstoffpreis werden … »)
   occupait une case de la grille à trois colonnes, 206 px, en serpent ; elle court sous les champs. */
.stamm-schirm .param-grid>.hint{grid-column:1/-1}
/* ---- fin ANKER-css-seite-stamm ---- */
/* Q10 (13.12) · MONITEUR DU BUREAU (2560 x 1080, Wortlaut 489) : Mein Konto empilait ses quatre cartes sur 2192 px,
   le formulaire tasse a gauche et de grands vides. Des 1800 px les cartes se rangent en colonnes equilibrees
   (3 a 2560, 2 a 1920), dans l ordre de lecture ; la barre des rubriques garde toute la largeur. Sous 1800 px : rien. */
@media (min-width:1800px){
.konto-schirm.rf-verwaltung-konto{column-width:640px;column-gap:var(--sp-5)}
.konto-schirm.rf-verwaltung-konto>.zentrale{column-span:all}
.konto-schirm.rf-verwaltung-konto>.sec{break-inside:avoid;display:block;width:100%;margin-top:0;margin-bottom:var(--sp-5)}
}
/* 23.12.2026 · CSS-BUERO : Büro-Personal (Stammdaten et Lohn). « Bearbeiten » était coupé au bord droit (« Bearb ») à 1440 :
   les marges se resserrent, une longue adresse passe à la ligne, et le geste reste collé au bord droit quand la fenêtre est plus étroite. */
@media (min-width:621px){
 .shell .stamm-schirm .lbl>.inp{margin-top:5px}/* le nom du champ collait à son cadre (Parameter, Soziale Medien) */
 .shell .tbl.tbl-karten:has(>tbody>tr[data-buero-key]) :is(th,td){padding-left:7px;padding-right:7px}
 .shell .tbl.tbl-karten>tbody>tr[data-buero-key]>td:first-child{overflow-wrap:break-word;min-width:150px;max-width:220px}
 .shell .tbl.tbl-karten>tbody>tr[data-buero-key]>td:last-child{position:sticky;right:0;z-index:1;background:var(--tbl-grund,var(--flaeche));white-space:nowrap;text-align:right}
 .shell .tbl.tbl-karten>tbody>tr[data-buero-key]:nth-child(even)>td:last-child{background:var(--tbl-grund-zebra,var(--flaeche))}
}
/* 23.12 · CSS-BUERO lot 3. Mein Konto : « E-Mail » et « Rolle » à la même hauteur, décollés de leur champ ; l'initiale se lit (2,36). */
.rf-verwaltung-konto-foto>.av{color:var(--auf-akzent)}
@media(min-width:641px){
.rf-verwaltung-konto .rowbtns>.lbl>.inp{margin-top:5px}
.rf-verwaltung-konto .rowbtns>.lbl>input.inp{min-height:44px}
.rf-verwaltung-konto .rowbtns:has(>.lbl)>.btn-prim{min-height:44px}}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.content>.rf-verwaltung-speicher{margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO lot 10, tablette. Stammdaten, Kombinationen : le Kürzel (« SAS/BAE ») se lit en entier, « × » reste visible quand le
   tableau glisse. */
@media(min-width:641px) and (max-width:1024px){
.shell .tbl tr:has([data-anker="stammdaten.kombinationen.entfernen"])>td:nth-child(2)>.inp{min-width:96px}
.shell .tbl tr:has([data-anker="stammdaten.kombinationen.entfernen"])>td:last-child{position:sticky;right:0;z-index:1;background:var(--flaeche)}}
`;
