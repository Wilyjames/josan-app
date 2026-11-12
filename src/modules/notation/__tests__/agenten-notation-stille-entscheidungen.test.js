// ============================================================
//  NOTATION · CLORE UNE STELLUNGNAHME SANS LE DIRE A PERSONNE.
//
//  CE QUI L'A FAIT NAITRE. Le banc SPUR (src/__tests__/agenten-spur-stille-
//  schreibungen.test.js, A13) a compte DIX-HUIT decisions muettes le 02.09 ;
//  une etait ici : `stellungnahmeStatus`. La voisine `schuldEntscheiden`, deux
//  methodes plus bas, tracait deja son ancien -> nouveau au journal universel
//  (n°158) ; cette porte-ci — celle du bouton « erledigt » — ecrivait
//  (`sSet`) et ne laissait rien.
//
//  Ce qu'elle decide n'est pas rien : clore une Stellungnahme, c'est ARRETER
//  de reclamer leur version des faits a des hommes NOMMES dans une affaire qui
//  pese sur leur note (`verursacher`). Six mois plus tard, la note est basse
//  et le journal universel ne sait ni QUI a clos, ni QUAND.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « toutes les corrections ». La porte ecrit
//  desormais ancien -> nouveau au Verlauf. Le CHIFFRE de la note n'en sort
//  pas (Wortlaut 32 : la note reste interne) — on nomme le dossier, pas le
//  bareme.
//
//  Ce banc ne lit PAS le texte des sources : il joue le repository sur le
//  backend kv en memoire, puis relit par `verlaufListe`, le lecteur REEL de
//  l'ecran Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const affaire = () => notationRepository.stellungnahmeSpeichern({
  baustelle: "A7", betreff: "Beschaedigte Absperrung", verursacher: ["m1", "m2"],
});

const eintraege = async (aktion) =>
  (await verlaufListe("notation")).filter((e) => e.aktion === aktion);

describe("NOTATION · A13 — clore une Stellungnahme", () => {
  it("« erledigt » inscrit ancien -> nouveau au Verlauf, avec le dossier nomme", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt", wer: "le propriétaire" });

    const [e] = await eintraege("stellungnahme_status_geaendert");
    expect(e, "clore une Stellungnahme ne laisse aucune trace").toBeTruthy();
    // Cahier §1 : QUAND, QUI, ancien -> nouveau.
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur).toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
    expect(e.vorher, "l'etat d'avant la cloture manque").toBe("offen");
    expect(e.nachher).toBe("erledigt");
    expect(e.ref).toBe(s.id);
    expect(e.details).toMatchObject({ betreff: "Beschaedigte Absperrung",
      baustelle: "A7", verursacher: 2 });
  });

  it("la trace nomme le DOSSIER, jamais le chiffre de la note (Wortlaut 32)", async () => {
    const s = await affaire();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "le propriétaire" });
    await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt", wer: "le propriétaire" });

    const [e] = await eintraege("stellungnahme_status_geaendert");
    const texte = JSON.stringify(e.details);
    for (const verboten of ["delta", "punkte", "malus", "gesamt", "note"])
      expect(texte.toLowerCase(), `la cloture divulgue « ${verboten} »`).not.toContain(verboten);
    // La note, elle, reste comptee dans le module — la trace ne la remplace pas.
    const { bewertungEreignisse } = await notationRepository.uebersicht();
    expect(bewertungEreignisse.filter((x) => x.refId === s.id)).toHaveLength(1);
  });

  it("`wer` reste FACULTATIF : sans lui, l'acteur de session repond de la cloture", async () => {
    // 03.09.2026 — lecture prudente : aucun ecran ne passe encore `wer`
    // (StellungnahmeBereich.jsx l.319). On n'invente pas d'auteur, on reprend
    // celui que le login a declare (n°159).
    const s = await affaire();
    await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt" });
    const [e] = await eintraege("stellungnahme_status_geaendert");
    expect(e.akteur).toBe("le propriétaire");
    expect(e.nachher).toBe("erledigt");
  });

  it("REOUVRIR une affaire close se trace aussi — sinon le retour serait muet", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt", wer: "Anna" });
    await notationRepository.stellungnahmeStatus({ id: s.id, status: "offen", wer: "le propriétaire" });
    const alle = await eintraege("stellungnahme_status_geaendert"); // plus recent d'abord
    expect(alle.length, "le retour en arriere ne s'ajoute pas au journal").toBe(2);
    expect(alle[0]).toMatchObject({ vorher: "erledigt", nachher: "offen", akteur: "le propriétaire" });
    expect(alle[1]).toMatchObject({ vorher: "offen", nachher: "erledigt", akteur: "Anna" });
  });

  it("une affaire INTROUVABLE n'ecrit rien — ni au magasin, ni au Verlauf", async () => {
    await expect(notationRepository.stellungnahmeStatus({ id: "gibt-es-nicht", status: "erledigt" }))
      .rejects.toThrow(/nicht gefunden/);
    expect((await eintraege("stellungnahme_status_geaendert")).length).toBe(0);
  });
});
