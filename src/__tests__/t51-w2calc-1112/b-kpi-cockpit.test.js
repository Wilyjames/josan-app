// T51 · W2 calcul — §3, §4 et §9 de docs/T51-BANCS.md : KPI et SUMME de chaque Los, tuiles, Cockpit, vue mensuelle (E8, E9).
import { describe, it, expect } from "vitest";
import { projektTracker, monatsUebersicht, kachelText, fixedDe, balken, STATUS, edate } from "../../modules/projekte/tracker.js";
import { PARAM, projekt, REGISTER, LOS } from "./_welt.js";

const T = projektTracker(projekt(), { register: REGISTER, param: PARAM, heute: "2026-12-31" });
const K = (k) => T.lose.find((x) => x.losId === "los_" + k).kpi;
const SU = (k) => T.lose.find((x) => x.losId === "los_" + k).summe;
const cent = (a, b) => expect(Math.round(a * 100)).toBe(Math.round(b * 100));

describe("B-KPI — les KPI de chaque Los (SPEC §3.4)", () => {
  it("B-KPI-1 BUDGET NETTO (011 : 130 000 + 2 000 + 40×400 ; la quantité NT manuelle n'y entre pas, B-GR-16)", () => {
    expect([K("010").budget, K("011").budget, K("012").budget, K("013").budget]).toEqual([138000, 148000, 138000, 138000]);
  });
  it("B-KPI-2 BEZAHLT NETTO (factures / 1,19)", () => { cent(K("010").bezahltNetto, 91169.75); cent(K("011").bezahltNetto, 95500); cent(K("012").bezahltNetto, 0); cent(K("013").bezahltNetto, 103500.84); });
  it("B-KPI-3 REST NETTO", () => { cent(K("010").restNetto, 46830.25); cent(K("011").restNetto, 52500); cent(K("012").restNetto, 138000); cent(K("013").restNetto, 34499.16); });
  it("B-KPI-4 % REST", () => {
    expect(K("010").restAnteil).toBeCloseTo(46830.25 / 138000, 6);   // 33,935 % : T51-BANCS écrit « 33,94 % », l'arrondi exact est 33,93 % (signalé à ba-04)
    expect(K("011").restAnteil).toBeCloseTo(0.3547, 4);
    expect(K("012").restAnteil).toBe(1); expect(K("013").restAnteil).toBeCloseTo(0.249994, 6);
  });
  it("B-KPI-5 BUDGET-STATUS (013 juste sous 25 % : Alarm, B-GR-03)", () => {
    expect([K("010").status, K("011").status, K("012").status, K("013").status]).toEqual([STATUS.ACHTUNG, STATUS.ACHTUNG, STATUS.OK, STATUS.ALARM]);
  });
  it("B-KPI-6 LN BEZAHLT · B-KPI-14 RE OFFEN (ANZ.)", () => {
    expect([K("010").lnBezahlt, K("011").lnBezahlt, K("012").lnBezahlt, K("013").lnBezahlt]).toEqual([2, 1, 0, 2]);
    expect([K("010").reOffenAnzahl, K("011").reOffenAnzahl, K("012").reOffenAnzahl, K("013").reOffenAnzahl]).toEqual([1, 0, 2, 0]);
  });
  it("B-KPI-7 RE OFFEN NETTO · B-KPI-8 REST N. OFF. RE", () => {
    cent(K("010").reOffenNetto, 13000); cent(K("011").reOffenNetto, 0); cent(K("012").reOffenNetto, 9200); cent(K("013").reOffenNetto, 0);
    cent(K("010").restNachOffenenRE, 33830.25); cent(K("011").restNachOffenenRE, 52500); cent(K("012").restNachOffenenRE, 128800); cent(K("013").restNachOffenenRE, 34499.16);
  });
  it("B-KPI-9 POS. ALARM (Alarm + Erschöpft) · B-KPI-10 POS. ACHTUNG", () => {
    expect([K("010").posAlarm, K("011").posAlarm, K("012").posAlarm, K("013").posAlarm]).toEqual([2, 0, 0, 2]);
    expect([K("010").posAchtung, K("011").posAchtung, K("012").posAchtung, K("013").posAchtung]).toEqual([1, 2, 0, 1]);
  });
  it("B-KPI-11 NT-VORSCHLAG €", () => { expect([K("010").ntVorschlagEur, K("011").ntVorschlagEur, K("012").ntVorschlagEur, K("013").ntVorschlagEur]).toEqual([14500, 0, 0, 26500]); });
  it("B-KPI-12 LETZTER BEZ. LN · B-KPI-13 MONATE AB START", () => {
    expect([K("010").letzterBezahlterLN, K("011").letzterBezahlterLN, K("012").letzterBezahlterLN, K("013").letzterBezahlterLN]).toEqual(["2026-05-31", "2026-01-20", null, "2026-11-30"]);
    expect(K("010").monateAbStart).toBeCloseTo(4.9281, 4); expect(K("011").monateAbStart).toBe(1); expect(K("012").monateAbStart).toBe(0); expect(K("013").monateAbStart).toBeCloseTo(10.9405, 4);
  });
  it("B-KPI-15 barre (×86) · B-KPI-16 texte C8", () => {
    expect([K("010").balken, K("011").balken, K("012").balken, K("013").balken]).toEqual([29, 31, 86, 21]);
    expect([K("010").text, K("011").text, K("012").text, K("013").text]).toEqual(["46.830,25 € von 138.000,00 € netto", "52.500,00 € von 148.000,00 € netto", "138.000,00 € von 138.000,00 € netto", "34.499,16 € von 138.000,00 € netto"]);   // règle n91 : euro() (au centime) au lieu du FIXED(x, 0) du tableur
  });
});

