// ============================================================
//  C2-RELECTURE-ECRANS (lot F30, 19.12.2026) — concept 6.2 à l'écran du tableau de bord (clé concept:v2_ecran_tafel_1219).
//  Bug : en données réelles, V2Tafel passait `gelesenAm = jetzt` (l'horloge de l'écran, figée dans le useMemo) : l'âge de
//  la valeur était toujours 0 → « aktuell » et « trägt eine Entscheidung » même 2 Std. après la lecture ; le seuil
//  « veraltet ab 60 Min. » affiché à l'écran n'était jamais atteint.
//  Correctif : l'heure de LECTURE vient du relais (appStandZeiten, la plus ancienne des sources de la Lage) et l'horloge
//  de l'écran avance d'une minute ; sans heure de lecture → « nicht gelesen ». La copie garde son instant fixe.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { tafelBild, lageGelesenAm, LAGE_FELDER } from "../tafelWelt.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const ECHT = (x) => ({ verdikte: kopieVerdikte(), kopie: false, stand: KOPIE_STAND, quellen: {}, ...x });
const bedarf = (b) => b.achsen.find((a) => a.key === "bedarf");

describe("concept 6.2 — la fraîcheur d'une valeur réelle suit son heure de LECTURE", () => {
  it("réel lu il y a 2 Std. : « bedarf » ne porte plus de décision (veraltet)", () => {
    const b = tafelBild(ECHT({ jetzt: KOPIE_JETZT, gelesenAm: KOPIE_JETZT - 120 }));
    expect(bedarf(b).frische).toBe("veraltet");
    expect(bedarf(b).traegt).toBe(false);
    expect(b.tragfaehig.traegt).toBe(false);
  });
  it("réel lu il y a 2 Min. : « bedarf » est aktuell et porte la décision", () => {
    const b = tafelBild(ECHT({ jetzt: KOPIE_JETZT, gelesenAm: KOPIE_JETZT - 2 }));
    expect(bedarf(b).frische).toBe("frisch");
    expect(bedarf(b).traegt).toBe(true);
  });
  it("réel sans heure de lecture : jamais « aktuell » (rien d'inventé)", () => {
    const b = tafelBild(ECHT({ jetzt: KOPIE_JETZT }));
    expect(bedarf(b).frische).not.toBe("frisch");
    expect(bedarf(b).traegt).toBe(false);
  });
  it("copie 17.2 inchangée : instant fixe, la valeur porte comme avant", () => {
    const b = tafelBild({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, stand: KOPIE_STAND, quellen: {} });
    expect(bedarf(b).frische).toBe("frisch");
  });
  it("lageGelesenAm : la plus ancienne des sources de la Lage ; les autres champs ignorés ; rien → null", () => {
    expect(LAGE_FELDER).toEqual(["weeks", "sd", "verf", "antraege", "qualis", "week"]);
    expect(lageGelesenAm({ weeks: 500, sd: 480, qualis: 510, fuhrpark: 10 })).toBe(480);
    expect(lageGelesenAm({ fuhrpark: 10 })).toBe(null);
    expect(lageGelesenAm({})).toBe(null);
    expect(lageGelesenAm(undefined)).toBe(null);
  });
  it("V2Tafel : l'heure de lecture vient du relais (appStandZeiten), l'horloge avance (minuterie seulement en réel)", () => {
    const s = lies("src/modules/v2/ansicht/tafel/V2Tafel.jsx");
    expect(s).toMatch(/gelesenAm: lageGelesenAm\(appStandZeiten\(\)\)/);
    expect(s).toMatch(/if \(!an\) return undefined;\s*const t = setInterval/);
    expect(s).toMatch(/clearInterval\(t\)/);
    expect(s).not.toMatch(/jetzt: Math\.floor\(Date\.now\(\) \/ 60000\), stand/);
  });
});
