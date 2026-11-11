// REVUE navigation 1111 · 4 — « 3 Startadressen » annoncé en vert alors que la
// vérité fraîche n'a plus que deux de ces trois salariés (le troisième archivé
// entre l'ouverture du dialogue et l'enregistrement) : le message comptait la
// SAISIE, pas ce qui est arrivé. La pièce sait maintenant dire les deux.
import { describe, it, expect } from "vitest";
import { startadressenMutation, startadressenAnzahl } from "../../modules/schale/startadressen.js";

const WERTE = { m1: "Hauptstr. 1, Köln", m2: "  Bahnhofweg 5 ", m3: "Gleis 9, Essen", m4: "   " };
const FRISCH = { mitarbeiter: [{ id: "m1", name: "A" }, { id: "m2", name: "B" }, { id: "m9", name: "Z" }], andere: 7 };

describe("Startadressen — on annonce ce qui arrive", () => {
  it("la mutation dit combien la vérité fraîche a vraiment reçu", () => {
    const mut = startadressenMutation(WERTE);
    expect(mut.angewandt).toBeNull();
    const aus = mut(FRISCH);
    expect(mut.angewandt).toBe(2);
    expect(aus.mitarbeiter.map((m) => m.start)).toEqual(["Hauptstr. 1, Köln", "Bahnhofweg 5", undefined]);
    expect(aus.andere).toBe(7);
    mut({ mitarbeiter: [{ id: "m1" }] });   // rejouée (file CAS) : c'est la DERNIÈRE vérité qui compte
    expect(mut.angewandt).toBe(1);
  });
  it("le compte, avec la liste des salariés, ne compte que ceux qui existent", () => {
    expect(startadressenAnzahl(WERTE)).toBe(3);
    expect(startadressenAnzahl(WERTE, FRISCH.mitarbeiter)).toBe(2);
    expect(startadressenAnzahl(WERTE, [])).toBe(0);
    expect(startadressenAnzahl(null, FRISCH.mitarbeiter)).toBe(0);
  });
  it("ids numériques et salarié sans id : pas de confusion avec la clé « undefined »", () => {
    const mut = startadressenMutation({ 5: "Weg 1", undefined: "Falle" });
    const aus = mut({ mitarbeiter: [{ id: 5 }, { name: "ohne id" }, null] });
    expect(aus.mitarbeiter[0].start).toBe("Weg 1");
    expect(aus.mitarbeiter[1].start).toBeUndefined();
    expect(mut.angewandt).toBe(1);
    expect(startadressenAnzahl({ 5: "Weg 1" }, [{ id: 5 }])).toBe(1);
  });
});
