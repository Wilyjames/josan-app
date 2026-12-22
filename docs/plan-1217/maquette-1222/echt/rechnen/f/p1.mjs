import { B, zeig, leise } from "./lib.mjs";
for (const d of ["profil/einsatzleiter", "wochenplan", "mitarbeiter", "fuhrpark", "fahrgemeinschaft", "material", "kraftstoff", "projekte", "berichte", "finanzen", "verwaltung", "qm", "antraege", "signale"]) {
  const g = {}; for (const o of B[d].m.objekte) for (const p of o.punkte || []) { const k = p.titel; (g[k] ||= { n: 0, std: 0, ids: [], u: p.ursache, z: p.zustaendig, f: p.frist, s: p.schwere }); g[k].n++; g[k].std += p.stunden || 0; if (g[k].ids.length < 2) g[k].ids.push(o.id); }
  console.log("== " + d); for (const [k, v] of Object.entries(g)) console.log(leise(` ${v.n}× ${k} | ${v.std} h | ${String(v.u).slice(0, 90)} | ${v.z} | ${v.f} | ${v.s} | ${v.ids.join(" ; ").slice(0, 90)}`));
}
