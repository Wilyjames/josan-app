// ============================================================
//  AUDIT 3e tour (13.11.2026) · M1.a3-lib · g2 — treffpunkt.js (mineures)
//
//  ① « Parkplatz (siehe https://…), Einfahrt Nord » : la « ) » et la virgule
//     qui suivent le lien sont avalées avec lui ; la carte du MA lit
//     « Parkplatz (siehe Einfahrt Nord ».
//  ② Un lien entre guillemets allemands « … » garde le « » » final dans
//     l'adresse : le bouton « Route » ouvre une URL qui n'existe pas.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { treffpunktTeile, treffpunktRoute } from "../../../lib/treffpunkt.js";

describe("g2 · treffpunkt — ce qui suit le lien reste au texte", () => {
  it("la parenthèse fermante et la virgule après le lien restent dans le texte", () => {
    const t = treffpunktTeile("Parkplatz (siehe https://karte.example/p), Einfahrt Nord");
    expect(t.url).toBe("https://karte.example/p");
    expect(t.text).toContain("Einfahrt Nord");
    const auf = (t.text.match(/\(/g) || []).length, zu = (t.text.match(/\)/g) || []).length;
    expect(zu, `parenthèse orpheline dans « ${t.text} »`).toBe(auf);
  });

  it("un guillemet « » » final n'appartient pas à l'adresse", () => {
    expect(treffpunktRoute("Treffpunkt «https://karte.example/tor3»")).toBe("https://karte.example/tor3");
  });
});
