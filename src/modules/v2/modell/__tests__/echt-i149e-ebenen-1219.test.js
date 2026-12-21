// ============================================================
//  V2 · MODELL · banc C1 « VRAIES données » (i149e, 19.12.2026) — concept 5.1 (les quatorze niveaux du modèle).
//  Règle C1 : la clé concept:v2_echte_daten_1217 = « an » est POSÉE (avec concept:v2_modell_ebenen_1219 AN) et l'entrée réelle
//  du moteur est jouée. modellStand / ebenePruefen sont PURS : leur entrée réelle = les objets lus. Le lecteur réel est simulé
//  derrière `datenWahl` ; Kopie = la référence fictive du banc ebenen-1219 (un véhicule « v1 » sans faits).
//  Données inventées, aucun nom de personne. Aucune horloge : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { EBENEN, modellStand, ebenePruefen } from "../ebenen.js";
import { V2_MODELL_EBENEN, v2ModellEbenenAn } from "../schalterEbenen.js";
import { V2_ECHTE_DATEN, v2EchteDatenAn, datenWahl } from "../../anschluss/schalter.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const AN = { [ECHTE_DATEN]: "an", [V2_MODELL_EBENEN]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => karte(AN));
afterEach(() => schalterLeserSetzen(null));
const lesen = (kopie, echt) => datenWahl({ fiktiv: () => kopie, echt: () => echt });
const json = (x) => JSON.stringify(x);

const KOPIE = [{ art: "fahrzeug", id: "v1" }];
const ECHT = [
  { art: "person", id: "MA-0042", qualifikationen: ["SiPo"], verfuegbar: true, bestaetigungen: ["KW51"], abwesenheitGrund: "geheim" },
  { art: "person", id: "MA-0077", qualifikationen: ["SA"], verfuegbar: true },
  { art: "fahrzeug", id: "F7", verfuegbar: true, plaetze: 5, fahrer: "MA-0042", abfahrt: "05:30", ankunft: "06:40" },
  { art: "dokument", typ: "G25", objekt: "MA-0042", aussteller: "Arbeitsmedizin", gueltigBis: "2027-03-31", pruefung: "geprueft", nachweis: "Scan" },
  { art: "projekt", menge: 120, einheit: "Std." },
];
const ECHT_TEXTE = {
  person: "Person: 1 geprüft · 1 offen · 0 unbekannt",
  fahrzeug: "Fahrzeug und Fahrt: 1 geprüft · 0 offen · 0 unbekannt",
  dokument: "Dokument oder Pflicht: 1 geprüft · 0 offen · 0 unbekannt",
  projekt: "Projekt, Los und LV-Position: 0 geprüft · 0 offen · 1 unbekannt",
};
const text = (s, art) => s.find((x) => x.art === art).text;

describe("concept 5.1 · les quatorze niveaux — vraies données (concept:v2_echte_daten_1217 AN, concept:v2_modell_ebenen_1219 AN)", () => {
  it("clés : les deux AN ; le relais prend le lecteur réel", () => {
    expect(V2_ECHTE_DATEN).toBe(ECHTE_DATEN);
    expect([v2EchteDatenAn(), v2ModellEbenenAn()]).toEqual([true, true]);
    expect(lesen(KOPIE, ECHT).echt).toBe(true);
  });
  it("réel : chaque niveau lu dit la VRAIE valeur ; un niveau sans objet lu dit « nicht gelesen »", () => {
    const s = modellStand(lesen(KOPIE, ECHT).daten);
    expect(s).toHaveLength(14);
    for (const [art, t] of Object.entries(ECHT_TEXTE)) expect(text(s, art)).toBe(t);
    expect(text(s, "unterkunft")).toBe("Unterkunft: nicht gelesen");
    expect(s.filter((x) => x.text.endsWith("nicht gelesen")).map((x) => x.art)).toHaveLength(10);
    // le motif d'absence lu ne sort jamais ; le projet sans identité est « unbekannt », jamais inventé
    const p = ebenePruefen("person", ECHT[0]);
    expect([p.zustand, p.objekt.abwesend, "abwesenheitGrund" in p.objekt]).toEqual(["geprueft", true, false]);
    expect(ebenePruefen("projekt", ECHT[4]).nichtGelesen).toEqual(["id"]);
  });
  it("source manquante : les 14 niveaux « nicht gelesen », jamais « 0 geprüft » ni la Kopie", () => {
    for (const quelle of [null, undefined, []]) {
      const s = modellStand(quelle);
      expect(s.map((x) => x.text)).toEqual(EBENEN.map((e) => `${e.titel}: nicht gelesen`));
      expect(json(s.map((x) => x.text))).not.toMatch(/geprüft|offen|unbekannt/);
    }
  });
  it("contre-épreuve : Kopie forcée (clé réelle AUS) → sortie ≠ réelle, les vraies valeurs absentes", () => {
    const echt = modellStand(lesen(KOPIE, ECHT).daten).map((x) => x.text);
    karte({ ...AN, [ECHTE_DATEN]: "aus" });
    const w = lesen(KOPIE, ECHT);
    const k = modellStand(w.daten).map((x) => x.text);
    expect(w.echt).toBe(false);
    expect(k).not.toEqual(echt);
    for (const t of Object.values(ECHT_TEXTE)) expect(k).not.toContain(t);
  });
});
