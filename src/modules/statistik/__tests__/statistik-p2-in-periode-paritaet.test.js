// ============================================================
//  statistik P2 (10.11.2026) — « EST-CE DANS LA PÉRIODE ? » NE RECALCULE PLUS
//  L'ANCRE POUR CHAQUE EINSATZ.
//
//  `inPeriode(date, periode, anker)` comparait deux clés `periodenKey` : pour
//  CHAQUE Einsatz, la clé de l'ancre se recalculait (trois `Date` pour une
//  semaine), puis celle de l'Einsatz. Le moteur de rentabilité pose la
//  question à tous les Einsätze, pour chaque période affichée — et le Cockpit
//  affiche douze semaines.
//  MESURÉ (19 008 Einsätze, machine chargée) : une semaine de rentabilité
//  ~125 ms de filtre → ~5 ms ; le plancher « Mindestlohn » d'une période
//  48 ms → ~3 ms.
//
//  LA PARITÉ : la fenêtre de la période (premier instant du premier jour →
//  dernier instant du dernier jour, heure locale) rend EXACTEMENT le verdict
//  de l'égalité des clés. Ce banc le prouve sur chaque instant délicat :
//  changement d'année (semaine ISO 53 / 1), changements d'heure, 29 février,
//  minuit, Schicht de nuit, dates en texte, valeurs absentes.
//  LA RÈGLE QU'IL FIGE (a) : une Schicht appartient à la période de son JOUR
//  DE DÉBUT — une nuit du 31.10. 22:00 au 01.11. 06:00 reste en octobre et
//  dans la semaine de son lundi, partout où cette fonction est lue.
// ============================================================
import { describe, it, expect } from "vitest";
import { inPeriode, periodenKey, PERIODEN, rentabilitaetJeBaustelle } from "../logic.js";

const referenz = (iso, periode, anker) => {
  const a = periodenKey(anker, periode), x = periodenKey(iso, periode);
  return a != null && x != null && a === x;
};
const D = (y, m, t, h = 0, mi = 0, s = 0, ms = 0) => new Date(y, m - 1, t, h, mi, s, ms);

// les instants délicats — et autour de chacun, la seconde d'avant et d'après
const KERNE = [
  D(2026, 1, 1), D(2026, 12, 31, 23, 59, 59, 999), D(2027, 1, 1), D(2026, 12, 28), D(2027, 1, 3, 23, 59, 59, 999), D(2027, 1, 4),
  D(2024, 12, 30), D(2025, 1, 1), D(2020, 12, 31), D(2021, 1, 3), D(2021, 1, 4),                       // semaines 1 et 53
  D(2026, 3, 29, 1, 59), D(2026, 3, 29, 3, 0), D(2026, 10, 25, 2, 30), D(2026, 10, 25, 3, 0),           // changements d'heure
  D(2024, 2, 29), D(2024, 3, 1), D(2026, 2, 28, 23, 59, 59, 999),
  D(2026, 3, 31, 23, 59, 59, 999), D(2026, 4, 1), D(2026, 6, 30), D(2026, 7, 1), D(2026, 9, 30, 23, 59), D(2026, 10, 1),
  D(2026, 10, 31, 22, 0), D(2026, 11, 1, 6, 0), D(2026, 11, 1), D(2026, 11, 2), D(2026, 11, 8, 23, 59, 59, 999), D(2026, 11, 9),
];
const INSTANTS = KERNE.flatMap((d) => [new Date(d.getTime() - 1000), new Date(d.getTime() - 1), d, new Date(d.getTime() + 1), new Date(d.getTime() + 1000)]);
const TEXTE = ["2026-01-01", "2026-12-31", "2027-01-01", "2026-12-28", "2027-01-03", "2026-10-25", "2026-03-29", "2026-11-01", "2026-10-31",
  "2026-10-31T22:00:00.000Z", "2026-12-31T23:30:00.000Z", "2026-11-01T00:30:00+01:00"];
const KAPUTT = [null, undefined, "", "kein Datum", new Date("x"), NaN];

