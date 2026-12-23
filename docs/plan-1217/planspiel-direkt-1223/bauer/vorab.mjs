// Rechnet beim Bauen den Ausgangsstand (ohne Annahmen) mit demselben Rechner wie die Seite. → echt/bau/zusatz-vorab.json
// node kern/vorab.mjs [nurZeigen]
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path"; import { fileURLToPath } from "node:url"; process.env.TZ = "Europe/Berlin";
const D = path.dirname(fileURLToPath(import.meta.url)) + "/", W = D + "../";
vm.runInThisContext(fs.readFileSync(D + "kern.js", "utf8") + "\n" + fs.readFileSync(W + "rechner.js", "utf8") + "\n;globalThis.KERN=KERN;globalThis.RECHNER=RECHNER;");
const kern = JSON.parse(fs.readFileSync(W + "echt/bau/zusatz-kern.json", "utf8")), H = JSON.parse(fs.readFileSync(W + "echt/bau/haeuser.json", "utf8"));
RECHNER.los({ kern, ma: H.ma.map((m) => m.n), bs: H.bs.map((b) => b.n) });
const aus = {}, zeit = {}, A = RECHNER.AN0, frag = (f) => { const t = performance.now(), r = RECHNER.frage(f, A); zeit[JSON.stringify(f)] = Math.round(performance.now() - t); aus[RECHNER.schluessel(f, A)] = r; return r; };
for (const id of RECHNER.faelle()) { frag({ art: "fall", id }); }
const w = frag({ art: "woche" }); frag({ art: "einzeln" });
for (const id of RECHNER.faelle()) frag({ art: "gegen", id });
const z0 = frag({ art: "ziel", zid: "woche" }); for (const q of z0.ziele.slice(1)) frag({ art: "ziel", zid: q.id });
const h = frag({ art: "halt" });
for (const p of h.p.slice(0, 40)) frag({ art: "punkt", wie: p.art, i: p.i });
globalThis.AUS = aus; globalThis.ZEIT = zeit;
const { createHash } = await import("node:crypto"); aus["#"] = createHash("sha256").update(fs.readFileSync(D + "kern.js")).update(fs.readFileSync(W + "rechner.js")).update(fs.readFileSync(W + "echt/bau/zusatz-kern.json")).digest("hex").slice(0, 16);
if (process.argv[2] !== "nurZeigen") { fs.writeFileSync(W + "echt/bau/zusatz-vorab.json", JSON.stringify(aus)); }
const sum = Object.values(zeit).reduce((a, b) => a + b, 0);
console.log("Fragen:", Object.keys(aus).length, "· Zeit gesamt", sum, "ms · größte:", Object.entries(zeit).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k.slice(0, 40) + " " + v).join(" | "), "· Größe", Math.round(JSON.stringify(aus).length / 1024), "KB");
for (const id of RECHNER.faelle()) { const r = aus[RECHNER.schluessel({ art: "fall", id }, A)], g = aus[RECHNER.schluessel({ art: "gegen", id }, A)]; console.log(id.padEnd(24), r.gelesen ? "Std. in Gefahr " + (r.st / 60).toFixed(1) + " · Wege " + r.opt.map((o) => (o.ger / 60).toFixed(1) + "/" + (o.sic / 60).toFixed(1) + " P" + o.p.length + " F" + o.f.length).join(" , ") + " · Kand " + (r.kand ? r.kand.g + "/" + r.kand.m + "/" + r.kand.a : "-") + " · gegen Woche: frei " + (g.frei / 60).toFixed(1) + " → " + g.l.map((x) => (x.rest / 60).toFixed(1)).join(" , ") + " Rat " + g.rat : r.grund, r.ohne ? "· OHNE: " + r.ohne.text : ""); }
console.log("WOCHE", w.lage, "Pläne", w.opt.map((o) => (o.ger / 60).toFixed(1) + " rest " + (o.off / 60).toFixed(1) + " Schritte " + o.schritte.length + " P" + o.p.length + " F" + o.f.length), w.plaene.map((p) => p.key + ":" + p.rang), "Baustellen offen", w.bau.filter((b) => b.off).map((b) => (b.off / 60).toFixed(1)));
const ez = aus[RECHNER.schluessel({ art: "einzeln" }, A)]; console.log("EINZELN Summe", (ez.summe / 60).toFixed(1), "zusammen", (ez.zusammen / 60).toFixed(1), "doppelt", ez.doppelt.length);
console.log("ZIEL", z0.ziele.map((q) => q.id.replace(/bau:.*/, "bau") + " " + (q.off / 60).toFixed(1)), z0.erreichbar, z0.min, "Schritte", z0.s.length, z0.s.map((x) => (x.min / 60).toFixed(1) + "h P" + x.bes.length + (x.fz && x.fz.art !== "bleibt" ? " F" : "")).join(" "), "fehlt", z0.fehlt.length, "nicht", z0.nicht.length);
for (const zh of [60, 600, 2000, 99999]) { const q = RECHNER.zielWahl(z0.s, zh); console.log(" Ziel", zh / 60, "h → wenig:", q.wenig.i.length, "Schritte", q.wenig.p.length, "P", q.wenig.f.length, "F", (q.wenig.min / 60).toFixed(1), "h über", (q.wenig.ueber / 60).toFixed(1), q.knapp ? "| knapp: " + q.knapp.i.length + " Schritte " + q.knapp.p.length + "P " + q.knapp.f.length + "F " + (q.knapp.min / 60).toFixed(1) + "h" : "", q.erreicht ? "" : "NICHT ERREICHT max " + (q.max / 60).toFixed(1)); }
console.log("HALT geprüft", h.n, "voll", h.voll, "Punkte", h.p.length, h.p.slice(0, 6).map((p) => p.art + " −" + (p.verl / 60).toFixed(1) + (p.knapp ? " knapp" : "")), h.satz);
