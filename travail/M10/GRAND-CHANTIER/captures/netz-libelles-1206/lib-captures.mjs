// M40-P8 (06.12) — porte visuelle D9 des accroches S104–S108 (demande de M3, 05:46Z).
// node <ce fichier> --wurzel <racine du dépôt> --bilder <dossier> --etikett avant|apres
// Scène : src/modules/tagesbericht/__tests__/browser/t15bis-accroches.html (vite dev, réseau bloqué hors 127.0.0.1), clé AN.
// DONNÉES INVENTÉES SEULEMENT.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : null; };
const WURZEL = path.resolve(arg("wurzel")); const BILDER = path.resolve(arg("bilder")); const ETIKETT = arg("etikett");
const req = createRequire(path.join(WURZEL, "package.json"));
const { createServer } = await import(req.resolve("vite"));
const { chromium } = req("playwright");
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
fs.mkdirSync(BILDER, { recursive: true });
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const ERG = [];
for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
  const name = `netz-libelles-${ETIKETT}-${breite}-${dunkel ? "dunkel" : "hell"}`;
  const e = { name, etikett: ETIKETT, breite, dunkel, schluessel: { "netz:signale_server_plan_1204": "an" } };
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 500 ? 844 : 900 }, deviceScaleFactor: 2, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const fremd = []; const konsole = [];
  await ctx.route(/.*/, (r) => { const u = r.request().url(); if (/^(data|blob):/.test(u) || u.startsWith(basis)) return r.continue(); fremd.push(u.slice(0, 80)); return r.abort(); });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); }); page.on("pageerror", (x) => konsole.push("pageerror " + String(x).slice(0, 200)));
  try {
    await page.goto(`${basis}/src/modules/tagesbericht/__tests__/browser/t15bis-accroches.html?an=1&dark=${dunkel ? 1 : 0}`, { timeout: 180000 });
    await page.waitForSelector('[data-anker="t15bis.verbindungen"] [data-verbindung-gruppe="S"] ul', { timeout: 120000 });
    await page.waitForTimeout(800);
    e.releve = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const t = (x) => (x.innerText || "").replace(/\s+/g, " ").trim();
      const vor = document.querySelector('[data-anker="t15bis.vorschlaege"]');
      const ver = document.querySelector('[data-anker="t15bis.verbindungen"]');
      const lis = ver ? [...ver.querySelectorAll('[data-verbindung-gruppe="S"] li')] : [];
      const s10x = lis.filter((li) => /\bS10[4-8]\b/.test(t(li))).map((li) => t(li).slice(0, 400));
      const raus = [...document.querySelectorAll("[data-anker^='t15bis'] *")].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1); }).map((x) => x.tagName.toLowerCase() + "." + String(x.className || "").split(" ")[0]).slice(0, 8);
      const innen = [...document.querySelectorAll("[data-anker^='t15bis'] *")].filter((x) => { const cs = getComputedStyle(x); return x.scrollWidth > x.clientWidth + 1 && !/auto|scroll|hidden/.test(cs.overflowX) && x.clientWidth > 0; }).map((x) => x.tagName.toLowerCase() + "." + String(x.className || "").split(" ")[0]).slice(0, 8);
      const vorText = vor ? t(vor) : "";
      return { overflowSeite: document.documentElement.scrollWidth - vw, elementeHorsEcran: raus, debordementInterne: innen,
        verbindungenS104bisS108: s10x, verbindungenZeilenS: lis.length,
        vorschlaegeWenn: [...(vor ? vor.querySelectorAll("li") : [])].map(t).filter((x) => /S10[4-8]|vom Server gelesen/.test(x)).map((x) => x.slice(0, 400)),
        vorschlaegeHatServerText: /vom Server gelesen/.test(vorText), alterTextObjekt: /stehen im Objekt/.test(document.body.innerText), neuerTextFakt: /steht im Fakt, nicht im Objekt/.test(document.body.innerText),
        theme: document.documentElement.dataset.theme || "hell" };
    });
    const vor = await page.$('[data-anker="t15bis.vorschlaege"]');
    await vor.screenshot({ path: path.join(BILDER, name + "-vorschlaege.png") });
    // Verbindungen : la fin du groupe « Ein Fakt startet einen Ablauf » (2 lignes d'avant S104, puis S104–S108 s'il y en a)
    const clip = await page.evaluate(() => { const lis = [...document.querySelectorAll('[data-anker="t15bis.verbindungen"] [data-verbindung-gruppe="S"] li')];
      const i = lis.findIndex((li) => /\bS104\b/.test(li.innerText || "")); const von = lis[i >= 0 ? Math.max(0, i - 2) : Math.max(0, lis.length - 3)];
      const bis = lis[lis.length - 1]; const y0 = von.getBoundingClientRect().top + scrollY - 16; const y1 = bis.getBoundingClientRect().bottom + scrollY + 16;
      return { x: 0, y: Math.max(0, y0), width: document.documentElement.clientWidth, height: Math.round(y1 - Math.max(0, y0)) }; });
    await page.screenshot({ path: path.join(BILDER, name + "-verbindungen-fin.png"), fullPage: true, clip });
  } catch (err) { e.fehler = String((err && err.message) || err).slice(0, 300); try { await page.screenshot({ path: path.join(BILDER, name + "-FEHLER.png"), fullPage: true }); } catch { /* */ } }
  e.pageerrors = konsole.filter((x) => x.startsWith("pageerror")); e.konsoleFehler = konsole.filter((x) => !x.startsWith("pageerror")).slice(0, 6); e.netzFremd = fremd.length;
  ERG.push(e); console.log(JSON.stringify(e).slice(0, 600));
  await ctx.close();
}
fs.writeFileSync(path.join(BILDER, `releve-${ETIKETT}.json`), JSON.stringify(ERG, null, 1));
await browser.close(); await server.close();
console.log("FINI");
