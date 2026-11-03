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
`;
