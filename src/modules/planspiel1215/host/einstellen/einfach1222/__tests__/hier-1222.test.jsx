// EINSTELLEN EINFACH 1222 — le bloc sur place : quel lieu, et rien du tout clé AUS. Données inventées.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { orteInnen, orteWenn } from "../orte.js";
import { Hier } from "../Hier.jsx";

describe("Einstellen einfach · sur place", () => {
  it("l'intérieur ouvert → son lieu ; le sien d'abord, puis le domaine ; inconnu : rien", () => {
    expect(orteInnen("g3", { domaene: "wochenplan" })).toEqual(["g3", "g2"]);
    expect(orteInnen("abl.arbeitsunfall", { domaene: "qm" })).toEqual(["abl.arbeitsunfall", "bed.einweisung"]);
    expect(orteInnen("bau.1a", { domaene: "baustelle", modell: { ziel: "Baustelle B" } })).toEqual(["proj.Baustelle B"]);
    expect(orteInnen("karte.lnb", { domaene: "profil", modell: { ziel: "lnb" } })).toEqual(["prof.lnb"]);
    expect(orteInnen(null, { domaene: "ablauf", modell: { ziel: "ersatz" } })).toEqual(["abl.ersatz"]);
    for (const [id, d] of [["ma.7", "mitarbeiter"], ["as.FG1", "zwilling"], [null, "lohn"], [null, null]]) expect(orteInnen(id, { domaene: d })).toEqual([]);
    expect(orteInnen(null, null)).toEqual([]);
  });
  it("« Wenn? » : deux lieux au plus, sans doublon", () => {
    expect(orteWenn([{ art: "person" }, { art: "person" }, { art: "fahrzeug" }, { art: "bett" }])).toEqual(["prof.einsatzleiter", "bed.fahrzeug"]);
    expect(orteWenn([{ art: "unbekannt" }])).toEqual([]);
  });
  it("clé AUS ou aucun lieu : rien n'est dessiné", () => {
    expect(renderToStaticMarkup(<Hier orte={["g3"]} an={() => false} />)).toBe("");
    expect(renderToStaticMarkup(<Hier orte={[]} an={() => true} />)).toBe("");
  });
});
