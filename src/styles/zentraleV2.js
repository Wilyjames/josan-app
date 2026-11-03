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
//   ⑤ les cartes des Bereiche : grands numéros d'or fins, carte active
//     cerclée d'or, compteur en pastille d'or ;
//   ⑥ téléphone : tout se range, rien ne coupe un mot en plein cadre.
//  Jetons seuls, aucun dégradé écrit ici (--navy est le jeton de la maison),
//  aucune position fixe/collante, aucun z-index, aucun transform : la barre
//  bleue reste au-dessus de tout (banc ln-navigation-bleibt-fest).
// ============================================================
const KOPF = '.shell .mod-kopf,.shell .ln-mgmt[data-anker="ln"]>.ln-kopf,.shell .zentrale';
const kopf = (s) => KOPF.split(",").map((k) => k + s).join(",");

export const ZENTRALE_V2_CSS = `
${KOPF}{position:relative;overflow:hidden;background:var(--navy);color:var(--nacht-elfenbein);border:1px solid color-mix(in srgb,var(--nacht-gold) 32%,transparent);border-radius:26px;padding:30px 34px;box-shadow:0 1px 0 color-mix(in srgb,var(--nacht-gold) 22%,transparent) inset,0 28px 56px -34px color-mix(in srgb,var(--nacht-gold) 45%,transparent)}
${kopf("::before")}{content:"";position:absolute;right:-90px;top:-130px;width:300px;height:300px;border-radius:50%;border:1px solid color-mix(in srgb,var(--nacht-gold) 22%,transparent);box-shadow:0 0 0 46px color-mix(in srgb,var(--nacht-gold) 4%,transparent),0 0 0 47px color-mix(in srgb,var(--nacht-gold) 14%,transparent);pointer-events:none}
${kopf("::after")}{content:"";position:absolute;left:34px;right:auto;bottom:0;width:64px;height:3px;border-radius:3px 3px 0 0;background:var(--nacht-gold);opacity:1}
.shell .mod-kopf>*,.shell .ln-kopf>*,.shell .zentrale>*{position:relative}
.shell .mod-kopf-ueber,.shell .ln-kopf-ueber,.shell .zentrale-ueber{color:var(--nacht-gold);letter-spacing:.22em;font-weight:700;font-size:var(--fs-3xs)}
.shell .mod-kopf-titel,.shell .ln-kopf-titel,.shell .zentrale-titel{color:var(--nacht-elfenbein);font-size:var(--fs-4xl);font-weight:700;letter-spacing:-.028em;line-height:1.05;overflow-wrap:anywhere;hyphens:auto}
.shell .mod-kopf-satz,.shell .ln-kopf-satz,.shell .zentrale-satz{color:var(--nacht-dunst);font-size:var(--fs-md);line-height:1.5;overflow-wrap:anywhere}
.shell .mod-kopf-ring,.shell .ln-kopf-ring{width:108px;height:108px;padding:10px;background:color-mix(in srgb,var(--nacht-elfenbein) 4%,transparent);border:2px solid var(--nacht-gold);box-shadow:0 0 0 8px color-mix(in srgb,var(--nacht-gold) 9%,transparent),0 0 32px -4px color-mix(in srgb,var(--nacht-gold) 40%,transparent) inset}
.shell .mod-kopf-ring b,.shell .ln-kopf-ring b{color:var(--nacht-elfenbein);font-size:var(--fs-3xl);font-weight:300;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.shell .ln-kopf-ring b small{color:var(--nacht-gold)}
.shell .mod-kopf-ring span,.shell .ln-kopf-ring span{color:var(--nacht-gold);font-size:var(--fs-3xs);letter-spacing:.12em;text-transform:uppercase;text-align:center;max-width:82px;line-height:1.2;margin-top:5px;overflow-wrap:anywhere;hyphens:auto}
.shell .mod-kopf-aktionen>button,.shell .ln-kopf-aktionen>button{border-radius:999px;padding:12px 22px;font-weight:650;font-size:var(--fs-sm);letter-spacing:.005em;box-shadow:none;transition:background-color .2s,border-color .2s,color .2s,box-shadow .2s}
.shell .mod-kopf-aktionen>button:first-child,.shell .ln-kopf-aktionen>button:first-child{background:var(--nacht-gold);border:1px solid var(--nacht-gold);color:var(--akzent-tinte);box-shadow:0 12px 26px -14px color-mix(in srgb,var(--nacht-gold) 80%,transparent)}
.shell .mod-kopf-aktionen>button:first-child:hover,.shell .ln-kopf-aktionen>button:first-child:hover{background:var(--nacht-creme);border-color:var(--nacht-creme)}
.shell .mod-kopf-aktionen>button:not(:first-child),.shell .ln-kopf-aktionen>button:not(:first-child){background:color-mix(in srgb,var(--nacht-elfenbein) 7%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 45%,transparent);color:var(--nacht-elfenbein)}
.shell .mod-kopf-aktionen>button:not(:first-child):hover,.shell .ln-kopf-aktionen>button:not(:first-child):hover{background:color-mix(in srgb,var(--nacht-gold) 16%,transparent);border-color:var(--nacht-gold)}
.shell .mod-kopf-aktionen>button:focus-visible,.shell .ln-kopf-aktionen>button:focus-visible{outline:2px solid var(--nacht-creme);outline-offset:3px}
.shell .zentrale-ic{width:58px;height:58px;flex:0 0 58px;border-radius:18px;background:color-mix(in srgb,var(--nacht-elfenbein) 6%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 38%,transparent);font-size:var(--fs-2xl)}
.shell .zentrale{gap:20px}
.shell .zentrale-glieder{gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr))}
.shell .zentrale-glied{background:color-mix(in srgb,var(--nacht-elfenbein) 5%,transparent);border:1px solid color-mix(in srgb,var(--nacht-gold) 20%,transparent);border-radius:16px;padding:14px 16px 15px;gap:4px;color:var(--nacht-elfenbein);box-shadow:none}
.shell .zentrale-glied:hover{background:color-mix(in srgb,var(--nacht-elfenbein) 9%,transparent);border-color:color-mix(in srgb,var(--nacht-gold) 55%,transparent);box-shadow:0 14px 30px -22px color-mix(in srgb,var(--nacht-gold) 70%,transparent)}
.shell .zentrale-glied:focus-visible{outline:2px solid var(--nacht-creme);outline-offset:2px}
.shell .zentrale-glied.an{background:color-mix(in srgb,var(--nacht-gold) 17%,transparent);border-color:var(--nacht-gold)}
.shell .zentrale-glied::before{height:2px;background:transparent}
.shell .zentrale-glied.an::before{background:var(--nacht-gold)}
.shell .zentrale-glied-nr{color:var(--nacht-gold);font-size:var(--fs-xl);font-weight:300;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums}
.shell .zentrale-glied-t{color:var(--nacht-elfenbein);font-size:var(--fs-sm);font-weight:650;overflow-wrap:anywhere;hyphens:auto}
.shell .zentrale-glied-u{color:var(--nacht-dunst);font-size:var(--fs-xxs);line-height:1.4;overflow-wrap:anywhere}
.shell .mod-bereiche,.shell .ln-bereiche{gap:12px}
.shell .mod-bereich,.shell .ln-bereich{border-radius:20px;padding:18px 18px 16px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 9%,transparent);box-shadow:0 1px 0 color-mix(in srgb,var(--tinte) 4%,transparent),0 18px 36px -30px color-mix(in srgb,var(--tinte) 45%,transparent);overflow:hidden;min-width:0;transition:border-color .2s,box-shadow .2s,background-color .2s}
.shell .mod-bereich:hover,.shell .ln-bereich:hover{border-color:color-mix(in srgb,var(--akzent) 50%,transparent);box-shadow:0 22px 40px -26px color-mix(in srgb,var(--akzent) 55%,transparent)}
.shell .mod-bereich.an,.shell .ln-bereich.an{background:color-mix(in srgb,var(--akzent) 7%,var(--flaeche));border-color:var(--akzent);box-shadow:0 0 0 1px var(--akzent),0 22px 44px -26px color-mix(in srgb,var(--akzent) 60%,transparent)}
.shell .mod-bereich-kopf,.shell .ln-bereich-kopf{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0}
.shell .mod-bereich .ln-card-tag,.shell .ln-bereich .ln-card-tag{font-size:var(--fs-2xl);font-weight:300;letter-spacing:-.03em;line-height:1;color:var(--tx-gold);font-variant-numeric:tabular-nums}
.shell .mod-bereich .ln-card-t,.shell .ln-bereich .ln-card-t{font-size:var(--fs-md);font-weight:650;letter-spacing:-.012em;color:var(--tinte);padding-right:30px;overflow-wrap:anywhere;hyphens:auto}
.shell .mod-bereich-zahl,.shell .ln-bereich-zahl{top:14px;right:14px;min-width:26px;height:26px;background:var(--akzent);color:var(--akzent-tinte);font-weight:700;border:0;box-shadow:0 6px 14px -8px color-mix(in srgb,var(--akzent) 90%,transparent)}
.shell .mod-bereich-unter,.shell .ln-bereich-unter{font-size:var(--fs-xs);line-height:1.5;color:var(--tx-body);overflow-wrap:anywhere}
.shell .mod-bereich-reiter,.shell .ln-bereich-reiter{font-size:var(--fs-3xs);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-gold);opacity:1;overflow-wrap:anywhere}
@media (max-width:640px){
  ${KOPF}{padding:22px 20px 24px;border-radius:22px}
  ${kopf("::before")}{right:-140px;top:-150px}
  ${kopf("::after")}{left:20px}
  .shell .mod-kopf-titel,.shell .ln-kopf-titel,.shell .zentrale-titel{font-size:var(--fs-3xl)}
  .shell .mod-kopf-rechts,.shell .ln-kopf-rechts{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center}
  .shell .mod-kopf-ring,.shell .ln-kopf-ring{width:88px;height:88px;padding:8px}
  .shell .mod-kopf-ring b,.shell .ln-kopf-ring b{font-size:var(--fs-2xl)}
  .shell .mod-kopf-ring span,.shell .ln-kopf-ring span{max-width:66px;letter-spacing:.08em}
  .shell .mod-kopf-aktionen,.shell .ln-kopf-aktionen{min-width:0}
  .shell .mod-kopf-aktionen>button,.shell .ln-kopf-aktionen>button{width:100%;white-space:normal;padding:11px 16px;text-align:center}
  .shell .zentrale-ic{width:46px;height:46px;flex-basis:46px;border-radius:14px}
  .shell .zentrale-glieder{grid-template-columns:repeat(2,minmax(0,1fr))}
  .shell .mod-bereiche,.shell .ln-bereiche{grid-template-columns:repeat(2,minmax(0,1fr))}
  .shell .mod-bereich,.shell .ln-bereich{padding:14px 14px 13px;border-radius:16px}
  .shell .mod-bereich .ln-card-tag,.shell .ln-bereich .ln-card-tag{font-size:var(--fs-xl)}
  .shell .mod-bereich .ln-card-t,.shell .ln-bereich .ln-card-t{font-size:var(--fs-sm);padding-right:26px}
}
`;
