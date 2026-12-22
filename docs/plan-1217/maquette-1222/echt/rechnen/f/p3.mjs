import { B, zeig, leise } from "./lib.mjs";
for (const d of ["mitarbeiter", "fuhrpark", "fahrgemeinschaft", "material", "kraftstoff", "projekte", "berichte", "finanzen", "verwaltung", "qm", "antraege", "signale"]) {
  const g = {}; for (const o of B[d].m.objekte) { if (o.zustand === "ok") continue; const k = o.zustand + " | " + o.stufe + " | " + String(o.grund).replace(/\d+([.,]\d+)?/g, "#").slice(0, 70); (g[k] ||= [0, 0, []]); g[k][0]++; g[k][1] += o.stunden || 0; if (g[k][2].length < 1) g[k][2].push(o.id); }
  console.log("== " + d); for (const [k, v] of Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14)) console.log(leise(` ${v[0]}× ${k} | ${Math.round(v[1])} h | ${v[2]}`));
}
