// ============================================================
//  T51 · W5 — banc du DOCUMENT NT-Antrag (M1.ba-01, 12.11.2026).
//  Plan : docs/T51-W5-PLAN.md §3, §6 ; §8-1, §8-2 ; E10, E11, E6 du propriétaire (M1 10:58Z).
//  ntAntragDokument (paysage, en-tête, KPI, 17 lignes, « ▶ », refus, MwSt/brutto, B34, signatures),
//  ntAntragPdf (le premier PDF fige la date : antragDatumFestschreiben ; brouillon → « Entwurf »),
//  ntAntragEingang (le pont vers losTracker, rien n'est recalculé).
//  Rouge sans W5 : ces fonctions n'existent pas. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { FIRMA } from "../../../lib/export/brand.js";
import { ntAntragDokument, ntAntragPdf } from "../export.js";
import { ntAntrag, ntAntragEingang, NT_ANTRAG_NULL_TEXT, NT_ANTRAG_HINWEIS } from "../ntAntrag.js";

// 17 positions inventées, comme la feuille (lignes 14–32 du tableur)
const POS = Array.from({ length: 17 }, (_, i) => ({ nr: `01.${String(i + 1).padStart(3, "0")}`, kurztext: `Leistung ${i + 1}`, einheit: "St",
  preis: 10 + i, soll: 100, ist: 90, rest: 10 }));
const TRACKER = { mwst: 0.19, budget: { bisher: 50000, rest: 4000, restAnteil: 0.08, status: "Alarm" },
  positionen: { "01.001": { vorschlag: 40, bedarf: 10, restAnteil: 0.1, status: "Alarm – NT beantragen" }, "01.002": { vorschlag: 15, bedarf: 0, restAnteil: 0.1, status: "Alarm – NT beantragen" } } };
const EIN = { projekt: { pnr: "P-77", titel: "Projekt Beispiel", vertrag: { auftraggeber: "Bahnbau Beispiel GmbH", vergabeNr: "VG-1", massnahme: "Muster-Strecke" } },
  los: { id: "los_9", projektNr: "L-9", titel: "Los 9 Gleis", bestellNr: "B-9", zeitraum: { von: "2026-03-01", bis: "2026-12-31" } },
  stand: { positionen: POS }, tracker: TRACKER, heute: "2026-11-12" };
const dok = (extra = {}) => ntAntragDokument({ projekt: EIN.projekt, antrag: ntAntrag({ ...EIN, ...extra }) });
const tabelle = (d, titel) => d.bloecke.find((b) => b.typ === "tabelle" && b.titel === titel);
const meta = (d, k) => (d.meta.find(([x]) => x === k) || [])[1];

describe("T51 W5 · ntAntragDokument — la feuille « NT-Antrag », paysage", () => {
  it("paysage, titre, sous-titre du Los ; en-tête Vertrag + Los (Zeitraum DU LOS)", () => {
    const d = dok();
    expect(d.querformat).toBe(true);
    expect(d.titel).toMatch(/^Nachtrags-Antrag/);
    expect(d.untertitel).toBe("Mengenermittlung Nachtrag · Los L-9");
    expect([meta(d, "Auftraggeber"), meta(d, "Vergabe-Nr."), meta(d, "Maßnahme"), meta(d, "Bestell-Nr."), meta(d, "Zeitraum")])
      .toEqual(["Bahnbau Beispiel GmbH", "VG-1", "Muster-Strecke", "B-9", "01.03.2026 – 31.12.2026"]);
  });
  it("les 17 lignes sont TOUTES imprimées ; « ▶ » sur les seules demandées ; K n'est pas imprimée", () => {
    const t = tabelle(dok(), "MENGENERMITTLUNG");
    expect(t.zeilen.length).toBe(17);
    expect(t.zeilen.filter((z) => z[0].startsWith("▶ ")).map((z) => z[0])).toEqual(["▶ 01.001", "▶ 01.002"]);
    expect(t.kopf).toEqual(["Position", "Kurztext", "Preis €", "Menge gesamt", "bezahlt", "Rest", "% Rest", "Status", "Vorschlag", "Menge NT", "Betrag NT netto"]);
    expect(t.kopf).not.toContain("Eingabe");
  });
  it("une ligne refusée (K = 0) montre « Menge 0 – kein Nachtrag » et n'a pas de « ▶ »", () => {
    const z = tabelle(dok({ eingaben: { "01.002": "0" } }), "MENGENERMITTLUNG").zeilen[1];
    expect(z[0]).toBe("01.002");
    expect(z[9]).toBe(NT_ANTRAG_NULL_TEXT);
  });
  it("montants par exEuro : NETTO au pied, puis MwSt (taux) et BRUTTO ; KPI M8–M12", () => {
    const d = dok();   // 40 × 10 + 15 × 11 = 565,00 ; MwSt 107,35 ; brutto 672,35
    const t = tabelle(d, "MENGENERMITTLUNG");
    expect(t.summe[0]).toBe("NACHTRAG NETTO");
    expect(t.summe[10]).toMatch(/565,00/);
    const fuss = d.bloecke.find((b) => b.typ === "tabelle" && b.kopf[0] === "Summe");
    expect(fuss.zeilen.map((z) => z[0])).toEqual(["NACHTRAG NETTO", "MwSt 19,0 %", "NACHTRAG BRUTTO"]);
    expect(fuss.zeilen[1][1]).toMatch(/107,35/);
    expect(fuss.zeilen[2][1]).toMatch(/672,35/);
    const kpi = d.bloecke.find((b) => b.typ === "kpis").kpis.map((x) => x.label);
    expect(kpi).toEqual(["Budget bisher netto", "Rest Budget netto", "% Rest Budget", "Budget-Status", "Budget neu (mit NT) netto"]);
  });
  it("note B34 mot pour mot ; signatures avec FIRMA.name, zones vides, aucun nom en dur", () => {
    const d = dok();
    expect(d.bloecke.find((b) => b.typ === "text").text).toBe(NT_ANTRAG_HINWEIS);
    const sig = d.bloecke.find((b) => b.typ === "tabelle" && b.kopf[0] === "Ort, Datum");
    expect(sig.kopf).toEqual(["Ort, Datum", `Auftragnehmer (${FIRMA.name})`, "Auftraggeber"]);
    expect(sig.zeilen).toEqual([["", "", ""]]);
  });
  it("E10 : Nachtrag-Nr. de l'app, et « Nr. beim Auftraggeber » seulement si saisi ; nom du fichier", () => {
    const d = dok({ nachtrag: { id: "n1", nr: "N-004", status: "erfasst", antragDatum: "2026-11-12" }, nrKunde: "AG-55" });
    expect(meta(d, "Nachtrag-Nr.")).toBe("N-004");
    expect(meta(d, "Nr. beim Auftraggeber")).toBe("AG-55");
    expect(meta(dok(), "Nr. beim Auftraggeber")).toBeUndefined();
    expect(d.dateiname).toMatch(/_Nachtragsantrag_P-77-L-9-N-004.*\.pdf$/);
  });
});

