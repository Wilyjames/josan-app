// ============================================================
//  K-PS-QUARTIERE · 21.12.2026 — CAPTURES 390 px des lots L6, L7, L10, L14 (ordre n°138), avant / après.
//  Le banc de capture de la carte (scripts/planspiel-carte-1221/carte-390.mjs) : même serveur vite local (127.0.0.1), même paie
//  servie par son nom seulement, même scène (szene/lot.html = carte.jsx + la porte faul de l'app). Toute requête hors 127.0.0.1
//  est coupée. DONNÉES INVENTÉES. Jamais le site prod.
//  Usage : node scripts/planspiel-lots-1221/lot-390.mjs --lot=gedaechtnis [--nur=id1,id2] [--tz=Europe/Berlin]
//  Sortie : docs/plan-1217/compte3/captures-planspiel-<lot>-1221/<id>.jpg + texte.json.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const LOT = String(ARG.lot || "");
if (!/^[a-z0-9-]+$/.test(LOT)) throw new Error("--lot=<nom> manque");
const AUS = path.join(DEPOT, `docs/plan-1217/compte3/captures-planspiel-${LOT}-1221`);
const SZENE = "scripts/planspiel-lots-1221/szene/lot.html";
const TZ = typeof ARG.tz === "string" ? ARG.tz : "Europe/Berlin";
const { VUES } = await import(path.join(HIER, `vues-${LOT}.mjs`));

async function oeffnen(browser, basis, query) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light", timezoneId: TZ, locale: "de-DE", hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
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
      await page.screenshot({ path: path.join(AUS, `${v.id}.jpg`), type: "jpeg", quality: 60, fullPage: !!v.voll });
      const text = await page.evaluate((sel) => { const x = sel ? document.querySelector(sel) : null; return ((x || document.body).innerText || "").replace(/\s+/g, " ").trim().slice(0, 2500); }, v.text || null);
      const pruef = v.pruef ? await page.evaluate(v.pruef) : null;
      texte[v.id] = { titel: v.titel, query: v.query, tz: TZ, ok, notiz, fehler, pruef, text };
      process.stderr.write(`${v.id} : ${ok ? "ok" : "ÉCHEC"} ${notiz} ${pruef ? JSON.stringify(pruef) : ""}\n`);
      await ctx.close();
    }
    const alt = fs.existsSync(path.join(AUS, "texte.json")) ? JSON.parse(fs.readFileSync(path.join(AUS, "texte.json"), "utf8")) : {};
    fs.writeFileSync(path.join(AUS, "texte.json"), JSON.stringify({ ...alt, ...texte }, null, 1) + "\n");
  } finally { await browser.close(); await server.close(); }
}
await main();
