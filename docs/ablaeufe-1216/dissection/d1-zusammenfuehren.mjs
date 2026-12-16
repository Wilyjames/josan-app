// DISSECTION-1 · assemble les parts (d1-teile/*.json) en D1.json.
// Usage : node docs/ablaeufe-1216/dissection/d1-zusammenfuehren.mjs
// D1.md est rédigé à part (d1-md.mjs) à partir de D1.json.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TEILE } from "./d1-teil-pruefen.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const REIHE = Object.keys(TEILE);
const teile = readdirSync(path.join(HIER, "d1-teile")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(path.join(HIER, "d1-teile", f), "utf8")))
  .sort((a, b) => REIHE.indexOf(a.teil) - REIHE.indexOf(b.teil));

const gestes = [], ablaeufe = [], techniques = [], nonEcritures = [], ecrans = [], doutes = [];
const ids = new Map();
for (const t of teile) {
  for (const g of t.gestes || []) {
    if (ids.has(g.id)) { doutes.push(`id ${g.id} en double (${ids.get(g.id)} et ${t.teil}) — fusionné`); const alt = gestes.find((x) => x.id === g.id); alt.appels = [...new Set([...alt.appels, ...g.appels])]; alt.signaux = [...(alt.signaux || []), ...(g.signaux || [])]; continue; }
    ids.set(g.id, t.teil); gestes.push({ ...g, teil: t.teil });
  }
  for (const a of t.ablaeufe || []) ablaeufe.push({ ...a, teil: t.teil });
  for (const x of t.techniques || []) techniques.push({ ...x, teil: t.teil });
  for (const x of t.nonEcritures || []) nonEcritures.push({ ...x, teil: t.teil });
  for (const x of t.ecrans || []) ecrans.push({ ...x, teil: t.teil });
  for (const x of t.doutes || []) doutes.push(`[${t.teil}] ${x}`);
}
const zaehlen = (arr, f) => arr.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});
const D1 = {
  meta: {
    dissection: "D1", stand: new Date().toISOString().slice(0, 10),
    perimetre: "src/legacy/App.jsx, src/lib/befehle.js, src/lib/befehle.metier.js, modules einsatzsteuerung, wochenplan, dispoteam, koordination, bestaetigung, durchfuehrung, abwesenheit (sans AbwesenheitenView.jsx), ma*, ma-*, maTeam*",
    regle_profil: "profil = le profil métier le plus spécifique de la liste standard du droit (roles.js / garde locale / droit serveur) ; master et chefin en peutAussi sauf s'ils sont seuls (→ chefin).",
    regle_ablauf: "un Ablauf ne contient que les pas d'UN profil ; quand le profil change, l'Ablauf suivant est cité dans weiter.",
    inventaire: "docs/ablaeufe-1216/dissection/d1-inventar.mjs (banc tests/ablaeufe-1216/d1-dissection.test.js)",
    paie: "hors dissection (lohn*, AbwesenheitenView.jsx non lus) ; ABL garde les titres existants",
    decompte_profils: zaehlen(gestes, (g) => g.profil),
    n_gestes: gestes.length, n_ablaeufe: ablaeufe.length, n_techniques: techniques.length,
  },
  gestes, ablaeufe, techniques, nonEcritures, ecrans, doutes,
};
writeFileSync(path.join(HIER, "D1.json"), JSON.stringify(D1, null, 1) + "\n");
console.log(`D1.json : ${gestes.length} gestes, ${ablaeufe.length} Abläufe, ${techniques.length} techniques, ${nonEcritures.length} nonEcritures`);
console.log(JSON.stringify(D1.meta.decompte_profils));
