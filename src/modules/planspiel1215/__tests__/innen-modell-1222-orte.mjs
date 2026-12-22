// C2-PS-INTERIEURS-3 · 22.12.2026 — TOUS les bâtiments dessinés (planspiel:innen_modell_1222) dans Chromium, sur des mondes INVENTÉS
// (lesen/innen/modell1222/__tests__/_orte.js) : rien ne se recouvre, rien ne déborde, un objet touché ouvre sa fiche.
//   node src/modules/planspiel1215/__tests__/innen-modell-1222-orte.mjs --tmp <dir de travail> [--bilder docs/captures/interieurs-1222] [--nur a,b]
// Sortie 0 = tout tient. Aucun réseau hors 127.0.0.1.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright"; import { build } from "vite";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const HIER = path.dirname(fileURLToPath(import.meta.url)), W = path.resolve(HIER, ".."), DEPOT = path.resolve(W, "../../.."), TMP = path.resolve(arg("tmp", "/tmp/innen-modell-1222-orte")), B = arg("bilder", null) && path.resolve(arg("bilder"));
fs.mkdirSync(TMP, { recursive: true }); if (B) fs.mkdirSync(B, { recursive: true });
fs.writeFileSync(path.join(TMP, "leer.js"), "export const expect = () => { throw new Error('nur im Bank'); };");
fs.writeFileSync(path.join(TMP, "entry.jsx"), `import React from "react"; import { createRoot } from "react-dom/client";
import V from "${W}/lesen/innen/modell1222/bild/Ansicht.jsx"; import { ORTE } from "${W}/lesen/innen/modell1222/__tests__/_orte.js"; import { ortVon } from "${W}/lesen/innen/modell1222/uebernehmen.js";
import { SCHICHT_CSS } from "${W}/host/innenSchicht.jsx"; import { PS_CSS } from "${W}/host/planspiel.gen.js";
const NAMEN = { chefin: "Geschäftsführung", statistiker: "Statistik und Rechnung", projektmanager: "Projektleitung", administrator: "Administration", qm: "Qualität", antraege: "Anträge", werkstatt: "Werkstatt des Zwillings", zwilling: "Der Zwilling" };
const d = document.createElement("style"); d.textContent = PS_CSS + SCHICHT_CSS; document.head.append(d); window.ORTE = Object.keys(ORTE);
const o = new URLSearchParams(location.search).get("ort") || "wochenplan", M = ORTE[o](), prof = o in { chefin: 1, statistiker: 1, projektmanager: 1, administrator: 1, teamleiter: 1 }, titel = NAMEN[o] || o[0].toUpperCase() + o.slice(1);
createRoot(document.getElementById("w")).render(<div className="pli" data-thema="dunkel"><div className="pli-rumpf"><V innen={{ modell1222: { ...M, kw: "2026-W52", ort: ortVon(prof ? { domaene: "profil", ziel: o } : { domaene: o === "werkstatt" ? "zwilling" : o, ziel: o === "werkstatt" ? "netz" : null }, M, titel) } }} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel, ziel: "x" }]} onZiel={() => {}} onZurueck={() => {}} gestern={() => {}} /></div></div>);`);
const nm = (n) => path.join(DEPOT, "node_modules", n);
await build({ configFile: false, logLevel: "error", root: TMP, resolve: { alias: { react: nm("react"), "react-dom": nm("react-dom"), vitest: path.join(TMP, "leer.js") } }, define: { "process.env.NODE_ENV": '"production"', "import.meta.env.VITE_SUPABASE_URL": '"https://x.invalid"', "import.meta.env.VITE_SUPABASE_ANON_KEY": '"x"' },
  build: { target: "esnext", outDir: path.join(TMP, "out"), emptyOutDir: true, minify: false, rollupOptions: { input: path.join(TMP, "entry.jsx"), output: { entryFileNames: "e.js", format: "es" }, preserveEntrySignatures: false } } });
