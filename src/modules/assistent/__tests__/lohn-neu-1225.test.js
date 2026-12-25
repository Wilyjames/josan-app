// S2 25.12.2026 — « Trag … einen Sonderfall ein », « Eröffne eine Klärung … », beide mit Karte, Ja und Rückweg ; und der Tausch zweier vergebener Autos. Erfundene Personen.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) }, from: () => ({ select: () => ({ data: [], error: null }) }) } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../../lib/storage.js"); const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../handelnBuero.js"); const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../../lib/assistent/auftragLauf.js");
const JETZT = new Date(), MA = [{ id: "m1", name: "Alba Testmann" }, { id: "m2", name: "Joris Fernbach" }], K = { drole: "lohn", person: { name: "Lo Lohn" } }, gestern = new Date(JETZT - 864e5), de = gestern.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
const FP = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101", name: "Kombi 3", status: "verfuegbar", mitarbeiterId: "m1", tuevBis: "2099-01-01" }, { id: "f2", kennzeichen: "XX-UE 102", name: "Kastenwagen 1", status: "verfuegbar", mitarbeiterId: "m2", tuevBis: "2099-01-01" }], zuordnungen: [["f1", 0], ["f2", 1]].map(([f, i]) => ({ id: `z${i}`, fahrzeugId: f, mitarbeiterId: MA[i].id, mitarbeiterName: MA[i].name, von: "2026-01-01T08:00:00Z", bis: null })), fuehrerscheine: Object.fromEntries(MA.map((m) => [m.id, { maId: m.id, nummer: "UEB-1", klassen: "B", gueltigBis: "2099-01-01" }])), ereignisse: [], protokolle: [], fahrzeugAnfragen: [] };
const WELT = { file: {}, wissen: { r_fuhrpark: FP }, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [] } };
const karte = (satz, kontext = K, lesen = {}) => { const b = bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext, jetzt: JETZT, lesen }) : b; };
const lauf = { akteur: { name: "Lo Lohn", rolle: "lohn" }, speicher: null, frage: "x" }, tueren = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); setDemo(false); schalterLeserSetzen(() => KARTE); MEM["app:stammdaten"] = { mitarbeiter: MA, kunden: [] }; });
it("Sonderfall : ohne Grund fragt Wily, mit Grund steht er da, und Rückgängig nimmt ihn weg", async () => {
  expect(((await karte(`Trag für Alba Testmann am ${de} einen Sonderfall ein`)).pruefungen.at(-1) || {}).text).toContain("braucht es einen Grund");
  const b = await karte(`Trag für Alba Testmann am ${de} einen Sonderfall ein: Sturm`); expect(b.buero.id).toBe("sonderfall-neu"); expect(b.blockiert).toBeFalsy(); const l = await auftragAusfuehren(b.auftrag, { ...lauf, tueren: tueren() }), S = () => Object.values(MEM["state:lohnsonderfall"] || {});
  expect(S()).toMatchObject([{ grund: "Sturm" }]); expect((await rueckgaengigAusfuehren(l, { ...lauf, tueren: tueren() })).ok).toBe(true); expect(S()).toEqual([]);
});
it("Klärung : eröffnet, zweimal gibt es sie nicht, und Rückgängig verwirft sie", async () => {
  const satz = `Eröffne eine Klärung für Alba Testmann am ${de}: Stunden unklar`, b = await karte(satz); expect(b.buero.id).toBe("klaerung-neu"); const l = await auftragAusfuehren(b.auftrag, { ...lauf, tueren: tueren() }), F = () => MEM["state:lohnklaerung"] || [];
  expect(F()).toMatchObject([{ maId: "m1", grund: `Stunden unklar (${de})` }]); expect(((await karte(satz)).pruefungen.at(-1) || {}).text).toContain("schon offen");
  expect((await rueckgaengigAusfuehren(l, { ...lauf, akteur: { name: "Mia", rolle: "master" }, tueren: tueren() })).ok).toBe(true); expect(F()[0].verworfen).toBe(true);
});
it("zwei vergebene Autos : die beiden Personen tauschen, der genannte Tag wird gesagt", async () => {
  const b = await karte("Tausch Kombi 3 gegen Kastenwagen 1 ab morgen", { drole: "fuhrpark", person: { name: "Fu Park" } }, { rsPause: 0, rsFuhrpark: async () => FP });
  expect(b.auftrag.schritte[0]).toMatchObject({ porte: "fahrzeugTausch1225", args: { a: { maId: "m1", fahrzeugId: "f1" }, b: { maId: "m2", fahrzeugId: "f2" } } }); expect(JSON.stringify(b.pruefungen)).toContain("nicht erst ab morgen");
});
