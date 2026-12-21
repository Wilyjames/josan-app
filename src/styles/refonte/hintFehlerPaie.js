// M9 (30.11.2026) — LE MESSAGE D'ERREUR (.hint.rot) RESTE UN MESSAGE D'ERREUR SOUS TROIS RACINES DE controlling.js:52
// (la note de bas de carte `R .hint{background:var(--grund);border:1px solid var(--linie-weich);color:var(--tx-muted)}`,
// sans exclure .rot). Feuille sœur de hintFehlerVerwaltung.js, même règle : les déclarations voulues, EXACTEMENT, sous chaque
// racine qui les écrasait, avec une spécificité STRICTEMENT supérieure à la règle fautive, `border:0` avant la barre gauche
// (la règle fautive pose un cadre). Branchée dans REFONTE_CSS après controlling.js et lohn.js, avant le bloc tactile.
//   ① Finanzen      `.co-finanzen .hint` (0,2,0) : le ZahlFeld « Szenario Kraftstoffpreis » (App.jsx:17628) perdait, en clair,
//                   fond, couleur et barre (en sombre, `[data-theme=dark] .hint.rot` (0,3,0) gardait les couleurs, pas le cadre).
//   ② Pilotage      `div.kf-lt.stk.stk[data-rf-pilotage] .hint` (0,5,1) (marque : WirtschaftCockpit.jsx:70) : les sept ZahlFeld
//                   de WirtschaftCockpit.jsx:469/472/486/840/843/846/885, en clair ET en sombre.
//   ①② reçoivent l'erreur de la maison, styles.js:5321-5322.
//   ③ Lohn · Konditionen  `.kf-lt.stk.stk.stk.stk[data-rf-form] .hint` (0,7,0) : la marque data-rf-form se pose AUSSI sur la
//                   racine de KonditionenTab (LohnBereich.jsx:2218, son .st-form de :2340 n'a pas de style), sous .rf-lohn-auto :
//                   les neuf ZahlFeld de LohnBereich.jsx:2235/2472/2534/2538/2574/2577 et ZuschlagSaetze.jsx:72/83/88 y
//                   prenaient la note, clair et sombre. Sous le Lohn, l'erreur voulue est celle de refonte/lohn.js:69 (planches
//                   58-61 : fond --st-gefahr-fl, --st-gefahr, sans cadre, rayon 12) : ses déclarations, EXACTEMENT, sous
//                   @media screen comme lohn.js. Les sortl / kinv et le Kostenmodell de la Statistik n'ont aucune .hint.rot
//                   réelle : ils ne sont pas visés (banc hint-fehler-paie-chromium, ④).
// Aucun calcul, aucun texte, aucune ancre : de l'aspect seulement. Les notes (.hint seule) ne sont pas visées.
import { C } from "../tokens.js";

const MAISON = [
  ".shell .co-finanzen",                          // + .hint.rot = (0,4,0) > (0,2,0) de controlling.js:52 ; sombre (0,5,0)
  ".shell div.kf-lt.stk.stk[data-rf-pilotage]",   // + .hint.rot = (0,7,1) > (0,5,1) de controlling.js:52 ; sombre (0,8,1)
];
export const RACINES_PAIE_MAISON = MAISON;
export const RACINE_PAIE_LOHN = ".rf-lohn-auto .kf-lt.stk.stk.stk.stk[data-rf-form]";   // + .hint.rot = (0,9,0) > (0,7,0) ; sombre (0,10,0)

export const REFONTE_HINT_FEHLER_PAIE_CSS = `
/* ---- REFONTE · .hint.rot sous Finanzen, Pilotage et Lohn-Konditionen : l'erreur, pas la note de controlling.js:52 ---- */
${MAISON.map((r) => `${r} .hint.rot`).join(",")}{border:0;background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600}
${MAISON.map((r) => `[data-theme=dark] ${r} .hint.rot`).join(",")}{background:#2E1616;color:#E39A96;border-left-color:#E39A96}
@media screen{
${RACINE_PAIE_LOHN} .hint.rot,[data-theme=dark] ${RACINE_PAIE_LOHN} .hint.rot{background:var(--st-gefahr-fl);color:var(--st-gefahr);border:0;border-radius:12px;font-size:12.5px;font-weight:600}
}
`;
