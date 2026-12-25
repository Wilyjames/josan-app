// JOSAN · FICHE UND VERTRAG NACH DEM « JA » (A6, 24.12.2026) : Telefon, E-Mail, Vertragsart, Wochenstunden, Urlaubskonto ; einzeln, zu mehreren, zurück. Erfundene Namen.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = [], MONAT = { zu: "" };
vi.mock("../../modules/lohn/vertragAbFrage.js", async (o) => ({ ...(await o()), vertragMonatZu: async () => MONAT.zu }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: { neu: true }, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { packWeek } = await import("../../lib/woche.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { alsBefehl } = await import("../../lib/assistent/hoeflich1224.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { vertragsartIm } = await import("../../modules/assistent/voll1224/personalAkte.js");

const MA = [{ id: "m1", name: "Max Muster", vertrag: "vollzeit_168", tel: "4917011111111" }, { id: "m2", name: "Erika Beispiel", vertrag: "vollzeit_168" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, monday, titel, dMax, dErika) => ({ tag, monday, blocks: [{ titles: tage((d) => (d === dMax || d === dErika ? titel : "")), days: tage((d) => (d === dMax || d === dErika ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [
  { perDay: tage((d) => (d === dMax ? { gemeldet: "Max Muster", maId: "m1", funktion: "SA" } : {})) }, { perDay: tage((d) => (d === dErika ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SI" } : {})) }] }] });
const WOCHEN = [woche("21.12-27.12.26", "2026-12-21", "Fulda", 0, 2), woche("28.12-03.01.27", "2026-12-28", "Hanau", 0, 1), woche("04.01-10.01.27", "2027-01-04", "Hanau", 0, 1)];
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: WOCHEN } };
const JETZT = new Date("2026-12-24T09:00:00Z");
const P = (drole, name = "Vera Büro") => ({ drole, person: { name } }), V = P("verwaltung"), L = P("lohn", "Lea Lohn");
const optionen = (kontext) => ({ welt: WELT, kontext, jetzt: JETZT, lesen: {} });
const sag = async (satz, kontext = V) => { setVerlaufAkteur({ name: kontext.person.name, drole: kontext.drole }); const b = bueroBefehl(alsBefehl(satz) || satz, optionen(kontext)); return b && b.buero ? bueroLesen(b, optionen(kontext)) : b; };
const T = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, kontext = V) => auftragAusfuehren(b.auftrag, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T(), speicher: null, frage: "x" });
const zurueck = (lauf, kontext = V) => rueckgaengigAusfuehren(lauf, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T() });
const halt = (b) => { expect(b.blockiert, JSON.stringify(b.pruefungen)).toBe(true); return b.pruefungen.at(-1).text; };
const ma = (id) => MEM["app:stammdaten"].mitarbeiter.find((m) => m.id === id);
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); rpcs.length = 0; MONAT.zu = "";
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "lohn:vertrag_ab_datum_1223": "an" }); setVerlaufAkteur({ name: "Vera Büro", drole: "verwaltung" });
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] }); await sSet("state:verwaltung", { urlaubKonto: { m1: { jahr: 2026, anspruch: 24, genommen: 5, uebertrag: 0, gebuchteAntraege: {} } } });
});

it("Telefon, E-Mail, Eintritt : alt und neu auf der Karte, nach dem Ja geschrieben, rückgängig stellt den alten Wert zurück", async () => {
  for (const s of ["Ändere die Telefonnummer von Max Muster auf 0170 2222222", "Trag bei Max Muster die Telefonnummer 0170 2222222 ein", "Kannst du die Telefonnummer von Max Muster auf 0170 2222222 ändern?", "Die Handynummer von Max Muster ist jetzt 0170 2222222"]) { const b = await sag(s); expect(b.blockiert, s + JSON.stringify(b.pruefungen)).toBe(false); expect(b.auftrag.schritte[0].args, s).toMatchObject({ maId: "m1", feld: "tel", neu: "491702222222" }); }
  const r = await ja(await sag("Ändere die Telefonnummer von Max Muster auf 0170 2222222")); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); expect(ma("m1").tel).toBe("491702222222"); expect(ma("m2")).toMatchObject({ name: "Erika Beispiel" });
  expect((await zurueck(r)).ok).toBe(true); expect(ma("m1").tel).toBe("4917011111111");
  expect((await sag("Setz den Eintritt von Erika Beispiel auf 01.02.2027")).auftrag.schritte[0].args).toMatchObject({ feld: "eintritt", neu: "2027-02-01" }); expect(halt(await sag("Setz den Geburtstag von Erika Beispiel auf 31.02.1990"))).toContain("kein gültiger Tag"); expect(halt(await sag("Ändere die E-Mail von Erika Beispiel auf erika"))).toContain("nicht vollständig");
  expect(halt(await sag("Ändere die Telefonnummer von Max Muster auf 0170 2222222", P("material")))).toContain("ändert dein Profil nicht");
});
it("inzwischen geändert : nichts wird überschrieben", async () => { const b = await sag("Ändere die Telefonnummer von Max Muster auf 0170 2222222"); await sSet("app:stammdaten", { ...MEM["app:stammdaten"], mitarbeiter: MEM["app:stammdaten"].mitarbeiter.map((m) => (m.id === "m1" ? { ...m, tel: "4917033333333" } : m)) }); const r = await ja(b); expect(r.ok).toBe(false); expect(ma("m1").tel).toBe("4917033333333"); });
it("Vertragsart ab einem Tag, für zwei zugleich ; abgeschlossener Monat ; ohne Recht ; rückgängig", async () => {
  expect(vertragsartIm("auf Teilzeit 80 um").l.map((v) => v.id)).toEqual(["teilzeit_80"]); expect(vertragsartIm("auf Vollzeit").l).toHaveLength(1); expect(vertragsartIm("auf Minijob").l).toHaveLength(2);
  const b = await sag("Stell Max Muster und Erika Beispiel ab 01.02. auf Teilzeit 80 um", L); expect(b.blockiert, JSON.stringify(b.pruefungen)).toBe(false); expect(b.auftrag.schritte[0].args).toMatchObject({ neu: "teilzeit_80", ab: "2027-02-01" }); const r = await ja(b, L); expect(r.ok, JSON.stringify(r.bericht)).toBe(true);
  expect(ma("m1")).toMatchObject({ vertrag: "teilzeit_80", vertragVerlauf: [{ bis: "2027-01-31", vertrag: "vollzeit_168" }] }); expect(ma("m2").vertrag).toBe("teilzeit_80"); expect((await zurueck(r, L)).ok).toBe(true); expect(ma("m1").vertrag).toBe("vollzeit_168"); expect(ma("m1").vertragVerlauf).toBeUndefined();
  expect((await sag("Ändere den Vertrag von Max Muster auf Teilzeit 100", L)).auftrag.schritte[0].args.ab).toBe("2027-01-01"); expect(halt(await sag("Stell Max Muster auf Teilzeit um", L))).toContain("Mehrere Vertragsarten"); expect(halt(await sag("Stell Max Muster ab 01.02. auf Teilzeit 80 um", P("material")))).toContain("ändert dein Profil nicht");
  MONAT.zu = "Der Monat ist geschlossen."; expect(halt(await sag("Stell Max Muster ab 01.12. auf Teilzeit 80 um", L))).toContain("geschlossen"); expect((await ja(b, L)).ok).toBe(false); expect(ma("m1").vertrag).toBe("vollzeit_168");
});
it("Wochenstunden und Urlaubskonto", async () => {
  const w = await ja(await sag("Setz die Wochenstunden von Max Muster auf 35 ab 01.02.", L), L); expect(w.ok, JSON.stringify(w.bericht)).toBe(true); expect(JSON.stringify(MEM)).toContain('"m1":[{"ab":"2027-02-01","stunden":35}]'); expect((await zurueck(w, L)).ok).toBe(true); expect(JSON.stringify(MEM)).not.toContain('"stunden":35');
  const b = await sag("Setz den Urlaubsanspruch von Max Muster auf 28 Tage"); expect(b.entwurf.zeilen).toEqual([["Person", "Max Muster"], ["Jahr", "2026"], ["Urlaubsanspruch bisher", "24 Tage"], ["Urlaubsanspruch neu", "28 Tage"]]); const k = await ja(b); expect(k.ok, JSON.stringify(k.bericht)).toBe(true); expect(MEM["state:verwaltung"].urlaubKonto.m1).toMatchObject({ anspruch: 28, genommen: 5 }); await zurueck(k); expect(MEM["state:verwaltung"].urlaubKonto.m1.anspruch).toBe(24);
  expect(halt(await sag("Setz den Urlaubsanspruch von Max Muster auf 28 Tage", P("material")))).toContain("ändert dein Profil nicht"); const neu = await sag("Setz den Urlaubsanspruch von Erika Beispiel auf 28 Tage"); expect(neu.entwurf.zeilen.at(-1)).toEqual(["Urlaubskonto", "wird neu angelegt"]); const n = await ja(neu); expect(n.ok, JSON.stringify(n.bericht)).toBe(true); expect(MEM["state:verwaltung"].urlaubKonto.m2).toMatchObject({ anspruch: 28 }); expect((await zurueck(n)).ok).toBe(true); expect((MEM["state:verwaltung"].urlaubKonto.m2 || {}).anspruch || "").toBe("");
});
it("Entfernen : die Schichten stehen da, getan wird es im Schirm", async () => { const b = await sag("Entferne den Mitarbeiter Max Muster"); expect(b.auftrag.schritte[0].porte).toBe("gehZu"); expect(b.entwurf.zeilen[1][1]).toContain("2: 28.12.2026, Hanau"); });
it("andere Sätze bleiben, wie sie waren", () => { for (const s of ["Ändere die Adresse der Baustelle Hanau", "Setz die Frist der Aufgabe auf Freitag", "Setz den Urlaub fest", "Welche Telefonnummer hat Max Muster?"]) { const b = bueroBefehl(s, { welt: WELT, kontext: P("master"), jetzt: JETZT }); expect(String(b && b.buero && b.buero.id), s).not.toMatch(/^(person_|vertragsart|wochenstunden|urlaubskonto)/); } });
