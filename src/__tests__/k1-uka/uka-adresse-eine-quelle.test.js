// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — EINE Adresse je Baustelle, an EINER
//  Stelle geändert, und ALLE Leser sehen sie.
//
//  Befund (gemessen) : zwei Leser lasen den Carnet `stammdaten.baustellenAdr`
//  an der Lesefunktion vorbei, mit dem Namen auf das Zeichen genau —
//  `zielAdresseVon` (Kraftstoff-Anfrage) und die Fusion naher Baustellen der
//  Fahrgemeinschaft. Ein Name aus dem Plan in anderer Schreibweise (NFD,
//  Groß/klein, Leerzeichen) sah die Adresse nicht, die Unterkunft sah sie.
// ============================================================
import { describe, it, expect } from "vitest";
import { baustellenAdresse, baustellenAdresseFelder, mitBaustellenAdresse, adresseZerlegen,
  adresseZusammensetzen, adressSchluessel, LAND_STANDARD } from "../../lib/baustellen-adresse.js";
import { zielAdresseVon } from "../../modules/kraftstoff/hooks.js";
import { planVorschlaege } from "../../modules/fahrgemeinschaft/logic.js";

const NFC = "Höchst Nord";                       // so steht es im Carnet (Windows-Tastatur)
const NFD = "Höchst nord ";                // so kommt es aus dem Plan (Excel/macOS)
const sd0 = () => ({ firma: "Josan", baustellenAdr: { [NFC]: "Alt 1, 65929 Frankfurt am Main", "Gleis Süd": "Südweg 3, 65929 Frankfurt am Main" } });

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const tagFelder = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, von, personen) => ({
  addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: [{ ...tagFelder, uhrzeit: `${von}-15:00` }, ...Array(6).fill({ ...tagFelder, uhrzeit: "" })],
  pers: personen.map((n) => ({ perDay: [{ funktion: "100 SI", gemeldet: n, abgerechnet: "", auto: "" },
    ...Array(6).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] })),
  mat: [],
});

