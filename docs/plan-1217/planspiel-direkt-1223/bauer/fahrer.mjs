// Probe: Ein Fahrer fällt aus. Was sagt „Vom Ziel her“ dann? (nur Form und Sätze, Namen verdeckt)
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url"; process.env.TZ = "Europe/Berlin";
const D = path.dirname(fileURLToPath(import.meta.url)) + "/", W = D + "../";
vm.runInThisContext(fs.readFileSync(D + "kern.js", "utf8") + "\n" + fs.readFileSync(W + "rechner.js", "utf8") + "\n;globalThis.KERN=KERN;globalThis.RECHNER=RECHNER;");
const kern = JSON.parse(fs.readFileSync(W + "echt/bau/zusatz-kern.json", "utf8")), H = JSON.parse(fs.readFileSync(W + "echt/bau/haeuser.json", "utf8"));
RECHNER.los({ kern, ma: H.ma.map((m) => m.n), bs: H.bs.map((b) => b.n) });
const mask = (t) => { let s = String(t); H.ma.map((m, i) => [m.n, i]).filter((q) => q[0] && q[0].length > 3).sort((a, b) => b[0].length - a[0].length).forEach(([n, i]) => { s = s.split(n).join("‹P" + i + "›"); }); return s; };
const zid = process.argv[2] || "naechte3", A0 = RECHNER.AN0, z0 = RECHNER.frage({ art: "ziel", zid }, A0);
console.log("ZIEL", zid, "Schritte", z0.s.length, "min", JSON.stringify(z0.min), "| Fahrer in den Schritten:", [...new Set(z0.s.filter((s) => s.fz && s.fz.art !== "bleibt").map((s) => s.fz.fahrer))], "| neue Personen:", [...new Set(z0.s.flatMap((s) => s.bes.map((q) => q.p)))]);
console.log(" Schritte:", z0.s.map((s) => mask(s.text)).join(" || ").slice(0, 700));
const fahrer = [...new Set(z0.s.filter((s) => s.fz && s.fz.art !== "bleibt").map((s) => s.fz.fahrer))].filter((x) => x >= 0), neu = [...new Set(z0.s.flatMap((s) => s.bes.map((q) => q.p)))];
for (const p of [...fahrer.slice(0, 2), ...neu.slice(0, 1)]) { const t = performance.now(), z = RECHNER.frage({ art: "ziel", zid }, { ...A0, aus: [p] });
  console.log("\n— ‹P" + p + "› fällt aus →", Math.round(performance.now() - t), "ms · haelt", z.haelt, "· erreichbar", z.erreichbar, "· min", JSON.stringify(z.min), "· Schritte", z.s.length, "\n  satz:", mask(z.satz), "\n  fehlt:", JSON.stringify(z.fehlt.map((x) => [x.code, x.fn, x.n, mask(x.text), x.rolle, x.o.length])), "\n  nicht:", JSON.stringify(z.nicht.map((x) => [x.bn, x.gr.map(mask)])).slice(0, 500)); }
// Fahrer aus den Zuordnungen des Fuhrparks
const P3 = (id) => kern.p[+String(id).slice(1)], bel = kern.welt.fahrzeug.belegt.filter((b) => b.rolle === "zuordnung").map((b) => ({ p: P3(b.personId), f: b.ressourceId }));
console.log("\nZuordnungen:", bel.length, "· Fahrer (MA-Index):", bel.map((b) => b.p).join(","));
let n = 0; for (const b of bel) { if (n >= +(process.argv[3] || 3)) break; const t = performance.now(), z = RECHNER.frage({ art: "ziel", zid }, { ...A0, aus: [b.p] }); if (z.min.offen === z0.min.offen && z.fehlt.length === z0.fehlt.length) continue; n++;
  console.log("\n— Fahrer ‹P" + b.p + "› (" + b.f + ") fällt aus →", Math.round(performance.now() - t), "ms · erreichbar", z.erreichbar, "· min", JSON.stringify(z.min), "· Schritte", z.s.length, "\n  satz:", mask(z.satz), "\n  fehlt:", JSON.stringify(z.fehlt.map((x) => [x.code, x.fn, x.n, mask(x.text), x.rolle, x.o.length])), "\n  nicht:", JSON.stringify(z.nicht.map((x) => [x.bn, x.gr.map(mask)])).slice(0, 400), "\n  Schritte:", [...new Set(z.s.map((s) => mask(s.text)))].join(" || ").slice(0, 400)); }
console.log("gefunden:", n);
