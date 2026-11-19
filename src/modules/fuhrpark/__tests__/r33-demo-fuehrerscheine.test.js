// ============================================================
//  R33 · FUHRPARK-DEMO — KEIN DEMO-MITARBEITER HATTE EINEN FÜHRERSCHEIN.
//
//  Browser-Probe Etappe 3 : « FÜHRERSCHEIN-DATENBANK (0/5) · 5 OHNE
//  FÜHRERSCHEIN », drei von ihnen fuhren trotzdem ein Auto. Jede Protokoll-
//  Übernahme war in der Demo gesperrt. Koordinator, 27.10 : « Die Demo-
//  Mitarbeiter bekommen gültige Führerscheine (realistische Klassen und
//  Ablaufdaten, einer bald ablaufend als Testfall). Nur Demo-Daten. »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, seedeDemoFuhrpark } from "../repository.js";
import { fuehrerscheinStatus } from "../logic.js";
import { demoData } from "../../../lib/demoData.js";

const JETZT = new Date("2026-10-27T10:00:00Z");
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); });

describe("R33 — die Demo hat Führerscheine", () => {
  it("jeder Demo-Mitarbeiter hat einen gültigen Führerschein, einer läuft bald ab", async () => {
    seedeDemoFuhrpark(JETZT);
    const fs = (await fuhrparkRepository.uebersicht()).fuehrerscheine || {};
    const ma = demoData().stammdaten.mitarbeiter.map((m) => m.id);
    expect(ma).toHaveLength(5);
    const st = ma.map((id) => [id, fuehrerscheinStatus(fs[id], JETZT)]);
    for (const [id, s] of st) expect(s.fahrbereit, id).toBe(true);
    expect(st.filter(([, s]) => s.status === "laeuft_ab")).toHaveLength(1);
    for (const id of ma) expect(fs[id].klasse, id).toMatch(/^(B|BE|C1|C1E|C|CE)$/);
  });
  it("die Bus-Fahrer haben eine Klasse für den Bus", async () => {
    seedeDemoFuhrpark(JETZT);
    const fs = (await fuhrparkRepository.uebersicht()).fuehrerscheine || {};
    expect(["BE", "C1", "C1E", "C", "CE"]).toContain(fs["linus-tannreich"].klasse);   // fährt den Crafter
  });
});
