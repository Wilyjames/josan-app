// S2-HANDELN (23.12.2026, ABNAHME-2 rouges 1 et 2) — pas jugé ou refusé : pas de oui, et la raison ; le véhicule en Werkstatt porte la phrase de l'écran.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { empfaengerBefehl, empfaengerLesen } = await import("../../modules/assistent/handelnEmpfaenger.js");
const { tauschLesen, TAUSCH_NICHT_GELESEN } = await import("../../modules/assistent/handelnTausch.js");
const { TAUSCH_UNGEPRUEFT } = await import("../../modules/planenSmart/planung/saetze.js");
const { auftragAusSatz } = await import("../../lib/assistent/auftragAusSatz.js");
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
const { fahrzeugWarnung } = await import("../../modules/fuhrpark/logic.js");
const SD = { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }] };
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d)), z = (gemeldet, maId, funktion) => ({ gemeldet, maId, abgerechnet: "", funktion });
const weeks = [{ tag: "KW53", monday: "2026-12-28", blocks: [["Hanau", "Max Muster", "m1", "SIPO"], ["Kandel", "Erika Beispiel", "m2", "SAKRA"]].map(([o, n, id, f]) =>
  ({ titles: tage(() => o), days: tage(() => ({ uhrzeit: "06:00-14:00" })), pers: [{ perDay: tage((d) => (d === 0 ? z(n, id, f) : {})) }] })) }];
const welt = { data: { weeks, stammdaten: SD }, ctxFuer: () => ({}) }, jetzt = new Date("2026-12-23T10:00:00Z");
beforeEach(() => { schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; KARTE["josan.handeln"] = "ein"; });
const satz = "Tausche Max und Erika am 28.12.2026";
const eins = () => empfaengerBefehl(auftragAusSatz(satz, { tueren: { planSchreiben: () => {} }, woerter: { personen: SD.mitarbeiter.map((m) => m.name), baustellen: ["Hanau", "Kandel"], kunden: [], funktionen: [] } }), satz, { welt, jetzt });
const seite = (kommt, ok, x = {}) => ({ stelle: { baustelle: "Hanau" }, kommt, geht: "", ok, fakten: null, grund: null, ...x });
const mit = (r) => tauschLesen(eins(), { welt, richter: async () => r });
const texte = (b) => b.pruefungen.map((p) => p.text).join(" | ");