const srv = http.createServer((q, a) => { const f = path.join(TMP, "out", path.normalize(q.url.split("?")[0])); if (f.endsWith(".js") && fs.existsSync(f)) { a.setHeader("content-type", "text/javascript"); a.end(fs.readFileSync(f)); return; } a.setHeader("content-type", "text/html");
  a.end('<!doctype html><html lang=de><meta charset=utf-8><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%;background:#08121B}.ps1215{--jf:Inter,system-ui,sans-serif;position:relative;height:100vh}</style><div class=ps1215 id=w></div><script type=module src=/e.js></script>'); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(); let rot = 0;
const punkt = (n, ok, was = "") => { if (!ok) rot++; console.log(`${ok ? "ok  " : "ROT "} ${n} ${was}`); };
const messen = (p) => p.evaluate(() => { const l = [...document.querySelectorAll(".gb-schild,.gb-raum,.gb-tor")].filter((e) => getComputedStyle(e).visibility !== "hidden").map((e) => [e.textContent.slice(0, 24), e.getBoundingClientRect()]), aus = [];
      l.forEach(([a, x], i) => l.slice(i + 1).forEach(([b, y]) => { const bb = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (bb > 2 && h > 2) aus.push(`${a} × ${b}`); }));
      const tafel = (e) => e.getBoundingClientRect(), dinge = [...document.querySelectorAll(".gb-ding")].map((g) => [g.dataset.ding, tafel(g.querySelector(".gb-ring"))]);
      for (const e of document.querySelectorAll(".gb-schild")) { const b = tafel(e); if (getComputedStyle(e).visibility === "hidden") continue; for (const [id, d] of dinge) if (id !== e.dataset.oid && Math.min(b.right, d.right - 4) - Math.max(b.left, d.left + 4) > 2 && Math.min(b.bottom, d.bottom - 4) - Math.max(b.top, d.top + 4) > 2) aus.push(`${e.textContent.slice(0, 20)} auf ${id}`); }
      for (const e of document.querySelectorAll(".gb-schild b,.gb-schild span,.gb-raum b")) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" && getComputedStyle(e).fontSize !== "0px") aus.push(`abgeschnitten: ${e.textContent.slice(0, 30)}`);
      const q = document.querySelector(".pli-rumpf"); return { aus, breit: q.scrollWidth <= q.clientWidth && document.documentElement.scrollWidth <= innerWidth, raeume: document.querySelectorAll(".gb-raum").length, dinge: document.querySelectorAll(".gb-schild").length, bewegt: document.getAnimations().length }; });
const erste = await br.newPage(); erste.on("pageerror", (e) => console.log(`Seite: ${e.message}`)); await erste.goto(url); await erste.waitForFunction(() => window.ORTE, null, { timeout: 15000 }); const alle = arg("nur", null) ? arg("nur").split(",") : await erste.evaluate(() => window.ORTE); await erste.close();
await Promise.all([1440, 390].map(async (w) => {
  const tel = w < 500, p = await br.newPage({ viewport: { width: w, height: tel ? 844 : 1000 }, deviceScaleFactor: 2, reducedMotion: "reduce" }), fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
  for (const o of alle) {
    fehler.length = 0; await p.setViewportSize({ width: w, height: tel ? 844 : 1000 }); await p.goto(`${url}?ort=${o}`); const da = await p.waitForSelector(".gb-raum", { state: "attached", timeout: 8000 }).then(() => true, () => false); if (!da) { punkt(`${w} ${o} gezeichnet`, false, fehler.join(" | ")); continue; }
    await p.waitForTimeout(200);
    const r = await messen(p);
    if (tel) { if (B) await p.screenshot({ path: path.join(B, `${o}-auf-${w}.png`) }); }   // à l'arrivée, sans rien toucher : le bâtiment entier
    r.ganz = await p.evaluate(() => { const f = document.querySelector(".gb-rahmen"), F = f.getBoundingClientRect(), m = [...document.querySelectorAll(".gb-svg path:not(.gb-dach)")].map((e) => e.getBoundingClientRect()), l = Math.min(...m.map((x) => x.left)), r = Math.max(...m.map((x) => x.right), ...[...document.querySelectorAll(".gb-raum")].map((e) => e.getBoundingClientRect().right)); return l >= F.left - 1 && r <= F.right + 1 && f.scrollWidth <= f.clientWidth + 1 ? "" : `nicht ganz: ${Math.round(l - F.left)} / ${Math.round(F.right - r)}`; });
    if (B) { if (!tel) { const h = await p.evaluate(() => document.querySelector(".pli-rumpf").scrollHeight); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(100); } await p.screenshot({ path: path.join(B, `${o}-haus-${w}.png`) }); }
    let fiche = "keine Objekte"; if (r.dinge) { await p.evaluate(() => document.querySelector(".gb-schild").click()); await p.waitForTimeout(120); fiche = await p.evaluate(() => { const f = document.querySelector(".el-fiche"); return f ? f.querySelector("h3").textContent : null; }); }
    if (tel && r.dinge) { const n = await messen(p); r.aus.push(...n.aus.map((x) => `berührt: ${x}`)); r.breit = r.breit && n.breit; if (B) await p.screenshot({ path: path.join(B, `${o}-nah-${w}.png`) }); }
    punkt(`${w} ${o}: ${r.raeume} Räume, ${r.dinge} Schilder`, !r.aus.length && !r.ganz && r.breit && !r.bewegt && !!fiche && !fehler.length, [r.aus.slice(0, 4).join(" | "), r.ganz, r.breit ? "" : "Überlauf", fiche, ...fehler].filter(Boolean).join(" ; "));
  }
  await p.close();
}));
await br.close(); srv.close(); console.log(rot ? `${rot} ROT` : "alles ok"); process.exit(rot ? 1 : 0);
