// ============================================================
//  AGENT DATENCENTER · 03.09.2026 — LA COUCHE DOCUMENT DÉCIDAIT SANS TÉMOIN.
//
//  DÉCISION DE LE PROPRIÉTAIRE (« corrige tout », 03.09.2026). La garde n°158 nommait
//  `datencenter.einstellungenSpeichern` dans sa liste BEKANNT : le centre
//  n'appelait pas le journal universel, ET son module écrit par cette porte
//  unique deux choses de nature très différente —
//   · le TRI et l'ordre des catégories : une préférence d'AFFICHAGE ;
//   · la COUCHE DOCUMENT (`dokumente`) : renommer, re-classer, mettre à la
//     corbeille, restaurer une pièce (Wortlaut 24.07, point 22).
//
//  LA DISTINCTION EST LA CORRECTION, pas un détail : tracer le tri écrirait
//  une ligne de Verlauf par clic de colonne — un journal illisible, donc
//  inutile, exactement le contraire de ce que le n°158 protège (même
//  raisonnement que Q8 pour les deux helpers privés de notifications). Tracer
//  la couche document, en revanche, est obligatoire : elle change ce que TOUT
//  LE MONDE voit du centre, et le Wortlaut 24.07 exige déjà « dans tout les
//  zuordnung il doit avoir le nom et la date ».
//
//  Le banc fait parler le témoin par la porte réelle, puis relit le journal
//  avec le lecteur RÉEL de l'écran Verlauf (`verlaufListe`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { datencenterRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const spuren = () => verlaufListe("datencenter");

describe("DATENCENTER · le tri ne se trace pas, la pièce si", () => {
  it("le socle tient : le centre s'ouvre sur ses valeurs par défaut, journal vide", async () => {
    const e = await datencenterRepository.einstellungen();
    expect(e.sortFeld).toBe("datum");
    expect(await spuren()).toHaveLength(0);
  });

  it("changer le TRI n'écrit aucune ligne — une préférence d'affichage ne décide rien", async () => {
    await datencenterRepository.einstellungenSpeichern({ sortFeld: "name", sortRichtung: "asc" });
    await datencenterRepository.einstellungenSpeichern({ kategorien: ["ln", "tankbeleg"] });
    expect((await datencenterRepository.einstellungen()).sortFeld).toBe("name");
    expect(await spuren(), "le journal se remplit de clics de colonne").toHaveLength(0);
  });

  it("re-classer une pièce laisse UNE trace, avec l'avant, l'après et QUI", async () => {
    await datencenterRepository.dokumentSetzen("ln:2027-02-15|0|1",
      { name: "LN Kaiserslautern", kategorie: "ln" }, "Anna Weber");
    const v = await spuren();
    expect(v, "la couche document décide sans témoin").toHaveLength(1);
    expect(v[0].domaene).toBe("datencenter");
    expect(v[0].aktion).toBe("dokument_zugeordnet");
    expect(v[0].akteur).toBe("Anna Weber");
    expect(v[0].ref).toBe("ln:2027-02-15|0|1");
    expect(v[0].vorher).toBe(null);
    expect(v[0].nachher).toBe("LN Kaiserslautern · ln");
    expect(v[0].details.kategorie).toBe("ln");
  });

  it("renommer ensuite dit ce qui a été remplacé", async () => {
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg", kategorie: "tankbeleg" }, "Anna");
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Tankbeleg Februar" }, "Timon");
    const v = await spuren();
    expect(v).toHaveLength(2);
    expect(v[0].aktion).toBe("dokument_geaendert");
    expect(v[0].akteur).toBe("Timon");
    expect(v[0].vorher).toBe("Beleg · tankbeleg");
    expect(v[0].nachher).toBe("Tankbeleg Februar · tankbeleg");
  });

  it("la CORBEILLE et le retour de corbeille portent chacun leur nom", async () => {
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg", kategorie: "tankbeleg" }, "Anna");
    await datencenterRepository.dokumentSetzen("doc-1", { geloescht: true }, "Anna");
    await datencenterRepository.dokumentSetzen("doc-1", { geloescht: false }, "Timon");
    const v = await spuren();
    expect(v.map((e) => e.aktion))
      .toEqual(["dokument_wiederhergestellt", "dokument_in_papierkorb", "dokument_zugeordnet"]);
    expect(v[1].nachher).toContain("Papierkorb");
    expect(v[0].nachher).not.toContain("Papierkorb");
  });

  it("un patch qui ne dit plus rien retire l'entrée — et le dit", async () => {
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg" }, "Anna");
    await datencenterRepository.dokumentSetzen("doc-1", { name: "" }, "Anna");
    const v = await spuren();
    expect(v[0].aktion).toBe("dokument_zuruecksetzung");
    expect(v[0].nachher).toBe(null);
    expect((await datencenterRepository.einstellungen()).dokumente["doc-1"]).toBeUndefined();
  });

  it("Q20 · SAIN — ré-enregistrer la MÊME pièce ne fabrique pas un second témoin", async () => {
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg", kategorie: "tankbeleg" }, "Anna");
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg", kategorie: "tankbeleg" }, "Anna");
    // La herkunft (nom + date) est réécrite à chaque fois : elle ne fait pas
    // un acte à elle seule, sinon un simple ré-enregistrement mentirait.
    expect(await spuren(), "un faux mouvement n'est pas un acte").toHaveLength(1);
  });

  it("SAIN · sans id, rien n'est écrit — ni magasin, ni journal", async () => {
    expect(await datencenterRepository.dokumentSetzen("", { name: "x" }, "Anna")).toBe(null);
    expect(await spuren()).toHaveLength(0);
  });

  it("SAIN · deux pièces bougent ensemble : DEUX lignes, chacune nomme la sienne", async () => {
    await datencenterRepository.einstellungenSpeichern({
      dokumente: { a: { name: "A", kategorie: "ln" }, b: { name: "B", kategorie: "re" } },
    }, "Anna Weber");
    const v = await spuren();
    expect(v).toHaveLength(2);
    expect(v.map((e) => e.ref).sort()).toEqual(["a", "b"]);
    for (const e of v) expect(e.akteur).toBe("Anna Weber");
  });

  it("n°159 · SAIN — un RÔLE passé comme auteur ne prend pas la place de la personne", () => {
    // Le journal a deux colonnes : QUI, et avec quel rôle. Un appelant qui
    // passe « Master » ne nomme personne — la garde n°159 le range dans
    // `rolle` et laisse « QUI » à l'acteur de session.
    return datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg" }, "Master")
      .then(spuren).then((v) => {
        expect(v[0].akteur).toBe("System");
        expect(v[0].rolle).toBe("Master");
      });
  });

  it("SAIN · la trace suit le fait : le centre porte vraiment ce que le témoin dit", async () => {
    await datencenterRepository.dokumentSetzen("doc-1", { name: "Beleg", kategorie: "tankbeleg" }, "Anna");
    const dok = (await datencenterRepository.einstellungen()).dokumente["doc-1"];
    expect(dok.name).toBe("Beleg");
    expect(dok.zugeordnetVon).toBe("Anna");
    expect((await spuren())[0].nachher).toBe("Beleg · tankbeleg");
  });
});
