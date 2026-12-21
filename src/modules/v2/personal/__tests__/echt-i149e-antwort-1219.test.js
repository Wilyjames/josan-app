// ============================================================
//  I149e (C1, BILAN-GETESTET) — concept 7.4 (éviter les faux résultats favorables) et 7.2 (part « réponse » :
//  clé concept:v2_antwort_1219) sur les DONNÉES RÉELLES (clé concept:v2_echte_daten_1217 AN).
//  Chaîne : relais anschluss/appStand.js (`appStandMelden`, `appStandTeilMelden`) → lecteur réel
//  personal/lesen/quellen.js `personalEingabeAusApp` → portes `antwortPruefen` (antwortTor.js) et `personalLage`
//  (index.js, clé concept:v2_personal_1216). Clés de 7.4 posées AN : personal_1216, resilienz_1216, ressourcen_1216.
//  Données « réelles » simulées dans le relais : KW52, mardi 22.12., chantier Q3 05:30–15:00, équipe indivisible
//  100 + 200 (19 Std.) ; ma-5831 (KT1) a déclaré « ja », ma-5832 (KT2) n'a pas répondu. Kopie : le monde fictif du
//  banc antwort-wirkung (X, Y, A, nuit du 14.12., 16 Std.). Absence : seulement l'existence d'une demande, aucun motif.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { personalEingabeAusApp } from "../lesen/quellen.js";
import { antwortPruefen } from "../antwortTor.js";
import { personalLage } from "../index.js";
import { GELESEN, IMMER, person, bedarf } from "./_welt.js";

const ECHT = "concept:v2_echte_daten_1217";
const KARTE = { [ECHT]: "an", "concept:v2_antwort_1219": "an", "concept:v2_personal_1216": "an",
  "concept:v2_resilienz_1216": "an", "concept:v2_ressourcen_1216": "an" };
const karte = (extra = {}) => schalterLeserSetzen(() => ({ ...KARTE, ...extra }));

const TAG = "2026-12-22";
const EID = "KW52-2026|0|1";
const woche = () => {
  const days = Array.from({ length: 7 }, () => ({})); days[1] = { uhrzeit: "05:30-15:00" };
  const titles = Array(7).fill(""); titles[1] = "Q3";
  return { tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z",
    blocks: [{ titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }, { funktion: "200 HELFER", anzahl: 1 }], pers: [] }] };
};
const richter = {
  qualifikationFuer: (q, n, f, d, maId) => (q.some((x) => x.maId === maId && x.funktion === f) ? "ja" : "fehlt"),
  abwesenheitAm: (a, ma, iso) => (a.antraege.find((x) => x.maId === ma.id && x.von <= iso && iso <= x.bis) || null),
  schulungAm: () => null,
  maPlanbar: () => ({ planbar: true }),
};
function relais({ verf = { "ma-5831": { [TAG]: "ja" } }, antraege = [] } = {}) {
  appStandMelden({
    weeks: [woche()], week: null, antraege, verf,
    sd: { mitarbeiter: [{ id: "ma-5831", kuerzel: "KT1" }, { id: "ma-5832", kuerzel: "KT2" }] },
    qualis: [{ maId: "ma-5831", funktion: "100" }, { maId: "ma-5832", funktion: "200" }],
  });
  appStandTeilMelden({ maDokumente: [], dokumentTypen: [], schulungen: [] });
}
const eingabe = () => personalEingabeAusApp({ ...(appStand() || {}), von: TAG, bis: TAG, richter });
const ECHT_TEXT = "KT2 · Antwort offen (nicht als sicher verfügbar gezählt). "
  + `Bei Zusage: 19 Std. von 19 Std. bereit (jetzt 0 Std.), 0 Posten fehlen; ${EID} wird bereit. `
  + `Bei Absage: 0 Std. von 19 Std. bereit (jetzt 0 Std.), 1 Posten fehlt; ${EID} wird nicht möglich.`;

// la Kopie : le monde fictif du banc antwort-wirkung-1219
const kopie = () => antwortPruefen({ quellen: GELESEN, bedarfe: [bedarf("A", [["SI"], ["SA"]])],
  ressourcen: [person("X", ["SI"]), person("Y", ["SA"], { unsicher: IMMER })] });

beforeEach(() => { _appStandLeeren(); karte(); });
afterEach(() => { _appStandLeeren(); schalterLeserSetzen(null); });

