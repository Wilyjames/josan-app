// S2 24.12 — Aufgaben, Ziele, Berichte par la phrase. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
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
const KOO = "state:koordination"; const T1 = (x = {}) => ({ id: "t1", titel: "Schlüssel zählen", status: "offen", besitzerRolle: "verwaltung", zugewiesenVon: "chefin", quelle: "zugewiesen", prioritaet: "normal", ...x }); const setz = (o) => { MEM[KOO] = { todos: [], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [], ...o }; };
const als = (drole) => ({ kontext: { drole, person: { name: "Eva Probe" } } }), k = (s, d = "master") => karte(s, als(d)), koo = async () => koordinationRepository.uebersicht({ drole: "master" }); const id = (b) => b && b.buero && b.buero.id;

it("une tâche : erledigt, in Arbeit, zurück, löschen, Text ; le retour remet l'ancien état", async () => {
  setz({ todos: [T1(), T1({ id: "t2", titel: "Ordner sortieren" })] }); const t = async (i = "t1") => (await koo()).todos.find((x) => x.id === i);
  for (const s of ["Die Aufgabe „Schlüssel zählen“ ist erledigt", "Hak die Aufgabe Schlüssel zählen ab", "Markier die Aufgabe Schlüssel als erledigt.", "Setz Aufgabe Schlüssel zählen auf fertig"]) { const b = await k(s, "verwaltung"); expect(id(b), s).toBe("aufgabe_stand"); gut(b); expect(JSON.stringify(b.entwurf.zeilen), s).toContain("Schlüssel zählen"); }
  const l = await ja(await k("Die Aufgabe „Schlüssel zählen“ ist erledigt", "verwaltung"), als("verwaltung").kontext); lief(l); expect((await t()).status).toBe("erledigt");
  const nb = await k("Gib die Aufgabe Schlüssel zählen zurück", "chefin"); expect(grund(nb)).toContain("Was fehlt noch"); const zr = await k("Gib die Aufgabe Schlüssel zählen zurück: einer fehlt", "chefin"); gut(zr); lief(await ja(zr, als("chefin").kontext)); expect((await t()).status).toBe("unzureichend");
  const f = await k("Fang die Aufgabe Ordner sortieren an", "verwaltung"); gut(f); const lf = await ja(f, als("verwaltung").kontext); lief(lf); expect((await t("t2")).status).toBe("in_arbeit"); expect((await zurueck(lf)).ok).toBe(true); expect((await t("t2")).status).toBe("offen");
  const w = await k("Schreib zur Aufgabe Ordner sortieren: der blaue fehlt", "verwaltung"); expect(id(w)).toBe("aufgabe_wort"); gut(w); lief(await ja(w)); expect((await t("t2")).nachrichten.at(-1).text).toBe("der blaue fehlt");
  expect(grund(await k("Lösch die Aufgabe Ordner sortieren", "chefin"))).toContain("Warum"); expect((await k("Lösch die Aufgabe Ordner sortieren, weil sie doppelt ist", "verwaltung")).blockiert).toBe(true); const x = await k("Lösch die Aufgabe Ordner sortieren, weil sie doppelt ist", "chefin"); gut(x); lief(await ja(x, als("chefin").kontext)); expect(await t("t2")).toBeUndefined();
});
it("un Termin se propose et s'accepte", async () => {
  setz({ todos: [T1()] }); const v = await k(`Schlag für die Aufgabe Schlüssel zählen den ${de(T(9))} vor`, "verwaltung"); expect(id(v)).toBe("aufgabe_termin"); gut(v); lief(await ja(v, als("verwaltung").kontext)); expect((await koo()).todos[0]).toMatchObject({ organisationStatus: "vorgeschlagen", organisationDeadline: T(9) });
  const a = await k("Nimm den Termin für die Aufgabe Schlüssel zählen an", "chefin"); gut(a); lief(await ja(a, als("chefin").kontext)); expect((await koo()).todos[0].organisationStatus).toBe("akzeptiert");
});
it("Ziele : le service meldet, celui qui a posé juge", async () => {
  setz({ ziele: [{ id: "z1", titel: "Alle Dokumente gültig", rolle: "verwaltung", periode: "woche", datum: T(0), status: "offen", gesetztVon: "teamleiter" }] }); const z = async () => (await koo()).ziele[0];
  const m = await k("Das Ziel Alle Dokumente gültig ist erreicht", "verwaltung"); expect(id(m)).toBe("ziel_stand"); gut(m); lief(await ja(m, als("verwaltung").kontext)); expect((await z()).status).toBe("gemeldet");
  const u = await k("Setz das Ziel Alle Dokumente gültig auf erreicht", "teamleiter"); gut(u); const l = await ja(u, als("teamleiter").kontext); lief(l); expect((await z()).status).toBe("erreicht"); expect((await zurueck(l)).ok).toBe(true); expect((await z()).status).toBe("offen");
  expect(id(await k("Setz das Wochenziel für die Verwaltung: Alle Dokumente sind am Freitag fertig", "teamleiter"))).toBe("ziel");
});
it("Berichte : gelesen, Archiv et retour ; qui ne lit pas les Berichte ne les range pas", async () => {
  setz({ berichte: [{ id: "b1", titel: "Woche 51", abteilung: "verwaltung", periode: "woche", datum: T(-3), status: "neu", text: "x" }] }); const b1 = async () => (await koo()).berichte[0];
  const g = await k("Setz den Bericht Woche 51 auf gelesen", "chefin"); expect(id(g)).toBe("bericht_stand"); gut(g); lief(await ja(g, als("chefin").kontext)); expect((await b1()).status).toBe("gelesen");
  const a = await k("Archivier den Bericht Woche 51", "chefin"); gut(a); const l = await ja(a, als("chefin").kontext); lief(l); expect((await b1()).archiviert).toBe(true); expect((await zurueck(l)).ok).toBe(true); expect((await b1()).archiviert).toBe(false); expect((await k("Archivier den Bericht Woche 51", "material")).blockiert).toBe(true);
});
it("les phrases voisines gardent leur geste", () => {
  const w = (s) => ((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero || {}).id;
  for (const [s, g] of [["Weise der Verwaltung eine Aufgabe zu: Bericht fertig machen, bis Montag", "aufgabe"], ["Verschieb die Aufgabe „Schlüssel zählen“ auf Dienstag", "frist"], ["Lehn die Aufgabe „Ordner sortieren“ ab: keine Zeit", "ablehnen"], ["Schreib den Wochenbericht: Alles erledigt", "bericht"]]) expect(w(s), s).toBe(g);
  for (const s of ["Welche Aufgaben sind erledigt?", "Wer hat das Ziel erreicht?", "Schick dem Team eine Nachricht: Aufgabe erledigt"]) expect(["aufgabe_stand", "ziel_stand", "bericht_stand"], s).not.toContain(w(s));
});
