// 25.12.2026 (ZWILLING-SMART-2) · Schlüssel planung:bester_plan_woche_1225 : der beste Plan auch für eine KOMMENDE Woche. Echter Motor, erfundene Woche.
// Gehalten wird : ① dieselbe Woche, eine Woche weiter geschoben, gibt denselben Plan ; ② der Sonntag davor und der Montag danach werden nicht gesucht, ihre Ruhezeit zählt ;
// ③ Wily : welche Woche gemeint ist, dieselbe Zahl, nie eine Zahl für eine vergangene oder nicht geplante Woche ; ④ Schlüssel aus : wie bisher.
import { alsVorschlag } from "../../../../lib/zwilling/alsVorschlag1226.js"; import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { vorschlagen, vorschlagenFuer } from "../../../planspiel1215/host/plan1222/optimum/zwillingModell.js";
import { eingangAusApp } from "../../../planspiel1215/host/plan1222/simkern/eingang.js";
import { stand, voll, kasten, FUHRPARK, KARTE, IDS, TAG } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { besterPlanAntwort, wocheImText } from "../josan.js";
import { besterPlanVorSendenSetzen, besterPlanWocheAn, besterPlanWocheSetzen, BESTER_PLAN_WOCHE } from "../schalter.js";
import { besterPlanSicht, fahrzeugeAus, gesteAus, namenAus } from "../sicht.js";
import { wahlLesen } from "../../../planspielFassung/geste/vertrag.js"; import { v2WerkzeugeSetzen } from "../../../v2/anschluss/werkzeugTor.js"; import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js"; import { sitzplaetze } from "../../../fahrgemeinschaft/sitze.js";

const JETZT = Date.parse("2026-12-16T09:00:00Z"), MONTAG = "2026-12-21";   // Mittwoch der KW 51 ; gerechnet wird die KW 52
const luecke = (extra = []) => stand({ blocks: [kasten("Nord", [[0, "06:00-14:00"]], [["SIPO", "p1"], ["SAKRA", ""]]), kasten("West", [[3, "06:00-14:00"]], [["SIPO", "p1"], ["SAKRA", "p2"]])] , ...(extra[0] || {}) });
const kern = (V) => ({ offen: V.lage.danach.minutenOffen, o: V.optionen.map((o) => [o.minutenGerettet, o.schritte.map((s) => [s.schichtId, s.personId])]) });
beforeAll(() => schalterLeserSetzen(() => KARTE)); afterAll(() => schalterLeserSetzen(null));
afterEach(() => { besterPlanVorSendenSetzen(null); besterPlanWocheSetzen(null); });

