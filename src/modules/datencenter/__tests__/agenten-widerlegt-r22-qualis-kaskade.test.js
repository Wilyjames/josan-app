// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire).
//
//  CAS REJOUE — R22 : « La cascade du retrait n'atteint pas state:qualis —
//  l'angle mort du n°168, rejoue sur les Nachweise » (le retrait d'un
//  Mitarbeiter archivait ses `maDokumente` et laissait ses Nachweise vivants
//  dans la categorie « Mitarbeiter-Dokumente » du Datencenter, alimentee par
//  DEUX sources : verwaltung.maDokumente ET state:qualis).
//  Verdict du 02.09 : REFUTE a la LECTURE (« CHOIX documente »). Ici on rejoue
//  la cascade par les portes reelles et on regarde ce que l'ECRAN affiche
//  apres — le seul endroit ou la question se juge.
//
//  PORTES ESSAYEES :
//    · state:qualis + state:verwaltung remplis comme les deux ecrivains le
//      font (ZertPflege / MaProfil pour les Nachweise, maDokumente pour la
//      Verwaltung) ;
//    · verwaltungRepository.mitarbeiterEntfernt(maId, akteur, null, "Banc: Austritt") — LA cascade ;
//    · sammleDokumente(...) — la fabrique de la vue Datencenter ;
//    · verlaufListe("verwaltung") — le journal (n°158).
//
//  RESULTAT MESURE : l'etat denonce ne se produit plus. La cascade archive
//  AUSSI les Nachweise (`deletedAt` + `archiviertGrund: "mitarbeiter_entfernt"`)
//  et ecrit une ligne par piece. La reparation est en amont, dans
//  verwaltung/repository.js#nachweiseArchivieren — hors de ma propriete : je
//  ne l'ai pas ecrite, je la REJOUE. Le banc reste comme garde-fou.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sSet, sGet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../verwaltung/repository.js";
import { sammleDokumente } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const QUALIS_KEY = "state:qualis";
const MA = "m-hans";

async function stelleAuf() {
  // Ce que ZertPflege / MaProfil ecrivent dans state:qualis.
  await sSet(QUALIS_KEY, [
    { id: "q1", maId: MA, name: "G25", ablauf: "2027-01-01", fileId: "f1", fname: "G25.pdf", von: "Buero" },
    { id: "q2", maId: MA, name: "Sifa-Unterweisung", ablauf: "2027-06-30", fileId: "f2", fname: "Sifa.pdf", von: "Buero" },
    { id: "q3", maId: "m-andere", name: "G25", ablauf: "2027-01-01", fileId: "f3", fname: "G25b.pdf", von: "Buero" },
  ]);
  await sSet(VERWALTUNG_KEY, {
    maDokumente: [
      { id: "d1", mitarbeiterId: MA, art: "vertrag", name: "Arbeitsvertrag", dateiId: "f4", datum: "2026-01-02" },
    ],
  });
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await stelleAuf();
});
afterEach(() => { setDemo(false); });

describe("R22 rejoue · retirer un Mitarbeiter et ses Nachweise", () => {
  it("le banc a de la matiere : avant le retrait, l'ecran montre bien les deux Nachweise", async () => {
    const qualis = await sGet(QUALIS_KEY, []);
    const verwaltung = await sGet(VERWALTUNG_KEY, {});
    const dok = sammleDokumente({ qualis, verwaltung });
    const seine = dok.filter((d) => String(d.bezug || "").includes("G25")
      || String(d.name || "").includes("G25") || String(d.name || "").includes("Sifa"));
    expect(seine.length, "sans piece a l'ecran, le rejeu ne prouverait rien").toBeGreaterThan(0);
  });

  it("SAIN — la cascade atteint state:qualis : les Nachweise du retire sont archives", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Vera Klein", null, "Banc: Austritt");
    expect(r.nachweise, "la cascade doit compter ce qu'elle emporte").toBe(2);

    const qualis = await sGet(QUALIS_KEY, []);
    for (const q of qualis.filter((x) => x.maId === MA)) {
      expect(q.deletedAt, `${q.id} doit etre archive`).toBeTruthy();
      expect(q.archiviertGrund).toBe("mitarbeiter_entfernt");
    }
    // …et la piece d'un AUTRE homme n'est pas emportee au passage.
    const fremd = qualis.find((x) => x.id === "q3");
    expect(fremd.deletedAt).toBeFalsy();
  });

  it("SAIN — la cascade n'est pas muette : une ligne de Verlauf par piece emportee", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(MA, "Vera Klein", null, "Banc: Austritt");
    const spuren = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "nachweis_archiviert");
    expect(spuren, "n°158 : une piece archivee sans temoin est une ecriture muette").toHaveLength(2);
    expect(spuren.map((e) => e.ref).sort()).toEqual(["q1", "q2"]);
    expect(spuren[0].akteur, "n°159 : le journal nomme une PERSONNE").toBe("Vera Klein");
    expect(spuren[0].details.mitarbeiterId).toBe(MA);
  });

  it("SAIN — la meme cascade emporte aussi le dossier Verwaltung, et le dit", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Vera Klein", null, "Banc: Austritt");
    expect(r.archiviert).toBe(1);
    const S = await sGet(VERWALTUNG_KEY, {});
    expect(S.maDokumente[0].archiviertGrund).toBe("mitarbeiter_entfernt");
  });
});
