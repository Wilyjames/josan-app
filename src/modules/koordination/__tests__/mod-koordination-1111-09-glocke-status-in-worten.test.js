// MOD-KOORDINATION 11.11.2026 · 09 — « Aufgabe wieder geöffnet … (jetzt: in_arbeit) »:
// der technische Statusschlüssel stand im deutschen Glockentext.
import { describe, it, expect } from "vitest";
import { aufgabeWiedergeoeffnetNotifs } from "../logic.js";

describe("mod-koordination 09 — die Glocke « wieder geöffnet »", () => {
  it("« wieder geöffnet » nennt den Status in Worten, nicht als Schlüssel", () => {
    const [n] = aufgabeWiedergeoeffnetNotifs({ id: "t1", titel: "Aufgabe (erfunden)", status: "storniert", besitzerRolle: "lohn" },
      { nr: 1, grund: "erfundener Grund", wer: "C. Erfunden", status: "in_arbeit" });
    expect(n.text).toContain("(jetzt: in Bearbeitung)");
    expect(n.text).not.toContain("in_arbeit");
    const [o] = aufgabeWiedergeoeffnetNotifs({ id: "t1", titel: "x", status: "verworfen", besitzerRolle: "lohn" }, { status: "offen" });
    expect(o.text).toContain("(jetzt: offen)");
  });
});
