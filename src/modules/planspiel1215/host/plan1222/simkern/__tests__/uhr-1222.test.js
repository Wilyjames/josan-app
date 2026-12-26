// SIMKERN + OPTIMUM — LA RÈGLE DE L'HORLOGE (docs/plan-1217/compte2/MOTEUR-HORLOGE-1222.md) : « Was schon läuft, läuft zu Ende », rien ne commence avant maintenant,
// un seul plan pour la même semaine. Semaine inventée (_woche.js) : une Schicht = 2 × 450 min.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../../../fahrgemeinschaft/logic.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { rechnen } from "../index.js";
import { optionTitel } from "../optionen.js";
import { besteKombination } from "../../optimum/kombination.js";
import { schwachstellen } from "../../optimum/schwach.js";
import { person, schicht, auto, welt, zugeordnet, min } from "../../optimum/__tests__/_welt.js";
import { voll, kasten, bloecke, KARTE, MO, MI, DO, FUHRPARK, NORD_MO, NORD_DI, SUED, WEST, TAG, materialWerkzeuge } from "./_woche.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const E = (s, tag, uhr) => ({ stand: s, heute: tag, jetzt: uhr ? berlinMinuten(tag, uhr) : null });
const offen = (r) => r.schichten.filter((s) => s.minutenOffen).map((s) => s.schichtId);
/** Süd Mi + Do avec F1 (p3 conduit les deux jours) ; `tuev` : la fin du TÜV de F1. */
const zweiTage = (tuev = "2027-12-31") => voll({ blocks: [bloecke()[0], kasten("Süd", [[2, "06:00-14:00"], [3, "06:00-14:00"]], [["SIPO", "p3"], ["SAKRA", "p4"]])],
  fuhrpark: { fahrzeuge: FUHRPARK.fahrzeuge.map((f) => (f.id === "F1" ? { ...f, tuevBis: tuev } : f)), zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "p3", von: MI, bis: DO }] } });
const DO_SUED = `${TAG}|1|3`;

