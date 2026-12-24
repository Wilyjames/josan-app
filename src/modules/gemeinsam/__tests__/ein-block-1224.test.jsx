// seite:ein_block_1224 : tout le bas de page sous une ligne. DONNÉES INVENTÉES.
import { renderToStaticMarkup } from "react-dom/server";
import BandImBlock from "../../zwillingRegler/premium/BandImBlock.jsx";
import { BandFaelle } from "../../zwillingRegler/premium/BandFaelle.jsx";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "playwright";
import { einBlockFuer, istGedeckt, kopfZeile, luecken, vertagtBis, wartetFolge, zahlWartet } from "../einBlock.js";

const KARTE = { art: "karte", id: "ln.lage-zuerst", zahl: 2, satz: "4 fehlen", zuerst: "Testdorf: 2 Leistungsnachweise fehlen", deckt: { ln_fehlt: { n: 4, sids: ["s-1", "s-2"] } } };
const fall = (x) => ({ id: `${x.regel}:${x.sid || "gesamt"}`, schwere: "orange", text: "Text", n: 1, ...x });

describe("Was die Zeile sagt", () => {
  it("ein Fall, den die Karte selbst nennt, zählt einmal ; im Zweifel bleiben beide", () => {
    expect(istGedeckt([KARTE], fall({ regel: "ln_fehlt", n: 4 }))).toBe(true);
    expect(istGedeckt([KARTE], fall({ regel: "ln_fehlt", n: 5 }))).toBe(false);            // die Liste kennt mehr als die Karte
    expect(istGedeckt([KARTE], fall({ regel: "ln_fehlt", sid: "s-2" }))).toBe(true);
    expect(istGedeckt([KARTE], fall({ regel: "ln_fehlt", sid: "s-9" }))).toBe(false);      // eine andere Schicht
    expect(istGedeckt([KARTE], { ...fall({ regel: "ln_fehlt" }), id: "ln_fehlt:baustelle-x" })).toBe(false);
    expect(istGedeckt([KARTE], fall({ regel: "beleg_fehlt" }))).toBe(false);
  });
  it("Zahl und Dringendstes ; rot zuerst, dann die Karte der Seite", () => {
    const band = { art: "faelle", faelle: [fall({ regel: "ln_fehlt", n: 4 }), fall({ regel: "beleg_fehlt", text: "Beleg fehlt" })] };
    expect(kopfZeile([band, KARTE])).toMatchObject({ zahl: 3, titel: "Hier wartet: 3 Zeilen · 3 Fälle", text: "Zuerst: Testdorf: 2 Leistungsnachweise fehlen" });
    band.faelle[1].schwere = "rot"; expect(kopfZeile([band, KARTE]).text).toBe("Zuerst: Beleg fehlt");
    expect(kopfZeile([{ ...KARTE, zahl: 1 }]).titel).toBe("Hier wartet: 1 Zeile · 1 Fall");
    // des cas, pas des lignes (Wortlaut 294, COORD4 24.12) : une Baustelle avec six semaines sans facture fait six cas
    expect(kopfZeile([{ ...KARTE, zahl: 1, faelle: 6 }]).titel).toBe("Hier wartet: 1 Zeile · 6 Fälle");
    expect(kopfZeile([{ art: "faelle", faelle: [{ id: "a", regel: "r", n: 1, faelle: 7, text: "x" }] }, { ...KARTE, zahl: 2 }]).titel).toBe("Hier wartet: 3 Zeilen · 9 Fälle");
  });
  it("die Zeile nennt, was die offene Liste zuerst zeigt : das Rote, auch wenn es hinten kommt (K7, 24.12.)", () => {
    const band = { art: "faelle", faelle: [fall({ regel: "rechnung_fehlt", id: "rechnung_fehlt:a", text: "Rechnung zur Woche fehlt" }), fall({ regel: "ausfall", id: "x:1", schwere: "rot", text: "Schicht ohne Besetzung" })] };
    expect(kopfZeile([band]).text).toBe("Zuerst: Schicht ohne Besetzung");
    expect(wartetFolge([{ ...KARTE, deckt: undefined }, band]).map((x) => x.art)).toEqual(["faelle", "karte"]);
    band.faelle.pop(); expect(wartetFolge([band, KARTE]).map((x) => x.art)).toEqual(["karte", "faelle"]);
    const rot = [{ id: "j:1", schwere: "info", text: "ruhig" }, { id: "j:2", schwere: "rot", text: "Josan rot" }];
    expect(kopfZeile([band, KARTE], rot).text).toBe("Zuerst: Josan rot");
  });
  it("derselbe Artikel, dasselbe Projekt zählt einmal ; ein anderer bleibt (K7, 24.12.)", () => {
    const m = { art: "befund", id: "zwilling.material", zahl: 4, satz: "3 Artikel", deckt: { bestand_niedrig: { ids: ["PA-m3", "pa-m4"] } } };
    const art = (x) => fall({ regel: "bestand_niedrig", id: `bestand_niedrig:${x}`, text: "Bestand niedrig" });
    expect(kopfZeile([{ art: "faelle", faelle: [art("pa-m3"), art("pa-m4")] }, m]).zahl).toBe(4);
    expect(kopfZeile([{ art: "faelle", faelle: [art("pa-m3"), art("pa-m33")] }, m]).zahl).toBe(5);
    const p = { ...KARTE, deckt: { lv_alarm: { ids: ["lv-ursache:pj-1:"] } } };
    expect(istGedeckt([p], fall({ regel: "lv_alarm", id: "lv_alarm:lv-ursache:pj-1:los-2" }))).toBe(true);
    expect(istGedeckt([p], fall({ regel: "lv_alarm", id: "lv_alarm:lv-ursache:pj-12:los-2" }))).toBe(false);
    expect(istGedeckt([p], fall({ regel: "stunden_ohne_lv", id: "stunden_ohne_lv:ohne-lv:pj-1:200" }))).toBe(false);
  });
  it("die Rechnung unter der Karte zählt nicht noch einmal ; ohne Karte zählt sie", () => {
    const b = { art: "befund", id: "zwilling.projekte", zahl: 3, satz: "3 Projekte" };
    expect(kopfZeile([{ ...KARTE, id: "projekte.lage" }, b]).zahl).toBe(2); expect(kopfZeile([b]).zahl).toBe(3);
  });
  it("nichts, noch nicht gelesen, nicht gelesen : drei verschiedene Sätze, nie eine falsche Null", () => {
    expect(kopfZeile([{ art: "faelle", faelle: [] }]).titel).toBe("Keine weiteren Punkte");
    expect(kopfZeile([{ art: "faelle", faelle: [], laedt: "laedt" }])).toMatchObject({ zahl: null, text: "Wird noch gelesen …" });
    expect(kopfZeile([{ art: "faelle", faelle: [], laedt: "fehler" }]).text).toBe("Nicht alles ist gelesen.");
  });
  it("eine Bande ohne « Was wäre wenn? », ohne Ausblick, ohne Fall lädt trotzdem (Lohn-Monat, 24.12.)", () => {
    const s = { faelle: [], anzahl: 0, laedt: false, simulator: null, schutz: "lohn" };
    expect(() => renderToStaticMarkup(<BandImBlock s={s} view="lohnmonat" drole="lohn" />)).not.toThrow();
  });
  it("ein Satz mit einer Zahl im Alarm, ohne Zeilen, ist ein Punkt, nie « Keine weiteren Punkte » (Fuhrpark, Einsatzleitung)", () => {
    expect(zahlWartet({ titel: "19 von 55 nicht gesichert", zeilen: [], zahlen: [{ n: 0 }, { n: 2, ton: "rot" }] })).toBe(1);
    expect(zahlWartet({ zeilen: [], zahlen: [{ n: 5, ton: "info" }] })).toBe(0); expect(zahlWartet({ ruhig: true, zahlen: [{ n: 2 }] })).toBe(0);
    expect(zahlWartet({ zeilen: [{ ton: "ok" }, {}, { ton: "rot" }] })).toBe(2);
  });
  it("vom Erklärsatz bleibt nur, was heute fehlt", () => {
    expect(luecken("Bedarf aus dem Plan, Woche für Woche. Nicht gelesen: Anträge — die Abdeckung ist teilweise gemessen.")).toBe("Nicht gelesen: Anträge — die Abdeckung ist teilweise gemessen.");
    expect(luecken("LV-Hülle bis zum Ende der Baustelle vorhergesagt.")).toBe("");
  });
});

