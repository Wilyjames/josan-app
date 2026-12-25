// S6-PLANEN lot 3 — les phrases DANS le vrai panneau (Chromium) : comprises, répondues, rien d'écrit sans clic ; le clic passe par la porte et l'écran lit le plan.
// PS_BILD=<dossier> : pose les images. Données inventées (_welt.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { JETZT } from "./_welt.js";

const EIGEN = readFileSync("src/modules/planenSmart/planung/planungSmart.css", "utf8");
const BUEHNE = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { medizinProfilSetzen, medizinRpcSetzen } from "src/modules/verwaltung/medizinUrteil.js";
import { v2WerkzeugeSetzen } from "src/modules/v2/anschluss/werkzeugTor.js";
import { appStandMelden, appStandTeilMelden } from "src/modules/v2/anschluss/appStand.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "src/modules/fuhrpark/logic.js";
import { sitzplaetze } from "src/modules/fahrgemeinschaft/logic.js";
import PlanungsPanel from "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx";
import { planWelt } from "src/modules/planenSmart/planung/__tests__/_welt.js";
medizinProfilSetzen("einsatzleiter"); medizinRpcSetzen(async (f) => f.map((x) => ({ maId: x.maId, datum: x.datum, planbar: true, gruende: [] })));
v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze });
window.__tuer = [];
window.__zeigen = (an, breite, zu) => {
  const K = { "plan.sperre_serveur": "ein", "fix:planungspanel_1218": "an", ...(an ? { "josan:zwilling_eins_1223": "an" } : {}) };
  _readFromFuerBank(K); schalterLeserSetzen(() => K);
  const W = planWelt({ betten: 3 }), n = W.week.blocks[0];
  n.titles[2] = "Musterstadt Nord"; n.days[2] = { uhrzeit: "08:00-16:00", kunde: "Musterbahn" }; n.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Adel Muster", maId: "ma1", abgerechnet: "" };
  const { fuhrpark, material, unterkuenfte, schulungen, maDokumente, dokumentTypen, fuehrerscheine, ...plan } = W.stand;
  appStandMelden(plan, { an: () => true }); appStandTeilMelden({ fuhrpark, material, unterkuenfte, schulungen, maDokumente, dokumentTypen, fuehrerscheine }, { an: () => true });
  const merke = (was) => (...a) => { window.__tuer.push([was, ...a.map((x) => (x && x.titles ? x.titles.filter(Boolean).length + " Tage" : x && x.pi != null ? x.bi + "|" + x.pi + "|" + x.d : x && x.tage ? x.tage : x))]); };
  function Buehne() { const [week, setWeek] = useState(W.week);
    const setzen = async (z, name) => { merke("setP")(z, name); if (zu) return false; setWeek((w) => { const k = structuredClone(w); k.blocks[z.bi].pers[z.pi].perDay[z.d][z.art === "tuer" ? "abgerechnet" : "gemeldet"] = name; return k; }); };
    return h(PlanungsPanel, { week, ctxFuer: W.ctxFuer, stammdaten: W.sd, tuerKontext: W.tuerKontext, onUebernehmen: setzen, telefon: breite < 600, onKastenAnlegen: merke("kasten"), onDuplizieren: merke("blatt"), onWocheKopieren: merke("kopie"), einstellungen: { matrix: W.matrix, strategie: "guenstig", onStrategie: merke("reihe") } }); }
  createRoot(document.getElementById("wurzel")).render(h(Buehne));
};
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/lib/v2Zufuhr.js", "src/modules/zwillingNeu/kern/anschluss.js#berechnetPorten", "src/modules/planspielFassung/vorbereiten/stadt.js"] }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function schirm({ an = true, breite = 360, dunkel = false, zu = false } = {}) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 780 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: process.env.PS_BILD ? 2 : 1 });
  await kx.clock.setFixedTime(new Date(JETZT));
  const netz = [], fehler = []; await kx.route(/^https?:\/\//, (q) => { netz.push(q.request().url()); return q.abort(); });
  const page = await kx.newPage(); page.setDefaultTimeout(8000); page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${EIGEN}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([a, b, z]) => window.__zeigen(a, b, z), [an, breite, zu]);
  if (breite < 600) await page.locator('[data-anker="planung.tiroir-oeffnen"]').first().click();
  const antwort = page.locator('[data-anker="planung.satz-smart"]');
  return { page, antwort, tuer: () => page.evaluate(() => window.__tuer),
    sag: async (t, warte) => { await page.locator('[data-anker="planung.satz-feld"]').fill(t); await page.locator('[data-anker="planung.satz-lesen"]').click(); if (warte) await antwort.getByText(warte, { exact: false }).first().waitFor(); return (await antwort.count()) ? antwort.innerText() : ""; },
    bild: async (n) => { if (!process.env.PS_BILD) return; mkdirSync(process.env.PS_BILD, { recursive: true }); await page.screenshot({ path: `${process.env.PS_BILD}/s6-satz-${n}-${breite}${dunkel ? "-dunkel" : ""}.png` }); },
    zu: async () => { expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true); expect(netz).toEqual([]); expect(fehler.filter((t) => !/^Failed to resolve module specifier /.test(t))).toEqual([]); await kx.close(); } };
}

