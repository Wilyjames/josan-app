// A1 · 23.12.2026 — ce qui change entre le premier rendu du bandeau et son abonnement n'est plus perdu. Le vrai dépôt du bandeau (planung.js), données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { PLAN_REJEU_OFFEN_KEY, aufPlanRejeuOffen, planRejeuOffen, planRejeuVerstanden } from "../repositories/planung.js";
import { abonnierenMitStand } from "../../lib/abonnementMitStand.js";
const eintrag = (tag, grund, text) => ({ [tag]: { tag, grund, text, erneut: false, json: "{}" } });
let store;
beforeEach(() => { store = {}; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } }; });
afterEach(() => { delete globalThis.localStorage; });
describe("Bandeau du plan après un rechargement", () => {
  it("« wartet » lu au premier rendu, « streit » arrivé avant l'abonnement : le bandeau montre « streit »", () => {
    store[PLAN_REJEU_OFFEN_KEY] = JSON.stringify(eintrag("KW", "funkloch_wartet", "wird von selbst gesendet"));
    let gezeigt = planRejeuOffen(); expect(gezeigt[0].grund).toBe("funkloch_wartet");
    store[PLAN_REJEU_OFFEN_KEY] = JSON.stringify(eintrag("KW", "funkloch_streit", "wurde nicht übernommen"));
    const ab = abonnierenMitStand(aufPlanRejeuOffen, planRejeuOffen, (l) => { gezeigt = l; });
    expect(gezeigt.map((x) => x.grund)).toEqual(["funkloch_streit"]);
    planRejeuVerstanden("KW"); expect(gezeigt).toEqual([]);
    ab(); store[PLAN_REJEU_OFFEN_KEY] = JSON.stringify(eintrag("KW", "funkloch_alt", "x")); planRejeuVerstanden("KW2"); expect(gezeigt).toEqual([]);
  });
  it("le bandeau passe par là, pour le plan rejoué, la copie de l'appareil et les sources absentes", () => {
    const src = fs.readFileSync("src/components/OfflineLeiste.jsx", "utf8");
    for (const [a, l, s] of [["aufPlanRejeuOffen", "planRejeuOffen", "setPlanRejeu"], ["aufPlanAusGeraet", "planAusGeraet", "setPlanGeraet"], ["aufQuelleFehlt", "quelleFehltListe", "setQuelleFehlt"]]) expect(src, a).toContain(`useEffect(() => abonnierenMitStand(${a}, ${l}, ${s}), [])`);
  });
});
