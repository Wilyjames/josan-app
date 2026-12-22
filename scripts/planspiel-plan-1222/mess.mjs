// PLANSPIEL 1222 · la première image, sur un BUILD de production de la scène (pas le serveur de développement). DONNÉES INVENTÉES, aucun réseau.
// Usage : node scripts/planspiel-plan-1222/mess.mjs [--ohne-bau] [--dir=<dossier du build>]   → ms du clic « Planspiel » à la ville peinte (AN : avec les valeurs) (médiane de 3), CPU ×1 et ×4.
import { build } from "vite"; import react from "@vitejs/plugin-react"; import { chromium } from "playwright"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), arg = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || "").split("=")[1];
const AUS = arg("dir") || path.join(os.tmpdir(), "p22-bau"), { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
if (!process.argv.includes("--ohne-bau")) await build({ root: DEPOT, configFile: false, logLevel: "error", publicDir: false, plugins: [paieAttrappe(), react()], build: { outDir: AUS, emptyOutDir: true, rollupOptions: { input: path.join(DEPOT, "scripts/planspiel-plan-1222/szene/plan.html") } } });
const TYP = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json" };
const srv = http.createServer((q, r) => { const f = path.join(AUS, path.normalize(decodeURIComponent(new URL(q.url, "http://x").pathname))); if (!f.startsWith(AUS) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYP[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise((o) => srv.listen(0, "127.0.0.1", o)); const basis = `http://127.0.0.1:${srv.address().port}`, b = await chromium.launch(), aus = {};
for (const [name, breite, cpu] of [["1440", 1440, 1], ["390 CPU/4", 390, 4]]) for (const [art, sel] of [["AN", ".pl-svg.plan1222 .chip-n"], ["AUS", ".ps1215 .pl-svg"]]) {
  const l = []; for (let i = 0; i < 3; i++) { const ctx = await b.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 } }), p = await ctx.newPage(); await p.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort()));
    const c = await ctx.newCDPSession(p); await p.goto(`${basis}/scripts/planspiel-plan-1222/szene/plan.html?p=chefin&alle=1${art === "AN" ? "&an=planspiel:plan_konzept_1222" : ""}`); await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 }); await p.waitForTimeout(500);
    await c.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    l.push(await p.evaluate((s) => new Promise((ok) => { const t = performance.now(); document.querySelector('[data-geste="planspiel-reiter-planspiel"]').click(); const f = () => { const n = document.querySelector(s); if (n && n.getBoundingClientRect().height > 0) requestAnimationFrame(() => setTimeout(() => ok(Math.round(performance.now() - t)), 0)); else requestAnimationFrame(f); }; f(); }), sel)); await ctx.close(); }
  aus[`${name} ${art}`] = { median: [...l].sort((x, y) => x - y)[1], alle: l };
}
await b.close(); srv.close(); console.log(JSON.stringify(aus, null, 1));
