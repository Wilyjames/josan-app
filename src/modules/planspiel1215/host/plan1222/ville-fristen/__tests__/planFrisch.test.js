import { describe, it, expect } from "vitest";
import { planFrisch } from "../planFrisch.js";
import { handPlan, handAusfuehren } from "../../hand/index.js";
import { falscheWelt, AKTIONEN as A } from "../../hand/__tests__/_falsch.js";

const W = (zeit, name = "Anton Beispiel") => ({ tag: "KW52", blocks: [{ titles: ["Halle"], days: [{ uhrzeit: zeit }], pers: [{ perDay: [{ gemeldet: name }] }] }] });
/** Une fenêtre en retard sur le serveur ; `tippt` : les réponses successives de la file de l'app (la dernière reste). */
function welt({ lokal = W("07:00-15:00"), server = W("09:00-17:00"), tippt = [false], stumm = false } = {}) {
  const f = { weeks: [lokal], rufe: 0, updateWeek(tag, mut) { f.rufe += 1; if (stumm) return; const x = structuredClone(f.weeks[0]); mut(x); f.weeks = [x]; } };
  return { f, server, p: { fenster: () => f, woche: async () => server, warten: async () => {}, tippt: async () => (tippt.length > 1 ? tippt.shift() : tippt[0]) } };
}
const w = { weekTag: "KW52" };

describe("ville-fristen · la fenêtre au jour du serveur avant d'écrire le plan (AU-8.2)", () => {
  it("un collègue a changé l'horaire : la fenêtre le reçoit avant le geste, sans partager l'objet lu", async () => {
    const x = welt(); await planFrisch("plan.ersatz", w, x.p);
    expect(x.f.weeks[0].blocks[0].days[0].uhrzeit).toBe("09:00-17:00"); expect(x.f.weeks[0].blocks).not.toBe(x.server.blocks); expect(x.f.rufe).toBe(1);
  });
  it("rien de neuf, un autre geste, ou une semaine pas chargée : rien n'est posé", async () => {
    const a = welt({ server: W("07:00-15:00") }); await planFrisch("plan.besetzen", w, a.p); expect(a.f.rufe).toBe(0);
    const b = welt(); await planFrisch("plan.senden", w, b.p); await planFrisch("plan.ersatz", { weekTag: "KW53" }, b.p); expect(b.f.rufe).toBe(0);
  });
  it("une saisie part encore : on attend ; elle ne part jamais : refus, et rien n'est recouvert", async () => {
    const a = welt({ tippt: [true, true, false] }); await planFrisch("plan.ersatz", w, a.p); expect(a.f.rufe).toBe(1);
    const b = welt({ tippt: [true] }); await expect(planFrisch("plan.ersatz", w, b.p)).rejects.toThrow("gerade noch etwas gespeichert"); expect(b.f.rufe).toBe(0); expect(b.f.weeks[0].blocks[0].days[0].uhrzeit).toBe("07:00-15:00");
  });
  it("une saisie commencée pendant la relecture : refus aussi", async () => { const x = welt({ tippt: [false, true] }); await expect(planFrisch("plan.ersatz", w, x.p)).rejects.toThrow("gespeichert"); expect(x.f.rufe).toBe(0); });
  it("la fenêtre ne répond pas : refus, rien n'est écrit", async () => { const x = welt({ stumm: true }); await expect(planFrisch("plan.ersatz", w, x.p)).rejects.toThrow("nicht der letzte Stand"); });
  it("dans la main : la fenêtre est remise au jour avant l'Ersatz, que la clé ville_fristen soit AN ou AUS (décision du 23.12)", async () => {
    const lauf = async (accord) => {
      const x = falscheWelt(), alt = { ...x.fenster.week, blocks: [{ alt: 1 }] }; x.fenster.weeks = [alt];
      x.fenster.updateWeek = (t, f) => { x.ruf.push(["updateWeek", t]); const n = { ...x.fenster.weeks[0] }; f(n); x.fenster.weeks = [n]; };
      const plan = await handPlan([A.ersatz], { porten: x.p, accord }), e = await handAusfuehren(plan, { ja: true, porten: x.p, accord }); expect(e.stand).toBe("ganz"); return x.namen();
    };
    for (const accord of [true, false]) {
      const r = await lauf(accord); expect(r.indexOf("updateWeek"), String(accord)).toBeGreaterThanOrEqual(0);
      expect(r.indexOf("updateWeek"), String(accord)).toBeLessThan(r.indexOf("schrittAusfuehren"));
    }
  });
});
