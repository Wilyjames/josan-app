// ============================================================
//  K-TERRAIN-BANCS (compte 3, 19.12) — l'écran terrain (concept:v2_ecran_terrain_1217 AN) dans Chromium à 390, sur les cas que
//  le banc terrain-1218-chromium ne couvre pas (concept 10.5 l.806-808, 4.4 l.280 ; inventaire K-TERRAIN-BANCS) :
//   ① connexion LENTE (CDP : 400 ms de latence, 50 kbit/s ; processeur ralenti ×4) : la carte s'affiche sans aucune requête,
//     une phrase et une action par Meldung, cibles ≥ 2.75rem ; le passage hors ligne → en ligne garde la liste ;
//   ② UNE MAIN : cibles ≥ 2.75rem, au moins .5rem entre deux cibles voisines, texte ≥ .875rem dans les Meldungen, rien hors écran
//     en largeur, toutes les actions atteignables au clavier dans l'ordre de lecture ;
//   ③ réponse HORS LIGNE puis fassung CHANGÉE (10.5 : « montrer le changement et demander la réponse sur la nouvelle version ;
//     une réponse restée sur le téléphone ne colore pas en vert ») : « Wartet auf Senden » en tête, sans bouton, jamais vert ;
//     puis « Deine Antwort galt einer früheren Fassung … » avec « Neue Fassung ansehen » qui ouvre LA Schicht ;
//   ④ tuile du terrain → dossier + période + retour (4.4) : « In der Lage » ouvre LE MÊME verdict (dossier) ; « Schichten
//     prüfen » transmet la vue seulement. CONSTAT (non corrigé ici, l'hôte de navigation est hors V2) : ni le dossier ni la
//     période ne sont transmis (`anker: null`), aucun geste de retour vers la carte. Le banc fige ce constat : s'il change,
//     il rougit et le constat est à relire.
//  DONNÉES INVENTÉES (copie V2). Aucune écriture, aucune requête.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2TerrainMa, TerrainMaKarte } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { maSicht } from "src/modules/v2/ansicht/terrain/maModell.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
const KARTE = { "concept:v2_ecran_terrain_1217": "an", "concept:v2_ecran_lage_1217": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const mount = (el) => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(el); };
window.__ma = () => mount(h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date() }));
window.__ziel = null;
window.__neueFassung = () => mount(h(TerrainMaKarte, { sicht: maSicht({ lokal: true, online: true, schichten: [
  { id: "s-neu", datum: "2026-12-30", uhrzeit: "07:00", baustelle: "Baustelle A", status: "offen", neueVersion: true, beginnMs: Date.now() + 864e5, ziel: { weekTag: "w53", block: 1, tag: 2 } },
  { id: "s-ok", datum: "2026-12-31", uhrzeit: "06:00", baustelle: "Baustelle B", status: "bestaetigt", beginnMs: Date.now() + 2 * 864e5 }] }),
  onErneut: () => {}, onZiel: (z) => { window.__ziel = z; } }));
window.__geh = [];
window.__leitung = () => mount(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: (z) => window.__geh.push(z) }));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ langsam = false } = {}) {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  if (langsam) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50 * 1024 / 8, uploadThroughput: 20 * 1024 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  Object.assign(page, { fehler, anfragen, kx: ctx });
  return page;
}
const M = '[data-anker="v2.terrain.ma"]';
const L = '[data-anker="v2.terrain.leitung"]';
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];

