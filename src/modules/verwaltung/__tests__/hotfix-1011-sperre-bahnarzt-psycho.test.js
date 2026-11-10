// ============================================================
//  HOTFIX SPERRE (10.11.2026) — BAHNARZT UND PSYCHO SPERREN HELFER, BAHNERDER
//  (BAE) UND SAS NICHT.
//
//  Ordre du propriétaire (Wilfrid, 10.11.2026), mot pour mot : « La fonction
//  SAS et Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le
//  Psycho. Donc, quand on va mettre la Sperre, ça ne doit pas être un facteur
//  bloquant pour ces trois fonctions-là. »
//
//  Ce banc joue la RÈGLE (aucune lecture de source) sur les quatre chemins :
//   · local  — maPlanbar, funktionsLage, le radar nichtPlanbar ;
//   · paie   — maPlanbarFuerEinsaetze (les journées travaillées) ;
//   · masqué — maPlanbar d'un profil qui ne lit pas le médical, devant un
//              serveur d'AVANT la migration 20261110111100 (motif sans
//              « ausser ») et d'APRÈS (avec) ;
//   · les deux régimes de la maison (nur_abgelaufen / auch_fehlend).
//  Et ce qui ne bouge PAS : un autre Pflicht ferme toujours Helfer.
//
//  RESTES 2 A (10.11.2026, décision du coordinateur) : « une seule vérité — là
//  où l'on juge la planifiabilité d'un HOMME, "sans fonction" se lit Helfer,
//  donc l'exemption Bahnarzt / Psycho s'applique ; les autres Pflicht le ferment
//  toujours ». Une liste VIDE (`[]`) est un homme sans fonction ; une liste
//  ABSENTE (null / undefined) reste la question « pour quelqu'un ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { maPlanbar, maPlanbarFuerEinsaetze, istVoraussetzung, betroffeneFunktionen, funktionsLage, nichtPlanbar,
  sperrGrundText, sperrChipText } from "../logic.js";
import { PFLICHT_AUSNAHME, istPflichtAusnahmeTyp, pflichtRestFunktionen, PFLICHT_AUSNAHME_TEXT } from "../pflichtAusnahme.js";
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, medizinVerdeckt, medizinVorab, MEDIZIN_NACHWEIS_TEXT }
  from "../medizinUrteil.js";
import { DOKUMENT_TYPEN_BASIS } from "../repository.js";

