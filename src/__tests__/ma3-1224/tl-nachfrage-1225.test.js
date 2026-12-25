// MA-3 · 25.12.2026 — vier Karten des Teamleiters, in der gebauten App gespielt : wo etwas offen ist, steht die Wahl als Knopf da.
import { it, expect } from "vitest"; import { tlAuftrag } from "../../modules/assistent/voll1224/tlAuftrag1225.js"; import { ZEIT_GESTEN } from "../../modules/assistent/voll1224/geldZeiten.js"; import { aufgabeWahl } from "../../modules/assistent/voll1224/aufgabeWahl1225.js";
const FREITAG = new Date("2026-12-25T19:00:00+01:00"), LEUTE = ["Enno Sandmark", "Alba Testmann"], ORT = "Musterstadt Gbf";
const zeile = (name, i) => ({ id: `z${i}`, sid: `s${i}`, tag: "2026-12-24", person: { name, maId: `m${i}` }, ort: { bi: 0, d: 3, pi: i }, plan: { baustelle: ORT, von: "07:00", bis: "15:00" }, ist: null, praesenz: null, durchfuehrung: null });
const welt = { data: { stammdaten: { mitarbeiter: LEUTE.map((name, i) => ({ id: `m${i}`, name })) } } };
const lesen = (id, satz, namen) => ZEIT_GESTEN.find((g) => g.id === id).lesen({ satz, jetzt: FREITAG, welt, kontext: { drole: "teamleiter", person: { name: "Muster Büro" } }, lesen: { schichtenAm: async (_t, p) => ({ weekTag: "KW52", zeilen: namen.map(zeile).filter((z) => !p || z.person.name === p.name) }) } });
it("« bis freitag » an einem Freitag : heute oder in einer Woche, zwei Knöpfe", () => {
  const r = tlAuftrag("material soll bis freitag 20 baken liefern", { jetzt: FREITAG }); expect(r.chips.map((c) => c.frage)).toEqual(["25.12.2026", "01.01.2027"].map((d) => `Weise der Materialwirtschaft eine Aufgabe zu: 20 baken liefern, bis ${d}`));
  expect(tlAuftrag("material soll bis mittwoch 20 baken liefern", { jetzt: FREITAG })).toBe("Weise der Materialwirtschaft eine Aufgabe zu: 20 baken liefern, bis 30.12.2026");
});
it("Schicht an einem Ort : eine Person ist gemeint, bei zweien stehen die Namen da", async () => {
  const s = "Die Schicht in Musterstadt Gbf am 24.12.2026 wurde durchgeführt", eins = await lesen("durchfuehrung", s, LEUTE.slice(0, 1)), zwei = await lesen("durchfuehrung", s, LEUTE);
  expect(eins.halt).toBeUndefined(); expect(eins.zeilen).toContainEqual(["Person", "Enno Sandmark"]); expect(eins.schritt.args.id).toBe("z0");
  expect(zwei.halt).toMatch(/^Von wem\?/u); expect(zwei.zeilen.find(([k]) => k === "Eingeteilt")[1]).toMatch(/Enno Sandmark.*Alba Testmann/u);
});
it("früher gegangen heißt: die Schicht wurde vor Ort geändert", async () => {
  expect((await lesen("zeit-notiz", "Notier zur Arbeitszeit von Alba Testmann am 24.12.2026: Früher gegangen, um 13 uhr", LEUTE)).schritt.args.kategorie).toBe("schicht_vor_ort_geaendert");
  expect((await lesen("zeit-notiz", "Notier zur Arbeitszeit von Alba Testmann am 24.12.2026: Uhrzeit war falsch", LEUTE)).schritt.args.kategorie).toBe("zeit_falsch");
});
it("der gesagte Tag bleibt auf den Knöpfen der Aufgaben", () => { expect(JSON.stringify(aufgabeWahl(["Zaun prüfen"], "verschieben", "30.12.2026"))).toContain("Verschieb die Aufgabe „Zaun prüfen“ auf 30.12.2026"); });
it("aus « dass … » wird ein Satz an das Team", () => {
  const o = { jetzt: FREITAG, orte: [ORT] }, t = (x) => tlAuftrag(`sag dem team in musterstadt ${x}`, o);
  expect(["dass sie helme mitbringen sollen", "dass der bus um 5 abfährt", "dass morgen niemand arbeitet", "dass morgen erst um 8 losgeht"].map(t)).toEqual([`Gib dem Team in ${ORT} Bescheid: Bitte helme mitbringen`, `Gib dem Team in ${ORT} Bescheid: Der Bus fährt um 5 ab`, `Schick dem Team von ${ORT} am 26.12.2026 eine Nachricht: Morgen arbeitet niemand`, `Schick dem Team von ${ORT} am 26.12.2026 eine Nachricht: Morgen geht erst um 8 los`]);
});
