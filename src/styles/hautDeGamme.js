// ============================================================
//  03.11.2026 · HAUT DE GAMME — LA COUCHE GLOBALE DES PRIMITIVES (Dispo).
//  Inhaber : « tout doit être très beau … vraiment haut de gamme, dans
//  chaque module, chaque écran ». Concept : docs/DESIGN-KONZEPT-HAUT-2026-11.md.
//
//  Ce que cette feuille fait : elle accorde, d un seul geste et pour tous
//  les écrans, les briques que chaque module partage (cartes .sec, tuiles
//  .kpi, tableaux .tbl, boutons, puces, champs, onglets .seg/.seg2, état
//  « tout est fait » .okrow, toasts, fil d Ariane .nav-faden).
//  Mesuré avant/après : scripts/design-haut/messen.cjs (15 écrans, clair et
//  sombre, 1440 et 390, styles CALCULÉS en JSON) ; les règles qui gagnent
//  vraiment : scripts/design-haut/regeln.cjs.
//
//  SPÉCIFICITÉ SAINE : chaque règle porte le préfixe .shell (la coque de la
//  Dispo ; l app MA est rendue hors d elle et n est donc pas touchée), soit UNE classe
//  de plus que la brique nue. Elle égale ainsi les anciennes reprises
//  [data-theme=dark] .x de styles.js et les bat par sa place (dernière
//  feuille servie) — une seule règle sert les deux thèmes, parce qu elle
//  ne parle qu en jetons. Les contextes plus précis des modules
//  (.mat-mod .sec, .ln-mgmt …) gardent la main, comme il se doit.
//
//  Règles de la maison : UNIQUEMENT des jetons (var(--…), color-mix) ;
//  aucun hex, aucun rgba, aucun dégradé, aucun !important ; tailles
//  --fs-* seulement ; aucune position fixe/collante, aucun z-index, aucun
//  filtre, aucun transform : la barre bleue et la barre du haut restent
//  au-dessus de tout. Rien ici ne vise la barre bleue ni la barre du haut, ni la Lage (lage*,
//  start-*) ni l app MA : d autres chantiers les tiennent.
//  Les mouvements : couleur, ombre, opacité seulement ; et rien du tout
//  sous prefers-reduced-motion.
// ============================================================
export const HAUT_DE_GAMME_CSS = `
:root{--hg-r-karte:20px;--hg-r-kachel:16px;--hg-r-feld:12px;--hg-r-knopf:12px;--hg-r-pille:999px;
 --hg-schatten-farbe:var(--tinte);--hg-schatten-stark:10%;
 --hg-rand:color-mix(in srgb,var(--tinte) 8%,transparent);
 --hg-rand-feld:color-mix(in srgb,var(--tinte) 15%,transparent);
 --hg-rand-feld-hover:color-mix(in srgb,var(--tinte) 26%,transparent);
 --hg-sh-1:0 1px 2px color-mix(in srgb,var(--hg-schatten-farbe) 5%,transparent);
 --hg-sh-2:0 1px 2px color-mix(in srgb,var(--hg-schatten-farbe) 4%,transparent),0 14px 34px -22px color-mix(in srgb,var(--hg-schatten-farbe) 30%,transparent);
 --hg-sh-3:0 2px 4px color-mix(in srgb,var(--hg-schatten-farbe) 5%,transparent),0 20px 44px -24px color-mix(in srgb,var(--hg-schatten-farbe) 40%,transparent);
 --hg-ring:0 0 0 3px color-mix(in srgb,var(--akzent) 30%,transparent);
 --hg-tr:170ms cubic-bezier(.2,.7,.3,1)}
[data-theme=dark]{--hg-schatten-farbe:var(--grund);
 --hg-rand:color-mix(in srgb,var(--tinte) 9%,transparent);
 --hg-rand-feld:color-mix(in srgb,var(--tinte) 16%,transparent);
 --hg-rand-feld-hover:color-mix(in srgb,var(--tinte) 28%,transparent);
 --hg-sh-1:0 1px 2px color-mix(in srgb,var(--hg-schatten-farbe) 60%,transparent);
 --hg-sh-2:0 1px 0 color-mix(in srgb,var(--tinte) 4%,transparent) inset,0 1px 2px color-mix(in srgb,var(--hg-schatten-farbe) 55%,transparent),0 16px 36px -20px color-mix(in srgb,var(--hg-schatten-farbe) 90%,transparent);
 --hg-sh-3:0 1px 0 color-mix(in srgb,var(--tinte) 5%,transparent) inset,0 2px 4px color-mix(in srgb,var(--hg-schatten-farbe) 60%,transparent),0 22px 46px -22px color-mix(in srgb,var(--hg-schatten-farbe) 100%,transparent);
 --hg-ring:0 0 0 3px color-mix(in srgb,var(--akzent) 34%,transparent)}

/* ── 0 · LA LETTRE. Inter variable (400–900, public/fonts/inter.css) :
   on quitte le 800/900 qui criait pour des graisses posées (600–700) ; les
   chiffres sont tabulaires partout où l on compare. ── */
.shell .content{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}
.shell .content :is(.tbl td,.tbl th,.kpi .kv,.wchip,.sec-n,.btn-mini,.okrow){font-variant-numeric:tabular-nums}

/* ── 1 · LA CARTE DE SECTION (.sec). Un blanc posé sur l ivoire, un filet
   à peine dessiné, une ombre longue et douce : la hauteur se lit sans
   se voir. La tête n est plus un dégradé : un voile d or de 3 %. ── */
.shell .sec{border-radius:var(--hg-r-karte);border:1px solid var(--hg-rand);background:var(--flaeche);box-shadow:var(--hg-sh-2);transition:box-shadow var(--hg-tr),border-color var(--hg-tr)}
.shell .sec:hover{box-shadow:var(--hg-sh-3)}
.shell .sec-h{background:color-mix(in srgb,var(--akzent) 4%,var(--flaeche));border-bottom:1px solid var(--hg-rand);min-height:52px}
.shell .sec-h:after{background:var(--akzent);height:2px;width:44px;opacity:.9}
.shell .sec-n{color:var(--akzent-tx);font-weight:600;font-size:var(--fs-lg);letter-spacing:.02em;padding:14px 4px 14px 20px}
.shell .sec-t{color:var(--tinte);font-weight:650;font-size:var(--fs-md);letter-spacing:.075em;line-height:1.35;padding:14px 16px 14px 10px}
.shell .sec-sub{color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.6;padding:14px 22px 0}
.shell .sec-b{padding:20px 22px}
.shell .sec-act .linkbtn{color:var(--akzent-tx)}

/* ── 2 · LA TUILE CHIFFRÉE (.kpi, KpiKachel). Le chiffre est le héros :
   700 au lieu de 900, serré, tabulaire ; l étiquette un murmure espacé.
   Le liseré de couleur (.ka) reste : c est lui qui dit le statut. ── */
.shell .kpi{border-radius:var(--hg-r-kachel);border:1px solid var(--hg-rand);background:var(--flaeche);box-shadow:var(--hg-sh-1);transition:box-shadow var(--hg-tr),border-color var(--hg-tr)}
.shell .kpi:hover{box-shadow:var(--hg-sh-2)}
.shell .kpi.klickbar{cursor:pointer}
.shell .kpi.klickbar:hover{border-color:color-mix(in srgb,var(--akzent) 40%,transparent);box-shadow:var(--hg-sh-3)}
.shell .kpi .kv{font-weight:700;letter-spacing:-.025em;line-height:1.1}
.shell .kpi .kl{font-size:var(--fs-3xs);font-weight:650;letter-spacing:.11em;line-height:1.4;color:var(--tx-muted);margin-top:4px}
.shell .kpi .kpi-sub{color:var(--tx-muted)}

/* ── 3 · LE TABLEAU (.tbl). Une tête fine et espacée sur un filet d or
   d un pixel ; des lignes qui respirent ; le gras réservé à ce qui le
   mérite (650, plus 800). ── */
.shell .tbl th{font-size:var(--fs-3xs);font-weight:650;letter-spacing:.1em;color:var(--tx-muted);padding:10px 10px 9px;box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--akzent) 55%,transparent);border-bottom-color:transparent}
.shell .tbl td{padding:11px 10px;border-bottom:1px solid var(--linie-weich);line-height:1.45}
.shell .tbl td.b,.shell .tbl td .b,.shell .tbl td>b{font-weight:650}
.shell .tbl tbody tr{transition:background-color var(--hg-tr)}
.shell .tbl tbody tr:last-child td{border-bottom-color:transparent}
.shell .table-scroll{border-radius:var(--hg-r-feld)}

/* ── 4 · LES BOUTONS. L or est plein et mat (plus de dégradé ni de halo
   doré) ; le bleu nuit est plein ; le fantôme est un fil. Au survol la
   couleur s approfondit, à l appui l ombre se pose : jamais de saut. ── */
.shell .btn-prim{background:var(--akzent);color:var(--akzent-tinte);border:1px solid color-mix(in srgb,var(--akzent) 70%,var(--tinte));border-radius:var(--hg-r-knopf);font-weight:650;letter-spacing:-.003em;box-shadow:0 1px 0 color-mix(in srgb,var(--flaeche) 35%,transparent) inset,0 8px 18px -12px color-mix(in srgb,var(--akzent) 90%,transparent);transition:background-color var(--hg-tr),box-shadow var(--hg-tr),border-color var(--hg-tr)}
.shell .btn-prim:hover:not(:disabled){background:color-mix(in srgb,var(--akzent) 88%,var(--tinte));box-shadow:0 1px 0 color-mix(in srgb,var(--flaeche) 35%,transparent) inset,0 12px 24px -14px color-mix(in srgb,var(--akzent) 100%,transparent)}
.shell .btn-prim:active:not(:disabled){background:color-mix(in srgb,var(--akzent) 80%,var(--tinte));box-shadow:none}
.shell .btn-dark{background:var(--tinte);color:var(--flaeche);border-radius:var(--hg-r-knopf);font-weight:650;letter-spacing:-.003em;box-shadow:0 8px 18px -12px color-mix(in srgb,var(--hg-schatten-farbe) 80%,transparent);transition:background-color var(--hg-tr),box-shadow var(--hg-tr)}
.shell .btn-dark:hover:not(:disabled){background:color-mix(in srgb,var(--tinte) 88%,var(--akzent));box-shadow:0 12px 24px -14px color-mix(in srgb,var(--hg-schatten-farbe) 90%,transparent)}
.shell .btn-dark:active:not(:disabled){box-shadow:none}
[data-theme=dark] .shell .btn-dark{background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche-hoch));color:var(--tinte);border:1px solid color-mix(in srgb,var(--akzent) 32%,transparent)}
[data-theme=dark] .shell .btn-dark:hover:not(:disabled){background:color-mix(in srgb,var(--akzent) 20%,var(--flaeche-hoch))}
.shell .btn-ghost{background:var(--flaeche);color:var(--tinte);border:1px solid var(--hg-rand-feld);border-radius:var(--hg-r-knopf);font-weight:600;box-shadow:var(--hg-sh-1);transition:background-color var(--hg-tr),border-color var(--hg-tr),box-shadow var(--hg-tr),color var(--hg-tr)}
.shell .btn-ghost:hover:not(:disabled){background:color-mix(in srgb,var(--akzent) 6%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 55%,transparent)}
.shell .btn-ghost:active:not(:disabled){background:color-mix(in srgb,var(--akzent) 11%,var(--flaeche));box-shadow:none}
.shell .btn-mini{border-radius:var(--hg-r-pille);font-weight:650;letter-spacing:.005em;transition:background-color var(--hg-tr),box-shadow var(--hg-tr),opacity var(--hg-tr)}
.shell .btn-mini:hover:not(:disabled){box-shadow:var(--hg-sh-2)}
.shell .linkbtn{font-weight:600;text-decoration-thickness:1px;text-underline-offset:3px;transition:color var(--hg-tr)}
.shell .linkbtn:hover:not(:disabled){text-decoration-line:underline}
.shell :is(.btn-prim,.btn-dark,.btn-ghost,.btn-mini,.btn-danger):disabled{opacity:.48;box-shadow:none;cursor:not-allowed}

/* ── 5 · LES PUCES. Pilules, graisse 650, un espacement qui se lit ; le
   « choisi » de .chip-pick devient un aplat d or calme. ── */
.shell .wchip{border-radius:var(--hg-r-pille);font-weight:650;letter-spacing:.06em;padding:3px 9px;line-height:1.4;box-shadow:none}
.shell .chip-pick{border:1px solid var(--hg-rand-feld);background:var(--flaeche);color:var(--tinte);font-weight:600;transition:background-color var(--hg-tr),border-color var(--hg-tr),color var(--hg-tr)}
.shell .chip-pick:hover:not(:disabled){border-color:color-mix(in srgb,var(--akzent) 55%,transparent);background:color-mix(in srgb,var(--akzent) 5%,var(--flaeche))}
.shell .chip-pick.on{background:var(--akzent-weich);border-color:color-mix(in srgb,var(--akzent) 60%,transparent);color:var(--akzent-tx)}

/* ── 6 · LES CHAMPS (.inp, JosanWahl). Un fil, une surface, un anneau d or
   au focus. Le .jw.inp n est qu une enveloppe : c est son .jw-knopf qui
   porte la boîte, il reçoit donc la même finition. ── */
.shell .inp:not(.jw){border:1px solid var(--hg-rand-feld);border-radius:var(--hg-r-feld);background:var(--flaeche);color:var(--tinte);transition:border-color var(--hg-tr),box-shadow var(--hg-tr),background-color var(--hg-tr)}
[data-theme=dark] .shell .inp:not(.jw){background:var(--flaeche-tief)}
.shell .inp:not(.jw):hover:not(:disabled):not(:focus){border-color:var(--hg-rand-feld-hover)}
.shell .inp:not(.jw):focus{border-color:var(--akzent);box-shadow:var(--hg-ring);outline:none}
.shell .inp:not(.jw)::placeholder{color:var(--tx-muted);opacity:.75}
.shell .inp:not(.jw):is(:disabled,[readonly]){background:var(--flaeche-tief);color:var(--tx-muted)}
.shell .jw-knopf{border:1px solid var(--hg-rand-feld);border-radius:var(--hg-r-feld);background:var(--flaeche);color:var(--tinte);transition:border-color var(--hg-tr),box-shadow var(--hg-tr),background-color var(--hg-tr)}
[data-theme=dark] .shell .jw-knopf{background:var(--flaeche-tief)}
.shell .jw-knopf:hover:not(:disabled){border-color:color-mix(in srgb,var(--akzent) 55%,transparent)}
.shell .jw-knopf:focus-visible{border-color:var(--akzent);box-shadow:var(--hg-ring);outline:none}

/* ── 7 · LES ONGLETS SEGMENTÉS (.seg, .seg2). Un rail à peine teinté ; le
   choisi est une surface blanche posée dessus (en sombre : une surface
   haute), lisible par la forme et pas seulement par la couleur. ── */
.shell .seg,.shell .seg2{background:color-mix(in srgb,var(--tinte) 5%,transparent);border-radius:14px;padding:4px;gap:2px}
.shell .seg>button,.shell .seg2>button{border-radius:10px;color:var(--tx-muted);font-weight:600;letter-spacing:-.003em;background:transparent;box-shadow:none;transition:background-color var(--hg-tr),color var(--hg-tr),box-shadow var(--hg-tr)}
.shell .seg>button:hover:not(.on):not(:disabled),.shell .seg2>button:hover:not(.on):not(:disabled){color:var(--tinte);background:color-mix(in srgb,var(--flaeche) 55%,transparent)}
.shell .seg>button.on,.shell .seg2>button.on{background:var(--flaeche);color:var(--tinte);font-weight:650;box-shadow:0 1px 2px color-mix(in srgb,var(--hg-schatten-farbe) 10%,transparent),0 4px 12px -6px color-mix(in srgb,var(--hg-schatten-farbe) 30%,transparent)}
[data-theme=dark] .shell .seg>button.on,[data-theme=dark] .shell .seg2>button.on{background:var(--flaeche-hoch);color:var(--tinte);box-shadow:0 0 0 1px color-mix(in srgb,var(--akzent) 35%,transparent) inset}

/* ── 8 · « TOUT EST FAIT » (.okrow) — la récompense, calme : un voile
   vert, un filet, du texte posé. Ni confetti ni cri. Le vide (.leer)
   devient une invitation centrée, pas une absence. ── */
.shell .okrow{background:color-mix(in srgb,var(--st-ok) 8%,var(--flaeche));color:var(--st-ok);border-left:3px solid color-mix(in srgb,var(--st-ok) 70%,transparent);border-radius:var(--hg-r-feld);font-weight:600;padding:12px 14px}
.shell .okrow.warte{background:color-mix(in srgb,var(--st-warn) 9%,var(--flaeche));color:var(--st-warn);border-left-color:color-mix(in srgb,var(--st-warn) 70%,transparent)}
.shell .leer:not(.datum-feld):not(.zeit-feld){color:var(--tx-muted);font-size:var(--fs-sm);line-height:1.6;text-align:center;padding:28px 16px;border:1px dashed var(--hg-rand-feld);border-radius:var(--hg-r-kachel);background:color-mix(in srgb,var(--akzent) 3%,transparent)}

/* ── 9 · LES TOASTS. Rayon et graisse de la maison ; la couleur de statut
   reste celle de l écran qui l appelle. ── */
.shell .toast{border-radius:14px;font-weight:600;letter-spacing:-.003em;line-height:1.45}

/* ── 10 · LE FIL D ARIANE (NavFaden). Plus bas de ton, plus fin : il
   oriente sans prendre la parole. ── */
.shell .nav-faden{font-size:var(--fs-xs);letter-spacing:.01em}
.shell .nav-faden-hier{font-weight:650;color:var(--tinte)}
.shell .nav-faden-sep{opacity:.4}
.shell .nav-faden-teil{transition:color var(--hg-tr)}

/* ── 11 · LE FOCUS CLAVIER. Un anneau d or, partout dans le contenu, et
   seulement au clavier. ── */
.shell .content :is(button,a,[role=button],summary,[tabindex]):focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* ── 12 · LE TÉLÉPHONE. Des marges un peu plus serrées, la même voix. ── */
@media(max-width:640px){
 .shell .sec{border-radius:18px}
 .shell .sec-b{padding:16px}
 .shell .sec-n{padding:12px 2px 12px 16px}
 .shell .sec-t{padding:12px 12px 12px 8px}
 .shell .sec-sub{padding:12px 16px 0}
}

/* ── 13 · MOINS DE MOUVEMENT. ── */
@media(prefers-reduced-motion:reduce){
 .shell :is(.sec,.kpi,.tbl tbody tr,.btn-prim,.btn-dark,.btn-ghost,.btn-mini,.linkbtn,.chip-pick,.inp,.jw-knopf,.seg>button,.seg2>button,.nav-faden-teil){transition:none}
}
`;
