// ============================================================
//  VW-17 (TRAIN-42 l.112) — « État "Prüfung nicht möglich" quand la lecture
//  de `state:verwaltung` tombe ». Interrupteur
//  `verwaltung:lesefehler_nicht_planbar`, AUS par défaut.
//
//  LE DÉFAUT, au gel : `useVerwaltung` fait `const daten = q.data || LEER;`
//  — la requête TOMBÉE et la maison SANS pièce rendent le même objet, des
//  listes vides, et le hook n'expose aucun état d'échec. `maPlanbar` juge
//  alors sur du vide : sous le régime par défaut (`nur_abgelaufen`), un
//  homme dont personne n'a pu lire les habilitations ressort PLANBAR.
//
//  L'ATTENDU, allumé : le verdict se ferme et se NOMME, avec le mot que
//  DROITS-FUITES B2 emploie déjà quand les pièces médicales sont masquées —
//  « Prüfung nicht möglich » —, sans découper par fonction (`alleFunktionen`).
//  ÉTEINT : l'app d'aujourd'hui à l'identique.  DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { maPlanbar } from "../logic.js";
import {
  LESEFEHLER_SCHALTER, lesefehlerNichtPlanbarAn, lesefehlerMelden, lesefehlerDa,
  lesefehlerVergessen, verwaltungLesefehlerVerdeckt, maPlanbarBeiLesefehler,
} from "../leseFehlerUrteil.js";

const HOOKS = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
const AN = () => schalterLeserSetzen(() => ({ [LESEFEHLER_SCHALTER]: "ein" }));
const AUS = () => schalterLeserSetzen(() => ({}));

//  Un homme avec une fonction, un type Voraussetzung au catalogue, et le
//  dossier que la lecture tombée produit aujourd'hui : vide.
const TYPEN = [{ id: "t1", name: "Pflichtnachweis", voraussetzung: true, pflicht: true }];
const FUNKTIONEN = ["100 SI"];
const LEERES_DOSSIER = [];

beforeEach(() => { lesefehlerVergessen(); AUS(); });
afterEach(() => { lesefehlerVergessen(); schalterLeserSetzen(null); });

describe("VW-17 · une lecture tombée n'est pas un dossier vide", () => {
  it("① l'interrupteur s'appelle verwaltung:lesefehler_nicht_planbar et est ÉTEINT par défaut", () => {
    expect(LESEFEHLER_SCHALTER).toBe("verwaltung:lesefehler_nicht_planbar");
    expect(lesefehlerNichtPlanbarAn()).toBe(false);
    lesefehlerMelden(true);
    expect(lesefehlerDa(), "le drapeau est posé").toBe(true);
    expect(verwaltungLesefehlerVerdeckt(), "mais personne ne le lit sous AUS").toBe(false);
  });

  it("② ÉTEINT : l'app d'aujourd'hui à l'identique — la lecture tombée passe pour un dossier vide", () => {
    lesefehlerMelden(true);
    const u = maPlanbar(LEERES_DOSSIER, TYPEN, FUNKTIONEN);
    expect(u.planbar, "c'est le défaut mesuré, et il ne bouge pas sans l'interrupteur").toBe(true);
    expect(u.gruende).toEqual([]);
  });

  it("③ ALLUMÉ : la lecture tombée ferme, et se nomme « Prüfung nicht möglich »", () => {
    AN();
    lesefehlerMelden(true);
    const u = maPlanbar(LEERES_DOSSIER, TYPEN, FUNKTIONEN);
    expect(u.planbar).toBe(false);
    expect(u.gruende).toHaveLength(1);
    expect(u.gruende[0]).toMatchObject({ lesefehler: true, nichtMoeglich: true, pruef: "Prüfung nicht möglich" });
  });

  it("④ ALLUMÉ : un dossier qu'on n'a pas lu ne se découpe pas par fonction", () => {
    AN();
    lesefehlerMelden(true);
    const u = maPlanbar(LEERES_DOSSIER, TYPEN, FUNKTIONEN);
    expect(u.gruende[0].funktionen, "aucune fonction nommée").toEqual([]);
    expect(u.alleFunktionen, "donc tout est fermé").toBe(true);
    expect(u.gesperrteFunktionen).toEqual([]);
  });

  it("⑤ ALLUMÉ, la lecture a RÉUSSI : rien ne change", () => {
    AN();
    lesefehlerMelden(false);
    expect(verwaltungLesefehlerVerdeckt()).toBe(false);
    expect(maPlanbar(LEERES_DOSSIER, TYPEN, FUNKTIONEN).planbar).toBe(true);
  });

  it("⑥ le verdict est pur, et de la même forme que maPlanbar", () => {
    const u = maPlanbarBeiLesefehler();
    expect(Object.keys(u).sort()).toEqual(["alleFunktionen", "gesperrteFunktionen", "gruende", "planbar"]);
    expect(u).toEqual(maPlanbarBeiLesefehler());
  });

  it("⑦ le hook DIT l'échec : il le signale et l'expose", () => {
    expect(HOOKS, "le drapeau est posé à chaque rendu").toContain("lesefehlerMelden(q.isError)");
    expect(HOOKS, "et l'échec est exposé aux écrans").toMatch(/lesefehler: q\.isError === true/);
    expect(HOOKS).toMatch(/fehler: q\.isError \? \(q\.error \|\| null\) : null/);
  });

  it("⑧ une erreur de lecture de l'interrupteur vaut ÉTEINT (fail-safe du schalter, pas du verdict)", () => {
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    lesefehlerMelden(true);
    expect(lesefehlerNichtPlanbarAn()).toBe(false);
    expect(verwaltungLesefehlerVerdeckt()).toBe(false);
  });
});
