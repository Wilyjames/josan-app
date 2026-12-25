// Z0 25.12 : die gesagte Uhrzeit in der Erinnerung und im Dauerauftrag.
import { it, expect } from "vitest"; import { uhrInZiffern } from "../../lib/assistent/uhrGesagt1225.js"; import { wacheAusSatz } from "../../lib/assistent/wacheSatz.js"; import { dauerAusSatz } from "../../lib/assistent/dauerSatz.js";
const jetzt = new Date("2026-12-24T10:00:00Z");
it("die Uhrzeit in Ziffern", () => { for (const [s, y] of [["um halb neune", "um 08:30 Uhr"], ["früh um sieben", "um 07:00 Uhr"], ["um acht abends", "um 20:00 Uhr"], ["um dreiviertel sechs", "um 05:45 Uhr"], ["um viertel nach neun", "um 09:15 Uhr"], ["um neunzehn", "um neunzehn"], ["um sieben uhr dreißig", "um 07:30 Uhr"], ["um 8 Uhr", "um 8 Uhr"], ["um 24.12. herum", "um 24.12. herum"], ["am Montag um acht an das Update, nee halb neune", "am Montag um 08:30 Uhr an das Update"], ["um acht das Auto, nee das andere", "um 08:00 Uhr das Auto, nee das andere"], ["es geht um drei Leute", "es geht um drei Leute"]]) expect(uhrInZiffern(s), s).toBe(y); });
it("Erinnerung und Dauerauftrag nehmen sie", () => {
  expect(wacheAusSatz("Erinnere mich am Montag um acht an das Update, nee halb neune", { jetzt })).toMatchObject({ art: "zeit", text: "Denk an das Update", am: "2026-12-28T07:30:00.000Z" });
  expect(dauerAusSatz("schick mir jeden montag früh um sieben die wochenzahlen")).toMatchObject({ satz: "Zeig mir die wochenzahlen", rhythmus: { wochentag: 0, uhrzeit: "07:00" }, fehlt: null });
});
