// 25.12.2026 · A4 — VOR JEDER GESTE · Fuhrpark, Kraftstoff, Material (hausMaterial, hausFuhrpark, hausTank). Welt erfunden, keine echte Datenbank.
import { describe, expect, it } from "vitest";
import { materialFolge, MATERIAL_GESTEN } from "../hausMaterial.js";
import { fuhrparkFolge, FUHRPARK_GESTEN } from "../hausFuhrpark.js";
import { tankFolge, TANK_GESTEN } from "../hausTank.js";
import { alleLoesungen, loesungMit } from "../../../lib/zwilling/loesen/register.js";
import { folgeFuer } from "../folge.js";
import { folgenVorGesteSetzen } from "../schalter.js";

const jetzt = new Date("2027-01-04T07:00:00Z"), heute = "2027-01-04", MO = "2027-01-04";
const person = (name, maId, auto = false) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { funktion: "SiPo", gemeldet: name, abgerechnet: "", auto: auto ? "x" : "", maId } : {})) });
const block = (ort, leute, mat = []) => ({ titles: Array(7).fill(ort), days: Array.from({ length: 7 }, (_, d) => (d < 5 ? { status: "", uhrzeit: "07:00 - 15:00", kunde: "K" } : {})), pers: leute, mat });
const woche = (blocks) => [{ tag: "KW1", monday: new Date(`${MO}T12:00:00`), blocks }];
const A = "Ada Alt", B = "Bo Bach";

