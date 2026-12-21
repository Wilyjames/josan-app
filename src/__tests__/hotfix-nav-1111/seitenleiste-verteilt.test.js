// ============================================================
//  HOTFIX-NAV (11.11.2026, ordre de Proprietaire) — la barre latérale du bureau des profils SANS « Mitarbeiter-Ansicht ».
//  Banc navigateur (feuille réelle de l'app, barre reconstituée avec les classes de App.jsx) :
//   · lignes de 44 px au moins (complément de Proprietaire ; jamais plus petites qu'en prod), 64 px au plus ;
//   · 9 entrées à 1366×768 : la liste ne défile pas, le vide sous la liste ≤ une ligne ;
//   · 9 entrées (Material) à 1920×1080 : pas de vide mort (≤ une ligne), lignes plus hautes que 40 px ;
//   · avec .mvs-grp (Administrator / Geschäftsführung) : lignes à 40 px, la liste défile comme avant (rien ne change).
//  Rouge sur coord/train-ecrans-5 @eadc4e6a19 ; vert avec src/styles/refonte/side.js (HOTFIX-NAV).
//  Mesure de l'app bâtie, tous rôles, 5 tailles + comparaison au pixel Admin/GF : HOTFIX-NAV/outils/nav.mjs.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null; let page = null; let grund = "";
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const ICON = `<svg viewBox="0 0 24 24" width="18" height="18"></svg>`;
const eintrag = (t, versteckt = 0) => `<div class="side-grp"><button class="side-grp-h" style="display:none"></button><div class="side-grp-items"><button>${ICON}<span>${t}</span></button>${"<button style='display:none'><span>x</span></button>".repeat(versteckt)}</div></div>`;
function seite(n, admin) {
  const liste = Array.from({ length: n }, (_, i) => eintrag("Eintrag " + (i + 1), i % 3)).join("");
  const mvs = admin ? `<div class="side-grp mvs-grp"><button class="side-grp-h"><span>Mitarbeiter-Ansicht</span></button><div class="side-grp-items"></div></div>` : "";
  return `<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>
<div class="shell"><aside class="side no-print"${admin ? ' data-mvs-grp=""' : ""}><div class="side-brand"><span class="linien-logo" style="display:inline-flex;flex-direction:column;gap:8px"><svg viewBox="0 0 136 60" width="136" height="60"></svg><span class="linien-schrift"><b>JOSAN</b><i>COCKPIT</i></span></span></div>
<button type="button" class="side-suche no-print"><span>Suchen …</span><kbd>Ctrl K</kbd></button>
<nav class="side-nav" id="side-nav"><button type="button" class="tut-tor no-print">${ICON}<span>Tutorial</span></button>${liste}
<div class="side-ordnung no-print"><button class="side-ordnung-b">☑ Nach Nutzung ordnen</button></div>${mvs}</nav>
<div class="side-foot"><div class="ui-tgl"><button class="ui-ic">☾</button><span class="fs-grp"><button class="fs-btn">−</button><span class="fs-wert">100 %</span><button class="fs-btn">+</button></span></div>
<div class="lang-sel"><button class="jw-knopf" title="Schriftart"><span class="jw-wert">Standard</span></button></div><button class="side-out">Abmelden</button></div></aside>
<main class="main"><div class="content"></div></main></div></body></html>`;
}
const MESS = () => { const nav = document.querySelector(".side-nav"); const foot = document.querySelector(".side-foot");
  const z = [...nav.querySelectorAll(".side-grp-items>button")].filter((b) => b.getBoundingClientRect().height > 0);
  const letzte = [...nav.children].map((e) => e.getBoundingClientRect().bottom).reduce((a, b) => Math.max(a, b), 0);
  const r = z.map((b) => b.getBoundingClientRect()); const hs = r.map((b) => Math.round(b.height));
  const ord = nav.querySelector(".side-ordnung").getBoundingClientRect();
  return { scroll: nav.scrollHeight - nav.clientHeight, vide: Math.round(foot.getBoundingClientRect().top - letzte), zeile: Math.round(r[0].height),
    zeileMin: Math.min(...hs), zeileMax: Math.max(...hs), n: z.length,
    ecart: Math.round(Math.max(...r.slice(1).map((b, i) => b.top - r[i].bottom))), ordnungAbstand: Math.round(ord.top - Math.max(...[...nav.querySelectorAll(":scope>.tut-tor, .side-grp-items>button")].map((b) => b.getBoundingClientRect().bottom))) }; };