describe("R38 : « Später » sagt, dass es getan ist, und lässt « Dossier öffnen » stehen", () => {
  const jetzt = Date.parse("2026-12-24T09:00:00Z"), a = (x) => ({ id: "LN:1", art: "vertagt", bis: "2026-12-25T05:00:00.000Z", ...x });
  it("nur ein geschriebener, laufender Aufschub zählt", () => {
    expect(vertagtBis([a()], ["ln:1"], jetzt)).toBe("2026-12-25T05:00:00.000Z");
    expect(vertagtBis([a({ bis: "2026-12-24T05:00:00.000Z" })], ["ln:1"], jetzt)).toBe(null);
    expect(vertagtBis([a({ art: "abgelehnt" })], ["ln:1"], jetzt)).toBe(null);
    expect(vertagtBis([a()], ["ln:2"], jetzt)).toBe(null); expect(vertagtBis(null, ["ln:1"], jetzt)).toBe(null);
  });
  it("am Fall der Bande : kein zweites « Später », das Datum, das Dossier", () => {
    const h = renderToStaticMarkup(<BandFaelle s={{ schutz: "", faelle: [] }} faelle={[{ id: "ln:1", regel: "x", text: "Etwas fehlt", schwere: "orange" }]} view="ln" drole="lnb" gesten={() => ({ bis: "25.12.2026", dossier: () => {} })} />);
    expect(h).toContain("Vertagt bis 25.12.2026"); expect(h).toContain("Dossier öffnen"); expect(h).not.toContain("Später");
  });
});

