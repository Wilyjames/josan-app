// ============================================================
//  C2-ROUGES-ESSAI-2 (lot I86, compte 2, 19.12.2026) — ziel/voreinstellung.js (C2-EINSTELLEN-A) `zielSucheEingestellt` reçoit la
//  recherche (`suche`, 4e argument, défaut zielSuche), comme strategie/gewinn/probe/rahmen (haus/hausSchalter.js) : concept 8.1,
//  mêmes règles dans les deux sens. Le banc ziel-haus-1219 était rouge : appel direct `zielSuche(` hors varianten/hausregeln.
//  ① sans 4e argument : la sortie d'avant, à l'objet près ; ② la recherche reçue est bien celle appelée, une fois, avec le
//  mandat complété ; ③ avec zielSucheHaus : l'état reçoit la règle de repos de la maison (11 Std.).
//  Données du ch. 09 (inventées). À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { zielSucheEingestellt, mandatVoreinstellen } from "../voreinstellung.js";
import { zielSuche } from "../varianten.js";
import { zielSucheHaus, HAUS_RUHE_MINUTEN } from "../hausregeln.js";
import { zustand09, mandat09 } from "./_kapitel09.js";

describe("ziel/voreinstellung.js · zielSucheEingestellt(m, zustand, o, suche)", () => {
  it("① sans `suche` : même résultat que zielSuche sur le mandat complété (sortie d'avant)", () => {
    const z = zustand09(), m = mandat09();
    const { mandat, voreingestellt } = mandatVoreinstellen(m, z);
    expect(zielSucheEingestellt(m, z, { analyse: false })).toEqual({ ...zielSuche(mandat, z, { analyse: false }), voreingestellt });
    expect(zielSucheEingestellt(m, z, { analyse: false }, zielSuche)).toEqual(zielSucheEingestellt(m, z, { analyse: false }));
  });
  it("② la recherche reçue est appelée une fois, avec le mandat complété, l'état et les options", () => {
    const z = zustand09(), m = mandat09();
    const aufrufe = [];
    const spion = (...a) => { aufrufe.push(a); return { varianten: [] }; };
    const r = zielSucheEingestellt(m, z, { analyse: false }, spion);
    expect(aufrufe.length).toBe(1);
    expect(aufrufe[0][0]).toEqual(mandatVoreinstellen(m, z).mandat);
    expect(aufrufe[0][1]).toBe(z);
    expect(aufrufe[0][2]).toEqual({ analyse: false });
    expect(r.voreingestellt).toEqual(mandatVoreinstellen(m, z).voreingestellt);
  });
  it("③ avec zielSucheHaus : l'état reçoit la règle de repos de la maison", () => {
    const z = { ...zustand09(), regeln: {} }, m = mandat09();
    const gesehen = [];
    const haus = (mm, zz, o) => { gesehen.push(zz); return zielSucheHaus(mm, zz, o); };
    zielSucheEingestellt(m, z, { analyse: false }, (mm, zz, o) => haus(mm, zz, o));
    expect(gesehen.length).toBe(1);
    expect(zielSucheEingestellt(m, z, { analyse: false }, zielSucheHaus)).toEqual(
      { ...zielSuche(mandatVoreinstellen(m, z).mandat, { ...z, regeln: { ruheMinuten: HAUS_RUHE_MINUTEN } }, { analyse: false }), voreingestellt: mandatVoreinstellen(m, z).voreingestellt });
  });
});
