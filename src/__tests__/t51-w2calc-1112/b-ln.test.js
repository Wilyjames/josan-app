// T51 · W2 calcul — §1 de docs/T51-BANCS.md : statut et montants de chaque LN (SPEC §3.1, §3.2). Au centime.
import { describe, it, expect } from "vitest";
import { lnStatusProjekt, LN_STATUS } from "../../modules/projekte/tracker.js";
import { PARAM, projekt, LOS } from "./_welt.js";

const S = lnStatusProjekt(projekt(), PARAM);
const ln = (losId, i) => S.get(losId)[i];
const fall = (id, losId, i, status, wert, abw, signal) => it(`${id} · ${losId} #${i + 1} : ${status}`, () => {
  const x = ln(losId, i);
  expect(x.status).toBe(status);
  expect(x.wertBrutto).toBeCloseTo(wert, 2);
  if (abw === null) expect(x.abweichung).toBe(null); else expect(x.abweichung).toBeCloseTo(abw, 2);
  expect(x.abweichungSignal).toBe(signal);
});

describe("B-LN — le statut d'un LN, dans l'ordre 1→6", () => {
  fall("B-LN-01", "los_010", 0, LN_STATUS.BEZAHLT, 55692, 0, false);
  fall("B-LN-02", "los_010", 1, LN_STATUS.BEZAHLT, 52717, 83, true);
  fall("B-LN-03", "los_010", 2, LN_STATUS.RE_OFFEN, 15470, 0, false);
  fall("B-LN-04", "los_010", 3, LN_STATUS.RE_FEHLT, 2975, null, false);
  fall("B-LN-05", "los_010", 4, LN_STATUS.LN_FEHLT, 476, null, false);
  fall("B-LN-06", "los_011", 0, LN_STATUS.BEZAHLT, 113645, 0, false);
  fall("B-LN-07", "los_011", 1, LN_STATUS.DOPPELT, 1190, 0, false);   // RE-2026-020 aussi dans Los 012 : E1, sur tous les Lose
  fall("B-LN-08", "los_011", 2, LN_STATUS.DOPPELT, 2380, 0, false);   // LN-Nr. 011-3 deux fois dans le Los : les DEUX
  fall("B-LN-09", "los_011", 3, LN_STATUS.DOPPELT, 2856, 0, false);
  fall("B-LN-10", "los_012", 0, LN_STATUS.RE_OFFEN, 10710, 0, false);
  fall("B-LN-11", "los_012", 1, LN_STATUS.DOPPELT, 2380, 0, false);
  fall("B-LN-12", "los_012", 2, LN_STATUS.RE_FEHLT, 595, null, false); // RE-Nr. présente, brutto 0
  fall("B-LN-13", "los_012", 3, LN_STATUS.RE_OFFEN, 238, 0, false);
  fall("B-LN-14", "los_013", 0, LN_STATUS.BEZAHLT, 70805, 0, false);
  fall("B-LN-15", "los_013", 1, LN_STATUS.BEZAHLT, 52360, 1, false);  // B-GR-07 : exactement 1,00 € → non signalé
  it("une ligne entièrement vide : statut vide, aucun montant (règle 1)", () => {
    const p = projekt({ ...LOS, "010": { ...LOS["010"], abrufe: [...LOS["010"].abrufe, { ln: "", datum: "", rechnungNr: "", rechnungBrutto: "", bezahltAm: "", mengen: {} }] } });
    const x = lnStatusProjekt(p, PARAM).get("los_010")[5];
    expect(x.status).toBe(LN_STATUS.LEER); expect(x.wertBrutto).toBe(null);
  });
  it("E1 : le doublon de Rechnungs-Nr. se cherche sur TOUS les Lose ; sans le Los 012, 011-2 redevient Bezahlt", () => {
    const p = { lose: [LOS["010"], LOS["011"], LOS["013"]] };
    expect(lnStatusProjekt(p, PARAM).get("los_011")[1].status).toBe(LN_STATUS.BEZAHLT);
  });
  it("casse et espaces : « re-2026-020 » et « RE-2026-020 » sont le même numéro (COUNTIF)", () => {
    const p = projekt({ ...LOS, "012": { ...LOS["012"], abrufe: [LOS["012"].abrufe[0], { ...LOS["012"].abrufe[1], rechnungNr: " re-2026-020 " }] } });
    expect(lnStatusProjekt(p, PARAM).get("los_012")[1].status).toBe(LN_STATUS.DOPPELT);
  });
  it("une date de paiement invalide n'est pas une date : RE offen", () => {
    const p = { lose: [{ ...LOS["010"], abrufe: [{ ...LOS["010"].abrufe[0], bezahltAm: "2026-02-30" }] }] };
    expect(lnStatusProjekt(p, PARAM).get("los_010")[0].status).toBe(LN_STATUS.RE_OFFEN);
  });
});
