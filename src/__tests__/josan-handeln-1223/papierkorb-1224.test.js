// JUMEAU-3 (24.12.2026) — la corbeille, dite à Wily : la question liste, l'ordre fait revenir, « Rückgängig » remet dedans. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren, planFrage } = await import("../../modules/assistent/handelnBuero.js");
const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const { korbFrage, korbOrdre } = await import("../../modules/assistent/voll1224/korb1224.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");

const JETZT = new Date("2026-12-24T12:00:00Z"), WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: [], kunden: [] }, weeks: [] } };
const K = (drole = "chefin") => ({ drole, person: { name: "Mia Master" } });
const karte = async (satz, drole, lesen = {}) => { const k = K(drole), b = bueroBefehl(satz, { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT, lesen: { rsPause: 0, ...lesen } }) : b; };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, drole = "chefin") => auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: drole }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: "Mia Master" } });
const halt = (b) => ((b.pruefungen || []).find((p) => p.art === "halt") || {}).text, text = (b) => b.antwort.saetze.map((s) => s.text), chips = (b) => (b.antwort.vorschlaege || []).map((c) => c.frage);
const AM = (n) => `2026-12-2${n}T09:00:00.000Z`, G = (n) => ({ geloeschtAm: AM(n), geloeschtVon: "P-1", geloeschtGrund: "Probe" });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); for (const k of Object.keys(KARTE)) delete KARTE[k];
  Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "fuhrpark:papierkorb_1224": "an", "material:papierkorb_1224": "an", "unterkunft:papierkorb_1224": "an", "fahrgemeinschaft:vorschlag_korb_1224": "an" }); schalterLeserSetzen(() => KARTE);
  MEM["state:material"] = { inventar: [{ id: "a2", name: "Helm" }], bewegungen: [], rueckgaben: [], papierkorb: [{ id: "a1", art: "artikel", eintrag: { id: "a1", name: "Leitkegel Banc", bestand: 5 }, bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", menge: 1, ts: AM(0) }], rueckgaben: [], ...G(1) }] };
  MEM["state:fuhrpark"] = { fahrzeuge: [], papierkorb: [{ id: "f1", art: "fahrzeug", eintrag: { id: "f1", kennzeichen: "XX-UE 101", name: "Bus 5" }, kaskade: {}, ...G(3) }, { id: "k1", art: "kosten", kennzeichen: "XX-UE 101", eintrag: { id: "k1", bezeichnung: "Steuer", betrag: 120, datum: "2026-12-20" }, ...G(2) }] };
  MEM["state:unterkunft"] = { unterkuenfte: [] }; MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] }; MEM["state:unterkunft_papierkorb"] = [{ id: "u1", eintrag: { id: "u1", name: "Pension Linde", adresse: "Lindenweg 7", belegungen: [] }, zuordnungen: [], ...G(2) }]; });

