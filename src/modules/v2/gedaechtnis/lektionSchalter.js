// ============================================================
//  V2 · GEDÄCHTNIS · lektionSchalter.js (compte 2, lot I155c A13-CLE, 19.12.2026) — la clé concept:v2_lektion_revision_1219,
//  livrée AUS. Le libellé du signal `lektion_revision` : AUS, absente ou autre chose que « an » → « Lektion zur Prüfung fällig »
//  (le texte d'hier, à l'octet) ; an → « Lektion zur Revision fällig » (concept 15.2, comme propagation/signalEintraege.js).
//  Le moteur pur des leçons (gedaechtnis, valeurs posées §2bis) n'est importé par aucun fichier de l'app : il REÇOIT ce
//  lecteur — lektionSignalName(v2LektionRevisionAn), lektionenFaellig(l, jetzt, v2LektionRevisionAn).
//  Fiche : docs/schalter/concept-v2-lektion-revision-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_LEKTION_REVISION = "concept:v2_lektion_revision_1219";
export const v2LektionRevisionAn = () => { try { return schalterAn(V2_LEKTION_REVISION) === true; } catch { return false; } };