describe("Material", () => {
  const lager = (bew = [], bestand = 10) => ({ inventar: [{ id: "k", name: "Keil", bestand, einheit: "Stück" }], bewegungen: bew.map((b, i) => ({ id: `b${i}`, artikelId: "k", ts: `2027-01-0${i + 1}T08:00:00Z`, ...b })), verbrauch: [] });
  const W = (q, blocks) => ({ weeks: woche(blocks), lager: q, todos: [], heute }), mat = (menge, tag = 2) => [{ tag, name: "Keil", artikelId: "k", menge: String(menge) }];
  it("Transfer : die alte Baustelle braucht es noch, das Lager ist leer, es wird vorgemerkt", () => {
    const s = materialFolge("mat_transfer", { artikelId: "k", baustelle: "Nord", nach: "Süd", menge: 6, person: B }, W(lager([{ typ: "ausgabe", menge: 10, baustelle: "Nord", empfaenger: A }]), [block("Nord", [person(A, "a")], mat(8))]));
    expect(s.art).toBe("folgen"); expect(s.zahl).toBe("Nord"); expect(s.teile[0].text).toContain("fehlen 4 von 8"); expect(s.schritte).toEqual([expect.objectContaining({ loesung: "material-bestellen" })]); expect(s.knopf).toBe("Bestellung vormerken");
    expect(s.teile.find((t) => t.label === A).text).toBe("hat danach 4 statt 10 Stück."); expect(s.teile.find((t) => t.label === B).text).toBe("hat danach 6 statt 0 Stück.");
  });
  it("Verlust : liegt anderswo genug, dann umbuchen ; der Schritt nennt die Baustelle", () => {
    const s = materialFolge("mat_verlust", { artikelId: "k", baustelle: "Nord", menge: 4, person: A }, W(lager([{ typ: "ausgabe", menge: 4, baustelle: "Nord", empfaenger: A }, { typ: "ausgabe", menge: 6, baustelle: "Süd", empfaenger: B }]), [block("Nord", [person(A, "a")], mat(4))]));
    expect(s.schritte).toEqual([expect.objectContaining({ loesung: "material-umbuchen", eingabe: "Süd" })]); expect(s.knopf).toBe("4 von Süd umbuchen");
  });
  it("Storno : das Lager hat es wieder, also gleich neu ausgeben ; ohne Bedarf eine ruhige Zeile", () => {
    const q = lager([{ typ: "ausgabe", menge: 4, baustelle: "Nord", empfaenger: A }]), d = { artikelId: "k", baustelle: "Nord", menge: 4 };
    const s = materialFolge("mat_storno", d, W(q, [block("Nord", [person(A, "a")], mat(4))])); expect(s.schritte[0]).toMatchObject({ ursache: "lager", loesung: "lager-ausgeben" });
    const r = materialFolge("mat_storno", d, W(q, [])); expect(r.art).toBe("ruhig"); expect(r.satz).toContain("Keine geplante Schicht braucht"); expect(r.satz).toContain("Im Lager liegen danach 10 statt 6 Stück.");
  });
  it("was schon vorher fehlte, wird der Geste nicht angelastet ; Vergangenes zählt nicht", () => {
    const q = lager([{ typ: "ausgabe", menge: 2, baustelle: "West", empfaenger: A }], 2);
    expect(materialFolge("mat_rueckgabe", { artikelId: "k", baustelle: "West", menge: 1 }, W(q, [block("Nord", [person(A, "a")], mat(9))])).art).toBe("ruhig");
    expect(materialFolge("mat_verlust", { artikelId: "k", baustelle: "West", menge: 2 }, { ...W(q, [block("West", [person(A, "a")], mat(2, 0))]), heute: "2027-01-05" }).art).toBe("ruhig");
  });
  it("Artikel löschen, der noch eingeplant ist : es steht da, kein Knopf", () => { const s = materialFolge("mat_artikel_weg", { artikelId: "k" }, W(lager(), [block("Nord", [person(A, "a")], mat(4))])); expect(s.loesung).toEqual({ da: false, satz: "Ändere zuerst den Plan, oder lass den Artikel stehen." }); });
  it("Miete zurück, aber dort wird noch gearbeitet : länger mieten statt zurückgeben", () => { const s = materialFolge("mat_miete_zurueck", { id: "m1", name: "Bagger", baustelle: "Nord", datum: heute }, W(lager(), [block("Nord", [person(A, "a")])])); expect(s.statt).toBe(true); expect(s.schritte[0]).toMatchObject({ loesung: "rueckgabe-verlaengern", dinge: [{ id: "miete:m1" }] }); expect(s.schritte[0].eingabe > heute).toBe(true); });
  it("Vorschlag ablehnen : was dadurch offen bleibt, und der andere Weg", () => {
    const w = W(lager(), [block("Nord", [person(A, "a")], mat(4))]), s = materialFolge("mat_vorschlag_nein", { artikelId: "k", baustelle: "Nord" }, w);
    expect(s.was).toContain("trotzdem"); expect(s.statt).toBe(true); expect(s.schritte[0].loesung).toBe("lager-ausgeben"); expect(s.knopf).toContain("Stattdessen");
    expect(materialFolge("mat_vorschlag_nein", { artikelId: "k", baustelle: "Süd" }, w).art).toBe("ruhig");
  });
  it("eine schon vorgemerkte Bestellung wird nicht zweimal angeboten", () => { const w = W(lager([{ typ: "ausgabe", menge: 4, baustelle: "Nord", empfaenger: A }], 4), [block("Nord", [person(A, "a")], mat(4))]), d = { artikelId: "k", baustelle: "Nord", menge: 4 }; expect(materialFolge("mat_verlust", d, w).schritte).toHaveLength(1); const s = materialFolge("mat_verlust", d, { ...w, todos: [{ besitzerRolle: "material", status: "offen", titel: "Bestellen: 4 × Keil für Nord, bis 06.01.2027" }] }); expect(s.schritte).toHaveLength(0); expect(s.loesung.satz).toContain("schon vorgemerkt"); });
});

