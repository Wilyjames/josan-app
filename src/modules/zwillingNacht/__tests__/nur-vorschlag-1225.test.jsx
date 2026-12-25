// Ordre du Chef, 25.12.2026 13:18 : la planification est toujours une proposition, et l'Einsatzleitung seule l'inscrit.
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { planungNurSetzen, ENTSCHEIDET } from "../../../lib/zwilling/planungNur1225.js";
import { akteurLeserSetzen } from "../../../lib/akteurKarte.js";
import { berlinMs } from "../frist.js";
import { ersatzAnkuendigen, eiltGlocken, eiltLesen, eiltSatz, ersatzAuftraege } from "../sofortStufe.js";
import { darfEinsetzen, eiltEinsetzen } from "../eiltTun.js";
import { ErsatzEiltBild } from "../ErsatzEilt.jsx";
import { SofortBild } from "../Sofort.jsx";

const akteurSetzen = (drole) => akteurLeserSetzen(() => ({ drole }));
afterEach(() => { planungNurSetzen(null); akteurLeserSetzen(null); });
const h = 3600000, B = berlinMs("2026-12-22", "14:00"), WOCHE = { tag: "KW52", monday: "2026-12-21", blocks: [{ days: [{}, { uhrzeit: "14:00-22:00" }] }] };
const plan = { art: "person", id: "p1", key: "person:p1", tag: "2026-12-22", option: { aktionen: [{ art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 2, ersatzMaId: "p2" } }] } };
const T = (wirksam) => ({ laden: async () => {}, quellen: () => ({}), gesteVon: () => ({ ausfuehren() {}, rueckgaengig() {} }), gesteDeckel: () => 4, stufeFuer: () => ({ wirksam }), offene: vi.fn(async () => []), stufeHandeln: vi.fn() });
const spaet = { an: () => true, weeks: [WOCHE], jetzt: B - 2.5 * h }, frueh = { ...spaet, jetzt: B - 40 * h };
const schon = { gelesen: true, plaene: [plan], stand: { weeks: [WOCHE], sd: { mitarbeiter: [{ id: "p1", name: "Person eins" }, { id: "p2", name: "Person zwei" }] } } };

describe("clé allumée : jamais seul", () => {
  it("quel que soit le niveau lu, aucun ordre n'est posé et rien n'est annoncé", async () => {
    planungNurSetzen(true);
    for (const w of [0, 1, 2, 3, 4]) for (const z of [spaet, frueh]) { const t = T(w), r = await ersatzAnkuendigen(plan, { ...z, teile: async () => t }); expect(t.stufeHandeln).not.toHaveBeenCalled(); expect(r.angekuendigt).toEqual([]); expect(r.eilt.length).toBe(w >= 3 && z === spaet ? 1 : 0); }
  });
  it("ce qui presse reste dans la Lage au niveau 3 ; éteinte : niveau 4, comme avant", async () => {
    planungNurSetzen(true); expect(await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T(3) })).toHaveLength(1); expect(await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T(2) })).toEqual([]);
    planungNurSetzen(false); expect(await eiltLesen(schon, { jetzt: spaet.jetzt, teile: async () => T(3) })).toEqual([]);
  });
  it("la phrase et la cloche ne parlent ni de délai ni d'un départ seul", () => {
    planungNurSetzen(true); const e = ersatzAuftraege(plan, [WOCHE]);
    expect(eiltSatz(e, spaet.jetzt)).toBe("Die Schicht beginnt heute um 14:00 Uhr. Bitte jetzt entscheiden."); expect(eiltSatz(e, spaet.jetzt, { nurLesen: true })).toBe("Die Schicht beginnt heute um 14:00 Uhr.");
    expect(eiltGlocken(e, spaet.jetzt)[0].text).not.toMatch(/Einspruch|allein|automatisch/);
  });
});
describe("l'Einsatzleitung seule inscrit", () => {
  const x = { key: "k", wer: "Person eins", satz: "Die Schicht beginnt heute.", ersatz: ["Person zwei springt ein"], ersatzName: "Person zwei", andere: [{ ersatzName: "Person drei", eilt: [], ersatz: [] }], panne: {}, eilt: [{ ctx: {} }] };
  it("les autres : rien n'est écrit, la raison est dite", async () => {
    planungNurSetzen(true); const tun = vi.fn(async () => ({ ketteId: "k" }));
    for (const [r, ja] of [["einsatzleiter", true], ["master", true], ["chefin", false], ["verwaltung", false]]) { akteurSetzen(r); tun.mockClear(); expect(darfEinsetzen()).toBe(ja); const e = await eiltEinsetzen(x, { tun }); expect(tun).toHaveBeenCalledTimes(ja ? 1 : 0); expect(e.fehler).toBe(ja ? "" : ENTSCHEIDET); }
    planungNurSetzen(false); akteurSetzen("chefin"); expect(darfEinsetzen()).toBe(true);
  });
  it("la carte : le nom reste lisible, sans bouton qui inscrit", () => {
    const html = renderToStaticMarkup(<ErsatzEiltBild liste={[x]} onPlan={() => {}} nurLesen />); expect(html).toContain("springt ein"); expect(html).toContain(ENTSCHEIDET); expect(html).toContain("Ersatzplan ansehen"); expect(html).not.toMatch(/ersatz-eilt-(einsetzen|andere)"/);
  });
  it("la feuille : la même phrase, « Schließen » seul", () => {
    const html = renderToStaticMarkup(<SofortBild sicht={{ zustand: "bereit", titel: "Ersatzplan", satz: "Plan.", karte: null, kannNehmen: false, andere: null, vorschlag: true }} onNehmen={() => {}} onAndere={() => {}} onSpaeter={() => {}} />);
    expect(html).toContain(ENTSCHEIDET); expect(html).toContain("Schließen"); expect(html).not.toMatch(/ersatzplan-(uebernehmen|andere)"/);
  });
});
