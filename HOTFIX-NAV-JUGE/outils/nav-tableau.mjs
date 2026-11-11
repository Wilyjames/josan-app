// JUGE nav · tableau profil × taille depuis nav-*.json ; avec deux fichiers : avant → après + preuve Admin/GF inchangés.
//   node HOTFIX-NAV-JUGE/outils/nav-tableau.mjs <avant.json> [<apres.json>]
// vide = espace entre la fin de la liste (dernière entrée ou « Nach Nutzung ordnen ») et le pied, barre NON défilante ;
// si la liste défile (contenu > hauteur), vide = 0 et « défile +N » = ce qui dépasse.
import fs from "node:fs";
const lies = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const A = lies(process.argv[2]); const B = process.argv[3] ? lies(process.argv[3]) : null;
const key = (r) => r.profil + "|" + r.taille;
const zelle = (r) => { if (!r) return "—"; if (r.fehler || r.fehlt) return "ERR";
  const nav = (r.rollt || []).find((x) => x.el.startsWith("nav.")); const ueber = nav ? nav.sh - nav.ch : 0;
  return `${r.n} × ${r.hMin === r.hMax ? r.hMin : r.hMin + "–" + r.hMax} px · ${ueber > 0 ? "vide 0 · défile +" + ueber : "vide " + r.vide}`; };
const urteil = (r) => { if (!r || r.fehler) return "?"; const nav = (r.rollt || []).find((x) => x.el.startsWith("nav.")); const ueber = nav ? nav.sh - nav.ch : 0;
  const h = r.hoehen.filter((x, i) => !/tut-tor/.test(r.zeilen[i].k));
  const hOk = h.every((x) => x >= 44 && x <= 64); const videOk = ueber > 0 ? h.every((x) => x === 44 || x >= 44) : r.vide <= 64;
  return hOk && videOk ? "🟢" : "🔴"; };
const BMAP = B ? new Map(B.aus.map((r) => [key(r), r])) : null;
console.log(B ? "| profil | taille | AVANT | APRÈS | cible |\n|---|---|---|---|---|" : "| profil | taille | état (entrées × hauteur · vide avant le pied) |\n|---|---|---|");
for (const r of A.aus) {
  if (!B) { console.log(`| ${r.profil} | ${r.taille} | ${zelle(r)} |`); continue; }
  const b = BMAP.get(key(r)); const fest = r.profil === "Admin" || r.profil === "GF";
  const gleich = b && r.geoSha === b.geoSha && r.bildSha === b.bildSha;
  console.log(`| ${r.profil} | ${r.taille} | ${zelle(r)} | ${zelle(b)} | ${fest ? (gleich ? "🟢 inchangé (géo " + r.geoSha + ", pixels " + r.bildSha + ")" : "🔴 CHANGÉ (géo " + r.geoSha + "→" + (b && b.geoSha) + ", pixels " + r.bildSha + "→" + (b && b.bildSha) + ")") : urteil(b)} |`);
}
console.log(`\nappels hors 127.0.0.1 : ${A.fremd.length}${B ? " / " + B.fremd.length : ""}`);
