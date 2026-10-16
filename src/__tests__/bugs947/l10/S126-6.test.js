// ============================================================
//  BUGS-947 / L10 · S126-6 — DEUX ENTREES DE LA LISTE DE NOMS POUVAIENT
//  PORTER LA MEME VALEUR, ET LA CELLULE DEVENAIT CERTAINE ET FAUSSE.
//
//  Le fait : `namensListe` remplissait `belegt` AU FIL de la boucle. Un nom
//  unique qui ressemble a un discriminant — quelqu'un reellement inscrit
//  « Thomas Muster · Hansestadt » dans les Stammdaten — n'y etait pas encore
//  quand la boucle fabriquait la valeur des deux homonymes, s'il venait
//  APRES eux. Les deux entrees portaient alors la meme valeur, et
//  `eintragFuerWert` prend la premiere : la cellule designait l'autre
//  personne, avec certitude. C'est le defaut n°152 retourne contre sa propre
//  correction — et la fonction promet l'inverse : « on ne laisse JAMAIS deux
//  entrees identiques survivre a cette fonction ».
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { namensListe, eintragFuerWert, TRENNER } from "../../../modules/einsatzsteuerung/logic.js";

// L'ORDRE COMPTE, et c'est tout le defaut : le porteur du nom « complet »
// vient APRES les deux homonymes.
const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Thomas Muster", start: "Musterweg 1, Hansestadt" },
    { id: "MA-2", name: "Thomas Muster", start: "Beispielallee 2, Seestadt" },
    { id: "MA-3", name: "Thomas Muster · Hansestadt", start: "Probeweg 3, Hansestadt" },
  ],
};

describe("S126-6 · deux entrees ne portent jamais la meme valeur", () => {
  it("chaque valeur de la liste est unique", () => {
    const werte = namensListe(SD).map((e) => e.wert);
    expect(new Set(werte.map((w) => w.toLowerCase())).size).toBe(werte.length);
  });

  it("le nom reellement inscrit garde SA valeur, et designe SON homme", () => {
    const voll = "Thomas Muster" + TRENNER + "Hansestadt";
    const e = eintragFuerWert(SD, voll);
    expect(e).toBeTruthy();
    expect(e.maId).toBe("MA-3");
    expect(e.name).toBe(voll);
  });

  it("l'homonyme de Hansestadt descend d'un cran au lieu de voler la valeur", () => {
    const liste = namensListe(SD);
    const ma1 = liste.find((e) => e.maId === "MA-1");
    expect(ma1.mehrfach).toBe(true);
    expect(ma1.wert).not.toBe("Thomas Muster" + TRENNER + "Hansestadt");
    // Et sa valeur designe bien LUI.
    expect(eintragFuerWert(SD, ma1.wert).maId).toBe("MA-1");
  });

  it("chaque entree de la liste se retrouve elle-meme", () => {
    for (const e of namensListe(SD)) {
      expect(eintragFuerWert(SD, e.wert).maId, e.wert).toBe(e.maId);
    }
  });

  it("l'ordre inverse donne le meme resultat — plus rien ne depend de lui", () => {
    const umgekehrt = { mitarbeiter: [...SD.mitarbeiter].reverse() };
    for (const e of namensListe(umgekehrt)) {
      expect(eintragFuerWert(umgekehrt, e.wert).maId, e.wert).toBe(e.maId);
    }
    const werte = namensListe(umgekehrt).map((e) => e.wert.toLowerCase());
    expect(new Set(werte).size).toBe(werte.length);
  });
});
