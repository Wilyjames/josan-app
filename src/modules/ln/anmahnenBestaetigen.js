// ============================================================
//  22.11.2026 · M8 · E2 — « FEHLENDE ANMAHNEN » DEMANDE AVANT D'ENVOYER,
//  DANS LA VUE LN-MANAGEMENT AUSSI.
//
//  La vue classique (`legacy/App.jsx`, `anmahnen`, ÉCRITURE ⑥) pose la
//  question « Fehlende LN anmahnen? » avant d'écrire la moindre lettre. La vue
//  LN-Management (`useLnManagement.anmahnen`, `modules/ln/hooks.js`) écrivait
//  les mêmes App-Mitteilungen dans la boîte de chaque Sakra et de chaque
//  équipe sans rien demander : un clic distrait, N lettres à N personnes.
//  Mesuré par E2 sur le lot l4c-d2 @1a04d3d858 (LAUF 4 D2), rouge sur 1b24a72e31.
//
//  CLÉ NEUVE, ÉTEINTE : `ln:anmahnen_bestaetigen_1122`.
//   AUS (absente, autre valeur, carte illisible) : `anmahnenFreigegeben` rend
//     `true` sans rien demander — le geste d'aujourd'hui, octet pour octet.
//   AN : s'il y a au moins une lettre construite, la boîte de la maison
//     (`lib/frage.js`) demande, avec le nombre EXACT de lettres et les
//     chantiers ; « Abbrechen » rend `false` et l'appelant n'écrit rien.
//     Zéro lettre : aucune question (le toast « Nichts anzumahnen » d'hier).
//
//  Fiche : docs/schalter/ln-anmahnen-bestaetigen-1122.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { frage } from "../../lib/frage.js";
import { tt } from "../../i18n.js";

export const ANMAHNEN_BESTAETIGEN_SCHALTER = "ln:anmahnen_bestaetigen_1122";

/** AUS par défaut ; une carte illisible vaut AUS. */
export function anmahnenBestaetigenAn() {
  try { return schalterAn(ANMAHNEN_BESTAETIGEN_SCHALTER); } catch { return false; }
}

/** Vrai si l'envoi peut partir : clé AUS, rien à envoyer, ou « Anmahnen » confirmé.
 *  `total` = lettres réellement construites ; `orte` = chantiers qu'elles couvrent. */
export async function anmahnenFreigegeben({ total = 0, orte = [] } = {}) {
  if (!total || !anmahnenBestaetigenAn()) return true;
  const ja = await frage({
    titel: tt("Fehlende LN anmahnen?"), gefahr: false,
    text: `${total} ${tt("Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team.")}`,
    details: (orte || []).filter(Boolean).join(", ") || undefined,
    okLabel: tt("Anmahnen"),
  });
  return !!ja;
}
