// Z2 24.12 (ordre du Chef de 13:19) — le motif, les Tankbelege et les Nachweise : lus et préparés par le Prüfassistent. Données inventées, vraies fonctions.
import { describe, it, expect, vi } from "vitest";
import { lohnZeilenAus } from "../../../lohn/pruefassistent.js";
import { abschlussPruefung } from "../../../abschluss/logic.js";
import { monate, SD, abschlussWelt } from "./_lohn.js";
import { pruefAntwort, nachPerson, abschlussOffen, beispieleFuer, PRUEF_BEISPIELE } from "../pruefung.js";
import { grundVon, istUnterPlan, belegeFehlenBis, belegeImMonat } from "../quellen1224.js";
import { nachweiseVorbereiten, nachweiseErzeugen, NICHT_LESBAR } from "../../../lohn/nachweiseVorbereiten1224.js";

const M = monate(), HEUTE = "2026-12-27", jetzt = new Date("2026-12-27T12:00:00+01:00"), { offenIm } = abschlussWelt();
const zeilen = lohnZeilenAus({ res: M.res, statusMap: M.statusMap, sd: SD });
const basis = { zeilen, punkte: [], res: M.res, monat: "2026-12", sd: SD, heute: HEUTE, offen: offenIm("2026-12") };
const F = (q, w = {}) => pruefAntwort(q, { ...basis, ...w }), T = (a) => a.zeilen.map((z) => z.text);
const LEER = { korrekturen: [], durchfuehrung: { grundId: null, notiz: null }, praesenz: { grund: null }, abwesenheit: null };

describe("le motif d'une Ist-Zeit sous le plan", () => {
  it("chaque place du Zeitbefund parle ; le décompte en vigueur d'abord, un décompte repris se tait", () => {
    const dec = { id: "a", art: "abrechnung", kategorie: "schicht_vor_ort_geaendert", text: "Gleis früher frei", minuten: 360 };
    expect(grundVon({ ...LEER, korrekturen: [{ id: "n", kategorie: "tippfehler", text: "alt" }, dec] })).toEqual({ text: "Schicht vor Ort verlängert oder verkürzt: Gleis früher frei", wo: "Abrechnung" });
    expect(grundVon({ ...LEER, korrekturen: [{ ...dec, zurueckgenommen: true }] })).toBeNull();
    expect(grundVon({ ...LEER, korrekturen: [{ id: "n", kategorie: "sonstiges", text: "Regen" }] }).text).toBe("Sonstiges: Regen");
    expect(grundVon({ ...LEER, durchfuehrung: { grundId: "verspaetet_weg", notiz: "Zug" } }).wo).toBe("Durchführung");
    expect(grundVon({ ...LEER, praesenz: { grund: "Stau" } }).text).toBe("Stau");
    expect(grundVon({ ...LEER, abwesenheit: { art: "krank" } }).text).toBe("Krank gemeldet");
    expect(grundVon({ ...LEER, fahrt: { status: "vorort", grund: "Gleis frei" } }).text).toBe("Gleis frei");
    expect(grundVon(LEER)).toBeNull(); expect(grundVon(null)).toBeNull();
  });
  it("« ohne Grund » ne montre que celles sans motif ; la question simple montre le motif ; pas lu se dit", () => {
    const mit = () => ({ ...LEER, praesenz: { grund: "Stau" } }), ohne = () => LEER, zeile = "Adel Muster · 05.12.2026 · Hanau: 8 h geplant, 6 h Ist";
    expect(F("Wer hat Ist unter Plan ohne Grund?", { gruende: ohne })).toMatchObject({ titel: "1 Schicht liegt unter dem Plan, ohne Grund" }); expect(T(F("Wer hat Ist unter Plan ohne Grund?", { gruende: ohne }))).toEqual([zeile]);
    expect(F("Wer hat Ist unter Plan ohne Grund?", { gruende: mit })).toMatchObject({ titel: "Jede Schicht unter dem Plan hat einen Grund.", zeilen: [] });
    expect(T(F("Wer hat Ist unter Plan?", { gruende: mit }))).toEqual([`${zeile}. Grund: Stau`]); expect(T(F("Wer hat Ist unter Plan?", { gruende: ohne }))).toEqual([`${zeile}. Kein Grund eingetragen`]);
    expect(F("Wer hat Ist unter Plan ohne Grund?").hinweis).toMatch(/Gründe sind hier nicht gelesen/); expect(istUnterPlan({ res: M.res })[0].grund).toBeUndefined();
    expect(F("Hat Stefan Ist unter Plan?", { gruende: ohne }).titel).toBe("Keine Schicht liegt unter dem Plan.");
  });
});