describe("ce qui a commencé finit normalement", () => {
  it("(a) véhicule sans TÜV : la Schicht commencée n'a aucune étape ; avant son début, elle en a une", () => {
    const wahl = (uhr) => rechnen(E(zweiTage("2026-12-01"), MI, uhr), [], { umfang: "alle" }).optionen[0].schritte.map((x) => x.schichtId);
    expect(wahl("08:00")).not.toContain(SUED); expect(wahl("08:00")).toContain(DO_SUED); expect(wahl("05:00")).toContain(SUED);
  });
  it("(b) une absence supposée maintenant : la nuit en cours reste, les suivantes s'ouvrent ; sans horloge, toutes", () => {
    const ev = [{ art: "krank", personId: "p1", von: MO }];
    expect(offen(rechnen(E(voll(), MO, "23:00"), ev))).toEqual([NORD_DI, WEST]); expect(offen(rechnen(E(voll(), MO, "21:00"), ev))).toEqual([NORD_MO, NORD_DI, WEST]); expect(offen(rechnen(E(voll(), MO), ev))).toEqual([NORD_MO, NORD_DI, WEST]);
  });
  it("(b) la Schicht nommée exprès dans l'événement s'ouvre, même commencée", () => {
    expect(offen(rechnen(E(voll(), MO, "23:00"), [{ art: "ausfall", personId: "p1", von: MO, bis: MO, schichtId: NORD_MO }]))).toEqual([NORD_MO]);
  });
  it("(c) une panne avec date vaut dès la fin de la Schicht qui roule", () => {
    const ev = [{ art: "panne", fahrzeugId: "F1", von: MI }];
    expect(offen(rechnen(E(zweiTage(), MI, "08:00"), ev))).toEqual([DO_SUED]); expect(offen(rechnen(E(zweiTage(), MI, "05:00"), ev))).toEqual([SUED, DO_SUED]);
  });
  it("les sondes « wo reißt es » partent de la fin de la Schicht en cours", () => {
    const w = welt([schicht("L", MO, "06:00", "14:00", { SI: 1 }), schicht("N", "2026-12-22", "06:00", "14:00", { SI: 1 })], [person("a", ["SI"]), person("b", ["SI"])], { L: [["a", "SI"]], N: [["b", "SI"]] });
    const r = schwachstellen(w, { jetzt: min(MO, "10:00"), bis: min("2026-12-28", "00:00") });
    expect(r.punkte.flatMap((p) => p.engagementIds)).not.toContain("L"); expect(r.punkte.some((p) => p.einzelpunkt)).toBe(false);
  });
});
describe("un seul plan pour la même semaine", () => {
  it("(d) une Schicht annulée rouvre tout : le même plan que la semaine entière, véhicules compris", () => {
    const ev = [{ art: "plan_aenderung", schichtId: NORD_DI, faelltAus: true }], e = E(zweiTage("2026-12-01"), MO, "05:00"), a = rechnen(e, ev), b = rechnen(e, ev, { umfang: "alle" });
    expect(a.optionen.length).toBeGreaterThan(0); expect(a.optionen).toEqual(b.optionen); expect(a.optionen[0].titel).toMatch(/Fahrzeug/);
  });
});
describe("rien ne commence avant maintenant", () => {
  // S a commencé à 06:00, il est 10:00 ; T commence à 11:00. Toutes deux cherchent un conducteur, il n'y a qu'un véhicule.
  const w = (nS) => welt([schicht("S", MO, "06:00", "14:00", { SI: nS }, { fahrzeug: {} }), schicht("T", MO, "11:00", "17:00", { SI: 1 }, { fahrzeug: {} })],
    [..."abcdef"].map((id) => person(id, ["SI"], { fuehrerschein: "gueltig" })), { S: [..."abc"].slice(0, nS).map((x) => [x, "SI"]), T: [["d", "SI"]] }, { fahrzeug: { fahrzeuge: [auto("V")], belegt: [zugeordnet("V", "a")], quellen: {} } });
  const lauf = (jetzt) => besteKombination(w(1), { ohnePersonen: ["a", "d"] }, { jetzt, anzahl: 1 }).optionen[0];
  it("(e) le début n'est jamais avant l'horloge, et les heures comptées sont celles qui restent", () => {
    const o = besteKombination(w(1), { ohnePersonen: ["a"] }, { jetzt: min(MO, "10:00"), anzahl: 1 }).optionen[0], x = o.wahl.find((y) => y.engagementId === "S");
    expect(x.beginn).toBe(min(MO, "10:00")); expect(x.minutenEntsperrt).toBe(240); expect(o.kosten.verloren).toBe(o.minuten.verloren);
  });
  it("le seul véhicule va à la Schicht où il rend le plus d'heures ENCORE POSSIBLES, pas à celle qui est presque finie", () => {
    const uebrig = (o) => o.wahl.filter((x) => x.zustand !== "nicht_moeglich").map((x) => x.engagementId);
    expect(uebrig(lauf(min(MO, "10:00")))).toEqual(["T"]);   // S rend encore 4 Std., T 6 Std.
    expect(uebrig(lauf(min(MO, "05:00")))).toEqual(["S"]);   // avant 06:00 : S 7,5 Std., T 6 Std.
  });
});
describe("le titre compte les véhicules, pas les Schichten", () => {
  const x = (id, fz, wer) => ({ engagementId: id, zustand: "bereit", besetzung: wer ? [{ neu: true, personId: wer }] : [], fahrzeug: { fahrzeugId: fz, art: "neu" } });
  it("2 véhicules sur 3 Schichten ; 1 sur 1 comme avant", () => {
    expect(optionTitel({ wahl: [x("A", "V1", "p"), x("B", "V1", "p"), x("C", "V2")] })).toBe("1 Person könnte einspringen, 2 Fahrzeuge würden wechseln (in 3 Schichten)");
    expect(optionTitel({ wahl: [x("A", "V1")] })).toBe("1 Fahrzeug würde wechseln"); expect(optionTitel({ wahl: [x("A", "V1"), x("B", "V1")] })).toBe("1 Fahrzeug würde wechseln (in 2 Schichten)");
  });
});
