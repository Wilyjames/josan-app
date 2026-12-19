// ============================================================
//  C2-I161f · ① dans Chromium : « Mein Zwilling » (V2MeinZwilling, zone mz, LECTURE SEULE) peut-il montrer la copie sous
//  concept:v2_echte_daten_1217 = "an" (une chaîne) ? Lecteur réel simulé : appStandMelden(echtStand()) — le relevé que l'app dépose
//  — et alsProfil (droits standard, posés par les portes de l'app). Contre-épreuve : echte_daten absente → la copie, le juge rougit.
//  Règle A61 : la scène remplit la porte appTor (faul / hatRecht / meineProfile) avec les vraies fonctions, importées en espace de
//  noms ; « faul est une fonction » et « écran monté non vide » sont vérifiés. Aucune requête réseau, aucune erreur de page.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js";
import * as _faul from "src/components/FaulerBildschirm.jsx"; import * as _rechte from "src/lib/rechte.js"; import * as _profile from "src/lib/fixProfileSicht1216.js";
appTorSetzen({ faul: _faul.default, hatRecht: _rechte.hatRecht, meineProfile: _profile.meineProfile });   // A61 : la porte, comme l'app
window.__faulTyp = () => typeof appTorTeil("faul");
window.__zeigen = (fall) => {
  const karte = fall === "kopie" ? {} : { "concept:v2_echte_daten_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  _appStandLeeren();
  if (fall === "echt") appStandMelden(echtStand(), { an: () => true });
  alsProfil("einsatzleiter");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2MeinZwilling, { profile: ["einsatzleiter"], jetzt: 29000000 }));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto}";
const ECHT = ["Echte Daten · nur lesen", "Baustelle Nord", "Wochenplan: gelesen"];
const KOPIE = ["alle Daten erfunden", "Baustelle B"];
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(fall) {
  const ctx = await c.browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((f) => window.__zeigen(f), fall);
  await page.locator("#wurzel section").first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(200);
  const text = await page.locator("#wurzel").innerText();
  const kopie = await page.locator("[data-v2-kopie]").count();
  const faul = await page.evaluate(() => window.__faulTyp());
  await ctx.close();
  return { text, kopie, faul, anfragen, fehler };
}

describe("① Mein Zwilling, echte_daten « an » : jamais la copie", () => {
  it("A61 : faul est une fonction ; écran monté non vide ; aucun réseau, aucune erreur", async () => {
    expect(c.browser, c.grund).toBeTruthy();
    const b = await zeigen("echt");
    expect(b.faul).toBe("function");
    expect(b.text.trim().length).toBeGreaterThan(200);
    expect(b.anfragen).toEqual([]); expect(b.fehler).toEqual([]);
  }, 60000);
  it("relevé réel : les valeurs réelles, aucune de la copie, 0 [data-v2-kopie]", async () => {
    const b = await zeigen("echt");
    expect(ECHT.filter((x) => !b.text.includes(x))).toEqual([]);
    expect(KOPIE.filter((x) => b.text.includes(x))).toEqual([]);
    expect(b.kopie).toBe(0);
  }, 60000);
  it("relevé absent : « Noch nicht vollständig geprüft », aucune valeur de la copie, 0 [data-v2-kopie]", async () => {
    const b = await zeigen("leer");
    expect(b.text).toContain("Noch nicht vollständig geprüft");
    expect(KOPIE.filter((x) => b.text.includes(x))).toEqual([]);
    expect(b.kopie).toBe(0);
  }, 60000);
  it("contre-épreuve : echte_daten absente → la copie s'affiche ; le juge ROUGIT", async () => {
    const b = await zeigen("kopie");
    expect(KOPIE.filter((x) => !b.text.includes(x))).toEqual([]);
    expect(b.kopie).toBeGreaterThan(0);
    expect(ECHT.filter((x) => !b.text.includes(x)).length).toBeGreaterThan(0);
  }, 60000);
});
