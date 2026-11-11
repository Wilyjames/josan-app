// ============================================================
//  LOT K 2 (11.11.2026) — LE REFUS D'UNE COLLISION SE NOMME.
//
//  `state:lohnkonfig` et `state:lohnkonditionen` s'écrivent en CAS de la clé
//  entière (lib/umzug/zeileA.js l. 149, lib/umzug/d7Zeilen.js l. 49). La file du
//  magasin relit et rejoue la geste (`seriellesRepository`, jusqu'à 10 essais) :
//  le changement d'un AUTRE champ par quelqu'un d'autre passe donc sans bruit.
//  Quand le refus remonte quand même (essais épuisés, relecture tombée), l'écran
//  disait « Kondition nicht gespeichert » — le même mot que pour une panne, sans
//  dire qu'un collègue venait d'écrire ni quoi faire.
//
//  Une phrase, la même pour les deux écrans : elle nomme ce qui a été touché, dit
//  que la valeur du serveur a été relue, et que la saisie attend dans le champ.
// ============================================================
import { istKollision } from "../../lib/storage.js";

/** Le refus est-il une collision (un autre poste a écrit entre la lecture et l'écriture) ? */
export const istLohnKollision = (e) => istKollision(e);

/** La phrase du refus. `was` : le libellé de ce qui a été saisi (« Ziel-Wochenstunden », « Kondition »…). */
export function lohnKollisionText(was) {
  const w = String(was == null ? "" : was).trim() || "Die Einstellung";
  return `${w} wurde gerade von jemand anderem geändert — neu geladen, bitte erneut eintragen.`;
}
