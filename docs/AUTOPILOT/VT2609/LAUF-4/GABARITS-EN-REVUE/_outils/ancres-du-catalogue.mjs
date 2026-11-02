// Les ancres que visent les sélecteurs du catalogue existent-elles dans src/ ? ANC3 en annonce 13 qui
// ne résolvent pas. Je ne le prends pas sur parole : je mesure chez moi, et je nomme chaque manquante.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const R = process.cwd();
const DIR = "scripts/v10/lauf4/ecran/rezepte";
let src = "";
(function marche(d) { for (const e of readdirSync(d)) { const p = join(d, e);
  if (e === "node_modules") continue;
  if (statSync(p).isDirectory()) marche(p);
  // LE BON TEST EST CELUI D'ANC3, PAS LE MIEN. Un nom qui n'apparaît que dans `src/diagnose/*.json`
  // n'est PAS une ancre posée dans le DOM : mon sélecteur ne le trouverait pas à l'écran. On ne lit
  // donc que le code de composant, et on exclut les JSON de diagnostic et les bancs.
  else if (/\.(jsx|js)$/.test(e) && !p.includes("/diagnose/") && !p.includes("/__tests__/")) src += readFileSync(p, "utf8") + "\n"; } })(join(R, "src"));
const parNom = new Map();   // nom d'ancre -> gabarits qui le visent
let nb = 0;
for (const f of readdirSync(join(R, DIR))) {
  if (!f.endsWith(".json")) continue;
  nb++;
  const g = JSON.parse(readFileSync(join(R, DIR, f), "utf8"));
  for (const pas of g.schritte || []) for (const v of Object.values(pas)) {
    if (typeof v !== "string") continue;
    for (const m of v.matchAll(/data-anker="([^"]+)"/g)) {
      const l = parNom.get(m[1]) || []; l.push(f); parNom.set(m[1], l);
    }
  }
}
const absents = [];
for (const [nom, gs] of parNom) {
  if (/\$\{/.test(nom)) { absents.push({ nom, gs, pourquoi: "INTERPOLÉ — ne se cherche pas comme un littéral" }); continue; }
  if (!src.includes(`"${nom}"`) && !src.includes(`'${nom}'`) && !src.includes(nom)) absents.push({ nom, gs, pourquoi: "ABSENT de src/" });
}
console.log(`${nb} gabarits au catalogue · ${parNom.size} noms d'ancre visés par leurs sélecteurs · ${absents.length} qui ne se résolvent pas\n`);
for (const a of absents.sort((x, y) => x.pourquoi.localeCompare(y.pourquoi)))
  console.log(`  ${a.pourquoi.padEnd(48)} ${a.nom}\n       visé par : ${a.gs.join(", ")}`);
