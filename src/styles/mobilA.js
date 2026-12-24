// ============================================================
//  MOBIL-A (30.11.2026) — LE TÉLÉPHONE, LOT CSS / MISE EN PAGE.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  Diagnostic : balayage Chromium mobile, 5 tailles (320, 360, 375, 390, 412), tous les profils.
//  Cette feuille ferme la feuille de l'app (styles.js : css = … + QUALITAET_CSS + MOBIL_A_CSS) : à spécificité égale,
//  elle passe après tout ce que la feuille de l'app pose. Rien ici ne vise le bureau large ; chaque bloc dit sa borne.
//  Hors de ce lot (et donc absent d'ici) : clavier virtuel, feuilles du bas, modales (.mx-sheet, .modal, Blatt.jsx) ;
//  les comportements JS (lot MOBIL-B).
//  Bancs : src/__tests__/mobil-a/ (Chromium, l'app vraie en démonstration, au doigt).
// ============================================================

import { LANG, LANG_TABELLE, LANG_TBL, LISTEN_BOX_1224_CSS } from "./listenBox1224.js";

export const MOBIL_A_CSS = `
/* ===== MOBIL-A · P2-1 — Anträge : « Ablehnen » coupé à 320 px =====
   La rangée des gestes d'une carte Urlaub/Krank (.antrag-btns) ne passait jamais à la ligne : 315 px de boutons dans
   une boîte de 242 px, coupée par .sec-b{overflow-x:hidden} (styles.js, @media max-width:820px). Elle passe à la ligne ;
   quand elle tient, rien ne bouge (le retour à la ligne n'agit que s'il manque de la place). */
@media (max-width:620px){
 .antrag-btns{flex-wrap:wrap;row-gap:8px}
 .antrag-btns>.fns{flex:1 1 100%;text-align:right}
}

/* ===== MOBIL-A · P2-3 — un seul défilement au téléphone =====
   Au téléphone, des boîtes bornées (48vh, 60vh, 62vh, 64vh) défilaient DANS la page qui défile : le pouce prend
   l'une pour l'autre, une liste coupée au milieu d'une carte. Sous 620 px, la boîte prend sa hauteur et c'est la page
   qui défile. Le défilement en travers d'un tableau large reste (overflow-x:auto n'est pas touché).
   Vérifié : aucun écran ne s'appuie sur ces défilements intérieurs pour charger la suite (SichtbarZeilen cherche
   l'ancêtre qui défile VRAIMENT, sichtbarWurzel.js — sans débord, c'est la fenêtre) ; l'en-tête collant d'un
   .table-scroll / .tbl-wrap ne colle plus au téléphone (il collait à l'intérieur de la boîte) — la Corbeille
   (.pk-rahmen), seule liste bâtie pour coller, n'est pas visée. Les fenêtres (modale, feuille, dialogue) gardent
   leurs boîtes.
   24.12.2026, ordre du Chef : une LONGUE liste (plus de quatre lignes) défile dans sa boîte ; ce bloc ne vaut plus que pour
   les courtes (listenBox1224.js). */
@media (max-width:620px){
 :is(.cock-cols .sec-b:not(${LANG}),.kf-liste:not(${LANG}),:is(.table-scroll,.tbl-wrap):not(${LANG_TABELLE}),.table-scroll.tbl-karten>.tbl:not(${LANG_TBL}),.co-finanzen .fin-bst-liste:not(${LANG})):not(.modal *,.modal-bg *,[role=dialog] *,.mx-sheet *){max-height:none!important;overflow-y:visible!important}
}

/* ===== MOBIL-A · P2-4 — tableaux très larges : la première colonne colle =====
   Dokumente (Verwaltung) 6 068 px, Quartal, Rentabilität, Löhne/Tarif, Material, Bilanz : au téléphone, on défile en
   travers sans plus savoir de quelle ligne il s'agit. Sous 620 px la première cellule de chaque ligne colle à gauche,
   sur le fond de sa boîte (--tbl-grund, qualitaet.js Q1 ; zébrure comprise). Les tableaux repliés en cartes
   (.tbl-karten) ne sont pas visés. Le fond est posé avec la plus faible spécificité : une cellule qui a sa couleur
   (total, alerte) la garde. */
@media (max-width:620px){
 :where(.table-scroll,.tbl-wrap,.matrix-scroll):not(.tbl-karten)>table:not(.tbl-karten)>:where(thead,tbody,tfoot)>tr>:first-child{position:sticky;left:0;z-index:1}
 :where(.table-scroll,.tbl-wrap,.matrix-scroll):not(.tbl-karten)>table:not(.tbl-karten)>thead>tr>:first-child{z-index:3}
 :where(.table-scroll,.tbl-wrap,.matrix-scroll)>:where(table:not(.tbl-karten))>:where(thead,tbody,tfoot)>:where(tr)>:first-child{background-color:var(--tbl-grund,#fff)}
 :where(.table-scroll,.tbl-wrap,.matrix-scroll)>:where(table:not(.tbl-karten))>:where(tbody)>:where(tr:nth-child(even))>:where(td,th):first-child{background-color:var(--tbl-grund-zebra,#FAFAFA)}
 :where([data-theme=dark]) :where(.table-scroll,.tbl-wrap,.matrix-scroll)>:where(table:not(.tbl-karten))>:where(thead,tbody,tfoot)>:where(tr)>:first-child{background-color:var(--tbl-grund,#1B222D)}
}

/* ===== MOBIL-A · P2-6 — les « ⓘ » se touchent au doigt =====
   span.nk-info (QM, Abweichungen), .ef-info (Entscheidungen), .amp-info (Auditmappe) : 13 × 14 px. La zone touchée
   passe à 44 px par un pseudo-élément transparent centré : le rendu ne bouge pas d'un pixel. Il passe devant ses
   voisins (z-index:1) : dans l'Auditmappe, le sélecteur de vue (.jw-knopf) commence à 21 px sous le centre du « ⓘ »
   et lui prenait le bas de sa zone ; il y perd moins d'un pixel de son bord haut. (Les deux premiers
   l'avaient déjà dans leur en-tête — nkInfoZielStil.js, entscheidungsfeldZielStil.js ; ici partout.) Le « span » est
   voulu : .nk-info est aussi une variante de carte (.nk-d.nk-info, refonte/qm.js) qu'il ne faut pas toucher. */
@media (pointer:coarse),(max-width:620px){
 span.nk-info,span.ef-info,span.amp-info{position:relative}
 span.nk-info::after,span.ef-info::after,span.amp-info::after{content:"";position:absolute;left:50%;top:50%;width:var(--tap,44px);height:var(--tap,44px);transform:translate(-50%,-50%);z-index:1}
}

/* ===== MOBIL-A · P3 — défauts de l'app du Mitarbeiter au téléphone ===== */
@media (max-width:620px){
 /* Heute : « Weitere Schichten in deiner Mappe » dépassait de 3 px à 320 (h3 en nowrap, flex:none, ma-app.js) :
    le titre garde sa largeur (le petit texte voisin se raccourcit d'abord, comme avant) mais ne dépasse plus la
    rangée : plus long qu'elle, il passe à la ligne. Quand il tient, rien ne bouge. */
 .maapp .mx-sec-h h3{white-space:normal;max-width:100%;overflow-wrap:break-word}
 /* Plan › Nach der Schicht : l'Ist-Zeit se coupait au milieu des chiffres (« 07:0 / 5 – 19:0 / 2 ») ; l'heure tient
    sur sa ligne, la pastille et le bouton passent dessous s'il le faut (la rangée passe déjà à la ligne, stil.js). */
 .maapp [data-testid="mc-ln-ist"]>.mx-sd-r>span:not(.mx-pc):not(.mx-av){flex:1 1 auto;min-width:max-content}
 .maapp [data-testid="mc-ln-ist"]>.mx-sd-r>span:not(.mx-pc):not(.mx-av)>b{white-space:nowrap}
 /* Team : le bouton flottant (.mx-team-fab, 59 px, à 16 px du bord) recouvrait « Einschalten » et la croix du bandeau :
    le bandeau lui laisse sa place à droite. */
 .maapp .mx-team .mx-team-push{margin-right:calc(var(--sp-4) + var(--sp-6) + var(--sp-5) + var(--sp-1)*.75 + var(--sp-2))}
}
/* Tank : le solde (« −12,40 € ») tronqué dans sa tuile à 320, 360 et 375 px : sous 400 px le chiffre suit la largeur
   de l'écran (au-delà, il tenait : rien ne change). */
@media (max-width:399.98px){
 .maapp .mx-hero.mx-tkh .mx-hst b{font-size:clamp(12px,4.4vw,var(--mx-fs-xl))}
}
/* Heute › la semaine : « frei » coupé en haut et en bas (hauteur 13 px, ligne 17,4 px, ma-app.js) : la case prend
   15 px et la ligne aussi — le mot (12 px) y tient entier ; toutes les cases gardent la même hauteur (vides comprises). */
.maapp .mx-week .mx-day i{height:15px;line-height:15px}

/* ===== MOBIL-A · P3 — le « ☺ » des réactions au doigt =====
   .rk-plus ne paraissait qu'au survol (hover:hover, baustellenChat.js) : au doigt, aucune façon de réagir. Il est
   là, discret, sur les appareils sans survol. */
@media (hover:none){
 .rk-plus{display:inline-flex;align-items:center;justify-content:center;opacity:.75;position:relative}
 .rk-plus::after{content:"";position:absolute;left:50%;top:50%;width:var(--tap,44px);height:var(--tap,44px);transform:translate(-50%,-50%)}
}
` + LISTEN_BOX_1224_CSS;