const FRAGEN = ["Was liegt im Papierkorb?", "Zeig mir den Papierkorb", "was ist im papierkorb", "Welche Artikel wurden gelöscht?", "Wer hat das Fahrzeug gelöscht?", "Was wurde im Fuhrpark gelöscht?", "Welche Unterkünfte sind gelöscht?"];
const ORDRES = ["Hol den gelöschten Artikel zurück", "Hol bitte den gelöschten Artikel Leitkegel Banc zurück", "Stell die Unterkunft Pension Linde wieder her", "Hol den Bus 5 aus dem Papierkorb", "Mach das Löschen vom Leitkegel rückgängig", "Bring das gelöschte Auto zurück", "Gelöschte Unterkunft wiederherstellen", "Stelle den zuletzt gelöschten Eintrag wieder her"];
it("Frage bleibt Frage, Auftrag bleibt Auftrag ; andere Dinge gehen ihren Weg", () => {
  for (const s of FRAGEN) { expect([s, korbFrage(s), korbOrdre(s), planFrage(s, K())]).toEqual([s, true, false, true]); expect([s, bueroBefehl(s, { welt: WELT, kontext: K(), jetzt: JETZT }).buero.id]).toEqual([s, "korb_zeigen"]); }
  for (const s of ORDRES) { expect([s, korbFrage(s), korbOrdre(s)]).toEqual([s, false, true]); expect([s, bueroBefehl(s, { welt: WELT, kontext: K(), jetzt: JETZT }).buero.id]).toEqual([s, "korb_holen"]); expect([s, unterwegs(s, { welt: WELT, kontext: K(), jetzt: JETZT })]).toEqual([s, null]); }
  for (const s of ["Hol die Warnleuchte von Erika Beispiel zurück", "Nimm Max Muster das Auto weg", "Wer hat die Schicht gelöscht?", "Stell die Sicherung wieder her", "Hol das Projekt Hanau aus dem Archiv zurück", "Schick Max eine Nachricht: Der Artikel ist gelöscht", "Mach das rückgängig", "Der Bus 5 ist wieder ganz", "Lösch den Artikel Helm"]) expect([s, korbFrage(s), korbOrdre(s)]).toEqual([s, false, false]);
});
it("die Liste : das Jüngste zuerst, mit Knöpfen ; jedes Profil hört nur seine Bereiche", async () => {
  const b = await karte("Was liegt im Papierkorb?"); expect(text(b)).toEqual(["Im Papierkorb liegen 4 Einträge.", "Fahrzeug XX-UE 101 · Bus 5, gelöscht am 23.12.2026 von P-1.", expect.stringContaining("120,00"), "Unterkunft Pension Linde, gelöscht am 22.12.2026 von P-1.", "Artikel Leitkegel Banc, gelöscht am 21.12.2026 von P-1."].map((x) => x)); expect(chips(b)).toHaveLength(4);
  for (const f of chips(b)) { const c = await karte(f); expect([f, halt(c), c.auftrag.schritte.map((x) => x.porte)]).toEqual([f, undefined, ["papierkorbHolen"]]); }
  expect(text(await karte("Was liegt im Papierkorb?", "material"))).toEqual(["Im Papierkorb liegt 1 Eintrag.", expect.stringContaining("Leitkegel")]); expect(text(await karte("Welche Unterkünfte sind gelöscht?"))).toHaveLength(2);
  expect(halt(await karte("Was liegt im Papierkorb?", "lohn"))).toBe("Das gehört nicht zu deinem Bereich."); expect(text(await karte("Welche Versicherungen sind gelöscht?"))).toEqual(["Versicherung: Im Papierkorb liegt nichts."]);
});
it("holen, Ja, zurück da ; Rückgängig legt es wieder hinein ; ein zweites Ja erfindet nichts", async () => {
  const b = await karte("Hol den gelöschten Artikel zurück"); expect(b.entwurf.zeilen).toEqual([["Artikel", "Leitkegel Banc"], ["Gelöscht", "am 21.12.2026 von P-1"], ["Warum gelöscht", "Probe"]]); expect((await karte("Hol den gelöschten Artikel zurück, weil er noch gebraucht wird")).entwurf.zeilen.at(-1)).toEqual(["Grund", "er noch gebraucht wird"]); expect(MEM["state:material"].inventar).toHaveLength(1);
  const l = await ja(b); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); expect(MEM["state:material"].inventar.map((a) => a.id)).toEqual(["a2", "a1"]); expect(MEM["state:material"].bewegungen).toHaveLength(1); expect(MEM["state:material"].papierkorb).toEqual([]);
  expect((await ja(b)).ok).toBe(false); expect((await zurueck(l)).ok).toBe(true); expect(MEM["state:material"].inventar.map((a) => a.id)).toEqual(["a2"]); expect(MEM["state:material"].papierkorb[0]).toMatchObject({ id: "a1", geloeschtVon: "Mia Master" });
});
it.each([["Stell die Unterkunft Pension Linde wieder her", () => MEM["state:unterkunft"].unterkuenfte], ["Hol den Bus 5 aus dem Papierkorb", () => MEM["state:fuhrpark"].fahrzeuge], ["Stelle den zuletzt gelöschten Eintrag wieder her", () => MEM["state:fuhrpark"].fahrzeuge]])("%s : hin und zurück", async (satz, da) => {
  const b = await karte(satz); expect(halt(b)).toBe(undefined); const l = await ja(b); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); expect(da()).toHaveLength(1); const r = await zurueck(l); expect(r.ok, JSON.stringify(r)).toBe(true); expect(da()).toHaveLength(0);
});
it("mehrere passen : Wily fragt mit Knöpfen ; ein fremder Name, kein Recht, eine gefallene Lesung : ein klarer Satz, nichts geschrieben", async () => {
  const b = await karte("Hol das aus dem Papierkorb zurück"); expect(text(b)[0]).toBe("Was genau soll zurückkommen."); expect(chips(b)).toHaveLength(4);
  expect(halt(await karte("Hol die gelöschte Pension Rose zurück"))).toBe("„Rose“ liegt nicht im Papierkorb."); expect(halt(await karte("Hol das gelöschte Auto XX-UE 999 zurück"))).toContain("liegt nicht im Papierkorb"); expect(halt(await karte("Hol den gelöschten Artikel zurück", "lohn"))).toBe("Das gehört nicht zu deinem Bereich.");
  const aus = await karte("Hol den gelöschten Artikel zurück", "chefin", { korb: async () => { throw new Error("weg"); } }); expect(aus.blockiert).toBe(true); expect(text(aus)[0]).toContain("Der Papierkorb antwortet gerade nicht");
  delete KARTE["material:papierkorb_1224"]; expect(halt(await karte("Hol den gelöschten Artikel zurück"))).toBe("Davon liegt nichts im Papierkorb.");
});
