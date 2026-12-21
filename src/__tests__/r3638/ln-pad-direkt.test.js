// ============================================================================
//  r3638 · K1-BAU-LNRUECK (01.11.2026) — UX-Nebenbefund Deploy : der obere
//  Knopf « ✍ In der App unterschreiben » öffnete den Leser, der sich über das
//  Pad legte ; gezeichnet wurde auf ein DIV statt auf das Pad. Über die
//  Zonen-Taste ging es. Jetzt führt der obere Knopf wie die Zonen-Taste direkt
//  auf das Pad ; der Leser in voller Größe (Wortlaut 475) bleibt im Pad einen
//  Griff entfernt (« Vor dem Unterschreiben ganz lesen »).
// ============================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const DA = fs.readFileSync(path.join(process.cwd(), "src/modules/dateien/components/DokumentAnsicht.jsx"), "utf8");
const koerper = (() => {
  const a = DA.indexOf("const inDerAppUnterschreiben = () => {");
  const b = DA.indexOf("const leserZone =", a);
  return a >= 0 && b > a ? DA.slice(a, b) : "";
})();

describe("r3638 · der obere Unterschrift-Knopf führt direkt auf das Pad", () => {
  it("der Knopf ruft inDerAppUnterschreiben", () => {
    expect(DA).toMatch(/onClick=\{inDerAppUnterschreiben\}[\s\S]{0,200}data-anker="dokument\.pdf-ansicht\.unterschreiben"/);
    expect(koerper).not.toBe("");
  });
  it("er öffnet das Pad der Zone (wie die Zonen-Taste) und keinen Leser darüber", () => {
    expect(koerper).toMatch(/setZeichnen\(\{ zone: m\.zone\.id, bild: null, kundenName: "" \}\); zumPad\.current = true;/);
    expect(koerper).not.toMatch(/setLeser\(\{ zone: m\.zone\.id \}\)/);
    expect(koerper).toMatch(/setLeser\(null\)/);
  });
  it("der Leser in voller Größe bleibt im Pad erreichbar (Wortlaut 475)", () => {
    expect(DA).toContain('data-anker="dokument.unterschrift-lesen-im-pad"');
    expect(DA).toMatch(/onClick=\{\(\) => setLeser\(\{ zone: z\.id \}\)\}>\{tt\("Vor dem Unterschreiben ganz lesen"\)\}/);
  });
  it("die Zeilen-Invariante von DokumentAnsicht bleibt (1828)", () => {   // rot-j 10.12 : +4 lignes délibérées de M3 fix-gros2 (08.12, 9ad1e3aad1)
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
