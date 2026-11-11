// ============================================================
//  l-woche 3 · 11.11.2026 — LENTEUR : ce qui ne dépend que du JOUR d'un
//  Kasten se calcule une fois par jour, pas une fois par personne.
//
//  Mesuré (semaine de 30 Kästen × 6 personnes × 7 jours = 1 260 Einsätze) :
//  `weekEinsaetze` 7,5 ms, dont la moitié dans `netMinutes(von, bis, date,
//  uhrzeit)` — quatre arguments du JOUR, recalculés pour chaque personne.
//  `allEinsaetze` sur 52 semaines : 465 ms par appel.
//
//  Le banc compte les appels (pas des millisecondes : une borne de temps
//  dépend de la machine) et vérifie que rien ne change dans la liste rendue.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../lib/lohn.js", async (original) => {
  const m = await original();
  return { ...m, netMinutes: vi.fn(m.netMinutes) };
});
import { netMinutes } from "../../lib/lohn.js";
import { weekEinsaetze, allEinsaetze, emptyBlock, setBestaetigungsTor } from "../../lib/woche.js";

const KAESTEN = 5, PERSONEN = 6;
function woche(i = 0) {
  const blocks = [];
  for (let b = 0; b < KAESTEN; b++) {
    const k = emptyBlock(); k.titles = Array(7).fill("Baustelle " + b);
    k.days = k.days.map((D, d) => ({ ...D, uhrzeit: d === 5 ? "" : d % 2 ? "22:00 - 06:00" : "07:00 - 15:30 P45", kunde: "K", anr: " A-" + b + " ", status: d === 6 ? "Storniert" : d === 4 ? "Ausfallschicht bezahlt" : "" }));
    k.pers = Array.from({ length: PERSONEN }, (_, p) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: p ? "100 SI" : "150 SA", gemeldet: p === 5 && d === 2 ? "" : `Person ${b}-${p}`, abgerechnet: p === 1 ? `Ersatz ${b}` : "", auto: p === 2 ? "x" : "" })) }));
    blocks.push(k);
  }
  return { tag: "W" + i, monday: new Date(2026, 7, 10 + 7 * i).toISOString(), blocks };
}

describe("weekEinsaetze — le calcul du jour se fait une fois par jour", () => {
  beforeEach(() => { netMinutes.mockClear(); setBestaetigungsTor(null); });

  it("netMinutes : au plus un appel par (Kasten, jour) qui porte une heure — pas un par personne", () => {
    const liste = weekEinsaetze(woche());
    expect(liste.length).toBe(KAESTEN * (7 * PERSONEN - 1));           // une cellule sans nom
    expect(netMinutes.mock.calls.length).toBeLessThanOrEqual(KAESTEN * 6);   // 6 jours avec heure
    expect(netMinutes.mock.calls.length).toBeGreaterThan(0);
  });

  it("un jour sans personne ne calcule rien", () => {
    const w = woche(); w.blocks.forEach((b) => { b.pers = []; });
    expect(weekEinsaetze(w)).toEqual([]);
    expect(netMinutes).not.toHaveBeenCalled();
  });

  it("chaque Einsatz porte le net de SON jour (le même pour toutes les personnes du jour, 0 sans heure)", () => {
    const liste = weekEinsaetze(woche());
    for (const e of liste) {
      const tous = liste.filter((x) => x.block === e.block && x.tag === e.tag);
      expect(new Set(tous.map((x) => x.net)).size).toBe(1);
    }
    expect(liste.filter((e) => e.tag === 5).every((e) => e.net === 0)).toBe(true);
    expect(liste.find((e) => e.tag === 0).net).toBeGreaterThan(0);
    expect(liste.find((e) => e.tag === 1).net).toBeGreaterThan(0);
  });

  it("la porte de confirmation juge toujours chaque personne (Bestand protégé avant le Stichtag, dû après)", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-12" });   // mercredi de la semaine
    const liste = weekEinsaetze(woche());
    const lundi = liste.filter((e) => e.tag === 0), jeudi = liste.filter((e) => e.tag === 3);
    expect(lundi.every((e) => e.bestandGeschuetzt && !e.unbestaetigt && e.wirk.zaehlt)).toBe(true);
    expect(jeudi.every((e) => !e.bestandGeschuetzt && e.unbestaetigt && !e.wirk.zaehlt)).toBe(true);
    // Ausfall bezahlt (vendredi) : payé sans promesse ; Storniert (dimanche) : jamais « unbestätigt »
    expect(liste.filter((e) => e.tag === 4).every((e) => !e.unbestaetigt && e.wirk.lohn)).toBe(true);
    expect(liste.filter((e) => e.tag === 6).every((e) => !e.unbestaetigt && !e.wirk.zaehlt)).toBe(true);
    setBestaetigungsTor(null);
  });

  it("allEinsaetze : mêmes Einsätze, plus `wi` et `monday`, en dernier", () => {
    const data = { weeks: [woche(0), woche(1)] };
    const tous = allEinsaetze(data);
    const a = weekEinsaetze(data.weeks[0]), b = weekEinsaetze(data.weeks[1]);
    expect(tous).toEqual([...a.map((e) => ({ ...e, wi: 0, monday: data.weeks[0].monday })), ...b.map((e) => ({ ...e, wi: 1, monday: data.weeks[1].monday }))]);
    expect(Object.keys(tous[0])).toEqual(Object.keys({ ...a[0], wi: 0, monday: "" }));
  });
});
