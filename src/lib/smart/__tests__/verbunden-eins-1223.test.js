// S4-VERBUNDEN · 23.12.2026 — le calcul du volet neuf (lib/smart/verbundenEins.js), sur des données inventées.
import { describe, it, expect } from "vitest";
import { verbundenEins, quellenFuer, EINS_ARTEN, planEinsaetze, tagWort } from "../verbundenEins.js";

const JETZT = "2026-12-23";
// Le plan de la maison : les personnes vivent dans `pers[].perDay[d]`, l'horaire et le `sid` dans `days[d]`.
const zelle = { gemeldet: "", funktion: "Sipo" };
const TAGE = Array.from({ length: 7 }, (_, d) => (d === 2 ? { sid: "s1", uhrzeit: "22:00-06:00", status: "Geplant" } : d === 3 ? { sid: "s2", uhrzeit: "08:00-16:00", status: "Geplant", zusatz: { einweisung: { pflicht: true, status: "geplant" } } } : {}));
const person = (name, tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { ...zelle, gemeldet: name } : {})) });
const WEEKS = [{ tag: "KW52", monday: new Date(2026, 11, 21, 12), blocks: [{ titles: ["", "", "Musterbau Nord", "Musterbau Nord", "", "", ""], days: TAGE, pers: [person("Anna Muster", [2, 3]), person("Ben Probe", [3])] }] }];
const SD = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Ben Probe" }], baustellen: [] };
const TYPEN = [{ id: "t1", name: "G25", pflicht: true }];
const VOLL = { jetzt: JETZT, weeks: WEEKS, stammdaten: SD, dokumentTypen: TYPEN,
  maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-23", pruefung: { status: "geprueft" } }], maFunktionen: {},
  lnState: {}, zeitbefunde: {}, unterkuenfte: [], fahrgemeinschaften: [{ id: "f1", datum: "2026-12-24", baustelle: "Musterbau Nord", status: "Bestätigt", fahrer: { name: "Ben Probe" }, mitfahrer: [{ name: "Anna Muster" }], fahrzeugId: "fz1", kennzeichen: "XX-AB 1" }],
  fahrzeuge: [{ id: "fz1", kennzeichen: "XX-AB 1", tuevBis: "2026-12-01" }], fzZuordnungen: [], fzProtokolle: [], fzEreignisse: [], fzKosten: [],
  antraege: [{ id: "a1", typ: "urlaub", name: "Anna Muster", status: "eingereicht", von: "2026-12-28" }], ketten: [], nichtkonformitaeten: [], lehren: [], unterweisungen: [], varianten: [], materialVerlauf: [], auditProben: [], conf: {}, conf2: {} };
const alles = () => true;
const g = (r, id) => r.gruppen.find((x) => x.id === id);
const OBJ = { person: { art: "person", name: "Anna Muster" }, baustelle: { art: "baustelle", name: "Musterbau Nord" }, schicht: { art: "schicht", sid: "s2" }, ln: { art: "ln", baustelle: "Musterbau Nord", weekTag: "KW52" },
  fahrzeug: { art: "fahrzeug", id: "fz1" }, monat: { art: "monat", monat: "2026-12" }, dossier: { art: "dossier", id: "x" }, dokument: { art: "dokument", id: "d1" },
  haus: { art: "haus", id: "u1" }, fahrt: { art: "fahrt", datum: "2026-12-24", baustelle: "Musterbau Nord", fahrzeugId: "fz1", leute: ["Ben Probe", "Cem Fremd"] }, projekt: { art: "projekt", id: "p1" }, artikel: { art: "artikel", id: "a1", name: "Warnleuchte" } };
const VIER = { ...VOLL, unterkuenfte: [{ id: "u1", name: "Haus Probe", baustelle: "Musterbau Nord", belegungen: [{ id: "b1", name: "Anna Muster", von: "2026-12-01", bis: "2026-12-30", bett: "B1" }, { id: "b2", name: "Cem Fremd", von: "2026-12-01", bis: "" }, { id: "b3", name: "Ben Probe", von: "2026-12-28", bis: "" }] }],
  projekte: [{ id: "p1", titel: "Probeprojekt", baustellen: ["Musterbau Nord"] }],
  materialVerlauf: [{ tag: "KW52", bi: 0, dtag: 1, baustelle: "Musterbau Nord", name: "Warnleuchte", artikelId: "a1", menge: "4", einheit: "Stück", status: "auf Baustelle", dateIso: "2026-12-22" }, { tag: "KW52", bi: 0, dtag: 3, baustelle: "Musterbau Süd", name: "Warnleuchte", artikelId: "a1", menge: 2, einheit: "Stück", status: "geplant", dateIso: "2026-12-24" }, { tag: "KW52", bi: 0, dtag: 3, baustelle: "Musterbau Süd", name: "Kegel", artikelId: "a2", menge: 9, status: "auf Baustelle", dateIso: "2026-12-24" }] };

