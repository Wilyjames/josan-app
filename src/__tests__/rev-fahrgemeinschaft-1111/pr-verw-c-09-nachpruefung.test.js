// ============================================================
//  PR-verw-c-09 (11.11.2026) — la règle 9/10 rejugée sur la valeur FUSIONNÉE du rejeu hors ligne.
//  La porte de storage.js (nachPruefungSetzen) arrive avec a/l-storage-1111 : ici, la règle pure, et
//  l'annonce qui ne se fait que si la porte existe. Le banc de bout en bout (m2/p-verw-c-1111,
//  verw-c-09-offline-rejeu-doppelte-bestaetigung.rouge) verdira après la fonte des deux branches.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fgNachPruefung } from "../../modules/fahrgemeinschaft/repository.js";

const fg = (id, baustelle, mitfahrer, o = {}) => ({ id, datum: "2026-08-10", baustelle, status: "Bestätigt", fahrer: { maId: "f-" + id, name: "F" + id }, mitfahrer, ...o });
const bruno = { maId: "ma-bruno", name: "Bruno" };

describe("PR-verw-c-09 — rejeu hors ligne : deux FG confirmées avec le même homme le même jour", () => {
  it("la valeur fusionnée est refusée avec le motif de pruefeKollision", () => {
    const m = fgNachPruefung({ wert: { fahrgemeinschaften: [fg("a", "Bank A", [bruno]), fg("b", "Bank B", [bruno])] } });
    expect(m).toMatch(/^Schon in einer bestätigten Fahrgemeinschaft am 10\.08\.2026 \(Bank [AB]\) — erst dort austragen\.$/);
  });
  it("sans collision (autre jour, autre homme, simple Vorschlag) : rien", () => {
    expect(fgNachPruefung({ wert: { fahrgemeinschaften: [fg("a", "Bank A", [bruno]), fg("b", "Bank B", [bruno], { datum: "2026-08-11" })] } })).toBeNull();
    expect(fgNachPruefung({ wert: { fahrgemeinschaften: [fg("a", "Bank A", [bruno]), fg("b", "Bank B", [bruno], { status: "Vorschlag" })] } })).toBeNull();
    expect(fgNachPruefung({ wert: null })).toBeNull();
  });
  it("l'annonce vise state:fahrgemeinschaften et n'agit que si la porte existe", () => {
    const src = readFileSync(new URL("../../modules/fahrgemeinschaft/repository.js", import.meta.url), "utf8");
    expect(src).toContain('const nachPruefungTor = "nachPruefungSetzen" in storageModul ? storageModul["nachPruefungSetzen"] : null;');
    expect(src).toContain('passt: (k) => String(k || "").replace(/^demo:/, "") === FAHRGN_KEY, pruefe: fgNachPruefung');
  });
});
