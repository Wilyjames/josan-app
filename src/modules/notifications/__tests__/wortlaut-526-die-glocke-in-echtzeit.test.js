// ============================================================
//  09.10.2026 · Wortlaut 526 ② — « la cloche n est pas echtzeit ».
//  La règle du filet propre à la cloche : rien quand le canal temps réel vit,
//  vingt secondes quand il est refusé, fermé ou inconnu, rien dans un onglet
//  caché.
// ============================================================
import { describe, it, expect } from "vitest";
import { glockeNetzIntervall, GLOCKE_NETZ_MS } from "../hooks.js";

describe("526 ② · le filet de la cloche", () => {
  it("canal vivant : le temps réel suffit, aucune relecture de plus", () => {
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: false })).toBe(false);
  });

  it("canal refusé, fermé ou jamais ouvert : la cloche se relit toutes les vingt secondes", () => {
    for (const kanal of [{ status: "CHANNEL_ERROR" }, { status: "TIMED_OUT" }, { status: "CLOSED" }, null]) {
      expect(glockeNetzIntervall({ kanal, versteckt: false })).toBe(GLOCKE_NETZ_MS);
    }
    expect(GLOCKE_NETZ_MS).toBe(20_000);
  });

  it("onglet caché : rien, quel que soit le canal", () => {
    expect(glockeNetzIntervall({ kanal: null, versteckt: true })).toBe(false);
    expect(glockeNetzIntervall({ kanal: { status: "CHANNEL_ERROR" }, versteckt: true })).toBe(false);
  });
});
