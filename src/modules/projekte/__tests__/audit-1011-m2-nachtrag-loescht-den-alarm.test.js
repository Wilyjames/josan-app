// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M2 — un Nachtrag LV accordé n'éteignait jamais l'alarme 25 % : la Menge-NT
//  ne venait que de l'import xlsx. Désormais la Menge des positions d'un Nachtrag `genehmigt`/`abgerechnet`
//  (ref lv:<losId>) compte dans le Soll ; contre la colonne « Menge - NT » de l'import on garde la plus grande
//  (pas de double compte quand le client reprend le Nachtrag dans son fichier). Les trois lecteurs (LV, cockpit,
//  Wächter) lisent les Nachträge. ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { losStand, lvAlarme } from "../lvLose.js";
import { lvCockpitLesen, lvCockpitStand } from "../lvCockpit.js";
import { NACHTRAG_KEY, PROJEKTE_KEY } from "../logic.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => setDemo(false));

const LOS = { id: "los_P-AUD-1", projektNr: "P-AUD-1", titel: "Los 1",
  positionen: [{ nr: "1.1", kurztext: "[h] Einsatz", preis: 40, mengeLV: 100, mengeNT: 0 }],
  abrufe: [{ ln: "LN 9", rechnungNr: "26020", mengen: { "1.1": 80 } }], rechnungsSchluessel: [] };
const CTX = { reg: [{ nr: "26020", anr: "P-AUD-1", netto: 3200, status: "offen" }], zuordnung: { k: { nr: "26020", bestaetigt: true } } };
const NT = (status, menge = 7) => ({ id: "n1", nr: "N-001", projektId: "P1", ref: "lv:los_P-AUD-1", status, betrag: menge * 40,
  positionen: [{ nr: "1.1", menge, preis: 40, einheit: "h" }] });

describe("audit 10.11 ln M2 — le Nachtrag accordé range l'alarme", () => {
  it("sans Nachtrag : 1.1 Soll 100, Rest 20, alarme", () => {
    const s = losStand(LOS, CTX);
    expect(s.positionen[0]).toMatchObject({ soll: 100, rest: 20, stufe: "nachtrag" });
    expect(s.alarm).toBe(true);
  });
  it("Nachtrag eingereicht : rien ne change ; genehmigt : Soll 107, l'alarme tombe ; abgerechnet aussi", () => {
    expect(losStand(LOS, { ...CTX, nachtraege: [NT("eingereicht")] }).alarm).toBe(true);
    const g = losStand(LOS, { ...CTX, nachtraege: [NT("genehmigt")] });
    expect(g.positionen[0]).toMatchObject({ mengeNT: 7, soll: 107, rest: 27, stufe: "ok" });
    expect(g.alarm).toBe(false);
    expect(losStand(LOS, { ...CTX, nachtraege: [NT("abgerechnet")] }).alarm).toBe(false);
    // un Nachtrag d'un AUTRE Los ne compte pas
    expect(losStand(LOS, { ...CTX, nachtraege: [{ ...NT("genehmigt"), ref: "lv:los_ANDERS" }] }).alarm).toBe(true);
  });
  it("import et app : la plus grande Menge-NT, jamais la somme", () => {
    const mitImport = { ...LOS, positionen: [{ ...LOS.positionen[0], mengeNT: 7 }] };
    expect(losStand(mitImport, { ...CTX, nachtraege: [NT("genehmigt")] }).positionen[0].soll).toBe(107);
    expect(losStand(mitImport, { ...CTX, nachtraege: [NT("genehmigt", 20)] }).positionen[0].soll).toBe(120);
  });
  it("la cloche LV (lvAlarme) se range une fois le Nachtrag genehmigt", () => {
    const P = [{ id: "P1", titel: "P-AUD-1", lose: [LOS] }];
    expect(lvAlarme(P, CTX).soll.length).toBeGreaterThan(0);
    expect(lvAlarme(P, { ...CTX, nachtraege: [NT("genehmigt")] }).soll.filter((id) => id.includes("los_P-AUD-1") || id.includes("P-AUD-1"))).toEqual([]);
  });
  it("les lecteurs lisent les Nachträge : cockpit (lecture + calcul), LV, Wächter", async () => {
    await sSet(PROJEKTE_KEY, [{ id: "P1", titel: "P-AUD-1", lose: [LOS] }]);
    await sSet("state:rechnreg", { rows: CTX.reg });
    await sSet("state:rechnungzuordnung", CTX.zuordnung);
    await sSet(NACHTRAG_KEY, [NT("genehmigt")]);
    const d = await lvCockpitLesen();
    expect(d.nachtraege).toHaveLength(1);
    expect(lvCockpitStand(d).alarmLose).toBe(0);
    const panel = readFileSync(new URL("../components/LvLosePanel.jsx", import.meta.url), "utf8");
    expect(panel).toMatch(/sGet\(NACHTRAG_KEY, \[\]\)/);
    const w = readFileSync(new URL("../components/LvWaechter.jsx", import.meta.url), "utf8");
    expect(w).toMatch(/nachtraege: q\.data\.nachtraege/);
  });
});
