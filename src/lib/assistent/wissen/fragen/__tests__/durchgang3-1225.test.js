// S1 25.12.2026 : was der dritte Durchgang von Z0 zeigte. Erfundene Namen.
import { describe, it, expect } from "vitest"; import { zeitLesen, flach } from "../erkennen.js"; import { phraseLesen } from "../../../themaWahl1224.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), tag = (t) => { const z = zeitLesen(flach(t), jetzt); return z.tag; };
describe("ein Leistungsnachweis gehört zu einem Tag, der war", () => {
  it("« LN Probeheim am Dienstag » ist der letzte Dienstag ; wer nach morgen fragt, bekommt den nächsten", () => {
    expect(tag("LN Probeheim am Dienstag unterschrieben?")).toBe("2026-12-22"); expect(tag("Wer arbeitet am Dienstag?")).toBe("2026-12-29"); expect(tag("Welche LN brauche ich am Montag?")).toBe("2026-12-28");
  });
});
it("eine Projektnummer nach « bei » ist kein Kennzeichen", () => { const d = (t) => [...phraseLesen(t, {}).dinge].flat().map(String); expect(d("Kosten sind bei P-9001 aufgelaufen")).not.toContain("F"); expect(d("Wer fährt XX-UE 104")).toContain("F"); });
