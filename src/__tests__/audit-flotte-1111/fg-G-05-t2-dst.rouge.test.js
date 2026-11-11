// AUDIT-1111 Flotte — Fahrgemeinschaft G-05 (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect } from "vitest";
import { fgAnalyse } from "../../modules/fahrgemeinschaft/logic.js";
const dist = (a, b) => (a === b ? 0 : 150);
const lauf = (datum) => fgAnalyse({
  datum, baustelle: "Bau X", baustellenAdr: "Z",
  eintraege: [{ name: "Anton", von: "04:00" }, { name: "Bruno", von: "04:00" }],
  mitarbeiter: [{ id: "ma-a", name: "Anton", start: "A" }, { id: "ma-b", name: "Bruno", start: "A" }],
  fuehrerscheine: { "ma-a": { nummer: "X1", privatAuto: true } }, dist,
}).vorschlaege[0];
// Instant réel du départ = début 04:00 (Berlin) − 195 min (150 km à 50 km/h + 15 min).
const wand = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
it("29.03.2026 (heure d'été) : le départ recommandé laisse 195 min réelles", () => {
  const v = lauf("2026-03-29");
  const beginn = new Date("2026-03-29T04:00:00+02:00").getTime();
  const soll = wand(beginn - 195 * 60000);
  console.log("DST29", JSON.stringify({ empfohlen: v.abfahrtEmpfohlen, vortag: v.abfahrtVortag, soll }));
  expect(`${v.abfahrtVortag ? "28" : "29"}., ${v.abfahrtEmpfohlen}`).toBe(soll);
});
it("25.10.2026 (retour heure d'hiver)", () => {
  const v = lauf("2026-10-25");
  const beginn = new Date("2026-10-25T04:00:00+01:00").getTime();
  console.log("DST25", JSON.stringify({ empfohlen: v.abfahrtEmpfohlen, vortag: v.abfahrtVortag, soll: wand(beginn - 195 * 60000) }));
});
