// CSS-SOCLE (compte 4, 23.12.2026, ordre du Chef ; en production par h96f/h96g) — LISTE FERMÉE des lignes que ses lots changent dans src/styles.js.
// Chaque paire [aujourd'hui, avant], mot pour mot, est présente exactement une fois ; toute autre ligne changée de la feuille reste rouge.
// Aucune clé : ce sont des corrections de style toujours actives.
export const CSS_SOCLE = Object.freeze([
  // lot 1 : la page ne saute plus au chargement, le nombre de la cloche à 12 (e9b9b408f4c)
  [".nbell-badge{position:absolute;top:-5px;right:-5px;background:${C.red};color:#fff;font-size:var(--fs-sm);font-weight:900;min-width:18px;height:18px;line-height:1;white-space:nowrap;border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0 5px;font-style:normal;box-shadow:0 0 0 2px ${C.paper};font-variant-numeric:tabular-nums}",
    ".nbell-badge{position:absolute;top:-5px;right:-5px;background:${C.red};color:#fff;font-size:var(--fs-3xs);font-weight:900;min-width:18px;height:18px;line-height:1;white-space:nowrap;border-radius:999px;display:flex;align-items:center;justify-content:center;padding:0 5px;font-style:normal;box-shadow:0 0 0 2px ${C.paper};font-variant-numeric:tabular-nums}"],
  [".skel-lade{display:flex;flex-direction:column;gap:var(--sp-2)} .content>.skel-lade,.content>*>.skel-lade:only-child{margin-bottom:100vh;margin-bottom:100svh} /* 23.12 CSS-SOCLE : tant que l ecran se charge, il garde la hauteur d une page ; la bande Zwilling de fin de page ne monte plus en haut pour etre repoussee ensuite */",
    ".skel-lade{display:flex;flex-direction:column;gap:var(--sp-2)}"],
  // lot 3 : au téléphone, l'échelle commence à 12 (7614daafc8d)
  ["    --fs-3xs:12px; --fs-xxs:12px; --fs-xs:12px; --fs-sm:13px; --fs-md:14px;",
    "    --fs-3xs:11px; --fs-xxs:11.5px; --fs-xs:12px; --fs-sm:13px; --fs-md:14px;"],
  // lot 4 : boutons d'en-tête sans escalier au téléphone (4834da3e35a)
  [" .sec-h{padding-right:14px;justify-content:flex-end}",
    " .sec-h{padding-right:14px}"],
  [" /* 311, revu le 23.12.2026 (CSS-SOCLE) . AUCUNE marge automatique ici : c est",
    " /* 311 . UNE SEULE marge automatique pousse le groupe ; plusieurs le"],
  ["    la RANGEE qui pousse a droite (justify-content de .sec-h, plus haut).",
    "    DISPERSENT. Une marge auto absorbe l espace libre, et quand chaque bouton"],
  ["    Mesure du 01.10 a 375 px : une marge auto absorbe l espace libre, et quand",
    "    en porte une, cet espace se PARTAGE entre elles. Mesure du 01.10 a 375 px :"],
  ["    chaque bouton en porte une, elles le PARTAGENT : Kategorien ordnen a x=57,",
    "    Kategorien ordnen a x=57, Papierkorb a x=256, un trou de 65 px au milieu ;"],
  ["    Papierkorb a x=256, un trou de 65 px au milieu.",
    "    a 320 px, trou de 37,4 px, et sur l en-tete a trois boutons le troisieme"],
  ["    L auto n etait donc plus donnee qu au premier bouton. Mesure du 23.12 a",
    "    partait seul a x=181,6, ni a gauche ni a droite. L auto ne va donc plus"],
  ["    360 px : des que les boutons passent a la ligne, elle ne pousse que la",
    "    qu au PREMIER. La gouttiere passe a GAUCHE pour la meme raison : quand une"],
  ["    premiere rangee : Kategorien ordnen a x=140, Papierkorb a x=22, un escalier.",
    "    rangee de boutons deborde, le premier de la rangee suivante se posait a"],
  ["    La gouttiere reste a GAUCHE, le premier n en a pas besoin. Essai avec tout a",
    "    x=0, c est a dire sur le bord arrondi de la carte. A gauche, il garde ses"],
  ["    gauche : sur huit ecrans le bouton touchait le bord arrondi de la carte.",
    "    huit pixels. La marque de force disparait au passage : elle n avait plus"],
  ["    L ecran du chat garde la sienne, plus specifique. */",
    "    rien a battre, et l ecran du chat garde la sienne, plus specifique. */"],
  [" .sec-h button:first-of-type,.sec-h .btn:first-of-type,.sec-h .btn-ghost:first-of-type,.sec-h .btn-prim:first-of-type{margin-left:0}",
    " .sec-h button:first-of-type,.sec-h .btn:first-of-type,.sec-h .btn-ghost:first-of-type,.sec-h .btn-prim:first-of-type{margin-left:auto}"],
  // lot 5 : la croix des Benachrichtigungen sur la ligne du titre, lignes pâles de Wirtschaft lisibles (c8da29880a7)
  ["/* le X reste a droite, sur la ligne du titre ; les gestes passent dessous (23.12.2026 : il finissait sur la derniere ligne, seul a 360) */ .nc-head b{flex:1 1 calc(100% - var(--tap) - 10px);min-width:0}.nc-head .nc-alle{order:1}",
    "/* le X reste a droite de SA ligne, meme quand l'en-tete passe a la ligne */"],
  [".wis-stumm{background:transparent;border-style:dashed}.wis-stumm>:is(.wis-rang-t,.wis-rang-b){color:var(--tx-muted);font-weight:400}",
    ".wis-stumm{opacity:.68}"],
].map((p) => Object.freeze(p)));
