// ============================================================
//  ma-v19-angleich 2d · MA v21 (07.11.2026) — LANGE TEXTE : WISCHEN STATT
//  ABSCHNEIDEN.
//
//  La maquette v21 ne coupe plus un texte long avec « … » : le texte reste
//  entier et se fait glisser du doigt, et un dégradé au bord dit qu'il y a
//  une suite. Les onze endroits de l'app MA qui coupaient (text-overflow:
//  ellipsis) sont listés dans MA_LANGE_TEXTE_SEL (src/lib/maLangeTexte.js,
//  qui pose les classes `xs`, `ovf`, `mid`, `end`). Le CSS d'ici fait le reste.
//
//  PORTÉE : `.maapp` seulement (l'app du Mitarbeiter). Les écrans de la
//  Disposition et de la Team (`dispoTeam.js`, 10 « … » de plus) ne sont PAS
//  touchés : ils relèvent de B.dispo.
//  La feuille est posée par src/lib/maLangeTexte.js (<style> ajouté en dernier
//  dans <head>, une fois) : elle ne touche NI styles.js NI styles/qualitaet.js
//  (le train 25 modifie déjà cette dernière ; un conflit de pose serait garanti).
//
//  Les couleurs sont celles du fond (masque d'opacité), jamais une couleur en
//  dur : le dégradé suit le thème clair et le thème sombre.
// ============================================================

export const MA_V21_CSS = `
/* v21 · lange Texte: wischen statt abschneiden */
.maapp .xs{overflow-x:auto!important;overflow-y:hidden!important;text-overflow:clip!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.maapp .xs::-webkit-scrollbar{display:none}
.maapp .xs{--xs-l:0px;--xs-r:0px;--xs-maske:linear-gradient(90deg,transparent,#000 var(--xs-l),#000 calc(100% - var(--xs-r)),transparent)}
.maapp .xs.ovf{--xs-r:24px;-webkit-mask-image:var(--xs-maske);mask-image:var(--xs-maske)}
.maapp .xs.ovf.mid{--xs-l:18px}
.maapp .xs.ovf.end{--xs-l:18px;--xs-r:0px}
/* sans le script, plus de « … » non plus : le texte est coupé net */
.maapp :is(.warn-zeile-t,.jd-zeile-text,.ma-blick-ort,.next-kick,.mc-r .mc-k,.mwk-aktion-text small,.sx-ort b,.sx-ort-k,.sx-mehr-wer,.ma-name,.ma-sub){text-overflow:clip}

/* Heute : le pied du hero et les faits passent à la ligne */
.maapp .sx-held-fuss,.maapp .sx-held-fakten{flex-wrap:wrap}
.maapp .sx-held-fuss>*{min-width:0;white-space:normal;line-height:1.2}

/* Formulaires : plus aucun champ ne déborde */
.maapp input,.maapp select,.maapp textarea{min-width:0;max-width:100%;box-sizing:border-box}
.maapp .fr>*,.maapp .mam-feld{min-width:0}

/* Césure allemande (<html lang="de">) */
.maapp h1,.maapp h2,.maapp h3,.maapp h4,.maapp b{hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word}

/* Schwarzes Brett (Aushänge) : la pastille ne recouvre jamais le titre */
.maapp .ma-an-head{flex-wrap:wrap;min-width:0}
.maapp .ma-an-head .wchip{flex:none;position:static;white-space:nowrap}
`;
