// ============================================================
//  R19 · K-1677 (vague de rejeu du 03.09.2026) — LA TROISIÈME SURFACE QUI
//  JUGEAIT LE CARBURANT ESTIMÉ SANS DIRE SOUS QUELLE RÈGLE IL A ÉTÉ DATÉ.
//
//  CE QUI L'A FAIT NAÎTRE. K-1677 a posé la pastille du régime sur DEUX
//  écrans qui SOMMENT le carburant estimé (`StatistikBereich`, `GfCockpit`).
//  Un troisième le JUGE : `WirtschaftCockpit.jsx` (§B.2) écrit « Kraftstoff
//  geschätzt — keine echten Belege » dans la colonne « Fehlend » du pilotage.
//  Depuis Q23, « estimé » ne veut plus dire la même chose selon le régime :
//  sous « tag » la DATE est mesurée (l'euro d'un jour va aux Einsätze de CE
//  jour), sous « woche » elle est moyennée sur la semaine — une semaine à
//  cheval verse alors à août des euros brûlés en septembre. Le reproche reste
//  vrai dans les deux cas (le litre et son prix sont devinés), mais un patron
//  qui lit « geschätzt » sans le régime ne sait pas s'il doit se méfier aussi
//  du MOIS auquel ces euros sont tombés.
//
//  ET LE MOT AVAIT DEUX MAISONS. `kraftstoffModusInfo` vivait en toutes
//  lettres dans `StatistikBereich.jsx` ET, jumeau exact, dans
//  `koordination/components/GfCockpit.jsx` — le commentaire de ce dernier le
//  dit lui-même : « sa vraie maison est statistik/logic.js ». Elle y est.
//
//  CE QUE CE BANC MESURE : que le mot vient d'UN SEUL endroit, qu'il dit la
//  même chose partout, et que les DEUX exemplaires restants (l'écran voisin,
//  hors propriété de cet agent) ne peuvent pas diverger en silence.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kraftstoffModusInfo, KRAFTSTOFF_MODUS_WORT } from "../logic.js";
import { kraftstoffModusInfo as ausStatistikBereich } from "../components/StatistikBereich.jsx";
import { kraftstoffModusWort } from "../components/WirtschaftCockpit.jsx";
import { kraftstoffModusInfo as ausGfCockpit } from "../../koordination/components/GfCockpit.jsx";

const WC = readFileSync(new URL("../components/WirtschaftCockpit.jsx", import.meta.url), "utf8");

/** Les régimes réels que `buildGeld` sait produire, semaine par semaine. */
const NUR_TAG = { "2026-W28": { modus: "tag", tage: 3 }, "2026-W29": { modus: "tag", tage: 5 } };
const NUR_WOCHE = { "2026-W28": { modus: "woche", grund: "kein_pro_tag" } };
const GEMISCHT = { ...NUR_TAG, "2026-W30": { modus: "woche", grund: "kein_treffer" } };

describe("R19 · K-1677 — UN mot, UN domicile", () => {
  it("les trois portes rendent le MÊME résumé sur le MÊME fuelModus", () => {
    for (const M of [NUR_TAG, NUR_WOCHE, GEMISCHT, {}, null]) {
      const attendu = kraftstoffModusInfo(M);
      expect(ausStatistikBereich(M), "l'écran Statistik a repris une copie").toEqual(attendu);
      expect(ausGfCockpit(M), "le cockpit du patron a divergé du moteur").toEqual(attendu);
    }
  });

  it("le résumé compte les semaines, il ne les moyenne pas", () => {
    expect(kraftstoffModusInfo(NUR_TAG)).toEqual({ modus: "tag", tag: 2, woche: 0, wochen: 2 });
    expect(kraftstoffModusInfo(NUR_WOCHE)).toEqual({ modus: "woche", tag: 0, woche: 1, wochen: 1 });
    expect(kraftstoffModusInfo(GEMISCHT)).toEqual({ modus: "gemischt", tag: 2, woche: 1, wochen: 3 });
    // Une semaine sans régime nommé ne compte pas : on ne qualifie pas un
    // total absent (et `wochen: []` ne dit rien de plus que rien).
    expect(kraftstoffModusInfo({ "2026-W28": {} })).toBeNull();
    expect(kraftstoffModusInfo(NUR_TAG, [])).toBeNull();
    expect(kraftstoffModusInfo(NUR_TAG, ["2026-W29"])).toEqual({ modus: "tag", tag: 1, woche: 0, wochen: 1 });
  });
});

describe("R19 · K-1677 — la troisième surface NOMME désormais la règle", () => {
  it("le reproche du cockpit économique porte le régime, et les deux régimes se disent chiffrés", () => {
    expect(kraftstoffModusWort(kraftstoffModusInfo(NUR_TAG)))
      .toBe(KRAFTSTOFF_MODUS_WORT.tag);
    expect(kraftstoffModusWort(kraftstoffModusInfo(NUR_WOCHE)))
      .toBe(KRAFTSTOFF_MODUS_WORT.woche);
    const gemischt = kraftstoffModusWort(kraftstoffModusInfo(GEMISCHT));
    expect(gemischt).toContain(KRAFTSTOFF_MODUS_WORT.tag);
    expect(gemischt).toContain(KRAFTSTOFF_MODUS_WORT.woche);
    // « teils » cacherait COMBIEN de semaines sont réellement datées.
    expect(gemischt).toContain("(2)");
    expect(gemischt).toContain("(1)");
    // Aucun régime connu (pas une semaine ne verse) : pas de mot inventé —
    // la phrase du reproche reste ce qu'elle était.
    expect(kraftstoffModusWort(null)).toBe("");
  });

  it("le §B.2 lit le régime au domicile, et le colle au reproche", () => {
    expect(WC, "le cockpit s'est refait une copie du résumé")
      .not.toMatch(/function kraftstoffModusInfo/);
    expect(WC).toMatch(/import \{[^}]*kraftstoffModusInfo[^}]*\} from "\.\.\/logic\.js"/s);
    expect(WC).toMatch(/kraftstoffModusInfo\(geld && geld\.fuelModus\)/);
    // Le reproche et le régime, dans la même phrase.
    expect(WC).toMatch(/Kraftstoff geschätzt — keine echten Belege"\)\s*\n?\s*\+ \(kraftstoffModus \? " · " \+ kraftstoffModusWort\(kraftstoffModus\)/);
  });
});
