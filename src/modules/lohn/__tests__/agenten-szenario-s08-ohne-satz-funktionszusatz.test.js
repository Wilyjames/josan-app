// ============================================================
//  05.09.2026 · SCENARIO S08 — « Der Mann ohne Satz und der Funktionszusatz »
//
//  Deux cellules du tableau d'impact que l'ecran ne pouvait pas rendre :
//
//  ① « Prüfassistent : 1 blocage grave -> 0 · Null-Euro-Schicht: 1 puis 0 ».
//     Le panneau ne lisait que `lohnAnomalien` — dix regles, aucune sur le
//     taux manquant — et se declarait « abschlussbereit » au-dessus d'un
//     homme paye 0,00 EUR pour 54,00 h. `lohnBlocker` comptait pourtant deja
//     le cas et la CLOTURE, elle, le voyait : deux ecrans, deux verites.
//
//  ② « Lohn-Monat Marek : 16,50 EUR/h avec badge 15,00 geerbt + 1,50 eigen »
//     et « Ali/Elena inchanges, et c'est la preuve ». `rateFor` ne rend qu'un
//     nombre : 16,50 compose et 16,50 saisi en dur sont indiscernables, donc
//     la non-fuite du Zusatz vers Ali n'etait pas VERIFIABLE a l'ecran.
//
//  Les chiffres sont ceux du scenario, au centime.
// ============================================================
import { describe, it, expect } from "vitest";
import { satzHerkunft, rateFor, normSd } from "../../../lib/lohn.js";
import { lohnBlocker, lohnAnomalien, lohnZeilenAus } from "../pruefassistent.js";

// La troupe du scenario, reduite a ce que la regle lit.
// Marek porte le Funktionszusatz 325 (BUEP) sur LUI SEUL : +1,50 EUR/h.
// Ali (100 SI) et Elena (375 HIB) n'ont aucun Zusatz individuel.
const SD = normSd({
  mitarbeiter: [
    { id: "ma-piotr", name: "Piotr Kowal" },
    { id: "ma-marek", name: "Marek Nowak" },
    { id: "ma-ali", name: "Ali Demir" },
    { id: "ma-elena", name: "Elena Marin" },
  ],
  loehne: {
    // Piotr : AUCUN taux — c'est tout le sujet du scenario.
    "ma-marek": { std: 15, zusaetze: { 325: 1.5 } },
    "ma-ali": { std: 16.5 },
    "ma-elena": { std: 13.5 },
  },
  funktionsZusaetze: {},
});

describe("S08 ① — la vacation a zero euro bloque, et elle se COMPTE", () => {
  const mitPiotr = { rows: [
    { name: "Piotr Kowal", maId: "ma-piotr", ohneSatz: 1, netMin: 3240, brutto: 0, rows: [] },
    { name: "Marek Nowak", maId: "ma-marek", ohneSatz: 0, netMin: 3240, brutto: 891, rows: [] },
  ] };

  it("`Null-Euro-Schicht: 1` — le blocage existe avant que le taux soit pose", () => {
    const b = lohnBlocker(mitPiotr, []);
    expect(b.ohneSatz).toBe(1);
    expect(b.gesamt).toBe(1);
    expect(b.namen).toContain("Piotr Kowal");
  });

  it("aucune des dix regles ne le voit — c'est pourquoi le panneau mentait", () => {
    // La demonstration du defaut : `lohnAnomalien` seule rend une liste VIDE
    // sur ce mois. Un panneau qui ne lit qu'elle affiche « abschlussbereit ».
    const anomalien = lohnAnomalien(lohnZeilenAus({ res: mitPiotr, sd: SD }));
    expect(anomalien.filter((a) => a.schwere === "hoch")).toHaveLength(0);
    // ... alors que l'autorite de la cloture, elle, refuse.
    expect(lohnBlocker(mitPiotr, anomalien).gesamt).toBe(1);
  });

  it("`Null-Euro-Schicht: 0` — apres 15,00 EUR/h au 01.09, Piotr est paye 810,00", () => {
    const nachher = { rows: [
      { name: "Piotr Kowal", maId: "ma-piotr", ohneSatz: 0, netMin: 3240, brutto: 810, rows: [] },
      { name: "Marek Nowak", maId: "ma-marek", ohneSatz: 0, netMin: 3240, brutto: 891, rows: [] },
    ] };
    const b = lohnBlocker(nachher, []);
    expect(b.ohneSatz).toBe(0);
    expect(b.gesamt).toBe(0);
    // 54,00 h x 15,00 EUR = 810,00 EUR — le chiffre du scenario.
    expect(3240 / 60 * 15).toBe(810);
  });
});

