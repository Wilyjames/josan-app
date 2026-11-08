import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  06.09.2026 · DÉCISION 35 — LA NUIT À CHEVAL APPARTIENT ENTIÈRE AU MOIS
//  DE SA DATE.
//
//  « Nuit du 30.09 21 h → 01.10 05 h (S20) : LA MAISON — une Schicht appartient
//  entière au mois de sa date, jamais coupée (R01/A12) ; le cahier se corrige. »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, décision 35.)
//
//  CE QUE LE CAHIER DEMANDAIT (SZENARIEN-100-TERRAIN.md, S20) : « 3,00 h en
//  septembre (21:00–24:00) et 4,50 h en octobre (00:00–05:00 moins 0,50 h de
//  pause) », puis « Septembre, Ali : 57,75 € · Octobre, Ali : 92,81 € ». Deux
//  lignes de paie, deux mois, deux fichiers DATEV pour UNE Schicht.
//
//  CE QUE LA MAISON FAIT, ET QUE LA DÉCISION CONFIRME : `berechneLohnMonat`
//  range un Einsatz par `monthKey(e.date)` — la DATE de la Schicht, celle du
//  Kasten où elle est planifiée. Une nuit du 30.09 est une Schicht DU 30.09,
//  entière, quel que soit l'endroit où minuit tombe dedans.
//
//  POURQUOI C'EST CELA, ET PAS LE DÉCOUPAGE. Couper la nuit couperait aussi le
//  Zuschlag, le Nachweis, la Bestätigung, le Leistungsnachweis, le trajet du
//  Fuhrpark et la Fahrgemeinschaft — S20 exige justement « 1 Schicht, 2 jours
//  civils », « 2 confirmations, pas 4 », « 1 LN pour la Schicht, pas 2 »,
//  « 1 trajet 30.09 21:00 → 01.10 05:00 ». La maison ne coupe donc rien : la
//  Schicht est UNE, et un objet qui n'a qu'une date ne peut appartenir qu'à un
//  mois. C'est aussi ce qui rend un mois clos vraiment clos : sans cette règle,
//  la moitié d'une nuit de septembre resterait à écrire après la photo.
//
//  À BLANC : logique pure, aucun magasin, aucune horloge, aucun écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { statusWirkung, geldLinie, netMinutes } from "../../../lib/lohn.js";
import { berechneLohnMonat, monateVerfuegbar, rund2 } from "../logic.js";

const NAME = "P-E35-ALI";
const MA_ID = "ma-e35";
const SATZ = 16.5;
const SD = {
  mitarbeiter: [{ id: MA_ID, name: NAME, personalnr: "P-3009",
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { [MA_ID]: { std: SATZ } },
};

/** BS-KETTE-NACHT : Me 30.09.2026 21:00 → Je 01.10 05:00, pause 30 min.
 *  8 h brutes, 450 minutes nettes — la Schicht du cahier, à la minute. */
const NACHT = {
  id: "e35-nacht", date: new Date(2026, 8, 30), name: NAME, funktion: "100 SI",
  von: "21:00", bis: "05:00", net: 450, uhrzeit: "21:00-05:00", status: "",
  wirk: statusWirkung(""),
};

const monat = (mk) => berechneLohnMonat({ einsaetze: [NACHT], sd: SD, konfig: {}, monat: mk });

describe("DÉCISION 35 ① · la Schicht entière tient dans le mois de sa date", () => {
  it("450 minutes nettes, et elles sont TOUTES en septembre", () => {
    expect(netMinutes("21:00", "05:00"), "8 h brutes − 30 min de pause").toBe(450);
    const sept = monat("2026-09");
    expect(sept.rows, "une ligne, celle d'Ali").toHaveLength(1);
    expect(sept.rows[0].count, "une seule Schicht, jamais deux").toBe(1);
    expect(sept.rows[0].netMin, "les 450 minutes, entières").toBe(450);
  });

  it("octobre n'en reçoit RIEN — même pas les 4,50 h d'après minuit", () => {
    expect(monat("2026-10").rows, "R01/A12 : la date de la Schicht décide seule").toEqual([]);
    // JAMAIS EN DOUBLE : la première signature d'échec que S20 nomme.
    const sept = monat("2026-09"), okt = monat("2026-10");
    expect(sept.summe.netMin + okt.summe.netMin, "7,50 h en tout, pas 15,00 h").toBe(450);
  });

  it("la barre des mois ne fabrique pas octobre pour cette nuit-là", () => {
    expect(monateVerfuegbar([NACHT]), "un mois n'existe que si une Schicht y est datée")
      .toEqual(["2026-09"]);
  });
});

describe("DÉCISION 35 ② · l'euro de la nuit, entier, dans un seul mois", () => {
  it("Grundlohn 123,75 € et Nachtzuschlag 27,07 € — les deux en septembre", () => {
    const z = monat("2026-09").rows[0];
    // 450/60 × 16,50 — les minutes exactes (décision 32), une seule fois.
    expect(rund2(z.grund)).toBe(123.75);
    const nacht = Object.entries(z.zuschlaege).find(([n]) => /nacht/i.test(n));
    expect(nacht, "la nuit porte un Nachtzuschlag nommé").toBeTruthy();
    // Fenêtre 22:00–06:00 ∩ 21:00–05:00 = 420 minutes brutes ; la pause est
    // PRO-RATA (décision 5) : 420 × 450/480 / 60 = 6,5625 h.
    expect(rund2(nacht[1].h)).toBe(6.56);
    expect(geldLinie(nacht[1].eur)).toBe(27.07);
    expect(rund2(z.brutto), "123,75 + 27,07").toBe(150.82);
  });

  it("LE CHEMIN DU CAHIER, écrit ici pour être NOMMÉ et refusé", () => {
    // « Septembre 57,75 € · Octobre 92,81 € » : deux lignes de paie pour une
    // Schicht. La maison n'en produit qu'UNE, et ce banc tient les deux faits.
    const sept = monat("2026-09"), okt = monat("2026-10");
    expect(rund2(sept.rows[0].brutto)).not.toBe(57.75);
    expect(okt.rows.length, "et surtout, il n'y a personne à payer en octobre").toBe(0);
    // …et la somme des deux mois reste l'euro de la Schicht, au centime : le
    // « les deux chemins doivent donner le même centime » de S20 est tenu de la
    // façon la plus simple — il n'y a qu'un chemin.
    const beide = rund2(sept.summe.brutto + okt.summe.brutto);
    expect(beide).toBe(rund2(sept.summe.brutto));
    expect(beide).toBe(150.82);
  });
});

describe("DÉCISION 35 ③ · la règle ne dépend pas de l'endroit où minuit tombe", () => {
  it("une nuit qui finit le 1er du mois, une autre qui finit le 2 : même mois, celui de la date", () => {
    for (const [tag, mk] of [[30, "2026-09"], [31, "2026-10"]]) {
      const e = { ...NACHT, id: "e35-" + tag,
        date: new Date(2026, tag === 30 ? 8 : 9, tag) };
      const eigener = berechneLohnMonat({ einsaetze: [e], sd: SD, konfig: {}, monat: mk });
      const naechster = berechneLohnMonat({ einsaetze: [e], sd: SD, konfig: {},
        monat: mk === "2026-09" ? "2026-10" : "2026-11" });
      expect(eigener.rows[0].netMin, `${mk} porte la nuit entière`).toBe(450);
      expect(naechster.rows, "le mois suivant n'en reçoit pas une minute").toEqual([]);
    }
  });
});
