// T4, dernier pas : les trajets proposés dans le même « Ja ». VRAIES portes (plan, lits, Fahrgemeinschaft) sur un monde inventé en mémoire.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => ({}));
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { zielPlanTueren } = await import("../uebernehmenTuer.js");
const { ZP_TUER, wocheBild } = await import("../uebernehmen.js");
const { vorbereiten } = await import("../betten.js");
const { mitFahrten, hausFahrten } = await import("../fahrten.js");

const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const heute = new Date().toISOString().slice(0, 10), mo = (() => { let d = plus(heute, 14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = plus(d, 1); return d; })();
const TAG = "KWx", WER = "Testleitung", ORT = "Bahnhof 1, 63450 Hanau";
const MA = [1, 2, 3].map((n) => ({ id: `m${n}`, name: `Testperson 00${n}`, start: `Musterweg ${n}, 63450 Hanau` })), SD = { mitarbeiter: MA, baustellenAdr: {} };
const woche = () => ({ tag: TAG, monday: mo, blocks: [] });
const welt = ({ fern = false } = {}) => {
  const sd = fern ? { ...SD, mitarbeiter: MA.map((m) => ({ ...m, start: m.start.replace("63450 Hanau", "18055 Rostock") })) } : SD, fs = { nummer: "X1", klassen: ["B"], gueltigBis: "2031-01-01", kontrolliertAm: plus(heute, -1) };
  MEM["app:stammdaten"] = JSON.parse(JSON.stringify(sd)); MEM[`plan:week:${TAG}`] = woche();
  MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", typ: "auto" }], zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Testperson 001", von: plus(heute, -30), bis: null }], ereignisse: [], protokolle: [], fuehrerscheine: { m1: fs, m2: fs } };
  MEM["state:unterkunft"] = { unterkuenfte: fern ? [{ id: "u1", name: "Pension Linde", adresse: "Lindenweg 7, 63450 Hanau", plaetze: 4, status: "Aktiv", belegungen: [], zahlungen: [] }] : [] };
  return { weeks: [woche()], sd };
};
const auftrag = (tage = [0, 1]) => ({ ok: true, args: { weekTag: TAG, baustelle: "Hanau", uhrzeit: "06:00-14:00", tage, zeilen: MA.map((m) => ({ funktion: "100 SI", perDay: Object.fromEntries(tage.map((d) => [d, { name: m.name, maId: m.id }])) })), adresse: ORT, gesehen: wocheBild(woche()), plan: "A" },
  zeilen: [["Baustelle", "Hanau"]], offen: ["Die Personen erfahren es erst mit „Plan senden“. Unterkunft, Fahrzeug und Fahrt trägst du danach ein."] });
const O = { drole: "chefin", darf: async () => true, ruf: "r" };
const vor = () => (MEM["state:fahrgemeinschaft_vorschlaege"] || {}).vorschlaege || [], betten = () => MEM["state:unterkunft"].unterkuenfte.flatMap((u) => u.belegungen);
const plan = () => MEM[`plan:week:${TAG}`].blocks, briefe = () => JSON.stringify(MEM["state:notifv2"] || {}).match(/"an":"ma:[^"]*"/g) || [];
const T = (mehr = {}) => zielPlanTueren({ monatZu: async () => null, nachlesen: () => {}, ...mehr });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); });

