// R9 local de ui:ze_team_desktop (M3.css, 19.11.2026) — 127.0.0.1 SEULEMENT, démo palette, MA-13 = Sakra fictif, 09.11.2026 07:30.
// Usage : node scripts/captures-ze-team-desktop-1118/r9.mjs <dossier-de-sortie>   (les PNG restent HORS dépôt)
//  ① captures AUS et AN à 390, 1024, 1280, 1440, 1920 (page + carte) ;
//     preuve 390 : dans la MÊME page, capture AUS, pose de l'attribut, capture AN → comparaison pixel par pixel ;
//  ② vitesse : clic sur le jour du Sakra → carte « Zeiterfassung — mein Team » posée et peinte (2 rAF), 5 mesures
//     AUS et 5 AN (contexte neuf à chaque mesure), médiane ; AN est posé AVANT la première peinture (MutationObserver).
// La clé est ÉMULÉE par son attribut (zeTeamDesktopAttribute : data-zed), comme les bancs du dépôt : la démo ne lit pas app_config.
import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = process.argv[2];
if (!OUT) { console.error("usage : r9.mjs <dossier-de-sortie hors dépôt>"); process.exit(2); }
if (path.resolve(OUT).startsWith(WURZEL + path.sep)) { console.error("refus : le dossier de sortie est dans le dépôt (PNG 0 dans le dépôt)"); process.exit(2); }
mkdirSync(OUT, { recursive: true });
const KARTE = '[data-anker="ma-sakra-zeit"]';
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const ADRESSE = "http://127.0.0.1:" + server.httpServer.address().port + "/ma/plan?dev=ma&welt=palette&mid=ma-13";
const browser = await chromium.launch();
const fremd = [];

async function seite(breite, an) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 820 ? 844 : 900 }, timezoneId: "Europe/Berlin", deviceScaleFactor: 1, reducedMotion: "reduce", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  if (an) await p.addInitScript((sel) => { new MutationObserver(() => document.querySelectorAll(sel + ":not([data-zed])").forEach((k) => k.setAttribute("data-zed", ""))).observe(document, { childList: true, subtree: true }); }, KARTE);
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(ADRESSE);
  await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 }); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
  return { ctx, p };
}
const tage = (p) => p.locator(".mx-pl-days button, .mx-pl-days article");
const blattOffen = (p) => p.evaluate(() => !!document.querySelector(".mx-sheet.on"));
const zu = async (p) => { if (await blattOffen(p)) { await p.keyboard.press("Escape").catch(() => {}); await p.waitForTimeout(700); } };
/** Le jour du Sakra (mit), un jour sans la carte (ohne), et le mode : la carte s'ouvre-t-elle dans une FEUILLE (blatt)
 *  ou dans la colonne du Plan ? Le mode est lu, pas déduit de la largeur (à 1024 la feuille s'ouvre encore). */