describe("bester Plan · eine kommende Woche, der Motor", () => {
  it("von der Woche davor gerechnet : derselbe Plan wie am Montag selbst", () => {
    const s = luecke(), da = vorschlagen(eingangAusApp({ stand: s, jetzt: Date.parse("2026-12-20T23:00:00Z") })), vor = vorschlagenFuer(eingangAusApp({ stand: s, jetzt: JETZT }), MONTAG);
    expect(vor.gelesen).toBe(true); expect(vor.lage.danach.minutenOffen).toBeGreaterThan(0); expect(vor.optionen.length).toBeGreaterThan(0); expect(kern(vor)).toEqual(kern(da)); expect(vor.optionen[0].schritte.every((x) => x.schichtId.startsWith(`${TAG}|`))).toBe(true);
    expect(vorschlagenFuer(eingangAusApp({ stand: s, jetzt: JETZT }), "2026-12-14")).toEqual(vorschlagen(eingangAusApp({ stand: s, jetzt: JETZT })));   // die laufende Woche : der Weg von immer
  });
  it("die Nacht zum Montag und der Montag danach gehören nicht zu diesem Plan ; wer in der Nacht arbeitet, springt am Montag nicht ein", () => {
    const s = luecke(), vor = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [kasten("Vorher", [[6, "22:00-06:00"]], [["SIPO", "p3"], ["SAKRA", "p4"], ["SAKRA", "p7"], ["SAKRA", ""]])] }, nach = { tag: "KW53-2026", monday: "2026-12-28T11:00:00.000Z", blocks: [kasten("Nachher", [[0, "06:00-14:00"]], [["SIPO", "p3"], ["SAKRA", ""]])] };
    const V = vorschlagenFuer(eingangAusApp({ stand: { ...s, weeks: [vor, ...s.weeks, nach] }, jetzt: JETZT }), MONTAG), ids = V.optionen.flatMap((o) => o.schritte.map((x) => x.schichtId));
    expect(ids.length).toBeGreaterThan(0); expect(ids.every((x) => x.startsWith(`${TAG}|`))).toBe(true);
    const wer = (v) => [...new Set(v.optionen.flatMap((o) => o.schritte.map((x) => x.personId)))].sort(); expect(wer(V)).toEqual(["p2", "p6"]); expect(wer(vorschlagenFuer(eingangAusApp({ stand: s, jetzt: JETZT }), MONTAG))).toEqual(expect.arrayContaining(["p4", "p6"])); expect(V.lage.danach.minutenOffen).toBe(vorschlagenFuer(eingangAusApp({ stand: s, jetzt: JETZT }), MONTAG).lage.danach.minutenOffen);
  });
  it("ein Fahrzeug ohne TÜV wird für diese Woche gewechselt, nicht schon für den Montag danach", () => {
    v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze });
    try {
      const f = { ...FUHRPARK, fahrzeuge: FUHRPARK.fahrzeuge.map((x) => (x.id === "F1" ? { ...x, tuevBis: "2026-12-01" } : x)), zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "p3", von: "2026-12-01", bis: null }] }, s = voll({ fuhrpark: f }), nach = { tag: "KW53-2026", monday: "2026-12-28T11:00:00.000Z", blocks: [kasten("Süd", [[0, "06:00-14:00"]], [["SIPO", "p3"], ["SAKRA", "p4"]])] }, mit = { ...s, weeks: [...s.weeks, nach] };
      const wo = (V) => [...new Set(V.optionen[0].schritte.map((x) => x.schichtId.split("|")[0]))], V = vorschlagenFuer(eingangAusApp({ stand: mit, jetzt: JETZT }), MONTAG), m = { name: namenAus(mit), fahrzeug: fahrzeugeAus(mit), wochenTag: TAG };
      expect(wo(vorschlagen(eingangAusApp({ stand: mit, jetzt: Date.parse("2026-12-20T23:00:00Z") })))).toEqual([TAG, "KW53-2026"]); expect(wo(V)).toEqual([TAG]);
      // heute verliert niemand sein Fahrzeug : der Wechsel ist eine Aufgabe an den Fuhrpark, mit dem Tag ; in der laufenden Woche bleibt er ein Schritt
      const jetzt = gesteAus(V, besterPlanSicht(V, m), { ruf: "a" }), k = besterPlanSicht(V, { ...m, kommend: true }), g = gesteAus(V, k, { ruf: "b" });
      expect(jetzt.schichten[0].fahrzeug.name).toBe("XX-2"); expect(g.schichten).toEqual([]); expect(g.offen.filter((x) => x.profil === "fuhrpark" && x.z === "f").map((x) => x.text)).toEqual(["XX-2 für „Süd“ an Person p3 geben: Mi 23.12."]);
      expect(k.hinweis).toBe("Jetzt wechselt noch kein Fahrzeug: Der Fuhrpark bekommt eine Aufgabe für den Tag."); expect(wahlLesen(g).ok).toBe(true);
    } finally { v2WerkzeugeSetzen({}); }
  });
  it("wer am Sonntag davor noch fehlt, zieht die vergangene Woche nicht mit hinein", () => {
    const s = luecke([{ antraege: [{ id: "a1", typ: "urlaub", status: "genehmigt", maId: "p3", name: "Person p3", von: "2026-12-20", bis: "2026-12-20" }] }]), vor = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [kasten("Vorher", [[6, "22:00-06:00"]], [["SIPO", "p3"], ["SAKRA", "p4"]])] };
    const V = vorschlagenFuer(eingangAusApp({ stand: { ...s, weeks: [vor, ...s.weeks] }, jetzt: JETZT }), MONTAG); expect(V.gerechnetFuer.von).toBe(MONTAG); expect(V.gerechnetFuer.bis).toBe("2026-12-27");
  });
});

