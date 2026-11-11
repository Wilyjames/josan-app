// mod-mateam 1 — une marque *…* qui ne se ferme pas vraiment ne met plus tout le reste du message en gras.
// Avant : « *5*3 = 15 » ouvrait le gras (un « 5* » existe), ne le fermait jamais (le * est suivi de « 3 »),
// et toutes les lignes suivantes du message sortaient en gras, avec l'astérisque d'ouverture avalé.
import { describe, it, expect } from "vitest";
import { teile } from "../../modules/maTeamB1/nachrichtText.js";

const text = (j) => j.filter((x) => x.art !== "umbruch").map((x) => x.wert).join("");
const stark = (j) => j.filter((x) => (x.stil || []).includes("stark")).map((x) => x.wert);

describe("mod-mateam 1 · le style d'un message reste dans sa ligne", () => {
  it("« *5*3 = 15 » : aucun gras, aucun signe perdu, la ligne suivante reste normale", () => {
    const j = teile("*5*3 = 15\nTreffpunkt 06:30 am Tor");
    expect(stark(j)).toEqual([]);
    expect(text(j)).toBe("*5*3 = 15Treffpunkt 06:30 am Tor");
  });
  it("une fermante avalée par une URL ne déborde pas sur la ligne d'après", () => {
    const j = teile("*siehe https://example.org/a_b*\nzweite Zeile");
    const zweite = j.find((x) => x.wert === "zweite Zeile");
    expect(zweite).toBeTruthy();
    expect(zweite.stil).toEqual([]);
  });
  it("le vrai gras marche toujours, aussi devant une ponctuation et avec un * de calcul avant la fermante", () => {
    expect(stark(teile("*Wichtig*: morgen 06:30"))).toEqual(["Wichtig"]);
    expect(stark(teile("Bitte *alle* kommen"))).toEqual(["alle"]);
    expect(stark(teile("*a*b fertig*"))).toEqual(["a*b fertig"]);
    expect(stark(teile("5 * 3 und * Punkt"))).toEqual([]);
  });
});
