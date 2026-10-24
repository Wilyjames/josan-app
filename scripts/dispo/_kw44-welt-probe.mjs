//  Sonde en LECTURE SEULE : la KW 44 existe-t-elle, combien de fiches,
//  quels articles d'inventaire. AUCUNE écriture.
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";

const welt = { prod: "production", staging: "staging" }[process.argv[2]] || "staging";
if (!refs[welt]) { console.error(`pas de référence pour ${welt}`); process.exit(2); }
const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const lesen = async (key) => {
  const l = await sql(welt, `select value, version from public.app_state where key = ${sqlText(key)}`);
  return Array.isArray(l) && l.length ? l[0] : null;
};
const j = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };

const idx = j((await lesen("plan:index") || {}).value);
const tags = Array.isArray(idx) ? idx : (idx && idx.tags) || [];
console.log(`monde ${welt}`);
console.log(`plan:index : ${tags.length} étiquettes ; celles d'octobre/novembre : ${tags.filter((t) => /\.(10|11)[.-]/.test(String(t)) || String(t).includes(".10-") || String(t).includes(".11-")).join(" | ")}`);
const kw44 = tags.map(String).filter((t) => t.startsWith("26.10-"));
console.log(`KW44 dans l'index : ${JSON.stringify(kw44)}`);
if (kw44.length === 1) {
  const w = await lesen(`plan:week:${kw44[0]}`);
  console.log(`plan:week:${kw44[0]} : ${w ? `version ${w.version}, ${String(w.value).length} octets` : "ABSENTE"}`);
}
const sd = j((await lesen("app:stammdaten") || {}).value);
console.log(`app:stammdaten : ${sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.length : "?"} fiches mitarbeiter (version ${(await lesen("app:stammdaten") || {}).version})`);
const mat = j((await lesen("state:material") || {}).value);
const inv = (mat && mat.inventar) || [];
console.log(`state:material : ${inv.length} articles d'inventaire :`);
for (const a of inv) console.log(`  · ${a.id} — « ${a.name} » (${a.einheit || "Stück"})`);
