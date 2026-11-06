// Contre-épreuve ZF-04 sur coord/zf01-suite : la SECONDE porte d'écriture de l'Ist
// (PraesenzKontrolle.jsx:506, `istMarkeNachKorrektur`) pour un profil sans Freigabe.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { istMarkeNachKorrektur, istFreigabeRolleFehler } from "../../modules/zeitbefund/abrechnung.js";
describe("ZF-04 contre-épreuve · PraesenzKontrolle", () => {
  const rolle = ["teamleiter", "einsatzleiter", "lnb", "sakra", "mitarbeiter"].find((r) => istFreigabeRolleFehler(r) !== "");
  it("témoin : un profil sans Freigabe existe", () => { expect(rolle).toBeTruthy(); });
  it("heures nouvelles ≠ plan saisies en Präsenz-Kontrolle : marquées « offen » (comptées à la clôture Lohn, cloche)", () => {
    const st = istMarkeNachKorrektur({ rolle, vorher: null, von: "07:00", bis: "19:00" });
    expect(st).toBe("offen");   // coord/zf01-suite : null → LohnBereich (st==="offen") ne compte pas, istSetzen ne sonne pas
  });
  it("LohnBereich compte aussi les cases non marquées qui s'écartent du plan", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(src).not.toContain('.filter(([id, r]) => r && r.st === "offen" && imMonat.has(id)).length;');
  });
});
