// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « corrige tout le module Statistik …
//  surtout si tous les Kosten remontent ». DÉCISIONS DU JOUR :
//    · le plancher 8 h (Mindestlohn-Aufstockung), les absences payées
//      (Urlaub / Krank / UP) et le Büro-Lohn entrent au TOTAL DE
//      L'ENTREPRISE, en lignes « ohne Baustelle » — aucune marge de chantier
//      ne bouge ;
//    · le Leerstand (et toute position « nicht umlegen », Gemeinkosten) entre
//      au total de l'entreprise.
//  INVENTAIRE MESURÉ avant : aucune de ces quatre sommes n'arrivait à la
//  Statistik. Chacune se calcule ici par la MÊME porte que la paie
//  (`mindestAusGeld`, `kategorienAusDaten` + `kategorienLohn`,
//  `bueroLohnMonat`) — aucun second moteur.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, vi } from "vitest";
import { firmenSeaue, mitFirmenKosten, FIRMEN_SEAUE, ohneBaustelleVon } from "../firmenkosten.js";
import { buildGeld, normFin } from "../../../lib/geld.js";
import { demoData } from "../../../lib/demoData.js";
import { mindestAusGeld } from "../../lohn/logic.js";
import { inPeriode } from "../logic.js";

const SD = { mitarbeiter: [{ id: "u1", name: "P-FK-MA", vertrag: "vollzeit_168" }], loehne: { u1: { std: 15 } } };
const ANTRAEGE = [{ name: "P-FK-MA", typ: "urlaub", status: "genehmigt", von: "2026-10-05", bis: "2026-10-06" }];
const BUERO = [{ maId: "u1", datum: "2026-10-14", stunden: 4, geprueft: true }];
const LEER = { geld: null, sd: SD, einsaetze: [], antraege: [], schulungen: [], buero: [], bueroKonfig: {} };

describe("firmenSeaue — chaque somme par la porte de la paie", () => {
  it("les cinq seaux ont un nom", () => {
    expect(FIRMEN_SEAUE).toEqual(["mindest", "kategorien", "buero", "gemeinkosten", "offen"]);
  });
  it("hors chantier : écarté, sans Zuordnung, et pool sans chantier actif", () => {
    expect(ohneBaustelleVon({ pauschal: { nichtUmgelegt: 300, nichtZugeordnet: 40, gesamt: 500, verteilt: 450 } }))
      .toEqual({ gemeinkosten: 300, offen: 90 });
    expect(ohneBaustelleVon({})).toEqual({ gemeinkosten: 0, offen: 0 });
  });
  it("un même homme sous deux graphies ne paie pas deux fois ses absences", () => {
    const zwei = [...ANTRAEGE, { ...ANTRAEGE[0], name: "P-FK-MA ", von: "2026-10-07", bis: "2026-10-07" }];
    expect(firmenSeaue({ ...LEER, antraege: zwei, periode: "monat", anker: "2026-10-20" }).kategorien).toBe(360);
  });
  it("absences payées : deux jours d'Urlaub à 8 h × 15 € = 240 €, dans la période seulement", () => {
    const okt = firmenSeaue({ ...LEER, antraege: ANTRAEGE, periode: "monat", anker: "2026-10-20" });
    expect(okt.kategorien).toBe(240);
    const sep = firmenSeaue({ ...LEER, antraege: ANTRAEGE, periode: "monat", anker: "2026-09-20" });
    expect(sep.kategorien).toBe(0);
    const woche = firmenSeaue({ ...LEER, antraege: ANTRAEGE, periode: "woche", anker: "2026-10-06" });
    expect(woche.kategorien).toBe(240);
  });
  it("Büro-Lohn : 4 h validées × 15 € = 60 € ; un salaire fixe compte au mois, pas au jour", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
    try {
      expect(firmenSeaue({ ...LEER, buero: BUERO, periode: "monat", anker: "2026-10-01" }).buero).toBe(60);
      expect(firmenSeaue({ ...LEER, buero: [{ ...BUERO[0], geprueft: false }], periode: "monat", anker: "2026-10-01" }).buero).toBe(0);
      const fix = { u1: { modus: "fix", fixgehalt: 2500 } };
      // au bureau depuis octobre : l'année ne compte qu'octobre — ni janvier…septembre, ni l'avenir
      expect(firmenSeaue({ ...LEER, buero: BUERO, bueroKonfig: fix, periode: "jahr", anker: "2026-10-01" }).buero).toBe(2500);
      expect(firmenSeaue({ ...LEER, buero: BUERO, bueroKonfig: fix, periode: "woche", anker: "2026-10-14" }).buero).toBe(60);
      // au bureau depuis août : août, septembre, octobre
      const ab = [{ maId: "u1", datum: "2026-08-03", stunden: 1, geprueft: false }, ...BUERO];
      expect(firmenSeaue({ ...LEER, buero: ab, bueroKonfig: fix, periode: "jahr", anker: "2026-10-01" }).buero).toBe(7500);
      // novembre n'a pas commencé : pas de fixe
      expect(firmenSeaue({ ...LEER, buero: ab, bueroKonfig: fix, periode: "monat", anker: "2026-11-10" }).buero).toBe(0);
    } finally { vi.useRealTimers(); }
  });
  it("Mindestlohn : la même somme que mindestAusGeld sur la période", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
    try {
      const D = demoData(); const G = buildGeld(D, normFin({}), {});
      const s = firmenSeaue({ ...LEER, geld: G, sd: D.stammdaten, periode: "jahr", anker: "2026-10-26" });
      expect(s.mindest).toBeGreaterThan(0);
      expect(s.mindest).toBe(mindestAusGeld(G, { imZeitraum: (d) => inPeriode(d, "jahr", "2026-10-26") }).summe);
    } finally { vi.useRealTimers(); }
  });
});

describe("mitFirmenKosten — au total de l'entreprise, sur aucun chantier", () => {
  const RES = { zeilen: [{ baustelle: "B1", kosten: 1000, gewinn: 500, erloes: 1500, marge: 33.3 }],
    summe: { lohn: 600, kosten: 1000, erloes: 1500, gewinn: 500, marge: 33.3, nichtUmgelegt: 300 } };
  it("les seaux s'ajoutent au coût et se retranchent du résultat ; les chantiers ne bougent pas", () => {
    const r = mitFirmenKosten(RES, { mindest: 10, kategorien: 240, buero: 60, gemeinkosten: 300, offen: 0 });
    expect(r.zeilen).toEqual(RES.zeilen);
    expect(r.summe.kosten).toBe(1610);
    expect(r.summe.gewinn).toBe(-110);
    expect(r.summe.lohn).toBe(910);                      // les trois seaux de paie entrent au Lohn
    expect(r.summe.kostenJeBaustelle).toBe(1000);
    expect(r.summe.seaue.map((x) => x.art)).toEqual(["mindest", "kategorien", "buero", "gemeinkosten"]);
    expect(r.summe.marge).toBe(-7.3);
  });
  it("un seau à zéro ne fabrique pas de ligne, et sans seau rien ne change", () => {
    expect(mitFirmenKosten(RES, { mindest: 0, kategorien: 0, buero: 0, gemeinkosten: 0 })).toEqual(RES);
  });
});
