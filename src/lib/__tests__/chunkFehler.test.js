// ============================================================
//  L'ÉCRAN BLANC APRÈS UN DÉPLOIEMENT — vu en production le 08.08.2026.
//
//  Message réel relevé dans la console de josan-cockpit.de :
//    Failed to fetch dynamically imported module:
//      https://josan-cockpit.de/assets/ProjekteBereich-D5j_lkT-.js
//
//  Le fichier avait disparu (nouveau build), le serveur SPA répondait
//  `index.html`, et l'absence de barrière d'erreur au-dessus de
//  `React.lazy` démontait toute l'application.
//
//  Ce banc fige les deux décisions : reconnaître CE défaut-là, et ne
//  jamais recharger en boucle.
// ============================================================
import { describe, it, expect } from "vitest";
import { istVeralteterChunk, darfNeuLaden, NEULADEN_ABSTAND_MS } from "../chunkFehler.js";

describe("istVeralteterChunk — reconnaître le fichier disparu", () => {
  // Les navigateurs ne disent pas la même chose. En manquer un, c'est
  // laisser l'écran blanc sur ce navigateur-là — et personne ne teste
  // avec Safari le jour du déploiement.
  const ECHTE_MELDUNGEN = [
    // Chromium — celui vu en production
    "Failed to fetch dynamically imported module: https://josan-cockpit.de/assets/ProjekteBereich-D5j_lkT-.js",
    // Chromium, l'autre message de la même panne
    'Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html".',
    // Firefox
    "error loading dynamically imported module",
    // WebKit / Safari
    "Importing a module script failed.",
    // Chromium ancien
    "Failed to load module script: The server responded with a non-JavaScript MIME type of \"text/html\". Strict MIME type checking is enforced for module scripts per HTML spec.",
  ];

  for (const m of ECHTE_MELDUNGEN)
    it(`reconnaît : « ${m.slice(0, 52)}… »`, () => {
      expect(istVeralteterChunk(new Error(m)), m).toBe(true);
    });

  it("accepte aussi une chaîne nue ou un évènement de rejet", () => {
    expect(istVeralteterChunk("Importing a module script failed.")).toBe(true);
    expect(istVeralteterChunk({ reason: "error loading dynamically imported module" })).toBe(true);
  });

  it("ne confond PAS avec une vraie erreur de l'écran", () => {
    // Recharger sur celles-ci masquerait un bug au lieu de le montrer.
    for (const m of [
      "Cannot read properties of undefined (reading 'filter')",
      "x is not a function",
      "NetworkError when attempting to fetch resource.",
      "Supabase: JWT expired",
    ]) expect(istVeralteterChunk(new Error(m)), m).toBe(false);
  });

  it("ne lève pas sur null / undefined / objet vide", () => {
    expect(istVeralteterChunk(null)).toBe(false);
    expect(istVeralteterChunk(undefined)).toBe(false);
    expect(istVeralteterChunk({})).toBe(false);
  });
});

describe("darfNeuLaden — ne jamais tourner en boucle", () => {
  const T = 1_000_000;

  it("recharge au premier échec", () => {
    expect(darfNeuLaden({ zuletzt: 0, jetzt: T, online: true })).toBe(true);
  });

  it("REFUSE juste après un rechargement — un build cassé bouclerait", () => {
    expect(darfNeuLaden({ zuletzt: T - 1000, jetzt: T, online: true })).toBe(false);
    expect(darfNeuLaden({ zuletzt: T - NEULADEN_ABSTAND_MS, jetzt: T, online: true })).toBe(false);
  });

  it("réautorise passé le délai — un second déploiement doit rester réparable", () => {
    expect(darfNeuLaden({ zuletzt: T - NEULADEN_ABSTAND_MS - 1, jetzt: T, online: true })).toBe(true);
  });

  it("REFUSE hors ligne — recharger jetterait l'utilisateur dehors sans rien réparer", () => {
    expect(darfNeuLaden({ zuletzt: 0, jetzt: T, online: false })).toBe(false);
  });

  it("un navigateur qui ne dit rien sur le réseau ne bloque pas la réparation", () => {
    expect(darfNeuLaden({ zuletzt: 0, jetzt: T })).toBe(true);
  });
});
