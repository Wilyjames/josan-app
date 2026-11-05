// ============================================================
//  05.11.2026 · LN-ABGLEICH — DER BÜRO-AUSGLEICH (bueroAusgleich.js, Lohnart 1014).
//
//  Liste « nach der alten Regel ausgezahlt » ausdrücklich in den Stammdaten : Sep. + Okt. 2026. Das Büro wurde
//  dort mit dem Brutto ALT ausgezahlt ; der November gleicht « Büro neu − Büro alt » auf der Büro-Zeile aus.
//   gezahlt (Sep. alt + Okt. alt + Nov.) = geschuldet (Sep. + Okt. + Nov. neu) + Ausgleich offen, auf den Cent.
//
//  MONDE INVENTÉ : « LN-Büro-Mia » (Büro, Teilzeit, 20 €/h, keine Büro-Stunden im September — nach der neuen Regel
//  wird ihr Feiertag bezahlt, nach der alten nicht), « LN-Büro-Max » (Büro, Minijob, 15 €/h, Büro-Tage ; die alte
//  Regel bezahlte ihm den Feiertag, die neue nie : negativer Ausgleich, größer als sein November → offen).
//  Ein erfundener Feiertag (Di. 15.09.2026, Do. 15.10.2026) in den Stammdaten.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../../../lib/lohn.js";
import { sdOhneAbgleich } from "../../../lib/lnAbgleich.js";
import { bueroDatevZeilen, bueroSchnappschuss, bueroMitFoto } from "../buero.js";
import { bueroLohnVoll, bueroAusgleich, bueroMitAusgleich, bueroStandAlt } from "../bueroAusgleich.js";
import { lnAbgleichVergleich } from "../lnAbgleichVergleich.js";
import { BUERO_AUSGLEICH_LOHNART } from "../../../lib/lohnarten.js";

const MIA = { id: "ln-mia", name: "LN-Büro-Mia", einsatzbereich: "buero", vertrag: "teilzeit" };
const MAX = { id: "ln-max", name: "LN-Büro-Max", einsatzbereich: "buero", vertrag: "geringfuegig_36" };
const FEIERTAGE = ["2026-09-15", "2026-10-15"];
const ROH = { bereitsAusgezahltAlt: ["2026-09", "2026-10"], mitarbeiter: [MIA, MAX], loehne: { [MIA.id]: { std: 20 }, [MAX.id]: { std: 15 } }, zuschlaege: { feiertage: FEIERTAGE } };
const SD = normSd(ROH);
const EINTRAEGE = [];
const tag = (ma, iso, stunden = 4) => EINTRAEGE.push({ id: `${ma.id}-${iso}`, maId: ma.id, datum: iso, stunden, geprueft: true });
for (const iso of ["2026-08-04", "2026-08-05", "2026-10-01", "2026-10-02", "2026-11-03", "2026-11-04"]) tag(MIA, iso, 6);
for (const iso of ["2026-08-04", "2026-09-01", "2026-09-02", "2026-10-01", "2026-11-03"]) tag(MAX, iso, 2);
const KONFIG = { [MIA.id]: { modus: "stunden", stundenTag: 6 } };
const Q = { eintraege: EINTRAEGE, sd: SD, konfig: KONFIG };
const ct = (x) => Math.round((+x || 0) * 100);
const neu = (m) => bueroLohnVoll({ ...Q, monat: m });
const alt = (m) => bueroLohnVoll({ ...Q, sd: sdOhneAbgleich(SD), monat: m });
const AUS = bueroAusgleich({ ...Q, monat: "2026-11" });
const NOV = bueroMitAusgleich(neu("2026-11"), AUS, SD);
const b = (lohn, ma) => (lohn[ma.id] || { betrag: 0 });

