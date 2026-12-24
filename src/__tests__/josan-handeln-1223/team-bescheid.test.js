// JOSAN (24.12.2026) — « Sag allen in Hanau Bescheid: … » et « Schick dem Team die Adresse » : l'équipe vient du plan, le texte de la phrase ou de l'adresse du plan. Noms inventés.
import { it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const JETZT = new Date("2026-12-23T09:00:00Z"), MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }], tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const welt = (addr = "Musterweg 1, 63450 Hanau") => ({ file: {}, data: { stammdaten: { mitarbeiter: MA, baustellenAdr: {} }, weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: [
  { addr, titles: tage(() => "Hanau"), days: tage(() => ({ uhrzeit: "06:00-14:00", tp: "Tor Nord" })), pers: [
    { perDay: tage((d) => (d >= 3 ? { gemeldet: "Max Muster", maId: "m1", funktion: "SIPO" } : {})) }, { perDay: tage((d) => (d === 3 ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SIPO" } : {})) }] }] }] } });
const karte = async (s, { drole = "einsatzleiter", w = welt() } = {}) => { const kontext = { drole, person: { name: "Eva Einsatz" } }; const b = bueroBefehl(s, { welt: w, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt: w, kontext, jetzt: JETZT }); };
const sendet = (b) => b.auftrag.schritte.filter((x) => x.porte === "sende").map((x) => [x.args.an, x.args.text]), halt = (b) => b.pruefungen.at(-1).text;

it("« Sag allen in Hanau am Donnerstag Bescheid: … » : un message par personne du plan de ce jour", async () => {
  const b = await karte("Sag allen in Hanau am Donnerstag Bescheid: Treffpunkt ist um 5 Uhr"); expect(b.titel).toBe("Team benachrichtigen"); expect(b.blockiert).toBe(false);
  expect(sendet(b)).toEqual([["ma:m1", "Treffpunkt ist um 5 Uhr"], ["ma:m2", "Treffpunkt ist um 5 Uhr"]]);
  // sans jour dit : le prochain jour où l'équipe est au plan (le 23.12. est un mercredi sans équipe → jeudi)
  expect(sendet(await karte("Gib dem Team in Hanau Bescheid: Start um 5 Uhr")).length).toBe(2);
  expect(sendet(await karte("Sag allen in Hanau am Freitag Bescheid: Start um 5 Uhr"))).toEqual([["ma:m1", "Start um 5 Uhr"]]);
});
it("« Schick dem Team in Hanau am Donnerstag die Adresse » : l'adresse du plan, l'heure et le Treffpunkt ; sans adresse, rien ne part", async () => {
  const b = await karte("Schick dem Team in Hanau am Donnerstag die Adresse"); expect(sendet(b)[0][1]).toBe("Hanau, 24.12.2026, 06:00-14:00 Uhr. Adresse: Musterweg 1, 63450 Hanau. Treffpunkt: Tor Nord");
  const o = await karte("Schick dem Team in Hanau am Donnerstag die Adresse", { w: welt("") }); expect(o.blockiert).toBe(true); expect(halt(o)).toContain("keine Adresse im Plan");
});
it("ce qui manque se dit ; les autres phrases gardent leur chemin", async () => {
  expect(halt(await karte("Sag allen Bescheid: morgen Start um 5 Uhr"))).toContain("Für welche Baustelle?");
  expect(halt(await karte("Sag allen in Hanau am Montag Bescheid: Start um 5 Uhr"))).toContain("keine Woche geladen");
  expect(halt(await karte("Sag allen in Hanau am Donnerstag Bescheid"))).toContain("Es fehlt der Text"); expect(halt(await karte("Sag allen in Hanau am 22.12. Bescheid: Start um 5 Uhr"))).toContain("22.12.2027 ist im Plan keine Woche geladen");   // un jour passé se lit sur l'an prochain, et la carte le dit
  for (const s of ["Sag mir Bescheid, wenn Max Muster krank ist", "Schick dem Team in Hanau eine Nachricht: Hallo", "Erinnere alle, die noch nicht bestätigt haben."]) { const b = bueroBefehl(s, { welt: welt(), kontext: { drole: "einsatzleiter", person: { name: "E" } }, jetzt: JETZT }); expect(b && b.titel).not.toBe("Team benachrichtigen"); }
  expect(sendet(await karte("Sag allen in Hanau am Donnerstag Bescheid: Start um 5 Uhr", { drole: "lohn" })).length).toBe(2);   // comme « Schick dem Team … eine Nachricht » : tout profil qui a le plan dans son menu
});
it("un profil qui ne reçoit pas la liste du personnel (QM, Statistik) : les noms viennent du plan qu'il lit", async () => {
  const { leuteVon, personenImSatz } = await import("../../modules/assistent/handelnEmpfaenger.js"); const w = welt(); w.data.stammdaten = { baustellenAdr: {} };
  expect(leuteVon(w)).toEqual([{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }]); expect(leuteVon(welt())).toEqual(MA);   // avec la liste : la liste, telle quelle
  expect(personenImSatz("Fordere den Ausweis von Max Muster an", leuteVon(w)).personen).toEqual([{ name: "Max Muster", maId: "m1" }]);
  expect(sendet(await karte("Sag allen in Hanau am Donnerstag Bescheid: Start um 5 Uhr", { drole: "qm", w })).map((x) => x[0])).toEqual(["ma:m1", "ma:m2"]);
});
it("QM : « Lege den Bedarf … an » finirait par une tâche attribuée : la carte le dit avant le Ja", async () => {
  const b = await karte("Lege den Bedarf für Hanau an: 5 Absperrgitter bis 30.12.", { drole: "qm" }); expect(b.blockiert).toBe(true); expect(halt(b)).toBe("Dein Profil schlägt Aufgaben vor, es weist keine zu.");
  const e = await karte("Lege den Bedarf für Hanau an: 5 Absperrgitter bis 30.12."); expect(e.blockiert).toBe(false); expect(e.auftrag.schritte[0].porte).toBe("aufgabeAnlegen");
});
it("les cinq autres langues : la même phrase en allemand, seulement si une Baustelle du plan est dite", async () => {
  const { satzAufDeutsch } = await import("../../lib/assistent/handelnSprachen.js"); const o = { namen: ["Max Muster"], orte: ["Hanau"] }, de = (x) => (satzAufDeutsch(x, o) || {}).satz || null;
  expect(de("Préviens toute l'équipe à Hanau jeudi : rendez-vous à 5 h")).toBe("Sag allen in Hanau am Donnerstag Bescheid: rendez-vous à 5 h");
  expect(de("Envoie l'adresse à l'équipe de Hanau jeudi")).toBe("Schick dem Team in Hanau am Donnerstag die Adresse");
  expect(de("Tell everyone in Hanau on Thursday: meeting point is at 5")).toBe("Sag allen in Hanau am Donnerstag Bescheid: meeting point is at 5");
  expect(de("Hanau ekibine persembe adresi gonder")).toBe("Schick dem Team in Hanau am Donnerstag die Adresse");
  expect(de("Poinformuj zespol w Hanau w czwartek: zbiorka o 5")).toBe("Sag allen in Hanau am Donnerstag Bescheid: zbiorka o 5");
  expect(de("Trimite echipei din Hanau adresa joi")).toBe("Schick dem Team in Hanau am Donnerstag die Adresse");
  expect(de("Préviens tout le monde : départ à 5 h")).toBe(null); expect(de("Relance tous ceux qui n'ont pas confirmé")).toBe("Erinnere alle, die noch nicht bestätigt haben");
  expect(sendet(await karte("Tell everyone in Hanau on Thursday: meeting point is at 5")).map((x) => x[1])).toEqual(["meeting point is at 5", "meeting point is at 5"]);
});
