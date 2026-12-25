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
  describe("sie hat nie eine Kopie bekommen, der Tag trägt ein neues Datum", () => {
    const nachher = (aendern = () => {}, ersatzKopie = true) => { const w = ersatzKopie ? kopieStempeln(woche("Arvid Probe"), ["Arvid Probe"], GESENDET) : woche(""); w.blocks[0].pers = woche("").blocks[0].pers; w.blocks[0].days[5] = { ...w.blocks[0].days[5], stand: { am: "2026-12-24T06:00:00.000Z", von: "Plan" } }; aendern(w.blocks[0]); return w; };
    it("ersetzt, gesendet, zurückgenommen: weiter abgelehnt", () => { expect(status(nachher())).toEqual(["abgelehnt"]); });
    it("danach eine andere Uhrzeit: neu gefragt", () => { expect(status(nachher((b) => { b.days[5].uhrzeit = "08:00-16:00"; }))).toEqual(["offen"]); });
    it("danach eine andere Baustelle: neu gefragt", () => { expect(status(nachher((b) => { b.titles[5] = "Probe Brücke"; }))).toEqual(["offen"]); });
    it("danach eine andere Funktion: neu gefragt", () => { expect(status(nachher((b) => { b.pers[0].perDay[5].funktion = "150 SA"; }))).toEqual(["offen"]); });
    it("nie ersetzt, nur geändert: neu gefragt wie bisher", () => { expect(status(nachher(() => {}, false))).toEqual(["offen"]); });
    it("die Kopie des Ersatzes ist älter als die Absage: neu gefragt", () => { const w = kopieStempeln(woche("Arvid Probe"), ["Arvid Probe"], "2026-12-22T05:00:00.000Z"); w.blocks[0].pers = woche("").blocks[0].pers; w.blocks[0].days[5].stand = { am: "2026-12-24T06:00:00.000Z", von: "Plan" }; expect(status(w)).toEqual(["offen"]); });
  });
  it("danach neu gesendet, mit ihr selbst: neu gefragt", () => { expect(status(kopieStempeln(woche(""), ["Jaro Muster"], GESENDET))).toEqual(["offen"]); });
});
