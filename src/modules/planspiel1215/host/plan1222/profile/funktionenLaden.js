// PLANSPIEL · PLAN 1222 · profile/ — les trois lectures EXISTANTES du plan de Vertretung (Leitung ; le serveur rejuge). À part : chargées à l'ouverture de l'onglet.
import { vertretungRepository, tagesberichtRepository } from "../../../../tagesbericht/repository.js";
import { tagesberichtVertretungAn } from "../../../../tagesbericht/schalter.js";
import { kontenNamenLesen } from "../../../../tagesbericht/kontenNamen.js";
export const LADEN = Object.freeze({ plan: (z) => (tagesberichtVertretungAn() === true ? vertretungRepository.planLesen(z) : null), stamm: () => tagesberichtRepository.stammLesen(), namen: () => kontenNamenLesen() });
