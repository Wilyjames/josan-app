// PLAN 1222 · HAND — « Rückgängig » : la phrase compte tous les pas revenus ; un lit n'est rendu que si la Schicht l'est (AU-8.2, AU-8.6).
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren, handZurueck } from "../index.js";
import { falscheWelt, ZELLE } from "./_falsch.js";

const ORT = { ...ZELLE, tag: 2 };   // mercredi 23.12.2026
const SCHICHT = { id: "s", art: "plan.besetzen", werte: { ...ORT, name: "Berta Muster", maId: "m2", statt: "Anton Beispiel" } };
const BETT = { id: "b", art: "unterkunft.belegen", werte: { unterkunftId: "u1", maId: "m2", name: "Berta Muster", von: "2026-12-23", bis: "2026-12-23" } };
const AUFGABE = { id: "t", art: "aufgabe.zuweisen", werte: { besitzerRolle: "fuhrpark", titel: "Fahrzeug klären", deadline: "2026-12-24" } };
const SENDEN = { id: "p", art: "plan.senden", werte: { weekTag: "KW52" } };
const los = async (aktionen) => { const w = falscheWelt(), plan = await handPlan(aktionen, { porten: w.p }); return { w, erg: await handAusfuehren(plan, { ja: true, porten: w.p }) }; };
const stand = (e) => Object.fromEntries(e.schritte.map((s) => [s.aktion.id, s.stand]));

describe("hand · Rückgängig", () => {
  it("un pas après l'autre : la phrase compte ce qui est revenu en tout, pas seulement le dernier clic", async () => {
    const { w, erg } = await los([SCHICHT, SENDEN, AUFGABE]); expect(erg.stand).toBe("ganz");
    const e1 = await handZurueck(erg, { nur: ["t"], porten: w.p }); expect(e1.satz).toContain("1 zurück, 2 bleiben");
    const e2 = await handZurueck(e1, { nur: ["s"], porten: w.p }); expect(e2.satz).toContain("2 zurück, 1 bleibt"); expect(e2.satz).toContain("Bitte den Plan noch einmal senden");
  });
  it("Alles rückgängig : la Schicht d'abord, le lit ensuite ; tout revient", async () => {
    const { w, erg } = await los([SCHICHT, BETT]), ab = w.namen().length, r = await handZurueck(erg, { porten: w.p });
    expect(r.satz).toBe("Alles ist zurückgenommen."); expect(w.namen().slice(ab).at(-1)).toBe("entfernen"); expect(w.welt.zelle.abwesender).toBe("Anton Beispiel");
  });
  it("la Schicht ne revient pas (quelqu'un l'a changée) : le lit reste, et c'est dit avec le jour", async () => {
    const { w, erg } = await los([SCHICHT, BETT]); w.welt.zelle = { ...w.welt.zelle, abwesender: "Carl Probe" };
    const r = await handZurueck(erg, { porten: w.p }); expect(w.namen()).not.toContain("entfernen"); expect(stand(r)).toEqual({ s: "erledigt", b: "erledigt" });
    expect(r.satz).toBe("Rückgängig ging nicht. Das Bett bleibt, solange die Person noch im Plan steht.");
    expect(r.schritte[1].grund).toBe("Das Bett bleibt: Berta Muster steht noch im Plan (23.12.2026). Erst die Schicht zurücknehmen.");
  });
  it("le lit seul, la Schicht encore au plan : il reste ; après la Schicht, il part", async () => {
    const { w, erg } = await los([SCHICHT, BETT]), r = await handZurueck(erg, { nur: ["b"], porten: w.p });
    expect(r.satz).toBe("Noch nichts zurückgenommen. Das Bett bleibt, solange die Person noch im Plan steht."); expect(w.namen()).not.toContain("entfernen");
    const r2 = await handZurueck(await handZurueck(r, { nur: ["s"], porten: w.p }), { nur: ["b"], porten: w.p }); expect(r2.satz).toBe("Alles ist zurückgenommen."); expect(w.namen()).toContain("entfernen");
  });
  it("le lit d'une autre personne, ou d'une autre semaine, ne dépend pas de cette Schicht", async () => {
    for (const werte of [{ maId: "m3", name: "Carl Probe" }, { von: "2027-01-04", bis: "2027-01-05" }]) {
      const { w, erg } = await los([SCHICHT, { ...BETT, werte: { ...BETT.werte, ...werte } }]), r = await handZurueck(erg, { nur: ["b"], porten: w.p }); expect(stand(r).b).toBe("zurueckgenommen"); expect(r.satz).toContain("1 zurück, 1 bleibt");
    }
  });
});
