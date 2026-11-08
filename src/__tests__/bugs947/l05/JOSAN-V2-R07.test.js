//  JOSAN-V2-R07 — la porte du plan disait « ecrit » sans avoir ecrit.
//
//  Le mutateur de `planSchreiben` reverifie que la ligne est encore libre : le
//  plan a pu bouger entre l'apercu et le oui. Quand elle ne l'est plus, il
//  sortait SANS RIEN POSER — et la porte continuait comme si de rien n'etait :
//  trace `schicht_zugewiesen`, cloche « Neue Schicht zugewiesen » a la
//  personne, et `ok:true` avec un `geschrieben` qui nommait une cellule
//  qu'elle n'avait pas touchee. La personne recevait un message pour un
//  einsatz qui n'existait pas.
//
//  Un chemin d'erreur se DIT. La porte refuse maintenant avec son motif.
import { describe, it, expect } from "vitest";
import { planSchreibenTuer, PLAN_REFUS } from "../../../lib/assistent/planTuer.js";

const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = () => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    addr: "", rechnr: "", titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [{ perDay: Array(7).fill(null).map(() => zelle({ funktion: "150 SA" })) }],
    mat: [],
  }],
});
const STAMM = { mitarbeiter: [{ id: "m1", name: "Alain Nguemnang" }, { id: "m2", name: "Malik Sow" }] };
const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const ARGS = { was: "plane", person: "Alain Nguemnang", ort: "Kandel", funktion: "SA", zeit: { iso: "2026-10-06" }, von: "chef" };

//  `voll` : quelqu'un a pris la ligne a la main pendant que Josan demandait.
const welt = ({ voll = false } = {}) => {
  const w = woche();
  const spuren = { log: [], sende: [] };
  return {
    w, spuren,
    host: {
      weeks: () => [w], anzeige: () => 0, stammdaten: () => STAMM,
      darf: () => ({ erlaubt: true, gruende: [] }), jetzt: () => JETZT,
      updateWeek: (i, mut) => {
        if (voll) w.blocks[0].pers[0].perDay[1].gemeldet = "Malik Sow";
        mut(w);
      },
      logEreignis: async (e) => { spuren.log.push(e); },
      sende: async (n) => { spuren.sende.push(n); },
    },
  };
};

describe("JOSAN-V2-R07 — une ligne prise entre-temps est un refus, pas un oui", () => {
  it("la ligne libre s'ecrit, et la porte le dit", async () => {
    const { w, spuren, host } = welt();
    const r = await planSchreibenTuer(host)(ARGS);
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Alain Nguemnang");
    expect(spuren.log.length).toBe(1);
    expect(spuren.sende.length).toBe(0);   // AUDIT-2 S1 : planification silencieuse jusqu'à « Plan senden »
  });

  it("la ligne prise entre-temps : refus nomme, aucune trace, aucune cloche", async () => {
    const { spuren, host } = welt({ voll: true });
    await expect(planSchreibenTuer(host)(ARGS)).rejects.toMatchObject({ code: PLAN_REFUS.zeile_belegt.code });
    expect(spuren.log).toEqual([]);
    expect(spuren.sende).toEqual([]);
  });

  it("le refus porte un motif lisible", () => {
    expect(PLAN_REFUS.zeile_belegt.code).toBe("zeile_belegt");
    expect(typeof PLAN_REFUS.zeile_belegt.text).toBe("string");
    expect(PLAN_REFUS.zeile_belegt.text.length).toBeGreaterThan(10);
  });
});
