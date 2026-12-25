// A5 (24.12.2026) — les ordres du Lohn : libérer, reprendre, rouvrir, Vorschuss, retenue, Lohnabrechnung, DATEV. Chaque ordre après le « Ja », par la vraie porte. Monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan } = await import("../../lib/assistent/auftragLauf.js");

const JETZT = new Date(); const T = (n) => berlinTagPlus(berlinTag(JETZT), n);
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
/** Le mois passé, avec deux personnes qui ont travaillé le mardi. */
const hin = () => {
  queryClient.clear(); setBestaetigungsTor(null); const h = new Date(); const d = new Date(Date.UTC(h.getUTCFullYear(), h.getUTCMonth() - 1, 8)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  const montag = d.toISOString().slice(0, 10); const w = JSON.parse(JSON.stringify(WOCHE)); w.tag = "KWv"; w.monday = montag; planHin(w);
  MEM["app:stammdaten"] = { mitarbeiter: MA.map((m, i) => ({ ...m, datevPersonalnr: String(100 + i) })), kunden: [] }; MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m2: { std: 15 } } }; MEM["state:lohnkonfig"] = { nurBestaetigt: false }; dateien.length = 0; return montag.slice(0, 7);
};
const L = { drole: "lohn", person: { name: "Lo Lohn" } }; const fr = () => Object.fromEntries(Object.entries(MEM["state:lohnfreigabe"] || {}).map(([k, f]) => [k, f.status])); const rot = (lauf) => JSON.stringify(lauf.bericht);

