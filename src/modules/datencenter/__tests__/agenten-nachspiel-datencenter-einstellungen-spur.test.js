// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  ITEM ECARTE, mot pour mot : « datencenter — 1 ecriture muette
//  (einstellungenSpeichern) / Reparation due a l'agent du module ; aucun
//  cluster « datencenter » dans la liste — la garde la nomme desormais. »
//  Le verdict venait d'un detecteur qui LIT le texte des sources. On rejoue
//  le geste par la porte reelle.
//
//  CETTE PORTE ECRIT POUR DEUX RAISONS, et il faut les mesurer separement —
//  c'est tout l'objet du rejeu :
//    · le TRI (sortFeld / sortRichtung) — une preference d'AFFICHAGE ;
//    · la COUCHE DOCUMENT (`dokumente`) — renommer, re-classer, mettre a la
//      corbeille, restaurer. Ca, c'est une decision : elle change ce que
//      TOUT LE MONDE voit du centre, et le n°129 exige qu'on nomme LA piece.
//
//  VERDICT MESURE : SAIN. La couche DOCUMENT trace, une ligne par piece qui
//  a bouge, avec son nom d'avant et son nom d'apres. Le tri ne trace pas, et
//  c'est ecrit noir sur blanc dans l'en-tete du repository comme une regle
//  assumee (« une ligne de Verlauf par clic de colonne noierait le journal »).
//  Le banc epingle LES DEUX moities : si un jour la couche document
//  redevenait muette, ou si le tri se mettait a ecrire une ligne par clic,
//  c'est ici que ca rougit.
//
//  RESTE OUVERT, non tranche ici (voir `offen`) : le tri est stocke dans une
//  clef PARTAGEE (state:datencenter), donc un clic de colonne change l'ordre
//  pour tout le monde. C'est une question de portee de la preference, pas de
//  trace — elle appartient a le propriétaire, pas a ce banc.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { datencenterRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

describe("REJEU · datencenter — l'unique porte d'ecriture du centre", () => {
  it("① la COUCHE DOCUMENT trace : reclasser une piece nomme la piece, l'avant et l'apres", async () => {
    const avant = (await verlaufListe("datencenter")).length;
    await datencenterRepository.dokumentSetzen("dok-1",
      { name: "Rechnung 4711", kategorie: "rechnung" }, "Anna Weber");

    const log = await verlaufListe("datencenter");
    expect(log.length, "une piece a bouge : une ligne").toBe(avant + 1);
    const zu = log.find((e) => e.aktion === "dokument_zugeordnet");
    expect(zu, "classer une piece est une decision : elle se journalise").toBeTruthy();
    expect(zu.akteur).toBe("Anna Weber");
    expect(zu.ref, "le n°129 exige que LA piece soit nommee").toBe("dok-1");
    expect(zu.nachher).toContain("Rechnung 4711");
    expect(zu.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // le magasin a REELLEMENT bouge
    expect((await datencenterRepository.einstellungen()).dokumente["dok-1"].name)
      .toBe("Rechnung 4711");
  });

  it("② la corbeille et la restauration portent DEUX verbes differents", async () => {
    await datencenterRepository.dokumentSetzen("dok-1", { name: "Rechnung 4711" }, "Anna Weber");
    await datencenterRepository.dokumentSetzen("dok-1", { geloescht: true }, "Bernd Kraus");
    await datencenterRepository.dokumentSetzen("dok-1", { geloescht: false }, "Bernd Kraus");

    const aktionen = (await verlaufListe("datencenter")).map((e) => e.aktion);
    expect(aktionen).toContain("dokument_in_papierkorb");
    expect(aktionen).toContain("dokument_wiederhergestellt");
    const korb = (await verlaufListe("datencenter"))
      .find((e) => e.aktion === "dokument_in_papierkorb");
    expect(korb.akteur).toBe("Bernd Kraus");
    expect(korb.nachher).toContain("Papierkorb");
  });

  it("③ un enregistrement qui ne change RIEN de la piece n'ecrit pas de ligne (Q20)", async () => {
    await datencenterRepository.dokumentSetzen("dok-1", { name: "Rechnung 4711" }, "Anna Weber");
    const apres1 = (await verlaufListe("datencenter")).length;
    await datencenterRepository.dokumentSetzen("dok-1", { name: "Rechnung 4711" }, "Anna Weber");
    expect((await verlaufListe("datencenter")).length,
      "seule la herkunft a bouge : ce n'est pas un acte").toBe(apres1);
  });

  it("④ le TRI, lui, n'ecrit pas de ligne — c'est une preference d'affichage, et c'est assume", async () => {
    const avant = (await verlaufListe("datencenter")).length;
    await datencenterRepository.einstellungenSpeichern({ sortFeld: "name", sortRichtung: "asc" });
    expect((await datencenterRepository.einstellungen()).sortFeld,
      "le magasin, lui, a bien change").toBe("name");
    expect((await verlaufListe("datencenter")).length,
      "un clic de colonne ne remplit pas le journal").toBe(avant);
  });

  it("⑤ un patch MIXTE (tri + document) ne perd pas la piece : le tri passe, la piece se dit", async () => {
    await datencenterRepository.einstellungenSpeichern(
      { sortFeld: "kategorie", dokumente: { "dok-9": { name: "Lieferschein", kategorie: "ls" } } },
      "Anna Weber");
    const e = await datencenterRepository.einstellungen();
    expect(e.sortFeld).toBe("kategorie");
    expect(e.dokumente["dok-9"].name).toBe("Lieferschein");
    const zu = (await verlaufListe("datencenter")).find((x) => x.ref === "dok-9");
    expect(zu, "la piece a bouge dans le meme geste : elle doit se lire").toBeTruthy();
    expect(zu.akteur).toBe("Anna Weber");
  });
});
