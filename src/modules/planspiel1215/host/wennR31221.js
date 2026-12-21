// ============================================================
//  PLANSPIEL · L5 P-V2-WENN-R3 (compte 3, 21.12.2026, ordre n°138 ; décision R3 du Chef, n°116 / n°142) — le lieu « Probe »
//  de la ville (org.sim, « probiert vorher aus », le signe de la question « Wenn? ») ouvre les écrans R3 qui existent déjà dans
//  la Zwilling-Steuerung (zwillingRegler/etape7/ReglerSeite.jsx : Szenarien, Vergleich avec Inverse et Choix/Rang, Krise avec
//  Krise réelle et Fristen, Digitaler Zwilling en 4 modes avec Organisation, KatalogVergleich), MONTÉS dans la couche des
//  intérieurs (host/innenSchicht.jsx), sur le modèle de la Zentrale (E6, host/montagen.js#zentraleWas) et du lieu « Zeit » (L3).
//  Aucun écran n'est réécrit, ReglerSeite.jsx n'est pas touché : la vue host/WennR3Ansicht1221.jsx ne fait que les poser.
//  Parties du concept : §1.2, §1.4, §2.4, §2.5, §8.1, §8.2, §8.3, §8.4, §8.5, §10.3, §10.7.
//  Clé planspiel:v2_wenn_r3_1221, livrée AUS (absente, ≠ « an ») : wennR3Was rend null → le clic sur « Probe » ouvre ce qu'il
//  ouvrait hier (la fiche), rien n'est lu ni chargé : la ville identique à l'octet.
//  Droits : la Leitung (chefin, master ; même règle que la Zentrale E6 : rechtOderListe1219("sonder.vollzugriff")) ; un autre
//  profil : null → hier. Rien n'est écrit. Aucune lecture ici : chaque écran monté lit lui-même, sous SA clé ; une clé d'écran
//  AUS → la vue le dit (« ausgeschaltet »), jamais une donnée inventée montrée comme réelle. Aucune clé n'est allumée ici.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";

export const WENN_R3_SCHALTER = "planspiel:v2_wenn_r3_1221";
export const WENN_R3_ELEMENT = "org.sim";
export const WENN_R3_DOMAENE = "wennr3";
/** Le lien de la vue vers l'intérieur d'hier du lieu (s'il en a un) : le moteur le résout sans le montage. */
export const WENN_R3_OBJEKTE = "wennr3:objekte";

const sicher = (an, k) => { try { return an(k) === true; } catch { return false; } };
const txt = (v) => (v == null ? "" : String(v).trim());

/** La clé « an » strict ET un profil de la Leitung (toute erreur → AUS). */
export function wennR3An(profil, an = schalterAn) {
  if (!sicher(an, WENN_R3_SCHALTER)) return false;
  try { return rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true; } catch { return false; }
}

/** Ce qu'un clic sur `id` ouvre : le lieu « Probe » → les écrans R3 ; sinon null (clé AUS, autre élément, autre profil). */
export function wennR3Was(id, { profil = null, an = schalterAn } = {}) {
  if (txt(id) !== WENN_R3_ELEMENT || !wennR3An(profil, an)) return null;
  return { art: "innen", ref: { domaene: WENN_R3_DOMAENE } };
}

/** Les deux lectures serveur EXISTANTES de KatalogVergleich (zwilling_katalog_lesen, zwilling_autonomie_lesen ; lecture seule),
 *  noms écrits en toutes lettres ; client chargé au premier appel, comme les autres lectures de l'hôte (innenQuellen1220.js).
 *  La vue les reçoit par le modèle de l'intérieur (`porten`) : elle n'importe jamais le client serveur. */
const lies = async (f) => { const { supabase } = await import("../../../supabase.js"); const { data, error } = await f(supabase); if (error) throw error; return data; };
export const WENN_R3_PORTEN = Object.freeze({
  katalog: () => lies((sb) => sb.rpc("zwilling_katalog_lesen", {})),
  autonomie: () => lies((sb) => sb.rpc("zwilling_autonomie_lesen", {})),
});

/** L'entrée de la couche : aucun calcul ici (les écrans montés lisent eux-mêmes). `objekte` : le lieu a un intérieur d'hier. */
export function wennR3Lesen(ref, { profil = null, heute = null, an = schalterAn, objekte = false } = {}) {
  if (!wennR3An(profil, an)) return { art: "aus", domaene: WENN_R3_DOMAENE };
  return { art: "innen", domaene: WENN_R3_DOMAENE, modell: { titel: "Probe · Was wäre, wenn?", heute: txt(heute) || null, objekte: objekte === true ? WENN_R3_OBJEKTE : null, porten: WENN_R3_PORTEN }, anker: (ref && ref.anker) || null };
}
