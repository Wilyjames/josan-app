// n°80 (20.12.2026) : lit un rapport JSON de vitest et n'imprime QUE « fichier TAB verts/total TAB noms des tests rouges ».
// Noms masqués : nombre suivi de €, EUR, Std, h → ### ; mot de paie → paie-1. Aucun message d'erreur imprimé.
import fs from "node:fs";
const [json, datei, tz = ""] = process.argv.slice(2);
const masque = (s) => String(s).replace(/\d[\d.,]*\s*(€|EUR|Std\.?|h)(?![A-Za-zÄÖÜäöüß])/g, "###").replace(/[A-Za-zÄÖÜäöüß]*[Ll][Oo][Hh][Nn][A-Za-zÄÖÜäöüß]*/g, "paie-1").replace(/\s+/g, " ").slice(0, 140);
let r; try { r = JSON.parse(fs.readFileSync(json, "utf8")); } catch { console.log(`${datei}\t${tz}\t0/0\tAUCUN-RAPPORT`); process.exit(0); }
if (!(r.testResults || []).length) { console.log(`${datei}\t${tz}\t0/0\tNON LANCÉ (exclu par la config : serveur, natif ou PGlite = NON PROUVÉ)`); process.exit(0); }
let v = 0, t = 0, ign = 0; const rouges = []; let chargement = 0;
for (const f of r.testResults || []) {
  const a = f.assertionResults || [];
  if (f.status === "failed" && !a.some((x) => x.status === "failed")) chargement++;
  for (const x of a) { if (x.status === "skipped" || x.status === "pending" || x.status === "todo") { ign++; continue; } t++; if (x.status === "passed") v++; else rouges.push(masque(x.title)); }
}
if (chargement) rouges.push("ECHEC-FICHIER (chargement ou afterAll)");
console.log(`${datei}\t${tz}\t${v}/${t}${ign ? ` (+${ign} ignorés)` : ""}\t${rouges.join(" | ")}`);
