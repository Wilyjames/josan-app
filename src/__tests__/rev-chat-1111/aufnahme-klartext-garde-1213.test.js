// 13.12.2026 (J2, demande Z1) — le garde de ma-chat-sprache-ui (⑥) accepte la seule correction Q9 de
// dispoteam/audio/AudioAufnahme.jsx (texte d'échec par fehlerKlartext), et rougit sur toute autre modification.
import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { audioAufnahmeNurKlartext } from "../../modules/chat/__tests__/_audioGarde.js";

const kopf = "diff --git a/x b/x\n--- a/src/modules/dispoteam/audio/AudioAufnahme.jsx\n+++ b/src/modules/dispoteam/audio/AudioAufnahme.jsx\n";
const IMPORT = '+import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // Q9 (13.12) : jamais « Failed to fetch » sous le micro\n';
const ALT = '-    catch (e) { setSendeFehler((e && e.message) || "Nicht gesendet"); }\n';
const NEU = '+    catch (e) { setSendeFehler(e && e.message ? fehlerKlartext(e.message) : "Nicht gesendet"); }\n';
describe("Garde audio · AudioAufnahme : une exception nommée (Q9 Klartext)", () => {
  it("aucun changement, ou la correction Q9 → vrai ; le dépôt tel qu'il est → vrai", () => {
    expect(audioAufnahmeNurKlartext("")).toBe(true);
    expect(audioAufnahmeNurKlartext(kopf + "@@ -18,0 +19 @@\n" + IMPORT + "@@ -112 +113 @@\n" + ALT + NEU)).toBe(true);
    expect(audioAufnahmeNurKlartext(execSync("git diff -U0 09734a96e -- src/modules/dispoteam/audio/AudioAufnahme.jsx", { encoding: "utf8" }))).toBe(true);
  });
  it("tout autre changement → faux", () => {
    expect(audioAufnahmeNurKlartext(kopf + "@@ -10 +10 @@\n-const PEGEL_BALKEN = 24;\n+const PEGEL_BALKEN = 12;\n")).toBe(false);
    expect(audioAufnahmeNurKlartext(kopf + "@@ -112 +113 @@\n" + ALT + '+    catch (e) { setSendeFehler(""); }\n')).toBe(false);
    expect(audioAufnahmeNurKlartext(kopf + "@@ -18,0 +19 @@\n" + IMPORT + "+evil();\n")).toBe(false);
    expect(audioAufnahmeNurKlartext(kopf + "@@ -18,0 +19 @@\n" + IMPORT.replace("fehlerKlartext.js", "boese.js"))).toBe(false);
  });
});
