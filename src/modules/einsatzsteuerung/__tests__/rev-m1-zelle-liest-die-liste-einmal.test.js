// ============================================================
//  Revue M1 (11.11.2026) · LENTEUR DU GRAND PLAN — `eintragDerZelle`.
//
//  Chaque cellule « Gemeldet » / « Abgerechnet » du Wochenplan demande à
//  `eintragDerZelle(eintraege, wert)` l'entrée qu'elle porte (Wortlaut 552 :
//  le nom posé hors de sa fonction se peint en violet). La fonction repliait
//  (`falten`) TOUTE la liste à chaque cellule : 1 680 cellules × 300 noms =
//  504 000 pliages au montage du plan — ~700 ms mesurées (node, 11.11),
//  rejouées à chaque fois que la liste change d'identité.
//
//  La liste est la MÊME pour toutes les cellules d'une fonction
//  (App.jsx `maEintraegeFuer`, un tableau par fonction) : elle se plie UNE
//  fois, et chaque cellule y lit sa réponse. Ce banc compte les lectures de
//  `wert` — il ne mesure pas une durée, il ne dépend pas de la machine.
// ============================================================
import { describe, it, expect } from "vitest";
import { eintragDerZelle } from "../namenKern.js";

const N = 300;
const ZELLEN = 1680;   // 30 Kästen × 7 Tage × 4 Zeilen × 2 Felder

function liste() {
  let gelesen = 0;
  const eintraege = [];
  for (let i = 0; i < N; i++) {
    const wert = `Person ${i} Nachname${i % 17}`;
    const e = { name: wert, maId: `m${i}`, passt: i % 3 !== 0 };
    Object.defineProperty(e, "wert", { enumerable: true, get() { gelesen++; return wert; } });
    eintraege.push(e);
  }
  return { eintraege, gelesen: () => gelesen };
}

describe("eintragDerZelle — une liste, pliée une fois pour toutes ses cellules", () => {
  it("1 680 cellules sur la même liste de 300 noms ne la replient pas 1 680 fois", () => {
    const { eintraege, gelesen } = liste();
    let treffer = 0;
    for (let z = 0; z < ZELLEN; z++) {
      const e = eintragDerZelle(eintraege, `Person ${z % N} Nachname${(z % N) % 17}`);
      if (e && e.maId === `m${z % N}`) treffer++;
    }
    expect(treffer).toBe(ZELLEN);
    // Avant : 504 000 lectures (une par nom et par cellule). La borne laisse
    // deux passages entiers sur la liste, pas un de plus.
    expect(gelesen()).toBeLessThanOrEqual(2 * N);
  });

  it("rend la même réponse qu'avant : exact plié, unique, sinon null", () => {
    const e = [
      { wert: "Thomas Müller · Hamburg", name: "Thomas Müller", maId: "a" },
      { wert: "Thomas Müller · Kiel", name: "Thomas Müller", maId: "b" },
      { wert: "Michał Kowalski", name: "Michał Kowalski", maId: "c" },
      { wert: "Doppelt", name: "Doppelt", maId: "d1" },
      { wert: "doppelt", name: "doppelt", maId: "d2" },
      null,
    ];
    expect(eintragDerZelle(e, "michal  KOWALSKI").maId).toBe("c");
    expect(eintragDerZelle(e, "Thomas Müller · Kiel").maId).toBe("b");
    expect(eintragDerZelle(e, "Thomas Müller")).toBe(null);   // le nom nu ne départage pas
    expect(eintragDerZelle(e, "Doppelt")).toBe(null);         // deux entrées de même valeur : silence
    expect(eintragDerZelle(e, "")).toBe(null);
    expect(eintragDerZelle(e, "Unbekannt")).toBe(null);
    expect(eintragDerZelle(null, "x")).toBe(null);
  });

  it("une liste allongée après coup n'est pas lue dans son ancien état", () => {
    const e = [{ wert: "Anna Alt", name: "Anna Alt", maId: "a" }];
    expect(eintragDerZelle(e, "Anna Alt").maId).toBe("a");
    e.push({ wert: "Neu Dazu", name: "Neu Dazu", maId: "n" });
    expect(eintragDerZelle(e, "Neu Dazu").maId).toBe("n");
  });
});
