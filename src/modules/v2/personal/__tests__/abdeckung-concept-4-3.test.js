// concept 4.3 — « Ce que le correctif de couverture résout déjà » (clé `hotfix:abdeckung_1214`, fiche N23).
// Le concept exige : la V2 CONSERVE les trois états (valable · incertain · exclu), dit combien de postes seraient pourvus
// si les incertitudes se levaient, vérifie l'UNICITÉ des affectations entre fonctions (un dossier reconnu peut rendre
// un agent admissible sur deux postes concurrents ; sa disponibilité physique reste unique), et rejoue les DEUX
// valeurs de la clé avec des dossiers complets, incomplets et expirés.
// Rien n'est réécrit : la chaîne existante lecteur (lesen/personenLesen.js) → moteur (motor.js) est rejouée telle quelle.
// Les juges de la maison sont INJECTÉS (comme le lecteur l'exige) : des doublures qui suivent la règle documentée de
// lib/hotfixAbdeckung1214.js, sans importer ce fichier (il charge des modules qui chargent la paie).
// Monde fictif : personnes A, B, C ; aucun nom réel, aucun motif.
import { describe, it, expect } from "vitest";
import { personenLesen } from "../lesen/personenLesen.js";
import { personalPruefen, ZUSTAND } from "../motor.js";
import { seg, bedarf } from "./_welt.js";

const TAG = "2026-12-14";
const FRUEH = seg(TAG, "07:00", "15:00");   // 8 Std., heure de Berlin
const MIN = 8 * 60;

// Les trois dossiers du concept, pour la fonction « 100 » :
//  A complet   : titre au registre, pièce valable et contrôlée ;
//  B incomplet : aucun titre au registre, pièce « wird geprüft » (vérification pas encore rendue) ;
//  C expiré    : titre expiré, aucune Prüfung valable de remplacement.
const DOSSIER = {
  A: { register: "ja", schein: "ja", planbar: { planbar: true } },
  B: { register: "fehlt", schein: "offen", planbar: { planbar: false, gruende: [{ nichtMoeglich: true }] } },
  C: { register: "abgelaufen", schein: "abgelaufen", planbar: { planbar: false, gruende: [{ abgelaufen: true }] } },
};
const richter = {
  abwesenheitAm: () => null,
  schulungAm: () => null,
  qualifikationFuer: (q, name) => DOSSIER[name].register,
  scheinLage: (q, ma) => DOSSIER[ma.name].schein,
  maPlanbar: (docs) => DOSSIER[docs[0].mitarbeiterId].planbar,
  // la règle de lib/hotfixAbdeckung1214.js `nurNichtGeprueft` : un refus dont TOUS les motifs sont « nicht möglich »
  nurNichtGeprueft: (u) => !!u && !u.planbar && Array.isArray(u.gruende) && u.gruende.length > 0 && u.gruende.every((g) => g.nichtMoeglich === true || g.lesefehler === true),
};
const lesen = (wer, abdeckungAn) => personenLesen({
  mitarbeiter: wer.map((x) => ({ id: x, name: x })), sd: {}, qualis: [], antraege: [], schulungen: [],
  maDokumente: wer.map((x) => ({ mitarbeiterId: x, typId: "t" })), dokumentTypen: [{ id: "t" }],
  verf: Object.fromEntries(wer.map((x) => [x, { [TAG]: "ja" }])), tage: [TAG], funktionen: ["100"], richter, abdeckungAn,
});
// deux postes CONCURRENTS (même créneau, deux chantiers), une fonction chacun
const ZWEI = [bedarf("E1", [["100"]], FRUEH), bedarf("E2", [["100"]], FRUEH)];
const pruefen = (wer, abdeckungAn, bedarfe = ZWEI) => {
  const { ressourcen, quellen } = lesen(wer, abdeckungAn);
  return personalPruefen({ bedarfe, ressourcen, quellen });
};
const lage = (r, id) => {
  const f = r.ressourcen.find((x) => x.id.includes(id)).eigenschaften.funktionen["100"];
  return ["gueltig", "offen", "abgelaufen", "gesperrt"].filter((k) => f[k].length);
};

