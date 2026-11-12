// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ORDRE DE LE PROPRIÉTAIRE : « tout ce qui a ete mis en faux positif doit etre
//  REJOUE et RE-EVALUE ». L'item ecarte disait, mot pour mot :
//    « dateien — 2 ecritures muettes (statusSetzen, fotoHinzufuegen) /
//      Reparation due a l'agent du module (cluster dateien, 1 item). »
//  Il a ete range dans `nicht` SANS que personne ne joue le geste : le banc
//  d'origine (agenten-spur-stille-schreibungen) LIT le texte des sources, il
//  n'appelle rien. Un verdict rendu sur du texte n'est pas un verdict.
//
//  CE BANC NE LIT AUCUN FICHIER. Il ouvre le magasin en memoire (MEM/DEMO,
//  la maison), appelle les DEUX portes reelles du module — celles que
//  DateiEingang / BaustellenPostfach appellent — et va regarder le journal
//  universel (lib/verlauf.js, non moque). L'etat denonce est : « le magasin
//  a bouge, le Verlauf n'a rien ».
//
//  VERDICT MESURE : SAIN. Les deux portes nomment leur acte. Ce banc reste
//  comme GARDE-FOU : si un jour l'appel a logEreignis disparait de l'une des
//  deux, c'est ici que ca rougit — et cette fois par le GESTE, pas par une
//  expression reguliere sur le texte de la source.
//
//  Portes essayees (toutes celles que l'app offre sur ce magasin) :
//    dateienRepository.statusSetzen / wiederherstellen (facade du meme acte)
//    dateienRepository.fotoHinzufuegen / fotoLoeschen (la paire depot/retrait)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { dateienRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("REJEU · dateien — les deux ecritures dites muettes", () => {
  it("① statusSetzen : le soft-delete d'une piece laisse SA ligne au Verlauf (defaut non reproduit)", async () => {
    const avant = (await verlaufListe("dateien")).length;
    await dateienRepository.statusSetzen("dok-42", "in_bearbeitung", "Anna Weber");
    await dateienRepository.statusSetzen("dok-42", "geloescht", "Anna Weber");

    const log = await verlaufListe("dateien");
    expect(log.length, "le magasin a bouge deux fois, le journal doit avoir deux lignes")
      .toBe(avant + 2);

    const weg = log.find((e) => e.aktion === "datei_status_geloescht");
    expect(weg, "le retrait de l'Eingang ne dit personne").toBeTruthy();
    expect(weg.akteur).toBe("Anna Weber");
    expect(weg.ref).toBe("dok-42");
    expect(weg.vorher).toBe("in_bearbeitung");
    expect(weg.nachher).toBe("geloescht");
    expect(weg.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // le magasin a REELLEMENT bouge — sinon la trace parlerait d'un fait nul
    expect((await dateienRepository.statusList())["dok-42"].status).toBe("geloescht");
  });

  it("② statusSetzen : reposer le MEME statut n'ecrit rien — ni au journal, ni un acte de plus", async () => {
    await dateienRepository.statusSetzen("dok-7", "archiviert", "Anna Weber");
    const apres1 = (await verlaufListe("dateien")).length;
    await dateienRepository.statusSetzen("dok-7", "archiviert", "Anna Weber"); // double-clic / F5
    expect((await verlaufListe("dateien")).length,
      "un no-op ne decide rien : il ne doit pas remplir le journal").toBe(apres1);
  });

  it("③ wiederherstellen : la facade passe par la MEME porte et trace aussi", async () => {
    await dateienRepository.statusSetzen("dok-9", "geloescht", "Anna Weber");
    await dateienRepository.wiederherstellen("dok-9", "Bernd Kraus");
    const zurueck = (await verlaufListe("dateien")).find((e) => e.aktion === "datei_status_neu");
    expect(zurueck, "restaurer une piece est un acte : il doit se lire").toBeTruthy();
    expect(zurueck.akteur).toBe("Bernd Kraus");
    expect(zurueck.vorher).toBe("geloescht");
  });

  it("④ fotoHinzufuegen : le DEPOT nomme son auteur, sa piece et son chantier", async () => {
    await dateienRepository.fotoHinzufuegen("bau-nord", {
      fileId: "f-100", name: "Gleisbereich (vorher)", note: "vor Beginn", von: "Anna Weber" });
    const log = await verlaufListe("dateien");
    const dep = log.find((e) => e.aktion === "foto_hinzugefuegt");
    expect(dep, "deposer une photo de chantier ecrit le dossier : ca se journalise").toBeTruthy();
    expect(dep.akteur).toBe("Anna Weber");
    expect(dep.dateien).toEqual(["f-100"]);
    expect(dep.details.baustelleKey).toBe("bau-nord");
    expect((await dateienRepository.fotosList())["bau-nord"]).toHaveLength(1);
  });

  it("⑤ fotoHinzufuegen : le rejeu IDENTIQUE (le double-clic) ne fait ni ligne ni jumeau ; la version NOMMEE, si", async () => {
    await dateienRepository.fotoHinzufuegen("bau-nord", {
      fileId: "f-100", name: "Gleisbereich", note: "", von: "Anna Weber" });
    const apres1 = (await verlaufListe("dateien")).length;
    await dateienRepository.fotoHinzufuegen("bau-nord", {
      fileId: "f-100", name: "Gleisbereich", note: "", von: "Anna Weber" });
    expect((await verlaufListe("dateien")).length, "double-clic : un seul acte").toBe(apres1);
    expect((await dateienRepository.fotosList())["bau-nord"], "un seul exemplaire").toHaveLength(1);

    await dateienRepository.fotoHinzufuegen("bau-nord", {
      fileId: "f-100", name: "Gleisbereich (nach)", note: "abgenommen", von: "Anna Weber" });
    const maj = (await verlaufListe("dateien")).find((e) => e.aktion === "foto_aktualisiert");
    expect(maj, "une seconde version NOMMEE est un acte — elle se dit").toBeTruthy();
    expect(maj.vorher).toContain("Gleisbereich");
    expect(maj.nachher).toContain("abgenommen");
  });

  it("⑥ la paire depot/retrait est SYMETRIQUE : les deux moities du magasin parlent", async () => {
    await dateienRepository.fotoHinzufuegen("bau-sued", {
      fileId: "f-200", name: "Baugrube", von: "Anna Weber" });
    await dateienRepository.fotoLoeschen("bau-sued", "foto-f-200", "Bernd Kraus", "", "Doppelt hochgeladen");
    const aktionen = (await verlaufListe("dateien")).map((e) => e.aktion);
    expect(aktionen).toContain("foto_hinzugefuegt");
    expect(aktionen).toContain("foto_geloescht");
    expect((await dateienRepository.fotosList())["bau-sued"]).toHaveLength(0);
  });
});
