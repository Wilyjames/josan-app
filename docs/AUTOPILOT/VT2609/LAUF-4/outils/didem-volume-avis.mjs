import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const fichiers = [];
const marche = (d) => { for (const e of readdirSync(d)) {
  const p = join(d, e);
  if (e === "__tests__" || e === "node_modules") continue;
  const st = statSync(p);
  if (st.isDirectory()) marche(p);
  else if (/\.(js|jsx)$/.test(e)) fichiers.push(p);
} };
marche("src");
// Un appel = `melde(` ou `.sende(` suivi d'un objet litteral ; on prend le
// corps par equilibrage d'accolades, puis on cherche un `id:` AU PREMIER
// NIVEAU de cet objet (un `id:` imbrique, p.ex. dans `ref:`, n'est pas la
// clef d'identite de l'avis).
const appels = [];
for (const f of fichiers) {
  const s = readFileSync(f, "utf8");
  const re = /(\bmelde|\.sende)\s*\(\s*\{/g;
  let m;
  while ((m = re.exec(s))) {
    let i = m.index + m[0].length - 1, prof = 0, fin = -1;
    for (let j = i; j < s.length; j++) {
      if (s[j] === "{") prof++;
      else if (s[j] === "}") { prof--; if (prof === 0) { fin = j; break; } }
    }
    if (fin < 0) continue;
    const corps = s.slice(i + 1, fin);
    // retirer les objets imbriques pour ne garder que le premier niveau
    let n1 = "", p2 = 0;
    for (const c of corps) {
      if (c === "{" || c === "[") p2++;
      else if (c === "}" || c === "]") p2--;
      else if (p2 === 0) n1 += c;
    }
    const ligne = s.slice(0, m.index).split("\n").length;
    appels.push({ f, ligne, avecId: /(^|[,\s])id\s*:/.test(n1) });
  }
}
const sans = appels.filter((a) => !a.avecId);
console.log("appels d'avis trouves :", appels.length);
console.log("SANS id au premier niveau :", sans.length);
const parFichier = {};
for (const a of sans) parFichier[a.f] = (parFichier[a.f] || 0) + 1;
console.log("fichiers concernes :", Object.keys(parFichier).length);
for (const [f, n] of Object.entries(parFichier).sort((a, b) => b[1] - a[1]).slice(0, 12))
  console.log("  ", n, f.replace("src/", ""));
