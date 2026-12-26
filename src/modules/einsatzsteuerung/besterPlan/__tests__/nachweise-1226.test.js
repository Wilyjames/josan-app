// 26.12.2026 · planung:plan_ungeprueft_1226 : ein Plan, eine Zahl für alle Profile. Was der Server diesem Profil gibt, zählt ; das Medizinische nur mit seinem Ja / Nein ; sonst steht es dabei. Erfundene Welt.
import { describe, it, expect, afterEach } from "vitest";
import { nachweiseFuerPlan } from "../nachweise1226.js";
import { MEDIZIN_QUELLE, ohneNachweise } from "../sicht.js";
import { planUngeprueftSetzen } from "../schalter.js";
import { maPlanbarOhneLohn, medizinRichterSetzen } from "../../../v2/anschluss/juges/dokumente.js";
import { maPlanbarVerdeckt, medizinAntwortenSetzen, medizinZuruecksetzen, serverTyp } from "../../../verwaltung/medizinUrteil.js";

const SI = { id: "dt-si", name: "Sipo", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI"] }, MED = { id: "dt-med", name: "Eignung", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["200 HELFER"] };
const doc = { id: "d1", mitarbeiterId: "m1", typId: "dt-si", ablaufAm: "2026-01-01", createdAt: "2025-01-01" }, sd = { mitarbeiter: [{ id: "m1", name: "Ida Beispiel" }] };
const stand = (typen, maDokumente = null) => ({ sd, dokumentTypen: typen, maDokumente }), MO = "2026-12-21", tage = () => ["2026-12-27"], lesen = async () => ({ maDokumente: [doc] });
const med = (x = {}) => ({ medizinVerdeckt: () => true, medizinGesperrt: () => false, medizinVorfragen: async () => true, medizinAntworten: () => [["m1|2026-12-27", { planbar: false, gruende: [] }]], serverTyp, ...x });
afterEach(() => { planUngeprueftSetzen(null); medizinRichterSetzen(null); medizinZuruecksetzen(); });

describe("nachweiseFuerPlan", () => {
  it("Fuhrpark, kein medizinischer Typ : die Dokumente, die der Server gibt, zählen, nichts fehlt", async () => {
    const r = await nachweiseFuerPlan(stand([SI]), MO, { medizin: med({ medizinGesperrt: () => true }), lesen, tage });
    expect(r.stand.maDokumente).toEqual([doc]); expect(r.ungeprueft).toEqual([]);
  });
  it("Fuhrpark, medizinischer Typ : er fragt nicht, der Typ bleibt draußen, die Quelle ist genannt", async () => {
    let gefragt = 0; const r = await nachweiseFuerPlan(stand([SI, MED]), MO, { medizin: med({ medizinGesperrt: () => true, medizinVorfragen: async () => { gefragt += 1; return true; } }), lesen, tage });
    expect([gefragt, r.ungeprueft, r.urteile, r.stand.dokumentTypen]).toEqual([0, [MEDIZIN_QUELLE], null, [SI]]);
    planUngeprueftSetzen(true); expect(ohneNachweise({ gelesen: true, nichtGelesen: r.ungeprueft })).toBe("Medizinische Nachweise sind nicht geprüft. Es können mehr Stunden offen sein.");
  });
  it("Einsatzleitung : fragt jede Person und jeden Tag ; die Antworten gehen mit ; ohne volle Antwort steht es dabei", async () => {
    let fragen = null; const M = med({ medizinVorfragen: async (f) => { fragen = f; return true; } });
    const r = await nachweiseFuerPlan(stand([SI, MED], [doc]), MO, { medizin: M, tage }); expect(fragen).toEqual([{ maId: "m1", datum: "2026-12-27" }]); expect([r.urteile.length, r.ungeprueft, r.stand.dokumentTypen.length]).toEqual([1, [], 2]);
    expect((await nachweiseFuerPlan(stand([SI, MED], [doc]), MO, { medizin: med({ medizinVorfragen: async () => false }), tage })).ungeprueft).toEqual([MEDIZIN_QUELLE]);
  });
  it("wer alles sieht, und wer nichts gelesen hat : der Stand bleibt derselbe", async () => {
    const a = stand([SI, MED], [doc]); expect((await nachweiseFuerPlan(a, MO, { medizin: med({ medizinVerdeckt: () => false }) })).stand).toBe(a);
    const b = stand([SI]); expect((await nachweiseFuerPlan(b, MO, { medizin: med(), lesen: async () => null, tage })).stand).toBe(b);
  });
  it("im Worker : das Nein des Servers schließt genau seine Funktion ; eine fehlende Antwort heißt nie « planbar »", () => {
    medizinAntwortenSetzen([["m1|2026-12-27", { planbar: false, gruende: [{ motiv: "abgelaufen", funktionen: ["200"] }] }]]); medizinRichterSetzen((...a) => maPlanbarVerdeckt(...a));
    const frag = (f, tag = "2026-12-27") => maPlanbarOhneLohn([], [SI, MED], [f], new Date(`${tag}T12:00:00`), sd, { maId: "m1" });
    const nein = frag("200 HELFER"); expect(nein.planbar).toBe(false); expect(JSON.stringify(nein)).not.toMatch(/Eignung|dt-med/); expect(frag("100 SI").planbar).toBe(true); expect(frag("200 HELFER", "2026-12-28").planbar).toBe(false);
  });
});
