// ZWILLING-SMART-4 · 25.12 — qui complète une équipe monte dans la voiture déjà inscrite, dans le même « Ja ». VRAIES portes (plan, Fahrgemeinschaft) sur un monde inventé en mémoire.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an" }));
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { packWeek, unpackWeek } = await import("../../../lib/woche.js");
const { zielPlanTueren, kastenAus } = await import("../uebernehmenTuer.js");
const { ZP_TUER, wocheBild } = await import("../uebernehmen.js");
const { mitFahrten, zusteigText } = await import("../fahrten.js");
const { schritteNach } = await import("../nachJa.js");
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const mo = (() => { let d = plus(new Date().toISOString().slice(0, 10), 14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = plus(d, 1); return d; })();
const TAG = "KWx", O = { drole: "chefin", darf: async () => true }, leute = (n) => ({ name: `Testperson 00${n}`, maId: `m${n}` });
const woche = () => ({ tag: TAG, monday: mo, blocks: [kastenAus({ baustelle: "Hanau", uhrzeit: "06:00-14:00", tage: [0, 1], zeilen: [{ funktion: "100 SI", perDay: { 0: leute(9), 1: leute(9) } }, { funktion: "150 SA", perDay: { 0: { name: "", maId: "" }, 1: { name: "", maId: "" } } }] })] });
const fahrt = (d, mehr = {}) => ({ id: `F${d}`, datum: plus(mo, d), baustelle: "Hanau", fahrerId: "m9", fahrerName: "Testperson 009", plaetze: 3, mitfahrer: [], abfahrtZeit: "05:00", abfahrtOrt: "Hof", ...mehr });
const welt = (fahrten) => { MEM["plan:index"] = [TAG]; MEM[`plan:week:${TAG}`] = packWeek(woche()); MEM["app:stammdaten"] = { mitarbeiter: [1, 2, 9].map((n) => ({ id: `m${n}`, name: `Testperson 00${n}` })) }; MEM["state:fahrgemeinschaft"] = { fahrten }; return { weeks: [woche()], sd: MEM["app:stammdaten"] }; };
const auftrag = () => ({ ok: true, args: { weekTag: TAG, baustelle: "Hanau", uhrzeit: "06:00-14:00", tage: [0, 1], zeilen: [{ funktion: "150 SA", perDay: { 0: leute(1), 1: leute(1) } }], gesehen: wocheBild(woche()), plan: "A" }, zeilen: [], nachJa: { plan: { stand: "macht", text: "x" }, material: { stand: "nichts", text: "x" }, team: { stand: "macht", text: "x" } }, offen: ["Fahrzeug und Fahrt trägst du danach ein."] });
const plan = () => unpackWeek(MEM[`plan:week:${TAG}`]);
const sitzen = () => MEM["state:fahrgemeinschaft"].fahrten.map((f) => (f.mitfahrer || []).map((m) => m.maId));
const T = zielPlanTueren({ monatZu: async () => null, nachlesen: () => {}, verlauf: async () => {} });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => ({ "zwilling:dossier_1225": "an" })); setVerlaufAkteur({ drole: "chefin", name: "Testleitung" }); });

