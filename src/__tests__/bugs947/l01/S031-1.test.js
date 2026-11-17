// ============================================================
//  BUGS-947 · L01 · S031-1 — 25:99 etait une heure valide
//
//  `parseHM` (lib/format.js) lit avec /^(\d{1,2})[:.](\d{2})/ : aucune ancre
//  de fin, aucune borne sur les valeurs. `saveIst` acceptait donc « 25:99 »
//  (1599 minutes) et « 08:00xyz » (480) et les passait a `netMinutes`, qui en
//  faisait des heures de travail — un releve de 26 h 39, ou une saisie a
//  moitie effacee prise pour une heure ronde.
//
//  La reparation de fond est dans lib/format.js, HORS de mon perimetre :
//  elle est routee dans RAPPORT-L01.md avec sa regex. La garde de l'ECRAN
//  vit dans lib/bugs947/zeit.js et juge la CHAINE, sans passer par parseHM.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseHM } from "../../../lib/format.js";
import { istHM, hmMinuten } from "../../../lib/bugs947/zeit.js";
import { quelle } from "../../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

describe("S031-1 · 25:99 etait une heure valide", () => {
  it("LE DEFAUT est reel : parseHM accepte les deux", () => {
    const l=["25:99","08:00xyz","24:00"];
    for(const v of l)expect(parseHM(v)).not.toBe(null);
    expect(parseHM("25:99")).toBe(1599);
    expect(parseHM("08:00xyz")).toBe(480);
  });

  it("la garde neuve les refuse", () => {
    for(const v of ["25:99","08:00xyz","24:00","8:5","","abc"])expect(istHM(v)).toBe(false);
  });

  it("et laisse passer toutes les heures reelles, minuit compris", () => {
    for(const v of ["00:00","08:00","23:59","08.30","  06:00  "])expect(istHM(v)).toBe(true);
    // hmMinuten rend la meme valeur que parseHM quand l heure est vraie
    expect(hmMinuten("00:00")).toBe(0);
    expect(hmMinuten("23:59")).toBe(1439);
    expect(hmMinuten("25:99")).toBe(null);
  });

  it("saveIst passe par la garde, plus par la vacuite de parseHM", () => {
    expect(APP).not.toContain("    if(parseHM(von)==null||parseHM(bis)==null)return toast(tt(\"Zeiten im Format HH:MM\"),\"warn\");");
    expect(APP).not.toContain("    if(!parseHM(von)||!parseHM(bis))return toast(");
    expect(APP).toContain("    if(!istHM(von)||!istHM(bis))return toast(tt(\"Zeiten im Format HH:MM\"),\"warn\");");
  });

  it("minuit passe toujours — JOSAN-V2-R05 ne regresse pas", () => {
    expect(istHM("00:00")).toBe(true);
    expect(istHM("00:00")&&istHM("08:00")).toBe(true);
  });
});
