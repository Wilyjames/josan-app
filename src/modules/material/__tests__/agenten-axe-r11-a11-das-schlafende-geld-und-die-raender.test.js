// ============================================================
//  R11 · BATTERIE V10 — A11 (L'ARGENT) + A5 (LES BORDS) · 03.09.2026
//
//  CE QUE LE DOSSIER DEMANDE (DOSSIERS/R11.md, III) :
//   A11 — « Le Lager est de l'argent dormant : l'inventaire des couts, le
//         KPI du stock, et jamais un comptoir gonfle (n311/n312 : la
//         famille du remboursement sans plafond). »
//   A5  — « Quantite zero ; rendre plus que sorti (REFUSE, n311/n312) ;
//         une unite scannee deux fois ; l'inventaire vide ; le retour
//         groupe d'une seule piece. »
//
//  L'ARGENT SE MESURE APRES LE GESTE, PAS AVANT. Chaque euro relu ici sort
//  de `lagerInventar` / `inventarKennzahlen`, les deux lecteurs de l'ecran
//  « INVENTAR — LAGERBESTAND », alimentes par l'etat REELLEMENT stocke.
//  La famille du remboursement sans plafond (n311/n312) se joue sur la
//  porte qui remboursait : `uebergabeBestaetigen` en refus, apres qu'une
//  partie de la marchandise soit deja rentree au comptoir.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import {
  artikelStand, lagerInventar, inventarKennzahlen, inventarRadar,
  inventarZahlFehler, inventarArtikelFehler, einheitFehler, rueckgabeFehler,
  rueckgabeStand,
} from "../logic.js";

const ID = "p-r11-kegel";
const BAU = "P-R11-BAU";
const MA = "Dorian Hellmann";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-R11 Leitkegel", kategorie: "absperrung",
      einheit: "Stück", bestand: 10, mindest: 2, preis: 12.5, qrAnzahl: 0 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

const state = () => MEM[MATERIAL_KEY];
const artikel = () => state().inventar.find((a) => a.id === ID);
const bew = () => state().bewegungen;
const tabelle = () => lagerInventar(state().inventar, [], { bewegungen: bew() });

describe("R11 · A11 — l'argent dormant du Lager", () => {
  it("la valeur du stock suit le comptoir au centime, et le disponible ne descend jamais sous zero", async () => {
    // Depart : 10 x 12,50 EUR.
    expect(tabelle()[0]).toMatchObject({ bestand: 10, draussen: 0, verfuegbar: 10,
      wertBestand: 125, wertVerfuegbar: 125 });
    expect(inventarKennzahlen(tabelle())).toMatchObject({ artikel: 1, draussen: 0, wert: 125 });

    // Huit partent sur un chantier — le patrimoine ne bouge pas, le
    // DISPONIBLE si : ce qui est dehors n'est pas immobilise au depot.
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 8,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    expect(tabelle()[0]).toMatchObject({ bestand: 10, draussen: 8, verfuegbar: 2,
      wertBestand: 125, wertVerfuegbar: 25 });

    // Reprise d'inventaire a la table SOUS ce qui est dehors : la porte
    // discrete l'accepte (question de regle encore ouverte), mais les deux
    // nombres restent d'accord — le comptoir dit 0, le tableau dit 0.
    await materialRepository.inventarFeld(ID, "bestand", "2");
    const st = artikelStand(artikel(), bew());
    expect(st.imLager, "le comptoir plancher a zero").toBe(0);
    expect(tabelle()[0].verfuegbar, "UNE notion, UN nombre — le tableau ne dit pas -6").toBe(0);
    expect(tabelle()[0].verfuegbar).toBe(st.imLager);
    expect(tabelle()[0].wertVerfuegbar, "aucun euro negatif au tableau").toBe(0);

    // Et le radar de reappro herite du MEME nombre : il manque 2, pas 8.
    const radar = inventarRadar(tabelle());
    expect(radar).toHaveLength(1);
    expect(radar[0].fehlt).toBe(2);
  });

  it("la virgule allemande survit au magasin, et ce qui n'est pas un nombre est refuse en NOMMANT le format", async () => {
    // Q57 — le refus disait « negativ » pour « 12,50 ». Il dit VRAI.
    await materialRepository.inventarFeld(ID, "preis", "12,50");
    expect(artikel().preis, "la seule virgule qu'un clavier DE produise").toBe(12.5);
    expect(Number.isNaN(artikel().preis)).toBe(false);
    expect(tabelle()[0].wertBestand).toBe(125);

    expect(inventarZahlFehler("preis", "abc")).toBe("Preis ist keine gültige Zahl");
    expect(inventarZahlFehler("preis", "-3")).toBe("Preis darf nicht negativ sein");
    await expect(materialRepository.inventarFeld(ID, "preis", "abc"))
      .rejects.toThrow("Preis ist keine gültige Zahl");
    await expect(materialRepository.inventarFeld(ID, "bestand", "-1"))
      .rejects.toThrow("Bestand darf nicht negativ sein");
    // Le prix n'a pas bouge d'un centime pendant les deux refus.
    expect(artikel().preis).toBe(12.5);
  });

  it("le comptoir ne se gonfle pas : un refus d'annahme ne rend que ce qui est ENCORE dehors (n311/n312)", async () => {
    // Une remise en DEPOT de 4 pieces (le receveur est sur l'autre chantier).
    const aus = await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 4, uebergabeArt: "depot",
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    // DEUX pieces rentrent au comptoir avant que le receveur ne se prononce.
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "rueckgabe", baustelle: BAU, menge: 2, wer: "Lager",
    });
    expect(artikelStand(artikel(), bew()).jeBaustelle[BAU]).toBe(2);

    // Il refuse la remise ENTIERE. Sa parole est gardee telle quelle...
    await materialRepository.uebergabeBestaetigen(aus.id, MA, {
      annahme: "abgelehnt", notiz: "Falsche Ware geliefert",
    });
    const gebucht = bew().find((b) => b.quelle === "annahme_abgelehnt");
    expect(gebucht, "le refus ecrit bien un retour").toBeTruthy();
    // ...mais le STOCK ne rend que les 2 encore dehors, jamais les 4.
    expect(gebucht.menge, "un refus ne rend jamais ce qui etait deja rentre").toBe(2);
    expect(gebucht.notiz, "le plafonnement n'est pas silencieux").toContain("nur 2 von 4 noch draußen");
    const st = artikelStand(artikel(), bew());
    expect(st.draussen).toBe(0);
    expect(st.imLager, "le comptoir revient a 10, jamais 12").toBe(10);
    expect(tabelle()[0].wertVerfuegbar, "et l'argent du stock avec lui").toBe(125);
  });
});

