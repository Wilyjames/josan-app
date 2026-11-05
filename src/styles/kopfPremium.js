// ============================================================
//  05.11.2026 · LES MODULKOEPFE, TROISIEME MAIN — « éclatant ».
//  Inhaber, sur le Kopf du Ressort Koordination (ZentraleBand : « Ressort ·
//  7 Module », le titre, les pastilles) : « trop plat, poussez au maximum,
//  mais élégant et lisible ». Réponse, pour TOUS les Koepfe — la bande
//  d une Zentrale (.zentrale), le ModulKopf (.mod-kopf : Material,
//  Mitteilungen, Kraftstoff, Unterkunft, Projekte, Fahrgemeinschaften),
//  le LnKopf (.ln-kopf) et les cartes des Bereiche (.mod-bereich) :
//   ① la scène bleu nuit gagne de la profondeur : arête d or en haut
//     (lumière rasante), ombre portée en trois couches, halo d or diffus ;
//   ② un RAIL d or (le jeton --gold, dégradé de la maison) pose l accent
//     au sommet, côté titre — court, centré sur l œil, pas un liseré ;
//   ③ le soleil en fond (un seul pseudo-élément, sans z-index) devient
//     trois anneaux concentriques et un cœur lumineux ;
//   ④ la typographie : l Überzeile précédée d un trait d or, espacée,
//     chiffres tabulaires ; le titre plus grand, équilibré, avec une
//     lueur d or à peine visible ; la phrase en dunst, 64ch ;
//   ⑤ la tuile d icône du Ressort devient une gemme : verre doré, anneau,
//     reflet ; les pastilles des modules : verre, reflet, survol doré ;
//     le module ouvert porte l or plein (--gold) et rayonne ;
//   ⑥ le cercle de la Kennzahl rayonne (double anneau, lueur interne) ;
//     le premier geste prend l or plein, les autres le verre cerclé d or ;
//   ⑦ téléphone : l Überzeile revient (courte), le soleil se réduit, rien
//     ne déborde ; mouvement réduit respecté.
//  Feuille posée EN TÊTE de BREITE_FEIN_CSS (dernière de la chaîne) : à
//  spécificité égale elle passe sur zentraleV2.js. Jetons seuls : aucune
//  couleur en dur, aucun dégradé écrit, aucun !important, tailles de
//  police par var(--fs-*), ni sticky/fixed, ni z-index, ni transform, ni
//  filter ; jamais .side ni .mainbar.
// ============================================================

const SZENE = '.shell .mod-kopf,.shell .ln-mgmt[data-anker="ln"]>.ln-kopf,.shell .zentrale:not([data-kompakt])';
const szene = (s) => SZENE.split(",").map((k) => k + s).join(",");
const GOLD = (p) => `color-mix(in srgb,var(--nacht-gold) ${p}%,transparent)`;
const ELF = (p) => `color-mix(in srgb,var(--nacht-elfenbein) ${p}%,transparent)`;
const TIEF = (p) => `color-mix(in srgb,var(--akzent-tinte) ${p}%,transparent)`;

/** Les sélecteurs des Koepfe que cette feuille habille. */
export const KOPF_PREMIUM_SZENEN = Object.freeze(SZENE.split(","));

