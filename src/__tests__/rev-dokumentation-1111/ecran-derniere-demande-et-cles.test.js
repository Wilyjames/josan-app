// rev-dokumentation 3 et 4 (11.11.2026) — les n°18 et 17 de l'audit, laissés
// « sans banc DOM ». Le dépôt n'a ni jsdom ni happy-dom : le comportement est
// porté par deux fonctions pures de logic.js, que l'écran appelle.
//
// ③ n°18 : « Inhalt anzeigen » pour l'Abteilung A, puis l'homme passe à B
//    avant la réponse — la réponse de A s'affichait sous B (et l'archive de A
//    remplissait le tableau de B quand les lectures se croisaient).
// ④ n°17 : deux objets de même titre → `key={a.titel}` en double.
import { describe, it, expect } from "vitest";
import { letzteAnfrage, abschnittSchluessel } from "../../modules/dokumentation/logic.js";

/** L'écran en miniature : la même séquence que DokumentationBereich (anzeigen, zuruecksetzen). */
function schirm() {
  const lauf = letzteAnfrage();
  const s = { vorschau: null, fehler: [] };
  return {
    s,
    zuruecksetzen: () => { lauf.neu(); s.vorschau = null; },
    anzeigen: async (holen) => {
      const mein = lauf.neu();
      try { const r = await holen(); if (lauf.gilt(mein)) s.vorschau = r; }
      catch (e) { if (lauf.gilt(mein)) s.fehler.push(e.message); }
    },
  };
}
const spaet = (wert, ms, fehler = false) => () => new Promise((ok, nein) => setTimeout(() => (fehler ? nein(new Error(wert)) : ok(wert)), ms));

describe("③ seule la dernière demande remplit l'écran", () => {
  it("A demandé, choix changé pendant la lecture → la réponse de A ne s'affiche pas", async () => {
    const x = schirm();
    const a = x.anzeigen(spaet("Buch A", 20));
    x.zuruecksetzen();                 // l'homme choisit B
    await a;
    expect(x.s.vorschau).toBe(null);
  });
  it("A lent puis B rapide → B reste, A arrivé après ne l'écrase pas", async () => {
    const x = schirm();
    const a = x.anzeigen(spaet("Archiv A", 30));
    const b = x.anzeigen(spaet("Archiv B", 5));
    await Promise.all([a, b]);
    expect(x.s.vorschau).toBe("Archiv B");
  });
  it("l'erreur d'un choix quitté ne se dit pas ; celle du choix courant, si", async () => {
    const x = schirm();
    const a = x.anzeigen(spaet("Fehler A", 10, true));
    x.zuruecksetzen();
    await a;
    expect(x.s.fehler).toEqual([]);
    await x.anzeigen(spaet("Fehler B", 1, true));
    expect(x.s.fehler).toEqual(["Fehler B"]);
  });
  it("sans changement, la réponse s'affiche (le cas ordinaire ne bouge pas)", async () => {
    const x = schirm();
    await x.anzeigen(spaet("Buch A", 1));
    expect(x.s.vorschau).toBe("Buch A");
  });
  it("deux écrans ne se périment pas l'un l'autre", () => {
    const l1 = letzteAnfrage(), l2 = letzteAnfrage();
    const t = l1.neu(); l2.neu(); l2.neu();
    expect(l1.gilt(t)).toBe(true);
  });
});

describe("④ une clé par ligne d'Abschnitt, même à titre égal", () => {
  it("deux « Haus Muster » et deux « — » → quatre clés distinctes", () => {
    const abschnitte = [{ titel: "Haus Muster" }, { titel: "Haus Muster" }, { titel: "—" }, { titel: "—" }, {}];
    const keys = abschnitte.map(abschnittSchluessel);
    expect(new Set(keys).size).toBe(abschnitte.length);
    expect(keys[0]).toContain("Haus Muster");
  });
});
