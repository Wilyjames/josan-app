// ============================================================
//  P058-5 (parcours 058, 11.11.2026) — « Lohn freigeben » hors ligne : le geste est dit,
//  la ligne montre « ⏳ wird gesendet ».
//  entrée → avant → après : réseau coupé, Freigabe confirmée → aucun toast, bouton inchangé
//  → toast « Kein Netz — die Freigabe wird gesendet, sobald das Netz zurück ist. », bouton
//  « ⏳ wird gesendet » fermé jusqu'à la réponse de la porte.
//  Cette suite n'a pas de DOM : la règle est jouée en pur, le câblage est lu dans l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istOhneNetz, freigabeKnopfText, FREIGABE_OHNE_NETZ_TEXT } from "../freigabeNetz.js";

describe("P058-5 · la règle", () => {
  it("hors ligne seulement quand le navigateur le DIT ; inconnu = en ligne", () => {
    expect([istOhneNetz({ onLine: false }), istOhneNetz({ onLine: true }), istOhneNetz({}), istOhneNetz(null)]).toEqual([true, false, false, false]);
  });
  it("le bouton : le geste, ou l'attente", () => {
    expect(freigabeKnopfText(false)).toBe("💶 Lohn freigeben");
    expect(freigabeKnopfText(true)).toBe("⏳ wird gesendet");
    expect(FREIGABE_OHNE_NETZ_TEXT).toBe("Kein Netz — die Freigabe wird gesendet, sobald das Netz zurück ist.");
  });
});

// PIN 11.12 : gros-1 1304bed6b9 (stamm:fix_gros1_1208) clé l'attente par wartKey(name, A) — AUS = name, AN = maId ; même câblage.
describe("P058-5 · l'écran", () => {
  const B = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
  it("le toast et l'état partent AVANT l'attente de la porte, et l'état retombe après (succès ou refus)", () => {
    const z = B.split("\n").find((l) => l.includes("istOhneNetz()"));
    expect(z.indexOf("toast(tt(FREIGABE_OHNE_NETZ_TEXT)")).toBeLessThan(z.indexOf("await lohnRepository.freigeben("));
    expect(z.indexOf("setFreigabeWartet(")).toBeLessThan(z.indexOf("await lohnRepository.freigeben("));
    expect((B.match(/setFreigabeWartet\(\(w\) => \(w\[wartKey\(name, A\)\] \? \{ \.\.\.w, \[wartKey\(name, A\)\]: false \} : w\)\)/g) || [])).toHaveLength(2);
  });
  it("la ligne reçoit l'attente, ferme son bouton et change son texte", () => {
    expect(B).toContain("wartet={!!freigabeWartet[wartKey(A.name, A)]}");
    expect(B).toContain("const wartKey = (name, A = null) => (schalterAn(FIX_GROS1) ? maIdVon(name, A) : name);");   // AUS = la clé par nom d'avant
    expect(B).toContain("disabled={gesperrt || wartet}");
    expect(B).toContain("{freigabeKnopfText(wartet, tt)}</button>);");
  });
});
