// ============================================================
//  03.11.2026 · LE MENU PAR ZENTRALEN (gemeinsam/zentralen.js, menueZentrale).
//  Inhaber : « il ne doit plus y avoir trop de menus à cliquer … réorganiser
//  selon les profils et selon les accès ; tu n'as pas le droit de modifier un
//  accès ». Quand un profil voit au moins deux écrans d'une Zentrale, le
//  PREMIER porte le nom de la Zentrale et les autres se replient : ils restent
//  dans le DOM avec leurs ancres (n°60), la bande de la Zentrale y mène.
//  Rien ici ne touche à la tenue des barres (position, z-index, transform) :
//  la navigation bleue reste fixe (banc ln-navigation-bleibt-fest).
// ============================================================
export const MENUE_ZENTRALEN_CSS = `
.side-grp-items>button[data-zentrale]:not([data-zentrale-kopf]){display:none}
.side-grp-items>button[data-zentrale-kopf]>span:not(.side-zentrale){display:none}
.side-grp-items>button[data-zentrale-kopf]>.side-zentrale{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:-.005em}
.side-grp[data-einzeln]:not(.zu) .side-grp-items{max-height:none}
.side-grp[data-einzeln]:not(.zu) .grp-caret{visibility:hidden}
/* 03.11.2026 · LE PIED DE LA BARRE (Inhaber : « ça c'est affreux » — lune et
   clé en emoji, un sélecteur blanc éclatant sur le bleu nuit, « Profil
   wechseln » coupé sur deux lignes). Trois lignes, comme il l'a voulu, mais
   un seul objet : une carte nocturne. Ligne 1 = une capsule de réglages
   (thème · taille · mot de passe) ; ligne 2 = la police, en sombre ;
   ligne 3 = Profil wechseln | Abmelden, même poids, même hauteur. */
.side .side-foot.side-foot{margin:0;padding:12px 12px calc(14px + env(safe-area-inset-bottom,0px));gap:2px 6px;border:0;border-top:1px solid color-mix(in srgb,var(--nacht-gold) 22%,transparent);border-radius:0;background:transparent;grid-template-columns:auto minmax(0,1fr)}
.side .side-foot .ui-tgl.ui-tgl{gap:0;padding:0;border:0;border-radius:0;background:transparent;align-items:center;justify-content:space-between}
.side .side-foot .ui-tgl .ui-ic,.side .side-foot .ui-tgl .fs-grp{min-height:40px;height:40px}
.side .side-foot .ui-tgl button{min-height:36px;border:0;box-shadow:none;border-radius:10px;background:transparent;color:var(--nacht-dunst);display:inline-grid;place-items:center;transition:background .15s,color .15s}
.side .side-foot .ui-tgl button:hover:not(:disabled){background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);color:var(--nacht-elfenbein)}
.side .side-foot .ui-tgl .ui-ic{width:40px}
.side .side-foot .ui-tgl .fs-grp{flex:0 1 auto;display:flex;align-items:center;gap:2px;border:0;border-radius:0;background:transparent;margin:0;padding:0;box-shadow:none}
.side .side-foot .ui-tgl .fs-btn{width:36px;min-height:36px;height:36px}
.side .side-foot .ui-tgl .fs-wert{min-width:52px;text-align:center;color:var(--nacht-elfenbein);font-size:var(--fs-xs);font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.side .side-foot .lang-sel.lang-sel{padding:0;border:0;border-radius:10px;overflow:hidden;box-shadow:none}
.side .side-foot .lang-sel .jw-knopf{min-height:40px;padding:0 10px 0 12px;border-radius:10px;border:0;background:transparent;color:var(--nacht-elfenbein);font-size:var(--fs-sm);font-weight:500;box-shadow:none}
.side .side-foot .lang-sel .jw-knopf:hover:not(:disabled){background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent)}
.side .side-foot .lang-sel .jw-wert{flex:1 1 auto;min-width:0;text-align:left}
.side .side-foot .lang-sel .jw-pfeil{color:var(--nacht-dunst)}
.side .side-foot .side-out.side-out{min-height:40px;padding:0 6px;gap:6px;border:0;border-radius:10px;background:transparent;color:var(--nacht-dunst);font-size:var(--fs-xs);font-weight:600;letter-spacing:0;white-space:nowrap;justify-content:flex-start;box-shadow:none}
.side .side-foot .side-out.side-out:not(.side-wechsel){justify-content:flex-end}
.side .side-foot:not(:has(.side-wechsel))>.side-out.side-out{grid-column:1/-1;justify-content:flex-start}   /* 04.11 — Abmelden allein (Profil ohne « Profil wechseln ») : bündig links, nie schief */
.side .side-foot .side-out.side-out:hover{background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);color:var(--nacht-elfenbein)}
.side .side-foot .side-out svg{width:17px;height:17px;flex:0 0 auto}
.side .side-foot .side-out span{overflow:hidden;text-overflow:ellipsis}
/* La loi du pouce (charte4b, écart 1) : au téléphone, chaque cible du pied fait 44 px. */
@media (max-width:820px){
 .side .side-foot .ui-tgl .ui-ic{min-height:44px;height:44px}
 .side .side-foot .ui-tgl .fs-grp{min-height:46px;height:46px}
 .side .side-foot .ui-tgl button{min-height:44px;height:44px}
 .side .side-foot .ui-tgl .fs-btn{min-height:44px;height:44px;width:44px}
 .side .side-foot .ui-tgl .ui-ic{width:44px}
 .side .side-foot .lang-sel .jw-knopf,.side .side-foot .side-out.side-out{min-height:44px}
}
/* 03.11.2026 · LA BARRE NE PORTE PLUS QUE DES RESSORTS (Inhaber : « rien que
   les Zentralen ont le droit d'y être »). Les titres de groupe (« Steuerung »,
   « Planung » …) classaient des écrans ; il n'y a plus d'écrans isolés, donc
   plus rien à classer : une seule liste, une tuile d'icône par Ressort, le
   compteur aligné à droite. Rien ne quitte le DOM (ancres n°60, repli par
   appareil) — seule la lecture change. Mitarbeiter-Ansicht reste un accordéon. */
.side .side-nav .side-grp:not(.mvs-grp){margin:0}
.side .side-nav .side-grp:not(.mvs-grp):not(.zu)>.side-grp-h,.side .side-nav .side-grp:not(.mvs-grp)>.side-grp-pin{display:none}
/* téléphone : le groupe s'efface, toutes les Zentralen passent devant (t3-zentrale.css) ; !important parce que styles.js pose « display:block!important » et reste épinglé */
@media (max-width:40rem){html[data-tel-premium] .side .side-nav .side-grp:not(.mvs-grp):not(.zu){display:contents!important}}
.side .side-nav .side-grp:not(.mvs-grp):not(.zu) .side-grp-items{max-height:none;overflow:visible;display:flex;flex-direction:column;gap:2px}
.side .side-nav{padding-top:6px}
.side .side-nav .side-grp-items>button{min-height:42px;padding:4px 10px 4px 5px;gap:12px;justify-content:flex-start;text-align:left;border-radius:13px;font-size:var(--fs-md);font-weight:600;letter-spacing:-.005em;color:var(--nacht-dunst);align-items:center;transition:background .15s,color .15s}
.side .side-nav .side-grp-items>button>svg{width:32px;height:32px;padding:7px;box-sizing:border-box;border-radius:10px;opacity:1;color:var(--nacht-dunst);background:color-mix(in srgb,var(--nacht-elfenbein) 5%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);transition:background .15s,color .15s}
.side .side-nav .side-grp-items>button:hover{background:color-mix(in srgb,var(--nacht-elfenbein) 5%,transparent);color:var(--nacht-elfenbein)}
.side .side-nav .side-grp-items>button:hover>svg{color:var(--nacht-elfenbein)}
.side .side-nav .side-grp-items>button.on{color:var(--nacht-elfenbein)}
.side .side-nav .side-grp-items>button.on>svg{color:var(--nacht-gold);background:color-mix(in srgb,var(--nacht-gold) 18%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--nacht-gold) 40%,transparent)}
.side .side-nav .side-grp-items>button>.side-zentrale{flex:1 1 auto;text-align:left}
.side .side-nav .side-grp-items>button .badge{margin-left:auto;min-width:22px;height:20px;padding:0 7px;box-sizing:border-box;display:inline-grid;place-items:center;border-radius:999px;font-style:normal;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:0;color:var(--nacht-elfenbein);background:color-mix(in srgb,var(--st-gefahr) 55%,transparent);box-shadow:none}
.side .side-nav .side-grp-items>button .badge.badge-stumm{background:color-mix(in srgb,var(--nacht-elfenbein) 10%,transparent);color:var(--nacht-dunst)}
.side .side-nav>.tut-tor>svg{width:32px;height:32px;padding:7px;box-sizing:border-box;flex:0 0 auto}
.side .side-nav>.tut-tor{justify-content:flex-start;gap:12px;min-height:40px;margin:0 0 10px;padding:0 10px 0 5px;border:0;background:transparent;text-align:left;border-radius:12px;font-size:var(--fs-sm);font-weight:600;color:var(--nacht-gold)}
`;
