// p030-5 (train 33) : la loupe donne d'abord l'écran dont le NOM porte la requête.
// « Stammdaten » trouvait d'abord « Fahrzeugliste » (par sa ligne unter « …Status und Stammdaten. »),
// parce que sucheAlles suit l'ordre du NAV. Rien ne disparaît : seul l'ordre entre écrans change.
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../globalSuche.js";

const schirme = [
  { view: "fzliste", label: "Fahrzeugliste", gruppe: "FUHRPARK", unter: "Alle Fahrzeuge, Status und Stammdaten." },
  { view: "stamm", label: "Stammdaten", gruppe: "VERWALTUNG" },
];
const allow = ["fzliste", "stamm"];
const schirmViews = (r) => r.filter((x) => x.ziel === null && (x.view === "fzliste" || x.view === "stamm")).map((x) => x.view);

describe("p030-5 · le nom de l'écran passe devant", () => {
  it("« Stammdaten » : stamm en premier, fzliste reste trouvé", () => {
    const v = schirmViews(sucheAlles("Stammdaten", { schirme, allow }));
    expect(v).toEqual(["stamm", "fzliste"]);
  });
  it("témoin : sans écran nommé, l'ordre du NAV est gardé", () => {
    const v = schirmViews(sucheAlles("Status", { schirme, allow }));
    expect(v).toEqual(["fzliste"]);
  });
  it("témoin : deux écrans nommés gardent l'ordre du NAV", () => {
    const s2 = [{ view: "fzliste", label: "Fahrzeugliste", gruppe: "F" }, { view: "stamm", label: "Fahrzeug-Stammdaten", gruppe: "V" }];
    expect(schirmViews(sucheAlles("Fahrzeug", { schirme: s2, allow }))).toEqual(["fzliste", "stamm"]);
  });
});
