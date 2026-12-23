// A5 (23.12.2026) — chaque Abteilung que le Mitarbeiter peut écrire dit pour quoi, et pas deux la même chose.
import { it, expect } from "vitest";
import { CHAT_ABTEILUNGEN } from "../../chat/logic.js";
import { abteilungThema } from "../abteilungThema1223.js";
it("chaque Abteilung a son sujet, tous différents ; un id inconnu garde la phrase d'avant", () => {
  const t = CHAT_ABTEILUNGEN.map((a) => abteilungThema(a.id)); expect(t).not.toContain("Direkt an die Abteilung"); expect(new Set(t).size).toBe(CHAT_ABTEILUNGEN.length);
  expect(Math.max(...t.map((x) => x.length))).toBeLessThanOrEqual(40); expect(abteilungThema("gibt_es_nicht")).toBe("Direkt an die Abteilung"); expect(abteilungThema("toString")).toBe("Direkt an die Abteilung");
});
