// ============================================================
//  R3.4 · 27.10.2026 — DIE WIEDERAUFNAHME LIEF BEI JEDER ANSICHT.
//
//  Prod-3.3-Rundgang, lesend (jeder Nicht-GET gesperrt): master und chefin
//  schickten auf fast jeder Ansicht dasselbe Bündel — baustelle_delete_audit,
//  kaskade_journal, eventlog, dispoprofiles, dokumente, lohnkosten, dazu
//  baustellen_loeschlauf_oeffnen und divergenz_setzen. Eine offene Kaskade
//  wurde bei jedem `setVerlaufAkteur` (aufAkteur) neu gespielt, weil die
//  Abklingzeit nur im Journal steht und die Marke dort nie ankam (ein
//  abgebrochener PATCH landet in der Warteschlange und löst sich auf).
//
//  ① Marke kommt nicht an → der zweite Aufruf derselben Seite schläft.
//  ② Marke kommt an → unverändert: das Journal entscheidet (Abklingzeit).
//  ③ Nach der Abklingzeit läuft sie in derselben Seite wieder.
//  ④ Prod 27.10 (Karlsruhe): Kaskade um 20:15:05 BEENDET, um 20:15:06
//     „wieder aufgenommen“. Eine Kaskade, die zwischen Liste und Lauf
//     geschlossen wurde, läuft nie; eine, die der Geste dieser Seite gehört,
//     auch nicht.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

let JOURNAL_SCHLUCKT = false;
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (key, val, teil) => {
    // Wie im gesperrten Rundgang: die Schreibung „geht durch“ (Warteschlange), der Server behält das Alte.
    if (JOURNAL_SCHLUCKT && key === "state:kaskade_journal") return;
    return echt.sSet(key, val, teil);
  } };
});

const { MEM, setDemo, sSet } = await import("../storage.js");
const { KASKADE_JOURNAL_KEY, KASKADE_ABKLINGZEIT_MS, kaskadenWiederaufnahme, kaskadeLaeuftHier, absichtSchliessen } = await import("../kaskade-journal.js");

const offen = (id) => ({ id, art: "baustelle_geloescht", ziele: ["Testbaustelle"], offen: true, versuche: 1,
  zweige: ["dokumente", "tabellen"], erledigt: { dokumente: true }, fehler: {}, wiederaufnahmen: 3,
  letzteWiederaufnahmeAm: "2026-10-01T08:00:00.000Z", begonnenAm: "2026-09-30T08:00:00.000Z" });

beforeEach(async () => {
  setDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  JOURNAL_SCHLUCKT = false;
});

describe("R3.4 · Kaskaden-Wiederaufnahme ohne Sturm", () => {
  it("① die Journal-Marke kommt nicht an: dieselbe Seite spielt nur EINMAL", async () => {
    await sSet(KASKADE_JOURNAL_KEY, [offen("baustelle_geloescht:r34-a")]);
    JOURNAL_SCHLUCKT = true;
    const laeufer = vi.fn(async () => ({}));
    const t0 = Date.parse("2026-10-27T20:10:00Z");
    await kaskadenWiederaufnahme("baustelle_geloescht", laeufer, { jetzt: t0 });
    const zweite = await kaskadenWiederaufnahme("baustelle_geloescht", laeufer, { jetzt: t0 + 5000 });
    await kaskadenWiederaufnahme("baustelle_geloescht", laeufer, { jetzt: t0 + 60000 });
    expect(laeufer).toHaveBeenCalledTimes(1);
    expect(zweite[0]).toMatchObject({ wiederaufgenommen: false, abklingend: true, offen: true });
    // ③ nach der Abklingzeit wieder
    await kaskadenWiederaufnahme("baustelle_geloescht", laeufer, { jetzt: t0 + KASKADE_ABKLINGZEIT_MS + 1 });
    expect(laeufer).toHaveBeenCalledTimes(2);
  });

  it("② die Marke kommt an: das Journal entscheidet wie bisher", async () => {
    await sSet(KASKADE_JOURNAL_KEY, [offen("baustelle_geloescht:r34-b")]);
    const laeufer = vi.fn(async () => ({}));
    await kaskadenWiederaufnahme("baustelle_geloescht", laeufer);
    await kaskadenWiederaufnahme("baustelle_geloescht", laeufer);
    expect(laeufer).toHaveBeenCalledTimes(1);
  });

  it("④a zwischen Liste und Lauf geschlossen → kein Lauf", async () => {
    const a = offen("baustelle_geloescht:r34-c"), b = offen("baustelle_geloescht:r34-d");
    b.erledigt = { dokumente: true }; b.zweige = ["dokumente"];
    await sSet(KASKADE_JOURNAL_KEY, [a, b]);
    const gelaufen = [];
    const laeufer = vi.fn(async (e) => { gelaufen.push(e.id);
      if (e.id === a.id) await absichtSchliessen(b.id);   // die Geste schließt b, während die Reprise a spielt
      return {}; });
    const raus = await kaskadenWiederaufnahme("baustelle_geloescht", laeufer);
    expect(gelaufen).toEqual([a.id]);
    expect(raus.find((r) => r.id === b.id)).toMatchObject({ wiederaufgenommen: false, offen: false, geschlossen: true });
  });

  it("④b die Geste dieser Seite spielt die Kaskade gerade → die Reprise wartet", async () => {
    const e = offen("baustelle_geloescht:r34-e");
    await sSet(KASKADE_JOURNAL_KEY, [e]);
    const laeufer = vi.fn(async () => ({}));
    kaskadeLaeuftHier(e.id, true);
    const raus = await kaskadenWiederaufnahme("baustelle_geloescht", laeufer);
    expect(laeufer).not.toHaveBeenCalled();
    expect(raus[0]).toMatchObject({ wiederaufgenommen: false, laeuftHier: true });
    kaskadeLaeuftHier(e.id, false);
    await kaskadenWiederaufnahme("baustelle_geloescht", laeufer);
    expect(laeufer).toHaveBeenCalledTimes(1);
  });
});
