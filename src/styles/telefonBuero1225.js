// ============================================================
//  MA-TELEFON · 25.12.2026 — ordre du Chef : « le css doit être premium même au tél ». Les modules du bureau au téléphone,
//  jusqu'à 40rem : UN habit pour les pièces que tous les écrans partagent (.sec, .lnp-, .zvh, .zp-, .hint, .empty …).
//  Avant, dans une seule page : cartes à 18, 16, 14, 12 et 10 px, bords de couleur, cadres en pointillés, un nombre seul sur sa ligne.
//  Style seulement : aucun mot, aucun bouton, aucune ligne ne change ni ne disparaît. Le bureau garde ses feuilles (CSS-BUERO).
//  Mesures : public/fonts/josan-1.css (--jo-). `:not(#_)` : passe devant sans !important.
// ============================================================
const W = ".shell .content:not(#_):not(#_):not(#_)";
export const TELEFON_BUERO_CSS = `
@media screen and (max-width:40rem){
/* la carte : blanche, sans trait, une rondeur, une ombre légère ; aucun bord de couleur (le rouge est dans le nombre) */
${W} :is(.sec,.lnp-gruppe:not(.lnp-gruppe .lnp-gruppe),.zvh,.mat-engpass,.warn-gross,.kpis,.kf-lt-betraege,.gu,.ln-card,.wily-karte):not(.lgn *){border-width:0;border-radius:var(--jo-r-karte);background:var(--jo-flaeche);box-shadow:var(--jo-schatten)}
${W} :is(.zvh,.zv,.zp-karte,.lnp-gruppe)::before{content:none}
/* la carte dans la carte : pas de deuxième cadre, un fond très clair */
${W} .lnp-gruppe .lnp-gruppe{padding-inline:0;border:0;background:none;box-shadow:none}
${W} :is(.sec,.lnp-gruppe) :is(.lnp-zeile,.kf-item,.ln-struktur-zeile,.kf-zahl){border-width:0;border-radius:var(--jo-r);background:var(--jo-hauch);box-shadow:none}
${W} :is(.zvh-z,.zvh-zahl){border-width:0;border-radius:var(--jo-r);background:var(--jo-hauch)}
/* le titre d'une carte : son nombre sur la même ligne quand il tient, sinon dessous, à gauche avec le titre */
${W} .sec>.sec-h{display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:center;gap:0 var(--jo-1);padding:var(--jo-1) var(--jo-2);letter-spacing:0}
${W} .sec>.sec-h>.sec-n{padding-block:var(--jo-1)}
${W} .sec>.sec-h>.sec-t{flex:1 1 9rem;min-width:0;padding:var(--jo-1) 0;font-size:var(--jo-17);font-weight:var(--jo-fest);line-height:1.35;letter-spacing:0}
${W} .sec>.sec-h>.sec-act{flex:0 1 auto;margin-inline-start:0;padding:0;color:var(--jo-leise);font-size:var(--jo-14);letter-spacing:0;text-align:start}
${W} .sec>.sec-b{padding:var(--jo-2)}
/* un titre de groupe et son nombre : deux forces seulement */
${W} .lnp-g-kopf :is(h4,h5){font-size:var(--jo-14);font-weight:var(--jo-fest);letter-spacing:0}
${W} .lnp-gruppe:not(.lnp-gruppe .lnp-gruppe)>.lnp-g-kopf h4{font-size:var(--jo-17)}
${W} .lnp-hinweis{font-weight:var(--jo-ruhig);color:var(--jo-leise)}
${W} .zvh :is(.zvh-titel,.zvh-tag,.zvh-was b,.zvh-grund){font-weight:var(--jo-fest);letter-spacing:0}
${W} .zvh .zvh-titel{font-size:var(--jo-17);line-height:1.35}
${W} .zvh :is(.zvh-tag small,.zvh-zahl span,.zvh-sub){font-weight:var(--jo-ruhig)}
/* une explication est un texte, pas une boîte */
${W} .sec .hint:not(.rot,.warn,.fehler,:has(button,input,select)){padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:var(--jo-leise);font-size:var(--jo-14);line-height:var(--jo-zeile)}
${W} .hint:not(.rot,.warn,.fehler){border:0;border-radius:var(--jo-r)}
/* rien à montrer : calme, sans pointillé */
${W} :is(.empty,.p12-leer){min-height:0;padding:var(--jo-2);border:0;border-radius:var(--jo-r);background:var(--jo-hauch);box-shadow:none}
/* les boutons : une rondeur, une force ; ceux d'une même rangée se tiennent */
${W} :is(.btn-ghost,.btn-prim,.btn-gold,.btn-add,.btn-addp,.zvh-k,.lnp-knopf){border-style:solid;border-radius:var(--jo-r);font-weight:var(--jo-fest);letter-spacing:0}
${W} :is(.inp,.jw-knopf):not(.such-feld *){border-radius:var(--jo-r)}
/* deux feuilles plus anciennes posent leur trait et leur marge en !important, ou dans la balise : il faut la même force ici */
${W} :is(.lnp-gruppe:not(.lnp-gruppe .lnp-gruppe),.mat-engpass){border-width:0!important;padding:var(--jo-2)!important}
/* un avertissement : son signe et sa phrase sur le même fond clair, sans la grosse barre noire */
${W} .warnrow{margin:0 0 var(--jo-1);padding:var(--jo-2);border-width:0!important;border-radius:var(--jo-r);background:var(--jo-hauch);font-size:var(--jo-14);font-weight:var(--jo-ruhig);line-height:var(--jo-zeile)}
/* le suivi QR : chaque bien une carte calme, sans bord doré */
${W} :is(.tbl.tbl-karten,.tbl-karten .tbl) tbody tr{border-width:0;border-radius:var(--jo-r);background:var(--jo-hauch);box-shadow:none}
/* les tuiles de nombres : le nombre porte la couleur, pas la boîte */
${W} .zp-zahl span{font-weight:var(--jo-ruhig)}
${W} .zp-zahl{border-width:0;border-radius:var(--jo-r);background:var(--jo-hauch);box-shadow:none}
/* un Leistungsnachweis dans sa carte : fond très clair, pas une carte blanche sur une carte blanche */
${W} .sec .ln-card.ln-card.ln-card.ln-card{border-radius:var(--jo-r);background:var(--jo-hauch);box-shadow:none}
/* petits boutons pleins : la couleur remplit les 44 px que le doigt touche déjà */
${W} .btn-mini{min-height:44px;border-width:0;border-radius:var(--jo-r);background-clip:border-box;font-weight:var(--jo-fest)}
/* le nom du matériel se lit en entier dans le tableau de la semaine ; le tableau glisse déjà */
${W} .mat-mod td:has(>.jw.inp.cell)+td>.gf,${W} .mat-mod td:has(>.jw.inp.cell)+td>.gf>.inp{width:13rem;min-width:13rem;font-size:1rem}
${W} .mat-mod .kf-item-h>.fns{min-width:0}
}
`;