describe("S08 ② — la provenance du taux : geerbt / eigen, et rien qui fuit", () => {
  it("Marek : 16,50 EUR/h = 15,00 geerbt + 1,50 eigen", () => {
    const h = satzHerkunft(SD, "ma-marek", "325 BÜP");
    expect(h.art).toBe("zusammengesetzt");
    expect(h.satz).toBe(16.5);
    expect(h.grund).toBe(15);
    expect(h.zusatz).toBe(1.5);
    expect(h.zusatzQuelle).toBe("eigen");
    // La provenance ne remplace pas le calcul : elle le relit.
    expect(h.satz).toBe(rateFor(SD, "ma-marek", "325 BÜP"));
  });

  it("le 1,50 de Marek NE FUIT PAS vers Ali (100 SI) ni vers Elena (375 HIB)", () => {
    const ali = satzHerkunft(SD, "ma-ali", "100 SI");
    expect(ali.satz).toBe(16.5);            // le meme nombre que Marek…
    expect(ali.zusatz).toBe(0);             // …mais pour une tout autre raison
    expect(ali.zusatzQuelle).toBe(null);
    expect(ali.grund).toBe(16.5);
    const elena = satzHerkunft(SD, "ma-elena", "375 HIB");
    expect(elena.satz).toBe(13.5);
    expect(elena.zusatz).toBe(0);
    expect(elena.zusatzQuelle).toBe(null);
    // Et le Zusatz de Marek ne suit pas Marek sur une AUTRE fonction.
    expect(satzHerkunft(SD, "ma-marek", "100 SI").zusatz).toBe(0);
  });

  it("le bareme GLOBAL se distingue du bareme individuel", () => {
    const sdGlobal = normSd({ ...SD, funktionsZusaetze: { 100: 2 } });
    const ali = satzHerkunft(sdGlobal, "ma-ali", "100 SI");
    expect(ali.zusatz).toBe(2);
    expect(ali.zusatzQuelle).toBe("global");
    // Marek garde SON 1,50 sur 325 : le global ne le recouvre pas.
    expect(satzHerkunft(sdGlobal, "ma-marek", "325 BÜP").zusatzQuelle).toBe("eigen");
  });

  it("Piotr sans Grundlohn : `kein_satz`, pas un taux de zero", () => {
    const h = satzHerkunft(SD, "ma-piotr", "100 SI");
    expect(h.art).toBe("kein_satz");
    expect(h.satz).toBe(0);
    expect(h.zusatzQuelle).toBe(null);
  });

  it("un taux EXPLICITE par fonction reste `fest` — il DIT deja le total", () => {
    const sdFest = normSd({ ...SD,
      loehne: { ...SD.loehne, "ma-marek": { std: 15, "325 BÜP": 18, zusaetze: { 325: 1.5 } } } });
    const h = satzHerkunft(sdFest, "ma-marek", "325 BÜP");
    expect(h.art).toBe("fest");
    expect(h.satz).toBe(18);
    expect(h.zusatz).toBe(0);
    expect(h.satz).toBe(rateFor(sdFest, "ma-marek", "325 BÜP"));
  });

  it("une fiche inconnue ne jette pas et ne paie personne", () => {
    expect(satzHerkunft(SD, "ma-inexistant", "100 SI").art).toBe("kein_satz");
    expect(satzHerkunft(null, null, null).satz).toBe(0);
  });
});
