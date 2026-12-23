// P7-LOHN (23.12.2026) — lohn:buero_kondition_monat_1223 : corriger un mois passé n'efface pas la condition suivante ; les écrans
// lisent la condition du mois affiché. Monde inventé.
import { beforeEach, afterAll, describe, expect, it, vi } from "vitest";

const lager = vi.hoisted(() => ({ w: {} }));
vi.mock("../../../lib/storage.js", async (echt) => ({ ...(await echt()),
  sGet: async (k, fb) => (k in lager.w ? structuredClone(lager.w[k]) : fb), sSet: async (k, v) => { lager.w[k] = structuredClone(v); return true; } }));

import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { bueroKonditionAm, konditionStand, konditionOhneAb, konfigImMonat } from "../bueroDatiert.js";
import { bueroRepository, bueroStundenkonto, bueroLohnMonat, bueroKetteStundenProTag } from "../buero.js";
import { nachweisReihe, kategorienAusDaten } from "../nachweis.js";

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

describe("retirer la condition à partir de décembre", () => {
  const sd = { mitarbeiter: [{ id: "b1", name: "Bea Probe", einsatzbereich: "buero", vertrag: "vollzeit_168" }], loehne: { b1: { std: 20 } } };
  const betrag = (konfig, m) => (bueroLohnMonat([], sd, m, konfig).b1 || {}).betrag ?? null;
  const weg = async () => { lager.w["state:buerokonfig"] = { b1: { ...okt } }; await bueroRepository.konditionEntfernen("b1", "Lohn", "Probe", "2026-12"); return bueroRepository.konfigListe(); };
  it("AUS : novembre encore ouvert perd ses 2 000 € (le défaut)", async () => {
    const k = await weg();
    expect([betrag(k, "2026-11"), betrag(k, "2026-12")]).toEqual([null, null]);
  });
  it("AN : novembre garde ses 2 000 €, décembre n'a plus de Fixgehalt", async () => {
    _readFromFuerBank(AN);
    const k = await weg();
    expect([betrag(k, "2026-11"), betrag(k, "2026-12")]).toEqual([2000, null]);
    expect(k.b1.entfernt).toBe(true);
  });
  it("AN : une nouvelle condition posée après repart propre ; retirer dès le premier mois efface tout", async () => {
    _readFromFuerBank(AN);
    await weg(); await bueroRepository.konditionSetzen("b1", { modus: "fix", fixgehalt: 2500 }, "Lohn", "2027-01");
    const k = (await bueroRepository.konfigListe()).b1;
    expect(k).not.toHaveProperty("entfernt");
    expect(lohnJe(k)).toEqual([2000, 2000, null, 2500]);
    lager.w["state:buerokonfig"] = { b1: { ...okt } }; await bueroRepository.konditionEntfernen("b1", "Lohn", "Probe", "2026-10");
    expect(await bueroRepository.konfigListe()).toEqual({});
  });
});

describe("Nachweis Büro : la chaîne AZK au Soll du mois", () => {
  const ma = { id: "b1", name: "Bea Probe", einsatzbereich: "buero", vertrag: "vollzeit_168" }, sd = { mitarbeiter: [ma], loehne: { b1: { std: 20 } } };
  const bkonfig = { b1: { modus: "stunden", stundenTag: 6, stundenMonat: 120 } };
  const buero = [{ maId: "b1", datum: "2026-11-02", stunden: 6, geprueft: true }, { maId: "b1", datum: "2026-12-01", stunden: 6, geprueft: true }];
  const antraege = [{ id: "u", typ: "urlaub", status: "genehmigt", name: "Bea Probe", maId: "b1", von: "2026-11-03", bis: "2026-11-30" }];
  const vormonat = () => { const n = nachweisReihe({ name: ma.name, sd, maId: "b1", monate: ["2026-12"], bueroSoll: 120,
    kategorienVon: (m) => kategorienAusDaten({ monat: m, ma, antraege, buero, sd, stundenProTag: bueroKetteStundenProTag(ma, bkonfig, m) }) }); return n[0].azk.vormonat; };
  it("20 jours d'Urlaub à 6 h : décembre s'ouvre à 46 h sous AUS, à 6 h sous AN", () => {
    expect(vormonat()).toBe(46);
    _readFromFuerBank(AN);
    expect(vormonat()).toBe(6);
  });
  it("série PDF : le Soll de chaque page est celui de son mois", () => {
    const n = nachweisReihe({ name: ma.name, sd, maId: "b1", monate: ["2026-11", "2026-12"], bueroSoll: (m) => (m === "2026-11" ? 80 : 120), kategorienVon: (m) => kategorienAusDaten({ monat: m, ma, antraege: [], buero, sd }) });
    expect(n.map((x) => x.azk.soll)).toEqual([80, 120]);
  });
});

describe("poser et retirer au hasard, comparé à un modèle simple (mois → salaire) — épreuve de RECETTE", () => {
  const M = Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`);
  const spiel = (gesten) => {
    let st = null, von = {};
    for (const [art, i, g] of gesten) {
      if (art === "setze") { st = konditionStand(st, { modus: "fix", fixgehalt: g }, { von: "x" }, M[i]).stand; von[i] = g; continue; }
      if (!st) continue;
      st = konditionOhneAb(st, M[i], { von: "x" }); for (const k of Object.keys(von)) if (+k >= i) delete von[k];
      if (Object.values(von).some((v) => v != null)) von[i] = null; else von = {};
    }
    const soll = M.map((_, i) => Object.keys(von).map(Number).sort((a, b) => a - b).reduce((v, k) => (k <= i ? von[k] : v), null));
    return { ist: M.map((m) => bueroKonditionAm(st, m)?.fixgehalt ?? null), soll };
  };
  it("1 000 € en janvier, retiré en mars, 2 000 € en mai, retiré en juillet : mars et avril restent sans salaire", () => {
    _readFromFuerBank(AN);
    const { ist } = spiel([["setze", 0, 1000], ["weg", 2], ["setze", 4, 2000], ["weg", 6]]);
    expect(ist).toEqual([1000, 1000, null, null, 2000, 2000, null, null, null, null, null, null]);
  });
  it("5 000 suites au hasard : aucune fausse", () => {
    _readFromFuerBank(AN);
    let s = 7, falsch = 0; const r = (n) => ((s = (s * 1103515245 + 12345) % 2147483648) >> 8) % n;
    for (let n = 0; n < 5000; n++) {
      const { ist, soll } = spiel(Array.from({ length: 1 + r(5) }, () => (r(3) === 0 ? ["weg", r(12)] : ["setze", r(12), 100 * (1 + r(40))])));
      if (JSON.stringify(ist) !== JSON.stringify(soll)) falsch++;
    }
    expect(falsch).toBe(0);
  });
});
