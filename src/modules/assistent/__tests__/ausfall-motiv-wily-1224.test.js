// Z4 · 24.12.2026 — Wily : Kurzarbeit / Schlechtwetter (lohn:ausfall_motive_1224) et la Pfändung (lohn:pfaendung_1224). Inventé.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ABWESENHEIT_GESTEN } from "../voll1224/personalAbwesenheit.js";
import { FUEHRT } from "../../../lib/assistent/wissen/fragen/leser/fuehrtNicht.js";

const ma = [{ id: "m1", name: "Max Muster", aktiv: true }], welt = { data: { stammdaten: { mitarbeiter: ma }, weeks: [] }, antraege: [] };
const an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"])));
const geste = (satz) => ABWESENHEIT_GESTEN.find((g) => g.re.test(satz) && (!g.passt || g.passt(satz, welt)));
const lies = async (satz) => geste(satz).lesen({ satz, welt, jetzt: new Date("2027-01-02T09:00:00Z"), kontext: { drole: "lohn" }, lesen: { antraege: async () => [] } });

describe("Wily : Kurzarbeit und Schlechtwetter", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("la phrase devient l'absence, avec ses heures ; sans heures dites : 8", async () => {
    an("lohn:ausfall_motive_1224");
    const r = await lies("Trag für Max Muster Kurzarbeit ein, vom 04.01. bis 08.01., 6 Stunden");
    expect(r.schritt.args).toMatchObject({ typ: "urlaub", art: "Kurzarbeit", std: 6, ab: "2027-01-04", bis: "2027-01-08" }); expect(r.schritt.text).toContain("Kurzarbeit für Max Muster eintragen"); expect(r.zeilen).toContainEqual(["Stunden je Tag", "6"]);
    expect((await lies("Trag für Max Muster Schlechtwetter ein vom 04.01. bis 05.01.")).schritt.args).toMatchObject({ art: "Schlechtwetter", std: 8 });
  });
  it("AUS : la phrase n'est pas prise ; un congé reste un congé", async () => { an(); expect(geste("Trag für Max Muster Kurzarbeit ein, vom 04.01. bis 08.01.")).toBe(undefined); an("lohn:ausfall_motive_1224"); const a = (await lies("Trag für Max Muster Urlaub ein, vom 04.01. bis 08.01.")).schritt.args; expect(a.art).toBe(""); expect(a).not.toHaveProperty("std"); });
});
describe("Wily : die Pfändung", () => {
  afterEach(() => schalterLeserSetzen(null));
  const sag = (drole) => JSON.stringify(FUEHRT["koo-f7"].leser({ f: { text: "pfaendung" }, drole }));
  it("à la Lohnbuchhaltung : où elle se trouve ; aux autres : rien de plus", () => { an("lohn:pfaendung_1224"); expect(sag("lohn")).toContain("Abzüge"); for (const d of ["chefin", "teamleiter", "master"]) { expect(sag(d)).toContain("nur die Lohnbuchhaltung"); expect(sag(d)).not.toContain("Abzüge"); } });
  it("AUS : la phrase d'avant", () => { an(); expect(sag("lohn")).toContain("führt die App nicht"); });
});
