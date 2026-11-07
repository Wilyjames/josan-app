// Contre-relecture instrument T2 : la règle du mois clos contre les 5 cas T1 et contre CHAQUE message réel de src/.
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
const [, , spieler, racine] = process.argv;
const src = readFileSync(spieler, "utf8");
const bout = (re) => re.exec(src)[0].replace(/^export /, "");
const code = [bout(/const MOIS_CLOS = .*\n/), bout(/const MOIS_PAS_CLOS = .*\n/), bout(/export const refusDuMoisClos = .*\n/), bout(/export function refusSansPhrasePasst[\s\S]*?\n}\n/)].join("");
const f = new Function(code + "; return refusSansPhrasePasst;")();
const id = "2026-12-03|unterkunft|monat-zu|unterkunftRepository.freigeben";
const cas = [
  ["vrai mois clos", "Monat 2026-11 ist geschlossen — Freigabe nicht mehr möglich. Erst den Monatsabschluss öffnen.", true],
  ["vrai (abgeschlossen)", "Dieser Monat ist abgeschlossen", true],
  ["FAUX motif", "Ohne Grund wird nichts geschlossen", false],
  ["FAUX pas clos", "Monat ist nicht geschlossen", false],
  ["FAUX objet", "Vorgang bereits abgeschlossen", false],
];
let ko = 0;
for (const [n, m, att] of cas) { const r = f(id, m); ko += r !== att; console.log(r === att ? "OK " : "KO ", n, "=>", r); }
// tous les messages throw new Error(...) de src qui disent (ab)geschlossen
const lignes = execSync(`grep -rhoE 'throw new Error\\([^;]*(geschlossen|abgeschlossen)[^;]*' ${racine}/src --include=*.js || true`).toString().split("\n").filter(Boolean);
const uniq = [...new Set(lignes.map((l) => l.replace(/\$\{[^}]*\}/g, "X")))];
console.log(`--- ${uniq.length} messages réels :`);
for (const m of uniq) console.log(f(id, m) ? "ACCEPTÉ" : "refusé ", m.slice(16, 130));
process.exitCode = ko ? 1 : 0;
