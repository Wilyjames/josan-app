// ============================================================
//  HF 19.11 · planung:bestaetigte_schicht_schutz_1119 — banc de LOGIQUE PURE.
//  Constat (prod KW47) : des Schichten confirmées (conf2 st = « bestaetigt ») réattribuées à la main
//  dans le plan, sans question à l'Einsatzleitung et sans un mot au Mitarbeiter.
//  Rouge sur 1dedacd2e7 (le module n'existe pas), vert avec le correctif.
//  DONNÉES INVENTÉES (noms, ids, Baustellen).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  SCHICHT_SCHUTZ_SCHALTER, schichtSchutzAn, schichtSchutzSetzen,
  eintragDerSchicht, bestaetigteVerlierer, schichtOrt, schutzFrage, entzugMeldung, schutzTor,
  wocheNahe, entzogeneSchichten, entzugZeile,
} from "../bestaetigteSchichtSchutz.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";

const TAG = "16.11-22.11.26";
const SNAP = { d: "2026-11-18", u: "07:00-15:00", b: "BST-TEST-NORD", t: "", f: "200 HELFER" };
const zelle = (gemeldet, maId, x = {}) => ({ gemeldet, maId, abgerechnet: "", abMaId: "", funktion: "200 HELFER", ...x });
const woche = (pers) => ({ tag: TAG, monday: "2026-11-16", blocks: [
  { titles: ["", "", "BST-TEST-NORD", "", "", "", ""], days: [{}, {}, { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}],
    pers: pers.map((pd) => ({ perDay: [{}, {}, pd, {}, {}, {}, {}] })) },
  { titles: ["", "", "BST-TEST-SUED", "", "", "", ""], days: [{}, {}, { uhrzeit: "06:00-14:00" }, {}, {}, {}, {}],
    pers: [{ perDay: [{}, {}, zelle("Testo Drei", "t-ma-3"), {}, {}, {}, {}] }] },
] });
const conf2 = (st = "bestaetigt", sk = "b0:t2:p0", name = "testa eins") => ({
  [`${TAG}_${name}`]: { ts: "2026-11-15T10:00:00Z", schichten: { [sk]: { st, ts: "2026-11-15T10:00:00Z", v: "x", snap: SNAP, quelle: "app" } } },
});
const HEUTE = new Date(2026, 10, 19, 12, 0);   // jeudi de la KW47

afterEach(() => { schichtSchutzSetzen(null); schalterLeserSetzen(null); });