describe("les douze objets", () => {
  it("ils sont tous là, et chacun nomme ses sources", () => {
    expect([...EINS_ARTEN].sort()).toEqual(Object.keys(OBJ).sort());
    for (const a of EINS_ARTEN) expect([a, quellenFuer(a).length > (a === "artikel" ? 0 : 1)]).toEqual([a, true]);   // un article ne lit que le matériel du plan
  });
  it("un monde vide : aucun groupe ne se dit « vide », tout est « pas lu »", () => {
    for (const o of Object.values(OBJ)) for (const x of verbundenEins(o, {}, { profil: "master", darf: alles }).gruppen)
      if (x.id !== "lohn" && x.id !== "marge") expect([o.art, x.id, x.stand]).toEqual([o.art, x.id, "fehlt"]);
  });
  it("un objet illisible ne rend aucun groupe", () => { expect(verbundenEins({ art: "person" }, VOLL).gruppen).toEqual([]); });
  it("aucun groupe ne casse sur un monde complet", () => {
    for (const o of Object.values(OBJ)) { const r = verbundenEins(o, VIER, { profil: "master", darf: alles }); for (const x of r.gruppen) for (const e of x.eintraege) { expect(typeof e.text).toBe("string"); expect(e.text).not.toMatch(/undefined|Muster/); } }
  });
});

describe("la personne et la Schicht", () => {
  it("chaque Schicht mène à SON Kasten", () => {
    expect(planEinsaetze(WEEKS).length).toBe(3);
    const s = g(verbundenEins(OBJ.person, VOLL, { darf: alles }), "schichten");
    expect(s.eintraege.map((e) => [e.haupt, e.wann, e.ziel])).toEqual([["Musterbau Nord", "2026-12-23", { view: "plan", weekTag: "KW52", bi: 0 }], ["Musterbau Nord", "2026-12-24", { view: "plan", weekTag: "KW52", bi: 0 }]]);
  });
  it("le repos après une nuit trop courte se voit des DEUX côtés", () => {
    const nach = g(verbundenEins({ art: "schicht", sid: "s1" }, VOLL, { darf: alles }), "ruhe").eintraege;
    const vor = g(verbundenEins(OBJ.schicht, VOLL, { darf: alles }), "ruhe").eintraege.filter((e) => e.haupt === "Anna Muster");
    expect(nach[0]).toMatchObject({ text: "Ruhezeit danach zu kurz", neben: ["2:00 h"], ton: "rot" });
    expect(vor[0]).toMatchObject({ text: "Ruhezeit davor zu kurz", neben: ["2:00 h"], ton: "rot" });
  });
  it("Nachweise : jugés au jour de la Schicht, pas à aujourd'hui", () => {
    expect(g(verbundenEins({ art: "schicht", sid: "s1" }, VOLL, { darf: alles }), "nachweise").eintraege[0].ton).toBe("ok");
    const s2 = g(verbundenEins(OBJ.schicht, VOLL, { darf: alles }), "nachweise").eintraege;
    expect(s2.find((e) => e.haupt === "Anna Muster")).toMatchObject({ text: "dann abgelaufen", ton: "rot" });   // MA-1 : valable aujourd’hui, le dernier jour ; plus à la Schicht
    expect(s2.find((e) => e.haupt === "Ben Probe")).toMatchObject({ text: "keine Sperre", ton: "ok" });   // la règle de la maison : une pièce absente ne sperrt que si elle le dit
  });
  it("la demande porte sa clé d'arrivée", () => { expect(g(verbundenEins(OBJ.person, VOLL, { darf: alles }), "antraege").eintraege[0].ziel).toEqual({ view: "abwesenheiten", such: "abw:urlaub:a1" }); });
});

