// 063-F5 (parcours 063, mineur) — Kraftstoff › Leitstand › « Annehmen & senden » hors ligne : le toast disait
// « ✓ Angenommen — 18,69 € » et fermait le formulaire alors que rien n'était parti. Correctif en prod :
// src/modules/kraftstoff/freigabeQuittung.js (S-FLOTTE-10b), lu par LeitstandAnfragen.jsx:187.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { freigabeQuittung } from "../../modules/kraftstoff/freigabeQuittung.js";

describe("063-F5 · Freigabe hors ligne : la quittance dit la vérité", () => {
  it("hors ligne : ni « Angenommen » ni ✓, le formulaire reste ouvert", () => {
    const q = freigabeQuittung({ betragFreigegeben: 18.69 }, { offline: true });
    expect(q.text).not.toMatch(/Angenommen|✓/);
    expect(q.text).toMatch(/Offline gespeichert/);
    expect(q.text).toMatch(/18,69/);
    expect(q.schliessen).toBe(false);
  });
  it("témoin en ligne : « ✓ Angenommen — 18,69 € », le formulaire se ferme", () => {
    const q = freigabeQuittung({ betragFreigegeben: 18.69 }, { offline: false });
    expect(q.text).toMatch(/^✓ Angenommen — 18,69/);
    expect(q.schliessen).toBe(true);
  });
  it("l'écran lit cette quittance avec l'état du réseau (LeitstandAnfragen.jsx)", () => {
    const src = fs.readFileSync(path.resolve("src/modules/kraftstoff/components/LeitstandAnfragen.jsx"), "utf8");
    expect(src).toMatch(/freigabeQuittung\(r, \{ offline: istOffline\(\), wartet: fuelreqWartet\(\), tt \}\)/);
    expect(src).toMatch(/if \(q\.schliessen\) \{ setModus\(null\); setBusy\(false\); \}/);
  });
});
