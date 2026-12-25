// ZWILLING-SMART-4 (25.12.2026) — drei Knöpfe, die jetzt einen Satz haben: Leistung bestätigen, Priorität setzen, Nachfassen. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { lnPostfachRepository } = await import("../../modules/ln/postfachRepository.js"); const { nachfassenRepository } = await import("../../modules/audit/nachfassenRepository.js"); const { notificationsRepository } = await import("../../modules/notifications/repository.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toISOString().slice(0, 10); const de = (iso) => iso.split("-").reverse().join(".");
const mo = (() => { let d = T(-14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })(), di = new Date(Date.parse(`${mo}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }]; const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const block = (titel, kunde, anr, tage) => ({ titles: sieben((d) => (d < tage ? titel : "")), days: sieben((d) => (d < tage ? { uhrzeit: "06:00-14:00", anr, kunde } : {})), pers: [] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KWx", monday: mo, blocks: [block("Hanau", "Muster Bau GmbH", "A-1", 2), block("Kassel", "Probe Gleis AG", "A-2", 1)] }] } };
const P = (drole) => ({ drole, person: { name: "Mia Master" } }), M = P("master");
const karte = (satz, { kontext = M, lesen = {} } = {}) => { const b = bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext, jetzt: JETZT, lesen }) : b; };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }); const ja = (b) => auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: "master" }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: "Mia Master" } });
const wort = (b) => b.pruefungen.map((p) => p.text).join(" "), zeilen = (b) => Object.fromEntries(b.entwurf.zeilen), gut = (b) => expect(b.blockiert, wort(b)).toBe(false), lief = (l) => expect(l.ok, JSON.stringify(l.bericht)).toBe(true); const stand = () => lnPostfachRepository.stand();
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; });

it("die Sätze finden ihren Knopf; eine Frage ist kein Auftrag; aus: nichts", () => {
  const id = (s) => ((bueroBefehl(s, { welt: WELT, kontext: M }) || {}).buero || {}).id;
  expect(id("Bestätige die Leistung in Hanau am 08.12., weil der Kunde sie bestätigt hat")).toBe("ln-erwartung"); expect(id("Setze die Priorität für den Leistungsnachweis Hanau auf hoch, weil der Kunde wartet")).toBe("ln-prio");
  for (const s of ["Fass beim Urlaubsantrag von Max Muster nach", "Hak bei der Tankanfrage von Max Muster nach"]) expect(id(s), s).toBe("qm-nachfassen");
  for (const s of ["Welche Leistung ist bestätigt?", "Bestätige den Leistungsnachweis Hanau", "Setze die Priorität der Aufgabe auf hoch", "Wer fasst nach?"]) expect(["ln-erwartung", "ln-prio", "qm-nachfassen"], s).not.toContain(id(s));
  delete KARTE["josan:zwilling_eins_1223"]; expect(bueroBefehl("Fass beim Urlaubsantrag von Max Muster nach", { welt: WELT, kontext: M })).toBeNull();
});
it("Leistung bestätigen: ein Tag oder mehrere, mit Grund; die Rücknahme nimmt genau diese zurück", async () => {
  expect(wort(await karte("Bestätige die Leistung in Hanau"))).toContain("Baustelle und den Tag"); expect(wort(await karte(`Bestätige die Leistung in Hanau am ${de(mo)}`))).toContain("woher du es weißt");
  const b = await karte(`Bestätige die Leistung in Hanau vom ${de(mo)} bis ${de(di)}, weil der Kunde angerufen hat`); gut(b); expect(zeilen(b)).toMatchObject({ Leistungen: "2", Grund: "der Kunde angerufen hat" }); expect((await stand()).erwartungen).toHaveLength(0);
  const l = await ja(b); lief(l); expect((await stand()).erwartungen.map((e) => [e.art, e.von])).toEqual([["bestaetigt", "Mia Master"], ["bestaetigt", "Mia Master"]]); expect(wort(await karte(`Bestätige die Leistung in Hanau am ${de(mo)}, weil x y`))).toContain("schon bestätigt");
  expect((await zurueck(l)).ok).toBe(true); expect((await stand()).erwartungen.slice(2).map((e) => e.art)).toEqual(["zurueckgenommen", "zurueckgenommen"]); gut(await karte(`Bestätige die Leistung in Hanau am ${de(mo)}, weil x y`));
});
it("nichts wird bestätigt auf einer fehlenden Lesung, und nur wer den Eingang schreiben darf", async () => {
  const s = `Bestätige die Leistung in Hanau am ${de(mo)}, weil der Kunde angerufen hat`; expect(wort(await karte(s, { lesen: { lnPostfach: async () => null } }))).toContain("Nicht gelesen: Entscheidungen im Eingang");
  const { postfachRechte } = await import("../../modules/ln/postfachFile.js");
  const alle = ["master", "chefin", "teamleiter", "lnb", "lohn", "material", "statistiker", "fuhrpark", "qm"], wie = {}; for (const d of alle) wie[d] = !(await karte(s, { kontext: P(d) })).blockiert; expect(wie).toEqual(Object.fromEntries(alle.map((d) => [d, postfachRechte(d).erwartung.darf]))); expect([wie.lnb, wie.material]).toEqual([true, false]);   // genau wie der Knopf
});
it("Priorität: bisher und neu stehen auf der Karte; danach gilt sie; die Rücknahme gibt den alten Stand zurück", async () => {
  lief(await ja(await karte(`Bestätige die Leistung in Kassel am ${de(mo)}, weil der Kunde angerufen hat`))); const s = "Setze die Priorität für den Leistungsnachweis Kassel auf niedrig, weil die Rechnung schon bezahlt ist";
  expect(wort(await karte("Setze die Priorität für den Leistungsnachweis Kassel auf niedrig"))).toContain("Es fehlt der Grund"); expect(wort(await karte("Setze die Priorität für den Leistungsnachweis Kassel auf hoch, weil x y"))).toContain("schon hoch");
  const b = await karte(s); gut(b); expect(zeilen(b)).toMatchObject({ Bisher: "hoch", Neu: "niedrig", Grund: "die Rechnung schon bezahlt ist" }); const l = await ja(b); lief(l); expect(Object.values((await stand()).prioritaeten)[0]).toMatchObject({ stufe: "niedrig", von: "Mia Master" });
  expect((await zurueck(l)).ok).toBe(true); expect((await stand()).prioritaeten).toEqual({}); const zwei = await ja(await karte(s)); lief(zwei); lief(await ja(await karte("Setze die Priorität für den Leistungsnachweis Kassel auf normal, weil es eilt nicht"))); expect((await zurueck(zwei)).ok).toBe(false); expect(Object.values((await stand()).prioritaeten)[0].stufe).toBe("normal");
});
it("Nachfassen: erinnert die Zuständigen, entscheidet nichts; die Rücknahme zieht die Erinnerung zurück", async () => {
  MEM["state:antraege"] = [{ id: "a1", typ: "urlaub", status: "eingereicht", maId: "m1", name: "Max Muster", von: T(20), bis: T(24), erstellt: T(-6) }, { id: "a2", typ: "urlaub", status: "eingereicht", maId: "m2", name: "Erika Beispiel", von: T(20), bis: T(20), erstellt: T(-9) }]; const vorher = JSON.stringify(MEM["state:antraege"]);
  const offen = await karte("Fass beim Urlaubsantrag nach"); expect(wort(offen)).toContain("Bei welcher Anfrage?"); expect(zeilen(offen)["Nummer 1"]).toContain("Erika Beispiel"); gut(await karte("Fass beim Urlaubsantrag nach, Nummer 2"));
  const b = await karte("Fass beim Urlaubsantrag von Max Muster nach"); gut(b); expect(zeilen(b).Urlaubsantrag).toContain("wartet seit"); const l = await ja(b); lief(l); expect(await nachfassenRepository.letzterRegard("antrag", "a1")).not.toBe(""); expect(JSON.stringify(MEM["state:antraege"])).toBe(vorher);
  const da = async () => (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" })).filter((n) => String(n.id).startsWith("qm-nachfass:antrag:a1")).length; expect(await da()).toBe(1);
  expect((await zurueck(l)).ok).toBe(true); expect(await nachfassenRepository.letzterRegard("antrag", "a1")).toBe(""); expect(await da()).toBe(0);
  expect(wort(await karte("Fass bei der Tankanfrage von Max Muster nach", { lesen: { qmTank: async () => null } }))).toContain("nicht gelesen"); expect((await karte("Fass beim Urlaubsantrag von Max Muster nach", { kontext: P("fuhrpark") })).blockiert).toBe(true);
});
