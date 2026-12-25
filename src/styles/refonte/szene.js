// REFONTE 2026-11 · lot 1 (coque) — szene : canvas v32 (branche refonte/canvas-v32, REFONTE-CANVAS-V32/maquette).
// Aspect seulement : aucune règle métier, aucun texte, aucune ancre changés. Jetons : src/styles/tokens.js (clair/sombre).
//
// LA SCENE D UN RESSORT (Szene.dc.html, ModulKopf.dc.html, Band.dc.html) :
//  ① la bande d une Zentrale (.zentrale, ZentraleBand) et la tete d un module
//    (.mod-kopf, ModulKopf) ne sont plus des cartes arrondies posees dans la
//    page : un bandeau bleu nuit PLEINE LARGEUR, colle sous l en-tete quand il
//    ouvre l ecran (premier enfant de .content) ;
//  ② a gauche la pastille du sigle (DI, AS, MA ...) : le sigle est un
//    attribut data-kurz peint par ::before (aucun texte ajoute au DOM) ;
//    sans sigle connu, l icone au trait reste dans la pastille ;
//  ③ surtitre or « RESSORT · N MODULE », titre, sous-titre ; la Kennzahl du
//    ModulKopf (deja calculee par le module) devient un chiffre cle a droite,
//    sans anneau ;
//  ④ les modules (.zentrale-glied) et les Bereiche (.mod-bereich) deviennent
//    des onglets compacts : puce, nom, compteur (seulement s il existe deja) ;
//    l onglet actif est en or. La phrase descriptive reste dans le DOM
//    (masquee a l ecran, lue par les lecteurs d ecran et les bancs) ;
//  ⑤ la rangee compacte d une Zentrale (data-kompakt, au-dessus d un module
//    qui porte sa propre scene) devient la Ressort-Leiste de Band.dc.html :
//    une bande de 56 px, le nom du Ressort en or, les modules en pilules ;
//  ⑥ telephone : les Bereiche passent a la ligne, rien ne deborde ; un libelle plus
//    long que la ligne passe a la ligne DANS son bouton (jamais hors du bouton).
// La largeur de bord a bord suit le padding de .content (styles.js : 10/14/26/30/36/44 px,
// haut 10/16/22 px) : deux jetons locaux --sz-x / --sz-o, redits aux memes paliers.
// Couleurs : les valeurs EXACTES du canvas, posees une fois en jetons locaux --rf-* (comme side.js), puis --fs-* :
// aucun !important, ni sticky/fixed, ni z-index, ni transform.

const G = (p) => `color-mix(in srgb,var(--rf-gold) ${p}%,transparent)`;
const E = (p) => `color-mix(in srgb,var(--nacht-elfenbein) ${p}%,transparent)`;

// Les scenes : la bande d une Zentrale (pleine) et la tete d un module.
// 06.11.2026, décision de Proprietaire (« la longueur des en-têtes doit être uniforme à tous les menus et
// sous-menus ») : la bande d'une Zentrale est la Ressort-Leiste compacte de 56 px (Band.dc.html) sur
// TOUS les écrans, et non plus seulement sous un module qui a sa propre tête (data-kompakt). La grande
// bande (ZB) ne vise plus aucun élément : ses règles restent, inertes, pour pouvoir revenir en arrière.
const ZB = ".shell .content .zentrale[data-rf-bande-pleine]";
const ZK = ".shell .content .zentrale";
const MK = ".shell .content .mod-kopf";
const MB = ".shell .content .mod-kopf+.mod-bereiche";
const BE = ".shell .content .mod-bereiche";

// Colle sous l en-tete : seulement quand la scene ouvre l ecran.
const OBEN = [
  ".shell .content>.zentrale:first-child",
  ".shell .content>:first-child>.zentrale:first-child",
  ".shell .content>:first-child>.mod-kopf",
].join(",");

const SR = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0";

