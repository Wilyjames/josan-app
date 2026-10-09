// Lecture SEULE de deux classeurs : la KW 42 (lundi 12.10.2026) du (7), écrite
// en production à 14 h, contre celle du (8). Aucune base n'est touchée.
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { dispoLesen } from "../../src/lib/dispoImport.js";
import { unpackWeek } from "../../src/lib/woche.js";
import { wocheZaehlen, schichtenVergleich } from "../../src/lib/dispo/wocheErsetzenPlan.js";

const [a, b] = process.argv.slice(2);
const lies = (f) => {
  const wb = XLSX.read(readFileSync(f), { type: "buffer" });
  const w = (dispoLesen(wb, { von: "2026-10-12", bis: "2026-10-18" }).wochen || []).filter((x) => x.montag === "2026-10-12");
  if (w.length !== 1) throw new Error(`${f} : ${w.length} onglet(s) pour le 12.10`);
  return w[0];
};
const alt = lies(a), neu = lies(b);
const woche = (x) => (x.week && x.week.blocks ? x.week : x.blocks ? x : unpackWeek(x.week || x));
const A = woche(alt), N = woche(neu);
console.log("(7) :", JSON.stringify(wocheZaehlen(A, true)));
console.log("(8) :", JSON.stringify(wocheZaehlen(N, true)));
const v = schichtenVergleich(A, N);
console.log("\nSchichten disparues :", v.weg.length ? "\n  " + v.weg.join("\n  ") : "aucune");
console.log("Schichten nouvelles :", v.neu.length ? "\n  " + v.neu.join("\n  ") : "aucune");

// Champ par champ, Kasten par Kasten, jour par jour.
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const flach = (W) => {
  const m = new Map();
  (W.blocks || []).forEach((bl, bi) => {
    const titel = bl.title || bl.titel || bl.baustelle || `Kasten ${bi + 1}`;
    (bl.days || []).forEach((D, d) => {
      for (const [k, val] of Object.entries(D || {})) if (val !== "" && val != null && typeof val !== "object") m.set(`${titel} · ${TAGE[d]} · ${k}`, String(val));
    });
    (bl.pers || []).forEach((p, pi) => (p.perDay || []).forEach((x, d) => {
      for (const k of ["gemeldet", "abgerechnet", "von", "bis", "funktion", "notiz"]) if (x && x[k]) m.set(`${titel} · ${TAGE[d]} · Person ${pi + 1} · ${k}`, String(x[k]));
    }));
    (bl.mat || []).forEach((mm, mi) => { if (mm && mm.name) m.set(`${titel} · Material ${mi + 1}`, String(mm.name)); });
    for (const [k, val] of Object.entries(bl)) if (typeof val === "string" && val) m.set(`${titel} · ${k}`, val);
  });
  return m;
};
const fa = flach(A), fn = flach(N);
const diff = [];
for (const [k, val] of fn) if (fa.get(k) !== val) diff.push(`  ${k} : « ${fa.get(k) ?? "—"} » → « ${val} »`);
for (const [k, val] of fa) if (!fn.has(k)) diff.push(`  ${k} : « ${val} » → —`);
console.log(`\nChamps changés : ${diff.length}`);
console.log(diff.join("\n"));
