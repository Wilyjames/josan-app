// Sonde C.rel-m4 · instrument d8090f6c9 : refusSansPhrasePasst sur un geste |monat-zu|
import { readFileSync } from "node:fs";
// spieler.mjs importe du .jsx : on extrait la fonction pure, texte exact de la tête.
const src = readFileSync(process.argv[2], "utf8");
const corps = /export function refusSansPhrasePasst[\s\S]*?\n}\n/.exec(src)[0].replace("export ", "");
const refusSansPhrasePasst = new Function(corps + "; return refusSansPhrasePasst;")();
const id = '2026-12-03|unterkunft|monat-zu|unterkunftRepository.freigeben';
const cas = [
 ['vrai mois clos', 'Monat 2026-11 ist geschlossen — Freigabe nicht mehr möglich. Erst den Monatsabschluss öffnen.', true],
 ['vrai mois clos (abgeschlossen)', 'Dieser Monat ist abgeschlossen', true],
 ['FAUX : refus de motif', 'Ohne Grund wird nichts geschlossen', false],
 ['FAUX : mois PAS clos', 'Monat ist nicht geschlossen', false],
 ['FAUX : objet déjà clos', 'Vorgang bereits abgeschlossen', false],
];
let ko = 0;
for (const [n, m, att] of cas) { const r = refusSansPhrasePasst(id, m); ko += r !== att; console.log(r === att ? 'OK ' : 'KO ', n, '=>', r); }
process.exitCode = ko ? 1 : 0;
