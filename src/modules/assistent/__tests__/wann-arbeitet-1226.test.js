// « Wann arbeitet Ben nächste Woche? » fragt nach den Schichten, nicht nach der Abwesenheit (ZWILLING-SMART-4, 26.12.2026, in der App gehört). Erfundene Namen.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; import { mundFrueh } from "../unterwegs.js"; import { welt } from "../../../lib/assistent/wissen/fragen/__tests__/welt.js";
beforeAll(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an", "josan:voll_handeln_1213": "an", "josan:konto_handeln_1212": "an" }))); afterAll(() => schalterLeserSetzen(() => ({})));
const frueh = (t) => (mundFrueh([t, t], { welt: welt(), kontext: { drole: "chefin" }, faden: [], jetzt: new Date("2026-12-14T09:00:00Z") }) || {}).satz || null;
describe("wann arbeitet, wann kommt", () => {
  it.each(["Wann arbeitet Beispiel Ben nächste Woche?", "Wann arbeitet Beispiel Ben am Montag?", "Wann arbeitet Beispiel Ben?", "Wann kommt Beispiel Ben am Montag?"])("%s : keine Frage nach der Abwesenheit", (t) => expect(String(frueh(t))).not.toMatch(/abwesend/u));
  it("« wieder » meint die Abwesenheit, wie bisher", () => { expect(frueh("Wann kommt Beispiel Ben wieder?")).toMatch(/abwesend/u); expect(frueh("Wann arbeitet Beispiel Ben wieder?")).toMatch(/abwesend/u); });
});
