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

// ------------------------------------------------------------ 20.12 (compte 3, lot concept:v2_lektion_schwelle_1220) — l'adoption d'un seuil suit les niveaux (§15.2)
//  Clé concept:v2_lektion_schwelle_1220, livrée AUS. AUS (absente, illisible, ≠ « an ») : `schwelleMitSchalter` rend EXACTEMENT ce que rend
//  schwelleAnpassen (la sortie d'hier, valeur pour valeur) ; AN : schwelleAdoption (modus du niveau, assez de cas, ancienne valeur gardée).
//  Fiche : docs/schalter/concept-v2-lektion-schwelle-1220.md. Aucun fichier de l'app n'appelle encore cette porte (moteur sans écran).
import { schwelleAnpassen, schwelleAdoption } from "./lektion.js";

export const V2_LEKTION_SCHWELLE = "concept:v2_lektion_schwelle_1220";
export const v2LektionSchwelleAn = () => { try { return schalterAn(V2_LEKTION_SCHWELLE) === true; } catch { return false; } };
/** L'appelant passe le lecteur de clé (`an`, par défaut celui de la carte). */
export function schwelleMitSchalter(o = {}, an = v2LektionSchwelleAn) {
  let aktiv = false;
  try { aktiv = an() === true; } catch { aktiv = false; }
  return aktiv ? schwelleAdoption(o) : schwelleAnpassen(o);
}
