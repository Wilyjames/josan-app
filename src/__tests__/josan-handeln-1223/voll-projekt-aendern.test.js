// S2 24.12 — un projet et ses Nachträge changent par la phrase, et se reprennent. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { projekteRepository } = await import("../../modules/projekte/repository.js");
const { isoWeek } = await import("../../lib/dates.js");

const JETZT = new Date(); const T = (n) => berlinTagPlus(berlinTag(JETZT), n); const de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }];
const mo = (() => { let d = T(14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })();
const KW = isoWeek(new Date(`${mo}T12:00:00Z`)); const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const block = (titel, kunde, anr, person) => ({ titles: sieben(() => titel), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr, kunde })), pers: [{ perDay: sieben((d) => (d < 2 ? { gemeldet: person.name, maId: person.id, funktion: "SA", status: "bestaetigt" } : {})) }] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [{ id: "k1", name: "Muster Bau GmbH", lnwTyp: "LNW-FWD" }] }, weeks: [{ tag: "KWx", monday: mo, blocks: [block("Hanau", "Muster Bau GmbH", "A-1", MA[0]), block("Kassel", "Probe Gleis AG", "A-2", MA[1])] }] } };
const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {} } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const wort = (b) => b.pruefungen.map((p) => p.text).join(" "); const gut = (b) => expect(b.blockiert, grund(b)).toBe(false); const lief = (l) => expect(l.ok, JSON.stringify(l.bericht)).toBe(true); const refus = (l) => l.bericht[0].refus.text;
const P = (x = {}) => ({ id: "p1", titel: "Hanau", kunde: "Muster Bau GmbH", pnr: "", anrs: ["A-1"], baustellen: ["Hanau"], zeitraum: {}, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, ...x }); const projekte = () => projekteRepository.liste();
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "projekte:nachtrag_zahlung": "an" }); });
const nt = (x = {}) => ({ id: "n1", nr: "N-001", projektId: "p1", betreff: "Zusatzschicht", betrag: 500, status: "erfasst", verlauf: [], ...x }); const nts = async () => (await projekteRepository.nachtraege()) || [];
const setzNt = (l) => { MEM["state:projekte"] = [P()]; MEM["state:nachtraege"] = l; }; const id = (s) => ((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero || {}).id;

it("Budget, Ende, Beginn, Kunde : la carte montre l'ancien et le nouveau, la porte écrit, le retour remet", async () => {
  MEM["state:projekte"] = [P({ zeitraum: { von: T(-10), bis: T(20) }, budget: { gesamt: 1000 } })]; const p = async () => (await projekte())[0];
  const b = await karte("Setz das Budget vom Projekt Hanau auf 85.000 Euro."); expect(b.buero.id).toBe("pj_feld"); gut(b); expect(JSON.stringify(b.entwurf.zeilen)).toMatch(/85\.000.*1\.000/u); const l = await ja(b); lief(l); expect((await p()).budget.gesamt).toBe(85000); expect((await zurueck(l)).ok).toBe(true); expect((await p()).budget.gesamt).toBe(1000);
  const v = await karte(`Verlängere das Projekt Hanau bis ${de(T(60))}`); gut(v); const lv = await ja(v); lief(lv); expect((await p()).zeitraum).toEqual({ von: T(-10), bis: T(60) }); expect((await zurueck(lv)).ok).toBe(true); expect((await p()).zeitraum.bis).toBe(T(20));
  const k = await karte("Ändere den Kunden vom Projekt Hanau auf Probe Gleis AG"); gut(k); lief(await ja(k)); expect((await p()).kunde).toBe("Probe Gleis AG");
  expect(grund(await karte(`Verlängere das Projekt Hanau bis ${de(T(-20))}`))).toContain("vor dem Beginn"); expect(grund(await karte("Setz das Budget vom Projekt Hanau auf 1.000 Euro"))).toContain("steht schon so");
});
it("quelqu'un a changé entre la carte et le « Ja » : rien n'est écrit", async () => {
  MEM["state:projekte"] = [P({ budget: { gesamt: 1000 } })]; const b = await karte("Setz das Budget vom Projekt Hanau auf 2.000 Euro"); await projekteRepository.aendern("p1", { budget: { gesamt: 1500 } }, "x"); const l = await ja(b); expect(l.ok).toBe(false); expect((await projekte())[0].budget.gesamt).toBe(1500);
  setzNt([nt()]); const c = await karte("Setz den Betrag vom Nachtrag N-001 auf 900 Euro"); await projekteRepository.nachtragAendern("n1", { betrag: 700 }, "x"); expect((await ja(c)).ok).toBe(false); expect((await nts())[0].betrag).toBe(700);
});
it("le Nachtrag avance : corriger, prüfen, einreichen, genehmigen, abrechnen, bezahlt", async () => {
  setzNt([nt()]); const eins = async () => (await nts())[0]; const geh = async (s, g, st) => { const b = await karte(s); expect(b && b.buero && b.buero.id, s).toBe(g); gut(b); const l = await ja(b); lief(l); if (st) expect((await eins()).status, s).toBe(st); return l; };
  const a = await geh("Setz den Betrag vom Nachtrag N-001 auf 1.200 Euro", "nt_angabe"); expect((await eins()).betrag).toBe(1200); expect((await zurueck(a)).ok).toBe(true); expect((await eins()).betrag).toBe(500);
  const p = await geh("Gib den Nachtrag N-001 zur Prüfung", "nt_schritt", "pruefung"); expect((await zurueck(p)).ok).toBe(true); expect((await eins()).status).toBe("erfasst"); await geh("Gib den Nachtrag N-001 zur Prüfung", "nt_schritt", "pruefung");
  await geh("Reich den Nachtrag N-001 beim Kunden ein", "nt_schritt", "eingereicht"); await geh("Genehmige den Nachtrag N-001.", "nt_schritt", "genehmigt");
  expect(grund(await karte("Rechne den Nachtrag N-001 ab"))).toContain("Mit welcher Rechnung"); await geh("Rechne den Nachtrag N-001 mit Rechnung RE-2026-114 ab", "nt_schritt", "abgerechnet");
  const b = await karte("Der Nachtrag N-001 ist bezahlt"); expect(b.buero.id).toBe("nt_bezahlt"); gut(b); lief(await ja(b)); expect(JSON.stringify(await eins())).toMatch(/über Wily/u);
});
it("ablehnen : un motif, et seule la Geschäftsführung ; plusieurs Nachträge : lequel ?", async () => {
  setzNt([nt({ status: "eingereicht" })]); expect(grund(await karte("Lehn den Nachtrag N-001 ab"))).toContain("Warum"); expect(grund(await karte("Lehn den Nachtrag N-001 ab, weil die Begründung fehlt", { kontext: { drole: "projektmanager", person: { name: "Eva Probe" } } }))).toContain("nur die Geschäftsführung");
  const b = await karte("Lehn den Nachtrag N-001 ab, weil die Begründung fehlt"); gut(b); lief(await ja(b)); expect((await nts())[0].status).toBe("abgelehnt");
  setzNt([nt(), nt({ id: "n2", nr: "N-002", betreff: "Anfahrt" })]); expect(grund(await karte("Gib den Nachtrag zur Prüfung"))).toContain("Welcher Nachtrag"); const z = await karte("Gib den Nachtrag Anfahrt zur Prüfung"); gut(z); expect(JSON.stringify(z.entwurf.zeilen)).toContain("N-002");
});
it("une variante s'accepte avec sa condition et sa raison", async () => {
  MEM["state:projekte"] = [P()]; const s = await karte(`Speichere die Variante A für Hanau: 5 SA vom ${de(T(40))} bis ${de(T(41))}, 22:00-06:00, weil der Kunde angefragt hat`); gut(s); lief(await ja(s));
  expect(grund(await karte("Nimm die Variante für Hanau an"))).toContain("Bedingung"); const b = await karte("Nimm die Variante für Hanau an: nur mit zwei Fahrzeugen, weil der Kunde den Termin hält"); expect(b.buero.id).toBe("var_annehmen"); gut(b); const l = await ja(b); lief(l); expect((await projekte())[0].varianten[0].status).toBe("angenommen"); expect((await zurueck(l)).ok).toBe(true); expect((await projekte())[0].varianten[0].status).toBe("verworfen");
});
it("les phrases voisines gardent leur geste", async () => {
  MEM["state:projekte"] = [P()]; for (const [s, g] of [["Setz das Projekt Hanau auf abgeschlossen", "projektab"], ["Schließ die Baustelle Hanau ab", "projektab"], ["Erstell einen Nachtrag für Hanau: Zusatzschicht, 500 Euro", "nachtrag"], ["Leg einen Nachtrag für Hanau an: Zusatzschicht, 500 Euro", "nachtrag"]]) expect(id(s), s).toBe(g);
  for (const s of ["Verlängere den Vertrag von Max Muster bis Ende Februar", "Verlängere die Miete vom Bagger bis Freitag", "Setz Max Muster am Montag auf die Baustelle Hanau", "Welches Budget hat das Projekt Hanau?"]) expect(id(s), s).not.toBe("pj_feld");
});