export const KOPF_PREMIUM_CSS = `
/* ---- 05.11 · MODULKOEPFE ECLATANTS ---- */
/* ① la scene */
${SZENE}{border:1px solid ${GOLD(34)};border-radius:var(--sp-5);box-shadow:inset 0 1px 0 ${GOLD(42)},inset 0 -1px 0 ${TIEF(30)},inset 0 0 0 1px ${ELF(3)},0 1px 2px ${TIEF(10)},0 18px 36px -24px ${TIEF(45)},0 36px 72px -40px ${GOLD(55)}}
${szene(" .mod-kopf-text")},${szene(" .ln-kopf-text")}{gap:var(--sp-2)}
/* ② le rail d or au sommet */
${szene("::after")}{content:"";display:block;position:absolute;top:0;left:var(--sp-6);width:min(168px,36%);height:3px;border-radius:0 0 var(--r-voll) var(--r-voll);background:var(--gold);opacity:1;box-shadow:0 0 18px 1px ${GOLD(60)},0 0 4px ${GOLD(80)};pointer-events:none}
/* ③ le soleil en fond */
${szene("::before")}{content:"";display:block;position:absolute;right:-112px;top:-152px;width:336px;height:336px;border-radius:50%;border:1px solid ${GOLD(24)};background:${GOLD(4)};box-shadow:inset 0 0 72px ${GOLD(16)},0 0 0 40px ${GOLD(3)},0 0 0 41px ${GOLD(13)},0 0 0 96px ${GOLD(2)},0 0 0 97px ${GOLD(8)},0 0 120px 40px ${GOLD(7)};pointer-events:none}
/* ④ la typographie */
.shell .mod-kopf .mod-kopf-ueber,.shell .ln-kopf .ln-kopf-ueber,.shell .zentrale .zentrale-ueber{display:inline-flex;align-items:center;gap:var(--sp-3);color:var(--nacht-gold);font-size:var(--fs-3xs);font-weight:700;letter-spacing:.24em;text-transform:uppercase;font-variant-numeric:tabular-nums lining-nums;line-height:1.2}
.shell .mod-kopf .mod-kopf-ueber::before,.shell .ln-kopf .ln-kopf-ueber::before,.shell .zentrale .zentrale-ueber::before{content:"";flex:0 0 auto;width:28px;height:1px;background:currentColor;box-shadow:0 0 8px ${GOLD(70)}}
.shell .mod-kopf .mod-kopf-titel,.shell .ln-kopf .ln-kopf-titel,.shell .zentrale .zentrale-titel{margin:0;color:var(--nacht-elfenbein);font-size:var(--fs-5xl);font-weight:750;letter-spacing:-.03em;line-height:1.08;text-wrap:balance;overflow-wrap:break-word;text-shadow:0 0 28px ${GOLD(28)},0 1px 0 ${TIEF(30)}}
.shell .mod-kopf .mod-kopf-satz,.shell .ln-kopf .ln-kopf-satz,.shell .zentrale .zentrale-satz{margin:0;color:var(--nacht-dunst);font-size:var(--fs-md);line-height:var(--lh-text);max-width:64ch;text-wrap:pretty;font-variant-numeric:tabular-nums}
/* ⑤ la gemme du Ressort */
.shell .zentrale:not([data-kompakt]) .zentrale-kopf{gap:var(--sp-5);align-items:center}
.shell .zentrale:not([data-kompakt]) .zentrale-text{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.shell .zentrale:not([data-kompakt]) .zentrale-ic{width:68px;height:68px;flex:0 0 68px;border-radius:var(--r-l);display:grid;place-items:center;color:var(--nacht-gold);background:${GOLD(12)};border:1px solid ${GOLD(55)};box-shadow:inset 0 1px 0 ${ELF(22)},inset 0 0 20px ${GOLD(18)},0 0 0 6px ${GOLD(6)},0 0 0 7px ${GOLD(14)},0 14px 32px -14px ${GOLD(65)}}
.shell .zentrale:not([data-kompakt]) .zentrale-ic svg{width:28px;height:28px}
/* les pastilles des modules */
.shell .zentrale:not([data-kompakt]) .zentrale-glieder{gap:var(--sp-2) var(--sp-3);padding-top:var(--sp-5);border-top:1px solid ${GOLD(16)}}
.shell .zentrale:not([data-kompakt]) .zentrale-glied{min-height:68px;border-radius:var(--r-m);background:${ELF(5)};border:1px solid ${GOLD(20)};box-shadow:inset 0 1px 0 ${ELF(7)};transition:background-color .22s ease,border-color .22s ease,box-shadow .22s ease}
.shell .zentrale:not([data-kompakt]) .zentrale-glied:hover{background:${GOLD(10)};border-color:${GOLD(60)};box-shadow:inset 0 1px 0 ${ELF(10)},0 0 0 1px ${GOLD(18)},0 14px 30px -18px ${GOLD(70)}}
.shell .zentrale:not([data-kompakt]) .zentrale-glied-ic{width:38px;height:38px;border-radius:var(--r-s);background:${GOLD(10)};border:1px solid ${GOLD(24)};color:var(--nacht-gold);box-sizing:border-box}
.shell .zentrale:not([data-kompakt]) .zentrale-glied-t{letter-spacing:-.005em}
.shell .zentrale:not([data-kompakt]) .zentrale-glied.an{background:var(--gold);border-color:${GOLD(90)};box-shadow:inset 0 1px 0 ${ELF(55)},inset 0 -1px 0 ${TIEF(18)},0 0 0 4px ${GOLD(14)},0 18px 36px -16px ${GOLD(80)}}
.shell .zentrale:not([data-kompakt]) .zentrale-glied.an .zentrale-glied-ic{background:${ELF(30)};border-color:${ELF(40)};color:var(--akzent-tinte)}
.shell .zentrale .zentrale-glied:focus-visible{outline:2px solid var(--nacht-creme);outline-offset:3px}
/* la rangee compacte (au-dessus d un module qui porte sa propre scene) */
.shell .zentrale[data-kompakt] .zentrale-glied{transition:background-color .2s ease,border-color .2s ease,box-shadow .2s ease}
.shell .zentrale[data-kompakt] .zentrale-glied:hover{border-color:color-mix(in srgb,var(--nacht-gold) 60%,var(--linie));box-shadow:0 8px 20px -14px ${GOLD(70)}}
.shell .zentrale[data-kompakt] .zentrale-glied.an{background:var(--navy);border-color:${GOLD(55)};box-shadow:inset 0 1px 0 ${GOLD(35)},0 0 0 3px ${GOLD(12)},0 10px 24px -14px ${GOLD(70)}}
/* ⑥ le cercle de la Kennzahl et les gestes */
.shell .mod-kopf .mod-kopf-ring,.shell .ln-kopf .ln-kopf-ring{width:112px;height:112px;border:2px solid var(--nacht-gold);background:${GOLD(7)};box-shadow:inset 0 0 28px ${GOLD(22)},inset 0 1px 0 ${ELF(18)},0 0 0 7px ${GOLD(7)},0 0 0 8px ${GOLD(22)},0 0 44px -6px ${GOLD(50)}}
.shell .mod-kopf .mod-kopf-ring b,.shell .ln-kopf .ln-kopf-ring b{font-size:var(--fs-4xl);font-weight:300;letter-spacing:-.03em;font-variant-numeric:tabular-nums lining-nums;text-shadow:0 0 18px ${GOLD(45)}}
.shell .mod-kopf .mod-kopf-ring span,.shell .ln-kopf .ln-kopf-ring span{letter-spacing:.14em;font-weight:700}
.shell .mod-kopf .mod-kopf-aktionen>button,.shell .ln-kopf .ln-kopf-aktionen>button{transition:background-color .22s ease,border-color .22s ease,color .22s ease,box-shadow .22s ease}
.shell .mod-kopf .mod-kopf-aktionen>button:first-child,.shell .ln-kopf .ln-kopf-aktionen>button:first-child{background:var(--gold);border-color:${GOLD(90)};color:var(--akzent-tinte);box-shadow:inset 0 1px 0 ${ELF(50)},0 0 0 3px ${GOLD(12)},0 14px 28px -14px ${GOLD(85)}}
.shell .mod-kopf .mod-kopf-aktionen>button:first-child:hover,.shell .ln-kopf .ln-kopf-aktionen>button:first-child:hover{background:var(--nacht-creme);border-color:var(--nacht-creme);box-shadow:inset 0 1px 0 ${ELF(60)},0 0 0 4px ${GOLD(20)},0 16px 32px -14px ${GOLD(90)}}
.shell .mod-kopf .mod-kopf-aktionen>button:not(:first-child),.shell .ln-kopf .ln-kopf-aktionen>button:not(:first-child){background:${ELF(5)};border:1px solid ${GOLD(42)};color:var(--nacht-elfenbein);box-shadow:inset 0 1px 0 ${ELF(8)}}
.shell .mod-kopf .mod-kopf-aktionen>button:not(:first-child):hover,.shell .ln-kopf .ln-kopf-aktionen>button:not(:first-child):hover{background:${GOLD(14)};border-color:var(--nacht-gold);box-shadow:inset 0 1px 0 ${ELF(10)},0 10px 24px -16px ${GOLD(80)}}
/* les cartes des Bereiche, sous le Kopf */
.shell .mod-bereich,.shell .ln-bereich{transition:background-color .22s ease,border-color .22s ease,box-shadow .22s ease;box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),inset 0 1px 0 ${ELF(4)}}
.shell .mod-bereich:hover,.shell .ln-bereich:hover{border-color:color-mix(in srgb,var(--nacht-gold) 55%,transparent);box-shadow:0 0 0 3px ${GOLD(10)},0 14px 30px -20px ${GOLD(60)}}
.shell .mod-bereich .mod-bereich-ic{border:1px solid color-mix(in srgb,var(--akzent) 22%,transparent);box-sizing:border-box}
.shell .mod-bereich .mod-bereich-zahl,.shell .ln-bereich .ln-bereich-zahl{font-variant-numeric:tabular-nums;box-shadow:0 0 0 3px color-mix(in srgb,var(--akzent) 14%,transparent)}
.shell .mod-bereich.an,.shell .ln-bereich.an,.shell .ln-mgmt[data-anker="ln"] .ln-bereich.an{border-color:${GOLD(60)};box-shadow:inset 0 1px 0 ${GOLD(40)},0 0 0 4px ${GOLD(10)},0 20px 40px -22px ${GOLD(75)}}
.shell .mod-bereich.an .mod-bereich-ic,.shell .ln-bereich.an .mod-bereich-ic{background:var(--gold);border-color:${GOLD(90)};box-shadow:inset 0 1px 0 ${ELF(45)},0 0 16px -2px ${GOLD(60)}}
.shell .mod-bereich.an .mod-bereich-zahl,.shell .ln-bereich.an .ln-bereich-zahl{background:var(--gold);box-shadow:0 0 0 3px ${GOLD(20)},0 0 14px ${GOLD(50)}}
/* le sombre : la scene se detache du fond nuit par son halo */
[data-theme=dark] ${SZENE.split(",").join(",[data-theme=dark] ")}{border-color:${GOLD(42)};box-shadow:inset 0 1px 0 ${GOLD(48)},inset 0 0 0 1px ${ELF(4)},0 1px 2px ${TIEF(40)},0 24px 48px -28px ${TIEF(80)},0 0 0 1px ${GOLD(8)},0 30px 80px -36px ${GOLD(45)}}
/* ⑦ le telephone */
@media (max-width:640px){
  ${SZENE}{border-radius:var(--r-l)}
  ${szene("::after")}{left:var(--sp-5);width:min(120px,40%)}
  ${szene("::before")}{display:block;right:-150px;top:-170px;width:260px;height:260px;box-shadow:inset 0 0 48px ${GOLD(14)},0 0 0 28px ${GOLD(3)},0 0 0 29px ${GOLD(11)},0 0 80px 24px ${GOLD(6)}}
  .shell .mod-kopf .mod-kopf-titel,.shell .ln-kopf .ln-kopf-titel{font-size:var(--fs-4xl)}
  .shell .zentrale .zentrale-titel{font-size:var(--fs-3xl)}
  .shell .zentrale .zentrale-ueber{display:inline-flex;letter-spacing:.2em}
  .shell .mod-kopf .mod-kopf-ueber::before,.shell .ln-kopf .ln-kopf-ueber::before,.shell .zentrale .zentrale-ueber::before{width:18px}
  .shell .zentrale:not([data-kompakt]){padding:var(--sp-5) var(--sp-4) var(--sp-4)}
  .shell .zentrale:not([data-kompakt]) .zentrale-kopf{gap:var(--sp-3)}
  .shell .zentrale:not([data-kompakt]) .zentrale-text{gap:var(--sp-1)}
  .shell .zentrale:not([data-kompakt]) .zentrale-ic{width:48px;height:48px;flex-basis:48px;border-radius:var(--r-m);box-shadow:inset 0 1px 0 ${ELF(22)},inset 0 0 14px ${GOLD(18)},0 0 0 4px ${GOLD(6)},0 0 0 5px ${GOLD(14)},0 10px 24px -12px ${GOLD(65)}}
  .shell .zentrale:not([data-kompakt]) .zentrale-ic svg{width:22px;height:22px}
  .shell .zentrale:not([data-kompakt]) .zentrale-glieder{padding-top:var(--sp-4);gap:var(--sp-2)}
  .shell .zentrale:not([data-kompakt]) .zentrale-glied{min-height:44px;border-radius:var(--r-voll)}
  .shell .zentrale:not([data-kompakt]) .zentrale-glied-ic{width:30px;height:30px;border-radius:var(--r-voll)}
  .shell .zentrale:not([data-kompakt]) .zentrale-glied.an{box-shadow:inset 0 1px 0 ${ELF(55)},0 0 0 3px ${GOLD(14)},0 10px 22px -12px ${GOLD(80)}}
  .shell .mod-kopf .mod-kopf-ring,.shell .ln-kopf .ln-kopf-ring{width:92px;height:92px}
  .shell .mod-kopf .mod-kopf-ring b,.shell .ln-kopf .ln-kopf-ring b{font-size:var(--fs-3xl)}
}
@media (prefers-reduced-motion:reduce){
  .shell .zentrale .zentrale-glied,.shell .mod-bereich,.shell .ln-bereich,.shell .mod-kopf .mod-kopf-aktionen>button,.shell .ln-kopf .ln-kopf-aktionen>button{transition:none}
}
@media print{
  ${szene("::before")},${szene("::after")}{display:none}
  ${SZENE}{box-shadow:none}
}
`;
