// ============================================================
//  A22 · PART CLIENT — DEUX HOMONYMES, DEUX CLÉS DE SEMAINE.
//
//  Le magasin keye la semaine d'un Mitarbeiter par `wKey(tag, name)`, c'est-à-dire
//  « <jour>_<nom> ». Deux personnes qui portent le MÊME nom partagent donc la même
//  entrée de conf et de conf2 : la réponse de l'une passe pour celle de l'autre.
//
//  Décision M4 du 14.11.2026 13:10Z (A22, migrations 433730 et 433735) : pour toute
//  entrée NEUVE, le client écrit « <jour>_<maId> » ; il continue de LIRE les anciennes
//  « <jour>_<nom> ». Même clé que le serveur : `ma:homonym_kein_namensrueckfall`, AUS.
//
//  AUS (défaut) : rien ne change, ni à l'écriture ni à la lecture. C'est la prod.
//  AN : l'écriture prend le maId quand il est connu — sans maId, on retombe sur le nom,
//  jamais sur rien. La lecture essaie le maId d'abord, puis le nom : les entrées écrites
//  avant l'allumage restent donc lisibles, et il n'y a aucune donnée à migrer.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { wKey } from "./logic.js";

export const A22_SCHALTER = "ma:homonym_kein_namensrueckfall";

/** L'interrupteur, lu sans jamais jeter : hors app, il vaut AUS. */
export function homonymKeinNamensrueckfallAn() {
  try { return schalterAn(A22_SCHALTER) === true; } catch { return false; }
}

const maIdText = (maId) => (maId === 0 || maId ? String(maId).trim() : "");

/** La clé d'ÉCRITURE d'une entrée neuve : le maId sous AN, le nom sinon. */
export function wKeyNeu(tag, name, maId) {
  const id = maIdText(maId);
  return homonymKeinNamensrueckfallAn() && id ? `${tag}_${id}` : wKey(tag, name);
}

/** Les clés de LECTURE, dans l'ordre : le maId d'abord, puis l'ancien format par le nom. */
export function wKeysLesen(tag, name, maId) {
  const alt = wKey(tag, name); const id = maIdText(maId);
  const neu = homonymKeinNamensrueckfallAn() && id ? `${tag}_${id}` : null;
  return neu && neu !== alt ? [neu, alt] : [alt];
}

/** L'entrée d'une semaine dans une carte (conf ou conf2), maId d'abord. */
export function eintragLesen(karte, tag, name, maId) {
  if (!karte || typeof karte !== "object") return undefined;
  for (const k of wKeysLesen(tag, name, maId)) {
    if (Object.prototype.hasOwnProperty.call(karte, k)) return karte[k];
  }
  return undefined;
}
