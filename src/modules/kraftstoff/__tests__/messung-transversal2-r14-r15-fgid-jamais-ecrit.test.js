// ============================================================
//  MESURE · transversal-frontieres-2 (03.09.2026, soir) — R14 ↔ R15.
//
//  Contradiction ENTRE LES DEUX DOSSIERS, lue avant de jouer :
//   - R14 (§VII, frontière R15) affirme : « le Kraftstoff GROUPE ses demandes
//     PAR L'ID DE LA FAHRGEMEINSCHAFT (`gruppierbar`, art "fahrgemeinschaft",
//     mesuré ici) », preuve : agenten-axe-r14-transversal-und-grenzen, it
//     "R15 · LE CARBURANT DU TRAJET" — MAIS ce banc construit ses deux
//     `anfragen` À LA MAIN avec un `fgId` posé dessus, jamais via une porte
//     réelle du module Kraftstoff.
//   - R15 (§VII, "Ce qui reste — nicht gespielt", point 2) affirme le
//     CONTRAIRE : « aucune porte du module ne lit l'équipage aujourd'hui (le
//     véhicule passe par `fahrzeugId`, R12) » et pose la question ouverte.
//
//  Grep confirmé avant d'écrire ce banc : `fgId` n'apparaît QUE dans
//  `plausibilitaet.js` (qui sait le LIRE) et dans les bancs qui le fabriquent
//  à la main. AUCUNE porte réelle — ni `KraftstoffAnfrage.jsx` (le formulaire
//  qui bâtit `schichtInfo`), ni `repository.js` `einreichen` (qui étale
//  `...anfrage` sans y toucher) — n'écrit jamais `fgId` sur une demande.
//
//  CE BANC REJOUE LA VRAIE PORTE (`kraftstoffRepository.einreichen`, avec
//  EXACTEMENT les champs que l'écran envoie) pour trancher par le fait :
//  R15 a raison, R14 a mesuré un mécanisme qui existe dans la fonction, pas
//  un fait qui se produit dans la maison.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository } from "../../fahrgemeinschaft/repository.js";
import { gruppierbar } from "../plausibilitaet.js";

const TAG = "2026-09-07";
const ZIEL = "Worms Hbf";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const EQUIPAGE = (p = {}) => ({
  datum: TAG, baustelle: ZIEL, plaetze: 4,
  fahrer: { maId: "ma-anna", name: "Anna" },
  mitfahrer: [{ maId: "ma-bernd", name: "Bernd" }], ...p,
});

describe("transversal-frontieres-2 · R14 ↔ R15 — fgId n'est écrit par AUCUNE porte réelle", () => {
  it("une Fahrgemeinschaft CONFIRMÉE existe (R14, réel), mais la VRAIE soumission Kraftstoff ne porte jamais fgId", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(EQUIPAGE(), "EL");
    expect(fg.id).toBeTruthy();

    // Exactement le payload que `KraftstoffAnfrage.jsx` construit (repository.js
    // l.279 `einreichen`, spread `...anfrage`) — schichtInfo porte la Baustelle,
    // JAMAIS fgId. Deux équipiers de la MÊME Fahrgemeinschaft déposent chacun
    // leur demande pour le même jour, le même chantier.
    const dynImport = await import("../repository.js");
    const kraftstoffRepository = dynImport.kraftstoffRepository || dynImport.default;
    const a1 = await kraftstoffRepository.einreichen({
      maId: "ma-anna", name: "Anna", schichtId: "wk1_0_2",
      schichtInfo: { baustelle: ZIEL, datum: TAG }, fahrzeugId: "fz-1",
      betragVorschlag: 20,
    });
    const a2 = await kraftstoffRepository.einreichen({
      maId: "ma-bernd", name: "Bernd", schichtId: "wk1_0_2",
      schichtInfo: { baustelle: ZIEL, datum: TAG }, fahrzeugId: "fz-2",
      betragVorschlag: 18,
    });
    expect(a1.fgId).toBeUndefined();
    expect(a2.fgId).toBeUndefined();

    // Rejoué SANS fabriquer de fgId (contrairement au banc R14) : le groupe
    // retombe sur "baustelle" (fahrzeugId diffère entre les deux), JAMAIS
    // "fahrgemeinschaft" — la Fahrgemeinschaft confirmée n'a AUCUN effet ici.
    const g = gruppierbar([a1, a2], { nach: "baustelle" });
    expect(g).toHaveLength(1);
    expect(g[0].art).not.toBe("fahrgemeinschaft");
    expect(g[0].art).toBe("baustelle");

    // Et par défaut ("auto"), sans fgId, le point commun le plus précis
    // retombe sur "fahrzeug" (distinct pour les deux ⇒ AUCUN groupe) : la
    // Fahrgemeinschaft n'est jamais l'ancre, exactement ce que R15 affirme.
    const gAuto = gruppierbar([a1, a2]);
    expect(gAuto.find((x) => x.art === "fahrgemeinschaft")).toBeUndefined();
  });
});
