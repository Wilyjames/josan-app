// ============================================================
//  M9 · lot L4 « Paie et bureau » (30.11.2026) — deux défauts du Prüfassistent (C27, étape 2).
//  ① LE JOUR D'UNE SCHICHT : `lohnZeilenAus` (pruefassistent.js:108) et `abgelehntMitIst` (logic.js:501)
//     lisaient le jour de l'APPAREIL (`isoDay(new Date(e.date))`). La Date de la Schicht vient de
//     `dayDate(monday, tag)` sur un `monday` écrit par un poste à Berlin (minuit de Berlin en ISO) : hors
//     de Berlin (TZ=UTC), la Schicht du 17 devenait le 16, et la règle ④ (Krank + Stunden le même jour)
//     ne voyait plus rien. ROUGE sur la base sous TZ=UTC (et le cas « sans fuseau » aussi sous Berlin),
//     VERT sur la pointe sous les deux fuseaux.
//  ② LA RÈGLE ⑦ (Vorschuss) : sous lohn:pruef_vorschuss_faellig, seul le Vorschuss que la porte
//     `vorschussAbzugFehler` laisse couper CE mois compte. AUS : rien ne change.
//  DONNÉES INVENTÉES (aucune personne, aucun montant réels).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";

const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));

const { lohnZeilenAus, lohnAnomalien, lohnSimulation } = await import("../pruefassistent.js");
const { berechneLohnMonat, statusMapAlle } = await import("../logic.js");
const { befundKarte } = await import("../../zeitbefund/leser.js");
const { IST_GILT_SCHALTER, statusMapMitIst } = await import("../istGilt.js");
const { lohnEntscheidSetzen } = await import("../../../lib/lohnEntscheide1111.js");
const { vorschussAbzugFehler } = await import("../../antraege/timeline.js");

const SCHALTER = "lohn:pruef_vorschuss_faellig";
const NAME = "Testperson Erfunden";
const tagVon = (date) => lohnZeilenAus({ res: { monat: "2026-11", rows: [{ maId: "m1", name: NAME, netMin: 480,
  rows: [{ id: "s1", date, L: { netMin: 480, von: "07:00", bis: "15:00" } }] }] } })[0].schichten[0].datum;

beforeEach(() => { schalter.an = {}; });
afterEach(() => lohnEntscheidSetzen(IST_GILT_SCHALTER, null));

describe("① le jour de la Schicht au Prüfassistent est le jour de BERLIN", () => {
  it("la Schicht d'un plan écrit à Berlin (monday = minuit de Berlin en ISO) garde son jour", () => {
    // lundi 16.11.2026 à Berlin = 2026-11-15T23:00:00Z ; le mardi (tag 1) est le 17
    expect(tagVon(dayDate("2026-11-15T23:00:00.000Z", 1))).toBe("2026-11-17");
    // été : lundi 13.07.2026 à Berlin = 2026-07-12T22:00:00Z ; le mercredi (tag 2) est le 15
    expect(tagVon(dayDate("2026-07-12T22:00:00.000Z", 2))).toBe("2026-07-15");
  });
  it("hiver : 00:30 à Berlin (…T23:30:00Z la veille) → le jour de Berlin", () => {
    expect(tagVon(new Date("2026-11-16T23:30:00Z"))).toBe("2026-11-17");
  });
  it("été : 01:30 à Berlin (…T23:30:00Z) → le jour de Berlin", () => {
    expect(tagVon(new Date("2026-07-14T23:30:00Z"))).toBe("2026-07-15");
  });
  it("jour de bascule du 25.10 : 00:30 d'été, 03:30 d'hiver, et le lendemain 00:30", () => {
    expect(tagVon(new Date("2026-10-24T22:30:00Z"))).toBe("2026-10-25");
    expect(tagVon(new Date("2026-10-25T02:30:00Z"))).toBe("2026-10-25");
    expect(tagVon(new Date("2026-10-25T23:30:00Z"))).toBe("2026-10-26");
    // la semaine de la bascule : lundi 19.10 (été) = 2026-10-18T22:00:00Z, dimanche (tag 6) = le 25
    expect(tagVon(dayDate("2026-10-18T22:00:00.000Z", 6))).toBe("2026-10-25");
  });
  it("un instant SANS fuseau se lit en UTC", () => {
    expect(tagVon("2026-11-16T23:30:00")).toBe("2026-11-17");
  });
  it("un jour seul reste inchangé, une Schicht de midi aussi", () => {
    expect(tagVon("2026-11-20")).toBe("2026-11-20");
    expect(tagVon(new Date("2026-11-20T11:00:00Z"))).toBe("2026-11-20");
  });
  it("un illisible donne \"\"", () => {
    expect(tagVon("kein Datum")).toBe("");
    expect(tagVon(new Date(NaN))).toBe("");
  });
  it("règle ④ : une Krankmeldung du 17 et 8 h du 17 (plan écrit à Berlin) se rapprochent", () => {
    const res = { monat: "2026-11", rows: [{ maId: "m1", name: NAME, netMin: 480,
      katTage: [{ datum: "2026-11-17", kuerzel: "Krank", stunden: 8 }],
      rows: [{ id: "s1", date: dayDate("2026-11-15T23:00:00.000Z", 1), L: { netMin: 480, von: "07:00", bis: "15:00" } }] }] };
    const z = lohnZeilenAus({ res });
    expect([z[0].abwesend, z[0].abwesendTage]).toEqual([true, ["2026-11-17"]]);
    expect(lohnAnomalien(z, null, "2026-11-30").map((a) => [a.typ, a.schwere])).toContainEqual(["abwesend_mit_stunden", "hoch"]);
  });
  it("logic.js:501 — « Schicht abgelehnt, aber Istzeit freigegeben » porte le jour de Berlin", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const TAG = "12.10-18.10.26";
    const b = emptyBlock();
    b.titles[0] = "BANK-L4";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0001" };
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? NAME : "", abgerechnet: "", auto: "" })) }];
    const w = { tag: TAG, monday: "2026-10-11T22:00:00.000Z", blocks: [b] };   // lundi 12.10.2026, minuit de Berlin
    const sd = { mitarbeiter: [{ id: "m1", name: NAME }], loehne: { m1: { std: 20 } } };
    const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag), monday: w.monday }));
    const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:30", st: "ok" } };
    const k = statusMapMitIst(new Map([[`${TAG}_0_0_0`, { st: "abgelehnt", grund: "erfunden" }]]), IST);
    expect(statusMapAlle).toBeTypeOf("function");
    const res = berechneLohnMonat({ einsaetze, sd, konfig: { nurBestaetigt: true }, ist: IST, monat: "2026-10", statusMap: k, befund: befundKarte({ ist: IST }) });
    expect(res.abgelehntMitIst.map((x) => x.datum)).toEqual(["2026-10-12"]);
    const an = lohnAnomalien(lohnZeilenAus({ res, statusMap: k, sd }), null, "2026-10-31").filter((a) => a.typ === "abgelehnt_mit_istzeit");
    expect(an.map((a) => a.text)).toEqual(["2026-10-12: Schicht abgelehnt, aber Istzeit freigegeben — bitte entscheiden"]);
  });
});

