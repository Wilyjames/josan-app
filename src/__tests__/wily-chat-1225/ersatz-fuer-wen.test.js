// « BRUNO FÄLLT AUS, ICH BRAUCHE ERSATZ » : der Ersatz gilt dem, der ausfällt, nie dem, der schreibt (ZWILLING-SMART-4, 26.12.2026). Erfundene Namen.
import { describe, expect, it } from "vitest";
import { satzAusNachricht } from "../../modules/wilyChat1225/satz.js";
const W = { personen: ["Enno Sandmark", "Bruno Probst-Probe"], baustellen: ["Musterstadt Gbf"] }, f = (text, mehr = {}) => satzAusNachricht({ text, von: "Enno Sandmark", am: "2026-12-26T08:00:00Z", jetzt: new Date("2026-12-26T09:00:00Z"), woerter: W, ...mehr }).satz;
describe("Ersatz für wen", () => {
  it.each(["Bei uns fällt Bruno Probst-Probe am 29.12. aus, ich brauche Ersatz", "Bruno Probst-Probe fällt am 29.12. aus, ich brauche Ersatz", "Bruno Probst-Probe fehlt uns am 29.12., ich suche Ersatz"])("%s", (t) => { for (const mehr of [{}, { mitarbeiter: "" }, { mitarbeiter: "Enno Sandmark" }]) expect(f(t, mehr)).toMatch(/^Such einen Ersatz für Bruno Probst-Probe am 29\.12\.(?:2026)?$/u); });
  it("schon gefunden : kein Auftrag", () => expect(f("Bruno Probst-Probe fällt am 29.12. aus, ich habe schon Ersatz")).not.toMatch(/^Such/u));
});
