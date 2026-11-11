// MOD-KOORDINATION 11.11.2026 · 12 (TRANCHÉ) — Alle Aufgaben: die Kachel
// « überfällig: n » setzte den Filter « Frist bis = heute ». Der zeigte auch die
// HEUTE fälligen und die längst ERLEDIGTEN Aufgaben. Sie filtert jetzt, was sie zählt.
import { describe, it, expect } from "vitest";
import { todoZusammenfassung, todosFiltern } from "../logic.js";
import { nurUeberfaellige } from "../schirmRegeln.js";

const JETZT = new Date("2026-11-10T09:00:00.000Z");
const T = [
  { id: "spaet", status: "offen", deadline: "2026-11-08T00:00:00.000Z" },
  { id: "heute", status: "offen", deadline: "2026-11-10T00:00:00.000Z" },
  { id: "fertig", status: "erledigt", deadline: "2026-11-01T00:00:00.000Z" },
  { id: "storno", status: "storniert", deadline: "2026-11-01T00:00:00.000Z" },
  { id: "morgen", status: "in_arbeit", deadline: "2026-11-11T00:00:00.000Z" },
  // Entscheid 22: die AKZEPTIERTE Frist (07.11.) gilt, nicht die des Auftraggebers (30.11.).
  { id: "akzeptiert", status: "in_arbeit", deadline: "2026-11-30T00:00:00.000Z", organisationStatus: "akzeptiert", organisationDeadline: "2026-11-07T00:00:00.000Z" },
];

describe("mod-koordination 12 — die Kachel überfällig", () => {
  it("der Filter zeigt genau so viele Aufgaben, wie die Kachel zählt", () => {
    const n = todoZusammenfassung(T, JETZT).ueberfaellig;
    const gezeigt = nurUeberfaellige(T, true, JETZT).map((t) => t.id).sort();
    expect(gezeigt).toEqual(["akzeptiert", "spaet"]);
    expect(gezeigt).toHaveLength(n);
  });
  it("der alte Filter « Frist bis = heute » zeigte vier statt zwei (heute fällig, erledigt, storniert dabei; die akzeptierte Frist fehlte nicht)", () => {
    const alt = todosFiltern(T, { fristBis: "2026-11-10" }).map((t) => t.id).sort();
    expect(alt).toEqual(["akzeptiert", "fertig", "heute", "spaet", "storno"]);
  });
  it("ausgeschaltet verändert er nichts; eine leere Liste bleibt leer", () => {
    expect(nurUeberfaellige(T, false, JETZT)).toBe(T);
    expect(nurUeberfaellige(null, true, JETZT)).toEqual([]);
  });
});
