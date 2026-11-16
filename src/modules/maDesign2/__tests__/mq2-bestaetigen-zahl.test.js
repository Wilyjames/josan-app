// ============================================================
//  08.11 · MA-DESIGN-2c (A, DÉCIDÉ (c)) — « Schichten bestätigen » (Heute) et le bandeau du Plan comptent chacun
//  ce que leur image montre :
//   · Heute : TOUT ce qui attend la réponse du MA (semaine en cours + semaines publiées suivantes) → 5 (heute-nach.png :
//     KW 46 Mi/Fr/Sa + KW 47 Di 17.11 + KW 49 Di 01.12) ;
//   · Plan : la semaine AFFICHÉE → 3 (plan.png, KW 46).
//   ① lageMitarbeiter.bestaetigen compte au-delà des 7 jours ; l'horizon « woche » ne change pas ; heuteBasis le lit ;
//   ② le semis : KW 47 Di. 17.11 reste non confirmée (stundenConf2 la saute) ;
//   ③ le Plan compte ses cartes (la semaine affichée), jamais `all` ;
//   ④ sonde navigateur (scripts/css-mobil/ma-bestaetigen-zahl.mjs, monde palette) : Heute 5, Plan 3 ;
//   ⑤ mutants : Heute limité à la semaine en cours → 2 au lieu de 3 (①) ; Plan qui compte toutes les semaines (③) ;
//     la Schicht de KW 47 de nouveau confirmée (②) → rouge.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

// deux Schichten non confirmées en KW 46 (dans les 7 jours), une en KW 47 au-delà (lun. 23.11 : hors des 7 jours)
const MO46 = new Date(2026, 10, 9).toISOString(); const MO48 = new Date(2026, 10, 23).toISOString();
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()),
  bestaetigungsTorLesen: () => null,
  nextShifts: () => [
    { id: "a", wi: 0, monday: MO46, tag: 2, baustelle: "BS-021", unbestaetigt: true },
    { id: "b", wi: 0, monday: MO46, tag: 4, baustelle: "BS-021", unbestaetigt: true },
    { id: "c", wi: 0, monday: MO46, tag: 0, baustelle: "BS-014" },
    { id: "d", wi: 2, monday: MO48, tag: 1, baustelle: "BS-014", unbestaetigt: true },
  ],
}));
const { lageMitarbeiter } = await import("../../../lib/smart/lageMitarbeiter.js");
const { heuteBasis } = await import("../../ma-design/heuteBasis.js");
const { stundenConf2, KW47_OFFEN, stundenPalette } = await import("../seedPalette.stunden.js");
const { sKey, wKey } = await import("../../bestaetigung/logic.js");
const { weekEinsaetze } = await import("../../../lib/woche.js");

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const WARTEND = 'const wartend = karten.filter((e) => { const b = bstVon(e); return !b.sperre && geplanteSchicht(e) && !abwesend(e) && ["offen", "geaendert", "pendeln"].includes(b.st); }).length;';
const zeile = (lage) => (heuteBasis({ lage }).find((z) => z.id === "bestaetigen") || {}).sub;

describe("MA-DESIGN-2c · Heute compte toutes les semaines publiées, le Plan la semaine affichée", () => {
  const lage = lageMitarbeiter({ data: { weeks: [{}, {}, {}] }, person: { name: "MA-13", maId: "ma-13" }, jetzt: new Date(2026, 10, 9, 7, 30), dossiers: [] });
  it("① lage.bestaetigen va au-delà des 7 jours ; l'horizon « woche » ne bouge pas ; Heute le lit", () => {
    expect(lage.horizonte.find((h) => h.id === "woche").unbestaetigt).toBe(2);
    expect(lage.bestaetigen.unbestaetigt).toBe(3);
    expect(zeile(lage)).toBe("3 offen");
  });
  it("② semis : KW 47 Di. 17.11 attend la réponse de MA-13, le reste de KW 47 est confirmé", () => {
    const w47 = stundenPalette().weeks.find((w) => w.tag === KW47_OFFEN.woche);
    const meine = weekEinsaetze(w47).filter((e) => e.name === "MA-13");
    expect(meine.length).toBe(2);
    const c = stundenConf2()[wKey(w47.tag, "MA-13")].schichten;
    expect(meine.filter((e) => !c[sKey(e)]).map((e) => e.tag)).toEqual([KW47_OFFEN.tag]);
  });
  it("③ le bandeau du Plan compte les cartes de la semaine affichée", () => {
    expect(PLAN).toContain(WARTEND);
  });
  it("④ sonde navigateur : Heute « 5 offen », Plan « 3 Schichten warten »", () => {
    const j = json("ma-bestaetigen-zahl.json");
    expect([j.heuteOffen, j.planWartend, j.rot]).toEqual([5, 3, 0]);
  });
  it("⑤ mutants → rouge", () => {
    // Heute limité à la semaine en cours (sans lage.bestaetigen) : 2, pas 3
    expect(zeile({ ...lage, bestaetigen: undefined })).toBe("2 offen");
    expect(zeile({ ...lage, bestaetigen: undefined })).not.toBe(zeile(lage));
    // le Plan qui compte toutes les semaines
    expect(PLAN.replace(WARTEND, WARTEND.replace("karten.filter(", "all.filter("))).not.toContain(WARTEND);
    // la Schicht de KW 47 de nouveau confirmée
    const w47 = stundenPalette().weeks.find((w) => w.tag === KW47_OFFEN.woche);
    const alle = Object.keys(stundenConf2()[wKey(w47.tag, "MA-13")].schichten).length;
    expect(alle).toBe(1);
  });
});
