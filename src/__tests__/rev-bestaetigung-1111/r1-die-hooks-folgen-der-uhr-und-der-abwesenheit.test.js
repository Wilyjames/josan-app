// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D4 + D6 (restes de l'audit, F01).
//
//  D4 — `useUnbestaetigt` : la liste du board « Wer hat nicht bestätigt »
//  (et le badge du header Dispo) lit l'heure (`überfällig`, tri, escalade),
//  mais son useMemo ne dépendait que des données : board ouvert, la deadline
//  passait sans que « überfällig » s'allume ni que le tri change.
//  D6 — `useBestaetigung(week, name, { ausser })` : `ausser` (absence
//  accordée) manquait aux dépendances — une absence accordée pendant que
//  l'écran est ouvert laissait « 1 Schicht wartet » et le bouton.
//  Les hooks sont JOUÉS (moteur minimal qui garde les emplacements entre deux
//  rendus), pas lus.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const M = await vi.hoisted(async () => (await import("./mini-hooks.js")).moteur());
const DATEN = vi.hoisted(() => ({}));
vi.mock("react", async (orig) => M.reactMock(await orig()));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: DATEN[queryKey[0]], isLoading: false }) }));

vi.mock("../../lib/leseFehlerHook.js", async (orig) => ({ ...(await orig()), useLeseFehler: () => null }));   // 23.12 : aucune lecture tombée ici (la règle « nicht gelesen » a son banc : a3-nicht-gelesen-1223)

const { useBestaetigung, useUnbestaetigt } = await import("../../modules/bestaetigung/hooks.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");

const TAG = "12.10-18.10.26";
function woche() {
  const b = emptyBlock();
  b.titles[2] = "Bf Beispielstadt";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: "Ada Beispiel", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: new Date(2026, 9, 12), blocks: [b] };
}

beforeEach(() => {
  M.H.slots = [];
  vi.useFakeTimers();
  DATEN.bestaetigung = { conf: {}, conf2: {} };
  DATEN.unbestaetigt = { rueck: [], faelle: [], erinnerungen: {} };
});
afterEach(() => vi.useRealTimers());

describe("D4 · board ouvert : « überfällig » suit l'heure", () => {
  it("la deadline passe pendant que l'écran est ouvert → la ligne devient überfällig", () => {
    const gesendet = new Date(2026, 9, 10, 8, 0);                 // envoi samedi 08:00 → deadline dimanche 08:00
    vi.setSystemTime(new Date(2026, 9, 11, 7, 59, 0));
    const week = woche(); const waState = { [wKey(TAG, "Ada Beispiel")]: gesendet.toISOString() };
    let r = M.rendern(() => useUnbestaetigt(week, { waState }));
    expect(r.zeilen).toHaveLength(1);
    expect(r.zeilen[0].ueberfaellig).toBe(false);
    vi.advanceTimersByTime(2 * 60000);                            // 08:01 — le battement d'une minute sonne
    r = M.rendern(() => useUnbestaetigt(week, { waState }));
    expect(r.zeilen[0].ueberfaellig).toBe(true);
  });

  it("GARDE · sans changement d'heure ni de données, la liste garde son identité (pas de recalcul)", () => {
    vi.setSystemTime(new Date(2026, 9, 11, 7, 0, 0));
    const week = woche(); const waState = {};
    const a = M.rendern(() => useUnbestaetigt(week, { waState }));
    const b = M.rendern(() => useUnbestaetigt(week, { waState }));
    expect(b.zeilen).toBe(a.zeilen);
  });
});

describe("D6 · une absence accordée pendant que l'écran est ouvert", () => {
  it("la Schicht couverte quitte « fällig » au rendu suivant", () => {
    vi.setSystemTime(new Date(2026, 9, 10, 9, 0, 0));
    const week = woche();
    let r = M.rendern(() => useBestaetigung(week, "Ada Beispiel", { ausser: () => false }));
    expect(r.faellige).toHaveLength(1);
    r = M.rendern(() => useBestaetigung(week, "Ada Beispiel", { ausser: (e) => e.tag === 2 }));
    expect(r.faellige).toHaveLength(0);
  });

  it("GARDE · une fonction `ausser` neuve au même verdict ne recrée pas l'objet (App.jsx la recrée à chaque rendu)", () => {
    vi.setSystemTime(new Date(2026, 9, 10, 9, 0, 0));
    const week = woche();
    const a = M.rendern(() => useBestaetigung(week, "Ada Beispiel", { ausser: () => false }));
    const b = M.rendern(() => useBestaetigung(week, "Ada Beispiel", { ausser: () => false }));
    expect(b).toBe(a);
  });

});
