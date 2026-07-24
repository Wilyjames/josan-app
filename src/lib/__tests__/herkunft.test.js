// Herkunft — « qui a attribué, et quand » sur TOUTE Zuordnung (Wortlaut 24.07).
// La règle décisive : `von` porte deux sens selon le domaine (auteur OU début
// de période). Confondre les deux afficherait « Zugeordnet von 2026-07-20 ».
import { describe, it, expect } from "vitest";
import { herkunft, herkunftText, herkunftLabel, herkunftDatum, herkunftFelder } from "../herkunft.js";

describe("herkunft — lecture des alias historiques", () => {
  it("rec Tankbeleg/Rechnung : von = auteur, ts = date", () => {
    const h = herkunft({ von: "LN-Management", ts: "2026-07-24T10:00:00.000Z" });
    expect(h.name).toBe("LN-Management");
    expect(h.ts).toBe("2026-07-24T10:00:00.000Z");
  });

  it("rec box LN : von = DÉBUT DE PÉRIODE, jamais un nom", () => {
    const h = herkunft({ von: "2026-07-20", bis: "2026-07-24", akteur: "Anna Muster", ts: "2026-07-24T10:00:00.000Z" });
    expect(h.name).toBe("Anna Muster");
  });

  it("von seul et daté → aucun nom inventé", () => {
    expect(herkunft({ von: "2026-07-20" }).name).toBe("");
    expect(herkunft({ von: "20.07.2026" }).name).toBe("");
  });

  it("zugeordnetVon a la priorité sur les alias plus anciens", () => {
    expect(herkunft({ zugeordnetVon: "Neu", akteur: "Alt" }).name).toBe("Neu");
  });

  it("rec muet (écrit avant la règle) → champs vides, pas d'exception", () => {
    expect(herkunft(null)).toEqual({ name: "", ts: "" });
    expect(herkunft({})).toEqual({ name: "", ts: "" });
  });
});

describe("herkunftText / herkunftLabel — affichage", () => {
  it("nom + date", () => {
    expect(herkunftText({ akteur: "Anna", ts: "2026-07-24T10:00:00.000Z" })).toBe("Anna · 24.07.26");
  });

  it("rien de connu → chaîne VIDE (pas de « — · — » trompeur)", () => {
    expect(herkunftText({})).toBe("");
    expect(herkunftLabel({})).toBe("");
  });

  it("date seule ou nom seul → on affiche ce qu'on a", () => {
    expect(herkunftText({ ts: "2026-07-24T10:00:00.000Z" })).toBe("24.07.26");
    expect(herkunftText({ akteur: "Anna" })).toBe("Anna");
  });

  it("préfixe métier", () => {
    expect(herkunftLabel({ akteur: "Anna", ts: "2026-07-24T10:00:00.000Z" }))
      .toBe("Zugeordnet von Anna · 24.07.26");
    expect(herkunftLabel({ akteur: "Anna" }, "Erfasst von")).toBe("Erfasst von Anna");
  });

  it("horodatage illisible → pas de « Invalid Date » à l'écran", () => {
    expect(herkunftDatum("bidon")).toBe("");
    expect(herkunftText({ akteur: "Anna", ts: "bidon" })).toBe("Anna");
  });
});

describe("herkunftFelder — écriture uniforme", () => {
  it("pose les deux champs, horodatage fourni respecté", () => {
    const f = herkunftFelder("Anna", "2026-07-24T10:00:00.000Z");
    expect(f).toEqual({ zugeordnetVon: "Anna", zugeordnetAm: "2026-07-24T10:00:00.000Z" });
  });

  it("sans akteur → nom vide mais date TOUJOURS posée", () => {
    const f = herkunftFelder(null);
    expect(f.zugeordnetVon).toBe("");
    expect(f.zugeordnetAm).toBeTruthy();
  });
});
