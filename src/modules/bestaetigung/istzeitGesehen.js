// ============================================================
//  M8.material · nuit 21.11.2026 (n°237 b, OUI de M3 POUR CODER — ulyq). DURCH-1 : la Bestätigung
//  rattrapée par la Lohnbuchhaltung (`antwortDurchIstzeit`, clé lohn:ist_schritte_schreiben_1117,
//  AUS — exception n°253, aucun allumage) n'envoyait pas ce qu'elle avait VU.
//
//  `istSchritteNachholen` lit la semaine, voit la Schicht « offen », puis appelle la porte : entre
//  les deux, le Mitarbeiter (ou la Disposition) peut avoir répondu — refus compris. La porte
//  écrivait « bestätigt » en procuration par-dessus. Désormais l'appelant joint `gesehen` (le statut BRUT
//  qu'il a lu, `istzeitStandAus` sur son instantané) ; la porte relit state:conf2 DANS sa file (seriellesRepository) et refuse, rien
//  d'écrit, si la Schicht n'est plus dans cet état. Sans `gesehen` : la porte ne juge pas (hier).
//  Aucune clé neuve : la porte entière n'existe que sous lohn:ist_schritte_schreiben_1117.
//  Fichier à part : istzeitTor.js et istSchritte.js sont cités par numéro de ligne.
// ============================================================
import { sGet } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { wKey } from "./logic.js";
import { wKeySuchen } from "./homonymSchluessel.js";
import { tt } from "../../i18n.js";

export const ISTZEIT_INZWISCHEN = "Die Bestätigung wurde inzwischen gesetzt — nichts wurde geändert ; bitte neu ansehen.";

/** Le statut BRUT de la Schicht dans des cartes données ({ conf, conf2 }) : la réponse de conf2, sinon la
 *  semaine v1 confirmée, sinon « offen ». Pur : l'appelant le calcule sur l'instantané qu'il a lu. */
export function istzeitStandAus(karten, { tag, name, maId, schichtKey } = {}) {
  const conf = (karten && karten.conf) || {}, conf2 = (karten && karten.conf2) || {};
  const k = wKeySuchen(conf2, tag, name, maId || null);
  const e = k && conf2[k] && conf2[k].schichten ? conf2[k].schichten[schichtKey] : null;
  if (e && e.st) return e.st;
  return conf[wKey(tag, name)] ? "bestaetigt" : "offen";
}

/** Le même statut, relu au magasin maintenant. */
export async function istzeitStandJetzt(args) {
  const [conf, conf2] = await Promise.all([sGet("state:conf", {}), sGet("state:conf2", {})]);
  return istzeitStandAus({ conf, conf2 }, args);
}

/** Lève si `gesehen` est donné et que la Schicht n'est plus dans cet état. Rend les args sans `gesehen`. */
export async function istzeitGesehenPruefen(a) {
  const { gesehen, ...rest } = a || {};
  if (gesehen == null) return rest;
  const jetzt = await istzeitStandJetzt(rest);
  if (jetzt !== (clean(gesehen) || "offen")) throw new Error(tt(ISTZEIT_INZWISCHEN));
  return rest;
}
