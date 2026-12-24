// ============================================================
//  V2-MZ Lot C1 dans Chromium (plan 1217) — « Warum? », clé concept:v2_warum_1218 AN, 390 et 1280, clair et sombre :
//   ① Lage (verdicts dépliés) : « Warum? » sous B → cinq conditions (offen / geprüft / unbekannt), toucher « Fahrzeug »
//      montre ses sources et ce qui en dépend ; « Zurück zum Verdikt » rend le focus au geste de départ (même id) ;
//   ② Dossier 17.2 : « Warum? » présent sous les verdicts ;
//   ③ C2 : arrivée par le lien ?v2fall= dans le Wochenplan : la ligne B ouverte, « Warum? » ouvert, « aktuell » ;
//      « Zurück zum Verdikt » retire le paramètre de l'adresse et rend le focus au geste du cas ;
//   ④ aucune requête réseau, aucune erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, einSkript } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";   // C 19.12 : einSkript (repli import() → statique, JSON en module)

// L'assemblage du banc commun (_chromium.buendeln), avec UNE différence : le pont de la vernetzung (lib/vernetzung/pont.js,
// chargé par import() depuis pontHoerer.js, que verlauf.js tire depuis la pose k) est remplacé par un module vide ; sa clé
// (vernetzung:pont_1218) n'est pas posée ici, il ne serait jamais chargé. Sans cela rolldown refuse l'IIFE (code-splitting).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".mz-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || ""))) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));   // C 19.12 : un morceau iife même si la scène tire un import() (repli de _chromium.einSkript)
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { fallUrl } from "src/modules/v2/ansicht/warum/adresse.js";
import { referenzVerdikte } from "src/modules/v2/ansicht/tranche172.js";
window.__ids = referenzVerdikte().map((v) => v.id);
window.__zeigen = (szene) => {
  const karte = { "concept:v2_warum_1218": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_wochenplan_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  if (szene === "link") { const u = new URL(fallUrl(referenzVerdikte()[1])); history.replaceState(null, "", u.pathname + u.search); }   // C2 : arrivée par le lien du cas B
  window.__root.render(szene === "lage" ? h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }) : szene === "link" || szene === "woche" ? h(V2WochenplanBand) : h(V2Dossier, null));
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (rr) => { anfragen.push(rr.request().url()); return rr.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  // une vraie adresse (fictive, servie ici, aucun réseau) : le lien ?v2fall= et history.replaceState en ont besoin
  await page.route("https://josan.test/**", (rr) => rr.fulfill({ contentType: "text/html", body: `<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>` }));
  await page.goto("https://josan.test/");
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("V2-MZ Lot C1 · « Warum? » dans Chromium (clé AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Lage et Dossier · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      const ids = await page.evaluate(() => window.__ids);
      // ① Lage
      await page.evaluate(() => window.__zeigen("lage"));
      await page.locator("[data-v2-verdikte] > summary").click();
      const start = page.locator(`[data-warum-start="warum:${ids[1]}"]`);
      await start.click();
      const baum = page.locator(`[data-warum="${ids[1]}"]`);
      await baum.waitFor();
      expect(await baum.locator("[data-bedingung]").evaluateAll((l) => l.map((x) => [x.getAttribute("data-bedingung"), x.getAttribute("data-zustand")])))
        .toEqual([["besetzung", "offen"], ["abwesenheiten", "geprueft"], ["fahrzeug", "unbekannt"], ["material", "unbekannt"], ["bett", "unbekannt"]]);
      expect(await baum.locator("[data-warum-summe]").innerText()).toBe("1 geprüft · 1 offen · 3 unbekannt");
      await baum.locator('[data-bedingung="fahrzeug"] button').click();
      const d = await baum.locator('[data-detail="fahrzeug"]').innerText();
      expect(d).toContain("Fahrzeuge (nicht gelesen)");
      expect(d).toContain("Alle Fahrten zu dieser Schicht und zurück.");
      expect(await baum.innerText()).toMatch(/Ausführung · nicht gemessen/);
      expect(await baum.locator("[data-fall-link]").getAttribute("data-fall-link")).toMatch(new RegExp(`^v2fall:1\\|${ids[1]}\\|`));
      expect(await baum.locator("[data-fall-link]").innerText()).toBe("Link zu diesem Fall: Baustelle B · Mo 14.12., 22–6 Uhr");
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `warum-lage-${wo}`);
      await baum.locator('[data-geste="v2-warum-zurueck"]').click();
      await page.waitForFunction((id) => document.activeElement && document.activeElement.getAttribute("data-warum-start") === `warum:${id}`, ids[1]);
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : le point de départ reprend le focus, visible`).toBe(true);
      // ② Dossier
      await page.evaluate(() => window.__zeigen("dossier"));
      await page.locator("summary", { hasText: "Verdikte im Einzelnen" }).click();   // les verdicts du dossier sont repliés
      await page.locator('[data-geste="v2-warum"]').first().waitFor();
      expect(await page.locator('[data-geste="v2-warum"]').count()).toBeGreaterThan(0);
      await page.locator('[data-geste="v2-warum"]').first().click();
      await page.locator("[data-warum]").first().waitFor();
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `warum-dossier-${wo}`);
      // ③ C2 : arrivée par le lien
      await page.evaluate(() => window.__zeigen("link"));
      const ziel = page.locator(`[data-warum="${ids[1]}"]`);
      await ziel.waitFor();
      expect(await ziel.locator("[data-fall-ankunft]").innerText()).toContain("Über einen Link geöffnet · aktuell");
      expect(await page.evaluate(() => location.search)).toMatch(/^\?v2fall=/);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `warum-link-${wo}`);
      await ziel.locator('[data-geste="v2-warum-zurueck"]').click();
      await page.waitForFunction((id) => document.activeElement && document.activeElement.getAttribute("data-warum-start") === `warum:${id}`, ids[1]);
      expect(await page.evaluate(() => location.search)).toBe("");
      // ④ Wochenplan → Dossier (« 6 · Warum? », repris de 341f01f673) → « Dossier schließen » : sélection et focus rendus
      await page.evaluate(() => window.__zeigen("woche"));
      await page.locator('[data-anker="v2.wochenplan.band"] tr[data-baustelle="B"] button').first().click();
      await page.locator('[data-geste="v2-dossier"]').click();
      const w = page.locator('[data-anker="v2.warum.dossier"]');
      await w.waitFor();
      expect(await w.getAttribute("data-schicht")).toBe(ids[1]);
      expect(await w.locator('li[data-schritt]').evaluateAll((l) => l.map((x) => x.getAttribute("data-schritt")))).toEqual(["bedarf", "einsatz", "schicht", "team", "bedingungen", "danach"]);
      await w.locator('[data-person="X"]').click();
      expect(await w.locator("[data-posten]").evaluateAll((l) => l.map((x) => x.getAttribute("data-schicht")))).toEqual(ids);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `warum-dossier6-${wo}`);
      await page.locator('[data-anker="v2.dossier.172"] button', { hasText: "Dossier schließen" }).click();
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute("data-warum-start") === "wochenplan:B");
      expect(await page.locator('[data-anker="v2.dossier.172"]').count()).toBe(0);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
