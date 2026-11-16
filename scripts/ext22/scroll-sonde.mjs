// ============================================================
//  EXT-22 · 28.10.2026 — SCROLLEN ÜBERALL : LA SONDE.
//
//    node scripts/ext22/scroll-sonde.mjs [--base http://localhost:5322] [--fenster 1280x800,...] [--nur stamm,papierkorb]
//
//  Playwright (Chromium du conteneur) contre `npx vite` en local, harnais
//  `?dev=dispo` → profil Administrator (données démo en mémoire). Toute requête
//  vers Supabase/Cloudflare est coupée avant de partir.
//
//  Pour chaque entrée du menu : on ouvre l écran, on ouvre tous les <details>,
//  puis on cherche les boîtes dont le contenu dépasse (scrollHeight > clientHeight)
//  ALORS QU AUCUNE ne défile : overflow-y hidden/clip sur la boîte et aucun
//  ancêtre défilant qui la contienne entière. Un tel contenu est perdu : ni la
//  molette ni le doigt ne l atteignent. Les chiffres sortent sur la sortie
//  standard ; rien de fabriqué n entre au dépôt.
// ============================================================
import { chromium } from "../lib/playwright-garde.mjs";
import process from "node:process";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://localhost:5322");
const FENSTER = arg("--fenster", "1280x800,1920x1080,768x1024,390x844").split(",").map((s) => s.split("x").map(Number));
const NUR = arg("--nur", "");
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

export function verloren() {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "")
    + (e.getAttribute("data-anker") ? `[${e.getAttribute("data-anker")}]` : "");
  const raus = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!vis(e) || e.closest(".side, .side-nav, .mainbar, .modal-bg")) continue;
    const s = getComputedStyle(e);
    if (!/hidden|clip/.test(s.overflowY)) continue;
    const zuviel = e.scrollHeight - e.clientHeight;
    if (zuviel < 24 || e.clientHeight < 40) continue;
    // contenu réel coupé : un descendant texte dont le bas tombe sous le bord
    const r = e.getBoundingClientRect();
    const kind = [...e.querySelectorAll("*")].find((k) => k.childNodes.length && [...k.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim()) && k.getBoundingClientRect().top >= r.bottom - 1 && k.getBoundingClientRect().height > 0);
    if (!kind) continue;
    raus.push(`${name(e)} ${e.clientHeight}/${e.scrollHeight} (${s.height}, max ${s.maxHeight})`);
  }
  return raus;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--headless", "--no-sandbox"] });
let befunde = 0;
try {
  for (const [W, H] of FENSTER) {
    const mobil = W < 700;
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: mobil, hasTouch: mobil });
    await ctx.route(/supabase\.(co|in)|workers\.dev|josan-cockpit\.de/, (r) => r.abort());
    const page = await ctx.newPage();
    await page.goto(`${BASE}/?dev=dispo`, { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.getByText("Administrator", { exact: true }).click({ timeout: 120000 });
    await warte(4000);
    const eintraege = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((e) => e.getAttribute("data-anker").slice(14)));
    for (const id of eintraege) {
      if (NUR && !NUR.split(",").includes(id)) continue;
      const ok = await page.evaluate((id) => { const b = document.querySelector(`[data-anker="menue-eintrag-${id}"]`); if (!b) return false; b.click(); return true; }, id);
      if (!ok) continue;
      await warte(2500);
      await page.evaluate(() => { document.querySelectorAll("details").forEach((d) => { d.open = true; }); scrollTo(0, 0); });
      await warte(400);
      const v = await page.evaluate(verloren);
      if (v.length) { befunde += v.length; console.log(`${W}x${H} ${id}: ${v.slice(0, 6).join(" · ")}`); }
    }
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(`BEFUNDE ${befunde}`);
