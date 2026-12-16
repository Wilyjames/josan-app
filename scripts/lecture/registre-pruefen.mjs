// Contrôle de LECTURE INTÉGRALE (ordre de la Chefin, 16.12 : « tout le code doit être lu et diagnostiqué, aucune ligne sautée »).
// Usage : node scripts/lecture/registre-pruefen.mjs <registre.json> <glob-ou-dossier>...
// Le registre : { "fichiers": { "<chemin>": { "lignes": <total>, "tranches": [[debut, fin, "constat"], ...] } } }
// Exigences : chaque fichier du périmètre est présent ; les tranches couvrent 1..total sans trou ;
// total == nombre réel de lignes ; chaque tranche porte un constat non vide (pas « ok », pas « rien »).
import { readFileSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [reg, ...perimetre] = process.argv.slice(2);
if (!reg || !perimetre.length) { console.error("usage: registre.json dossier|fichier..."); process.exit(2); }
const R = JSON.parse(readFileSync(reg, "utf8")).fichiers || {};
const liste = (p) => statSync(p).isDirectory()
  ? readdirSync(p).flatMap((n) => (n === "node_modules" ? [] : liste(join(p, n))))
  : /\.(jsx?|mjs|cjs|ts|tsx|sql)$/.test(p) ? [p] : [];
const fichiers = [...new Set(perimetre.flatMap(liste))].sort();
const fautes = []; let lignesTot = 0;
for (const f of fichiers) {
  const n = readFileSync(f, "utf8").split("\n").length - (readFileSync(f, "utf8").endsWith("\n") ? 1 : 0);
  lignesTot += n;
  const e = R[f];
  if (!e) { fautes.push(`${f} : ABSENT du registre (${n} lignes non lues)`); continue; }
  if (e.lignes !== n) fautes.push(`${f} : registre dit ${e.lignes} lignes, le fichier en a ${n}`);
  const t = [...(e.tranches || [])].sort((a, b) => a[0] - b[0]);
  let attendu = 1;
  for (const [d, fin, c] of t) {
    if (d > attendu) fautes.push(`${f} : lignes ${attendu}-${d - 1} SAUTÉES`);
    if (!c || String(c).trim().length < 12 || /^(ok|rien|idem|r\.a\.s\.?|-)$/i.test(String(c).trim())) fautes.push(`${f} : tranche ${d}-${fin} sans constat réel`);
    attendu = Math.max(attendu, fin + 1);
  }
  if (attendu <= n) fautes.push(`${f} : lignes ${attendu}-${n} SAUTÉES`);
}
console.log(`périmètre : ${fichiers.length} fichiers, ${lignesTot} lignes ; registre : ${Object.keys(R).length} fichiers`);
if (fautes.length) { console.log(`REFUSÉ : ${fautes.length} manque(s)`); fautes.slice(0, 200).forEach((x) => console.log(" - " + x)); process.exit(1); }
console.log("LECTURE INTÉGRALE PROUVÉE"); 
