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
import { gleicherName, namensSchluessel } from "../../lib/format.js";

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

/** Le maId d'une liste `faellige` : le PREMIER qui en porte un, jamais le premier tout court —
 *  une entrée sans maId ne doit pas voler la place (même règle que zuweisungStatusWocheId). */
export function maIdAusFaellige(faellige) {
  const mitId = (Array.isArray(faellige) ? faellige : []).find((f) => f && f.maId);
  return (mitId && mitId.maId) || null;
}

/** La clé d'une entrée DÉJÀ écrite, ou null. Dans l'ordre : le maId, puis le nom, puis —
 *  et c'est ce qui permet aux portes qui ne reçoivent PAS de maId (zuruecknehmen, rueck,
 *  erinnern) de retrouver une entrée écrite sous une clé par maId — le balayage des clés de
 *  CE jour dont l'entrée porte ce nom. Sous AUS, la clé par le nom existe toujours : aucun
 *  balayage n'a lieu. */
export function wKeySuchen(karte, tag, name, maId) {
  if (!karte || typeof karte !== "object") return null;
  const hat = (k) => Object.prototype.hasOwnProperty.call(karte, k);
  for (const k of wKeysLesen(tag, name, maId)) if (hat(k)) return k;
  if (!homonymKeinNamensrueckfallAn()) return null;
  // AUDIT PLANUNG 08.12 (B1) : maId CONNUE → pas de balayage par le nom, comme le lecteur pur
  // (lib/wochenEintrag.js, wochenEintragSchluessel). Le balayage rendait l'entrée « <tag>_<maId> »
  // d'une HOMONYME : la réponse de la seconde s'écrivait chez la première (et le serveur refuse au
  // compte Mitarbeiter ce « fremder Eintrag » : la seconde ne pouvait plus confirmer du tout).
  const id = maIdText(maId);
  if (id) { const klein = `${tag}_${namensSchluessel(id)}`; return hat(klein) ? klein : null; }
  const praefix = `${tag}_`;
  for (const k of Object.keys(karte)) {
    if (!k.startsWith(praefix)) continue;
    const e = karte[k];
    if (e && typeof e === "object" && e.name && gleicherName(e.name, name)) return k;
  }
  return null;
}

/** La clé à employer pour l'entrée d'une semaine dans une carte existante.
 *  Une entrée déjà écrite garde SA clé — on ne la dédouble jamais ; seule une entrée NEUVE
 *  prend la clé par maId, et seulement sous AN et si le maId est connu. */
export function wKeyFuerEintrag(karte, tag, name, maId) {
  return wKeySuchen(karte, tag, name, maId) || wKeyNeu(tag, name, maId);
}

/** Le nom à inscrire DANS l'entrée quand sa clé ne le porte plus — c'est lui qui permet à
 *  `wKeySuchen` de la retrouver sans maId. Sous AUS, ou sous une clé par le nom : rien. */
export function nameFuerEintrag(schluessel, tag, name) {
  return homonymKeinNamensrueckfallAn() && schluessel !== wKey(tag, name) ? { name } : {};
}

/** L'entrée d'une semaine dans une carte (conf ou conf2), maId d'abord. */
export function eintragLesen(karte, tag, name, maId) {
  if (!karte || typeof karte !== "object") return undefined;
  for (const k of wKeysLesen(tag, name, maId)) {
    if (Object.prototype.hasOwnProperty.call(karte, k)) return karte[k];
  }
  return undefined;
}
