// ============================================================
//  hotfix:uhrzeit_lesen_1215 — captures du Wochenplan (Einsatzleitung) : prod d'aujourd'hui (clé AUS) / clé AN, même
//  monde factice. (Copie réduite de scripts/einsatz-ruhig-1215/captures.mjs ; carte : la prod du 15.12, plus
//  hotfix:einsatz_ruhig_1215 AN comme en prod.)
//  Le monde démo (?dev=dispo) reçoit, AVANT le premier dessin, des heures mal écrites dans des Schichten avec personne :
//  « AB 08:00 », « 21:00 », vide (restent illisibles), « 00: 00 - 08:00 » et « Ab 09h00 - 17h30 » (deviennent lisibles
//  sous la clé). Données inventées. Horloge figée : mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1.
//  Mesures : le texte de la ligne, la position du Wochenplan en rem, et <main> AN moins la ligne = <main> AUS (ids neutralisés).
//  Usage : node scripts/uhrzeit-lesen-1215/captures.mjs [sortie]   (défaut docs/captures/uhrzeit-lesen-1215)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/uhrzeit-lesen-1215"));
const basisKarte = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, "hotfix:einsatz_ruhig_1215": "an", ...(an ? { "hotfix:uhrzeit_lesen_1215": "an" } : {}) });
// les heures posées dans le monde démo (semaine 0 = la semaine du jour, semaine 1 = la suivante)
const HEURES = ["AB 08:00", "", "00: 00 - 08:00", "21:00", "Ab 09h00 - 17h30", "Ab 10h00"];

const plugin = { name: "karte-und-uhrzeit-banc", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  if (id.endsWith("/src/lib/demoData.js")) return code + "\n;{const __o=demoData;demoData=function(){const d=__o.apply(this,arguments);try{if(typeof window!=='undefined'&&window.__UHR__)window.__UHR__(d);}catch{/* banc */}return d;};}\n";
  return null; } };
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [plugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const HOEHE = { 390: 844, 1440: 900 };

async function oeffnen({ breite, an }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript(([k, heuren]) => {
    window.__KARTE__ = k;
    window.__UHR__ = (d) => {
      let i = 0;
      for (const w of (d.weeks || []).slice(0, 2)) for (const b of w.blocks || []) for (let t = 0; t < 7 && i < heuren.length; t++) {
        const D = b.days && b.days[t];
        if (!D || !D.uhrzeit || !(b.pers || []).some((p) => p && p.perDay && p.perDay[t] && p.perDay[t].gemeldet)) continue;
        if (/storn|ausfall/i.test(String(D.status || ""))) continue;
        D.uhrzeit = heuren[i++];
        break;
      }
    };
  }, [karteFuer(an), HEURES]);
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(2500);
  const klick = (v) => page.evaluate((x) => { const b = document.querySelector(`.side [data-view="${x}"]`); if (b) b.click(); window.scrollTo(0, 0); }, v);
  await klick("lage"); await page.waitForTimeout(1200);
  await klick("plan"); await page.waitForTimeout(9000);
  await klick("lage"); await page.waitForTimeout(800);
  await klick("plan"); await page.waitForSelector("[data-anker=plan]", { timeout: 60000 }); await page.waitForTimeout(5000);
  await page.evaluate(() => { for (const b of document.querySelectorAll(".nbell-ruf-x")) try { b.click(); } catch { /* */ } window.scrollTo(0, 0); });
  await page.waitForTimeout(800);
  return { ctx, page };
}

const messen = (page) => page.evaluate(() => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const top = (s) => { const e = document.querySelector(s); return e ? (e.getBoundingClientRect().top + scrollY) / rem : null; };
  const text = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  const m = (document.querySelector("main") || document.body).cloneNode(true);
  const k = m.querySelector('[data-anker="zwilling.uhrzeit-offen"]'); if (k) k.remove();
  const html = m.outerHTML.replace(/ (id|aria-controls|aria-labelledby|aria-describedby|for)="[^"]*"/g, "");
  return { rem, planTopRem: top("[data-anker=plan]"), zeile: text("[data-anker='zwilling.uhrzeit-offen'] .zer-z"), sw: document.scrollingElement.scrollWidth, iw: innerWidth, html };
});

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
for (const breite of [1440, 390]) {
  const name = `plan-${breite}-clair`;
  let mass = {}; const versuche = [];
  for (let versuch = 0; versuch < 3; versuch++) {
    mass = {};
    for (const an of [false, true]) {
      const { ctx, page } = await oeffnen({ breite, an });
      await page.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "aus"}.png`) });
      mass[an ? "an" : "aus"] = await messen(page);
      if (an) {
        await page.evaluate(() => { const b = document.querySelector('[data-anker="zwilling.uhrzeit-offen-details"]'); if (b) b.click(); });
        await page.waitForTimeout(500);
        const el = await page.$('[data-anker="zwilling.uhrzeit-offen"]');
        if (el) await el.screenshot({ path: path.join(OUT, `${name}-an-details-offen.png`) });
      }
      await ctx.close();
    }
    versuche.push(mass.aus.html === mass.an.html ? "gleich" : "anders");
    if (mass.aus.html === mass.an.html) break;
  }
  const gleich = mass.aus.html === mass.an.html;
  if (!gleich) { fs.writeFileSync(path.join(OUT, `${name}-aus-main.html`), mass.aus.html); fs.writeFileSync(path.join(OUT, `${name}-an-ohne-zeile.html`), mass.an.html); }
  const z = { name, breite, htmlGleich: gleich, versuche, htmlLaenge: mass.aus.html.length, planRunterRem: +(mass.an.planTopRem - mass.aus.planTopRem).toFixed(2) };
  for (const k of ["aus", "an"]) { const { html, ...rest } = mass[k]; void html; z[k] = rest; }
  zeilen.push(z);
  console.log(name, JSON.stringify(z));
}
if (fs.existsSync(path.join(OUT, "plan-1440-clair-aus.png"))) {
  const page = await browser.newPage({ viewport: { width: 2940, height: 960 }, deviceScaleFactor: 1 });
  const b64 = (f) => "data:image/png;base64," + fs.readFileSync(path.join(OUT, f)).toString("base64");
  await page.setContent(`<body style="margin:0;background:#f4efe4;font:600 18px Inter,sans-serif;color:#2a2418;display:flex;gap:20px;padding:10px">
    <figure style="margin:0"><figcaption style="padding:6px 0">Avant — prod (hotfix:uhrzeit_lesen_1215 AUS)</figcaption><img src="${b64("plan-1440-clair-aus.png")}" width="1440"></figure>
    <figure style="margin:0"><figcaption style="padding:6px 0">Après — hotfix:uhrzeit_lesen_1215 AN</figcaption><img src="${b64("plan-1440-clair-an.png")}" width="1440"></figure></body>`);
  await page.screenshot({ path: path.join(OUT, "cote-a-cote-plan-1440-clair.png"), fullPage: true });
  await page.close();
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
