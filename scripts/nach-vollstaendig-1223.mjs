// ============================================================
//  NACH VOLLSTÄNDIG (gardes Zwilling/Josan, 23.12.2026) — complète la liste NACH de vertretung-pglite.test.js après une réunion :
//  chaque migration posée après D1 et absente de la liste est ajoutée juste derrière celle qui la précède. Rien n'est ôté ni déplacé :
//  une ligne en trop, un doublon ou un ordre faux restent rouges au banc c2-nach-vollstaendig-1219.
//    node scripts/nach-vollstaendig-1223.mjs            écrit
//    node scripts/nach-vollstaendig-1223.mjs --pruefen  0 = complète, 1 = il en manque
// ============================================================
import fs from "node:fs";
import { migrationsListe } from "../src/__tests__/bugs947/l15/_pglite-dekor.js";

const DATEI = "src/modules/tagesbericht/__tests__/vertretung-pglite.test.js";
const D1 = "20261125200000_tagesbericht_vertretung.sql";
let s = fs.readFileSync(DATEI, "utf8");
const a = s.indexOf("const NACH = ["), b = s.indexOf("const liste = migrationsListe()");
if (s.includes("NACH = liste.slice(liste.indexOf(MIG) + 1);")) { console.log("NACH se calcule : rien à compléter"); process.exit(0); }   // 24.12.2026
if (a < 0 || b < a) throw new Error("NACH introuvable dans " + DATEI);
let teil = s.slice(a, b);
const da = new Set([...teil.matchAll(/"(\d{14}_[^"]+\.sql)"/g)].map((m) => m[1]));
const liste = migrationsListe(), soll = liste.slice(liste.indexOf(D1) + 1), fehlt = soll.filter((f) => !da.has(f));
if (process.argv.includes("--pruefen")) { console.log(fehlt.length ? "manquantes : " + fehlt.join(", ") : "NACH complète"); process.exit(fehlt.length ? 1 : 0); }
for (const f of fehlt) {
  const vor = soll[soll.indexOf(f) - 1];
  if (!vor) throw new Error("pas de migration avant " + f);
  const wort = `"${vor}"`;
  if (teil.split(wort).length !== 2) throw new Error(`${vor} n'est pas exactement une fois dans NACH`);
  teil = teil.replace(wort, `${wort}, "${f}"`);
}
if (fehlt.length) fs.writeFileSync(DATEI, s.slice(0, a) + teil + s.slice(b));
console.log(`${fehlt.length} ajoutée(s)`);
