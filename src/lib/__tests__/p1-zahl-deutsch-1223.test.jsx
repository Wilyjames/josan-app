// P1-PROJEKTE (23.12.2026) — un nombre tapé à l'allemande (« 1.250 ») se lit 1250 partout où un champ libre le reçoit.
// Même faute que dans Projekte (f792368cbf8), cherchée dans le reste de l'app. Une seule lecture : zahlAusDe. Données inventées.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { notfallEinreichen } from "../../modules/kraftstoff/maNachtraeglich.js";
import { teilannahmeFehler, teilannahmeAnwenden } from "../../modules/kraftstoff/belegTeilannahme.js";
import { betragZahl, plausibilitaet } from "../../modules/kraftstoff/belegStellvertretend.js";
import { ausgabeFehler } from "../../modules/verwaltung/psaAusgabe.js";
import { ausgabeBestandBuchung } from "../../modules/verwaltung/psaAusgabeBestand.js";
import { lfZahlOderLeer } from "../../modules/projektierung/lfAusPlan.js";
import { zahlLesen } from "../../modules/projektierung/feldZahl.js";
import { ZahlFeld } from "../../modules/projektierung/components/felder.jsx";

describe("Kraftstoff", () => {
  it("Notfall-Tankung : Betrag et Liter", async () => {
    const einreichen = vi.fn(async (a) => ({ ...a, id: "a1" }));
    const e = { maId: "m", name: "Probe", grund: "zu", dateiIds: ["d"], getanktAm: "2026-12-01" };
    const los = async (betrag, liter) => { einreichen.mockClear(); await notfallEinreichen({ ...e, betrag, liter }, { karte: { "kraftstoff:ma_nachtraeglich": "ein" }, einreichen }); return einreichen.mock.calls[0][0]; };
    expect((await los("1.250", "800")).betragVorschlag).toBe(1250);
    expect((await los("1.250,50", "800")).betragVorschlag).toBe(1250.5);
    const n = await los("41,30", "23.4"); expect(n.betragVorschlag).toBe(41.3); expect(JSON.stringify(n)).toContain("23.4");
    await expect(los("41x", "20")).rejects.toThrow(/Betrag/);
  });
  it("Teilannahme : « 1.250 » ne passe plus pour 1,25 sous le montant du Beleg", () => {
    const beleg = { id: "b", transaktionId: "t", belegBetrag: 1300, dateien: ["x", "y"] };
    const f = (betrag) => teilannahmeFehler({ beleg, angenommen: ["x"], betrag, grund: "x", kommentar: "x" }).some((q) => q.feld === "betrag");
    expect([f("1.250"), f("1.250,50"), f("41,5"), f("1.350"), f(""), f("abc"), f("0")]).toEqual([false, false, false, true, true, true, true]);
    const r = teilannahmeAnwenden({ belege: [beleg], transaktionen: [{ id: "t", betrag: 1300, maId: "m" }] }, { belegId: "b", angenommen: ["x"], betrag: "1.250", grund: "g", kommentar: "k", prot: { id: "p" }, bewegungId: "w" });
    expect(r.beleg.belegBetrag).toBe(1250);
  });
  it("Beleg pour un autre : le montant, et des litres à virgule enfin comparés", () => {
    expect([betragZahl("1.250"), betragZahl("1.250,50"), betragZahl("45.5"), betragZahl("45,5"), betragZahl("0"), betragZahl("-3"), betragZahl("x"), betragZahl("")]).toEqual([1250, 1250.5, 45.5, 45.5, null, null, null, null]);
    const l = plausibilitaet({ anfrage: { liter: 45 }, liter: "45,5" }).pruefungen.find((p) => p.regel === "liter");
    expect(l.ok).toBe(true);
  });
});

it("PSA : la Menge", () => {
  const rot = (menge) => ausgabeFehler({ mitarbeiterId: "m", artikelName: "Handschuhe", menge }).some((q) => q.feld === "menge");
  expect([rot("1.000"), rot("2,5"), rot(3), rot(""), rot("x")]).toEqual([false, false, false, true, true]);
  const b = ausgabeBestandBuchung([{ id: "h", bestand: 1500 }], { ausgabeId: "a", artikelId: "h", menge: "1.000", richtung: "ab" });
  expect(b.ergebnis.abgebucht).toBe(1000);
});

describe("Projektierung", () => {
  it("Langsamfahrstelle : un Bremsweg de « 1.000 » m n'est pas 1 m", () => {
    expect([lfZahlOderLeer("1.000"), lfZahlOderLeer("700"), lfZahlOderLeer("-5,5"), lfZahlOderLeer("+5"), lfZahlOderLeer(""), lfZahlOderLeer("x")]).toEqual([1000, 700, -5.5, 5, undefined, undefined]);
  });
  it("les champs du dossier : « 15.000 » volts ; un kilomètre garde ses trois décimales", () => {
    expect([zahlLesen("15.000"), zahlLesen("12,5"), zahlLesen("12.5"), zahlLesen("0.125"), zahlLesen(""), zahlLesen("x")]).toEqual([15000, 12.5, 12.5, 0.125, undefined, undefined]);
    expect([zahlLesen("12.345", true), zahlLesen("12,345", true), zahlLesen("7", true)]).toEqual([12.345, 12.345, 7]);
    expect(renderToStaticMarkup(<ZahlFeld km wert={12.345} anker="a" />)).toContain('value="12,345"');
  });
});
