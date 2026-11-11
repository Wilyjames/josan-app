// rev-mateam (P007-1) : le geste Retour ferme le sous-écran de Team, sans quitter l'onglet ; fermé par ‹ l'entrée est retirée ;
// Team démonté (autre onglet) : l'historique n'est pas touché (un back() défairait l'adresse qu'App vient d'écrire).
import { describe, it, expect } from "vitest";
import { zurueckGeste } from "../../modules/maTeamB1/teamZurueckGeste.js";

function fauxFenster() {
  const pile = [{ state: { josanOrt: "/ma/chat" } }]; let i = 0; const ecoute = new Set();
  const history = {
    get state() { return pile[i].state; },
    pushState(s) { pile.splice(i + 1); pile.push({ state: s }); i++; },
    back() { if (i > 0) { i--; for (const f of ecoute) f({ state: pile[i].state }); } },
  };
  return { history, pile: () => pile.slice(0, i + 1), addEventListener: (_, f) => ecoute.add(f), removeEventListener: (_, f) => ecoute.delete(f) };
}

describe("rev-mateam P007-1 · Retour dans Team", () => {
  it("ouvrir pose UNE entrée à la même adresse ; Retour appelle schliessen une fois", () => {
    const w = fauxFenster(); let zu = 0;
    const fin = zurueckGeste({ offen: true, fenster: w, schliessen: () => { zu++; } });
    expect(w.pile().length).toBe(2);
    w.history.back();
    expect(zu).toBe(1);
    fin();   // le sous-écran se ferme ensuite (ansicht → list) : rien de plus à défaire
    expect(w.pile().length).toBe(1);
  });
  it("fermé par le bouton ‹ : l'entrée est retirée (pas de Retour mort), schliessen n'est pas rappelé", () => {
    const w = fauxFenster(); let zu = 0;
    const fin = zurueckGeste({ offen: true, fenster: w, schliessen: () => { zu++; } });
    fin();
    expect(w.pile().length).toBe(1);
    expect(zu).toBe(0);
  });
  it("Team démonté (autre onglet) : aucun back()", () => {
    const w = fauxFenster();
    const fin = zurueckGeste({ offen: true, fenster: w, schliessen: () => {}, lebt: () => false });
    fin();
    expect(w.pile().length).toBe(2);
  });
  it("liste (offen faux) ou sans historique : rien", () => {
    const w = fauxFenster();
    zurueckGeste({ offen: false, fenster: w, schliessen: () => {} })();
    expect(w.pile().length).toBe(1);
    expect(() => zurueckGeste({ offen: true, fenster: null, schliessen: () => {} })()).not.toThrow();
  });
});
