// ============================================================
//  EXT-11 · 28.10.2026 — LES ÉCRANS DU MITARBEITER AU TÉLÉPHONE (390 × 844).
//
//    node scripts/ext11/ma-mobil-sonde.mjs <phase> [--base http://localhost:5311]
//
//  Playwright (Chromium du conteneur), viewport 390×844, isMobile, hasTouch,
//  contre `npx vite` en local, harnais `?dev=ma&mid=<id>` (données démo en
//  mémoire). TOUTE requête vers *.supabase.co est coupée avant de partir :
//  ni la production ni le staging ne voient passer un octet.
//
//  Par onglet (Heute, Plan, Stunden, Chat, Material, Anträge, Profil) :
//   · hscroll : la page défile en largeur ;
//   · cibles < 44 px (la boîte du label quand le geste en porte un) ;
//   · textes < 12 px (lisibilité) ;
//   · décalage de mise en page (CLS) pendant le chargement de l'onglet.
//  Captures et messung.json vont au dossier temporaire (ext11-ma-mobil-<phase>) :
//  rien de fabriqué n'entre au dépôt ; les chiffres sortent sur la sortie standard.
// ============================================================
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { tmpdir } from "node:os";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PHASE = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "apres";
const BASE = arg("--base", "http://localhost:5311");
const OUT = join(tmpdir(), "ext11-ma-mobil-" + PHASE);
mkdirSync(OUT, { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const demoMid = (() => { const m = readFileSync(resolve(ICI, "../../src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; })();

export function messen() {
  const W = innerWidth;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(e); return !(s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) && !e.closest("details:not([open]) > :not(summary)"); };
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "")
    + (e.getAttribute("data-anker") ? `[${e.getAttribute("data-anker")}]` : "");
  const zaehle = (l, n = 10) => { const m = {}; for (const k of l) m[k] = (m[k] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n); };
  const alle = [...document.querySelectorAll("body *")].filter(vis);
  const inScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox !== "visible") return true; } return false; };
  const dehors = alle.filter((e) => e.getBoundingClientRect().right > W + 1 && !inScroller(e));
  const ziele = alle.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, [role=button], [role=tab], summary"));
  const kiste = (e) => { const l = e.closest("label"); return (l && l.contains(e) ? l : e).getBoundingClientRect(); };
  const klein = ziele.filter((e) => kiste(e).height < 43.5);
  const mitText = alle.filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim().length > 1));
  const winzig = mitText.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12);
  return { breite: W, scrollWidth: document.documentElement.scrollWidth, hscroll: document.documentElement.scrollWidth > W + 1,
    dehors: dehors.length, dehorsBsp: zaehle(dehors.map(name), 6),
    ziele: ziele.length, unter44: klein.length, unter44Bsp: zaehle(klein.map((e) => `${name(e)} ${Math.round(kiste(e).height)}`)),
    unter12: winzig.length, unter12Bsp: zaehle(winzig.map((e) => `${name(e)} ${getComputedStyle(e).fontSize}`), 8) };
}

const TABS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--headless", "--no-sandbox"] });
const ergebnis = { phase: PHASE, fenster: "390x844", zeilen: [] };
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.route(/supabase\.(co|in)|workers\.dev|josan-cockpit\.de/, (r) => r.abort());
  await ctx.addInitScript(() => {
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* sans CLS */ }
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/?dev=ma&mid=${encodeURIComponent(demoMid)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="ma-tab-heute"]', { timeout: 120000 });
  await warte(2500);
  for (const t of TABS) {
    await page.evaluate(() => { window.__cls = 0; scrollTo(0, 0); });
    await page.tap(`[data-anker="ma-tab-${t}"]`);
    await warte(2500);
    const m = await page.evaluate(messen);
    m.cls = Number((await page.evaluate(() => window.__cls)).toFixed(4));
    ergebnis.zeilen.push({ tab: t, ...m });
    console.log(`${t.padEnd(9)} h${m.hscroll ? "!" : "."} sw=${m.scrollWidth} dehors ${m.dehors} <44 ${m.unter44}/${m.ziele} <12px ${m.unter12} cls ${m.cls}`);
    await page.screenshot({ path: join(OUT, `${t}.png`), fullPage: false });
  }
} finally { await browser.close(); }
writeFileSync(join(OUT, "messung.json"), JSON.stringify(ergebnis, null, 1) + "\n");
