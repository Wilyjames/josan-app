#!/usr/bin/env node
// ============================================================
//  M3.css-ma · BANC ROUGE de la FAUTE « ma-gold » (FAUTE-ma-gold.patch).
//  Extension .rouge.mjs : vitest ne le ramasse pas (il est ROUGE tant que le patch n'est pas posé).
//
//  node src/__tests__/css-ma-1111/faute-ma-gold.rouge.mjs
//    EXIT 1 = la faute est là (sous 4,5:1)   ·   EXIT 0 = le patch est posé
//
//  LA FAUTE : src/styles/ma-app.js:738 (coque GÉNÉRÉE par scripts/maquette/palette-zu-modul.cjs)
//    .maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500;opacity:.75}
//  Le sous-titre du bouton or « QR-Code scannen » (Material) : encre --auf-akzent #221A08 voilée à 75 %
//  sur l'or de JOUR --mx-gold #B0893C → 3,62:1, seuil 4,5 (WCAG 1.4.3). De nuit l'or s'éclaircit : 5,27:1, sain.
//  Sans le voile : 5,32:1 de jour. La hiérarchie tient par la taille (--mx-fs-sm contre --mx-fs-lg)
//  et la graisse (500 contre 800) — rien d'autre ne bouge.
//  Mesuré DANS L'APP (vite + Chromium, ?dev=ma&mid=timon-neuber&welt=ma, réseau bloqué hors 127.0.0.1),
//  clair et sombre, 390 / 1440. Le contraste est composé comme la sonde du balayage : alpha du texte × opacité héritée.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import process from "node:process";

const SEUIL = 4.5;
const SEL = "button.mx-btn.gold.mx-mt-scan > span > small";
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();

const MESSEN = (sel) => {
  const cv = document.createElement("canvas").getContext("2d");
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
  const opac = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 0);
  if (!e) return { da: false };
  const cs = getComputedStyle(e), bg = fond(e), f = rgb(cs.color), a = f[3] * opac(e);
  const fg = f.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
  const L1 = lum(fg), L2 = lum(bg);
  return { da: true, txt: (e.textContent || "").trim().slice(0, 28), opacite: +opac(e).toFixed(3), couleur: cs.color,
    fond: "rgb(" + bg.map(Math.round) + ")", ratio: Math.round(((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)) * 100) / 100 };
};

let rouges = 0, vus = 0;
for (const theme of ["hell", "dunkel"]) for (const breite of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 844 : 900 },
    colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, theme === "dunkel");
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
  await p.goto(basis + "/?dev=ma&mid=timon-neuber&welt=ma");
  await p.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 180000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('[data-anker="ma-tab-material"]')?.click());
  await p.waitForTimeout(1800);
  const m = await p.evaluate(MESSEN, SEL);
  if (!m.da) { console.log(`${theme}@${breite} : bouton absent (rien à juger)`); }
  else { vus++;
    const ok = m.ratio >= SEUIL;
    if (!ok) rouges++;
    console.log(`${theme}@${breite} « ${m.txt} » ratio=${m.ratio} (seuil ${SEUIL}) opacité=${m.opacite} ${m.couleur} sur ${m.fond} → ${ok ? "VERT" : "ROUGE"}`);
  }
  await ctx.close();
}
await browser.close(); await server.close();
if (!vus) { console.error("AUCUNE mesure : le bouton .mx-mt-scan n'a pas été trouvé — banc inutilisable."); process.exit(2); }
console.log(rouges ? `FAUTE PRÉSENTE : ${rouges}/${vus} mesures sous ${SEUIL}:1` : `PATCH POSÉ : ${vus}/${vus} mesures au-dessus de ${SEUIL}:1`);
process.exit(rouges ? 1 : 0);
