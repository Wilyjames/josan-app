// ZWILLING-SMART-2 (25.12.2026) · Die Schicht von heute hat schon begonnen : nie « Keine geplante Schicht betroffen ». Erfundene Welt.
import { describe, expect, it } from "vitest";
import { laeuftSatz, laeuftSchon } from "../laeuftSchon.js";
const FR = "2026-12-25", leer = () => Array(7).fill({}), mann = (n, id) => { const perDay = leer(); perDay[4] = { gemeldet: n, maId: id, funktion: "HELFER" }; return { perDay }; };
const W = (uhrzeit = "07:00-15:00", status = "") => { const days = leer(), titles = Array(7).fill(""); titles[4] = "Beispielhausen Bf"; days[4] = { uhrzeit, status }; return [{ tag: "21.12-27.12.26", monday: new Date("2026-12-21T00:00:00"), blocks: [{ titles, days, pers: [mann("Ada Beispiel", "a")] }] }]; };
const E = [{ art: "ausfall", personId: "a", von: FR, bis: FR }], um = (h) => Date.parse(`${FR}T${h}:00+01:00`), M = [{ id: "a", name: "Ada Beispiel" }];
describe("laeuftSchon", () => {
  it("um 07:12 läuft sie, um 06:50 ist sie noch eine kommende Schicht", () => { expect(laeuftSchon(E, W(), M, um("07:12"))).toEqual([{ bau: "Beispielhausen Bf", uhrzeit: "07:00-15:00" }]); expect(laeuftSchon(E, W(), M, um("06:50"))).toEqual([]); });
  it("eine andere Person, ein anderer Tag, eine abgesagte Schicht oder eine andere Geste : nichts", () => { for (const [e, w] of [[[{ ...E[0], personId: "b" }], W()], [[{ ...E[0], von: "2026-12-26", bis: "2026-12-27" }], W()], [E, W("07:00-15:00", "Storniert")], [[{ art: "panne", fahrzeugId: "f" }], W()], [null, W()], [E, null]]) expect(laeuftSchon(e, w, M, um("07:12"))).toEqual([]); });
  it("der Satz nennt Ort und Zeit ; nichts läuft : kein Satz", () => { expect(laeuftSatz(laeuftSchon(E, W(), M, um("07:12")))).toBe("Die Schicht von heute hat schon begonnen: Beispielhausen Bf, 07:00-15:00. Ein Ersatz dafür ist hier nicht gerechnet. Sonst ist keine geplante Schicht betroffen."); expect(laeuftSatz([])).toBe(""); });
});
