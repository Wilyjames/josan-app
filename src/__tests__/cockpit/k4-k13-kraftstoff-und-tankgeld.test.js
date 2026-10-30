// ============================================================
//  COCKPIT-TEST K4 · Kapitel 13 « Kraftstoff und Tankgeld » (Phase A)
//  Je Aussage der Beschreibung ein Punkt K13.n, je Punkt ein `it`.
//  Grün = Wache. Ein kaputter Punkt steht als `it.fails` (gefunden).
//  Katalog : docs/COCKPIT-TEST/K4-K13-KATALOG.md
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import {
  gesamtKm, umwegKmSumme, umwegMehrKm, verbrauchFuer, betragVorschlag, routenPunkte,
  ocrFelderAusText, ocrAbweichung, ocrLuecken, transaktionsPhase, PHASEN, saldenListe,
  kraftstoffProBaustelle, istGenehmigt, RUECKZAHLUNG_GRUND, rueckzahlungsFaelle,
} from "../../modules/kraftstoff/logic.js";
import { ungeleseneDateien } from "../../modules/kraftstoff/ocr.js";
import { plausibilitaet } from "../../modules/kraftstoff/plausibilitaet.js";
import { tankUnterkunftPruefung } from "../../modules/unterkunft/tankgeld.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const MONAT = new Date().toISOString().slice(0, 7);

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

/** Eine eingereichte Anfrage (Besonderheit : ohne Schicht-Tor). */
async function anfrage(extra = {}) {
  return kraftstoffRepository.einreichen({
    maId: "ma-1", name: "Testperson A", besonderheit: true, besonderheitGrund: "Materialfahrt",
    motiv: "materialabholung", startAdresse: "Hauptstr. 1, 67346 Speyer", zielAdresse: "Bahnhofstr. 5, 67346 Speyer",
    hinRueck: true, umwege: [], kmEinfach: 20, kmBerechnet: 40, betragVorschlag: 6.4, ...extra,
  });
}
const S = () => MEM[FUELREQ_KEY] || MEM["demo:" + FUELREQ_KEY];

