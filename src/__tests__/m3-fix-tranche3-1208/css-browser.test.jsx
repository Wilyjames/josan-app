// ============================================================
//  M3 · 08.12.2026 — n°33 (app:fix_tranche3_1208) : LE CSS DES ÉCRANS TOUCHÉS.
//  Chromium, 440 px et 1280 px, clair et sombre, AVANT (couleurs en dur de la
//  base) et APRÈS (jetons) : Optimierbar « mager », bandeau Zwilling, chaleur
//  du Monat, LineChart. Le balisage reprend celui d'App.jsx (mêmes classes,
//  même style en ligne). Aucun défilement horizontal ; APRÈS, le texte se lit
//  (contraste ≥ 4,5:1) dans les deux thèmes. Captures dans $CSS_ZIEL.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { BUERO_ECRANS_CSS } from "../../styles/bueroEcrans.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const ZIEL = process.env.CSS_ZIEL || "";
const heat = (an, net) => { const h = net / 60; const a = 0.10 + Math.min(0.45, h / 70 * 0.45); return an ? `color-mix(in srgb,var(--akzent) ${Math.round(a * 60)}%,var(--akzent-weich))` : `rgba(185,154,86,${a.toFixed(2)})`; };

const SZENEN = {
  mager: (an) => `<div class="geld-banner no-print reihe"><b>Optimierbar</b><span class="fns" data-t="x" style="color:${an ? "var(--st-warn)" : "#B0893C"}" title="Weniger als 5 EUR pro gestörter Person">3× mager</span></div>`,
  zwilling: (an) => `<div class="geld-banner no-print reihe" style="border:2px dashed ${an ? "var(--st-warn)" : "#B0893C"}"><b data-t="x" style="color:${an ? "var(--st-warn)" : "#B0893C"}">🧪 Zwilling</b><span class="fns">Simulation — nichts ist gespeichert</span></div>`,
  heat: (an) => `<div class="table-scroll"><table class="tbl mtbl"><tbody><tr><td class="stick b">Testa Muster</td>${[120, 900, 2400, 4200].map((n, i) => `<td class="mcell has" style="background:${heat(an, n)}"><b ${i === 3 ? 'data-t="x"' : ""}>${i + 1}</b><span>${(n / 60).toFixed(2)}</span></td>`).join("")}</tr></tbody></table></div>`,
  chart: (an) => `<div class="chartbox"><svg viewBox="0 0 640 130" style="width:100%;height:130px;display:block">${[10, 60, 110].map((y, i) => `<g><line x1="56" y1="${y}" x2="634" y2="${y}" ${an ? 'style="stroke:var(--linie)"' : 'stroke="#D8DEE6"'} stroke-dasharray="3 3" stroke-width="1"></line><text ${i === 0 ? 'data-t="x"' : ""} x="50" y="${y + 3.5}" text-anchor="end" font-size="10" ${an ? 'style="fill:var(--tx-muted)"' : 'fill="#8B96A3"'} font-weight="700">${1200 - i * 600} €</text></g>`).join("")}</svg></div>`,
};

const PRUEFEN = () => {
  const el = document.querySelector('[data-t="x"]');
  const rgb = (s) => { const v = (s.match(/[\d.]+/g) || []).map(Number); return /^color\(srgb/.test(s) ? [v[0] * 255, v[1] * 255, v[2] * 255, ...(v.length > 3 ? [v[3]] : [])] : v; };   // color-mix rend « color(srgb r g b / a) » en 0..1
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const misch = (oben, unten) => { const a = oben.length > 3 ? oben[3] : 1; return [0, 1, 2].map((i) => oben[i] * a + unten[i] * (1 - a)); };
  const schichten = []; let n = el;
  while (n && n.nodeType === 1) { const v = rgb(getComputedStyle(n).backgroundColor); if (v.length >= 3 && !(v.length === 4 && v[3] === 0)) schichten.push(v); n = n.parentElement; }
  let bg = rgb(getComputedStyle(document.body).backgroundColor); if (bg.length < 3 || (bg.length === 4 && bg[3] === 0)) bg = [255, 255, 255];
  for (const s of schichten.reverse()) bg = misch(s, bg);
  const istSvg = el instanceof SVGElement;
  const fg = rgb(istSvg ? getComputedStyle(el).fill : getComputedStyle(el).color);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  const r = el.getBoundingClientRect();
  return { kontrast: (a + 0.05) / (b + 0.05), sichtbar: r.width > 0 && r.height > 0, rechts: r.right,
    ueberlauf: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};

let C;
beforeAll(async () => { C = await chromiumOeffnen(); if (ZIEL) fs.mkdirSync(ZIEL, { recursive: true }); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

async function messen(name, an, breite, thema) {
  const p = await C.seite(";", { breite, hoehe: 500, css: [css, BUERO_ECRANS_CSS].join("\n") });
  await p.evaluate(([t, h]) => { document.documentElement.setAttribute("data-theme", t); document.getElementById("wurzel").innerHTML = `<div style="padding:16px">${h}</div>`; }, [thema, SZENEN[name](an)]);
  await p.waitForTimeout(80);
  const m = await p.evaluate(PRUEFEN);
  if (ZIEL) await p.screenshot({ path: path.join(ZIEL, `${name}-${an ? "apres" : "avant"}-${breite}-${thema === "dark" ? "sombre" : "clair"}.png`) });
  expect(p.fehler).toEqual([]);
  await p.context().close();
  return m;
}

describe("n°33 · couleurs en jetons — 440 / 1280 px, clair / sombre", () => {
  for (const breite of [440, 1280]) for (const thema of ["light", "dark"]) for (const name of Object.keys(SZENEN)) {
    it(`${name} — ${breite} px ${thema}`, async (ctx) => {
      if (C.grund) return ctx.skip();
      const vor = await messen(name, false, breite, thema);
      const nach = await messen(name, true, breite, thema);
      if (ZIEL) fs.appendFileSync(path.join(ZIEL, "mesures.txt"), `${name} ${breite} ${thema} avant=${vor.kontrast.toFixed(2)} apres=${nach.kontrast.toFixed(2)} ueberlauf=${nach.ueberlauf}\n`);
      expect(nach.sichtbar).toBe(true);
      expect(nach.ueberlauf, "défilement horizontal").toBeLessThanOrEqual(0);
      expect(nach.rechts).toBeLessThanOrEqual(breite);
      expect(nach.kontrast, `contraste APRÈS (AVANT ${vor.kontrast.toFixed(2)})`).toBeGreaterThanOrEqual(4.5);
    }, 60000);
  }
});
