// Eine Person sagt ab, wird ersetzt, der Plan geht hinaus, dann « Rückgängig » : ihre Absage gilt weiter. Vorher machte die Kopie des Sendens daraus eine neue Anfrage.
import { describe, it, expect } from "vitest";
import { wochenStatus, wKey } from "../logic.js";
import { kopieStempeln } from "../../../lib/planKopie.js";
const TAG = "21.12-27.12.26", leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }, NEIN = "2026-12-23T09:00:00.000Z", GESENDET = "2026-12-24T05:00:00.000Z";
const woche = (ersatz) => ({ tag: TAG, monday: "2026-12-20T23:00:00.000Z", blocks: [{ addr: "Musterweg 1", titles: Array.from({ length: 7 }, (_, d) => (d === 5 ? "Probe Tunnel" : "")), mat: [],
  days: Array.from({ length: 7 }, (_, d) => ({ sid: `s${d}`, uhrzeit: d === 5 ? "06:00-14:00" : "" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 5 ? { funktion: "100 SI", gemeldet: "Jaro Muster", abgerechnet: ersatz, auto: "" } : { ...leer })) }] }] });
const conf2 = { [wKey(TAG, "Jaro Muster")]: { schichten: { "b0:t5:p0": { st: "abgelehnt", ts: NEIN, quelle: "app", grund: "Termin" } } } };
const status = (w) => [...wochenStatus(w, {}, conf2).values()].map((x) => x.st);
describe("Absage nach dem Zurücknehmen", () => {
  it("ohne Senden: abgelehnt", () => { expect(status(woche(""))).toEqual(["abgelehnt"]); });
  it("ersetzt, gesendet, zurückgenommen: weiter abgelehnt", () => {
    const w = kopieStempeln(woche("Arvid Probe"), ["Jaro Muster", "Arvid Probe"], GESENDET); w.blocks[0].pers = woche("").blocks[0].pers;
    expect(status(w)).toEqual(["abgelehnt"]);
  });
  it("danach neu gesendet, mit ihr selbst: neu gefragt", () => { expect(status(kopieStempeln(woche(""), ["Jaro Muster"], GESENDET))).toEqual(["offen"]); });
});
