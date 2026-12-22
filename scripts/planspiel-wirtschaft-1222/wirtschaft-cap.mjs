// ============================================================
//  M.7 · 22.12.2026 — app montée + CAPTURES Chromium de la Wirtschaft (planspiel:wirtschaft_1222 AUS puis AN). DONNÉES INVENTÉES.
//  Vite local 127.0.0.1, toute requête hors 127.0.0.1 coupée, paie servie par son nom seulement, jamais le site prod, rien écrit.
//  Usage : node scripts/planspiel-wirtschaft-1222/wirtschaft-cap.mjs [--tz=UTC] [--breite=390|1440] --sortie=<dossier>
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const TZ = typeof ARG.tz === "string" ? ARG.tz : "Europe/Berlin";
const BREITE = Number(ARG.breite) || 390;
const AUS = path.resolve(typeof ARG.sortie === "string" ? ARG.sortie : "captures-wirtschaft-1222");
const SZENE = "scripts/planspiel-wirtschaft-1222/szene/wirtschaft.html";
const KEY = "planspiel:wirtschaft_1222";

async function oeffnen(browser, query) {
  const ctx = await browser.newContext({ viewport: { width: BREITE, height: BREITE < 600 ? 844 : 900 }, colorScheme: "light", timezoneId: TZ, locale: "de-DE", deviceScaleFactor: 1, ...(BREITE < 600 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage(); const fehler = [];
  await page.clock.install({ time: new Date("2026-12-15T09:00:00Z") });
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(`${basis}/${SZENE}?${query}`, { timeout: 180000 });
  await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForTimeout(2500);
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  return { ctx, page, fehler };
}

const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch({ args: ["--disable-dev-shm-usage"] });
fs.mkdirSync(AUS, { recursive: true });
const TEXT = {}; let rot = 0;
const suffix = `${BREITE}-${TZ === "UTC" ? "utc" : "berlin"}`;
const bild = async (page, sel, datei) => { const el = await page.$(sel); if (!el) return; await el.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(400); await page.screenshot({ path: path.join(AUS, `${datei}-${suffix}-seite.jpg`), type: "jpeg", quality: 80 }); await page.setViewportSize({ width: BREITE, height: 5200 }); await page.waitForTimeout(400); await page.locator(sel).first().screenshot({ timeout: 15000, path: path.join(AUS, `${datei}-${suffix}.jpg`), type: "jpeg", quality: 85 }).catch((e) => console.log(`Bild ${datei}: ${e.message.slice(0, 80)}`)); await page.setViewportSize({ width: BREITE, height: BREITE < 600 ? 844 : 900 }); await page.waitForTimeout(200); };
try {
  for (const [id, p, an] of [["aus", "chefin", ""], ["an", "chefin", KEY], ["an-teamleiter", "teamleiter", KEY]].filter(([x]) => !ARG.nur || String(ARG.nur).split(",").includes(x))) {
    const { ctx, page, fehler } = await oeffnen(browser, `p=${p}&alle=1&heute=2026-12-15&an=${an}&aus=${an ? "" : KEY}`);
    const T = TEXT[id] = {};
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});
    const heute = await page.evaluate(() => window.PL_APP._heute); T.heute = heute;
    for (const ort of ["g7", "mod.projekte", "bau"]) {
      const eid = ort === "bau" ? await page.evaluate(() => { const B = window.PL_APP.baustellen = window.SZENE_BAUSTELLEN, l = B && Array.isArray(B.wochen) ? B.wochen.flatMap((w) => [...(w.mit || []), ...(w.ohne || [])]) : []; const x = l[0]; return x ? x.id : null; }) : ort;
      if (!eid) { T[ort] = "kein Ort"; continue; }
      await page.evaluate((e) => window.PL.blatt.oeffnen(e, "was"), eid); if (an) await page.waitForSelector("[data-pl-wirtschaft] [data-wirtschaft-1222]:not([data-wirt-stand=laedt])", { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(1500);
      const lies = (s) => page.$eval(s, (e) => e.innerText).catch(() => null);
      const F = "[data-pl-wirtschaft] [data-wirtschaft-1222]"; T[`${ort} fiche`] = await lies(F); await bild(page, F, `${id}-${ort}-fiche`);
      await page.evaluate(() => window.PL.blatt.schliessen()); await page.waitForTimeout(300);
      T[`${ort} innen auf`] = await page.evaluate((e) => { try { return String(window.PL_SEITE.innen(e)); } catch (x) { return String(x); } }, eid); if (an) await page.waitForSelector(".pli-rumpf [data-wirtschaft-1222]:not([data-wirt-stand=laedt])", { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(2000);
      const I = ".pli-rumpf [data-wirtschaft-1222]"; T[`${ort} innen`] = await lies(I); await bild(page, I, `${id}-${ort}-innen`);
      if (id === "an" && ort === "g7") {
        const k = `${I} [data-wirt-karte="projekt:p-nord"]`;
        if (await page.$(k)) {
          await page.click(`${k} > summary`); await page.click(`${k} [data-wirt-simulation] > summary`);
          for (const [f, v] of [["naechte", "10"], ["preisNacht", "60"], ["fahrten", "20"], ["kostenJeFahrt", "55,50"]]) await page.fill(`${k} [data-wirt-feld="${f}"]`, v);
          await page.click(`${k} [data-wirt-feld="nachtraege"]`); await page.click(`${k} [data-wirt-rechnen]`); await page.waitForTimeout(300);
          T.simulation = await lies(`${k} [data-wirt-wirkung]`); T.karte = await lies(k); await bild(page, k, "an-karte-simulation");
        }
        T.quer = await page.evaluate((s) => { const e = document.querySelector(s); return e ? [...e.querySelectorAll("*")].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX === "visible" && x.clientWidth).map((x) => x.className || x.tagName).slice(0, 8) : null; }, I);
      }
      await page.keyboard.press("Escape"); await page.waitForTimeout(400);
      await page.evaluate(() => { const z = document.querySelector(".pli .pli-zu, .pli [aria-label*='chließen']"); if (z) z.click(); }); await page.waitForTimeout(400);
    }
    T.fehler = fehler; if (fehler.length) rot++;
    const da = Object.entries(T).some(([n, t]) => / (fiche|innen)$/.test(n) && t); if ((id === "aus") === da) rot++;
    if (id === "an-teamleiter" && JSON.stringify(T).includes("€")) rot++;
    await ctx.close();
  }
} finally { await browser.close(); await server.close(); }
fs.writeFileSync(path.join(AUS, `texte-${suffix}.json`), JSON.stringify(TEXT, null, 2));
console.log(JSON.stringify(TEXT, null, 2)); console.log(rot ? `ROUGE ${rot}` : "VERT"); process.exit(rot ? 1 : 0);