describe("statistik P2 — inPeriode ≡ l'égalité des clés periodenKey", () => {
  it("① chaque instant × chaque ancre × chaque période : le même verdict", () => {
    let geprueft = 0, drin = 0;
    for (const periode of [...PERIODEN, "unbekannt"])
      for (const anker of [...INSTANTS, ...TEXTE])
        for (const x of [...INSTANTS, ...TEXTE]) {
          const erwartet = referenz(x, periode, anker);
          if (inPeriode(x, periode, anker) !== erwartet) throw new Error(`écart : ${String(x)} · ${periode} · ancre ${String(anker)} → attendu ${erwartet}`);
          geprueft++; if (erwartet) drin++;
        }
    expect(geprueft).toBeGreaterThan(150000);
    expect(drin).toBeGreaterThan(5000);          // le banc juge aussi des « oui », pas que des « non »
  });

  it("② valeurs absentes ou illisibles : jamais « dans la période », des deux côtés", () => {
    for (const periode of PERIODEN) {
      for (const k of KAPUTT) {
        expect(inPeriode(k, periode, "2026-11-10"), `date ${String(k)}`).toBe(false);
        expect(inPeriode("2026-11-10", periode, k), `ancre ${String(k)}`).toBe(false);
        expect(referenz(k, periode, "2026-11-10")).toBe(false);
      }
    }
  });

  it("③ l'ancre change entre deux appels (douze semaines du Cockpit) : aucun verdict ne traîne de l'appel d'avant", () => {
    const ankerA = D(2026, 10, 20), ankerB = D(2026, 10, 27), x = D(2026, 10, 21);
    expect([inPeriode(x, "woche", ankerA), inPeriode(x, "woche", ankerB), inPeriode(x, "woche", ankerA), inPeriode(x, "monat", ankerB), inPeriode(x, "tag", ankerB)])
      .toEqual([true, false, true, true, false]);
    // une ancre `Date` que l'appelant déplace ensuite (même objet, autre jour)
    const beweglich = D(2026, 10, 20);
    expect(inPeriode(x, "woche", beweglich)).toBe(true);
    beweglich.setDate(beweglich.getDate() + 7);
    expect(inPeriode(x, "woche", beweglich)).toBe(false);
  });

  it("④ la règle (a) : une nuit 31.10. 22:00 → 01.11. 06:00 compte en octobre, semaine 44 — par son jour de début", () => {
    const nacht = [{ id: "n1", date: D(2026, 10, 31, 0, 0), baustelle: "BS-Nacht", kunde: "Kunde Muster", wi: "2026-W44", tag: "Sa", wirk: { zaehlt: true } }];
    const rechne = (periode, anker) => rentabilitaetJeBaustelle({ einsaetze: nacht, lohnBy: { n1: 240 }, erloes: { n1: 400 }, periode, ankerIso: anker }).summe;
    expect(rechne("monat", D(2026, 10, 15)).lohn).toBe(240);
    expect(rechne("monat", D(2026, 11, 15)).lohn).toBe(0);
    expect(rechne("woche", D(2026, 10, 27)).lohn).toBe(240);      // lundi 26.10. – dimanche 01.11.
    expect(rechne("woche", D(2026, 11, 2)).lohn).toBe(0);
    expect(rechne("monat", D(2026, 10, 15)).lohn + rechne("monat", D(2026, 11, 15)).lohn).toBe(rechne("jahr", D(2026, 6, 1)).lohn);
  });

  it("⑤ semaine ISO au changement d'année : du lundi 28.12.2026 au dimanche 03.01.2027, une seule semaine, des deux côtés de l'an", () => {
    expect(periodenKey(D(2026, 12, 28), "woche")).toBe("2026-W53");
    expect(periodenKey(D(2027, 1, 3), "woche")).toBe("2026-W53");
    expect(inPeriode(D(2027, 1, 3, 23, 0), "woche", D(2026, 12, 28))).toBe(true);
    expect(inPeriode(D(2027, 1, 4), "woche", D(2026, 12, 28))).toBe(false);
    expect(inPeriode(D(2027, 1, 3), "jahr", D(2026, 12, 28))).toBe(false);   // l'année, elle, change bien le 1er janvier
  });
});
