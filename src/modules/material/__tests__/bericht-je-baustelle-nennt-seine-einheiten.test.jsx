// ============================================================
//  11.11.2026 · REVUE c-material §17.17 — LE « BERICHT JE BAUSTELLE », CELUI
//  QUI EST ÉCRIT « für Teamleitung & Geschäftsführung », ADDITIONNAIT DES
//  UNITÉS DIFFÉRENTES ET MONTRAIT LA SOMME COMME SON CHIFFRE DE TÊTE.
//
//  BUGS-947 · S169-4/6 : « des unités mélangées ne font pas un nombre ». Les
//  trois pastilles de chaque chantier (➡ ausgegeben, ↩ zurück, offen) sont des
//  sommes de TOUS les articles : 20 Kegel (Stück) + 50 Kabel (Meter) = « 70 ».
//  Le détail par article, juste en dessous, ne disait pas non plus son unité
//  (« Kabel: 50 » — 50 de quoi ?).
//
//  LA RÈGLE QUE JE TIENS ICI, celle du §17.9 : la somme brute n'est pas jetée
//  (`offen` reste, le tri et les seuils le lisent) ; ce qui change, c'est ce
//  que l'écran PRÉSENTE — chaque unité pour elle-même, et le mot « Stück »
//  seulement là où il est vrai. Une seule unité et c'est la pièce : le nombre
//  nu, comme avant. Deux unités : chacune porte son mot.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { materialWochenBericht } from "../logic.js";
import { einheitenWort } from "../verfolgungKpis.js";
import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";

const BS = "BERICHT-Baustelle 17.17";
const vor = (t) => new Date(Date.now() - t * 864e5).toISOString();
const INVENTAR = [
  { id: "b17-kegel", name: "Kegel B17", kategorie: "signalmittel", einheit: "Stück", bestand: 100, mindest: 0, preis: 12 },
  { id: "b17-kabel", name: "Kabel B17", kategorie: "elektro", einheit: "Meter", bestand: 500, mindest: 0, preis: 3 },
];
const BEWEGUNGEN = [
  { id: "b17-1", artikelId: "b17-kegel", typ: "ausgabe", menge: 20, baustelle: BS, wer: "Lager", ts: vor(5) },
  { id: "b17-2", artikelId: "b17-kabel", typ: "ausgabe", menge: 50, baustelle: BS, wer: "Lager", ts: vor(5) },
  { id: "b17-3", artikelId: "b17-kegel", typ: "rueckgabe", menge: 5, baustelle: BS, wer: "Bertil", ts: vor(2) },
  { id: "b17-4", artikelId: "b17-kabel", typ: "verlust", menge: 10, baustelle: BS, wer: "Bertil", ts: vor(1) },
];

describe("§17.17 ① le juge : chaque unité pour elle-même", () => {
  it("rien à dire se dit « 0 » — un zéro n'a pas d'unité à mentir", () => {
    expect(einheitenWort([])).toBe("0");
    expect(einheitenWort(null)).toBe("0");
    expect(einheitenWort([{ einheit: "Stück", menge: 0 }])).toBe("0");
  });

  it("une seule unité, et c'est la pièce : le nombre nu, comme avant", () => {
    expect(einheitenWort([{ einheit: "Stück", menge: 20 }])).toBe("20");
  });

  it("une seule unité qui N'EST PAS la pièce : elle se nomme", () => {
    expect(einheitenWort([{ einheit: "Meter", menge: 50 }])).toBe("50 Meter");
    expect(einheitenWort([{ einheit: "Meter", menge: 12.5 }])).toBe("12,5 Meter");
  });

  it("deux unités : chacune porte son mot, et aucune somme n'apparaît", () => {
    const w = einheitenWort([{ einheit: "Meter", menge: 50 }, { einheit: "Stück", menge: 20 }]);
    expect(w).toBe("50 Meter · 20 Stück");
    expect(w).not.toContain("70");
  });
});

