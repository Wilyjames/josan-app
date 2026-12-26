// S5, 26.12.2026 — « …, das war zu schnell, mach den wieder offen » : erst was ist, dann was damit geschehen soll. Eine Bitte, nie zwei Karten ; zwei echte Bitten bleiben zwei.
import { it, expect } from "vitest";
import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js";
import { weltBuero } from "./_lies1225.js";
const z = (s) => zweiBitten(s, { welt: weltBuero(), kontext: { drole: "chefin", person: { name: "Muster Büro" } }, jetzt: new Date("2026-12-16T09:00:00+01:00"), ordre: () => false, kennt: () => false });
it("das Fürwort meint, was davor steht : eine Bitte", () => {
  for (const s of ["Du, die Lektion zu Halle Probe haben wir zu früh zugemacht, hol die zurück.", "Du, ich hab dem Ben den Urlaub vorhin abgelehnt, das war zu schnell, mach den wieder offen.", "Ähm, Halle Probe, die abgeschlossene Lektion, die will ich ergänzen, schließ sie wieder auf."]) expect(z(s), s).toBe(null);
});
it("zwei echte Bitten bleiben zwei", () => {
  for (const s of ["Hak das Problem bei der Fahrt nach Halle Probe ab und sag Beispiel Ben Bescheid", "Sag mir das Wetter für Samstag, und erinner mich an die Handlampen."]) expect((z(s) || []).length, s).toBe(2);
});
