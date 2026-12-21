// ============================================================
//  PLANSPIEL · L3 P-V2-ZEIT-ORT (compte 3, 21.12.2026, ordre n°138) — le lieu « Zeit » de la ville (ort.zeit) ouvre l'écran
//  Zeit V2 qui existe déjà hors du Planspiel (v2/ansicht/zeit/V2ZeitBand.jsx#ZeitAnsicht, v2/ansicht/zeitluecken1220/*,
//  v2/ansicht/prognose134), MONTÉ dans la couche des intérieurs (host/innenSchicht.jsx), sur le modèle de la Zentrale (E6,
//  host/montagen.js#zentraleWas). Aucun écran n'est réécrit : la vue host/ZeitOrtAnsicht1221.jsx ne fait que les poser.
//  Parties du concept : §2.3 (−53 et « machbar » ensemble), §13.2 (vier Daten), §13.4 (Prognose gegen Ist), §13.5 (Prognose
//  gerecht), §13.6 (Folgewoche, Variante ursprünglich / neu berechnet), §16.8 (ein Motor « neu rechnen / neue Zustimmung »).
//  Clé planspiel:v2_zeit_ort_1221, livrée AUS (absente, ≠ « an ») : zeitOrtWas rend null → le clic sur « Zeit » ouvre ce
//  qu'il ouvrait hier (la fiche), rien n'est lu ni chargé : la ville identique à l'octet.
//  Droits : la Leitung (chefin, master ; même règle que la Zentrale E6 : rechtOderListe1219("sonder.vollzugriff")) ;
//  un autre profil : null → hier. Rien n'est écrit. Aucune lecture ici : les cartes montées lisent elles-mêmes, chacune
//  sous SA clé ; clé de lecture AUS → « nicht gelesen » (jamais une donnée inventée montrée comme réelle).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";

export const ZEIT_ORT_SCHALTER = "planspiel:v2_zeit_ort_1221";
export const ZEIT_ORT_ELEMENT = "ort.zeit";
export const ZEIT_ORT_DOMAENE = "zeitort";
/** Le lien de la vue vers l'intérieur d'hier du lieu (l'univers générique de « ort.zeit ») : le moteur le résout sans le montage. */
export const ZEIT_ORT_OBJEKTE = "zeitort:objekte";
/** La vue du lieu, chargée par le moteur (host/innenMotor.jsx#ansichtMit) à la première ouverture — hors du registre ANSICHTEN
 *  (sa liste exacte est figée par le banc gedaechtnis-ort-1221). */
export const ZEIT_ORT_ANSICHT = () => import("./ZeitOrtAnsicht1221.jsx");

const sicher = (an, k) => { try { return an(k) === true; } catch { return false; } };
const txt = (v) => (v == null ? "" : String(v).trim());

/** La clé « an » strict ET un profil de la Leitung (toute erreur → AUS). */
export function zeitOrtAn(profil, an = schalterAn) {
  if (!sicher(an, ZEIT_ORT_SCHALTER)) return false;
  try { return rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true; } catch { return false; }
}

/** Ce qu'un clic sur `id` ouvre : le lieu « Zeit » → l'écran Zeit V2 ; sinon null (clé AUS, autre élément, autre profil). */
export function zeitOrtWas(id, { profil = null, an = schalterAn } = {}) {
  if (txt(id) !== ZEIT_ORT_ELEMENT || !zeitOrtAn(profil, an)) return null;
  return { art: "innen", ref: { domaene: ZEIT_ORT_DOMAENE } };
}

/** L'entrée de la couche : aucun calcul ici (les cartes montées lisent elles-mêmes). `heute` : le jour de la lecture de l'hôte ;
 *  `objekte` : le lieu a un intérieur d'hier (la vue offre alors « Alle Objekte des Orts », ZEIT_ORT_OBJEKTE). */
export function zeitOrtLesen(ref, { profil = null, heute = null, an = schalterAn, objekte = false } = {}) {
  if (!zeitOrtAn(profil, an)) return { art: "aus", domaene: ZEIT_ORT_DOMAENE };
  return { art: "innen", domaene: ZEIT_ORT_DOMAENE, modell: { titel: "Zeit", heute: txt(heute) || null, objekte: objekte === true ? ZEIT_ORT_OBJEKTE : null }, anker: (ref && ref.anker) || null };
}
