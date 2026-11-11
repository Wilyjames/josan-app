// (vert depuis A.l-zero 11.11.2026, ex-.rouge ; lib 85cd730212, bueroPlausi déjà en prod) les questions NON destructives du Lohn (DATEV-Export refusé, « Zur Akte ») s'ouvrent
// avec la corbeille 🗑 et un bouton rouge, comme une suppression — à verdir par la correction dans
// src/lib/datevPersonalnr.js (datevPnrVerweigern, l.121-123) et src/modules/lohn/bueroPlausi.js
// (bueroOhneSatzVerweigern, l.121-123) : passer `gefahr: false` à frage().
//
// Parcours 098 (Administrator · Lohn & Gehalt), au navigateur : « DATEV » → boîte
// « 🗑 DATEV-Export — keine Datei … [Zur Akte: …] » en rouge. FrageHost rend
// `gefahr = aktuelle.gefahr !== false` (src/components/FrageHost.jsx l.67) : sans `gefahr: false`,
// toute question prend l'icône 🗑 de Bestaetigen.jsx l.80-81.
import { describe, it, expect, vi } from "vitest";
import { datevPnrVerweigern } from "../../lib/datevPersonalnr.js";
import { bueroOhneSatzVerweigern } from "../../modules/lohn/bueroPlausi.js";

const liste = [{ name: "Erfundene Person", text: "Erfundene Person — DATEV-Personalnummer fehlt", ziel: { view: "loehne", name: "Erfundene Person" } }];

describe("parcours 098 · un refus d'export n'est pas une suppression", () => {
  it("datevPnrVerweigern demande une question SANS danger (pas de 🗑, pas de bouton rouge)", async () => {
    const frage = vi.fn(async () => false);
    expect(await datevPnrVerweigern(liste, { frage })).toBe(false);
    expect(frage).toHaveBeenCalledTimes(1);
    expect(frage.mock.calls[0][0].gefahr).toBe(false);
  });

  it("bueroOhneSatzVerweigern demande une question SANS danger", async () => {
    const frage = vi.fn(async () => false);
    expect(await bueroOhneSatzVerweigern(liste, { frage })).toBe(false);
    expect(frage.mock.calls[0][0].gefahr).toBe(false);
  });

  it("« Zur Akte » ouvre toujours la fiche quand on dit oui", async () => {
    const oeffne = vi.fn();
    await datevPnrVerweigern(liste, { frage: async () => true, oeffne });
    expect(oeffne).toHaveBeenCalledWith(liste[0].ziel);
  });
});
