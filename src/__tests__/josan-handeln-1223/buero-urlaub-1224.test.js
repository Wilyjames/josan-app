// JOSAN · URLAUB UND KRANKMELDUNG ALS AUFTRAG (A6, 24.12.2026) : « Genehmige », « Lehne ab », « Storniere », « Trag ein ». Josan zeigt die Fakten und
// öffnet den Schirm ; entschieden und geschrieben wird dort. Erfundene Namen, das Haus von buero-mehr.test.js.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let anfAntwort = () => ({ neu: true, ohne_konto: [] });
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); try { return { data: anfAntwort(name, args), error: null }; } catch (error) { return { data: null, error }; } }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { alsBefehl } = await import("../../lib/assistent/hoeflich1224.js");
const { auftragAusfuehren } = await import("../../lib/assistent/auftragLauf.js");

const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, monday, titel, dMax, dErika) => ({ tag, monday, blocks: [{ titles: tage((d) => (d === dMax || d === dErika ? titel : "")), days: tage((d) => (d === dMax || d === dErika ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [
  { perDay: tage((d) => (d === dMax ? { gemeldet: "Max Muster", maId: "m1", funktion: "SA" } : {})) }, { perDay: tage((d) => (d === dErika ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SI" } : {})) }] }] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [woche("KW51", "2026-12-14", "Hanau", 1, 2), woche("KW52", "2026-12-21", "Fulda", 0, 4), woche("KW53", "2026-12-28", "Hanau", 0, 1)] } };
const JETZT = new Date("2026-12-23T09:00:00Z");
const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {}, jetzt = JETZT } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt, lesen: { ist: async () => ({}), ln: async () => ({}), ...lesen } }) : Promise.resolve(b); };
const gesendet = []; const geoeffnet = [];
const T = () => mitBueroTueren({ sende: async (n) => { gesendet.push(n); return {}; }, gehZu: (z) => { geoeffnet.push(z); } });
const ja = (b, kontext = M) => auftragAusfuehren(b.auftrag, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T(), speicher: null, frage: "x" });
const grund = (b) => b.pruefungen.at(-1).text;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" });
  rpcs.length = 0; gesendet.length = 0; geoeffnet.length = 0; anfAntwort = () => ({ neu: true, ohne_konto: [] });
});

const ANTRAEGE = [
  { id: "u1", typ: "urlaub", name: "Max Muster", von: "2026-12-28", bis: "2026-12-30", status: "offen" }, { id: "u2", typ: "urlaub", name: "Erika Beispiel", von: "2026-12-29", bis: "2026-12-31", status: "genehmigt" },
  { id: "u3", typ: "urlaub", name: "Erika Beispiel", von: "2026-11-02", bis: "2026-11-04", status: "genehmigt" }, { id: "k1", typ: "krank", name: "Stefan Probe", von: "2026-12-29", bis: "2026-12-29", status: "genehmigt" }];
const lesen = { antraege: async () => ANTRAEGE };
const sag = (satz, o = {}) => karte(alsBefehl(satz) || satz, { lesen, ...o });

it("Genehmige, Lehne ab, Kannst du … genehmigen : der offene Antrag der Person, dann ihr Schirm", async () => {
  for (const [satz, wort] of [["Genehmige den Urlaub von Max Muster", "genehmigen tust du dort"], ["Bitte genehmige den Urlaubsantrag von Max Muster", "genehmigen tust du dort"], ["Kannst du den Urlaub von Max Muster genehmigen?", "genehmigen tust du dort"], ["Lehne den Urlaub von Max Muster ab", "ablehnen tust du dort"], ["Kannst du den Urlaub von Max Muster ablehnen?", "ablehnen tust du dort"]]) {
    const b = await sag(satz); expect(b.buero.id, satz).toBe("urlaub_entscheiden"); expect(b.blockiert, satz).toBe(false); expect(b.auftrag.stufe).toBe("zeigen");
    expect(b.entwurf.zeilen).toEqual([["Offen", "1"], ["Nächster von", "Max Muster"], ["Zeitraum", "28.12.2026 bis 30.12.2026"], ["Schichten in dieser Zeit", "1: 28.12.2026, Hanau"], ["Gleichzeitig abwesend", "Erika Beispiel · Stefan Probe"]]);
    expect(b.auftrag.schritte[0].text, satz).toContain(wort); expect(JSON.stringify(b)).not.toMatch(/krank/i); expect((await ja(b)).ok).toBe(true); expect(geoeffnet.at(-1).view).toBe("urlaubverw");
  }
  expect(gesendet).toEqual([]); expect(rpcs).toEqual([]);
});
it("kein Antrag, ein fremder Name, nicht gelesen : gesagt, nie der Antrag einer anderen Person", async () => {
  expect(grund(await sag("Genehmige den Urlaub von Erika Beispiel"))).toContain("Von Erika Beispiel wartet kein Urlaubsantrag");
  const f = await sag("Genehmige den Urlaub von Nico Fremd"); expect(f.blockiert).toBe(true); expect(JSON.stringify(f.entwurf)).not.toContain("Max Muster");
  expect(grund(await sag("Genehmige den Urlaub von Max Muster", { lesen: { antraege: async () => null } }))).toContain("nicht gelesen");
});
it("Storniere : der genehmigte Urlaub ab heute, nie ein vergangener", async () => {
  for (const s of ["Storniere den Urlaub von Erika Beispiel", "Lösche den Urlaub von Erika Beispiel", "Kannst du den Urlaub von Erika Beispiel stornieren?"]) { const b = await sag(s); expect(b.buero.id, s).toBe("urlaub_stornieren"); expect(b.entwurf.zeilen).toEqual([["Person", "Erika Beispiel"], ["Genehmigter Urlaub", "29.12.2026 bis 31.12.2026"]]); expect((await ja(b)).ok).toBe(true); expect(geoeffnet.at(-1).view).toBe("urlaubverw"); }
  expect(grund(await sag("Storniere den Urlaub von Max Muster"))).toContain("kein genehmigter Urlaub"); expect(grund(await sag("Storniere den Urlaub"))).toContain("braucht die Person");
});
it("Trag Urlaub ein, melde krank : Person, Tage und Schichten, dann der Schirm", async () => {
  const b = await sag("Trag für Max Muster Urlaub vom 28.12. bis 30.12. ein"); expect(b.buero.id).toBe("urlaub_eintragen"); expect(b.entwurf.zeilen).toEqual([["Person", "Max Muster"], ["Zeitraum", "28.12.2026 bis 30.12.2026"], ["Schichten in dieser Zeit", "1: 28.12.2026, Hanau"], ["Gleichzeitig abwesend", "Erika Beispiel · Stefan Probe"]]); expect((await ja(b)).ok).toBe(true); expect(geoeffnet.at(-1).view).toBe("abwesenheiten");
  expect(grund(await sag("Trag für Max Muster Urlaub ein"))).toContain("den Zeitraum");
  for (const s of ["Trag Max Muster ab morgen krank ein", "Melde Max Muster heute krank"]) { const k = await sag(s); expect(k.buero.id, s).toMatch(/^krank/); expect(k.entwurf.zeilen[0]).toEqual(["Person", "Max Muster"]); }
});
it("eine Aufgabe, die Urlaub heißt, bleibt eine Aufgabe ; die Karte des Katalogs bleibt", () => { const w = (s) => bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }).buero.id; expect(w("Lehn die Aufgabe „Urlaub planen“ ab: keine Zeit")).toBe("ablehnen"); expect(w("Bereite die Genehmigung eines Urlaubs vor.")).toBe("urlaub"); expect(w("Trag eine Krankmeldung für Max Muster ein, von heute bis Freitag")).toBe("krank"); });
it("ohne den Schirm kein Auftrag ; mein eigener Urlaub und andere Sätze bleiben, wie sie waren ; Schalter aus : nichts", async () => {
  const K = { drole: "material", person: { name: "X" } }; for (const s of ["Genehmige den Urlaub von Max Muster", "Storniere den Urlaub von Erika Beispiel", "Trag für Max Muster Urlaub vom 28.12. bis 30.12. ein"]) { const b = await sag(s, { kontext: K }); expect(b.blockiert, s).toBe(true); expect(JSON.stringify(b.entwurf), s).not.toMatch(/28\.12|29\.12/); }
  for (const s of ["Trag die Urlaubstage von Max Muster ein", "Lösche die Urlaubsliste"]) expect(bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }), s).toBeNull();
  delete KARTE["josan:zwilling_eins_1223"]; expect(bueroBefehl("Genehmige den Urlaub von Max Muster", { welt: WELT, kontext: M })).toBeNull();
});
