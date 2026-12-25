// A4 (25.12.2026) — les gestes du jumeau au Fuhrpark, dits à Wily : la phrase, la carte, le « Ja », la donnée relue, puis le retour. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const PLAN = vi.hoisted(() => ({ weeks: [] })); vi.mock("../../data/repositories/planung.js", async (o) => ({ ...(await o()), planungRepository: { listWeeks: async () => PLAN.weeks.map((w) => w.tag) }, wochenLesen: async () => PLAN.weeks }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const POST = vi.hoisted(() => ({ da: [] })); vi.mock("../../modules/notifications/repository.js", async (o) => { const m = await o(); return { ...m, notificationsRepository: { ...m.notificationsRepository, sende: async (n) => { POST.da.push(n); return n; }, zurueckziehen: async (id) => { POST.da = POST.da.filter((n) => n.id !== id); } } }; });
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js"), { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js"), { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const JETZT = new Date("2026-12-24T09:00:00Z"), MA = [["m1", "Max Muster"], ["m2", "Erika Beispiel"], ["m3", "Stefan Probe"], ["m4", "Alba Testmann"]].map(([id, name]) => ({ id, name }));
const F = () => MEM["state:fuhrpark"], auto = (id) => F().fahrzeuge.find((x) => x.id === id), perioden = () => F().zuordnungen.filter((z) => z.clientRequestId), fahrt = () => MEM["state:fahrgemeinschaften"].fahrgemeinschaften[0];
const K = (drole) => ({ drole, person: { name: "Mia Master" } }); let WELT;
const karte = (satz, drole) => { const o = { welt: WELT, kontext: K(drole), jetzt: JETZT }, b = bueroBefehl(satz, o); return b && b.buero ? bueroLesen(b, { ...o, lesen: { rsPause: 0 } }) : Promise.resolve(b); }, grund = (b) => ((b.pruefungen || []).at(-1) || {}).text || "", Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const gut = async (satz, drole = "fuhrpark") => { const b = await karte(satz, drole); expect(b && b.blockiert, `${satz}: ${b ? grund(b) : "nicht verstanden"}`).toBe(false); const lauf = await auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: drole }, tueren: Tu(), speicher: null, frage: "x" }); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); return { b, weg: async () => { const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } }); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); } }; };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: JETZT }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = KARTE["fuhrpark:gf11_reparatur_freigabe"] = "an"; POST.da = [];
  const zelle = (gemeldet, maId, tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet, maId, funktion: "SI", auto: "x" } : {})) }); PLAN.weeks = [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Hanau"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "06:00-14:00" })), rows: [], pers: [zelle("Stefan Probe", "m3", [4]), zelle("Alba Testmann", "m4", [5])] }] }];
  MEM["app:stammdaten"] = { mitarbeiter: MA }; WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: PLAN.weeks } };
  const W = (id, kennzeichen, name, r = {}) => ({ id, kennzeichen, name, typ: "auto", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2028-01-01", ...r }), S = { nummer: "X12345", klasse: "B", gueltigBis: "2030-01-01" };
  MEM["state:fuhrpark"] = { fahrzeuge: [W("f1", "XX-UE 101", "Bus 6", { typ: "bus", mitarbeiterId: "m1" }), W("f2", "XX-UE 103", "Kleinwagen 8"), W("f3", "XX-UE 104", "Bus 5", { typ: "bus", status: "werkstatt" }), W("f4", "XX-UE 105", "Kombi 2")], zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", von: "2026-12-01", bis: null }],
    ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f3", datum: "2026-12-20", beschreibung: "Kupplung", kosten: null, panneStatus: "gemeldet" }], versicherungen: [], protokolle: [], fuehrerscheine: Object.fromEntries(MA.map((m) => [m.id, S])), fahrzeugAnfragen: [] };
  MEM["state:fahrgemeinschaften"] = { fahrgemeinschaften: [{ id: "g1", datum: "2026-12-25", baustelle: "Hanau", status: "Problem", fahrzeugId: "f3", plaetze: 8, fahrer: { maId: "m2", name: "Erika Beispiel" }, mitfahrer: [{ maId: "m1", name: "Max Muster" }] }] }; MEM["state:fahrgemeinschaft_probleme"] = { probleme: [{ id: "q1", fgId: "g1", typ: "fahrzeug_problem", text: "Werkstatt", status: "offen", ts: "2026-12-23T08:00:00Z" }] };
}); afterEach(() => vi.useRealTimers());

it("« Gib … ein freies Auto » : une personne, puis toutes ; sans besoin au plan, dès aujourd’hui, et la carte le dit", async () => {
  const r = await gut("Gib Stefan Probe ein freies Auto"); expect(perioden()).toMatchObject([{ mitarbeiterId: "m3", von: expect.stringContaining("2026-12-25"), bis: expect.stringContaining("2026-12-25") }]); await r.weg(); expect(perioden()).toEqual([]);
  const alle = await gut("Teile allen ohne Auto ein freies Fahrzeug zu"); expect(perioden().map((z) => z.mitarbeiterId)).toEqual(["m3", "m4"]); expect(alle.b.entwurf.zeilen.slice(0, 2).map((z, i) => z[1].includes(auto(perioden()[i].fahrzeugId).kennzeichen))).toEqual([true, true]); await alle.weg();   // la carte a dit exactement ces voitures expect(perioden()).toEqual([]);
  expect(grund(await karte("Gib Erika Beispiel ein freies Auto", "fuhrpark"))).toContain("deshalb gilt es ab heute");
});
it("la Fahrgemeinschaft dont la voiture tombe : une autre, libre ce jour-là, et retour", async () => {
  const r = await gut("Setz für die Fahrt nach Hanau ein anderes Auto ein", "fahrgemeinschaft"); expect(fahrt().status).toBe("Bestätigt"); expect(["f2", "f4"]).toContain(fahrt().fahrzeugId); await r.weg(); expect(fahrt()).toMatchObject({ status: "Problem", fahrzeugId: "f3", plaetze: 8 });
  expect(grund(await karte("Setz für die Fahrt nach Musterstadt ein anderes Auto ein", "fahrgemeinschaft"))).toBe("Dort ist kein Fahrzeug-Problem offen.");
});
it("TÜV, Werkstatt, échange : écrits, relus, repris", async () => {
  let r = await gut("Der TÜV von Kleinwagen 8 ist gültig bis 01.12.2028"); expect(auto("f2").tuevBis).toBe("2028-12-01"); await r.weg(); expect(auto("f2").tuevBis).toBe("2028-01-01"); r = await gut("Trag den TÜV für Bus 6 ein, 12/2028"); expect(auto("f1").tuevBis).toBe("2028-12-31"); await r.weg();
  r = await gut("Bus 6 muss in die Werkstatt"); expect(auto("f1").status).toBe("werkstatt"); await r.weg(); expect(auto("f1").status).toBe("verfuegbar"); r = await gut("Gib den Kleinwagen 8 in die Werkstatt"); expect(auto("f2").status).toBe("werkstatt"); await r.weg();
  for (const s of ["Tausch Bus 6 gegen Kleinwagen 8", "Gib Max Muster statt Bus 6 den Kleinwagen 8"]) { r = await gut(s); expect([auto("f1").mitarbeiterId, auto("f2").mitarbeiterId]).toEqual([null, "m1"]); await r.weg(); expect([auto("f1").mitarbeiterId, auto("f2").mitarbeiterId]).toEqual(["m1", null]); }
  expect(grund(await karte("Tausch Bus 6 gegen Bus 5", "fuhrpark"))).toContain("nicht frei");
});
it("Reparatur : vorlegen, puis la Leitung la libère ; Unterschrift et Führerschein demandés par message", async () => {
  const e = () => F().ereignisse[0]; expect(grund(await karte("Leg die Reparatur von Bus 5 zur Freigabe vor", "fuhrpark"))).toContain("Was kostet"); await gut("Leg die Reparatur von Bus 5 zur Freigabe vor, 350 Euro"); expect(e()).toMatchObject({ panneStatus: "an_leitung", kosten: 350 });
  const r = await gut("Gib die Reparatur von Bus 5 frei", "chefin"); expect(e().panneStatus).toBe("freigegeben"); await r.weg(); expect(e().panneStatus).toBe("an_leitung"); POST.da = [];
  const u = await gut("Fordere die Unterschrift für die Übernahme von Bus 6 an"); expect(POST.da).toMatchObject([{ an: "ma:m1" }]); await u.weg(); expect(POST.da).toEqual([]); const s = await gut("Fordere den Führerschein von Erika Beispiel an"); expect(POST.da).toMatchObject([{ an: "ma:m2", titel: "Führerschein bitte zeigen" }]); await s.weg();
});
it("une question, une nouvelle et la vieille remise de véhicule restent ce qu'elles sont ; sans droit, rien", async () => {
  const id = (s, d = "fuhrpark") => { const b = bueroBefehl(s, { welt: WELT, kontext: K(d), jetzt: JETZT }); return b && b.buero ? b.buero.id : null; };
  expect([id("Wann läuft der TÜV von Bus 6 ab?"), id("Ist ein freies Auto da?")].some((x) => /^fz_(tuev|frei)/.test(x || ""))).toBe(false); expect(id("Weise Stefan Probe das Fahrzeug XX-UE 103 zu, von Montag bis Freitag")).toBe("fahrzeug"); expect(id("Trag 80 Euro TÜV-Kosten für Bus 6 ein")).toBe("fz_kosten");
  const b = await karte("Gib Stefan Probe ein freies Auto", "statistiker"); expect(!b || b.blockiert).toBe(true); expect(perioden()).toEqual([]);
});