describe("B-SUM — la ligne SUMME (quantités, pas factures)", () => {
  it("B-SUM-010…013", () => {
    expect([SU("010").betragGesamt, SU("010").betragBezahlt, SU("010").betragRest]).toEqual([138000, 91100, 46900]);
    expect(SU("010").restAnteil).toBeCloseTo(0.3399, 4); expect(SU("010").status).toBe(STATUS.ACHTUNG);
    expect([SU("011").betragGesamt, SU("011").betragBezahlt, SU("011").betragRest]).toEqual([155000, 95500, 59500]);
    expect(SU("011").restAnteil).toBeCloseTo(0.3839, 4); expect(SU("011").status).toBe(STATUS.ACHTUNG);
    expect([SU("012").betragGesamt, SU("012").betragBezahlt, SU("012").betragRest, SU("012").restAnteil, SU("012").status]).toEqual([138000, 0, 138000, 1, STATUS.OK]);
    expect([SU("013").betragGesamt, SU("013").betragBezahlt, SU("013").betragRest]).toEqual([138000, 103500, 34500]);
    expect(SU("013").restAnteil).toBe(0.25); expect(SU("013").status).toBe(STATUS.ALARM);   // B-GR-02 : exactement 25 %
  });
  it("la cohérence voulue : 010 SUMME − KPI = 83,00 / 1,19 (l'Abweichung de 010-2)", () => { cent(SU("010").betragRest - K("010").restNetto, 83 / 1.19); });
});

describe("B-KACH / B-COCK — les tuiles et les totaux du Cockpit (SPEC §3.5)", () => {
  it("B-KACH-010…013", () => { expect(T.lose.map((x) => x.kachel)).toEqual(["2 Alarme", "Achtung", "OK", "2 Alarme"]); });
  it("B-KACH-1 / B-GR-20 : une seule position en alarme → « 1 Alarm » (Los 013 sans le LN 013-2)", () => {
    const p = projekt({ ...LOS, "013": { ...LOS["013"], abrufe: [LOS["013"].abrufe[0]] } });
    const x = projektTracker(p, { register: REGISTER, param: PARAM }).lose[3];
    expect(x.kpi.posAlarm).toBe(1); expect(x.kachel).toBe("1 Alarm");
    expect(kachelText({ posAlarm: 0, posAchtung: 0 })).toBe("OK");
  });
  it("B-COCK-1…7", () => {
    const c = T.cockpit;
    expect(c.budget).toBe(562000); cent(c.bezahltNetto, 290170.59); expect(c.lnBezahlt).toBe(5);
    cent(c.restNetto, 271829.41); cent(c.restNachOffenenRE, 249629.41);
    expect(c.restAnteil).toBeCloseTo(0.4837, 4);                                   // B-GR-18 : pondéré
    expect(T.lose.reduce((s, x) => s + x.kpi.restAnteil, 0) / 4).toBeCloseTo(0.4860, 4);   // la moyenne, qu'on n'utilise PAS
    expect(c.status).toBe("OK");
    cent(c.reOffenNetto, 22200); expect(c.reOffenAnzahl).toBe(3);
    expect(c.posAlarm).toBe(4); expect(c.loseMitAlarm).toBe(2); expect(c.ntVorschlagEur).toBe(41000);
  });
  it("fixedDe et balken (FIXED, REPT)", () => {
    expect([fixedDe(0), fixedDe(999.5), fixedDe(1234567.4), fixedDe(-5.5)]).toEqual(["0", "1.000", "1.234.567", "-6"]);
    expect([balken(-1, 80), balken(0.5, 80), balken(2, 80)]).toEqual([0, 40, 80]);
  });
});

