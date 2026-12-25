// S2 24.12 — deux ordres dans une phrase : une carte, un « Ja » ; si l'un échoue, la carte le nomme et le suivant ne part pas. Vraies portes, monde inventé de voll-projekt.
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


const { zusammenBefehl, zusammenLesen } = await import("../../modules/assistent/zusammen1224.js"); const { teileOrdre, korrigiert } = await import("../../modules/assistent/korrektur1224.js"); const { vorJaNeuLesen } = await import("../../modules/assistent/handelnFrisch.js");
const einzeln = (s) => bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }), O = { welt: WELT, kontext: M, jetzt: JETZT, tueren: {} };
const eins = async (q) => { const t = teileOrdre(q, (s) => !!einzeln(s), WELT), z = t && zusammenBefehl(t, einzeln, { satz: q, welt: WELT }); return z && zusammenLesen(z, O); };
const ZWEI = "Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099. Dann weise dem Fuhrpark eine Aufgabe zu: Bus waschen, bis 13.01.2099";
const alle = async () => (await koordinationRepository.uebersicht({ drole: "master" })).todos.map((t) => t.titel).sort();
it("deux ordres : une carte, les deux dessus ; un « Ja » les fait ; « Rückgängig » reprend les deux", async () => {
  const b = await eins(ZWEI); gut(b); expect(b.titel).toBe("Zwei Aufträge"); expect(b.entwurf.zeilen.filter(([k]) => /Auftrag$/.test(k))).toEqual([["1. Auftrag", "Aufgabe zuweisen"], ["2. Auftrag", "Aufgabe zuweisen"]]); expect(b.auftrag.schritte).toHaveLength(2);
  expect(await vorJaNeuLesen(b, O)).toBeNull(); const lauf = await ja(b); lief(lauf); expect(await alle()).toEqual(["Bus waschen", "Vertrag prüfen"]); expect((await zurueck(lauf)).ok).toBe(true); expect(await alle()).toEqual([]);
});
it("le deuxième échoue : nommé, le premier reste fait et se reprend ; le premier échoue : le deuxième ne part pas", async () => {
  const b = await eins(ZWEI), brich = (n) => ({ ...b.auftrag, schritte: b.auftrag.schritte.map((s, i) => (i === n ? { ...s, porte: "gibtEsNicht" } : s)) }), stand = (l) => l.bericht.map((x) => x.stand);
  const z = await ja({ auftrag: brich(1) }); expect(z.ok).toBe(false); expect(stand(z)).toEqual(["durch", "gescheitert"]); expect(z.bericht[1].text).toContain("Fuhrpark"); expect(await alle()).toEqual(["Vertrag prüfen"]); await zurueck(z); expect(await alle()).toEqual([]);
  const e = await ja({ auftrag: brich(0) }); expect(stand(e)).toEqual(["gescheitert", "nicht_versucht"]); expect(await alle()).toEqual([]);
});
it("« … und sag ihm Bescheid » : le texte vient de l'ordre, la personne le lit avant le « Ja »", async () => {
  const q = "Weise Max Muster eine Aufgabe zu: x und sag ihm Bescheid"; expect(teileOrdre("Trag eine Krankmeldung für Max Muster ein, vom 28.12.2098 bis 29.12.2098, und sag ihm Bescheid", (s) => !!einzeln(s), WELT)).toEqual(["Trag eine Krankmeldung für Max Muster ein, vom 28.12.2098 bis 29.12.2098", "sag Max Muster Bescheid"]); expect(q).toBeTruthy();
  const b = await eins("Trag eine Krankmeldung für Max Muster ein, vom 28.12.2098 bis 29.12.2098, und sag ihm Bescheid"); const z = b.entwurf.zeilen.map((x) => x.join(": ")); expect(z).toContain("2. Auftrag: Bescheid sagen"); expect(z).toContain("An: Max Muster"); expect(z.find((x) => x.startsWith("Text: "))).toContain("28.12.2098"); if (!b.blockiert) expect(b.auftrag.schritte.at(-1)).toMatchObject({ porte: "sende", args: { an: "ma:m1" } });
});
it("il manque un mot au deuxième : la carte dit auquel, la réponse courte va à celui-là", async () => {
  const b = await eins("Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099. Dann ordne den Scan der Baustelle Hanau zu"); expect(b.blockiert).toBe(true); expect(b.frageTeil).toBe(1); expect(grund(b)).toMatch(/^Beim 2\. Auftrag: /u);
  const frage = { ...b, zusammen: b.zusammen.map((t, i) => (i === 1 ? { ...t, gelesen: { ...t.gelesen, pruefungen: [{ art: "halt", stand: "verweigert", text: "Welche Woche? Zum Beispiel: KW 52" }] } } : t)) };
  const r = korrigiert("KW 52", { text: "x", stand: "offen", befehl: frage }, { welt: WELT }); expect(r.satz).toBe("Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis 12.01.2099. Dann ordne den Scan der Baustelle Hanau zu KW 52"); expect(teileOrdre(r.satz, (s) => !!einzeln(s), WELT)).toHaveLength(2);
});
it("un ordre qui ouvre un écran ne se réunit pas : chacun garde sa carte", () => { expect(zusammenBefehl(["Such einen Ersatz für Max Muster am 28.12.", "Weise der Verwaltung eine Aufgabe zu: A, bis 12.01.2099"], einzeln, { welt: WELT })).toBeNull(); expect(zusammenBefehl(["Weise der Verwaltung eine Aufgabe zu: A"], einzeln)).toBeNull(); });
