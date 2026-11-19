// Inhaber 04.11 — Baustellen-Chat : deux « YANNICK » à Kitzingen sont deux
// hommes différents. Le jeton dit l'initiale du nom, sans dédoublonner.
import { describe, it, expect } from "vitest";
import { teamRufnamen, normaleSchreibung } from "../teamRufnamen.js";

describe("teamRufnamen — prénoms lisibles et distincts", () => {
  it("un prénom unique reste un prénom", () => {
    expect(teamRufnamen(["Enno Sandmark", "Erika Bauer"])).toEqual(["Enno", "Erika"]);
  });

  it("deux homonymes reçoivent l'initiale du nom — et restent DEUX", () => {
    expect(teamRufnamen(["YANNICK KOCH", "Enno Sandmark", "YANNICK SCHMITT"]))
      .toEqual(["Yannick K.", "Enno", "Yannick S."]);
  });

  it("si l'initiale ne suffit pas, le nom s'allonge", () => {
    expect(teamRufnamen(["Yannick Klein", "Yannick Kraus", "Yannick Schulz"]))
      .toEqual(["Yannick Kl.", "Yannick Kr.", "Yannick Sc."]);
  });

  it("deux noms complets identiques : aucun dédoublonnage, deux jetons", () => {
    expect(teamRufnamen(["Yannick Koch", "Yannick Koch"])).toEqual(["Yannick K.", "Yannick K."]);
  });

  it("un homonyme sans nom de famille garde son prénom seul", () => {
    expect(teamRufnamen(["Yannick", "Yannick Koch"])).toEqual(["Yannick", "Yannick K."]);
  });

  it("la casse : capitales remises en casse normale, casse mixte respectée", () => {
    expect(normaleSchreibung("ANNA-LENA")).toEqual("Anna-Lena");
    expect(normaleSchreibung("ÖZLEM")).toEqual("Özlem");
    expect(normaleSchreibung("McKenzie")).toEqual("McKenzie");
    expect(teamRufnamen(["  SVERRE  NOVAK "])).toEqual(["Sverre"]);
  });

  it("entrées vides ou absentes ne font pas tomber l'écran", () => {
    expect(teamRufnamen(null)).toEqual([]);
    expect(teamRufnamen(["", "Linus Weber"])).toEqual(["", "Linus"]);
  });
});
