// ============================================================
//  LAUF 4 · ANC · DÉCISION C (tour 6) : les lectures sans zustand ni wert
//  ne se lisent pas sur bestaetigung.zeile
//
//  Le lot avait porté vers bestaetigung.zeile (SchichtBestaetigung.jsx:72)
//  des lectures de l'onglet Plan du Mitarbeiter qui ne nomment aucun état lu.
//  La ligne n'affiche que la pastille d'état de la confirmation (LABEL), la
//  mention « in Vertretung », le bandeau des changements et les boutons de
//  réponse ; elle n'est pas rendue pour une Schicht supprimée ou un jour
//  désactivé (`return null`, :62). Seules restent sur la ligne les lectures
//  dont la porte écrit cette confirmation (bestaetigungRepository.antwort) :
//  la valeur lue est la pastille. Les 15 autres gardent leur nom de
//  8da506a72 (« mitarbeiter-schicht-bestaetigen »), introuvables.
//  Tour 7 (objection de relecture du tour 6), grille « la porte écrit-elle
//  state:conf2 pour ce MA ? » : rueckRepository.validieren l'écrit
//  (repository.js:770-797, entrée { st: rueck.antwort } de wendeRueckAn,
//  rueck.js:178), la pastille LABEL[st] la montre : einsatzleiter-unbest-valider
//  revient sur la ligne. Les 14 autres restent rendues (erfassen n'écrit
//  qu'une Rückmeldung offen ; Plan, Lohn, pas de porte).
//  Le banc lit la SOURCE du Drehbuch et du composant.
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const D = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/";
const lire = (f) => readFileSync(resolve(process.cwd(), f), "utf8");
const geste = (f, id) => JSON.parse(lire(D + f)).gesten.find((g) => g.id === id);

const RENDUS = [
  ["2026-11-26.v3.json", "2026-11-26|mitarbeiter|cloche-lesen|M04#v3", 1],
  ["2026-11-26.v3.json", "2026-11-26|einsatzleiter|vorschlag-annehmen|kw49#v3", 1],
  ["2026-11-26.v3.json", "2026-11-26|teamleiter|funktion|teamleiter-plan-kasten#v3", 1],
  ["2026-11-27.v3.json", "2026-11-27|einsatzleiter|tag-duplizieren|B03#v3", 1],
  ["2026-11-28.v3.json", "2026-11-28|master|funktion|befehl-r1#v3", 1],
  ["2026-11-28.v3.json", "2026-11-28|einsatzleiter|funktion|einsatzleiter-plan-equipe-affecter#v3", 0],
  ["2026-11-28.v3.json", "2026-11-28|einsatzleiter|funktion|einsatzleiter-plan-jour-desactiver#v3", 1],
  ["2026-11-28.v3.json", "2026-11-28|einsatzleiter|funktion|einsatzleiter-plan-schicht-supprimer#v3", 0],
  ["2026-11-29.v3.json", "2026-11-29|gf|funktion|chefin-bestaetigung-stellvertretend#v3", 1],
  ["2026-11-29.v3.json", "2026-11-29|gf|funktion|chefin-ma-ansicht#v3", 1],
  ["2026-11-29.v3.json", "2026-11-29|einsatzleiter|funktion|einsatzleiter-plan-semaine-copier#v3", 1],
  ["2026-11-30.v3.json", "2026-11-30|lohn|funktion|lohn-konfig-auto#v3", 1],
  ["2026-12-02.v3.json", "2026-12-02|mitarbeiter|f5-doppelklick|M13#v3", 0],
  ["2026-12-02.v3.json", "2026-12-02|einsatzleiter|zeile-wiederherstellen|B05-M02#v3", 1],
];

// Gardés : la porte est bestaetigungRepository.antwort, la valeur lue est la
// réponse elle-même, rendue par la pastille LABEL[status.st] de la ligne.
const GARDES = [
  ["2026-11-26.kontrolle.json", "2026-11-26|mitarbeiter|ohne-grund|bestaetigungRepository.antwort#kontrolle", 0],
  ["2026-11-26.kontrolle.json", "2026-11-26|mitarbeiter|passage|bestaetigungRepository.antwort#kontrolle", 0],
  ["2026-11-26.kontrolle.json", "2026-11-26|mitarbeiter|veraltet|bestaetigungRepository.antwort#kontrolle", 0],
  ["2026-11-26.kontrolle.json", "2026-11-26|mitarbeiter|veraltet|bestaetigungRepository.antwort#kontrolle", 1],
  ["2026-12-04.kontrolle.json", "2026-12-04|mitarbeiter|ohne-m2|bestaetigungRepository.antwort#kontrolle", 0],
  ["2026-11-30.v3.json", "2026-11-30|mitarbeiter|funktion|mitarbeiter-cloche#v3", 1],
];

