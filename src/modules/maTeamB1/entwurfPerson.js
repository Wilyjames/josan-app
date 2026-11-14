// AUDIT2-1113 (fiche M1.a2-ma, remarque groupée ; OUI M1 08:10Z) — le brouillon d'un fil Baustelle / privé (TeamFil) était
// rangé sous « konv:<id> », commun à toutes les personnes du même appareil : sur un téléphone partagé, la personne
// suivante retrouvait le texte non envoyé de la précédente. Interrupteur read_from["team:entwurf_je_person"] = "an"
// (docs/schalter/team-entwurf-je-person.md). AUS (Standard, Prod) : clé d'avant. EIN : la clé porte la personne.
import { schalterAn } from "../../data/backendFlag.js";

export const ENTWURF_PERSON_SCHALTER = "team:entwurf_je_person";
const an = () => { try { return schalterAn(ENTWURF_PERSON_SCHALTER); } catch { return false; } };

/** Suffixe de la clé de brouillon : "" sous AUS (ou sans personne), ":<michId>" sous EIN. */
export function entwurfPerson(michId, istAn = an()) {
  return istAn && michId ? ":" + String(michId) : "";
}
