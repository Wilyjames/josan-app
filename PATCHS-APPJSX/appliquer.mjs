#!/usr/bin/env node
// A.u-prep1 — applique un patch PATCHS-APPJSX/<faute>.md à une App.jsx et écrit le résultat AILLEURS.
//   node PATCHS-APPJSX/appliquer.mjs <App.jsx source> <fichier de sortie> <faute.md> [<faute.md> …]
// Le fichier de sortie ne peut pas être dans le dépôt quand on prépare (le préparateur ne touche jamais App.jsx) ;
// le PORTEUR, lui, peut donner src/legacy/App.jsx comme source ET comme sortie.
// Règles vérifiées : chaque « ### AVANT » se trouve UNE fois, mot pour mot ; « ### APRÈS » a le même nombre
// de lignes ; le nombre de lignes du fichier ne bouge pas. Une section « ## Remplacement » peut porter
// plusieurs variantes (« ### AVANT (train 30) » / « ### APRÈS (train 30) ») : la première dont l'AVANT
// se trouve est appliquée. Une section « ## Substitution » change un MORCEAU d'une longue ligne partagée
// (ligne d'import surtout) : « ### DANS LA LIGNE QUI CONTIENT » (une seule ligne du fichier le contient),
// « ### REMPLACER » (présent une fois dans cette ligne), « ### PAR » ; si « PAR » y est déjà, rien à faire.
// Code de sortie 0 = tout appliqué, 1 = refus (rien n'est écrit).
import { readFileSync, writeFileSync } from "node:fs";
const [src, dst, ...mds] = process.argv.slice(2);
if (!src || !dst || !mds.length) { console.error("usage : appliquer.mjs <source> <sortie> <faute.md>…"); process.exit(1); }
let zeilen = readFileSync(src, "utf8").split("\n");
const n0 = zeilen.length;
function sektionen(md) {
  const aus = []; let rem = null, block = null, imCode = false;
  for (const z of md.split("\n")) {
    if (imCode) { if (z === "```") { imCode = false; block = null; } else block.zeilen.push(z); continue; }
    if (z.startsWith("## Remplacement") || z.startsWith("## Substitution")) { rem = { titel: z, sub: z.startsWith("## Substitution"), varianten: [] }; aus.push(rem); continue; }
    if (z.startsWith("## ")) { rem = null; continue; }
    const ms = rem && rem.sub && z.match(/^### (DANS LA LIGNE QUI CONTIENT|REMPLACER|PAR)\s*$/);
    if (ms) { block = { zeilen: [] }; rem[ms[1]] = block; continue; }
    const m = rem && !rem.sub && z.match(/^### (AVANT|APRÈS)(.*)$/);
    if (m) { const etikett = m[2].trim(); let v = rem.varianten.find((x) => x.etikett === etikett); if (!v) { v = { etikett }; rem.varianten.push(v); } block = { zeilen: [] }; v[m[1]] = block; continue; }
    if (z.startsWith("```") && block && !block.offen) { block.offen = true; imCode = true; }
  }
  return aus;
}
function finde(stueck) {
  const t = [];
  for (let i = 0; i + stueck.length <= zeilen.length; i++) { let ok = true; for (let j = 0; j < stueck.length; j++) if (zeilen[i + j] !== stueck[j]) { ok = false; break; } if (ok) t.push(i); }
  return t;
}
for (const md of mds) {
  const rs = sektionen(readFileSync(md, "utf8"));
  if (!rs.length) { console.error(`${md} : aucune section « ## Remplacement »`); process.exit(1); }
  for (const r of rs) {
    if (r.sub) {
      const [wo, alt, neu] = ["DANS LA LIGNE QUI CONTIENT", "REMPLACER", "PAR"].map((k) => (r[k] ? r[k].zeilen.join("\n") : null));
      if (wo == null || alt == null || neu == null || !wo || !alt) { console.error(`${md} · ${r.titel} : substitution incomplète`); process.exit(1); }
      const t = []; zeilen.forEach((z, i) => { if (z.includes(wo)) t.push(i); });
      if (t.length !== 1) { console.error(`${md} · ${r.titel} : REFUS — « ${wo.slice(0, 60)} » dans ${t.length} lignes`); process.exit(1); }
      const z = zeilen[t[0]];
      if (z.includes(neu)) { console.log(`${md} · ${r.titel.replace(/^## /, "")} : déjà fait à la ligne ${t[0] + 1}`); continue; }
      if (z.split(alt).length !== 2 || neu.includes("\n")) { console.error(`${md} · ${r.titel} : REFUS — « ${alt.slice(0, 60)} » ${z.split(alt).length - 1} fois dans la ligne ${t[0] + 1}`); process.exit(1); }
      zeilen[t[0]] = z.replace(alt, () => neu);
      console.log(`${md} · ${r.titel.replace(/^## /, "")} : substitué à la ligne ${t[0] + 1}`); continue;
    }
    let fait = false; const gruende = [];
    for (const v of r.varianten) {
      if (!v.AVANT || !v["APRÈS"]) { gruende.push(`variante « ${v.etikett} » incomplète`); continue; }
      if (v.AVANT.zeilen.length !== v["APRÈS"].zeilen.length) { console.error(`${md} · ${r.titel} : AVANT ${v.AVANT.zeilen.length} lignes ≠ APRÈS ${v["APRÈS"].zeilen.length}`); process.exit(1); }
      const t = finde(v.AVANT.zeilen);
      if (t.length !== 1) { gruende.push(`variante « ${v.etikett || "—"} » : AVANT trouvé ${t.length} fois`); continue; }
      zeilen.splice(t[0], v.AVANT.zeilen.length, ...v["APRÈS"].zeilen);
      console.log(`${md} · ${r.titel.replace(/^## /, "")} : appliqué à la ligne ${t[0] + 1}${v.etikett ? " " + v.etikett : ""}`);
      fait = true; break;
    }
    if (!fait) { console.error(`${md} · ${r.titel} : REFUS — ${gruende.join(" ; ")}`); process.exit(1); }
  }
}
if (zeilen.length !== n0) { console.error(`nombre de lignes ${n0} → ${zeilen.length} : REFUS`); process.exit(1); }
writeFileSync(dst, zeilen.join("\n"));
console.log(`${dst} : ${zeilen.length - 1} lignes (wc -l), inchangé`);
