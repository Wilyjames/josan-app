// T51 · W2 calcul — décision E2 de M1 (12.11.2026) : « Bezahlt » a UNE source, tracker.js.
//   1) date de paiement valide ≤ heute = Bezahlt ; 2) sans date mais validé = RE offen, à part (réponse du propriétaire :
//      un LN compte AU PAIEMENT) ; ohneDatumZaehltValidiert = true, en option seulement, le compte payé ;
//   3) date dans le futur = ne compte pas (reste RE offen). Plus l'affichage « 33,93 % » (B-KPI-4, l'arrondi exact).
import { describe, it, expect } from "vitest";
import { lnStatusProjekt, losTracker, projektTracker, trackerParameter, prozentDe, LN_STATUS } from "../../modules/projekte/tracker.js";
import { PARAM, projekt, LOS } from "./_welt.js";

const cent = (x, v) => expect(Math.round(x * 100) / 100).toBe(v);
/** Le Los 010 du jeu fictif, sa 1re ligne (RE-010-1, payée le 15.04.2026) modifiée par `aend`. */
const los010 = (aend) => ({ ...LOS["010"], abrufe: LOS["010"].abrufe.map((a, i) => (i === 0 ? { ...a, ...aend } : a)) });
const zeile = (los, opt) => lnStatusProjekt({ lose: [los] }, PARAM, opt).get(los.id)[0];

describe("E2 — Bezahlt", () => {
  it("cas 1 : date de paiement valide ≤ heute = Bezahlt (le jour même compte)", () => {
    const z = zeile(los010({}), { heute: "2026-04-15" });
    expect(z.status).toBe(LN_STATUS.BEZAHLT); expect(z.bezahltOhneDatum).toBe(false); expect(z.bezahltZukunft).toBe(false);
    expect(zeile(los010({}), { heute: "2026-12-31" }).status).toBe(LN_STATUS.BEZAHLT);
    expect(zeile(los010({}), {}).status).toBe(LN_STATUS.BEZAHLT);   // sans heute : toute date valide compte
  });
  it("cas 2 : sans date mais validé = RE offen, à part (défaut : ohneDatumZaehltValidiert false) ; l'option true le compte payé", () => {
    expect(trackerParameter({}).ohneDatumZaehltValidiert).toBe(false);
    expect(trackerParameter({ ohneDatumZaehltValidiert: "ja" }).ohneDatumZaehltValidiert).toBe(false);   // seul `true` l'allume
    const L = los010({ bezahltAm: "", validiert: true });
    const def = zeile(L, { heute: "2026-11-12" });
    expect(def.status).toBe(LN_STATUS.RE_OFFEN); expect(def.validiert).toBe(true); expect(def.bezahltOhneDatum).toBe(false);
    const kd = losTracker(L, { param: PARAM, heute: "2026-11-12" }).kpi;
    cent(kd.bezahltNetto, 44369.75); expect(kd.lnBezahlt).toBe(1); expect(kd.reOffenAnzahl).toBe(2);
    const OPT = { ...PARAM, ohneDatumZaehltValidiert: true };
    const z = lnStatusProjekt({ lose: [L] }, OPT, { heute: "2026-11-12" }).get(L.id)[0];
    expect(z.status).toBe(LN_STATUS.BEZAHLT); expect(z.bezahltOhneDatum).toBe(true); expect(z.kurvenDatum).toBe("2026-03-31");
    const k = losTracker(L, { param: OPT, heute: "2026-11-12" }).kpi;
    cent(k.bezahltNetto, 91169.75); expect(k.lnBezahlt).toBe(2); expect(k.reOffenAnzahl).toBe(1);   // pas compté deux fois
    expect(lnStatusProjekt({ lose: [los010({ bezahltAm: "", validiert: "ja" })] }, OPT, {}).get("los_010")[0].status).toBe(LN_STATUS.RE_OFFEN);   // seul `true` vaut validé
    expect(zeile(los010({ bezahltAm: "31.04.2026", validiert: false }), {}).status).toBe(LN_STATUS.RE_OFFEN); // date invalide, non validé
  });
  it("cas 3 : date dans le futur = ne compte pas (RE offen, signalé)", () => {
    const z = zeile(los010({}), { heute: "2026-04-14" });   // la veille du paiement
    expect(z.status).toBe(LN_STATUS.RE_OFFEN); expect(z.bezahltZukunft).toBe(true);
    const k = losTracker(los010({ bezahltAm: "2026-12-01" }), { param: PARAM, heute: "2026-11-12" }).kpi;   // 010-2 (20.06) reste payé
    cent(k.bezahltNetto, 44369.75); expect(k.lnBezahlt).toBe(1); expect(k.reOffenAnzahl).toBe(2);
    // le Los 013 du jeu (paiements des 20 et 30.11) au 12.11 : rien de payé
    const T = projektTracker(projekt(), { param: PARAM, heute: "2026-11-12" });
    expect(T.lose.find((x) => x.losId === "los_013").kpi.lnBezahlt).toBe(0);
  });
  it("vue mensuelle (option true) : un LN validé sans date se place à son LN-Datum ; sans aucune date, dès le 1er mois", () => {
    const OPT = { ...PARAM, ohneDatumZaehltValidiert: true };
    const T = projektTracker({ lose: [los010({ bezahltAm: "", validiert: true })] }, { param: OPT, heute: "2026-11-12" });
    const z = (iso) => T.monate.find((m) => m.monat === iso).lose[0];
    cent(z("2026-03-01").bezahltNetto, 46800); expect(z("2026-04-01").bezahltNetto).toBe(0);
    const T2 = projektTracker({ lose: [los010({ bezahltAm: "", datum: "", validiert: true })] }, { param: OPT, heute: "2026-11-12" });
    cent(T2.monate[0].lose[0].bezahltNetto, 46800); expect(T2.monate[11].lose[0].restEnde).toBeCloseTo(T2.lose[0].kpi.restNetto, 6);
  });
  it("validé sans AUCUNE date (option true) : payé, prévision neutralisée, aucune exception (signalé par ba-04) ; défaut : RE offen", () => {
    const los = { id: "x", positionen: [{ nr: "1", preis: 10, mengeLV: 100 }], abrufe: [{ ln: "LN 1", rechnungNr: "R-1", rechnungBrutto: 857, mengen: { 1: 72 }, validiert: true }] };
    const param = { beginn: "2026-01-01", ende: "2026-12-31", ohneDatumZaehltValidiert: true };
    const T0 = projektTracker({ lose: [los] }, { param: { ...param, ohneDatumZaehltValidiert: false }, heute: "2026-11-12" });
    expect(T0.lose[0].kpi.lnBezahlt).toBe(0); expect(T0.lose[0].kpi.reOffenAnzahl).toBe(1);
    const T = projektTracker({ lose: [los] }, { param, heute: "2026-11-12" });
    const k = T.lose[0].kpi, p = T.lose[0].positionen[0];
    expect(k.lnBezahlt).toBe(1); expect(k.letzterBezahlterLN).toBe(null); expect(k.monateAbStart).toBe(0);
    expect(p.mengeBezahlt).toBe(72); expect(p.rest).toBe(28);
    expect(p.verbrauch).toBe(0); expect(p.reichweite).toBe(null); expect(p.erschoepftAm).toBe(null); expect(p.ntBedarf).toBe(0);
    for (const v of [k.bezahltNetto, k.restNetto, k.restAnteil, p.restAnteil]) expect(Number.isFinite(v)).toBe(true);
    cent(k.bezahltNetto, 720.17); cent(T.monate[0].lose[0].bezahltNetto, 720.17);
  });
});

