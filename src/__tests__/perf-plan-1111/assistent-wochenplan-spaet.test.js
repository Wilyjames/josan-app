// ============================================================
//  M3.perf-plan (11.11.2026) — ROUGE jusqu'à la FAUTE fondue par A (App.jsx).
//  Le Wochenplan (hôte « Frage an Josan » de la Disposition) monte la coquille
//  AssistentFrageSpaet, pas le vrai AssistentFrage : le chunk de 64 Ko gz ne
//  part plus à l'ouverture, seulement au premier geste dans le champ.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("perf-plan 1111 — le Wochenplan monte la coquille de « Frage an Josan »", () => {
  it("hôte <DispoFalte k=\"frage\"> → <AssistentFrageSpaet …>", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const zeile = app.split("\n").find((l) => l.includes('<DispoFalte k="frage"'));
    expect(zeile, "hôte « Frage an Josan » du Wochenplan").toBeTruthy();
    expect(zeile).toMatch(/<AssistentFrageSpaet /);
    expect(app).toMatch(/const AssistentFrageSpaet=faul\(\(\)=>import\("\.\.\/modules\/assistent\/components\/AssistentFrageSpaet\.jsx"\)\)/);
  });
});