describe("Auf der Seite (Chromium)", () => {
  const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.."), SEITE = "/src/modules/gemeinsam/__tests__/browser/ein-block.html";
  let server, browser, basis;
  beforeAll(async () => {
    server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
    await server.listen(); basis = `http://127.0.0.1:${server.httpServer.address().port}`; browser = await chromium.launch();
  }, 120000);
  afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });
  const seite = async (query) => {
    const p = await browser.newPage({ viewport: { width: 390, height: 800 } });
    await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await p.goto(`${basis}${SEITE}?${query}`, { timeout: 120000 }); await p.waitForSelector(".content", { timeout: 90000 }); await p.waitForTimeout(300); return p;
  };
  const lesen = (p) => p.evaluate(() => {
    const c = document.querySelector(".content"), b = c.querySelector('[data-anker="seite.ein-block"]');
    return { alt: !!c.querySelector('[data-testid="alt"]'), mitte: !!c.querySelector('[data-testid="mitte"]'), karteAllein: !!c.querySelector('details[data-anker="ln.lage-zuerst"]'),
      block: b && { offen: b.open, letzte: c.lastElementChild.contains(b), kopf: b.querySelector("summary").textContent, teile: [...b.querySelectorAll("[data-teil]")].map((x) => x.dataset.teil), text: b.textContent }, quer: document.documentElement.scrollWidth };
  });
  it("AUS, oder eine Seite ohne Block : jede Karte an ihrem Platz von gestern", async () => {
    for (const w of ["", "an=1&view=lage"]) { const p = await seite(w), r = await lesen(p); await p.close(); expect(r).toMatchObject({ alt: true, mitte: true, karteAllein: true, block: null }); }
  }, 240000);
  it("AN : eine geschlossene Zeile, zuletzt ; was wartet vor dem, was gut läuft ; mitten im Schirm bleibt mitten im Schirm ; ein Link hinein öffnet sie", async () => {
    const p = await seite("an=1"), r = await lesen(p);
    expect(r).toMatchObject({ alt: false, mitte: true, karteAllein: false, quer: 390, block: { offen: false, letzte: true, kopf: "Hier wartet: 2 Zeilen · 2 FälleZuerst: Testdorf fehlt", teile: ["wartet", "gut"] } });
    expect(r.block.text).toContain("3 Punkte warten auf anderen Seiten");
    await p.evaluate(() => window.oeffnen("ziel")); expect((await lesen(p)).block.offen).toBe(true); await p.close();
  }, 240000);
  it("ein Satz von Josan, den niemand sonst sagt, steht im Block, zählt, und lässt sich auf später legen", async () => {
    const p = await seite("an=1&josan=1"); expect((await lesen(p)).block.kopf).toBe("Hier wartet: 3 Zeilen · 3 FälleZuerst: Etwas fehlt");
    await p.click('[data-anker="seite.ein-block"] summary'); await p.click('[data-anker="josan-spaeter"]'); expect(await p.evaluate(() => window.spaeter)).toBe(1);
    expect(await p.textContent('[data-anker="josan-vertagt"]')).toBe("Etwas fehlt · Vertagt bis 25.12.2099 Dossier öffnen"); expect((await lesen(p)).block.kopf).toBe("Hier wartet: 2 Zeilen · 2 FälleZuerst: Testdorf fehlt");
    await p.click('[data-anker="josan-vertagt"] button'); expect(await p.evaluate(() => window.dossier)).toBe("a:1"); expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(390); await p.close();
    const q = await seite("an=1&josan=1&stumm=1"); await q.click('[data-anker="seite.ein-block"] summary'); await q.click('[data-anker="josan-spaeter"]');   // nichts geschrieben : nichts behauptet
    expect(await q.$('[data-anker="josan-vertagt"]')).toBe(null); expect(await q.isVisible('[data-anker="josan-spaeter"]')).toBe(true); await q.close();
  }, 240000);
  it("was css:info_unten_1223 nur nach unten schob, kommt hinein : eine Zeile je Karte, feste Reihenfolge ; ein Link öffnet Block und Zeile ; ohne den Schlüssel bleibt sie stehen", async () => {
    const wo = (p) => p.evaluate(() => ({ drin: [...document.querySelectorAll(".eb .eb-mehr > summary")].map((x) => x.textContent), offen: [...document.querySelectorAll(".eb-mehr[open]")].length, block: !!document.querySelector(".eb")?.open, da: document.querySelectorAll('[data-testid="erste"]').length }));
    const p = await seite("an=1&info=1"); expect(await wo(p)).toEqual({ drin: ["Erste40", "Zweite"], offen: 0, block: false, da: 1 });
    await p.evaluate(() => window.oeffnen("tief")); expect(await wo(p)).toMatchObject({ offen: 1, block: true }); await p.close();
    for (const w of ["an=1", ""]) { const q = await seite(w); expect(await wo(q)).toMatchObject({ drin: [], da: 1 }); await q.close(); }
  }, 240000);
  it("Planungsqualität warnt : offen unter « Was wartet », jede Ursache zählt, keine geschlossene Zeile (K7, 24.12.)", async () => {
    const p = await seite("an=1&info=1&warnt=1"), r = await lesen(p); expect(r.block.kopf).toMatch(/^Hier wartet: 4 Zeilen · 10 Fälle/);
    expect(await p.evaluate(() => { const x = document.querySelector('[data-testid="warnt"]'); return { wartet: !!x.closest('[data-teil="wartet"]'), zeile: !!x.closest(".eb-mehr") }; })).toEqual({ wartet: true, zeile: false });
    expect(await p.textContent(".eb-warnt")).toBe("5 TÜV · 3 Krank"); expect(await p.isVisible('[data-testid="warnt"]')).toBe(false);
    await p.click(".eb-warnt"); expect(await p.isVisible('[data-testid="warnt"]')).toBe(true); expect((await lesen(p)).quer).toBe(390); await p.close();
  }, 240000);
  it("am Telefon auch : die kurze Zeile steht da, ein Tippen zeigt die Karte offen ; ohne Block bleibt die Klappe (COORD4, 24.12.)", async () => {
    const p = await seite("an=1&info=1&warnt=1&tel=1"); expect(await p.textContent(".eb-warnt")).toBe("5 TÜV · 3 Krank"); expect(await p.$('[data-testid="telefon-falte"]')).toBe(null);
    await p.click(".eb-warnt"); expect(await p.isVisible('[data-testid="warnt"]')).toBe(true); await p.close();
    const q = await seite("warnt=1&tel=1"); expect(await q.isVisible('[data-testid="telefon-falte"]')).toBe(true); expect(await q.$('[data-testid="warnt"]')).toBe(null); await q.close();
  }, 240000);
  it("ohne Schlüssel gibt es nirgends einen Block", () => { expect(einBlockFuer("ln")).toBe(false); });
});