const ALT = "2026-01-15T08:00:00.000Z";   // avant le Stichtag du contrôle : vaut « geprüft »
const NEU = "2026-09-01T08:00:00.000Z";   // après : « ungeprueft » tant que personne ne l'a contrôlé
const JETZT = new Date();
const tag = (n) => { const d = new Date(JETZT); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

const BA = { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true };
const PSY = { id: "t-psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true };
const AUF = { id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true };
const SIPO = { id: "t-sipo", name: "Prüfungsschein 100 SI Sicherungsposten", kategorie: "pruefung", voraussetzungFuerFunktionen: ["100"] };
const TYPEN = [BA, PSY, AUF, SIPO];
const D = (id, typ, x = {}) => ({ id, mitarbeiterId: "m1", typId: typ, createdAt: ALT, ...x });
const GUT = { ablaufAm: tag(400) };
/** Un dossier complet et valable, moins les types nommés. */
const akte = (...ohne) => [D("d-ba", "t-ba", GUT), D("d-psy", "t-psy", GUT), D("d-auf", "t-auf", GUT), D("d-sipo", "t-sipo", GUT)]
  .filter((d) => !ohne.includes(d.typId));
const STRENG = { dokumentRegel: "auch_fehlend" };
const MILD = { dokumentRegel: "nur_abgelaufen" };

const FREI = [["200 HELFER"], ["HELFER"], ["Helfer"], ["ARB"], ["Arbeiter"], ["200"], ["250 BAE"], ["BAE"], ["BE"], ["Bahnerder"],
  ["300 SAS"], ["SAS"], ["200 HELFER", "250 BAE", "300 SAS"]];

afterEach(() => medizinZuruecksetzen());

describe("Hotfix Sperre 10.11 · la règle, à un seul endroit", () => {
  it("les deux pièces du catalogue de base sont reconnues, la troisième Pflicht ne l'est pas", () => {
    const basis = Object.fromEntries(DOKUMENT_TYPEN_BASIS.map((t) => [t.name, istPflichtAusnahmeTyp(t)]));
    expect(basis).toEqual({ "Psychologische Untersuchung": true, "Bahnarzt-Untersuchung": true,
      "Aufenthaltstitel und Arbeitserlaubnis": false, "Prüfungsschein": false });
    expect(PFLICHT_AUSNAHME.funktionen).toEqual(["200", "250", "300"]);
    expect(PFLICHT_AUSNAHME_TEXT).toBe("gilt nicht für Helfer, Bahnerder (BAE) und SAS");
  });
  it("le nom se lit sans casse, « ä » compris ; un type NON Pflicht du même nom n'est pas concerné", () => {
    for (const name of ["BAHNARZT", "bahnarzt-untersuchung (G25)", "Bahnärztliche Untersuchung", "BAHNÄRZTLICHE TAUGLICHKEIT",
      "psychologische Eignung", "Verkehrspsychologische Untersuchung"])
      expect(istPflichtAusnahmeTyp({ name, pflicht: true }), name).toBe(true);
    for (const name of ["Aufenthaltstitel", "Erste Hilfe", "Arztbrief", "", null])
      expect(istPflichtAusnahmeTyp({ name, pflicht: true }), String(name)).toBe(false);
    expect(istPflichtAusnahmeTyp({ name: "Bahnarzt-Untersuchung", pflicht: false })).toBe(false);
    expect(istPflichtAusnahmeTyp(null)).toBe(false);
  });
  it("pflichtRestFunktionen : null quand l'exemption ne se pose pas, sinon les fonctions encore fermées", () => {
    expect(pflichtRestFunktionen(BA, null)).toBe(null);
    expect(pflichtRestFunktionen(BA, [])).toBe(null);
    expect(pflichtRestFunktionen(AUF, ["200"])).toBe(null);
    expect(pflichtRestFunktionen(BA, ["200", "250", "300"])).toEqual([]);
    expect(pflichtRestFunktionen(PSY, ["100", "200", "375"])).toEqual(["100", "375"]);
  });
  it("(d) istVoraussetzung SANS fonctions — « ce type peut-il bloquer quelqu'un ? » — reste vrai ; homme sans fonction (`[]`) : lu Helfer — Bahnarzt / Psycho non dus, Aufenthaltstitel dû", () => {
    for (const t of [BA, PSY, AUF]) {
      expect(istVoraussetzung(t), t.name).toBe(true);
      expect(istVoraussetzung(t, null), t.name).toBe(true);
      for (const leer of [[], [""], [null, "  "]]) expect(istVoraussetzung(t, leer), t.name + JSON.stringify(leer)).toBe(t === AUF);
      expect(betroffeneFunktionen(t, []), t.name).toEqual([]);
      expect(betroffeneFunktionen(t), t.name).toEqual([]);
    }
    expect([istVoraussetzung(SIPO, []), istVoraussetzung({ ...SIPO, voraussetzungFuerFunktionen: ["200"] }, [])], "un Schein de fonction : celui du Helfer est dû à l'homme sans fonction, comme à la porte").toEqual([false, true]);
  });
  it("istVoraussetzung AVEC fonctions : faux seulement si TOUTES sont Helfer / BAE / SAS", () => {
    for (const fn of FREI) {
      expect(istVoraussetzung(BA, fn), fn.join("+")).toBe(false);
      expect(istVoraussetzung(PSY, fn), fn.join("+")).toBe(false);
      expect(istVoraussetzung(AUF, fn), "Aufenthaltstitel · " + fn.join("+")).toBe(true);
    }
    expect(istVoraussetzung(BA, "200 HELFER"), "une chaîne seule").toBe(false);
    for (const fn of [["100 SI"], ["SIPO", "HELFER"], ["375 HIB", "300 SAS"], ["225 ARB W"], ["FLAPO", "HELFER"], ["HELFER FA"]])
      expect(istVoraussetzung(BA, fn), fn.join("+")).toBe(true);
  });
  it("betroffeneFunktionen : les fonctions NON exemptées de l'homme ; un autre Pflicht n'en nomme aucune (il ferme tout)", () => {
    expect(betroffeneFunktionen(BA, ["100 SI"])).toEqual(["100"]);
    expect(betroffeneFunktionen(BA, ["SIPO", "HELFER", "BAE", "375 HIB"])).toEqual(["100", "375"]);
    expect(betroffeneFunktionen(PSY, ["FLAPO", "SAS"])).toEqual(["FLAPO"]);
    expect(betroffeneFunktionen(AUF, ["100 SI", "HELFER"])).toEqual([]);
    expect(betroffeneFunktionen(AUF, ["HELFER"])).toEqual([]);
  });
});

for (const [regime, sd, kaputt, wort] of [
  ["(h) régime auch_fehlend · pièce jamais déposée", STRENG, (typ) => akte(typ), "fehlt"],
  ["(h) régime nur_abgelaufen · pièce périmée", MILD, (typ) => [...akte(typ), D("d-alt", typ, { ablaufAm: tag(-20) })], "abgelaufen"],
  ["(h) régime auch_fehlend · pièce périmée", STRENG, (typ) => [...akte(typ), D("d-alt", typ, { ablaufAm: tag(-20) })], "abgelaufen"],
  ["(b) pièce valable mais jamais contrôlée", MILD, (typ) => [...akte(typ), D("d-neu", typ, { ablaufAm: tag(300), createdAt: NEU })], "noch nicht kontrolliert"],
]) {
  describe(`Hotfix Sperre 10.11 · chemin local · ${regime}`, () => {
    for (const typ of [BA, PSY]) {
      it(`(a/b) ${typ.name} : Helfer, Bahnerder, SAS restent planbar — sous toutes leurs écritures`, () => {
        for (const fn of FREI) {
          const p = maPlanbar(kaputt(typ.id), TYPEN, fn, JETZT, sd);
          expect(p, fn.join("+")).toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
        }
      });
      it(`(a/b) ${typ.name} : Sipo est fermé, et le motif NOMME la fonction`, () => {
        const p = maPlanbar(kaputt(typ.id), TYPEN, ["100 SI"], JETZT, sd);
        expect(p.planbar).toBe(false);
        expect(p.gruende.map((g) => [g.typId, g.funktionen])).toEqual([[typ.id, ["100"]]]);
        expect(p.gesperrteFunktionen).toEqual(["100"]);
        expect(p.alleFunktionen).toBe(false);
        const satz = sperrGrundText(p.gruende[0]);
        expect(satz.startsWith(`${typ.name} (${wort}`), satz).toBe(true);
        expect(satz.endsWith(" — nicht planbar als SI"), satz).toBe(true);
      });
      it(`(a/b) ${typ.name} : Sipo + Helfer — fermé pour Sipo SEULEMENT, Helfer reste ouvert`, () => {
        const docs = kaputt(typ.id);
        const p = maPlanbar(docs, TYPEN, ["100 SI", "200 HELFER"], JETZT, sd);
        expect(p.planbar).toBe(false);
        expect(p.gesperrteFunktionen).toEqual(["100"]);
        expect(p.alleFunktionen).toBe(false);
        expect(funktionsLage(docs, TYPEN, ["100 SI", "200 HELFER", "250 BAE", "300 SAS", "375 HIB"], JETZT, sd)
          .map((x) => [x.funktion, x.planbar])).toEqual([["100", false], ["200", true], ["250", true], ["300", true], ["375", false]]);
      });
      it(`${typ.name} : un homme SANS fonction se lit Helfer — planbar ; une question sans fonctions garde la règle du Pflicht (ferme tout)`, () => {
        for (const fn of [null, undefined]) {
          const p = maPlanbar(kaputt(typ.id), TYPEN, fn, JETZT, sd);
          expect(p.planbar, String(fn)).toBe(false);
          expect(p.alleFunktionen, String(fn)).toBe(true);
          expect(p.gruende.map((g) => [g.typId, g.funktionen]), String(fn)).toEqual([[typ.id, []]]);
        }
        expect(maPlanbar(kaputt(typ.id), TYPEN, [], JETZT, sd)).toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
      });
    }
    it("(c) une AUTRE pièce Pflicht (Aufenthaltstitel) ferme Helfer, Bahnerder et SAS comme avant — et ne nomme aucune fonction", () => {
      for (const fn of [...FREI, ["100 SI"], ["100 SI", "200 HELFER"], []]) {   // `[]` : l'homme sans fonction, lu Helfer — fermé lui aussi
        const p = maPlanbar(kaputt("t-auf"), TYPEN, fn, JETZT, sd);
        expect(p.planbar, fn.join("+")).toBe(false);
        expect(p.alleFunktionen, fn.join("+")).toBe(true);
        expect(p.gesperrteFunktionen, fn.join("+")).toEqual([]);
        expect(p.gruende.map((g) => [g.typId, g.funktionen]), fn.join("+")).toEqual([["t-auf", []]]);
        expect(sperrGrundText(p.gruende[0]), fn.join("+")).not.toContain("nicht planbar als");
      }
    });
  });
}

describe("Hotfix Sperre 10.11 · le radar « Wer ist nicht planbar »", () => {
  const LEUTE = [{ id: "m1", name: "Testperson Helfer" }, { id: "m2", name: "Testperson Sipo" }, { id: "m3", name: "Testperson Beides" },
    { id: "m4", name: "Testperson ohne Funktion" }];
  const FN = { m1: ["200 HELFER"], m2: ["100 SI"], m3: ["100 SI", "250 BAE"], m4: [] };
  // personne n'a de Bahnarzt ; le reste est en règle
  const docs = LEUTE.flatMap((m) => akte("t-ba").map((d) => ({ ...d, id: d.id + m.id, mitarbeiterId: m.id })));
  it("le Helfer n'y figure plus ; Sipo y est « gesperrt für SI » ; Sipo + BAE aussi ; sans fonction : lu Helfer, il n'y figure plus non plus", () => {
    const liste = nichtPlanbar(LEUTE, docs, TYPEN, FN, JETZT, STRENG);
    expect(liste.map((x) => [x.id, sperrChipText(x)])).toEqual([["m2", "gesperrt für SI"], ["m3", "gesperrt für SI"]]);
    // sans Aufenthaltstitel : les quatre y sont, « gesperrt » tout court — l'homme sans fonction compris, et sa fiche garde sa liste VIDE
    const auf = nichtPlanbar(LEUTE, LEUTE.flatMap((m) => akte("t-auf").map((d) => ({ ...d, id: d.id + m.id, mitarbeiterId: m.id }))), TYPEN, FN, JETZT, STRENG);
    expect(auf.map((x) => [x.id, sperrChipText(x), x.funktionen.length])).toEqual([["m1", "gesperrt", 1], ["m2", "gesperrt", 1], ["m3", "gesperrt", 2], ["m4", "gesperrt", 0]]);
  });
});

describe("Hotfix Sperre 10.11 · (e) la paie — maPlanbarFuerEinsaetze", () => {
  const T = (funktion, n) => ({ funktion, datum: tag(n) });
  for (const [name, sd, docs] of [["Bahnarzt fehlt (auch_fehlend)", STRENG, akte("t-ba")],
    ["Psycho périmée avant le mois (nur_abgelaufen)", MILD, [...akte("t-psy"), D("d-alt", "t-psy", { ablaufAm: tag(-60) })]]]) {
    it(`${name} : des journées Helfer / BAE / SAS seulement — aucun motif, la paie reste ouverte`, () => {
      const p = maPlanbarFuerEinsaetze(docs, TYPEN, [T("200 HELFER", -20), T("HELFER", -19), T("250 BAE", -18), T("300 SAS", -17)], sd, JETZT);
      expect(p).toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    });
    it(`${name} : une journée Sipo dans le mois — le motif, pour Sipo`, () => {
      const p = maPlanbarFuerEinsaetze(docs, TYPEN, [T("200 HELFER", -20), T("100 SI", -19), T("300 SAS", -18)], sd, JETZT);
      expect(p.planbar).toBe(false);
      expect(p.gruende.length).toBe(1);
      expect(p.gruende[0].funktionen).toEqual(["100"]);
      expect(p.gesperrteFunktionen).toEqual(["100"]);
      expect(p.alleFunktionen).toBe(false);
    });
  }
  it("Aufenthaltstitel manquant : des journées Helfer seulement ferment la paie comme avant", () => {
    const p = maPlanbarFuerEinsaetze(akte("t-auf"), TYPEN, [T("200 HELFER", -20)], STRENG, JETZT);
    expect(p.planbar).toBe(false);
    expect(p.alleFunktionen).toBe(true);
  });
  it("aucune journée travaillée : l'homme se lit Helfer — ni Bahnarzt ni Psycho ne ferment sa paie ; l'Aufenthaltstitel la ferme", () => {
    for (const typ of ["t-ba", "t-psy"]) for (const eins of [[], null, [{ funktion: "", datum: tag(-3) }]])
      expect(maPlanbarFuerEinsaetze(akte(typ), TYPEN, eins, STRENG, JETZT), typ).toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
    const p = maPlanbarFuerEinsaetze(akte("t-auf"), TYPEN, [], STRENG, JETZT);
    expect([p.planbar, p.alleFunktionen, p.gruende.map((g) => g.typId)]).toEqual([false, true, ["t-auf"]]);
  });
});

describe("Hotfix Sperre 10.11 · (f) chemin masqué — le profil qui ne lit pas le médical", () => {
  // Un troisième type médical, dû au Helfer et en règle : il oblige le client à interroger le serveur même pour
  // un Helfer (sinon, tous les types médicaux qui le concernent étant exemptés, la question ne part pas).
  const GEHOER = { id: "t-geh", name: "Hörtest", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["200", "100"] };
  const TYPEN_M = [...TYPEN, GEHOER];
  // le dossier reçu par ce profil : sans aucune pièce médicale
  const SICHTBAR = [D("d-auf", "t-auf", GUT), D("d-sipo", "t-sipo", GUT)];
  const AUSSER = ["200", "250", "300"];
  /** Le serveur : `motive` = ce qu'il rend pour (m1, jour). */
  const server = (motive) => { const rufe = []; medizinRpcSetzen(async (fragen) => { rufe.push(fragen);
    return fragen.map((f) => ({ maId: f.maId, datum: f.datum, planbar: motive.length === 0, gruende: motive })); }); return rufe; };
  const frage = (fn, typen = TYPEN_M) => medizinVorab(() => maPlanbar(SICHTBAR, typen, fn, JETZT, STRENG, { maId: "m1" }));
  const kurz = (p) => ({ planbar: p.planbar, alle: p.alleFunktionen, gesperrt: p.gesperrteFunktionen,
    gruende: p.gruende.map((g) => [g.typName, g.motiv, g.funktionen]) });

  it("le décor : ce profil est bien masqué", () => {
    medizinProfilSetzen("teamleiter");
    expect(medizinVerdeckt()).toBe(true);
  });
  it("seuls Bahnarzt et Psycho sont médicaux, l'homme est Helfer / BAE / SAS : aucun motif médical, et la question ne part même pas", async () => {
    medizinProfilSetzen("teamleiter");
    const rufe = server([{ motiv: "fehlt", funktionen: [] }]);   // un serveur d'AVANT la migration, qui dirait « fermé »
    for (const fn of FREI) expect(kurz(await frage(fn, TYPEN)), fn.join("+")).toEqual({ planbar: true, alle: false, gesperrt: [], gruende: [] });
    expect(rufe).toEqual([]);
  });
  it("serveur d'AVANT la migration (motif Pflicht sans « ausser ») : comportement d'avant, mot pour mot — il ferme tout", async () => {
    medizinProfilSetzen("teamleiter");
    server([{ motiv: "fehlt", funktionen: [] }]);
    for (const fn of [["200 HELFER"], ["100 SI"], ["100 SI", "200 HELFER"]])
      expect(kurz(await frage(fn)), fn.join("+")).toEqual({ planbar: false, alle: true, gesperrt: [],
        gruende: [[MEDIZIN_NACHWEIS_TEXT, "fehlt", []]] });
  });
  it("serveur d'APRÈS (motif avec « ausser ») : Helfer, Bahnerder, SAS planbar ; Sipo fermé ; Sipo + Helfer fermé pour Sipo seulement", async () => {
    medizinProfilSetzen("teamleiter");
    server([{ motiv: "fehlt", funktionen: [], ausser: AUSSER }]);
    for (const fn of [["200 HELFER"], ["ARB"], ["200 HELFER", "250 BAE", "300 SAS"]])
      expect(kurz(await frage(fn)), fn.join("+")).toEqual({ planbar: true, alle: false, gesperrt: [], gruende: [] });
    expect(kurz(await frage(["100 SI"]))).toEqual({ planbar: false, alle: false, gesperrt: ["100"],
      gruende: [[MEDIZIN_NACHWEIS_TEXT, "fehlt", ["100"]]] });
    const beide = await frage(["100 SI", "200 HELFER"]);
    expect(kurz(beide)).toEqual({ planbar: false, alle: false, gesperrt: ["100"], gruende: [[MEDIZIN_NACHWEIS_TEXT, "fehlt", ["100"]]] });
    expect(sperrGrundText(beide.gruende[0])).toBe(`${MEDIZIN_NACHWEIS_TEXT} (fehlt) — nicht planbar als SI`);
  });
  it("serveur d'après : un AUTRE Pflicht médical en défaut (motif sans « ausser ») ferme toujours le Helfer", async () => {
    medizinProfilSetzen("teamleiter");
    server([{ motiv: "abgelaufen", funktionen: [], ausser: AUSSER }, { motiv: "abgelaufen", funktionen: [] }]);
    expect(kurz(await frage(["200 HELFER"]))).toEqual({ planbar: false, alle: true, gesperrt: [],
      gruende: [[MEDIZIN_NACHWEIS_TEXT, "abgelaufen", []]] });
    // Sipo + Helfer : les deux motifs se lisent, l'un pour Sipo, l'autre partout
    expect(kurz(await frage(["100 SI", "200 HELFER"])).gruende).toEqual([[MEDIZIN_NACHWEIS_TEXT, "abgelaufen", ["100"]],
      [MEDIZIN_NACHWEIS_TEXT, "abgelaufen", []]]);
  });
  it("serveur d'après : un motif à fonctions (Hörtest pour Helfer) n'est pas touché par « ausser »", async () => {
    medizinProfilSetzen("teamleiter");
    server([{ motiv: "fehlt", funktionen: [], ausser: AUSSER }, { motiv: "abgelaufen", funktionen: ["200", "100"] }]);
    expect(kurz(await frage(["200 HELFER"]))).toEqual({ planbar: false, alle: false, gesperrt: ["200"],
      gruende: [[MEDIZIN_NACHWEIS_TEXT, "abgelaufen", ["200"]]] });
  });
  it("un homme sans fonction : lu Helfer, « ausser » s'applique — planbar ; une question sans fonctions : le Pflicht ferme tout", async () => {
    medizinProfilSetzen("teamleiter");
    server([{ motiv: "fehlt", funktionen: [], ausser: AUSSER }]);
    expect(kurz(await frage(null))).toEqual({ planbar: false, alle: true, gesperrt: [], gruende: [[MEDIZIN_NACHWEIS_TEXT, "fehlt", []]] });
    expect(kurz(await frage([]))).toEqual({ planbar: true, alle: false, gesperrt: [], gruende: [] });
  });
  it("un homme sans fonction, lu Helfer : un AUTRE Pflicht médical en défaut (motif sans « ausser ») le ferme toujours", async () => {
    medizinProfilSetzen("teamleiter");
    server([{ motiv: "fehlt", funktionen: [], ausser: AUSSER }, { motiv: "abgelaufen", funktionen: [] }]);
    expect(kurz(await frage([]))).toEqual({ planbar: false, alle: true, gesperrt: [], gruende: [[MEDIZIN_NACHWEIS_TEXT, "abgelaufen", []]] });
  });
  it("sans réponse du serveur (hors ligne) : jamais planbar — mais « Prüfung nicht möglich » ne ferme que les fonctions non exemptées", async () => {
    medizinProfilSetzen("teamleiter");
    medizinRpcSetzen(async () => { throw new Error("offline"); });
    // seuls Bahnarzt et Psycho sont médicaux ici (TYPEN) : pour Sipo + Helfer, le doute porte sur Sipo
    const p = await frage(["100 SI", "200 HELFER"], TYPEN);
    expect(p.planbar).toBe(false);
    expect(p.gruende.map((g) => [g.nichtMoeglich, g.funktionen])).toEqual([[true, ["100"]]]);
    // avec le Hörtest dû au Helfer : le doute porte sur les deux
    const q = await frage(["100 SI", "200 HELFER"]);
    expect(q.planbar).toBe(false);
    expect(q.gruende.map((g) => [g.nichtMoeglich, [...g.funktionen].sort()])).toEqual([[true, ["100", "200"]]]);
    // un homme sans fonction, lu Helfer : seuls Bahnarzt / Psycho sont médicaux — rien à demander, il reste planbar ; avec le Hörtest, le doute porte sur Helfer
    const r = await frage([], TYPEN);
    expect([r.planbar, r.alleFunktionen, r.gruende]).toEqual([true, false, []]);
    expect((await frage([])).gruende.map((g) => [g.nichtMoeglich, g.funktionen])).toEqual([[true, ["200"]]]);
  });
});

describe("Hotfix Sperre 10.11 · les autres juges de la même règle", () => {
  it("la couverture (lib/dokument/deckung.js) : l'exigence porte « ausser » pour ces deux pièces seulement, et ne s'applique pas à Helfer / BAE / SAS", async () => {
    const { anforderungenAusTypen, deckungAusLesung } = await import("../../../lib/dokument/deckung.js");
    const anf = Object.fromEntries(anforderungenAusTypen(TYPEN).map((a) => [a.code, a]));
    expect(anf["t-ba"].ausser).toEqual(["200", "250", "300"]);
    expect(anf["t-psy"].ausser).toEqual(["200", "250", "300"]);
    expect("ausser" in anf["t-auf"], "un autre Pflicht : rien").toBe(false);
    expect("ausser" in anf["t-sipo"], "un type à fonctions : rien").toBe(false);
    const urteil = (funktionen) => Object.fromEntries(deckungAusLesung({ eintraege: [], stand: { fehlendeQuellen: [] }, typen: TYPEN,
      regime: "auch_fehlend", ziel: { art: "person", id: "m1" }, stichtag: tag(0), funktionen }).ergebnisse
      .map((r) => [r.anforderung.code, !!r.nichtAnwendbar]));
    for (const fn of [...FREI, []]) expect(urteil(fn), fn.join("+") || "sans fonction = Helfer").toMatchObject({ "t-ba": true, "t-psy": true, "t-auf": false });
    for (const fn of [["100 SI"], ["100 SI", "200 HELFER"], null])
      expect(urteil(fn), String(fn)).toMatchObject({ "t-ba": false, "t-psy": false, "t-auf": false });
  });
  it("le catalogue (lib/dokument/katalog.js) : l'exemption entre dans la définition de la règle — pour ces deux pièces seulement", async () => {
    const { katalogAusHaus } = await import("../../../lib/dokument/katalog.js");
    const k = (typen) => Object.fromEntries(katalogAusHaus({ dokumentTypen: typen, einstellungen: STRENG }).anforderungen
      .filter((a) => a.familie === "dokument").map((a) => [a.code, a]));
    const jetzt = k(TYPEN);
    expect(jetzt["t-ba"].ausser).toEqual(["200", "250", "300"]);
    expect(jetzt["t-psy"].ausser).toEqual(["200", "250", "300"]);
    expect("ausser" in jetzt["t-auf"]).toBe(false);
    // la même pièce sous un nom que la décision ne vise pas : une AUTRE empreinte de règle
    const anders = k([{ ...BA, name: "Tauglichkeit" }, { ...AUF, name: "Arbeitserlaubnis" }]);
    expect(anders["t-ba"].regelVersion).not.toBe(jetzt["t-ba"].regelVersion);
    expect(anders["t-auf"].regelVersion, "un Pflicht ordinaire : son empreinte ne dépend pas de son nom").toBe(jetzt["t-auf"].regelVersion);
  });
  it("DÉCISION du coordinateur (10.11.2026, restes 2 A) — « une seule vérité : sans fonction se lit Helfer, donc l'exemption Bahnarzt / Psycho s'applique ; les autres Pflicht le ferment toujours » : radar, dossier, paie et porte de la Schicht disent la même chose d'un homme SANS fonction au registre", async () => {
    const { darfEingeplantWerden } = await import("../../einsatzsteuerung/logic.js");
    const ma = { id: "m1", name: "Testperson ohne Funktion" };
    for (const [regel, docs] of [[STRENG, akte("t-ba")], [STRENG, akte("t-psy")], [MILD, [...akte("t-ba"), D("d-alt", "t-ba", { ablaufAm: tag(-20) })]],
      [STRENG, akte("t-ba", "t-psy")]]) {
      const k = { maDokumente: docs, dokumentTypen: TYPEN, maFunktionen: {}, stammdaten: regel };
      // le radar ne le nomme plus, le dossier montre UNE ligne Helfer ouverte, la paie sans journée reste ouverte
      expect(nichtPlanbar([ma], docs, TYPEN, {}, JETZT, regel)).toEqual([]);
      expect(nichtPlanbar([{ ...ma, funktionen: [] }], docs, TYPEN, { m1: [] }, JETZT, regel)).toEqual([]);
      expect(funktionsLage(docs, TYPEN, [], JETZT, regel)).toEqual([{ funktion: "200", label: "200 HELFER", planbar: true, gruende: [] }]);
      expect(maPlanbarFuerEinsaetze(docs, TYPEN, [], regel, JETZT).planbar).toBe(true);
      // …et la porte dit pareil : Schicht sans fonction ou Schicht Helfer ouvertes, Schicht Sipo fermée
      expect(darfEingeplantWerden(ma, { datum: tag(3) }, k).erlaubt, "Schicht sans fonction : lu Helfer").toBe(true);
      expect(darfEingeplantWerden(ma, { datum: tag(3), funktion: "200 HELFER" }, k).erlaubt).toBe(true);
      expect(darfEingeplantWerden(ma, { datum: tag(3), funktion: "100 SI" }, k).erlaubt).toBe(false);
    }
    // un AUTRE Pflicht manquant (Aufenthaltstitel) : radar, dossier, paie ET porte fermés — la lecture Helfer n'ouvre rien
    const k2 = { maDokumente: akte("t-auf"), dokumentTypen: TYPEN, maFunktionen: {}, stammdaten: STRENG };
    const radar = nichtPlanbar([ma], k2.maDokumente, TYPEN, {}, JETZT, STRENG);
    expect(radar.map((x) => [sperrChipText(x), x.alleFunktionen, x.funktionen, x.gruende.map((g) => g.typId)])).toEqual([["gesperrt", true, [], ["t-auf"]]]);
    expect(funktionsLage(k2.maDokumente, TYPEN, [], JETZT, STRENG).map((x) => [x.funktion, x.planbar])).toEqual([["200", false]]);
    expect(maPlanbarFuerEinsaetze(k2.maDokumente, TYPEN, [], STRENG, JETZT).planbar).toBe(false);
    expect(darfEingeplantWerden(ma, { datum: tag(3) }, k2).erlaubt).toBe(false);
    expect(darfEingeplantWerden(ma, { datum: tag(3), funktion: "200 HELFER" }, k2).erlaubt).toBe(false);
  });
});
