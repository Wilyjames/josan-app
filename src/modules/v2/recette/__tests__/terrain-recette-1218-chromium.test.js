// ============================================================
//  V2-RECETTE · LOT 3 (plan 1217, étude ETUDE-1 §16 lot G) — bancs de TERRAIN dans Chromium, vrais composants, clés AN :
//   ① E1-391 · réseau LENT (CDP : 400 ms de latence, ~50 ko/s, source qui répond en 2,5 s) et UNE MAIN à 390 px :
//      pendant l'attente la carte dit « noch nicht vollständig geprüft » (jamais « Keine Änderung »), « Erneut prüfen » est
//      là ; à l'arrivée, les Meldungen ; chaque information critique = icône + mot (jamais la couleur seule) ; chaque cible
//      ≥ 2.75rem de haut et de large, espacée de ≥ .5rem, entière dans la largeur ; contre-épreuve : cibles rétrécies → mord.
//   ② E1-389 · hors ligne → réponse locale → en ligne → la Schicht a changé de version : « Wartet auf Senden » en tête tant
//      que la réponse est sur le téléphone, rien de vert ; après synchronisation, « Neue Fassung » demande la réponse sur la
//      nouvelle version, la réponse locale ne compte pas. Pièces réelles : useOnline (netz.js), antwortWartet (maEcht.js),
//      maSicht + TerrainMaKarte ; la file du téléphone est SIMULÉE (réserve : la validation serveur de la version après
//      synchronisation dépend du circuit V1 bestaetigung, non rejoué ici).
//   ③ R28 / E1-396 à l'ÉCRAN · Wochenplan V2 sur données réelles (V2WochenplanBand, clés wochenplan + echte_daten AN) :
//      changement de semaine pendant que l'écran montre un verdict ouvert, puis allers-retours dans la même tâche ; un
//      observateur relève CHAQUE état du DOM : jamais une ligne d'une semaine sous l'en-tête de l'autre, jamais le
//      verdict ouvert de l'ancienne semaine sous la nouvelle (aucune valeur précédente réétiquetée).
//  Aucune requête réseau hors la source simulée de ①, aucune erreur. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const QUELLE = "https://quelle.recette.test/schichten";
const BUEHNE = `
import { createElement as h, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js"; import { setVerlaufAkteur } from "src/lib/verlauf.js";   // A59 : l'acteur posé aussi par le chemin de l'app (verlauf.js pose son lecteur à son chargement ; avant, bestaetigung/hooks.js, importé par V2TerrainMa, l'amenait plus tôt)
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { TerrainMaKarte } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { maSicht } from "src/modules/v2/ansicht/terrain/maModell.js";
import { useOnline } from "src/modules/v2/ansicht/terrain/netz.js";
import { antwortWartet } from "src/modules/v2/ansicht/terrain/maEcht.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand, echtWoche } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
const KARTE = { "concept:v2_ecran_terrain_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_echte_daten_1217": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const mount = (el) => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(el); };
const IN = (tage, uhr) => Date.now() + tage * 864e5 + uhr * 36e5;

// ① la source lente : la carte réelle, « nicht gelesen » tant que la réponse n'est pas là (même règle que MaEcht : gelesen = requête réussie)
function Langsam() {
  const online = useOnline();
  const [schichten, setS] = useState(null);
  const [lauf, setLauf] = useState(0);
  const [stand, setStand] = useState(null);
  useEffect(() => { let weg = false; setS(null); fetch(${JSON.stringify(QUELLE)}).then((r) => r.json()).then((j) => { if (!weg) { setS(j); setStand(Date.now()); window.__geladen = (window.__geladen || 0) + 1; } }).catch(() => {}); return () => { weg = true; }; }, [lauf]);
  const sicht = maSicht({ schichten: schichten || [], gelesen: schichten != null, online, standMs: stand, jetztMs: Date.now() });
  return h(TerrainMaKarte, { sicht, onErneut: () => { window.__erneut = (window.__erneut || 0) + 1; setLauf((x) => x + 1); }, onZiel: (z) => { window.__ziel = z; }, onPlan: () => {} });
}
window.__langsam = () => mount(h(Langsam));

// ② hors ligne → version changée : la file du téléphone (simulée) passe par antwortWartet, le réseau par useOnline (réels)
let setze = null;
const SCHICHT = (v) => ({ id: "s-1", datum: "2026-12-30", uhrzeit: "07:00-15:00", baustelle: "Baustelle B", status: v.status, neueVersion: v.neueVersion === true, beginnMs: IN(2, 0), ziel: { weekTag: "KW53-2026", block: 1, tag: 2 } });
function Offline() {
  const online = useOnline();
  const [z, setZ] = useState({ schlange: [], schicht: SCHICHT({ status: "offen" }) });
  setze = setZ;
  const sicht = maSicht({ schichten: [z.schicht], gelesen: true, online, lokal: antwortWartet(z.schlange), standMs: IN(0, 0), jetztMs: Date.now() });
  return h(TerrainMaKarte, { sicht, onZiel: (x) => { window.__ziel = x; } });
}
window.__offline = () => mount(h(Offline));
window.__antwortLokal = () => setze((z) => ({ ...z, schlange: [{ key: "konto-7:state:conf2", ts: Date.now() }] }));
window.__sync = () => setze(() => ({ schlange: [], schicht: SCHICHT({ status: "offen", neueVersion: true }) }));

// ③ R28 : deux semaines, la même app ; le relais du Wochenplan dépose la semaine affichée
const W51 = echtWoche();
const W52 = (() => { const w = JSON.parse(JSON.stringify(echtWoche())); w.tag = "KW52-2026"; w.monday = "2026-12-21T11:00:00.000Z"; return w; })();
const basis = echtStand();
const verf = Object.fromEntries(Object.entries(basis.verf).map(([id, t]) => [id, { ...t, "2026-12-21": "ja", "2026-12-22": "ja", "2026-12-23": "ja", "2026-12-24": "ja" }]));
const stand = (week) => ({ ...basis, verf, weeks: [W51, W52], week });
// LOT 4e (pose k) : le Wochenplan réel passe par le filtre de droits — profil courant et table des droits posés ici
const RECHTE = [{ rolle: "einsatzleiter", permission: "ansicht.plan" }];
window.__plan = (mitRecht = true) => {
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" })); setVerlaufAkteur({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" });
  setRechteZeilen(mitRecht ? RECHTE : [{ rolle: "einsatzleiter", permission: "ansicht.antr" }]);
  _appStandLeeren(); appStandMelden(stand(W51)); mount(h(V2WochenplanBand));
};
window.__woche = (n) => appStandMelden(stand(n === 52 ? W52 : W51));
window.__hinUndHer = () => { appStandMelden(stand(W51)); appStandMelden(stand(W52)); appStandMelden(stand(W51)); appStandMelden(stand(W52)); };
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite = 390, dunkel = false, quelle = null } = {}) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 844 }, hasTouch: breite < 600, isMobile: breite < 600 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, async (r) => {
    const url = r.request().url();
    if (quelle && url === QUELLE) { anfragen.push("QUELLE"); await new Promise((ok) => setTimeout(ok, quelle.verzoegerung)); return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(quelle.daten()) }); }
    anfragen.push(url); return r.abort();
  });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen; page.ctx = ctx;
  return page;
}
const M = '[data-anker="v2.terrain.ma"]';

// une main : cibles ≥ 2.75rem dans les deux sens, entières dans la largeur, espacées de ≥ .5rem
const EINE_HAND = () => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const b = [...document.querySelectorAll('[data-anker="v2.terrain.ma"] button')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect());
  const fehler = [];
  b.forEach((r, i) => {
    if (r.height / rem < 2.74 || r.width / rem < 2.74) fehler.push(`cible ${i} : ${(r.width / rem).toFixed(2)}×${(r.height / rem).toFixed(2)} rem`);
    if (r.left < 0 || r.right > window.innerWidth + 0.5) fehler.push(`cible ${i} hors largeur`);
    b.forEach((s, j) => { if (j <= i) return; const dx = Math.max(0, Math.max(r.left, s.left) - Math.min(r.right, s.right)); const dy = Math.max(0, Math.max(r.top, s.top) - Math.min(r.bottom, s.bottom)); if (Math.max(dx, dy) / rem < 0.5) fehler.push(`cibles ${i}/${j} à ${(Math.max(dx, dy) / rem).toFixed(2)} rem`); });
  });
  return { n: b.length, fehler };
};
// icône + mot : chaque Meldung porte un svg ET un mot non vide (jamais la couleur seule)
const IKON_WORT = () => [...document.querySelectorAll('[data-anker="v2.terrain.ma"] [data-art]')].map((m) => {
  const svg = m.querySelector(":scope > svg"); const r = svg ? svg.getBoundingClientRect() : null;
  return { art: m.getAttribute("data-art"), ikon: !!r && r.width > 4 && r.height > 4, wort: ((m.querySelector(".v2t-wort") || {}).textContent || "").trim() };
});

describe("Terrain · bancs de recette (clés AN)", () => {
  it("E1-391 · réseau lent + une main à 390 px (clair et sombre)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const dunkel of [false, true]) {
      const daten = () => [
        { id: "k-1", datum: "2026-12-30", uhrzeit: "22:00-06:00", baustelle: "Baustelle A", status: "geaendert", beginnMs: Date.now() + 2 * 864e5, aenderungen: [{ feld: "Treffpunkt", alt: "Tor 2", neu: "Tor 5" }], ziel: { weekTag: "KW53-2026", block: 0, tag: 2 } },
        { id: "k-2", datum: "2026-12-31", uhrzeit: "07:00-15:00", baustelle: "Baustelle B", status: "offen", beginnMs: Date.now() + 3 * 864e5, ziel: { weekTag: "KW53-2026", block: 1, tag: 3 } },
      ];
      const page = await seite({ dunkel, quelle: { verzoegerung: 2500, daten } });
      const cdp = await page.ctx.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50 * 1024, uploadThroughput: 20 * 1024 });
      const t0 = Date.now();
      await page.evaluate(() => window.__langsam());
      await page.locator(`${M}[data-zustand="nicht_gelesen"]`).waitFor();
      const bisKarte = Date.now() - t0;
      expect(bisKarte, "la carte n'attend pas le réseau").toBeLessThan(2000);
      const warten = await page.locator(M).innerText();
      expect(warten).toContain("noch nicht vollständig geprüft");
      expect(warten).not.toMatch(/Keine Änderung/);
      expect(await page.locator('[data-geste="v2t-erneut"]').isEnabled()).toBe(true);
      const h1 = await page.evaluate(EINE_HAND);
      expect(h1.n).toBeGreaterThan(0);
      expect(h1.fehler, "une main pendant l'attente").toEqual([]);
      expect(await page.evaluate(IKON_WORT)).toEqual([{ art: "offen", ikon: true, wort: "Noch nicht geprüft" }]);
      // arrivée lente
      await page.locator(`${M}[data-zustand="bereit"] [data-meldung="k-1"]`).waitFor({ timeout: 15000 });
      expect(Date.now() - t0, "la source est vraiment lente").toBeGreaterThan(2400);
      const iw = await page.evaluate(IKON_WORT);
      expect(iw.map((x) => x.art)).toEqual(["geaendert", "offen"]);
      expect(iw.every((x) => x.ikon && x.wort.length > 3), JSON.stringify(iw)).toBe(true);
      const h2 = await page.evaluate(EINE_HAND);
      expect(h2.n).toBe(2);
      expect(h2.fehler, "une main après l'arrivée").toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await page.locator(`${M} [data-meldung="k-2"] button`).click();
      expect(await page.evaluate(() => window.__ziel)).toEqual({ weekTag: "KW53-2026", block: 1, tag: 3 });
      // « Erneut prüfen » relance la lecture lente : de nouveau « nicht gelesen », jamais l'ancienne liste réétiquetée
      await page.evaluate(() => { window.__langsam(); });
      await page.locator(`${M}[data-zustand="nicht_gelesen"]`).waitFor();
      await page.locator('[data-geste="v2t-erneut"]').click();
      expect(await page.locator(`${M} [data-meldung]`).count()).toBe(0);
      await page.locator(`${M}[data-zustand="bereit"] [data-meldung]`).first().waitFor({ timeout: 15000 });
      expect(page.anfragen.filter((x) => x !== "QUELLE"), "aucune autre requête").toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.ctx.close();
    }
  }, 120000);

  it("E1-391 · contre-épreuve : des cibles rétrécies et une icône retirée font tomber la vérification", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ quelle: { verzoegerung: 10, daten: () => [{ id: "k-2", datum: "2026-12-31", uhrzeit: "07:00-15:00", baustelle: "Baustelle B", status: "offen", beginnMs: Date.now() + 3 * 864e5 }] } });
    await page.evaluate(() => window.__langsam());
    await page.locator(`${M}[data-zustand="bereit"] [data-meldung]`).first().waitFor();
    expect((await page.evaluate(EINE_HAND)).fehler).toEqual([]);
    await page.addStyleTag({ content: '[data-anker="v2.terrain.ma"] button{min-height:0!important;height:1.5rem!important;min-width:0!important;width:1.5rem!important;padding:0!important}' });
    expect((await page.evaluate(EINE_HAND)).fehler.length).toBeGreaterThan(0);
    await page.addStyleTag({ content: '[data-anker="v2.terrain.ma"] [data-art] > svg{display:none!important}' });
    expect((await page.evaluate(IKON_WORT)).every((x) => x.ikon)).toBe(false);
    await page.ctx.close();
  }, 60000);

  it("E1-389 · hors ligne → réponse sur le téléphone → en ligne → version changée : jamais vert, nouvelle réponse demandée", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite();
    await page.evaluate(() => window.__offline());
    await page.locator(`${M} [data-meldung="s-1"][data-art="offen"]`).waitFor();
    await page.ctx.setOffline(true);
    await page.locator(`${M}[data-online="nein"] [data-v2t-offline]`).waitFor();
    await page.evaluate(() => window.__antwortLokal());
    await page.locator(`${M} [data-meldung="lokal"]`).waitFor();
    const arten = () => page.locator(`${M} [data-meldung]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-art")));
    expect(await arten()).toEqual(["lokal", "offen"]);                                  // la réponse locale ne remplace pas la demande
    expect(await page.locator(`${M} [data-meldung="lokal"]`).innerText()).toMatch(/Wartet auf Senden[\s\S]*zählt erst, wenn das Büro sie hat/i);
    expect(await page.locator(`${M} [data-v2t-leer], ${M} [data-art="uhrzeit"]`).count(), "rien de vert tant que la réponse est locale").toBe(0);
    expect(await page.locator(M).innerText()).not.toMatch(/bestätigt\b|Keine Änderung/);
    // retour en ligne, la file part ; le serveur dit : la Schicht a changé de version
    await page.ctx.setOffline(false);
    await page.locator(`${M}[data-online="ja"]`).waitFor();
    expect(await arten(), "en ligne, file pas encore partie : toujours en attente").toEqual(["lokal", "offen"]);
    await page.evaluate(() => window.__sync());
    await page.locator(`${M} [data-meldung="s-1"][data-art="neue_version"]`).waitFor();
    expect(await arten()).toEqual(["neue_version"]);
    const satz = await page.locator(`${M} [data-meldung="s-1"]`).innerText();
    expect(satz).toMatch(/Neue Fassung[\s\S]*früheren Fassung[\s\S]*Bitte antworte auf die neue/i);
    expect(await page.locator(`${M} [data-v2t-leer], ${M} [data-art="uhrzeit"]`).count(), "la réponse sur l'ancienne version ne colore rien en vert").toBe(0);
    await page.locator(`${M} [data-meldung="s-1"] button`).click();
    expect(await page.evaluate(() => window.__ziel)).toEqual({ weekTag: "KW53-2026", block: 1, tag: 2 });
    expect(page.anfragen).toEqual([]);
    expect(page.fehler).toEqual([]);
    await page.ctx.close();
  }, 60000);

  for (const breite of [390, 1440]) it(`R28 · E1-396 · changement de semaine à l'écran (${breite} px) : aucune valeur réétiquetée`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite });
    await page.evaluate(() => window.__plan());
    const B = '[data-anker="v2.wochenplan.band"]';
    await page.locator(`${B} [data-engagement]`).first().waitFor();
    // l'observateur : à chaque mutation, l'en-tête, les dates des lignes et le bloc ouvert
    await page.evaluate(() => {
      window.__etats = [];
      const lesen = () => {
        const b = document.querySelector('[data-anker="v2.wochenplan.band"]');
        if (!b) return;
        const kopf = (b.querySelector("h3") || {}).textContent || "";
        const zeilen = [...b.querySelectorAll("[data-engagement]")].map((r) => [r.getAttribute("data-engagement"), (r.querySelector("b") || {}).textContent || ""]);
        const block = [...b.querySelectorAll("[data-verdikt-block], .v2e-block, details")].map((x) => x.textContent || "").join(" ");
        window.__etats.push({ kopf, zeilen, block, offen: b.innerText.match(/\b\d{2}\.12\./g) || [] });
      };
      lesen();
      new MutationObserver(lesen).observe(document.getElementById("wurzel"), { subtree: true, childList: true, characterData: true, attributes: true });
    });
    // un verdict de KW51 ouvert, puis la semaine change
    const erste = page.locator(`${B} [data-engagement]`).first();
    const id51 = await erste.getAttribute("data-engagement");
    await erste.locator("button").first().click();
    await page.waitForFunction(() => !!document.querySelector('[data-anker="v2.wochenplan.band"] [data-v2-kennung]'));   // R2 R-3 (19.12) : la Kennung reste dans le DOM, cachée
    await page.evaluate(() => window.__woche(52));
    await page.locator(`${B} h3`, { hasText: "2026-12-21" }).waitFor();
    await page.evaluate(() => window.__hinUndHer());
    await page.waitForTimeout(200);
    await page.locator(`${B} h3`, { hasText: "2026-12-21" }).waitFor();
    const etats = await page.evaluate(() => window.__etats);
    expect(etats.length).toBeGreaterThan(2);
    const tagIn = (kopf, txt) => {
      const m = kopf.match(/(\d{4})-(\d{2})-(\d{2}) – (\d{4})-(\d{2})-(\d{2})/);
      const t = txt.match(/(\d{2})\.(\d{2})\./);
      if (!m || !t) return true;
      const x = `2026-${t[2]}-${t[1]}`;
      return x >= `${m[1]}-${m[2]}-${m[3]}` && x <= `${m[4]}-${m[5]}-${m[6]}`;
    };
    const falsch = etats.filter((e) => e.zeilen.some(([id, txt]) => !tagIn(e.kopf, txt) || (/2026-12-21/.test(e.kopf) ? !id.startsWith("KW52") : !id.startsWith("KW51"))));
    expect(falsch, "une ligne d'une semaine sous l'en-tête de l'autre").toEqual([]);
    const ende = etats[etats.length - 1];
    expect(ende.kopf).toMatch(/2026-12-21 – 2026-12-27/);
    expect(ende.zeilen.length).toBeGreaterThan(0);
    expect(ende.zeilen.every(([id]) => id.startsWith("KW52"))).toBe(true);
    expect(ende.zeilen.some(([id]) => id === id51)).toBe(false);
    // le verdict ouvert de KW51 n'est jamais montré sous KW52
    const unter52 = etats.filter((e) => /2026-12-21/.test(e.kopf));
    expect(unter52.length).toBeGreaterThan(0);
    for (const e of unter52) expect(e.offen.filter((d) => /^(1[4-9]|20)\.12\.$/.test(d)), "date de KW51 sous KW52").toEqual([]);
    expect(await page.locator(`${B} [data-v2-kennung]`).count()).toBe(0);   // R2 R-3 (19.12)
    expect(page.anfragen).toEqual([]);
    expect(page.fehler).toEqual([]);
    await page.ctx.close();
  }, 60000);

  it("R28 · contre-épreuve : sans droit « plan », le Wochenplan réel refuse — aucune ligne, aucune semaine à réétiqueter", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390 });
    await page.evaluate(() => window.__plan(false));
    const B = '[data-anker="v2.wochenplan.band"]';
    await page.locator(`${B} [data-v2-verweigert]`).first().waitFor();
    expect(await page.locator(`${B} [data-engagement]`).count()).toBe(0);
    await page.evaluate(() => window.__woche(52));
    await page.waitForTimeout(100);
    expect(await page.locator(`${B} [data-engagement]`).count()).toBe(0);
    expect(await page.locator(B).innerText()).not.toMatch(/\b(1[4-9]|2[0-7])\.12\./);
    expect(page.fehler).toEqual([]);
    await page.ctx.close();
  }, 60000);
});

