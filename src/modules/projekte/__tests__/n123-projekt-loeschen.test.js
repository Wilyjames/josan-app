// ============================================================
//  13.08 · DÉFAUT n°123 — UN PROJET NE POUVAIT PAS ÊTRE SUPPRIMÉ.
//
//  Trouvé en finissant S-150 (« suppression par les chemins normaux »), au
//  moment précis où il fallait effacer `FINALTEST-PROJEKT-001` et `-002` :
//  il n'y avait pas de chemin.
//
//  `projekteRepository.loeschen(id, akteur, grund)` existe pourtant depuis
//  toujours, et bien fait : motif obligatoire, écriture sérialisée,
//  journalisation au Verlauf. **Aucun écran ne l'appelait.**
//
//      grep "\.loeschen(" → aucun appelant pour projekte
//
//  Deuxième famille de ce journal — une fonction complète, et personne pour
//  l'appeler. Comme le n°31, le n°52, le n°113 : ce n'est pas la logique qui
//  manque, c'est le bouton. Conséquence concrète : une Maßnahme créée par
//  erreur, un doublon, un projet de test restaient là pour toujours.
//
//  CE QUI NE PART PAS : les Baustellen du projet. Un chantier existe
//  indépendamment de la Maßnahme qui le regroupe — c'est la leçon du n°121,
//  où confondre « ce qui n'a plus d'objet » et « ce qui survit » aurait
//  détruit ce que personne n'avait demandé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

describe("n°123 · une Maßnahme a une porte de sortie", () => {
  it("① le repository sait supprimer — il savait déjà", () => {
    expect(REPO).toMatch(/async loeschen\(id, akteur, grund\)/);
  });

  it("② …et l'écran l'appelle enfin", () => {
    expect(ECRAN, "c'est tout le défaut : la fonction sans appelant")
      .toMatch(/projekteRepository\.loeschen\(projekt\.id, akteur/);
  });

  it("③ un bouton mène à cette porte", () => {
    expect(ECRAN).toMatch(/onClick=\{projektLoeschen\}/);
  });

  it("④ le garde-fou est celui des Baustellen : le mot LÖSCHEN", () => {
    const b = ECRAN.slice(ECRAN.indexOf("const projektLoeschen"), ECRAN.indexOf("const erfassen"));
    expect(b).toMatch(/wort:\s*tt\("LÖSCHEN"\)/);
    expect(b, "et la boîte de la maison, jamais window.confirm").toMatch(/await frage\(/);
    // Un APPEL, pas la mention : le commentaire du fichier cite la fenêtre
    // système justement pour dire qu'on ne s'en sert pas.
    expect(ECRAN).not.toMatch(/window\.confirm\(/);
  });

  it("⑤ le MOTIF est exigé — le repository le réclame, l'écran le demande", () => {
    const b = ECRAN.slice(ECRAN.indexOf("const projektLoeschen"), ECRAN.indexOf("const erfassen"));
    expect(b).toMatch(/eingabe:\s*\{[^}]*pflicht:\s*true/);
    expect(REPO, "sans motif, la suppression est refusée")
      .toMatch(/if \(!clean\(grund\)\) throw new Error/);
  });

  it("⑥ le projet est NOMMÉ avant qu'on le détruise", () => {
    const b = ECRAN.slice(ECRAN.indexOf("const projektLoeschen"), ECRAN.indexOf("const erfassen"));
    expect(b).toMatch(/projekt\.titel \|\| projekt\.pnr/);
    expect(b, "on ne fait pas taper un mot magique pour un acte anonyme (n°122)")
      .toMatch(/text:\s*nomme/);
  });

  it("⑦ le dialogue dit ce qui part ET ce qui reste", () => {
    const b = ECRAN.slice(ECRAN.indexOf("const projektLoeschen"), ECRAN.indexOf("const erfassen"));
    expect(b, "les Nachträge partent avec").toMatch(/projektNachtraege\.length/);
    expect(b, "les Baustellen, elles, survivent — leçon du n°121")
      .toMatch(/bleiben bestehen/);
  });

  it("⑧ la suppression part au Verlauf, avec son motif", () => {
    expect(REPO).toMatch(/aktion: "projekt_geloescht"/);
    expect(REPO).toMatch(/grund: clean\(grund\)/);
  });

  it("⑨ seul un profil qui écrit peut supprimer", () => {
    const i = ECRAN.indexOf("onClick={projektLoeschen}");
    expect(ECRAN.slice(Math.max(0, i - 400), i), "le bouton est sous condition de droit")
      .toMatch(/darfProjekt &&/);   // PJ-01 (07.11.2026) : supprimer un PROJET relève de « Projekte & Kataloge » (`darfProjekt`), plus du circuit Nachtrag (`darfSchreiben`)
  });

  it("⑩ l'écran se referme après coup — on ne reste pas sur un objet mort", () => {
    const b = ECRAN.slice(ECRAN.indexOf("const projektLoeschen"), ECRAN.indexOf("const erfassen"));
    expect(b).toMatch(/setOffenId\(null\)/);
  });
});
