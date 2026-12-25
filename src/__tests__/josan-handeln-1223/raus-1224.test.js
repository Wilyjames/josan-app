// S5 (24.12.2026) — « Nimm Max morgen aus dem Plan », « Verschiebe Max morgen nach Kandel » : die Sätze, die Karte vor dem Ja, das Schreiben, das Rückgängig. Alles erfunden.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../modules/notifications/repository.js", async (o) => ({ ...(await o()), schichtGlockenErledigen: async () => {} }));
const { planSchreibenTuer } = await import("../../lib/assistent/planTuer.js"), { planZuruecknehmenTuer } = await import("../../lib/assistent/planZurueck.js"), { PL_GESTEN } = await import("../../modules/assistent/voll1224/haus-plan.js"), { kurzSatz } = await import("../../modules/assistent/voll1224/schickDas.js");
const SD = { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Ben Probe" }] }, tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const plan = () => [{ tag: "KW53", monday: "2026-12-28", blocks: [
  { titles: tage(() => "Hanau"), days: tage(() => ({ uhrzeit: "06:00-14:00" })), pers: [{ perDay: tage((d) => (d < 2 ? { gemeldet: "Max Muster", maId: "m1", abgerechnet: "Max Muster", abMaId: "m1", funktion: "SIPO", auto: true } : {})) }] },
  { titles: tage(() => "Kandel"), days: tage(() => ({ uhrzeit: "06:00-14:00" })), pers: [{ perDay: tage((d) => (d === 0 ? { gemeldet: "Erika Beispiel", funktion: "SAKRA" } : {})) }, { perDay: tage((d) => (d === 0 ? { funktion: "SIPO" } : {})) }] }] }];
let weeks, spur, post, h; const Z = (b, p = 0) => weeks[0].blocks[b].pers[p].perDay[0], jetzt = new Date("2026-12-27T10:00:00Z"), von = "Eva Einsatz";
beforeEach(() => {
  schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; weeks = plan(); spur = []; post = [];
  h = { weeks: () => weeks, anzeige: () => 0, stammdaten: () => SD, darf: () => ({ erlaubt: true }), bestaetigt: async () => true, updateWeek: vi.fn((wi, m) => { const w = structuredClone(weeks[wi]); m(w); weeks = weeks.map((x, i) => (i === wi ? w : x)); }), logEreignis: async (e) => { spur.push(e); }, sende: async (n) => { post.push(n); } };
});
const geste = (satz) => { const w = welt(); return PL_GESTEN.find((g) => g.re.test(satz) && (!g.passt || g.passt(satz, w))) || null; };
const welt = (ctxFuer = () => ({ tuerKontext: { stammdaten: SD } })) => ({ data: { weeks, stammdaten: SD }, ctxFuer });
const lies = (satz, w = welt()) => geste(satz).lesen({ satz, welt: w, jetzt, kontext: { drole: "einsatzleiter" } });

