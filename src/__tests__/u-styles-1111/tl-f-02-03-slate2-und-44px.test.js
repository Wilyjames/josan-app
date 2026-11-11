// PR-tl-f-02 = PR-gf-f-03 et PR-tl-f-03 (M2, 11.11.2026) — VERTS depuis src/styles.js:2888, :3337, :5060 (C.slate2 → C.slate,
// lignes remplacées) et :3671, :3673 (40 → 44 px, lignes remplacées). Avant : 9 rouges de contraste (3 × 390/820/1440) + 2 rouges de taille à 900 px.
// Mesure dans Chromium avec la feuille de la maison (index.html + styles.js) : couleur calculée du texte lu ≥ 4,5:1 sur blanc ;
// boutons de la barre haute ≥ 44×44 au téléphone et à la tablette tactile (820 : déjà 44 par styles.js:8259 ; 900 : la faute, 40 avant).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { css } from "../../styles.js";

const kopf = [...fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function auf(breite, html, fn) {
  const p = await browser.newPage({ viewport: { width: breite, height: 900 }, hasTouch: breite < 1024, isMobile: breite < 1024 });
  try {
    await p.setContent(`<!doctype html><html data-theme="light" data-fs="norm" data-fs-prozent="100" data-schrift="standard"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${kopf}</style><style>${css}</style></head><body style="background:#fff"><div class="shell"><main class="main">${html}</main></div></body></html>`);
    return await p.evaluate(fn);
  } finally { await p.close(); }
}
const kontrast = (rgb) => { const v = rgb.match(/\d+/g).slice(0, 3).map((x) => Number(x) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))); return 1.05 / (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] + 0.05); };

const TEXTE = [
  [".stk .muted (Controlling › Rentabilität)", `<div class="stk"><span data-f class="muted">InfraGo 0,00 €</span></div>`],
  [".ln-card-tag (Leistungsnachweise)", `<span data-f class="ln-card-tag">08.11.26 – 14.11.26</span>`],
  [".datum-feld.leer .datum-anzeige (« Datum wählen »)", `<span class="datum-feld leer"><input type="date"><span data-f class="datum-anzeige">Datum wählen</span></span>`],
];
describe("PR-tl-f-02 = PR-gf-f-03 · un texte lu tient 4,5:1 sur blanc", () => {
  for (const b of [390, 820, 1440]) for (const [name, html] of TEXTE) {
    it(`${b} px · ${name}`, async () => {
      const farbe = await auf(b, html, () => getComputedStyle(document.querySelector("[data-f]")).color);
      expect(Math.round(kontrast(farbe) * 100) / 100, farbe).toBeGreaterThanOrEqual(4.5);
    }, 30000);
  }
});
describe("PR-tl-f-03 · barre haute : 44×44 au doigt (390, 820, 900 tactile)", () => {
  for (const b of [390, 820, 900]) for (const [name, html] of [[".mbt", `<button data-f class="mbt">☰</button>`], [".mainbar-tools .nbell", `<div class="mainbar-tools"><button data-f class="nbell">🔔</button></div>`]]) {
    it(`${b} px · ${name}`, async () => {
      const r = await auf(b, html, () => { const x = document.querySelector("[data-f]").getBoundingClientRect(); return { w: x.width, h: x.height }; });
      expect(Math.min(r.w, r.h), JSON.stringify(r)).toBeGreaterThanOrEqual(44);
    }, 30000);
  }
});
