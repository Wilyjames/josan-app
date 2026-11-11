// ============================================================
//  BA-07 F7 · BANC .rouge (12.11.2026, M1.ba-07) — BLOQUANT TERRAIN (chiffre
//  faux, Geschäftsführung) : LE COCKPIT DIT « GRÜN 100 % » SUR UN LOHN QUE LA
//  PAIE TIENT POUR PROVISOIRE.
//
//  Joué au banc local (build + monde PGlite), profil chefin, Controlling ›
//  Rentabilität, période Monat (novembre 2026) :
//    Karlsruhe Gbf  Erlös 3.944,05 €  Lohn 0,00 €  Marge 100 %  « Grün »,
//    aucune alarme ; détail « Lohn · vorläufig 0,00 € », Datenqualität 70 %.
//  Le même monde, profil lohn, Lohn-Monat novembre : « Schichten nicht
//  bestätigt — Lohn vorläufig » Dorian 7× 54:00, Fabian 5× 37:30, Milan 5×
//  37:30 — 17 Schichten à Karlsruhe. Quand le MA confirme UNE Schicht (16.11),
//  le Lohn du mois passe à 146,25 € : le 0 € n'était pas un coût, c'était une
//  porte fermée.
//  CAUSE : deux juges de « bestätigt ». Le Lohn de la Statistik passe par la
//  porte de la paie (`lohnPforte.js` → `zaehltMit`, statusMap conf/conf2) ;
//  l'alarme « n Schichten nicht bestätigt — Lohn vorläufig » compte
//  `e.unbestaetigt` (`wirtschaft.js:1475`), posé par la porte TOR de
//  `src/lib/woche.js:899`, qui juge ces Schichten confirmées.
//  CORRECTION PROPOSÉE (wirtschaft.js, branche vivante a/rev-statistik-1111) :
//  `einsatzKennzahlenJeBaustelle({ einsaetze, periode, anker, lohnZaehlt })`
//  compte aussi comme non confirmée toute Schicht payable que la porte de la
//  paie refuse : `if (e.unbestaetigt || (lohnZaehlt && e.wirk && e.wirk.lohn && !lohnZaehlt(e))) …`
//  et WirtschaftCockpit lui passe le `lohnZaehlt` de buildGeld.
//  node src/modules/statistik/__tests__/ba07-05-lohn-vorlaeufig-ohne-warnung.rouge.mjs → code 1 aujourd'hui.
// ============================================================
import process from "node:process";
import { einsatzKennzahlenJeBaustelle } from "../wirtschaft.js";

const tag = new Date("2026-11-09T07:00:00");
const e = (id) => ({ id, baustelle: "Karlsruhe Gbf", date: tag, net: 450, wirk: { zaehlt: true, lohn: true }, unbestaetigt: false });
const einsaetze = [e("a"), e("b"), e("c")];
const lohnZaehlt = () => false;   // la paie : « nicht bestätigt » pour les trois
const r = einsatzKennzahlenJeBaustelle({ einsaetze, periode: "monat", anker: tag, lohnZaehlt });
const n = r.unbestaetigt["karlsruhe gbf"] || 0;
console.log(`Schichten que la paie refuse : 3 · comptées « nicht bestätigt — Lohn vorläufig » : ${n}`);
console.log(n === 3 ? "VERT" : "ROUGE : le cockpit tait un Lohn provisoire (Grün 100 %)");
process.exit(n === 3 ? 0 : 1);
