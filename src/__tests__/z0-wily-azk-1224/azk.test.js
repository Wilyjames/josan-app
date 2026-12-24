// Z0 · 24.12.2026 — « Zeig die AZK-Abweichungen » : das Stundenkonto, nicht das Register der Qualität ; keine falsche Null.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js"
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const SAETZE = ["Zeig die AZK-Abweichungen", "Zeig mir die AZK-Abweichungen.", "Welche Stundenkonto-Abweichungen gibt es?", "Gibt es AZK Abweichungen?"];
describe("AZK-Abweichungen", () => {
  it("für Lohn und Geschäftsführung wird der Satz zur Frage des Stundenkontos", () => {
    for (const p of ["lohn", "chefin", "master"]) for (const q of SAETZE) expect([p, q, schriftlich(q, null, p)]).toEqual([p, q, expect.stringMatching(/azk abweichung/)]);
  });
  it("ein anderes Profil, eine andere Abweichung : unverändert", () => {
    for (const q of SAETZE) expect(schriftlich(q, null, "qm")).not.toMatch(/azk abweichung/);
    for (const q of ["Zeig die Abweichungen", "Welche Abweichungen sind offen?", "Was ist offen zu Musterstadt?"]) expect(schriftlich(q, null, "lohn")).not.toMatch(/azk abweichung/);
  });
});
