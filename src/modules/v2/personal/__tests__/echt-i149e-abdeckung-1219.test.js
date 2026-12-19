// ============================================================
//  I149e (C1, BILAN-GETESTET) — concept 4.3 sur les DONNÉES RÉELLES (clé concept:v2_echte_daten_1217 AN).
//  Chaîne rejouée telle quelle, sans réécriture :
//    relais de l'app (anschluss/appStand.js `appStandMelden` + `appStandTeilMelden`, clé AN)
//      → lecteur réel personal/lesen/quellen.js `personalEingabeAusApp` (→ wocheLesen, planLesen, personenLesen)
//      → porte personal/index.js `personalLage` (clé concept:v2_personal_1216) → motor.js.
//  La clé `hotfix:abdeckung_1214` est lue dans la carte par l'appelant, comme le lecteur l'exige.
//  Données « réelles » simulées DANS le relais : semaine KW52 (mardi 22.12., 05:30–15:00 = 9,5 Std.), chantiers Q1/Q2,
//  personnes ma-5821/ma-5822/ma-5823 (codes, aucun nom réel). La copie fictive (Kopie) est celle du banc 4.3 :
//  A, B, C, E1/E2, lundi 14.12., 07:00–15:00 (8 Std.). Juges injectés (doublures qui lisent les fiches déposées).
//  Aucun motif d'absence, aucune donnée de paie, aucune ville.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import { appStandMelden, appStandTeilMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { personalEingabeAusApp } from "../lesen/quellen.js";
import { personenLesen } from "../lesen/personenLesen.js";
import { personalLage } from "../index.js";
import { seg, bedarf } from "./_welt.js";

const ECHT = "concept:v2_echte_daten_1217";
const PERSONAL = "concept:v2_personal_1216";
const ABDECKUNG = "hotfix:abdeckung_1214";
const karte = (extra = {}) => schalterLeserSetzen(() => ({ [ECHT]: "an", [PERSONAL]: "an", [ABDECKUNG]: "an", ...extra }));

const TAG = "2026-12-22";
const MIN = 570;   // 05:30–15:00

