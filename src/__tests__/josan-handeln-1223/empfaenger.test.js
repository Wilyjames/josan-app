// S2-HANDELN (23.12.2026) — à qui et quel texte : le texte se sépare de l'ordre, les personnes viennent des données, rien n'est deviné.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { nachrichtText, personenImSatz, gruppeAusSatz, empfaengerBefehl, empfaengerLesen, ERINNERT_TUER, mitEmpfaengerTueren } = await import("../../modules/assistent/handelnEmpfaenger.js");
const { auftragAusSatz } = await import("../../lib/assistent/auftragAusSatz.js");
const { woerterDerWelt } = await import("../../lib/assistent/faktenraum.js");

const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WELT = { file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: [
  { titles: tage(() => "Hanau"), days: tage(() => ({ uhrzeit: "06:00-14:00" })), pers: [
    { perDay: tage((d) => (d === 3 ? { gemeldet: "Max Muster", maId: "m1", funktion: "SIPO" } : {})) },
    { perDay: tage((d) => (d === 3 ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SIPO" } : {})) }] }] }] } };
const JETZT = new Date("2026-12-23T09:00:00Z");
const TUEREN = { sende: async () => ({}), gehZu: () => {}, empfaengerFuer: async () => null };
const EL = { drole: "einsatzleiter", person: { name: "Eva Einsatz" } };
const erst = (satz) => empfaengerBefehl(auftragAusSatz(satz, { tueren: TUEREN, woerter: woerterDerWelt(WELT), jetzt: JETZT.toISOString() }), satz);
const ganz = (satz, opt = {}) => empfaengerLesen(erst(satz), { welt: WELT, kontext: EL, tueren: TUEREN, jetzt: JETZT, konto: async () => [], ...opt });
const sendet = (b) => b.auftrag.schritte.filter((s) => s.porte === "sende").map((s) => [s.args.an, s.args.text]);
beforeEach(() => { schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; });

it("le texte sans les mots de l'ordre ; une heure n'est pas un doublepoint", () => {
  expect(nachrichtText("Schick Max Muster eine Nachricht: Treffpunkt ist um 6:30 Tor Nord")).toBe("Treffpunkt ist um 6:30 Tor Nord");
  expect(nachrichtText("Schick Max um 6:30 eine Nachricht")).toBeNull();
  expect(nachrichtText("Erinnere Max Muster an den Leistungsnachweis.")).toBe("Erinnerung an den Leistungsnachweis");
  expect(nachrichtText("Fordere das Protokoll von Max an")).toBe("Bitte einreichen: Protokoll");
  expect(nachrichtText("Mahne die Rückgabe von Max")).toBe("Bitte erledigen: Rückgabe");
});
it("les noms : entier, prénom unique, jamais un homonyme choisi, jamais un nom cité dans le texte", () => {
  expect(personenImSatz("Fordere die Belege von Max und Erika an", MA)).toEqual({ personen: [{ name: "Max Muster", maId: "m1" }, { name: "Erika Beispiel", maId: "m2" }], mehrdeutig: [] });
  expect(personenImSatz("Mahne die Rückgabe von Stefan", MA)).toEqual({ personen: [], mehrdeutig: ["Stefan"] });
  expect(personenImSatz("Schick Max eine Nachricht: Erika kommt später", MA).personen.map((p) => p.name)).toEqual(["Max Muster"]);
  expect(personenImSatz("Schick Stefan Probe eine Nachricht: Hallo", MA)).toEqual({ personen: [{ name: "Stefan Probe", maId: "m4" }], mehrdeutig: [] });
});
it("AUS : le befehl lui-même, les portes elles-mêmes", () => {
  delete KARTE["josan:zwilling_eins_1223"];
  const b = { auftrag: { id: "erinnern", schritte: [] } };
  expect(empfaengerBefehl(b, "Erinnere Max")).toBe(b); expect(mitEmpfaengerTueren(TUEREN)).toBe(TUEREN);
});

describe("clé AN", () => {
  it("bloqué tant que les personnes ne sont pas lues ; puis une étape par personne, avec le texte montré", async () => {
    expect(erst("Schick Max Muster eine Nachricht: Hallo").blockiert).toBe(true);
    const b = await ganz("Schick Max Muster eine Nachricht: Hallo");
    expect(b.blockiert).toBe(false); expect(sendet(b)).toEqual([["ma:m1", "Hallo"]]);
    expect(b.entwurf.zeilen).toEqual([["An", "Max Muster"], ["Text", "Hallo"]]);
  });
  it("sans texte, homonyme, inconnu : bloqué, et le motif est dit", async () => {
    expect((await ganz("Schick Max Muster eine Nachricht")).pruefungen.at(-1).text).toContain("Es fehlt der Text");
    const h = await ganz("Schick Stefan eine Nachricht: Hallo");
    expect(h.blockiert).toBe(true); expect(h.pruefungen.map((p) => p.text).join()).toContain("Mehrere Personen heißen so: Stefan");
    expect((await ganz("Schick Unbekannt eine Nachricht: Hallo")).blockiert).toBe(true);
  });
  it("« Erinnere alle, die noch nicht bestätigt haben » : la liste lue, chacun une fois, la relance notée après", async () => {
    const lesen = async (w) => (w.tag === "KW52" ? [{ name: "Max Muster", maId: "m1", offen: 2, erinnert: 1 }, { name: "Erika Beispiel", maId: "m2", offen: 1, erinnert: 0 }, { name: "Niemand", maId: "", offen: 1, erinnert: 0 }] : []);
    const b = await ganz("Erinnere alle, die noch nicht bestätigt haben.", { lesen });
    expect(sendet(b).map((x) => x[0])).toEqual(["ma:m1", "ma:m2"]);
    expect(b.auftrag.schritte.at(-1)).toMatchObject({ porte: ERINNERT_TUER, args: { woche: "KW52", namen: ["Max Muster", "Erika Beispiel"] } });
    expect(b.pruefungen.map((p) => p.text)).toEqual(["Empfänger gefunden: 2", "Davon schon einmal erinnert: 1", "Bekommt nichts, weil keine eindeutige Person gefunden ist: Niemand"]);
    expect(b.blockiert).toBe(false);
    // Le Teamleiter n'écrit pas dans les Bestätigungen : sa relance part, sans l'étape « vermerken » (elle serait refusée après l'envoi).
    const tl = await ganz("Erinnere alle, die noch nicht bestätigt haben.", { lesen, kontext: { drole: "teamleiter", person: { name: "T" } } });
    if (tl.auftrag && Array.isArray(tl.auftrag.schritte) && tl.auftrag.schritte.length) { expect(tl.auftrag.schritte.some((x) => x.porte === ERINNERT_TUER)).toBe(false); expect(tl.auftrag.vorschau.join(" ")).not.toContain("vermerken"); }
  });
  it("pas lu, pas dans son menu, semaine absente : rien ne part", async () => {
    const satz = "Erinnere alle Unbestätigten";
    expect((await ganz(satz, { lesen: async () => { throw new Error("netz"); } })).pruefungen.at(-1).text).toContain("nicht gelesen");
    expect((await ganz(satz, { kontext: { drole: "unterkunft" }, lesen: async () => [] })).pruefungen.at(-1).text).toContain("nicht zu deinem Bereich");
    expect((await ganz("Erinnere alle Unbestätigten der KW 41", { lesen: async () => [] })).pruefungen.at(-1).text).toContain("nicht geladen");
    expect((await ganz("Erinnere alle, deren Nachweis bald abläuft.", { kontext: { drole: "chefin" } })).pruefungen.at(-1).text).toContain("nicht gelesen");
  });
  it("le team d'une Baustelle un jour dit ; les Nachweise d'une personne une seule fois", async () => {
    const t = await ganz("Schick allen in Hanau am 24.12. eine Nachricht: Tor Nord");
    expect(gruppeAusSatz("Schick allen in Hanau eine Nachricht: x", { ort: "Hanau" })).toBe("team");
    expect(sendet(t).map((x) => x[0])).toEqual(["ma:m1", "ma:m2"]);
    expect((await ganz("Schick allen in Hanau am 25.12. eine Nachricht: Tor Nord")).blockiert).toBe(true);
    const n = await ganz("Erinnere alle, deren Nachweis bald abläuft.", { kontext: { drole: "chefin", person: { name: "C" } }, welt: { ...WELT, file: { pflichtVorEinsatz: [{ person: "Max Muster", titel: "A" }, { person: "Max Muster", titel: "B" }], fuehrerscheinLaeuftAb: [] } }, tueren: { ...TUEREN, empfaengerFuer: async () => "ma:m1" } });
    expect(sendet(n)).toHaveLength(1);
  });
  it("« Erinnere mich … » et les ordres sans envoi restent inchangés", () => {
    const b = { auftrag: { id: "erinnern", schritte: [] } }; expect(empfaengerBefehl(b, "Erinnere mich morgen um 8 an den TÜV")).toBe(b);
    const c = { auftrag: { id: "oeffnen", schritte: [] } }; expect(empfaengerBefehl(c, "Öffne den Plan")).toBe(c);
  });
  it("Stufe 2 : les personnes et le texte se lisent, l'ordre reste « ouvrir l'écran »", async () => {
    const b0 = erst("Schick Max Muster eine Nachricht: Hallo");
    const vor = { ...b0, auftrag: { id: "nachricht-senden:vorbereitet", schritte: [{ porte: "gehZu", args: {} }], vorschau: [] } };
    const b = await empfaengerLesen(vor, { welt: WELT, kontext: EL, tueren: TUEREN, jetzt: JETZT });
    expect(b.auftrag.schritte).toEqual([{ porte: "gehZu", args: {} }]); expect(b.blockiert).toBe(false);
    expect(b.entwurf.zeilen).toEqual([["An", "Max Muster"], ["Text", "Hallo"]]);
  });
  it("la vraie lecture des confirmations : seuls les jours à venir, et la relance s'écrit au même registre que l'écran", async () => {
    const { MEM } = await import("../../lib/storage.js");
    expect(MEM).toBeTruthy(); delete MEM["state:conf"]; delete MEM["state:conf2"]; delete MEM["state:erinner"];
    const b = await ganz("Erinnere alle Unbestätigten");
    expect(b.blockiert, JSON.stringify(b.pruefungen)).toBe(false); expect(sendet(b).map((x) => x[0])).toEqual(["ma:m2", "ma:m1"]);
    expect((await ganz("Erinnere alle Unbestätigten", { jetzt: new Date("2026-12-25T09:00:00Z") })).pruefungen.at(-1).text).toContain("wartet keine Bestätigung");
    const s = b.auftrag.schritte.at(-1); await mitEmpfaengerTueren(TUEREN)[ERINNERT_TUER](s.args);
    expect(Object.keys(MEM["state:erinner"] || {})).toHaveLength(2);
    expect((await ganz("Erinnere alle Unbestätigten")).pruefungen.map((p) => p.text)).toContain("Davon schon einmal erinnert: 2");
  });
});
