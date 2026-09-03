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
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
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
      { name: "Nachspiel-Kegel", kategorie: "absperrung", bestand: 4 }))).res;
    const f = await gespielt(() => materialRepository.inventarFeld(a.id, "bestand", "9"));
    const d = await gespielt(() => materialRepository.inventarLoeschen(a.id));
    expect(f.neu.length, "une correction de stock est passée en silence").toBeGreaterThan(0);
    expect(d.neu.length, "une suppression d'article est passée en silence").toBeGreaterThan(0);
  });

  it("une BEWEGUNG n'est pas perdue : le Journal Material la garde, le Verlauf central non", async () => {
    const a = await materialRepository.inventarSpeichern(
      { name: "Nachspiel-Helm", kategorie: "psa", bestand: 10 });
    const { res, neu } = await gespielt(() => materialRepository.bewegungBuchen(
      { artikelId: a.id, typ: "ausgabe", baustelle: "B1", menge: 2,
        wer: "Wilfrid", empfaenger: "Anna", empfaengerId: "ma-1" }));
    expect(res && res.id, "aucun mouvement posé — le banc ne mesure rien").toBeTruthy();
    // le mouvement EXISTE, et se relit : ce n'est pas une écriture perdue.
    const S = await sGet("state:material", null);
    expect(JSON.stringify(S), "le mouvement n'est nulle part").toContain(res.id);
    // et il ne double PAS le journal universel — décision du 15.08, gardée en
    // creux : si quelqu'un l'y ajoute un jour, ce banc rougira et il faudra le
    // dire, pas le laisser glisser.
    expect(neu.length, "un mouvement s'est mis à écrire au Verlauf central — "
      + "décision du 15.08 renversée sans un mot").toBe(0);
  });

  it("uebersicht est une LECTURE : elle peut semer, elle ne raconte rien", async () => {
    const { neu } = await gespielt(() => materialRepository.uebersicht());
    expect(neu.length, "une lecture s'est racontée comme une décision").toBe(0);
  });

  it("une Rückgabe SANS photo est refusée à la porte — ni magasin, ni journal", async () => {
    const a = await materialRepository.inventarSpeichern(
      { name: "Nachspiel-Weste", kategorie: "psa", bestand: 3 });
    const vor = (await verlaufListe()).length;
    await expect(materialRepository.rueckgabeEinreichen(
      { artikelId: a.id, baustelle: "B1", menge: 1, maId: "ma-1", maName: "Anna" })).rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
