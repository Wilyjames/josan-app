// rev-chat-1111 · F20-H2 — le garde de ma-chat-sprache-ui (⑥) accepte la seule correction « stopp-fehler »
// de dispoteam/audio/aufnahme.js, et rougit sur toute autre modification.
import { describe, it, expect } from "vitest";
import { audioNurStoppFehler } from "../../modules/chat/__tests__/_audioGarde.js";

const kopf = "diff --git a/x b/x\n--- a/src/modules/dispoteam/audio/aufnahme.js\n+++ b/src/modules/dispoteam/audio/aufnahme.js\n";
describe("F20-H2 · garde audio aussi strict, une exception nommée", () => {
  it("aucun changement → vrai", () => { expect(audioNurStoppFehler("")).toBe(true); });
  it("la correction de l'audit dispoteam → vrai", () => {
    expect(audioNurStoppFehler(kopf + '@@ -32 +32,2 @@\n-  fehler: "Aufnahme konnte nicht gestartet werden.",\n+  fehler: "Aufnahme konnte nicht gestartet werden.",\n+  "stopp-fehler": "Aufnahme konnte nicht beendet werden. Bitte erneut aufnehmen.",\n'
      + '@@ -146 +147 @@\n-      try { rec.stop(); } catch { scheitern("fehler"); }\n+      try { rec.stop(); } catch { scheitern("stopp-fehler"); }\n')).toBe(true);
    expect(audioNurStoppFehler(kopf + '@@ -32 +33 @@\n+  "stopp-fehler": "Aufnahme konnte nicht beendet werden.",\n')).toBe(true);
  });
  it("tout autre changement → faux", () => {
    expect(audioNurStoppFehler(kopf + '@@ -10 +10 @@\n-const A = 1;\n+const A = 2;\n')).toBe(false);
    expect(audioNurStoppFehler(kopf + '@@ -146 +146 @@\n-      try { rec.stop(); } catch { scheitern("fehler"); }\n+      try { rec.stop(); } catch { /* rien */ }\n')).toBe(false);
    expect(audioNurStoppFehler(kopf + '@@ -12 +12 @@\n+  "stopp-fehler": "x", evil();\n')).toBe(false);
  });
});
