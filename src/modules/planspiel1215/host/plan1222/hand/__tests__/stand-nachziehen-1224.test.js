// Après « Ersatz einsetzen », la semaine ouverte porte l'heure du changement : « Plan senden » voit tout de suite qui doit recevoir le plan. Noms inventés.
import { it, expect } from "vitest";
import { wocheNachziehen } from "../handgriffe/plan.js";
import { ersatzZelleUebernehmen, planLage } from "../../../../../../lib/ketten/planErsatz.js";
const woche = (name, am) => ({ tag: "KW52", blocks: [{ days: [{ sid: "s0", ...(am ? { stand: { am, von: "Büro" } } : {}) }], pers: [{ perDay: [{ funktion: "150", gemeldet: "Anton Beispiel", ...(name ? { abgerechnet: name, abMaId: "m2" } : {}) }] }] }] });
const los = async (da, neu) => { const f = { weeks: [da], updateWeek: (t, mut) => mut(da) }; await wocheNachziehen({ plan: async () => ({ uebernehmen: ersatzZelleUebernehmen, lage: planLage }), fenster: () => f, warten: async () => {} }, f, { weekTag: "KW52", block: 0, tag: 0, pi: 0 }, { woche: neu, ergebnis: { nachher: { abgerechnet: "Berta Muster", abMaId: "m2" } } }, "Berta Muster"); return da.blocks[0]; };
it("la case et l'heure du changement arrivent ensemble ; une heure plus récente sur l'appareil reste", async () => {
  const a = await los(woche("", "2030-01-01T08:00:00.000Z"), woche("Berta Muster", "2030-01-02T08:00:00.000Z")); expect(a.pers[0].perDay[0].abgerechnet).toBe("Berta Muster"); expect(a.days[0].stand.am).toBe("2030-01-02T08:00:00.000Z");
  const b = await los(woche("", "2030-01-03T08:00:00.000Z"), woche("Berta Muster", "2030-01-02T08:00:00.000Z")); expect(b.days[0].stand.am).toBe("2030-01-03T08:00:00.000Z");
});
it("une autre Schicht à cette place : ni case ni heure", async () => { const neu = woche("Berta Muster", "2030-01-02T08:00:00.000Z"); neu.blocks[0].days[0].sid = "anders"; const c = await los(woche(""), neu); expect(c.days[0].stand).toBeUndefined(); });
