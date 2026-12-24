// MA-2 24.12.2026 — zwei Personen mit demselben Namen: die Arbeit der einen gibt der anderen keinen Urlaubstag zurück.
import { it, expect } from "vitest";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../../modules/verwaltung/logic.js";
import { urlaubArbeitKonflikte } from "../../modules/abwesenheit/arbeitStattUrlaub.js";
import { statusWirkung } from "../../lib/lohn.js";

const NAME = "Uwe Übung", EINS = { id: "u-1", name: NAME }, HEUTE = "2026-11-10";
const schicht = (maId, iso = "2026-11-09", extra = {}) => ({ name: NAME, ...(maId ? { maId } : {}), date: new Date(`${iso}T00:00:00`), status: "", wirk: statusWirkung(""), ...extra });
const URLAUB = { id: "a-1", typ: "urlaub", status: "genehmigt", name: NAME, maId: "u-1", von: "2026-11-09", bis: "2026-11-09" };
const KONTO = { jahr: 2026, genommen: 1, gebuchteAntraege: { "a-1": { von: "2026-11-09", bis: "2026-11-09" } } };
const genommen = (einsaetze) => urlaubGenommenEffektiv(KONTO, belegteTageAusFakten({ ma: EINS, antraege: [URLAUB], einsaetze, heute: HEUTE })).effektiv;
const satz = (einsaetze, mehr = {}) => urlaubArbeitKonflikte({ antraege: [URLAUB], einsaetze, heute: HEUTE, ...mehr }).map((k) => k.grund);

it("① Urlaubskonto: arbeitet nur die andere Person, bleibt der Tag genommen", () => { expect(genommen([schicht("u-2")])).toBe(1); });
it("② Hinweis der Verwaltung: die Schicht der anderen Person ist kein Konflikt, auch nicht nach abgelehnter Freigabe", () => {
  expect(satz([schicht("u-2")])).toEqual([]);
  expect(urlaubArbeitKonflikte({ antraege: [{ ...URLAUB, von: "2026-11-12", bis: "2026-11-12" }], einsaetze: [schicht("u-2", "2026-11-12", { unbestaetigt: true })], heute: HEUTE, freigaben: { "a-1": { status: "abgelehnt" } } })).toEqual([]);
});
it("③ beide im Urlaub: nur wer gearbeitet hat, steht im Hinweis", () => {
  const k = urlaubArbeitKonflikte({ antraege: [URLAUB, { ...URLAUB, id: "a-2", maId: "u-2" }], einsaetze: [schicht("u-2")], heute: HEUTE });
  expect(k.map((x) => x.antragId)).toEqual(["a-2"]);
});
it("④ die eigene Schicht, mit Nummer oder ohne (alt): wie bisher", () => {
  for (const id of ["u-1", ""]) { expect(genommen([schicht(id)])).toBe(0); expect(satz([schicht(id)])).toEqual(["gearbeitet"]); }
});