describe("T51 W5 · ntAntragPdf — E11 : le PREMIER PDF fige la date", () => {
  it("brouillon pas encore au registre : aucune porte appelée ; le jour présent et « Entwurf »", async () => {
    const tor = vi.fn();
    const d = await ntAntragPdf({ ...EIN }, { festschreiben: tor });
    expect(tor).not.toHaveBeenCalled();
    expect(meta(d, "Datum")).toBe("12.11.2026 (Entwurf)");
    expect(d.titel).toBe("Nachtrags-Antrag — Entwurf");
  });
  it("Nachtrag enregistré sans date : la porte est appelée UNE fois avec le jour, le PDF porte la date figée, sans « Entwurf »", async () => {
    const tor = vi.fn(async (id, tag) => ({ id, nr: "N-004", status: "erfasst", antragDatum: tag }));
    const d = await ntAntragPdf({ ...EIN, nachtrag: { id: "n1", nr: "N-004", status: "erfasst" } }, { festschreiben: tor, akteur: "GF (erfunden)" });
    expect(tor).toHaveBeenCalledTimes(1);
    expect(tor).toHaveBeenCalledWith("n1", "2026-11-12", "GF (erfunden)");
    expect(meta(d, "Datum")).toBe("12.11.2026");
    expect(d.titel).toBe("Nachtrags-Antrag");
  });
  it("date déjà figée : aucune porte appelée ; trente jours plus tard, la MÊME date", async () => {
    const tor = vi.fn();
    const d = await ntAntragPdf({ ...EIN, heute: "2026-12-12", nachtrag: { id: "n1", nr: "N-004", status: "eingereicht", antragDatum: "2026-11-12" } }, { festschreiben: tor });
    expect(tor).not.toHaveBeenCalled();
    expect(meta(d, "Datum")).toBe("12.11.2026");
  });
});

describe("T51 W5 · ntAntragEingang — le pont vers losTracker (E6 : rien n'est recalculé)", () => {
  const LOS = { id: "los_9", positionen: [{ nr: "01.01.0010.", kurztext: "Schotter", einheit: "t", preis: 12.5 }, { nr: "01.01.0020", kurztext: "Kabel", einheit: "m", preis: 3 }] };
  const LOST = { positionen: [
    { nr: "01.01.0010", kurztext: "Schotter", preis: 12.5, gesamt: 100, mengeBezahlt: 90, rest: 10, restAnteil: 0.1, status: "Alarm – NT beantragen", ntVorschlag: 40, ntBedarf: 55 },
    { nr: "01.01.0020", kurztext: "Kabel", preis: 3, gesamt: 500, mengeBezahlt: 100, rest: 400, restAnteil: 0.8, status: "OK", ntVorschlag: 0, ntBedarf: 0 }],
    kpi: { budget: 2750, restNetto: 1325, restAnteil: 0.48, status: "Achtung", statusKurz: "Achtung" } };
  it("chaque position garde son numéro AFFICHÉ, son Einheit, et les valeurs du Tracker telles quelles", () => {
    const { stand, tracker } = ntAntragEingang(LOS, LOST, { mwst: 0.19 });
    expect(stand.positionen[0]).toEqual({ nr: "01.01.0010.", kurztext: "Schotter", einheit: "t", preis: 12.5, soll: 100, ist: 90, rest: 10 });
    expect(tracker.positionen["01.01.0010."]).toEqual({ vorschlag: 40, bedarf: 55, restAnteil: 0.1, status: "Alarm – NT beantragen" });
    expect(tracker.budget).toEqual({ bisher: 2750, rest: 1325, restAnteil: 0.48, status: "Achtung" });
    expect(tracker.mwst).toBe(0.19);
  });
  it("de bout en bout : J = max(R, W) = 55 ; le registre reçoit le numéro affiché", () => {
    const a = ntAntrag({ los: { projektNr: "L-9" }, ...ntAntragEingang(LOS, LOST, { mwst: 0.19 }), heute: "2026-11-12" });
    expect(a.zeilen.map((z) => [z.nr, z.vorschlag, z.betrag])).toEqual([["01.01.0010.", 55, 687.5], ["01.01.0020", 0, 0]]);
  });
});
