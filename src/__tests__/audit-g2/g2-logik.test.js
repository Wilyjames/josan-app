// ============================================================
//  AUDIT G2 (04.11.2026) — les règles pures du lot g2 (Planung, Anträge,
//  Durchführung). Chaque bloc nomme son constat. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckendeAbwesenheit, einsatzAbwesend, abwesenheitsPruefer, einsatzIso } from "../../modules/abwesenheit/deckung.js";
import { krankIstKonflikte, krankIstZuruecksetzen, krankIstDetails } from "../../modules/abwesenheit/krankIst.js";
import { bestaetigenPruefung, NOCH_NICHT_BEGONNEN } from "../../modules/durchfuehrung/bestaetigenPruefung.js";
import { puenktlichkeit, puenktlichkeitInfo } from "../../modules/antraege/logic.js";
import { computeWeek, allEinsaetze, unpackWeek } from "../../lib/woche.js";
import { offeneAntraege, antragTypName } from "../../lib/smart/beifahrerMitarbeiter.js";
import { abwesenheitNotif, abwesenheitFallText, abwesenheitMaNotif } from "../../modules/bestaetigung/absenz.js";
import { zuweisungStatusNotif } from "../../modules/notifications/ereignisse.js";
import { maNachricht } from "../../modules/abwesenheit/wirkung.js";
import { abwesenheitsImpakt } from "../../lib/impakt.js";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";

// KW45 : Mi 04.11.2026 = tag 2. Emre (m02) AU, Olga (m04) Urlaub, Paul (m05) arbeitet.
const zelle = (fn, name, id) => [fn, name, "", "", id, ""];
const WEEK = unpackWeek({ tag: "02.11-08.11.26", monday: "2026-11-02T00:00:00", blocks: [{
  a: "AUDIT-G2-Baustelle-1", rn: "", t: ["", "", "AUDIT-G2-Baustelle-1", "", "", "", ""],
  d: [null, null, ["07:00-15:30", "Kunde"], null, null, null, null],
  p: [[null, null, zelle("250 BAE", "Emre Test", "m02"), null, null, null, null],
      [null, null, zelle("175 SA W", "Olga Test", "m04"), null, null, null, null],
      [null, null, zelle("300", "Paul Test", "m05"), null, null, null, null]], m: [] }] });
const ANTRAEGE = [
  { id: "a-krank", typ: "krank", name: "Emre Test", mitarbeiterId: "m02", von: "2026-11-04", bis: "2026-11-04", status: "genehmigt" },
  { id: "a-url", typ: "urlaub", name: "Olga Test", mitarbeiterId: "m04", von: "2026-11-04", bis: "2026-11-04", status: "genehmigt" },
  { id: "a-alt", typ: "urlaub", name: "Paul Test", mitarbeiterId: "m05", von: "2026-11-04", bis: "2026-11-04", status: "eingereicht" },
];
const DATA = { weeks: [WEEK], stammdaten: { mitarbeiter: [{ id: "m02", name: "Emre Test" }, { id: "m04", name: "Olga Test" }, { id: "m05", name: "Paul Test" }] } };

describe("AUD-D06-G2-001 · « ⚠ Auswirkungen » : la date de la Schicht se construit", () => {
  it("allEinsaetze ne porte pas `date` — avec monday+tag, l'impact compte la Schicht", () => {
    const e = allEinsaetze(DATA).find((x) => x.name === "Emre Test");
    expect(e.date).toBeUndefined();   // la cause : l'ancien code lisait e.date
    expect(einsatzIso(e)).toBe("2026-11-04");
    const imp = abwesenheitsImpakt({ abwesenheit: { name: "Emre Test", von: "2026-11-04", bis: "2026-11-04" }, maId: "m02",
      einsaetze: allEinsaetze(DATA).map((x) => ({ name: x.name, baustelle: x.baustelle, datum: einsatzIso(x), status: x.status })) });
    expect(imp.anzahl).toBe(1);
  });
});

