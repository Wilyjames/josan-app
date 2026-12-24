// ============================================================
//  HOTFIX 15.12.2026 (hotfix:lesbar_1215) — le banc visuel, dans Chromium. Les VRAIS composants (données inventées) :
//  Leitstand › Lage, Zwilling › Kette (KettePremium), Zwilling › Ziele (ZielePremium monté dans le navigateur, sa lecture
//  de la Kette donnée), la carte Autopilot ; la feuille de la maison ; police de la maison
//  (Inter) ; 390 et 1440, clair et sombre ; clé AN :
//   ① chaque base ajoutée (« x von y Std · KW … », « aus Wochenplan ») est visible, ni coupée ni hors
//     de sa carte ; ② la page ne défile pas en largeur ; ③ le héros des Ziele dit sa base et sa période ;
//   ④ aucune erreur de page (hors imports dynamiques laissés hors du paquet).
//  Clé AUS : aucun élément de la clé, le héros des Ziele d'hier.
//  CAPTURES (facultatif) : HF_LESBAR_BILDER=<dossier> écrit les captures de la livraison ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

vi.setConfig({ testTimeout: 180000 });
const ZR = "../../modules/zwillingRegler";
const TB = "../../modules/tagesbericht";
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
  "concept:leitstand_kette_reste_1214": "an", "zwilling:leitstand_reste_1214": "an", "zwilling:concept_reste_1213": "an", "zwilling:q6_konzept_1213": "an",
  "hotfix:texte_1214": "an", "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_profil_schritte_1208": "an",
};
const LB = "hotfix:lesbar_1215";
const BILDER = process.env.HF_LESBAR_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";

async function rendern(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const KW = await import(`${ZR}/__tests__/hotfix-kette-1213.welt.js`);
  const RW = await import(`${ZR}/__tests__/hotfix-regler-1213.welt.js`);
  const { LeitstandPremiumAnsicht } = await import(`${ZR}/leitstandPremium/LeitstandPremium.jsx`);
  const daten = RW.leitstand(KW.HEUTE);
  const jetzt = new Date(KW.JETZT);
  const lage = r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: KW.HEUTE, jetzt, darf: true, porten: { autonomieMelden: () => {} } }));
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(KW.bestaetigungsTor()); woche.setDurchfuehrung({});
  const sk = { weeks: KW.wochen(), lnState: KW.lnState(), soll: null, stand: KW.JETZT, ...KW.erfasst(), zukunft: KW.zukunft(), projekte: [], lnStufen: { sids: {}, dokumente: 4, stand: "2026-12-13T07:00:00.000Z" } };
  const { default: KettePremium } = await import(`${ZR}/kettePremium/KettePremium.jsx`);
  const kette = r(h(KettePremium, { daten: sk, heute: KW.HEUTE, jetzt }));
  const { default: AutopilotKarte } = await import(`${TB}/components/AutopilotKarte.jsx`);
  const autopilot = r(h(AutopilotKarte, { autopilot: { automatisch: 12, warten: 2, einspruch: 1, stunden: 24 } }));
  vi.unstubAllGlobals();
  return { lage, kette, autopilot };
}

// ZielePremium lit la Kette par un effet : monté dans le navigateur (paquet rolldown, comme hf-lage/kacheln-1214-chromium).
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { setBestaetigungsTor, setDurchfuehrung } from "src/lib/woche.js";
import ZielePremium from "src/modules/zwillingRegler/reglerPremium/ZielePremium.jsx";
window.__zeigen = (karte) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  setBestaetigungsTor(KW.bestaetigungsTor()); setDurchfuehrung({});
  const sk = { weeks: KW.wochen(), lnState: KW.lnState(), soll: null, stand: KW.JETZT, ...KW.erfasst(), zukunft: KW.zukunft(), projekte: [], lnStufen: { sids: {}, dokumente: 4, stand: "2026-12-13T07:00:00.000Z" } };
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h(ZielePremium, { daten: { ziele: [], darf_regeln: false }, P: null, melden: () => {}, neu: () => {}, details: {},
    kette: { lesen: async () => sk, heute: KW.HEUTE, setzen: async () => ({}) } }));
};
`;
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-lesbar-"));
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
const R = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  R.an = await rendern({ ...BASIS, [LB]: "an" });
  R.aus = await rendern(BASIS);
  if (c.browser) skript = await buendeln(BUEHNE);
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k, html) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 1000 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}" data-hf-texte-1214=""><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${html}<section class="tb-modul" data-design="ja"><div id="wurzel"></div></section></div></main></div></body></html>`);
  page.fehler = fehler;
  return page;
}