it("die Sätze treffen die richtige Karte, andere nicht", () => {
  for (const s of ["Nimm Max morgen aus dem Plan", "Nimm Max Muster morgen raus", "Streich Max morgen", "Entferne Max Muster am Montag aus der Schicht", "Plane Max morgen aus"]) expect(geste(s)?.id, s).toBe("pl_raus");
  for (const s of ["Verschiebe Max morgen nach Kandel", "Versetze Max Muster am Montag auf Kandel", "Verschiebe die Schicht von Max morgen nach Kandel"]) expect(geste(s)?.id, s).toBe("pl_versetze");
  for (const s of ["Nimm Max morgen aus der Fahrgemeinschaft", "Verschieb die Aufgabe Vertrag prüfen auf Freitag", "Plane Max morgen in Kandel ein", "Lösch die Nachricht an Max", "Wer nimmt Max morgen mit?", "Nimm den letzten Vorschlag zurück"]) expect(["pl_raus", "pl_versetze"].includes(geste(s)?.id), s).toBe(false);
  expect(kurzSatz("Setz Max morgen in Kandel ein")).toEqual({ satz: "Plane Max morgen in Kandel ein" });
});
it("aus dem Plan : nur die Namen gehen, die Person bekommt Bescheid, das Rückgängig stellt alles her", async () => {
  const vorher = structuredClone(weeks), k = await lies("Nimm Max am 28.12.2026 aus dem Plan"); expect(k.zeilen).toEqual([["Person", "Max Muster"], ["Wann", "28.12.2026"], ["Baustelle", "Hanau (SIPO)"], ["Was", "Aus dem Plan herausnehmen"]]); expect(k.schritt.porte).toBe("planSchreiben");
  const r = await planSchreibenTuer(h)({ ...k.schritt.args, von }); expect([Z(0).gemeldet, Z(0).abgerechnet, Z(0).maId, Z(0).funktion, Z(0).auto]).toEqual(["", "", "", "SIPO", true]); expect(weeks[0].blocks[0].pers[0].perDay[1].gemeldet).toBe("Max Muster");
  expect(post.map((n) => [n.an, n.typ])).toEqual([["ma:m1", "schicht_entfernt"]]); expect(spur.map((s) => [s.aktion, s.vorher, s.nachher, s.details.freigegebenVon])).toEqual([["schicht_entfernt", "Max Muster", null, von]]);
  await planZuruecknehmenTuer(h)({ ergebnis: r, von }); expect(weeks).toEqual(vorher);
});
it("versetzen : beide Zellen in einem Schritt, die freie Zeile mit derselben Funktion", async () => {
  const vorher = structuredClone(weeks); h.bestaetigt = async () => false; const r = await planSchreibenTuer(h)({ was: "versetze", person: "Max Muster", iso: "2026-12-28", ziel: "Kandel", von });
  expect([Z(0).gemeldet, Z(1, 0).gemeldet, Z(1, 1).gemeldet, Z(1, 1).abgerechnet]).toEqual(["", "Erika Beispiel", "Max Muster", "Max Muster"]); expect(h.updateWeek).toHaveBeenCalledTimes(1); expect(post).toEqual([]);
  expect(spur.map((s) => [s.aktion, s.details.baustelle])).toEqual([["schicht_entfernt", "Hanau"], ["schicht_zugewiesen", "Kandel"]]); await planZuruecknehmenTuer(h)({ ergebnis: r, von }); expect(weeks).toEqual(vorher);
});
it("nichts wird geschrieben : ohne Ja, Monat zu, nicht eingeplant, keine freie Zeile, Nachweis fehlt, Plan geändert", async () => {
  const code = (a = {}) => planSchreibenTuer(h)({ was: "versetze", person: "Max Muster", iso: "2026-12-28", ziel: "Kandel", von, ...a }).then(() => "ok", (e) => e.code);
  expect(await code({ von: "" })).toBe("ohne_freigabe"); expect(await code({ person: "Ben Probe" })).toBe("nicht_geplant"); expect(await code({ ziel: "Hanau" })).toBe("schon_da"); KARTE["josan:zwilling_eins_1223"] = "aus"; expect(await code({ iso: "2026-12-29" })).toBe("keine_zeile"); KARTE["josan:zwilling_eins_1223"] = "an";   // S2 24.12 : Schlüssel an, dann kommt eine neue Zeile dazu (plan-zeile-neu.test.js)
  expect(await code({ was: "raus", iso: "2027-05-01" })).toBe("keine_woche");
  h.darf = () => ({ erlaubt: false, gruende: [{ code: "dokument", text: "SiPo-Schein", ablaufAm: "2026-12-01" }] }); await expect(planSchreibenTuer(h)({ was: "versetze", person: "Max Muster", iso: "2026-12-28", ziel: "Kandel", von })).rejects.toThrow("SiPo-Schein: gilt nur bis 01.12.2026."); h.darf = () => ({ erlaubt: true });
  h.istGeschlossen = async () => true; expect(await code()).toBe("monat_geschlossen"); h.istGeschlossen = async () => false; const echt = h.updateWeek; expect(echt).not.toHaveBeenCalled();
  h.updateWeek = (wi, m) => { Z(1, 1).gemeldet = "Ben Probe"; echt(wi, m); }; expect(await code()).toBe("geaendert"); expect(Z(0).gemeldet).toBe("Max Muster"); expect(spur).toEqual([]);
});
it("die Karte fragt, was fehlt, statt zu raten", async () => {
  expect((await lies("Nimm Max aus dem Plan")).halt).toMatch(/An welchem Tag/); expect((await lies("Verschiebe Max am 28.12.2026 nach Kandel", welt(() => null))).halt).toMatch(/noch nicht gelesen/);
});
