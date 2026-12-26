// 26.12.2026 — FONCTIONS-2 : der nur ähnlich gehörte Name (josan:ohr_leser_1226). Alle Namen sind erfunden.
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { fernRichten } from "../../modules/assistent/ohrServer.js"; import { namenModell, namenNah } from "../../lib/stimme/namenNah1226.js"; import { ohrHaus } from "../../lib/stimme/ohrHaus1225.js";
const N = { personen: ["Enno Sandmark", "Khalil Probani", "Mario Musterfeld", "Dario Demowski"], baustellen: ["Musterstadt Gbf", "Probeheim"] };
const W = new Set("wer arbeitet mit zusammen eine ist krank bis freitag wann beginnt die schicht in welche fahrzeuge sind frei wie viele leute brauchen wir morgen noch heute hat diese woche muss raus was".split(" "));
const karte = (k) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); }; afterEach(() => { karte({}); });
const hoeren = (t, namen = N) => fernRichten({ t, v: null, namen, geraet: { vokabeln: async () => W } }), an = () => karte({ "josan:ohr_leser_1226": "an" });
describe("der Name, nur ähnlich gehört", () => {
  it("AUS : wie vorher ; AN : die Frage mit dem ganzen Satz und dem richtigen Namen steht vorn", async () => {
    const t = "Eine Zandmark ist krank bis Freitag."; karte({}); const aus = await hoeren(t); expect((aus.mehr.gleich ? aus.mehr.gleich.meinst : [aus.text])[0]).not.toBe("Enno Sandmark ist krank bis Freitag");
    an(); const r = await hoeren(t); expect(r.mehr.gleich.meinst[0]).toBe("Enno Sandmark ist krank bis Freitag"); expect(r.mehr.gleich.meinst).toHaveLength(2);
  });
  it("auch Baustellen und Namen aus anderen Sprachen ; nie still eingesetzt", async () => {
    an(); for (const [t, soll] of [["Wann beginnt die Schicht in Prübeheim?", "Wann beginnt die Schicht in Probeheim"], ["Wer arbeitet mit Kalik, Probabilis, zusammen?", "Wer arbeitet mit Khalil Probani zusammen"]]) { const r = await hoeren(t); expect(r.mehr.gleich.meinst[0].toLowerCase(), t).toBe(soll.toLowerCase()); }
  });
  it("ein richtiger Satz wird nie zur Namensfrage", async () => { an(); for (const t of ["Welche Fahrzeuge sind frei?", "Wie viele Leute brauchen wir morgen noch?", "Was muss heute noch raus?", "Ist Mario Musterfeld heute krank?"]) { const r = await hoeren(t); expect(r.text, t).toBe(t); expect(r.mehr.gleich).toBeUndefined(); } });
  it("App der Mitarbeiter : ohne Namen kein Vergleich", async () => { an(); const t = "Eine Zandmark ist krank bis Freitag."; const r = await hoeren(t, null); expect(JSON.stringify(r)).not.toContain("Sandmark"); });
});
describe("namenNah", () => {
  const m = namenModell(ohrHaus(N), W);
  it("zwei Namen, die gleich klingen : beide stehen zur Wahl", () => { const l = namenNah("hat fario diese woche frei", m); expect(l.map((x) => x.split(" ")[1]).sort()).toEqual(["dario", "mario"]); });
  it("zu kurz, zu lang oder nichts Ähnliches : nichts", () => { expect(namenNah("enno krank", m)).toEqual([]); expect(namenNah("wer ".repeat(17).trim(), m)).toEqual([]); expect(namenNah("was muss heute noch raus", m)).toEqual([]); });
});