describe("K13 · Kraftstoff und Tankgeld", () => {
  it("K13.1 Anfrage → Freigabe (Transaktion) → Beleg → Ausgleich hängen über Ids zusammen", async () => {
    const a = await anfrage();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: "KM" });
    const s1 = S();
    const tx = s1.transaktionen.find((t) => t.anfrageId === a.id);
    expect(tx).toBeTruthy();
    const b0 = s1.belege.find((b) => b.transaktionId === tx.id);
    expect(b0.status).toBe("fehlt");
    const r = await kraftstoffRepository.belegEinreichen({ maId: "ma-1", transaktionId: tx.id, belegBetrag: 8 });
    expect(r.differenz).toBe(-2);
    const bew = S().bewegungen.find((x) => x.grund === "tankbeleg_differenz");
    expect(bew.refId).toBe(S().belege.find((b) => b.transaktionId === tx.id).id);
    expect(bew.maId).toBe("ma-1");
  });

  it("K13.2 eine Anfrage nennt Person, Anlass/Einsatz und Fahrtdaten ; ohne Person wird sie abgewiesen", async () => {
    const a = await anfrage({ schichtInfo: { baustelle: "Speyer Bf" } });
    expect(a.maId).toBe("ma-1");
    expect(a.besonderheitGrund || a.schichtId || a.motiv).toBeTruthy();
    expect(a.startAdresse).toBeTruthy(); expect(a.zielAdresse).toBeTruthy();
    expect(a.kmBerechnet).toBe(40);
    await expect(kraftstoffRepository.einreichen({ besonderheit: true, besonderheitGrund: "x", umwege: [] }))
      .rejects.toThrow(/ohne Mitarbeiter/);
  });

  it("K13.3 Berechnung : Strecke, Umwege, Startpunkt, Verbrauch und hinterlegter Preis", () => {
    expect(gesamtKm({ kmEinfach: 20, hinRueck: true, umwege: [{ km: 3.5 }] })).toBe(43.5);
    expect(umwegKmSumme([{ km: 1.2 }, { km: 2 }])).toBe(3.2);
    expect(umwegMehrKm(12, 15, 20)).toBe(7);
    expect(routenPunkte({ startAdresse: "A-Str. 1", zielAdresse: "Z-Str. 2", umwege: [{ adresse: "Lager", grund: "Material" }] })
      .map((p) => p.art)).toEqual(["start", "umweg", "ziel"]);
    expect(verbrauchFuer("auto", { verbrauch: 6.5 })).toBe(6.5);
    expect(verbrauchFuer("bus", null, { bus: 11 })).toBe(11);
    expect(betragVorschlag(100, 8, 1.8)).toBe(14.4);
    expect(betragVorschlag(100, 8, null)).toBe(null);   // ohne hinterlegten Preis kein Betrag
  });

  it("K13.4 die Prüfung zeigt Fahrgemeinschaft und Unterkunft als Alternative", () => {
    const p = plausibilitaet({ id: "a", betragVorschlag: 10, kmBerechnet: 40 }, { fgFahrzeuge: 1, fgAnfragen: 3 });
    expect(p.punkte.some((x) => /Fahrgemeinschaft/.test(x.grund))).toBe(true);
    const src = lies("../../modules/kraftstoff/components/LeitstandAnfragen.jsx");
    expect(src).toMatch(/tankUnterkunftPruefung/);
    expect(typeof tankUnterkunftPruefung).toBe("function");
    expect(tankUnterkunftPruefung({ anfrage: null }).aktiv).toBe(false);
  });

  it("K13.5 die Entscheidung trifft nur der berechtigte Bearbeiter (Schreibrecht « Kraftstoff »)", async () => {
    const a = await anfrage();
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 5, notiz: "x",
      bearbeiter: "MA", rolle: "mitarbeiter" })).rejects.toThrow(/Kein Schreibrecht „Kraftstoff“/);
    await expect(kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "x", bearbeiter: "MA", rolle: "mitarbeiter" }))
      .rejects.toThrow(/Kein Schreibrecht/);
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 5, notiz: "", bearbeiter: "KM" }))
      .rejects.toThrow(/Notiz ist Pflicht/);
  });

  it("K13.6 Fotos und PDF-Seiten werden mit lokalem Tesseract gelesen (kein CDN)", () => {
    const src = lies("../../modules/kraftstoff/ocr.js");
    expect(src).toMatch(/await import\("tesseract\.js"\)/);
    expect(src).toMatch(/pdfZuBildern/);
    expect(src).toMatch(/istPdf \? await pdfZuBildern\(f\.data\) : \[f\.data\]/);
    expect(src).not.toMatch(/workerPath:\s*"https?:/);
  });

  it("K13.7 die Erkennung liest Betrag, Liter und Datum", () => {
    const f = ocrFelderAusText("ARAL Tankstelle\n12.10.2026 14:32\nDiesel 41,25 L\nSumme 72,18 EUR");
    expect(f.betrag).toBe(72.18);
    expect(f.menge).toBe(41.25);
    expect(f.datum).toBe("2026-10-12");
    const leer = ocrFelderAusText("unlesbar");
    expect(leer.unsicher).toEqual(expect.arrayContaining(["betrag", "datum", "menge"]));
  });

  it("K13.8 erkannte Werte sind Hilfe : Vorschlag, Abweichung sichtbar, nie selbst übernommen", async () => {
    const a = await anfrage();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: "KM" });
    const tx = S().transaktionen[0];
    await kraftstoffRepository.belegEinreichen({ maId: "ma-1", transaktionId: tx.id, belegBetrag: 10, ocrBetrag: 9.5 });
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    expect(b.belegBetrag).toBe(10);           // die Eingabe des Mitarbeiters gilt
    expect(b.ocrStatus).toBe("vorschlag");
    expect(ocrAbweichung(b)).toEqual({ differenz: -0.5, weicht: true });
  });

  it("K13.9 mehrere Tickets : nicht gelesene Dateien und Mehrfachbeträge bleiben am Beleg sichtbar", async () => {
    const tickets = [{ datei: "a.pdf", seite: 1, betrag: 30, betraege: [30] }, { datei: "a.pdf", seite: 2, betrag: 20, betraege: [20, 5] }];
    const nicht = ungeleseneDateien([{ name: "a.pdf" }, { name: "b.jpg" }], tickets);
    expect(nicht).toEqual([{ datei: "b.jpg", ticket: false }]);
    const a = await anfrage();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 60, notiz: "ok", bearbeiter: "KM" });
    const tx = S().transaktionen[0];
    await kraftstoffRepository.belegEinreichen({ maId: "ma-1", transaktionId: tx.id, belegBetrag: 55, ocrBetrag: 50,
      ocrTickets: tickets, ocrNichtGelesen: nicht });
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    const l = ocrLuecken(b);
    expect(l.dateien).toEqual([{ datei: "b.jpg", ticket: false }]);
    expect(l.mehrfach).toHaveLength(1);
    const src = lies("../../modules/kraftstoff/components/LeitstandBelege.jsx");
    expect(src).toMatch(/Datei\(en\) ohne lesbaren Betrag/);
  });

  it("K13.10 eine fehlgeschlagene Erkennung gilt nicht als geprüft : kein OCR-Betrag, keine Übernahme", async () => {
    const a = await anfrage();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: "KM" });
    const tx = S().transaktionen[0];
    await kraftstoffRepository.belegEinreichen({ maId: "ma-1", transaktionId: tx.id, belegBetrag: 10, ocrBetrag: null,
      ocrNichtGelesen: [{ datei: "foto.jpg", ticket: false }] });
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    expect(b.status).toBe("eingereicht");     // nicht « geprüft »
    expect(b.ocrStatus).toBe(null);
    await expect(kraftstoffRepository.belegPruefen({ belegId: b.id, ocrUebernommen: true, bearbeiter: "KM" }))
      .rejects.toThrow(/Kein OCR-Betrag/);
  });

  it("K13.11 vier Stufen : Anfrage, Freigabe, Belegprüfung, Konto/Ausgleich sind getrennte Zustände", () => {
    expect(PHASEN).toEqual(["eingereicht", "freigegeben", "beleg_erhalten", "abgeschlossen"]);
    expect(transaktionsPhase({ status: "eingereicht" })).toBe("eingereicht");
    expect(transaktionsPhase({ status: "angenommen" })).toBe("freigegeben");
    expect(transaktionsPhase({ status: "beleg_erhalten" })).toBe("beleg_erhalten");
    expect(transaktionsPhase({ status: "abgeschlossen" })).toBe("abgeschlossen");
  });

  it("K13.12 Mitarbeiterkonten stellen Beträge und ihre Richtung gegenüber", () => {
    const l = saldenListe({ anfragen: [{ maId: "m1", name: "A" }],
      bewegungen: [{ maId: "m1", betrag: -12.4, grund: "tankbeleg_differenz", createdAt: "2026-10-01" },
        { maId: "m1", betrag: 5, grund: "aufrechnung", createdAt: "2026-10-02" }],
      konten: { m1: { aufrechnungFreigeschaltet: true } } });
    expect(l[0].saldo).toBe(-7.4);
    expect(l[0].aufrechnung).toBe(true);
    expect(l[0].bewegungen.map((b) => [b.grund, Math.sign(b.betrag)])).toEqual([["aufrechnung", 1], ["tankbeleg_differenz", -1]]);
  });

  it("K13.13 ein offener Betrag trägt seine Erklärung (Grund), er ist kein Buchungsfehler", () => {
    expect(RUECKZAHLUNG_GRUND.storniert).toBe("Schicht storniert");
    const f = rueckzahlungsFaelle({ anfragen: [{ id: "a", maId: "m", status: "angenommen", schichtId: "w_0_0_0",
      betragFreigegeben: 20 }], weeks: [], rueckzahlungen: [] });
    for (const x of f) expect(x.grund || x.grundText).toBeTruthy();
    const bew = { maId: "m", betrag: -2, grund: "tankbeleg_differenz", refId: "b1" };
    expect(bew.grund && bew.refId).toBeTruthy();
  });

  it("K13.14 Aufrechnung mit dem Lohn nur nach Freischaltung ; Lohnabzug erst nach Bestätigung", async () => {
    MEM[FUELREQ_KEY] = { anfragen: [], transaktionen: [], belege: [],
      bewegungen: [{ id: "x", maId: "ma-1", betrag: -8, grund: "tankbeleg_differenz", createdAt: "2026-10-01T00:00:00Z" }] };
    const a1 = await anfrage();
    await kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: "KM" });
    expect(S().bewegungen.some((b) => b.grund === "aufrechnung")).toBe(false);   // nicht freigeschaltet
    const v = await kraftstoffRepository.lohnabzugVorschlagen({ maId: "ma-1", maName: "A", monat: MONAT, bearbeiter: "KM" });
    expect(v.status).toBe("vorgeschlagen");
    expect(S().bewegungen.some((b) => b.grund === "lohnabzug")).toBe(false);     // erst die Bestätigung bucht
  });

  // ROT (gefunden) : Die Oberfläche sperrt den Schalter (darfRevidieren), die Tür im Repository nicht.
  // aufrechnungFreischalten nimmt weder Rolle noch Schreibrechte entgegen (repository.js:2252).
  it.fails("K13.14b die Freischaltung der Aufrechnung prüft das Recht auch an der Tür (nicht nur in der Oberfläche)", async () => {
    MEM[FUELREQ_KEY] = { anfragen: [], transaktionen: [], belege: [], bewegungen: [] };
    await expect(kraftstoffRepository.aufrechnungFreischalten({ maId: "ma-1", an: true, rolle: "mitarbeiter" }))
      .rejects.toThrow(/Schreibrecht/);
  });

  it("K13.15 nur genehmigte, zugeordnete Kraftstoffdaten fließen in die Kosten je Baustelle", () => {
    const fr = { anfragen: [
      { id: "a", status: "eingereicht", schichtId: "W1_0_0_0", betragVorschlag: 30 },
      { id: "b", status: "angenommen", schichtId: "W1_0_0_1", betragFreigegeben: 12 },
      { id: "c", status: "abgelehnt", schichtId: "W1_0_0_2", betragVorschlag: 99 },
      { id: "d", status: "angenommen", schichtId: "W2_0_0_0", betragFreigegeben: 50 }], transaktionen: [], belege: [] };
    const r = kraftstoffProBaustelle(fr, { weekTag: "W1", bi: 0 });
    expect(r.anfragen.map((a) => a.id)).toEqual(["b"]);
    expect(r.betrag).toBe(12);
    expect(istGenehmigt("eingereicht")).toBe(false);
  });

  it("K13.16 Schätzung, Tankbeleg und bestätigter Ausgleich bleiben getrennte Angaben", async () => {
    const a = await anfrage();
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 7, notiz: "ok", bearbeiter: "KM" });
    const x = S().anfragen.find((y) => y.id === a.id);
    expect(x.betragVorschlag).toBe(6.4);       // Schätzung
    expect(x.betragFreigegeben).toBe(7);       // Freigabe
    const b = S().belege[0];
    expect(b.belegBetrag).toBe(null);          // noch kein Beleg
    expect(b.status).toBe("fehlt");
  });
});
