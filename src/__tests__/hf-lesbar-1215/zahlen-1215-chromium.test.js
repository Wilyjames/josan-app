// ============================================================
//  REPRISE · K8/9/12 (15.12.2026, hotfix:lesbar_1215) — le banc visuel, dans Chromium. Les VRAIS composants sur le monde
//  factice fixe ./zahlen-1215.welt.js (valeurs d'or calculées à la main dans son en-tête), la feuille de la maison, Inter,
//  390 et 1440, clair et sombre :
//   8 (R52) le cadre (fenêtre, base, dernier maillon) — Lage (héros), Leitstand (Kette der Stunde im Detail), Kette
//     (« Angekommen »), Ziele (Zwilling › Regler, page) et Mein Zwilling (le même Regler, ouvert en fenêtre par ReglerKarte),
//     montés dans le navigateur avec leur lecture de la Kette ;
//   9 (R54) la tuile Kraftstoff du Vorausblick : « unbekannt », le sous-total, les vrais zéros, les montants manquants ;
//  12 (R56) la Selbstständigkeit : « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) ».
//  Clé AN : ① chaque élément ajouté est visible, entier, dans sa carte ; ② la page ne défile pas en largeur ; ③ les textes
//  d'or ; ④ aucune erreur de page. Clé AUS : aucun élément ajouté, la tuile d'hier (0,00 €), la Selbstständigkeit d'hier.
//  CAPTURES (facultatif) : HF_ZAHLEN_BILDER=<dossier> écrit les captures de la livraison ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

vi.setConfig({ testTimeout: 240000 });
const ZR = "../../modules/zwillingRegler";
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "n3:q2_reste_1213": "an",
  "concept:leitstand_kette_reste_1214": "an", "zwilling:leitstand_reste_1214": "an", "zwilling:concept_reste_1213": "an", "zwilling:q6_konzept_1213": "an",
  "zwilling:q3_konzept_1213": "an", "zwilling:regler_premium_1213": "an", "zwilling:autopilot_1214": "an",
  "hotfix:texte_1214": "an", "hotfix:anzeige_1214": "an",
};
const LB = "hotfix:lesbar_1215";
const JETZT = "2026-12-15T07:14:00.000Z";   // 08:14 à Berlin (le monde fixe)
const BILDER = process.env.HF_ZAHLEN_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const GOLD = Object.freeze({
  lage: "Zeitraum 14.12.2026 · Basis 32 Std. aus beendeten Schichten · gemessen bis „Nachgewiesen“ (Schritt 5 von 7)",
  kette: "Zeitraum 07.12.–15.12.2026 · Basis 224 Std. aus beendeten Schichten · gemessen bis „Bestätigt“ (Schritt 3 von 7)",
  reste: "· Basis 224 Std. aus beendeten Schichten · gemessen bis „Bestätigt“ (Schritt 3 von 7)",
  kraftA: "teilweise erfasst · 0 von 7 Fahrten mit Betrag · 7 Fahrten ohne Beträge · 70 km · 7 l",
  kraftB: "teilweise erfasst · 2 von 9 Fahrten mit Betrag · Teilsumme 21,50 € (1 Fahrt mit 0,00 €) · 7 Fahrten ohne Beträge · 170 km · 15 l",
  katalog: "765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll)",
});
const eng = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Les scènes rendues côté serveur (vrais composants, monde fixe), sous une carte de clés. */
async function rendern(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const W = await import("./zahlen-1215.welt.js");
  (await import("../../lib/woche.js")).setBestaetigungsTor(W.bestaetigungsTor());
  const jetzt = new Date(W.JETZT);
  const { LeitstandPremiumAnsicht } = await import(`${ZR}/leitstandPremium/LeitstandPremium.jsx`);
  const { leitstandRechnen } = await import(`${ZR}/leitstandPremium/modell.js`);
  const { default: KettePremium } = await import(`${ZR}/kettePremium/KettePremium.jsx`);
  const { default: KetteResteKarte } = await import(`${ZR}/ketteReste1214/KetteResteKarte.jsx`);
  const { kraftstoffJeKw, NICHT_GEMESSEN } = await import(`${ZR}/q3/vorausO2.js`);
  const { default: VorausO2 } = await import(`${ZR}/q3/VorausO2.jsx`);
  const { default: SelbstWahl } = await import(`${ZR}/selbst/SelbstWahl.jsx`);
  const daten = W.leitstand();
  const lr = leitstandRechnen(daten, [], W.HEUTE, "woche");
  const kw53 = { tag: "KW53-zahlen-erfunden", monday: "2026-12-28", blocks: [] };
  const o2 = { machbarkeit: { stand: NICHT_GEMESSEN, wochen: [] },
    kraftstoff: kraftstoffJeKw({ wochen: [W.KRAFTSTOFF_WOCHE, kw53], sd: W.KRAFTSTOFF_SD, basis: W.KRAFTSTOFF_BASIS, prognose: ({ week }) => (week === kw53 ? W.kraftstoffB() : W.kraftstoffA()) }) };
  const o = {
    lage: r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: W.HEUTE, jetzt, darf: true, porten: { autonomieMelden: () => {} } })),
    "leitstand-kette": r(h(KetteResteKarte, { daten, faelle: [], heute: W.HEUTE, jetzt, kette: lr.kette, soll: lr.soll, sk: W.kette() })),
    kette: r(h(KettePremium, { daten: W.kette(), heute: W.HEUTE, jetzt })),
    kraftstoff: r(h(VorausO2, { o2 })),
    selbst: r(h(SelbstWahl, { start: W.selbst(), porten: { lesen: async () => W.selbst(), setzen: async () => ({}) }, heuteStart: W.automatikHeute(0) })),
  };
  vi.unstubAllGlobals();
  return o;
}

