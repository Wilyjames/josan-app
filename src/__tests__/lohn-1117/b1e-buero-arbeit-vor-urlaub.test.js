// B1e (17.11.2026) · « le travail l'emporte » (décision A, 10.11) vaut aussi au Büro : l'écran Büro, la statistique et la
// photo de clôture donnent les Einsätze à la paie Büro. Clé lohn:buero_arbeit_vor_urlaub_1117 — AUS = la paie d'avant.
// MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { bueroKategorienGelesen, bueroLohnMonatVoll } from "../../modules/lohn/buero.js";
import { bueroEinsaetzeGelesen } from "../../modules/lohn/bueroEinsaetze.js";
import { firmenSeaue } from "../../modules/statistik/firmenkosten.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1117_B1E, bueroEinsaetzeFuer } from "../../lib/lohnSchalter1117b1e.js";

const KEY = LOHN_SCHALTER_1117_B1E.bueroArbeitVorUrlaub;
const MA = { id: "ma-be", name: "Bank Erika", vertrag: "vollzeit", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } };
const TAG = "12.10-18.10.26";
const URLAUB = [{ id: "a-be", typ: "urlaub", status: "genehmigt", name: MA.name, maId: MA.id, von: "2026-10-12", bis: "2026-10-16" }];
const KONFIG = { [MA.id]: { modus: "stunde", satz: 20 } };

function woche() {
  const b = emptyBlock();
  b.titles[0] = "BS-FIKTIV";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-BE-1" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 2 ? { funktion: "100 SI", gemeldet: MA.name, maId: MA.id, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
const urlaubsTage = (map) => [...map.values()].flat().filter((k) => k.kuerzel === "Urlaub").map((k) => k.datum).sort();
const quelle = (pfad) => readFileSync(new URL("../../" + pfad, import.meta.url), "utf8");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  await sSet("plan:index", [TAG]); await sSet("plan:week:" + TAG, packWeek(woche()));
  await sSet("state:antraege", URLAUB); await sSet("state:lohnkonfig", { nurBestaetigt: false });
});
afterEach(() => lohnEntscheidSetzen(KEY, null));

describe("B1e · Büro : un jour d'Urlaub travaillé sur chantier n'est pas AUSSI payé en Urlaub", () => {
  it("la photo de clôture, AN : 4 jours d'Urlaub (le 14 est travaillé), 640 € au lieu de 800 €", async () => {
    lohnEntscheidSetzen(KEY, true);
    expect(urlaubsTage(await bueroKategorienGelesen([], SD, "2026-10", KONFIG))).toEqual(["2026-10-12", "2026-10-13", "2026-10-15", "2026-10-16"]);
    expect((await bueroLohnMonatVoll([], SD, "2026-10", KONFIG))[MA.id].abwesenheit).toMatchObject({ stunden: 32, betrag: 640 });
  });
  it("la photo de clôture, AUS (défaut) : comme avant — 5 jours, 800 €, et le plan n'est pas lu", async () => {
    expect(await bueroEinsaetzeGelesen(SD)).toEqual({});
    expect(urlaubsTage(await bueroKategorienGelesen([], SD, "2026-10", KONFIG))).toHaveLength(5);
    expect((await bueroLohnMonatVoll([], SD, "2026-10", KONFIG))[MA.id].abwesenheit).toMatchObject({ stunden: 40, betrag: 800 });
  });
  it("AN : la liste lue est celle de l'écran — l'Einsatz du 14, daté", async () => {
    lohnEntscheidSetzen(KEY, true);
    const { einsaetze, ist } = await bueroEinsaetzeGelesen(SD);
    expect(einsaetze.filter((e) => e.name === MA.name)).toHaveLength(1);
    expect(ist).toEqual({});
  });
  it("AN, une lecture tombée (index du plan ou pointage) : la lecture jette — rien n'est clos sur une photo fausse", async () => {
    lohnEntscheidSetzen(KEY, true);
    const tombe = (key) => async (k, fb) => (k === key ? { wert: fb, gefallen: "netz" } : { wert: MEM[k] === undefined ? fb : MEM[k], gefallen: null });
    await expect(bueroEinsaetzeGelesen(SD, tombe("plan:index"))).rejects.toThrow(/plan:index/);
    await expect(bueroEinsaetzeGelesen(SD, tombe("state:ist"))).rejects.toThrow(/state:ist/);
  });
  it("bueroEinsaetzeFuer : AUS → aucune liste ; AN → la liste donnée", () => {
    const liste = [{ id: "e1" }];
    expect(bueroEinsaetzeFuer(liste)).toEqual([]);
    lohnEntscheidSetzen(KEY, true);
    expect(bueroEinsaetzeFuer(liste)).toBe(liste);
    expect(bueroEinsaetzeFuer(null)).toEqual([]);
  });
  it("la statistique (coût Büro) suit la même porte", async () => {
    const { einsaetze } = await (lohnEntscheidSetzen(KEY, true), bueroEinsaetzeGelesen(SD));
    const kosten = () => firmenSeaue({ sd: SD, einsaetze, antraege: URLAUB, buero: [], bueroKonfig: KONFIG, periode: "monat", anker: "2026-10-14" }).buero;
    expect(kosten()).toBe(640);
    lohnEntscheidSetzen(KEY, false);
    expect(kosten()).toBe(800);
  });
  it("les trois portes sont câblées : BueroTab (3 appels), firmenkosten, la photo", () => {
    expect((quelle("modules/lohn/components/BueroTab.jsx").match(/einsaetze: bueroEinsaetzeFuer\(einsaetze\)/g) || []).length).toBe(3);
    expect(quelle("modules/statistik/firmenkosten.js")).toMatch(/bueroKategorienJeMa\(\{[^\n]*einsaetze: bueroEinsaetzeFuer\(einsaetze\), ist, befund \}\)/);
    expect(quelle("modules/lohn/buero.js")).toMatch(/bueroEinsaetzeGelesen\(sd\)/);
  });
});
