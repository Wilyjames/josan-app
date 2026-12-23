// REFONTE 2026-11 · lot 1 (coque) — kopf : canvas v32 (branche refonte/canvas-v32, REFONTE-CANVAS-V32/maquette).
// Aspect seulement : aucune règle métier, aucun texte, aucune ancre changés. Jetons : src/styles/tokens.js (clair/sombre).
//
// LA BARRE DU HAUT (Kopf.dc.html) : fond clair, filet bas, le nom de l'écran,
// la semaine en pastille (‹ KW · dates ›), à droite les gestes EXISTANTS
// (Tutorial, Dispo-Team, cloche, loupe, thème, mot de passe, Abmelden) en
// carrés de 40 px bordés, leurs compteurs en pastilles cerclées.
// Le fil d'Ariane (NavFaden) reste SOUS le titre (clause 417, 6A ; banc
// n2-faden) : il prend le même fond et porte le filet, la barre et lui se
// lisent comme UN seul en-tête.
//
// Contraintes tenues ici : aucun !important (plafond exact de la feuille,
// banc p0), aucune couleur en dur ni dégradé (jetons seulement), aucune
// déclaration de police. Les gestes de .mbt portent un fond et un cadre
// transparents en !important (styles.js, « quiet luxury ») : le cadre se
// dessine donc par un outline rentré d'un pixel, et l'anneau du focus
// clavier est reposé juste après, plus spécifique.
// Le téléphone (≤ 620 px) garde la disposition de la maison (titre + gestes,
// la semaine sur sa propre ligne) et ses cibles de 44 px : seule la forme change.
export const REFONTE_KOPF_CSS = `
/* ---- REFONTE · KOPF ---- */
/* ① la barre : papier plein, filet bas, plus de liseré d'or ni d'ombre portée */
.shell .main>.mainbar{background:var(--flaeche);border-bottom:1px solid var(--linie);box-shadow:none;justify-content:flex-start}
.shell .main>.mainbar::after{content:none}
/* le fil d'Ariane, deuxième ligne du même en-tête : même fond, et c'est lui qui porte le filet */
.shell .main>.mainbar:has(+.nav-faden){border-bottom-color:transparent}
.shell .main>.mainbar+.nav-faden{background:var(--flaeche);border-bottom:1px solid var(--linie);padding-top:2px;padding-bottom:var(--sp-2)}
.shell .main>.mainbar+.nav-faden .nav-faden-teil{color:var(--tx-muted)}
.shell .main>.mainbar+.nav-faden .nav-faden-hier{color:var(--tinte);font-weight:600}
/* ② le nom de l'écran : sans la barrette d'or, en gras tenu */
.shell .main>.mainbar>.mainbar-t{font-weight:700;letter-spacing:-.01em;color:var(--tinte)}
@media screen and (max-width:379px){.shell .main>.mainbar>.mainbar-t{font-size:var(--fs-sm);letter-spacing:-.02em}}   /* « Leistungsnachweise » : 138 pour 128 de place à 360 */
.shell .main>.mainbar>.mainbar-t::before{content:none}
/* ③ la semaine en pastille : ‹ KW 45 · 02.11.-08.11.26 › — 13.11 (hotfix, capture du propriétaire : « boîte beige
   bordée, flèches minuscules ») : le rail des onglets segmentés de la maison (.seg, hautDeGamme : teinte à 5 %, rayon 14,
   4 px), la semaine posée dessus comme l'onglet actif (papier, ombre --sh-1), les flèches en glyphes lisibles */
.shell .main>.mainbar>.wp{gap:2px;padding:4px;border:0;border-radius:14px;background:color-mix(in srgb,var(--tinte) 5%,transparent);box-sizing:border-box;align-self:center}
.shell .main>.mainbar>.wp>button{display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:10px;background:transparent;box-shadow:none;color:var(--tx-muted);line-height:1}
.shell .main>.mainbar>.wp>button:hover:not(:disabled){border:0;background:color-mix(in srgb,var(--flaeche) 55%,transparent);box-shadow:none;color:var(--tinte)}
.shell .main>.mainbar>.wp>button:focus-visible{outline:2px solid var(--fokus);outline-offset:1px}
.shell .main>.mainbar>.wp .jw .jw-knopf{border:0;border-radius:10px;background:var(--flaeche);box-shadow:var(--sh-1);color:var(--tinte);font-weight:600;font-variant-numeric:tabular-nums}
.shell .main>.mainbar>.wp .jw .jw-knopf:hover:not(:disabled){background:var(--flaeche);box-shadow:var(--sh-1),0 0 0 1px color-mix(in srgb,var(--akzent) 35%,transparent)}
.shell .main>.mainbar>.wp .jw .jw-knopf:focus-visible{outline:2px solid var(--fokus);outline-offset:1px}
[data-theme=dark] .shell .main>.mainbar>.wp .jw .jw-knopf{background:var(--flaeche-hoch);box-shadow:0 0 0 1px color-mix(in srgb,var(--akzent) 35%,transparent) inset}
.shell .main>.mainbar>.wp .jw-pfeil{color:var(--tx-muted)}
/* ④ les gestes de droite : carrés bordés, rayon 10 */
/* 06.11 (inventaire coque B5) : 8 px entre les gestes au bureau seulement ; au téléphone la maison garde 4 px, le titre en a besoin */
.shell .main>.mainbar .mainbar-tools .mbt,.shell .main>.mainbar .mainbar-tools .nbell.nbell,.shell .main>.mainbar .mainbar-tools .tut-anstoss{border-radius:10px;outline:1px solid var(--linie);outline-offset:-1px;color:var(--tx-muted)}
.shell .main>.mainbar .mainbar-tools .nbell.nbell.has{color:var(--tinte)}
.shell .main>.mainbar .mainbar-tools .mbt:focus-visible,.shell .main>.mainbar .mainbar-tools .nbell.nbell:focus-visible,.shell .main>.mainbar .mainbar-tools .tut-anstoss:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* les compteurs : pastille au coin, cerclée du fond de la barre */
.shell .main>.mainbar .nbell-badge{top:-5px;right:-5px;box-shadow:0 0 0 2px var(--flaeche)}
.shell .main>.mainbar .mainbar-tools .tut-anstoss-stand:not(.tut-anstoss-fortsetzen){top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;line-height:1;box-shadow:0 0 0 2px var(--flaeche)}
.shell .main>.mainbar .dt-kopf-online{box-shadow:0 0 0 2px var(--flaeche)}
/* ⑤ au bureau : 56 px de haut, la semaine collée au titre, les gestes à 40 px */
@media screen and (min-width:621px){
 .shell .main>.mainbar .mainbar-tools{gap:var(--sp-2);flex-wrap:wrap;justify-content:flex-end}
 .shell .main>.mainbar{min-height:56px;padding-top:var(--sp-2);padding-bottom:var(--sp-2);column-gap:14px;flex-wrap:wrap;row-gap:var(--sp-2)}
 .shell .main>.mainbar>.mainbar-t{flex:0 1 auto;min-width:0;font-size:18px}
 .shell .main>.mainbar>.wp{flex:0 0 auto}
 .shell .main>.mainbar>.wp>button{width:34px;min-width:34px;height:34px;font-size:20px;font-weight:500}
 .shell .main>.mainbar>.wp .jw{flex:0 0 auto;min-width:0}
 .shell .main>.mainbar>.wp .jw .jw-knopf{flex:0 0 auto;width:auto;height:34px;min-height:34px;padding:0 12px;font-size:13.5px}
 .shell .main>.mainbar>.wp .jw .jw-wert{flex:0 0 auto;overflow:visible;text-overflow:clip;white-space:nowrap}
 .shell .main>.mainbar .mainbar-tools .mbt,.shell .main>.mainbar .mainbar-tools .nbell.nbell{width:40px;height:40px;min-width:40px;min-height:40px}
 .shell .main>.mainbar .mainbar-tools .tut-anstoss{min-width:40px;min-height:40px}
 .shell .main>.mainbar .mainbar-tools button.mbt.dt-kopf{width:auto;aspect-ratio:1}
}
/* la marge de 24 px de Kopf.dc.html (planche à 1440 px, validée) ; au-delà de
   1500 px l'en-tête reprend la gouttière du contenu (30/36/44 px), que la planche ne dit pas */
@media screen and (min-width:621px) and (max-width:1499px){
 .shell .main>.mainbar{padding-left:24px;padding-right:24px}
}
/* ⑥ LE FIL D'ARIANE SUR LA LIGNE DU TITRE — choix « A » du propriétaire (05.11.2026), Kopf.dc.html :
   au bureau, « Ressort › Modul » en une seule ligne de 56 px. Rien ne change dans le DOM et
   AUCUN élément ancré n'est masqué : la page devient une grille dont la première ligne porte
   la liste du fil (colonne 1 : « Ressort › »), la barre avec SON titre visible (.mainbar-t,
   ancre schale-schirm-titel, colonne 2), puis l'étoile et « Link kopieren » (colonnes 3 et 4).
   Le fil devient « transparent » (display:contents) pour que ses morceaux prennent leur
   place dans la grille. Seul le dernier morceau du fil (.nav-faden-hier, sans ancre, même
   texte que le titre) est retiré de l'œil : il ne se lit pas deux fois. Sans fil (moins de
   deux morceaux), la barre reste telle quelle. Téléphone et tablette : inchangés.
   06.11 (inventaire coque B1/B2) : la ligne unique commence à 1300 px, et non plus à 1021. En dessous,
   .main ne fait que 744 à 1020 px : l'en-tête montait à 88-136 px et « Abmelden » sortait à droite.
   Il garde donc ses deux lignes, et les gestes passent à la ligne au lieu d'être rognés. Avec trois
   niveaux de fil, celui-ci prend sa propre ligne de 36 px au-dessus du titre : la ligne unique
   débordait (105 px à 1440). */
@media screen and (min-width:1300px){
 .shell .main:has(>.mainbar+.nav-faden){display:grid;grid-template-columns:max-content minmax(0,1fr) max-content max-content;align-content:start}
 .shell .main>:is(.mainbar:has(+.nav-faden),:has(~.mainbar+.nav-faden),.mainbar+.nav-faden,.mainbar+.nav-faden~*){grid-column:1/-1;min-width:0}
 /* .content est centré par margin:auto : en grille, des marges auto la rétrécissent à son contenu
    (870 px au lieu de 1270 à 1550). width:100% rend la largeur du bloc d'origine, plafonnée par max-width. */
 .shell .main>.content:is(.mainbar:has(+.nav-faden),:has(~.mainbar+.nav-faden),.mainbar+.nav-faden,.mainbar+.nav-faden~*){width:100%}
 .shell .main>.mainbar+.nav-faden{display:contents}
 .shell .main>.mainbar:has(+.nav-faden){grid-column:2;grid-row:1;padding-left:10px;padding-right:8px;border-bottom:1px solid var(--linie)}
 .shell .main>.mainbar+.nav-faden>:is(.nav-faden-liste,.nav-faden-stern,.nav-faden-link){grid-row:1;position:sticky;top:0;z-index:20;align-self:stretch;box-sizing:border-box;min-height:56px;margin:0;background:var(--flaeche);border-bottom:1px solid var(--linie)}
 .shell .main>.mainbar+.nav-faden>.nav-faden-liste{grid-column:1;display:flex;flex-wrap:nowrap;align-items:center;gap:0;padding:0 0 0 24px;list-style:none;font-size:14px}
 .shell .main>.mainbar+.nav-faden>.nav-faden-stern{grid-column:3;display:inline-flex;align-items:center;justify-content:center;width:auto;padding:0 6px;border-top:0;border-left:0;border-right:0;border-radius:0;color:var(--tx-muted)}
 .shell .main>.mainbar+.nav-faden>.nav-faden-link{grid-column:4;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 24px 0 6px;border-top:0;border-left:0;border-right:0;border-radius:0;color:var(--tx-muted);font-size:12.5px}
 .shell .main>.mainbar+.nav-faden>:is(.nav-faden-stern,.nav-faden-link):hover{color:var(--tinte)}
 .shell .main>.mainbar+.nav-faden>.nav-faden-stern.an{color:var(--akzent-tx)}
 .shell .main>.mainbar+.nav-faden .nav-faden-liste li{display:inline-flex;align-items:center;min-width:0}
 .shell .main>.mainbar+.nav-faden .nav-faden-sep{margin:0 8px;opacity:1;color:var(--tx-muted)}
 .shell .main>.mainbar+.nav-faden .nav-faden-teil{padding:0;border:0;background:transparent;color:var(--tx-muted);font-size:14px;font-weight:400;white-space:nowrap}
 .shell .main>.mainbar+.nav-faden .nav-faden-teil:hover{color:var(--tinte)}
 .shell .main>.mainbar+.nav-faden .nav-faden-hier{display:none}
 /* 13.11 (hotfix) : à trois niveaux le fil a SA ligne ; le dernier morceau (caché, le titre le dit) n'y laisse plus son « › » pendre au bout */
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.nav-faden>.nav-faden-liste>li:has(>.nav-faden-hier){display:none}
 /* 13.11 (hotfix) : une Zentrale d'un seul écran (Leistungsnachweise) n'a pas de Ressort à nommer devant le titre, qui dit déjà l'écran ; la liste vide garde la gouttière (24/30/36/44) */
 .shell .main>.mainbar+.nav-faden[data-ohne-ressort]>.nav-faden-liste>li{display:none}
 .shell .main:has(>.mainbar+.nav-faden[data-ohne-ressort])>.mainbar{padding-left:0}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3)){grid-template-columns:minmax(0,1fr) max-content max-content}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.nav-faden>.nav-faden-liste{grid-column:1;grid-row:1;min-height:36px;border-bottom:0}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.nav-faden>.nav-faden-stern{grid-column:2;grid-row:1;min-height:36px;border-bottom:0}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.nav-faden>.nav-faden-link{grid-column:3;grid-row:1;min-height:36px;border-bottom:0}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.mainbar{grid-column:1/-1;grid-row:2;padding-left:24px;top:36px}
 /* 06.11 (cfb9bb5b4) puis 07.11 (refonte-reste, points 1 de a3 f136d7c01) : CE QUI COLLE DANS LA PAGE SE POSE
    SOUS CET EN-TÊTE. Il colle et finit à 57 px (deux niveaux : une ligne de 56 px et le filet) ou à 93 px (trois
    niveaux : 36 + 57). --rf-kopf-unten en est le bas, compté comme la maison comptait la barre (var(--tap) +
    var(--sp-3), .lnd-file) plus le filet. cfb9bb5b4 ne décalait, au fil à 3 niveaux, que la barre et la ligne
    des jours du Wochenplan (--wm-kopf-oben = la seule hauteur de .mainbar, App.jsx) et la file du LN-Dossier
    (36 px, sans le filet). Restaient : l'aperçu du Postfach (8 px) sous tout l'en-tête, et l'en-tête d'écran
    (.schirm-kopf, z 20, collé à 0 : LN-Dossier, Zeiterfassung, Funktionsliste, Berichtleser) qui recouvrait
    le fil, la cloche et la loupe : il colle sous l'en-tête et passe sous lui (z 14 contre 15 et 20). Dans le
    LN-Dossier, son en-tête et ses filtres ne collent plus (collés à 0, les filtres restaient cachés sous
    lui) : sa file colle seule, sous la barre. La barre démo (52 px, épinglée ici) s'ajoute au-dessus de
    tout, fil compris. */
 .shell .main:has(>.mainbar+.nav-faden){--rf-kopf-unten:calc(var(--tap) + var(--sp-3) + 1px + var(--rf-demo-h,0px))}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3)){--rf-kopf-unten:calc(var(--tap) + var(--sp-3) + 37px + var(--rf-demo-h,0px))}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3)) .wm-tage-leiste{top:calc(var(--wm-kopf-oben,0px) + 36px + var(--rf-demo-h,0px))}
 .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3)) .wm-scroll:has(.wm-linien):not([style*="max-height"]) .wm-kopfzeile{top:calc(var(--wm-kopf-oben,0px) + 36px + var(--rf-demo-h,0px))}
 .shell .main:has(>.mainbar+.nav-faden)>.content :is(.schirm-kopf,.ze-filter,.wis-kopf){top:var(--rf-kopf-unten)}   /* 14.11 (ST-21, train 42) : .wis-kopf (Wirtschaft) collait a 0 et passait ENTIEREMENT sous la barre — 57 px mesures a 1500, 1440 et 1300, elementFromPoint rendait .mainbar. Meme defaut que ses quatre freres, meme remede. La ligne reste DANS cette @media : sous 1300 px --rf-kopf-unten n existe pas, top:var(...) devient invalide et top retombe a sa valeur initiale (auto) — l en-tete ne colle plus du tout (mesure a 1280 et 1024). */
 .shell .main:has(>.mainbar+.nav-faden)>.content .schirm-kopf{z-index:14}
 .shell .main:has(>.mainbar+.nav-faden)>.content .lnd>:is(.lnd-kopf,.lnd-filter){position:relative;top:auto}
 .shell .main:has(>.mainbar+.nav-faden)>.content .lnd-file{top:var(--rf-kopf-unten);max-height:calc(100vh - 8rem + var(--tap) + var(--sp-3) - var(--rf-kopf-unten));max-height:calc(100dvh - 8rem + var(--tap) + var(--sp-3) - var(--rf-kopf-unten))}
 .shell .main:has(>.mainbar+.nav-faden)>.content .lnp-vorschau{top:calc(var(--rf-kopf-unten) + var(--sp-2))}
 .shell .main:has(>.mainbar+.nav-faden)>.content .modal .lnp-vorschau{top:var(--sp-2)}
 .demoact:has(>.demo-bar){--rf-demo-h:52px}
 .demoact:has(>.demo-bar)>.demo-bar{height:var(--rf-demo-h)}
 .demoact:has(>.demo-bar) .shell .main>.mainbar:has(+.nav-faden),.demoact:has(>.demo-bar) .shell .main>.mainbar+.nav-faden>:is(.nav-faden-liste,.nav-faden-stern,.nav-faden-link){top:var(--rf-demo-h)}
 .demoact:has(>.demo-bar) .shell .main:has(>.mainbar+.nav-faden .nav-faden-liste>li:nth-child(3))>.mainbar{top:calc(36px + var(--rf-demo-h))}
 .shell .main>.mainbar+.nav-faden :is(.nav-faden-teil,.nav-faden-stern,.nav-faden-link):focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
}
@media screen and (min-width:1500px){.shell .main>.mainbar+.nav-faden>.nav-faden-liste{padding-left:30px}.shell .main>.mainbar+.nav-faden>.nav-faden-link{padding-right:30px}}
@media screen and (min-width:1900px){.shell .main>.mainbar+.nav-faden>.nav-faden-liste{padding-left:36px}.shell .main>.mainbar+.nav-faden>.nav-faden-link{padding-right:36px}}
@media screen and (min-width:2400px){.shell .main>.mainbar+.nav-faden>.nav-faden-liste{padding-left:44px}.shell .main>.mainbar+.nav-faden>.nav-faden-link{padding-right:44px}}
/* 06.11 (inventaire coque B5) : au téléphone, le titre ne se coupe plus au milieu d'un mot (« Abweich|ungen ») ; césure allemande (html lang=de) */
/* TÉLÉPHONE : le fil passe à la ligne plutôt que de pousser l'étoile et le lien hors de l'écran. */
@media (max-width:620px){.shell .main>.mainbar+.nav-faden{flex-wrap:wrap;row-gap:2px;max-width:100%}.shell .main>.mainbar+.nav-faden .nav-faden-liste{flex:1 1 auto;min-width:0;flex-wrap:wrap}}
/* 09.11.2026, Proprietaire (capture LN téléphone) : le fil tient sur UNE ligne — le lien ne descend plus seul à la ligne ; les étapes se raccourcissent (…), étoile et lien restent à droite. */
/* 09.11.2026 — TABLETTE en portrait (621–1020, menu replié) : la barre du haut tient sur UNE ligne. Ce qui est déjà dans le menu
   (Tutorial, Hell/Dunkel, Passwort, Abmelden) quitte la barre, comme au téléphone. */
@media (min-width:621px) and (max-width:1020px){.shell .main>.mainbar{flex-wrap:nowrap}.shell .main>.mainbar .mainbar-tools>:is(.tut-anstoss,.m-dup,.mbt:last-child){display:none}.shell .main>.mainbar>.mainbar-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
@media (max-width:620px){.shell .main>.mainbar+.nav-faden{flex-wrap:nowrap;align-items:center;gap:2px}.shell .main>.mainbar+.nav-faden>.nav-faden-zurueck{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.shell .main>.mainbar+.nav-faden>.nav-faden-liste{flex:0 0 0}.shell .main>.mainbar+.nav-faden>.nav-faden-stern{margin-left:auto}.shell .main>.mainbar+.nav-faden>:is(.nav-faden-stern,.nav-faden-link){flex:0 0 auto}}
@media (max-width:620px){.shell .main>.mainbar>.mainbar-t{overflow-wrap:normal;word-break:normal;hyphens:auto}}
/* ---- fin REFONTE · KOPF ---- */
`;
