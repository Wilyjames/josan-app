// rev-fahrgemeinschaft 11.11.2026 · F4 TRANCHÉ — le refus d'une Simulation ne se
// lève pas (porte de l'audit) ; le bouton ne propose plus un geste que la porte
// refuse, il dit la voie juste ; et cette voie (nouvelle analyse, confirmation)
// reste ouverte. Monde inventé.
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { setActiveLang } from "../../i18n.js";
import FgVorschlaege from "../../modules/fahrgemeinschaft/components/FgVorschlaege.jsx";
import { fahrgemeinschaftenRepository, fgVorschlagRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { leeren, TAG, BS, vorschlag } from "../mod-fahrgemeinschaft-1111/_welt.js";

beforeEach(leeren);
const karte = (fg) => { setActiveLang("de"); return renderToStaticMarkup(createElement(FgVorschlaege, {
  datum: TAG, weeks: [], mitarbeiter: [], fahrgemeinschaften: [fg], tagEintraege: [], fahrzeuge: [],
  vorschlaege: [], toast: () => {}, drole: "einsatzleiter", akteur: "EL" })); };
const knopf = (html) => (html.match(/<button[^>]*data-geste="ablehnung-aufheben"[^>]*>/) || [""])[0];

describe("F4 · le refus d'une Simulation", () => {
  it("le bouton « Ablehnung aufheben » est éteint sur une Simulation et dit pourquoi", () => {
    const b = knopf(karte({ ...vorschlag(), id: "fg-s", status: "Abgelehnt", ablehnGrund: "nein", simulation: true }));
    expect(b, "le bouton est rendu").not.toBe("");
    expect(b).toMatch(/disabled/);
    expect(b).toMatch(/Simulation/);
  });
  it("sur un refus ordinaire, il reste actif", () => {
    const b = knopf(karte({ ...vorschlag(), id: "fg-o", status: "Abgelehnt", ablehnGrund: "nein" }));
    expect(b).not.toBe("");
    expect(b).not.toMatch(/disabled/);
  });
  it("la voie juste reste ouverte : la nouvelle analyse, Schichten confirmées, se confirme", async () => {
    const [v1] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [vorschlag({ simulation: true })] }, "EL");
    const ab = await fahrgemeinschaftenRepository.ablehnen(v1, "noch nicht bestätigt", "EL");
    await expect(fahrgemeinschaftenRepository.ablehnungAufheben(ab.id, "doch", "EL")).rejects.toThrow(/Simulation/);
    const [v2] = await fgVorschlagRepository.speichern({ datum: TAG, baustelle: BS, vorschlaege: [vorschlag({ simulation: false })] }, "EL");
    expect(v2.id).toBe(v1.id);
    const fg = await fahrgemeinschaftenRepository.bestaetigen(v2, "EL");
    expect(fg.status).toBe("Bestätigt");
    const alle = await fahrgemeinschaftenRepository.liste();
    expect(alle.map((x) => x.status).sort()).toEqual(["Abgelehnt", "Bestätigt"]);
  });
});