export const REFONTE_SZENE_CSS = `
/* ---- REFONTE · SZENE ---- */
.shell .content{--sz-x:26px;--sz-o:22px}
@media screen and (min-width:1500px){.shell .content{--sz-x:30px}}
@media screen and (min-width:1900px){.shell .content{--sz-x:36px}}
@media screen and (min-width:2400px){.shell .content{--sz-x:44px}}
@media (max-width:1020px){.shell .content{--sz-x:14px;--sz-o:16px}}
@media (max-width:560px){.shell .content{--sz-x:10px;--sz-o:10px}}

/* ① le bandeau : bleu nuit, de bord a bord, sans carte */
/* les valeurs EXACTES de Szene.dc.html (canvas v32 valide le 05.11.2026), memes jetons que la barre laterale */
${ZB},${ZK},${MK},${MB}{--rf-nacht:#1B2537;--rf-nacht-hoch:#243049;--rf-nacht-hover:#2B3A57;--rf-nacht-linie:#2F3C57;--rf-gold:#C9A44C;--rf-nacht-text:#C9D1DC;--rf-creme:#EDE6D3;--rf-zahl-an:#F2E6C8;--rf-weiss:#FFFFFF;
 box-sizing:border-box;margin-left:calc(-1 * var(--sz-x));margin-right:calc(-1 * var(--sz-x));width:auto;max-width:none;border-radius:0;border:0;background:var(--rf-nacht);color:var(--rf-weiss);box-shadow:none}
${ZB},${MK}{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:16px;padding:20px 32px 18px}
${MK}{flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:16px 20px}
${MK}:has(+.mod-bereiche){padding-bottom:16px}
${ZB}::before,${MK}::before{content:"";display:block;position:absolute;right:-120px;top:-160px;width:420px;height:420px;box-sizing:border-box;border-radius:50%;border:60px solid ${G(7)};background:none;box-shadow:none;pointer-events:none}
${ZB}::after,${MK}::after{content:none;display:none}
${ZB}>*,${MK}>*{position:relative}
${OBEN}{margin-top:calc(-1 * var(--sz-o))}
/* 09.11.2026 (CSS bureau Dispo) : sous la Ressort-Leiste, la tete du module la prolonge ; plus de bande creme de 22 px entre deux bleus nuit, un filet les separe */
.shell .content>.zentrale:first-child+*>:is(.mod-kopf,.ln-kopf):first-child,.shell .content>.zentrale:first-child+.rf-kraft>.kf-lt>.mod-kopf:first-child{margin-top:calc(-1 * var(--sz-o));border-top:1px solid var(--rf-nacht-linie)}
${ZB},${ZK},${MK}:not(:has(+.mod-bereiche)),${MB}{border-bottom:0}

/* ② la pastille du sigle */
${ZB} .zentrale-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:20px;min-width:0}
${ZB} .zentrale-ic{width:56px;height:56px;flex:0 0 56px;box-sizing:border-box;border-radius:16px;display:grid;place-items:center;color:var(--rf-gold);background:transparent;border:1.5px solid var(--rf-gold);box-shadow:none}
${ZB} .zentrale-ic svg{width:24px;height:24px}
${ZB} .zentrale-ic[data-kurz]>*{display:none}
${ZB} .zentrale-ic[data-kurz]::before{content:attr(data-kurz);font-size:17px;font-weight:700;letter-spacing:.02em;line-height:1}
${MK} .mod-kopf-kurz{width:56px;height:56px;flex:0 0 56px;box-sizing:border-box;border-radius:16px;display:grid;place-items:center;color:var(--rf-gold);border:1.5px solid var(--rf-gold)}
${MK} .mod-kopf-kurz::before{content:attr(data-kurz);font-size:17px;font-weight:700;letter-spacing:.02em;line-height:1}

/* ③ surtitre, titre, sous-titre */
${ZB} .zentrale-text,${MK} .mod-kopf-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1 1 320px}
${ZB} .zentrale-ueber,${MK} .mod-kopf-ueber{display:block;margin:0;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--rf-gold);line-height:1.3}
${ZB} .zentrale-ueber::before,${MK} .mod-kopf-ueber::before{content:none;display:none}
${ZB} .zentrale-titel,${MK} .mod-kopf-titel{margin:0;font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--rf-weiss);text-shadow:none;overflow-wrap:break-word}
${ZB} .zentrale-satz,${MK} .mod-kopf-satz{margin:0;font-size:13.5px;line-height:1.45;color:var(--rf-nacht-text);max-width:72ch}

/* les chiffres cles a droite (la Kennzahl que le module a deja calculee) et les gestes */
${MK} .mod-kopf-rechts{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:16px 22px;margin-left:auto;width:auto}
${MK} .mod-kopf-ring{width:auto;height:auto;min-width:0;padding:0 0 0 22px;border:0;border-left:1px solid var(--rf-nacht-linie);border-radius:0;background:none;box-shadow:none;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:3px;text-align:right}
${MK} .mod-kopf-ring b{font-size:24px;font-weight:700;letter-spacing:-.025em;line-height:1;color:var(--rf-weiss);text-shadow:none;font-variant-numeric:tabular-nums lining-nums}
${MK} .mod-kopf-ring span{margin:0;max-width:none;font-size:10.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--rf-gold);line-height:1.2;white-space:nowrap}
${MK} .mod-kopf-aktionen{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}
${MK} .mod-kopf-aktionen>button{min-height:36px;height:auto;padding:6px 14px;border-radius:10px;font-size:13px;font-weight:650;line-height:1.2;box-shadow:none;width:auto}
${MK} .mod-kopf-aktionen>button:first-child{background:var(--rf-gold);border:1px solid var(--rf-gold);color:var(--rf-nacht)}
${MK} .mod-kopf-aktionen>button:first-child:hover{background:var(--nacht-creme);border-color:var(--nacht-creme)}
${MK} .mod-kopf-aktionen>button:not(:first-child){background:transparent;border:1px solid ${E(22)};color:var(--nacht-creme)}
${MK} .mod-kopf-aktionen>button:not(:first-child):hover{background:${E(7)};border-color:${G(60)}}
${MK} .mod-kopf-aktionen>button:focus-visible{outline:2px solid var(--rf-creme);outline-offset:2px}

/* ④ les onglets des modules (Zentrale) et des Bereiche (sous la tete du module) */
${ZB} .zentrale-glieder,${MB}{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:8px;padding-top:0;border-top:0;overflow:visible}
${ZB} .zentrale-glieder{margin:0}
${MB}{position:relative;margin-top:calc(-1 * var(--sz-luecke,14px));padding:0 32px 18px}
.shell .content .ln-mgmt>.mod-kopf+.mod-bereiche{--sz-luecke:12px}
${ZB} .zentrale-glied,${BE} .mod-bereich{position:relative;display:flex;flex-direction:row;align-items:center;gap:10px;min-width:0;min-height:46px;height:auto;box-sizing:border-box;padding:6px 12px;border-radius:12px;font:inherit;text-align:left;line-height:1.2;cursor:pointer;overflow:hidden;transition:background-color .18s ease,border-color .18s ease,color .18s ease}
${ZB} .zentrale-glied,${MB} .mod-bereich{background:var(--rf-nacht-hoch);border:1px solid var(--rf-nacht-linie);color:var(--rf-creme);box-shadow:none}
${ZB} .zentrale-glied::before,${BE} .mod-bereich::before{content:"";display:block;position:static;flex:0 0 8px;width:8px;height:8px;border-radius:50%;background:var(--rf-gold);opacity:1;transition:none}
${ZB} .zentrale-glied-ic,${BE} .mod-bereich-ic{display:none}
${ZB} .zentrale-glied-text,${BE} .mod-bereich-text{display:flex;flex-direction:column;min-width:0;flex:1 1 auto}
${ZB} .zentrale-glied-t,${BE} .mod-bereich .ln-card-t{margin:0;padding:0;font-size:13px;font-weight:600;letter-spacing:0;line-height:1.25;color:inherit;overflow-wrap:break-word}
${ZB} .zentrale-glied-u,${BE} .mod-bereich-unter{${SR}}
${BE} .mod-bereich-zahl{position:static;flex:none;margin:0 0 0 auto;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1;border:0;box-shadow:none;top:auto;right:auto}
${MB} .mod-bereich-zahl{background:var(--rf-nacht-linie);color:var(--rf-creme)}
${ZB} .zentrale-glied:hover,${MB} .mod-bereich:hover{background:var(--rf-nacht-hover);border-color:var(--rf-nacht-linie);color:var(--rf-weiss);box-shadow:none}
${ZB} .zentrale-glied:focus-visible,${MB} .mod-bereich:focus-visible{outline:2px solid var(--rf-creme);outline-offset:2px}
/* l onglet actif : l or */
${ZB} .zentrale-glied.an,${MB} .mod-bereich.an{background:var(--rf-gold);border-color:var(--rf-gold);color:var(--rf-nacht);box-shadow:none}
${ZB} .zentrale-glied.an::before,${BE} .mod-bereich.an::before{background:var(--rf-nacht)}
${ZB} .zentrale-glied.an .zentrale-glied-t,${MB} .mod-bereich.an .ln-card-t{color:var(--rf-nacht)}
${MB} .mod-bereich.an .mod-bereich-zahl{background:var(--rf-nacht);color:var(--rf-zahl-an)}
/* 12.11.2026 · hotfix sombre (relevé chef-preuves) : sur l'or du Bereich actif, le sous-titre gardait --nacht-dunst
   (gris clair fixe) — 1,31:1 sur /material, /matverfolgung, /fuel, /unterkunft, /fahrgemeinschaft, /projekte.
   Il prend l'encre nuit de son titre (≈ 7:1), dans les deux thèmes ; la rangée à onglets du téléphone garde sa règle. */
${MB} .mod-bereich.an .mod-bereich-unter{color:var(--rf-nacht)}

/* les Bereiche hors de la scene (s il en reste) : les memes onglets, sur papier */
${BE}:not(.mod-kopf+.mod-bereiche){display:flex;flex-wrap:wrap;gap:8px}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich{background:var(--flaeche);border:1px solid var(--linie);color:var(--tinte);box-shadow:none}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich .ln-card-t{color:var(--tinte)}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich-zahl{background:var(--akzent);color:var(--rf-nacht)}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich.an{background:var(--rf-gold);border-color:var(--rf-gold);color:var(--rf-nacht)}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich.an .ln-card-t{color:var(--rf-nacht)}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich.an .mod-bereich-unter{color:var(--rf-nacht)}
${BE}:not(.mod-kopf+.mod-bereiche) .mod-bereich.an .mod-bereich-zahl{background:var(--navy);color:var(--nacht-creme)}

/* ⑤ la Ressort-Leiste (Zentrale compacte) */
${ZK}{display:flex;flex-direction:row;align-items:center;gap:2px;min-height:56px;padding:11px var(--sz-x);overflow:hidden}
${ZK}::before,${ZK}::after{content:none;display:none}
${ZK}>.zentrale-kopf{display:flex;align-items:center;flex:none;gap:0;height:34px;margin-right:4px;padding:0 12px 0 4px;border-right:1px solid var(--rf-nacht-linie)}
${ZK} .zentrale-ic,${ZK} .zentrale-ueber,${ZK} .zentrale-satz{display:none}
${ZK} .zentrale-text{display:block;min-width:0}
${ZK} .zentrale-titel{margin:0;font-size:13px;font-weight:650;letter-spacing:0;line-height:1.2;color:var(--rf-gold);white-space:nowrap;text-shadow:none}
${ZK} .zentrale-glieder{display:flex;flex-wrap:wrap;align-items:center;gap:2px;min-width:0;flex:1 1 auto;margin:0;padding:0;overflow:visible}
${ZK} .zentrale-glieder::-webkit-scrollbar{display:none}
${ZK} .zentrale-glied{display:inline-flex;flex-direction:row;flex:none;align-items:center;gap:6px;min-height:34px;height:34px;padding:0 10px;border-radius:999px;border:0;background:transparent;color:var(--rf-creme);box-shadow:none;white-space:nowrap;cursor:pointer}
${ZK} .zentrale-glied::before{content:none;display:none}
${ZK} .zentrale-glied-ic{display:none}
${ZK} .zentrale-glied-t{margin:0;font-size:12.5px;font-weight:600;color:inherit;white-space:nowrap}
${ZK} .zentrale-glied-u{${SR}}
${ZK} .zentrale-glied:hover{background:var(--rf-nacht-hoch);border:0;color:var(--rf-weiss);box-shadow:none}
${ZK} .zentrale-glied:focus-visible{outline:2px solid var(--rf-creme);outline-offset:-2px}
${ZK} .zentrale-glied.an{background:var(--rf-gold);color:var(--rf-nacht);border:0;box-shadow:none}
${ZK} .zentrale-glied.an .zentrale-glied-t{color:var(--rf-nacht)}
/* la Leiste ouvre l ecran : elle se colle, et la scene qui suit garde son air */
.shell .content>.zentrale:first-child,.shell .content>:first-child>.zentrale:first-child{margin-bottom:var(--sz-o)}

/* ⑥ tablette et telephone */
@media (max-width:1020px){
  ${ZB},${MK}{padding:18px 20px 16px}
  ${MB}{padding:0 20px 16px}
}
@media (max-width:640px){
  ${ZB},${MK}{padding:16px 16px 14px;gap:12px}
  ${MK}:has(+.mod-bereiche){padding-bottom:12px}
  ${MB}{padding:0 0 14px}
  ${ZB}::before,${MK}::before{right:-170px;top:-190px}
  ${ZB} .zentrale-kopf{gap:12px;flex-wrap:nowrap}
  ${ZB} .zentrale-ic,${MK} .mod-kopf-kurz{width:44px;height:44px;flex-basis:44px;border-radius:12px}
  ${ZB} .zentrale-ic[data-kurz]::before,${MK} .mod-kopf-kurz::before{font-size:15px}
  ${ZB} .zentrale-text,${MK} .mod-kopf-text{flex:1 1 0}
  ${ZB} .zentrale-ueber,${MK} .mod-kopf-ueber{display:block;font-size:10.5px}
  ${ZB} .zentrale-titel,${MK} .mod-kopf-titel{font-size:22px}
  ${ZB} .zentrale-satz{display:none}
  ${MK} .mod-kopf-satz{font-size:13px}
  ${MK} .mod-kopf-rechts{width:100%;margin-left:0;justify-content:space-between;display:flex;grid-template-columns:none}
  ${MK} .mod-kopf-ring{align-items:flex-start;text-align:left}
  ${MK} .mod-kopf-aktionen{flex:1 1 auto;justify-content:flex-end}
  ${MK} .mod-kopf-aktionen>button{white-space:normal;text-align:center}
  ${ZB} .zentrale-glieder{display:flex;flex-wrap:nowrap;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding-inline:16px;scrollbar-width:none;margin-left:-16px;margin-right:-16px;padding-left:16px;padding-right:16px}
  ${MB}{display:flex;flex-wrap:wrap;gap:6px;overflow:visible;margin-left:calc(-1 * var(--sz-x));margin-right:calc(-1 * var(--sz-x));padding-left:16px;padding-right:16px}
  ${ZB} .zentrale-glieder::-webkit-scrollbar{display:none}
  ${ZB} .zentrale-glied,${MB} .mod-bereich{flex:0 0 auto;min-height:40px;padding:0 12px;border-radius:999px;scroll-snap-align:start;white-space:nowrap}
  ${MB} .mod-bereich{flex:0 1 auto;max-width:100%}
  ${ZB} .zentrale-glied-t,${MB} .mod-bereich .ln-card-t{white-space:nowrap;font-size:12.5px}
  ${MB} .mod-bereich .ln-card-t{white-space:normal;overflow-wrap:break-word;text-align:left}
  ${ZK}{min-height:50px;padding-top:8px;padding-bottom:8px}
  ${ZK} .zentrale-glieder{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}
  ${ZK}>.zentrale-kopf{padding-right:8px}
  /* 09.11.2026, Proprietaire (captures téléphone, entourées) : « les entêtes doivent être sous forme de LIGNES, même au
     téléphone » ; « en bas des entêtes il ne doit y avoir AUCUN dashboard ». Au téléphone l'en-tête est la seule
     Ressort-Leiste ; la tête du module (sigle, chiffre, gestes) disparaît, ses Bereiche deviennent UNE ligne nuit
     qui défile, collée sous la bande. Les mêmes Bereiche mènent aux mêmes écrans : aucun geste n'est perdu. */
  ${MK}{display:none}
  /* Proprietaire : « la deuxième ligne ne doit pas être une deuxième entête… juste des menus », « ultra premium ».
     Les Bereiche sont un MENU À ONGLETS, la grammaire déjà posée par les onglets de LN (.ln-reiter) : texte fin,
     filet sous la rangée, l'actif à l'encre avec un trait d'or de 2 px ; compteur en petite pastille. Une ligne qui défile. */
  ${MB}{display:flex;flex-wrap:nowrap;align-items:stretch;gap:20px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 0 14px;padding:0 4px;background:transparent;border:0;border-bottom:1px solid var(--linie);border-radius:0;box-shadow:none}
  ${MB}::before,${MB}::after{content:none;display:none}
  ${MB} .mod-bereich{flex:0 0 auto;max-width:none;display:inline-flex;align-items:center;gap:7px;min-height:44px;margin:0 0 -1px;padding:0 1px;white-space:nowrap;background:transparent;border:0;border-bottom:2px solid transparent;border-radius:0;box-shadow:none;color:var(--tx-muted)}
  ${MB} .mod-bereich::before{content:none;display:none}
  ${MB} .mod-bereich .ln-card-t{white-space:nowrap;color:inherit;font-size:13.5px;font-weight:600;letter-spacing:-.005em}
  ${MB} .mod-bereich-zahl{min-width:18px;height:18px;padding:0 5px;border-radius:9px;font-size:11px;font-weight:700;background:color-mix(in srgb,var(--tinte) 7%,transparent);color:var(--tx-muted)}
  ${MB} .mod-bereich.an{background:transparent;border:0;border-bottom:2px solid var(--akzent);color:var(--tinte)}
  ${MB} .mod-bereich.an .mod-bereich-unter{color:var(--tx-muted)}
  ${MB} .mod-bereich.an .ln-card-t{color:var(--tinte);font-weight:700}
  ${MB} .mod-bereich.an .mod-bereich-zahl{background:var(--akzent);color:var(--rf-nacht)}
}
@media (prefers-reduced-motion:reduce){
  ${ZB} .zentrale-glied,${BE} .mod-bereich,${ZK} .zentrale-glied{transition:none}
}
@media print{
  ${MK}{margin:0 0 12px;background:none;color:inherit;border-bottom:1px solid var(--linie)}
  ${MK}::before{display:none}
  ${MK} .mod-kopf-titel,${MK} .mod-kopf-ring b,${MK} .mod-kopf-satz,${MK} .mod-kopf-ueber,${MK} .mod-kopf-ring span,${MK} .mod-kopf-kurz{color:inherit}
  ${MK} .mod-kopf-kurz{border-color:currentColor}
}
/* TÉLÉPHONE AU DOIGT : les modules de la bande et les gestes de la tête de module font 40 px. */
@media (max-width:620px) and (pointer:coarse){${ZK} .zentrale-glied{min-height:40px;height:40px}${ZK}>.zentrale-kopf{height:40px}${MK} .mod-kopf-aktionen>button{min-height:40px}}
/* 09.11.2026 (Proprietaire : « corrige tt ces pb de css ») — TÉLÉPHONE : un sous-menu d'écran n'est jamais une grille
   de boutons. Lohn (seg2 à 8), Abweichungen (nk-filter), Stammdaten (sprungleiste), Postfach (seg), Datencenter,
   Assistent, Entscheidungen : UNE ligne d'onglets soulignés qui
   défile, même grammaire que les Bereiche (MB) et les onglets LN. Un choix binaire (seg2 à 2 ou 3) reste segmenté.
   La bande d'un module seul (« Kraftstoff | Kraftstoff ») ne répète pas son titre ; une bande à plusieurs défile d'un bloc
   (titre + pastilles), la pastille active centrée : plus de pastille dorée délavée par le fondu.
   Même loi sur TABLETTE (pointeur tactile, iPad / Android, portrait et paysage) : jamais de bande ni de sous-menu
   sur deux lignes. À la souris (bureau) rien ne change : une rangée qui défile sans barre y serait introuvable. */
@media (max-width:640px),(pointer:coarse){
.shell .content :is(.seg2:not(.mat-reiter):has(>button:nth-child(4)),.seg:has(>button:nth-child(4)),.nk-filter,.stamm-kopf>.rowbtns,.dz-leiste,.ja-reiter,.ef-filter){display:flex;flex-wrap:nowrap;align-items:stretch;gap:18px;grid-template-columns:none;width:100%;max-width:100%;box-sizing:border-box;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 0 12px;padding:0 4px;background:transparent;border:0;border-bottom:1px solid var(--linie);border-radius:0;box-shadow:none}
.shell .content :is(.seg2:not(.mat-reiter):has(>button:nth-child(4)),.seg:has(>button:nth-child(4)),.nk-filter,.stamm-kopf>.rowbtns,.dz-leiste,.ja-reiter,.ef-filter)>button{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;width:auto;min-width:0;height:auto;min-height:44px;margin:0 0 -1px;padding:0 1px;background:transparent;border:0;border-bottom:2px solid transparent;border-radius:0;box-shadow:none;white-space:nowrap;color:var(--tx-muted);font-size:13.5px;font-weight:600;letter-spacing:-.005em}
.shell .content :is(.seg2:not(.mat-reiter):has(>button:nth-child(4)),.seg:has(>button:nth-child(4)),.nk-filter,.stamm-kopf>.rowbtns,.dz-leiste,.ja-reiter,.ef-filter)>button:is(.on,.nk-f-an,.ja-reit-an,.fp-typ-on,[aria-pressed=true],[aria-selected=true],[aria-current=page]){background:transparent;border-bottom-color:var(--akzent);color:var(--tinte);box-shadow:none}
.shell .content .nk-filter>.nk-f>.nk-f-z{min-width:18px;height:18px;padding:0 5px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:color-mix(in srgb,var(--tinte) 7%,transparent)}
.shell .content .zentrale:not(:has(.zentrale-glied+.zentrale-glied)) .zentrale-glieder{display:none}
.shell .content .zentrale:has(.zentrale-glied+.zentrale-glied){overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none}
.shell .content .zentrale:has(.zentrale-glied+.zentrale-glied) .zentrale-glieder{flex:0 0 auto;flex-wrap:nowrap;overflow:visible;-webkit-mask-image:none;mask-image:none}
}
/* 25.12.2026 (ordre du Chef : « tout doit être remis comme avant ») : les mots clairs du 25.12. ont allongé les onglets ; au téléphone le troisième sortait de l'écran
   (Kraftstoff : « Tankanfragen »). Un nom long passe à la ligne DANS son onglet ; la rangée reste une rangée, et on voit autant d'onglets que le 17.12. */
@media (max-width:640px){.shell .content :is(.seg2:not(.mat-reiter),.seg):has(>button:nth-child(4))>button{max-width:6.75rem;white-space:normal;line-height:1.2;text-align:left;padding-block:4px}
 .shell .content :is(.seg2.kf-reiter,.sec-b>.seg):has(>button:nth-child(4))>button{max-width:none;white-space:nowrap}}
/* 09.11.2026 hotfix Proprietaire : ① l'en-tête sombre du LN-Management s'efface ; ② au bureau, les barres d'onglets Leitstand | Auswertung et Ausgabe · Rückgabe | Anfragen (Kraftstoff, LN) prennent toute la largeur. */
.shell .content .ln-mgmt>.ln-kopf{display:none}
@media (min-width:1025px){.shell .content :is(.rf-kraft,.kf-lt,.ln-mgmt) .seg2.seg2:is(.ks-ansicht,.kf-reiter,.ln-reiter){display:flex;flex-wrap:nowrap;width:100%;max-width:none}.shell .content :is(.rf-kraft,.kf-lt,.ln-mgmt) .seg2.seg2:is(.ks-ansicht,.kf-reiter,.ln-reiter)>button{flex:1 1 0;justify-content:center} /* .seg2.seg2 : passe devant material.js « .seg2.wide{max-width:720px} » (racine .rf-kraft), sans !important */}
/* audit métier 10.11.2026 (ecrans-roles m7) : la barre de RECHERCHE du Datencenter n'est pas une bande d'onglets — au téléphone
   le champ prend la ligne et « Hausbegriffe und Text » passe dessous, entier (plus de « Hausb… » coupé au bord). */
@media (max-width:640px),(pointer:coarse){.shell .content .kf-lt-akt.dz-leiste.dz-suche.no-print{flex-wrap:wrap;overflow-x:visible;row-gap:8px}.shell .content .kf-lt-akt.dz-leiste.dz-suche.no-print>.fsearch-bar{flex:1 1 100%;max-width:100%}}
`;