it("lohn-freigeben : eine Person nach dem Ja, einmal ; das Zurück nimmt sie wieder", async () => {
  const m = hin(); const b = await ist(`Gib den Lohn von Max Muster im ${monatText(m)} frei`, "lohn-freigeben", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen[0]).toEqual(["Monat", monatText(m)]); expect(b.entwurf.zeilen[1]).toEqual(["Person", "Max Muster"]); expect(b.entwurf.zeilen[2][1]).toMatch(/€$/u); expect(fr()).toEqual({});
  const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(fr()).toEqual({ [`${m}|m1`]: "freigegeben" }); expect(grund(await karte(`Gib den Lohn von Max Muster im ${monatText(m)} frei`, { kontext: L }))).toContain("schon freigegeben");
  expect((await ja(b, L)).bericht[0].ergebnis.neu).toEqual([]); expect((await zurueck(lauf)).ok).toBe(true); expect(fr()[`${m}|m1`]).not.toBe("freigegeben"); expect((await zurueck(lauf)).ok).toBe(false);
});
it("lohn-freigeben : zwei Personen in einem Satz, eine Karte ; eine Person ohne Abrechnung wird genannt", async () => {
  const m = hin(); const b = await ist(`Gib den Lohn von Max Muster und Erika Beispiel im ${monatText(m)} frei`, "lohn-freigeben", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen[1]).toEqual(["Personen (2)", "Erika Beispiel, Max Muster"]);
  const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(fr()).toEqual({ [`${m}|m1`]: "freigegeben", [`${m}|m2`]: "freigegeben" });
  expect(grund(await karte(`Gib den Lohn von Max Muster und Stefan Probe im ${monatText(m)} frei`, { kontext: L }))).toContain("Stefan Probe: in diesem Monat keine Abrechnung");
});
it("lohn-freigeben : alle, wer nicht geht, wird genannt ; ein geänderter Betrag : nichts", async () => {
  const m = hin(); MEM["state:lohnsaetze"].loehne.m2 = {}; const b = await ist(`Gib alle Löhne im ${monatText(m)} frei`, "lohn-freigeben", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(wort(b)).toMatch(/Nicht dabei: Erika Beispiel: Schicht ohne Stundensatz \(\d+×\)/); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(fr()).toEqual({ [`${m}|m1`]: "freigegeben" });
  hin(); delete MEM["state:lohnfreigabe"]; const c = await karte(`Gib alle Löhne im ${monatText(m)} frei`, { kontext: L }); expect(c.entwurf.zeilen[1]).toEqual(["Personen (2)", "Erika Beispiel, Max Muster"]); MEM["state:lohnsaetze"].loehne.m1.std = 19; queryClient.clear(); const l = await ja(c, L); expect(l.ok).toBe(false); expect(rot(l)).toContain("inzwischen geändert"); expect(fr()).toEqual({});
  expect(grund(await karte("Gib den Lohn frei", { kontext: L }))).toContain("Für wen?"); expect(grund(await karte("Gib den Lohn von Max Falsch frei", { kontext: L }))).toContain("Falsch"); expect(grund(await karte("Gib alle Löhne frei", { kontext: L, lesen: { lohnMonat: async () => ({ darf: true, jePerson: true, monat: m, planFehlt: "KW 3" }) } }))).toContain("KW 3");
});
it("lohn-freigeben : wer den Lohn nicht hat, bekommt keinen Betrag", async () => {
  hin(); for (const d of ["teamleiter", "verwaltung", "qm", "fuhrpark", "einsatzleiter"]) { const b = await karte("Gib den Lohn von Max Muster frei", { kontext: als(d) }); expect(b.blockiert, d).toBe(true); expect(JSON.stringify([b.entwurf, b.pruefungen]), d).not.toMatch(/€/u); }
});
it("lohn-freigabe-weg : mit Grund ; ohne Grund, nicht freigegeben, Monat zu : sagt es ; das Zurück gibt denselben Betrag wieder frei", async () => {
  const m = hin(); await ja(await karte(`Gib den Lohn von Max Muster im ${monatText(m)} frei`, { kontext: L }), L); expect(grund(await ist("Nimm die Freigabe von Max Muster zurück", "lohn-freigabe-weg", { kontext: L }))).toContain("braucht es einen Grund"); expect(grund(await karte("Nimm die Freigabe von Erika Beispiel zurück: Stunden fehlen", { kontext: L }))).toContain("nicht freigegeben");
  const b = await ist("Nimm die Freigabe von Max Muster zurück: Stunden fehlen", "lohn-freigabe-weg", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.at(-1)).toEqual(["Grund", "Stunden fehlen"]); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(MEM["state:lohnfreigabe"][`${m}|m1`].freigabeZurueckGrund).toBe("Stunden fehlen"); expect(fr()[`${m}|m1`]).not.toBe("freigegeben");
  expect((await zurueck(lauf)).ok).toBe(true); expect(fr()[`${m}|m1`]).toBe("freigegeben"); MEM["state:monatsabschluss"] = { [m]: { monat: m, status: "geschlossen" } }; expect(grund(await karte("Nimm die Freigabe von Max Muster zurück: Stunden fehlen", { kontext: L }))).toContain("ist abgeschlossen");
  for (const s of ["Nimm die Freigabe vom Urlaub zurück", "Nimm die Freigabe der Tankanfrage von Max Muster zurück"]) { const b = await karte(s, { kontext: L }); expect(b && b.buero && b.buero.id, s).not.toBe("lohn-freigabe-weg"); }
});
it("lohn-monat-auf : nur ein geschlossener Monat, nur mit Grund ; die Frage nach der Auszahlung", async () => {
  const m = hin(); const M1 = monatText(m); MEM["state:monatsabschluss"] = { [m]: { monat: m, status: "geschlossen", geschlossenAm: "2026-01-02T10:00:00Z", schnappschuss: { lohn: { rows: [] } } } }; expect(grund(await ist(`Öffne den ${M1} wieder`, "lohn-monat-auf"))).toContain("braucht es einen Grund");
  KARTE["lohn:schon_ausgezahlt_frage_1224"] = "an"; if (schalterAn("lohn:schon_ausgezahlt_frage_1224")) { expect(grund(await karte(`Öffne den ${M1} wieder: Stunden fehlen`))).toContain("schon ausgezahlt"); expect((await karte(`Öffne den ${M1} wieder: Stunden fehlen, noch nicht ausgezahlt`)).entwurf.zeilen.at(-1)).toEqual(["Schon ausgezahlt", "nein"]); } delete KARTE["lohn:schon_ausgezahlt_frage_1224"];
  const b = await ist(`Mach den ${M1} wieder auf: Stunden fehlen`, "lohn-monat-auf"); expect(b.blockiert, grund(b)).toBe(false); const lauf = await ja(b); expect(lauf.ok, rot(lauf)).toBe(true); expect(MEM["state:monatsabschluss"][m]).toMatchObject({ status: "offen", wiedergeoeffnetGrund: "Stunden fehlen" }); expect((await ja(b)).bericht[0].ergebnis.hinweis).toContain("schon offen");
  expect(grund(await karte(`Öffne den ${M1} wieder: Probe`))).toContain("nicht abgeschlossen"); expect(grund(await karte(`Öffne den ${M1} wieder: Probe`, { kontext: als("teamleiter") }))).toContain("nicht zu deinem Bereich"); ruhig(["Öffne den Lohn-Monat", "Ist der November wieder offen?"]);
});
const antrag = (x) => ({ id: "v1", typ: "vorschuss", mitarbeiterId: "m1", name: "Max Muster", betrag: 60, status: "beantragt", createdAt: "2026-01-02T10:00:00Z", updatedAt: "2026-01-02T10:00:00Z", ...x }); const V = () => MEM["state:sonstige_antraege"].antraege[0];
it("vorschuss-ja : genehmigt wird der Antrag der Person, genau dieser Betrag ; das Zurück", async () => {
  hin(); expect(grund(await ist("Genehmige den Vorschuss von Max Muster", "vorschuss-ja", { kontext: L }))).toContain("wartet kein Vorschuss-Antrag"); expect(JSON.stringify(await ist("Zahl Max Muster 200 Euro Vorschuss", "vorschuss-ja", { kontext: L }))).toContain("eintragen und genehmigen"); MEM["state:sonstige_antraege"] = { antraege: [antrag()] }; expect(grund(await karte("Zahl Max Muster 200 Euro Vorschuss", { kontext: L }))).toContain("Beantragt ist 60,00 €");
  const b = await karte("Genehmige den Vorschuss von Max Muster", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(wort(b)).toContain("überweist kein Geld"); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(V().status).toBe("genehmigt"); expect((await ja(b, L)).bericht[0].ergebnis.hinweis).toContain("schon genehmigt");
  const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Lo Lohn" } }); expect(r.ok, JSON.stringify(r)).toBe(true); expect(V().status).toBe("pruefung"); expect((await karte("Genehmige den Vorschuss von Max Muster", { kontext: als("fuhrpark") })).blockiert).toBe(true); ruhig(["Hat Max Muster einen Vorschuss?", "Welcher Vorschuss ist offen?"]);
});
it("vorschuss-nein : ohne Grund oder mit ; der Grund geht an die Person ; das Zurück", async () => {
  hin(); MEM["state:sonstige_antraege"] = { antraege: [antrag()] }; { const o = await karte("Lehne den Vorschuss von Max Muster ab", { kontext: L }); expect(o.blockiert, grund(o)).toBe(false); expect(o.entwurf.zeilen.at(-1)).toEqual(["Dein Grund", "keiner angegeben"]); expect((await ja(o, L)).ok).toBe(true); expect(V()).toMatchObject({ status: "abgelehnt" }); expect(JSON.stringify(V())).toContain("Kein Grund angegeben."); hin(); MEM["state:sonstige_antraege"] = { antraege: [antrag()] }; }   // A1 25.12 (COORD) : ohne Grund geht es auch
  const b = await karte("Lehne den Vorschuss von Max Muster ab: der letzte ist noch offen", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.at(-1)).toEqual(["Dein Grund", "der letzte ist noch offen"]);
  const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(V().status).toBe("abgelehnt"); expect((await ja(b, L)).bericht[0].ergebnis.hinweis).toContain("schon abgelehnt"); const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Lo Lohn", rolle: "lohn" } }); expect(r.ok, JSON.stringify(r)).toBe(true); expect(V().status).toBe("pruefung");
  expect((await karte("Lehne den Vorschuss von Max Muster ab: Probe", { kontext: als("fuhrpark") })).blockiert).toBe(true); ruhig(["Wurde der Vorschuss von Max Muster abgelehnt?"]);
});
it("alle Freigaben eines Monats zurück : der Monat, der Grund und der Schalter sind Pflicht ; Ja nimmt sie, Rückgängig gibt sie wieder frei", async () => {
  const m = hin(), q = `Nimm alle Freigaben im ${monatText(m)} zurück: Stunden fehlen`; await ja(await karte(`Gib den Lohn von Max Muster im ${monatText(m)} frei`, { kontext: L }), L);
  expect(grund(await ist(q, "lohn-freigabe-weg", { kontext: L }))).toContain("nicht eingeschaltet"); KARTE["lohn:sammelruecknahme"] = "an"; expect(grund(await karte("Nimm alle Freigaben zurück: Stunden fehlen", { kontext: L }))).toContain("Welchen Monat?"); expect(grund(await karte(`Nimm alle Freigaben im ${monatText(m)} zurück`, { kontext: L }))).toContain("braucht es einen Grund");
  const b = await karte(q, { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(JSON.stringify(b.entwurf.zeilen)).toContain("Max Muster"); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(fr()[`${m}|m1`]).not.toBe("freigegeben"); expect((await zurueck(lauf)).ok).toBe(true); expect(fr()[`${m}|m1`]).toBe("freigegeben");
  MEM["state:monatsabschluss"] = { [m]: { monat: m, status: "geschlossen" } }; expect(grund(await karte(q, { kontext: L }))).toContain("ist abgeschlossen");
});
it("dieselben Aufträge, anders gesagt", async () => {
  hin(); for (const [s, id] of [["Lohn Max Muster freigeben", "lohn-freigeben"], ["Alle Löhne freigeben", "lohn-freigeben"], ["Den Vorschuss von Max Muster genehmigen", "vorschuss-ja"], ["Der Vorschuss von Max Muster geht klar", "vorschuss-ja"], ["Den Vorschuss von Max Muster ablehnen", "vorschuss-nein"], ["DATEV November erstellen", "datev-datei"], ["Mach den November zu", "monat-abschluss"], ["November abschließen", "monat-abschluss"], ["Freigabe von Max Muster zurücknehmen", "lohn-freigabe-weg"]]) await ist(s, id, { kontext: L });
  ruhig(["Kann ich den November abschließen?", "Ist die DATEV-Datei fertig?", "Mach den Wochenplan fertig"]);
});
it("lohnabrechnung-da, allen : ein Monat, jede Person einmal", async () => {
  hin(); expect(grund(await ist("Schick allen ihre Lohnabrechnung", "lohnabrechnung-da", { kontext: L }))).toContain("keine Lohnabrechnung"); MEM["state:lohn"] = [{ id: "a1", maId: "m1", name: "Max Muster", monat: "2026-11" }, { id: "a2", maId: "m2", name: "Erika Beispiel", monat: "2026-11" }, { id: "a0", maId: "m1", name: "Max Muster", monat: "2026-10" }];
  const b = await karte("Schick allen ihre Lohnabrechnung", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.auftrag.schritte.map((x) => x.args.an)).toEqual(["ma:m1", "ma:m2"]); expect(b.entwurf.zeilen[0]).toEqual(["Monat", "November 2026"]);
});
it("vorschuss-abzug : der offene Rest ; ein Teil nur mit Grund ; mehr als der Lohn hergibt : nein ; das Zurück", async () => {
  const m = hin(); expect(grund(await ist("Zieh Max Muster 50 Euro ab", "vorschuss-abzug", { kontext: L }))).toContain("keinen genehmigten Vorschuss"); MEM["state:sonstige_antraege"] = { antraege: [antrag({ status: "genehmigt", abzugFaellig: `${m}-15` })] };
  expect(grund(await karte("Zieh Max Muster 50 Euro ab", { kontext: L }))).toContain("nur ein Teil"); expect(grund(await karte("Zieh Max Muster 90 Euro ab", { kontext: L }))).toContain("nur noch 60,00 €"); const b = await karte("Zieh Max Muster 50 Euro ab: in Raten vereinbart", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(wort(b)).toContain("Offen bleiben danach 10,00 €");
  const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(V().abzuege).toMatchObject([{ monat: m, betrag: 50 }]); expect((await ja(b, L)).ok).toBe(false); expect(V().abzuege).toHaveLength(1); const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Lo Lohn", rolle: "lohn" } }); expect(r.ok, JSON.stringify(r)).toBe(true); expect(V().abzuege).toEqual([]);
  MEM["state:sonstige_antraege"] = { antraege: [antrag({ status: "genehmigt", betrag: 5000, abzugFaellig: `${m}-15` })] }; expect(grund(await karte("Zieh den Vorschuss von Max Muster vom Lohn ab", { kontext: L }))).toContain("gibt der Lohn dieses Monats nicht her"); ruhig(["Was wird Max Muster abgezogen?", "Wie viel ziehen wir Max Muster ab?"]);
});
it("abzug-weg : der neueste Abzug kommt zurück, nur mit Grund ; ohne Abzug sagt die Karte es", async () => {
  const m = hin(); expect(grund(await ist("Storniere den Abzug von Max Muster: doppelt abgezogen", "abzug-weg", { kontext: L }))).toContain("kein Vorschuss vom Lohn abgezogen"); MEM["state:sonstige_antraege"] = { antraege: [antrag({ status: "genehmigt", abzugFaellig: `${m}-15` })] };
  const hinB = await karte("Zieh den Vorschuss von Max Muster vom Lohn ab", { kontext: L }); expect((await ja(hinB, L)).ok).toBe(true); expect(V().abzuege).toHaveLength(1);
  expect(grund(await karte("Storniere den Abzug von Max Muster", { kontext: L }))).toContain("braucht es einen Grund"); const b = await karte("Storniere den Abzug von Max Muster: doppelt abgezogen", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.map((z) => z[0])).toEqual(["Person", "Abzug", "Dein Grund"]);
  const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(V().abzuege).toEqual([]); expect(V().abzugStornos).toMatchObject([{ stornoGrund: "doppelt abgezogen" }]); expect((await ja(b, L)).ok).toBe(false);
  expect((await ist("Nimm den Abzug von Max Muster zurück, weil er doppelt war", "abzug-weg", { kontext: L })).buero.id).toBe("abzug-weg"); ruhig(["Welche Abzüge gibt es?", "Wer hat einen Abzug?"]);
});
it("eine Aufgabe ohne Termin geht : « ohne Frist » ; « Frag … nach … » wird eine Frage an die Abteilung", async () => {
  const a = await karte("Leg eine Aufgabe für die Verwaltung an: Vertrag von Max Muster prüfen", { kontext: L }); expect(a.entwurf.zeilen).toContainEqual(["Bis", "ohne Frist"]); expect(wort(a)).not.toContain("Es fehlt der Termin");
  const f = bueroBefehl("Frag die Einsatzleitung nach den fehlenden Bestätigungen", { welt: WELT, kontext: L, jetzt: JETZT }); expect(f && f.buero && f.buero.id).toBe("fragen");
});
it("lohnabrechnung-da : nur wenn sie abgelegt ist, und als Nachricht an diese Person", async () => {
  hin(); expect(grund(await ist("Schick Max Muster seine Lohnabrechnung", "lohnabrechnung-da", { kontext: L }))).toContain("keine Lohnabrechnung"); MEM["state:lohn"] = [{ id: "a1", maId: "m1", name: "Max Muster", monat: "2026-11" }]; const b = await karte("Schick Max Muster seine Lohnabrechnung für November 2026", { kontext: L });
  expect(b.blockiert, grund(b)).toBe(false); expect(b.auftrag.schritte).toHaveLength(1); expect(b.auftrag.schritte[0]).toMatchObject({ porte: "sende", args: { an: "ma:m1", text: "Deine Lohnabrechnung für November 2026 liegt in der App." } }); expect(grund(await karte("Schick Erika Beispiel ihre Lohnabrechnung", { kontext: L }))).toContain("keine Lohnabrechnung");
});
it("datev-datei : nur freigegebene Löhne, dieselbe Datei wie der Knopf ; ohne Freigabe, ohne Nummer, geändert : keine Datei", async () => {
  const m = hin(); const satz = `Erstelle die DATEV-Datei für ${monatText(m)}`; expect(grund(await ist(satz, "datev-datei", { kontext: L }))).toContain("noch kein Lohn freigegeben"); await ja(await karte(`Gib den Lohn von Max Muster im ${monatText(m)} frei`, { kontext: L }), L);
  const b = await karte(satz, { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(wort(b)).toContain("Ohne Freigabe, nicht in der Datei (1): Erika Beispiel"); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(dateien).toHaveLength(1); expect(dateien[0][0]).toContain("DATEV"); const inhalt = await dateien[0][1].text(); expect(inhalt).toContain("Max Muster"); expect(inhalt).not.toContain("Erika"); expect(rueckgaengigPlan(lauf)[0].art).toBe("nichts");
  await ja(await karte(`Gib den Lohn von Erika Beispiel im ${monatText(m)} frei`, { kontext: L }), L); expect((await ja(b, L)).ok).toBe(false); expect(dateien).toHaveLength(1); delete MEM["app:stammdaten"].mitarbeiter[0].datevPersonalnr; queryClient.clear(); expect(grund(await karte(satz, { kontext: L }))).toContain("Personalnummer: Max Muster"); expect((await karte(satz, { kontext: als("teamleiter") })).blockiert).toBe(true); ruhig(["Ist die DATEV-Datei aktuell?", "Wann wurde die DATEV-Datei zuletzt erstellt?"]);
});
it("Schließ den November : derselbe Abschluss wie « Schließ den Monat November »", async () => { hin(); for (const s of ["Schließ den November", "Schließ den November ab", "Schließe den November 2026"]) await ist(s, "monat-abschluss"); ruhig(["Ist der November geschlossen?"]); });
it("ABNAHME-2 : wer einen Vorschuss nicht entscheidet, hört, wer es tut : Lohnbuchhaltung oder Geschäftsführung, nie die Teamleitung", async () => {
  const { werMacht } = await import("../../modules/assistent/voll1224/werMacht.js"); const { LOHN5_GESTEN } = await import("../../modules/assistent/voll1224/geldLohnA5.js");
  for (const id of ["vorschuss-ja", "vorschuss-nein"]) { const g = LOHN5_GESTEN.find((x) => x.id === id); for (const d of ["projektmanager", "statistiker", "teamleiter", "einsatzleiter"]) expect(werMacht(g, d).sort(), `${id} ${d}`).toEqual(["chefin", "lohn"]); }
  for (const d of ["projektmanager", "statistiker", "teamleiter"]) { const b = bueroBefehl("Genehmige den Vorschuss von Max Muster", { welt: WELT, kontext: { ...L, drole: d }, jetzt: JETZT }); expect(b && b.buero && b.buero.fremd, d).toBe(true); }
});

it("« Gib alle Löhne im November frei » und « Schick allen ihre Lohnabrechnung » sind keine Nachricht an ein Team (kolonneSatz1224.js)", async () => {
  const { anAlle } = await import("../../lib/assistent/kolonneSatz1224.js");
  for (const s of ["Gib alle Löhne im November frei", "gib alle löhne im november frei", "Schick allen ihre Lohnabrechnung", "Sende alle Lohnabrechnungen", "Schick alle Rechnungen raus"]) expect(anAlle(s), s).toBe(false);
  for (const s of ["Sag allen Bescheid", "Sag allen in Hanau, dass wir später kommen", "Informiere alle Kollegen", "Schreib dem Team"]) expect(anAlle(s), s).toBe(true);
});
it("ein Auftrag der Lohnbuchhaltung mit Grund wird nicht als fehlendes Werkzeug gelesen", async () => {
  const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const { istLohnOrdre } = await import("../../modules/assistent/voll1224/geldLohnA5.js");
  expect(istLohnOrdre("Zieh Max Muster im November 50 Euro ab: Werkzeug verloren")).toBe(true);
  expect(unterwegs("Zieh Max Muster im November 50 Euro ab: Werkzeug verloren", { welt: { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }] }, weeks: [] } }, kontext: { drole: "lohn", person: { name: "Lo Lohn" } }, faden: [] })).toBeNull();
});
it("nach einem ausgeführten Auftrag liest die nächste Frage neu, nicht die Lesung von vor einer Minute", async () => {
  const { fragenVorrat } = await import("../../modules/assistent/wissen/fragenLaden.js"); let n = 0; const v = fragenVorrat({ quellen: { antraege: async () => ++n }, pause: 0 }); const l = [{ name: "antraege", schluessel: "antraege", marke: "m" }];
  await v.holen(l, {}, null); expect(v.welt.antraege.wert).toBe(1); await v.holen(l, {}, null); expect(v.welt.antraege.wert).toBe(1); v.nachAuftrag(); expect(v.welt.antraege).toBeUndefined(); await v.holen(l, {}, null); expect(v.welt.antraege.wert).toBe(2);
});