describe("S6 lot 3 · les phrases à l'écran", () => {
  for (const [breite, dunkel] of [[360, false], [360, true], [768, false], [1440, false]]) it(`questions ${breite}${dunkel ? " sombre" : ""}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm({ breite, dunkel });
    expect(await s.sag("Wie weit ist Adel von Beispielhausen?", "km")).toMatch(/Adel Muster – Beispielhausen Süd: 470 km\. Quelle: Straßenroute\./);
    expect(await s.sag("Wie weit ist Tarek von Beispielhausen?", "Strecke")).toMatch(/noch nicht berechnet/);
    expect(await s.sag("Wer wohnt am nächsten an Musterdorf?", "km")).toMatch(/Ion Muster: 30 km/); await s.bild("naechste");
    expect(await s.sag("Welche Strecken sind nicht berechnet?", "Strecken sind berechnet")).toMatch(/20 von 24[\s\S]*Beispielhausen Süd: Tarek Beispiel[\s\S]*Zwischen den Baustellen fehlen: 3\./); await s.bild("strecken");
    expect(await s.sag("Tausche Adel und Malik am Mittwoch", "eigenen Klick")).toMatch(/Adel Muster → Malik Beispiel[\s\S]*Malik Beispiel → Adel Muster/); await s.bild("tausch");
    expect(await s.sag("Was wäre, wenn Malik ausfällt?", "durchgerechnet")).toMatch(/Malik Beispiel: 1 Posten/);
    expect(await s.sag("Such einen Ersatz für Muster", "ganzen Namen")).toMatch(/Paula Muster/);
    expect(await s.tuer()).toEqual([]);                                           // rien d'écrit sans clic
    await s.zu();
  }, 60000);
  it("les gestes : deux clics pour un échange, chacun par la porte ; à moitié, c'est dit", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm(); await s.sag("Tausche Adel und Malik am Mittwoch", "eigenen Klick");
    const ja = s.antwort.locator('[data-anker="planung.satz-ja"]');
    await ja.first().click(); await s.antwort.getByText("erst halb").waitFor(); await s.bild("tausch-halb"); await ja.first().click(); await s.antwort.getByText("Der Tausch ist vollständig.").waitFor();
    expect(await s.tuer()).toEqual([["setP", "0|0|2", "Malik Beispiel"], ["setP", "1|0|2", "Adel Muster"]]); await s.zu();
  }, 60000);
  it("la porte refuse : jamais « eingetragen »", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm({ zu: true }); await s.sag("Such einen Ersatz für Malik am Mittwoch", "Ersetzen"); await s.bild("ersatz"); await s.antwort.locator('[data-anker="planung.satz-ja"]').click();
    expect(await s.tuer()).toHaveLength(1); expect(await s.antwort.innerText()).not.toMatch(/eingetragen/); await s.zu();
  }, 60000);
  it("plusieurs jours, duplication, copie, ordre : la bonne porte, après le oui", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm(), ja = () => s.antwort.locator('[data-anker="planung.satz-ja"]').click();
    await s.sag("Plane Hanau Montag bis Freitag, 22 bis 6, eine SA und zwei SI", "je Tag"); await s.bild("plane"); await ja();
    await s.sag("Dupliziere Musterdorf Donnerstag auf Freitag", "Vorschau"); await ja(); await s.sag("Kopiere die Woche auf die nächste", "kopieren"); await ja(); await s.sag("Zurück auf Ausgewogen", "Reihenfolge"); await ja();
    expect(await s.tuer()).toEqual([["kasten", "5 Tage", [0, 1, 2, 3, 4]], ["blatt", 2, 3, [4]], ["kopie"], ["reihe", "ausgewogen"]]);
    await s.sag("Fülle die offenen Posten am Mittwoch"); await s.page.locator('[data-anker="planung.vorschlag-zeile"]').first().waitFor();
    const wer = (await s.page.locator('[data-anker="planung.vorschlag-zeile"]').first().innerText()).match(/(Adel|Stefan|Ion|Gerda|Paula) (Muster|Beispiel)/)[0];
    expect(await s.sag(`Warum ${wer} und nicht Tarek?`, "km bis zur Baustelle")).toMatch(/Tarek Beispiel: /); expect(await s.sag("Warum Malik?", "keiner Stelle")).toMatch(/^Malik Beispiel/); await s.zu();
  }, 60000);
  it("Vergleich : la charge du mois, une variante gardée, le plan changé se dit", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm(); await s.page.locator('[data-anker="planung.reiter-vergleich"]').click(); expect(await s.page.locator('[data-anker="planung.monatslast"]').innerText()).toMatch(/nicht gelesen/);
    await s.page.locator('[data-anker="planung.varianten-vergleichen"]').click(); await s.page.locator('[data-anker="planung.variante-merken"]').first().click(); const g = s.page.locator('[data-anker="planung.gemerkt"]');
    expect(await g.innerText()).toMatch(/Posten besetzt[\s\S]*km[\s\S]*Gemerkt (?:bis zum Schließen der App|für dich auf diesem Gerät)/); await g.evaluate((x) => x.scrollIntoView({ block: "center" })); await s.bild("gemerkt");
    await s.sag("Such einen Ersatz für Malik am Mittwoch", "Ersetzen"); await s.antwort.locator('[data-anker="planung.satz-ja"]').click(); await g.getByText("seitdem geändert").waitFor(); await s.zu();
  }, 60000);
  it("clé éteinte : le champ d'hier, mot pour mot", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm({ an: false }); await s.sag("Tausche Adel und Malik am Mittwoch");
    expect(await s.page.locator('[data-anker="planung.satz-antwort"]').innerText()).toMatch(/^Das ist kein Planungssatz/); expect(await s.page.locator('[data-anker="planung.satz-lesen"]').innerText()).toBe("Entwurf zeigen");
    expect(await s.page.locator('[data-anker="planung.satz-beispiele"], [data-anker="planung.satz-smart"]').count()).toBe(0); await s.zu();
  }, 60000);
});
