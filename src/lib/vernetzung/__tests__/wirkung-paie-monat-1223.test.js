// ZWILLING-LOHN 1223 (Z4) — der Lohn-Monat bereitet sich vor : aus der Kette werden Aufträge, und Geld bewegt sich nur nach einem Ja, das weiß, wen es betrifft.
//  Erfundene Daten.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const { R } = vi.hoisted(() => ({ R: { rufe: [], ich: null } }));
vi.mock("../ich.js", async (echt) => ({ ...(await echt()), ich: () => R.ich }));
vi.mock("../../../modules/lohn/sammelfreigabe.js", () => ({ lohnSammelRepository: { sammelFreigeben: async (a) => { R.rufe.push(["sammel", a]); return { freigegeben: a.nur.map((id) => ({ id, freigabeTs: "2026-12-01T08:00:00.000Z" })), draussen: [] }; } } }));
vi.mock("../../../modules/lohn/repository.js", () => ({ lohnRepository: { freigaben: async () => R.frei || {}, freigabenZuruecknehmen: async (a) => { R.rufe.push(["frei-zurueck", a]); return { recs: a.liste, nicht: [] }; } } }));
vi.mock("../../zwilling/loesen/u-lohn-schritte-tueren.js", () => ({ lohnSchrittTueren: () => ({ lohnMonatSchliessen: async (a, w) => { R.rufe.push(["schliessen", a, w]); return R.offen ? { getan: [], nicht: ["x"], text: "Der Monat ist noch nicht fertig." } : { getan: a.dinge, nicht: [], zurueck: { args: { ergebnis: { ok: true, neu: true, am: "2026-12-02T09:00:00.000Z" } } } }; } }) }));
vi.mock("../../../modules/assistent/voll1224/geldMonat.js", () => ({ monatTueren: () => ({ monatWiederOeffnen: async (a) => { R.rufe.push(["auf", a]); return { ok: true }; } }) }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { lohnabzugBestaetigen: async (a) => { R.rufe.push(["kraftstoff", a]); } } }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { ausloeserAlle, vernetzungLauf, wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { vernetzungLeserKarteSetzen } from "../leser.js";
import { auftragAusfuehren, jaSagen, rueckgaengigMachen } from "../ausfuehren.js";
import { registrieren } from "../wirkung/paie.js";
import { LOHN_FAELLE, LOHN_TEXT, _bancLohnMonat, lohnMonatVergessen } from "../wirkung/paieMonat1223.js";
import { lohnAuftraegeLesen } from "../../../modules/zwillingNeu/ablaeufe/lohnAuftraege.js";
import { inhaltVon } from "../../../modules/zwillingNeu/mein/auftraege.js";
import * as V from "../../../modules/lohn/kette1223/vorbereiten.js";

const LOHN = { name: "Lohn Test", drole: "lohn", droles: ["lohn"], email: "l@test" };
const AN = { "concept:vernetzung_1217": 1, "vernetzung:ausfuehrer_1217": 1, "vernetzung:wirkung_lohn_1217": 1 };
const karte = (k) => { const f = (x) => !!k[x]; wirkungKarteSetzen(f); vernetzungLeserKarteSetzen(f); };
let D, K, gelesen;
const welt = () => {
  D = { darf: true, jePerson: true, monat: "2026-11", sd: { mitarbeiter: [] }, res: { rows: [] },
    kraftstoffOffen: [{ id: "k1", maName: "Anna Probe", betrag: 45 }], fuhrparkOffen: [{ id: "f1", maName: "Ben Probe", betrag: 20 }],
    vorschuesseOffen: [{ id: "v1", name: "Cem Probe", betrag: 100, abzugFaellig: "2026-11-15" }, { id: "v2", name: "Dora Probe", betrag: 80, abzugFaellig: "2026-12-15" }, { id: "v3", name: "Emil Probe", betrag: 50, abzugFaellig: "2026-10-15", abzuege: [{ monat: "2026-11", betrag: 10 }] }],
    klaerungen: [{ id: "q1", name: "Fee Probe", status: "geklärt" }, { id: "q2", name: "Gil Probe", status: "Frage gesendet" }] };
  K = { monat: "2026-11", geschlossen: false, schritte: [{ id: "freigabe", stand: "offen", bereite: [{ mitarbeiterId: "m1", name: "Hans Probe", auszahlung: 1000, brutto: 1500 }, { mitarbeiterId: "m2", name: "Ina Probe", auszahlung: 900, brutto: 1400 }] }, { id: "abschluss", stand: "wartet" }, { id: "datev", stand: "offen" }] };
};
beforeEach(() => {
  R.rufe = []; R.frei = null; R.offen = false; R.ich = LOHN; welt(); gelesen = 0; _bancGestenLeeren(); _bancLaufLeeren(); karte(AN);
  _bancLohnMonat(async () => ({ ...V, lesen: async () => { gelesen += 1; return D; }, kette: () => K })); registrieren();
});
afterAll(() => { wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); _bancLaufLeeren(); _bancLohnMonat(); });
const auftrag = (was) => { const f = V.lohnVorbereiten(D, K).find((x) => x.was === was), geste = LOHN_FAELLE[was]; return { id: `a-${was}`, geste, status: "wartet_ja", stufe: 3, entwurf: gesteVon(geste).entwurf(f.ctx) }; };
const porten = { ja: async ({ p_id }) => { R.rufe.push(["ja", p_id]); return { ...porten.a, status: "faellig" }; }, erledigt: async (a) => { R.rufe.push(["erledigt", a.p_ok]); return { status: "ausgefuehrt" }; } };
const ja = (a) => { porten.a = a; return jaSagen(a, {}, porten); };

describe("was der Lauf vorbereitet", () => {
  it("je offenem Schritt ein Fall ; nicht fällige oder schon gebuchte Vorschüsse und ungeklärte Fälle nicht", () => {
    expect(V.lohnVorbereiten(D, K).map((x) => x.schluessel.split(":").slice(0, 2).join(":"))).toEqual(["lo.kraftstoffAbzug:k1", "lo.fuhrparkAbzug:f1", "lo.vorschussAbzug:v1", "lo.klaerungFreigeben:q1", "lo.sammelFreigeben:2026-11", "lo.datevExport:2026-11"]);
  });
  it("im Auftrag steht kein Name und kein Betrag, aber Monat und Anzahl", () => {
    const alles = JSON.stringify(V.lohnVorbereiten(D, K));
    expect(alles).not.toMatch(/Probe|1000|900|"45|"100/);
    expect(inhaltVon(auftrag("freigabe").entwurf)).toBe("11.2026 · Personen: 2");
    expect(inhaltVon(auftrag("kraftstoff").entwurf)).toBe("11.2026");
  });
  it("ein geschlossener Monat : nur noch die Datei für DATEV", () => { K.geschlossen = true; expect(V.lohnVorbereiten(D, K).map((x) => x.was)).toEqual(["datev"]); });
  it("ändert sich ein Betrag, ist es ein anderer Auftrag", () => { const a = V.freigabeStand(K); K.schritte[0].bereite[0].auszahlung = 1000.01; expect(V.freigabeStand(K)).not.toBe(a); });
  it("der gemeinsame Lauf legt sie hin, ohne eigene Stufe höchstens 3 ; ohne Lohn-Bereich wird nichts gelesen", async () => {
    expect(ausloeserAlle()).toHaveLength(7);
    const angelegt = [], p = { anlegen: async (x) => { angelegt.push(x); return { id: "x", status: "wartet_ja" }; } };
    await vernetzungLauf(p);
    expect(gelesen).toBe(1);
    for (const x of angelegt) expect(x.p_stufe).toBeLessThanOrEqual(3);
    for (const g of Object.values(LOHN_FAELLE)) expect(gesteDeckel(gesteVon(g))).toBe(g.includes("datev") ? 2 : 4);   // 25.12. : 4 nur, wenn es jemand ausdrücklich stellt ; die Datei für DATEV nie
    for (const drole of ["einsatzleiter", "qm", "teamleiter", "fuhrpark"]) { lohnMonatVergessen(); gelesen = 0; angelegt.length = 0; R.ich = { ...LOHN, drole }; await vernetzungLauf(p); expect([gelesen, angelegt.length], drole).toEqual([0, 0]); }
  });
});

describe("was die Person im Lohn-Monat sieht", () => {
  const lesen = (l) => lohnAuftraegeLesen("2026-11", { lesen: async () => l });
  it("je Auftrag Schritt, Person und Betrag ; Erledigtes, andere Monate und fremde Aufträge nicht", async () => {
    const l = [auftrag("kraftstoff"), auftrag("vorschuss"), auftrag("freigabe"), { ...auftrag("kraftstoff"), entwurf: { id: "weg", monat: "2026-11" } }, { ...auftrag("fuhrpark"), entwurf: { id: "f1", monat: "2026-10" } }, { geste: "pl.x", entwurf: {} }];
    const r = await lesen(l); expect(r.map((x) => x.schritt)).toEqual(["abzuege", "vorschuss", "freigabe"]); expect(r[1].worauf).toContain("Cem Probe");
  });
  it("ein abgelehnter Auftrag bleibt mit dem Grund beim Schritt, solange es ansteht ; der Grund steht nicht im Auftrag", async () => {
    const a = { ...auftrag("vorschuss"), status: "fehler", ergebnis: { fehler: "ausfuehren" } }, r = await lesen([a]); expect(r).toHaveLength(1); expect(r[0]).toMatchObject({ schritt: "vorschuss", abgelehnt: expect.stringContaining("abgelehnt") });
    expect((await lesen([{ ...a, ergebnis: { fehler: "unklar" } }]))[0].abgelehnt).toContain("nicht klar"); D = { ...D, vorschuesseOffen: [] }; lohnMonatVergessen(); expect(await lesen([a])).toEqual([]);
  });
  it("nicht gelesen ist null ; ohne Lohn-Bereich oder ohne Schalter wird nicht gefragt", async () => {
    expect(await lesen(null)).toBe(null); let n = 0; const p = { lesen: async () => { n += 1; return []; } };
    R.ich = { ...LOHN, drole: "qm" }; expect(await lohnAuftraegeLesen("2026-11", p)).toEqual([]); R.ich = LOHN; karte({}); expect(await lohnAuftraegeLesen("2026-11", p)).toEqual([]); expect(n).toBe(0);
  });
  it("kein Betrag heißt alles, was offen ist, nicht null Euro", () => expect(auftrag("vorschuss").entwurf.betrag).toBe(null));
});

describe("das Ja", () => {
  it("ohne gezeigten Namen und Betrag geht kein Ja zum Server ; danach schon, und die Person steht in der Spur", async () => {
    const a = auftrag("kraftstoff");
    expect(await ja(a)).toMatchObject({ lief: false, text: LOHN_TEXT.zeigen }); expect(R.rufe).toEqual([]);
    expect(await gesteVon(a.geste).worauf(a.entwurf)).toMatch(/^Anna Probe · 45,00\s€ · Kraftstoff · Lohn 11\.2026$/);
    expect(await ja(a)).toMatchObject({ lief: true });
    expect(R.rufe.find((x) => x[0] === "kraftstoff")[1]).toMatchObject({ id: "k1", monat: "2026-11", bearbeiter: "Lohn Test" });
  });
  it("hat sich der Betrag geändert, sagt es das und wartet auf ein neues Ja", async () => {
    const a = auftrag("kraftstoff"); await gesteVon(a.geste).worauf(a.entwurf);
    D = { ...D, kraftstoffOffen: [{ id: "k1", maName: "Anna Probe", betrag: 60 }] };
    const r = await ja(a); expect(r.lief).toBe(false); expect(r.text).toContain("60,00"); expect(R.rufe).toEqual([]);
    expect((await ja(a)).lief).toBe(true);
  });
  it("schon entschieden : der Auftrag gilt nicht mehr", async () => { const a = auftrag("kraftstoff"); await gesteVon(a.geste).worauf(a.entwurf); D = { ...D, kraftstoffOffen: [] }; expect(await ja(a)).toMatchObject({ lief: false, text: LOHN_TEXT.weg }); expect(R.rufe).toEqual([]); });
  it("wer den Lohn-Bereich nicht hat, liest nichts und entscheidet nichts", async () => {
    const a = auftrag("freigabe"); R.ich = { ...LOHN, drole: "einsatzleiter" };
    expect(await gesteVon(a.geste).worauf(a.entwurf)).toBe(""); expect(await ja(a)).toMatchObject({ lief: false, grund: "kein_recht" }); expect(gelesen).toBe(0);
  });
  it("wer keine Beträge je Person sieht, bekommt keinen Lohn-Auftrag", async () => { const a = auftrag("freigabe"); for (const drole of ["teamleiter", "qm", "verwaltung"]) { R.ich = { ...LOHN, drole }; expect(await gesteVon(a.geste).worauf(a.entwurf)).toBe(""); expect(await ja(a)).toMatchObject({ lief: false, grund: "kein_recht" }); } });
  it("die Freigabe nimmt genau die gezeigten Personen, mit dem gerechneten Monat", async () => {
    const a = auftrag("freigabe"); await gesteVon(a.geste).worauf(a.entwurf);
    expect(await ja(a)).toMatchObject({ lief: true });
    expect(R.rufe.find((x) => x[0] === "sammel")[1]).toMatchObject({ monat: "2026-11", nur: ["m1", "m2"], akteur: "Lohn Test", drole: "lohn", lohnRes: { rows: [] } });
  });
  it("kommt eine Person dazu, gilt das alte Ja nicht", async () => { const a = auftrag("freigabe"); await gesteVon(a.geste).worauf(a.entwurf); K.schritte[0].bereite.push({ mitarbeiterId: "m3", name: "Jo Probe", auszahlung: 1, brutto: 1 }); expect(await ja(a)).toMatchObject({ lief: false, text: LOHN_TEXT.weg }); expect(R.rufe).toEqual([]); });
  it("DATEV bleibt ein Vorschlag : die Datei landet auf dem Gerät der Person, die sie erstellt", () => { const g = gesteVon(LOHN_FAELLE.datev); expect([g.ausfuehren, gesteDeckel(g)]).toEqual([null, 2]); });
  it("der Abschluss sagt, was er sperrt, und nimmt dieselbe Tür wie der Knopf ; ist noch etwas offen, bleibt der Monat offen", async () => {
    K.schritte[1].stand = "offen"; const a = auftrag("abschluss"); expect(await gesteVon(a.geste).worauf(a.entwurf)).toMatch(/^Lohn 11\.2026: 0 Personen · danach sind Stunden/);
    expect(await ja(a)).toMatchObject({ lief: true }); expect(R.rufe.find((x) => x[0] === "schliessen")[2]).toMatchObject({ name: "Lohn Test", drole: "lohn" });
    R.offen = true; R.rufe = []; await gesteVon(a.geste).worauf(a.entwurf); expect(await ja(a)).toMatchObject({ lief: false, grund: "fehler" }); expect(R.rufe.at(-1)).toEqual(["erledigt", false]);
  });
});

describe("ausdrücklich auf 4 gestellt : nach der Frist macht es der Zwilling selbst", () => {
  const faellig = (was) => ({ ...auftrag(was), stufe: 4, status: "faellig" });
  it("mit dem Recht der offenen Sitzung ; die Spur sagt « Zwilling », nicht den Namen, der gerade offen ist", async () => {
    expect(await auftragAusfuehren(faellig("freigabe"), {}, porten)).toMatchObject({ lief: true }); expect(R.rufe[0][1]).toMatchObject({ akteur: "Zwilling", drole: "lohn", nur: ["m1", "m2"] });
  });
  it("steht es nicht mehr genau so an, wird nichts geschrieben ; ohne Lohn-Recht wartet es", async () => {
    const f = faellig("freigabe"), k = faellig("kraftstoff"); K.schritte[0].bereite[0].auszahlung = 1; D = { ...D, kraftstoffOffen: [] }; lohnMonatVergessen();
    for (const a of [f, k]) { R.rufe = []; expect(await auftragAusfuehren(a, {}, porten)).toMatchObject({ lief: false, grund: "fehler", text: LOHN_TEXT.weg }); expect(R.rufe).toEqual([["erledigt", false]]); }
    R.rufe = []; R.ich = { ...LOHN, drole: "qm" }; expect(await auftragAusfuehren(k, {}, porten)).toMatchObject({ grund: "kein_recht" }); expect(R.rufe).toEqual([]);
  });
  it("Rückgängig : genau diese Freigaben, nicht eine von danach ; ein alter Auftrag ohne Zeit hat keinen Knopf", async () => {
    const T = "2026-12-01T08:00:00.000Z", p = { ...porten, rueckgaengig: async () => ({ status: "rueckgaengig" }) }, a = { ...faellig("freigabe"), status: "ausgefuehrt", ergebnis: { monat: "2026-11", am: T } };
    R.frei = { a: { monat: "2026-11", mitarbeiterId: "m1", freigabeTs: T }, b: { monat: "2026-11", mitarbeiterId: "m2", freigabeTs: "2026-12-03T08:00:00.000Z" } };
    expect(await rueckgaengigMachen(a, {}, p)).toMatchObject({ lief: true }); expect(R.rufe.find((x) => x[0] === "frei-zurueck")[1]).toMatchObject({ liste: [{ mitarbeiterId: "m1", ts: T }], akteur: "Lohn Test" });
    expect(await rueckgaengigMachen({ ...a, ergebnis: {} }, {}, p)).toMatchObject({ lief: false, grund: "ohne_rueckweg" });
  });
  it("den Monat schließt er und öffnet ihn wieder", async () => {
    K.schritte[1].stand = "offen"; const a = faellig("abschluss"); expect(await auftragAusfuehren(a, {}, porten)).toMatchObject({ lief: true });
    expect(await rueckgaengigMachen({ ...a, status: "ausgefuehrt", ergebnis: { monat: "2026-11", am: "2026-12-02T09:00:00.000Z" } }, {}, { ...porten, rueckgaengig: async () => ({ status: "rueckgaengig" }) })).toMatchObject({ lief: true });
    expect(R.rufe.find((x) => x[0] === "auf")[1]).toMatchObject({ monat: "2026-11", ergebnis: { neu: true, am: "2026-12-02T09:00:00.000Z" }, von: "Lohn Test" });
  });
  it("vorher steht er mit seiner Zeit da, danach mit « Rückgängig »", async () => {
    vernetzungLeserKarteSetzen(null); karte(AN); const l = [{ ...auftrag("kraftstoff"), stufe: 4, status: "einspruch_frist", einspruch_bis: "2026-12-02T09:00:00Z" }, { ...faellig("vorschuss"), status: "ausgefuehrt", ausgefuehrt_am: "2026-12-01T09:00:00Z", ergebnis: {} }, { ...auftrag("fuhrpark"), status: "ausgefuehrt" }];
    const r = await lohnAuftraegeLesen("2026-11", { lesen: async () => l }); expect(r).toHaveLength(2); expect(r[0]).toMatchObject({ schritt: "abzuege", angekuendigt: Date.parse("2026-12-02T09:00:00Z"), worauf: expect.stringContaining("Anna Probe") }); expect(r[1]).toMatchObject({ schritt: "vorschuss", getan: Date.parse("2026-12-01T09:00:00Z"), zurueck: true, worauf: "" });
  });
});

describe("nach dem Ja ging die Seite zu : eine andere Sitzung führt aus", () => {
  const liegt = (was) => ({ ...auftrag(was), status: "faellig", entschieden_name: "Mia Ja" });   // so gibt der Server den Auftrag zurück (20261223462000)
  const LEITUNG = { name: "Lea Leitung", drole: "chefin", droles: ["chefin"], email: "c@test" };
  it("geschrieben wird mit dem Profil dieser Sitzung, die Spur nennt die Person des Ja", async () => {
    R.ich = LEITUNG; expect(await auftragAusfuehren(liegt("freigabe"), {}, porten)).toMatchObject({ lief: true });
    expect(R.rufe.find((x) => x[0] === "sammel")[1]).toMatchObject({ akteur: "Mia Ja", drole: "chefin", nur: ["m1", "m2"] });
  });
  it("war es dieselbe Person, steht ihr Name da", async () => {
    expect(await auftragAusfuehren({ ...liegt("freigabe"), entschieden_ich: true, entschieden_name: "Lohn Test" }, {}, porten)).toMatchObject({ lief: true });
    expect(R.rufe.find((x) => x[0] === "sammel")[1]).toMatchObject({ akteur: "Lohn Test", drole: "lohn" });
  });
  it("ohne Lohn-Recht, oder bevor die Sitzung ein Profil hat, geschieht nichts und das Ja wartet", async () => {
    for (const x of [{ ...LEITUNG, drole: "qm" }, { ...LEITUNG, drole: "verwaltung" }, null]) { R.ich = x; expect(await auftragAusfuehren(liegt("freigabe"), {}, porten)).toMatchObject({ lief: false, grund: "kein_recht" }); }
    expect(R.rufe).toEqual([]);
  });
  it("ist inzwischen eine Person dazugekommen, wird nichts freigegeben", async () => {
    const a = liegt("freigabe"); K.schritte[0].bereite.push({ mitarbeiterId: "m3", name: "Jo Probe", auszahlung: 1, brutto: 1 }); lohnMonatVergessen();
    expect(await auftragAusfuehren(a, {}, porten)).toMatchObject({ lief: false, grund: "fehler" }); expect(R.rufe).toEqual([["erledigt", false]]);
  });
});
