// S1 25.12.2026 : was der dritte Durchgang von Z0 zeigte. Erfundene Namen.
import { describe, it, expect } from "vitest"; import { zeitLesen, flach } from "../erkennen.js"; import { phraseLesen } from "../../../themaWahl1224.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), tag = (t) => { const z = zeitLesen(flach(t), jetzt); return z.tag; };
describe("ein Leistungsnachweis gehört zu einem Tag, der war", () => {
  it("« LN Probeheim am Dienstag » ist der letzte Dienstag ; wer nach morgen fragt, bekommt den nächsten", () => {
    expect(tag("LN Probeheim am Dienstag unterschrieben?")).toBe("2026-12-22"); expect(tag("Wer arbeitet am Dienstag?")).toBe("2026-12-29"); expect(tag("Welche LN brauche ich am Montag?")).toBe("2026-12-28");
  });
});
it("eine Projektnummer nach « bei » ist kein Kennzeichen", () => { const d = (t) => [...phraseLesen(t, {}).dinge].flat().map(String); expect(d("Kosten sind bei P-9001 aufgelaufen")).not.toContain("F"); expect(d("Wer fährt XX-UE 104")).toContain("F"); });

import { istAenderungsauftrag } from "../../../auftragOffen1224.js"; import { satzKern } from "../../../satzKern1225.js";
it("ein Auftrag, anders gesagt, bleibt ein Auftrag ; eine Frage bleibt eine Frage", () => {
  for (const t of ["hau dem Max zwei stunden drauf für gestern", "der Max musst du die schuhe umschreiben, 41, ach was, 42", "Order für Max neue Sicherheitsschuhe in 45"]) expect(istAenderungsauftrag(t), t).toBe(true);
  for (const t of ["wann musst du arbeiten", "Was ist mit den Schuhen von Max?"]) expect(istAenderungsauftrag(t), t).toBe(false);
});
it("der verneinte Tag ist nicht der gefragte", () => { expect(satzKern("Wer ist am Dienstag in Musterstadt eingeteilt, nicht Montag?")).not.toMatch(/Montag/); expect(satzKern("Wer arbeitet nicht am Montag?")).toMatch(/Montag/); });
it("Steuerklasse : genau das Recht des Schirms « Löhne », keine eigene Liste", async () => {
  const { LESER } = await import("../leser/index.js"); const { ansichtenVon } = await import("../../../../roles.js"); const { BUERO_PROFILE } = await import("../../szenario.js"); const q = await import("node:fs");
  expect(q.readFileSync("src/lib/assistent/wissen/fragen/leser/leute1224.js", "utf8")).not.toMatch(/nur: \["lohn", "chefin", "master"\]/); expect(LESER["pers-f30"]).toBeTruthy();
  for (const p of BUERO_PROFILE) { const r = LESER["pers-f30"].leser({ f: { text: "steuerklasse", personen: [], zeit: {} }, drole: p, heute: "2026-12-16", leute: [{ id: "m1", name: "Alba Testmann", steuerklasse: "1" }], q: {} }); expect([p, r.recht !== true]).toEqual([p, ansichtenVon(p).includes("loehne")]); }
});
