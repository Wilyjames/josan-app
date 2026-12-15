// ============================================================
//  HOTFIX 15.12 (propriétaire : « corrige toi-même et mets en prod ») — clé client `hotfix:uhrzeit_lesen_1215`.
//  Fiche : docs/schalter/hotfix-uhrzeit-lesen-1215.md.
//
//  66 des 1 217 Schichten du plan (audit du 15.12, lecture seule) portent une heure que `splitUhrzeit` (format.js)
//  ne lit pas : elle rend [null, null] et `netMinutes` compte 0 min — au jumeau comme à la paie (sauf Ist « ok »).
//  Ce module lit SEULEMENT ce qui est sans ambiguïté, c'est-à-dire quand le début ET la fin sont écrits :
//   · des espaces dans l'heure : « 00: 00 - 08:00 », « 7 :30-16:00 » ;
//   · la notation « 09h00 », « 9H30 » ;
//   · le préfixe « Ab » / « AB » / « ab » suivi d'un intervalle complet : « Ab 08:50-17:00 », « AB 09h00 - 17h30 » ;
//   · les séparateurs « - », « – », « — » et « bis ».
//  NE RIEN INVENTER : une heure sans fin (« AB 08:00 », « 21:00 »), vide, ou impossible (heure > 24, minutes > 59,
//  24:xx) reste illisible ([null, null]) ; aucune durée par défaut.
//  Branché dans `splitUhrzeit` en complétant SA ligne : appelé SEULEMENT quand la lecture d'aujourd'hui rend
//  [null, null] ET que la clé est AN. Une heure déjà lisible ne change donc jamais de valeur ; clé AUS : jamais appelé.
//  Logique PURE (aucune lecture, aucune écriture, aucun import de format.js : pas de cycle).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_UHRZEIT_LESEN_SCHALTER = "hotfix:uhrzeit_lesen_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function uhrzeitLesenAn() {
  try { return schalterAn(HF_UHRZEIT_LESEN_SCHALTER) === true; } catch { return false; }
}

const ZEIT = String.raw`(\d{1,2})\s*[:.hH]\s*(\d{2})(?!\d)`;
const TRENNER = String.raw`\s*(?:-|–|—|bis(?![A-Za-zÄÖÜäöüß]))\s*`;
const MUSTER = new RegExp(String.raw`^(?:ab(?![A-Za-zÄÖÜäöüß])\s*)?` + ZEIT + TRENNER + ZEIT, "i");
const zeit = (h, m) => {
  const hh = +h, mm = +m;
  if (!(mm <= 59) || !(hh <= 24) || (hh === 24 && mm > 0)) return null;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

/**
 * La lecture complémentaire : une heure écrite → [von, bis] au format « HH:MM », ou [null, null] si le début ou la fin
 * manque ou n'est pas une heure. Jamais d'exception.
 */
export function uhrzeitLesen1215(u) {
  try {
    const s = String(u ?? "").replace(/\s+/g, " ").trim();
    const m = MUSTER.exec(s);
    if (!m) return [null, null];
    const von = zeit(m[1], m[2]), bis = zeit(m[3], m[4]);
    return von && bis ? [von, bis] : [null, null];
  } catch { return [null, null]; }
}
