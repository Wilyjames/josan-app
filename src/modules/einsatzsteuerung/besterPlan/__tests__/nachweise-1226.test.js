// 26.12.2026 · planung:plan_ungeprueft_1226 : ein Plan, eine Zahl für alle Profile, in jedem Rechner. Was der Server diesem Profil gibt, zählt ; das Medizinische nur mit seinem Ja / Nein ; sonst steht es dabei. Erfundene Welt.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { nachweiseFuerPlan, tageVon } from "../nachweise1226.js";
import { nachweiseImWorker } from "../nachweiseWorker1226.js";
import { MEDIZIN_QUELLE, ohneMedizin, ohneNachweise } from "../sicht.js";
import { merkWer, planUngeprueftSetzen } from "../schalter.js";
import { maPlanbarOhneLohn, medizinRichterSetzen } from "../../../v2/anschluss/juges/dokumente.js";
import { medizinZuruecksetzen, serverTyp } from "../../../verwaltung/medizinUrteil.js";
import { weltLesen } from "../../../planspiel1215/host/plan1222/simkern/lesen.js";
import { probeSicht } from "../../../zwillingNacht/sicht.js";
import { nachtKarte } from "../../../wilyPlattform1224/daten/smartKarten.js";

const SI = { id: "dt-si", name: "Sipo", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI"] }, MED = { id: "dt-med", name: "Eignung", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["200 HELFER"] };
const doc = { id: "d1", mitarbeiterId: "m1", typId: "dt-si", ablaufAm: "2026-01-01", createdAt: "2025-01-01" }, sd = { mitarbeiter: [{ id: "m1", name: "Ida Beispiel" }] };
const woche = (monday) => ({ tag: `KW ${monday}`, monday, blocks: [] }), stand = (typen, maDokumente = null, weeks = [woche("2026-12-21")]) => ({ weeks, sd, dokumentTypen: typen, maDokumente });
const lesen = async () => ({ maDokumente: [doc] }), jetzt = Date.parse("2026-12-26T08:00:00Z"), SATZ = "Medizinische Nachweise sind hier nicht geprüft. Es können mehr Stunden offen sein.";
const med = (x = {}) => ({ medizinVerdeckt: () => true, medizinGesperrt: () => false, medizinFenster: () => ({ von: "2026-11-01", bis: "2027-02-25" }), medizinVorfragen: async () => true, medizinAntworten: () => [["m1|2026-12-27", { planbar: false, gruende: [] }]], serverTyp, ...x });
beforeEach(() => planUngeprueftSetzen(true));
afterEach(() => { planUngeprueftSetzen(null); medizinRichterSetzen(null); medizinZuruecksetzen(); });

describe("nachweiseFuerPlan", () => {
  it("Schlüssel aus : derselbe Stand, nichts gelesen", async () => { planUngeprueftSetzen(false); const a = stand([SI, MED]); let n = 0; expect(await nachweiseFuerPlan(a, { jetzt, medizin: med(), lesen: async () => { n += 1; } })).toBe(a); expect(n).toBe(0); expect(merkWer("fuhrpark|x")).toBe("fuhrpark|x"); });
  it("Fuhrpark, kein medizinischer Typ : die Dokumente, die der Server gibt, zählen, nichts fehlt", async () => {
    const r = await nachweiseFuerPlan(stand([SI]), { jetzt, medizin: med({ medizinGesperrt: () => true }), lesen }); expect(r.maDokumente).toEqual([doc]); expect(r.nachweise).toEqual({ urteile: null, ungeprueft: [] });
  });
  it("Fuhrpark, medizinischer Typ : er fragt nicht, der Typ bleibt draußen, die Quelle ist genannt, auch beim zweiten Mal", async () => {
    let gefragt = 0; const M = med({ medizinGesperrt: () => true, medizinVorfragen: async () => { gefragt += 1; return true; } }), r = await nachweiseFuerPlan(stand([SI, MED]), { jetzt, medizin: M, lesen });
    expect([gefragt, r.nachweise, r.dokumentTypen]).toEqual([0, { urteile: null, ungeprueft: [MEDIZIN_QUELLE] }, [SI]]); expect(await nachweiseFuerPlan(r, { jetzt, medizin: M, lesen })).toBe(r);
  });
  it("Einsatzleitung : fragt jede Person an jedem Tag aller Wochen ; ohne volle Antwort, oder hinter dem Fenster des Servers, steht es dabei", async () => {
    let fragen = null; const M = med({ medizinVorfragen: async (f) => { fragen = f; return true; } }), zwei = [woche("2026-12-21"), woche("2027-01-18")], r = await nachweiseFuerPlan(stand([SI, MED], [doc], zwei), { jetzt, medizin: M });
    expect(fragen.map((f) => f.datum)).toEqual(expect.arrayContaining(["2026-12-20", "2026-12-27", "2026-12-28", "2027-01-24"])); expect([r.nachweise.urteile.length, r.nachweise.ungeprueft, r.dokumentTypen.length]).toEqual([1, [], 2]);
    expect((await nachweiseFuerPlan(stand([SI, MED], [doc]), { jetzt, medizin: med({ medizinVorfragen: async () => false }) })).nachweise.ungeprueft).toEqual([MEDIZIN_QUELLE]);
    fragen = null; expect((await nachweiseFuerPlan(stand([SI, MED], [doc], [woche("2027-03-01")]), { jetzt, medizin: M })).nachweise.ungeprueft).toEqual([MEDIZIN_QUELLE]); expect(fragen).toBe(null);
  });
  it("wer alles sieht, wer nichts gelesen hat, eine Panne : derselbe Stand", async () => {
    for (const [a, o] of [[stand([SI, MED], [doc]), { medizin: med({ medizinVerdeckt: () => false }) }], [stand([SI]), { medizin: med(), lesen: async () => null }], [stand([SI]), { medizin: med(), lesen: async () => { throw new Error("Probe"); } }]]) expect(await nachweiseFuerPlan(a, { jetzt, ...o })).toBe(a);
  });
  it("die Tage : jede Woche mit einem Tag davor und dem Montag danach", () => { const t = tageVon({ weeks: [woche("2026-12-21")] }, "2026-12-21"); expect([t[0], t[t.length - 1]]).toEqual(["2026-12-20", "2026-12-29"]); });
});

describe("in den Rechnern und auf den Karten", () => {
  it("im Worker : das Nein des Servers schließt genau seine Funktion ; eine fehlende Antwort heißt nie « planbar » ; ohne Antworten kein Richter", () => {
    nachweiseImWorker({ nachweise: { urteile: [["m1|2026-12-27", { planbar: false, gruende: [{ motiv: "abgelaufen", funktionen: ["200"] }] }]], ungeprueft: [] } });
    const frag = (f, tag = "2026-12-27") => maPlanbarOhneLohn([], [SI, MED], [f], new Date(`${tag}T12:00:00`), sd, { maId: "m1" });
    const nein = frag("200 HELFER"); expect(nein.planbar).toBe(false); expect(JSON.stringify(nein)).not.toMatch(/Eignung|dt-med/); expect(frag("100 SI").planbar).toBe(true); expect(frag("200 HELFER", "2026-12-28").planbar).toBe(false);
    nachweiseImWorker({}); expect(frag("200 HELFER").planbar).toBe(true);
  });
  it("der Motor nennt die Quelle, wenn der Stand sie nennt, sonst nichts Neues", () => {
    const a = weltLesen(stand([SI], [doc]), ["2026-12-21"]), b = weltLesen({ ...stand([SI], [doc]), nachweise: { urteile: null, ungeprueft: [MEDIZIN_QUELLE] } }, ["2026-12-21"]);
    expect(a.gelesen).toBe(true); expect(a.nichtGelesen).not.toContain(MEDIZIN_QUELLE); expect(b.nichtGelesen).toEqual([...a.nichtGelesen, MEDIZIN_QUELLE]);
  });
  it("die Nacht : derselbe Satz, die Quelle nicht noch einmal in der Fußzeile", () => {
    const probe = { gelesen: true, tag: "2026-12-27", satz: "Morgen steht jeder Ersatz.", plaene: [], zahl: { bereit: 2, hand: 0, teil: 0, ohne: 0, ruhig: 0 }, nichtGelesen: ["Fahrzeiten", MEDIZIN_QUELLE] };
    expect(ohneNachweise(probe)).toBe(SATZ); expect(probeSicht(probe).fuss).toBe("Nicht gelesen: Fahrzeiten."); expect(nachtKarte(probe).zeile.endsWith(SATZ)).toBe(true); expect(merkWer("a")).not.toBe("a");
    planUngeprueftSetzen(false); expect(nachtKarte(probe).zeile).not.toContain("Medizinische"); expect(ohneMedizin(probe.nichtGelesen)).toEqual(probe.nichtGelesen);
  });
});
