// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°72 — LA RÉPONSE GARDÉE N'EST PAS UN ÉCHEC.
//
//  MESURE n°66 (C) : un Mitarbeiter répond à deux Schichten dans un tunnel, même onglet. La 2e réponse lève
//  « Kollision (veraltet): state:conf2 » (lib/storage.js, sSet, garde n°428) — mais la saisie est GARDÉE dans
//  la file (grund « kollision »), sGet ressert les deux réponses, et au retour du réseau une écriture pose
//  les deux au serveur. L'écran, lui, annonçait un échec (toast d'erreur) et remettait la Schicht « offen ».
//
//  A. SANS clé — le toast : quand la réponse est gardée (`antwortGehalten`), l'écran dit la phrase d'attente
//     de la maison (WARTET_TEXT, lib/ehrlicheRueckmeldung.js). Toute autre erreur garde sa phrase.
//  B. SOUS CLÉ `read_from["bestaetigung:kollision_gehalten_1121"] = "an"` (AUS par défaut, carte illisible
//     comprise) — l'affichage : hooks.js ne remet pas l'affichage d'avant quand la réponse est gardée.
//     Fiche : docs/schalter/bestaetigung-kollision-gehalten-1121.md
//
//  Ce module ne fait que LIRE la file (ausstehendeSchreibungen, ausstandEintrag) : aucun keying, aucune écriture.
// ============================================================
import { tt } from "../../i18n.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { ausstandEintrag, ausstehendeSchreibungen } from "../../lib/storage.js";
import { eintragLesen } from "./homonymSchluessel.js";
import { sKey } from "./logic.js";

export const KOLLISION_GEHALTEN_SCHALTER = "bestaetigung:kollision_gehalten_1121";
const CONF2 = "state:conf2";

/** AUS par défaut ; une carte illisible vaut AUS. Seule la valeur « an » allume. */
export function kollisionGehaltenAn() {
  try { return schalterAn(KOLLISION_GEHALTEN_SCHALTER) === true; } catch { return false; }
}

/** La réponse `status` à la Schicht `e` de la semaine `week`, que la porte vient de refuser par `err`,
 *  est-elle GARDÉE dans la file ? Vrai seulement si : l'erreur est une Kollision ; la saisie de state:conf2
 *  est en file avec le grund « kollision », sans attendre une décision (pas garée) ; et elle PORTE cette
 *  réponse (la ligne de la personne, la Schicht, le statut). Tout doute vaut faux. */
export function antwortGehalten(err, week, e, status) {
  if (!err || err.kollision !== true || !week || !week.tag || !e || !status) return false;
  try {
    const zeile = ausstehendeSchreibungen().find((x) => x && x.key === CONF2);
    if (!zeile || zeile.grund !== "kollision" || zeile.wartetAufBestaetigung) return false;
    const eintrag = ausstandEintrag(CONF2);
    if (!eintrag || eintrag.grund !== "kollision" || typeof eintrag.json !== "string") return false;
    const woche = eintragLesen(JSON.parse(eintrag.json), week.tag, e.name, e.maId || null);
    const schicht = woche && woche.schichten && woche.schichten[sKey(e)];
    return !!schicht && schicht.st === status;
  } catch { return false; }
}

/** Les arguments du toast après un refus de la porte : la phrase d'attente (toast neutre) si la réponse est
 *  gardée ; sinon le texte de l'erreur, en toast d'erreur — exactement l'appel d'avant. */
export function antwortFehlerMeldung(err, week, e, status) {
  return antwortGehalten(err, week, e, status) ? [tt(WARTET_TEXT)] : [err.message, "err"];
}