describe("concept 4.3 · les trois états conservés (dossiers complet, incomplet, expiré)", () => {
  it("clé an : A valable, B incertain (« offen », jamais exclu ni compté sûr), C exclu (expiré sans preuve de remplacement)", () => {
    const r = lesen(["A", "B", "C"], true);
    expect(lage(r, "A")).toEqual(["gueltig"]);
    expect(lage(r, "B")).toEqual(["offen"]);
    expect(lage(r, "C")).toEqual(["abgelaufen"]);
  });
  it("clé aus : la règle d'avant — B sans titre n'est pas candidat, C reste exclu, A inchangé", () => {
    const r = lesen(["A", "B", "C"], false);
    expect(lage(r, "A")).toEqual(["gueltig"]);
    expect(lage(r, "B")).toEqual([]);
    expect(lage(r, "C")).toEqual(["abgelaufen"]);
  });
  it("aucun motif de pièce n'est recopié dans la sortie", () => {
    expect(JSON.stringify(lesen(["A", "B", "C"], true))).not.toMatch(/nichtMoeglich|abgelaufen":true/);
  });
});

describe("concept 4.3 · combien de postes si les incertitudes se levaient", () => {
  it("clé an : 2 postes besetzbar (16 Std.), 1 seul bereit (8 Std.) — l'écart est exactement le poste de B à confirmer", () => {
    const p = pruefen(["A", "B", "C"], true);
    expect(p.summe.postenGesamt).toBe(2);
    expect(p.summe.postenBesetzt).toBe(2);
    expect(p.summe.minutenBesetzbar).toBe(2 * MIN);
    expect(p.summe.minutenBereit).toBe(MIN);
    const zuB = p.zuteilungen.filter((z) => z.ressourceId.includes("B"));
    expect(zuB).toHaveLength(1);
    expect(zuB[0].sicher).toBe(false);
    expect(p.verdikte.map((v) => v.zustand).sort()).toEqual([ZUSTAND.BEREIT, ZUSTAND.ZU_BESTAETIGEN].sort());
    expect(p.zuteilungen.some((z) => z.ressourceId.includes("C"))).toBe(false);
  });
  it("clé aus : 1 poste sur 2, besetzbar = bereit = 8 Std. ; le second poste manque", () => {
    const p = pruefen(["A", "B", "C"], false);
    expect(p.summe.postenBesetzt).toBe(1);
    expect(p.summe.postenFehlend).toBe(1);
    expect(p.summe.minutenBesetzbar).toBe(MIN);
    expect(p.summe.minutenBereit).toBe(MIN);
  });
});

describe("concept 4.3 · unicité : admissible sur deux postes concurrents, présent sur un seul", () => {
  for (const an of [true, false]) {
    it(`clé ${an ? "an" : "aus"} : A seul, deux postes au même créneau → un seul pourvu, l'autre dit « nur an einer Stelle »`, () => {
      const p = pruefen(["A"], an);
      expect(p.zuteilungen.filter((z) => z.ressourceId.includes("A"))).toHaveLength(1);
      expect(p.summe.postenBesetzt).toBe(1);
      expect(p.summe.postenFehlend).toBe(1);
      const texte = p.verdikte.flatMap((v) => v.gruende.map((g) => g.code));
      expect(texte).toContain("RESSOURCE_GETEILT");
    });
  }
  it("deux fonctions du MÊME chantier au même créneau : A ne tient pas les deux sans Doppelfunktion", () => {
    const p = pruefen(["A"], true, [bedarf("E1", [["100", 2]], FRUEH)]);
    expect(p.summe.postenGesamt).toBe(2);
    expect(p.zuteilungen.filter((z) => z.ressourceId.includes("A"))).toHaveLength(1);
  });
  it("aucune personne n'apparaît deux fois sur des créneaux qui se chevauchent (A, B, C, clé an)", () => {
    const p = pruefen(["A", "B", "C"], true);
    const ids = p.zuteilungen.map((z) => z.ressourceId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
