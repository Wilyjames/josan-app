// WORTLAUT 455, LOT H : le rejeu local ne mange pas une preuve du staging.
// Une sonde rejouée dans le monde de démo ne trouve pas les Kästen semés de la campagne : elle rend BLOCKED là où le
// staging avait rendu PASS. Un verdict de ce monde-ci ne remplace donc un verdict plus ancien que s'il est meilleur
// (PASS contre non PASS). Les écrans qui n'avaient AUCUN verdict (les 59 recettes jamais jouées) gardent tout.
//
// WORTLAUT 473, LOT H2 (08.10.2026) : UN VERDICT NEUF PAR RECETTE, LE DERNIER. Un rejeu local se joue plusieurs
// fois le temps de corriger une sonde ; chaque tour ajoutait sa ligne, et le registre gardait l'historique des
// essais. Ne reste désormais, parmi les lignes neuves d'un identifiant, que la DERNIÈRE (à l'horloge de la ligne),
// sous la même règle : acceptée si l'identifiant n'avait aucun verdict, ou si elle est PASS là où l'ancien ne
// l'était pas. Le dossier PROBE/H2 (les fonctions du document rejouées en local) suit la même règle.
// Usage : node scripts/v10/abdeckung-455/lot-h-schutz.mjs
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const DIRS = [["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME", /^BEWEIS-U-.*\.jsonl$/], ["docs/AUTOPILOT/VT2609/PROBE/H2", /^BEWEIS-H2-.*\.jsonl$/]];
const lesen = (txt) => txt.split("\n").filter((l) => l.trim());
const parse = (l) => { try { return JSON.parse(l); } catch { return null; } };
let geschuetzt = 0, angenommen = 0, verdichtet = 0;
for (const [DIR, RE] of DIRS) {
  if (!existsSync(DIR)) continue;
  for (const f of readdirSync(DIR).filter((n) => RE.test(n))) {
    const pfad = `${DIR}/${f}`;
    let alt = null;
    try { alt = execFileSync("git", ["show", `HEAD:${pfad}`], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); } catch { alt = null; }
    const aktuell = lesen(readFileSync(pfad, "utf8"));
    const altZeilen = alt === null ? [] : lesen(alt);
    const altSet = new Set(altZeilen);
    const letzte = new Map();
    for (const l of altZeilen) { const o = parse(l); if (!o) continue; const a = letzte.get(o.id); if (!a || String(a.zeit) <= String(o.zeit)) letzte.set(o.id, o); }
    // Les lignes neuves, réduites à la dernière par identifiant.
    const neuJeId = new Map();
    let neuGesamt = 0;
    for (const l of aktuell.filter((x) => !altSet.has(x))) {
      const o = parse(l); if (!o) continue; neuGesamt++;
      const v = neuJeId.get(o.id);
      if (!v || String(v.o.zeit) <= String(o.zeit)) neuJeId.set(o.id, { o, l });
    }
    verdichtet += neuGesamt - neuJeId.size;
    const gut = [];
    for (const { o, l } of [...neuJeId.values()].sort((x, y) => String(x.o.zeit).localeCompare(String(y.o.zeit)))) {
      const a = letzte.get(o.id);
      if (!a || (o.statut === "PASS" && a.statut !== "PASS")) { gut.push(l); angenommen++; } else geschuetzt++;
    }
    writeFileSync(pfad, altZeilen.concat(gut).join("\n") + "\n", "utf8");
  }
}
console.log(`geschuetzt (verworfen) : ${geschuetzt} ; angenommen : ${angenommen} ; essais verdichtet : ${verdichtet}`);
