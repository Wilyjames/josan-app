// ============================================================
//  DROITS PAR NOM DE RÔLE (fenêtre V2-RECETTE, plan 1217, 19.12.2026) — clé fix:rollen_recht_1219 (AUS par défaut).
//  Des portes du Planspiel et de la V2 jugeaient un DROIT sur une liste de profils écrite dans le code. Sous la clé AN,
//  elles lisent role_permissions (rechteSpeicher.rechtOderStandard) ; la liste du code n'est plus que le repli tant que
//  la table n'est pas lue. Droits lus (même ensemble de porteurs qu'aujourd'hui, mesuré en PGlite par le banc) :
//    · sonder.vollzugriff            ← LEITUNG [chefin, master] (Planspiel : intérieur d'un autre profil, quartiers, Zentrale)
//    · sonder.gewinn_sehen           ← BETRAEGE_STANDARD [chefin, master] (V2 Ziel : montants sans mandat)
//    · sonder.v2_betraege_sehen      ← GELD_PROFILE (V2 : montants, factures) — droit NEUF, 20261219610000
//    · sonder.v2_auftrag_aenderung_sehen ← AUFTRAG_LESER (V2 : « Auftrag geändert ») — droit NEUF, 20261219610000
//    · sonder.v2_gruende_alle_sehen  ← VOLLER_BLICK (V2 Maßnahmen-Zentrale : toutes les raisons) — droit NEUF
//  AUS (clé absente ou ≠ "an") : `liste.includes(profil)`, la règle d'hier à l'octet. Aucun montant de paie lu ni rendu.
//  Fiche : docs/schalter/fix-rollen-recht-1219.md. Banc : src/__tests__/rechte/rollen-recht-1219.test.js.
// ============================================================
import { rechtOderStandard } from "./rechteSpeicher.js";
import { schalterAn } from "./schalterKarte.js";

export const ROLLEN_RECHT_SCHALTER = "fix:rollen_recht_1219";
export const rollenRechtAn = () => { try { return schalterAn(ROLLEN_RECHT_SCHALTER) === true; } catch { return false; } };

/** AN : le droit nommé lu dans role_permissions (repli : `liste`) ; AUS : `liste.includes(profil)`, comme hier. */
export function rechtOderListe1219(recht, profil, liste, an = rollenRechtAn) {
  if (!an()) return liste.includes(profil);
  return rechtOderStandard(recht, profil, liste);
}