describe("HOTFIX-NAV · la barre latérale occupe sa hauteur (profils sans Mitarbeiter-Ansicht)", () => {
  it("1366×768, 14 entrées : jamais plus petit que 44 px (la liste défile comme en prod si 44 px ne tiennent pas)", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1366, height: 768 }); await page.setContent(seite(14, false));
    const m = await page.evaluate(MESS);
    expect(m.n).toBe(14);
    expect(m.zeile, `ligne de ${m.zeile} px`).toBeGreaterThanOrEqual(44);
  }, 30000);
  it("HOTFIX-NAV-2 · 1440×900, 9 entrées + Tutorial (Kraftstoff, Lohn, Unterkunft) : pas de défilement que la prod n'avait pas — les lignes se resserrent ensemble (≥ 44 px)", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1440, height: 900 }); await page.setContent(seite(9, false));
    const m = await page.evaluate(MESS);
    expect(m.scroll, `la liste défile de ${m.scroll} px`).toBeLessThanOrEqual(0);
    expect(m.zeileMin).toBeGreaterThanOrEqual(44); expect(m.zeileMax - m.zeileMin).toBeLessThanOrEqual(1);
  }, 30000);
  it("HOTFIX-NAV-3 · 1920×1080, 16 entrées (Teamleiter) : la liste ne tient pas → écart 0, aucun défilement ajouté par l'écart", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1920, height: 1080 }); await page.setContent(seite(16, false));
    const m = await page.evaluate(MESS);
    expect(m.ecart, `écart de ${m.ecart} px entre deux entrées`).toBe(0);
    expect(m.zeileMin).toBeGreaterThanOrEqual(44);
    // HOTFIX-NAV-4 (03.12, « trop espacé ») : 11 entrées à 1080 tiennent, lignes fixes de 44 px, aucun écart
    await page.setContent(seite(11, false));
    const k = await page.evaluate(MESS);
    expect(k.scroll).toBeLessThanOrEqual(0); expect(k.ecart).toBe(0);
    expect(k.zeileMin).toBe(44); expect(k.zeileMax).toBe(44);
  }, 30000);
  it("1366×768, 9 entrées : la liste ne défile pas, groupée en haut", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1366, height: 768 }); await page.setContent(seite(9, false));
    const m = await page.evaluate(MESS);
    expect(m.scroll, `la liste défile de ${m.scroll} px`).toBeLessThanOrEqual(0);
    expect(m.zeile).toBeGreaterThanOrEqual(44);
    // HOTFIX-NAV-2 : liste groupée, lignes constantes 44–52 px, petit écart régulier ; la place restante va SOUS « Nach Nutzung ordnen »
    expect(m.zeileMax - m.zeileMin, `lignes de ${m.zeileMin} à ${m.zeileMax} px`).toBeLessThanOrEqual(1);
    expect(m.zeileMax, `ligne de ${m.zeileMax} px`).toBeLessThanOrEqual(52);
    expect(m.ecart, `écart de ${m.ecart} px entre deux entrées`).toBeLessThanOrEqual(8);
    expect(m.ordnungAbstand, `« Nach Nutzung ordnen » à ${m.ordnungAbstand} px de la dernière entrée`).toBeLessThanOrEqual(24);
  }, 30000);
  it("1920×1080, 9 entrées : lignes de 52 px, écart ≤ 8 px (≈ 1 cm au plus de pas libre), le reste sous la liste", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1920, height: 1080 }); await page.setContent(seite(9, false));
    const m = await page.evaluate(MESS);
    expect(m.zeile, `ligne de ${m.zeile} px`).toBeGreaterThan(40);
    // HOTFIX-NAV-2 : liste groupée, lignes constantes 44–52 px, petit écart régulier ; la place restante va SOUS « Nach Nutzung ordnen »
    expect(m.zeileMax - m.zeileMin, `lignes de ${m.zeileMin} à ${m.zeileMax} px`).toBeLessThanOrEqual(1);
    expect(m.zeileMax, `ligne de ${m.zeileMax} px`).toBeLessThanOrEqual(52);
    expect(m.ecart, `écart de ${m.ecart} px entre deux entrées`).toBeLessThanOrEqual(8);
    expect(m.ordnungAbstand, `« Nach Nutzung ordnen » à ${m.ordnungAbstand} px de la dernière entrée`).toBeLessThanOrEqual(24);
  }, 30000);
  it("capture de Proprietaire : 12 entrées sur une barre de 1330 px — lignes constantes ≤ 52 px, plus d'espace réparti entre les entrées", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1920, height: 1330 }); await page.setContent(seite(12, false));
    const m = await page.evaluate(MESS);
    expect(m.zeile).toBeGreaterThanOrEqual(44); expect(m.zeile).toBeLessThanOrEqual(64);
    // HOTFIX-NAV-2 : liste groupée, lignes constantes 44–52 px, petit écart régulier ; la place restante va SOUS « Nach Nutzung ordnen »
    expect(m.zeileMax - m.zeileMin, `lignes de ${m.zeileMin} à ${m.zeileMax} px`).toBeLessThanOrEqual(1);
    expect(m.zeileMax, `ligne de ${m.zeileMax} px`).toBeLessThanOrEqual(52);
    expect(m.ecart, `écart de ${m.ecart} px entre deux entrées`).toBeLessThanOrEqual(8);
    expect(m.ordnungAbstand, `« Nach Nutzung ordnen » à ${m.ordnungAbstand} px de la dernière entrée`).toBeLessThanOrEqual(24);
  }, 30000);
  it("Administrator / Geschäftsführung (.mvs-grp) : lignes à 40 px, rien ne change", async (ctx) => {
    if (!page) { ctx.skip(); return; }
    await page.setViewportSize({ width: 1920, height: 1080 }); await page.setContent(seite(9, true));
    const m = await page.evaluate(MESS);
    expect(m.zeile).toBe(40);
  }, 30000);
  it("le navigateur est là (sinon le banc se tait, il ne ment pas)", () => { expect(grund).toBe(""); });
});