// ------------------------------------------------------------
//  ② La règle ⑦ et la porte du Vorschuss disent la même chose (sous l'interrupteur)
// ------------------------------------------------------------
const V = (extra = {}) => ({ id: "v-l4", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "m1", name: NAME, betrag: 200,
  abzugFaellig: "2026-12-15", createdAt: "2026-11-20T09:00:00Z", ...extra });
const RES = (monat) => ({ monat, rows: [{ maId: "m1", name: NAME, netMin: 480, brutto: 160, zuschlagSum: 0,
  rows: [{ id: "s1", date: "2026-11-17", durchgefuehrt: true, L: { netMin: 480, von: "07:00", bis: "15:00" } }] }] });
const offen = (v, monat) => lohnZeilenAus({ res: RES(monat), vorschuesse: [v] })[0].vorschussOffen;
const sieben = (v, monat) => lohnAnomalien(lohnZeilenAus({ res: RES(monat), vorschuesse: [v] }), null, "2026-11-30")
  .filter((a) => a.typ === "vorschuss_offen").map((a) => a.schwere);

describe("② la règle ⑦ ne réclame que le Vorschuss que la porte laisse couper ce mois", () => {
  it("AUS (défaut) : comme hier — le Vorschuss dû en décembre bloque novembre", () => {
    expect(offen(V(), "2026-11")).toBe(200);
    expect(sieben(V(), "2026-11")).toEqual(["hoch"]);
  });
  it("AN : dû au Lohn 2026-12 → rien à réclamer en novembre, réclamé en décembre", () => {
    schalter.an[SCHALTER] = true;
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-11" })).toMatch(/^fällig erst im Lohn 2026-12/);
    expect([offen(V(), "2026-11"), sieben(V(), "2026-11")]).toEqual([0, []]);
    expect([offen(V(), "2026-12"), sieben(V(), "2026-12")]).toEqual([200, ["hoch"]]);
    expect([offen(V(), "2027-01"), sieben(V(), "2027-01")]).toEqual([200, ["hoch"]]);   // en retard : toujours réclamé
  });
  it("AN : sans échéance posée, la porte la calcule (accord le 21.11 à 00:30 à Berlin → Lohn 2026-12)", () => {
    schalter.an[SCHALTER] = true;
    const v = V({ abzugFaellig: undefined, entschiedenAm: "2026-11-20T23:30:00Z" });
    expect([offen(v, "2026-11"), offen(v, "2026-12")]).toEqual([0, 200]);
    const w = V({ abzugFaellig: undefined, entschiedenAm: "2026-11-10T09:00:00Z" });   // accordé avant le 15 : dû en novembre
    expect(offen(w, "2026-11")).toBe(200);
  });
  it("AN : une tranche déjà coupée ce mois — le reste n'est pas réclamé une seconde fois le même mois, il l'est le mois suivant", () => {
    schalter.an[SCHALTER] = true;
    const v = V({ abzugFaellig: "2026-11-15", abzuege: [{ monat: "2026-11", betrag: 50 }] });
    expect([offen(v, "2026-11"), offen(v, "2026-12")]).toEqual([0, 150]);
  });
  it("AN : la simulation d'avant-clôture retire le Vorschuss dû ce mois, pas celui du mois suivant", () => {
    schalter.an[SCHALTER] = true;
    const z = lohnZeilenAus({ res: RES("2026-11"), vorschuesse: [V(), V({ id: "v-l4b", abzugFaellig: "2026-11-15", betrag: 40 })] });
    expect(lohnSimulation({ zeilen: z }).vorschuesse).toBe(40);
  });
  it("AN : sans mois de paie, ou un objet qui n'est pas un Vorschuss, rien ne change", () => {
    schalter.an[SCHALTER] = true;
    expect(lohnZeilenAus({ res: { rows: RES("x").rows }, vorschuesse: [V()] })[0].vorschussOffen).toBe(200);
    expect(offen(V({ typ: undefined }), "2026-11")).toBe(200);
  });
});
