// ============================================================
//  V2-MZ dans Chromium (plan 1217) — « Mein digitaler Zwilling » pour le bureau, clé concept:v2_ecran_mz_1217 AN,
//  390 et 1280, clair et sombre, avec les vrais gestes :
//   ① l'HÔTE réel (tagesbericht/index.js → relais mitV2Mz → MeinZwilling.jsx, rendu Fokus) : le bloc V2 en tête, Fuhrpark en Vertretung pour Unterkunft ;
//      « Fahrzeug bestätigen » ouvre le cas d'origine, MÊME id que la Lage (referenzVerdikte) ; retour de la suppléance ;
//   ② Einsatzleitung + métiers : trois en tête, « Alle anzeigen » déplie le reste ;
//   ③ Statistiker : « Keine eigene Aufgabe offen » + « Im Blick behalten » ;
//   ④ données réelles AN sans Wochenplan : « Noch nicht vollständig geprüft » + « Erneut prüfen » ;
//   ⑥ LOT 2 · §10.2 : la ligne « une phrase, une valeur » au-dessus du bloc dans chaque scène, son geste marche ;
//   ⑤ aucune requête réseau, aucune erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { createElement as hh } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { chromiumOeffnen, einSkript } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

// L'assemblage du banc commun (_chromium.buendeln), avec UNE différence : le pont de la vernetzung (lib/vernetzung/pont.js,
// chargé par import() depuis pontHoerer.js, que verlauf.js tire depuis la pose k) est remplacé par un module vide ; sa clé
// (vernetzung:pont_1218) n'est pas posée ici, il ne serait jamais chargé. Sans cela rolldown refuse l'IIFE (code-splitting).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".mz-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    // D3 (DOSSIER, 19.12) : par einSkript (_chromium.js) — si rolldown laisse un morceau à part (supabase.js charge
    // v2Zufuhr.js / unterkunft/entscheidung.js en différé pour kern/appTor.js), ces import() deviennent statiques le temps
    // de l'assemblage ; le différé de l'app n'est pas touché.
    return await einSkript((zusatz) => rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src, von) => (/\?(url|raw|worker|inline)(&|$)/.test(src) || (src === "./pont.js" && /pontHoerer\.js$/.test(String(von || ""))) ? "\0leer:" + src : null) }, ...zusatz],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
import { ZP_CSS } from "../../../../zwillingRegler/premium/stil.js";

