// Le service tombe pendant le « Ja » : la page dit ce que le serveur a, pas ce que l'appareil espère. Monde inventé.
import { describe, it, expect } from "vitest";
import { GEHT_RAUS, nachsehen, wartetNoch, wartetSatz } from "../wartet1225.js";
import { schritteNach, wartetZeile } from "../nachJa.js";
import { zusteigen, zusteigenZurueck } from "../fahrten.js";
import { zielPlanTueren } from "../uebernehmenTuer.js";
import { ZP_TUER, wocheBild } from "../uebernehmen.js";

const BETT = { betten: [{ ok: true, neu: [{ unterkunftId: "u1", id: "b1", name: "Testperson 001" }] }] }, FAHRT = { fahrten: { ziele: [{ ids: ["v1"] }] } };
const vor = [{ id: "unterkunft", name: "Unterkunft", stand: "macht", text: "Haus Nah (1 Person)" }, { id: "fahrten", name: "Fahrten", stand: "macht", text: "1 Vorschlag, noch nicht bestätigt" }];
const nur = (wort) => async (keys) => keys.some((k) => k.includes(wort));
describe("ce qui attend", () => {
  it("seulement ce que ce « Ja » a écrit et qui est encore dans la file", async () => {
    expect(await wartetNoch({ ...BETT, ...FAHRT }, nur("unterkunft"))).toEqual({ unterkunft: "wartet" });
    expect(await wartetNoch({ ...BETT, ...FAHRT }, nur("vorschlaege"))).toEqual({ fahrten: "wartet" });
    expect(await wartetNoch(FAHRT, nur("unterkunft"))).toBe(null); expect(await wartetNoch(BETT, async () => false)).toBe(null);
    expect(wartetSatz({ unterkunft: "wartet" })).toBe(`Unterkunft: ${GEHT_RAUS}.`); expect(wartetSatz(null)).toBe("");
  });
  it("les lignes : jamais « Reserviert » tant que le serveur n'a rien ; après, oui", () => {
    const e = { ...BETT, ...FAHRT, wartet: { unterkunft: "wartet" } }, z = schritteNach(vor, e);
    expect(z[0]).toMatchObject({ stand: "teil", text: "Noch nicht gesendet: Haus Nah (1 Person). Der Eintrag geht von selbst raus, sobald wieder Netz da ist." }); expect(z[1]).toMatchObject({ stand: "fertig" });
    expect(schritteNach(vor, { ...e, wartet: { unterkunft: "da" } })[0]).toMatchObject({ stand: "fertig", text: "Reserviert: Haus Nah (1 Person)" });
    expect(schritteNach(vor, { ...e, wartet: { unterkunft: "fehlt" } })[0]).toMatchObject({ stand: "offen", text: "Nicht auf dem Server angekommen: Haus Nah (1 Person). Bitte dort nachsehen." });
    expect(wartetZeile({}, "unterkunft", "x")).toBe(null); expect(wartetZeile(e, undefined, "x")).toBe(null);
  });
});
describe("la file se vide : le serveur seul décide", () => {
  const e = { ...BETT, ...FAHRT, wartet: { unterkunft: "wartet", fahrten: "wartet" } }, lesen = (b, v) => ({ frisch: async () => true, betten: async () => b && new Set(b), vorschlaege: async () => v && new Set(v) });
  it("encore dans la file, ou pas lisible : rien ne change", async () => { expect(await nachsehen(e, { schlange: async () => true, lesen: lesen(["b1"], ["v1"]) })).toBe(null); expect(await nachsehen(e, { schlange: async () => false, lesen: lesen(null, null) })).toBe(null); });
  it("le serveur a refusé, l'écriture reste sur l'appareil : dit tout de suite, jamais « geht von selbst raus »", async () => { const x = await nachsehen(e, { schlange: async () => true, abgelehnt: nur("unterkunft"), lesen: lesen(["b1"], ["v1"]) }); expect(x.wartet).toEqual({ unterkunft: "fehlt", fahrten: "wartet" }); expect(schritteNach(vor, x)[0].text).toMatch(/^Nicht auf dem Server angekommen: /); });
  it("arrivé, ou pas arrivé (refusé)", async () => { expect((await nachsehen(e, { schlange: async () => false, lesen: lesen(["b1"], []) })).wartet).toEqual({ unterkunft: "da", fahrten: "fehlt" }); expect((await nachsehen(e, { schlange: nur("vorschlaege"), lesen: lesen(["b1"], []) })).wartet).toEqual({ unterkunft: "da", fahrten: "wartet" }); });
});
describe("monter dans une voiture sans réseau", () => {
  const STAND = { erledigt: "erledigt", wartet: "wartet" }, mit = [{ maId: "m1", name: "Testperson 001", tag: 0, aktion: { objekt: { id: "f1" }, werte: { maId: "m1" } } }], schritt = { stand: "wartet", grund: "Noch nicht gesendet.", aktion: mit[0].aktion };
  const hand = (frisch) => async () => ({ porten: {}, H: { STAND, kannZurueck: (s) => s.stand === "erledigt", handPlan: async () => ({}), handAusfuehren: async () => ({ schritte: [schritt] }), handNachziehen: async () => frisch, handZurueck: async (x) => ({ schritte: x.schritte.map((s) => ({ ...s, stand: "zurueckgenommen" })) }) } });
  it("la place n'est pas « à inscrire soi-même » : ce serait deux fois ; « Rückgängig » attend que ce soit parti", async () => {
    const r = await zusteigen(mit, { hand: hand(null) }); expect([r.da.length, r.ohne.length]).toEqual([1, 0]);
    expect(schritteNach([vor[1]], { mitfahrt: r, wartet: { fahrten: "wartet" } })[0]).toMatchObject({ stand: "teil", text: expect.stringMatching(/^Noch nicht gesendet: /) });
    expect(await zusteigenZurueck(r.ergebnis, { hand: hand(null) })).toEqual({ ok: false, text: "Die Fahrt ist noch nicht gesendet. Versuch es noch einmal, sobald wieder Netz da ist." });
    expect(await zusteigenZurueck(r.ergebnis, { hand: hand({ schritte: [{ ...schritt, stand: "erledigt" }] }) })).toEqual({ ok: true });
  });
  it("refusé : « Rückgängig » reprend la place sur l'appareil au lieu d'attendre un réseau qui n'y peut rien ; « nicht angekommen » se relit d'abord", async () => {
    const lief = [], h = (st, frisch) => async () => ({ porten: {}, H: { STAND: { ...STAND, unklar: "unklar" }, kannZurueck: (s) => s.stand === "erledigt", handNachziehen: async () => frisch, handZurueck: async (x) => { lief.push(x.schritte.map((s) => s.stand).join()); return { schritte: x.schritte.map((s) => ({ ...s, stand: "zurueck" })) }; } } }), erg = (stand) => ({ schritte: [{ ...schritt, stand }] });
    expect(await zusteigenZurueck(erg("wartet"), { hand: h(), abgelehnt: async () => true })).toEqual({ ok: true }); expect(await zusteigenZurueck(erg("unklar"), { hand: h("", erg("erledigt")), abgelehnt: async () => false })).toEqual({ ok: true }); expect(lief).toEqual(["erledigt", "erledigt"]);
    expect((await zusteigenZurueck(erg("unklar"), { hand: h("", null), abgelehnt: async () => false })).ok).toBe(false);
  });
});
it("la porte : le « Ja » rend ce qui attend et le dit ; « Rückgängig » aussi", async () => {
  const lager = { tag: "KWx", monday: "2027-01-11", blocks: [] }, repo = async () => ({ readWeek: async () => JSON.parse(JSON.stringify(lager)), writeWeekZusammengefuehrt: async (t, _, { ausServer }) => { const x = ausServer(JSON.parse(JSON.stringify(lager))); if (!x) return { gespeichert: false }; for (const k of Object.keys(lager)) delete lager[k]; Object.assign(lager, x); return { gespeichert: true, woche: JSON.parse(JSON.stringify(x)) }; } });
  const bettHaus = async () => ({ sehen: async () => "b", tueren: { unterkunftBelegen: async () => BETT.betten[0], unterkunftBelegenZurueck: async () => ({ ok: true }) } });
  const T = zielPlanTueren({ repo, bettHaus, verlauf: async () => {}, monatZu: async () => null, nachlesen: () => {}, schlange: nur("unterkunft") });
  const a = { weekTag: "KWx", baustelle: "Baustelle X", uhrzeit: "07:00-15:00", tage: [0], zeilen: [{ funktion: "100 SI", perDay: { 0: { name: "Testperson 001", maId: "m1" } } }], betten: [{ bild: "b" }], gesehen: wocheBild(lager), plan: "A" }, r = await T[ZP_TUER.NEHMEN](a);
  expect(r).toMatchObject({ ok: true, wartet: { unterkunft: "wartet" }, hinweis: `Unterkunft: ${GEHT_RAUS}.` });
  expect(await T[ZP_TUER.ZURUECK]({ ...a, ergebnis: r })).toEqual({ ok: true, hinweis: `Das Zurücknehmen ist noch nicht überall angekommen. Unterkunft: ${GEHT_RAUS}.` });
});
