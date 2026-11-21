// ============================================================
//  Nuit 21.11.2026 · M8.personal — n°94 (M6 17bu, voie b) · LA SIGNATURE DU BRETT PORTE LA VERSION VUE.
//
//  « gelesen & verstanden ✓ » comptait si l'INSTANT de la signature (horloge du
//  téléphone) venait après le dernier changement de fond (`inhaltGeaendertAm`,
//  horloge du bureau, logic.js `lesungGueltig`). Deux horloges : bureau en
//  avance, la signature était écrite, pas comptée, le bouton revenait sans un
//  mot. Corriger ou antidater l'heure (voie a) est REFUSÉ : une attestation ne
//  porte pas une fausse heure.
//
//  Sous la clé : la signature s'écrit `{ wann, stand }` — `wann` l'heure vraie de
//  l'appareil, `stand` le `inhaltGeaendertAm` de la version que l'écran
//  montrait (le crochet le lit dans la liste AFFICHÉE, il ne relit pas au clic).
//  Elle compte si cette version est encore celle en vigueur ; un changement de
//  fond la fait tomber comme aujourd'hui. Aucune comparaison d'horloges.
//  La règle serveur (trg_15 : « sa propre marque, par Aushang ») juge la clé,
//  pas la forme de la valeur ; le miroir (anschlag_kv_eintraege) est jsonb.
//
//  LECTURE des deux formes, indépendante de la clé : une chaîne se juge comme
//  aujourd'hui ; un objet par sa version. Éteindre la clé n'invalide donc
//  aucune signature déjà posée. `lesungZeit` rend l'heure d'une signature pour
//  le journal et l'écran.
//  Module propre : logic.js, repository.js et hooks.js sont cités par numéro.
//
//  INTERRUPTEUR `anschlaege:version_signiert_1121`, AUS :
//   · AUS (défaut, pas d'entrée, toute valeur autre que « an ») : aujourd'hui,
//     octet pour octet — la signature est une chaîne ISO ;
//   · « an » : la signature porte la version vue.
//  Fiche : docs/schalter/anschlaege-version-signiert-1121.md
//  Banc : src/__tests__/nuit-1121-personal/brett-version-signiert-n94.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const VERSION_SIGNIERT = "anschlaege:version_signiert_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function versionSigniertAn() { try { return schalterAn(VERSION_SIGNIERT) === true; } catch { return false; } }

const istObjekt = (v) => !!v && typeof v === "object";

/** L'heure d'une signature (chaîne ou objet), ou `null`. */
export function lesungZeit(v) { return istObjekt(v) ? (v.wann || null) : (v || null); }

/** Une signature-objet porte-t-elle sur la version en vigueur (`stand`, ou null) ? */
export function gesehenGueltig(stand, v) {
  if ("stand" in v) return (v.stand || null) === (stand || null);
  if (!stand) return !!v.wann;
  return !!v.wann && String(v.wann) > String(stand);
}

/** La valeur à écrire. AUS, ou version inconnue : la chaîne d'aujourd'hui. */
export function signaturWert(wann, stand) {
  return versionSigniertAn() && stand !== undefined ? { wann, stand: stand || null } : wann;
}

/** La version que l'écran montre pour cet avis (sa liste), ou `undefined` si l'avis n'y est pas. */
export function gesehenerStand(liste, id) {
  const a = (liste || []).find((x) => x && x.id === id);
  return a ? (a.inhaltGeaendertAm || null) : undefined;
}
