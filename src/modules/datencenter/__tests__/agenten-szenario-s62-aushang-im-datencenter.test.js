// ============================================================
//  SZENARIO TERRAIN S62 — « Der Aushang, den drei nicht gelesen haben »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md l.2399), TABLEAU D IMPACT :
//
//    | Dateien    | le PDF entre au dossier, pas deux fois | index des fichiers |
//    | Datencenter| document range par origine « Anschlag » | DatencenterView   |
//                                                            | statut `neu`     |
//    signature d echec : « l Anschlag expire disparait AUSSI du Datencenter ».
//
//  CE QUE LE MESUREUR A RENDU (05.09, S62, rouge ④) : « non lue : aucune piece
//  jointe fournie a la publication ». La cellule n a donc pas ete lue a
//  l ecran — mais le code, lui, repond sans ambiguite : AUCUNE source du
//  centre ne lisait `state:anschlaege`. La piece jointe d un Aushang passait
//  par `prepFile`/`saveFile` (le magasin d octets) et s arretait la.
//
//  LA PREUVE QUE CE N EST PAS UNE LECTURE OPTIONNELLE DU SCENARIO : la
//  correction S72 du 05.09 fait deja poser a `anschlaegeRepository.loeschen`
//  un statut `archiviert` SUR CE FICHIER (« le PDF joint reste au Datencenter,
//  statut archiviert »). On tenait donc un cycle de vie pour un document que
//  le centre n a jamais montre — un statut sans document.
//
//  Logique pure + porte `quellen()` sur le magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { sammleDokumente, katMeta, kategorienFuer, KATEGORIEN } from "../logic.js";
import { datencenterRepository } from "../repository.js";

//  L avis de S62 : Pflichtunterweisung du 09.09, PDF de 312 ko, echeance 16.09.
const AUSHANG = {
  id: "an-s62", titel: "P-KETTE-S62 Pflichtunterweisung Sicherungsposten",
  text: "16.09.2026, 07:00, Betriebshof Hanau",
  von: "Nina Brandt", vonRolle: "einsatzleiter",
  zielgruppe: "alle", gueltigBis: "2026-09-16",
  dateiName: "Unterweisung_2026-09.pdf", dateiId: "f-s62",
  ts: "2026-09-09T16:20:00.000Z",
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
});

describe("S62 · la piece jointe d un Aushang entre au Datencenter", () => {
  it("MESURE DU TORT : sans cette source, l avis de S62 ne rend AUCUN document", () => {
    expect(sammleDokumente({}).length).toBe(0);
  });

  it("le PDF entre UNE FOIS, range par son origine, statut `neu`", () => {
    const docs = sammleDokumente({ anschlaege: [AUSHANG] });
    expect(docs.length, "1 entree, pas deux").toBe(1);
    expect(docs[0]).toMatchObject({
      id: "anschlag:an-s62",
      dateiId: "f-s62",
      name: "Unterweisung_2026-09.pdf",
      kategorie: "anschlag",
      bezug: AUSHANG.titel,
      wer: "Nina Brandt",
      startStatus: "neu",
      gueltigBis: "2026-09-16",
    });
    expect(docs[0].herkunft, "on peut remonter a l avis").toMatchObject({ view: "anschlaege", id: "an-s62" });
  });

  it("un avis SANS piece jointe n est pas un document (le texte affiche a son ecran)", () => {
    expect(sammleDokumente({ anschlaege: [{ ...AUSHANG, dateiId: null, dateiName: null }] }).length).toBe(0);
  });

  it("SIGNATURE D ECHEC ECARTEE : l avis EXPIRE quitte le Brett, pas le Datencenter", () => {
    const alt = { ...AUSHANG, gueltigBis: "2020-01-01" };
    const docs = sammleDokumente({ anschlaege: [alt] });
    expect(docs.length, "l expiration ne filtre que la vue des lecteurs").toBe(1);
    expect(docs[0].kategorie).toBe("anschlag");
  });

  it("deux avis, deux pieces — et rien ne se melange avec les autres origines", () => {
    const docs = sammleDokumente({
      anschlaege: [AUSHANG, { ...AUSHANG, id: "an-2", dateiId: "f-2", dateiName: "Plan.pdf" }],
      lohn: [{ id: "l1", fileId: "f-l", monat: "2026-09" }],
    });
    expect(docs.filter((d) => d.kategorie === "anschlag").length).toBe(2);
    expect(docs.filter((d) => d.kategorie === "lohn").length).toBe(1);
    expect(new Set(docs.map((d) => d.id)).size, "aucun id en double").toBe(3);
  });
});

describe("S62 · la categorie se nomme dans les six langues et va au bon bureau", () => {
  it("`katMeta` la trouve — elle n est PAS le repli « Sonstiges »", () => {
    expect(katMeta("anschlag").id).toBe("anschlag");
    expect(katMeta("anschlag").label, "libelle DEJA traduit six fois dans la maison").toBe("Schwarzes Brett");
    //  Le repli de `katMeta` est la DERNIERE entree : une categorie inseree
    //  apres « Sonstiges » aurait casse toutes les inconnues.
    expect(KATEGORIEN[KATEGORIEN.length - 1].id).toBe("sonstiges");
  });

  it("l Einsatzleitung la porte ; la direction voit tout", () => {
    expect(kategorienFuer("einsatzleiter")).toContain("anschlag");
    for (const p of ["master", "chefin", "teamleiter"]) expect(kategorienFuer(p)).toContain("anschlag");
  });

  it("…et le routage NOMME des autres services ne bouge pas d un mot (banc voisin R22/A1)", () => {
    expect(kategorienFuer("verwaltung")).toEqual(["ma_dokument", "au"]);
    expect(kategorienFuer("kraftstoff")).toEqual(["tankbeleg", "anfrage"]);
  });

  it("elle n est pas confidentielle : un profil sans domaine propre la voit (ni sante ni paie)", () => {
    const st = kategorienFuer("statistiker");
    expect(st).toContain("anschlag");
    for (const geheim of ["au", "ma_dokument", "lohn"]) expect(st).not.toContain(geheim);
  });
});

describe("S62 · la porte du centre lit vraiment `state:anschlaege`", () => {
  it("`quellen()` rend les avis du magasin, et le centre en fait un document", async () => {
    await sSet("state:anschlaege", { items: [AUSHANG] });
    const q = await datencenterRepository.quellen();
    expect(Array.isArray(q.anschlaege)).toBe(true);
    expect(q.anschlaege.length).toBe(1);
    const docs = sammleDokumente({ weeks: [], ...q });
    expect(docs.filter((d) => d.kategorie === "anschlag").length).toBe(1);
  });

  it("un magasin absent ne vide pas le centre — il fournit zero document", async () => {
    const q = await datencenterRepository.quellen();
    expect(q.anschlaege).toEqual([]);
    expect(sammleDokumente({ weeks: [], ...q }).length).toBe(0);
  });
});
