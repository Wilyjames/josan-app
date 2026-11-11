// P098-5 (part lib) — le refus du DATEV-Export faute de DATEV-PNr. n'est pas une suppression :
// la boîte de question ne porte ni la corbeille ni le bouton rouge (`gefahr: false`, lu par
// src/components/FrageHost.jsx : `gefahr = aktuelle.gefahr !== false`).
// Reprise du banc `.rouge` de origin/a/parcours-098-1111 (datev-dialog-ohne-muelleimer.rouge.test.js),
// limitée à src/lib/datevPersonalnr.js ; la part lohn (bueroPlausi.js) reste à son propriétaire.
// Revue du même fichier : une liste vide ne plante pas ; sans `oeffne`, le bouton ne promet pas « Zur Akte ».
import { describe, it, expect, vi } from "vitest";
import { datevPnrVerweigern } from "../../lib/datevPersonalnr.js";

const liste = [
  { name: "Erfundene Person", text: "Erfundene Person — DATEV-Personalnummer fehlt", ziel: { view: "loehne", name: "Erfundene Person" } },
  { name: "Zweite Erfundene", text: "Zweite Erfundene — DATEV-Personalnummer ungültig: 0", ziel: { view: "loehne", name: "Zweite Erfundene" } },
];

describe("P098-5 · lib · un refus d'export n'est pas une suppression", () => {
  it("la question est SANS danger (pas de 🗑, pas de bouton rouge)", async () => {
    const frage = vi.fn(async () => false);
    expect(await datevPnrVerweigern(liste, { frage, oeffne: () => {} })).toBe(false);
    expect(frage).toHaveBeenCalledTimes(1);
    expect(frage.mock.calls[0][0].gefahr).toBe(false);
  });

  it("témoin : titre, liste complète et « Zur Akte » de la première personne restent tels quels", async () => {
    const frage = vi.fn(async () => true); const oeffne = vi.fn();
    expect(await datevPnrVerweigern(liste, { frage, oeffne })).toBe(false);
    const q = frage.mock.calls[0][0];
    expect(q.titel).toBe("DATEV-Export — keine Datei");
    expect(q.details).toBe(liste[0].text + "\n" + liste[1].text);
    expect(q.okLabel).toBe("Zur Akte: Erfundene Person");
    expect(oeffne).toHaveBeenCalledWith(liste[0].ziel);
  });

  it("témoin : « non » n'ouvre rien ; sans boîte, le toast « warn » dit la liste", async () => {
    const oeffne = vi.fn();
    await datevPnrVerweigern(liste, { frage: async () => false, oeffne });
    expect(oeffne).not.toHaveBeenCalled();
    const toast = vi.fn();
    expect(await datevPnrVerweigern(liste, { toast })).toBe(false);
    expect(toast).toHaveBeenCalledWith("DATEV-Export — keine Datei: " + liste[0].text + "\n" + liste[1].text, "warn");
  });

  it("sans `oeffne`, le bouton ne promet pas une fiche qu'il n'ouvrira pas", async () => {
    const frage = vi.fn(async () => true);
    expect(await datevPnrVerweigern(liste, { frage })).toBe(false);
    expect(frage.mock.calls[0][0].okLabel).toBe("OK");
  });

  it("une liste vide ne plante pas et ne pose aucune question", async () => {
    const frage = vi.fn(async () => true); const toast = vi.fn();
    expect(await datevPnrVerweigern([], { frage, oeffne: () => {}, toast })).toBe(false);
    expect(await datevPnrVerweigern(null, { frage, toast })).toBe(false);
    expect(frage).not.toHaveBeenCalled();
    expect(toast).not.toHaveBeenCalled();
  });
});
