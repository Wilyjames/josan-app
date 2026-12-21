// ============================================================
//  K-PLANSPIEL-CARTE · 21.12.2026 — BANC DE CAPTURE 390 px du Planspiel pour la carte du concept V2
//  (docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md). Même montage que scripts/planspiel-1219/visuel-390.mjs :
//  serveur vite local (127.0.0.1) + paie servie par son nom seulement (scripts/paie-attrappe), scène szene/carte.html
//  (carte read_from de prod relevée + clés du Planspiel simulées AN, ?alle=1). DONNÉES INVENTÉES. Toute requête hors
//  127.0.0.1 est coupée. Jamais le site prod. Rien n'est écrit hors du dossier de captures.
//  Usage : node scripts/planspiel-carte-1221/carte-390.mjs [--probe] [--nur=id1,id2] [--vues=vues-lot.mjs --sortie=docs/…]
//  Sortie : docs/plan-1217/compte3/captures-planspiel-carte-1221/<id>.jpg + texte.json (texte visible de chaque vue).
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
// L2/L8/L9 1221 (C3) : --lot=<nom> → vues-<nom>.mjs, sortie captures-planspiel-<nom>-1221/ ; --tz=UTC (défaut Europe/Berlin) · L3 1221 : --sortie=<dossier>, --vues=<fichier> (fusion : les deux)
const LOT = typeof ARG.lot === "string" && /^[a-z-]+$/.test(ARG.lot) ? ARG.lot : null;
const TZ = typeof ARG.tz === "string" ? ARG.tz : "Europe/Berlin";
const BREITE = typeof ARG.breite === "string" && /^\d{3,4}$/.test(ARG.breite) ? Number(ARG.breite) : 390;
const AUS = path.join(DEPOT, typeof ARG.sortie === "string" ? ARG.sortie : LOT ? `docs/plan-1217/compte3/captures-planspiel-${LOT}-1221` : "docs/plan-1217/compte3/captures-planspiel-carte-1221");
const SZENE = "scripts/planspiel-carte-1221/szene/carte.html";
const { VUES } = await import(path.join(HIER, typeof ARG.vues === "string" ? ARG.vues : LOT ? `vues-${LOT}.mjs` : "vues.mjs"));

async function oeffnen(browser, basis, query) {
  const ctx = await browser.newContext(BREITE > 900   // C2-PS-EING 21.12 : --breite=1280 (bureau) ; défaut 390, à l'octet
    ? { viewport: { width: BREITE, height: 900 }, colorScheme: "light", timezoneId: TZ, locale: "de-DE", deviceScaleFactor: 1 }
    : { viewport: { width: 390, height: 844 }, colorScheme: "light", timezoneId: TZ, locale: "de-DE", hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  if (query.startsWith("stadt")) { await page.goto(`${basis}/scripts/planspiel-carte-1221/szene/stadt.html`, { timeout: 180000 }); await page.waitForSelector(".v2e", { timeout: 180000 }); return { ctx, page, fehler }; }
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
    if (ARG.probe) {
      const { ctx, page, fehler } = await oeffnen(browser, basis, "p=chefin&alle=1");
      const info = await page.evaluate(() => ({
        fragen: [...document.querySelectorAll("[data-frage]")].map((e) => e.getAttribute("data-frage") + "=" + (e.innerText || "").trim().slice(0, 30)),
        gesten: [...new Set([...document.querySelectorAll("[data-geste]")].map((e) => e.getAttribute("data-geste")))],
        knoepfe: [...document.querySelectorAll("button")].map((e) => (e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 40)).filter(Boolean),
        os: [...document.querySelectorAll(".ps1215 .o[data-o]")].map((e) => e.getAttribute("data-o")).slice(0, 400),
        text: document.body.innerText.replace(/\s+/g, " ").slice(0, 3000),
      }));
      fs.writeFileSync(path.join(HIER, "probe.json"), JSON.stringify({ fehler, ...info }, null, 1));
      await page.screenshot({ path: path.join(HIER, "probe.jpg"), type: "jpeg", quality: 55, fullPage: true });
      await ctx.close();
      return;
    }
    for (const v of VUES) {
      if (v.skip || (nur && !nur.has(v.id))) continue;
      const { ctx, page, fehler } = await oeffnen(browser, basis, v.query || "p=chefin&alle=1");
      let ok = true, notiz = "";
      try { notiz = (await v.tun(page)) || ""; } catch (e) { ok = false; notiz = String(e.message).slice(0, 200); }
      await page.waitForTimeout(700);
      const bild = `${v.id}.jpg`;
      if (!(LOT && TZ !== "Europe/Berlin")) await page.screenshot({ path: path.join(AUS, bild), type: "jpeg", quality: 60, fullPage: !!v.voll });   // lot en UTC : le texte seulement (texte-utc.json)
      const text = await page.evaluate((sel) => { const x = sel ? document.querySelector(sel) : null; return ((x || document.body).innerText || "").replace(/\s+/g, " ").trim().slice(0, 1500); }, v.text || null);
      texte[v.id] = { titel: v.titel, ok, notiz, fehler, text, ...(LOT ? { tz: TZ } : {}) };
      process.stderr.write(`${v.id} : ${ok ? "ok" : "ÉCHEC"} ${notiz}\n`);
      await ctx.close();
    }
    const TJ = LOT && TZ !== "Europe/Berlin" ? "texte-utc.json" : "texte.json";
    const alt = fs.existsSync(path.join(AUS, TJ)) ? JSON.parse(fs.readFileSync(path.join(AUS, TJ), "utf8")) : {};
    fs.writeFileSync(path.join(AUS, TJ), JSON.stringify({ ...alt, ...texte }, null, 1) + "\n");
  } finally { await browser.close(); await server.close(); }
}
await main();
