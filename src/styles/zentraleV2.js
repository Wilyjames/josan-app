// ============================================================
//  03.11.2026 · LES ZENTRALEN, DEUXIÈME MAIN — « un changement spectaculaire ».
//  Inhaber, sur la capture du téléphone : « les finitions ne sont pas
//  raffinées … les écritures débordent le cadre … je veux un changement
//  spectaculaire ». Réponse point par point :
//   ① chaque Kopf de Zentrale (ModulKopf, LnKopf, la bande ZentraleBand)
//     devient une scène bleu nuit et or — le MÊME bleu que la barre de
//     navigation (jeton --navy) et les quatre teintes de la nuit (--nacht-*),
//     identiques dans les deux thèmes : la Zentrale prolonge la barre ;
//   ② deux anneaux d'or très fins, posés en fond (un seul pseudo-élément,
//     derrière le contenu, sans z-index) ;
//   ③ le chiffre du cercle en grand et fin ; son mot ne déborde JAMAIS
//     (largeur bornée, coupure permise) ;
//   ④ les gestes du Kopf : le premier en or plein, les autres en verre
//     cerclé d'or — plus de bloc blanc en sombre ;
//   ⑤ les cartes des Bereiche (troisième main, règles du skill de design :
//     pas de numérotation quand rien n'est une suite, pas d'emoji, pas de
//     barre d'accent sur carte arrondie, état porté par la forme) : icône au
//     trait de la famille du menu, titre, une phrase, pastille ; la carte
//     active est la carte bleu nuit ;
//   ⑥ téléphone : tout se range, rien ne coupe un mot en plein cadre.
//  Jetons seuls, aucun dégradé écrit ici (--navy est le jeton de la maison),
//  aucune position fixe/collante, aucun z-index, aucun transform : la barre
//  bleue reste au-dessus de tout (banc ln-navigation-bleibt-fest).
// ============================================================
const KOPF = '.shell .mod-kopf,.shell .ln-mgmt[data-anker="ln"]>.ln-kopf,.shell .zentrale';
const kopf = (s) => KOPF.split(",").map((k) => k + s).join(",");

