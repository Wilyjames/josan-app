// ============================================================
//  S-FLOTTE-10b (PR-off-c-02, côté écran) — quand le serveur a corrigé une
//  heure de téléphone absurde (migration 20261111422300, interrupteur
//  « kraftstoff:server_eingang »), l'heure du téléphone reste visible,
//  discrètement, dans la carte de l'Anfrage. Sans `createdAtGeraet` : rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { geraeteZeitHinweis } from "../geraeteZeit.js";

describe("S-FLOTTE-10b · l'heure du téléphone, quand le serveur l'a remplacée", () => {
  it("rien quand le serveur n'a rien corrigé", () => {
    expect(geraeteZeitHinweis({ createdAt: "2026-11-11T10:00:00Z" })).toBe("");
    expect(geraeteZeitHinweis(null)).toBe("");
  });
  it("« Uhrzeit des Geräts » quand createdAtGeraet existe", () => {
    expect(geraeteZeitHinweis({ createdAt: "2026-11-11T10:00:00Z", createdAtGeraet: "2026-10-20T07:00:00Z" }, (x) => x))
      .toMatch(/^Uhrzeit des Geräts: 20\.10\.\d{2,4}/);
  });
  it("la carte du Leitstand le montre sous la date", () => {
    const s = readFileSync(new URL("../components/LeitstandAnfragen.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/geraeteZeitHinweis\(a, tt\)/);
  });
});
