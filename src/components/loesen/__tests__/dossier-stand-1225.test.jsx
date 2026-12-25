// ZWILLING-SMART-2 (25.12.2026) · Unter den Knöpfen : Wirkung, bis wann, ob es geht. Gezeichnet in Chromium ; erfundene Welt.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react"; import { createRoot } from "react-dom/client"; import { flushSync } from "react-dom";
import DossierStand from "src/components/loesen/DossierStand.jsx"; import Loesungen from "src/components/loesen/Loesungen.jsx"; import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
const D = [{ id: "schicht:1-2", name: "Süd" }], wer = { drole: "einsatzleiter" }, warte = (ms = 60) => new Promise((r) => setTimeout(r, ms)); let w = null, ruf;
const neu = () => { if (w) w.unmount(); const e = document.getElementById("wurzel"); e.innerHTML = ""; w = createRoot(e); return e; };
const lage = (e) => ({ text: e.textContent, farbe: (e.querySelector(".loes-stand") || { dataset: {} }).dataset.farbe || null, zeilen: [...e.querySelectorAll("li")].map((x) => x.textContent), knoepfe: [...e.querySelectorAll("button")].map((x) => x.textContent), frist: !!e.querySelector(".loes-frist"), ruf });
window.__male = async ({ machbar, dossier = {}, nach = 1, klick = "" }) => { const e = neu(); ruf = { machbar: 0, lesen: 0, neu: 0 };
  const M = { dossierMitLoesungen: () => ({ loesungen: [{ id: "a", wirkung: "Samstag besetzt · 1 Person informiert", beste: true }], frist: { am: "2099-01-05T05:00:00Z", warum: "danach hat die Schicht Süd schon begonnen" }, ...dossier }), dossierMachbar: async () => { ruf.machbar += 1; return machbar; }, dossierNeuLesen: async () => { ruf.lesen += 1; } };
  flushSync(() => w.render(h(DossierStand, { ursache: "person", dinge: D, wer, nach, wirkung: "alt", laden: async () => M, neu: () => { ruf.neu += 1; } }))); await warte(); if (klick) { [...e.querySelectorAll("button")].find((x) => x.textContent === klick).click(); await warte(); } return lage(e); };
window.__aus = async () => { schalterLeserSetzen(() => ({})); const e = neu(), tueren = { werJetzt: () => wer, wissenLesen: async () => false, machbarLesen: async () => null }; flushSync(() => w.render(h(Loesungen, { ursache: "person", dinge: D, tueren }))); await warte(); return lage(e); };
`;
let c, page; beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE)); }, 240000); afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const z = (m = {}) => ({ antwort: "bereit", wort: "Bereit", ort: "Süd", iso: "2099-01-05", uhrzeit: "06:00-14:00", satz: "Ada ist frei.", hilfe: null, ...m }), male = (o) => page.evaluate((x) => window.__male(x), o);

describe("DossierStand", () => {
  it("vor der Rechnung nur der Satz des Knopfs ; danach Wirkung, Frist und Antwort", async () => {
    if (!c.browser) return; const machbar = { antwort: "bereit", wort: "Bereit", satz: "Ada ist frei.", neuLesen: false, je: { a: z() } }; expect(await male({ machbar, nach: 0 })).toMatchObject({ text: "alt", ruf: { machbar: 0 } });
    expect(await male({ machbar })).toMatchObject({ text: "Samstag besetzt · 1 Person informiertNur bis 05.01. 06:00: danach hat die Schicht Süd schon begonnen.BereitAda ist frei.", farbe: "ok", knoepfe: [] });
  });
  it("mehrere Schichten : die Zahlen, zuerst was gesperrt ist, mit der kleinsten Hilfe ; höchstens drei Zeilen, der Rest auf Wunsch", async () => {
    if (!c.browser) return; const b = { antwort: "bedingung", wort: "Mit Bedingung", satz: "Bea muss noch zusagen." }, machbar = { antwort: "gesperrt", wort: "Gesperrt", satz: "1 bereit · 3 mit Bedingung · 1 gesperrt", neuLesen: false, je: { a: z(), b: z({ ...b, ort: "Nord" }), c: z({ antwort: "gesperrt", wort: "Gesperrt", ort: "West", iso: "2099-01-09", satz: "Es fehlt 1 × 150 SA: 2 abwesend. Fahrzeug oder Fahrer fehlt.", hilfe: { text: "Cem fragen." } }), d: z({ ...b, ort: "Ost" }), e: z({ ...b, ort: "Mitte" }) } };
    const r = await male({ machbar }); expect(r.zeilen).toHaveLength(3); expect(r.zeilen[0]).toBe("09.01., West: Gesperrt. Es fehlt 1 × 150 SA: 2 abwesend. Fahrzeug oder Fahrer fehlt. Cem fragen."); expect(r.text).toContain("1 gesperrt"); expect(r.farbe).toBe("gefahr"); expect((await male({ machbar, klick: "1 weitere zeigen" })).zeilen).toHaveLength(4);
  });
  it("Nicht geprüft : die Quelle, die Uhrzeit und « Neu lesen » ; der Druck liest und rechnet neu", async () => {
    if (!c.browser) return; const u = { antwort: "ungeprueft", wort: "Nicht geprüft", satz: "Nicht gelesen: Fuhrpark." }, r = await male({ machbar: { ...u, neuLesen: true, gelesenAm: "2026-12-25T13:05:00Z", je: { a: z(u) } }, klick: "Neu lesen" }); expect(r.text).toContain("Nicht geprüftNicht gelesen: Fuhrpark."); expect(r.text).toContain("Versucht um 14:05"); expect(r.ruf).toMatchObject({ lesen: 1, neu: 1 });
  });
  it("ein Beleg hat keine Machbarkeit : keine leere Zeile", async () => { if (!c.browser) return; expect(await male({ machbar: null, dossier: { frist: null } })).toMatchObject({ text: "Samstag besetzt · 1 Person informiert", farbe: null, frist: false }); });
  it("Schalter AUS : die Knöpfe und der Satz von gestern", async () => { if (!c.browser) return; const r = await page.evaluate(() => window.__aus()); expect(r).toMatchObject({ farbe: null, frist: false }); expect(r.knoepfe).toHaveLength(1); expect(r.text.length).toBeGreaterThan(r.knoepfe[0].length); });
});