describe("R11 · A5 — les bords du magasin", () => {
  it("quantite zero : la porte refuse, et elle le dit", async () => {
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 0,
      wer: "Lager", empfaenger: MA,
    })).rejects.toThrow("Menge muss größer 0 sein");
    expect(bew(), "un refus n'ecrit rien").toEqual([]);
  });

  it("rendre plus que sorti : REFUSE avant le clic ET au comptoir, du meme mot (n394)", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    const stand = rueckgabeStand(artikel(), BAU, bew(), state().rueckgaben);
    expect(stand).toMatchObject({ draussen: 3, inPruefung: 0, frei: 3 });
    // Le juge PUR — celui que l'ecran interroge avant le formulaire.
    const vorher = rueckgabeFehler({ artikel: artikel(), baustelle: BAU, menge: 999 },
      bew(), state().rueckgaben);
    expect(vorher).toBeTruthy();
    // Et le comptoir refuse du MEME mot : un seul juge, deux bouts.
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "rueckgabe", baustelle: BAU, menge: 999, wer: "Lager",
    })).rejects.toThrow(vorher);
    expect(artikelStand(artikel(), bew()).jeBaustelle[BAU], "rien n'a bouge").toBe(3);
  });

  it("une unite scannee deux fois : le juge et le comptoir refusent, et le magasin n'a qu'UNE ecriture", async () => {
    MEM[MATERIAL_KEY] = { ...state(),
      inventar: [{ ...artikel(), qrAnzahl: 5 }] };
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, einheitNr: 3,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    const mot = einheitFehler({ artikel: artikel(), artikelId: ID, einheitNr: 3, typ: "ausgabe" }, bew());
    expect(mot).toBe("Diese QR-Einheit ist bereits ausgegeben");
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: "P-R11-BAU-2", einheitNr: 3,
      wer: "Lager", empfaenger: "Alex Nguefack",
    })).rejects.toThrow(mot);
    expect(bew().filter((b) => Number(b.einheitNr) === 3)).toHaveLength(1);
  });

  it("un numero d'unite au-dessus du Bestand est refuse AVANT le formulaire, pas au dernier clic", async () => {
    // L'imprimeuse ne tire plus au-dessus du Bestand (Q56), mais une
    // etiquette ancienne peut encore etre scannee : le juge la refuse.
    const mot = einheitFehler({ artikel: artikel(), artikelId: ID, einheitNr: 99, typ: "ausgabe" }, bew());
    expect(mot).toBe("QR-Einheit liegt außerhalb des Bestands");
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, einheitNr: 99,
      wer: "Lager", empfaenger: MA,
    })).rejects.toThrow(mot);
  });

  it("l'inventaire vide ne jette rien, et ne compte rien", () => {
    expect(lagerInventar([], [], { bewegungen: [] })).toEqual([]);
    expect(inventarKennzahlen([])).toEqual({ artikel: 0, draussen: 0, unterMindest: 0, wert: 0 });
    expect(inventarRadar([])).toEqual([]);
    expect(inventarArtikelFehler({ name: "", bestand: "" })).toBe("Name ist Pflicht");
  });

  it("le retour groupe d'une seule piece solde la position et ne laisse pas de reste", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 1,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "rueckgabe", baustelle: BAU, menge: 1, wer: "Lager",
    });
    const st = artikelStand(artikel(), bew());
    expect(st.jeBaustelle, "la position disparait, elle ne reste pas a zero").toEqual({});
    expect(st.imLager).toBe(10);
    expect(tabelle()[0].wertVerfuegbar).toBe(125);
  });
});