describe("deckung — une Schicht couverte par une absence ACCORDÉE", () => {
  const eins = allEinsaetze(DATA);
  it("Krank genehmigt couvre ; Urlaub genehmigt couvre ; une demande ouverte ne couvre pas", () => {
    const abw = abwesenheitsPruefer({ antraege: ANTRAEGE });
    expect(eins.filter((e) => abw(e)).map((e) => e.name)).toEqual(["Emre Test", "Olga Test"]);
  });
  it("Urlaub : Freigabe « abgelehnt » ou « offen » → la Schicht reste due ; « freigegeben » → couverte", () => {
    const olga = eins.find((e) => e.name === "Olga Test");
    expect(einsatzAbwesend(olga, { antraege: ANTRAEGE, freigaben: { "a-url": { status: "abgelehnt" } } })).toBeNull();
    expect(einsatzAbwesend(olga, { antraege: ANTRAEGE, freigaben: { "a-url": { status: "offen" } } })).toBeNull();
    expect(einsatzAbwesend(olga, { antraege: ANTRAEGE, freigaben: { "a-url": { status: "freigegeben" } } })).toMatchObject({ id: "a-url" });
  });
  it("l'identifiant d'abord : un homonyme sans le même id n'est pas couvert", () => {
    expect(deckendeAbwesenheit({ antraege: ANTRAEGE, maId: "m99", name: "Emre Test", iso: "2026-11-04" })).toBeNull();
    expect(deckendeAbwesenheit({ antraege: ANTRAEGE, maId: "m02", iso: "2026-11-05" })).toBeNull();
  });
});

describe("AUD-D05-G2-008 · Plan senden ne vise plus les absents", () => {
  it("6 → 1 : seul Paul reçoit le plan", async () => {
    const msgs = []; let gefragt = null;
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: DATA.stammdaten, wochen: [WEEK],
      setMsgs: (f) => { msgs.push(...f([])); return Promise.resolve({ ok: true }); }, setWaState: () => {}, toast: () => {},
      bestaetigen: async (o) => { gefragt = o; return true; }, meldeAlle: async (l) => l,
      antraege: ANTRAEGE, freigaben: { "a-url": { status: "freigegeben" } } });
    expect(r).toBe(true);
    expect(gefragt.details).toBe("Paul Test");
    expect(msgs.map((m) => m.name)).toEqual(["Paul Test"]);
  });
});

describe("AUD-D04-G2-008 / -007 · Wochenbilanz", () => {
  it("les Schichten couvertes par une absence accordée ne font pas d'heures nettes", () => {
    const ohne = computeWeek(WEEK, (e) => e.ab || e.gm, { basis: "geplant" });
    const mit = computeWeek(WEEK, (e) => e.ab || e.gm, { basis: "geplant", ausser: abwesenheitsPruefer({ antraege: ANTRAEGE, monday: WEEK.monday }) });
    expect(ohne.schichten).toBe(3);
    expect(mit.schichten).toBe(1);
    expect(mit.net).toBe(ohne.net / 3);
  });
  it("perMA garde le nom tel qu'écrit (la clé reste normalisée)", () => {
    const S = computeWeek(WEEK, (e) => e.ab || e.gm, { basis: "geplant" });
    expect(S.perMA["emre test"].name).toBe("Emre Test");
  });
});

describe("AUD-D07-G2-009 · Check-in trop tôt", () => {
  it("−224 min : « zu_frueh », pas « pünktlich » ; −30 reste pünktlich ; +10 knapp", () => {
    const s = "2026-11-04T06:00:00.000Z";
    expect(puenktlichkeit("2026-11-04T02:16:00.000Z", s).stufe).toBe("zu_frueh");
    expect(puenktlichkeit("2026-11-04T05:30:00.000Z", s).stufe).toBe("puenktlich");
    expect(puenktlichkeit("2026-11-04T06:10:00.000Z", s).stufe).toBe("knapp");
    expect(puenktlichkeitInfo("zu_frueh").label).toBe("zu früh");
  });
});

describe("AUD-D07-G2-007 · Situation bestätigen", () => {
  const g = { bi: 0, tag: 2, baustelle: "B", personen: [
    { id: "x0", name: "Emre Test", geplant: { von: "07:00" }, anwesend: "vorort" },
    { id: "x1", name: "Paul Test", geplant: { von: "07:00" }, anwesend: null },
    { id: "x2", name: "Olga Test", geplant: { von: "07:00" }, anwesend: "abwesend" }] };
  const abw = (p) => (p.name === "Emre Test" ? { typ: "krank" } : p.name === "Olga Test" ? { typ: "urlaub" } : null);
  it("avant le début (03:13 pour 07:00, Berlin) : refus", () => {
    const jetzt = Date.parse("2026-11-04T02:13:00.000Z");
    expect(bestaetigenPruefung({ g, datumIso: "2026-11-04", abwesend: abw, jetzt }).fehler).toBe(NOCH_NICHT_BEGONNEN);
  });
  it("après le début : nomme le non-contrôlé et la contradiction AU + vor Ort", () => {
    const r = bestaetigenPruefung({ g, datumIso: "2026-11-04", abwesend: abw, jetzt: Date.parse("2026-11-04T08:00:00.000Z") });
    expect(r.fehler).toBe("");
    expect(r.ungeprueft).toEqual(["Paul Test"]);
    expect(r.widerspruch).toEqual([{ name: "Emre Test", typ: "Krank (AU)" }]);
  });
});

