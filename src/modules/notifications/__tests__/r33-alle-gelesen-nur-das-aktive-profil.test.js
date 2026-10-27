// ============================================================
//  R33 · Etappe 3 — „ALLE ALS GELESEN“ LAS AUCH DIE GLOCKE DES ANDEREN PROFILS.
//
//  Weg (Tabellen-Backend, ein Konto mit zwei Profilen: drole=lohn,
//  droles={lohn,verwaltung}):
//   1. `glocke_empfaenger('dispo:verwaltung')` liefert das Konto (droles) —
//      es hat also eine Zeile für die Lohn-Glocke UND eine für Verwaltung.
//   2. Im Profil Lohn zeigt die Glocke nur die Lohn-Meldung (wirdGeliefert).
//   3. Klick „Alle als gelesen markieren“ → die Tabelle setzt `gelesen_am` auf
//      ALLEN offenen Zeilen des Kontos, auch auf der Verwaltungs-Meldung.
//   4. Wechsel ins Profil Verwaltung: die Meldung steht als gelesen da, obwohl
//      sie nie gezeigt wurde; der Zähler bleibt 0.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const ZEILEN = [];
const UID = "u-mehrprofil-1";
function abfrage(patch) {
  const filter = [];
  let von = 0, bis = Infinity;
  const q = {
    eq(k, v) { filter.push((z) => z[k] === v); return q; },
    is(k, v) { filter.push((z) => (z[k] ?? null) === v); return q; },
    in(k, vs) { filter.push((z) => vs.includes(z[k])); return q; },
    neq(k, v) { filter.push((z) => z[k] !== v); return q; },
    or() { return q; },
    order() { return q; },
    limit() { return q; },
    range(a, b) { von = a; bis = b; return q; },
    _run() {
      const treffer = ZEILEN.filter((z) => filter.every((f) => f(z)));
      if (patch) for (const z of treffer) Object.assign(z, patch);
      const aus = patch ? treffer : treffer.slice(von, bis + 1);
      return { data: aus.map((z) => ({ ...z })), error: null };
    },
    select() { return patch ? Promise.resolve(q._run()) : q; },
    then(res, rej) { return Promise.resolve(q._run()).then(res, rej); },
  };
  return q;
}
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: UID } } } }) },
    from: () => ({ update: (patch) => abfrage(patch), select: () => abfrage(null) }),
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { _tablesBackend } = await import("../repository.js");
const { glockeZeilen } = await import("../glockeZeilen.js");
const { zaehleUngelesen } = await import("../logic.js");

const zeile = (id, an) => ({ id: "row-" + id, quelle_id: id, empfaenger_id: UID, an, typ: "info",
  prioritaet: "wichtig", titel: "Meldung " + id, text: "", ziel: null, deadline: null, daten: {},
  created_at: "2026-10-27T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null,
  zurueckgezogen_am: null });

const LOHN = { art: "dispo", drole: "lohn" };
const VERWALTUNG = { art: "dispo", drole: "verwaltung" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  glockeZeilen.vergessen();
  setVerlaufAkteur({ name: "Petra", rolle: "lohn", drole: "lohn", droles: ["lohn", "verwaltung"] });
  ZEILEN.length = 0;
  ZEILEN.push(zeile("L1", "dispo:lohn"), zeile("V1", "dispo:verwaltung"));
});
afterEach(() => { setVerlaufAkteur(null); });

describe("R33 · Mehrprofil-Konto: „Alle als gelesen“ gilt nur für das aktive Profil", () => {
  it("die Lohn-Glocke zeigt nur L1", async () => {
    const l = await _tablesBackend.list(LOHN);
    expect(l.map((n) => n.id)).toEqual(["L1"]);
  });

  it("nach „Alle als gelesen“ im Profil Lohn bleibt die Verwaltungs-Meldung ungelesen", async () => {
    await _tablesBackend.markAlleGelesen(LOHN);
    expect(ZEILEN.find((z) => z.quelle_id === "L1").gelesen_am, "L1 gelesen").toBeTruthy();
    expect(ZEILEN.find((z) => z.quelle_id === "V1").gelesen_am,
      "V1 wurde im Profil Lohn nie gezeigt").toBeNull();
    glockeZeilen.vergessen();
    const v = await _tablesBackend.list(VERWALTUNG);
    expect(zaehleUngelesen(v), "Verwaltungs-Glocke zählt V1 weiter").toBe(1);
  });
});
