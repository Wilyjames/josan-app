// ============================================================
//  L11 P-V2-PILOT-PULT · 21.12.2026 — CAPTURES 390 px avant/après (même montage que scripts/planspiel-carte-1221/carte-390.mjs :
//  vite local 127.0.0.1, paie servie par son nom seulement, toute requête hors 127.0.0.1 coupée, jamais le site prod).
//  Avant = clé planspiel:v2_pilot_pult_1221 AUS ; après = AN. Scène szene/pilot.html (DONNÉES INVENTÉES).
//  Usage : node scripts/planspiel-pilot-pult-1221/pilot-390.mjs [--tz=Europe/Berlin]
//  Sortie : docs/plan-1217/compte3/captures-planspiel-pilot-pult-1221/<id>.jpg + texte.json.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
// HÔTES L11 (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : --sortie=<dossier>, --fix=<clé fix:> (ajoutée aux vues AN),
// --praefix=<p> (noms des captures), --nur=id1,id2.
const AUS = path.join(DEPOT, typeof ARG.sortie === "string" ? ARG.sortie : "docs/plan-1217/compte3/captures-planspiel-pilot-pult-1221");
const FIX = typeof ARG.fix === "string" && /^fix:[a-z0-9_]+$/.test(ARG.fix) ? ARG.fix : null;
const PRAEFIX = typeof ARG.praefix === "string" && /^[a-z-]+$/.test(ARG.praefix) ? ARG.praefix : "";
const NUR = typeof ARG.nur === "string" ? new Set(ARG.nur.split(",")) : null;
const SZENE = "scripts/planspiel-pilot-pult-1221/szene/pilot.html";
const KEY = "planspiel:v2_pilot_pult_1221";
const TZ = typeof ARG.tz === "string" ? ARG.tz : "Europe/Berlin";

const unten = async (p) => { await p.waitForSelector(".ps-pult .pp-reiter", { timeout: 60000 }); await p.waitForTimeout(2500); for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector(".ps-pult").scrollIntoView({ block: "end" })); await p.waitForTimeout(700); } };
const pilot = (reiter, ziel) => async (p) => {
  await p.waitForSelector('[data-anker="planspiel-pilot-pult"]', { timeout: 60000 });
  if (reiter) { await p.click(`[data-pilot-reiter="${reiter}"]`); await p.waitForTimeout(1500); }
  if (ziel) await p.waitForSelector(ziel, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.evaluate((z) => document.querySelector(z).scrollIntoView({ block: "start" }), ziel); await p.waitForTimeout(700); }
};
const VUES = [
  { id: "avant-steuerpult-unten", titel: "AUS : bas du Steuerpult (aucune section Pilot)", query: "p=chefin&alle=1", tun: unten, text: ".ps-pult" },
  { id: "apres-17-1-reihenfolge", titel: "AN · §17.1 : Steuerpult › Pilot der V2 › Reihenfolge L0–L7", query: `p=chefin&alle=1&an=${KEY}`, tun: pilot(null, '[data-anker="planspiel-pilot-pult"]'), text: '[data-anker="planspiel-pilot-pult"]' },
  { id: "apres-17-3-phasen", titel: "AN · §17.3 : Steuerpult › Pilot der V2 › Phasen und Ablauf › Fünf Phasen", query: `p=chefin&alle=1&an=${KEY}`, tun: pilot("phasen", '[data-pilot="phasen"]'), text: '[data-anker="planspiel-pilot-pult"]' },
  { id: "apres-17-4-ablauf", titel: "AN · §17.4 : Steuerpult › Pilot der V2 › Phasen und Ablauf › Ablauf Tag für Tag", query: `p=chefin&alle=1&an=${KEY}`, tun: pilot("phasen", '[data-pilot="tage"]'), text: '[data-anker="planspiel-pilot-pult"]' },
  { id: "apres-17-4-uebergang", titel: "AN · §17.4 : Steuerpult › Pilot der V2 › Phasen und Ablauf › Übergang in die Vorbereitung", query: `p=chefin&alle=1&an=${KEY}`, tun: pilot("phasen", '[data-pilot="uebergang"]'), text: '[data-anker="planspiel-pilot-pult"]' },
  { id: "apres-einsatzleitung", titel: "AN · autre profil (Einsatzleitung) : aucune section Pilot", query: `p=einsatzleiter&alle=1&an=${KEY}`, tun: unten, text: ".ps-pult" },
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
  for (const v0 of VUES) {
    if (NUR && !NUR.has(v0.id)) continue;
    const v = { ...v0, id: `${PRAEFIX}${v0.id}`, query: FIX && /&an=/.test(v0.query) ? `${v0.query},${FIX}` : v0.query };
    const { ctx, page, fehler } = await oeffnen(browser, basis, v.query);
    let ok = true, notiz = "";
    try { notiz = (await v.tun(page)) || ""; } catch (e) { ok = false; rot++; notiz = String(e.message).slice(0, 200); }
    const pilotDa = await page.$('[data-anker="planspiel-pilot-pult"]');
    const bild = `${v.id}.jpg`;
    if (TZ === "Europe/Berlin") await page.screenshot({ path: path.join(AUS, bild), type: "jpeg", quality: 60 });
    const text = await page.evaluate((sel) => { const x = sel ? document.querySelector(sel) : null; return ((x || document.body).innerText || "").replace(/\s+/g, " ").trim().slice(0, 2500); }, v.text || null);
    texte[v.id] = { titel: v.titel, tz: TZ, ok, notiz, fehler, pilotSektion: !!pilotDa, text };
    process.stderr.write(`${v.id} [${TZ}] : ${ok ? "ok" : "ÉCHEC"} pilot=${!!pilotDa} fehler=${fehler.length} ${notiz}\n`);
    await ctx.close();
  }
  const datei = path.join(AUS, TZ === "Europe/Berlin" ? "texte.json" : "texte-utc.json");
  const alt = PRAEFIX && fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, "utf8")) : {};
  fs.writeFileSync(datei, JSON.stringify({ ...alt, ...texte }, null, 1) + "\n");
} finally { await browser.close(); await server.close(); }
process.exit(rot ? 1 : 0);