// Ziele et Mein Zwilling : le Regler monté dans le navigateur (ZielePremium lit la Kette par un effet), comme ReglerKarte
// l'ouvre depuis Mein Zwilling (fenêtre) et comme le menu l'ouvre en page (seite).
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as W from "src/__tests__/hf-lesbar-1215/zahlen-1215.welt.js";
import { setBestaetigungsTor } from "src/lib/woche.js";
import { ReglerPanel } from "src/modules/zwillingRegler/etape7/ReglerSeite.jsx";
window.__zeigen = (karte, seite) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  setBestaetigungsTor(W.bestaetigungsTor());
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h(ReglerPanel, { porten: {}, start: { ziele: [], matrix: [], darf_regeln: false }, seite, tabStart: "ziele",
    kette: { lesen: async () => W.kette(), heute: W.HEUTE, setzen: async () => ({}) } }));
};
`;
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  // C2-ROUGES-SUITE (21.12) : garde de paie retirée (a008fbceed9) : plus de greffon paieAttrappe (4f8dfe0a982) ; il servait une paie
  // vide par le NOM, woche.js compris, et la scène ne montait plus depuis 7c42b5186aa. La scène porte le vrai code.
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-zahlen-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : (/\?(url|raw|worker|inline)(&|$)/.test(id) ? "\0leer:" + id : null); },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        // import.meta.glob (Vite) n'existe pas hors de Vite : les inscriptions de fenêtres (SelbstWahl) restent vides ici.
        transform(code) { return code.includes("import.meta.glob(") ? { code: code.replace(/import\.meta\.glob\((?:[^()]|\([^()]*\))*\)/g, "({})") } : null; } }],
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
  await page.clock.setFixedTime(new Date(JETZT));
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}" data-hf-texte-1214=""><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><section class="tb-modul" data-design="ja">${html}<div id="wurzel"></div></section></div></main></div></body></html>`);
  page.fehler = fehler;
  return page;
}

