// ============================================================
//  T47 d) · 12.11.2026 — LE MINIJOBBER DE LA BAUSTELLE A LUI AUSSI LE PLANCHER DE 8 H.
//  Règle du propriétaire (via M2, 12:21Z et 13:00Z, définitive) :
//   b) Baustelle (pas le Büro) : moins de 8 h travaillées → 8 h payées ;
//   c) le Lohn-Manager peut décider une exception, qui passe AVANT le plancher ;
//   d) le Minijobber de la Baustelle a lui aussi le plancher.
//  Derrière l'interrupteur lohn:minijob_baustelle_mindest (AUS par défaut) :
//  AUS = la paie d'aujourd'hui au centime (MINDEST_OHNE_MINIJOB reste true,
//  les bancs rmh0 / audit1011 / ln-opt-mindest-grund restent tels quels) ;
//  AN = le Minijob de chantier a le plancher. Le plancher, le Büro
//  (MINDEST_NUR_BAUSTELLE) et les exceptions EXISTENT (mindestJeTag,
//  lohnSonderfall, LOHN_MANAGER_IST_VOR_BODEN) : réutilisés.
//  Les cas AN sont rouges sans d) (garde Minijob toujours active).
//  Données fictives : aucun nom réel, aucun taux réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { normSd, netMinutes, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat, mindestJeTag, lohnSonderfallKey, MINDEST_OHNE_MINIJOB, MINDEST_NUR_BAUSTELLE, mindestIstMinijob } from "../logic.js";
import { mindestGrundPflicht } from "../mindestGrund.js";
import { minijobBaustelleMindest, minijobBaustelleMindestSetzen, MINIJOB_BAUSTELLE_MINDEST_SCHALTER } from "../minijobMindest.js";

const MJ = { id: "t47d-mj", name: "T47d-Minijob", vertrag: "geringfuegig_40" };
const VZ = { id: "t47d-vz", name: "T47d-Voll", vertrag: "vollzeit_168" };
const sd = normSd({ mitarbeiter: [MJ, VZ], loehne: { [MJ.id]: { std: 15 }, [VZ.id]: { std: 15 } }, funktionsZusaetze: {} });
const TAG = "2026-11-10";   // après MINDEST_V2_AB (09.11.2026)
const zeile = (netMin, extra = {}) => ({ date: TAG, L: { netMin, rate: 15 }, ...extra });
const schicht = (wer, von, bis, funktion = "100 SI", iso = TAG) => {
  const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - wd);
  return { id: `${wer.id}-${iso}-${von}`, name: wer.name, funktion, von, bis, net: netMinutes(von, bis, d), date: d,
    monday: new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())).toISOString(), tag: wd,
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BS-T47D" };
};
const monat = (es, extra = {}) => berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: "2026-11", ...extra }).rows[0];

afterEach(() => minijobBaustelleMindestSetzen(null));

describe("T47 d) · AUS (défaut) : la paie d'aujourd'hui, au centime", () => {
  it("l'interrupteur : nom, AUS sans carte app_config ; la garde j1r1 reste posée", () => {
    expect(MINIJOB_BAUSTELLE_MINDEST_SCHALTER).toBe("lohn:minijob_baustelle_mindest");
    expect(minijobBaustelleMindest()).toBe(false);
    expect(MINDEST_OHNE_MINIJOB).toBe(true);
  });
  it("Minijob de chantier 6 h → 6 h (pas de plancher) ; Vollzeit de chantier 6 h → 8 h", () => {
    expect(mindestJeTag([zeile(360)], { sd, name: MJ.name })).toMatchObject({ minuten: 0, eur: 0 });
    expect(mindestJeTag([zeile(360)], { sd, name: VZ.name })).toMatchObject({ minuten: 120, eur: 30 });
    expect(monat([schicht(MJ, "07:00", "13:00")]).mindest || 0).toBe(0);
    expect(mindestGrundPflicht({ tag: TAG, minuten: 360, funktion: "100 SI", sd, name: MJ.name })).toBe(false);
  });
});

describe("T47 d) · AN : Minijob de la Baustelle, plancher de 8 h", () => {
  beforeEach(() => minijobBaustelleMindestSetzen(true));
  it("les gardes : Minijob avec plancher, Büro toujours dehors", () => {
    expect(minijobBaustelleMindest()).toBe(true);
    expect(MINDEST_NUR_BAUSTELLE).toBe(true);
    expect(mindestIstMinijob(sd, MJ.name)).toBe(true);
  });
  it("Minijob de chantier, 6 h → 8 h payées (2 h d'Aufstockung, 30 €)", () => {
    const m = mindestJeTag([zeile(360)], { sd, name: MJ.name });
    expect(m.minuten).toBe(120);
    expect(m.eur).toBe(30);
  });
  it("Minijob du Büro (999), 6 h → 6 h (aucun plancher)", () => {
    expect(mindestJeTag([zeile(360, { funktion: "999 Büro" })], { sd, name: MJ.name })).toMatchObject({ minuten: 0, eur: 0 });
    expect(mindestJeTag([zeile(360, { buero: true })], { sd, name: MJ.name }).eur).toBe(0);
  });
  it("Vollzeit du Büro (999), 6 h → 6 h : le plancher ne s'applique pas au Büro", () => {
    expect(mindestJeTag([zeile(360, { funktion: "999 Büro" })], { sd, name: VZ.name }).eur).toBe(0);
  });
  it("Minijob de chantier, 9 h → inchangé (pas d'Aufstockung)", () => {
    expect(mindestJeTag([zeile(540)], { sd, name: MJ.name })).toMatchObject({ minuten: 0, eur: 0 });
  });
  it("l'exception du Lohn-Manager passe AVANT le plancher, aussi pour le Minijob", () => {
    expect(mindestJeTag([zeile(360, { lmEntschieden: true })], { sd, name: MJ.name }).eur).toBe(0);
    const sonder = { [lohnSonderfallKey(MJ.name, TAG)]: { grund: "Ausnahme (fiktiv)" } };
    const s = mindestJeTag([zeile(360)], { sd, name: MJ.name, sonderfaelle: sonder });
    expect(s.eur).toBe(0); expect(s.sonder).toBe(1);
  });
  it("le Lohn-Monat : Minijob 6 h de chantier → plancher (30 €) ; 6 h de Büro → rien", () => {
    expect(monat([schicht(MJ, "07:00", "13:00")]).mindest).toBe(30);
    expect(monat([schicht(MJ, "07:00", "13:00", "999 Büro")]).mindest || 0).toBe(0);
  });
  it("le décompte du Lohn-Manager sous 8 h demande un Grund, aussi pour le Minijob de chantier (pas pour le Büro)", () => {
    expect(mindestGrundPflicht({ tag: TAG, minuten: 360, funktion: "100 SI", sd, name: MJ.name })).toBe(true);
    expect(mindestGrundPflicht({ tag: TAG, minuten: 360, funktion: "999 Büro", sd, name: MJ.name })).toBe(false);
  });
});