describe("param.toleranzEur (W6, « Toleranz RE – LN (€) », go de M1)", () => {
  // LN-Wert brutto = 72 × 10 × 1,19 = 856,80 ; la Rechnung varie.
  const ln = (brutto, param) => lnStatusProjekt({ lose: [{ id: "x", positionen: [{ nr: "1", preis: 10, mengeLV: 100 }],
    abrufe: [{ ln: "LN 1", rechnungNr: "R-1", rechnungBrutto: brutto, mengen: { 1: 72 } }] }] }, param).get("x")[0];
  it("défaut 1 € : comportement inchangé (1,00 € pas signalé, 1,01 € signalé)", () => {
    expect(trackerParameter({}).toleranzEur).toBe(1);
    expect(ln(857.8, PARAM).abweichungSignal).toBe(false); expect(ln(857.81, PARAM).abweichungSignal).toBe(true);
    expect(ln(855.79, PARAM).abweichungSignal).toBe(true);
  });
  it("toleranzEur 5 : 3 € d'écart pas signalé, 5,01 € signalé ; 0 : tout écart signalé", () => {
    expect(ln(859.8, { ...PARAM, toleranzEur: 5 }).abweichungSignal).toBe(false);
    expect(ln(861.81, { ...PARAM, toleranzEur: 5 }).abweichungSignal).toBe(true);
    expect(ln(856.81, { ...PARAM, toleranzEur: 0 }).abweichungSignal).toBe(true); expect(ln(856.8, { ...PARAM, toleranzEur: 0 }).abweichungSignal).toBe(false);
  });
  it("valeur absente, négative ou non numérique → 1 € ; texte « 2,5 » accepté", () => {
    for (const v of [undefined, null, "", "abc", -3]) expect(trackerParameter({ toleranzEur: v }).toleranzEur).toBe(1);
    expect(trackerParameter({ toleranzEur: "2,5" }).toleranzEur).toBe(2.5);
  });
});

describe("affichage du % Rest", () => {
  it("B-KPI-4 : 46 830,25 / 138 000 s'affiche « 33,93 % » (T51-BANCS écrit 33,94 %, corrigé par ba-04)", () => {
    const T = projektTracker(projekt(), { param: PARAM, heute: "2026-12-31" });
    expect(prozentDe(T.lose.find((x) => x.losId === "los_010").kpi.restAnteil)).toBe("33,93 %");
    expect(prozentDe(0.6609, 2)).toBe("66,09 %"); expect(prozentDe(1, 0)).toBe("100 %"); expect(prozentDe(0.12345, 1)).toBe("12,3 %");
  });
});
