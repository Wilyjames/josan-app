// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE einsatzsteuerung — F1.
//
//  LA CLOCHE DE « PLAN SENDEN » SE TAISAIT POUR UNE CASE SANS IDENTIFIANT.
//  Une case importée du classeur Excel (lib/dispoImport.js ne pose aucun
//  `maId`) ou une semaine ancienne ne porte que le NOM. `weekEinsaetze` le dit
//  (lib/woche.js) : « le champ vaut "" et l'appelant retombe sur le nom ».
//  `planAnAlleSenden` retombait bien sur le nom pour la Mitteilung
//  (`maByName`) et pour l'heure d'envoi — mais la cloche filtrait sur
//  `e.maId` seul : l'homme recevait sa Mitteilung, sa semaine devenait
//  confirmable, et AUCUNE cloche ne sonnait, sans un mot à l'écran.
//  C'est exactement le cas que l'ordre du 24.10 nomme : « quand il y a un
//  import via Excel ça doit être pareil ».
// ============================================================
import { describe, it, expect } from "vitest";
import { planAnAlleSenden } from "../planSenden.js";

const WEEK = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
const STAMM = { mitarbeiter: [
  { id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" },
] };
const basis = (o = {}) => ({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [],
  setMsgs: () => {}, setWaState: () => {}, toast: () => {}, bestaetigen: async () => true,
  antraege: [], freigaben: null, statusMap: null, kopieSchreiben: async () => null, ...o });

describe("Plan senden — la cloche d'une case sans identifiant (import Excel, semaine ancienne)", () => {
  it("une case qui ne porte que le nom sonne chez l'homme que la Mitteilung atteint", async () => {
    const lots = []; const msgs = [];
    const eins = [
      { id: "w_0_0_0", name: "Anna Muster", maId: "", block: 0, tag: 0, pi: 0, baustelle: "B1", weekTag: WEEK.tag },
      { id: "w_0_1_0", name: "Anna Muster", maId: "", block: 0, tag: 1, pi: 0, baustelle: "B1", weekTag: WEEK.tag },
      { id: "w_0_0_1", name: "Bernd Beispiel", maId: "ma-bernd", block: 0, tag: 0, pi: 1, baustelle: "B1", weekTag: WEEK.tag },
    ];
    const r = await planAnAlleSenden(basis({ eins,
      setMsgs: (fn) => { msgs.push(...fn([])); },
      meldeAlle: async (l) => { lots.push(...l); return l; } }));
    expect(r).toBe(true);
    expect(msgs.map((m) => m.maId).sort()).toEqual(["ma-anna", "ma-bernd"]);
    //  Autant de cloches que de Mitteilungen : une par homme servi.
    expect(lots.map((n) => n.an).sort()).toEqual(["ma:ma-anna", "ma:ma-bernd"]);
    //  Et la cloche d'Anna porte ses DEUX Schichten (A12), pas une seule.
    const anna = lots.find((n) => n.an === "ma:ma-anna");
    expect(anna.ziel.schichten).toHaveLength(2);
  });

  it("une case qui porte un identifiant le garde (aucune réécriture par le nom)", async () => {
    const lots = [];
    const eins = [{ id: "w_0_0_0", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 0, pi: 0, baustelle: "B1", weekTag: WEEK.tag }];
    await planAnAlleSenden(basis({ eins, meldeAlle: async (l) => { lots.push(...l); return l; } }));
    expect(lots.map((n) => n.an)).toEqual(["ma:ma-anna"]);
  });

  it("un nom sans fiche ne sonne nulle part (rien n'est inventé)", async () => {
    const lots = [];
    const eins = [
      { id: "w_0_0_0", name: "Unbekannt Fremd", maId: "", block: 0, tag: 0, pi: 0, baustelle: "B1", weekTag: WEEK.tag },
      { id: "w_0_0_1", name: "Bernd Beispiel", maId: "ma-bernd", block: 0, tag: 0, pi: 1, baustelle: "B1", weekTag: WEEK.tag },
    ];
    await planAnAlleSenden(basis({ eins, meldeAlle: async (l) => { lots.push(...l); return l; } }));
    expect(lots.map((n) => n.an)).toEqual(["ma:ma-bernd"]);
  });
});
