// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LA VARIANTE « BÜRO » DU VORDRUCK INFRAGO.
//  Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md, lot OF-1.
//
//  « Pas de signature Sakra : le LN-Manager complète et corrige le LN dans l'app, puis signe sur le pad. »
//  Pour les projets `ln_modus = 'infrago_buero'` :
//   · la zone `sakra` est REMPLACÉE par une zone PROFIL « Für die Richtigkeit: LN-Management »
//     (lnb, chefin, master), posée dans le MÊME rectangle PDF que la case Sakra ;
//   · la zone `auftraggeber` est RETIRÉE (« signé uniquement par le bureau »), avec la Blockschrift
//     qui en dépendait ;
//   · Blockschrift = la firme (Auftragnehmer du vordruck) + la fonction — aucun nom de personne
//     ajouté hors celui que la signature porte.
//
//  CE FICHIER EST PUR et DÉRIVÉ : il lit `INFRAGO_UNTERSCHRIFTEN` et `UNTERSCHRIFT_FELDER` sans
//  jamais les modifier (clé AUS = l'Infrago d'aujourd'hui, à l'octet). Rien ici ne lit l'interrupteur :
//  c'est l'appelant qui choisit la variante (src/modules/ln/projektBuero.js).
// ============================================================
import { INFRAGO_UNTERSCHRIFTEN, LNW_VORLAGE_ID } from "./lnwVordruck.js";
import { LNW_INFRAGO } from "./kunden.js";
import { AUFTRAGNEHMER } from "./lnwMaterial.js";
import { UNTERSCHRIFT_FELDER } from "./dokument/original/unterschriftFelder.js";

/** Le nom de la variante (une étiquette, pas un nouveau PDF : la feuille reste lnw-infrago.pdf). */
export const LNW_INFRAGO_BUERO = "LNW_INFRAGO_BUERO";
/** La vorlage du document reste celle d'Infrago : même feuille, mêmes colonnes. */
export const LNW_INFRAGO_BUERO_VORLAGE = LNW_VORLAGE_ID(LNW_INFRAGO);

/** L'identifiant de la zone bureau (remplace `sakra`). */
export const BUERO_ZONE_ID = "ln_management";
export const BUERO_ZONE_LABEL = "Für die Richtigkeit: LN-Management";
export const BUERO_FUNKTION = "LN-Management";
/** Les profils qui signent pour le bureau. */
export const BUERO_DROLEN = Object.freeze(["lnb", "chefin", "master"]);

const ERSETZT = "sakra";
const ENTFERNT = "auftraggeber";

const vonZoneDe = (u) => {
  const k = u && (u.kennung || u.blockschrift);
  return (k && k.vonZone) || null;
};

/** Les zones de signature de la variante, dérivées de INFRAGO_UNTERSCHRIFTEN (non muté). */
export const INFRAGO_BUERO_UNTERSCHRIFTEN = Object.freeze(INFRAGO_UNTERSCHRIFTEN.flatMap((u) => {
  if (u.art === "zone" && u.id === ERSETZT) {
    return [Object.freeze({ art: "zone", id: BUERO_ZONE_ID, label: BUERO_ZONE_LABEL,
      recht: Object.freeze({ art: "profil", drolen: [...BUERO_DROLEN] }) })];
  }
  if (u.art === "kennung" && vonZoneDe(u) === ERSETZT) {
    return [Object.freeze({ art: "kennung", label: "Firma und Funktion in Blockschrift",
      blockschrift: Object.freeze({ vonZone: BUERO_ZONE_ID, firma: AUFTRAGNEHMER[LNW_INFRAGO], funktion: BUERO_FUNKTION }) })];
  }
  if (u.art === "zone" && u.id === ENTFERNT) return [];
  if (u.art === "kennung" && vonZoneDe(u) === ENTFERNT) return [];
  return [u];
}));

/** Les rectangles PDF de la variante : la zone bureau occupe EXACTEMENT la case Sakra d'Infrago. */
export const INFRAGO_BUERO_FELDER = Object.freeze({
  [BUERO_ZONE_ID]: UNTERSCHRIFT_FELDER.infrago[ERSETZT],
});

/** Le rectangle d'une zone de la variante, ou null (zone inconnue ou retirée). */
export function infragoBueroFeld(zone) {
  const z = String(zone == null ? "" : zone).trim();
  return Object.prototype.hasOwnProperty.call(INFRAGO_BUERO_FELDER, z) ? INFRAGO_BUERO_FELDER[z] : null;
}