it("avant le oui : le nombre de Vorschläge, jamais « bestätigt », rien d'écrit", async () => {
  const a = await vorbereiten(auftrag(), welt(), O);
  expect(a.zeilen.at(-1)).toEqual(["Fahrten", "2 Vorschläge, noch nicht bestätigt"]); expect(a.args.fahrten.tage).toEqual([mo, plus(mo, 1)]);
  expect(a.offen.at(-1)).toBe("Die Personen erfahren es erst mit „Plan senden“. Unterkunft trägst du danach ein, die Fahrten bestätigst du in der Fahrgemeinschaft.");
  expect(vor()).toEqual([]); expect(plan()).toEqual([]);
});
it("un Ja : Baustelle, lits, trajets proposés ; personne n'est prévenu ; un Rückgängig rend tout", async () => {
  const a = await vorbereiten(auftrag(), welt({ fern: true }), O); expect(a.args.betten).toHaveLength(1);
  const r = await T()[ZP_TUER.NEHMEN]({ ...a.args, von: WER }); expect(r.ok, JSON.stringify(r)).toBe(true);
  expect(plan()).toHaveLength(1); expect(betten()).toHaveLength(3); expect(vor().length).toBeGreaterThan(0); expect(vor().every((v) => v.status === "Vorschlag")).toBe(true); expect(MEM["state:fahrgemeinschaften"]).toBeUndefined();
  expect(a.zeilen.at(-1)[1]).toMatch(new RegExp(`^${vor().length} Vorschl`));   // le nombre montré avant le oui est celui qui est écrit
  expect(await T()[ZP_TUER.ZURUECK]({ ...a.args, ergebnis: r, von: WER })).toEqual({ ok: true });
  expect([plan(), betten(), vor()]).toEqual([[], [], []]); await new Promise((x) => setTimeout(x, 60)); expect(briefe()).toEqual([]);
});
it("le dernier pas refuse : lits et Baustelle repartent, l'écran nomme « Fahrten » ; réponse absente : dit, jamais « nichts bleibt »", async () => {
  const mitTuer = (f) => T({ fahrtHaus: async () => { const h = await hausFahrten(); return { ...h, tueren: { ...h.tueren, fahrtenPlanen: f } }; } });
  const a = await vorbereiten(auftrag(), welt({ fern: true }), O), r = await mitTuer(async () => ({ ok: false, refus: { code: "nein", text: "Keine Berechtigung" } }))[ZP_TUER.NEHMEN]({ ...a.args, von: WER });
  expect(r).toEqual({ ok: false, schritt: "fahrten", refus: { code: "schritt_fahrten", text: "Fahrten: Keine Berechtigung. Nichts bleibt eingetragen: Alles ist wieder zurückgenommen." } }); expect([plan(), betten(), vor()]).toEqual([[], [], []]);
  const b = await vorbereiten(auftrag(), welt({ fern: true }), { ...O, ruf: "s" }), x = await mitTuer(async () => { throw new Error("Netz"); })[ZP_TUER.NEHMEN]({ ...b.args, von: WER });
  expect(x.refus.text).toMatch(/nicht bestätigt/); expect(x.refus.text).not.toMatch(/Nichts bleibt/); expect([plan(), betten()]).toEqual([[], []]);
});
it("pas de droit, pas lu, pas de voiture, une seule personne : dit ou laissé, le plan reste possible", async () => {
  const s = welt(); expect((await mitFahrten(auftrag(), s, { ...O, darf: async () => false })).offen[0]).toMatch(/keine Fahrten vorschlagen/);
  expect((await mitFahrten(auftrag(), s, { ...O, rechnen: async () => null })).offen[0]).toMatch(/nicht gelesen/);
  const k = await mitFahrten(auftrag(), s, { ...O, rechnen: async () => ({ ziele: [], autos: 0, ohne: ["Testperson 001 (kein Führerschein)", "x"] }) }); expect(k.offen[0]).toBe("Es lässt sich kein gemeinsames Auto vorschlagen: Testperson 001 (kein Führerschein) und 1 weitere."); expect(k.args.fahrten).toBeUndefined();
  const eins = auftrag(); eins.args.zeilen = eins.args.zeilen.slice(0, 1); const allein = await mitFahrten(eins, s, O); expect(allein).toMatchObject({ args: eins.args, offen: eins.offen, zeilen: eins.zeilen, nachJa: { fahrten: { stand: "nichts" } } }); expect(allein.args.fahrten).toBeUndefined();
});
it("coupé aux trajets, puis le même « Ja » encore une fois : un seul Kasten, les lits une fois (essai 9)", async () => {
  let n = 0; const tueren = T({ fahrtHaus: async () => { const h = await hausFahrten(); return { ...h, tueren: { ...h.tueren, fahrtenPlanen: async (x) => (n++ ? h.tueren.fahrtenPlanen(x) : { ok: false, refus: { code: "nein", text: "Der Server antwortet nicht" } }) } }; } });
  const a = await vorbereiten(auftrag(), welt({ fern: true }), O), eins = await tueren[ZP_TUER.NEHMEN]({ ...a.args, von: WER }); expect(eins.schritt).toBe("fahrten"); expect(eins.refus.text).toContain("Der Server antwortet nicht");
  const zwei = await tueren[ZP_TUER.NEHMEN]({ ...a.args, von: WER }); expect(zwei.ok, JSON.stringify(zwei)).toBe(true); expect(plan()).toHaveLength(1); expect(betten()).toHaveLength(3); expect(new Set(betten().map((b) => b.maId)).size).toBe(3); expect(vor().length).toBeGreaterThan(0);
});