describe("AUD-D06-G2-009 · AU sur un jour déjà travaillé", () => {
  const eins = allEinsaetze(DATA);
  const emre = eins.find((e) => e.name === "Emre Test");
  const ist = { [emre.id]: { von: "07:00", bis: "15:35", st: "ok" } };
  const anwesen = { [emre.id]: { st: "vorort" } };
  it("le conflit est trouvé (Ist « ok » + Präsenz « vor Ort »)", () => {
    const k = krankIstKonflikte({ abwesenheit: ANTRAEGE[0], maId: "m02", einsaetze: eins, ist, anwesen });
    expect(k).toEqual([{ id: emre.id, datum: "2026-11-04", baustelle: "AUDIT-G2-Baustelle-1", von: "07:00", bis: "15:35", st: "ok", praesenz: "vorort" }]);
    expect(krankIstDetails(k)).toContain("04.11.2026");
  });
  it("confirmée, l'AU remet l'Ist à « offen » sans rien effacer", () => {
    const k = krankIstKonflikte({ abwesenheit: ANTRAEGE[0], maId: "m02", einsaetze: eins, ist, anwesen });
    const neu = krankIstZuruecksetzen(ist, k, { antragId: "a-krank", jetzt: "2026-11-04T09:00:00Z" });
    expect(neu[emre.id]).toEqual({ von: "07:00", bis: "15:35", st: "offen", krankKonflikt: { antragId: "a-krank", am: "2026-11-04T09:00:00Z", vorher: "ok" } });
  });
});

describe("AUD-D06-G2-011 · bandeau MA", () => {
  it("une Krankmeldung genehmigt n'est plus « en attente » ; le type se dit en allemand", () => {
    const l = offeneAntraege([{ typ: "krank", status: "genehmigt", mitarbeiterId: "m02" },
      { typ: "urlaub", status: "eingereicht", mitarbeiterId: "m02" }], { maId: "m02", name: "Emre Test" });
    expect(l.map((a) => a.typ)).toEqual(["urlaub"]);
    expect(antragTypName("krank")).toBe("Krankmeldung");
  });
});

describe("AUD-D05-G2-007 / -002 · textes des cloches", () => {
  const k = { name: "Emre Test", maId: "m02", tag: WEEK.tag, tagIso: "2026-11-04", grund: "Krank", baustelle: "B1", schichtKey: "0|2" };
  it("ni « pendeln » ni ISO ; le salarié est prévenu", () => {
    for (const t of [abwesenheitNotif(k).text, abwesenheitFallText(k)]) {
      expect(t).not.toMatch(/pendeln|2026-11-04/);
      expect(t).toContain("04.11.2026");
    }
    expect(abwesenheitMaNotif(k)).toMatchObject({ an: "ma:m02", typ: "abwesenheit_konflikt" });
  });
  it("« ist noch unsicher », et le jour de la Schicht", () => {
    const n = zuweisungStatusNotif({ name: "Olga Test", status: "pendeln", baustelle: "B1", tag: WEEK.tag, datum: "Mi 04.11.26" });
    expect(n.text).toBe("B1 · Mi 04.11.26 — Olga Test ist noch unsicher.");
    expect(zuweisungStatusNotif({ name: "Olga Test", status: "abgelehnt", baustelle: "B1" }).text).toBe("B1 — Olga Test hat abgesagt.");
  });
});

describe("AUD-D07-G2-008 / AUD-D06-G2-004 · le message de décision", () => {
  it("l'expéditeur n'est jamais l'adresse de connexion ; les jours sont dits", () => {
    const m = maNachricht({ id: "a1", typ: "urlaub", name: "Olga Test", von: "2026-11-04", bis: "2026-11-04" }, "genehmigt",
      { sd: DATA.stammdaten, von: "p-rolle-teamleiter@josan-test.invalid", jetzt: "2026-11-04T03:00:00Z" });
    expect(m.von).toBe("Disposition");
    expect(m.text).toContain("04.11.2026");
    expect(m.maId).toBe("m04");
  });
});
