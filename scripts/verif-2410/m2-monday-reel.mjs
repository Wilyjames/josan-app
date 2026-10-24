// ============================================================
//  MESURE M2 (lot verif-anforderungen-2410) — LE FORMAT REEL DE `monday`.
//
//  M1 montre que `schichtFreigegeben` (tete posee) decoupe `monday` en
//  tranche UTC. Reste a mesurer si la production stocke bien des INSTANTS
//  (auquel cas la tranche UTC tombe un DIMANCHE) ou des jours nus (auquel
//  cas le defaut serait theorique). Le script balaie les `monday` des
//  schnappschuss du depot — ce que les sauvegardes contiennent vraiment —
//  et compte ceux dont la tranche UTC n'est PAS le lundi de Berlin.
//
//  Il ne lit, ne compare, n'ecrit rien d'autre.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { berlinTag } from "../../src/lib/dates.js";

const DIR = "docs/AUTOPILOT/VT2609/LAUF-4";
const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

const gesehen = new Map();
for (const f of readdirSync(DIR).filter((x) => /^SCHNAPPSCHUSS-BANC-.*\.json$/.test(x))) {
  const txt = readFileSync(`${DIR}/${f}`, "utf8");
  for (const m of txt.matchAll(/"monday":"([^"]+)"/g)) {
    if (!gesehen.has(m[1])) gesehen.set(m[1], f);
  }
}

let instants = 0, nus = 0, verschoben = 0;
const beispiele = [];
for (const [v, f] of gesehen) {
  const utc = v.slice(0, 10);
  const berlin = berlinTag(v);
  const istInstant = v.includes("T");
  if (istInstant) instants += 1; else nus += 1;
  if (berlin && utc !== berlin) {
    verschoben += 1;
    if (beispiele.length < 4) {
      const tagName = WOCHENTAG[new Date(`${utc}T12:00:00Z`).getUTCDay()];
      beispiele.push(`  ${v}  -> tranche UTC ${utc} (${tagName})  | lundi de Berlin ${berlin}  [${f}]`);
    }
  }
}

console.log(`valeurs de monday distinctes trouvees : ${gesehen.size}`);
console.log(`  instants ISO (avec « T »)           : ${instants}`);
console.log(`  jours nus (« 2026-10-26 »)          : ${nus}`);
console.log(`  dont tranche UTC != lundi de Berlin : ${verschoben}`);
if (beispiele.length) { console.log("exemples :"); beispiele.forEach((b) => console.log(b)); }
console.log(`\nM2 : ${verschoben} valeur(s) reelle(s) sur ${gesehen.size} font tomber la porte de planSenden.js:56 sur le DIMANCHE`);
process.exit(verschoben ? 1 : 0);
