// BANC (rouge sur la prod 145305cc56, vert avec le correctif) : Stammdaten offre au Teamleiter « Name » et « × entfernen » d'un Mitarbeiter alors que le serveur (mitarbeiter_umbenennen) et la porte (`verwaltung`) les lui refusent — à verdir par la correction dans src/modules/stammdaten/stammSchirm.js + src/legacy/App.jsx
// ============================================================
//  PARCOURS 019 (11.11.2026) · Teamleiter · Stammdaten › Mitarbeiter.
//
//  JOUÉ (monde de banc, build de prod) :
//  ① Nom « Dorian Hellmann » → « Dorian Hellmann Jr », sortie du champ :
//     app:stammdaten ENREGISTRE le nouveau nom ; toast « Name geändert —
//     Planung und Einträge wurden mitgeführt (155) » (faux) ; puis
//     rpc/mitarbeiter_umbenennen 403 « Keine Berechtigung — Namen ändert, wer
//     die Personalakte pflegt » ; puis 25 × « Keine Berechtigung … Einsatz-
//     tabelle » (une par semaine). Le plan garde l'ancien nom : fiche et plan
//     ne se reconnaissent plus (Unterkunft : « Adresse fehlt » sur la personne).
//  ② « × » → boîte « Mitarbeiter entfernen? … unwiderruflich », mot LÖSCHEN,
//     OK → « Keine Berechtigung … „Personalakte & Verwaltung“ » (deux fois).
//  CAUSE : App.jsx:18404/18516 et :19369 ouvrent ces deux gestes sur
//  `stammGruppeDarf("mitarbeiter")` (= mitarbeiter.write, Teamleiter compris),
//  alors que le renommage exige `schreiben.verwaltung` (migration
//  20261029110100:148) et le retrait la porte `verwaltung`
//  (verwaltungRepository.mitarbeiterEntfernt).
//  ATTENDU : un seul juge pour ces deux gestes, le même que le serveur —
//  `darfPersonalakte(drole)` (stammSchirm.js) = darfSchreiben("verwaltung").
// ============================================================
import { describe, it, expect } from "vitest";
import * as schirm from "../../modules/stammdaten/stammSchirm.js";
import { stammGruppeDarf } from "../../lib/roles.js";
import { rechteDienst } from "../../lib/dienste.js";

describe("parcours 019 · Name et retrait d'un Mitarbeiter : l'écran juge comme le serveur", () => {
  it("constat (vert) : la porte du retrait refuse le Teamleiter, l'écran lui ouvre la ligne", () => {
    expect(stammGruppeDarf("mitarbeiter", "teamleiter")).toBe(true);
    expect(rechteDienst.fehler("verwaltung", "teamleiter")).toMatch(/Personalakte & Verwaltung/);
  });

  it("le juge des gestes « Personalakte » existe et suit la porte `verwaltung`", () => {
    expect(typeof schirm.darfPersonalakte, "stammSchirm.darfPersonalakte(drole)").toBe("function");
    for (const d of ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter", "lohn", "unterkunft"])
      expect(schirm.darfPersonalakte(d), d).toBe(rechteDienst.fehler("verwaltung", d) === null);
  });

  it("Teamleiter : ni renommer ni retirer ; Verwaltung : les deux", () => {
    expect(schirm.darfPersonalakte && schirm.darfPersonalakte("teamleiter")).toBe(false);
    expect(schirm.darfPersonalakte && schirm.darfPersonalakte("verwaltung")).toBe(true);
  });
});
