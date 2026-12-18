// LECTURE COMPLÉMENTAIRE DE D1 (V2-MZ, 18.12) — ajoute un lot lu (d1-nachlesen-teile/<lot>.json, même forme que le
// registre) à d1-nachlesen-1218.json, puis retire de d1-reste.json (registre) les manques comblés : la liste restante est
// recalculée avec la règle du banc (fichier absent, lignes, plages sautées, tranche sans constat). Rien d'autre n'est touché.
//   node docs/ablaeufe-1216/dissection/d1-nachlesen-nachfuehren.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dateien } from "./d1-inventar.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
const N_PFAD = path.join(HIER, "d1-nachlesen-1218.json");
const RESTE_PFAD = path.join(HIER, "d1-reste.json");
const N = JSON.parse(readFileSync(N_PFAD, "utf8"));
const TEILE = path.join(HIER, "d1-nachlesen-teile");
const zeilen = (f) => { const s = readFileSync(path.join(RACINE, f), "utf8"); return s.split("\n").length - (s.endsWith("\n") ? 1 : 0); };
const fichiers = {};
for (const lot of existsSync(TEILE) ? readdirSync(TEILE).filter((x) => x.endsWith(".json")).sort() : []) {
  const t = JSON.parse(readFileSync(path.join(TEILE, lot), "utf8"));
  for (const [f, e] of Object.entries(t.fichiers || {})) {
    if (/(^|\/)lohn|lohnsaetze|AbwesenheitenView\.jsx|(^|\/)woche\.js$|vertretungQuelle\.js|lohnPruefung\.js/.test(f)) throw new Error(`paie : ${f} (B)`);
    const n = zeilen(f);
    if (e.lignes !== n) throw new Error(`${lot} ${f} : lignes ${e.lignes} ≠ ${n}`);
    const z = fichiers[f] || (fichiers[f] = { lignes: n, tranches: [] });
    z.tranches.push(...e.tranches.map((x) => [x[0], x[1], x[2]]));
  }
}
for (const z of Object.values(fichiers)) z.tranches.sort((a, b) => a[0] - b[0]);
N.fichiers = Object.fromEntries(Object.keys(fichiers).sort().map((k) => [k, fichiers[k]]));
writeFileSync(N_PFAD, JSON.stringify(N, null, 1) + "\n");

const R = { ...JSON.parse(readFileSync(path.join(HIER, "registre-lecture-d1.json"), "utf8")).fichiers };
for (const [f, e] of Object.entries(N.fichiers)) { const alt = R[f]; R[f] = { lignes: e.lignes, tranches: [...(alt && alt.lignes === e.lignes ? alt.tranches : []), ...e.tranches] }; }
const fautes = [];
for (const f of dateien()) {
  const s = readFileSync(path.join(RACINE, f), "utf8"); const n = s.split("\n").length - (s.endsWith("\n") ? 1 : 0);
  const e = R[f]; if (!e) { fautes.push(`${f} absent`); continue; }
  if (e.lignes !== n) fautes.push(`${f} lignes ${e.lignes} ≠ ${n}`);
  let att = 1;
  for (const [d, fin, c] of [...e.tranches].sort((a, b) => a[0] - b[0])) {
    if (d > att) fautes.push(`${f} ${att}-${d - 1} sautées`);
    if (!c || String(c).trim().length < 12 || /^(ok|rien|idem|r\.a\.s\.?|-)$/i.test(String(c).trim())) fautes.push(`${f} ${d}-${fin} sans constat`);
    att = Math.max(att, fin + 1);
  }
  if (att <= n) fautes.push(`${f} ${att}-${n} sautées`);
}
const RESTE = JSON.parse(readFileSync(RESTE_PFAD, "utf8"));
const neu = fautes.filter((x) => !RESTE.registre.includes(x));
if (neu.length) throw new Error(`manques NOUVEAUX (pas dans le RESTE figé) : ${neu.join(" ; ")}`);
const vorher = RESTE.registre.length;
RESTE.registre = fautes;
writeFileSync(RESTE_PFAD, JSON.stringify(RESTE, null, 1) + "\n");
console.log(`nachlesen : ${Object.keys(N.fichiers).length} fichiers ; RESTE registre ${vorher} → ${fautes.length}`);
