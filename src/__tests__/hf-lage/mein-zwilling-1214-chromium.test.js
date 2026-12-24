// ============================================================
//  HF-TEXTE 15.12.2026 (hotfix:texte_1214) — consigne de la propriétaire : les chiffres de MEIN ZWILLING ouvrent la liste de
//  ce qu'ils comptent. Le banc, dans Chromium, les VRAIS composants : MaZwillingPremium (« Liegt bei dir » / « Liegt beim
//  Büro » → le tiroir, sur LEUR section) et MeinZwillingPremium (la pastille d'une carte → sa liste) ; clé AN, 390 et 1440,
//  clair et sombre :
//   ① chaque chiffre porte un vrai <button> (≥ --tap), title qui dit ce qu'il montre ; 0 : désactivé, « Nichts zu öffnen — … » ;
//   ② « Liegt bei dir » ouvre le tiroir et met « Bei dir » en vue (focus) ; « Liegt beim Büro » → « Beim Büro, zu dir » ;
//   ③ la pastille « Meine Schritte » met la liste des Schritte en vue (focus sur sa première ligne).
//  Clé AUS : « Bei dir » / « Beim Büro », la pastille d'hier (<span>), aucun bouton. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import MaZwillingPremium from "src/modules/zwillingRegler/premium/MaZwillingPremium.jsx";
import MeinZwillingPremium from "src/modules/tagesbericht/components/MeinZwillingPremium.jsx";
import { ZUSTAENDE } from "src/modules/tagesbericht/__tests__/mein-zwilling-premium-daten.js";
window.__zeigen = (leer) => {
  const karte = document.documentElement.hasAttribute("data-hf-texte-1214") ? { "hotfix:texte_1214": "an" } : {};
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const f = (id, titel, am) => ({ id, titel, detail: "Erfunden", zustand: "offen", ton: "orange", am, seit: "2026-12-10" });
  const s = { schicht: [], aufgaben: leer ? [] : [f("a1", "Tankbeleg nachreichen", "ma"), f("a2", "Einweisung bestätigen", "ma")], betrifft: [f("b1", "Urlaubsantrag", "buero")], nichtLesbar: [], laedt: false, naechste: null };
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h("div", null, h(MaZwillingPremium, { s, naechste: { datum: "2026-12-16", baustelle: "Gleis 3 (erfunden)", uhrzeit: "06:00-14:00" } }),
    h(MeinZwillingPremium, { daten: ZUSTAENDE.eins, heute: "2026-12-09" })));
};
`;

// L'assembleur de stellvertretend-datei-breite-chromium : les imports DYNAMIQUES restent hors du paquet (les gestes
// les font à l'appel — supabase.js… —, le rendu du journal avec des lignes injectées ne les appelle jamais).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-mz-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 900 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });   // les imports DYNAMIQUES restent hors du paquet (lectures réseau du banc), comme dans stellvertretend-datei-breite-chromium
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"${k.hf ? ' data-hf-texte-1214=""' : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><div id="wurzel"></div></div></main></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const MESSEN = () => {
  const tap = (() => { const d = document.createElement("div"); d.style.height = "var(--tap,2.75rem)"; document.body.appendChild(d); const h = d.getBoundingClientRect().height; d.remove(); return h; })();
  const ma = [...document.querySelectorAll("[data-anker='zwilling.ma-band'] li.zp-zahl")].map((li) => {
    const b = li.querySelector(":scope > button.hf-zeile-knopf");
    return { label: li.querySelector("span").textContent, knopf: !!b, disabled: b ? b.disabled : null, title: b ? b.title : "", h: b ? b.getBoundingClientRect().height : 0 };
  });
  const mz = [...document.querySelectorAll("[data-anker='mein-zwilling'] .tb-mz-zahl")].map((x) => ({ tag: x.tagName, title: x.title || "", h: x.getBoundingClientRect().height, w: x.getBoundingClientRect().width, karte: x.closest("section").getAttribute("data-anker") }));
  return { tap, ma, mz, doc: [document.documentElement.scrollWidth, window.innerWidth] };
};
const fokusIn = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); const a = document.activeElement; const r = el ? el.getBoundingClientRect() : null; return { da: !!el, fokus: !!el && (a === el || el.contains(a)), sichtbar: !!r && r.top < window.innerHeight && r.bottom > 0 }; }, sel);

describe("Mein Zwilling · chiffres cliquables (hotfix:texte_1214)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`AN ${breite} ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel, hf: true });
      await page.evaluate(() => window.__zeigen(false));
      await page.locator("[data-anker='zwilling.ma-band'] li.zp-zahl").first().waitFor();
      const m = await page.evaluate(MESSEN);
      const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
      expect(m.ma.map((k) => k.label)).toEqual(["Liegt bei dir", "Liegt beim Büro"]);
      for (const k of m.ma) { expect(k.knopf, `${wo} : ① ${k.label}`).toBe(true); expect(k.disabled).toBe(false); expect(k.h).toBeGreaterThanOrEqual(m.tap - 0.5); expect(k.title.length).toBeGreaterThan(10); }
      expect(m.mz.length, wo).toBeGreaterThan(0);
      for (const z of m.mz) { expect(z.tag, `${wo} : ① pastille ${z.karte}`).toBe("BUTTON"); expect(z.h).toBeGreaterThanOrEqual(m.tap - 0.5); expect(z.w).toBeGreaterThanOrEqual(m.tap - 0.5); expect(z.title).toMatch(/^Zeigt /); }
      expect(m.doc[0], wo).toBeLessThanOrEqual(m.doc[1]);
      await page.locator("[data-anker='zwilling.ma-band'] li.zp-zahl[data-anker='zwilling.ma.bei-dir'] > button").click();
      await page.waitForTimeout(400);
      let r = await fokusIn(page, "[data-anker='zwilling.ma-tiroir.aufgaben']");
      expect(r.da && r.fokus && r.sichtbar, `${wo} : ② Liegt bei dir → Bei dir`).toBe(true);
      await page.locator("[data-anker='zwilling.ma-tiroir.zu']").click();
      await page.locator("[data-anker='zwilling.ma-band'] li.zp-zahl[data-anker='zwilling.ma.beim-buero'] > button").click();
      await page.waitForTimeout(400);
      r = await fokusIn(page, "[data-anker='zwilling.ma-tiroir.betrifft']");
      expect(r.da && r.fokus && r.sichtbar, `${wo} : ② Liegt beim Büro → Beim Büro, zu dir`).toBe(true);
      await page.locator("[data-anker='zwilling.ma-tiroir.zu']").click();
      const karte = m.mz[0].karte;
      await page.locator(`[data-anker='${karte}'] button.hf-mz-zahl`).click();
      await page.waitForTimeout(700);
      r = await fokusIn(page, `[data-anker='${karte}']`);
      expect(r.fokus && r.sichtbar, `${wo} : ③ la pastille de ${karte} → sa liste`).toBe(true);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 120000);
  }
  it("rien à montrer : désactivé et le dit", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: true });
    await page.evaluate(() => window.__zeigen(true));
    await page.locator("[data-anker='zwilling.ma-band'] li.zp-zahl").first().waitFor();
    const m = await page.evaluate(MESSEN);
    await page.context().close();
    expect(m.ma[0].disabled).toBe(true);
    expect(m.ma[0].title).toBe("Nichts zu öffnen — bei dir liegt nichts");
  }, 120000);
  it("clé AUS : les chiffres d'hier, aucun bouton", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1440, dunkel: false, hf: false });
    await page.evaluate(() => window.__zeigen(false));
    await page.locator("[data-anker='zwilling.ma-band'] li.zp-zahl").first().waitFor();
    const m = await page.evaluate(MESSEN);
    await page.context().close();
    expect(m.ma.map((k) => [k.label, k.knopf])).toEqual([["Bei dir", false], ["Beim Büro", false]]);
    expect(m.mz.every((z) => z.tag === "SPAN")).toBe(true);
  }, 120000);
});
