// M.7 — les données INVENTÉES des bancs et de la capture (scripts/planspiel-wirtschaft-1222) : passées au vrai modèle, aucun nom réel.
import { wirtschaftBild } from "../wirtschaftModell1222.js";

export const zeile = (baustelle, kosten, erloes, mehr = {}) => { const { kraftstoff = 0, material = 0, unterkunft = 0, anzahl = 4, ...rest } = mehr, c = (x) => Math.round(x * 100);
  return { baustelle, anzahl, kosten, erloes, _ct: { kosten: c(kosten), erloes: c(erloes), kraftstoff: c(kraftstoff), material: c(material), unterkunft: c(unterkunft), kfz: 0, pauschal: 0, sonstigeRest: 0 }, ...rest }; };
const lv = (id, preis, mengeLV) => ({ id: `los-${id}`, name: `Los ${id}`, positionen: [{ id: `pos-${id}`, nr: "1", preis, mengeLV }] });
export const PROJEKTE = [
  { id: "p-nord", titel: "Probeprojekt Nord", kunde: "Musterkunde", baustellen: ["Probebaustelle Nord"], lose: [lv("n", 50, 2400)], budget: { gesamt: 90000 }, sollStunden: { Helfer: 1200 }, zeitraum: { von: "2026-07-01", bis: "2027-03-31" } },
  { id: "p-sued", titel: "Probeprojekt Süd", kunde: "Musterkunde", baustellen: ["Probebaustelle Süd"], lose: [lv("s", 40, 1000)], zeitraum: { von: "2026-09-01", bis: "2027-02-28" } },
  { id: "p-a", titel: "Probeprojekt Ost A", baustellen: ["Probebaustelle Ost"] }, { id: "p-b", titel: "Probeprojekt Ost B", baustellen: ["Probebaustelle Ost"] },
];
export const NACHTRAEGE = [{ id: "n1", projektId: "p-nord", betrag: 6500, status: "eingereicht" }, { id: "n2", projektId: "p-nord", betrag: 4000, status: "genehmigt" }];
export const ENTSCHEIDUNGEN = [{ id: "e1", baustelle: "Probebaustelle Nord", massnahme: "Hotel statt täglicher Fahrten", potenzialKosten: 800, potenzialErloes: 0, erreicht: 600, status: "umgesetzt", frist: "2027-01-15" }, { id: "e2", baustelle: "Probebaustelle Nord", massnahme: "Zweites Fahrzeug abziehen", potenzialKosten: 300, status: "offen" }];
export const EIN = (mehr = {}) => ({ projekte: PROJEKTE, nachtraege: NACHTRAEGE, kataloge: {}, weeks: [], entscheidungen: ENTSCHEIDUNGEN, registerGelesen: true, forderungen: [{ nr: "R-1", baustelle: "Probebaustelle Nord", netto: 9000, offen: 9000, status: "offen" }],
  lvDaten: { reg: [], zuordnung: {}, nachtraege: NACHTRAEGE }, heute: "2026-12-22", regeln: null, wochenFehlen: 0,
  jahre: [{ jahr: "2026", zeilen: [zeile("Probebaustelle Nord", 61250.4, 48000.1, { kraftstoff: 5200.4, material: 3100, unterkunft: 4100 }), zeile("Probebaustelle Süd", 9000, 14500, { material: 700 }), zeile("Probebaustelle Ost", 3000, 2500), zeile("Probebaustelle West", 1200, 0)] }], ...mehr });
export const bildProbe = (mehr) => wirtschaftBild(EIN(mehr));
