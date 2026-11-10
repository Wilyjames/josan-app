// Groupe 3 · 2 (ketten H-3) — l'hôte de la chaîne relisait le magasin pour trouver l'identifiant du
// remplaçant. Le plan le connaît déjà : il le nomme (`maIdVon`).
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

describe("LOT C · groupe 3 n°2 — le plan nomme l'identifiant du remplaçant", () => {
  it("maIdVon rend l'id de la fiche, ou null si le nom est inconnu", async () => {
    const sd = { mitarbeiter: [{ id: "m7", name: "Testperson Sieben" }] };
    const el = await jsxAusfuehren(jsxElement("ErsatzKetteHost", "kontext={kontext}", { nurKopf: true }), { ErsatzKetteHost: "Host",
      data: { stammdaten: sd }, maByName: (s, n) => s.mitarbeiter.find((m) => m.name === n) || undefined });
    expect(typeof el.props.maIdVon).toBe("function");
    expect(el.props.maIdVon("Testperson Sieben")).toBe("m7");
    expect(el.props.maIdVon("Niemand")).toBeNull();
  });
});
