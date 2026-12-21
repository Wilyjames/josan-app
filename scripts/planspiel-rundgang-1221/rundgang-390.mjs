// ============================================================
//  L12 P-RUNDGANG-RECETTE · 21.12.2026 — CAPTURES 390 px avant/après, avec la scène du banc de la carte
//  (scripts/planspiel-carte-1221/szene/carte.html : carte read_from de prod relevée + clés du Planspiel simulées AN ; DONNÉES
//  INVENTÉES ; vite local 127.0.0.1, paie servie par son nom seulement, toute requête hors 127.0.0.1 coupée, jamais le site prod).
//  Avant = clé planspiel:rundgang_recette_1221 AUS ; après = AN. Chaque vue CLIQUE ce que ferait le Chef (onglet, « nachspielen »).
//  Usage : node scripts/planspiel-rundgang-1221/rundgang-390.mjs [--tz=UTC]
//  Sortie : docs/plan-1217/compte3/captures-planspiel-rundgang-recette-1221/<id>.jpg (Berlin) + texte.json / texte-utc.json.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const AUS = path.join(DEPOT, "docs/plan-1217/compte3/captures-planspiel-rundgang-recette-1221");
const SZENE = "scripts/planspiel-carte-1221/szene/carte.html";
const KEY = "planspiel:rundgang_recette_1221";
const TZ = typeof ARG.tz === "string" ? ARG.tz : "Europe/Berlin";
const A = '[data-anker="planspiel-rundgang-recette"]';

const zeig = async (p, sel) => { for (let i = 0; i < 3; i++) { await p.evaluate((z) => document.querySelector(z).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(600); } };
const unten = async (p) => { await p.waitForSelector(".ps-pult .pp-reiter", { timeout: 60000 }); await p.waitForTimeout(2500); for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector(".ps-pult").scrollIntoView({ block: "end" })); await p.waitForTimeout(700); } };
const reiter = (k, nachher) => async (p) => {
  await p.waitForSelector(A, { timeout: 60000 });
  await p.click(`[data-rundgang-reiter="${k}"]`); await p.waitForTimeout(500);
  return nachher ? nachher(p) : zeig(p, `[data-rundgang-teil="${k}"]`);
};
const zaehlen = (p) => p.evaluate(() => ({ nachgespielt: document.querySelectorAll("[data-nachspiel]").length, wieErwartet: document.querySelectorAll('[data-wert-gleich="ja"]').length, anders: document.querySelectorAll('[data-wert-gleich="nein"]').length }));
const VUES = [
  { id: "avant-steuerpult-unten", titel: "AUS : bas du Steuerpult (aucun Rundgang)", query: "p=chefin&alle=1", tun: unten, text: ".ps-pult" },
  { id: "apres-3-3-versuche", titel: "AN · §3.3 : Steuerpult › Rundgang der Prüfungen › Sechs Versuche › « Alle sechs nachgespielt zeigen » (E1)", tun: reiter("versuche", async (p) => { await p.click('[data-geste="rundgang-alle-nachspielen"]'); await p.waitForTimeout(800); await zeig(p, '[data-fall="E1"]'); return zaehlen(p); }) },
  { id: "apres-3-3-versuche-e5", titel: "AN · §3.3 : … › Sechs Versuche › E5 nachgespielt", tun: reiter("versuche", async (p) => { await p.click('[data-geste="rundgang-alle-nachspielen"]'); await p.waitForTimeout(800); await zeig(p, '[data-fall="E5"]'); return zaehlen(p); }) },
  { id: "apres-3-4-historisch", titel: "AN · §3.4 : … › Zwei alte Fälle › H2 « Nachgespielt zeigen »", tun: reiter("historisch", async (p) => { await p.click('[data-mit="H2"]'); await p.waitForTimeout(800); await zeig(p, '[data-rundgang-teil="historisch"]'); return zaehlen(p); }) },
  { id: "apres-18-1", titel: "AN · §18.1 : … › 60 Fälle › 18.1 Rechnungen und Ressourcen", tun: reiter("faelle", async (p) => { await p.click('[data-abschnitt="18.1"]'); await p.waitForTimeout(500); await zeig(p, '[data-rundgang-teil="faelle"]'); }) },
  { id: "apres-18-2", titel: "AN · §18.2 : … › 60 Fälle › 18.2 Entscheidungen und Gleichzeitigkeit", tun: reiter("faelle", async (p) => { await p.click('[data-abschnitt="18.2"]'); await p.waitForTimeout(500); await zeig(p, '[data-rundgang-teil="faelle"]'); }) },
  { id: "apres-18-3", titel: "AN · §18.3 : … › 60 Fälle › 18.3 Bedienung, Tempo und Rechte", tun: reiter("faelle", async (p) => { await p.click('[data-abschnitt="18.3"]'); await p.waitForTimeout(500); await zeig(p, '[data-rundgang-teil="faelle"]'); }) },
  { id: "apres-18-4", titel: "AN · §18.4 : … › 60 Fälle › 18.4 Fälle vom 15.12. › R37 « Nachgespielt zeigen mit E1 »", tun: reiter("faelle", async (p) => { await p.click('[data-abschnitt="18.4"]'); await p.waitForTimeout(500); await p.click('[data-fall="R37"] [data-geste="rundgang-nachspielen"]'); await p.waitForTimeout(800); await zeig(p, '[data-fall="R37"]'); return zaehlen(p); }) },
  { id: "apres-18-5", titel: "AN · §18.5 : … › Nachweise je Lieferung", tun: reiter("lieferung") },
  { id: "apres-20-1-20-6", titel: "AN · §20.1–20.6 : … › Verweise", tun: reiter("verweise") },
  { id: "apres-20-7", titel: "AN · §20.7 : … › Verweise › Reichweite und Grenzen", tun: reiter("verweise", (p) => zeig(p, '[data-sektion="20.6"]')) },
  { id: "apres-einsatzleitung", titel: "AN · autre profil (Einsatzleitung) : aucun Rundgang", query: `p=einsatzleiter&alle=1&an=${KEY}`, tun: unten, text: ".ps-pult" },
];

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

const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
fs.mkdirSync(AUS, { recursive: true });
const texte = {};
let rot = 0;
try {
  for (const v of VUES) {
    const { ctx, page, fehler } = await oeffnen(browser, basis, v.query || `p=chefin&alle=1&an=${KEY}`);
    let ok = true, notiz = "";
    try { notiz = (await v.tun(page)) || ""; } catch (e) { ok = false; rot++; notiz = String(e.message).slice(0, 200); }
    const da = !!(await page.$(A));
    if (TZ === "Europe/Berlin") await page.screenshot({ path: path.join(AUS, `${v.id}.jpg`), type: "jpeg", quality: 60 });
    const text = await page.evaluate((sel) => { const x = document.querySelector(sel); return ((x || document.body).innerText || "").replace(/\s+/g, " ").trim().slice(0, 3000); }, v.text || A);
    texte[v.id] = { titel: v.titel, tz: TZ, ok, notiz, fehler, rundgang: da, text };
    process.stderr.write(`${v.id} [${TZ}] : ${ok ? "ok" : "ÉCHEC"} rundgang=${da} fehler=${fehler.length} ${typeof notiz === "string" ? notiz : JSON.stringify(notiz)}\n`);
    await ctx.close();
  }
  fs.writeFileSync(path.join(AUS, TZ === "Europe/Berlin" ? "texte.json" : "texte-utc.json"), JSON.stringify(texte, null, 1) + "\n");
} finally { await browser.close(); await server.close(); }
process.exit(rot ? 1 : 0);
