// planspiel:gruppen_namen_1222 — ① AUS : rien ne change ② AN : chaque famille d'éléments de la fiche a un nom allemand.
import { describe, it, expect, vi, beforeEach } from "vitest";
const karte = { an: false };
vi.mock("../schalterKarte.js", async (original) => ({ ...(await original()), schalterAn: (k) => karte.an && k === "planspiel:gruppen_namen_1222" }));
import { gruppenName } from "../planspielGruppen1222.js";
import { label, ART_TEXT } from "../../modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx";
import { universModell } from "../../modules/planspiel1215/lesen/innen/ansicht/univers/universModell.js";
const wort = (a) => gruppenName(a) || label(ART_TEXT, a);
const titel = () => universModell({ domaene: "zwilling", titel: "Z", stand: {}, objekte: ["ev", "stoer", "quartier"].map((a) => ({ id: `element:${a}.x`, art: a, titel: "x" })), links: [] }, {}).gruppen.map((g) => g.titel);
import FICHE from "../../modules/planspiel1215/lesen/fiche.gen.json";

const FAMILIEN = [...new Set(Object.keys(FICHE.elemente).map((k) => k.split(".")[0]))];
beforeEach(() => { karte.an = false; });

describe("planspiel:gruppen_namen_1222", () => {
  it("① AUS : le mot d'hier, partout", () => {
    for (const f of FAMILIEN) expect(gruppenName(f)).toBe(null);
    expect(label(ART_TEXT, "ev")).toBe("Ev");
    expect(label(ART_TEXT, "stoer")).toBe("Stoer");
    expect(label(ART_TEXT, "quartier")).toBe("Quartier");
    expect(titel()).toEqual(["Ev", "Stoer", "Quartier"]);
  });
  it("② AN : les cinq de la recette I.2", () => {
    karte.an = true;
    expect(["ev", "stoer", "kat", "ki", "quartier"].map(wort)).toEqual(["Ereignisse", "Arten von Störungen", "Katalog", "KI", "Hauptgebäude"]);
  });
  it("② AN : le dessin des bâtiments nomme ses groupes", () => {
    karte.an = true;
    expect(titel()).toEqual(["Ereignisse", "Arten von Störungen", "Hauptgebäude"]);
  });
  it("② AN : aucune famille de la fiche ne montre son préfixe brut", () => {
    karte.an = true;
    const brut = FAMILIEN.filter((f) => !gruppenName(f) && !ART_TEXT[f]);
    expect(brut).toEqual([]);
  });
  it("③ les autres tables ne sont pas touchées", () => {
    karte.an = true;
    expect(label({}, "ev")).toBe("Ev");
  });
});
