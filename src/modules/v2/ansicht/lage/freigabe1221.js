// ============================================================
//  V2 · ÉCRANS · lage/freigabe1221.js — clé fix:v2_lage_freigabe_1221 (livrée AUS). Fiche : docs/schalter/fix-v2-lage-freigabe-1221.md.
//  Constat (prod 7ddc0be2d0, GF, 21.12.2026) : la Lage disait toujours « Freigabe nicht gelesen · kein Lohn im Zwilling » —
//  le maillon 6 était écrit en dur, alors que la chaîne de l'hôte (zwillingRegler/leitstand/kette.js) le mesure déjà : le
//  STATUT de Freigabe de l'Ist-Zeit (state:ist, marque `st` = « ok »), heures du PLAN, aucun montant ni taux de paie.
//  AN (avec concept:v2_echte_daten_1217) : la Lage (kette7, lagekopf, lagekomplett) montre ce maillon comme les autres —
//  mesuré → « X Std. » / « n von m freigegeben » ; non mesuré par l'hôte → « nicht gemessen » / « nicht gelesen ». Jamais 0 inventé.
//  AUS : la ligne d'hier, à l'octet. PUR (le lecteur de clés seulement).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_FREIGABE = "fix:v2_lage_freigabe_1221";
export const lageFreigabeAn = () => { try { return schalterAn(V2_LAGE_FREIGABE) === true && schalterAn("concept:v2_echte_daten_1217") === true; } catch { return false; } };
