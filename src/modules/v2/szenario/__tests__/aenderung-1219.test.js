// V2 · C2-EQUIPE (lot 3, compte 2) — concept 7.7 : nouveau chantier, variante sans solution chiffrée, division de
// l'équipe seulement sur règle du projet, hypothèses de l'A/B et effet sur les contrats protégés ; clé concept:v2_equipe_1219.
import { describe, it, expect, afterEach } from "vitest";
import { aenderungBeziffern, annahmenAB } from "../aenderung.js";
import * as tor from "../equipe.js";
import * as szenarioTor from "../index.js";
import { termineAusFenster, neueBaustellePruefen, vergleichAB } from "../neueBaustelle.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { person } from "../../personal/__tests__/_welt.js";
import { welt09, OPTIONEN } from "./_welt09.js";

const Q = { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" };
const tag = (iso) => [termineAusFenster(iso, iso, "00:00", "24:00", { wochenende: true })[0]];
const welt = (verf) => ({ engagements: [], personal: { ressourcen: [{ ...person("X", ["SI"]), verfuegbar: verf.X }, { ...person("Y", ["SI"]), verfuegbar: verf.Y }], zuteilungen: [], quellen: Q } });
const vorlage = { engagementId: "N", baustelle: "N", posten: [{ funktion: "SI", anzahl: 2, pflicht: true }] };
const termine = termineAusFenster("2026-12-14", "2026-12-15", "06:00", "14:00");
afterEach(() => schalterLeserSetzen(null));

describe("concept 7.7 · clé AUS et même sortie qu'avant", () => {
  it("clé absente : les deux entrées rendent null ; « an » : calculées", () => {
    expect(tor.V2_EQUIPE_SCHALTER).toBe("concept:v2_equipe_1219");
    expect(tor.aenderungBeziffern(welt({}), vorlage, termine)).toBeNull();
    expect(tor.annahmenAB(welt09(), {}, {})).toBeNull();
    schalterLeserSetzen(() => ({ "concept:v2_equipe_1219": "an" }));
    expect(tor.aenderungBeziffern(welt({ X: tag("2026-12-14"), Y: tag("2026-12-15") }), vorlage, termine).spalten).toHaveLength(2);
  });
  it("neueBaustellePruefen et vergleichAB rendent la même sortie, le monde n'est pas modifié ; la porte scénario garde ses 21 entrées", () => {
    const w = welt({ X: tag("2026-12-14"), Y: tag("2026-12-15") });
    const gel = JSON.stringify(w);
    const vorher = JSON.stringify(neueBaustellePruefen(JSON.parse(gel), vorlage, termine));
    const abVorher = JSON.stringify(vergleichAB(welt09(), { name: "P1", plusRessourcen: OPTIONEN[0].plusRessourcen }, { name: "P2", plusRessourcen: OPTIONEN[1].plusRessourcen }));
    aenderungBeziffern(w, vorlage, termine);
    annahmenAB(welt09(), { name: "P1", plusRessourcen: OPTIONEN[0].plusRessourcen }, { name: "P2", plusRessourcen: OPTIONEN[1].plusRessourcen });
    expect(JSON.stringify(w)).toBe(gel);
    expect(JSON.stringify(neueBaustellePruefen(JSON.parse(gel), vorlage, termine))).toBe(vorher);
    expect(JSON.stringify(vergleichAB(welt09(), { name: "P1", plusRessourcen: OPTIONEN[0].plusRessourcen }, { name: "P2", plusRessourcen: OPTIONEN[1].plusRessourcen }))).toBe(abVorher);
    expect(Object.values(szenarioTor).filter((f) => typeof f === "function")).toHaveLength(22);   // 21 portes + termineAusFenster, inchangé
  });
});

describe("concept 7.7 · variante sans solution : modification précise et chiffrée", () => {
  it("R40 (X lundi, Y mardi) : un renfort SI pour lundi rend 16 Std. sur 16 sous réserve de sa Zusage ; aucune autre date possible", () => {
    const r = aenderungBeziffern(welt({ X: tag("2026-12-14"), Y: tag("2026-12-15") }), vorlage, termine);
    const mo = r.spalten[0];
    expect(mo.zustand).toBe("nicht_moeglich");
    expect(mo.vorschlag.verstaerkung).toMatchObject({ reicht: true, zustand: "zu_bestaetigen", funktionen: { SI: 1 },
      minutenVorher: { bereit: 0, bedingt: 0 }, minutenNachher: { bereit: 0, bedingt: 960 } });
    expect(mo.vorschlag.verstaerkung.text).toBe("Mit Verstärkung 1 × SI am 2026-12-14: 16 Std. von 16 Std. möglich (vorher 0 Std.), unter Bedingung: Zusage der Verstärkung fehlt. Geschützte Einsätze bleiben unverändert.");
    expect(mo.vorschlag.andererTermin).toMatchObject({ tag: null, text: "Kein anderer getesteter Termin ist möglich." });
    expect(r.moeglicheTermine).toEqual([]);
  });
  it("R41 (les deux lundi) : mardi sans solution → l'autre date est lundi, chiffrée ; lundi n'a besoin de rien", () => {
    const r = aenderungBeziffern(welt({ X: tag("2026-12-14"), Y: tag("2026-12-14") }), vorlage, termine);
    expect(r.spalten[0].vorschlag).toBeNull();
    const di = r.spalten[1];
    expect(di.vorschlag.verstaerkung.funktionen).toEqual({ SI: 2 });
    expect(di.vorschlag.andererTermin.tag).toBe("2026-12-14");
    expect(di.vorschlag.andererTermin.text).toBe("Anderer Termin: 2026-12-14 ist möglich (16 Std. bereit, 0 Std. unter Bedingungen, von 16 Std.).");
  });
  it("division de l'équipe : jamais proposée sans règle du projet ; dite seulement si `teilbar: true`", () => {
    const w = welt({ X: tag("2026-12-14"), Y: tag("2026-12-15") });
    expect(aenderungBeziffern(w, vorlage, termine).spalten[0].vorschlag.teilung).toBe("Teilung des Teams nicht vorgeschlagen: keine Projektregel erlaubt sie.");
    expect(aenderungBeziffern(w, { ...vorlage, teilbar: true }, termine).spalten.find((s) => s.vorschlag)?.vorschlag.teilung ?? "keine Spalte ohne Lösung").toMatch(/Projekt erlaubt|keine Spalte/);
  });
  it("séjour de deux jours indissociables : le renfort couvre les deux journées (continuité d'équipe)", () => {
    const w = welt({ X: tag("2026-12-14"), Y: tag("2026-12-14") });
    const r = aenderungBeziffern(w, { ...vorlage, tage: 2, uhr: { von: "06:00", bis: "14:00" } }, [termine[0]]);
    const v = r.spalten[0].vorschlag.verstaerkung;
    expect(v.funktionen).toEqual({ SI: 2 });
    expect(v.reicht).toBe(true);
    expect(v.minutenNachher).toEqual({ bereit: 960, bedingt: 960 });   // lundi X+Y prêts, mardi le renfort sous réserve
  });
});

describe("concept 7.7 · A/B : hypothèses modifiées et contrats protégés", () => {
  it("P1 (E-A) contre P2 (E-B) : chaque hypothèse est nommée ; l'effet sur A et B (protégés) est dit", () => {
    const [ea, eb] = OPTIONEN;
    const r = annahmenAB(welt09(), { name: "P1", plusRessourcen: ea.plusRessourcen }, { name: "P2", plusRessourcen: eb.plusRessourcen });
    expect(r.annahmen.a).toHaveLength(ea.plusRessourcen.length);
    expect(r.annahmen.a[0]).toMatch(/^\+ Person /);
    expect(r.annahmen.b[0]).toMatch(/^\+ Person /);
    const ids = r.geschuetzt.map((g) => g.engagementId);
    expect(ids.length).toBeGreaterThan(0);
    for (const g of r.geschuetzt) expect(Object.keys(g).sort()).toEqual(["a", "b", "basis", "engagementId"]);
    expect(r.text).toMatch(/^P1: \+ Person .*\. P2: \+ Person /);
    expect(r.text).toMatch(/Geschützte Einsätze/);
    expect(r.schreibt).toBe(false);
  });
  it("une personne retirée et un engagement retiré sont dits comme hypothèses ; aucune hypothèse : dit aussi", () => {
    const r = annahmenAB(welt09(), { name: "ohne S1", ohneRessourcen: ["S1"] }, { name: "Basis" });
    expect(r.annahmen.a).toEqual(["− Person S1 fällt weg"]);
    expect(r.annahmen.b).toEqual([]);
    expect(r.text).toMatch(/Basis: keine Annahme geändert/);
  });
});
