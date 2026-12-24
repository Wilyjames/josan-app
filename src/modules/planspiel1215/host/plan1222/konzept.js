// La clé du plan seule (planspiel:plan_konzept_1222), sans la ville : qui ne lit que la clé (stunde/anschluss.js, donc Josan au téléphone) n'atteint plus stadt.js ni Einstellen.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function planKonzeptAn(an = schalterAn) {
  try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; }
}
