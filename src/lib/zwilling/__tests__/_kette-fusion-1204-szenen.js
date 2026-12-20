// M10 (04.12, T12) zwilling:kette_fusion_1204 — LES SCÈNES du banc AUS à l'octet. Utilisées par le banc ET par la prise
// d'empreinte sur la BASE b65216a37e (prod ecb654f141 + T13 79caa9e894, AVANT tout changement de katalog.js et de NetzCockpit.jsx ;
// fixtures/zwilling-kette-fusion-1204-aus.json). Ce sont les scènes du lot T13 (sorties de katalog.js, du réseau, du lot L, de
// l'Entlastung, des garde-fous client ; rendus React des lots L et QV-2, dont le Cockpit de la Leitung), jouées sous les DEUX états
// de la clé zwilling:katalog_1204 (le catalogue du 28.11 et celui du 04.12) : le lot T12 ne doit changer aucune d'elles tant que
// sa clé n'est pas « an ». DONNÉES INVENTÉES (celles du lot T13).
import { SZENEN as T13_SZENEN, RENDER as T13_RENDER, KATALOG_1204_SCHALTER_NAME } from "./_katalog-1204-szenen.js";

export const FUSION_SCHALTER_NAME = "zwilling:kette_fusion_1204";
/** Les deux états du catalogue sous lesquels chaque scène est jouée. */
const KATALOG_STAND = Object.freeze({ k2811: {}, k1204: { [KATALOG_1204_SCHALTER_NAME]: "an" } });

/** nom → (carte) → texte : chaque scène T13 sous chaque état du catalogue. */
export const SZENEN = Object.freeze(Object.fromEntries(Object.entries(KATALOG_STAND).flatMap(([stand, basis]) => [
  ...Object.entries(T13_SZENEN).map(([n, f]) => [`${stand}_${n}`, (k) => f({ ...basis, ...k })]),
  ...Object.entries(T13_RENDER).map(([n, f]) => [`${stand}_rendu_${n}`, (k) => f({ ...basis, ...k })]),
])));
