// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE einsatzsteuerung — F2.
//
//  LE BOUTON « PLAN AN ALLE SENDEN (1) » RESTAIT SANS EFFET ET SANS UN MOT.
//  La ligne du Planungsassistent compte ses destinataires avec
//  `planSendenLage` (qui ne connaît ni les absences accordées ni les refus) ;
//  l'envoi, lui, les retire (AUD-D05-G2-008). Un homme planifié mais couvert
//  par une AU bestätigt restait donc compté — « 1 / 2 haben den Plan noch
//  nicht erhalten », bouton « (1) » — et le clic rendait `false` sans boîte,
//  sans toast : un bouton mort, à chaque clic, tant que la case restait.
//  Le geste DIT maintenant pourquoi rien ne part, et pour qui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planAnAlleSenden, planSendenLage } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const WEEK = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
const EINS = [
  { id: "09.11-15.11.26_0_2_0", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 2, pi: 0, baustelle: "B1", weekTag: WEEK.tag },
  { id: "09.11-15.11.26_0_2_1", name: "Bernd Beispiel", maId: "ma-bernd", block: 0, tag: 2, pi: 1, baustelle: "B1", weekTag: WEEK.tag },
];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }] };
//  Bernd a déjà reçu son plan ; Anna non — mais sa Schicht est refusée/couverte.
const WA = { [wKey(WEEK.tag, "Bernd Beispiel")]: "2026-11-08T08:00:00.000Z" };

describe("Plan senden — le bouton ne reste plus muet quand tous les restants sont absents ou ont refusé", () => {
  it("l'écran compte Anna (1), l'envoi la retire : le geste le DIT, avec son nom", async () => {
    expect(planSendenLage({ week: WEEK, waState: WA, stammdaten: STAMM, eins: EINS }).zuSenden).toEqual(["Anna Muster"]);
    const toasts = []; let gefragt = 0; const msgs = [];
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
      nurNeue: true, waState: WA, antraege: [], freigaben: null,
      statusMap: new Map([[EINS[0].id, { st: "abgelehnt" }]]),
      setMsgs: (f) => { msgs.push(...f([])); }, setWaState: () => {}, toast: (t, art) => toasts.push({ t, art }),
      bestaetigen: async () => { gefragt += 1; return true; }, meldeAlle: async (l) => l, kopieSchreiben: async () => null });
    expect(r, "rien n'est parti").toBe(false);
    expect(gefragt, "aucune boîte pour zéro destinataire").toBe(0);
    expect(msgs).toHaveLength(0);
    expect(toasts, "le clic dit pourquoi rien ne part").toHaveLength(1);
    expect(toasts[0].t).toContain("Anna Muster");
    expect(toasts[0].t).not.toContain("Bernd Beispiel");
  });

  it("quand il n'y a vraiment personne à servir, le geste reste silencieux comme avant", async () => {
    const toasts = [];
    const alle = { ...WA, [wKey(WEEK.tag, "Anna Muster")]: "2026-11-08T08:00:00.000Z" };
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
      nurNeue: true, waState: alle, antraege: [], freigaben: null, statusMap: null,
      setMsgs: () => {}, setWaState: () => {}, toast: (t) => toasts.push(t),
      bestaetigen: async () => true, meldeAlle: async (l) => l, kopieSchreiben: async () => null });
    expect(r).toBe(false);
    expect(toasts).toHaveLength(0);
  });
});
