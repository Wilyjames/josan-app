// Ordres du Chef, 25.12.2026, 13:18 et 14:55 : de façon standard l'Ersatz est une question ; un niveau 4 réglé exprès annonce, puis fait. Le vrai lecteur de niveau est joué, pas un faux.
import { afterEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { stufeFuer } from "../../../lib/vernetzung/stufe.js";
import { istNurVorschlag, NUR_EINSATZLEITUNG_SCHALTER as K } from "../../../lib/vernetzung/nurVorschlag1225.js";
import { berlinMs } from "../frist.js";
import { ersatzAnkuendigen, eiltGlocken, eiltLesen, eiltSatz, ersatzAuftraege } from "../sofortStufe.js";

const an = () => schalterLeserSetzen(() => ({ [K]: "an" })); afterEach(() => schalterLeserSetzen(null));
const h = 3600000, ID = "D1.app.ersatzKette", B = berlinMs("2026-12-22", "14:00"), WOCHE = { tag: "KW52", monday: "2026-12-21", blocks: [{ days: [{}, { uhrzeit: "14:00-22:00" }] }] };
const plan = { art: "person", id: "p1", key: "person:p1", tag: "2026-12-22", option: { aktionen: [{ art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 2, ersatzMaId: "p2" } }] } };
const T = (quellen) => ({ laden: async () => {}, quellen: () => ({ nurVorschlag: istNurVorschlag, ...quellen }), gesteVon: () => ({ ablauf: ID, schritt: "s", ausfuehren() {}, rueckgaengig() {} }), gesteDeckel: () => 4, stufeFuer, offene: async () => [],
  stufeHandeln: vi.fn(async () => ({ lief: true, stufe: 4, auftrag: { id: "a", status: "einspruch_frist", einspruch_bis: "2026-12-22T10:00:00Z" } })) });
const spaet = { an: () => true, weeks: [WOCHE], jetzt: B - 2.5 * h }, frueh = { ...spaet, jetzt: B - 40 * h }, GEERBT = { standard: 4 }, GEWOLLT = { standard: 1, ablauf: { [ID]: 4 } };
const schon = { gelesen: true, plaene: [plan], stand: { weeks: [WOCHE], sd: { mitarbeiter: [{ id: "p1", name: "Person eins" }, { id: "p2", name: "Person zwei" }] } } };

describe("l'Ersatz : une question, sauf si on l'a réglé autrement", () => {
  it("niveau 4 seulement hérité : aucun ordre, aucune annonce ; ce qui presse se dit", async () => {
    an(); for (const z of [spaet, frueh]) { const t = T(GEERBT), r = await ersatzAnkuendigen(plan, { ...z, teile: async () => t }); expect(t.stufeHandeln).not.toHaveBeenCalled(); expect(r).toMatchObject({ stufe: 3, angekuendigt: [] }); expect(r.eilt).toHaveLength(z === spaet ? 1 : 0); }
    const l = await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T(GEERBT) }); expect(l).toHaveLength(1); expect(l[0].satz).toBe("Die Schicht beginnt heute um 14:00 Uhr. Wily setzt niemanden allein ein. Bitte jetzt entscheiden.");
  });
  it("niveau 4 réglé exprès : annoncé ; trop tard : l'heure est la raison, pas la règle", async () => {
    an(); const t = T(GEWOLLT), r = await ersatzAnkuendigen(plan, { ...frueh, teile: async () => t }); expect(t.stufeHandeln).toHaveBeenCalledTimes(1); expect(r.stufe).toBe(4); expect(r.angekuendigt).toHaveLength(1);
    const l = await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T(GEWOLLT) }); expect(l[0].satz).toMatch(/Für eine Einspruchsfrist ist es zu spät/);
  });
  it("la cloche dit la même phrase que la carte", () => {
    an(); const e = ersatzAuftraege(plan, [WOCHE]); for (const stufe of [3, 4]) expect(eiltGlocken(e, spaet.jetzt, { stufe })[0].text).toBe(`${eiltSatz(e, spaet.jetzt, { stufe })} Der Ersatzplan liegt bereit.`);
  });
});