describe("bester Plan · eine kommende Woche, Wily", () => {
  const J = Date.parse("2026-12-25T12:00:00Z"), an = () => { besterPlanVorSendenSetzen(true); besterPlanWocheSetzen(true); };
  it("liest die Woche im Satz, auch über das Jahr hinweg", () => {
    expect(wocheImText("Was ist der beste Plan für nächste Woche?", J)).toEqual({ montag: "2026-12-28", kw: 53 }); expect(wocheImText("bester Plan übernächste Woche", J)).toEqual({ montag: "2027-01-04", kw: 1 }); expect(wocheImText("bester Plan KW 1", J)).toEqual({ montag: "2027-01-04", kw: 1 });
    expect(wocheImText("bester Plan KW 51", J)).toEqual({ vorbei: true, kw: 51 }); expect(wocheImText("bester Plan letzte Woche", J)).toEqual({ vorbei: true, kw: 51 }); for (const t of ["bester Plan", "bester Plan diese Woche", "bester Plan KW 52", "bester Plan KW 77"]) expect(wocheImText(t, J)).toBe(null);
  });
  it("dieselbe Zahl wie die Karte, und jeder Weg führt in diese Woche", async () => {
    an(); const s = luecke(), rechnen = async ({ jetzt, montag }) => ({ V: vorschlagenFuer(eingangAusApp({ stand: s, jetzt }), montag), stand: s }), f = await besterPlanAntwort({ text: "Was ist der beste Plan für nächste Woche?", rechnen, jetzt: JETZT }), R = await rechnen({ jetzt: JETZT, montag: MONTAG }), k = besterPlanSicht(R.V, { name: namenAus(s), wochenTag: TAG });
    expect(f.saetze[0].text).toBe(`Vorschlag, ein besserer Plan für die KW 52: ${k.zahl.slice(1)} mehr möglich, ${alsVorschlag(k.titel)}.`); expect(f.saetze.some((x) => /nur für diese Woche/.test(x.text))).toBe(false);
    expect(f.gesten.map((g) => g.text)).toEqual(["Übernehmen", "Zum Wochenplan KW 52"]); expect(f.gesten[1].ziel).toEqual({ view: "plan", weekTag: TAG }); expect(f.gesten[0].ziel.uebernehmen.schichten.every((x) => x.id.startsWith(TAG))).toBe(true); expect(IDS.length).toBe(7);
  });
  it("vergangen oder nicht geplant : gesagt, ohne Zahl", async () => {
    an(); let n = 0; const rechnen = async ({ jetzt, montag }) => { n++; const s = luecke(); return { V: vorschlagenFuer(eingangAusApp({ stand: s, jetzt }), montag), stand: s }; };
    expect((await besterPlanAntwort({ text: "bester Plan letzte Woche", rechnen, jetzt: JETZT })).saetze[0].text).toMatch(/^Die KW 50 ist vorbei\./); expect(n).toBe(0);
    expect((await besterPlanAntwort({ text: "bester Plan KW 3", rechnen, jetzt: JETZT })).saetze[0].text).toBe("Für die KW 3 gibt es noch keinen Wochenplan.");
  });
  it("Schlüssel aus, oder nur der zweite an : wie bisher", async () => {
    expect(BESTER_PLAN_WOCHE).toBe("planung:bester_plan_woche_1225"); besterPlanVorSendenSetzen(false); besterPlanWocheSetzen(true); expect(besterPlanWocheAn()).toBe(false);
    besterPlanVorSendenSetzen(true); besterPlanWocheSetzen(false); let mit = "x"; const f = await besterPlanAntwort({ text: "bester Plan nächste Woche", jetzt: JETZT, rechnen: async (o) => { mit = o.montag; return { V: { gelesen: true, lage: { danach: { minutenOffen: 60 } }, optionen: [] }, stand: luecke() }; } });
    expect(mit).toBe(undefined); expect(f.saetze.some((x) => x.text === "Ich rechne den besten Plan nur für diese Woche.")).toBe(true);
  });
});
