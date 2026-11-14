// ============================================================
//  ST-18 (train 42, C2b Statistik ; audit-lohn, mineur « jamais écrit ») — L'ESTIMATION DE LA SEMAINE SUIT LA RÈGLE DE PAIE.
//
//  Le bandeau « 🕒 … h geplant · Lohn ≈ … » du Wochenplan (App.jsx, DispoFalte « Kosten ») somme `lohnVoll` Schicht
//  par Schicht. Or la paie (D1 du 13.11, interrupteur `lohn:uez_je_tag`) juge l'ÜZ 25 % PAR JOUR CIVIL : deux
//  Schichten de 6 h le même jour font 4 h d'ÜZ. Chaque Schicht seule n'en fait aucune, donc le bandeau les
//  oubliait. La Statistik passe par `buildGeld` (lib/geld.js), qui suit déjà la règle (l.546) ; le bandeau, non.
//
//  Même interrupteur que la paie, pour que l'estimation et la paie ne divergent jamais :
//   · `lohn:uez_je_tag` AUS (défaut, comme la paie) : les Einsätze reviennent tels quels (même tableau), ÜZ par Schicht ;
//   · EIN : chaque Einsatz porte `uezVorlaufMin` (les minutes de la même personne, le même jour, avant lui),
//     comme dans berechneLohnMonat et nachweisMonat.
//  `datumVon(x)` : la date civile d'un Einsatz qui n'en porte pas (le bandeau : dayDate(week.monday, x.tag)).
// ============================================================
import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { mitUezTagesVorlauf } from "../../lib/lohn.js";

export function schaetzungsEinsaetze(ev, datumVon = null) {
  if (!lohnMineurAn(LOHN_MINEURS.UEZ_JE_TAG)) return ev;
  const mitDatum = (ev || []).map((x) => (!x || x.date || !datumVon) ? x : { ...x, date: datumVon(x) });
  return mitUezTagesVorlauf(mitDatum);
}