describe("LN-ABGLEICH · Büro-Ausgleich : Sep. + Okt. alt ausgezahlt, der November gleicht aus", () => {
  it("die Welt bewegt sich wirklich : Büro neu ≠ alt in Sep. und Okt. (beide Richtungen)", () => {
    expect(ct(b(neu("2026-09"), MIA).betrag)).toBeGreaterThan(ct(b(alt("2026-09"), MIA).betrag));
    expect(ct(b(neu("2026-09"), MAX).betrag)).toBeLessThan(ct(b(alt("2026-09"), MAX).betrag));
  });
  it("der November trägt die Summe beider Monate (neu − alt), je Person", () => {
    expect(AUS.monate).toEqual(["2026-09", "2026-10"]);
    for (const ma of [MIA, MAX]) {
      const soll = ct(b(neu("2026-09"), ma).betrag) - ct(b(alt("2026-09"), ma).betrag) + ct(b(neu("2026-10"), ma).betrag) - ct(b(alt("2026-10"), ma).betrag);
      expect(ct(AUS.jeMa[ma.id].ausgleich), ma.name).toBe(soll);
    }
  });
  it("AUF DEN CENT : gezahlt (Sep. alt + Okt. alt + Nov.) = geschuldet neu + Ausgleich offen ; Brutto nie < 0", () => {
    let offen = 0;
    for (const ma of [MIA, MAX]) {
      const gezahlt = ct(b(alt("2026-09"), ma).betrag) + ct(b(alt("2026-10"), ma).betrag) + ct(b(NOV, ma).betrag);
      const geschuldet = ct(b(neu("2026-09"), ma).betrag) + ct(b(neu("2026-10"), ma).betrag) + ct(b(neu("2026-11"), ma).betrag);
      expect(gezahlt, ma.name).toBe(geschuldet + ct(b(NOV, ma).ausgleichOffen));
      expect(b(NOV, ma).betrag).toBeGreaterThanOrEqual(0); offen += ct(b(NOV, ma).ausgleichOffen);
    }
    expect(b(NOV, MAX).betrag).toBe(0); expect(offen).toBeGreaterThan(0);   // Max : negativer Ausgleich > sein November → offen, sichtbar
  });
  it("DATEV Büro : die Zeile 1014 trägt den Ausgleich, 1010 den Monat ; Summe = Brutto", () => {
    const d = bueroDatevZeilen(NOV, SD, "2026-11").filter((z) => z.name === MIA.name);
    expect(d.find((z) => z.lohnart === BUERO_AUSGLEICH_LOHNART).betrag).toBe(b(NOV, MIA).ausgleich);
    expect(d.find((z) => z.lohnart === 1010).betrag).toBe(neu("2026-11")[MIA.id].betrag);
    expect(ct(d.reduce((s, z) => s + z.betrag, 0))).toBe(ct(b(NOV, MIA).betrag));
  });
  it("die Photo des Novembers behält den Ausgleich (DATEV eines geschlossenen Monats = vorher)", () => {
    const foto = bueroSchnappschuss(NOV, SD, "2026-11");
    expect(bueroDatevZeilen(bueroMitFoto(neu("2026-11"), foto), SD, "2026-11")).toEqual(bueroDatevZeilen(NOV, SD, "2026-11"));
  });
  it("Sep./Okt. selbst und August : kein Ausgleich ; ohne Liste (Standard) : keiner", () => {
    for (const m of ["2026-08", "2026-09", "2026-10"]) expect(bueroAusgleich({ ...Q, monat: m }), m).toBeNull();
    expect(bueroStandAlt({ ...Q, monat: "2026-08" })).toBeNull();
    expect(bueroAusgleich({ ...Q, sd: normSd({ ...ROH, bereitsAusgezahltAlt: undefined }), monat: "2026-11" })).toBeNull();
    expect(neu("2026-08")).toEqual(alt("2026-08"));
  });
  it("die Vergleichstafel rechnet dasselbe : Büro bereits ausgezahlt = alt, ausgleichFolgemonat, November mit Ausgleich", () => {
    const keys = { "plan:index": [], "app:stammdaten": ROH, "state:buero": EINTRAEGE, "state:buerokonfig": KONFIG, "state:lohnkonfig": { nurBestaetigt: false } };
    const e = lnAbgleichVergleich({ keys, monate: ["2026-09", "2026-10", "2026-11"] });
    const z = (m, ma) => e.zeilen.find((x) => x.monat === m && x.name === ma.name);
    for (const ma of [MIA, MAX]) {
      for (const m of ["2026-09", "2026-10"]) { expect(z(m, ma).bereitsAusgezahlt).toBe(z(m, ma).bruttoAlt); expect(ct(z(m, ma).ausgleichFolgemonat)).toBe(ct(z(m, ma).bruttoNeu) - ct(z(m, ma).bruttoAlt)); }
      expect(z("2026-11", ma).bruttoNeu, ma.name).toBe(b(NOV, ma).betrag);
      expect(z("2026-11", ma).ausgleichOffen, ma.name).toBe(b(NOV, ma).ausgleichOffen || 0);
    }
  });
});
