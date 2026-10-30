// ============================================================
//  K4-COCKPIT-K19 · Kapitel 19 „Rechnungen, Ausgaben und Erlöse“ —
//  Abschnitt „Rechnungen dem Auftrag zuordnen“ (Punkte K19.1–K19.3).
//  Logik: src/modules/ln/rechnung.js (rechnungAbgleich,
//  vorschlaegeAndereWochen), Schirm: ln/components/RechnungAbgleich.jsx.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { rechnungAbgleich, vorschlaegeAndereWochen, MANUELL_GRUND } from "../../modules/ln/rechnung.js";

const tag = (o = {}) => ({ uhrzeit: "07:00-15:00", name: "P-R01", status: "", anr: "", kunde: "Kunde-X", re: "", ...o });
const block = ({ titel, anr = "", rechnr = "", tage = [1, 2] }) => ({
  titles: [titel], rechnr, addr: "",
  pers: [{ name: "P-R01", perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet: "P-R01" } : {})) }],
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? tag({ anr }) : {})),
});
const woche = (tagId, monday, bloecke) => ({ tag: tagId, monday, blocks: bloecke.map(block) });
const KW = "31.08-06.09.26";
const zeile = (o) => ({ nr: "RE-1", anr: "", baustelle: "", kunde: "Kunde-X", status: "offen",
  eingNetto: 0, brutto: 1190, offen: 1000, von: null, bis: null, ...o });

describe("K19.1 · Rechnung ↔ Baustelle, A-Nummer, Kunde, Periode", () => {
  it("K19.1a · A-Nummer passt → Vorschlag mit Konfidenz hoch und Kunde", () => {
    const w = woche(KW, "2026-08-31", [{ titel: "Bst Nord", anr: "A-100" }]);
    const { eintraege } = rechnungAbgleich(w, { rows: [zeile({ anr: "A-100" })] });
    expect(eintraege[0].klasse).toBe("vorschlag");
    expect(eintraege[0].vorschlag).toMatchObject({ nr: "RE-1", konfidenz: "hoch", kunde: "Kunde-X" });
  });
  it("K19.1b · nur der Baustellenname passt → Vorschlag mit Konfidenz mittel", () => {
    const w = woche(KW, "2026-08-31", [{ titel: "Bst Nord" }]);
    const { eintraege } = rechnungAbgleich(w, { rows: [zeile({ baustelle: "Bst Nord" })] });
    expect(eintraege[0].klasse).toBe("vorschlag");
    expect(eintraege[0].vorschlag.konfidenz).toBe("mittel");
  });
  it("K19.1c · Leistungszeitraum der Rechnung außerhalb der Woche → kein Kandidat (offen)", () => {
    const w = woche(KW, "2026-08-31", [{ titel: "Bst Nord", anr: "A-100" }]);
    const { eintraege } = rechnungAbgleich(w, { rows: [zeile({ anr: "A-100", von: "2026-10-01", bis: "2026-10-31" })] });
    expect(eintraege[0].klasse).not.toBe("vorschlag");
  });
});

describe("K19.2 · Suche nach passenden Bezügen über die Woche hinaus", () => {
  it("ein Vorschlag einer ANDEREN Woche wird benannt (vorschlaegeAndereWochen)", () => {
    const w1 = woche("24.08-30.08.26", "2026-08-24", [{ titel: "Bst Süd", anr: "A-200" }]);
    const w2 = woche(KW, "2026-08-31", [{ titel: "Bst Nord", anr: "A-100" }]);
    const reg = { rows: [zeile({ nr: "RE-2", anr: "A-200" })] };
    const r = vorschlaegeAndereWochen([w1, w2], KW, reg, {});
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ weekTag: "24.08-30.08.26", wi: 0, anzahl: 1 });
  });
});

describe("K19.3 · die fachliche Zuordnung bleibt zu prüfen", () => {
  it("K19.3a · ein Vorschlag ist KEINE Zuordnung, solange niemand bestätigt", () => {
    const w = woche(KW, "2026-08-31", [{ titel: "Bst Nord", anr: "A-100" }]);
    const { eintraege, bilanz } = rechnungAbgleich(w, { rows: [zeile({ anr: "A-100" })] });
    expect(eintraege[0].rechnr).toBe("");
    expect(bilanz).toMatchObject({ vorschlag: 1, zugeordnet: 0 });
  });
  it("K19.3b · Rechnung über mehrere Baustellen → manuelle Prüfung (Sammelrechnung)", () => {
    const w = woche(KW, "2026-08-31", [{ titel: "Bst Nord", anr: "A-100" }, { titel: "Bst Süd", anr: "A-100" }]);
    const { eintraege } = rechnungAbgleich(w, { rows: [zeile({ anr: "A-100" })] });
    expect(eintraege.map((e) => e.klasse)).toEqual(["manuell", "manuell"]);
    expect(eintraege[0].manuellGrund).toBe("multi");
    expect(MANUELL_GRUND.multi).toBe("Sammelrechnung (mehrere Baustellen)");
  });
  it("K19.3c · zwei mögliche Rechnungen → manuell wählen; abgelehnter Vorschlag bleibt abgelehnt", () => {
    const w = woche(KW, "2026-08-31", [{ titel: "Bst Nord", anr: "A-100" }]);
    const zwei = rechnungAbgleich(w, { rows: [zeile({ anr: "A-100" }), zeile({ nr: "RE-9", anr: "A-100" })] });
    expect(zwei.eintraege[0]).toMatchObject({ klasse: "manuell", manuellGrund: "mehrere" });
    const key = `${KW}|0`;
    const ab = rechnungAbgleich(w, { rows: [zeile({ anr: "A-100" })] }, { [key]: { abgelehnt: true, abgelehnt_von: "LN" } });
    expect(ab.eintraege[0].klasse).toBe("abgelehnt");
  });
});
