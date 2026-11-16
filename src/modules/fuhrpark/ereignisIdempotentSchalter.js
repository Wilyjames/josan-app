// ============================================================
//  T44 · 42 FZ-05 — UN DOUBLE ENVOI N'EST PAS DEUX TÜV.
//
//  CE QUI EST MESURÉ : `tuevNeu.js:44` appelle `fp.ereignisSpeichern({…})`
//  SANS clef d'idempotence. La porte du dépôt sait pourtant déjà se garder
//  (repository.js:689-692, D-IDEM, 14.10.2026 : « une clef déjà vue rend
//  l'écriture déjà faite, sans erreur rendue à l'appelant et sans second
//  effet ») — mais elle ne s'arme que si l'ÉMETTEUR frappe la clef. Les deux
//  autres émetteurs du module la frappent (FuhrparkBereich.jsx:1692 et 2092,
//  `clientRequestId: ruf()`) ; la boîte TÜV, non. Deux envois du même geste
//  — double clic, renvoi après un réseau lent — posent deux événements
//  « TÜV » au verlauf du véhicule.
//
//  CLÉ NEUVE, ÉTEINTE : `fuhrpark:ereignis_idempotent`.
//   AUS (absente, autre valeur, carte illisible) : aucune clef n'est frappée,
//     le champ n'est même pas posé sur l'envoi — exactement comme aujourd'hui.
//   AN : le geste porte sa clef. Elle est DÉRIVÉE du geste lui-même (véhicule,
//     nouvelle échéance, jour) et non tirée au sort : l'appelant est une
//     promesse rejouée depuis la boîte de lecture (FuhrparkBereich.jsx:1557),
//     il ne garde aucun état entre deux envois, donc une clef au hasard ne
//     dédoublonnerait rien. Deux fois le même TÜV le même jour = un
//     événement. Un AUTRE TÜV, ou le lendemain : une autre clef, un autre
//     événement — on ne colle jamais deux gestes différents.
//
//  Ce module ne lit ni n'écrit aucun magasin : il rend une chaîne, ou `null`.
//  Fiche : docs/schalter/fuhrpark-ereignis-idempotent.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const EREIGNIS_IDEMPOTENT_SCHALTER = "fuhrpark:ereignis_idempotent";

let forciert = null;

/** Vrai seulement si la carte porte la clef (ou si un banc l'a forcée). */
export function ereignisIdempotentAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(EREIGNIS_IDEMPOTENT_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clef, `null` rend la main à la carte. */
export function ereignisIdempotentSetzen(an) { forciert = an == null ? null : !!an; }

/**
 *  La clef de CE geste « nouveau TÜV », ou `null` — et `null` veut dire
 *  « n'ajoute pas le champ », pas « écris quand même ».
 *  @param fahrzeugId  le véhicule
 *  @param bis         la nouvelle échéance, en ISO (AAAA-MM-JJ)
 *  @param tag         le jour de l'envoi, en ISO
 */
export function tuevRufSchluessel(fahrzeugId, bis, tag) {
  if (!ereignisIdempotentAn()) return null;
  const f = String(fahrzeugId || "").trim(), b = String(bis || "").trim(), t = String(tag || "").trim();
  if (!f || !b || !t) return null;
  return `tuev:${f}:${b}:${t}`;
}

/** Le champ à étaler sur l'envoi : `{ clientRequestId }` sous AN, `{}` sous AUS. */
export function tuevRufFeld(fahrzeugId, bis, tag) {
  const ruf = tuevRufSchluessel(fahrzeugId, bis, tag);
  return ruf ? { clientRequestId: ruf } : {};
}
