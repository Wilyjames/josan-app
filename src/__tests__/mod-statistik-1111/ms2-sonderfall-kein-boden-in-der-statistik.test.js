// ============================================================
//  mod-statistik 2 (11.11.2026) — UN SONDERFALL DE LA PAIE VAUT AUSSI POUR LA
//  STATISTIK.
//
//  Le Lohn-Manager peut exempter UNE journée d'UN homme du plancher 8 h
//  (`state:lohnsonderfall`, lohn/sonderfall.js). Le Lohn-Monat reçoit la carte
//  en argument. Le seau « Mindestlohn-Aufstockung » de la Statistik appelait
//  `mindestAusGeld` SANS carte : il retombait sur le drapeau de module, qui
//  n'est posé que si l'écran de la paie a été ouvert dans la même session.
//  Ouverte seule (GF-Cockpit, Statistik, Wirtschaftsbuch), la Statistik payait
//  donc l'Aufstockung d'un jour que la paie exempte — et le chiffre changeait
//  après un passage par l'écran Lohn. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { statusWirkung } from "../../lib/lohn.js";
import { berechneLohnMonat, setLohnSonderfaelle, lohnSonderfallKey } from "../../modules/lohn/logic.js";
import { firmenSeaue, mitFirmenSeaue } from "../../modules/statistik/firmenkosten.js";
import { firmenQuellenLesen } from "../../modules/statistik/firmenQuellen.js";

const NAME = "P-MS2-Ilse";
const SD = { mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } };
const d = new Date(2026, 10, 10);   // mardi 10.11.2026 — après le Stichtag du plancher (rmh0, 09.11)
const E = [{ id: "k1", name: NAME, date: d, monday: new Date(2026, 10, 9), tag: 1, funktion: "100 SI", von: "07:00", bis: "11:00",
  net: 240, uhrzeit: "07:00-11:00", baustelle: "B-MS2", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), durchgefuehrt: true }];
const G = { all: E, lohnBy: { k1: 80 }, netBy: { k1: 240 }, rateBy: { k1: 20 }, sd: SD };
const KARTE = { [lohnSonderfallKey(NAME, "2026-11-10")]: { grund: "Arzttermin, auf eigenen Wunsch 4 h", akteur: "Probe", ts: "2026-11-10T12:00:00.000Z" } };
const paie = (sonderfaelle) => berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-11", sonderfaelle }).rows[0].mindest || 0;
const ARG = { geld: G, sd: SD, einsaetze: E, periode: "monat", anker: "2026-11-10" };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setLohnSonderfaelle(null); });

describe("mod-statistik 2 · le seau « mindest » lit la carte des Sonderfälle", () => {
  it("témoin : sans Sonderfall, la paie et la Statistik versent le même plancher (4 h × 20 €)", () => {
    expect(paie(null)).toBe(80);
    expect(firmenSeaue({ ...ARG }).mindest).toBe(80);
    expect(firmenSeaue({ ...ARG, sonderfaelle: {} }).mindest).toBe(80);
  });
  it("jour exempté : la paie ne verse rien — la Statistik non plus, sans que l'écran Lohn ait été ouvert", () => {
    expect(paie(KARTE)).toBe(0);
    expect(firmenSeaue({ ...ARG, sonderfaelle: KARTE }).mindest).toBe(0);   // ROUGE avant : 80
  });
  it("la carte arrive par la porte des sources (firmenQuellenLesen → mitFirmenSeaue)", async () => {
    await sSet("state:lohnsonderfall", KARTE);
    setLohnSonderfaelle(null);   // personne n'a ouvert la paie dans cette session
    const quellen = await firmenQuellenLesen();
    expect(quellen.sonderfaelle).toEqual(KARTE);
    const res = { zeilen: [], summe: { lohn: 80, kosten: 80, erloes: 0, gewinn: -80 }, pauschal: {} };
    const mit = mitFirmenSeaue(res, { geld: G, sd: SD, quellen, periode: "monat", anker: "2026-11-10" });
    expect(mit.lohnSeaue.mindest).toBe(0);                                   // ROUGE avant : 80
    expect((mit.res.summe.seaue || []).some((x) => x.art === "mindest")).toBe(false);
  });
  it("magasin vide ou illisible : pas de carte inventée — l'ancien repli (drapeau de module) reste", async () => {
    const quellen = await firmenQuellenLesen();
    expect("sonderfaelle" in quellen).toBe(false);
    setLohnSonderfaelle(KARTE);
    expect(firmenSeaue({ ...ARG, sonderfaelle: quellen.sonderfaelle }).mindest).toBe(0);
  });
});
