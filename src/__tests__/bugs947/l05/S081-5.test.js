//  S081-5 (MEDIUM) — une absence de lecture n'est pas une liste vide.
//
//  `aufschubMerken` lisait la liste de l'appareil, et traitait `null` — « le
//  stockage n'a pas repondu » — comme `[]`. Il ecrivait alors `[eintrag]`
//  PAR-DESSUS les reports et les refus deja ranges, et rendait la liste comme
//  si tout allait bien. Trois etats, c'est ecrit en tete du fichier : `null`
//  n'est pas `[]`.
import { describe, it, expect } from "vitest";
import { AUFSCHUB_ART } from "../../../lib/kompass.js";
import { aufschubMerken, aufschubNeu, AUFSCHUB_KEY } from "../../../lib/smart/aufschub.js";

const AUFGABE = { id: "ln_fehlt:3", stand: "offen", anzahl: 1, schwere: "warn" };
const EINTRAG = () => aufschubNeu({
  aufgabe: AUFGABE, art: AUFSCHUB_ART.ABGELEHNT, grund: "Nicht so",
  wer: "le propriétaire", jetzt: "2026-10-16T09:00:00.000Z",
});

/** Un stockage dont la lecture echoue, et qui compte ce qu'on lui ecrit. */
function speicherMitLeseFehler(inhalt) {
  const geschrieben = [];
  return {
    geschrieben,
    getItem() { throw new Error("QuotaExceeded / SecurityError"); },
    setItem(k, v) { geschrieben.push([k, v]); inhalt.wert = v; },
  };
}

describe("S081-5 — le stockage muet ne se fait pas ecraser", () => {
  it("getItem qui jette : rien n'est ecrit, et la porte rend null", () => {
    const inhalt = { wert: JSON.stringify([{ id: "alt:1", art: "vertagt", grund: "Spaeter", bis: "2026-10-20" }]) };
    const sp = speicherMitLeseFehler(inhalt);
    expect(aufschubMerken(sp, EINTRAG())).toBe(null);
    expect(sp.geschrieben, "une liste illisible ne se remplace pas par une liste neuve").toEqual([]);
    expect(JSON.parse(inhalt.wert)).toHaveLength(1);
  });

  it("une valeur qui n'est pas un tableau : meme refus", () => {
    const geschrieben = [];
    const sp = { getItem: () => "{\"nicht\":\"eine liste\"}", setItem: (k, v) => geschrieben.push([k, v]) };
    expect(aufschubMerken(sp, EINTRAG())).toBe(null);
    expect(geschrieben).toEqual([]);
  });

  it("lu et VIDE, en revanche, s'ecrit : `[]` n'est pas `null`", () => {
    const magazin = new Map();
    const sp = { getItem: (k) => (magazin.has(k) ? magazin.get(k) : null), setItem: (k, v) => magazin.set(k, v) };
    const liste = aufschubMerken(sp, EINTRAG());
    expect(liste).toHaveLength(1);
    expect(JSON.parse(magazin.get(AUFSCHUB_KEY))).toHaveLength(1);
  });

  it("et une liste deja remplie garde ses entrees", () => {
    const magazin = new Map([[AUFSCHUB_KEY, JSON.stringify([{ id: "alt:1", art: "abgelehnt", grund: "x" }])]]);
    const sp = { getItem: (k) => (magazin.has(k) ? magazin.get(k) : null), setItem: (k, v) => magazin.set(k, v) };
    const liste = aufschubMerken(sp, EINTRAG());
    expect(liste).toHaveLength(2);
    expect(liste[0].id).toBe("alt:1");
  });
});
