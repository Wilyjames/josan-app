// Chef, 25.12.2026, 14:56 : « Wily doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande » ; niemandem wird das Recht an seiner eigenen Arbeit genommen. Erfundene Welt.
import { describe, expect, it, vi, afterAll } from "vitest"; import fs from "node:fs";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PLANUNG_NUR, darfPlanen, tuerArt } from "../../lib/planungNurEl1225.js";
schalterLeserSetzen(() => ({ [PLANUNG_NUR]: "an", "josan:zwilling_eins_1223": "an" })); afterAll(() => schalterLeserSetzen(null));
const { bueroBefehl, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { auftragAusfuehren } = await import("../../lib/assistent/auftragLauf.js"), { automatikSatz } = await import("../../modules/assistent/voll1224/regler1225.js");
const jetzt = new Date("2026-12-25T12:00:00Z"), els = (drole) => ({ drole, person: { name: "Eva Probe" } }), schritt = (porte) => ({ porte, args: { x: 1 }, text: porte }), karte = (p) => ({ auftrag: { id: p, titel: p, stufe: "ausfuehren", schritte: [schritt(p)] }, pruefungen: [] });
const TUEREN = Object.keys(mitBueroTueren({ gehZu: () => true })).filter((p) => tuerArt(p));

describe("Planung und Lohn auf Auftrag, mit eingeschaltetem Schlüssel", () => {
  it("jede Planungstür und jede Lohntür schreibt nach dem Auftrag, genau einmal ; davor keine", async () => {
    expect(TUEREN.filter((p) => tuerArt(p) === "planung").length).toBeGreaterThan(15); expect(TUEREN.filter((p) => tuerArt(p) === "lohn").length).toBeGreaterThan(8);
    for (const p of TUEREN) { const tuer = vi.fn(async () => ({ ok: true })), b = karte(p); expect([p, tuer.mock.calls.length]).toEqual([p, 0]); const r = await auftragAusfuehren(b.auftrag, { akteur: { name: "Eva Probe", rolle: "einsatzleiter" }, tueren: { [p]: tuer }, frage: "Mach es", wahl: true }); expect([p, r.ok, tuer.mock.calls.length]).toEqual([p, true, 1]); }
  });
  it("ein « Ja » für mehrere Karten gilt für alle, auch für Planung und Lohn", () => {
    const faden = ["sende", "planSchreiben", "vorschussEintragen"].map((p, i) => ({ id: i, paket: "p", text: "x", stand: "offen", befehl: karte(p) }));
    expect(unterwegs("Ja", { faden, welt: { data: { stammdaten: { mitarbeiter: [], kunden: [] }, weeks: [] } }, kontext: els("einsatzleiter"), jetzt }).alle).toHaveLength(3);
  });
  it("jedes Fach plant seine Sache wie vorher : darfPlanen fragt nicht nach dem Profil, die Knöpfe des Zwillings bleiben offen", async () => {
    for (const d of ["chefin", "fuhrpark", "unterkunft", "fahrgemeinschaft", "material", "verwaltung", "einsatzleiter", "master"]) expect(darfPlanen(d)).toBe(true);
    const { darf, alleLoesungen } = await import("../../lib/zwilling/loesen/register.js"), l = alleLoesungen().filter((x) => tuerArt(x.porte) === "planung"), offen = (d) => l.filter((x) => darf(x, { drole: d, name: "Eva Probe", schreibRechte: null })).map((x) => x.id);
    expect(offen("fuhrpark")).toContain("fahrzeug-tauschen"); expect(offen("unterkunft").length).toBeGreaterThan(0); expect(offen("fahrgemeinschaft").length).toBeGreaterThan(0); expect(offen("lohn").length).toBe(0);
  });
  it("der Schirm hält Planung und Lohn nicht mehr zurück", () => { const t = fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); expect(t).not.toMatch(/nurMitDruck|jaAufteilen|planVerboten|nurAlsVorschlag/u); expect(t).toMatch(/for \(const z of u\.alle\) await befehlJa\(z\)/u); });
  it("« Stell die Planung auf automatisch » führt zur Einstellung ; eine Frage oder ein Auftrag mit Datum bleibt, was er ist", () => {
    for (const s of ["Stell die Planung auf automatisch", "der Zwilling soll die Planung allein machen", "Lohn auf automatisch stellen", "planung soll wieder nachfragen", "Fahrzeuge automatisch verteilen", "Stell die Planung wieder auf Auftrag"]) { expect([s, automatikSatz(s)]).toEqual([s, true]); expect(bueroBefehl(s, { welt: { data: { stammdaten: { mitarbeiter: [], kunden: [], baustellenAdr: {} }, weeks: [] } }, kontext: els("master"), jetzt }).buero.id).toBe("regler_stufe"); }
    for (const s of ["Macht Wily den Plan allein?", "Was läuft in der Planung automatisch", "Plane Testdorf am 28.12. mit zwei SI", "Dario soll am Montag allein im Auto fahren", "Sag der Verwaltung: Lohn soll automatisch laufen"]) expect([s, automatikSatz(s)]).toEqual([s, false]);
  });
});