describe("la clé", () => {
  it("AUS par défaut, illisible, autre valeur ; AN seulement sur « an »", () => {
    expect(SCHICHT_SCHUTZ_SCHALTER).toBe("planung:bestaetigte_schicht_schutz_1119");
    expect(schichtSchutzAn()).toBe(false);
    schalterLeserSetzen(() => ({ [SCHICHT_SCHUTZ_SCHALTER]: "ein" })); expect(schichtSchutzAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(schichtSchutzAn()).toBe(false);
    schalterLeserSetzen(() => ({ [SCHICHT_SCHUTZ_SCHALTER]: "an" })); expect(schichtSchutzAn()).toBe(true);
  });
});

describe("qui a confirmé la case", () => {
  it("lit conf2 par le nom (format de la prod), puis le maId (A22), et la clé serveur b:t", () => {
    const p = { name: "Testa Eins", maId: "t-ma-1" };
    expect(eintragDerSchicht(conf2(), TAG, p, 0, 2, 0).st).toBe("bestaetigt");
    expect(eintragDerSchicht({ [`${TAG}_t-ma-1`]: conf2()[`${TAG}_testa eins`] }, TAG, p, 0, 2, 0).st).toBe("bestaetigt");
    expect(eintragDerSchicht(conf2("bestaetigt", "b0:t2:p0", "Testa Eins "), TAG, p, 0, 2, 0).st).toBe("bestaetigt");   // clé d avant n°323
    expect(eintragDerSchicht(conf2("bestaetigt", "b0:t2"), TAG, p, 0, 2, 0).st).toBe("bestaetigt");
    expect(eintragDerSchicht(conf2(), TAG, p, 0, 3, 0)).toBe(null);
    expect(eintragDerSchicht(conf2(), TAG, { name: "Testo Zwei" }, 0, 2, 0)).toBe(null);
    expect(eintragDerSchicht(null, TAG, p, 0, 2, 0)).toBe(null);
  });
  it("seul « bestaetigt » protège (abgelehnt, pendeln, rien : pas de question)", () => {
    const entfallen = [{ name: "Testa Eins", maId: "t-ma-1" }];
    const arg = { entfallen, weekTag: TAG, bi: 0, d: 2, pi: 0 };
    expect(bestaetigteVerlierer({ ...arg, conf2: conf2() }).map((v) => v.name)).toEqual(["Testa Eins"]);
    for (const st of ["abgelehnt", "pendeln", "offen"]) expect(bestaetigteVerlierer({ ...arg, conf2: conf2(st) })).toEqual([]);
    expect(bestaetigteVerlierer({ ...arg, conf2: {} })).toEqual([]);
    expect(bestaetigteVerlierer({ ...arg, entfallen: [], conf2: conf2() })).toEqual([]);
  });
});

describe("les mots", () => {
  const ort = schichtOrt({ week: woche([zelle("Testa Eins", "t-ma-1")]), bi: 0, d: 2, eintrag: { snap: SNAP } });
  it("le lieu et l'heure CONFIRMÉS (snap), repli sur le plan", () => {
    expect(ort).toMatchObject({ tag: 2, tagWort: "Mittwoch", datum: "2026-11-18", datumKurz: "18.11.", uhrzeit: "07:00-15:00", baustelle: "BST-TEST-NORD" });
    const ohne = schichtOrt({ week: woche([]), bi: 1, d: 2, eintrag: null });
    expect(ohne).toMatchObject({ uhrzeit: "06:00-14:00", baustelle: "BST-TEST-SUED", datumKurz: "18.11." });
  });
  it("la question à l'Einsatzleitung", () => {
    const f = schutzFrage([{ name: "Testa Eins" }], ort);
    expect(f.text).toBe("Testa Eins hat diese Schicht bestätigt. Trotzdem ändern? Die Person wird benachrichtigt.");
    expect(f.details).toBe("Mittwoch 18.11. · 07:00-15:00 · BST-TEST-NORD");
    expect(f).toMatchObject({ titel: "Bestätigte Schicht ändern?", okLabel: "Trotzdem ändern", gefahr: true });
    expect(schutzFrage([{ name: "A" }, { name: "B" }], ort).text).toContain("A, B haben diese Schicht bestätigt.");
  });
  it("la cloche : même typ / priorité / ziel que « Aus Schicht entfernt », texte avec jour, heure, Baustelle", () => {
    const m = entzugMeldung({ maId: "t-ma-1", ort, wi: 3, weekTag: TAG, bi: 0, grund: "" });
    expect(m).toEqual({ an: "ma:t-ma-1", typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Bestätigte Schicht geändert",
      text: "Mittwoch 18.11. · 07:00-15:00 · BST-TEST-NORD — Deine bestätigte Schicht wurde dir abgenommen / geändert. Du bist dafür nicht mehr eingeplant.",
      ziel: { tab: "plan", wi: 3, weekTag: TAG, block: 0, tag: 2 } });
    expect(entzugMeldung({ maId: "t-ma-1", ort, wi: 3, weekTag: TAG, bi: 0, grund: "Empfänger der Schicht geändert" }).text).toMatch(/ — Empfänger der Schicht geändert$/);
  });
});

describe("le portier", () => {
  const week = woche([zelle("Testa Eins", "t-ma-1")]);
  const basis = { conf2: conf2(), week, bi: 0, pi: 0, d: 2, entfallen: [{ name: "Testa Eins", maId: "t-ma-1" }] };
  it("AUS : laisse passer, ne demande rien", () => {
    const frage = vi.fn(); const weiter = vi.fn();
    expect(schutzTor({ ...basis, durch: { current: false }, frage, weiter })).toBe(false);
    expect(frage).not.toHaveBeenCalled(); expect(weiter).not.toHaveBeenCalled();
  });
  it("AN, Abbrechen : la main est prise, rien n'est rejoué", async () => {
    schichtSchutzSetzen(true);
    const frage = vi.fn(() => Promise.resolve(false)); const weiter = vi.fn();
    expect(schutzTor({ ...basis, durch: { current: false }, frage, weiter })).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(frage).toHaveBeenCalledTimes(1); expect(weiter).not.toHaveBeenCalled();
  });
  it("AN, Trotzdem ändern : rejoué une fois, avec le passage ouvert pendant l'appel seulement", async () => {
    schichtSchutzSetzen(true);
    const durch = { current: false }; const vu = [];
    const weiter = vi.fn(() => vu.push(durch.current));
    expect(schutzTor({ ...basis, durch, frage: () => Promise.resolve(true), weiter })).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(vu).toEqual([true]); expect(durch.current).toBe(false);
    expect(schutzTor({ ...basis, durch: { current: true }, frage: vi.fn(), weiter })).toBe(false);   // second passage
  });
  it("AN, personne de confirmé : laisse passer", () => {
    schichtSchutzSetzen(true);
    const frage = vi.fn();
    expect(schutzTor({ ...basis, conf2: conf2("abgelehnt"), durch: { current: false }, frage, weiter: vi.fn() })).toBe(false);
    expect(schutzTor({ ...basis, entfallen: [], durch: { current: false }, frage, weiter: vi.fn() })).toBe(false);
    expect(frage).not.toHaveBeenCalled();
  });
});

describe("côté Mitarbeiter", () => {
  it("semaine en cours et suivante seulement", () => {
    expect(wocheNahe({ monday: "2026-11-16" }, HEUTE)).toBe(true);
    expect(wocheNahe({ monday: "2026-11-23" }, HEUTE)).toBe(true);
    expect(wocheNahe({ monday: "2026-11-09" }, HEUTE)).toBe(false);
    expect(wocheNahe({ monday: "2026-11-30" }, HEUTE)).toBe(false);
    expect(wocheNahe({ monday: "2026-11-16" }, new Date(2026, 10, 22, 23, 0))).toBe(true);   // dimanche soir
  });
  it("confirmée puis donnée à un autre → une ligne ; encore à lui → rien", () => {
    const weg = woche([zelle("Testo Zwei", "t-ma-2")]);
    const l = entzogeneSchichten({ week: weg, conf2: conf2(), name: "Testa Eins", maId: "t-ma-1", heute: HEUTE });
    expect(l).toHaveLength(1);
    expect(entzugZeile(l[0])).toBe("Schicht am Mittwoch 18.11. geändert – nicht mehr für dich eingeplant");
    expect(l[0]).toMatchObject({ uhrzeit: "07:00-15:00", baustelle: "BST-TEST-NORD" });
    // toujours à lui (même case, autre ligne du même Kasten, ou Kasten renuméroté de la même Baustelle)
    expect(entzogeneSchichten({ week: woche([zelle("Testa Eins", "t-ma-1")]), conf2: conf2(), name: "Testa Eins", maId: "t-ma-1", heute: HEUTE })).toEqual([]);
    expect(entzogeneSchichten({ week: woche([zelle("Testo Zwei", "t-ma-2"), zelle("Testa Eins", "t-ma-1")]), conf2: conf2(), name: "Testa Eins", heute: HEUTE })).toEqual([]);
    const umgestellt = woche([]); umgestellt.blocks.reverse(); umgestellt.blocks[1].pers = [{ perDay: [{}, {}, zelle("Testa Eins", "t-ma-1"), {}, {}, {}, {}] }];
    expect(entzogeneSchichten({ week: umgestellt, conf2: conf2(), name: "Testa Eins", heute: HEUTE })).toEqual([]);
    // abgerechnet als : la personne effective compte
    expect(entzogeneSchichten({ week: woche([zelle("Testa Eins", "t-ma-1", { abgerechnet: "Testo Zwei", abMaId: "t-ma-2" })]), conf2: conf2(), name: "Testa Eins", maId: "t-ma-1", heute: HEUTE })).toHaveLength(1);
  });
  it("refusée, autre semaine, conf2 vide : rien", () => {
    const weg = woche([zelle("Testo Zwei", "t-ma-2")]);
    expect(entzogeneSchichten({ week: weg, conf2: conf2("abgelehnt"), name: "Testa Eins", heute: HEUTE })).toEqual([]);
    expect(entzogeneSchichten({ week: weg, conf2: conf2(), name: "Testa Eins", heute: new Date(2026, 11, 10) })).toEqual([]);
    expect(entzogeneSchichten({ week: weg, conf2: {}, name: "Testa Eins", heute: HEUTE })).toEqual([]);
    expect(entzogeneSchichten({ week: weg, conf2: null, name: "Testa Eins", heute: HEUTE })).toEqual([]);
  });
});

describe("23.12.2026 — retenue n'est pas retirée", () => {
  const heute = HEUTE;
  it("la personne est encore dans le plan, sa case n'est pas partie : « zurückgehalten », jamais « nicht mehr eingeplant »", async () => {
    const { weltFuerMa } = await import("../../../modules/einsatzsteuerung/planSenden.js");
    const w = woche([zelle("Testa Eins", "t-ma-1")]);
    const sicht = weltFuerMa({ weeks: [w] }, "Testa Eins", {}, "2026-11-16", "t-ma-1").weeks[0];
    expect(sicht.blocks[0].pers[0].perDay[2]).toEqual({});
    const l = entzogeneSchichten({ week: sicht, conf2: conf2(), name: "Testa Eins", maId: "t-ma-1", heute });
    expect(l).toHaveLength(1);
    expect(entzugZeile(l[0])).toContain("Schicht am Mittwoch 18.11.: zurzeit zurückgehalten – du stehst weiter im Plan.");
    expect(entzugZeile(l[0])).not.toContain("nicht mehr");
  });
  it("vraiment retirée : la phrase d'hier", async () => {
    const { weltFuerMa } = await import("../../../modules/einsatzsteuerung/planSenden.js");
    const sicht = weltFuerMa({ weeks: [woche([zelle("Testo Zwei", "t-ma-2")])] }, "Testa Eins", {}, "2026-11-16", "t-ma-1").weeks[0];
    const l = entzogeneSchichten({ week: sicht, conf2: conf2(), name: "Testa Eins", maId: "t-ma-1", heute });
    expect(entzugZeile(l[0])).toContain("nicht mehr für dich eingeplant");
  });
});
