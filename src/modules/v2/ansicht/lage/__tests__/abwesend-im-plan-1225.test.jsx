// 25.12.2026 (K7) — une personne absente encore au plan : la Lage du bureau tombait en entier (React #31), le motif { code, text } était écrit tel quel. Données inventées.
import { describe, it, expect } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { entscheidung } from "../modell.js";
import { verdikteOhneAbwesende } from "../../../quellen/widerspruchLage.js";

const V = { id: "v1", engagementId: "e1", baustelle: "Probeort", zustand: "zu_bestaetigen", fehlend: [], gruende: ["Bestätigung offen"], quellen: {} };
const W = { schichten: [{ engagementId: "e1", name: "Dario Beispiel", funktion: "Monteur" }] };

describe("Warum? · une personne absente encore au plan", () => {
  it("chaque motif est une phrase, l'absence d'abord", () => {
    const [v] = verdikteOhneAbwesende([V], W), e = entscheidung(v);
    expect(e.gruende).toEqual(["Dario Beispiel ist abwesend: Die Schicht gilt nicht als besetzt", "Bestätigung offen"]);
    expect(renderToStaticMarkup(<ul>{e.gruende.map((x) => <li key={x}>{x}</li>)}</ul>)).toContain("Dario Beispiel ist abwesend");
  });
  it("sans absence, les mêmes motifs qu'avant ; un motif vide ne s'écrit pas", () => {
    expect(entscheidung(V).gruende).toEqual(["Bestätigung offen"]);
    expect(entscheidung({ ...V, gruende: [{ code: "x" }, null, "a"] }).gruende).toEqual(["a"]);
  });
});
