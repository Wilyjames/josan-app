// S2, 25.12.2026 — Bußgeld durch die Tür des Fuhrparks (eintragen, erkennen, wer gefahren ist, zurück) und die Sätze von klartextVier1225.js. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js"); const { setVerlaufAkteur } = await import("../../lib/verlauf.js"); const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js"); const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js"); 
const JETZT = new Date("2026-12-24T10:00:00Z"), LEUTE = ["Enno Sandmark", "Bruno Probst", "Joris Fernbach", "Linus Tannreich", "Alba Testmann"].map((name, i) => ({ id: `m${i}`, name, ...(i === 0 ? { tel: "0170 1234574", datevPersonalnr: "1041" } : {}) }));
const SD = () => ({ mitarbeiter: JSON.parse(JSON.stringify(LEUTE)), kunden: [], baustellenAdr: { "Testdorf BÜ": "Bahnhofstraße 12, 12345 Testdorf" } });
const WELT = () => ({ wissen: {}, file: {}, data: { stammdaten: MEM["app:stammdaten"] || SD(), weeks: [{ tag: "x", monday: "2026-12-20T23:00:00Z", blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke"].map((t) => ({ titles: [t], days: [], pers: [] })) }] } });
const K = (drole) => ({ drole, person: { name: "Eva Probe" } }), klar = (s, d = "chefin") => klartext(s, { welt: WELT(), jetzt: JETZT, kontext: K(d) });
const karte = (satz, d) => { const o = { welt: WELT(), kontext: K(d), jetzt: JETZT }, b = bueroBefehl(satz, o); return b && b.buero ? bueroLesen(b, { ...o, lesen: { rsPause: 0 } }) : Promise.resolve(b); }, grund = (b) => ((b && b.pruefungen) || []).at(-1)?.text || "", T = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const gut = async (satz, d) => { const b = await karte(satz, d); expect(b, satz).toBeTruthy(); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const l = await auftragAusfuehren(b.auftrag, { akteur: { name: "Eva Probe", rolle: d }, tueren: T(), speicher: null, frage: "x" }); expect(l.ok, `${satz}: ${JSON.stringify(l.bericht)}`).toBe(true); return l; }, weg = async (l) => { const r = await rueckgaengigAusfuehren(l, { tueren: T(), akteur: { name: "Eva Probe" } }); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; setVerlaufAkteur({ name: "Eva Probe", drole: "master", email: "eva@example.test" }); MEM["app:stammdaten"] = SD(); });

const FUHR = () => ({ fahrzeuge: [["f1", "Bus 6", "XX-UE 105", "m1"], ["f2", "Kombi 3", "XX-UE 102", "m3"]].map(([id, name, kennzeichen, mitarbeiterId]) => ({ id, name, kennzeichen, mitarbeiterId, typ: "auto", status: "verfuegbar", tuevBis: "2028-12-31" })), zuordnungen: [["f1", "m1"], ["f2", "m3"]].map(([fahrzeugId, mitarbeiterId]) => ({ id: `z${fahrzeugId}`, fahrzeugId, mitarbeiterId, von: "2026-12-01", bis: null })),
  ereignisse: ["e1", "e2"].map((id, i) => ({ id, fahrzeugId: "f1", typ: "panne", datum: "2026-12-20", ts: `2026-12-20T1${i}:00:00Z`, beschreibung: "Kratzer hinten links" })), fuehrerscheine: Object.fromEntries(["m1", "m3"].map((m) => [m, { nummer: "B0000000", klasse: "B", gueltigBis: "2031-06-30", geprueftAm: "2026-12-01", privatAuto: false }])), fahrzeugAnfragen: [] });
it("Bußgeld : Auto aus der Zuordnung, die Uhrzeit fragt Wily nach, zurück ; Lohn bleibt unberührt", async () => {
  KARTE["fuhrpark:bussgeld_abzug"] = "an"; MEM["state:fuhrpark"] = FUHR(); const E = () => MEM["state:fuhrpark"].ereignisse.filter((e) => e.typ === "bussgeld");
  const ohne = await karte("Bußgeld 35 Euro vom 9. Dezember geht auf Bruno Probst", "fuhrpark"); expect(JSON.stringify(ohne)).toMatch(/Um wie viel Uhr war es/u); expect(E()).toEqual([]);
  const l = await gut("Trag ein Bußgeld ein: 35 Euro, am 09.12.2026, Bruno Probst, um 14:20 Uhr", "fuhrpark"); expect(E()).toMatchObject([{ fahrzeugId: "f1", kosten: 35, datum: "2026-12-09", uhrzeit: "14:20", fahrerMaId: "m1", fahrerName: "Bruno Probst" }]); expect(MEM["state:lohnabzug_fuhrpark"]).toBeUndefined();
  expect(grund(await karte("Trag ein Bußgeld ein: Bus 6, 35 Euro, am 09.12.2026 um 14:20 Uhr", "fuhrpark"))).toMatch(/steht schon da/u); await weg(l); expect(E()).toEqual([]);
  await gut("Bußgeld Kombi 3, 20 Euro, gestern um 8 Uhr", "fuhrpark"); expect(E()).toMatchObject([{ fahrzeugId: "f2", uhrzeit: "08:00", fahrerMaId: "m3", fahrerQuelle: "zuordnung" }]); expect((await karte("Bußgeld Kombi 3, 20 Euro, gestern um 9 Uhr", "lohn"))?.blockiert ?? true).toBe(true);
});
it("Sätze ohne ihren Auftrag, und die eigenen Sachen einer Person im Büro", () => {
  for (const [s, z, d] of [["zieh mein urlaubsantrag zurück für ostern, de frau kann ni", "Frag die Verwaltung: Bitte meinen Urlaub an Ostern zurücknehmen. Ich brauche ihn nicht", "teamleiter"], ["Meine Stunden vom Montag sind falsch, das waren neun und nicht acht.", "Frag die Lohnabteilung: Meine Stunden am 21.12.2026 waren 9 und nicht 8. Könnt ihr sie bitte korrigieren?", "teamleiter"],
    ["stunden von Linus falsch, 80 statt 8, am 15., korrigieren", "Korrigiere die Arbeitszeit von Linus Tannreich am 15.12.2026: 8 Stunden", "statistiker"], ["nimm die pause raus bei Alba, die hat durchgemacht heute", "Setz die Pause von Alba Testmann am 24.12.2026 auf 0 Minuten", "teamleiter"],
    ["Schulung eintragen erste Hilfe, Joris und Linus, war am 15.", "Lege eine Schulung für Joris Fernbach und Linus Tannreich an: Erste Hilfe, am 15.12.2026", "master"], ["die reparatur vom bus 5 für 1800 geht klar", "Gib die Reparatur von Bus 5 frei", "fuhrpark"], ["nachtzulage hoch uff 30 prozent, für alle", "Weise der Lohnabteilung eine Aufgabe zu: Nachtzulage für alle auf 30 Prozent ändern, bis 31.12.2026"]]) expect(klar(s, d), s).toBe(z);
  for (const s of ["Wann ist mein Urlaub?", "Mein Urlaub ist schön", "Die Reparatur von Bus 5 geht nicht klar", "Wie hoch ist die Nachtzulage?", "Meine Stunden stimmen"]) expect(klar(s, "teamleiter"), s).toBe(null);
});
it("« den Wagen von Bruno » : Wily liest selbst nach, welches Auto es ist ; hat die Person keins, sagt er es", async () => {
  MEM["state:fuhrpark"] = FUHR(); const F = (i) => MEM["state:fuhrpark"].fahrzeuge[i].status; const l = await gut("Sperr das Fahrzeug von Bruno Probst, verliert Öl", "fuhrpark"); expect([F(0), F(1)]).toEqual(["werkstatt", "verfuegbar"]); await weg(l); expect(F(0)).toBe("verfuegbar");
  expect(grund(await karte("Sperr das Fahrzeug von Alba Testmann, verliert Öl", "fuhrpark"))).toMatch(/Alba Testmann hat heute kein Fahrzeug/u);
});
it("eine Schulung für zwei Personen : zwei Einträge, eine Karte, ein Rückweg", async () => {
  MEM["state:verwaltung"] = { schulungen: [] }; const n = () => (MEM["state:verwaltung"].schulungen || []).filter((s) => !s.deletedAt).map((s) => [s.mitarbeiterId, s.von]);
  const l = await gut("Lege eine Schulung für Joris Fernbach und Linus Tannreich an: Erste Hilfe, am 15.12.2026", "verwaltung"); expect(n().sort()).toEqual([["m2", "2026-12-15"], ["m3", "2026-12-15"]]); await weg(l); expect(n()).toEqual([]);
});
it("ein Name mit « Morgen » oder « Montag » darin ist kein Tag", async () => {
  const { periodeLesen, EIN_TAG } = await import("../../modules/assistent/handelnBueroHilfe.js"); for (const s of ["Lege eine Schulung für Sverre Morgental an", "Schick Ida Freitagsen eine Nachricht", "Montagearbeiten in Hanau"]) expect(EIN_TAG.test(s), s).toBe(false);
  expect(periodeLesen("am Montagfrüh", JETZT)).toEqual({ von: "2026-12-28", bis: "2026-12-28" }); expect(periodeLesen("Sverre Morgental kommt morgen", JETZT)).toEqual({ von: "2026-12-25", bis: "2026-12-25" });
});
