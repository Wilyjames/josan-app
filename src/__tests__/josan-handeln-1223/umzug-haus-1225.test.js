// WILY (A5, 25.12.2026) : der Umzug in ein anderes Haus ist eine Karte mit einem « Ja » ; Auszug und Buchung mit den echten Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });   /* le jour de Berlin, comme l app : en UTC, ce banc tombait chaque nuit entre 0 h et 1 h */ const de = (iso) => iso.split("-").reverse().join(".");
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const MA = [{ id: "m1", name: "Max Muster", start: "Musterweg 1, 63450 Hanau" }, { id: "m2", name: "Erika Beispiel", start: "Musterweg 3, 63450 Hanau" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe", start: "Musterweg 5, 63450 Hanau" }];
const mo = (() => { let d = T(14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = plus(d, 1); return d; })(); const DI = plus(mo, 1);
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const zelle = (name, maId, status = "bestaetigt") => ({ gemeldet: name, maId, funktion: "SI", status });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [], baustellenAdr: { Hanau: "Bahnhof 1, 63450 Hanau" } }, weeks: [{ tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [
  { perDay: sieben((d) => (d === 1 ? zelle("Max Muster", "m1") : {})) }, { perDay: sieben((d) => (d === 1 ? zelle("Erika Beispiel", "m2") : {})) }] }] }] } };
const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {} } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen }) : Promise.resolve(b); };
const wege = []; const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: (x) => { wege.push(x); } });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const zeile = (b, k) => (b.entwurf.zeilen.find((z) => z[0] === k) || [])[1];
const bericht = (l) => JSON.stringify(l.bericht);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); rpcs.length = 0; wege.length = 0; antwort = () => null; });

// ---- Unterkunft ---------------------------------------------------------------------------
const HAEUSER = (belegungen = []) => { MEM["state:unterkunft"] = { unterkuenfte: [{ id: "u1", name: "Pension Linde", adresse: "Lindenweg 7", plaetze: 2, status: "Aktiv", belegungen, zahlungen: [] }, { id: "u2", name: "Haus Rose", plaetze: 4, status: "Aktiv", belegungen: [], zahlungen: [] }] }; };
const betten = (id = "u1") => MEM["state:unterkunft"].unterkuenfte.find((u) => u.id === id).belegungen;

it("Umzug : ein Ja, zwei Schritte, ein Zurück", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-20), bis: "" }]); const b = await karte(`Zieh Max Muster am ${de(DI)} in das Haus Rose um`); expect(b.buero.id).toBe("uk_umzug"); expect(b.blockiert, grund(b)).toBe(false);
  expect(zeile(b, "Bisher")).toBe("Pension Linde"); expect(zeile(b, "Neu")).toBe("Haus Rose"); expect(zeile(b, "Umzug am")).toBe(de(DI)); expect(b.auftrag.schritte).toHaveLength(2); expect(betten()[0].bis).toBe("");
  const lauf = await ja(b); expect(lauf.ok, bericht(lauf)).toBe(true); expect(betten()[0].bis).toBe(DI); expect(betten("u2")).toHaveLength(1); expect(betten("u2")[0]).toMatchObject({ maId: "m1", von: DI, bis: "" });
  const r = await zurueck(lauf); expect(r.ok, bericht(r)).toBe(true); expect(betten()[0].bis).toBe(""); expect(betten("u2")).toHaveLength(0);
});
it("Umzug : das Ende geht mit ; wer schon dort wohnt oder nirgends, wird gesagt ; ohne Haus eine Frage", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-20), bis: plus(DI, 6) }]); const b = await karte(`Zieh Max Muster am ${de(DI)} in das Haus Rose um`); expect(zeile(b, "Bis")).toBe(de(plus(DI, 6))); expect(b.auftrag.schritte[1].args.zeit).toEqual({ von: DI, bis: plus(DI, 6) });
  expect(grund(await karte("Zieh Max Muster heute in die Pension Linde um"))).toContain("wohnt schon in Pension Linde"); expect(grund(await karte("Zieh Max Muster heute in die Pension Nirgends um"))).toContain("In welches Haus?");
  const neu = await karte("Zieh Erika Beispiel heute in das Haus Rose um"); expect(zeile(neu, "Bisher")).toBe("in keiner Unterkunft"); expect(neu.blockiert, grund(neu)).toBe(false); expect(neu.auftrag.schritte).toHaveLength(1);
});
it("S1 26.12 : alle aus einem Haus : Wily liest, wer dort wohnt, und bereitet erst nach dem Ja für jeden den Umzug vor", async () => {
  HAEUSER([{ id: "b1", maId: "m1", name: "Max Muster", von: T(-20), bis: "" }, { id: "b2", maId: "m2", name: "Erika Beispiel", von: T(-5), bis: "" }, { id: "b3", maId: "m4", name: "Stefan Probe", von: T(-30), bis: T(-10) }]);
  const b = await karte(`Zieh alle aus Pension Linde am ${de(DI)} in Haus Rose um`), f = JSON.stringify(b); expect(f).toMatch(/wohnen 2 Personen: Max Muster, Erika Beispiel/); expect(f).toContain(`Zieh Max Muster am ${de(DI)} in Haus Rose um. Dann zieh Erika Beispiel am ${de(DI)} in Haus Rose um`); expect(betten()).toHaveLength(3); expect(betten("u2")).toHaveLength(0);
});