describe("§17.17 ② le rapport porte les unités, et ne jette aucune somme", () => {
  const bericht = () => materialWochenBericht(INVENTAR, BEWEGUNGEN);

  it("les quatre sommes brutes restent CE QU'ELLES ÉTAIENT (tri, seuils, bancs)", () => {
    const g = bericht()[0];
    expect(g.baustelle).toBe(BS);
    expect([g.ausgegeben, g.zurueck, g.verloren]).toEqual([70, 5, 10]);
    expect(g.offen).toBe(55);   // 70 − 5 − 10, la somme brute inchangée
  });

  it("et à côté, ce que chaque unité vaut POUR ELLE", () => {
    const g = bericht()[0];
    const paare = (l) => l.map((x) => [x.einheit, x.menge]);
    expect(paare(g.einheiten.ausgegeben)).toEqual([["Meter", 50], ["Stück", 20]]);
    expect(paare(g.einheiten.zurueck)).toEqual([["Stück", 5]]);
    expect(paare(g.einheiten.verloren)).toEqual([["Meter", 10]]);
    // encore dehors : 40 Meter et 15 Kegel — JAMAIS « 55 »
    expect(paare(g.einheiten.offen)).toEqual([["Meter", 40], ["Stück", 15]]);
    expect(einheitenWort(g.einheiten.offen)).toBe("40 Meter · 15 Stück");
    // et chaque part porte sa FAMILLE d'unité, la clef du regroupement
    expect(g.einheiten.offen.every((x) => !!x.familie)).toBe(true);
  });

  it("chaque poste porte son unité — « 50 de quoi ? » a une réponse", () => {
    const g = bericht()[0];
    const kabel = g.posten.find((p) => p.artikelId === "b17-kabel");
    expect(kabel.einheit).toBe("Meter");
    expect(kabel.offen).toBe(40);
  });

  it("S175-7 tient toujours : un Verlust n'est ni une sortie ni un retour", () => {
    const g = bericht()[0];
    expect(g.ausgegeben).toBe(70);           // la perte n'a pas grossi la sortie
    expect(g.zurueck).toBe(5);               // ni le retour
    expect(g.einheiten.verloren).toHaveLength(1);
  });
});

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

describe("§17.17 ③ ce que l'ÉCRAN montre, mesuré sur le rendu", () => {
  const html = () => {
    const mat = { laedt: false, inventar: INVENTAR, bewegungen: BEWEGUNGEN, rueckgaben: [], verbrauch: [],
      nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], miete: [], refresh: () => {} };
    for (const k of ["inventarSpeichern", "bewegungBuchen", "transferBuchen", "ausgabeStornieren",
      "rueckgabeEntscheiden", "bewegungMengeKorrigieren", "verlustBuchen"]) mat[k] = async () => {};
    return renderToStaticMarkup(createElement(MaterialVerfolgung, { mat, weeks: [], mitarbeiter: [],
      wer: "Bank", toast: () => {}, drole: "material", startTab: "bericht", admin: false, darfStorno: true }));
  };

  it("les trois pastilles disent les unités, et la somme mélangée n'est plus écrite", () => {
    const h = html();
    expect(h).toContain("Bericht je Baustelle");
    expect(h).toContain("➡ 50 Meter · 20 Stück");     // la pastille des sorties
    expect(h).toContain("offen 40 Meter · 15 Stück");
    expect(h).not.toMatch(/➡ 70/);
    expect(h).not.toMatch(/offen<\/span> 55|offen 55/);
  });

  it("et le détail par article nomme son unité quand ce ne sont pas des pièces", () => {
    const h = html();
    expect(h).toContain("Kabel B17: 40 Meter");
    expect(h).toContain("Kegel B17: 15<");      // Stück reste muet : le nombre nu
    expect(h).not.toContain("Kegel B17: 15 Stück");
  });
});