describe("Fuhrpark", () => {
  const f = (id, mitarbeiterId = null) => ({ id, kennzeichen: id.toUpperCase(), status: "verfuegbar", tuevBis: "2028-01-01", sitze: 5, typ: "pkw", mitarbeiterId }), schein = { nummer: "1", klasse: "B", gueltigBis: "2030-01-01", status: "geprueft" };
  const W = (fz, mehr = {}) => ({ weeks: woche([block("Nord", [person(A, "a", true)])]), stammdaten: { mitarbeiter: [{ id: "a", name: A }, { id: "b", name: B }] }, fuhr: { fahrzeuge: fz, zuordnungen: [], protokolle: [], fuehrerscheine: { a: schein, b: schein }, versicherungen: [], ereignisse: [], ...mehr }, fahrten: [], heute, jetzt });
  it("Fahrer wechseln : wer das Auto verliert, bekommt das freie im selben Druck", async () => {
    const s = await fuhrparkFolge("fz_fahrer", { fahrzeugId: "x1", maId: "b", name: B }, W([f("x1", "a"), f("x2")]));
    expect(s.zahl).toBe(A); expect(s.schritte[0]).toMatchObject({ loesung: "fahrzeug-bedarf-wahl", eingabe: "x2" }); expect(s.knopf).toBe(`X2 an ${A} geben`);
  });
  it("Fahrzeug löschen ohne Ersatz : gesagt, kein Knopf ; ohne Fahrer ruhig", async () => {
    const s = await fuhrparkFolge("fz_weg", { fahrzeugId: "x1" }, W([f("x1", "a")])); expect(s.loesung.da).toBe(false); expect(s.teile[0].text).toContain("Kein freies Fahrzeug");
    expect((await fuhrparkFolge("fz_weg", { fahrzeugId: "x2" }, W([f("x1", "a"), f("x2")]))).art).toBe("ruhig");
  });
  it("Panne und letzter Vertrag : das Auto tauschen", async () => {
    for (const [was, d, m] of [["fz_panne", {}, {}], ["fz_police_weg", { id: "v" }, { versicherungen: [{ id: "v", fahrzeugId: "x1", bis: "2027-12-31" }] }]]) { const s = await fuhrparkFolge(was, { fahrzeugId: "x1", ...d }, W([f("x1", "a"), f("x2")], m)); expect(s.schritte, was).toEqual([{ ursache: "fahrzeug", loesung: "fahrzeug-tauschen", dinge: [{ id: "fahrzeug:x1", grund: "Panne" }], eingabe: "x2" }]); }
    expect((await fuhrparkFolge("fz_police_weg", { fahrzeugId: "x1", id: "v" }, W([f("x1", "a")], { versicherungen: [{ id: "v", fahrzeugId: "x1" }, { id: "w", fahrzeugId: "x1", bis: "2027-12-31" }] }))).art).toBe("ruhig");
  });
  it("Reparatur erledigt : der Fahrer behält das Auto ; ohne Fahrer bekommt es, wem eins fehlt", async () => {
    const e = { ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "x1", panneStatus: "freigegeben" }] }, d = { id: "e1", fahrzeugId: "x1" };
    expect((await fuhrparkFolge("fz_repariert", d, W([f("x1", "b")], e))).satz).toBe(`${B} fährt danach wieder mit X1. Die Panne ist damit abgeschlossen.`);
    expect((await fuhrparkFolge("fz_repariert", d, W([f("x1")], e))).knopf).toBe(`X1 an ${A} geben`);
  });
  it("Anfrage und Rückkehr : die Person ohne Auto bekommt das freie", async () => {
    expect((await fuhrparkFolge("fz_anfrage", { maId: "a" }, W([f("x2")]))).knopf).toBe(`X2 an ${A} geben`); expect((await fuhrparkFolge("fz_anfrage", { maId: "b" }, W([f("x2")]))).art).toBe("ruhig");
    expect((await fuhrparkFolge("fz_wieder_da", { fahrzeugId: "x1" }, W([f("x1")]))).knopf).toBe(`X1 an ${A} geben`);
  });
});

