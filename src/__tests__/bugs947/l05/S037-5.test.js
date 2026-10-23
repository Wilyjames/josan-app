//  S037-5 (LOW) — le sigle SEUL restait un sigle dans la voix.
//
//  Le commentaire de `fuersOhr` promet deux remplacements : « 150 SA » puis
//  « SA » seul, en mot entier, pour que « SAS » ne devienne pas « Sakra S ».
//  Le code ne faisait que le premier : un sigle nu — ce qu'une pastille porte
//  d'ordinaire — etait lu lettre par lettre par la synthese vocale.
//
//  NOTE DE LOCALISATION : le rapport place ce defaut dans
//  `src/lib/assistent/lesehilfe.js` L117-118. Il n'y est pas : `fuersOhr` vit
//  dans `src/lib/assistent/lesart.js`, voisin de nom. Localise par le TEXTE,
//  comme la consigne le demande.
import { describe, it, expect } from "vitest";
import { fuersOhr } from "../../../lib/assistent/lesart.js";

describe("S037-5 — un sigle nu se dit par son nom", () => {
  it("« SA » seul devient Sakra", () => {
    expect(fuersOhr("SA", "de")).toBe("Sakra");
  });

  it("dans une phrase aussi, et le reste n'est pas touche", () => {
    expect(fuersOhr("Kandel, SA, 07:00", "de")).toBe("Kandel, Sakra, 7 Uhr");
  });

  it("le sigle long gagne sur le court : SAS n'est pas « Sakra S »", () => {
    expect(fuersOhr("SAS", "de")).toBe("Schaltantragsteller");
    expect(fuersOhr("300 SAS", "de")).toBe("Schaltantragsteller");
  });

  it("un sigle a deux mots se dit entier", () => {
    expect(fuersOhr("ATWS BED", "de")).toBe("ATWS-Bediener");
  });

  it("une suite de lettres qui n'est pas un sigle reste telle quelle", () => {
    expect(fuersOhr("SAHARA", "de")).toBe("SAHARA");
    expect(fuersOhr("Kasa", "de")).toBe("Kasa");
  });

  it("la forme « code sigle » marche toujours, et l'heure aussi", () => {
    expect(fuersOhr("150 SA, 07:00 – 15:00", "de")).toBe("Sakra, 7 Uhr bis 15 Uhr");
  });
});
