// =============================================================================
//  M3.audit-ma · 12.11.2026 — PILOTE DES MODALES ET TIROIRS du profil Mitarbeiter (non commité).
//  Même fonction messen() que la sonde, mêmes 10 largeurs × 2 thèmes, tactile ≤ 1180, souris au-delà.
//  Une ligne JSON par mesure, view = « <écran>⧉<modale> », dans le même .jsonl que la sonde.
//  DÉCISION A …1mqz : un navigateur ne se lance QUE par vitest (garde @6dfaaf9adb), jamais par `node`.
//  Lancement : scripts/m3-css/instrument.test.js, M3_INSTRUMENT=scripts/m3-css/pilote-modale.mjs,
//  M3_ARGS='["<liste.json>","<sortie.jsonl>","<parallèle>"]'.
// =============================================================================
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import { messen } from "./messen.js";

const LISTE = JSON.parse(fs.readFileSync(ARGV[2], "utf8"));      // [{tab, nom, anker, klasse, texte}]
const OUT = ARGV[3];
const PAR = +(ARGV[4] || 3);
const BREITEN = [320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920];
const THEMES = ["hell", "dunkel"];
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const SEL = '.macontent button, .macontent [role="button"], .macontent a[href], .mx-main button, header button';
// Un calque ne compte OUVERT que s'il porte .on / .modal-bg / [aria-modal] ET plus de 80 px de haut :
// maDesign2/Blatt.jsx:43 monte .mx-sheet.mx-q-blatt en permanence (13 px fermé). Voiles maison compris.
const OVERLAY = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), '
  + '[aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, '
  + '.k2-modal, .pa2-schleier, .tut-schleier, .nbell-panel';
const URL_MA = () => "/?dev=ma&mid=" + maMid() + "&welt=ma";
const schreib = fs.createWriteStream(OUT, { flags: "a" });
const fremd = [];

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((d) => {
    try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                                     // AVANT newPage : HTTP + WebSocket
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await frisch(page, theme);
  return { ctx, page };
}

/** Recharge la page MA et attend sa barre d'onglets : chaque case repart d'un écran nu
 *  (Escape ne referme pas tous les calques, et la carte qui ouvre le détail devient alors inatteignable). */
async function frisch(page, theme) {
  await page.goto(basis + URL_MA());
  await weltPruefen(page);                                       // monde produktion, 127.0.0.1:9, sans bandeau
  await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
}

// L'ouvreur se cherche sur TOUT le document, par ancre d'abord (elle survit au changement de gabarit :
// au-dessus de 1024 px l'en-tête passe dans .mx-side), puis par classe, puis par libellé.
// Le code part dans la page tel quel (une seule fonction, un seul tableau d'arguments) : le sérialiser
// et le rappeler avec quatre arguments séparés le faisait échouer à chaque fois.
const CHERCHE = ([sel, anker, klasse, texte]) => {
  const vu = (e) => e && e.getClientRects().length && !e.disabled;
  if (anker) { const e = document.querySelector(`[data-anker="${anker}"]`); return vu(e) ? e : null; }
  const l = [...document.querySelectorAll(klasse ? klasse + ", " + sel : sel)]
    .filter((e) => vu(e) && !e.closest('[data-anker="ma-tabbar"], .mx-side, .mx-tabbar'));
  return (klasse ? l.find((e) => e.matches(klasse)) : null)
    || l.find((e) => ((e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) || e.getAttribute("aria-label") || e.getAttribute("title") || "") === texte)
    || null;
};

async function oeffneModale(page, m) {
  await page.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), m.tab);
  await page.waitForTimeout(900);
  const args = [SEL, m.anker || "", m.klasse || "", m.texte || ""];
  // l'ouvreur peut arriver après le premier rendu (données de l'écran) : on l'attend jusqu'à 6 s
  for (let i = 0; i < 12; i++) {
    if (await page.evaluate((a) => !!(0, eval)("(" + a[4] + ")")([a[0], a[1], a[2], a[3]]), [...args, CHERCHE.toString()])) break;
    await page.waitForTimeout(500);
  }
  const ok = await page.evaluate((a) => { const e = (0, eval)("(" + a[4] + ")")([a[0], a[1], a[2], a[3]]); if (!e) return false; e.click(); return true; }, [...args, CHERCHE.toString()]);
  if (!ok) throw new Error("ouvreur introuvable");
  await page.waitForTimeout(900);
  const da = await page.evaluate((o) => [...document.querySelectorAll(o)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 80; }), OVERLAY);
  if (!da) throw new Error("calque non peint");
}

async function lauf(theme, touch, breiten) {
  let { ctx, page } = await oeffnen(theme, touch);
  const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(theme, touch)); };
  for (const m of LISTE) {
    const view = `${m.tab}⧉${m.nom}`;
    const fait = new Set();
    try {
      for (const breite of breiten) {
        await page.setViewportSize({ width: breite, height: HOEHE(breite) });
        await frisch(page, theme);
        await oeffneModale(page, m);
        await page.evaluate(() => { window.__cls = 0; window.scrollTo(0, 0); });
        await page.waitForTimeout(450);
        const mes = await page.evaluate(messen, { max: 12, vars: false, dunkel: theme === "dunkel" });
        const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
        const pfad = await page.evaluate(() => location.pathname);
        schreib.write(JSON.stringify({ profil: "ma", theme, view, pfad, breite, touch, cls, ...mes }) + "\n");
        fait.add(breite);
      }
    } catch (e) {
      for (const breite of breiten) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: "ma", theme, view, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
      await neu();
    }
    console.log(`[${theme}/${touch ? "tactile" : "souris"}] ${view} : ${fait.size}/${breiten.length}`);
  }
  await ctx.close();
}

const bT = BREITEN.filter((b) => b <= 1180), bM = BREITEN.filter((b) => b > 1180);
const jobs = [];
for (const t of THEMES) { jobs.push([t, true, bT]); jobs.push([t, false, bM]); }
const t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => { while (jobs.length) { const [t, tc, br] = jobs.shift(); await lauf(t, tc, br); } }));
await new Promise((r) => schreib.end(r));
await browser.close();
await server.close();
console.log(`modales finies en ${Math.round((Date.now() - t0) / 1000)} s`);
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
