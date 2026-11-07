// node trockensplit.mjs <avant> <apres> : qui quitte nurTrocken, et pourquoi
import { pruefeFenster } from "/home/user/josan-app/scripts/v10/lauf4/ecran/pruefen.mjs";
import { katalogLesen } from "/home/user/josan-app/scripts/v10/lauf4/ecran/rezepte.mjs";
import { DREHBUCH_DIR } from "/home/user/josan-app/scripts/v10/lauf4/geste-schema.mjs";
import { nurTrockenSpielbar } from "/home/user/josan-app/scripts/v10/lauf4/ecran/schritte.mjs";
import { rezeptFuerGeste } from "/home/user/josan-app/scripts/v10/lauf4/ecran/rezepte.mjs";
import { liesDrehbuch } from "/home/user/josan-app/scripts/v10/lauf4/geste-schema.mjs";
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parGeste = new Map(gesten.map((g) => [g.id, g]));
const lauf = (dir) => {
  const kat = katalogLesen(dir);
  const r = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
  const fautes = new Map(), trocken = new Set();
  for (const t of r.tage) for (const e of t.fehler) fautes.set(e.id, e.fehler);
  for (const [id, f] of fautes) {
    const g = parGeste.get(id);
    if (f.length === 1 && g && nurTrockenSpielbar(g, kat.rezepte, rezeptFuerGeste)) trocken.add(id);
  }
  return { fautes, trocken };
};
const A = lauf(process.argv[2]), B = lauf(process.argv[3]);
const partis = [...A.trocken].filter((id) => !B.trocken.has(id));
const jouables = partis.filter((id) => !B.fautes.has(id));
const requalifies = partis.filter((id) => B.fautes.has(id));
console.log(`nurTrocken ${A.trocken.size} -> ${B.trocken.size}`);
console.log(`  quittent : ${partis.length} — dont DEVENUS JOUABLES (vrai progrès) : ${jouables.length} ; RECLASSÉS, toujours pas jouables : ${requalifies.length}`);
for (const id of requalifies) console.log(`    reclassé : ${id}\n      -> ${(B.fautes.get(id) || []).join(" | ").slice(0, 200)}`);
const entres = [...B.trocken].filter((id) => !A.trocken.has(id));
if (entres.length) console.log(`  entrent dans nurTrocken : ${entres.length}`);
