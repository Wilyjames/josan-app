// ============================================================
//  TRAIN 42 · G4 (P100) — « LA PASTILLE D'UN BEREICH OUVRE L'ONGLET QUI
//  PORTE LE COMPTE », côté Material : les DEUX appelants de C7.
//  La porte et la clé `ui:bereich_pastille_ziel` sont portées par RAPPELS
//  (src/modules/gemeinsam/ModulBereiche.jsx) ; moi je porte les appelants.
//
//  CE BANC NE MESURE QUE L'ÉTAT « AUS », et il le fait exprès : la forme
//  que `ModulBereiche` attendra de ses appelants n'est pas encore fixée
//  (s-droits37 propose `zahlReiter {bereichId: seg}` ; M4 tranche). Ce
//  qu'on peut déjà fixer, et qui ne bougera pas : sous AUS, les comptes
//  des pastilles sont EXACTEMENT ceux d'aujourd'hui, et le clic ouvre
//  toujours le premier onglet du Bereich. La part « AN » viendra avec sa
//  propre mesure quand la forme sera connue.
//
//  LE POINT DUR, écrit ici pour qu'il ne se perde pas : les deux pastilles
//  qui comptent vraiment ADDITIONNENT deux onglets.
//   · « planung » = Engpässe (onglet `woche`) + Rückgaben zu prüfen (`ar`) ;
//   · « pruefen » = Rückgaben zu prüfen + Vorschläge, deux onglets aussi.
//  « L'onglet qui porte le compte » n'a donc pas de réponse unique tant que
//  la somme reste une somme. (Question posée à M5 le 14.11, …39mz.)
//  Données inventées.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MAT_BEREICHE, MATQR_BEREICHE } from "../matBereiche.js";
import { ersterReiterIn } from "../../gemeinsam/modulBereiche.js";

const KOPF = readFileSync(new URL("../components/MaterialModulKopf.jsx", import.meta.url), "utf8");
const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const BEREICHE = readFileSync(new URL("../../gemeinsam/ModulBereiche.jsx", import.meta.url), "utf8");

/** Le contenu de l'objet passé à `zahlen={{ … }}`, sans rien supposer des AUTRES props :
 *  un `zahlReiter` voisin, le jour où il existera, ne doit pas casser cette mesure. */
const zahlenObjekt = (src) => {
  const i = src.indexOf("zahlen={{");
  expect(i, "l'appelant passe bien un objet `zahlen`").toBeGreaterThan(-1);
  const j = src.indexOf("}}", i);
  return src.slice(i + "zahlen={{".length, j);
};

describe("G4 · AUS — les comptes des pastilles de Material ne bougent pas", () => {
  it("MaterialModulKopf : planung = Engpässe + Rückgaben zu prüfen, lager = unter Mindest, miete = fällig", () => {
    const z = zahlenObjekt(KOPF);
    expect(z).toContain("planung: knapp + pruef");
    expect(z).toContain("lager: unterMindest");
    expect(z).toContain("miete: mieteFaellig");
  });

  it("MaterialVerfolgung (QR-Zentrale) : pruefen = Prüfungen + Vorschläge, ueberblick = überfällig", () => {
    const z = zahlenObjekt(VERF);
    expect(z).toContain("pruefen: offenePruefungen.length + vorschlaege.length");
    expect(z).toContain("ueberblick: kz.ueberfaellig || 0");
  });
});

describe("G4 · AUS — le clic ouvre toujours le premier onglet du Bereich", () => {
  it("la porte d'aujourd'hui ouvre `ersterReiterIn`, sans regarder la pastille", () => {
    expect(BEREICHE).toContain("onWahl(ersterReiterIn(bereiche, b.id, da))");
  });
  it("Material : planung → woche, lager → bestand, miete → miete", () => {
    expect(ersterReiterIn(MAT_BEREICHE, "planung", () => true)).toBe("woche");
    expect(ersterReiterIn(MAT_BEREICHE, "lager", () => true)).toBe("bestand");
    expect(ersterReiterIn(MAT_BEREICHE, "miete", () => true)).toBe("miete");
  });
  it("Material-QR : le premier onglet de chaque Bereich, tel qu'il est aujourd'hui", () => {
    for (const b of MATQR_BEREICHE) {
      expect(ersterReiterIn(MATQR_BEREICHE, b.id, () => true)).toBe(b.segs[0]);
    }
  });
});

describe("G4 · le point dur — une pastille, deux onglets", () => {
  it("« planung » couvre woche ET ar : la somme ne désigne pas un onglet", () => {
    const b = MAT_BEREICHE.find((x) => x.id === "planung");
    expect(b.segs).toEqual(["woche", "ar"]);
    expect(zahlenObjekt(KOPF)).toMatch(/planung:\s*knapp\s*\+\s*pruef/);
  });
});