describe("concept 7.4 / 7.2 · scène réelle (concept:v2_echte_daten_1217 an) — la personne sans réponse", () => {
  it("toutes les sources lues ; KT2 n'est jamais comptée sûre : 0 Std. prêtes sur 19 Std., Q3 « zu bestätigen »", () => {
    relais();
    const e = eingabe();
    expect(Object.values(e.quellen).every((q) => q === "gelesen")).toBe(true);
    const r = antwortPruefen(e);
    expect(r.basis).toEqual({ minutenBereit: 0, minutenGefordert: 1140, postenFehlend: 0, zustand: { [EID]: "zu_bestaetigen" } });
    expect(r.kopie).toBe(true); expect(r.schreibt).toBe(false);
  });
  it("effet de l'acceptation et du refus, chiffré sur la vraie valeur (19 Std.)", () => {
    relais();
    const r = antwortPruefen(eingabe());
    expect(r.personen.map((p) => [p.ressourceId, p.anzeige])).toEqual([["ma-5832", "KT2"]]);
    expect(r.text).toBe(ECHT_TEXT);
  });
  it("7.4 · une absence déclarée (sans motif) ferme le poste : jamais « bereit », le texte ne dit que l'effet", () => {
    relais({ verf: { "ma-5831": { [TAG]: "ja" }, "ma-5832": { [TAG]: "ja" } }, antraege: [{ maId: "ma-5831", von: TAG, bis: TAG }] });
    const r = personalLage(eingabe());
    expect(r.verdikte.map((v) => v.zustand)).toEqual(["nicht_moeglich"]);
    expect(r.summe.minutenBereit).toBe(0);
    const t = JSON.stringify(r);
    expect(t).not.toMatch(/Urlaub|Krank|Grund:|\d ?h\b/);
  });
  it("7.4 · « nein » déclaré : la personne n'est pas candidate, l'équipe n'est pas « bereit »", () => {
    relais({ verf: { "ma-5831": { [TAG]: "ja" }, "ma-5832": { [TAG]: "nein" } } });
    const r = personalLage(eingabe());
    expect(r.verdikte[0].zustand).toBe("nicht_moeglich");
    expect(antwortPruefen(eingabe()).personen).toEqual([]);
  });
});

describe("concept 7.4 / 7.2 · scène « source manquante » — « nicht gelesen », jamais un faux favorable", () => {
  it("Verfügbarkeit non lue : « Verfügbarkeit nicht gelesen » dans le verdict ; aucune Zusage ne rend une heure « bereit »", () => {
    relais({ verf: null });
    const e = eingabe();
    expect(e.quellen["Verfügbarkeit"]).toBe("nicht gelesen");
    const v = personalLage(e).verdikte[0];
    expect(v.zustand).not.toBe("bereit");
    expect(v.gruende.find((g) => g.code === "DATEN_FEHLEN").text).toContain("Verfügbarkeit nicht gelesen");
    const r = antwortPruefen(e);
    expect(r.basis.minutenBereit).toBe(0);
    for (const p of r.personen) { expect(p.zusage.minutenBereit).toBe(0); expect(p.zusage.zustand[EID]).not.toBe("bereit"); }
    // NB (rapport I149e) : la sortie d'antwortWirkung ne nomme pas la source manquante — chaque personne y est dite
    // « Antwort offen » (personenLesen.js:75 met « unsicher » quand la Verfügbarkeit n'est pas lue ; antwortWirkung.js:88).
  });
  it("rien déposé : toutes les sources « nicht gelesen », aucun verdict, aucune personne (ni réelle ni de la Kopie)", () => {
    const e = eingabe();
    expect(appStand()).toBeNull();
    expect(Object.values(e.quellen).every((q) => q === "nicht gelesen")).toBe(true);
    const r = antwortPruefen(e);
    expect(r.personen).toEqual([]);
    expect(personalLage(e).verdikte).toEqual([]);
    const t = JSON.stringify(r);
    for (const x of ["ma-583", "KT1", "KT2", '"X"', '"Y"', "16 Std."]) expect(t).not.toContain(x);
  });
  it("clé echte_daten aus : le relais ne dépose rien, aucune copie ne prend la place", () => {
    karte({ [ECHT]: "aus" });
    relais();
    expect(appStand()).toBeNull();
    expect(antwortPruefen(eingabe()).personen).toEqual([]);
  });
});

describe("concept 7.4 / 7.2 · contre-épreuve — la Kopie forcée ne passe pas l'assertion réelle", () => {
  it("Kopie ≠ réel ; la vraie valeur (KT2, 19 Std.) n'apparaît pas dans la Kopie", () => {
    relais();
    const reel = antwortPruefen(eingabe());
    const k = kopie();
    expect(k.text).not.toBe(ECHT_TEXT);
    expect(k.text).not.toBe(reel.text);
    expect(k.basis).not.toEqual(reel.basis);
    const t = JSON.stringify(k);
    for (const x of ["KT2", "ma-5832", "19 Std.", EID]) expect(t).not.toContain(x);
  });
});
