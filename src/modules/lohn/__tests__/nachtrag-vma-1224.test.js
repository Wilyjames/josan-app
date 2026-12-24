// Z4 · 24.12.2026 — ein Nachtrag nach dem Abschluss ändert auch das VMA (lohn:nachtrag_vma_1224). Erfundene Person, jede Zahl von Hand gerechnet.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat, mitAbzuegen, datevZeilen } from "../logic.js";
import { schnappschuss, abweichungZumSchnappschuss } from "../../abschluss/logic.js";
import { ausgleichFuer, nachtragGleichtAus, NACHTRAG_VMA_SCHALTER } from "../lohnAusgleich.js";

const MA = { id: "m0", name: "Alba Erfunden", vertrag: "vollzeit_168", personalnr: "1" }, sd = normSd({ mitarbeiter: [MA], loehne: { m0: { std: 15 } } });
const schicht = (tag, von, bis, net) => { const d = new Date(`${tag}T12:00:00`), mo = new Date(d); mo.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return { id: tag, name: MA.name, maId: MA.id, monday: mo.toISOString(), tag: (d.getDay() + 6) % 7, date: d, funktion: "100 SI", von, bis, net, uhrzeit: `${von}-${bis}`, baustelle: "Probe", status: "Erbracht", wirk: statusWirkung("Erbracht") }; };
const rechne = (min) => (m, je) => mitAbzuegen(berechneLohnMonat({ sd, konfig: { nurBestaetigt: false }, monat: m, einsaetze: m === "2026-12" ? [schicht("2026-12-31", "07:00", "15:30", min)] : [schicht("2027-01-04", "07:00", "15:30", 480)], ...(je ? { ausgleichJeMa: je } : {}) }), new Map());
const zu = (min, ohneVma) => { const s = schnappschuss({ monat: "2026-12", lohnRes: rechne(min)("2026-12"), nachtragZaehlt: true }); if (ohneVma) for (const j of s.lohn.jeMitarbeiter) delete j.vma; return { monat: "2026-12", status: "geschlossen", schnappschuss: s, verlauf: [{ aktion: "geschlossen" }] }; };
const januar = (vor, nach, ohneVma) => { const abschluesse = { "2026-12": zu(vor, ohneVma) }, a = ausgleichFuer({ monat: "2027-01", abschluesse, rechne: rechne(nach), sd }); return { a, A: rechne(nach)("2027-01", a && a.jeMa), ab: abschluesse["2026-12"] }; };
let karte = {}; const an = (x) => { karte = x ? { [NACHTRAG_VMA_SCHALTER]: "an" } : {}; schalterLeserSetzen(() => karte); };

describe("das VMA nach einem Nachtrag", () => {
  beforeEach(() => an(true)); afterEach(() => schalterLeserSetzen(null));
  it("31.12. von 7,5 auf 8 h : der Tag bekommt 8 € VMA, Januar zahlt sie dazu", () => {
    // Dezember zu : 7,5 h + 0,5 h Aufstockung = 120,00 €, kein VMA. Danach 8 h = 120,00 € und 8 € VMA. Januar selbst : 120,00 € + 8 € VMA.
    const { a, A } = januar(450, 480), z = A.rows[0];
    expect(a.summe).toMatchObject({ ausgleich: 0, vma: 8 });
    expect(z).toMatchObject({ brutto: 120, vma: 16, vmaTage: 1, ausgleichVma: 8, auszahlung: 136 });
    expect(datevZeilen(A, sd).filter((x) => x.lohnart === 1005).map((x) => x.betrag)).toEqual([16]);
  });
  it("in die andere Richtung holt der Januar 8 € zurück ; eine Photo von vor dem Schalter sagt es aus ihrer Auszahlung", () => {
    for (const alt of [false, true]) expect(januar(480, 450, alt).A.rows[0]).toMatchObject({ brutto: 120, vma: 0, ausgleichVma: -8, auszahlung: 120 });
  });
  it("nichts geändert : nichts ; ausgeschaltet : wie vorher", () => {
    expect(januar(480, 480).a).toBe(null); an(false);
    const { a, A } = januar(450, 480); expect(a).toBe(null); expect(A.rows[0]).toMatchObject({ vma: 8, auszahlung: 128 }); expect(A.rows[0].ausgleichVma).toBe(undefined);
  });
  it("der Schirm verspricht den Ausgleich der Auszahlung nur, wenn er kommt", () => {
    const { ab } = januar(450, 480), abw = abweichungZumSchnappschuss(ab.schnappschuss, rechne(480)("2026-12"));
    expect(abw).toMatchObject({ differenz: 0, auszahlungDifferenz: 8, vmaDifferenz: 8 }); expect(nachtragGleichtAus(ab, abw)).toBe(true);
    an(false); expect(nachtragGleichtAus(ab, abw)).toBe(false);
  });
  it("ist auch der Januar zu, zahlt der Februar", () => {
    const abschluesse = { "2026-12": zu(450), "2027-01": { monat: "2027-01", status: "geschlossen", schnappschuss: schnappschuss({ monat: "2027-01", lohnRes: rechne(450)("2027-01"), nachtragZaehlt: true }), verlauf: [] } };
    const a = ausgleichFuer({ monat: "2027-02", abschluesse, rechne: rechne(480), sd }); expect(a.summe).toMatchObject({ ausgleich: 0, vma: 8 });
  });
});
