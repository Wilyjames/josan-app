// C2-PS-INNEN-W1 · 22.12.2026 — les bâtiments de W1 (planspiel:innen_modell_1222) dessinés dans Chromium par la vue du socle, sur la semaine INVENTÉE
// des bancs (domaenen/__tests__/_welt.js) : captures et contrôles (largeur, étiquettes, fiche, erreurs).
//   node src/modules/planspiel1215/__tests__/innen-w1-1222-szene.mjs --tmp <dir> [--bilder <dir>] ; 0 = tout tient. Aucun réseau hors 127.0.0.1.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright"; import { build } from "vite";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), DEPOT = path.resolve(W, "../../.."), TMP = path.resolve(arg("tmp", "/tmp/innen-w1-1222")), B = arg("bilder", null) && path.resolve(arg("bilder"));
fs.mkdirSync(TMP, { recursive: true }); if (B) fs.mkdirSync(B, { recursive: true });
const D = `${W}/lesen/innen/modell1222/domaenen`, ORTE = { wochenplan: ["wochenplan"], baustellen: ["baustelle"], baustelle: ["baustelle", "nord"], berichte: ["berichte"], mitarbeiter: ["mitarbeiter"], person: ["mitarbeiter", "m1"], sakra: ["sakra"], projekte: ["projekte"] };
// la semaine des bancs importe vitest : ici, seulement ses données
const welt = fs.readFileSync(`${D}/__tests__/_welt.js`, "utf8"), daten = welt.slice(welt.indexOf("export const HEUTE"), welt.indexOf("const ARTEN = ["));
fs.writeFileSync(path.join(TMP, "daten.js"), daten);
fs.writeFileSync(path.join(TMP, "entry.jsx"), `import React from "react"; import { createRoot } from "react-dom/client"; import { opt } from "./daten.js";
import V from "${W}/lesen/innen/modell1222/bild/Ansicht.jsx"; import { sakraInnen } from "${W}/host/innenW1Modell1222.js"; import { ortVon } from "${W}/lesen/innen/modell1222/uebernehmen.js"; import { SCHICHT_CSS } from "${W}/host/innenSchicht.jsx"; import { PS_CSS } from "${W}/host/planspiel.gen.js";
${["wochenplan", "baustelle", "berichte", "mitarbeiter", "sakra", "projekte"].map((d) => `import * as ${d} from "${D}/${d}.js";`).join(" ")}
const M = { wochenplan, baustelle, berichte, mitarbeiter, sakra, projekte }, TITEL = { baustelle: "Baustellen", berichte: "Tagesberichte und LN", mitarbeiter: "Mitarbeiter", projekte: "Projekte und Aufträge", sakra: sakraInnen(null, { rechte: ["plan"] }).titel };
const [domaene, ziel = null] = ${JSON.stringify(ORTE)}[new URLSearchParams(location.search).get("ort")], m = M[domaene].modell(opt({ ziel })), ort = ortVon({ domaene, ziel }, m, TITEL[domaene]), modell = { titel: TITEL[domaene], modell1222: { ...m, kw: m.kw || "2026-W52", ort } };
const d = document.createElement("style"); d.textContent = PS_CSS + SCHICHT_CSS; document.head.append(d);
createRoot(document.getElementById("w")).render(<div className="pli" data-thema="dunkel"><div className="pli-rumpf"><V innen={modell} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: ort.titel }]} onZiel={() => {}} onZurueck={() => {}} thema="dunkel" gestern={() => {}} /></div></div>);`);
const nm = (n) => path.join(DEPOT, "node_modules", n);
await build({ configFile: false, logLevel: "error", root: TMP, resolve: { alias: { react: nm("react"), "react-dom": nm("react-dom") } }, define: { "process.env.NODE_ENV": '"production"', "import.meta.env.VITE_SUPABASE_URL": '"https://x.invalid"', "import.meta.env.VITE_SUPABASE_ANON_KEY": '"x"' },
  build: { target: "esnext", outDir: path.join(TMP, "out"), emptyOutDir: true, minify: false, rollupOptions: { input: path.join(TMP, "entry.jsx"), output: { entryFileNames: "e.js", format: "es" }, preserveEntrySignatures: false } } });
