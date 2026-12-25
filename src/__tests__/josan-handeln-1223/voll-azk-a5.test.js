// A5 (24.12.2026) — das Arbeitszeitkonto als Auftrag : auszahlen, vortragen, das Minus ausgleichen. Jeder Auftrag nach dem « Ja », durch die echte Tür, mit Zurück. Erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { azkMonatsentscheidAm } = await import("../../modules/lohn/azkMonatsentscheidRegel.js");

const JETZT = new Date("2026-12-16T09:00:00Z"); const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Probe" }];
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [] } }; const L = { drole: "lohn", person: { name: "Lo Lohn" } };
const zeile = (x) => ({ maId: "m1", name: "Max Muster", soll: 160, ist: 170, defizit: 0, saldoVor: 12, neu: 12, vormonatVerfuegbar: 0, vormonatVorschlagH: 0, entscheidVormonat: null, einbehalten: 0, folgeVorschlag: 0, entscheidFolge: null, entscheidAbbau: null, abbauVorschlag: 0, ...x });
const monat = (azk, x = {}) => ({ lohnMonat: async (m) => ({ darf: true, jePerson: true, monat: m, res: { rows: [] }, freigaben: {}, abschluss: {}, azk, ...x }) });
const karte = (satz, lesen, kontext = L) => { const b = bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext, jetzt: JETZT, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Lo Lohn", rolle: "lohn" }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Lo Lohn" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const z = (b, k) => (b.entwurf.zeilen.find((x) => x[0] === k) || [])[1];
const gilt = (m, feld) => { const e = azkMonatsentscheidAm(MEM["state:azkeinstellungen"] || [], m, "m1")[feld]; return e ? e.wert : null; };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); MEM["app:stammdaten"] = { mitarbeiter: MA.map((m) => ({ ...m })), kunden: [] }; });

it("auszahlen : der Aufbau dieses Monats fließt im Folgemonat ; die Regel schlug « vortragen » vor ; mit Zurück", async () => {
  const b = await karte("Zahl Max Muster die Überstunden im November aus", monat([zeile({ einbehalten: 8, folgeVorschlag: 0 })])); expect(b.buero.id).toBe("azk-auszahlen"); expect(b.blockiert, grund(b)).toBe(false);
  expect(z(b, "Monat")).toBe("November 2026"); expect(z(b, "Aufbau aus November 2026")).toBe("8 Std."); expect(z(b, "Entscheid")).toBe("auszahlen: 8 Std.");
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(gilt("2026-12", "vormonatAufbau")).toBe("auszahlen"); expect((await zurueck(lauf)).ok).toBe(true); expect(gilt("2026-12", "vormonatAufbau")).toBe(null);
});
it("auszahlen : der einbehaltene Aufbau des Vormonats fließt in diesem Monat ; ein Teil in Stunden ; zu viel wird nicht geschrieben", async () => {
  const L1 = monat([zeile({ vormonatVerfuegbar: 10, vormonatVorschlagH: 0 })]);
  const b = await karte("Zahl Max Muster 4 Überstunden im November aus", L1); expect(b.blockiert, grund(b)).toBe(false); expect(z(b, "Entscheid")).toBe("auszahlen: 4 Std."); const lauf = await ja(b); expect(lauf.ok).toBe(true); expect(gilt("2026-11", "vormonatAufbau")).toBe(4);
  expect(grund(await karte("Zahl Max Muster 40 Überstunden im November aus", L1))).toContain("höchstens 10 Std.");
});
it("was schon so ist, wird gesagt, nicht geschrieben ; ohne Bewegung, ohne Person, im geschlossenen Monat fragt die Karte", async () => {
  expect(grund(await karte("Zahl Max Muster die Überstunden im November aus", monat([zeile({ vormonatVerfuegbar: 10, vormonatVorschlagH: 10 })])))).toContain("schon der Vorschlag der Regel");
  expect(grund(await karte("Zahl Max Muster die Überstunden im November aus", monat([zeile({})])))).toContain("keine Überstunden"); expect(grund(await karte("Zahl Erika Beispiel die Überstunden im November aus", monat([zeile({})])))).toContain("keine Mehr- oder Minusstunden");
  expect(grund(await karte("Zahl die Überstunden aus", monat([])))).toContain("Für wen?"); expect(grund(await karte("Zahl Max Muster die Überstunden im November aus", monat([zeile({ einbehalten: 8 })], { abschluss: { "2026-11": { status: "geschlossen" } } })))).toContain("abgeschlossen");
  expect(grund(await karte("Zahl Max Muster die Überstunden im November aus", monat([zeile({ einbehalten: 8 })], { jePerson: false })))).toContain("Beträge je Person");
});
it("vortragen : die Stunden bleiben im Konto ; das Minus ausgleichen, wenn die Person unter dem Soll liegt und das Konto etwas hat", async () => {
  const v = await karte("Trag die Überstunden von Max Muster im November vor", monat([zeile({ vormonatVerfuegbar: 10, vormonatVorschlagH: 10 })])); expect(v.buero.id).toBe("azk-vortragen"); expect(v.blockiert, grund(v)).toBe(false); expect((await ja(v)).ok).toBe(true); expect(gilt("2026-11", "vormonatAufbau")).toBe("vortragen");
  expect((await karte("Zahl die Überstunden von Max Muster nicht aus", monat([zeile({ vormonatVerfuegbar: 10, vormonatVorschlagH: 10 })]))).buero.id).toBe("azk-vortragen");
  const l = await karte("Gleich das Minus von Max Muster im November nicht aus", monat([zeile({ ist: 150, defizit: 10, saldoVor: 12 })])); expect(l.buero.id).toBe("azk-minus-lassen"); expect(l.blockiert).toBe(false); expect(l.auftrag.schritte[0].args).toMatchObject({ feld: "abbau", wert: "vortragen" }); expect((await karte("Lass die Minusstunden von Max Muster im November stehen", monat([zeile({ ist: 150, defizit: 10, saldoVor: 12, entscheidAbbau: { wert: "vortragen", eintrag: {} } })]))).blockiert).toBe(true);
  const a = await karte("Gleiche das Minus von Max Muster im November aus dem Konto aus", monat([zeile({ ist: 150, defizit: 10, saldoVor: 12, entscheidAbbau: { wert: "vortragen", eintrag: {} } })])); expect(a.buero.id).toBe("azk-ausgleichen");
  expect(a.blockiert, grund(a)).toBe(false); expect(z(a, "Unter dem Soll")).toBe("10 Std.");
  expect(grund(await karte("Gleiche das Minus von Max Muster im November aus dem Konto aus", monat([zeile({})])))).toContain("nicht unter dem Soll");
});
it("nur wer im Lohn schreiben darf ; eine Frage bleibt eine Frage", async () => {
  for (const s of ["Wie viele Überstunden hat Max Muster?", "Wer zahlt die Überstunden aus?"]) expect((bueroBefehl(s, { welt: WELT, kontext: L, jetzt: JETZT }) || {}).buero, s).toBeUndefined();
  const b = await karte("Zahl Max Muster die Überstunden im November aus", monat([zeile({ einbehalten: 8 })]), { drole: "unterkunft", person: { name: "U" } }); expect(!b || !b.buero || b.blockiert).toBe(true);
});