vi.mock("../../../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
// la carte des clés de la prod (fixture du banc chiffres-zwilling-1215) : l'hôte est rendu comme en prod, + la clé V2-MZ
const PROD = JSON.parse(fs.readFileSync(new URL("../../../../../__tests__/chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));
const HEUTE = "2026-12-14";
const DATEN = { heute: HEUTE, funktionen: [{ funktion_id: "fk-fuhrpark", name: "Fuhrpark", als: "titular" }, { funktion_id: "unterkunft", name: "Unterkunft", als: "vertretung" }],
  schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [{ funktion_id: "unterkunft", funktion: "Unterkunft", datum: HEUTE, titular: "Titular U" }], mich_vertreten: [] } };
async function hostHtml(an) {
  const k = { ...PROD, ...(an ? { "concept:v2_ecran_mz_1217": "an", "concept:v2_libellen_1218": "an" } : {}) };
  (await import("../../../../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const { MeinZwilling: MZ } = await import("../../../../tagesbericht/index.js");   // l'écran tel que la coque le prend : relais V2-MZ compris
  return renderToStaticMarkup(hh(MZ, { start: DATEN, heute: HEUTE, ich: { kontoId: "k-x", name: "", drole: "fuhrpark" }, netzLesen: async () => ({ schritte: [] }) }));
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { referenzVerdikte } from "src/modules/v2/ansicht/tranche172.js";
window.__ids = referenzVerdikte().map((v) => v.id);
const DATEN = { heute: "2026-12-14", vertretung: { ich_vertrete: [{ funktion_id: "unterkunft", funktion: "Unterkunft", datum: "2026-12-14", titular: "Titular U" }], mich_vertreten: [] } };
window.__zeigen = (szene) => {
  const karte = { "concept:v2_ecran_mz_1217": "an", "concept:v2_libellen_1218": "an", "zwilling:mein_fokus_1208": "an", ...(szene === "echt" ? { "concept:v2_echte_daten_1217": "an" } : {}) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const el = szene === "fuhrpark" ? h(V2MeinZwilling, { profile: ["fuhrpark"], daten: DATEN })
    : szene === "leitung" ? h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] })
    : szene === "blick" ? h(V2MeinZwilling, { profile: ["statistiker"] })
    : h(V2MeinZwilling, { profile: ["einsatzleiter"] });
  window.__root.render(el);
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript, HOST_AN, HOST_AUS;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-14T07:00:00.000Z"));
  HOST_AN = await hostHtml(true); HOST_AUS = await hostHtml(false);
  vi.useRealTimers();
  c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE);
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (rr) => { anfragen.push(rr.request().url()); return rr.abort(); });
  const page = await ctx.newPage();
  const fehler = [], alleFehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); alleFehler.push(t); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.alleFehler = alleFehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("V2-MZ · Mein Zwilling pour le bureau dans Chromium (clé AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`hôte, métiers, zéro, lecture incomplète · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① l'hôte réel (clés de la prod + V2-MZ, rendu serveur) : le bloc V2 en tête de « Mein digitaler Zwilling »
      expect(HOST_AUS, "clé AUS : aucun bloc V2").not.toContain('data-anker="v2.mz"');
      await page.evaluate((html) => { document.getElementById("wurzel").innerHTML = html; }, HOST_AN);
      const vorne = await page.evaluate(() => { const v = document.querySelector('[data-anker="v2.mz"]'); const m = document.querySelector('[data-anker="mein-zwilling"]'); return !!(v && m && (v.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      expect(vorne, `${wo} : le bloc V2 en tête, l'écran d'aujourd'hui dessous`).toBe(true);
      const text = await page.locator('[data-anker="v2.mz"]').innerText();
      expect(text).toMatch(/4 eigene Aufgaben offen/);
      const ordnung = await page.evaluate(() => { const l = document.querySelector('[data-anker="v2.libell"]'); const v = document.querySelector('[data-anker="v2.mz"]'); return !!(l && v && (l.compareDocumentPosition(v) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      expect(ordnung, `${wo} : la ligne §10.2 au-dessus du bloc`).toBe(true);
      expect(text).toContain("Fuhrpark");
      expect(text).toMatch(/Rückgabe heute um 24 Uhr an Unterkunft/);
      expect(text).toContain("16 Std. betroffen, weitere Bedingung offen");
      expect(text).not.toMatch(/\d\s?h\b/);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `mz-host-fuhrpark-${wo}`);
      // le même bloc, vivant : « Fahrzeug bestätigen » ouvre le cas d'origine
      expect(await page.evaluate(() => typeof window.__zeigen), JSON.stringify(page.alleFehler)).toBe("function");
      await page.evaluate(() => window.__zeigen("fuhrpark"));
      await page.locator('[data-anker="v2.mz"]').waitFor();
      const erste = page.locator('[data-anker="v2.mz.aufgaben"] .v2mz-aufgabe').first();
      expect(await erste.locator('[data-geste="v2-mz-fall"]').innerText()).toBe("Fahrzeug bestätigen");
      await erste.locator('[data-geste="v2-mz-fall"]').click();
      const fallId = await erste.locator("[data-verdikt]").getAttribute("data-verdikt");
      const ids = await page.evaluate(() => window.__ids);
      expect(fallId, `${wo} : même id que la Lage`).toBe(ids[1]);
      expect(await erste.innerText()).not.toMatch(/Mitarbeiter X/);   // Fuhrpark : pas les raisons de personnel
      expect(await erste.innerText()).toMatch(/nur für die Einsatzleitung sichtbar/);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `mz-fall-${wo}`);
      // ② plusieurs profils : trois en tête, le reste replié
      await page.evaluate(() => window.__zeigen("leitung"));
      await page.locator('[data-anker="v2.mz"]').waitFor();
      expect(await page.locator('[data-anker="v2.mz.aufgaben"] > .v2mz-aufgabe').count()).toBe(3);
      await page.locator('[data-v2mz="weitere"] > summary').click();
      expect(await page.locator('[data-v2mz="weitere"] .v2mz-aufgabe').count()).toBe(5);
      expect(await page.locator('[data-anker="v2.libell"]').innerText()).toMatch(/8 eigene Schritte heute offen[\s\S]*gemeinsame Liste nicht gelesen/);
      await page.locator('[data-anker="v2.libell"] [data-geste="v2-libell-aktion"]').click();
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `mz-leitung-${wo}`);
      // ③ zéro réel, alertes partagées à part
      await page.evaluate(() => window.__zeigen("blick"));
      await page.locator('[data-v2mz="leer"]').waitFor();
      expect(await page.locator('[data-anker="v2.mz.blick"]').innerText()).toContain("Kosten und Erlös: nicht gemessen");
      expect(await page.locator('[data-anker="v2.libell"]').innerText()).toContain("Heute keine eigenen Schritte oder Aufträge offen");
      expect(await page.locator('[data-anker="v2.libell"] [data-geste="v2-libell-aktion"]').innerText()).toBe("Wo werde ich gebraucht?");
      await page.locator('[data-anker="v2.libell"] [data-geste="v2-libell-aktion"]').click();
      await knipsen(page, `mz-statistiker-${wo}`);
      // ④ réel sans Wochenplan
      await page.evaluate(() => window.__zeigen("echt"));
      await page.locator('[data-v2mz="unvollstaendig"]').waitFor();
      expect(await page.locator('[data-v2mz="satz"]').innerText()).toBe("Noch nicht vollständig geprüft");
      expect(await page.locator('[data-anker="v2.libell"]').innerText()).toContain("Eigene Aufgaben noch nicht vollständig geprüft");
      await page.locator('[data-anker="v2.libell"] [data-geste="v2-libell-aktion"]').click();
      await page.locator('[data-geste="v2-mz-erneut"]').click();
      await knipsen(page, `mz-echt-leer-${wo}`);
      // ⑤ focus visible, aucune requête, aucune erreur
      await page.locator('[data-geste="v2-mz-erneut"]').focus();
      await page.keyboard.press("Tab");
      await page.keyboard.press("Shift+Tab");
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
