// C2-PS-INNEN-W3 · 22.12.2026 — les bâtiments de W3 (planspiel:innen_modell_1222) dessinés dans Chromium par le dessin du socle, données INVENTÉES
// (__tests__/_w3Szene.js) : captures 1440 et 390, contrôle des débordements, des étiquettes et du clavier.
//   node src/modules/planspiel1215/__tests__/innen-w3-1222-szene.mjs --tmp <dir> [--bilder <dir>]        Sortie 0 = tout tient. Aucun réseau hors 127.0.0.1.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright"; import { build } from "vite";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), DEPOT = path.resolve(W, "../../.."), TMP = path.resolve(arg("tmp", "/tmp/innen-w3-1222")), B = arg("bilder", null) && path.resolve(arg("bilder"));
fs.mkdirSync(TMP, { recursive: true }); if (B) fs.mkdirSync(B, { recursive: true });
fs.writeFileSync(path.join(TMP, "entry.jsx"), `import React from "react"; import { createRoot } from "react-dom/client";
import V from "${W}/lesen/innen/modell1222/bild/Ansicht.jsx"; import { szene } from "${W}/lesen/innen/modell1222/domaenen/__tests__/_w3Szene.js";
import { SCHICHT_CSS } from "${W}/host/innenSchicht.jsx"; import { PS_CSS } from "${W}/host/planspiel.gen.js";
const s = szene(new URLSearchParams(location.search).get("ort")), d = document.createElement("style"); d.textContent = PS_CSS + SCHICHT_CSS; document.head.append(d);
createRoot(document.getElementById("w")).render(<div className="pli" data-thema="dunkel"><div className="pli-rumpf"><V innen={s} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: s.ort1222.titel }]} onZiel={() => {}} onZurueck={() => {}} thema="dunkel" gestern={() => {}} /></div></div>);`);
const nm = (n) => path.join(DEPOT, "node_modules", n);
await build({ configFile: false, logLevel: "error", root: TMP, resolve: { alias: { react: nm("react"), "react-dom": nm("react-dom") } }, define: { "process.env.NODE_ENV": '"production"', "import.meta.env.VITE_SUPABASE_URL": '"https://x.invalid"', "import.meta.env.VITE_SUPABASE_ANON_KEY": '"x"' },
  build: { target: "esnext", outDir: path.join(TMP, "out"), emptyOutDir: true, minify: false, rollupOptions: { input: path.join(TMP, "entry.jsx"), output: { entryFileNames: "e.js", format: "es" }, preserveEntrySignatures: false } } });
const srv = http.createServer((q, a) => { const f = path.join(TMP, "out", path.normalize(q.url.split("?")[0])); if (f.endsWith(".js") && fs.existsSync(f)) { a.setHeader("content-type", "text/javascript"); a.end(fs.readFileSync(f)); return; } a.setHeader("content-type", "text/html");
  a.end('<!doctype html><html lang=de><meta charset=utf-8><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%;background:#08121B}.ps1215{--jf:Inter,system-ui,sans-serif;position:relative;height:100vh}</style><div class=ps1215 id=w></div><script type=module src=/e.js></script>'); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(); let rot = 0;
const punkt = (n, ok, was = "") => { if (!ok) rot++; console.log(`${ok ? "ok  " : "ROT "} ${n} ${was}`); };
const ORTE = ["antraege", "finanzen", "kommunikation", "verwaltung", "qm", "signale", "chefin", "statistiker", "projektmanager", "administrator"];
for (const w of [1440, 390]) for (const ort of ORTE) {
  const tel = w < 500, p = await br.newPage({ viewport: { width: w, height: tel ? 844 : 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" }), fehler = [], N = `${ort} ${w}`;
  p.on("pageerror", (e) => fehler.push(e.message));
  await p.goto(`${url}?ort=${ort}`); await p.waitForSelector(".gb-schild", { state: "attached", timeout: 10000 }).catch(() => { throw new Error(`${N} nicht gezeichnet: ${fehler.join(" | ")}`); }); await p.waitForTimeout(250);
  const bild = async (n) => { if (!B) return; if (!tel) { const h = await p.evaluate(() => document.querySelector(".pli-rumpf").scrollHeight); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(120); } await p.screenshot({ path: path.join(B, `${ort}-${n}-${w}.png`) }); };
  punkt(`${N} kein Überlauf der Seite`, await p.evaluate(() => { const r = document.querySelector(".pli-rumpf"); return document.documentElement.scrollWidth <= innerWidth && r.scrollWidth <= r.clientWidth; }));
  const st = await p.evaluate(() => { const l = [...document.querySelectorAll(".gb-schild,.gb-raum,.gb-tor")].map((e) => [e.textContent.slice(0, 30), e.getBoundingClientRect()]), aus = []; l.forEach(([a, x], i) => l.slice(i + 1).forEach(([b, y]) => { const u = Math.min(x.right, y.right) - Math.max(x.left, y.left), v = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (u > 2 && v > 2) aus.push(`${a} × ${b}`); })); return aus; });
  punkt(`${N} kein Schild verdeckt ein anderes`, !st.length, st.join(" | "));
  await bild("haus");
  const id = await p.evaluate(() => (document.querySelector('.gb-schild[data-z="blockiert"]') || document.querySelector(".gb-schild:not(.gb-gruppe)")).getAttribute("data-oid"));
  await p.focus(`.gb-schild[data-oid="${id}"]`); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
  punkt(`${N} Enter öffnet die Karte`, await p.evaluate((x) => (document.querySelector("[data-el-fiche]") || { dataset: {} }).dataset.elFiche === x, id));
  await bild("karte");
  await p.keyboard.press("Escape"); await p.waitForTimeout(80); punkt(`${N} Escape schließt`, !(await p.$("[data-el-fiche]"))); punkt(`${N} keine Fehler`, !fehler.length, fehler.join(" | ")); await p.close();
}
await br.close(); srv.close(); process.exit(rot ? 1 : 0);
