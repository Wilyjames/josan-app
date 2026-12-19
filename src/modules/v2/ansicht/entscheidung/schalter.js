// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN (plan 1217, correction A2, 19.12.2026) — la clé de l'écran qui crée, pré-vérifie et décide un
//  dossier stocké : concept:v2_entscheidung_anlegen_1219, AUS par défaut. Il faut AUSSI la clé du dossier stocké
//  (concept:v2_dossier_1218). Sans carte, carte illisible, toute autre valeur que « an » : éteinte → entscheidungDazu() rend
//  null, l'hôte (MeinZwillingD1) rend exactement ce qu'il rendait (aucun nœud, aucun appel).
//  Fiche : docs/schalter/concept-v2-entscheidung-anlegen-1219.md. Lecteur pur de la carte (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { SPEICHER_SCHALTER } from "../../dossier/speicher.js";

export const ANLEGEN_SCHALTER = "concept:v2_entscheidung_anlegen_1219";
/** Le droit de la vue « Entscheidungen » (role_permissions « ansicht.entscheidungen ») : seul ce droit ouvre l'écran. */
export const ANLEGEN_RECHT = "ansicht.entscheidungen";
const an = (karte, k) => { try { return karte(k) === true; } catch { return false; } };
/** Vrai si l'écran ET le dossier stocké sont « an ». */
export const anlegenAn = (karte = schalterAn) => an(karte, ANLEGEN_SCHALTER) && an(karte, SPEICHER_SCHALTER);
