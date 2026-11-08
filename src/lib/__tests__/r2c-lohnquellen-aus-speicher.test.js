// LAUF 4 · R2 (suite) — les lecteurs HORS React (dokumentation LESER.statistik)
// lisent l'Ist par le Zeitbefund et la porte de la paie : `lohnQuellenLesen`.
// Magasin factice ; Konfig de la paie posée par son repository. Données inventées.
import "../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd } from "../lohn.js";
import { buildGeld } from "../geld.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";
import { lohnRepository } from "../../modules/lohn/repository.js";
import { lohnQuellenLesen } from "../../modules/statistik/lohnPforte.js";

const NAME = "Testd Delta";
const SD = normSd({ mitarbeiter: [{ id: "x-d", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { "x-d": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const DATA = { stammdaten: SD, weeks: [{ tag: TAG, monday: new Date(2026, 8, 7).toISOString(),
  blocks: [{ titles: ["AUD-Baustelle-2"], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
    pers: [{ perDay: [{ gemeldet: NAME, status: "Erfolgreich" }] }] }] }] };
const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-07T15:00:00Z" } };
const ZUSATZ = { [zeitbefundId({ tag: "2026-09-07", person: { name: NAME } })]: {
  korrekturen: [{ id: "k-aud-1", art: "abrechnung", minuten: 300, kategorie: "sonstiges", text: "Audit",
    akteur: "lohn", rolle: "lohn", ts: "2026-09-08T08:00:00Z", version: 1 }] } };
const SPEICHER = { "state:ist": IST, "state:zeitbefunde": ZUSATZ, "state:conf2": {}, "state:conf": {} };
const lesen = async (k, d) => (k in SPEICHER ? SPEICHER[k] : d);
const summe = (g) => Object.values(g.lohnBy).reduce((s, x) => s + x, 0);

describe("R2c · lohnQuellenLesen (magasins → befund + porte)", () => {
  it("nurBestaetigt aus : le décompte du Lohn-Manager fait l'euro (100 €)", async () => {
    await lohnRepository.konfigSetzen({ nurBestaetigt: false });
    const lq = await lohnQuellenLesen(lesen, DATA, { heute: null });
    expect(summe(buildGeld(DATA, {}, { ist: IST, ...lq }))).toBeCloseTo(100, 2);
  });
  it("nurBestaetigt an, rien confirmé : 0 €", async () => {
    await lohnRepository.konfigSetzen({ nurBestaetigt: true });
    const lq = await lohnQuellenLesen(lesen, DATA, { heute: null });
    expect(summe(buildGeld(DATA, {}, { ist: IST, ...lq }))).toBeCloseTo(0, 2);
  });
  it("un magasin illisible : pas de befund, ancien calcul (jamais une porte fermée par défaut)", async () => {
    await lohnRepository.konfigSetzen({ nurBestaetigt: false });
    const kaputt = async (k, d) => { if (k === "state:zeitbefunde") throw new Error("weg"); return lesen(k, d); };
    const lq = await lohnQuellenLesen(kaputt, DATA, { heute: null });
    expect(lq.befund).toBe(null);
    expect(summe(buildGeld(DATA, {}, { ist: IST, ...lq }))).toBeCloseTo(150, 2);
  });
});
