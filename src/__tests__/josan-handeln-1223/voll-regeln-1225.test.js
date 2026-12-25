// Z3 25.12.2026 — les leçons se ferment et se rouvrent, les Notenregeln se changent en parlant ; vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { lehrenRepository: le } = await import("../../lib/erfahrung/repository.js"), { notationRepository: no } = await import("../../modules/notation/repository.js"), { lehreStand } = await import("../../lib/erfahrung/lehren.js");

const JETZT = new Date(), T = (n) => berlinTagPlus(berlinTag(JETZT), n), de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }], WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA }, weeks: [{ tag: "KWx", monday: (() => { let d = new Date(); while (d.getUTCDay() !== 1) d = new Date(d.getTime() - 864e5); return d.toISOString().slice(0, 10); })(), blocks: ["Hanau", "Kassel"].map((t) => ({ titles: Array(7).fill(t), days: Array.from({ length: 7 }, () => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } }, Q = { drole: "qm", person: { name: "Quin Prüfer" } }, C = { drole: "chefin", person: { name: "Cora Chef" } }, V = { drole: "verwaltung", person: { name: "Vera Akte" } };
const karte = (satz, k = Q, welt = WELT) => { const b = bueroBefehl(satz, { welt, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext: k, jetzt: JETZT, lesen: {} }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ja = (b, k = Q) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l, k = Q) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: k.person.name } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "", zeilen = (b) => Object.fromEntries(b.entwurf.zeilen);
const tu = async (satz, id, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, `${satz} → ${grund(b)} ${JSON.stringify(b.entwurf)}`).toBe(false); const l = await ja(b, k); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); return { b, l }; };
const fehlt = async (satz, id, wort, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, satz).toBe(true); expect(grund(b), satz).toContain(wort); return b; };
const S = { drole: "statistiker", person: { name: "Stella Zahl" } }, B = { drole: "einsatzleiter", person: { name: "Ella Leitung" } };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

const T1 = { drole: "teamleiter", person: { name: "Tea Leitung" } }, regeln = async () => (await no.uebersicht()).regeln;
it("Lektion : schließen und wieder öffnen, nur mit Grund ; beides geht zurück", async () => {
  const r = await le.lehreSchreiben({ text: "Gerüst vorher prüfen", bereich: "material", geltung: { kunde: "Muster Bau" }, quelle: { verlaufIds: ["v1"], dokumente: [] }, von: "Tea Leitung", drole: "teamleiter" }); expect(r.refus, JSON.stringify(r)).toBeUndefined(); const stand = async () => lehreStand((await le.liste())[0]);
  await fehlt("Öffne die Lektion Gerüst wieder: x", "lehre-auf", "keine geschlossene", T1); await fehlt("Schließ die Lektion Gerüst", "lehre-zu", "Warum", T1); const a = await tu("Schließ die Lektion Gerüst: ist behoben", "lehre-zu", T1); expect(await stand()).toBe("geschlossen"); expect((await zurueck(a.l, T1)).ok).toBe(true); expect(await stand()).toBe("aktiv");
  await tu("Schließ die Lektion Gerüst: ist behoben", "lehre-zu", T1); const b = await tu("Öffne die Lektion Gerüst wieder: kommt noch einmal vor", "lehre-auf", T1); expect(await stand()).toBe("aktiv"); expect((await zurueck(b.l, T1)).ok).toBe(true); expect(await stand()).toBe("geschlossen");
});
it("Notenregel : vorher und nachher auf der Karte, ein falscher Wert wird abgelehnt ; Standard nur mit Grund ; zurück", async () => {
  const x = await tu("Setz die Notenregel Tankbeleg fehlt auf 4 Punkte", "regel-note", C); expect(zeilen(x.b)).toEqual({ Regel: "Tankbeleg fehlt", Bisher: "-2 Punkte", Neu: "-4 Punkte" }); expect((await regeln()).deltas.tankbeleg_fehlt).toBe(-4); await fehlt("Setz die Notenregel Tankbeleg fehlt auf 4 Punkte", "regel-note", "schon da", C);
  await fehlt("Setz die Notenregel Toleranz auf 20 Minuten", "regel-note", "über der Toleranz", C); await fehlt("Ändere die Notenregel Wetter auf 3", "regel-note", "Welche Regel", C); await fehlt("Setz die Notenregeln auf Standard zurück", "regel-standard", "Warum", C); const s = await tu("Setz die Notenregeln auf Standard zurück: neue Absprache", "regel-standard", C); expect((await regeln()).deltas.tankbeleg_fehlt).toBe(-2);
  expect((await zurueck(s.l, C)).ok).toBe(true); expect((await regeln()).deltas.tankbeleg_fehlt).toBe(-4); expect((await zurueck(x.l, C)).ok).toBe(true); expect((await regeln()).deltas.tankbeleg_fehlt).toBe(-2); await fehlt("Setz die Notenregeln auf Standard zurück: x", "regel-standard", "schon auf dem Standard", C);
  const n = await karte("Setz die Notenregel Tankbeleg fehlt auf 4 Punkte", { drole: "fuhrpark", person: { name: "Eva Probe" } }); expect(!n || n.blockiert).toBe(true); const f = bueroBefehl("Welche Notenregel gilt für Tankbelege?", { welt: WELT, kontext: C, jetzt: JETZT }); expect(String((f && f.buero && f.buero.id) || "")).not.toMatch(/^regel-/);
});
