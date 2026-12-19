// ============================================================
//  V2 · GEDÄCHTNIS · lektionSchalter.js (compte 2, lot I155c A13-CLE, 19.12.2026) — la clé concept:v2_lektion_revision_1219,
//  livrée AUS. Le libellé du signal `lektion_revision` : AUS, absente ou autre chose que « an » → « Lektion zur Prüfung fällig »
//  (le texte d'hier, à l'octet) ; an → « Lektion zur Revision fällig » (concept 15.2, comme propagation/signalEintraege.js).
//  voreinstellung.js reste PUR (banc « pur ») : il reçoit le lecteur ; c'est ce fichier qui le lui passe.
//  Fiche : docs/schalter/concept-v2-lektion-revision-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { LEKTION_SIGNAL, lektionSignalName, lektionenFaellig } from "./voreinstellung.js";

export const V2_LEKTION_REVISION = "concept:v2_lektion_revision_1219";
export const v2LektionRevisionAn = () => { try { return schalterAn(V2_LEKTION_REVISION) === true; } catch { return false; } };
/** Le signal sous la clé : AUS → LEKTION_SIGNAL lui-même (même référence) ; an → le même avec le libellé « Revision ». */
export const lektionSignalGeschaltet = (an = v2LektionRevisionAn) => (lektionSignalName(an) === LEKTION_SIGNAL.name ? LEKTION_SIGNAL : Object.freeze({ ...LEKTION_SIGNAL, name: lektionSignalName(an) }));
/** lektionenFaellig sous la clé. */
export const lektionenFaelligGeschaltet = (lektionen, jetzt, an = v2LektionRevisionAn) => lektionenFaellig(lektionen, jetzt, an);
