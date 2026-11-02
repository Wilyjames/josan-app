// ============================================================
//  BLOC 29 (Wortlaut 50) — LE PDF DU MITARBEITERVERLAUFS SUR LA VORLAGE.
//  « quand on télécharge le PDF du Lohn d'un Mitarbeiter, ce PDF doit
//  utiliser CE template … Cela doit correspondre à la planification. »
//
//  Le moteur : nachweisReihe — un nachweisMonat PAR MOIS tenu, la chaîne
//  AZK courant d'un mois à l'autre. Le rendu (nachweisVerlaufPdfErzeugen)
//  dessine chaque élément de la série sur une page de la Vorlage stricte.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../lib/lohn.js";
import { statusWirkung } from "../lib/lohn.js";
import { nachweisReihe, nachweisMonat } from "../modules/lohn/nachweis.js";
import { nachweisVorlageDaten } from "../modules/lohn/nachweisVorlage.js";

const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 15 } },
});
const einsatz = (monday, tag, over = {}) => ({
  name: "Lili", monday: new Date(monday + "T00:00:00.000Z").toISOString(), tag,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
  anr: "A-1", wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over,
});
// Juin : lundis 2026-06-01/08/15/22 · Juillet : 2026-07-06/13 · Août : 2026-08-10.
const EINSAETZE = [
  einsatz("2026-06-01", 0), einsatz("2026-06-01", 1), einsatz("2026-06-08", 0),
  einsatz("2026-07-06", 0), einsatz("2026-07-13", 2),
  einsatz("2026-08-10", 0),
];

describe("Bloc 29 · la série du Verlaufs — un Nachweis par mois tenu", () => {
  it("29.1 · trois mois plannifiés → trois pages, dans l'ordre chronologique", () => {
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: EINSAETZE, maId: "m1",
      monate: ["2026-08", "2026-06", "2026-07"] });
    expect(ns.map((n) => n.kopf.monat)).toEqual(["2026-06", "2026-07", "2026-08"]);
    expect(ns.map((n) => n.zeilen.length)).toEqual([3, 2, 1]);
  });

  it("29.2 · la chaîne AZK court d'une page à l'autre (le NEU nourrit le Vormonat)", () => {
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: EINSAETZE, maId: "m1",
      monate: ["2026-06", "2026-07", "2026-08"] });
    for (let i = 1; i < ns.length; i++)
      expect(ns[i].azk.vormonat, ns[i].kopf.monat).toBe(ns[i - 1].azk.neu);
    for (const n of ns) expect(n.kontrollen.azkKette, n.kopf.monat).toBe(true);
  });

  it("29.3 · une correction MANUELLE mémorisée garde la priorité dans la série", () => {
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: EINSAETZE, maId: "m1",
      monate: ["2026-06", "2026-07"],
      merk: { "m1|2026-07": { azkVormonat: 99 } } });
    expect(ns[1].azk.vormonat).toBe(99);
  });

  it("29.4 · un mois VIDE ne produit pas de page — le solde le traverse", () => {
    const ohneJuli = EINSAETZE.filter((e) => !e.monday.startsWith("2026-07"));
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: ohneJuli, maId: "m1",
      monate: ["2026-06", "2026-07", "2026-08"] });
    expect(ns.map((n) => n.kopf.monat)).toEqual(["2026-06", "2026-08"]);
    expect(ns[1].azk.vormonat, "le solde de Juni traverse Juli intact").toBe(ns[0].azk.neu);
  });

  it("29.5 · chaque page de la série passe le décodeur STRICT de la Vorlage", () => {
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: EINSAETZE, maId: "m1",
      monate: ["2026-06", "2026-07", "2026-08"] });
    for (const n of ns) {
      const d = nachweisVorlageDaten(n);
      expect(d, n.kopf.monat).toBeTruthy();
      expect(d.kopf.mitarbeiter).toBe("Lili");
      // Les contrôles du gabarit : lignes = damier, chaîne close, pas de
      // Zusatz sur les catégories.
      expect(n.kontrollen.zeilenGleichZaehler, n.kopf.monat).toBe(true);
      expect(n.kontrollen.keinZusatzAufKategorien, n.kopf.monat).toBe(true);
    }
  });

  it("29.6 · la série reste cohérente avec le calcul MENSUEL isolé (mêmes chiffres)", () => {
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: EINSAETZE, maId: "m1",
      monate: ["2026-06"] });
    const solo = nachweisMonat({ monat: "2026-06", name: "Lili", sd,
      einsaetze: EINSAETZE, azkVormonat: 0 });
    expect(ns[0].lohnkosten.gesamt).toBe(solo.lohnkosten.gesamt);
    expect(ns[0].zaehler).toEqual(solo.zaehler);
  });

  it("29.7 · sans le moindre mois tenu, la série est vide (le rendu refusera proprement)", () => {
    const ns = nachweisReihe({ name: "Lili", sd, einsaetze: [], maId: "m1",
      monate: ["2026-06"] });
    expect(ns).toEqual([]);
  });
});
