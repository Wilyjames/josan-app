//  JOSAN-V2-R08 — le retour en arriere du plan disait « repris » sans rien
//  reprendre.
//
//  Meme defaut qu'a l'aller (R07) : le mutateur de `planZuruecknehmen`
//  reverifie que la cellule porte encore ce que Josan y a ecrit, et sortait en
//  silence sinon. La porte continuait : trace `schicht_entfernt`, cloche
//  « Aus Schicht entfernt », extinction de la cloche de l'aller, et `ok:true`.
//  La personne apprenait qu'elle n'etait plus planifiee alors qu'elle l'etait
//  toujours.
import { describe, it, expect } from "vitest";
import { planZuruecknehmenTuer, PLAN_ZURUECK_REFUS } from "../../../lib/assistent/planZurueck.js";

const zelle = (o = {}) => ({ funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = (gemeldet, maId) => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    titles: ["Kandel", "Kandel", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Infrago", status: "" })),
    pers: [{ perDay: Array(7).fill(null).map((_, i) => (i === 1 ? zelle({ gemeldet, maId }) : zelle())) }],
    mat: [],
  }],
});

const ERGEBNIS = {
  geschrieben: { woche: "2026-KW41", block: 0, zeile: 0, tag: 1 },
  patch: { gemeldet: "Alain Nguemnang", maId: "m1" },
  vorherFelder: { gemeldet: "", maId: "" },
  person: "Alain Nguemnang", maId: "m1", baustelle: "Kandel",
};

//  `gestohlen` : entre l'apercu et le oui, quelqu'un a change la ligne a la
//  main. La cellule ne porte plus ce que Josan y avait ecrit.
const welt = ({ gestohlen = false } = {}) => {
  const w = woche("Alain Nguemnang", "m1");
  const spuren = { log: [], sende: [] };
  return {
    w, spuren,
    host: {
      bestaetigt: async () => true,   // AUDIT-2 S4 : il avait confirmé, le second message lui est dû
      weeks: () => [w],
      updateWeek: (i, mut) => {
        if (gestohlen) { w.blocks[0].pers[0].perDay[1].gemeldet = "Malik Sow"; w.blocks[0].pers[0].perDay[1].maId = "m2"; }
        mut(w);
      },
      logEreignis: async (e) => { spuren.log.push(e); },
      sende: async (n) => { spuren.sende.push(n); },
    },
  };
};

describe("JOSAN-V2-R08 — une cellule changee depuis est un refus, pas un oui", () => {
  it("la cellule intacte se reprend, et la porte le dit", async () => {
    const { w, spuren, host } = welt();
    const r = await planZuruecknehmenTuer(host)({ von: "chef", ergebnis: ERGEBNIS });
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
    expect(spuren.log.length).toBe(1);
    expect(spuren.sende.length).toBe(1);
  });

  it("la cellule changee entre-temps : refus nomme, aucune trace, aucune cloche", async () => {
    const { w, spuren, host } = welt({ gestohlen: true });
    await expect(planZuruecknehmenTuer(host)({ von: "chef", ergebnis: ERGEBNIS }))
      .rejects.toMatchObject({ code: PLAN_ZURUECK_REFUS.geaendert.code });
    //  Rien n'a ete efface : la ligne de Malik Sow est intacte.
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("Malik Sow");
    expect(spuren.log).toEqual([]);
    expect(spuren.sende).toEqual([]);
  });
});
