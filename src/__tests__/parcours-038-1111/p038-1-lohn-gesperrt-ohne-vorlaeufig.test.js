// VERT (M1.c-stat, 11.11.2026) : repris de a/parcours-038-1111 @847d81d90c, renommé sans .rouge — corrigé dans statistik (wirtschaft.js, Wirtschaft.jsx, WirtschaftCockpit.jsx). Ce qui suit est le constat d'origine.
// AVANT : : Controlling (Baustellen-Pilotage) — une Baustelle dont le Lohn est mis à 0 € par la porte de la paie
// (« nur bestätigt », geld.js:500) s'affiche « Grün », Marge 100 %, sans « Lohn vorläufig » — à verdir par la correction
// dans src/modules/statistik/wirtschaft.js:1475 (einsatzKennzahlenJeBaustelle) et WirtschaftCockpit.jsx:148.
//
// Parcours 038 (Disposition · Statistiker), monde de banc local, novembre 2026 : « Karlsruhe Gbf » — 2 Einsätze
// « Erfolgreich » (15:30 h, comptés par Monat & Statistik) — Lohn 0,00 €, Kosten 0,00 €, Gewinn = Erlös, Marge 100 %
// dans Controlling (Monat), dans la Dokumentation Statistik (« 0 Auffälligkeiten ») et dans Kosten & Erlöse. Pour BÜ
// Wiesloch le même écran dit « N Schichten nicht bestätigt — Lohn vorläufig » : le compteur ne lit que
// `e.unbestaetigt` (porte de la Zusage, woche.js:897), jamais la porte de la paie (`lohnZaehlt`, geld.js:500), qui
// met lohnBy[id] = 0 SANS marquer l'Einsatz. Le helper qui marque existe déjà : firmenkosten.js#lohnPforteMarkiert.
import { describe, it, expect } from "vitest";
import { einsatzKennzahlenJeBaustelle } from "../../modules/statistik/wirtschaft.js";
import { lohnPforteMarkiert } from "../../modules/statistik/firmenkosten.js";

// Deux Schichten inventées, même forme que buildGeld().all : comptées (wirk.zaehlt), Zusage tenue (pas unbestaetigt),
// mais la paie ne les paie pas encore (porte « nur bestätigt » fermée) → lohnBy = 0, pas de rateBy.
const einsaetze = [
  { id: "k1", date: "2026-11-09", baustelle: "Karlsruhe Gbf", net: 450, wirk: { zaehlt: true, lohn: true } },
  { id: "k2", date: "2026-11-10", baustelle: "Karlsruhe Gbf", net: 480, wirk: { zaehlt: true, lohn: true } },
  { id: "w1", date: "2026-11-13", baustelle: "BÜ Wiesloch", net: 450, wirk: { zaehlt: true, lohn: true } },
];
const geld = { all: einsaetze, lohnBy: { k1: 0, k2: 0, w1: 150 }, rateBy: { w1: 20 } };
const anker = new Date(2026, 10, 11, 12);

describe("p038-1 · Controlling : Lohn auf 0 € gesetzt (nicht bestätigt) = Lohn vorläufig", () => {
  it("die von der Lohn-Pforte gesperrten Schichten zählen als « nicht bestätigt » (wie im Lohn-Monat)", () => {
    // Le cockpit passera la liste marquée (WirtschaftCockpit.jsx:148) : lohnPforteMarkiert(geld.all, geld).
    const k = einsatzKennzahlenJeBaustelle({ einsaetze: lohnPforteMarkiert(geld.all, geld), periode: "monat", anker });
    expect(k.unbestaetigt["karlsruhe gbf"]).toBe(2);
  });
  it("témoin : une Schicht payée n'est jamais comptée « nicht bestätigt »", () => {
    const k = einsatzKennzahlenJeBaustelle({ einsaetze: lohnPforteMarkiert(geld.all, geld), periode: "monat", anker });
    expect(k.unbestaetigt["bü wiesloch"] || 0).toBe(0);
  });
});
