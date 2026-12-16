// FIX-CHIFFRES 16.12.2026 — G19 (absences), G20, G21 (clé hotfix:prognose_klar_1216). Données fictives.
// Clé AUS : la forme d'hier, à l'octet.
import { describe, it, expect, vi, afterEach } from "vitest";

async function lade(karte) {
  vi.resetModules();
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  return {
    abw: await import("../../modules/zwillingRegler/q2/abwesenheitPrognose.js"),
    abd: await import("../../modules/zwillingRegler/q3/abdeckung.js"),
    o2: await import("../../modules/zwillingRegler/q3/vorausO2.js"),
    k: await import("../../lib/hotfixPrognoseKlar1216.js"),
  };
}
afterEach(() => vi.resetModules());
const AN = { "hotfix:prognose_klar_1216": "an" };
const HEUTE = "2026-12-16";   // un mercredi, KW 51
// deux Anträge qui se chevauchent pour la même personne, un week-end compris ; un Urlaub demandé le même jour
const ANTRAEGE = [
  { id: "1", typ: "urlaub", status: "genehmigt", maId: "m1", von: "2026-12-21", bis: "2026-12-27" },
  { id: "2", typ: "abwesend", status: "genehmigt", maId: "m1", von: "2026-12-23", bis: "2026-12-23" },
  { id: "3", typ: "urlaub", status: "beantragt", maId: "m1", von: "2026-12-22", bis: "2026-12-22" },
];

describe("G19 · Abwesenheit", () => {
  it("clé AUS : la semaine suivante d'abord, lundi → vendredi, un jour par Antrag (hier)", async () => {
    const { abw } = await lade({});
    const p = abw.abwesenheitPrognose({ antraege: ANTRAEGE, weeks: [], heute: HEUTE });
    expect(p.wochen[0].montag).toBe("2026-12-21");
    expect(p.wochen.length).toBe(4);
  });
  it("clé AN : la semaine en cours d'abord ; 7 jours, une fois par personne et par jour ; accordé l'emporte", async () => {
    const { abw, k } = await lade(AN);
    const p = abw.abwesenheitPrognose({ antraege: ANTRAEGE, weeks: [], heute: HEUTE });
    expect(p.wochen.map((w) => w.montag)).toEqual(["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04"]);
    const w = p.wochen[1];
    expect(w.sicher).toEqual({ personen: 1, tage: 7 });   // AUS aurait dit 6 (5 jours ouvrés + le 23 compté deux fois)
    expect(w.moeglich).toEqual({ personen: 0, tage: 0 });   // le 22 demandé est déjà accordé
    expect(k.abwesenheitZaehlen([{ wer: "a", iso: "x", sicher: true }, { wer: "a", iso: "x", sicher: true }, { wer: "a", iso: "x", sicher: false }, { wer: "b", iso: "x", sicher: false }]))
      .toEqual({ sicher: { personen: 1, tage: 1 }, moeglich: { personen: 1, tage: 1 } });
    expect(k.wochenTage("2026-12-14", HEUTE)).toEqual(["2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]);
  });
});

describe("G20 · Abdeckung : la pause est dite", () => {
  const LAGE = { stand: "erreicht", soll: { wert: 1, label: "Startwert 100 %", quelle: "start", gelesen: true }, geplantStunden: 40, basisStunden: 40, anteil: 1 };
  it("AUS : la phrase d'hier ; AN : « Planzeiten inkl. Pause »", async () => {
    const aus = (await lade({})).abd.abdeckungsText(LAGE).satz;
    expect(aus).not.toMatch(/Pause/);
    const an = (await lade(AN)).abd.abdeckungsText(LAGE).satz;
    expect(an).toMatch(/Planzeiten inkl\. Pause/);
    expect(an.replace(" (Planzeiten inkl. Pause, ", " (")).toBe(aus);
  });
});

describe("G21 · Kraftstoff : les hypothèses dites", () => {
  const W = { gemessen: true, fahrten: 3, km: 120, liter: 10, eur: 17, offen: 0, geschaetzt: 0, preisFehlt: false };
  it("kraftstoffAnnahmen : chaque source tombée nommée ; tout lu → rien", async () => {
    const { k } = await lade(AN);
    expect(k.kraftstoffAnnahmen({ matrix: {}, regeln: null, uk: null })).toHaveLength(3);
    expect(k.kraftstoffAnnahmen({ matrix: { a: 1 }, regeln: {}, uk: [] })).toEqual([]);
  });
  it("AUS : la tuile d'hier même avec annahmen ; AN : « teilweise gemessen », ton warn", async () => {
    const aus = (await lade({})).o2.kraftstoffKachel({ ...W, annahmen: ["Entfernungen nicht lesbar"] });
    const hier = (await lade({})).o2.kraftstoffKachel(W);
    expect(aus).toEqual(hier);
    const an = (await lade(AN)).o2.kraftstoffKachel({ ...W, annahmen: ["Entfernungen nicht lesbar"] });
    expect(an.fuss).toMatch(/teilweise gemessen$/);
    expect(an.ton).toBe("warn");
    expect(an.title).toBe("Entfernungen nicht lesbar");
  });
});