it("avant le verdict, aucun oui", () => { expect(eins()).toMatchObject({ blockiert: true, wartetAufJa: true }); });
it("les deux côtés tiennent : le oui s'ouvre, avec ce qui reste à confirmer", async () => {
  const b = await mit({ seiten: [seite("Erika Beispiel", true, { fakten: { machbar: { gruende: [{ code: "X", text: "Bett noch buchen" }] } } }), seite("Max Muster", true)] });
  expect(b.blockiert).toBe(false); expect(texte(b)).toContain("Erika Beispiel, noch zu bestätigen: Bett noch buchen"); expect(texte(b)).not.toContain("beurteilbar");
  expect(b.entwurf.zeilen).toContainEqual(["Max Muster", "Kandel (SAKRA)"]); expect(b.auftrag.schritte[0].args.personen).toEqual(["Max Muster", "Erika Beispiel"]);
});
it("un côté refusé : pas de oui, et la raison du Planungsassistent", async () => {
  const b = await mit({ seiten: [seite("Erika Beispiel", false, { grund: { grund: "machbar", text: "zu wenig Ruhe" } }), seite("Max Muster", true)] });
  expect(b.blockiert).toBe(true); expect(texte(b)).toBe("Erika Beispiel kann nicht auf Hanau: zu wenig Ruhe");
});
it("pas jugé : pas de oui, et on dit quoi manque", async () => {
  const b = await mit({ ungeprueft: true, seiten: [seite("Erika Beispiel", true), seite("Max Muster", true)] });
  expect(b.blockiert).toBe(true); expect(texte(b)).toBe(TAUSCH_UNGEPRUEFT);
  const c = await empfaengerLesen(eins(), { welt: { ...welt, ctxFuer: null }, jetzt }); expect(c.blockiert).toBe(true); expect(texte(c)).toBe(TAUSCH_NICHT_GELESEN);
  // Un profil qui n'écrit pas dans le plan (QM) : le refus se dit avant le « Ja » ; la Einsatzleitung passe au contrôle comme avant.
  const q = await empfaengerLesen(eins(), { welt, kontext: { drole: "qm" }, jetzt }); expect(q.blockiert).toBe(true); expect(texte(q)).toContain("schreibt nicht in den Plan");
  const e = await empfaengerLesen(eins(), { welt: { ...welt, ctxFuer: null }, kontext: { drole: "einsatzleiter" }, jetzt }); expect(texte(e)).toBe(TAUSCH_NICHT_GELESEN);
  const d = await tauschLesen(eins(), { welt, richter: async () => { throw new Error("x"); } }); expect(d.blockiert).toBe(true);
});
it("un véhicule en Werkstatt : attribuable, avec la phrase exacte de l'écran ; sinon rien", async () => {
  const f = (status) => ({ ...welt, wissen: { r_fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", status }], zuordnungen: [], fuehrerscheine: { m1: { nummer: "P1", klassen: ["B"], gueltigBis: "2035-01-01", ablaufAm: "2035-01-01" } } } } });
  const los = async (status) => { const w = f(status), s = "Weise Max Muster das Fahrzeug B-AB 123 zu am 28.12.2026", b = bueroBefehl(s, { welt: w, kontext: { drole: "fuhrpark" }, jetzt }); return bueroLesen(b, { welt: w, kontext: { drole: "fuhrpark" }, jetzt }); };
  const w = await los("werkstatt"); expect(w.blockiert, JSON.stringify(w.pruefungen)).toBe(false); expect(w.pruefungen.map((p) => p.text)).toContain(fahrzeugWarnung({ status: "werkstatt" }));
  expect((await los("aktiv")).pruefungen.map((p) => p.text).join()).not.toContain("Werkstatt");
});
it("les Schichten d'une personne : une Schicht storniert n'est pas à couvrir", async () => {
  const { schichten } = await import("../../modules/assistent/handelnBueroMehr.js"); const w = structuredClone(weeks); const o = { welt: { data: { weeks: w } } };
  expect(schichten(o, "Max Muster", "2026-12-28", "2026-12-28")).toHaveLength(1); w[0].blocks[0].days[0].status = "Storniert";
  expect(schichten(o, "Max Muster", "2026-12-28", "2026-12-28")).toEqual([]); expect(schichten(o, null, "2026-12-28", "2026-12-28")).toHaveLength(2);
});
it("gesagt ist, wer wohin soll : passt der Tausch nicht dazu, wird nichts getauscht (Z0 26.12)", async () => {
  const lies = (t) => tauschLesen(empfaengerBefehl(auftragAusSatz(t, { tueren: { planSchreiben: () => {} }, woerter: { personen: SD.mitarbeiter.map((m) => m.name), baustellen: ["Hanau", "Kandel"], kunden: [], funktionen: [] } }), t, { welt, jetzt }), { welt, richter: async () => ({ seiten: [seite("Erika Beispiel", true), seite("Max Muster", true)] }) });
  expect(await lies("Tausche Max und Erika am 28.12.2026, max kandel, erika hanau")).toMatchObject({ blockiert: false });
  const b = await lies("Tausche Max und Erika am 28.12.2026, max hanau, erika kandel"); expect(b.blockiert).toBe(true); expect(texte(b)).toBe("Beim Tausch geht Max Muster nach Kandel und Erika Beispiel nach Hanau. Gesagt hast du: Max Muster nach Hanau, Erika Beispiel nach Kandel. Was soll ich tun?"); expect(b.wahl).toEqual([{ text: "Nur tauschen: Max nach Kandel", frage: "Tausche Max Muster und Erika Beispiel am 28.12.2026" }]);   // beide stehen schon da, wo sie sollen
  const e = eins(); e.gruppe.args.ziel = { "Max Muster": "Mainz", "Erika Beispiel": "Hanau" }; const c = await tauschLesen(e, { welt, richter: async () => ({ seiten: [] }) });
  expect(c.wahl[0]).toEqual({ text: "Max nach Mainz, Erika nach Hanau", frage: "Versetze Max Muster am 28.12.2026 nach Mainz. Dann versetze Erika Beispiel am 28.12.2026 nach Hanau" });
});
