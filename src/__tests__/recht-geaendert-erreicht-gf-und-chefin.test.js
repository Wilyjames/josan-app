// ============================================================
//  26.10.2026 · BALAYAGE DE FAMILLE (« corrige tous les autres modules ») —
//  une boucle de destinataires qui pose des avis au MÊME id ; la cloche
//  remplace l'entrée de même id, le dernier seul la garde.
//  ICI : « Schreibrecht geändert » part à `["master","chefin"]` avec l'id
//  `recht-geaendert:${bereich}` — la Geschäftsführung (dispo:master) ne
//  gardait jamais sa cloche. L'id porte maintenant le destinataire.
//  (Les profils CONCERNÉS reçoivent déjà `recht-geaendert:${bereich}:${rolle}`,
//  et master/chefin en sont exclus : pas de collision.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
describe("Schreibrecht geändert : GF et Chefin, chacun sa cloche", () => {
  it("l'id de la boucle master/chefin porte le destinataire", () => {
    const i = APP.indexOf('["master","chefin"].forEach(ziel=>{');
    expect(i).toBeGreaterThan(-1);
    const bloc = APP.slice(i, APP.indexOf("});", i));
    expect(bloc).toMatch(/id:`recht-geaendert:\$\{bereich\}:\$\{ziel\}`/);
  });
});