export const ZENTRALE_V2_CSS = `
${KOPF}{position:relative;overflow:hidden;background:var(--navy);color:var(--nacht-elfenbein);border:1px solid color-mix(in srgb,var(--nacht-gold) 30%,transparent);border-radius:24px;padding:32px;box-shadow:0 1px 0 color-mix(in srgb,var(--nacht-gold) 20%,transparent) inset,0 24px 48px -32px color-mix(in srgb,var(--nacht-gold) 40%,transparent)}
${kopf("::before")}{content:"";position:absolute;right:-96px;top:-136px;width:304px;height:304px;border-radius:50%;border:1px solid color-mix(in srgb,var(--nacht-gold) 20%,transparent);box-shadow:0 0 0 48px color-mix(in srgb,var(--nacht-gold) 3%,transparent),0 0 0 49px color-mix(in srgb,var(--nacht-gold) 12%,transparent);pointer-events:none}
${kopf("::after")}{content:none;display:none}
.shell .mod-kopf>*,.shell .ln-kopf>*,.shell .zentrale>*{position:relative}
.shell .mod-kopf-text,.shell .ln-kopf-text{gap:8px}
.shell .mod-kopf-ueber,.shell .ln-kopf-ueber,.shell .zentrale-ueber{color:var(--nacht-gold);letter-spacing:.16em;font-weight:700;font-size:var(--fs-3xs);text-transform:uppercase}
.shell .mod-kopf-titel,.shell .ln-kopf-titel,.shell .zentrale-titel{margin:0;color:var(--nacht-elfenbein);font-size:var(--fs-4xl);font-weight:700;letter-spacing:-.024em;line-height:1.1;text-wrap:balance;overflow-wrap:break-word}
.shell .mod-kopf-satz,.shell .ln-kopf-satz,.shell .zentrale-satz{margin:0;color:var(--nacht-dunst);font-size:var(--fs-md);line-height:1.5;max-width:64ch;text-wrap:pretty}
.shell .mod-kopf-rechts,.shell .ln-kopf-rechts{gap:24px}
.shell .mod-kopf-ring,.shell .ln-kopf-ring{width:104px;height:104px;padding:8px;background:color-mix(in srgb,var(--nacht-elfenbein) 4%,transparent);border:2px solid var(--nacht-gold);box-shadow:0 0 0 8px color-mix(in srgb,var(--nacht-gold) 8%,transparent),0 0 32px -8px color-mix(in srgb,var(--nacht-gold) 40%,transparent) inset}
.shell .mod-kopf-ring b,.shell .ln-kopf-ring b{color:var(--nacht-elfenbein);font-size:var(--fs-3xl);font-weight:300;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.shell .ln-kopf-ring b small{color:var(--nacht-gold)}
.shell .mod-kopf-ring span,.shell .ln-kopf-ring span{color:var(--nacht-gold);font-size:var(--fs-3xs);letter-spacing:.1em;text-transform:uppercase;text-align:center;max-width:80px;line-height:1.2;margin-top:4px}
.shell .mod-kopf-aktionen,.shell .ln-kopf-aktionen{gap:8px;min-width:216px}
.shell .mod-kopf-aktionen>button,.shell .ln-kopf-aktionen>button{min-height:44px;border-radius:999px;padding:0 20px;font-weight:650;font-size:var(--fs-sm);letter-spacing:0;line-height:1.2;box-shadow:none;transition:background-color .2s,border-color .2s,color .2s,box-shadow .2s}
.shell .mod-kopf-aktionen>button:first-child,.shell .ln-kopf-aktionen>button:first-child{background:var(--nacht-gold);border:1px solid var(--nacht-gold);color:var(--akzent-tinte);box-shadow:0 12px 24px -16px color-mix(in srgb,var(--nacht-gold) 80%,transparent)}
.shell .mod-kopf-aktionen>button:first-child:hover,.shell .ln-kopf-aktionen>button:first-child:hover{background:var(--nacht-creme);border-color:var(--nacht-creme)}
/* 08.11.2026 B.css-mobile : en SOMBRE, le survol du geste principal (et au doigt, le survol qui RESTE apres le tap) perdait contre [data-theme=dark] .shell .btn-dark:hover:not(:disabled) (0,5,0 > 0,4,1) : fond gris sous l encre foncee du geste dore, 1,89:1 (LN, « 5 Rückgaben prüfen »). Meme survol creme qu en clair, a la bonne specificite. */
[data-theme=dark] .shell :is(.mod-kopf-aktionen,.ln-kopf-aktionen)>button:first-child:hover:not(:disabled){background:var(--nacht-creme);border-color:var(--nacht-creme)}
.shell .mod-kopf-aktionen>button:not(:first-child),.shell .ln-kopf-aktionen>button:not(:first-child){background:color-mix(in srgb,var(--nacht-elfenbein) 6%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 40%,transparent);color:var(--nacht-elfenbein)}
.shell .mod-kopf-aktionen>button:not(:first-child):hover,.shell .ln-kopf-aktionen>button:not(:first-child):hover{background:color-mix(in srgb,var(--nacht-gold) 14%,transparent);border-color:var(--nacht-gold)}
.shell .mod-kopf-aktionen>button:focus-visible,.shell .ln-kopf-aktionen>button:focus-visible{outline:2px solid var(--nacht-creme);outline-offset:3px}
.shell .zentrale{gap:24px}
.shell .zentrale-kopf{gap:16px;align-items:center}
.shell .zentrale-ic{width:56px;height:56px;flex:0 0 56px;border-radius:16px;display:grid;place-items:center;background:color-mix(in srgb,var(--nacht-elfenbein) 6%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 36%,transparent);color:var(--nacht-gold)}
.shell .zentrale-glieder{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,224px),1fr));gap:8px}
.shell .zentrale-glied{display:grid;grid-template-columns:36px minmax(0,1fr);column-gap:12px;align-items:center;min-height:64px;padding:12px 16px 12px 12px;border-radius:14px;background:color-mix(in srgb,var(--nacht-elfenbein) 5%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 18%,transparent);color:var(--nacht-elfenbein);box-shadow:none;text-align:left}
.shell .zentrale-glied::before{content:none;display:none}
.shell .zentrale-glied:hover{background:color-mix(in srgb,var(--nacht-elfenbein) 9%,transparent);border-color:color-mix(in srgb,var(--nacht-gold) 50%,transparent)}
.shell .zentrale-glied:focus-visible{outline:2px solid var(--nacht-creme);outline-offset:2px}
.shell .zentrale-glied-ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);color:var(--nacht-gold)}
.shell .zentrale-glied-ic svg{width:18px;height:18px}
.shell .zentrale-glied-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.shell .zentrale-glied-t{color:var(--nacht-elfenbein);font-size:var(--fs-sm);font-weight:650;line-height:1.3;overflow-wrap:break-word}
.shell .zentrale-glied-u{color:var(--nacht-dunst);font-size:var(--fs-xxs);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shell .zentrale-glied.an{background:var(--nacht-gold);border-color:var(--nacht-gold);cursor:default}
.shell .zentrale-glied.an .zentrale-glied-t{color:var(--akzent-tinte)}
.shell .zentrale-glied.an .zentrale-glied-u{color:color-mix(in srgb,var(--akzent-tinte) 78%,transparent)}
.shell .zentrale-glied.an .zentrale-glied-ic{background:color-mix(in srgb,var(--akzent-tinte) 12%,transparent);color:var(--akzent-tinte)}
.shell .mod-bereiche,.shell .ln-bereiche{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,196px),1fr));gap:12px}
.shell .mod-bereich,.shell .ln-bereich,.shell .ln-mgmt[data-anker="ln"] .ln-bereich{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr);column-gap:16px;align-items:start;min-width:0;min-height:88px;padding:16px 48px 16px 16px;border-radius:16px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 9%,transparent);border-left-width:1px;box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 6%,transparent);text-align:left;cursor:pointer;overflow:hidden;transition:border-color .2s,box-shadow .2s,background-color .2s}
.shell .mod-bereich::before,.shell .ln-bereich::before{content:none;display:none}
.shell .mod-bereich:hover,.shell .ln-bereich:hover{border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 12px 28px -20px color-mix(in srgb,var(--tinte) 45%,transparent)}
.shell .mod-bereich:focus-visible,.shell .ln-bereich:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.shell .mod-bereich-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche));color:var(--akzent-tx)}
.linien-icon{flex:none;display:block}
.shell .mod-bereich-text{display:flex;flex-direction:column;gap:4px;min-width:0}
.shell .mod-bereich .ln-card-t,.shell .ln-bereich .ln-card-t{margin:0;padding:0;font-size:var(--fs-md);font-weight:650;letter-spacing:-.01em;line-height:1.3;color:var(--tinte);overflow-wrap:break-word}
.shell .mod-bereich-unter,.shell .ln-bereich-unter{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shell .mod-bereich-zahl,.shell .ln-bereich-zahl{position:absolute;top:16px;right:16px;min-width:24px;height:24px;padding:0 8px;box-sizing:border-box;border-radius:999px;display:grid;place-items:center;background:var(--akzent);color:var(--akzent-tinte);font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;border:0;box-shadow:none}
.shell .mod-bereich.an,.shell .ln-bereich.an,.shell .ln-mgmt[data-anker="ln"] .ln-bereich.an{background:var(--navy);border-color:color-mix(in srgb,var(--nacht-gold) 45%,transparent);box-shadow:0 16px 32px -22px color-mix(in srgb,var(--nacht-gold) 55%,transparent)}
.shell .mod-bereich.an .mod-bereich-ic,.shell .ln-bereich.an .mod-bereich-ic{background:var(--nacht-gold);color:var(--akzent-tinte)}
.shell .mod-bereich.an .ln-card-t,.shell .ln-bereich.an .ln-card-t{color:var(--nacht-elfenbein)}
.shell .mod-bereich.an .mod-bereich-unter,.shell .ln-bereich.an .ln-bereich-unter{color:var(--nacht-dunst)}
.shell .mod-bereich.an .mod-bereich-zahl,.shell .ln-bereich.an .ln-bereich-zahl{background:var(--nacht-gold);color:var(--akzent-tinte)}
.shell .ukb-anfragen{border:1px solid color-mix(in srgb,var(--tinte) 9%,transparent);border-left-width:1px;border-radius:20px;padding:24px;gap:16px;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 6%,transparent)}
.shell .ukb-anfragen-kopf{gap:4px}
.shell .ukb-anfragen-titel{font-size:var(--fs-lg);font-weight:700;letter-spacing:-.01em;color:var(--tinte)}
.shell .ukb-anfragen-kopf>.ukb-unter{font-size:var(--fs-sm);color:var(--tx-muted);line-height:1.5}
.shell .ukb-anfragen-liste{grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:12px;align-items:stretch}
.shell .ukb-anfrage-gruppe{padding:16px;border-radius:14px;background:var(--grund);border:1px solid color-mix(in srgb,var(--tinte) 7%,transparent)}
.shell .ukb-anfrage-bau{display:flex;align-items:baseline;gap:4px;font-size:var(--fs-sm);font-weight:700;color:var(--tinte);padding:0 0 8px;margin:0 0 4px;border-bottom:1px solid color-mix(in srgb,var(--tinte) 8%,transparent)}
.shell .ukb-anfrage{grid-template-columns:48px minmax(0,1fr) auto;grid-template-areas:"kw name chip" "kw unter chip";column-gap:12px;row-gap:2px;align-items:center;padding:10px 0;min-height:0}
.shell .ukb-anfrage+.ukb-anfrage{border-top:1px solid color-mix(in srgb,var(--tinte) 7%,transparent)}
.shell .ukb-anfrage .ukb-kw{grid-area:kw;align-self:center;display:grid;place-items:center;width:48px;height:40px;border-radius:10px;background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-xxs);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.shell .ukb-anfrage .ukb-name{grid-area:name;font-size:var(--fs-md);font-weight:650;color:var(--tinte);line-height:1.25}
.shell .ukb-anfrage .ukb-unter{grid-area:unter;grid-column:auto;font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.4}
.shell .ukb-anfrage .wchip{grid-area:chip;align-self:center;font-size:var(--fs-3xs);letter-spacing:.04em}
.shell .ukb-anfragen-fuss{padding-top:4px}
.shell .ln-mgmt[data-anker="ln"] .ln-bereich .ln-card-t{color:var(--tinte);font-size:var(--fs-md);font-weight:650;padding:0}
.shell .ln-mgmt[data-anker="ln"] .ln-bereich .ln-bereich-unter{color:var(--tx-muted)}
.shell .ln-mgmt[data-anker="ln"] .ln-bereich.an .ln-card-t{color:var(--nacht-elfenbein)}
.shell .ln-mgmt[data-anker="ln"] .ln-bereich.an .ln-bereich-unter{color:var(--nacht-dunst)}
.shell .ln-mgmt[data-anker="ln"] .ln-bereich.an .mod-bereich-ic{background:var(--nacht-gold);color:var(--akzent-tinte)}
.shell .ln-mgmt[data-anker="ln"] .ln-bereich-zahl{position:absolute;top:16px;right:16px;min-width:24px;height:24px;padding:0 8px;border-radius:999px;display:grid;place-items:center;background:var(--akzent);color:var(--akzent-tinte);font-size:var(--fs-3xs);font-weight:700;border:0;box-shadow:none}
/* ⑨ la bande d une Zentrale au-dessus d un module qui porte déjà sa propre scène
   (Mitteilungen, Material, LN, Unterkunft, Kraftstoff) : plus deux scènes l une
   sur l autre, la bande devient la rangée de pastilles de la Zentrale. */
.shell .zentrale[data-kompakt]{background:transparent;border:0;border-radius:0;padding:0;box-shadow:none;overflow:visible;gap:0}
.shell .zentrale[data-kompakt]::before{content:none;display:none}
.shell .zentrale[data-kompakt]>.zentrale-kopf{display:none}
.shell .zentrale[data-kompakt] .zentrale-glieder{display:flex;flex-wrap:wrap;gap:8px}
.shell .zentrale[data-kompakt] .zentrale-glied{grid-template-columns:28px auto;column-gap:8px;min-height:44px;padding:8px 16px 8px 8px;border-radius:999px;background:var(--flaeche);border:1px solid var(--linie);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 6%,transparent)}
.shell .zentrale[data-kompakt] .zentrale-glied:hover{border-color:color-mix(in srgb,var(--akzent) 50%,var(--linie));background:var(--flaeche-hoch)}
.shell .zentrale[data-kompakt] .zentrale-glied-ic{width:28px;height:28px;border-radius:999px;background:color-mix(in srgb,var(--akzent) 12%,var(--flaeche));color:var(--akzent-tx)}
.shell .zentrale[data-kompakt] .zentrale-glied-ic svg{width:16px;height:16px}
.shell .zentrale[data-kompakt] .zentrale-glied-t{color:var(--tinte);white-space:nowrap}
.shell .zentrale[data-kompakt] .zentrale-glied-u{display:none}
.shell .zentrale[data-kompakt] .zentrale-glied.an{background:var(--navy);border-color:var(--navy)}
.shell .zentrale[data-kompakt] .zentrale-glied.an .zentrale-glied-t{color:var(--nacht-elfenbein)}
.shell .zentrale[data-kompakt] .zentrale-glied.an .zentrale-glied-ic{background:var(--nacht-gold);color:var(--akzent-tinte)}
.shell .zentrale[data-kompakt] .zentrale-glied:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
/* ⑩ la tête de section : l icône au trait dans une tuile dorée, à la place de l emoji. */
.shell .sec-n:has(>.sec-ic),.maapp .sec-n:has(>.sec-ic){display:flex;align-items:center;padding:12px 4px 12px 16px}
.shell .sec-ic,.maapp .sec-ic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--akzent) 13%,var(--flaeche));color:var(--akzent-tx)}
.shell .sec-ic .linien-icon,.maapp .sec-ic .linien-icon{width:18px;height:18px}
/* ⑪ la tuile chiffrée : plus de liseré latéral sur une carte arrondie — le statut
   devient un court onglet en tête ; le pictogramme coloré se tait. */
.shell .kpi .ka{display:none}
.shell .kpi .kic{display:none}
.shell .ks-ansicht>button{display:inline-flex;align-items:center;justify-content:center;gap:8px}
.shell .ks-ansicht>button>.linien-icon{flex:none}
.linien-icon.warn-ic{display:inline-block;vertical-align:-3px;margin-right:6px;color:var(--st-gefahr)}
.linien-icon.zeile-ic{display:inline-block;vertical-align:-3px;margin-right:4px;color:var(--akzent-tx)}
.shell .warn-gross:has(>.warn-ic){display:block;text-align:left;line-height:1.6}
.shell .warn-gross:has(>.warn-ic)>.linkbtn{display:inline;padding:0;margin-left:8px;min-height:0}
/* ⑫ la barre du haut, plus douce (Inhaber : « au niveau du desktop ça doit être plus soft, plus premium ;
   au mobile c est surchargé ») : les boutons ronds perdent cadre et ombre, l icône au trait porte seule ;
   la cloche garde un voile d or quand elle sonne. Taille et place inchangées (cible 44 px au téléphone). */
.shell .mbt.mbt,.shell .nbell.nbell{background:transparent;border-color:transparent;box-shadow:none;color:var(--tinte)}
.shell .mbt.mbt:hover,.shell .nbell.nbell:hover{background:color-mix(in srgb,var(--tinte) 7%,transparent)}
.shell .mbt svg,.shell .nbell svg{color:currentColor}
.shell .nbell.nbell.has{background:transparent;border-color:transparent;color:var(--akzent-tx)}
.shell .mbt:focus-visible,.shell .nbell:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
@media (max-width:640px){
  ${KOPF}{padding:24px 20px;border-radius:20px}
  ${kopf("::before")}{right:-152px;top:-160px}
  .shell .mod-kopf-titel,.shell .ln-kopf-titel,.shell .zentrale-titel{font-size:var(--fs-3xl)}
  .shell .mod-kopf-satz,.shell .ln-kopf-satz,.shell .zentrale-satz{font-size:var(--fs-sm)}
  .shell .mod-kopf-rechts,.shell .ln-kopf-rechts{width:100%;display:grid;grid-template-columns:88px minmax(0,1fr);gap:16px;align-items:center}
  .shell .mod-kopf-ring,.shell .ln-kopf-ring{width:88px;height:88px}
  .shell .mod-kopf-ring b,.shell .ln-kopf-ring b{font-size:var(--fs-2xl)}
  .shell .mod-kopf-ring span,.shell .ln-kopf-ring span{max-width:64px;letter-spacing:.06em}
  .shell .mod-kopf-aktionen,.shell .ln-kopf-aktionen{min-width:0}
  .shell .mod-kopf-aktionen>button,.shell .ln-kopf-aktionen>button{width:100%;padding:0 16px;white-space:normal;text-align:center}
  .shell .zentrale{gap:16px}
  .shell .zentrale-ic{width:44px;height:44px;flex-basis:44px;border-radius:12px}
  .shell .zentrale-glieder{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;margin:0 -20px;padding:0 20px 4px;scrollbar-width:none}
  .shell .zentrale-glied{flex:0 0 auto;grid-template-columns:28px auto;column-gap:8px;min-height:44px;padding:8px 14px 8px 8px;border-radius:999px;scroll-snap-align:start}
  .shell .zentrale-glied-ic{width:28px;height:28px;border-radius:999px}
  .shell .zentrale-glied-ic svg{width:16px;height:16px}
  .shell .zentrale-glied-t{white-space:nowrap}
  .shell .zentrale-glied-u{display:none}
  .shell .mod-bereiche,.shell .ln-bereiche{grid-template-columns:1fr;gap:8px}
  .shell .mod-bereich,.shell .ln-bereich{grid-template-columns:36px minmax(0,1fr);column-gap:12px;align-items:center;min-height:64px;padding:12px 48px 12px 12px;border-radius:14px}
  .shell .mod-bereich-ic{width:36px;height:36px;border-radius:10px}
  .shell .mod-bereich-zahl,.shell .ln-bereich-zahl{top:50%;margin-top:-12px}
  .shell .mod-bereich .ln-card-t,.shell .ln-bereich .ln-card-t{font-size:var(--fs-sm)}
  .shell .mod-bereich-unter,.shell .ln-bereich-unter{-webkit-line-clamp:1}
  .shell .ukb-anfragen{padding:16px;border-radius:16px}
  .shell .ukb-anfrage-gruppe{padding:12px}
  .shell .ukb-anfrage{grid-template-columns:44px minmax(0,1fr);grid-template-areas:"kw name" "kw unter" "kw chip";row-gap:4px}
  .shell .ukb-anfrage .ukb-kw{width:44px}
  .shell .ukb-anfrage .wchip{justify-self:start}
  .shell .zentrale[data-kompakt] .zentrale-glieder{flex-wrap:nowrap;margin:0;padding:0 0 4px}
  .shell .sec-n:has(>.sec-ic){padding:10px 2px 10px 12px}
  .shell .zentrale:not([data-kompakt]){padding:16px;gap:12px;border-radius:18px}
  .shell .zentrale:not([data-kompakt])::before{display:none}
  .shell .zentrale .zentrale-ueber,.shell .zentrale .zentrale-satz{display:none}
  .shell .zentrale .zentrale-kopf{gap:12px}
  .shell .zentrale .zentrale-ic{width:36px;height:36px;flex-basis:36px;border-radius:10px}
  .shell .zentrale .zentrale-ic svg{width:18px;height:18px}
  .shell .zentrale .zentrale-titel{font-size:var(--fs-xl)}
  .shell .zentrale .zentrale-glieder{margin:0 -16px;padding:0 16px 2px}
  .shell .zentrale .zentrale-glied{min-height:44px}
  .shell .plan-toolbar:has(>.conf-pill){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch}
  .shell .plan-toolbar:has(>.conf-pill)>:is(.btn-dark,.conf-pill,.addweek,.fsearch-bar){grid-column:1/-1;max-width:100%}
  .shell .plan-toolbar:has(>.conf-pill)>:is(.btn-dark,.btn-ghost){width:auto;min-height:48px;margin:0;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;white-space:normal;line-height:1.25;border-radius:14px}
  .shell .plan-toolbar:has(>.conf-pill)>.btn-ghost{font-size:var(--fs-sm);padding:6px 12px;background:var(--flaeche);border:1px solid var(--linie);box-shadow:none}
  .shell .plan-toolbar:has(>.conf-pill)>.conf-pill{min-height:48px;margin:0;display:flex;align-items:center;justify-content:center;border-radius:14px;box-shadow:none}
  .shell .plan-toolbar:has(>.conf-pill)>.addweek{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:0}
  .shell .plan-toolbar:has(>.conf-pill)>.addweek>:where(.datum-feld,.btn-ghost){min-height:48px;height:auto;margin:0;border-radius:14px;align-self:stretch}
  .shell .fsearch-fbtn{display:inline-flex;flex-direction:row;align-items:center;gap:6px}
}
/* KOMM 08.11 : les onglets de Team (Chats · Mitteilungen) SOUS les cartes du Ressort (B1, C.rel-css) :
   la bande est une rangée flex ; avec des onglets, elle passe à la ligne et la barre prend toute la largeur.
   Jetons seuls ; un libellé = une ligne (aucun mot coupé, clause 270 ③) ; jamais de défilement de page (banc 320 px). */
.shell .zentrale:has(>.zentrale-team){flex-wrap:wrap}
.shell .zentrale .zentrale-team{position:relative;flex:1 0 100%;width:100%;display:flex;flex-wrap:wrap;gap:8px;margin-top:0;padding-top:14px;border-top:1px solid color-mix(in srgb,var(--nacht-gold) 24%,transparent);min-width:0}
.shell .zentrale .zentrale-team-reiter{flex:0 0 auto;min-height:44px;padding:8px 18px;border-radius:999px;border:1px solid color-mix(in srgb,var(--nacht-gold) 45%,transparent);background:transparent;color:var(--nacht-elfenbein);font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;overflow-wrap:normal;word-break:keep-all;hyphens:none;max-width:100%;line-height:1.25}
.shell .zentrale .zentrale-team-reiter:hover{background:color-mix(in srgb,var(--nacht-gold) 14%,transparent)}
.shell .zentrale .zentrale-team-reiter:focus-visible{outline:2px solid var(--nacht-gold);outline-offset:2px}
.shell .zentrale .zentrale-team-reiter.an{background:var(--nacht-gold);border-color:var(--nacht-gold);color:var(--akzent-tinte);cursor:default}
@media (max-width:480px){.shell .zentrale .zentrale-team{gap:6px;padding-top:10px}.shell .zentrale .zentrale-team-reiter{flex:1 1 0;padding:8px 12px;text-align:center}}
`;
