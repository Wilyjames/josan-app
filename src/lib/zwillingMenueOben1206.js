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

/** La marque (4e case) d'une entrée qui n'est qu'un onglet de la ligne de son module (nav:zwilling_modul_1224 : « Zwilling-Steuerung » chez les profils
 *  qui ne l'avaient pas) : elle donne l'accès à l'écran, elle ne prend aucune place dans la barre du bas du téléphone, qui reste celle d'hier. */
export const NUR_REITER = "reiter";
const eigene = (l) => l.filter((it) => !(Array.isArray(it) && it[3] === NUR_REITER));

/** Le groupe [grp, items] est-il celui du module : non vide, et rien que des vues du module ? */
export function istZwillingGruppe(g) {
  if (!Array.isArray(g) || !Array.isArray(g[1])) return false;
  const l = eigene(g[1]);
  return l.length > 0 && l.every((it) => Array.isArray(it) && ZWILLING_MENUE_OBEN_ORDNUNG.includes(it[0]));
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

/** La propriété (non énumérable) par laquelle `gruppenOrdnen` passe à `mobbarAnsichten` le menu d'hier : la barre du
 *  bas du téléphone ne bouge pas sous la clé (décision M3, 06.12, option a). */
export const MOBBAR_NAV = "__mobbarNavGestern1206";

/** Ordre d'hier des entrées du groupe (tagesberichtNav, clé AUS). */
const GESTERN_ORDNUNG = ["tagesbericht", "mein_zwilling", "tagesberichte_team", "tagesbericht_stand"];
const hatKonto = (g) => Array.isArray(g) && Array.isArray(g[1]) && g[1].some((it) => it && it[0] === "konto");

/** Le menu tel que tagesberichtNav l'aurait peint clé AUS : le groupe du module retiré de la tête, ses entrées dans
 *  l'ordre d'hier, remis juste avant « Mein Konto » (sinon en dernier). Clé AUS, pas un tableau, ou aucun groupe du
 *  module : null (rien à reconstruire, l'appelant garde son menu). */
export function zwillingNavGestern(nav) {
  if (!Array.isArray(nav) || !zwillingMenueObenAn()) return null;
  const grp = nav.filter(istZwillingGruppe);
  if (!grp.length) return null;
  const rest = nav.filter((g) => !istZwillingGruppe(g));
  const zurueck = grp.map((g) => [g[0], eigene(g[1]).sort((a, b) => GESTERN_ORDNUNG.indexOf(a[0]) - GESTERN_ORDNUNG.indexOf(b[0]))]);
  const k = rest.findIndex(hatKonto);
  return k === -1 ? [...rest, ...zurueck] : [...rest.slice(0, k), ...zurueck, ...rest.slice(k)];
}
