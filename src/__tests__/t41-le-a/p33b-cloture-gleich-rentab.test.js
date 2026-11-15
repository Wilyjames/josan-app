// ============================================================
//  15.11.2026 · train 41 · ST-03 (P1 P33), relecture paie : NON (M5 …35m6).
//  À la clôture du Lohn-Monat, le dépôt ne portait que { kategorien, mindest }
//  (lohnkostenAgregatVon) ; la rentabilité dépose agregatVon(zeilen,
//  fertig.lohnSeaue) (StatistikBereich.jsx:355-370), donc avec le seau Büro et le
//  seau AZK (firmenkosten.js, mitFirmenSeaue). Deux dépôts sous la même clé qui
//  ne disent pas la même chose : le dernier écrit gagne.
//  CE BANC : un monde avec un Büro payé (fixe) et de l'argent AZK, mois clos
//  2026-12 (« aujourd'hui » 2027-01-10 : décembre est fini, l'AZK s'y compte).
//  Le dépôt de la clôture (mois AAAA-MM et année AAAA) doit être gleich() à
//  celui de la rentabilité, calculé par la formule de la Statistik.
//  Décembre clos : l'année de la clôture (janvier → décembre) est l'année
//  entière, les deux côtés lisent les mêmes mois.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";

vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => k === "abschluss:lohnkosten_beim_abschluss" }));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { mitStandardStammdaten } = await import("../../lib/stammdaten.js");
const { buildGeld } = await import("../../lib/geld.js");
const { lohnkostenJeBaustelle } = await import("../../modules/lohn/logic.js");
const { rentabilitaetGesamt, lohnDatenFehlenIn, mitFirmenSeaue, AZK_SEAU } = await import("../../modules/statistik/firmenkosten.js");
const { lohnPforte } = await import("../../modules/statistik/lohnPforte.js");
const { lohnEinsaetzeAus, lohnZaehltMarkiert } = await import("../../modules/lohn/lohnMonatQuelle.js");
const LK = await import("../../modules/statistik/lohnkosten.js");

const SD = mitStandardStammdaten({
  mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" }, { id: "m3", name: "Bea Buero", vertrag: "vollzeit_168", einsatzbereich: "buero" }],
  loehne: { m1: { std: 15, zusaetze: { 100: 3 } } },
  azkAuszahlung: { abbauBezahlt: true, aufbauAusgezahlt: false },
  zuschlaege: { feiertage: [], regeln: [] },
});
const woche = () => {
  const b = emptyBlock();
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  [0, 1, 2, 3, 4].forEach((d) => { b.titles[d] = "B-SPEYER"; b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:30", kunde: "K", anr: "A-1" };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Lili", abgerechnet: "", auto: "" }; });
  return { tag: "07.12-13.12.26", monday: new Date(2026, 11, 7).toISOString(), blocks: [b] };
};
const DATA = { stammdaten: SD, weeks: [woche()] };
const QUELLEN = { antraege: [], schulungen: [], buero: [],
  bueroKonfig: { m3: { modus: "fix", fixgehalt: 3000, stundenTag: 8, von: "Lohnbüro", ts: "2026-11-03T09:00:00.000Z" } },
  azk: { merk: {}, azkKorrekturen: [{ id: "k1", maId: "m1", monat: "2026-12", stunden: 10, grund: "Übertrag", akteur: "Lohn" }], azkEinstellungen: [] } };
const ANKER = "2026-12-15";
// Les Schichten de décembre sont bestätigt : la paie les compte (« nur bestätigt »), la Statistik aussi (porte lohnPforte).
const KONFIG = {};
const STATUS = new Map(lohnEinsaetzeAus(DATA).map((e) => [e.id, { st: "bestaetigt" }]));

// La formule de la Statistik (StatistikBereich.jsx:355-370) : agregatVon(roh.res.zeilen, fertig.lohnSeaue).
function rentabDepot(periode) {
  const geld = buildGeld(DATA, null, { ist: {}, lohnZaehlt: lohnPforte(KONFIG, STATUS) });
  const roh = rentabilitaetGesamt({ geld, st: {}, periode, anker: ANKER });
  const lohnDatenFehlen = lohnDatenFehlenIn(geld, roh);
  const { lohnSeaue } = mitFirmenSeaue(roh, { geld, sd: SD, quellen: QUELLEN, lohnDatenFehlen, periode, anker: ANKER, ist: {}, befund: null });
  return { key: roh.ankerKey, agregat: LK.agregatVon(roh.zeilen, lohnSeaue), lohnSeaue };
}
// Ce que le Lohn-Monat passe à la clôture. Avec le rechner de la clôture (lohnkosten.js), celui-ci, lectures
// injectées ; sans lui (avant la correction), le calcul central tel que LohnBereich.jsx le passe (l.1308 :
// lohnkostenJeBaustelle sur les Einsätze du Lohn-Monat, l.2653 et 2719 : lohnEinsaetzeAus puis lohnZaehltMarkiert).
function lohnMonatRechne() {
  if (typeof LK.abschlussRechnerFuer === "function") {
    return LK.abschlussRechnerFuer({ data: DATA, ist: {}, befund: null, konfig: KONFIG, statusMap: STATUS, lesen: { statistik: async () => ({}), quellen: async () => QUELLEN } });
  }
  return ({ vonMonat, bisMonat }) => lohnkostenJeBaustelle({ einsaetze: lohnZaehltMarkiert(lohnEinsaetzeAus(DATA), KONFIG, STATUS), sd: SD, konfig: KONFIG, ist: {}, befund: null, vonMonat, bisMonat, statusMap: STATUS });
}

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-01-10T10:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  if (typeof LK._ablageVersuchtLeeren === "function") LK._ablageVersuchtLeeren();
  setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
});

describe("ST-03 · la clôture dépose ce que la rentabilité dépose (Büro et AZK compris)", () => {
  it("prémisse : la rentabilité du mois porte le seau Büro et le seau AZK", () => {
    const m = rentabDepot("monat");
    expect(m.key).toBe("2026-12");
    expect(m.agregat["B-SPEYER"]).toBeGreaterThan(0);
    expect(m.lohnSeaue.buero).toBeGreaterThan(0);
    expect(m.lohnSeaue[AZK_SEAU]).toBeGreaterThan(0);
    expect(rentabDepot("jahr").key).toBe("2026");
  });
  it("mois 2026-12 et année 2026 : dépôt de la clôture gleich() dépôt de la rentabilité", async () => {
    const rs = await LK.lohnkostenBeimAbschluss("2026-12", lohnMonatRechne());
    expect(rs.map((r) => [r.key, r.geschrieben, r.fehler])).toEqual([["2026-12", true, null], ["2026", true, null]]);
    const liste = await LK.lohnkostenRepository.liste();
    const M = rentabDepot("monat").agregat, J = rentabDepot("jahr").agregat;
    const ohneTs = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => k !== "_ts"));
    expect(ohneTs(liste["2026-12"]), "mois").toEqual(M);
    expect(LK.gleich(liste["2026-12"], M)).toBe(true);
    expect(ohneTs(liste["2026"]), "année").toEqual(J);
    expect(LK.gleich(liste["2026"], J)).toBe(true);
  });
});
