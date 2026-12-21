// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12, concept 10.1 et 14.1 ; Lot C) — la clé du Dossier d'un engagement réel, de son
//  « Warum? » en clair (sources, date de lecture, règle appliquée), du lien planning ↔ dossier et du retour au même
//  contexte (même semaine, même filtre, même position). concept:v2_dossier_warum_1219, livrée AUS.
//  Lecteur pur de la carte (lib/schalterKarte.js). AUS (absente, illisible, toute valeur ≠ « an ») : rien n'est rendu,
//  l'adresse n'est pas lue, rien n'est retenu — le Wochenplan réel est identique à l'octet.
//  Fiche : docs/schalter/concept-v2-dossier-warum-1219.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_DOSSIER_WARUM = "concept:v2_dossier_warum_1219";
export const dossierWarumAn = () => { try { return schalterAn(V2_DOSSIER_WARUM) === true; } catch { return false; } };
