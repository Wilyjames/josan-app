// ============================================================
//  PLANSPIEL · LAGE 1221 (lot L1 P-V2-LAGE, clé planspiel:v2_lage_1221) — captures 390 px AVANT (clé AUS) / APRÈS (clé AN)
//  de chaque partie, avec le banc de capture de la carte (scripts/planspiel-carte-1221/carte-390.mjs : même serveur vite
//  local, même paie servie par son nom, même scène + l'acteur). DONNÉES INVENTÉES ; toute requête hors 127.0.0.1 coupée :
//  les lectures rendent « nicht gelesen » (la forme de l'écran, pas des données). Jamais le site prod.
//  Usage : node scripts/planspiel-v2-lage-1221/lage-390.mjs [--nur=id1,id2]
//  Sortie : docs/plan-1217/compte3/captures-planspiel-v2-lage-1221/<id>.jpg + texte.json.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const AUS = path.join(DEPOT, "docs/plan-1217/compte3/captures-planspiel-v2-lage-1221");
const SZENE = "scripts/planspiel-v2-lage-1221/szene/lage.html";
const { VUES } = await import(path.join(HIER, "vues.mjs"));

async function oeffnen(browser, basis, query) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(`${basis}/${SZENE}?${query}`, { timeout: 180000 });
  await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForTimeout(1500);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { ctx, page, fehler };
}

async function main() {
  fs.mkdirSync(AUS, { recursive: true });
  const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
  const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
  await server.listen();
  const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
  const browser = await chromium.launch();
  const texte = {};
  const nur = typeof ARG.nur === "string" ? new Set(ARG.nur.split(",")) : null;
  try {
    for (const v of VUES) {
      if (nur && !nur.has(v.id)) continue;
      const { ctx, page, fehler } = await oeffnen(browser, basis, v.query);
      let ok = true, notiz = "";
      try { notiz = (await v.tun(page)) || ""; } catch (e) { ok = false; notiz = String(e.message).slice(0, 200); }
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(AUS, `${v.id}.jpg`), type: "jpeg", quality: 60 });
      const text = await page.evaluate((sel) => { const x = sel ? document.querySelector(sel) : null; return ((x || document.body).innerText || "").replace(/\s+/g, " ").trim().slice(0, 1500); }, v.text || null);
      const pruef = v.pruef ? await page.evaluate(v.pruef) : null;
      texte[v.id] = { titel: v.titel, ok, notiz, pruef, fehler, text };
      process.stderr.write(`${v.id} : ${ok ? "ok" : "ÉCHEC"} ${notiz} ${pruef == null ? "" : JSON.stringify(pruef)}\n`);
      await ctx.close();
    }
    const alt = fs.existsSync(path.join(AUS, "texte.json")) ? JSON.parse(fs.readFileSync(path.join(AUS, "texte.json"), "utf8")) : {};
    fs.writeFileSync(path.join(AUS, "texte.json"), JSON.stringify({ ...alt, ...texte }, null, 1) + "\n");
  } finally { await browser.close(); await server.close(); }
}
await main();
