// ============================================================
//  L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 (compte 3, ordre n°138, carte K-PLANSPIEL-CARTE §1.3, §15.1, §15.2, §18.6) —
//  le lieu « Gedächtnis » de la ville (org.gedaechtnis) MONTE les écrans V2 qui existent déjà hors du Planspiel :
//   · Ergebniskontrolle (src/modules/v2/ansicht/ergebnis, Zwilling-Steuerung) : le bilan du soir, les six niveaux de preuve,
//     la fiche de la leçon — sous SA clé concept:v2_ergebnis_1218 (et concept:v2_ergebnis_echt_1219 pour les données réelles) ;
//   · Nutzen für Josan (src/modules/v2/ansicht/nutzen, écran Pilot) : la mesure de l'intérêt — sous SA clé
//     concept:v2_ecran_nutzen_1219 et pour la Geschäftsführung / l'Administrator seulement.
//  Clé planspiel:v2_gedaechtnis_ort_1221, livrée AUS (absente, illisible, ≠ « an ») : `gedaechtnisOrtWas` rend null, le clic
//  ouvre l'intérieur d'hier (la famille « Gedächtnis » du Zwilling), rien n'est chargé — la ville à l'octet.
//  AN (et Leitung : chefin, master, les mêmes que la Zwilling-Steuerung) : le clic ouvre « Gedächtnis » = les deux écrans V2 en
//  haut, puis l'intérieur d'hier (ses maisons, ses Abläufe) en dessous. Rien n'est recodé, rien n'est écrit ; une lecture
//  tombée dit « nicht gelesen ». Les autres profils : l'intérieur d'hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";

export const GEDAECHTNIS_ORT_SCHALTER = "planspiel:v2_gedaechtnis_ort_1221";
export const GEDAECHTNIS_ORT_DOMAENE = "gedaechtnis_ort";
/** Les lieux de la ville qui ouvrent le Gedächtnis V2 (la famille « gedaechtnis » de lesen/innen/zwilling.js). */
export const GEDAECHTNIS_ORT_EINGANG = Object.freeze(["org.gedaechtnis"]);

const txt = (v) => (v == null ? "" : String(v).trim());

/** La clé ET un profil de la Leitung (la Zwilling-Steuerung, où les écrans vivent aujourd'hui). */
export function gedaechtnisOrtAn(profil, an = schalterAn) {
  let k = false; try { k = an(GEDAECHTNIS_ORT_SCHALTER) === true; } catch { k = false; }
  if (!k) return false;
  try { return rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true; } catch { return false; }
}

/** Ce qu'un clic sur `id` ouvre ; null = pas le Gedächtnis, ou clé AUS, ou hors Leitung (l'intérieur d'hier). */
export function gedaechtnisOrtWas(id, { profil = null, an = schalterAn } = {}) {
  if (!GEDAECHTNIS_ORT_EINGANG.includes(txt(id)) || !gedaechtnisOrtAn(profil, an)) return null;
  return { art: "innen", ref: { domaene: GEDAECHTNIS_ORT_DOMAENE, ziel: txt(id) } };
}

/**
 * La lecture du lieu : l'intérieur d'hier (`zwillingLesen` = innen.js#innenLesen sur { domaene: "zwilling", ziel }), gardé tel quel
 * sous les écrans V2 ; sa clé AUS ou sa lecture tombée → un modèle vide qui le DIT (« nicht gelesen »), jamais inventé.
 * Les écrans V2 lisent eux-mêmes, par leurs propres portes, à leur montage (rien ici).
 */
export async function gedaechtnisOrtLesen(ref, { profil = null, heute = null, zwillingLesen = null } = {}) {
  const ziel = txt(ref && ref.ziel) || GEDAECHTNIS_ORT_EINGANG[0];
  let z = null;
  try { z = typeof zwillingLesen === "function" ? await zwillingLesen({ domaene: "zwilling", ziel }) : null; } catch { z = null; }
  const basis = z && z.art === "innen" && z.modell && typeof z.modell === "object" ? z.modell
    : { domaene: "zwilling", stand: { heute: heute || "nicht gelesen", kw: "nicht gelesen" }, nichtGelesen: ["Inneres des Zwillings: nicht gelesen"] };
  const modell = { ...basis, titel: "Gedächtnis", v2Gedaechtnis: { profil: txt(profil) || null } };
  return { art: "innen", domaene: GEDAECHTNIS_ORT_DOMAENE, modell, ziel, anker: null, filter: null };
}
