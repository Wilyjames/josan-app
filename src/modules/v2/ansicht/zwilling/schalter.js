// ============================================================
//  V2 · ÉCRANS · LOT D-2 (fenêtre P, 18.12.2026) — les trois clés du Digitaler Zwilling en 4 modes, de l'entrée unique
//  « Szenarien » et de l'accueil « Zwilling-Steuerung » à 4 choix. Toutes livrées AUS. Lecteur pur de la carte
//  (lib/schalterKarte.js). Sans carte, carte illisible, toute autre valeur que « an » : éteinte → l'hôte rend exactement
//  ce qu'il rendait (aucun nœud, aucun calcul). Fiches : docs/schalter/concept-v2-ecran-<écran>-1218.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ECRAN_STEUERUNG = "concept:v2_ecran_steuerung_1218";
export const V2_ECRAN_SZENARIEN = "concept:v2_ecran_szenarien_1218";
export const V2_ECRAN_MODI = "concept:v2_ecran_modi_1218";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const v2SteuerungAn = () => an(V2_ECRAN_STEUERUNG);
export const v2SzenarienAn = () => an(V2_ECRAN_SZENARIEN);
export const v2ModiAn = () => an(V2_ECRAN_MODI);

// LOT D suite (fenêtre P, 18.12) — une clé de plus, livrée AUS : « Was wäre, wenn … » (Belastungsprobe) et « 16:40 » dans
// l'entrée unique, « Ziel suchen » calculé, le lien Ergebniskontrolle actif. AUS : les écrans D-2 à l'octet.
export const V2_ZWILLING_SUITE = "concept:v2_zwilling_suite_1218";
export const v2ZwillingSuiteAn = () => an(V2_ZWILLING_SUITE);

// Lot « Büro / Strategie » (fenêtre P, 18.12) — clé livrée AUS : Büro sur les faits ouverts réels (zwilling_buero_offen_lesen,
// migration 20261218510000, même clé côté serveur) et Strategie 30/90 sur le plan réel chargé (appStand). AUS : « nicht angeschlossen ».
export const V2_ZWILLING_ECHT = "concept:v2_zwilling_echt_1218";
export const v2ZwillingEchtAn = () => an(V2_ZWILLING_ECHT);

// Audit §09/§10 (fenêtre P, 18.12) — clé livrée AUS : les écarts corrigés par l'audit docs/plan-1217/audit/AUDIT-09-10.md :
// les trois plans du ch. 09 côte à côte (9.3) dans l'entrée Szenarien, et « Erneut lesen » + heure de lecture dans Büro (10.7).
// AUS : les écrans d'hier à l'octet.
export const V2_AUDIT_ZWILLING = "concept:v2_audit_zwilling_1218";
export const v2AuditZwillingAn = () => an(V2_AUDIT_ZWILLING);

// F28 C2-ZWILLING-REEL (compte 2, 19.12) — clé livrée AUS : les modes « Unternehmen » et « Karte und Abhängigkeiten » sur la
// lecture réelle (appStand → anschluss/echt.js lauf ; échéances : zwilling_buero_offen_lesen). AUS : l'exercice fictif, à l'octet.
export const V2_ZWILLING_REEL = "concept:v2_zwilling_reel_1219";
export const v2ZwillingReelAn = () => an(V2_ZWILLING_REEL);

// I13 C2-ZWILLING-GRAPHE (compte 2, 19.12) — clé livrée AUS : le graphe SVG du mode « Karte und Abhängigkeiten » (lieux,
// ressources, dépendances), bascule Graph | Liste. Agit seulement sous concept:v2_zwilling_reel_1219. AUS : la liste, à l'octet.
export const V2_ZWILLING_GRAPHE_SCHALTER = "concept:v2_zwilling_graphe_1219";   // nom en …_SCHALTER : compté par messung-schalter-manifest
export const V2_ZWILLING_GRAPHE = V2_ZWILLING_GRAPHE_SCHALTER;
export const v2ZwillingGrapheAn = () => an(V2_ZWILLING_GRAPHE);

// I175 C2-GRAPH-UK-ID (compte 2, 19.12) — clé livrée AUS : dans le graphe de Karte, une Unterkunft est identifiée par son id
// (deux maisons de même nom = deux nœuds), plus par son nom (défaut D-2 de RELECTURE-DELTA-N). AUS : le graphe d'hier, à l'octet.
export const V2_GRAPH_UK_ID_SCHALTER = "fix:v2_graph_uk_id_1219";   // nom en …_SCHALTER : compté par messung-schalter-manifest
export const v2GraphUkIdAn = () => an(V2_GRAPH_UK_ID_SCHALTER);
// V2-PROFILE15 (compte 3, 20.12) — clé livrée AUS : le mode « Organisation » du Digitaler Zwilling devient le tableau des quinze
// profils du bureau (concept §11, l. 831 / 859 / 868), rapproché des droits réellement configurés. Agit seulement sous
// concept:v2_echte_daten_1217 AN ; l'hôte (V2Modi) exige concept:v2_zwilling_reel_1219. AUS : le mode d'hier, à l'octet.
export const V2_PROFILE15_ECRAN_SCHALTER = "concept:v2_profile15_ecran_1220";
export const v2Profile15EcranAn = () => an(V2_PROFILE15_ECRAN_SCHALTER);
