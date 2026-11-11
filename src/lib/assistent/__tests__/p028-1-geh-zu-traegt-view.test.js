// P028-1 (A.l-zero, 11.11.2026) — « Öffnen und zeigen » annonçait « durchgeführt » sans ouvrir l'écran : l'étape gehZu
// portait `{ ziel: "<vue>" }`, et la porte de l'hôte du bureau (`oeffneZiel`, App.jsx) n'ouvre que `z.view`.
// Toute étape gehZu du catalogue qui vise une VUE du bureau porte cette vue dans `view` (forme { ziel, view },
// la même que le banc u-app2 p083-w2 nomme « une cible du bureau »). Banc au navigateur :
// src/__tests__/preuves-1111/p028-1-assistent-ecran-ouvert (① rouge avant, vert après).
import { describe, it, expect } from "vitest";
import { zuAuftrag, TUER } from "../auftragKatalog.js";

const gehZu = (lesart) => {
  const r = zuAuftrag(lesart);
  expect(r.auftrag, JSON.stringify(r.fehlt)).toBeTruthy();
  return r.auftrag.schritte.filter((s) => s.porte === TUER.GEH_ZU);
};

describe("P028-1 · les étapes gehZu du bureau portent leur vue", () => {
  it("« Öffnen und zeigen » : view = ziel, pour chaque objet (et le repli plan)", () => {
    for (const objekt of ["ln", "monat", "person", "material", "fahrzeug", "tankbeleg", "urlaub", "inconnu"]) {
      const s = gehZu({ verb: "zeig", objekt });
      expect(s, objekt).toHaveLength(1);
      expect(typeof s[0].args.view, objekt).toBe("string");
      expect(s[0].args.view, objekt).toBe(s[0].args.ziel);
    }
    expect(gehZu({ verb: "zeig", objekt: "monat" })[0].args.view).toBe("lohnmonat");
    expect(gehZu({ verb: "zeig", objekt: "inconnu" })[0].args.view).toBe("plan");
  });
  it("« Den Monat prüfen » et « LN vorbereiten » : la vue aussi", () => {
    expect(gehZu({ verb: "pruefe", objekt: "monat" })[0].args).toMatchObject({ ziel: "lohnmonat", view: "lohnmonat" });
    expect(gehZu({ verb: "bereite_vor", objekt: "ln" })[0].args).toMatchObject({ ziel: "ln", view: "ln" });
  });
});
