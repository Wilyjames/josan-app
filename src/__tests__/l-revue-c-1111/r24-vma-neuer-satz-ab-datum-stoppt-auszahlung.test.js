// l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111, l4-vma-neuer-satz-ab-datum-stoppt-auszahlung.rouge.test.js).
// ============================================================
//  M1.r24 · lot 4 (paie et montants) — src/lib/lohn.js:441-451 (`vmaRegelAm`).
//
//  Le Lohnmanager porte le VMA de 8,00 € à 10,00 € « ab 01.12.2026 » par l'écran des
//  Zuschlagssätze (`modules/lohn/zuschlagSaetze.js#satzAbDatum`, K3-ZUSCHLAG-SAETZE) :
//  le geste n'écrit QU'UNE version `{satz, schwelle, gueltigAb}` et sa confirmation dit
//  « 8,00 €/Tag ab 8 h → 10,00 €/Tag ab 8 h ».
//
//  `vmaRegelAm` quitte alors la branche LN-ABGLEICH (`!(ver&&gueltigAbVon(ver)>lnAb)`)
//  et rend `modus: gewuenscht` — « hinweis » tant que personne n'a écrit `vma.modus`.
//  À partir du 01.12 le VMA n'est donc plus VERSÉ du tout : la hausse du taux coupe le
//  versement. Une version porte un Satz et une Schwelle, pas un régime.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lohnRevueLibSetzen } from "../../lib/lohn.js";
// l-revue-c : c'est un calcul de PAIE → derrière `lohn_revue_lib` (AUS). Ce banc juge la position AN ;
// la position AUS (calcul d'aujourd'hui) est gardée par r24-vma-aus.test.js.
beforeAll(() => lohnRevueLibSetzen(true));
afterAll(() => lohnRevueLibSetzen(false));
import { vmaRegelAm, vmaTagesSatz } from "../../lib/lohn.js";
import { satzAbDatum, ART_VMA } from "../../modules/lohn/zuschlagSaetze.js";

describe("vmaRegelAm — une hausse du Satz « ab Datum » ne coupe pas le versement", () => {
  it("VMA 10,00 € ab 01.12.2026 : le 15.12.2026 verse 10,00 € (et novembre reste à 8,00 €)", () => {
    const vorher = vmaRegelAm({}, "2026-12-15");
    expect(vorher.modus, "contrôle : sans le geste, décembre verse 8,00 €").toBe("auszahlung");
    const { sd } = satzAbDatum({}, { art: ART_VMA, wert: "10", gueltigAb: "2026-12-01" });
    const nov = vmaRegelAm(sd, "2026-11-15");
    expect([nov.modus, vmaTagesSatz(480, nov)], "novembre : inchangé").toEqual(["auszahlung", 8]);
    const dez = vmaRegelAm(sd, "2026-12-15");
    expect(dez.satz).toBe(10);
    expect(dez.modus, "le taux monte, le VMA reste VERSÉ").toBe("auszahlung");
    expect(vmaTagesSatz(480, dez)).toBe(10);
  });
});
