// ============================================================
//  TRAIN 41 · P3 P40, part ln — F-PLAN-08 (audit plan 11.11) : quand le plan
//  refuse l'écriture, la Zuordnung de Rechnung revient à son état d'AVANT tel
//  quel (Zeitraum, auteur), au lieu d'un nouveau `bestaetigen` qui le perdait.
//  Reprise de m2/fix-plan-1111 d438e14fbe (banc d'origine :
//  audit-plan-1111/rechnung-zuordnung-rueckweg.rouge).
//   ① AN : l'état d'avant revient intact (rouge sans le patch) ;
//   ② AN : sans état d'avant, la clé part ;
//   ③ AUS (défaut) : le retour d'hier — ré-bestaetigen, le Zeitraum se perd.
//  Données inventées. Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { rechnungZuordnenMitPlan } from "../../modules/ln/rechnungInsPlan.js";
import { lnRechnungRueckwegSetzen } from "../../modules/ln/rechnungRepository.js";

const KEY = "state:rechnungzuordnung";
const k = "02.11-08.11|3";
const VORHER = { nr: "R1", betrag: 100, bestaetigt: true, manuell: false, von: "A (fiktiv)", ts: "2026-11-02T10:00:00.000Z",
  zeitraum: true, zr_von: "2026-11-01", zr_bis: "2026-11-30" };
const zuordnen = () => rechnungZuordnenMitPlan({ e: { key: k, bi: 3, title: "Bst Fiktiv", tage: [0] }, nr: "R2", betrag: 200, akteur: "B (fiktiv)" });

describe("P3 P40 (part ln) · retour arrière de la Zuordnung quand le plan refuse", () => {
  beforeEach(() => { for (const x of Object.keys(MEM)) delete MEM[x]; setDemo(true); });
  afterEach(() => { setDemo(false); lnRechnungRueckwegSetzen(null); });

  it("① AN : l'état d'avant revient intact (Zeitraum, auteur)", async () => {
    lnRechnungRueckwegSetzen(true);
    await sSet(KEY, { [k]: VORHER });
    await expect(zuordnen()).rejects.toThrow();   // la semaine n'existe pas : le plan refuse
    expect((await sGet(KEY, {}))[k]).toEqual(VORHER);
  });
  it("② AN : sans état d'avant, la clé part", async () => {
    lnRechnungRueckwegSetzen(true);
    await sSet(KEY, {});
    await expect(zuordnen()).rejects.toThrow();
    expect((await sGet(KEY, {}))[k]).toBeUndefined();
  });
  it("③ AUS (défaut) : le retour d'hier, ré-bestaetigen sans le Zeitraum d'avant", async () => {
    lnRechnungRueckwegSetzen(false);
    await sSet(KEY, { [k]: VORHER });
    await expect(zuordnen()).rejects.toThrow();
    const nachher = (await sGet(KEY, {}))[k];
    expect(nachher).toMatchObject({ nr: "R1", betrag: 100 });
    expect(nachher.zr_von).toBeUndefined();
  });
});
