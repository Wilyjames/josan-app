// S2-HANDELN (23.12.2026) — « Tausche A und B am Tag » : les deux lignes ou aucune, chaque personne jugée sur sa nouvelle place, le retour exact.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { planSchreibenTuer, planSchichtVorbereiten, PLAN_REFUS } = await import("../../lib/assistent/planTuer.js");
const { planZuruecknehmenTuer } = await import("../../lib/assistent/planZurueck.js");
const { empfaengerBefehl } = await import("../../modules/assistent/handelnEmpfaenger.js");
const { auftragAusSatz } = await import("../../lib/assistent/auftragAusSatz.js");
const { handelnBefehl } = await import("../../modules/assistent/handeln.js");

const SD = { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Ben Probe" }] };
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const zelle = (n, id, fn, x = {}) => ({ gemeldet: n, maId: id, abgerechnet: n, abMaId: id, funktion: fn, ...x });
const plan = () => [{ tag: "KW53", monday: "2026-12-28", blocks: [
  { titles: tage(() => "Hanau"), days: tage(() => ({ uhrzeit: "06:00-14:00" })), pers: [{ perDay: tage((d) => (d === 0 ? zelle("Max Muster", "m1", "SIPO", { auto: true }) : {})) }] },
  { titles: tage(() => "Kandel"), days: tage(() => ({ uhrzeit: "22:00-06:00" })), pers: [{ perDay: tage((d) => (d === 0 ? { gemeldet: "Erika Beispiel", funktion: "SAKRA" } : {})) }] }] }];
let weeks, spur, h;
const Z = (b) => weeks[0].blocks[b].pers[0].perDay[0];
beforeEach(() => {
  schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; KARTE["josan.handeln"] = "ein";
  weeks = plan(); spur = [];
  h = { weeks: () => weeks, anzeige: () => 0, stammdaten: () => SD, darf: () => ({ erlaubt: true }), updateWeek: vi.fn((wi, m) => { const w = structuredClone(weeks[wi]); m(w); weeks = weeks.map((x, i) => (i === wi ? w : x)); }), logEreignis: async (e) => { spur.push(e); }, istGeschlossen: async () => false };
});
const ARGS = { was: "tausche", personen: ["Max Muster", "Erika Beispiel"], iso: "2026-12-28", von: "Eva Einsatz" };

it("les deux personnes changent de place, le reste de la ligne ne bouge pas, et le retour rend l'état exact", async () => {
  const vorher = structuredClone(weeks);
  const r = await planSchreibenTuer(h)(ARGS);
  expect([Z(0).gemeldet, Z(0).abgerechnet, Z(0).maId, Z(0).funktion, Z(0).auto]).toEqual(["Erika Beispiel", "Erika Beispiel", "m2", "SIPO", true]);
  expect([Z(1).gemeldet, Z(1).abgerechnet, Z(1).funktion]).toEqual(["Max Muster", "Max Muster", "SAKRA"]);
  expect(h.updateWeek).toHaveBeenCalledTimes(1);
  expect(spur.map((s) => [s.vorher, s.nachher, s.details.freigegebenVon])).toEqual([["Erika Beispiel", "Max Muster", "Eva Einsatz"], ["Max Muster", "Erika Beispiel", "Eva Einsatz"]]);
  await planZuruecknehmenTuer(h)({ ergebnis: r, von: "Eva Einsatz" });
  expect(weeks).toEqual(vorher);
});
it("une seule des deux refusée par la porte : rien n'est écrit, et le refus dit qui", async () => {
  h.darf = (name) => (name === "Max Muster" ? { erlaubt: false, gruende: [{ code: "schein", text: "Schein fehlt." }] } : { erlaubt: true });
  await expect(planSchreibenTuer(h)(ARGS)).rejects.toThrow("Max Muster: Schein fehlt.");
  expect(h.updateWeek).not.toHaveBeenCalled();
});
it("sans oui, mois clos, pas planifié, déjà remplacé, plan changé après l'aperçu : rien", async () => {
  const code = (a = {}) => planSchreibenTuer(h)({ ...ARGS, ...a }).then(() => "ok", (e) => e.code);
  expect(await code({ von: "" })).toBe("ohne_freigabe");
  expect(await code({ personen: ["Max Muster", "Ben Probe"] })).toBe("nicht_geplant");
  expect(await code({ personen: ["Max Muster"] })).toBe("zwei_personen");
  expect(await code({ iso: "2027-05-01" })).toBe("keine_woche");
  h.istGeschlossen = async () => true; expect(await code()).toBe("monat_geschlossen"); h.istGeschlossen = async () => false;
  Z(1).abgerechnet = "Ben Probe"; expect(await code()).toBe("vertreten"); Z(1).abgerechnet = "";
  const echt = h.updateWeek; h.updateWeek = (wi, m) => { Z(1).gemeldet = "Ben Probe"; echt(wi, m); };
  expect(await code()).toBe("geaendert"); expect(Z(0).gemeldet).toBe("Max Muster"); expect(spur).toEqual([]);
});
it("le retour refuse un plan qui a bougé depuis", async () => {
  const r = await planSchreibenTuer(h)(ARGS); Z(0).gemeldet = "Ben Probe";
  await expect(planZuruecknehmenTuer(h)({ ergebnis: r, von: "Eva" })).rejects.toMatchObject({ code: "geaendert" });
  expect(Z(1).gemeldet).toBe("Max Muster");
});
it("la phrase : les deux noms, la date écrite, qui va où, avant le oui ; un seul nom : il manque", async () => {
  const los = (satz) => empfaengerBefehl(auftragAusSatz(satz, { tueren: { planSchreiben: () => {} }, woerter: { personen: SD.mitarbeiter.map((m) => m.name), baustellen: ["Hanau", "Kandel"], kunden: [], funktionen: [] } }), satz, { welt: { data: { weeks, stammdaten: SD } }, jetzt: new Date("2026-12-23T09:00:00Z") });
  const b = los("Tausche Max und Erika am 28.12.2026");
  expect(b.auftrag.vorschau.slice(0, 2)).toEqual(["Max Muster: Kandel (SAKRA)", "Erika Beispiel: Hanau (SIPO)"]);
  const v = await handelnBefehl(b, { tueren: { planSchreiben: () => {} } });
  expect(v.entwurf.zeilen.slice(0, 2)).toEqual([["Person", "Max Muster und Erika Beispiel"], ["Wann", "28.12.2026"]]);
  expect(los("Tausche Max am 28.12.2026")).toMatchObject({ auftrag: null, fehlt: ["tausch_namen"] });
  expect(los("Kopiere die Woche im Plan").auftrag.schritte[0].porte).toBe("gehZu");
});
it("AUS : le refus d'hier", () => {
  delete KARTE["josan:zwilling_eins_1223"];
  expect(planSchichtVorbereiten({ weeks, args: ARGS, stammdaten: SD, darf: () => ({ erlaubt: true }) }).refus).toBe(PLAN_REFUS.nur_plane);
});
