// ============================================================
//  11.11.2026 · REVUE PROJEKTE — PJ2 (signalé par l'audit phasec).
//  Le registre des Baustellen se rebâtissait sur TOUT le plan à chaque appel
//  (phasec/gruppe.js à chaque recherche). Même plan → même registre, sans
//  recalcul ; un plan changé (nouveau tableau, semaine ajoutée ou remplacée)
//  → registre neuf et juste. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenRegister } from "../logic.js";

function woche(tag, monday, titel, anr) {
  const b = emptyBlock();
  b.titles[0] = titel; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "PJ2-Kunde (erfunden)", anr };
  b.pers = [{ perDay: [{ gemeldet: "PJ2-Muster", funktion: "150 SA" }, {}, {}, {}, {}, {}, {}] }];
  return { tag, monday, blocks: [b] };
}
const namen = (reg) => reg.flatMap((g) => g.eintraege.flatMap((e) => e.namen || [])).sort();

describe("PJ2 — le registre se retient tant que le plan est le même", () => {
  const w1 = woche("05.10-11.10.26", "2026-10-04T22:00:00.000Z", "PJ2-Nord", "A-7001");
  const w2 = woche("12.10-18.10.26", "2026-10-11T22:00:00.000Z", "PJ2-Süd", "A-7002");
  it("même tableau : le MÊME registre (rien n'est recalculé)", () => {
    const weeks = [w1];
    const a = baustellenRegister({ weeks });
    expect(baustellenRegister({ weeks })).toBe(a);
    expect(namen(a)).toEqual(["PJ2-Nord"]);
  });
  it("nouveau tableau (comme App.jsx après une saisie) : registre neuf et juste", () => {
    const a = baustellenRegister({ weeks: [w1] });
    const b = baustellenRegister({ weeks: [w1, w2] });
    expect(b).not.toBe(a);
    expect(namen(b)).toEqual(["PJ2-Nord", "PJ2-Süd"]);
  });
  it("tableau allongé EN PLACE ou semaine remplacée : recalculé quand même", () => {
    const weeks = [w1];
    const a = baustellenRegister({ weeks });
    weeks.push(w2);
    expect(namen(baustellenRegister({ weeks }))).toEqual(["PJ2-Nord", "PJ2-Süd"]);
    weeks[1] = woche("12.10-18.10.26", "2026-10-11T22:00:00.000Z", "PJ2-West", "A-7003");
    expect(namen(baustellenRegister({ weeks }))).toEqual(["PJ2-Nord", "PJ2-West"]);
    expect(a).not.toBe(baustellenRegister({ weeks }));
  });
  it("sans plan : liste vide, comme avant", () => {
    expect(baustellenRegister({})).toEqual([]);
    expect(baustellenRegister({ weeks: null })).toEqual([]);
  });
});