describe("les Tankbelege manquants", () => {
  const a = (id, maId, name, datum, o = {}) => ({ id, maId, maName: name, schichtInfo: { datum, baustelle: "Hanau" }, createdAt: `${datum}T08:00:00Z`, transaktion: { betrag: 77, gesendetAm: `${datum}T08:00:00Z` }, beleg: { status: "fehlt" }, ...o });
  const anfragen = [a("1", "ma1", "Adel Muster", "2026-12-10"), a("2", "ma1", "Adel Muster", "2026-11-20"), a("3", "ma2", "Stefan Beispiel", "2026-12-12"), a("4", "ma3", "Ion Muster", "2026-12-13", { beleg: { status: "geprueft" } }), a("5", "ma4", "Malik Beispiel", "2026-12-30"), a("6", "ma4", "Malik Beispiel", "2026-12-05", { deletedAt: "x" })];
  const belege = belegeFehlenBis({ anfragen, monat: "2026-12", jetzt });
  it("la règle du Kraftstoff : ni geprüft, ni à venir, ni supprimé ; un mois d'avant est marqué ; pas lu = null", () => {
    expect(belege.map((b) => [b.id, b.frueher])).toEqual([["3", false], ["1", false], ["2", true]]); expect(belegeImMonat(belege)).toBe(2);
    expect(belegeFehlenBis({ anfragen, monat: "2026-11", jetzt }).map((b) => b.id)).toEqual(["2"]); expect(belegeFehlenBis({ anfragen: undefined, monat: "2026-12", jetzt })).toBeNull(); expect(belegeImMonat(null)).toBe(0);
  });
  it("nommés, avec la demande par personne ; aucun montant", () => {
    const r = F("Welche Belege fehlen?", { belege }); expect(r.titel).toBe("3 Tankbelege fehlen (2 Personen)"); expect(T(r)[0]).toBe("Stefan Beispiel · 12.12.2026 · Hanau, seit 15 Tagen"); expect(r.hinweis).toBe("Davon 1 aus früheren Monaten.");
    expect(r.bitte.personen.map((p) => [p.maId, p.schichten.length])).toEqual([["ma2", 1], ["ma1", 2]]); expect(JSON.stringify(r)).not.toMatch(/77|€/);
    expect(F("Fordere den Tankbeleg von Adel an", { belege }).titel).toBe("Adel Muster: 2 Tankbelege fehlen"); expect(F("Fehlt ein Beleg von Ion?", { belege })).toMatchObject({ titel: "Bei Ion Muster fehlt kein Tankbeleg.", bitte: null });
    expect(F("Welche Belege fehlen?", { belege: [] }).titel).toBe("Es fehlt kein Tankbeleg."); expect(F("Welche Belege fehlen?").titel).toBe("Die Tankbelege sind hier nicht gelesen.");
  });
  it("la clôture les compte : plus de « Tankbelege eingereicht ✓ » au-dessus d'un Beleg manquant", () => {
    const p = abschlussPruefung({ monat: "2026-12", offeneBelege: belegeImMonat(belege) }); expect(p.bereit).toBe(false); expect(abschlussOffen({ pruefung: p }).punkte).toEqual([expect.objectContaining({ typ: "belege", text: "2 Tankbelege fehlen", ziel: { view: "fuel" } })]);
  });
  it("deux personnes du même nom reçoivent chacune leurs Schichten", () => { expect(nachPerson([{ maId: "x", name: "Ion Muster", datum: "1" }, { maId: "y", name: "Ion Muster", datum: "2" }]).map((p) => [p.maId, p.schichten.length])).toEqual([["x", 1], ["y", 1]]); });
});

