// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ITEM ECARTE, mot pour mot : « statistik — 1 ecriture muette
//  (kostenmodellZuruecksetzen) / Reparation due a l'agent du module ; le
//  `kostenmodellSetzen:64` cite par l'item a ete repare pendant ma passe. »
//  Le verdict venait d'un detecteur de texte qui, de son propre aveu (voir
//  l'en-tete de agenten-spur-stille-schreibungen), avalait la queue du
//  fichier sur la DERNIERE methode — et `kostenmodellZuruecksetzen` est
//  precisement la derniere ligne de la facade. On rejoue donc le geste.
//
//  L'ETAT DENONCE : revenir au standard de la maison pour une categorie de
//  couts change le chantier d'atterrissage de TOUS ses couts — des milliers
//  d'euros bougent d'un geste — sans une ligne au journal universel.
//
//  PORTE REELLE : statistikRepository.kostenmodellSetzen /
//  kostenmodellZuruecksetzen (celles du panneau Kostenmodell), sur le
//  magasin de la maison. Le journal n'est pas moque.
//
//  VERDICT MESURE : SAIN. Les deux portes ecrivent leur ligne, et la remise
//  au standard dit ce qu'elle EFFACE (vorher = la regle qui vient de tomber),
//  ce qui est exactement ce qui manquait pour relire un chiffre du mois
//  d'avant. Le banc reste comme garde-fou.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("REJEU · statistik — le modele de couts", () => {
  it("① kostenmodellZuruecksetzen : la remise au standard dit ce qu'elle efface (defaut non reproduit)", async () => {
    await statistikRepository.kostenmodellSetzen(
      { kategorie: "kraftstoff", wirkung: "direkt", akteur: "Anna Weber" });
    const avant = (await verlaufListe("statistik")).length;

    const e = await statistikRepository.kostenmodellZuruecksetzen(
      { kategorie: "kraftstoff", akteur: "Bernd Kraus", grund: "Tankkarten wieder je Baustelle" });

    // le magasin a REELLEMENT bouge : la categorie a quitte le modele
    expect(e.kostenmodell.kraftstoff).toBeUndefined();
    expect((await statistikRepository.uebersicht()).einstellungen.kostenmodell.kraftstoff)
      .toBeUndefined();

    const log = await verlaufListe("statistik");
    expect(log.length, "des milliers d'euros changent de chantier : une ligne").toBe(avant + 1);
    const zur = log.find((x) => x.aktion === "kostenmodell_zurueckgesetzt");
    expect(zur, "revenir au standard est une decision : elle se journalise").toBeTruthy();
    expect(zur.akteur).toBe("Bernd Kraus");
    expect(zur.ref).toBe("kraftstoff");
    expect(zur.vorher, "sans la regle d'avant, on ne relit plus le mois passe").toBe("direkt");
    expect(zur.nachher).toBeNull();
    expect(zur.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("② kostenmodellSetzen : la pose nomme la regle d'avant et la regle d'apres", async () => {
    await statistikRepository.kostenmodellSetzen(
      { kategorie: "material", wirkung: "direkt", akteur: "Anna Weber" });
    await statistikRepository.kostenmodellSetzen(
      { kategorie: "material", wirkung: "pauschal_tage", akteur: "Anna Weber" });

    const gesetzt = (await verlaufListe("statistik"))
      .filter((e) => e.aktion === "kostenmodell_gesetzt");
    expect(gesetzt, "deux reglages, deux lignes").toHaveLength(2);
    const zweiter = gesetzt.find((e) => e.nachher === "pauschal_tage");
    expect(zweiter.vorher).toBe("direkt");
    expect(zweiter.ref).toBe("material");
  });

  it("③ le refus de la porte n'ecrit ni le magasin ni le journal", async () => {
    const avant = (await verlaufListe("statistik")).length;
    await expect(statistikRepository.kostenmodellSetzen(
      { kategorie: "material", wirkung: "erfunden", akteur: "Anna Weber" }))
      .rejects.toThrow(/Wirkung/);
    await expect(statistikRepository.kostenmodellSetzen(
      { kategorie: "", wirkung: "direkt", akteur: "Anna Weber" }))
      .rejects.toThrow(/Kategorie/);
    expect((await verlaufListe("statistik")).length,
      "rien n'a bouge : rien ne doit etre dit").toBe(avant);
    expect((await statistikRepository.uebersicht()).einstellungen.kostenmodell.material)
      .toBeUndefined();
  });

  it("④ remettre au standard une categorie qui n'y etait pas se dit quand meme — sans mentir sur l'avant", async () => {
    const e = await statistikRepository.kostenmodellZuruecksetzen(
      { kategorie: "unterkunft", akteur: "Bernd Kraus", grund: "Haus-Standard bestätigt" });
    expect(e.kostenmodell.unterkunft).toBeUndefined();
    const zur = (await verlaufListe("statistik"))
      .find((x) => x.aktion === "kostenmodell_zurueckgesetzt");
    expect(zur, "l'ecriture a eu lieu (herkunft posee) : elle se dit").toBeTruthy();
    // Forme canonique de lib/verlauf.js : quand NI l'avant NI l'apres n'existe,
    // le couple n'est pas ecrit du tout — le journal se tait plutot que de
    // poser deux `null` qui se liraient comme « la regle est passee de rien a
    // rien ». On mesure donc l'absence, pas un null.
    expect(zur.vorher ?? null, "il n'y avait pas de regle : le journal ne doit pas en inventer une")
      .toBeNull();
    expect("vorher" in zur, "aucun statut a raconter : la paire n'est pas ecrite").toBe(false);
  });
});
