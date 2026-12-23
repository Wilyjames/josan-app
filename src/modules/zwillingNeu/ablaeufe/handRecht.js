// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : ce profil peut-il donner son oui à ce pas d'une chaîne ? Les règles d'aujourd'hui, celles de plan1222/hand/kettePorten.js.
//  Seulement pour montrer le bon bouton : à l'écriture, la porte de l'app juge de nouveau, puis le serveur.
import { definitionVon, darfBereichFuer } from "../../../lib/ketten/repository.js";
import { darfKetteSteuern } from "../../ketten/steuerung.js";
import { handAn } from "../../planspiel1215/host/plan1222/hand/fenster.js";
const PLAN = "plan_ersetzen";   // ce pas change le Wochenplan : il se fait là où la semaine est chargée
/** → (kettenCode, schritt, stand) => bool, avec `.nein` (peut-il arrêter une chaîne ?), ou null si la main de l'app est éteinte. */
export function handRecht(drole, { an = handAn } = {}) {
  if (!an() || !drole) return null;
  const darf = darfBereichFuer(drole);
  const recht = (kette, schritt, stand) => {
    if (!schritt || !schritt.code || schritt.code === PLAN) return false;
    const def = definitionVon(kette, {}), d = def && def.schritte.find((s) => s.code === schritt.code);
    return !!d && !/lohn/i.test(`${d.bereich} ${d.traeger}`) && darf(d.bereich) === true && (stand !== "fehlgeschlagen" || darfKetteSteuern(drole) === true);
  };
  recht.nein = darfKetteSteuern(drole) === true;   // arrêter toute la chaîne : le droit « Handlungsketten », le même que sur « Lage »
  return recht;
}
