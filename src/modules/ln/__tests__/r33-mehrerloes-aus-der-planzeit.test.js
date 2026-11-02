// R3.3 · LN-Management › « WOMIT ANFANGEN » — das Mehrerlöspotenzial las
// immer « 0 h » (die Liste trägt kein Feld stunden), zählte geplante Schichten
// als erbracht und sah ein LN in Prüfung als verlorenen Erlös.
import { it, expect } from "vitest";
import { stundenAusUhrzeit, potenzialEingaben, mehrerloesPotenzial } from "../pruefscore.js";
import { isoDay } from "../../../lib/dates.js";

const zeile = (d, extra = {}) => ({ title: "Mainz", statusLabel: "Erfolgreich", uhrzeit: "07:00-15:30",
  dd: new Date(2026, 9, 19 + d), lnStatus: "angefordert", ...extra });

it("Stunden aus der Planzeit, auch über Mitternacht", () => {
  expect(stundenAusUhrzeit("07:00-15:30")).toBe(8.5);
  expect(stundenAusUhrzeit("22:00 - 06:00")).toBe(8);
  expect(stundenAusUhrzeit("")).toBe(0);
});

it("nur Erfolgreiches zählt, ein eingereichtes LN deckt seinen Zeitraum", () => {
  const liste = [
    zeile(0), zeile(1, { statusLabel: "", zaehlt: true }),
    zeile(2, { lnStatus: "eingereicht", rec: { zeitraum: { von: "2026-10-21", bis: "2026-10-22" } } }),
    zeile(3),
  ];
  const { schichten, lns } = potenzialEingaben(liste, isoDay);
  expect(schichten.map((s) => s.datum)).toEqual(["2026-10-19", "2026-10-21", "2026-10-22"]);
  const p = mehrerloesPotenzial(schichten, lns, { stundensatz: 40 });
  expect(p[0]).toMatchObject({ baustelle: "Mainz", anzahl: 1, stunden: 8.5 });
});