// ① : chaque élément de la clé est visible, entier (pas coupé), dans sa carte ; ② : pas de défilement en largeur
const MESSEN = () => {
  const karte = (el) => el.closest(".zpl-karte, .zkr4, .zcp-seite, section, article, li") || document.body;
  const lesbar = [...document.querySelectorAll("[data-lesbar]")].map((el) => {
    const b = el.getBoundingClientRect(), k = karte(el).getBoundingClientRect();
    return { text: el.textContent.trim(), sichtbar: b.width > 0 && b.height > 0, ueber: el.scrollWidth - el.clientWidth, links: b.left - k.left, rechts: k.right - b.right };
  });
  return { lesbar, doc: [document.documentElement.scrollWidth, window.innerWidth], text: document.body.innerText };
};

async function bild(page, name, sel) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  const el = page.locator(sel).first();
  if (await el.count()) await el.screenshot({ path: path.join(BILDER, `${name}.png`), animations: "disabled" });
}

const SZENEN = [
  ["lage", (x) => x.lage, "[data-anker='zwilling.leitstand']"],
  ["kette", (x) => x.kette, ".zpl, .zkp, section"],
  ["autopilot", (x) => x.autopilot, "[data-cockpit='autopilot']"],
];

describe("hotfix:lesbar_1215 · Chromium (390 / 1440, clair / sombre)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
    it(`AN ${wo} : bases visibles, entières, dans leur carte ; pas de défilement en largeur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, wahl, sel] of SZENEN) {
        const page = await seite({ breite, dunkel }, wahl(R.an));
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-${breite}-${dunkel ? "dunkel" : "hell"}`, sel);
        if (name === "lage" || name === "kette") expect(m.lesbar.length, `${wo} ${name}`).toBeGreaterThan(0);
        for (const x of m.lesbar) {
          expect(x.sichtbar, `${wo} ${name} : ① ${x.text}`).toBe(true);
          expect(x.ueber, `${wo} ${name} : ① coupé ${x.text}`).toBeLessThanOrEqual(1);
          expect(x.links, `${wo} ${name} : ① hors carte ${x.text}`).toBeGreaterThanOrEqual(-1);
          expect(x.rechts, `${wo} ${name} : ① hors carte ${x.text}`).toBeGreaterThanOrEqual(-1);
        }
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        if (name === "lage") expect(m.text).toMatch(/\d von [\d.,]+ Std · KW \d+/);
        if (name === "autopilot") expect(m.text).toContain("ausgeführt (laut Protokoll)");
        expect(page.fehler, `${wo} ${name}`).toEqual([]);
        await page.context().close();
      }
      // ③ Ziele, monté : le héros dit sa base et sa période
      const page = await seite({ breite, dunkel }, "");
      await page.addScriptTag({ content: skript });
      await page.evaluate((k) => window.__zeigen(k), { ...BASIS, [LB]: "an" });
      await page.locator("[data-anker='zwilling.regler.gesamtziel']").first().waitFor();
      const m = await page.evaluate(MESSEN);
      await bild(page, `ziele-${breite}-${dunkel ? "dunkel" : "hell"}`, "#wurzel");
      expect(m.text, `${wo} : ③`).toMatch(/der Stunden ohne Verlust, bis „[^“]+“ · [\d.,]+ von [\d.,]+ Std · KW \d+/);
      expect(m.text, `${wo} : ③ Beauftragt`).toMatch(/aus Wochenplan · KW \d+/);
      for (const x of m.lesbar) expect(x.ueber, `${wo} ziele : ① coupé ${x.text}`).toBeLessThanOrEqual(1);
      expect(m.doc[0], `${wo} ziele : ②`).toBeLessThanOrEqual(m.doc[1]);
      expect(page.fehler, `${wo} ziele`).toEqual([]);
      await page.context().close();
    });
  }

  it("AUS : aucun élément de la clé ; le héros des Ziele d'hier", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const [name, wahl] of SZENEN) {
      const page = await seite({ breite: 1440, dunkel: false }, wahl(R.aus));
      const m = await page.evaluate(MESSEN);
      expect(m.lesbar, name).toEqual([]);
      expect(m.text, name).not.toMatch(/\d von [\d.,]+ Std/);
      await page.context().close();
    }
    const page = await seite({ breite: 1440, dunkel: false }, "");
    await page.addScriptTag({ content: skript });
    await page.evaluate((k) => window.__zeigen(k), BASIS);
    await page.locator("[data-anker='zwilling.regler.gesamtziel']").first().waitFor();
    const m = await page.evaluate(MESSEN);
    expect(m.text).toContain("der Stunden ohne Verlust");
    expect(m.text).not.toMatch(/ohne Verlust, bis/);
    expect(m.text).not.toContain("aus Wochenplan");
    await page.context().close();
  });
});
