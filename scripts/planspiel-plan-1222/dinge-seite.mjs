// PLAN 1222 · DINGE — les vues du morceau seules, sur une semaine INVENTÉE (dinge/_probe.js) : aucune base, aucun compte.
//  node scripts/planspiel-plan-1222/dinge-seite.mjs <dossier de sortie>   → captures 390 et 1440, et les mesures (débordement, erreurs, temps)
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import http from "node:http";
import { build } from "vite"; import react from "@vitejs/plugin-react"; import { chromium } from "playwright";
const AUS = path.resolve(process.argv[2] || "."), ROOT = path.resolve(import.meta.dirname, "../.."), W = "/src/modules/planspiel1215/host/plan1222";
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "dinge-")); fs.mkdirSync(AUS, { recursive: true });
const EIN = `
import { createRoot } from "react-dom/client"; import { useState } from "react";
import { designSetzen } from "${W}/design/index.js"; import { DingeKarte, ProjektZoom, SchichtZoom, Abhaengigkeiten, DingeLicht } from "${W}/dinge/DingeAnsicht.jsx";
designSetzen({ an: () => true });
const app = {};
function Seite() {
  const [z, setZ] = useState({ zoom: { stufe: "unternehmen", id: null }, wahl: null, sicht: "netz" });
  window.setzen = (x) => setZ((a) => ({ ...a, ...x })); window.zustand = z;
  const k = { app, profil: "chefin", stand: null, ...z, waehlen: (wahl) => setZ((a) => ({ ...a, wahl })), zoomen: (stufe, id) => setZ((a) => ({ ...a, zoom: { stufe, id } })), sichtSetzen: (sicht) => setZ((a) => ({ ...a, sicht })), neu() {} };
  const V = z.sicht === "abhaengigkeiten" ? Abhaengigkeiten : { unternehmen: DingeKarte, projekt: ProjektZoom, schicht: SchichtZoom }[z.zoom.stufe];
  return <div className="ps1215" style={{ position: "static" }}><div data-plan1222="" className="buehne"><main><V k={k} /></main>{z.wahl ? <aside><DingeLicht k={k} /></aside> : null}</div></div>;
}
createRoot(document.getElementById("w")).render(<Seite />);`;
await build({ root: ROOT, configFile: false, logLevel: "error", publicDir: false, plugins: [{ name: "probe", enforce: "pre",
  resolveId: (id, von) => (id === "/dinge-ein.jsx" || id.endsWith("/dinge-ein.jsx") ? "\0ein.jsx" : id === "./laden.js" && /dinge\/DingeAnsicht/.test(von || "") ? "\0laden.js" : id.startsWith(W) ? ROOT + id : null),
  load: (id) => (id === "\0ein.jsx" ? { code: EIN, moduleType: "jsx" } : id === "\0laden.js" ? `import { graphBauen } from "${W}/dinge/graph.js"; import { probeWelt, grosseWelt } from "${W}/dinge/_probe.js"; const n = Number(new URLSearchParams(location.search).get("n")); const g = graphBauen(n ? grosseWelt(n) : probeWelt()); export const dingeLaden = async () => g;` : null) }, react()],
  define: { "process.env.NODE_ENV": '"production"' }, build: { outDir: TMP, emptyOutDir: true, minify: false, rollupOptions: { input: "/dinge-ein.jsx", output: { entryFileNames: "e.js", inlineDynamicImports: true } } } });
fs.writeFileSync(path.join(TMP, "index.html"), `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0;background:#0D1A26;font-family:system-ui,sans-serif;--jf:system-ui,sans-serif}.buehne{display:grid;gap:1.5rem;padding:1rem}main,aside{min-width:0}@media(min-width:60rem){.buehne{grid-template-columns:minmax(0,1fr) 24rem;padding:1.5rem}}</style><div id="w"></div><script type="module" src="e.js"></script></html>`);
const srv = http.createServer((q, r) => { const f = path.join(TMP, new URL(q.url, "http://x").pathname === "/" ? "index.html" : path.basename(q.url.split("?")[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : "text/html" }); r.end(fs.readFileSync(f)); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const U = `http://127.0.0.1:${srv.address().port}/`;
const SZENEN = [["karte", "", {}], ["karte-licht", "", { wahl: "schicht:s2" }], ["projekt", "", { zoom: { stufe: "projekt", id: "projekt:p1" } }], ["schicht", "", { zoom: { stufe: "schicht", id: "schicht:s4" } }], ["abhaengigkeiten", "", { sicht: "abhaengigkeiten", wahl: "person:m1" }],
  ["karte-600", "?n=600", {}], ["projekt-600", "?n=600", { zoom: { stufe: "projekt", id: "projekt:p3" } }], ["abhaengigkeiten-600", "?n=600", { sicht: "abhaengigkeiten" }]];
const b = await chromium.launch(); const erg = [];
await Promise.all([390, 1440].map(async (breite) => {
  const p = await b.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 2 }), fehler = []; p.on("pageerror", (e) => fehler.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) fehler.push(m.text()); });
  let letzte = null;
  for (const [name, q, z] of SZENEN) {
    if (letzte !== q) { await p.goto(U + q); await p.waitForSelector(".pdg h2"); letzte = q; }
    const ms = await p.evaluate(async (x) => { const t = performance.now(); window.setzen({ zoom: { stufe: "unternehmen", id: null }, wahl: null, sicht: "netz", ...x }); await new Promise((r) => requestAnimationFrame(() => setTimeout(r))); return Math.round(performance.now() - t); }, z);
    await p.waitForTimeout(150);
    const m = await p.evaluate(() => ({ breit: document.documentElement.scrollWidth - innerWidth, klein: [...document.querySelectorAll(".pdg button,.pdg summary")].filter((x) => { const r = x.getBoundingClientRect(); return r.height && r.height < 43.5; }).length, unleserlich: [...document.querySelectorAll(".pdg *")].filter((x) => x.childNodes.length && [...x.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(x).fontSize) < 12).length, knoten: document.querySelectorAll(".pdg *").length }));
    await p.screenshot({ path: path.join(AUS, `dinge-${name}-${breite}.png`), fullPage: true });
    erg.push({ name, breite, ms, ...m, fehler: fehler.splice(0) });
  }
}));
await b.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true });
for (const e of erg) console.log(JSON.stringify(e));
