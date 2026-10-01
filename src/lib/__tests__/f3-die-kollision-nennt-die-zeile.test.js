// ============================================================
//  01.10.2026 · F3 (update 14, clauses 218 a 220 ; Wortlaut 277 et 281)
//  LE MESSAGE DE COLLISION NOMME LA LIGNE.
//
//  LE LIVRABLE, mot pour mot : « le message ne se produit plus qu'entre deux
//  appareils sur la MEME LIGNE d'une table, et IL NOMME LA LIGNE ». La
//  premiere moitie est mesuree par le banc f3-die-zeile-schreibt-zuerst (deux
//  appareils sur deux lignes, deux gestes qui passent). Celle-ci est l'autre
//  moitie : quand le refus arrive quand meme, il dit DE QUI il parle.
//
//  CE QUE LE BANC EPINGLE, ET POURQUOI. La phrase de la maison (« Ein anderes
//  Gerat war schneller … ») est epinglee mot pour mot par deux autres bancs
//  depuis le 06.08 ; ce module n'a jamais eu le droit de la toucher, et il ne
//  l'a pas. Le banc le REMESURE ici, parce qu'un ajout en tete est exactement
//  la facon dont une phrase epinglee se perd.
//
//  AUCUN NOM REEL : « … Muster », « … Beispiel ».
// ============================================================
import { describe, it, expect } from "vitest";
import { kollisionsMeldung, zeilenText, schluesselText } from "../kollisionsText.js";

const PHRASE = "Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert.";

describe("F3 ① la désignation d'une ligne — et rien d'inventé", () => {
  it("une ligne de `mitarbeiter` se dit par sa table et son nom", () => {
    const z = zeilenText({ tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" });
    expect(z.text).toBe("Mitarbeiter Anton Muster");
    expect(z.roh).toBe("mitarbeiter|ma-01");
  });

  it("sans nom, la CLEF se dit — jamais un « Unbekannt » qui aurait l'air d'un fait", () => {
    const z = zeilenText({ tabelle: "mitarbeiter", id: "ma-09", name: null });
    expect(z.text).toBe("Mitarbeiter ma-09");
    expect(zeilenText({ tabelle: "mitarbeiter", id: "ma-09", name: "  " }).text).toBe("Mitarbeiter ma-09");
  });

  it("une table hors de la liste ne reçoit PAS de nom de table", () => {
    const z = zeilenText({ tabelle: "irgendwas", id: "x-1", name: "Carla Muster" });
    expect(z.text).toBe("Carla Muster");
    expect(z.roh).toBe("irgendwas|x-1");
  });

  it("les deux tables de paie ont leur nom, dans les six langues", () => {
    expect(zeilenText({ tabelle: "lohn_stundensaetze", id: "ma-01", name: "Anton Muster" }).text)
      .toBe("Stundenlöhne Anton Muster");
    expect(zeilenText({ tabelle: "lohn_funktionszusaetze", id: "100 SI", name: "100 SI" }).text)
      .toBe("Funktionszuschläge 100 SI");
  });

  it("rien du tout rend rien du tout — et ne lève pas", () => {
    expect(zeilenText(null)).toEqual({ text: "", roh: "" });
    expect(zeilenText(undefined).text).toBe("");
    expect(zeilenText({}).text).toBe("");
    expect(zeilenText("ma-01").text).toBe("");
    expect(zeilenText({ tabelle: "mitarbeiter" }).text).toBe("");
  });
});

describe("F3 ② le message — la ligne devant, la phrase intacte", () => {
  it("sans ligne connue, le message est EXACTEMENT celui du 28.09", () => {
    expect(kollisionsMeldung("app:stammdaten", PHRASE)).toBe(`„Stammdaten“: ${PHRASE}`);
    expect(kollisionsMeldung("state:xyz", PHRASE)).toBe(PHRASE);
    // Et le troisième argument absent se comporte comme avant, sans exception.
    expect(kollisionsMeldung("app:stammdaten", PHRASE, null)).toBe(`„Stammdaten“: ${PHRASE}`);
    expect(kollisionsMeldung("app:stammdaten", PHRASE, undefined)).toBe(`„Stammdaten“: ${PHRASE}`);
  });

  it("avec la ligne, le message DIT QUI — et la phrase ne bouge pas d'un signe", () => {
    const m = kollisionsMeldung("app:stammdaten", PHRASE,
      { tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" });
    expect(m).toBe(`„Mitarbeiter Anton Muster“: ${PHRASE}`);
    expect(m.endsWith(PHRASE), "la phrase de la maison reste la sienne").toBe(true);
  });

  it("la ligne REMPLACE la clef : le domaine ne se dit pas deux fois", () => {
    const m = kollisionsMeldung("app:stammdaten", PHRASE,
      { tabelle: "mitarbeiter", id: "ma-02", name: "Berta Beispiel" });
    expect(m.includes("Stammdaten"), "« Stammdaten · Mitarbeiter … » dirait deux fois le même").toBe(false);
  });

  it("une clef inconnue AVEC une ligne connue se dit quand même", () => {
    expect(kollisionsMeldung("state:xyz", PHRASE, { tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" }))
      .toBe(`„Mitarbeiter Anton Muster“: ${PHRASE}`);
  });

  it("sans phrase, la désignation seule — et la clef garde son nom", () => {
    expect(kollisionsMeldung("app:stammdaten", "", { tabelle: "mitarbeiter", id: "ma-01", name: "Anton Muster" }))
      .toBe("„Mitarbeiter Anton Muster“");
    expect(schluesselText("app:stammdaten").text).toBe("Stammdaten");
  });
});
