// Combien d'éléments le navigateur restyle quand UN élément entre dans l'écran, et quelles règles en sont la cause.
//   node scripts/app-start-1223/stil-zahl.mjs <photo.json> [--in ".content"] [--breite 1440 --hoehe 900] [--suche]
// photo.json : { html, css: [texte de chaque feuille] } d'un écran ouvert (document.documentElement.outerHTML et cssRules). Données de banc seulement.
import fs from "node:fs"; import { chromium } from "playwright";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, F = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), O = arg("in", ".content");
const b = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {}), p = await b.newPage({ viewport: { width: +arg("breite", 1440), height: +arg("hoehe", 900) } });
await p.route("**/*", (r) => r.abort()); await p.setContent("<!doctype html>" + F.html.replace(/(<style[^>]*>)[\s\S]*?(<\/style>)/g, "$1$2"));
await p.evaluate((l) => { for (const x of l) { const s = document.createElement("style"); s.textContent = x; document.head.appendChild(s); } window.R = []; const g = (q) => { for (const r of q.cssRules) { if (r.selectorText) window.R.push([r, r.selectorText, true]); if (r.cssRules && r.cssRules.length) g(r); } }; for (const s of document.styleSheets) g(s); document.body.offsetHeight; }, F.css);
const c = await p.context().newCDPSession(p), ev = []; c.on("Tracing.dataCollected", (x) => ev.push(...x.value));
const zahl = async () => { ev.length = 0; await c.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "blink"] } });
  await p.evaluate((o) => { const z = document.querySelector(o), d = document.createElement("div"); d.textContent = "x"; z.appendChild(d); document.body.offsetWidth; }, O);
  const zu = new Promise((r) => c.once("Tracing.tracingComplete", r)); await c.send("Tracing.end"); await zu; await p.evaluate((o) => { document.querySelector(o).lastChild.remove(); document.body.offsetWidth; }, O); return ev.filter((e) => e.name === "UpdateLayoutTree").reduce((a, e) => a + (e.args.elementCount || 0), 0); };
const nur = (l) => p.evaluate((l) => { const w = new Set(l); window.R.forEach((r, i) => { if (w.has(i) !== r[2]) { r[2] = w.has(i); r[0].selectorText = r[2] ? r[1] : ".zz9q"; } }); document.body.offsetHeight; }, l);
const n = await p.evaluate(() => window.R.length), alle = [...Array(n).keys()], E = await p.evaluate(() => document.querySelectorAll("*").length); console.log(`${E} éléments, ${n} règles ; un <div> de plus dans ${O} : ${await zahl()} éléments restylés`);
if (process.argv.includes("--suche")) { const such = async (l) => { await nur(l); const k = await zahl(); if (k < 300) return; if (l.length === 1) { console.log(String(k).padStart(6), await p.evaluate((i) => window.R[i][1], l[0])); return; } const h = l.length >> 1; await such(l.slice(0, h)); await such(l.slice(h)); }; await such(alle); }
await b.close();
