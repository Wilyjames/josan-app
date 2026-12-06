// ============================================================
//  HOTFIX 06.12 (propriétaire, tiroir du menu Büro, « Nach Nutzung ordnen » coché) — clé client
//  `ui:zwilling_menue_oben_1206`. Fiche : docs/schalter/ui-zwilling-menue-oben-1206.md.
//
//  AN ("an") : le groupe du module Tagesbericht vient EN PREMIER dans le menu (barre latérale et tiroir
//  du téléphone, qui rendent le même `NAVS`), dans l'ordre Digitaler Zwilling (vue `tagesberichte_team`),
//  Mein digitaler Zwilling, Mein Tagesbericht, puis Stand ; il y reste quand le tri par l'usage est actif
//  (`gruppenOrdnen`, lib/menue.js). Chaque entrée garde sa condition, sa vue, son libellé d'hier.
//  AUS (absente, « aus », autre valeur, carte illisible) : rien ne bouge — les tableaux d'hier, les mêmes.
//  Ce fichier est pur (aucun React, aucun DOM) ; il ne lit que la carte des clés (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const ZWILLING_MENUE_OBEN_SCHALTER = "ui:zwilling_menue_oben_1206";

/** Les vues du groupe du module (tagesbericht/schalter.js), dans l'ordre voulu sous la clé. */
export const ZWILLING_MENUE_OBEN_ORDNUNG = Object.freeze(["tagesberichte_team", "mein_zwilling", "tagesbericht", "tagesbericht_stand"]);

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function zwillingMenueObenAn() {
  try { return schalterAn(ZWILLING_MENUE_OBEN_SCHALTER) === true; } catch { return false; }
}

/** Le groupe [grp, items] est-il celui du module : non vide, et rien que des vues du module ? */
export function istZwillingGruppe(g) {
  return Array.isArray(g) && Array.isArray(g[1]) && g[1].length > 0
    && g[1].every((it) => Array.isArray(it) && ZWILLING_MENUE_OBEN_ORDNUNG.includes(it[0]));
}

/** Le menu avec le groupe du module en tête (ordre relatif des autres groupes gardé). Clé AUS, pas un
 *  tableau, aucun groupe du module, ou déjà en tête : le tableau REÇU, le même. */
export function zwillingGruppeNachOben(nav) {
  if (!Array.isArray(nav) || !zwillingMenueObenAn()) return nav;
  const oben = nav.filter(istZwillingGruppe);
  if (!oben.length) return nav;
  if (oben.every((g, i) => nav[i] === g)) return nav;
  return [...oben, ...nav.filter((g) => !istZwillingGruppe(g))];
}
