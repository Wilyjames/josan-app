// REFONTE 2026-11 · lot 1 (coque) — side : canvas v32 (branche refonte/canvas-v32, REFONTE-CANVAS-V32/maquette).
// Aspect seulement : aucune règle métier, aucun texte, aucune ancre changés. Jetons : src/styles/tokens.js (clair/sombre).
//
// LA BARRE LATÉRALE DE LA MAQUETTE (Sidebar.dc.html, captures Main.png et
// Wochenplan.png), posée sur les classes qui existent déjà :
//  · le fond nuit (--rf-nacht-verlauf, l'image du Chef du 24.12., le même dans les deux thèmes) et une
//    lueur d'or au pied — en ombre intérieure : le plafond des dégradés et celui
//    des !important (docs/DESIGN-PREMIUM.md) ne montent pas ;
//  · le logo dans une tuile blanche de 44 px, rayon 12 ;
//  · la recherche (la recherche globale existante, Ctrl/⌘ K) en champ sombre ;
//  · FAVORITEN : le titre d'or revient au-dessus des favoris ;
//  · la liste plate des Ressorts : icône nue de 18 px, 40 px de haut, pastille
//    de compteur ardoise, l'entrée active sur fond nuit clair, filet d'or à
//    gauche et pastille d'or ;
//  · le pied : thème · taille · mot de passe, la police dans un cadre, puis
//    « Profil wechseln » | « Abmelden », deux boutons cadrés de même poids.
// Le bleu nuit ne change pas avec le thème (comme --nacht-*), il n'y a donc
// qu'un seul jeu de teintes, déclaré une fois sur .side. Au téléphone (tiroir
// ☰) chaque cible garde ses 44 px : les hauteurs de la maquette (32, 34, 40 px)
// ne valent qu'au bureau (≥ 1021 px).
export const REFONTE_SIDE_CSS = `
.side.no-print{--rf-nacht:#1B2537;--rf-nacht-hoch:#243049;--rf-nacht-linie:#2F3C57;--rf-nacht-tief:#15202F;--rf-nacht-text:#C9D1DC;--rf-nacht-leise:#8A97AB;--rf-nacht-etikett:color-mix(in srgb,var(--rf-nacht-text) 35%,var(--rf-nacht-leise));--rf-nacht-zahl:#DCE3EC;--rf-nacht-verlauf:linear-gradient(160deg,#787C85 0%,#162035 34%,#1C2842 70%,#2D374E 100%);
 background:var(--rf-nacht-verlauf);color:var(--rf-nacht-text);padding:18px 16px 16px;gap:18px}
/* 24.12.2026, 22:48 · Hotfix, Bild des Proprietaire : genau dieser Verlauf (160°, aus dem Bild gemessen : Silbergrau oben links,
   Nachtblau ab 34 %, nach unten heller), am Schreibtisch, in der Schublade und in beiden Themen derselbe. */
[data-theme=dark] .side.no-print{background:var(--rf-nacht-verlauf)}
.side.no-print,.side.no-print.open{border-radius:0}.side.no-print .side-brand{border-radius:0}   /* 06.11.2026, Proprietaire : la nav sans courbure en haut */
.side.no-print::after{content:"";position:absolute;inset:auto 0 0 0;height:320px;z-index:-1;pointer-events:none;border-radius:0;background:transparent;box-shadow:inset 0 -150px 120px -110px color-mix(in srgb,var(--nacht-gold) 30%,transparent)}

/* -- le logo : une tuile blanche, rayon 12, sans liseré d'or -- */
.side .side-brand.side-brand{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0;padding:0 4px;border:0}
.side .side-brand.side-brand::after{display:none}
.side .side-brand .logo-chip{display:flex;align-items:center;justify-content:center;min-width:44px;height:44px;box-sizing:border-box;padding:0 6px;border-radius:12px;background:#fff;box-shadow:none}
.side .side-brand .logo-chip img{display:block;max-height:44px;width:auto}
/* 06.11.2026 · design (maquettes validées par Proprietaire) : le logo au trait blanc-or + JOSAN COCKPIT, sans tuile blanche */
.side .side-brand .linien-logo{padding:6px 0 4px;gap:9px}
.side .side-brand .linien-schrift b{color:#fff;font-weight:800;font-size:17px;letter-spacing:4px}
.side .side-brand .linien-schrift i{color:#D9B36A;font-style:normal;font-weight:800;font-size:11px;letter-spacing:5px}
@media(max-width:430px){.mahead-l .linien-logo{display:none}}   /* comme .logo-chip (styles.js) : sous 430 px, le nom passe d'abord */
.side .side-brand .side-close{width:44px;height:44px;border:0;border-radius:10px;background:transparent;color:var(--rf-nacht-leise);box-shadow:none}
.side .side-brand .side-close:hover{background:var(--rf-nacht-hoch);color:var(--nacht-elfenbein)}

/* -- la recherche : la recherche globale de l'app, en champ sombre -- */
.side .side-suche{display:flex;align-items:center;gap:10px;flex:0 0 auto;width:100%;min-width:0;height:40px;box-sizing:border-box;margin:0;padding:0 12px;border-radius:10px;border:1px solid var(--rf-nacht-linie);background:var(--rf-nacht-tief);color:var(--rf-nacht-leise);font:inherit;font-size:13.5px;font-weight:500;text-align:left;cursor:pointer;transition:border-color .15s,color .15s}
.side .side-suche:hover{border-color:color-mix(in srgb,var(--nacht-gold) 45%,var(--rf-nacht-linie));color:var(--rf-nacht-text)}
.side .side-suche:focus-visible{outline:2px solid var(--nacht-gold);outline-offset:2px}
.side .side-suche>svg{flex:0 0 auto;width:16px;height:16px}
.side .side-suche>span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.side .side-suche>kbd{flex:0 0 auto;font-family:inherit;font-size:11px;line-height:1;padding:3px 6px;border-radius:6px;border:1px solid var(--rf-nacht-linie);color:var(--rf-nacht-leise)}

/* -- la navigation : favoris, puis la liste plate des Ressorts -- */
.side .side-nav.side-nav{gap:0;margin:0;padding:0 0 6px}
.side .side-nav .side-grp:not(.mvs-grp):not(.zu) .side-grp-items{gap:0}
.side .side-nav .side-grp.nav-fav{margin:0 0 16px}
.side .side-nav .side-grp.nav-fav>.side-grp-h.nav-fav-kopf{display:flex;align-items:center;min-height:0;height:auto;margin:0;padding:0 12px 6px;border:0;background:transparent;box-shadow:none;cursor:default;color:var(--nacht-gold);font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase}
.side .side-nav .side-grp.nav-fav>.side-grp-h.nav-fav-kopf::before,.side .side-nav .side-grp.nav-fav>.side-grp-h.nav-fav-kopf::after{display:none}
.side .side-nav .side-grp.nav-fav .side-grp-items{max-height:none;overflow:visible;display:flex;flex-direction:column;gap:2px}
.side .side-nav .side-grp.nav-fav .nav-fav-zeile{margin:0}
.side .side-nav .nav-fav-zeile>button:first-child{display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:10px;background:transparent;box-shadow:none;color:var(--rf-nacht-text);font-size:13.5px;font-weight:500;text-align:left}
.side .side-nav .nav-fav-zeile>button:first-child>span:first-child{flex:0 0 18px;width:18px;text-align:center;font-size:var(--fs-lg);line-height:1;color:currentColor}
.side .side-nav .nav-fav-zeile>button:first-child:hover{background:var(--rf-nacht-hoch);color:#fff}
.side .side-nav .nav-fav-zeile>button.on:first-child{color:#fff;font-weight:600}
.side .side-nav .nav-fav-zeile>.nav-fav-hoch{flex:0 0 auto;width:auto;min-width:32px;min-height:32px;padding:0 8px;justify-content:center;border:0;border-radius:8px;background:transparent;box-shadow:none;color:var(--rf-nacht-leise)}
.side .side-nav .nav-fav-zeile>.nav-fav-hoch:hover{background:var(--rf-nacht-hoch);color:#fff}

/* Le Tutorial : une entrée comme les autres, au bas de la liste (maquette). */
.side .side-nav>.tut-tor{order:1}
.side .side-nav>.side-ordnung,.side .side-nav>.mvs-grp{order:2}
.side .side-nav>.tut-tor.tut-tor{min-height:40px;gap:10px;margin:0 0 2px;padding:0 10px;border:0;border-radius:10px;background:transparent;box-shadow:none;color:var(--rf-nacht-text);font-size:13.5px;font-weight:500}
.side .side-nav>.tut-tor.tut-tor>svg{width:18px;height:18px;padding:0;flex:0 0 18px;background:transparent;box-shadow:none;opacity:1}
.side .side-nav>.tut-tor.tut-tor:hover{background:var(--rf-nacht-hoch);color:#fff}

/* Les entrées des Ressorts. */
.side .side-nav .side-grp-items>button{min-height:40px;margin:0 0 2px;padding:0 10px;gap:10px;border-radius:10px;font-size:13.5px;font-weight:500;letter-spacing:0;color:var(--rf-nacht-text);background:transparent;box-shadow:none}
.side .side-nav .side-grp-items>button>svg{width:18px;height:18px;flex:0 0 18px;padding:0;border-radius:0;background:transparent;box-shadow:none;color:currentColor;opacity:1}
.side .side-nav .side-grp-items>button:hover{background:var(--rf-nacht-hoch);color:#fff}
.side .side-nav .side-grp-items>button:hover>svg{color:currentColor}
.side .side-nav .side-grp-items>button.on,.side .side-nav .nav-fav-zeile>button.on:first-child{position:relative;isolation:isolate;background:transparent;color:#fff;font-weight:600;box-shadow:none}
[data-theme=dark] .side .side-nav .side-grp-items>button.on,[data-theme=dark] .side .side-nav .nav-fav-zeile>button.on:first-child{color:#fff}
.side .side-nav .side-grp-items>button.on::before,.side .side-nav .nav-fav-zeile>button.on:first-child::before,[data-theme=dark] .side .side-nav .side-grp-items>button.on::before,[data-theme=dark] .side .side-nav .nav-fav-zeile>button.on:first-child::before{content:"";display:block;position:absolute;inset:0;top:0;bottom:0;left:0;right:0;width:auto;height:auto;z-index:-1;border-radius:inherit;background:var(--rf-nacht-hoch);box-shadow:inset 3px 0 0 var(--nacht-gold)}
.side .side-nav .side-grp-items>button.on>svg{color:currentColor;background:transparent;box-shadow:none}
.side .side-nav .side-grp-items>button .badge{min-width:20px;height:20px;padding:0 6px;border-radius:10px;font-size:11px;font-weight:600;color:var(--rf-nacht-zahl);background:var(--rf-nacht-linie)}
.side .side-nav .side-grp-items>button.on .badge{color:var(--rf-nacht);background:var(--nacht-gold)}
.side .side-nav .side-grp-items>button .badge.badge-stumm{color:var(--rf-nacht-leise);background:transparent;box-shadow:inset 0 0 0 1px var(--rf-nacht-linie)}

/* L'interrupteur « Nach Nutzung ordnen » : discret, sous la liste. */
.side .side-nav>.side-ordnung{margin-top:6px;padding:4px 10px}
.side .side-nav>.side-ordnung .side-ordnung-b{min-height:36px;padding:0;gap:10px}
.side .side-nav>.mvs-grp{margin-top:6px;border-top-color:var(--rf-nacht-linie)}
.side .side-nav>.mvs-grp>.side-grp-h{padding-left:12px;color:var(--nacht-gold);font-size:11px;font-weight:600;letter-spacing:.1em}
.side .side-nav>.side-ordnung .side-ordnung-b{color:var(--rf-nacht-leise);font-size:var(--fs-sm);font-weight:500}
.side .side-nav>.side-ordnung .side-ordnung-b:hover,.side .side-nav>.side-ordnung .side-ordnung-b[aria-pressed=true]{color:var(--nacht-gold)}

/* -- le pied : réglages, police, puis les deux sorties -- */
.side .side-foot.side-foot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-flow:row dense;gap:8px;margin:0;padding:12px 0 calc(env(safe-area-inset-bottom,0px));border:0;border-top:1px solid color-mix(in srgb,var(--nacht-gold) 45%,transparent);background:transparent}
.side .side-foot.side-foot::before{display:none}
.side .side-foot>*{grid-column:1/-1;min-width:0}
.side .side-foot>.side-out.side-wechsel{grid-column:1}
.side .side-foot:has(>.side-wechsel)>.side-out:not(.side-wechsel){grid-column:2}
.side .side-foot .ui-tgl.ui-tgl{display:flex;align-items:center;justify-content:space-between;padding:0 4px;color:var(--rf-nacht-leise)}
.side .side-foot .ui-tgl button{color:var(--rf-nacht-leise);border-radius:8px}
.side .side-foot .ui-tgl button:hover:not(:disabled){background:var(--rf-nacht-hoch);color:#fff}
.side .side-foot .ui-tgl .fs-grp{gap:6px}
.side .side-foot .ui-tgl .fs-wert{min-width:46px;color:var(--rf-nacht-text);font-size:13px;font-weight:600}
.side .side-foot .lang-sel.lang-sel{border:1px solid var(--rf-nacht-linie);border-radius:9px;background:transparent}
.side .side-foot .lang-sel .jw-knopf{display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:9px;color:var(--rf-nacht-text);font-size:13px;font-weight:600}
.side .side-foot .lang-sel .jw-knopf::before{content:attr(title);flex:0 0 auto;color:var(--rf-nacht-etikett);font-family:var(--jf);font-size:12.5px;font-weight:400}
.side .side-foot .lang-sel .jw-knopf:hover:not(:disabled){background:var(--rf-nacht-hoch)}
.side .side-foot .lang-sel .jw-knopf.jw-knopf{justify-content:space-between;width:100%}
.side .side-foot .lang-sel .jw-wert{flex:1 1 auto;min-width:0;margin-left:auto;text-align:right}
.side .side-foot .lang-sel .jw-pfeil{color:var(--rf-nacht-text)}
.side .side-foot .side-out.side-out{justify-content:center;gap:5px;padding:0 4px;border:0;box-shadow:inset 0 0 0 1px var(--rf-nacht-linie);border-radius:9px;background:transparent;color:var(--rf-nacht-text);font-size:12px;font-weight:500}
.side .side-foot .side-out.side-out:not(.side-wechsel),.side .side-foot:not(:has(.side-wechsel))>.side-out.side-out{justify-content:center}
.side .side-foot .side-out.side-wechsel>*{color:var(--rf-nacht-text)}
.side .side-foot .side-out.side-wechsel:hover>*{color:#fff}
.side .side-foot .side-out.side-out:hover{background:var(--rf-nacht-hoch);color:#fff}
.side .side-foot .side-out svg{width:14px;height:14px}

/* -- au bureau, les hauteurs de la maquette ; dans le tiroir (≤ 1020 px, tablette et téléphone) chaque cible garde 44 px -- */
@media (min-width:1021px){
 .side .side-foot .ui-tgl .ui-ic,.side .side-foot .ui-tgl .fs-grp{min-height:32px;height:32px}
 .side .side-foot .ui-tgl button,.side .side-foot .ui-tgl .fs-btn{min-height:32px;height:32px}
 .side .side-foot .ui-tgl .ui-ic,.side .side-foot .ui-tgl .fs-btn{width:32px}
 .side .side-foot .lang-sel .jw-knopf{min-height:34px}
 .side .side-foot .side-out.side-out{min-height:34px;height:34px}
}
@media (max-width:1020px){
 .side.no-print{padding:calc(14px + env(safe-area-inset-top,0px)) 14px 0;gap:14px}
 .side .side-brand.side-brand{padding:0 2px}
 .side .side-suche{height:44px}
 .side .side-suche>kbd{display:none}
 .side .side-nav .side-grp-items>button,.side .side-nav>.tut-tor.tut-tor,.side .side-nav .nav-fav-zeile>button:first-child{min-height:44px}
 .side .side-nav .nav-fav-zeile>.nav-fav-hoch{min-width:44px;min-height:44px}
 .side .side-foot.side-foot{padding:10px 0 calc(12px + env(safe-area-inset-bottom,0px))}
}
/* 12.11.2026 · clause 441 : dans le tiroir du téléphone en PORTRAIT (≤ 820 px), « Nach Nutzung ordnen » suit le cran
   (--fs-sm) mais s’arrête à ce que le tiroir contient (86vw) : aux crans 125–200 il s’ellipsait (280–430 px). Une ligne,
   pas d’Umbruch (18.07). Au-dessus de 820 px (couché, tablette, bureau) le texte tenait déjà : rien n’y change. */
@media (max-width:820px){
 .side .side-nav>.side-ordnung .side-ordnung-b{font-size:min(var(--fs-sm),calc((86vw - 72px) / 11.8))}
}

/* -- 11.11.2026 · HOTFIX-NAV (ordre de Proprietaire) : la barre des profils SANS « Mitarbeiter-Ansicht » (tous sauf
   Administrator et Geschäftsführung) occupe sa hauteur. Admin / GF (.mvs-grp présent) : AUCUNE règle ici ne les touche.
   Au bureau (≥ 1021 px) seulement ; le tiroir ☰ (≤ 1020 px) ne change pas.
   ① HOTFIX-NAV-2 (« trop espacé », juste milieu premium) : liste GROUPÉE en haut (flex-start, plus de space-between),
      lignes de hauteur CONSTANTE clamp(44px,6.2vh,52px) (768 → 47, ≥ 840 → 52), petit espacement régulier
      gap clamp(2px,0.6vh,8px) (0 sous 940 px de haut : la prod n’y avait pas d’écart et la sonde M2 interdit un défilement nouveau) ;
      HOTFIX-NAV-3 : écart 0 aussi dès 15 enfants dans la nav (≥ 13 entrées + Tutorial + « ordnen ») — ces listes longues ne tiennent
      pas à 1080 et l’écart y ajoutait du défilement (Teamleiter 91 → 163 px) ; si la place manque, toutes les lignes se resserrent ENSEMBLE jusqu’à 44 px (jamais de défilement que la prod
      n’avait pas), puis la liste défile ; la place qui reste va SOUS « Nach Nutzung ordnen », avant le pied, jamais entre les entrées —
      les groupes du menu (une entrée visible, ses sous-vues cachées) s'effacent (display:contents) : chaque entrée VISIBLE est
      une ligne de la liste ; police 14 → 15 px quand la hauteur le permet ;
   ② quand 44 px par entrée ne tiennent pas, la liste DÉFILE comme en prod (on ne comprime pas) ; sous 820 px de haut le
      logo, la recherche, les espacements et le pied se resserrent pour en montrer le plus possible ;
   ④ HOTFIX-NAV-4 (03.12, ordre de Proprietaire « les menus sont trop espacés ») : lignes FIXES de 44 px (le minimum
      qu’elle a fixé le 11.11), sans écart entre elles : 60 px → 44 px par entrée ; la place restante reste sous la liste.
   ③ au doigt (pointer:coarse : iPad paysage 1024 / 1180) chaque cible de la barre garde 44 px. -- */
@media (min-width:1021px){
 .side.no-print:not([data-mvs-grp]) .side-nav.side-nav{display:flex;flex-direction:column;justify-content:flex-start;gap:0}
 .side.no-print:not([data-mvs-grp]) .side-nav.side-nav:has(>:nth-child(15)){gap:0}
 .side.no-print:not([data-mvs-grp]) .side-nav>.side-grp:not(.nav-fav),.side.no-print:not([data-mvs-grp]) .side-nav>.side-grp:not(.nav-fav)>.side-grp-items{display:contents}
 .side.no-print:not([data-mvs-grp]) .side-nav>.side-ordnung{flex-shrink:0}
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor{flex:0 1 auto;height:44px;min-height:44px;max-height:44px;margin:0;font-size:14px}
}
@media (min-width:1021px) and (min-height:860px){
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor{font-size:14.5px}
}
@media (min-width:1021px) and (min-height:1000px){
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor{font-size:15px;gap:12px}
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button>svg,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor>svg{width:20px;height:20px;flex-basis:20px}
}
@media (min-width:1021px) and (min-height:1200px){
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor{font-size:15px;gap:14px}
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button>svg,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor>svg{width:22px;height:22px;flex-basis:22px}
}
@media (min-width:1021px) and (max-height:940px){
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor{margin:0}
 .side.no-print:not([data-mvs-grp]) .side-nav.side-nav{gap:0}
 .side.no-print:not([data-mvs-grp]) .side-nav>.side-ordnung{margin-top:0;padding:0 10px}
 .side.no-print:not([data-mvs-grp]) .side-nav>.side-ordnung .side-ordnung-b{min-height:26px}
}
@media (min-width:1021px) and (max-height:820px){
 .side.no-print:not([data-mvs-grp]){gap:8px;padding-top:10px;padding-bottom:8px}
 .side.no-print:not([data-mvs-grp]) .side-brand .linien-logo{padding:0;gap:4px}
 .side.no-print:not([data-mvs-grp]) .side-brand .linien-logo>svg{width:64px;height:auto}
 .side.no-print:not([data-mvs-grp]) .side-brand .linien-schrift b{font-size:13px;letter-spacing:3px}
 .side.no-print:not([data-mvs-grp]) .side-brand .linien-schrift i{font-size:9.5px;letter-spacing:4px}
 .side.no-print:not([data-mvs-grp]) .side-suche{height:32px}
 .side.no-print:not([data-mvs-grp]) .side-foot.side-foot{gap:4px;padding-top:6px}
}
@media (min-width:1021px) and (pointer:coarse){
 .side.no-print:not([data-mvs-grp]) .side-nav .side-grp-items>button,.side.no-print:not([data-mvs-grp]) .side-nav>.tut-tor.tut-tor{min-height:44px;flex-basis:auto;margin:0}
 .side.no-print:not([data-mvs-grp]) .side-suche{height:44px}
 .side.no-print:not([data-mvs-grp]) .side-nav>.side-ordnung .side-ordnung-b{min-height:44px}
 .side.no-print:not([data-mvs-grp]) .side-foot .ui-tgl .ui-ic,.side.no-print:not([data-mvs-grp]) .side-foot .ui-tgl .fs-grp,.side.no-print:not([data-mvs-grp]) .side-foot .ui-tgl button,.side.no-print:not([data-mvs-grp]) .side-foot .ui-tgl .fs-btn{min-height:44px;height:44px}
 .side.no-print:not([data-mvs-grp]) .side-foot .ui-tgl .ui-ic,.side.no-print:not([data-mvs-grp]) .side-foot .ui-tgl .fs-btn{width:44px;min-width:44px}
 .side.no-print:not([data-mvs-grp]) .side-foot .lang-sel .jw-knopf,.side.no-print:not([data-mvs-grp]) .side-foot .side-out.side-out{min-height:44px;height:44px}
}
`;
