// ============================================================
//  C2-KONZEPT (22.12.2026) — clé fix:szenarien_ausfall_fenster_1222 (livrée AUS, fiche docs/schalter/fix-szenarien-ausfall-fenster-1222.md).
//  Constat (capture Chromium de la ville, Planspiel › « Was wäre, wenn? » › « Jemand fällt aus », monde de banc PGlite) : pour
//  TOUTES les personnes, « Für diese Auswahl kann die Simulation nicht rechnen ». Le moteur (resilienz/fragilitaet.js `entfernen`)
//  levait « Verdikt-ID: segment ungültig » : la lecture garde les affectations de la semaine d'AVANT (engagement
//  « 14.12-20.12.26|0|0 ») sans leur besoin, et le moteur cherchait le segment de cet engagement dans les besoins.
//   ① la clé : lue « an » seulement ; erreur → AUS.
//   ② AUS : à l'octet d'hier — avec une affectation hors fenêtre, le moteur lève et l'écran le DIT (rien d'inventé).
//   ③ AN : la même lecture rend exactement le résultat SANS l'affectation hors fenêtre (aucune ligne inventée, aucune perdue).
//   ④ AN sans affectation hors fenêtre : identique à AUS (le filtre ne retire rien).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import * as M from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { SZENARIEN_AUSFALL_FENSTER, ausfallFensterAn } from "../../modules/v2/ansicht/szenarienEcht/schalter.js";

const H = "2026-12-15";
const AN = () => true, AUS = () => false;
const lesen = () => M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
// une personne SANS double affectation (MA-01 en a une, lundi : un autre chemin du banc c3)
function person(w) { return M.personenDerWoche(w).map((p) => p.schluessel).find((k) => k !== "e01" && !/MA-01/.test(String(k))); }
// la même lecture, plus UNE affectation de la semaine d'avant pour cette personne (besoin absent de la fenêtre)
function mitAlter(w, k) {
  const e = w.l.a.eingabe;
  const eigene = e.zuteilungen.find((z) => z.ressourceId === k);
  const alt = { ...eigene, engagementId: "07.12-13.12.26|0|0" };
  return { ...w, l: { ...w.l, a: { ...w.l.a, eingabe: { ...e, zuteilungen: [...e.zuteilungen, alt] } } } };
}

describe("① la clé", () => {
  beforeEach(() => _readFromFuerBank(null));
  afterAll(() => _readFromFuerBank(null));
  it("lue « an » seulement ; absente, autre valeur ou carte illisible : AUS", () => {
    expect(SZENARIEN_AUSFALL_FENSTER).toBe("fix:szenarien_ausfall_fenster_1222");
    expect(ausfallFensterAn()).toBe(false);
    _readFromFuerBank({ [SZENARIEN_AUSFALL_FENSTER]: "aus" }); expect(ausfallFensterAn()).toBe(false);
    _readFromFuerBank({ [SZENARIEN_AUSFALL_FENSTER]: "an" }); expect(ausfallFensterAn()).toBe(true);
  });
});

describe("② ③ ④ « Jemand fällt aus » avec une affectation hors fenêtre", () => {
  it("le cas existe dans la lecture de banc (une personne sans double affectation, avec des Schichten)", () => {
    const w = lesen(); const k = person(w);
    expect(k).toBeTruthy();
    expect(w.l.a.eingabe.zuteilungen.some((z) => z.ressourceId === k)).toBe(true);
  });
  it("② AUS : le moteur lève, l'écran le dit (rien d'inventé, aucune ligne)", () => {
    const w = lesen(); const k = person(w);
    const r = M.ausfall(mitAlter(w, k), k, { fenster: AUS });
    //  hier : le repli du moteur échoue ; le texte d'hier nomme la double affectation déjà là (MA-01, lundi) ou « kann nicht rechnen »
    expect(typeof r.fehler).toBe("string");
    expect(r.fehler).toMatch(/kann die Simulation (hier )?(nicht )?rechnen/);
    expect(r.zeilen).toEqual([]);
  });
  it("③ AN : exactement le résultat de la lecture sans l'affectation hors fenêtre", () => {
    const w = lesen(); const k = person(w);
    const ohne = M.ausfall(w, k, { fenster: AUS });
    expect(ohne.fehler).toBeUndefined();
    const r = M.ausfall(mitAlter(w, k), k, { fenster: AN });
    expect(r.fehler).toBeUndefined();
    expect(JSON.stringify(r)).toBe(JSON.stringify(ohne));
  });
  it("④ AN sans affectation hors fenêtre : identique à AUS, pour chaque personne", () => {
    const w = lesen();
    for (const p of M.personenDerWoche(w)) expect(JSON.stringify(M.ausfall(w, p.schluessel, { fenster: AN }))).toBe(JSON.stringify(M.ausfall(w, p.schluessel, { fenster: AUS })));
  });
  it("la lecture n'est pas modifiée (aucune écriture)", () => {
    const w = mitAlter(lesen(), person(lesen())); const avant = JSON.stringify(w.l.a.eingabe);
    M.ausfall(w, person(w), { fenster: AN });
    expect(JSON.stringify(w.l.a.eingabe)).toBe(avant);
  });
});