describe("B-MON — la vue mensuelle, Los 010 (budget actuel, E8 ; date de PAIEMENT)", () => {
  const M = T.monate;
  const z = (iso) => M.find((m) => m.monat === iso).lose[0];
  it("B-MON-1 : 01 à 03.2026 rien de payé, Rest 138 000, 100 %, Alarmgrenze 34 500", () => {
    for (const iso of ["2026-01-01", "2026-02-01", "2026-03-01"]) { const x = z(iso); expect(x.bezahltNetto).toBe(0); expect(x.restEnde).toBe(138000); expect(x.restAnteil).toBe(1); expect(x.alarmGrenze).toBe(34500); }
  });
  it("B-MON-2 : avril (paiement du 15.04, pas mars du LN-Datum)", () => { cent(z("2026-04-01").bezahltNetto, 46800); cent(z("2026-04-01").restEnde, 91200); expect(z("2026-04-01").restAnteil).toBeCloseTo(0.6609, 4); });
  it("B-MON-3 / B-MON-4 : mai rien ; juin 44 369,75 → 46 830,25 (33,94 %)", () => {
    expect(z("2026-05-01").bezahltNetto).toBe(0); cent(z("2026-05-01").restEnde, 91200);
    cent(z("2026-06-01").bezahltNetto, 44369.75); cent(z("2026-06-01").restEnde, 46830.25); expect(z("2026-06-01").restAnteil).toBeCloseTo(46830.25 / 138000, 6);   // même remarque (33,935 %)
  });
  it("B-MON-5 : ensuite plus rien jusqu'à la fin de la fenêtre", () => { for (const m of M.filter((x) => x.monat >= "2026-07-01")) cent(m.lose[0].restEnde, 46830.25); });
  it("E9 (propriétaire ; écart déclaré au tableur) : de Projektbeginn à Projektende = 12 mois ; le tableur en montre 13 (01.2026 → 01.2027)", () => {
    expect(M.map((m) => m.monat)).toEqual(Array.from({ length: 12 }, (_, i) => edate("2026-01-01", i)));
    expect(monatsUebersicht(T.lose, { param: { ...PARAM, ende: "" } })).toHaveLength(13);                       // sans Ende ni jour : le tableur
    expect(monatsUebersicht(T.lose, { param: { ...PARAM, ende: "2026-03-31" }, heute: "2026-11-12" })).toHaveLength(3);    // jusqu'à la fin du projet, pas au-delà (E9 du propriétaire)
    expect(monatsUebersicht(T.lose, { param: { ...PARAM, ende: "" }, heute: "2026-11-12" })).toHaveLength(11);              // sans Ende : jusqu'au mois courant
    expect(monatsUebersicht(T.lose, { param: { ...PARAM, ende: "2030-12-31" } })).toHaveLength(36);             // plafond
    expect(monatsUebersicht(T.lose, { param: { ...PARAM, beginn: "" } })).toEqual([]);
  });
  it("le % Rest global du mois est Σ Rest / Σ Budget (pondéré)", () => {
    const d = M.find((m) => m.monat === "2026-12-01");
    expect(d.restAnteilGesamt).toBeCloseTo(271829.41 / 562000, 6); expect(d.alarm).toBe(0.25);
  });
  it("EDATE : fin de mois ramenée (31.01 + 1 mois = 28.02)", () => { expect(edate("2026-01-31", 1)).toBe("2026-02-28"); expect(edate("2026-01-31", 13)).toBe("2027-02-28"); });
});