it("avant le oui : dit chez qui, quels jours ; rien d'écrit. Un « Ja » : dans la voiture ; un « Rückgängig » : descendue, le plan revient", async () => {
  const s = welt([fahrt(0), fahrt(1)]), a = await mitFahrten(auftrag(), s, O); expect(a.nachJa.fahrten).toEqual({ stand: "macht", text: "Testperson 001 fährt bei Testperson 009 mit (Mo, Di)" }); expect(sitzen()).toEqual([[], []]); expect(a.offen).toEqual([]);
  const vor = [{ id: "fahrten", name: "Fahrten", ...a.nachJa.fahrten }], r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: "Testleitung" }); expect(r.ok, JSON.stringify(r)).toBe(true); expect(sitzen(), JSON.stringify(r.mitfahrt)).toEqual([["m1"], ["m1"]]);
  expect(schritteNach(vor, r)[0]).toMatchObject({ stand: "fertig", text: "Eingetragen: Testperson 001 fährt bei Testperson 009 mit (Mo, Di)" });
  expect(await T[ZP_TUER.ZURUECK]({ ...a.args, ergebnis: r, von: "Testleitung" })).toMatchObject({ ok: true }); expect(sitzen()).toEqual([[], []]); expect(plan().blocks[0].pers[1].perDay[0].gemeldet).toBe("");
});
it("la place est prise entre le calcul et le oui : le plan reste, la ligne dit qui et pourquoi", async () => {
  const s = welt([fahrt(0), fahrt(1)]), a = await mitFahrten(auftrag(), s, O); MEM["state:fahrgemeinschaft"].fahrten[1].mitfahrer = [1, 2, 3].map((n) => ({ maId: `x${n}`, name: `Andere ${n}` }));
  const r = await T[ZP_TUER.NEHMEN]({ ...a.args, von: "Testleitung" }); expect(r.ok, JSON.stringify(r)).toBe(true); expect(sitzen()[0]).toEqual(["m1"]); expect(plan().blocks[0].pers[1].perDay[1].maId).toBe("m1");
  const z = schritteNach([{ id: "fahrten", ...a.nachJa.fahrten }], r)[0]; expect(z.stand).toBe("teil"); expect(z.text).toContain("Kein Platz eingetragen für Testperson 001"); expect(z.text).toContain("kein Platz mehr frei");
});
it("voiture pleine, autre jour, autre lieu : personne n'y monte ; Fahrten pas lues : dit ; sans le droit : rien n'est promis ; clé éteinte : comme hier", async () => {
  setVerlaufAkteur({ drole: "mitarbeiter", name: "Testleitung" }); expect((await mitFahrten(auftrag(), welt([fahrt(0)]), O)).args.fahrten, "le droit de la main, pas celui de l'appelant").toBeUndefined(); setVerlaufAkteur({ drole: "chefin", name: "Testleitung" });
  for (const f of [[fahrt(0, { plaetze: 1, mitfahrer: [{ maId: "x", name: "Andere" }] })], [fahrt(4)], [fahrt(0, { baustelle: "Mainz" })]]) expect((await mitFahrten(auftrag(), welt(f), O)).args.fahrten).toBeUndefined();
  const s = welt([fahrt(0)]); expect((await mitFahrten(auftrag(), s, { ...O, eingetragen: async () => null })).nachJa.fahrten).toEqual({ stand: "offen", text: "Die eingetragenen Fahrten sind nicht gelesen" });
  expect((await mitFahrten(auftrag(), s, { ...O, handDarf: async () => false })).args.fahrten).toBeUndefined(); expect((await mitFahrten(auftrag(), s, { ...O, an: () => false })).nachJa.fahrten.stand).toBe("nichts");
});
it("une Fahrgemeinschaft ne se complète pas d'ici : le service l'apprend sur la carte", async () => {
  const a = await mitFahrten(auftrag(), welt([]), { ...O, eingetragen: async () => [fahrt(0, { fgId: "fg1" })] }); expect(a.args.fahrten).toBeUndefined(); expect(a.nachJa.fahrten.stand).toBe("offen"); expect(a.nachJa.fahrten.text).toContain("In der Fahrgemeinschaft eintragen: Testperson 001 in die Fahrt aufnehmen");
});
it("même voiture, mêmes jours : une phrase pour tous", () => { const z = (n, t) => ({ wort: `P${n} fährt bei X mit`, maId: `${n}`, tag: t }), woche = (n) => [0, 1, 2, 3, 4].map((t) => z(n, t)); expect(zusteigText([...woche(1), ...woche(2), ...woche(3)])).toBe("P1, P2 und P3 fahren bei X mit (Mo bis Fr)"); expect(zusteigText([z(1, 0), z(1, 2), z(2, 0)])).toBe("P1 fährt bei X mit (Mo, Mi), P2 fährt bei X mit (Mo)"); });
it("plus de trois phrases : un nombre", () => { expect(zusteigText([1, 2, 3, 4].map((n) => ({ wort: `P${n} fährt bei X mit`, maId: `${n}`, tag: 0 })))).toBe("4 Personen fahren in eingetragenen Fahrten mit"); });
