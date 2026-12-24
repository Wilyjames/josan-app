// Ordre du Chef du 23.12., 14:00 : un Nachweis absent ou échu ne bloque personne sans la Sperre.
// Vu à l'écran le 24.12. (point 14) : « Team besetzbar, aber noch zu bestätigen: … kein Nachweis für 100 erfasst »
// alors que les deux personnes avaient dit oui.
import { describe, it, expect } from "vitest";
import { personalPruefen, GRUND } from "../motor.js";
import { teamNachweis } from "../teamNachweis.js";
import { GELESEN, person, bedarf } from "./_welt.js";

const WEIT = [{ von: -1e9, bis: 1e9 }];
const mit = (extra) => ({ funktionen: { SI: { gueltig: [], offen: WEIT, ...extra } } });
const welt = (ressourcen) => ({ quellen: GELESEN, bedarfe: [bedarf("A", [["SI"]])], ressourcen });
const FAELLE = [["absent", { fehlt: WEIT }, "NACHWEIS_FEHLT_OFFEN"], ["échu", { abgelaufen: WEIT }, "NACHWEIS_ABGELAUFEN_OFFEN"]];

describe("Nachweis sans Sperre : la personne travaille, le Team est prêt", () => {
  for (const [was, extra, code] of FAELLE) it(`Nachweis ${was} : BEREIT, aucune confirmation demandée, la remarque reste lisible`, () => {
    const v = personalPruefen(welt([person("X", [], mit(extra))])).verdikte[0];
    expect(v.zustand).toBe("bereit");
    expect(v.gruende.map((g) => g.code)).not.toContain("BESTAETIGUNG_OFFEN");
    expect(v.gruende[v.gruende.length - 1]).toMatchObject({ code, text: expect.stringContaining("X (") });   // le rappel, en dernier
    const p = v.detail.teams[0].posten[0];
    expect(p).toMatchObject({ ressourceId: "X", sicher: true });
    expect(p.kandidaten[0].gruende).toEqual([GRUND[code]]);
    expect(p.kandidaten[0].text).not.toMatch(/bestätigen/);
    expect(teamNachweis(welt([person("X", [], mit(extra))])).kontrolle.bestaetigungenFehlen).toBe(0);
  });
  it("la Sperre posée bloque toujours ; la disponibilité non déclarée se confirme toujours, seule dans la phrase", () => {
    const gesperrt = personalPruefen(welt([person("X", [], { funktionen: { SI: { gueltig: [], offen: WEIT, gesperrt: WEIT } } })])).verdikte[0];
    expect(gesperrt.zustand).toBe("nicht_moeglich");
    // preuve ni lue ni contrôlée : on ne sait pas si une Sperre existe, cela se confirme
    expect(personalPruefen(welt([person("X", [], mit({}))])).verdikte[0].zustand).toBe("zu_bestaetigen");
    const offen = personalPruefen(welt([person("X", [], { ...mit({ fehlt: WEIT }), unsicher: WEIT })])).verdikte[0];
    expect(offen.zustand).toBe("zu_bestaetigen");
    expect(offen.gruende.find((g) => g.code === "BESTAETIGUNG_OFFEN").text).toMatch(/\(SI: Verfügbarkeit nicht erklärt\)\.$/);
  });
  it("à choix égal, la personne au Nachweis valable est prise d'abord", () => {
    const v = personalPruefen(welt([person("A1", [], mit({ fehlt: WEIT })), person("Z9", ["SI"])])).verdikte[0];
    expect(v.detail.teams[0].posten[0].ressourceId).toBe("Z9");
  });
});
