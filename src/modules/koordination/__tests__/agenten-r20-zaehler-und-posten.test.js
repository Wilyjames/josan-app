// ============================================================
//  R20 · COORDINATION — LES COMPTEURS DU COCKPIT ET LEURS TROUS.
//
//  Ce qui a fait naitre ce banc : A2 du dossier R20 (« un chiffre suivi de
//  bout en bout ») et A11 (« le bareme parle d'argent sans en bouger »). Le
//  module a deja paye trois fois la meme famille — n°309, n°333, n°334 :
//  une valeur qu'on lit sous un nom qui n'est pas le sien. Ce banc cherche
//  la variante suivante : une valeur qui n'est lue nulle part, et une somme
//  affichee qui ne fait pas son total.
//
//  MESURE 1 — l'Aufgabe verifiee disparait des deux colonnes.
//  `TODO_STATUS` porte les sept statuts de la mission, dont « geprueft »,
//  la validation finale (elle a son prueferet sa date dans le repository).
//  Sonde du 02.09.2026 :
//
//      todoZusammenfassung([{ status: "geprueft" }])
//      -> { gesamt: 1, offen: 0, erledigt: 0, ueberfaellig: 0, kritisch: 0 }
//
//  La tache la plus achevee de toutes n'est ni ouverte ni faite. Sur le
//  badge du cockpit, « 12 Aufgaben · 0 offen · 0 erledigt » : douze taches
//  verifiees se lisent comme douze taches sans etat.
//
//  MESURE 2 — un poste de cout negatif quitte la liste sans quitter le total.
//  `gfKennzahlen` filtre `posten` sur `betrag > 0`. Une Gutschrift du
//  garage (Kfz-Kosten -300) :
//
//      kostenGesamt        4400
//      somme des postes    4700   (lohn, kraftstoff, verwaltung)
//
//  Trois cents euros que l'ecran de la direction possede dans son total et
//  ne montre nulle part. Le chiffre ne bouge pas d'argent (A11 : la
//  frontiere R1 reste fermee) — il en RACONTE, et il en raconte deux.
//
//  MESURE 3 — une Aufgabe STORNIERT est rangee dans « erledigt ».
//  `offeneFristen` classe par `!istOffen(t)`. Annuler et achever tombent
//  donc dans le meme bac. Combien compte comme fait est une question de
//  REGLE : elle est notee, pas tranchee ici.
//
//  Rien n'est suppose : les trois chiffres sortent de la sonde.
// ============================================================
import { describe, it, expect } from "vitest";
import { todoZusammenfassung, gfKennzahlen, offeneFristen, todosNachRolle } from "../logic.js";

describe("R20 · les compteurs du cockpit", () => {
  it.fails("une Aufgabe geprueft est une Aufgabe faite — elle doit se compter quelque part", () => {
    const z = todoZusammenfassung([{ id: "a", status: "geprueft" }]);
    expect(z.gesamt).toBe(1);
    expect(z.offen + z.erledigt).toBe(1);
  });

  it.fails("la somme des postes affiches doit faire le total des couts affiche", () => {
    const k = gfKennzahlen({
      erloese: 10000, lohn: 4000, kraftstoff: 500, kfzKosten: -300, verwaltungKosten: 200,
    });
    expect(k.kostenGesamt).toBe(4400);
    expect(k.posten.reduce((s, p) => s + p.betrag, 0)).toBe(k.kostenGesamt);
  });

  it.fails("une Aufgabe annulee n'est pas une Aufgabe faite (REGLE : a trancher)", () => {
    const f = offeneFristen([
      { id: "a", quelle: "zugewiesen", status: "storniert" },
      { id: "b", quelle: "zugewiesen", status: "erledigt" },
    ]);
    expect(f.erledigt.map((t) => t.id)).toEqual(["b"]);
  });

  // ---------- Ce qui est SAIN et que ce banc protege ----------
  it("le Gewinn et la marge restent justes, et la marge est nulle sans Erloese", () => {
    const k = gfKennzahlen({ erloese: 10000, lohn: 4000, kraftstoff: 500, kfzKosten: 300, verwaltungKosten: 200 });
    expect(k.kostenGesamt).toBe(5000);
    expect(k.gewinn).toBe(5000);
    expect(k.marge).toBe(50);
    expect(gfKennzahlen({}).marge).toBeNull();
    expect(gfKennzahlen({}).gewinn).toBe(0);
  });

  it("les quatre etats ouverts (offen, zugewiesen, in_arbeit, blockiert) comptent tous comme offen", () => {
    const z = todoZusammenfassung(["offen", "zugewiesen", "in_arbeit", "blockiert"]
      .map((s, i) => ({ id: "t" + i, status: s })));
    expect(z).toMatchObject({ gesamt: 4, offen: 4, erledigt: 0 });
  });

  it("une liste vide ne fait crasher aucun compteur", () => {
    expect(todoZusammenfassung([])).toMatchObject({ gesamt: 0, offen: 0 });
    expect(todoZusammenfassung(null)).toMatchObject({ gesamt: 0 });
    expect(todosNachRolle(null)).toEqual([]);
    expect(offeneFristen(null).zuBeantworten).toEqual([]);
  });
});
