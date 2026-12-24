// A5 (25.12.2026) — vier Aufträge des Lohns nach dem « Ja », durch die echte Tür, und zurück. Erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan } = await import("../../lib/assistent/auftragLauf.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toISOString().slice(0, 10);
const MA = [{ id: "m1", name: "Max Muster", email: "max@beispiel.test" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const mo = (() => { let d = T(7); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })();
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [
  { perDay: sieben((d) => (d === 1 ? { gemeldet: "Max Muster", maId: "m1", funktion: "150 SA", status: "bestaetigt" } : {})) }, { perDay: sieben((d) => (d === 1 ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "100 SI", status: "bestaetigt" } : {})) }] }] };
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE] } };
const M = { drole: "master", person: { name: "Mia Master" } }; const als = (drole) => ({ drole, person: { name: "Lo Lohn" } });
const karte = (satz, { kontext = M, welt = WELT, lesen = {}, jetzt = JETZT } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const wort = (b) => b.pruefungen.map((p) => p.text).join(" ");
const ist = async (satz, id, opt) => { const b = await karte(satz, opt); expect(b && b.buero && b.buero.id, satz).toBe(id); return b; };
const ruhig = (saetze) => { for (const s of saetze) expect((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero, s).toBeUndefined(); };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" });
  rpcs.length = 0; antwort = () => null; MEM["app:stammdaten"] = { mitarbeiter: MA.map((m) => ({ ...m })), kunden: [] };
});

const dateien = []; vi.mock("../../lib/dateiAusgabe.js", async (o) => ({ ...(await o()), dateiAusgeben: async (d) => { dateien.push([d.name, d.blob]); return { ok: true }; } }));
const { packWeek } = await import("../../lib/woche.js");
const planHin = (w = WOCHE) => { MEM["plan:index"] = [w.tag]; MEM["plan:week:" + w.tag] = packWeek(JSON.parse(JSON.stringify(w))); };

