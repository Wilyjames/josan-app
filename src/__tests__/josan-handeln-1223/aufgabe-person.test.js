// S2 24.12 — « Weise <personne> eine Aufgabe zu: … » : un collègue du bureau en son nom ; un Mitarbeiter de chantier : le message proposé. Même monde inventé que voll-projekt.
// JOSAN HANDELN 12 (24.12.2026) — Projekte und Leistungsnachweise : anlegen, abschließen, Nachtrag, Kundentermin, LN einer Woche. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const GERAET = { json: [], pdf: [] };
vi.mock("../../lib/dokument/geraet.js", async (o) => ({ ...(await o()), nachweisPaketHerunterladen: async (m) => { GERAET.json.push(m); return true; }, nachweisPaketPdfHerunterladen: async (m) => { GERAET.pdf.push(m); return "x.pdf"; } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { projekteRepository } = await import("../../modules/projekte/repository.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { SMART_KATALOG } = await import("../../lib/smart/katalog.js");
const { alsBefehl } = await import("../../lib/assistent/hoeflich1224.js");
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
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });


const BUERO = [{ name: "Eva Probe", drole: "verwaltung", kontoId: "k-eva" }, { name: "Jan Übung", drole: "fuhrpark", kontoId: null }], L = { kollegen: async () => BUERO }, k = (s, lesen = L) => karte(s, { lesen });
it("un collègue : la tâche porte son nom et son Abteilung ; exécutée, puis reprise", async () => {
  for (const s of ["Weise Eva Probe eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099", "Gib Eva Probe eine Aufgabe: Vertrag prüfen, bis 12.01.2099", "Aufgabe für Eva: Vertrag prüfen, bis 12.01.2099"]) { const b = await k(s); gut(b); expect(Object.fromEntries(b.entwurf.zeilen)).toMatchObject({ An: "Eva Probe, Verwaltung", Aufgabe: "Vertrag prüfen" }); }
  const lauf = await ja(await k("Weise Eva Probe eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099")); lief(lauf); const alle = async () => (await koordinationRepository.uebersicht({ drole: "master" })).todos;
  expect((await alle())[0]).toMatchObject({ titel: "Vertrag prüfen", besitzerRolle: "verwaltung", besitzerName: "Eva Probe", besitzerId: "k-eva", status: "zugewiesen" }); expect((await zurueck(lauf)).ok).toBe(true);
});
it("sans compte connu : l'Abteilung et le nom ; une Abteilung dite reste comme avant", async () => {
  const lauf = await ja(await k("Weise Jan Übung eine Aufgabe zu: Bus waschen, bis 12.01.2099")); lief(lauf); expect((await koordinationRepository.uebersicht({ drole: "master" })).todos[0]).toMatchObject({ besitzerRolle: "fuhrpark", besitzerName: "Jan Übung", besitzerId: null });
  const b = await k("Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099"); gut(b); expect(b.entwurf.zeilen[0]).toEqual(["An", "Verwaltung"]);
});
it("un Mitarbeiter de chantier : pas de liste, le message tout prêt ; personne : la question ; pas lu : dit", async () => {
  const b = await k("Weise Max Muster eine Aufgabe zu: Werkzeug zählen, bis Freitag"); expect(b.blockiert).toBe(true); expect(b.antwort.vorschlaege[0].frage).toBe("Schick Max Muster eine Nachricht: Werkzeug zählen, bis Freitag");
  expect(grund(await k("Weise eine Aufgabe zu: Werkzeug zählen"))).toContain("Abteilung oder die Person"); expect(grund(await k("Weise Max Muster eine Aufgabe zu: Werkzeug zählen", { kollegen: async () => null }))).toContain("nicht gelesen");
});