describe("Baustelle, Fahrzeug, Dokument, Monat", () => {
  it("Einweisung et Fahrt du chantier", () => {
    const r = verbundenEins(OBJ.baustelle, VOLL, { darf: alles });
    expect(g(r, "einweisung").eintraege).toEqual([expect.objectContaining({ text: "noch offen", wann: "2026-12-24", ton: "rot" })]);
    expect(g(r, "fahrt").eintraege[0]).toMatchObject({ haupt: "Musterbau Nord", wann: "2026-12-24", zahl: 2 });
  });
  it("Audit-Probe : trouvée par le NOM quand l'identifiant est un numéro (elle ne l'était jamais)", () => {
    const w = { ...VOLL, auditProben: [{ ziel_id: "A-77", bezeichnung: "Musterbau Nord", score: 80, luecken: 2, gemessen_am: "2026-12-20T08:00:00Z" }] };
    expect(g(verbundenEins(OBJ.baustelle, w, { darf: alles }), "audit").eintraege.map((e) => [e.text, e.zahl])).toEqual([["Prozent gedeckt", 80], ["Lücken", 2]]);
  });
  it("Fahrzeug : sa Fahrgemeinschaft ; Dokument : les Schichten qui tombent après sa fin", () => {
    expect(g(verbundenEins(OBJ.fahrzeug, VOLL, { darf: alles }), "fahrt").eintraege[0].ziel).toEqual({ view: "fahrgemeinschaft" });
    expect(g(verbundenEins(OBJ.dokument, VOLL, { darf: alles }), "gebraucht").eintraege.map((e) => [e.wann, e.text])).toEqual([["2026-12-23", "gültig an diesem Tag"], ["2026-12-24", "dann abgelaufen"]]);
  });
  it("Monat : ce qui sperre, tiré de la vérification de l'écran", () => {
    const r = verbundenEins(OBJ.monat, { ...VOLL, abschluss: { status: "offen" }, pruefung: { punkte: [{ id: "belege", label: "x", offen: 3 }, { id: "ln", label: "y", offen: 0 }] } }, { darf: alles });
    expect(g(r, "abschluss").eintraege.map((e) => [e.text, e.zahl])).toEqual([["Der Monat ist offen", null], ["Tankbelege fehlen", 3]]);
  });
});

describe("Unterkunft, Fahrt, Projekt, Artikel (24.12.)", () => {
  const v = (o, w = VIER) => verbundenEins(o, w, { profil: "master", darf: alles }), kurz = (r, id) => g(r, id).eintraege.map((e) => [e.text, e.haupt, e.wann, e.zahl]);
  it("Unterkunft : qui y habite, qui arrive, qui part, qui n'a pas de Schicht ; jamais au-delà du plan lu", () => {
    const r = v(OBJ.haus);
    expect(kurz(r, "bewohner")).toEqual([["wohnt hier", "Anna Muster", "", null], ["wohnt hier", "Cem Fremd", "", null], ["zieht ein", "Ben Probe", "2026-12-28", null]]);
    expect(kurz(r, "auszug")).toEqual([["zieht aus", "Anna Muster", "2026-12-30", null]]); expect(kurz(r, "schichten").map((x) => x[1])).toEqual(["Anna Muster", "Anna Muster"]);
    expect(kurz(r, "ohne")).toEqual([["nicht eingeplant bis", "Cem Fremd", "2026-12-27", null]]);   // le plan lu s'arrête à ce dimanche
    expect(g(r, "baustelle").eintraege[0].ziel).toEqual({ akte: "KW52|0" }); expect(g(v(OBJ.haus, { ...VIER, jetzt: "2027-03-01" }), "ohne").stand).toBe("fehlt");
  });
  it("Fahrt : chacun est-il prévu ce jour-là, sur ce chantier ; un jour hors du plan lu n'accuse personne ; TÜV au jour de la Fahrt", () => {
    const r = v(OBJ.fahrt); expect(g(r, "leute").eintraege.map((e) => [e.haupt, e.text, e.ton])).toEqual([["Ben Probe", "eingeplant", "ok"], ["Cem Fremd", "an diesem Tag nicht eingeplant", "rot"]]);
    expect(kurz(r, "schicht")).toEqual([["eingeplant", "Musterbau Nord", "2026-12-24", 2]]); expect(kurz(r, "fahrzeug")).toEqual([["TÜV dann abgelaufen", "XX-AB 1", "2026-12-01", null]]);
    expect(g(v({ ...OBJ.fahrt, datum: "2027-01-20" }), "leute").stand).toBe("fehlt"); expect(kurz(r, "unterkunft")[0][1]).toBe("Haus Probe");
  });
  it("Projekt : ses Schichten, ses personnes, ses Baustellen ; un projet introuvable n'est pas « vide »", () => {
    const r = v(OBJ.projekt); expect(kurz(r, "schichten").map((x) => [x[2], x[3]])).toEqual([["2026-12-23", 1], ["2026-12-24", 2]]); expect(kurz(r, "personen")).toEqual([["Tage geplant", "Anna Muster", "", 2], ["Tage geplant", "Ben Probe", "", 1]]);
    expect(g(r, "baustellen").eintraege.map((e) => e.ziel)).toEqual([{ akte: "KW52|0" }]); expect(g(v({ art: "projekt", id: "weg" }), "schichten").stand).toBe("fehlt");
  });
  it("Artikel : où il est, où il va, le Kasten au clic", () => {
    const r = v(OBJ.artikel); expect(kurz(r, "draussen")).toEqual([["draußen", "Musterbau Nord", "2026-12-22", 4]]); expect(kurz(r, "geplant")).toEqual([["eingeplant", "Musterbau Süd", "2026-12-24", 2]]);
    expect(g(r, "geplant").eintraege[0].ziel).toEqual({ view: "plan", weekTag: "KW52", bi: 0 });
  });
});

