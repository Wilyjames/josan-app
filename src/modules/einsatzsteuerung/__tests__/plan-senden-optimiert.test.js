// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « le bouton Plan senden … ça doit être
//  optimisé ». Trois défauts lus dans le fabricant (planSenden.js) :
//
//  ① LA CLOCHE SONNAIT CHEZ TOUT LE MONDE. En « nurNeue » (le bouton du
//    Planungsassistent), la Mitteilung ne partait qu'aux nouveaux — mais
//    `zuweisungAvise(einsaetze)` sonnait chez CHAQUE homme planifié. Celui
//    qui avait déjà reçu son plan était donc redérangé à chaque clic : ce
//    que l'ordre du 24.10 interdit (« ça ne doit plus envoyer à ce
//    mitarbeiter-là »).
//  ② UNE ÉCRITURE PAR HOMME. Chaque avis passait par `sende`, qui relit et
//    réécrit TOUTE la liste `state:notifv2` — quarante hommes, quarante
//    allers-retours en série avant le toast. La porte de lot `sendeAlle`
//    existe (une seule photo de la liste) : on la prend.
//  ③ LE DOUBLE CLIC ENVOYAIT DEUX FOIS. Rien ne retenait un second clic
//    pendant que le premier attendait le réseau.
//  Et le toast arrive dès que les Mitteilungen sont posées, sans attendre
//  les cloches.
// ============================================================
import { describe, it, expect } from "vitest";
import { planAnAlleSenden } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [] };
const EINS = [
  { name: "Anna Muster", maId: "ma-anna", block: 0, tag: 0, baustelle: "B1", weekTag: WEEK.tag },
  { name: "Bernd Beispiel", maId: "ma-bernd", block: 0, tag: 1, baustelle: "B1", weekTag: WEEK.tag },
  { name: "Carla Probe", maId: "ma-carla", block: 0, tag: 2, baustelle: "B2", weekTag: WEEK.tag },
];
const STAMM = { mitarbeiter: [
  { id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" },
  { id: "ma-carla", name: "Carla Probe" },
] };
const basis = (o = {}) => ({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
  setMsgs: () => {}, setWaState: () => {}, toast: () => {}, bestaetigen: async () => true, ...o });
const anna = { [wKey(WEEK.tag, "Anna Muster")]: "2026-10-25T08:00:00.000Z" };

describe("Plan senden — optimisé", () => {
  it("① en nurNeue, la cloche ne sonne QUE chez ceux qui reçoivent la Mitteilung", async () => {
    const lots = [];
    const r = await planAnAlleSenden(basis({ nurNeue: true, waState: anna,
      meldeAlle: async (l) => { lots.push(l); return l; } }));
    expect(r).toBe(true);
    const an = lots.flat().map((n) => n.empfaenger_id || n.empfaengerId || n.maId || n.user_id || JSON.stringify(n));
    expect(an.some((x) => String(x).includes("ma-anna")), "Anna a déjà son plan : pas de cloche").toBe(false);
    expect(lots.flat()).toHaveLength(2);
  });

  it("② toutes les cloches partent en UN lot", async () => {
    const lots = [];
    await planAnAlleSenden(basis({ meldeAlle: async (l) => { lots.push(l); return l; } }));
    expect(lots).toHaveLength(1);
    expect(lots[0]).toHaveLength(3);
  });

  it("③ un second clic pendant l'envoi ne renvoie rien", async () => {
    let freigeben; const warte = new Promise((r) => { freigeben = r; });
    let gefragt = 0;
    const o = basis({ bestaetigen: async () => { gefragt += 1; await warte; return true; },
      meldeAlle: async (l) => l });
    const erst = planAnAlleSenden(o);
    const zweit = await planAnAlleSenden(o);
    expect(zweit).toBe(false);
    freigeben();
    expect(await erst).toBe(true);
    expect(gefragt).toBe(1);
    // et une fois le premier terminé, la semaine se renvoie normalement
    expect(await planAnAlleSenden(basis({ meldeAlle: async (l) => l }))).toBe(true);
  });

  it("le toast dit l'envoi sans attendre les cloches", async () => {
    let toastVorGlocke = false, glockeFertig = false;
    let freigeben; const warte = new Promise((r) => { freigeben = r; });
    const p = planAnAlleSenden(basis({
      toast: () => { if (!glockeFertig) toastVorGlocke = true; },
      meldeAlle: async (l) => { await warte; glockeFertig = true; return l; } }));
    await new Promise((r) => setTimeout(r, 0));
    expect(toastVorGlocke).toBe(true);
    freigeben(); await p;
  });
});
