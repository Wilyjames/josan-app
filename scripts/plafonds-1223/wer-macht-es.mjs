// C2-PLAFONDS (23.12.2026) — QUI FAIT L'ÉTAPE ? Aucune étape du catalogue sans profil : « system » et « jedes » reçoivent celui du métier.
//   node scripts/plafonds-1223/wer-macht-es.mjs <inventaire.json> <liste.tsv>   (inventaire : PLAFONDS_AUS=… npx vitest run scripts/plafonds-1223/inventar.test.js)
// Le serveur continue d'exécuter les étapes « system » : le profil nommé ici est celui qui en répond (il lit, il corrige, il est « Dran » quand ça bloque).
import fs from "node:fs";

import { werMacht, istOhnePerson } from "../../src/modules/planspiel1215/lesen/werMacht1223.js";
export { ABLAUF, GESTE, werMacht, istOhnePerson } from "../../src/modules/planspiel1215/lesen/werMacht1223.js";

if (process.argv[1] && process.argv[1].endsWith("wer-macht-es.mjs")) {
  const inv = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), aus = [], offen = [], je = {};
  for (const a of inv) for (const s of a.schritte) {
    const ohne = istOhnePerson(s.profil), allein = s.deckel === 4;
    if (!ohne && !allein) continue;
    const w = werMacht(a.id, s.geste, s.profil); if (!w) { offen.push(`${a.id}|${s.geste}`); continue; }
    const art = s.profil === "system" ? "le serveur le fait" : s.profil === "jedes" ? "tout profil peut le faire" : "peut partir seul (niveau 4)";
    je[w.profil] = (je[w.profil] || 0) + 1;
    aus.push([w.profil, a.paie ? "Lohn" : "", art, a.id, s.geste, a.titel, w.quelle, w.grund]);
  }
  aus.sort((x, y) => (x[0] + x[3] + x[4] < y[0] + y[3] + y[4] ? -1 : 1));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], ["profil", "lohn", "art", "ablauf", "geste", "titel", "quelle", "warum"].join("\t") + "\n" + aus.map((z) => z.join("\t")).join("\n") + "\n");
  const n = (f) => aus.filter(f).length;
  console.log(JSON.stringify({ liste: aus.length, allein: n((z) => z[2].startsWith("peut")), serveur: n((z) => z[2].startsWith("le")), jedes: n((z) => z[2].startsWith("tout")), ohneProfil: offen, je }, null, 1));
}