describe("les droits", () => {
  it("sans l'écran de la paie, aucun lien Lohn ; avec, un lien et aucun montant", () => {
    expect(g(verbundenEins(OBJ.person, VOLL, { darf: (v) => v !== "lohnauto" }), "lohn")).toBeUndefined();
    expect(g(verbundenEins(OBJ.person, VOLL, { darf: alles }), "lohn").eintraege).toEqual([expect.objectContaining({ zahl: null, neben: [], ziel: { view: "lohnauto", tab: "monat" } })]);
  });
  it("un écran fermé : la ligne reste, le bouton part", () => { expect(g(verbundenEins(OBJ.person, VOLL, { darf: (v) => v !== "plan" }), "schichten").eintraege[0].ziel).toBeNull(); });
  it("une source interdite se dit « gesperrt », en route « laedt », sinon « fehlt »", () => {
    const { ketten, ...w } = VOLL; void ketten;
    expect(g(verbundenEins(OBJ.person, w, { darf: alles, gesperrt: ["ketten"] }), "ketten").stand).toBe("gesperrt");
    expect(g(verbundenEins(OBJ.person, w, { darf: alles, laedt: ["ketten"] }), "ketten").stand).toBe("laedt");
    expect(g(verbundenEins(OBJ.person, w, { darf: alles }), "ketten").stand).toBe("fehlt");
  });
});

it("la date se lit TT.MM.JJJJ, avec son jour", () => { expect(tagWort("2026-12-23")).toBe("Mi 23.12.2026"); expect(tagWort("x")).toBe(""); });
describe("le Dossier", () => {
  const dossier = { gelesen: true, kopf: { sid: "s2", person: "Anna Muster" }, folgen: { gelesen: true, gruppen: [{ eintraege: [{ text: "LN fehlt", baustelle: "Musterbau Nord", person: "", anzahl: 1, schwere: "rot", ziel: { view: "ln" } }] }] },
    kette: { gelesen: true, schritte: [{ code: "ersatz", stand: "offen", zugewiesen: "einsatzleiter" }] }, beteiligte: { profile: [{ label: "Einsatzleitung" }] }, abschluss: { bedingung: "Der Nachweis liegt vor.", geschlossen: false } };
  it("folgen, chaîne, participants, et ce qui le ferme", () => {
    const r = verbundenEins(OBJ.dossier, { ...VOLL, dossier }, { profil: "chefin", darf: alles });
    expect(g(r, "folgen").eintraege[0]).toMatchObject({ text: "LN fehlt", haupt: "Musterbau Nord", ton: "rot", ziel: { view: "ln" } });
    expect(g(r, "kette").eintraege).toHaveLength(1); expect(g(r, "beteiligte").eintraege[0].haupt).toBe("Einsatzleitung");
    expect(g(r, "ende").eintraege[0].text).toBe("Der Nachweis liegt vor.");
  });
});
it("une tâche de toute la maison n'est pas reliée à une personne", () => {
  for (const o of [OBJ.person, OBJ.baustelle]) expect(g(verbundenEins(o, { ...VOLL, file: true, lnFehlt: 16 }, { profil: "master", darf: alles }), "aufgaben").stand).toBe("leer");
});
it("la mémoire : un groupe ne se recalcule que si une de ses sources a changé", () => {
  const merke = new Map(), opt = { profil: "master", darf: alles, merke };
  const a = verbundenEins(OBJ.person, VOLL, opt), b = verbundenEins(OBJ.person, { ...VOLL, ketten: [{ id: "k", kette: "x", stand: "offen", kontext: { abwesender: "Anna Muster" } }] }, opt);
  expect(g(b, "schichten")).toBe(g(a, "schichten")); expect(g(a, "ketten").stand).toBe("leer"); expect(g(b, "ketten").stand).toBe("voll");
});