describe("Kraftstoff", () => {
  const a = { id: "q1", maId: "a", name: A, status: "eingereicht", schichtId: "KW1_0_2_0", betragVorschlag: 40 }, W = (status = "", mehr = {}) => { const b = block("Nord", [person(A, "a", true), person(B, "b")]); b.days[2].status = status; return { weeks: woche([b]), tank: { anfragen: [a], bewegungen: [], ...mehr }, heute }; };
  it("ablehnen, obwohl die Fahrt steht : stattdessen freigeben ; fällt sie aus, passt das Nein", () => { const s = tankFolge("kf_nein", { a }, W()); expect(s.statt).toBe(true); expect(s.was).toContain("eine Person ist dort mit eingeteilt"); expect(s.schritte[0].loesung).toBe("ja-tankgeld-freigeben"); expect(tankFolge("kf_nein", { a }, W("Storniert")).satz).toContain("Ablehnen passt"); });
  it("das Auto ist der Person nicht zugeordnet : die Tür will eine Begründung, also kein Knopf", () => { const g = { ...a, fahrzeugId: "f1" }, s = tankFolge("kf_nein", { a: g }, { ...W(), fuhr: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 1" }], zuordnungen: [] }, jetzt: new Date(`${heute}T08:00:00Z`) }); expect(s.statt).toBeUndefined(); expect(s.schritte).toEqual([]); expect(s.loesung.satz).toContain("Freigeben geht nur mit Begründung"); });
  it("freigeben für eine Fahrt, die nicht stattfindet : stattdessen ablehnen", () => { expect(tankFolge("kf_frei", { a, betrag: "40" }, W()).art).toBe("ruhig"); const s = tankFolge("kf_frei", { a, betrag: "40" }, W("Storniert")); expect(s.schritte[0]).toMatchObject({ loesung: "ja-tankgeld-ablehnen" }); expect(s.schritte[0].eingabe).toContain("findet nicht statt"); });
  it("kommende Fahrt, aus dem Plan genommen : niemand ist « nicht erschienen »", () => { const b = block("Nord", [person(B, "b")]), s = tankFolge("kf_frei", { a, betrag: "40" }, { ...W(), weeks: woche([b]) }); expect(s.schritte[0].eingabe).toContain("nicht mehr im Plan eingeteilt"); expect(s.loesung.satz).not.toContain("erschienen"); });
  it("Beleg zu niedrig : erst fragen, und das Konto steht da", () => { const g = { ...a, beleg: { id: "z", betragGesendet: 40, betragAusgezahlt: 40, belegBetrag: 30, status: "eingereicht", verbuchtDifferenz: 0 } }; const s = tankFolge("kf_beleg_ja", { a: g, betrag: 30 }, W()); expect(s.statt).toBe(true); expect(s.schritte[0].loesung).toBe("pruefen-beleg-fragen"); expect(s.teile[0].text).toMatch(/danach 10,00/u); expect(tankFolge("kf_beleg_ja", { a: g, betrag: 40 }, W()).art).toBe("ruhig"); });
});

describe("Verträge", () => {
  it("jede Lösung gibt es, und sie nimmt genau dieses Ding", () => {
    const wer = (id) => ({ drole: /tankgeld|beleg/u.test(id) ? "kraftstoff" : /^fahrzeug/u.test(id) ? "fuhrpark" : "material", schreibRechte: null }), l = [["material", "material-bestellen", { id: "bedarf:nord|k", name: "Keil für Nord" }], ["material", "material-umbuchen", { id: "bedarf:nord|k", name: "Keil für Nord" }], ["lager", "lager-ausgeben", { id: "bedarf:nord|k", name: "Keil für Nord" }], ["rueckgabe", "rueckgabe-verlaengern", { id: "miete:m1", name: "Bagger" }], ["fahrzeug", "fahrzeug-bedarf-wahl", { id: "fz-bedarf:2027-01-04:a:2027-01-04_2027-01-08", name: A }], ["fahrzeug", "fahrzeug-tauschen", { id: "fahrzeug:x1", grund: "Panne" }], ["ja", "ja-tankgeld-freigeben", { id: "anfrage:q1", name: `Tankgeld ${A}` }], ["ja", "ja-tankgeld-ablehnen", { id: "anfrage:q1", name: `Tankgeld ${A}` }], ["pruefen", "pruefen-beleg-fragen", { id: "anfrage:q1", name: `Tankgeld ${A}`, grund: "Beleg prüfen" }]];
    for (const [u, id, d] of l) { expect(alleLoesungen().some((x) => x.id === id), id).toBe(true); expect(loesungMit(id, u, [d], wer(id)), id).toBeTruthy(); }
  });
  it("Sätze ohne Gedankenstrich ; Schlüssel aus : kein Ding", () => {
    folgenVorGesteSetzen(false); expect(folgeFuer("fz_weg", {})).toBe(null); folgenVorGesteSetzen(true); expect(folgeFuer("fz_weg", {}, "Löschen")).toMatchObject({ was: "fz_weg", weg: null }); folgenVorGesteSetzen(null);
    expect([MATERIAL_GESTEN.length, FUHRPARK_GESTEN.length, TANK_GESTEN.length].every((n) => n > 8)).toBe(true);
  });
});