describe("K1 · Baustellen-Adresse — eine Quelle, alle Leser", () => {
  it("① an EINER Stelle geändert → Lesefunktion, Felder, Kraftstoff-Ziel und Fahrgemeinschaft sehen dieselbe Adresse", () => {
    const sd = mitBaustellenAdresse(sd0(), NFD, { strasse: "Neue Str. 7", plz: "65929", ort: "Frankfurt am Main" });
    const text = "Neue Str. 7, 65929 Frankfurt am Main";
    expect(baustellenAdresse(sd.baustellenAdr, NFD)).toBe(text);
    expect(baustellenAdresseFelder(sd, NFC)).toMatchObject({ text, strasse: "Neue Str. 7", plz: "65929", ort: "Frankfurt am Main", land: LAND_STANDARD, quelle: "felder" });
    const week = { blocks: [{ addr: "" }] };
    expect(zielAdresseVon(week, { block: 0, baustelle: NFD }, sd)).toBe(text);
  });

  it("② die Fahrgemeinschaft findet die Adresse auch unter der Plan-Schreibweise (nahe Baustellen fusionieren)", () => {
    const mitarbeiter = [{ id: "m1", name: "Anna", start: "Hauptstr. 1, 65929 Frankfurt am Main" },
      { id: "m2", name: "Bilal", start: "Ringweg 9, 65929 Frankfurt am Main" }];
    const SCHEINE = { m1: { nummer: "FS-1", gueltigBis: "2033-12-31" }, m2: { nummer: "FS-2", gueltigBis: "2033-12-31" } };
    const w = { tag: "10.08-16.08.26", monday: MONTAG, blocks: [block(NFD, "07:00", ["Anna"]), block("Gleis Süd", "07:30", ["Bilal"])] };
    const v = planVorschlaege({ weeks: [w], datumIso: "2026-08-10", mitarbeiter, fuehrerscheine: SCHEINE,
      zuordnungen: [], baustellenAdr: sd0().baustellenAdr, fahrten: [] });
    expect(v).toHaveLength(1);
    expect(v[0].baustellen.map((b) => b.trim()).sort()).toEqual(["Gleis Süd", "Höchst nord"]);
  });

  it("③ Schreiben unter einer anderen Schreibweise legt keinen zweiten Schlüssel an", () => {
    const sd = mitBaustellenAdresse(sd0(), NFD, "Neue Str. 7, 65929 Frankfurt am Main");
    expect(Object.keys(sd.baustellenAdr).sort()).toEqual(["Gleis Süd", NFC].sort());
    expect(adressSchluessel(sd, "  höchst NORD")).toBe(NFC);
    expect(sd.firma).toBe("Josan");   // der Rest der Stammdaten bleibt
  });

  it("④ alte Adressen (nur Text) bleiben lesbar und werden nicht umgeschrieben", () => {
    const sd = sd0();
    expect(baustellenAdresseFelder(sd, NFC)).toMatchObject({ text: "Alt 1, 65929 Frankfurt am Main", strasse: "Alt 1", plz: "65929", ort: "Frankfurt am Main", quelle: "text" });
    expect(sd.baustellenAdrFelder).toBeUndefined();
    expect(baustellenAdresseFelder(sd, "Unbekannt")).toMatchObject({ text: "", quelle: "leer" });
  });

  it("⑤ Koordinaten gelten nur für ihren Text; ändert der Text sich anderswo, gewinnt der Text", () => {
    let sd = mitBaustellenAdresse(sd0(), NFC, { strasse: "Neue Str. 7", plz: "65929", ort: "Frankfurt am Main", lat: 50.1, lon: 8.5, geprueft: "2026-10-30" });
    expect(baustellenAdresseFelder(sd, NFC)).toMatchObject({ lat: 50.1, lon: 8.5, geprueft: "2026-10-30" });
    sd = mitBaustellenAdresse(sd, NFC, { strasse: "Neue Str. 7", plz: "65929", ort: "Frankfurt am Main" });
    expect(baustellenAdresseFelder(sd, NFC)).toMatchObject({ lat: 50.1, lon: 8.5 });   // gleicher Text: bleibt
    sd = mitBaustellenAdresse(sd, NFC, { strasse: "Andere Str. 1", plz: "65929", ort: "Frankfurt am Main" });
    expect(baustellenAdresseFelder(sd, NFC)).toMatchObject({ lat: null, lon: null, geprueft: "" });
    const fremd = { ...sd, baustellenAdr: { ...sd.baustellenAdr, [NFC]: "Kraftstoff 3, 60311 Frankfurt" } };
    expect(baustellenAdresseFelder(fremd, NFC)).toMatchObject({ text: "Kraftstoff 3, 60311 Frankfurt", strasse: "Kraftstoff 3", quelle: "text", lat: null });
  });

  it("⑥ Felder ↔ Text: Deutschland schreibt sich nicht, ein anderes Land schon", () => {
    expect(adresseZusammensetzen({ strasse: "Bahnhofstr. 1", plz: "67655", ort: "Kaiserslautern", land: "Deutschland" })).toBe("Bahnhofstr. 1, 67655 Kaiserslautern");
    expect(adresseZusammensetzen({ strasse: "Rue 1", plz: "67000", ort: "Strasbourg", land: "Frankreich" })).toBe("Rue 1, 67000 Strasbourg, Frankreich");
    expect(adresseZerlegen("Rue 1, 67000 Strasbourg, Frankreich")).toEqual({ strasse: "Rue 1", plz: "67000", ort: "Strasbourg", land: "Frankreich" });
    expect(adresseZerlegen("Hauptstrasse 1 69117 Heidelberg")).toEqual({ strasse: "Hauptstrasse 1", plz: "69117", ort: "Heidelberg", land: "" });
    expect(adresseZerlegen("nur ein Wort")).toEqual({ strasse: "nur ein Wort", plz: "", ort: "", land: "" });
    const leer = mitBaustellenAdresse(mitBaustellenAdresse(sd0(), NFC, "A 1, 65929 F"), NFC, "");
    expect(leer.baustellenAdr[NFC]).toBe("");
    expect(leer.baustellenAdrFelder[NFC]).toBeUndefined();
  });
});
