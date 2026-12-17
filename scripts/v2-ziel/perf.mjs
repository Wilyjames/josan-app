// =============================================================================
// scripts/v2-ziel/perf.mjs — BANC DE PERFORMANCE L4 (T-B, vague 2 ; concept 16.4).
// Horizon 4 semaines, tous chantiers, sur le monde FICTIF de même forme que la prod
// (src/modules/v2/ziel/__tests__/_welt4wochen.js). Chromium (Playwright préinstallé), CPU ralenti ×4 par CDP
// (Emulation.setCPUThrottlingRate) = « téléphone moyen ». Les modules ES du dépôt sont servis tels quels (aucun bundle).
//   node scripts/v2-ziel/perf.mjs [--rate 4] [--runs 9] [--standorte 20]
// Sortie : JSON (premier passage, médiane, p95) pour : lecture (realZustand), recherche (zielSuche sans annexes),
// recherche + hypothèses décisives. Rien n'est écrit, aucun réseau hors 127.0.0.1.
// =============================================================================
import http from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { chromium } from "playwright";

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? Number(argv[i + 1]) : d; };
const RATE = opt("--rate", 4), RUNS = opt("--runs", 9), STANDORTE = opt("--standorte", 20);
const ROOT = resolve(new URL("../..", import.meta.url).pathname);

const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") { res.writeHead(200, { "content-type": "text/html" }); res.end("<!doctype html><meta charset=utf-8><title>perf</title>"); return; }
  const f = resolve(ROOT, "." + url);
  if (!f.startsWith(ROOT + "/src/")) { res.writeHead(403); res.end(); return; }
  try { const b = await readFile(f); res.writeHead(200, { "content-type": extname(f) === ".json" ? "application/json" : "text/javascript" }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(base + "/");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE });
  const r = await page.evaluate(async ({ RUNS, STANDORTE }) => {
    const { welt4Wochen } = await import("/src/modules/v2/ziel/__tests__/_welt4wochen.js");
    const { realZustand } = await import("/src/modules/v2/ziel/lesen/realZustand.js");
    const { zielSuche } = await import("/src/modules/v2/ziel/varianten.js");
    const w = welt4Wochen({ standorte: STANDORTE });
    const mess = (f) => { const t = performance.now(); const x = f(); return [performance.now() - t, x]; };
    const stat = (l) => { const s = [...l].sort((a, b) => a - b); return { erster: Math.round(l[0]), median: Math.round(s[Math.floor(s.length / 2)]), p95: Math.round(s[Math.min(s.length - 1, Math.ceil(s.length * 0.95) - 1)]) }; };
    const lesen = [], suche = [], mitAnalyse = [];
    let rz, erg;
    for (let i = 0; i < RUNS; i += 1) { const [t, x] = mess(() => realZustand(w)); lesen.push(t); rz = x; }
    for (let i = 0; i < RUNS; i += 1) { const [t, x] = mess(() => zielSuche(rz.mandat, rz.zustand, { analyse: false })); suche.push(t); erg = x; }
    for (let i = 0; i < Math.min(RUNS, 5); i += 1) { const [t] = mess(() => zielSuche(rz.mandat, rz.zustand, { analyse: true })); mitAnalyse.push(t); }
    return { stand: rz.stand, lesen: stat(lesen), suche: stat(suche), sucheMitAnnahmen: stat(mitAnalyse),
      ergebnis: { varianten: erg.varianten.map((v) => [v.key, v.volumen.text, v.kosten.text, v.zustand]), gruppen: erg.gruppen.length, begrenzt: erg.gruppen.filter((g) => !g.exakt).length, offenePosten: erg.offenePosten.length } };
  }, { RUNS, STANDORTE });
  console.log(JSON.stringify({ cpuDrosselung: RATE, laeufe: RUNS, ms: "Millisekunden", ...r }, null, 1));
} finally { await browser.close(); server.close(); }