describe("rien d'inventé", () => {
  it("une personne inconnue n'a pas la réponse du mois entier", () => { expect(F("Was blockiert Zacharias?").titel).toBe("„Zacharias“ finde ich nicht in den Stammdaten. Schreib bitte den ganzen Namen."); expect(F("Was blockiert den Abschluss?").titel).toMatch(/blockiert/); expect(F("Was blockiert noch?").titel).toMatch(/blockiert/); });
  it("les exemples portent un nom et une Baustelle du mois, et chacun est compris", () => {
    const res = { rows: [{ name: "Bea Probe", maId: "b", rows: [{ baustelle: "Kassel Hbf", L: { netMin: 60 } }] }] }, sd = { mitarbeiter: [{ id: "b", name: "Bea Probe" }] }, l = beispieleFuer({ res, sd });
    expect(l).toContain("Was blockiert Bea?"); expect(l).toContain("Wie viele Überstunden hat das Team Kassel Hbf?"); expect(l.join()).not.toMatch(/Adel|Hanau/); expect(l).toHaveLength(PRUEF_BEISPIELE.length); for (const b of l) expect(pruefAntwort(b, { ...basis, res, sd }), b).toBeTruthy();
    expect(beispieleFuer({})).toHaveLength(PRUEF_BEISPIELE.length - 2);
  });
});
describe("les Nachweise", () => {
  it("la question ouvre la préparation ; Leistungsnachweise reste une autre chose", () => {
    expect(F("Bereite die Nachweise vor").dokument).toEqual({ art: "nachweise", maIds: [] }); expect(F("Erstelle den Nachweis von Adel").dokument.maIds).toEqual(["ma1"]); expect(F("Mach die Stundenzettel als PDF").dokument).toBeTruthy();
    expect(F("Bereite den Nachweis von Muster vor").auswahl).toEqual(["Adel Muster", "Ion Muster"]); expect(F("Bereite die Leistungsnachweise vor").dokument).toBeUndefined(); expect(F("Bereite den Abschluss vor").dokument).toBeUndefined();
  });
  const e = (id, name, tag) => ({ id, name, maId: id.slice(0, 3), date: new Date(2026, 11, tag, 12), monday: "2026-12-07", tag: tag - 7, von: "08:00", bis: "16:30", net: 480, baustelle: "Hanau", kunde: "Musterbahn", weekTag: "KW50-2026", block: 0, pi: 0, status: "", wirk: { zaehlt: true, faktor: 1 } });
  const einsaetze = [e("ma1-a", "Adel Muster", 8), e("ma2-a", "Stefan Beispiel", 9)], frei = { "2026-12|ma1": { status: "freigegeben" } };
  const o = { monat: "2026-12", sd: SD, einsaetze, regeln: { konfig: {}, statusMap: null }, rows: [{ maId: "ma1", name: "Adel Muster" }, { maId: "ma2", name: "Stefan Beispiel" }] };
  it("préparer ne fait rien sortir : seulement les personnes freigegeben, les autres sont nommées", async () => {
    const v = await nachweiseVorbereiten(o, { quellenLesen: async () => ({ unlesbar: [] }), freigabenLesen: async () => frei, fehler: () => null });
    expect(v.nichtFrei).toEqual(["Stefan Beispiel"]); expect([...v.blaetter.map((b) => b.ma.name), ...v.veraltet, ...v.ohneBlatt]).toEqual(["Adel Muster"]);
    expect(await nachweiseVorbereiten({ ...o, maIds: ["ma2"] }, { quellenLesen: async () => ({ unlesbar: [] }), freigabenLesen: async () => frei, fehler: () => null })).toEqual({ blaetter: [], veraltet: [], ohneBlatt: [], nichtFrei: ["Stefan Beispiel"] });
  });
  it("une source pas lue : aucune feuille, et on le dit", async () => {
    await expect(nachweiseVorbereiten(o, { quellenLesen: async () => ({ unlesbar: ["state:antraege"] }), freigabenLesen: async () => frei, fehler: () => null })).rejects.toThrow(NICHT_LESBAR);
    await expect(nachweiseVorbereiten(o, { quellenLesen: async () => ({ unlesbar: [] }), freigabenLesen: async () => ({}), fehler: () => ({ key: "state:lohnfreigabe" }) })).rejects.toThrow(NICHT_LESBAR);
  });
  it("après le Ja : un PDF, une nouvelle par personne ; une nouvelle perdue est nommée, le PDF échoué n'annonce rien", async () => {
    const pdf = vi.fn(async (ns, x) => x.dateiname || "alle.pdf"), melden = vi.fn(async (a) => { if (a.mitarbeiterId === "ma2") throw new Error("x"); }), blaetter = [{ ma: { id: "ma1", name: "Adel Muster" }, n: { a: 1 } }, { ma: { id: "ma2", name: "Stefan Beispiel" }, n: { b: 1 } }];
    expect(await nachweiseErzeugen({ monat: "2026-12", blaetter }, { pdf, melden })).toEqual({ datei: "alle.pdf", anzahl: 2, ohneNachricht: ["Stefan Beispiel"] }); expect(pdf).toHaveBeenCalledTimes(1); expect(melden).toHaveBeenCalledTimes(2);
    expect((await nachweiseErzeugen({ monat: "2026-12", blaetter: blaetter.slice(0, 1), auswahl: true }, { pdf, melden })).datei).toBe("Nachweis_Baustelle_2026-12_Adel_Muster.pdf");
    melden.mockClear(); await expect(nachweiseErzeugen({ monat: "2026-12", blaetter }, { pdf: async () => { throw new Error("kein Platz"); }, melden })).rejects.toThrow("kein Platz"); expect(melden).not.toHaveBeenCalled();
  });
});