async function sakraTag(p) {
  let mit = -1, ohne = -1, blatt = false; const n = Math.min(await tage(p).count(), 7);
  for (let i = 0; i < n; i++) {
    await zu(p);
    await tage(p).nth(i).click({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(700);
    const da = (await p.locator(KARTE).count()) > 0;
    if (da && mit < 0) { mit = i; blatt = await p.evaluate((sel) => !!document.querySelector(sel).closest(".mx-sheet"), KARTE); }
    if (!da && ohne < 0) ohne = i;
    if (mit >= 0 && (blatt || ohne >= 0)) break;
  }
  if (mit < 0) throw new Error("aucun jour ne montre la carte « Zeiterfassung — mein Team »");
  return { mit, ohne, blatt };
}
const md5 = (f) => createHash("md5").update(readFileSync(f)).digest("hex");
const ergebnis = { captures: {}, beweis390: null, tempo: {} };

// ① captures
for (const breite of [390, 1024, 1280, 1440, 1920]) {
  for (const an of [false, true]) {
    const { ctx, p } = await seite(breite, an);
    try {
      const { mit, blatt } = await sakraTag(p);
      if (!blatt) { await tage(p).nth(mit).click(); await p.waitForTimeout(800); }
      const k = p.locator(KARTE).last(); await k.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(800);
      const name = `${an ? "an" : "aus"}-${breite}`;
      await p.screenshot({ path: path.join(OUT, name + ".png") });
      await k.screenshot({ path: path.join(OUT, name + "-karte.png") });
      ergebnis.captures[name] = await p.evaluate((sel) => { const k = [...document.querySelectorAll(sel)].pop(); const r = k.getBoundingClientRect(); return { blatt: !!k.closest(".mx-sheet"), seitenleiste: !!document.querySelector(".mx-side"), zed: k.hasAttribute("data-zed"), breite: Math.round(r.width), hoehe: Math.round(r.height), querScroll: document.documentElement.scrollWidth > innerWidth }; }, KARTE);
      if (breite === 390 && !an) {   // preuve 390 : même page, attribut posé, nouvelle capture
        const f = (n) => path.join(OUT, `beweis-390-${n}.png`);
        await p.screenshot({ path: f("aus") }); await k.screenshot({ path: f("aus-karte") });
        await p.evaluate((sel) => document.querySelectorAll(sel).forEach((x) => x.setAttribute("data-zed", "")), KARTE);
        await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        await p.screenshot({ path: f("an") }); await k.screenshot({ path: f("an-karte") });
        const pix = await p.evaluate(async ([x, y, xk, yk]) => {
          const bild = async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data }; };
          const vgl = async (s1, s2) => { const [u, v] = [await bild(s1), await bild(s2)]; if (u.w !== v.w || u.h !== v.h) return { gleich: false, grund: "taille" }; let n = 0; for (let i = 0; i < u.d.length; i++) if (u.d[i] !== v.d[i]) n++; return { gleich: n === 0, abweichendeWerte: n, pixel: u.w * u.h }; };
          return { seite: await vgl(x, y), karte: await vgl(xk, yk) };
        }, [f("aus"), f("an"), f("aus-karte"), f("an-karte")].map((d) => "data:image/png;base64," + readFileSync(d).toString("base64")));
        ergebnis.beweis390 = { ...pix, md5gleich: md5(f("aus")) === md5(f("an")) && md5(f("aus-karte")) === md5(f("an-karte")) };
      }
    } finally { await ctx.close(); }
  }
}

// ② vitesse (1280 = desktop où AN agit ; 390 = téléphone, contrôle ; le mode feuille/colonne est lu)
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
for (const breite of [1280, 390]) {
  for (const an of [false, true]) {
    const werte = [];
    for (let i = 0; i < 5; i++) {
      const { ctx, p } = await seite(breite, an);
      try {
        const { mit, ohne, blatt } = await sakraTag(p);
        if (blatt) await zu(p);
        else { await tage(p).nth(ohne).click(); await p.waitForTimeout(600); }
        const h = await tage(p).nth(mit).elementHandle();
        const ms = await p.evaluate(([el, sel]) => new Promise((fertig) => {
          const t0 = performance.now(); el.click();
          const warte = () => { const k = document.querySelector(sel); if (k) { k.getBoundingClientRect(); requestAnimationFrame(() => requestAnimationFrame(() => fertig(performance.now() - t0))); } else requestAnimationFrame(warte); };
          warte();
        }), [h, KARTE]);
        werte.push(Math.round(ms * 10) / 10);
      } finally { await ctx.close(); }
    }
    ergebnis.tempo[`${breite}-${an ? "an" : "aus"}`] = { werte, median: median(werte) };
  }
}
ergebnis.md5 = {};
for (const f of readdirSync(OUT).filter((x) => x.endsWith(".png")).sort()) ergebnis.md5[f] = md5(path.join(OUT, f));
ergebnis.fremd = fremd;
writeFileSync(path.join(OUT, "r9.json"), JSON.stringify(ergebnis, null, 1));
await browser.close(); await server.close();
console.log(JSON.stringify({ beweis390: ergebnis.beweis390, tempo: ergebnis.tempo, captures: ergebnis.captures, fremd: fremd.length }, null, 1));
