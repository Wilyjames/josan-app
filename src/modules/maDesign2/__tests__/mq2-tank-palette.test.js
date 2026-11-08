// ============================================================
//  08.11 · MA-DESIGN-2b (A 08:10Z) — le Tankbeleg du monde palette (heute-vor.png / heute-frei.png).
//   ① le fragment passe par l'assembleur et paletteVersen jusqu'au magasin `state:fuelreq` ;
//   ② la logique de PROD (tankUebersicht) en tire « Tankbeleg seit einer Woche offen » · 2 Belege manquants ·
//     7 jours · dringend — le dimanche 08.11 08:00 ET le lundi 09.11 06:30 ;
//   ③ mutant : versé le Mo. 02.11 (le jour du commentaire) → 6 jours le dimanche, la ligne n'est plus celle
//     de l'image (« Tankbeleg fehlt noch », pas dringend) — le banc l'attrape ;
//   ④ contre-test : hors monde palette, rien n'est versé (aucune donnée d'exemple en prod).
// ============================================================
import { describe, it, expect } from "vitest";
import { versenPlan } from "../paletteVersen.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as tank from "../seedPalette.tank.js";
import { tankUebersicht } from "../../kraftstoff/tankHeld.js";

const SO = new Date("2026-11-08T07:00:00.000Z");   // So. 08.11, 08:00 Berlin (heute-frei)
const MO = new Date("2026-11-09T05:30:00.000Z");   // Mo. 09.11, 06:30 Berlin (heute-vor)

/** Comme repository.uebersicht : la transaction rattachée à sa demande, aucun Beleg. */
const anfragenVon = (fr) => fr.anfragen.map((a) => ({ ...a, transaktion: fr.transaktionen.find((t) => t.anfrageId === a.id) || null, beleg: null }));

describe("MA-DESIGN-2b · Tankbeleg du monde palette", () => {
  it("① assembleur → demoStates.fuelreq → state:fuelreq", () => {
    const welt = paletteWelt({ stammdaten: {} }, { "../maDesign2/seedPalette.tank.js": tank });
    expect(welt.demoStates.fuelreq.anfragen.map((a) => a.nummer)).toEqual(["KA-118", "KA-121"]);
    const plan = versenPlan(welt);
    const e = plan.find(([k]) => k === "state:fuelreq");
    expect(e).toBeTruthy();
    expect(e[1](null)).toEqual(tank.tankPalette().fuelreq);
  });
  it("② prod : « seit einer Woche », 2 manquants, 7 jours, dringend — dimanche et lundi", () => {
    for (const jetzt of [SO, MO]) {
      const u = tankUebersicht({ anfragen: anfragenVon(tank.tankPalette().fuelreq), jetzt });
      expect(u.fehlt).toHaveLength(2);
      expect(u.fehlt[0].anfrage.nummer).toBe("KA-118");
      expect(u.fehlt[0].anfrage.transaktion.betrag).toBe(68.4);
      expect(u.fehlt[0].tage).toBe(7);
      expect(u.fehlt[0].stufe).toMatchObject({ titel: "Tankbeleg seit einer Woche offen", dringend: true });
    }
  });
  it("③ mutant : versé le lundi 02.11 → 6 jours le dimanche, la ligne de l'image disparaît", () => {
    const fr = tank.tankPalette().fuelreq;
    const m = { ...fr, transaktionen: fr.transaktionen.map((t) => t.id === "pal-tx-118" ? { ...t, gesendetAm: "2026-11-02T06:45:00.000Z" } : t) };
    const u = tankUebersicht({ anfragen: anfragenVon(m), jetzt: SO });
    expect(u.fehlt[0].tage).toBe(6);
    expect(u.fehlt[0].stufe.titel).not.toBe("Tankbeleg seit einer Woche offen");
    expect(u.fehlt[0].stufe.dringend).toBe(false);
  });
  it("④ contre-test : hors monde palette, aucun versement", () => {
    expect(versenPlan({ demoStates: tank.tankPalette() })).toEqual([]);
  });
});