// ① chaque élément ajouté (data-lesbar rahmen / katalog) est visible, entier, dans sa carte ; ② pas de défilement en largeur
const MESSEN = () => {
  const karte = (el) => el.closest(".zpl-karte, .zkr4, .zkp-zahl, .zpl-held, .zsw, .q3o-kachel, section, article, li") || document.body;
  const neu = [...document.querySelectorAll("[data-lesbar='rahmen'], [data-lesbar='katalog']")].map((el) => {
    const b = el.getBoundingClientRect(), k = karte(el).getBoundingClientRect();
    return { art: el.getAttribute("data-lesbar"), text: el.textContent.replace(/\s+/g, " ").trim(), sichtbar: b.width > 0 && b.height > 0, ueber: el.scrollWidth - el.clientWidth, links: b.left - k.left, rechts: k.right - b.right };
  });
  const kacheln = [...document.querySelectorAll(".q3o-kachel")].map((el) => ({ text: el.innerText.replace(/\s+/g, " ").trim(), ueber: el.scrollWidth - el.clientWidth }));
  return { neu, kacheln, doc: [document.documentElement.scrollWidth, window.innerWidth], text: document.body.innerText.replace(/\s+/g, " ") };
};

async function bild(page, name, sel) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  const datei = path.join(BILDER, `${name}.png`);
  if (sel == null) { await page.screenshot({ path: datei, animations: "disabled" }); return; }
  const el = page.locator(sel).first();
  if (await el.count()) await el.screenshot({ path: datei, animations: "disabled" });
}

const SZENEN = [
  ["lage", "[data-anker='zwilling.leitstand.held']"],
  ["leitstand-kette", "[data-anker='zwilling.leitstand.kette-reste']"],
  ["kette", ".zkp-zahlen"],
  ["kraftstoff", "[data-anker='zwilling.q3.voraus-o2']"],
  ["selbst", "[data-anker='zwilling.selbststaendigkeit']"],
];
const ERWARTET = { lage: [["rahmen", GOLD.lage]], "leitstand-kette": [["rahmen", GOLD.reste]], kette: [["rahmen", GOLD.kette]], kraftstoff: [], selbst: [["katalog", GOLD.katalog]] };
const WIE = (breite, dunkel) => `${breite}-${dunkel ? "dunkel" : "hell"}`;

async function regler(k, karte, seiteArt) {
  const page = await seite(k, "");
  await page.addScriptTag({ content: skript });
  await page.evaluate(([kk, s]) => window.__zeigen(kk, s), [karte, seiteArt]);
  await page.locator("[data-anker='zwilling.regler.gesamtziel']").first().waitFor();
  return page;
}

