// A6 (25.12.2026) — drei neue Aufträge nach dem « Ja » durch die echte Tür, und zurück : Lohn als bezahlt eintragen, Zahlung zurücknehmen, Sicherung holen. Dazu der Vorschuss in Raten. Erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = [], ruf = async (name, args) => { rpcs.push([name, args]); return { data: name === "lohn_auszahlung_bestaetigen" ? { neu: args.p_personen.length, schon: 0 } : name === "lohn_auszahlung_zuruecknehmen" ? { zurueck: args.p_personen.length } : null, error: null }; };
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (n, a) => ruf(n, a), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const geholt = []; vi.mock("../../lib/backup.js", async (o) => ({ ...(await o()), backupHerunterladen: async (a) => { geholt.push(a); return { schluessel: 42 }; } }));
schalterLeserSetzen(() => KARTE);
const { setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js"), { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { freigabeSchluessel } = await import("../../modules/lohn/repository.js"), { werMacht } = await import("../../modules/assistent/voll1224/werMacht.js"), { NEU_GESTEN } = await import("../../modules/assistent/voll1224/geldNeu1225.js");
const JETZT = new Date("2026-12-24T09:00:00Z"), MA = [["m1", "Max Muster"], ["m2", "Erika Beispiel"], ["m3", "Stefan Probe"]].map(([id, name]) => ({ id, name })), WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [] } };
const M = { drole: "master", person: { name: "Mia Master" } }, m = "2026-11", frei = (id) => [freigabeSchluessel(m, id), { status: "freigegeben", freigabeTs: "2026-12-01T08:00:00Z", brutto: 100 }];
const reihe = (id, name) => ({ maId: id, name, brutto: 100, auszahlung: 80, netMin: 600 });
const D = (bezahlt = []) => ({ darf: true, jePerson: true, monat: m, sd: { mitarbeiter: MA }, res: { rows: MA.map((x) => reihe(x.id, x.name)), summe: {} }, abschluss: {}, pruefung: {}, freigaben: Object.fromEntries([frei("m1"), frei("m2")]), auszahlungen: bezahlt });
const karte = (satz, d = D(), kontext = M) => { const o = { welt: WELT, kontext, jetzt: JETZT }, b = bueroBefehl(satz, o); return b && b.buero ? bueroLesen(b, { ...o, lesen: { lohnMonat: async () => d } }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), akteur = { name: "Mia Master", rolle: "master" }, ja = (b) => auftragAusfuehren(b.auftrag, { akteur, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l) => rueckgaengigAusfuehren(l, { akteur, tueren: Tu() });
const halt = (b) => (b.pruefungen.find((p) => p.art === "halt") || {}).text || "";
const nurZahlung = () => rpcs.filter(([n]) => /^lohn_auszahlung_(?:best|zur)/u.test(n));
beforeEach(() => { setDemo(false); schalterLeserSetzen(() => KARTE); rpcs.length = 0; geholt.length = 0; for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it("lohn-bezahlt : alle freigegebenen, der Tag steht auf der Karte, erst das Ja schreibt, Rückgängig nimmt es weg", async () => {
  const b = await karte("Trag den Lohn für November als bezahlt ein am 15.12.2026"); expect(b.buero.id).toBe("lohn-bezahlt"); expect(halt(b)).toBe(""); expect(JSON.stringify(b.entwurf.zeilen)).toContain("15.12.2026"); expect(JSON.stringify(b.entwurf.zeilen)).toContain("2 Personen"); expect(JSON.stringify(b.pruefungen)).toContain("kein Geld raus"); expect(nurZahlung()).toEqual([]);
  const l = await ja(b); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); expect(nurZahlung()).toEqual([["lohn_auszahlung_bestaetigen", { p_monat: m, p_personen: ["m1", "m2"], p_bezahlt_am: "2026-12-15" }]]);
  expect((await zurueck(l)).ok).toBe(true); expect(nurZahlung().at(-1)).toEqual(["lohn_auszahlung_zuruecknehmen", { p_monat: m, p_personen: ["m1", "m2"], p_grund: "Über Wily zurückgenommen" }]);
});
it("lohn-bezahlt : eine Person ; nicht freigegeben, schon bezahlt, laufender Monat, ohne Server : es sagt, was fehlt", async () => {
  const b = await karte("Trag den Lohn von Max Muster für November als bezahlt ein"); expect(halt(b)).toBe(""); expect(JSON.stringify(b.entwurf.zeilen)).toContain("(heute)"); await ja(b); expect(nurZahlung()[0][1]).toEqual({ p_monat: m, p_personen: ["m1"], p_bezahlt_am: "2026-12-24" });
  expect(halt(await karte("Trag den Lohn von Stefan Probe für November als bezahlt ein"))).toContain("Gib den Lohn von Stefan Probe im");
  expect(halt(await karte("Trag den Lohn von Max Muster für November als bezahlt ein", D([{ monat: m, person: "m1", bezahltAm: "2026-12-15", von: "X", zurueck: null }])))).toContain("schon als bezahlt da");
  expect(halt(await karte("Trag den Lohn für Dezember als bezahlt ein"))).toContain("läuft noch"); expect(halt(await karte("Trag den Lohn für November als bezahlt ein", { ...D(), auszahlungen: undefined }))).toContain("noch nicht eingeschaltet"); expect(halt(await karte("Trag den Lohn für November als bezahlt ein", { ...D(), auszahlungen: null }))).toContain("nicht gelesen");
});
it("lohn-bezahlt : nur der Administrator, wie am Schirm ; die anderen hören, wer es macht", async () => {
  for (const d of ["lohn", "chefin", "verwaltung", "teamleiter"]) { const b = await karte("Trag den Lohn für November als bezahlt ein", D(), { drole: d, person: { name: "Lo" } }); expect(b.blockiert, d).toBe(true); expect(halt(b), d).toContain("nicht zu deinem Bereich"); expect(JSON.stringify(b.entwurf), d).not.toMatch(/€/u); }
  expect(werMacht(NEU_GESTEN[0], "lohn")).toEqual(["master"]);
});
it("lohn-bezahlt-weg : mit Grund, und das Zurück trägt denselben Tag wieder ein", async () => {
  const z = D([{ monat: m, person: "m1", bezahltAm: "2026-12-15", von: "X", zurueck: null }]); expect(halt(await karte("Nimm die Zahlung im Lohn von Max Muster für November zurück", z))).toContain("braucht es einen Grund"); expect(halt(await karte("Nimm die Zahlung im Lohn von Erika Beispiel für November zurück: falsch", z))).toContain("keine Zahlung eingetragen");
  const b = await karte("Nimm die Zahlung im Lohn von Max Muster für November zurück: Bank hat abgelehnt", z); expect(halt(b)).toBe(""); const l = await ja(b); expect(l.ok).toBe(true); expect(nurZahlung()).toEqual([["lohn_auszahlung_zuruecknehmen", { p_monat: m, p_personen: ["m1"], p_grund: "Bank hat abgelehnt" }]]); expect((await zurueck(l)).ok).toBe(true); expect(nurZahlung().at(-1)[1]).toEqual({ p_monat: m, p_personen: ["m1"], p_bezahlt_am: "2026-12-15" });
});
it("sicherung-holen : erst nach dem Ja, mit dem Namen der Person ; wer das Recht nicht hat, bekommt keine", async () => {
  const b = await karte("Lade eine Sicherung herunter"); expect(b.buero.id).toBe("sicherung-holen"); expect(geholt).toEqual([]); const l = await ja(b); expect(l.ok).toBe(true); expect(geholt).toHaveLength(1); for (const d of ["lohn", "verwaltung", "qm"]) expect((await karte("Lade eine Sicherung herunter", D(), { drole: d, person: { name: "Lo" } })).blockiert, d).toBe(true);
});
it("Vorschuss in Raten : die erste Rate, aufgerundet, der Rest bleibt offen", async () => {
  const a = { id: "v1", typ: "vorschuss", mitarbeiterId: "m1", name: "Max Muster", betrag: 100, status: "genehmigt", createdAt: "2026-12-02T10:00:00Z", entschiedenAm: "2026-12-03T10:00:00Z", updatedAt: "2026-12-03T10:00:00Z" }, o = { welt: WELT, kontext: { drole: "lohn", person: { name: "Lo Lohn" } }, jetzt: JETZT };
  const b = await bueroLesen(bueroBefehl("Zieh den Vorschuss von Max Muster in 3 Raten vom Lohn ab", o), { ...o, lesen: { vorschuesse: async () => [a], grenze: async () => 500 } }); expect(halt(b)).toBe(""); expect(b.auftrag.schritte[0].args).toMatchObject({ betrag: 33.34, rest: 100, grund: "in 3 Raten vereinbart" }); expect(JSON.stringify(b.pruefungen)).toMatch(/Offen bleiben danach 66,66/u);
});
