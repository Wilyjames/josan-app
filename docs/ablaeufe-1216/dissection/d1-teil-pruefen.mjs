// DISSECTION-1 · contrôle d'une part (outil de travail des agents, docs-only).
// Usage : node docs/ablaeufe-1216/dissection/d1-teil-pruefen.mjs <teil>
// Liste les lignes de l'inventaire de la part qui ne figurent pas encore dans
// docs/ablaeufe-1216/dissection/d1-teile/<teil>.json, et les erreurs de forme.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inventar } from "./d1-inventar.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
export const TEILE = {
  app1: { dateien: ["src/legacy/App.jsx"], von: 1, bis: 5999 },
  app2: { dateien: ["src/legacy/App.jsx"], von: 6000, bis: 11999 },
  app3: { dateien: ["src/legacy/App.jsx"], von: 12000, bis: 16999 },
  app4: { dateien: ["src/legacy/App.jsx"], von: 17000, bis: 99999 },
  einsatz: { dateien: ["src/modules/einsatzsteuerung/", "src/modules/wochenplan/", "src/lib/befehle.js", "src/lib/befehle.metier.js"] },
  dispoteam: { dateien: ["src/modules/dispoteam/"] },
  koordination: { dateien: ["src/modules/koordination/"] },
  bestdurch: { dateien: ["src/modules/bestaetigung/", "src/modules/durchfuehrung/"] },
  abwma: { dateien: ["src/modules/abwesenheit/", "src/modules/ma/", "src/modules/ma-design/", "src/modules/ma-profil/", "src/modules/ma-einreichen/", "src/modules/ma-suche/"] },
  mab: { dateien: ["src/modules/maHeute/", "src/modules/maB3/", "src/modules/maDesign2/", "src/modules/maTeamB1/", "src/modules/maTeamB2/", "src/modules/maTabbar/", "src/modules/maTabbarB2/"] },
};

export function gehoert(teil, ort) {
  const t = TEILE[teil];
  const [f, l] = [ort.replace(/:\d+$/, ""), Number(ort.split(":").pop())];
  if (!t.dateien.some((d) => (d.endsWith("/") ? f.startsWith(d) : f === d))) return false;
  return t.von == null || (l >= t.von && l <= t.bis);
}

export function orteIn(j) {
  const s = new Set();
  for (const g of j.gestes || []) {
    for (const a of g.appels || []) s.add(a);
    for (const x of g.signaux || []) if (x && x.ou) s.add(x.ou);
  }
  for (const t of j.techniques || []) for (const a of t.appels || []) s.add(a);
  for (const t of j.nonEcritures || []) for (const a of t.appels || []) s.add(a);
  return s;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const teil = process.argv[2];
  if (!TEILE[teil]) { console.error("teil inconnu :", Object.keys(TEILE).join(" ")); process.exit(2); }
  const inv = inventar().filter((x) => gehoert(teil, x.ort));
  const p = path.join(HIER, "d1-teile", `${teil}.json`);
  const j = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
  const da = orteIn(j);
  const fehlt = inv.filter((x) => !da.has(x.ort));
  const ids = new Set(); const fehler = [];
  for (const g of j.gestes || []) {
    if (!g.id || ids.has(g.id)) fehler.push(`id manquant/double : ${g.id}`); ids.add(g.id);
    for (const k of ["titre_de", "appels", "ecrit", "ecran", "declencheur", "profil", "droit"]) if (g[k] == null || g[k] === "") fehler.push(`${g.id} : champ ${k} manquant`);
  }
  for (const a of j.ablaeufe || []) for (const s of a.schritte || []) if (!ids.has(s.geste) && !String(s.geste).includes(".")) fehler.push(`${a.id} : geste inconnu ${s.geste}`);
  console.log(`${teil} : ${inv.length} lignes d'inventaire, ${fehlt.length} manquantes, ${(j.gestes || []).length} gestes, ${(j.ablaeufe || []).length} Abläufe`);
  for (const x of fehlt) console.log("FEHLT", x.ort, x.familien.join(","), x.code);
  for (const e of fehler) console.log("FORME", e);
  process.exit(fehlt.length || fehler.length ? 1 : 0);
}
