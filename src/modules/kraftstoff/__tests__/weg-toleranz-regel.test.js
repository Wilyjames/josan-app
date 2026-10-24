// ============================================================
//  WEG-TOLERANZ DU VORSCHLAG — ORDRE DE WILFRID (24.10.2026, Wortlaut) :
//  « Pour le carburant, tu n'as pas mis la tolérance. La tolérance : quand on
//    calcule le Verbrauch par rapport au kilomètre et au prix de l'essence,
//    on peut par exemple ajouter 5% sur le trajet. Et ce n'est pas encore
//    paramétrable alors que je t'ai demandé de le faire. »
//
//  Ce banc tient les quatre promesses de la règle :
//   ① la tolérance PAR DÉFAUT (5 %) s'applique au trajet du Vorschlag ;
//   ② une tolérance MODIFIÉE s'applique (la règle est paramétrable) ;
//   ③ tolérance 0 = le calcul d'hier, au centime près ;
//   ④ la règle se LIT depuis le réglage (repository), jamais du code —
//      et aucune des deux règles du module n'efface l'autre en s'écrivant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { betragVorschlag, rund2 } from "../logic.js";
import { WEG_TOLERANZ_STANDARD, wegToleranzWert, wegToleranzHinweis } from "../wegToleranz.js";
import KraftstoffEinstellungen from "../components/KraftstoffEinstellungen.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① la tolérance par défaut s'applique au trajet", () => {
  it("rien n'est réglé : le repository rend le défaut de la maison (5 %), jamais un chiffre d'écran", async () => {
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(WEG_TOLERANZ_STANDARD);
    expect(WEG_TOLERANZ_STANDARD).toBe(5);
  });
  it("le fabricant unique l'applique : 100 km × 8 l/100 × 2 €/l passe de 16,00 à 16,80 €", async () => {
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(betragVorschlag(100, 8, 2)).toBe(16);
    expect(betragVorschlag(100, 8, 2, wegToleranzWert(r))).toBe(16.8);
  });
  it("la formule reste km × (1 + t/100) × verbrauch/100 × preis, arrondie au centime", () => {
    expect(betragVorschlag(165.8, 7.5, 2, 5)).toBe(rund2(165.8 * 1.05 * 7.5 / 100 * 2));
    expect(String(betragVorschlag(33.3, 7.7, 1.87, 5))).not.toMatch(/\.\d{3,}/);
  });
});

describe("② une tolérance modifiée s'applique (paramétrable)", () => {
  it("le Kraftstoff-Manager règle 10 % ; la lecture et le calcul suivent", async () => {
    const w = await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "10", akteur: "Ercan", rolle: "kraftstoff" });
    expect(w.wegToleranzProzent).toBe(10);
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(10);
    expect(betragVorschlag(100, 8, 2, wegToleranzWert(r))).toBe(17.6);
  });
  it("la virgule allemande passe (7,5), l'arrondi est au dixième", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "7,5", rolle: "kraftstoff" });
    expect((await kraftstoffRepository.verbrauchRegeln()).wegToleranzProzent).toBe(7.5);
  });
  it("le second clic sur la même valeur est nommé, sans seconde écriture", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 10, akteur: "Ercan", rolle: "kraftstoff" });
    const zwei = await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 10, akteur: "Ercan", rolle: "kraftstoff" });
    expect(zwei.unveraendert).toBe(true);
  });
  it("hors bornes (au-delà de 100 %, négatif, vide) : refusé, avec son motif", async () => {
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 101, rolle: "kraftstoff" })).rejects.toThrow(/Weg-Toleranz/);
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: -1, rolle: "kraftstoff" })).rejects.toThrow(/Weg-Toleranz/);
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: "", rolle: "kraftstoff" })).rejects.toThrow(/Weg-Toleranz/);
  });
  it("un profil sans le droit Kraftstoff est refusé", async () => {
    await expect(kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 10, rolle: "material" })).rejects.toThrow();
  });
});

describe("③ tolérance 0 = le calcul d'hier", () => {
  it("0 est une VALEUR réglée (pas un retour au défaut), et rend la formule d'hier au centime près", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 0, rolle: "kraftstoff" });
    const r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(0);
    expect(wegToleranzWert(r)).toBe(0);
    expect(betragVorschlag(165.8, 7.5, 2, 0)).toBe(betragVorschlag(165.8, 7.5, 2));
    expect(betragVorschlag(165.8, 7.5, 2, 0)).toBe(24.87); // le chiffre historique de logic.test.js
  });
  it("sans 4ᵉ argument, les lecteurs d'hier (Unterkunft, tests) ne bougent pas", () => {
    expect(betragVorschlag(100.1, 8, 1.999)).toBe(rund2(100.1 * 8 / 100 * 1.999));
    expect(betragVorschlag(null, 8, 2, 5)).toBe(null);
    expect(betragVorschlag(100, 0, 2, 5)).toBe(null);
    expect(betragVorschlag(100, 8, 0, 5)).toBe(null);
  });
  it("à 0, l'écran ne dit aucune tolérance (le mot suit le chiffre)", () => {
    expect(wegToleranzHinweis(0)).toBe("");
    expect(wegToleranzHinweis(5)).toBe("inkl. Weg-Toleranz +5 %");
    expect(wegToleranzHinweis(7.5)).toBe("inkl. Weg-Toleranz +7,5 %");
  });
});

describe("④ la règle se lit depuis le RÉGLAGE, pas du code", () => {
  it("la valeur écrite vit dans le magasin (verbrauchRegeln), là où l'écran la lit", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 12, akteur: "Ercan", rolle: "kraftstoff" });
    expect(MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzProzent).toBe(12);
    expect(MEM[FUELREQ_KEY].verbrauchRegeln.wegToleranzVon).toBe("Ercan");
  });
  it("écrire le seuil d'alerte n'efface pas la Weg-Toleranz — et inversement (deux règles, UN objet)", async () => {
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 12, rolle: "kraftstoff" });
    await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 25, rolle: "kraftstoff" });
    let r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.wegToleranzProzent).toBe(12);
    expect(r.schwelleProzent).toBe(25);
    await kraftstoffRepository.wegToleranzSpeichern({ wegToleranzProzent: 3, rolle: "kraftstoff" });
    r = await kraftstoffRepository.verbrauchRegeln();
    expect(r.schwelleProzent).toBe(25);
    expect(r.wegToleranzProzent).toBe(3);
  });
  it("l'écran des Einstellungen porte l'endroit nommé de la règle (anker dédié, valeur lue des props)", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffEinstellungen, {
      drole: "kraftstoff", schreibRechte: null, wer: "Kraftstoff-Manager", toast: () => {},
      regeln: { schwelleProzent: 20, wegToleranzProzent: 12, wegToleranzVon: "T. Testperson", gesetztVon: null, gesetztAm: null },
    }));
    expect(html).toMatch(/kraftstoff\.einstellungen-weg-toleranz/);
    expect(html).toMatch(/12/);
    expect(html).toMatch(/T\. Testperson/);
  });
  it("regeln absent (lecture pas encore arrivée) : aucune valeur inventée à l'écran", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffEinstellungen, {
      drole: "kraftstoff", schreibRechte: null, wer: "x", toast: () => {}, regeln: null,
    }));
    expect(html).not.toMatch(/undefined|NaN|null/);
  });
});