// Remis au tour 7 : la porte écrit state:conf2 pour le MA lu.
const REMIS = [
  ["2026-11-29.v3.json", "2026-11-29|einsatzleiter|funktion|einsatzleiter-unbest-valider#v3", 1, "rueckRepository.validieren"],
];
// Portes des rendus : aucune n'écrit state:conf2 pour le MA lu.
const PORTES_SANS_CONF2 = new Set([null, undefined, "planungRepository.writeWeekZusammengefuehrt",
  "planungRepository.writeIndex", "rueckRepository.erfassen", "lohnRepository.konfigSetzen"]);

describe("ANC · décision C : lectures sans zustand ni wert hors de bestaetigung.zeile", () => {
  for (const [f, id, i] of RENDUS) {
    it(`${id} lesen[${i}] : nom d'origine, sans ankerQuelle`, () => {
      const g = geste(f, id);
      expect(g).toBeTruthy();
      const l = g.lesen[i];
      expect(l.schirm).toBe("ma-tab:plan");
      expect(l.anker).toBe("mitarbeiter-schicht-bestaetigen");
      expect(l.ankerQuelle).toBeUndefined();
      expect(l.zustand).toBeUndefined();
      expect(l.wert).toBeUndefined();
      expect(PORTES_SANS_CONF2.has(g.tor)).toBe(true);
    });
  }
  for (const [f, id, i, tor] of REMIS) {
    it(`${id} lesen[${i}] : remis sur bestaetigung.zeile, la porte écrit conf2 pour ce MA`, () => {
      const g = geste(f, id);
      expect(g.tor).toBe(tor);
      const l = g.lesen[i];
      expect(l.profil).toBe("mitarbeiter");
      expect(l.schirm).toBe("ma-tab:plan");
      expect(l.anker).toBe("bestaetigung.zeile");
      expect(l.ankerQuelle).toBe("src/modules/bestaetigung/components/SchichtBestaetigung.jsx:72");
    });
  }
  it("validieren écrit state:conf2 avec { st: rueck.antwort } ; erfassen n'écrit que la Rückmeldung", () => {
    const r = lire("src/modules/bestaetigung/repository.js");
    const v = r.slice(r.indexOf("async validieren("), r.indexOf("async validieren(") + 2600);
    expect(v).toMatch(/wendeRueckAn\(basis, rueck, anwendungen\)/);
    expect(v).toMatch(/await sSet\(CONF2_KEY, \{ \.\.\.conf2, \[k\]:/);
    const e = r.slice(r.indexOf("async erfassen("), r.indexOf("async validieren("));
    expect(e).toMatch(/await sSet\(RUECK_KEY,/);
    const ez = e.slice(0, e.indexOf("async ", 10) > 0 ? e.indexOf("async ", 10) : e.length);
    expect(ez).not.toMatch(/sSet\(CONF2_KEY/);
    expect(lire("src/modules/bestaetigung/rueck.js")).toContain("const eintrag = { st: rueck.antwort, ts, quelle:");
  });
  for (const [f, id, i] of GARDES) {
    it(`${id} lesen[${i}] : gardé, la porte écrit la réponse lue sur la pastille`, () => {
      const g = geste(f, id);
      expect(g.tor).toBe("bestaetigungRepository.antwort");
      expect(g.akteur.profil).toBe("mitarbeiter");
      expect(g.lesen[i].anker).toBe("bestaetigung.zeile");
    });
  }
  it("la ligne n'est pas rendue sans Schicht effective, et porte la pastille de la réponse", () => {
    const s = lire("src/modules/bestaetigung/components/SchichtBestaetigung.jsx");
    expect(s).toContain('data-anker="bestaetigung.zeile"');
    expect(s).toMatch(/if \(!e \|\| !e\.wirk \|\| \(!e\.wirk\.zaehlt && !e\.unbestaetigt\)\) return null;/);
    expect(s).toMatch(/\(LABEL\[st\] \|\| LABEL\.offen\)/);
  });
});
