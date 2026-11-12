// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — MATERIAL, LES 8 ÉCRITURES
//  MUETTES « DETTE DÉJÀ NOMMÉE AU 15.08 ».
//
//  Écarté d'un mot : « dette historique inchangée ; les Bewegungen tiennent
//  leur propre Journal Material ». Une dette conservée n'est pas une dette
//  jouée : ce banc APPELLE les portes réelles et mesure les deux journaux.
//
//  CE QUE LE REJEU ÉTABLIT :
//   · l'INVENTAIRE (créer / corriger / supprimer un article) écrit au journal
//     universel — c'est la réparation du 15.08, elle tient toujours ;
//   · une BEWEGUNG écrit dans le Journal Material et PAS au Verlauf central.
//     Ce n'est pas un oubli : c'est le choix du 15.08, gardé ici en creux
//     pour qu'il reste VISIBLE et révocable. Le mouvement n'est pas perdu —
//     on le relit dans `state:material`, et le banc le montre.
//   · `uebersicht` est une LECTURE (avec semis) : elle ne décide rien.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · material", () => {
  it("l'INVENTAIRE trace toujours — créer, corriger, supprimer", async () => {
    const a = (await gespielt(() => materialRepository.inventarSpeichern(
      { rolle: "material", name: "Nachspiel-Kegel", kategorie: "absperrung", bestand: 4 }))).res;
    const f = await gespielt(() => materialRepository.inventarFeld(a.id, "bestand", "9"));
    const d = await gespielt(() => materialRepository.inventarLoeschen(a.id, "Artikel wird nicht mehr geführt"));
    expect(f.neu.length, "une correction de stock est passée en silence").toBeGreaterThan(0);
    expect(d.neu.length, "une suppression d'article est passée en silence").toBeGreaterThan(0);
  });

  // ============================================================
  //  11.09.2026 — LA DÉCISION DU 15.08 EST RENVERSÉE, ET C'EST DIT ICI.
  //
  //  Ce banc portait l'inverse : « une BEWEGUNG écrit dans le Journal Material
  //  et PAS au Verlauf central … gardé ici en creux pour qu'il reste VISIBLE
  //  et révocable », avec ce mot exact — « si quelqu'un l'y ajoute un jour, ce
  //  banc rougira et il faudra LE DIRE, pas le laisser glisser ». Voici le dit.
  //
  //  CE QUI LE RENVERSE : l'ordre de le propriétaire du 11.09.2026 — « l'app doit être
  //  programmée de telle sorte que TOUT soit documentable », et la
  //  documentation d'une Abteilung « doit couvrir tout ce qui s'est fait
  //  pendant le travail et tous les détails ». La sortie et le retour de
  //  matériel sont les deux écritures les plus fréquentes de la maison ; elles
  //  n'existaient que dans l'`audit` INTERNE du module, que seul l'écran
  //  Material-QR sait lire. Ni l'écran Verlauf (« qui a fait quoi »), ni le
  //  Baustellen-Postfach, ni aucun autre lecteur de la maison ne les trouvait
  //  là où toutes les autres se trouvent.
  //
  //  CE QUE CELA COÛTE, et il faut le savoir : la fenêtre vive du journal
  //  universel garde 500 entrées ; les mouvements de matériel vont donc la
  //  faire tourner plus vite. RIEN N'EST PERDU pour autant — ce qui en sort
  //  rejoint les archives (`state:eventlog_archiv`), que la documentation
  //  annuelle relit expressément.
  //
  //  LE REVENIR EN ARRIÈRE TIENT EN UNE LIGNE : retirer le `logEreignis` de
  //  `material/repository.js#bewegungBuchen` et remettre `toBe(0)` ci-dessous.
  //  Ce choix appartient à le propriétaire ; ce banc le garde visible dans les deux
  //  sens.
  // ============================================================
  it("une BEWEGUNG est dans les DEUX journaux : celui du module ET le Verlauf central", async () => {
    const a = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "Nachspiel-Helm", kategorie: "psa", bestand: 10 });
    const { res, neu } = await gespielt(() => materialRepository.bewegungBuchen(
      { artikelId: a.id, typ: "ausgabe", baustelle: "B1", menge: 2,
        wer: "le propriétaire", empfaenger: "Anna", empfaengerId: "ma-1" }));
    expect(res && res.id, "aucun mouvement posé — le banc ne mesure rien").toBeTruthy();
    // ① le mouvement EXISTE, et se relit dans le magasin du module.
    const S = await sGet("state:material", null);
    expect(JSON.stringify(S), "le mouvement n'est nulle part").toContain(res.id);
    // ② …et il laisse SA ligne au journal universel, avec ce qu'il faut pour
    //    la relire six mois plus tard.
    const ligne = neu.find((e) => e.aktion === "ausgabe_gebucht");
    expect(ligne, "la sortie de matériel est redevenue muette au Verlauf central").toBeTruthy();
    expect(ligne.domaene).toBe("material");
    expect(ligne.akteur, "la ligne ne nomme pas qui a sorti le matériel").toBe("le propriétaire");
    expect(ligne.details.artikel).toBe("Nachspiel-Helm");
    expect(ligne.details.menge).toBe(2);
    expect(ligne.details.baustelle).toBe("B1");
    expect(ligne.details.empfaenger, "la ligne ne dit pas à qui").toBe("Anna");
  });

  it("un RETOUR de matériel porte son propre code — la sortie et le retour ne sont pas le même fait", async () => {
    const a = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "Nachspiel-Kelle", kategorie: "sonstiges", bestand: 6 });
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "B1", menge: 3, wer: "le propriétaire", empfaenger: "Anna", empfaengerId: "ma-1" });
    const { neu } = await gespielt(() => materialRepository.bewegungBuchen(
      { artikelId: a.id, typ: "rueckgabe", baustelle: "B1", menge: 3, wer: "le propriétaire" }));
    expect(neu.map((e) => e.aktion)).toContain("rueckgabe_gebucht");
    expect(neu.map((e) => e.aktion)).not.toContain("ausgabe_gebucht");
  });

  it("uebersicht est une LECTURE : elle peut semer, elle ne raconte rien", async () => {
    const { neu } = await gespielt(() => materialRepository.uebersicht());
    expect(neu.length, "une lecture s'est racontée comme une décision").toBe(0);
  });

  it("une Rückgabe SANS photo est refusée à la porte — ni magasin, ni journal", async () => {
    const a = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "Nachspiel-Weste", kategorie: "psa", bestand: 3 });
    const vor = (await verlaufListe()).length;
    await expect(materialRepository.rueckgabeEinreichen(
      { artikelId: a.id, baustelle: "B1", menge: 1, maId: "ma-1", maName: "Anna" })).rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
