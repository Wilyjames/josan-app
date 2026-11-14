// M1.ba-03 · L16 (audit M2 lohn.md, MAJEURE) — interrupteur AUS `lohn:nachweis_pdf_azk_folgemonat`.
// Le PDF signé porte les lignes AZK « Folgemonat » (Aufbau einbehalten / Vormonat ausgezahlt) de l'écran :
// ses lignes refont le Gesamt. DONNÉES INVENTÉES (scénario du banc .rouge de M2).
import "../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto } from "../nachweis.js";
import { nachweisVorlageDaten, NACHWEIS_PDF_AZK_FOLGEMONAT_SCHALTER } from "../nachweisVorlage.js";

beforeEach(() => { schalter.an = {}; });
const MA = { id: "x-1", name: "Ma Test", vertrag: "geringfuegig_36" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const tage = (mo) => Array.from({ length: 5 }, (_, tag) => { const d = new Date(mo + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: mo + tag, name: MA.name, monday: new Date(mo + "T00:00:00.000Z").toISOString(), tag, date: d, funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, baustelle: "B", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; });
const E = [...tage("2026-09-07"), ...tage("2026-09-14"), ...tage("2026-10-05")];
const daten = () => { const k = azkVormonatAuto({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E, maId: MA.id, mitAufbau: true });
  return nachweisVorlageDaten(nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: E, kategorien: [], azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar })); };
const zeilenSumme = (d) => d.lohnkosten.stdUndZulagen + (d.lohnkosten.mindest || 0) + d.lohnkosten.vma
  + d.lohnkosten.zeilen.filter((z) => /^AZK/.test(z.label)).reduce((s, z) => s + (+z.summe || 0), 0);

describe("L16 · lignes du PDF = Gesamt", () => {
  it("la clé", () => expect(NACHWEIS_PDF_AZK_FOLGEMONAT_SCHALTER).toBe("lohn:nachweis_pdf_azk_folgemonat"));
  it("AUS : comme aujourd'hui, les lignes ne refont pas le Gesamt", () => {
    const d = daten();
    expect(Math.round(zeilenSumme(d) * 100)).not.toBe(Math.round(d.lohnkosten.gesamt * 100));
  });
  it("AN : les lignes refont le Gesamt, et la ligne « Vormonat (ausgezahlt) » est là", () => {
    schalter.an[NACHWEIS_PDF_AZK_FOLGEMONAT_SCHALTER] = true;
    const d = daten();
    expect(Math.round(zeilenSumme(d) * 100)).toBe(Math.round(d.lohnkosten.gesamt * 100));
    expect(d.lohnkosten.zeilen.some((z) => z.label === "AZK Aufbau Vormonat (ausgezahlt)")).toBe(true);
  });
});
