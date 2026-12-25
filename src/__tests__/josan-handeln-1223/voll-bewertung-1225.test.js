// Z3 25.12.2026 — jeder Knopf des Schirms « Notation » lässt sich sagen : Vorfall, Schuldfrage, Vorschlag, Punkt ; Karte, « Ja », Rückgängig. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { notationRepository: no } = await import("../../modules/notation/repository.js");

const JETZT = new Date(), T = (n) => berlinTagPlus(berlinTag(JETZT), n), de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }], WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA }, weeks: [{ tag: "KWx", monday: (() => { let d = new Date(); while (d.getUTCDay() !== 1) d = new Date(d.getTime() - 864e5); return d.toISOString().slice(0, 10); })(), blocks: ["Hanau", "Kassel"].map((t) => ({ titles: Array(7).fill(t), days: Array.from({ length: 7 }, () => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } }, Q = { drole: "qm", person: { name: "Quin Prüfer" } }, C = { drole: "chefin", person: { name: "Cora Chef" } }, V = { drole: "verwaltung", person: { name: "Vera Akte" } };
const karte = (satz, k = Q, welt = WELT) => { const b = bueroBefehl(satz, { welt, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext: k, jetzt: JETZT, lesen: {} }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ja = (b, k = Q) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l, k = Q) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: k.person.name } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "", zeilen = (b) => Object.fromEntries(b.entwurf.zeilen);
const tu = async (satz, id, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, `${satz} → ${grund(b)} ${JSON.stringify(b.entwurf)}`).toBe(false); const l = await ja(b, k); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); return { b, l }; };
const fehlt = async (satz, id, wort, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, satz).toBe(true); expect(grund(b), satz).toContain(wort); return b; };
const stand = () => no.uebersicht(), E = { drole: "einsatzleiter", person: { name: "Ella Leitung" } };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it("Vorfall : erfassen, erledigt, löschen ; das Erste und das Zweite gehen zurück", async () => {
  await fehlt("Erfasse einen Vorfall in Hanau", "bw-neu", "was passiert ist", E); const { b, l } = await tu("Erfasse einen Vorfall in Hanau: Warnweste nicht getragen, Max Muster", "bw-neu", E); expect(zeilen(b)).toMatchObject({ Baustelle: "Hanau", Vorfall: "Warnweste nicht getragen", Betroffen: "Max Muster" });
  expect((await stand()).stellungnahmen[0]).toMatchObject({ baustelle: "Hanau", betreff: "Warnweste nicht getragen", verursacher: ["m1"], status: "offen", erstelltVon: "Ella Leitung" }); expect((await stand()).bewertungEreignisse).toEqual([]); expect((await zurueck(l, E)).ok).toBe(true); expect((await stand()).stellungnahmen).toEqual([]);
  await tu("Öffne eine Stellungnahme zu Hanau: Helm fehlte, Max Muster", "bw-neu", E); await tu("Erfasse einen Vorfall in Kassel: Werkzeug verloren, Erika Beispiel", "bw-neu", E);
  const w = await fehlt("Die Stellungnahme ist erledigt", "bw-erledigt", "Welchen Vorfall", E); expect(w.entwurf.zeilen).toHaveLength(2); const z = await tu("Die Stellungnahme zu Hanau ist erledigt", "bw-erledigt", E); expect(zeilen(z.b)["Noch ohne Antwort"]).toBe("Max Muster"); const hanau = async () => (await stand()).stellungnahmen.find((s) => s.baustelle === "Hanau");
  expect((await hanau()).status).toBe("erledigt"); expect((await zurueck(z.l, E)).ok).toBe(true); expect((await hanau()).status).toBe("offen");
  await fehlt("Lösche den Vorfall in Hanau", "bw-loeschen", "Warum", E); await tu("Lösche den Vorfall in Hanau: doppelt erfasst", "bw-loeschen", E); expect(await hanau()).toBeUndefined(); expect((await stand()).stellungnahmen).toHaveLength(1);
});
it("Schuldfrage : ohne Begründung kein Verschulden ; der Abzug kommt und geht mit der Entscheidung", async () => {
  await tu("Erfasse einen Vorfall in Hanau: Warnweste nicht getragen, Max Muster", "bw-neu", E); await fehlt("Max Muster hat den Vorfall in Hanau verschuldet", "bw-schuld", "Begründung", E); await fehlt("Erika Beispiel hat den Vorfall in Hanau verschuldet: war dabei", "bw-schuld", "in keinem Vorfall genannt", E);
  const { b, l } = await tu("Max Muster hat den Vorfall in Hanau verschuldet: Weste lag im Auto", "bw-schuld", E); expect(b.auftrag.schritte.length).toBeGreaterThan(0); expect((await stand()).bewertungEreignisse).toMatchObject([{ mitarbeiterId: "m1", quelle: "stellungnahme", delta: -5 }]);
  expect((await zurueck(l, E)).ok).toBe(true); expect((await stand()).bewertungEreignisse).toEqual([]); await tu("Max Muster trägt keine Schuld am Vorfall in Hanau", "bw-schuld", E); expect((await stand()).stellungnahmen[0].schuldfrage.m1.status).toBe("kein_verschulden"); await fehlt("Max Muster trägt keine Schuld am Vorfall in Hanau", "bw-schuld", "schon entschieden", E);
});
it("die Antwort aus dem Gespräch : steht im Vorfall ; haben alle geantwortet, ist er erledigt", async () => {
  await tu("Erfasse einen Vorfall in Hanau: Helm fehlte, Max Muster", "bw-neu", E); await fehlt("Trag die Antwort von Max Muster zum Vorfall in Hanau ein", "bw-antwort", "Was hat", E);
  await tu("Trag die Antwort von Max Muster zum Vorfall in Hanau ein: Helm lag im Auto", "bw-antwort", E); expect((await stand()).stellungnahmen[0]).toMatchObject({ status: "erledigt", antworten: { m1: { text: "Helm lag im Auto", erfasstVon: "Ella Leitung" } } });
});
it("Vorschlag und Punkt : angenommen nur mit Begründung ; ein Punkt kommt und geht", async () => {
  await no.faktVorschlagen({ mitarbeiterId: "m1", quelle: "puenktlichkeit", refId: "c1", notiz: "18 Minuten zu spät" }).catch(() => null); const v = (await stand()).notenVorschlaege || [];
  if (v.length) { await fehlt("Nimm den Notenvorschlag für Max Muster an", "bw-vorschlag", "Warum", E); await tu("Nimm den Notenvorschlag für Max Muster an: kam ohne Anruf", "bw-vorschlag", E); expect((await stand()).notenVorschlaege[0].status).toBe("angenommen"); }
  await fehlt("Lehne den Notenvorschlag für Erika Beispiel ab", "bw-vorschlag", "wartet kein Vorschlag", E); const n = (await stand()).bewertungEreignisse.length;
  await fehlt("Trag in die Bewertung von Max Muster ein: war unfreundlich", "bw-punkt", "Gründe", E); const { l } = await tu("Trag in die Bewertung von Erika Beispiel ein: Tankbeleg fehlt", "bw-punkt", E); expect((await stand()).bewertungEreignisse.at(-1)).toMatchObject({ mitarbeiterId: "m2", quelle: "tankbeleg_fehlt", erstelltVon: "Ella Leitung" });
  expect((await zurueck(l, E)).ok).toBe(true); expect((await stand()).bewertungEreignisse).toHaveLength(n); await tu("Trag in die Bewertung von Erika Beispiel ein: Tankbeleg fehlt", "bw-punkt", E); await fehlt("Nimm den Abzug in der Bewertung von Erika Beispiel zurück", "bw-punkt-weg", "Warum", E); await tu("Nimm den Abzug in der Bewertung von Erika Beispiel zurück: Beleg ist da", "bw-punkt-weg", E); expect((await stand()).bewertungEreignisse).toHaveLength(n);
});
it("Rechte, Fragen, nicht gelesen : wer den Knopf nicht hat, schreibt nichts", async () => {
  await tu("Erfasse einen Vorfall in Hanau: Helm fehlte, Max Muster", "bw-neu", E); for (const d of ["lohn", "kraftstoff", "teamleiter", "qm"]) { const b = await karte("Lösche den Vorfall in Hanau: doppelt", { drole: d, person: { name: "Eva Probe" } }); expect(!b || b.blockiert, d).toBe(true); }
  for (const s of ["Welche Stellungnahmen sind offen?", "Wer ist schuld am Vorfall in Hanau?", "Wie ist die Bewertung von Max Muster?", "Gibt es einen Vorfall in Hanau?"]) { const b = bueroBefehl(s, { welt: WELT, kontext: E, jetzt: JETZT }); expect(String((b && b.buero && b.buero.id) || ""), s).not.toMatch(/^bw-/); }
  const b = bueroBefehl("Die Stellungnahme zu Hanau ist erledigt", { welt: WELT, kontext: E, jetzt: JETZT }); expect(grund(await bueroLesen(b, { welt: WELT, kontext: E, jetzt: JETZT, lesen: { bwNotation: async () => null } }))).toContain("nicht gelesen");
});