describe("K-TERRAIN-BANCS · Chromium 390", () => {
  it("① connexion lente + hors ligne → en ligne : la carte vit sans réseau", async () => {
    expect(c.browser, `Chromium absent : ${c.grund}`).toBeTruthy();
    const page = await seite({ langsam: true });
    await page.evaluate(() => window.__ma());
    await page.locator(`${M} [data-meldung]`).first().waitFor({ timeout: 30000 });
    expect(await page.locator(`${M} [data-meldung]`).count()).toBe(3);
    for (const li of await page.locator(`${M} [data-meldung]`).all()) expect(await li.locator("button").count()).toBe(1);
    await page.kx.setOffline(true);
    await page.locator(`${M} [data-v2t-offline]`).waitFor();
    expect(await page.locator(`${M} [data-meldung]`).count(), "la liste reste hors ligne").toBe(3);
    await page.kx.setOffline(false);
    await page.locator(`${M}[data-online="ja"]`).waitFor();
    expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
    await page.kx.close();
  }, 120000);

  it("② une main : cibles, espacement, taille du texte, largeur, clavier", async () => {
    const page = await seite();
    await page.evaluate(() => window.__ma());
    await page.locator(`${M} [data-meldung]`).first().waitFor();
    const boxen = await page.locator(`${M} button`).evaluateAll((l) => l.filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height }; }));
    const r = await page.evaluate(rem);
    expect(boxen.length).toBeGreaterThan(0);
    for (const b of boxen) { expect(b.h / r, "cible ≥ 2.75rem").toBeGreaterThanOrEqual(2.74); expect(b.right).toBeLessThanOrEqual(390); expect(b.left).toBeGreaterThanOrEqual(0); }
    const sortiert = [...boxen].sort((a, b) => a.top - b.top);
    for (let i = 1; i < sortiert.length; i++) {
      const a = sortiert[i - 1], b = sortiert[i];
      const ueberlapptX = a.left < b.right && b.left < a.right;
      if (ueberlapptX) expect((b.top - a.bottom) / r, "au moins .5rem entre deux cibles l'une sous l'autre").toBeGreaterThanOrEqual(0.49);
    }
    const schrift = await page.locator(`${M} [data-meldung]`).evaluateAll((l) => l.map((x) => parseFloat(getComputedStyle(x).fontSize) / parseFloat(getComputedStyle(document.documentElement).fontSize)));
    for (const s of schrift) expect(s, "texte d'une Meldung ≥ .875rem").toBeGreaterThanOrEqual(0.874);
    expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
    // clavier : chaque action atteinte par Tab, dans l'ordre de lecture
    const reihenfolge = await page.locator(`${M} [data-meldung] button`).evaluateAll((l) => l.map((b) => b.closest("[data-meldung]").getAttribute("data-meldung")));
    await page.locator(`${M} [data-meldung] button`).first().focus();
    const erreicht = [await page.evaluate(() => document.activeElement.closest("[data-meldung]").getAttribute("data-meldung"))];
    for (let i = 1; i < reihenfolge.length; i++) { await page.keyboard.press("Tab"); erreicht.push(await page.evaluate(() => { const m = document.activeElement.closest("[data-meldung]"); return m ? m.getAttribute("data-meldung") : null; })); }
    expect(erreicht).toEqual(reihenfolge);
    expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
    await page.kx.close();
  }, 120000);

  it("③ réponse hors ligne puis fassung changée : « Wartet auf Senden » d'abord, jamais vert ; puis la nouvelle fassung à confirmer", async () => {
    const page = await seite();
    await page.evaluate(() => window.__neueFassung());
    await page.locator(`${M} [data-meldung="lokal"]`).waitFor();
    const arten = await page.locator(`${M} [data-meldung]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-art")));
    expect(arten).toEqual(["lokal", "neue_version"]);
    const lokal = page.locator(`${M} [data-meldung="lokal"]`);
    expect(await lokal.innerText()).toMatch(/wartet auf Senden/i);
    expect(await lokal.locator("button").count(), "aucune action sur une réponse locale").toBe(0);
    expect(await page.locator(`${M} [data-zustand="bestaetigt"], ${M} [data-meldung="lokal"][data-ok], ${M} [data-meldung="lokal"] .v2e-ok`).count(), "jamais vert").toBe(0);
    const neu = page.locator(`${M} [data-meldung="s-neu"]`);
    expect(await neu.innerText()).toMatch(/früheren Fassung.*Bitte antworte auf die neue/s);
    await neu.locator("button").click();
    expect(await page.evaluate(() => window.__ziel), "ouvre LA Schicht de la nouvelle fassung").toEqual({ weekTag: "w53", block: 1, tag: 2 });
    expect(await page.locator(`${M} [data-meldung="s-ok"]`).count(), "rien à dire pour une Schicht confirmée sans changement").toBe(0);
    expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
    await page.kx.close();
  }, 120000);

  it("④ tuile → dossier + période + retour (4.4) : le dossier s'ouvre ; CONSTAT : période et retour non transmis", async () => {
    const page = await seite();
    await page.evaluate(() => window.__leitung());
    await page.locator(`${L} [data-verdikt-karte]`).first().waitFor();
    const id = await page.locator(`${L} [data-verdikt-karte]`).first().getAttribute("data-verdikt-karte");
    // dossier : « In der Lage » ouvre le MÊME verdict dans la liste de l'hôte
    await page.locator(`${L} [data-verdikt-karte="${id}"] [data-geste="v2t-zum-verdikt"]`).click();
    expect(await page.locator('[data-anker="v2.lage.kopf"] details[data-v2-verdikte]').evaluate((d) => d.open)).toBe(true);
    expect(await page.locator(`[data-anker="v2.lage.kopf"] [data-verdikt="${id}"]`).count(), "le même dossier (même id)").toBe(1);
    // période : la navigation vers « Unbestätigt » ne porte que la vue
    await page.locator(`${L} [data-verdikt-karte="${id}"] [data-geste="v2-schichten-pruefen"]`).click();
    expect(await page.evaluate(() => window.__geh), "CONSTAT 4.4 : ni dossier ni période transmis").toEqual([{ view: "unbest", anker: null }]);
    // retour : aucun geste « Zurück » vers la carte d'origine
    expect(await page.locator(`${L} [data-geste*="zurueck"], ${L} [data-geste*="zurück"], [data-anker="v2.lage.kopf"] [data-geste*="zurueck"]`).count(), "CONSTAT 4.4 : aucun retour").toBe(0);
    expect(page.anfragen).toEqual([]); expect(page.fehler).toEqual([]);
    await page.kx.close();
  }, 120000);
});
