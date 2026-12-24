// Z4 · 24.12.2026 — lohn:azk_abbau_monatsende_1224 : wann der AZK-Abbau vorgeschlagen wird, stellt der Lohnmanager ein. Erfunden, von Hand gerechnet.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkEntscheidUebersicht, azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat } from "../logic.js";
import { AZK_ENTSCHEID_ART, AZK_ABBAU_MONATSENDE_SCHALTER } from "../azkMonatsentscheidRegel.js";

const mach = (o = {}) => ({ id: "m", name: "Hanna Beispiel", vertrag: "vollzeit_168", eintritt: "2024-01-01", ...o });
const tage = (m, bis) => Array.from({ length: bis }, (_, i) => `${m}-${String(i + 1).padStart(2, "0")}`).filter((t) => ![0, 6].includes(new Date(t + "T12:00:00Z").getUTCDay()));
const schicht = (ma) => (t) => { const d = new Date(t + "T00:00:00.000Z"), tag = (d.getUTCDay() + 6) % 7, mo = new Date(d); mo.setUTCDate(d.getUTCDate() - tag);
  return { id: t, name: ma.name, maId: ma.id, monday: mo.toISOString(), tag, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", net: 480, uhrzeit: "07:00-15:30", baustelle: "Probe", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
// Dezember : 23 Tage × 8 h = 184 h, 16 h über dem Soll von 168 h → 16 h im Konto. Januar bis zum 15. : 11 Tage = 88 h, 80 h unter dem Soll.
const regel = (w, o = {}) => ({ id: `r-${w}-${o.ziel || "s"}`, ziel: "standard", ab: "2027-01", werte: { abbauVorschlag: w }, ts: "2026-12-24T10:00:00Z", ...o }); const ENDE = [regel("monatsende")];
const welt = (o, ein = ENDE) => { const ma = mach(o), sd = normSd({ mitarbeiter: [ma], loehne: { m: { std: 15 } }, azkImKontoAb: "2026-12-01" }), einsaetze = [...tage("2026-12", 31), ...tage("2027-01", 15)].map(schicht(ma));
  const jeMa = azkAuszahlungJeMa({ monat: "2027-01", sd, einsaetze, merk: {}, azkKorrekturen: [], personal: [ma], azkEinstellungen: ein });
  return { z: azkEntscheidUebersicht({ monat: "2027-01", sd, einsaetze, azkEinstellungen: ein })[0], A: berechneLohnMonat({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat: "2027-01", azkAuszahlungJeMa: jeMa }).rows[0] }; };
const am = (t) => vi.setSystemTime(new Date(t)); const an = (x) => schalterLeserSetzen(() => (x ? { [AZK_ABBAU_MONATSENDE_SCHALTER]: "an" } : {}));

describe("Vorschlag AZK-Abbau : die Einstellung des Lohnmanagers", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); an(true); }); afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });
  it("am 15. Januar : kein Vorschlag, das Konto bleibt bei 16 h, Brutto 88 × 15 + 120 € FZ am 01.01. = 1.440 €", () => {
    am("2027-01-15T12:00:00Z"); const { z, A } = welt(); expect(z).toMatchObject({ abbau: 0, abbauVorschlag: 0, neu: 16, abbauWartet: "monatsende" }); expect(A.brutto).toBe(1440);
  });
  it("in der letzten Stunde des Monats (Berlin) noch nicht, am 1. Februar um 0 Uhr schon : 16 h, + 240 €", () => {
    am("2027-01-31T22:59:00Z"); expect(welt().A.brutto).toBe(1440);
    am("2027-01-31T23:00:00Z"); const { z, A } = welt(); expect(z).toMatchObject({ abbau: 16, abbauVorschlag: 16, neu: 0 }); expect(z.abbauWartet).toBe(undefined); expect(A.brutto).toBe(1680);
  });
  it("wer von Hand « ausgleichen » wählt, bekommt es auch im laufenden Monat", () => {
    am("2027-01-15T12:00:00Z"); expect(welt({}, [...ENDE, { id: "e", art: AZK_ENTSCHEID_ART, ziel: "m", name: "Hanna Beispiel", monat: "2027-01", werte: { abbau: "ausgleichen" }, akteur: "Übung", ts: "2027-01-10T10:00:00Z", grund: "" }]).A.brutto).toBe(1680);
  });
  it("Austritt am 15. Januar : die Schlussauszahlung wartet nicht", () => { am("2027-01-15T12:00:00Z"); expect(welt({ austritt: "2027-01-15" }).A.brutto).toBe(1680); });
  it("AUS : wie bisher", () => { an(false); am("2027-01-15T12:00:00Z"); expect(welt().A.brutto).toBe(1680); });
  it("ohne Eintrag wartet die App nicht ; « sofort » ebenso", () => { am("2027-01-15T12:00:00Z"); expect(welt({}, []).A.brutto).toBe(1680); expect(welt({}, [regel("sofort")]).A.brutto).toBe(1680); });
  it("« nie » : auch nach dem Monatsende kein Vorschlag ; von Hand geht es", () => {
    am("2027-02-10T12:00:00Z"); const { z, A } = welt({}, [regel("nie")]); expect(z).toMatchObject({ abbau: 0, neu: 16, abbauWartet: "nie" }); expect(A.brutto).toBe(1440);
    expect(welt({}, [regel("nie"), { id: "e", art: AZK_ENTSCHEID_ART, ziel: "m", name: "Hanna Beispiel", monat: "2027-01", werte: { abbau: "ausgleichen" }, akteur: "Übung", ts: "2027-02-10T10:00:00Z", grund: "" }]).A.brutto).toBe(1680);
  });
  it("die Einstellung der Person geht dem Standard vor, und gilt erst ab ihrem Monat", () => {
    am("2027-01-15T12:00:00Z"); expect(welt({}, [...ENDE, regel("sofort", { ziel: "m" })]).A.brutto).toBe(1680); expect(welt({}, [regel("nie", { ab: "2027-02" })]).A.brutto).toBe(1680);
  });
});
