// ============================================================
//  12.11.2026 · SMART JA8 — l'écran de l'assistant apprend des refus (interrupteur josan.lernen).
//  AUS : la liste des exemples est l'objet d'origine, aucun appel. EIN : la famille refusée 3× passe
//  en fin (rien n'est retiré), la mention « Weniger davon … » et « Rückgängig » sont rendues, l'avis
//  part sur le compte après l'avis de l'appareil.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../data/backendFlag.js", () => ({ readFromKarte: () => ({}) }));
const { beispieleOrdnen, weniger, lernenAn, LERNEN_SCHWELLE } = await import("../lernenRepository.js");

describe("JA8 · l'ordre des exemples", () => {
  it("AUS / pas lu : la liste elle-même", () => {
    const l = ["tageslage", "wer_kann", "ln_vorbereiten"];
    expect(lernenAn()).toBe(false);
    expect(beispieleOrdnen(l, undefined)).toBe(l);
    expect(beispieleOrdnen(l, null)).toBe(l);
    expect(beispieleOrdnen(l, [{ familie: "tageslage", nein: 2, hilfreich: 0 }])).toBe(l);
  });
  it("trois refus : la famille passe en fin, rien n'est retiré", () => {
    const stand = [{ familie: "tageslage", nein: LERNEN_SCHWELLE, hilfreich: 1 }, { familie: "wer_kann", nein: 1, hilfreich: 0 }];
    expect(weniger(stand)).toEqual(["tageslage"]);
    expect(beispieleOrdnen(["tageslage", "wer_kann", "ln_vorbereiten"], stand)).toEqual(["wer_kann", "ln_vorbereiten", "tageslage"]);
  });
  it("AssistentFrage : l'ordre, la mention, « Rückgängig », et l'avis qui part après celui de l'appareil", () => {
    const src = readFileSync(new URL("../components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const liste = beispieleOrdnen\(listeRoh, lernStand\);/);
    expect(src).toMatch(/data-anker="assistent\.lernen\.weniger"/);
    expect(src).toMatch(/data-anker="assistent\.lernen\.rueckgaengig" onClick=\{\(\) => lernenRueckgaengig\(id\)\}/);
    expect(src).toMatch(/if \(neu\) setRueckmeldungen\(neu\);\s*\/\/ SMART JA8[^\n]*\n\s*lernenMerken\(/);
  });
});
