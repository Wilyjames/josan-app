// P7-LOHN (23.12.2026) — lohn:buero_kondition_monat_1223 : corriger un mois passé n'efface pas la condition suivante ; les écrans
// lisent la condition du mois affiché. Monde inventé.
import { beforeEach, afterAll, describe, expect, it, vi } from "vitest";

const lager = vi.hoisted(() => ({ w: {} }));
vi.mock("../../../lib/storage.js", async (echt) => ({ ...(await echt()),
  sGet: async (k, fb) => (k in lager.w ? structuredClone(lager.w[k]) : fb), sSet: async (k, v) => { lager.w[k] = structuredClone(v); return true; } }));

import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { bueroKonditionAm, konditionStand, konfigImMonat } from "../bueroDatiert.js";
import { bueroRepository, bueroStundenkonto } from "../buero.js";

const L04 = { "lohn:buero_kondition_datiert": "an" }, AN = { ...L04, "lohn:buero_kondition_monat_1223": "an" };
beforeEach(() => { lager.w = {}; _readFromFuerBank(L04); });
afterAll(() => _readFromFuerBank({}));

const okt = { modus: "fix", fixgehalt: 2000, stundenTag: 4, abMonat: "2026-10" };
const dez = { modus: "fix", fixgehalt: 3000, stundenTag: 8, abMonat: "2026-12", frueher: [okt] };
const lohnJe = (k) => ["2026-10", "2026-11", "2026-12", "2027-01"].map((m) => (bueroKonditionAm(k, m) || {}).fixgehalt);

describe("corriger novembre quand décembre est déjà posé", () => {
  const wer = { von: "Lohn", ts: "2026-12-23T08:00:00Z" };
  it("AUS : décembre perd ses 3 000 € (le défaut)", () => {
    const { stand } = konditionStand(dez, { fixgehalt: 2200 }, wer, "2026-11");
    expect(lohnJe(stand)).toEqual([2000, 2200, 2200, 2200]);
  });
  it("AN : novembre corrigé, décembre reste ; ce qui n'est pas saisi vient de la condition de novembre", () => {
    _readFromFuerBank(AN);
    const { stand, neu } = konditionStand(dez, { fixgehalt: 2200 }, wer, "2026-11");
    expect(lohnJe(stand)).toEqual([2000, 2200, 3000, 3000]);
    expect(neu).toMatchObject({ fixgehalt: 2200, stundenTag: 4, abMonat: "2026-11" });
    const nochmal = konditionStand(stand, { fixgehalt: 2300 }, wer, "2026-11").stand;
    expect(lohnJe(nochmal)).toEqual([2000, 2300, 3000, 3000]);
    expect(nochmal.frueher).toHaveLength(2);
  });
  it("AN = AUS pour une condition posée dans l'ordre", () => {
    const aus = konditionStand(dez, { fixgehalt: 3300 }, wer, "2027-01").stand;
    _readFromFuerBank(AN);
    expect(konditionStand(dez, { fixgehalt: 3300 }, wer, "2027-01").stand).toEqual(aus);
    expect(konditionStand(null, { fixgehalt: 1 }, wer, "2027-01").stand).toMatchObject({ fixgehalt: 1, abMonat: "2027-01" });
  });
  it("la porte du magasin garde les deux (AN)", async () => {
    _readFromFuerBank(AN);
    lager.w["state:buerokonfig"] = { b1: dez };
    const zurueck = await bueroRepository.konditionSetzen("b1", { fixgehalt: 2200 }, "Lohn", "2026-11");
    expect(zurueck.fixgehalt).toBe(2200);
    const konfig = await bueroRepository.konfigListe();
    expect(lohnJe(konfig.b1)).toEqual([2000, 2200, 3000, 3000]);
  });
});

describe("les écrans lisent la condition du mois", () => {
  const sd = { mitarbeiter: [{ id: "b1", name: "Bea Probe", einsatzbereich: "buero", eintritt: "2026-11-01", vertrag: "vollzeit_168" }] };
  it("AUS : la courante ; AN : celle du mois affiché", () => {
    expect(konfigImMonat({ b1: dez }, "2026-11").b1.stundenTag).toBe(8);
    _readFromFuerBank(AN);
    expect(konfigImMonat({ b1: dez }, "2026-11").b1.stundenTag).toBe(4);
    expect(konfigImMonat({ b1: dez }, "2026-12").b1.stundenTag).toBe(8);
  });
  it("Stundenkonto : novembre à 4 h par jour, décembre à 8 h", () => {
    const konto = () => bueroStundenkonto({ sd, maId: "b1", bisMonat: "2026-12", konfig: { b1: dez } }).map((z) => z.soll);
    expect(konto()).toEqual([168, 184]);
    _readFromFuerBank(AN);
    expect(konto()).toEqual([84, 184]);
  });
});