describe("K8/9/12 · hotfix:lesbar_1215 · Chromium (390 / 1440, clair / sombre)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
    it(`AN ${wo} : cadres, « unbekannt » et catalogue visibles, entiers, dans leur carte ; pas de défilement en largeur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, sel] of SZENEN) {
        expect(R.an[name], `${wo} ${name} : rendu`).toMatch(/^<(section|div|style)/);
        const page = await seite({ breite, dunkel }, R.an[name]);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-an-${WIE(breite, dunkel)}`, sel);
        expect(m.neu.map((x) => [x.art, x.text]), `${wo} ${name} : ③`).toEqual(ERWARTET[name]);
        for (const x of m.neu) {
          expect(x.sichtbar, `${wo} ${name} : ① ${x.text}`).toBe(true);
          expect(x.ueber, `${wo} ${name} : ① coupé ${x.text}`).toBeLessThanOrEqual(1);
          expect(x.links, `${wo} ${name} : ① hors carte ${x.text}`).toBeGreaterThanOrEqual(-1);
          expect(x.rechts, `${wo} ${name} : ① hors carte ${x.text}`).toBeGreaterThanOrEqual(-1);
        }
        if (name === "lage") expect(m.text).toContain("0 von 32 Std · KW 51");
        if (name === "kraftstoff") {
          expect(m.kacheln.length, wo).toBe(2);
          expect(m.kacheln[0].text, `${wo} : ③ KW 52`).toBe(`KW 52 unbekannt ${GOLD.kraftA}`);
          expect(m.kacheln[1].text, `${wo} : ③ KW 53`).toBe(`KW 53 unbekannt ${GOLD.kraftB}`);
          for (const k of m.kacheln) expect(k.ueber, `${wo} : ① tuile coupée ${k.text}`).toBeLessThanOrEqual(1);
          expect(m.text).not.toContain("0,00 € ");
        }
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name} : ④`).toEqual([]);
        await page.context().close();
      }
      // Ziele (page du menu) et Mein Zwilling (fenêtre du Regler) : le héros dit sa fenêtre, sa base, son dernier maillon
      for (const [name, seiteArt] of [["ziele", true], ["mein-zwilling", false]]) {
        const page = await regler({ breite, dunkel }, { ...BASIS, [LB]: "an" }, seiteArt);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-an-${WIE(breite, dunkel)}`, seiteArt ? "[data-anker='zwilling.regler.gesamtziel']" : null);
        const held = eng(await page.locator("[data-anker='zwilling.regler.gesamtziel']").first().innerText());
        expect(held, `${wo} ${name} : ③ lot 3`).toMatch(/92,9 % der Stunden ohne Verlust, bis „Bestätigt“ · 208 von 224 Std · KW 50–51/);
        expect(m.neu.filter((x) => x.art === "rahmen").map((x) => x.text), `${wo} ${name} : ③`).toEqual([GOLD.kette]);
        expect(m.text, `${wo} ${name} : ③ maillon 1 (lot 3)`).toContain("aus Wochenplan · KW 50–51");
        for (const x of m.neu) {
          expect(x.sichtbar, `${wo} ${name} : ① ${x.text}`).toBe(true);
          expect(x.ueber, `${wo} ${name} : ① coupé ${x.text}`).toBeLessThanOrEqual(1);
          expect(x.links, `${wo} ${name} : ① hors carte ${x.text}`).toBeGreaterThanOrEqual(-1);
          expect(x.rechts, `${wo} ${name} : ① hors carte ${x.text}`).toBeGreaterThanOrEqual(-1);
        }
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name} : ④`).toEqual([]);
        await page.context().close();
      }
    });
  }

  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
    it(`AUS ${wo} : aucun élément ajouté ; la tuile d'hier (0,00 €) ; la Selbstständigkeit et le héros d'hier`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const [name, sel] of SZENEN) {
        expect(R.aus[name], `${wo} ${name} : rendu`).toMatch(/^<(section|div|style)/);
        const page = await seite({ breite, dunkel }, R.aus[name]);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-aus-${WIE(breite, dunkel)}`, sel);
        expect(m.neu, `${wo} ${name}`).toEqual([]);
        expect(m.text, `${wo} ${name}`).not.toMatch(/Basis [\d.,]+ Std\. beauftragt|Katalogeinträge|unbekannt|ohne Beträge/);
        if (name === "kraftstoff") expect(m.kacheln.map((k) => k.text)).toEqual(["KW 52 0,00 € 70 km · 7 l · 7 ohne Betrag", "KW 53 21,50 € 170 km · 15 l · 7 ohne Betrag"]);
        if (name === "selbst") expect(m.text).toContain("661 Aktionen laufen von allein");
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name}`).toEqual([]);
        await page.context().close();
      }
      for (const [name, seiteArt] of [["ziele", true], ["mein-zwilling", false]]) {
        const page = await regler({ breite, dunkel }, BASIS, seiteArt);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-aus-${WIE(breite, dunkel)}`, seiteArt ? "[data-anker='zwilling.regler.gesamtziel']" : null);
        const held = eng(await page.locator("[data-anker='zwilling.regler.gesamtziel']").first().innerText());
        expect(m.neu, `${wo} ${name}`).toEqual([]);
        expect(held, `${wo} ${name}`).toContain("92,9 % der Stunden ohne Verlust");
        expect(held, `${wo} ${name}`).not.toMatch(/ohne Verlust, bis|Basis [\d.,]+ Std\. beauftragt/);
        expect(m.text, `${wo} ${name}`).not.toContain("aus Wochenplan");
        expect(page.fehler, `${wo} ${name}`).toEqual([]);
        await page.context().close();
      }
    });
  }
});
