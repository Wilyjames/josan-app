// ============================================================
//  URLAUB-MOIS-CLOS (28.11.2026) — `lohn:urlaub_mois_clos_fige_1128` (AUS).
//  Mois CLOS (verrou du Lohn, state:monatsabschluss « geschlossen ») : le « pris
//  effectif » ne bouge plus quand un férié est ajouté après coup ; mois ouvert :
//  il suit le réglage, comme aujourd'hui. Données inventées (ma-1).
//    env -u CHROME_PATH TZ=Europe/Berlin npx vitest run src/__tests__/urlaub-mois-clos-1128/mois-clos-fige.test.js
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../../modules/verwaltung/logic.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";
import { URLAUB_MONAT_ZU_FEST_SCHALTER, urlaubMonatZuFestAn, urlaubMonatZuFestSetzen, urlaubMonateZuMerken, urlaubMonatZu,
  _urlaubMonateZuVergessen, _urlaubMonateZuLaderSetzen } from "../../modules/verwaltung/urlaubMonatZu.js";

const MA = { id: "ma-1", name: "Ma Eins", vertrag: "vollzeit_168" };
const TAGE = ["2027-11-01", "2027-11-02", "2027-11-03", "2027-11-04", "2027-11-05"];
const konto = (extra = {}) => ({ jahr: 2027, anspruch: 30, genommen: 5,
  gebuchteAntraege: { "U-1": { tage: 5, tageListe: TAGE, am: "2027-10-20T08:00:00.000Z", von: "2027-11-01", bis: "2027-11-05" } }, ...extra });
const belegt = (feiertage) => belegteTageAusFakten({ ma: MA, antraege: [], buero: [], schulungen: [], feiertage });
const effektiv = (k, feiertage) => urlaubGenommenEffektiv(k, belegt(feiertage)).effektiv;
const ZU_NOV = { "2027-11": { monat: "2027-11", status: "geschlossen" } };
const ZU_OKT = { "2027-10": { monat: "2027-10", status: "geschlossen" }, "2027-11": { monat: "2027-11", status: "offen" } };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
afterEach(() => { urlaubMonatZuFestSetzen(null); schalterLeserSetzen(null); _urlaubMonateZuVergessen(); _urlaubMonateZuLaderSetzen(null); });

describe("① l'interrupteur", () => {
  it("absent, « ein », illisible : AUS ; « an » : AN", () => {
    expect(urlaubMonatZuFestAn()).toBe(false);
    schalterLeserSetzen(() => ({ [URLAUB_MONAT_ZU_FEST_SCHALTER]: "ein" })); expect(urlaubMonatZuFestAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(urlaubMonatZuFestAn()).toBe(false);
    schalterLeserSetzen(() => ({ [URLAUB_MONAT_ZU_FEST_SCHALTER]: "an" })); expect(urlaubMonatZuFestAn()).toBe(true);
  });
});

describe("② mois CLOS, férié AJOUTÉ après coup (01.11.2027)", () => {
  it("AUS (aujourd'hui) : le pris effectif baisse à 4", () => {
    urlaubMonateZuMerken(ZU_NOV);
    expect(effektiv(konto(), [])).toBe(5);
    expect(effektiv(konto(), ["2027-11-01"])).toBe(4);
  });
  it("AN : il reste à 5 — les jours figés à la réservation", () => {
    urlaubMonatZuFestSetzen(true); urlaubMonateZuMerken(ZU_NOV);
    expect(effektiv(konto(), [])).toBe(5);
    expect(effektiv(konto(), ["2027-11-01"])).toBe(5);
    expect(urlaubGenommenEffektiv(konto(), belegt(["2027-11-01"])).tage).toEqual([]);
  });
  it("AN : un autre fait (Krank, Büro) cède encore le jour — seul le férié est figé", () => {
    urlaubMonatZuFestSetzen(true); urlaubMonateZuMerken(ZU_NOV);
    expect(urlaubGenommenEffektiv(konto(), { "2027-11-02": "K", "2027-11-01": "Feiertag" }).tage).toEqual([{ tag: "2027-11-02", statt: "K" }]);
  });
});

describe("③ mois OUVERT : suit le réglage, comme aujourd'hui", () => {
  it("AN, novembre ouvert (octobre clos) : 4", () => {
    urlaubMonatZuFestSetzen(true); urlaubMonateZuMerken(ZU_OKT);
    expect(effektiv(konto(), ["2027-11-01"])).toBe(4);
  });
});

describe("④ un férié RETIRÉ après coup ne bougeait rien, ne bouge rien", () => {
  it("réservé sans le 01.11 (4 jours), le férié retiré ensuite : 4 en AUS comme en AN", () => {
    const k = konto({ genommen: 4, gebuchteAntraege: { "U-1": { tage: 4, tageListe: TAGE.slice(1), am: "2027-10-20T08:00:00.000Z", von: "2027-11-01", bis: "2027-11-05" } } });
    for (const an of [false, true]) { urlaubMonatZuFestSetzen(an); urlaubMonateZuMerken(ZU_NOV); expect(effektiv(k, [])).toBe(4); }
  });
});

describe("⑤ verrou pas lu : l'affichage d'aujourd'hui, et UNE lecture de fond", () => {
  it("AN sans registre : 4, puis la lecture pose novembre clos : 5", async () => {
    urlaubMonatZuFestSetzen(true);
    let n = 0; _urlaubMonateZuLaderSetzen(async () => { n++; return ZU_NOV; });
    expect(effektiv(konto(), ["2027-11-01"])).toBe(4);
    expect(urlaubMonatZu("2027-11")).toBe(false);
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    expect(n).toBe(1);
    expect(effektiv(konto(), ["2027-11-01"])).toBe(5);
  });
  it("AUS : aucune lecture", async () => {
    let n = 0; _urlaubMonateZuLaderSetzen(async () => { n++; return ZU_NOV; });
    expect(urlaubMonatZu("2027-11")).toBe(false);
    await new Promise((r) => setTimeout(r, 0));
    expect(n).toBe(0);
  });
  it("abschlussRepository.list() pose le registre et rend la même carte", async () => {
    urlaubMonatZuFestSetzen(true);
    await sSet(ABSCHLUSS_KEY, ZU_NOV);
    const alle = await abschlussRepository.list();
    expect(alle["2027-11"].status).toBe("geschlossen");
    expect(urlaubMonatZu("2027-11")).toBe(true);
    expect(urlaubMonatZu("2027-10")).toBe(false);
  });
});

describe("⑥ réservation d'avant R3.2 (27.10.2026) : elle portait son férié — la correction d'aujourd'hui reste", () => {
  it("congé du 01.05.2026 réservé en avril 2026, mai clos : AN = AUS", () => {
    const k = { jahr: 2026, anspruch: 30, genommen: 2, gebuchteAntraege: { "U-0": { tage: 2, tageListe: ["2026-04-30", "2026-05-01"], am: "2026-04-01T08:00:00.000Z" } } };
    const b = belegt(["2026-05-01"]);
    const aus = urlaubGenommenEffektiv(k, b).effektiv;
    urlaubMonatZuFestSetzen(true); urlaubMonateZuMerken({ "2026-05": { status: "geschlossen" } });
    expect(urlaubGenommenEffektiv(k, b).effektiv).toBe(aus);
    expect(aus).toBe(1);
  });
});