// ---- les données réelles, déposées par le relais ----
const kasten = (titel) => {
  const days = Array.from({ length: 7 }, () => ({})); days[1] = { uhrzeit: "05:30-15:00" };
  const titles = Array(7).fill(""); titles[1] = titel;
  return { titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }], pers: [] };
};
const woche = () => ({ tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z", blocks: [kasten("Q1"), kasten("Q2")] });
const IDS = ["ma-5821", "ma-5822", "ma-5823"];
// ma-5821 complet · ma-5822 incomplet (« wird geprüft ») · ma-5823 expiré sans preuve de remplacement
const qualis = () => [
  { maId: "ma-5821", funktion: "100", register: "ja", schein: "ja" },
  { maId: "ma-5822", funktion: "100", register: "fehlt", schein: "offen" },
  { maId: "ma-5823", funktion: "100", register: "abgelaufen", schein: "abgelaufen" },
];
const maDokumente = () => [
  { mitarbeiterId: "ma-5821", typId: "t-58", urteil: { planbar: true } },
  { mitarbeiterId: "ma-5822", typId: "t-58", urteil: { planbar: false, gruende: [{ nichtMoeglich: true }] } },
  { mitarbeiterId: "ma-5823", typId: "t-58", urteil: { planbar: false, gruende: [{ abgelaufen: true }] } },
];
const fiche = (q, maId, f) => (Array.isArray(q) ? q.find((x) => x.maId === maId && x.funktion === f) : null);
const richter = {
  abwesenheitAm: () => null,
  schulungAm: () => null,
  qualifikationFuer: (q, name, f, d, maId) => (fiche(q, maId, f) || {}).register || "fehlt",
  scheinLage: (q, ma, maId, f) => (fiche(q, maId, f) || {}).schein || "fehlt",
  maPlanbar: (docs) => (docs[0] && docs[0].urteil) || { planbar: false },
  nurNichtGeprueft: (u) => !!u && !u.planbar && Array.isArray(u.gruende) && u.gruende.length > 0 && u.gruende.every((g) => g.nichtMoeglich === true),
};
function relais({ sd = true, docs = true } = {}) {
  appStandMelden({
    weeks: [woche()], week: null, antraege: [], qualis: qualis(),
    sd: sd ? { mitarbeiter: IDS.map((id, i) => ({ id, name: id, kuerzel: `KQ${i + 1}` })) } : null,
    verf: Object.fromEntries(IDS.map((id) => [id, { [TAG]: "ja" }])),
  });
  if (docs) appStandTeilMelden({ maDokumente: maDokumente(), dokumentTypen: [{ id: "t-58" }], schulungen: [] });
}
// l'appelant : lit le relais, la clé hotfix dans la carte, et passe par la porte
function echt() {
  const s = appStand() || {};
  const eingabe = personalEingabeAusApp({ ...s, von: TAG, bis: TAG, richter, abdeckungAn: schalterAn(ABDECKUNG) });
  return { eingabe, r: personalLage(eingabe) };
}
const lage = (eingabe, id) => {
  const f = eingabe.ressourcen.find((x) => x.id === id).eigenschaften.funktionen["100"];
  return ["gueltig", "offen", "abgelaufen", "gesperrt"].filter((k) => f[k].length);
};

// ---- la copie fictive (Kopie) du banc 4.3 ----
const KOPIE_DOSSIER = {
  A: { register: "ja", schein: "ja", planbar: { planbar: true } },
  B: { register: "fehlt", schein: "offen", planbar: { planbar: false, gruende: [{ nichtMoeglich: true }] } },
  C: { register: "abgelaufen", schein: "abgelaufen", planbar: { planbar: false, gruende: [{ abgelaufen: true }] } },
};
function kopie() {
  const KT = "2026-12-14";
  const wer = ["A", "B", "C"];
  const r = { ...richter,
    qualifikationFuer: (q, name) => KOPIE_DOSSIER[name].register, scheinLage: (q, ma) => KOPIE_DOSSIER[ma.name].schein,
    maPlanbar: (d) => KOPIE_DOSSIER[d[0].mitarbeiterId].planbar };
  const { ressourcen, quellen } = personenLesen({
    mitarbeiter: wer.map((x) => ({ id: x, name: x })), sd: {}, qualis: [], antraege: [], schulungen: [],
    maDokumente: wer.map((x) => ({ mitarbeiterId: x, typId: "t" })), dokumentTypen: [{ id: "t" }],
    verf: Object.fromEntries(wer.map((x) => [x, { [KT]: "ja" }])), tage: [KT], funktionen: ["100"], richter: r, abdeckungAn: true,
  });
  const F = seg(KT, "07:00", "15:00");
  return personalLage({ bedarfe: [bedarf("E1", [["100"]], F), bedarf("E2", [["100"]], F)], ressourcen, quellen });
}

beforeEach(() => { _appStandLeeren(); karte(); });
afterEach(() => { _appStandLeeren(); schalterLeserSetzen(null); });

describe("concept 4.3 · scène réelle (concept:v2_echte_daten_1217 an) — les trois états lus dans le relais", () => {
  it("le relais accepte le dépôt (clé an) et le lecteur dit chaque source « gelesen »", () => {
    relais();
    expect(appStand().weeks).toHaveLength(1);
    const { eingabe } = echt();
    expect(Object.values(eingabe.quellen).every((q) => q === "gelesen")).toBe(true);
    expect(eingabe.bedarfe.map((b) => b.baustelle)).toEqual(["Q1", "Q2"]);
    expect(eingabe.bedarfe.every((b) => b.segment.bis - b.segment.von === MIN)).toBe(true);
  });
  it("clé hotfix an : ma-5821 valable, ma-5822 « offen » (incertain), ma-5823 expiré", () => {
    relais();
    const { eingabe } = echt();
    expect(lage(eingabe, "ma-5821")).toEqual(["gueltig"]);
    expect(lage(eingabe, "ma-5822")).toEqual(["offen"]);
    expect(lage(eingabe, "ma-5823")).toEqual(["abgelaufen"]);
  });
  it("clé hotfix an : 2 postes besetzbar (19 Std.), 9,5 Std. bereit ; ma-5822 tient un poste « à confirmer », ma-5823 aucun", () => {
    relais();
    const { r } = echt();
    expect(r.summe).toMatchObject({ postenGesamt: 2, postenBesetzt: 2, minutenGefordert: 2 * MIN, minutenBesetzbar: 2 * MIN, minutenBereit: MIN });
    expect(r.summe.text).toBe("9,5 Std. von 19 Std. bereit · 0 Posten fehlen in 0 Blöcken");
    expect(r.zuteilungen.map((z) => [z.ressourceId, z.sicher]).sort()).toEqual([["ma-5821", true], ["ma-5822", false]]);
    expect(r.verdikte.map((v) => v.zustand).sort()).toEqual(["bereit", "zu_bestaetigen"]);
  });
  it("clé hotfix aus (lue dans la carte) : la règle d'avant — 1 poste sur 2, 9,5 Std. besetzbar", () => {
    karte({ [ABDECKUNG]: "aus" });
    relais();
    const { eingabe, r } = echt();
    expect(lage(eingabe, "ma-5822")).toEqual([]);
    expect(r.summe).toMatchObject({ postenBesetzt: 1, postenFehlend: 1, minutenBesetzbar: MIN, minutenBereit: MIN });
    expect(r.zuteilungen.map((z) => z.ressourceId)).toEqual(["ma-5821"]);
  });
  it("aucun motif de pièce recopié dans la sortie", () => {
    relais();
    expect(JSON.stringify(echt())).not.toMatch(/nichtMoeglich|abgelaufen":true/);
  });
});

describe("concept 4.3 · scène « source manquante » — « nicht gelesen », jamais l'exemple", () => {
  it("rien déposé par le relais : toutes les sources « nicht gelesen », aucun verdict, aucune personne (ni réelle ni de la Kopie)", () => {
    const { eingabe, r } = echt();
    expect(appStand()).toBeNull();
    expect(Object.values(eingabe.quellen)).toEqual(Array(7).fill("nicht gelesen"));
    expect(r.verdikte).toEqual([]);
    expect(r.zuteilungen).toEqual([]);
    const t = JSON.stringify(r);
    for (const id of [...IDS, '"A"', '"B"', '"C"', "E1", "E2"]) expect(t).not.toContain(id);
  });
  it("clé echte_daten aus : le relais ne dépose RIEN (pas de repli sur une copie)", () => {
    karte({ [ECHT]: "aus" });
    relais();
    expect(appStand()).toBeNull();
    expect(Object.values(echt().eingabe.quellen).every((q) => q === "nicht gelesen")).toBe(true);
  });
  it("Stammdaten absentes : « Stammdaten nicht gelesen » dans chaque verdict, rien « bereit », aucune personne inventée", () => {
    relais({ sd: false });
    const { eingabe, r } = echt();
    expect(eingabe.quellen.Stammdaten).toBe("nicht gelesen");
    expect(r.verdikte).toHaveLength(2);
    for (const v of r.verdikte) {
      expect(v.zustand).not.toBe("bereit");
      expect(v.gruende.find((g) => g.code === "DATEN_FEHLEN").text).toContain("Stammdaten nicht gelesen");
    }
    expect(r.summe.minutenBereit).toBe(0);
    expect(r.zuteilungen).toEqual([]);
  });
  it("Mitarbeiter-Dokumente absentes : la source est dite « nicht gelesen », rien n'est « bereit »", () => {
    relais({ docs: false });
    const { eingabe, r } = echt();
    expect(eingabe.quellen["Mitarbeiter-Dokumente"]).toBe("nicht gelesen");
    expect(r.verdikte.every((v) => v.zustand !== "bereit")).toBe(true);
    expect(r.verdikte[0].gruende.find((g) => g.code === "DATEN_FEHLEN").text).toContain("Mitarbeiter-Dokumente nicht gelesen");
  });
});

describe("concept 4.3 · contre-épreuve — la Kopie forcée ne passe pas l'assertion réelle", () => {
  it("Kopie ≠ réel : autres chiffres, autres personnes ; aucune valeur réelle dans la Kopie", () => {
    relais();
    const reel = echt().r;
    const k = kopie();
    expect(JSON.stringify(k.summe)).not.toBe(JSON.stringify(reel.summe));
    expect(k.summe.text).not.toBe("9,5 Std. von 19 Std. bereit · 0 Posten fehlen in 0 Blöcken");
    expect(k.summe.minutenBesetzbar).not.toBe(2 * MIN);
    expect(k.zuteilungen.map((z) => z.ressourceId).sort()).not.toEqual(["ma-5821", "ma-5822"]);
    const t = JSON.stringify(k);
    for (const v of [...IDS, "KQ1", "Q1", "Q2", "9,5 Std."]) expect(t).not.toContain(v);
  });
});
