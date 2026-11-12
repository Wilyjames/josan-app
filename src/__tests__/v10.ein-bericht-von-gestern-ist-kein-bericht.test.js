// ============================================================
//  V10 · UN RAPPORT D'HIER N'EST PAS LE RAPPORT DE CE TOUR.
//
//  12.09.2026, ordre de le propriétaire : « corrige tout les erreus au fur et a mesure ».
//
//  CE QUE LA MESURE A TROUVÉ. Le 01.10, l'Anfrage nr 29 de M13 est sortie OHNE :
//  « la recette n'a pas rendu de verdict pour ce geste ». Le coureur n'avait en
//  réalité écrit AUCUN rapport pour ce tour ; le fichier lu,
//  `VT2609-RZ-m13-rz-ma-kraftstoff-anfrage.json`, datait de 16 h 56 et portait
//  les gestes du 25.09. Le verdict accusait donc la recette d'un silence qui
//  n'était pas le sien, et le vrai fait — le lanceur n'a rien joué — restait tu.
//
//  POURQUOI C'EST BIEN PIRE QU'UN ROUGE MAL FORMULÉ. Le fichier est nommé par le
//  PROFIL et la RECETTE, jamais par le JOUR. Quand on rejoue un jour déjà joué,
//  le vieux rapport porte exactement les mêmes identifiants de geste. Une mesure
//  `geste:<id>` en PASS y aurait été relue comme le verdict du tour en cours :
//  la campagne aurait inscrit un VERT pour une mesure qui n'a jamais eu lieu.
//  C'est la onzième forme du faux vert, et c'est la plus silencieuse de toutes —
//  rien, nulle part, ne l'aurait signalée.
//
//  CE QUE CE BANC TIENT. Qu'un rapport antérieur au lancement ne compte pas, et
//  que la marge d'une seconde (les systèmes de fichiers arrondissent) ne serve
//  jamais à laisser passer un rapport de la veille.
// ============================================================
import { describe, it, expect } from "vitest";
import { rapportIstFrisch } from "../../scripts/v10/kampagne/spielen.mjs";

const T0 = 1_757_700_000_000; // un lancement quelconque, en ms

describe("la fraîcheur d'un rapport", () => {
  it("accepte un rapport écrit pendant le tour", () => {
    expect(rapportIstFrisch(T0 + 1, T0)).toBe(true);
    expect(rapportIstFrisch(T0 + 45_000, T0)).toBe(true);
  });

  it("accepte la seconde de marge — un système de fichiers qui arrondit ne doit pas tout jeter", () => {
    expect(rapportIstFrisch(T0 - 999, T0)).toBe(true);
    expect(rapportIstFrisch(T0 - 1000, T0)).toBe(true);
  });

  it("REFUSE ce qui précède la marge : au-delà, c'est un autre tour", () => {
    expect(rapportIstFrisch(T0 - 1001, T0)).toBe(false);
  });

  it("refuse le cas réel : un rapport de 16 h 56 pour un tour de 20 h 05", () => {
    const seize56 = Date.UTC(2026, 8, 12, 14, 56, 45);
    const vingt05 = Date.UTC(2026, 8, 12, 18, 5, 0);
    expect(rapportIstFrisch(seize56, vingt05)).toBe(false);
  });

  it("refuse un rapport de la veille, quel que soit son contenu", () => {
    expect(rapportIstFrisch(T0 - 24 * 3600 * 1000, T0)).toBe(false);
  });
});