const { queryClient } = await import("../../data/queryClient.js"); const { setBestaetigungsTor } = await import("../../lib/woche.js"); const { monatText } = await import("../../modules/assistent/voll1224/geldHilfe.js"); const { schalterAn } = await import("../../data/backendFlag.js");
let MONTAG = "";
/** Le mois passé, avec deux personnes qui ont travaillé le mardi. */
const hin = () => {
  queryClient.clear(); setBestaetigungsTor(null); const h = new Date(); const d = new Date(Date.UTC(h.getUTCFullYear(), h.getUTCMonth() - 1, 8)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  const montag = d.toISOString().slice(0, 10); const w = JSON.parse(JSON.stringify(WOCHE)); w.tag = "KWv"; w.monday = montag; MONTAG = montag; planHin(w);
  MEM["app:stammdaten"] = { mitarbeiter: MA.map((m, i) => ({ ...m, datevPersonalnr: String(100 + i) })), kunden: [] }; MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m2: { std: 15 } } }; MEM["state:lohnkonfig"] = { nurBestaetigt: false }; dateien.length = 0; return montag.slice(0, 7);
};
const L = { drole: "lohn", person: { name: "Lo Lohn" } }; const fr = () => Object.fromEntries(Object.entries(MEM["state:lohnfreigabe"] || {}).map(([k, f]) => [k, f.status])); const rot = (lauf) => JSON.stringify(lauf.bericht);
// die Woche vor dieser Woche liegt sicher in der Vergangenheit
const dienstag = () => { hin(); const d = new Date(`${MONTAG}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
const de = (iso) => iso.split("-").reverse().join("."), welt = () => { const w = JSON.parse(JSON.stringify(WOCHE)); w.tag = "KWv"; w.monday = MONTAG; return { ...WELT, data: { ...WELT.data, weeks: [w] } }; };
const istVon = () => Object.values(MEM["state:ist"] || {}).filter(Boolean).map((z) => [z.von, z.bis, z.pause ?? null, z.abgleich || z.st || null]);
it("zehn statt acht Stunden : Beginn bleibt, Ende gerechnet, und zurück", async () => {
  const tag = dienstag(), b = await ist(`Korrigiere die Arbeitszeit von Max Muster am ${de(tag)}: 10 Stunden`, "ist-aendern", { kontext: L, welt: welt() });
  expect(b.auftrag, grund(b)).toBeTruthy(); expect(JSON.stringify(b)).toMatch(/06:00–16:45/); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(istVon()[0].slice(0, 3)).toEqual(["06:00", "16:45", 45]);
  const z = await zurueck(lauf); expect(z.ok, JSON.stringify(z)).toBe(true); expect(istVon().filter((e) => e[1] === "16:45")).toEqual([]);
});
it("nur die Pause ; ein geschlossener Monat bleibt zu ; genau so schon da", async () => {
  const tag = dienstag(); MEM["state:monatsabschluss"] = { [tag.slice(0, 7)]: { status: "geschlossen" } }; const zu = await ist(`Ändere die Pause von Max Muster am ${de(tag)}: 30 Minuten`, "ist-aendern", { kontext: L, welt: welt() }); expect(zu.auftrag.schritte[0].porte).toBe(""); expect(grund(zu)).toMatch(/ist abgeschlossen/);
  delete MEM["state:monatsabschluss"]; queryClient.clear(); const b = await ist(`Ändere die Pause von Max Muster am ${de(tag)}: 30 Minuten`, "ist-aendern", { kontext: L, welt: welt() }); expect(b.auftrag, grund(b)).toBeTruthy(); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(istVon()[0].slice(0, 3)).toEqual(["06:00", "14:00", 30]);
  queryClient.clear(); const c = await ist(`Ändere die Pause von Max Muster am ${de(tag)}: 30 Minuten`, "ist-aendern", { kontext: L, welt: welt() }); expect(grund(c)).toMatch(/schon eingetragen/);
});
it("die Woche freigeben : nur vollständige Ist-Zeiten ; wer es nicht darf, hört das ; zurück", async () => {
  const tag = dienstag(); let b = await ist(`Ändere die Pause von Max Muster am ${de(tag)}: 30 Minuten`, "ist-aendern", { welt: welt() }); expect((await ja(b)).ok).toBe(true); const k = Object.keys(MEM["state:ist"])[0]; MEM["state:ist"][k] = { ...MEM["state:ist"][k], st: "offen", abgleich: "offen" }; queryClient.clear();
  b = await ist(`Gib die Stunden vom ${de(tag)} frei`, "ist-frei", { welt: welt() }); expect(b.auftrag, grund(b)).toBeTruthy(); expect(wort(b)).toMatch(/Bei 1 Schicht fehlt die Ist-Zeit/); const lauf = await ja(b); expect(lauf.ok, rot(lauf)).toBe(true); expect(istVon()[0]).toContain("ok"); const z = await zurueck(lauf); expect(z.ok, JSON.stringify(z)).toBe(true); expect(istVon()[0]).toContain("offen");
});
it("Vorschuss eintragen, doppelt warnen, löschen mit Grund, zurück", async () => {
  hin(); const da = () => Object.values((MEM["state:sonstige_antraege"] || {}).antraege || {}).filter((a) => a && !a.geloescht && !a.deletedAt);
  let b = await ist("Trag für Max Muster 300 € Vorschuss ein, bar ausgezahlt heute", "vorschuss-neu", { kontext: L }); expect(b.auftrag, grund(b)).toBeTruthy(); expect(wort(b)).toMatch(/überweist kein Geld/); const l1 = await ja(b, L); expect(l1.ok, rot(l1)).toBe(true); expect(da().map((a) => [a.betrag, a.status, a.mitarbeiterId])).toEqual([[300, "genehmigt", "m1"]]);
  queryClient.clear(); expect(wort(await ist("Trag für Max Muster 300 € Vorschuss ein", "vorschuss-neu", { kontext: L }))).toMatch(/steht schon drin/); expect(grund(await ist("Lösch den Vorschuss von Max Muster", "vorschuss-weg", { kontext: L }))).toMatch(/braucht es einen Grund/);
  b = await ist("Lösch den Vorschuss von Max Muster: doppelt eingetragen", "vorschuss-weg", { kontext: L }); expect(b.auftrag, grund(b)).toBeTruthy(); const l2 = await ja(b, L); expect(l2.ok, rot(l2)).toBe(true); expect(da()).toEqual([]); const z = await zurueck(l2); expect(z.ok, JSON.stringify(z)).toBe(true); expect(da().length).toBe(1);
  queryClient.clear(); const z1 = await zurueck(l1); expect(z1.ok, JSON.stringify(z1)).toBe(true); expect(da()).toEqual([]);
});
it("ein Profil ohne Lohn trägt keinen Vorschuss ein", async () => { hin(); const b = await karte("Trag für Max Muster 300 € Vorschuss ein", { kontext: als("qm") }); if (b && b.auftrag) expect([b.auftrag.schritte[0].porte, grund(b)]).toEqual(["", "Das gehört nicht zu deinem Bereich."]); });
