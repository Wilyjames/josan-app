// C2-PLAN-QUELLEN 1222 — pourquoi une lecture de host/quellen.js rend null SANS échec : le droit du profil, ou une clé éteinte.
// Les règles sont celles des lectures elles-mêmes (quellen.js LESER, ereignisStart.js, freigabe1216.js) : aucun droit décidé ici.
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { lesenDarf } from "../../../../../lib/planspielRechtPult1223.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { ereignisStartAn, ereignisStartDarf } from "../../../../zwillingRegler/q2rest/ereignisStart.js";
import { verteilungAn } from "../../../../zwillingRegler/stand.js";
import { zwillingBuero } from "../../../../zwillingRegler/freigabe1216.js";

const RECHT = Object.freeze({ zustand: "kein_recht", grund: "recht", nochmal: false });
const AUS = Object.freeze({ zustand: "aus", grund: "aus", nochmal: false });
export function warumNull(name, profil) {
  try {
    if (name === "autonomie" || name === "modelle") return lesenDarf(rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG)) ? null : RECHT;
    if (name === "ereignisStarts") return !ereignisStartDarf(profil) ? RECHT : !ereignisStartAn() ? AUS : null;
    if (name === "verteilung") return !verteilungAn() ? AUS : zwillingBuero() === false ? RECHT : null;
  } catch { /* règle illisible : c'est un échec, dit comme tel */ }
  return null;
}
