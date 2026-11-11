// ============================================================
//  l-revue-b (11.11.2026) — rejeu de a/rev-lib-1111 sur la part B
//  (audit mod-lib 7, commit 6d12f7208, fichiers de la part seulement).
//   T8   serverWertKurz : une coupe au milieu d'un émoji laissait une
//        demi-paire (« � » à l'écran du bandeau de collision).
//   T13  funktionsCode : « BÜP » en Unicode décomposé (copié de macOS/Excel)
//        n'était pas reconnu.
// ============================================================
import { describe, it, expect } from "vitest";
import { serverWertKurz } from "../../lib/kollisionsText.js";
import { funktionsCode } from "../../lib/funktionen.js";

describe("T8 · une coupe ne tranche pas un émoji", () => {
  it("émoji à cheval sur la limite", () => {
    const k = serverWertKurz("a".repeat(119) + "🚗 und mehr");
    expect(k.endsWith("…")).toBe(true);
    expect(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(k)).toBe(false);
    expect(k).toBe("a".repeat(119) + "…");
  });
  it("texte court ou sans émoji : inchangé", () => {
    expect(serverWertKurz("kurz 🚗")).toBe("kurz 🚗");
    expect(serverWertKurz("b".repeat(200))).toBe("b".repeat(120) + "…");
  });
});

describe("T13 · une fonction écrite en Unicode décomposé est reconnue", () => {
  it("« BÜP » NFD = « BÜP » NFC", () => {
    expect(funktionsCode("BÜP".normalize("NFC"))).toBeTruthy();
    expect(funktionsCode("BÜP".normalize("NFD"))).toBe(funktionsCode("BÜP".normalize("NFC")));
  });
});
