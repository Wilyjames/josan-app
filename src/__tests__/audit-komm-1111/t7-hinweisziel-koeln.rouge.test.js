// AUDIT-1111 komm T7 (MINEURE) — maTeamB1/chatsZeilen.js : /\bLN\b/i ; en JS « \b » ne connaît
// que l'ASCII, donc « Köln » contient un « ln » isolé. Une cloche « Check-in korrigiert » sur la
// Baustelle « Köln Hbf » envoie le MA au LN au lieu de ses Anträge. Cas inventés. ROUGE sur 32i.
import { describe, it, expect } from "vitest";
import { hinweisZiel } from "../../modules/maTeamB1/chatsZeilen.js";

const n = (ort) => ({ titel: "Dein Check-in wurde korrigiert", text: ort + " Hbf: +12′", ziel: { tab: "antr" } });
describe("AUDIT komm T7 — « Köln » n'est pas « LN »", () => {
  it("témoin : Bonn ne va pas au LN", () => expect(hinweisZiel(n("Bonn")).bereich).not.toBe("ln"));
  it("Köln ne va pas au LN", () => expect(hinweisZiel(n("Köln")).bereich).not.toBe("ln"));
});