const srv = http.createServer((q, a) => { const f = path.join(TMP, "out", path.normalize(q.url.split("?")[0])); if (f.endsWith(".js") && fs.existsSync(f)) { a.setHeader("content-type", "text/javascript"); a.end(fs.readFileSync(f)); return; } a.setHeader("content-type", "text/html");
  a.end('<!doctype html><html lang=de><meta charset=utf-8><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%;background:#08121B}.ps1215{--jf:Inter,system-ui,sans-serif;position:relative;height:100vh}</style><div class=ps1215 id=w></div><script type=module src=/e.js></script>'); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const br = await chromium.launch(); let rot = 0; const punkt = (n, ok, was = "") => { if (!ok) rot++; console.log(`${ok ? "ok  " : "ROT "} ${n} ${was}`); };
const eins = async (ort, w) => {
  const tel = w < 500, hoehe = tel ? 844 : 1000, p = await br.newPage({ viewport: { width: w, height: hoehe }, deviceScaleFactor: 2, reducedMotion: "reduce" }), fehler = [], wo = `${ort} ${w}`;
  p.on("pageerror", (e) => fehler.push(e.message)); p.on("console", (m) => { if (m.type() === "error" && !/favicon|404/.test(m.text())) fehler.push(m.text().slice(0, 160)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/?ort=${ort}`); await p.waitForSelector(".gb-schild", { state: "attached", timeout: 15000 }).catch(() => { throw new Error(`${wo} nicht gezeichnet: ${fehler.join(" | ")}`); }); await p.waitForTimeout(700);
  const bild = async (n) => { if (B) await p.screenshot({ path: path.join(B, `${ort}-${n}-${w}.png`) }); };
  punkt(`${wo} kein Überlauf der Seite`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".pli-rumpf").scrollWidth <= document.querySelector(".pli-rumpf").clientWidth));
  const st = await p.evaluate(() => { const l = [...document.querySelectorAll(".gb-schild,.gb-raum,.gb-tor")].map((e) => [e.textContent.slice(0, 24), e.getBoundingClientRect()]), aus = []; l.forEach(([a, x], i) => l.slice(i + 1).forEach(([b, y]) => { const w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 2 && h > 2) aus.push(`${a} x ${b} ${Math.round(w)}/${Math.round(h)}`); })); return aus; });
  punkt(`${wo} kein Schild verdeckt ein anderes`, !st.length, st.join(" | ")); await bild("haus");
  const id = await p.evaluate(() => { const l = [...document.querySelectorAll(".gb-schild[data-z]")].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== "hidden"); return (l.find((e) => e.dataset.z === "blockiert") || l[0]).dataset.oid; });
  await p.focus(`.gb-schild[data-oid="${id}"]`); await p.keyboard.press("Enter"); await p.waitForTimeout(500);
  if (tel) { await p.click("[data-el-fiche] .el-klapp"); await p.waitForTimeout(200); }   // au téléphone la fiche s'ouvre courte : « Mehr zeigen »
  punkt(`${wo} die Karte öffnet sich mit Grund`, await p.evaluate((i) => { const f = document.querySelector("[data-el-fiche]"); return !!f && f.dataset.elFiche === i && f.querySelectorAll(".el-frage").length >= 4; }, id), id); await bild("karte");
  punkt(`${wo} keine Fehler`, !fehler.length, fehler.join(" | ")); await p.close();
};
for (const ort of Object.keys(ORTE)) await Promise.all([1440, 390].map((w) => eins(ort, w)));
await br.close(); srv.close(); process.exit(rot ? 1 : 0);
