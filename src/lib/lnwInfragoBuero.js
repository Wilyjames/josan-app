// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LA VARIANTE « BÜRO » DU VORDRUCK INFRAGO.
//  Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md, lot OF-1.
//
//  « Pas de signature Sakra : le LN-Manager complète et corrige le LN dans l'app, puis signe sur le pad. »
//  Pour les projets `ln_modus = 'infrago_buero'` :
//   · la zone `sakra` est REMPLACÉE par une zone PROFIL « Für die Richtigkeit: LN-Management »
//     (lnb, chefin, master), posée dans le MÊME rectangle PDF que la case Sakra ;
//   · 03.12 (correction propriétaire) : la zone `auftraggeber` RESTE telle quelle — le Bauüberwacher signe
//     TOUJOURS (titre, signature, Blockschrift, même mécanisme qu'aujourd'hui), après réception du mail ;
//     elle sort VIDE du PDF Büro. Complétude finale = ln_management + auftraggeber ; la Freigabe et l'envoi
//     ne demandent QUE ln_management ;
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
const BAUUEBERWACHER = "auftraggeber";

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
  return [u];
}));

/** Les rectangles PDF de la variante : la zone bureau occupe EXACTEMENT la case Sakra d'Infrago. */
export const INFRAGO_BUERO_FELDER = Object.freeze({
  [BUERO_ZONE_ID]: UNTERSCHRIFT_FELDER.infrago[ERSETZT],
  [BAUUEBERWACHER]: UNTERSCHRIFT_FELDER.infrago[BAUUEBERWACHER],
});

/** Le rectangle d'une zone de la variante, ou null (zone inconnue ou retirée). */
export function infragoBueroFeld(zone) {
  const z = String(zone == null ? "" : zone).trim();
  return Object.prototype.hasOwnProperty.call(INFRAGO_BUERO_FELDER, z) ? INFRAGO_BUERO_FELDER[z] : null;
}

// ------------------------------------------------------------
//  OF-1 · LE CHOIX DE LA VARIANTE (tranche PDF, 03.12). Une ENTRÉE pure : le gabarit porte
//  `variante: "infrago_buero"` et la liste de zones de la variante, ou il reste celui d'aujourd'hui,
//  objet pour objet. `lnwGabarit` (lnwVordruck.js) n'est pas touché : la variante s'applique PAR-DESSUS
//  son résultat (l'importer là-bas ferait un cycle de modules avec ce fichier, qui le lit au chargement).
//  Le moteur PDF (dokument/original/lnw.js) ne lit que `gabarit.variante` ; qui décide (clé AN + projet
//  ciblé) est en amont (modules/ln/projektBuero.js#lnwVarianteFuer).
// ------------------------------------------------------------
/** La valeur de `gabarit.variante` (égale à `projekte.ln_modus` du projet ciblé). */
export const LNW_VARIANTE_INFRAGO_BUERO = "infrago_buero";

/** Le gabarit porte-t-il la variante bureau ? Seul un gabarit Infrago peut la porter. */
export function istInfragoBueroGabarit(gabarit) {
  return !!gabarit && typeof gabarit === "object"
    && String(gabarit.variante || "").trim() === LNW_VARIANTE_INFRAGO_BUERO
    && String(gabarit.id || "").trim() === LNW_INFRAGO_BUERO_VORLAGE;
}

/** Le gabarit de la variante : un Infrago, zones remplacées par INFRAGO_BUERO_UNTERSCHRIFTEN.
 *  Sans variante, ou un gabarit qui n'est pas Infrago (FWD, FSG, autre) : rendu TEL QUEL (même objet). */
export function lnwGabaritVariante(gabarit, variante = null) {
  if (String(variante == null ? "" : variante).trim() !== LNW_VARIANTE_INFRAGO_BUERO) return gabarit;
  if (!gabarit || typeof gabarit !== "object" || String(gabarit.id || "").trim() !== LNW_INFRAGO_BUERO_VORLAGE) return gabarit;
  return { ...gabarit, variante: LNW_VARIANTE_INFRAGO_BUERO, unterschriften: INFRAGO_BUERO_UNTERSCHRIFTEN };
}

/** La Blockschrift de la zone bureau telle que le gabarit la déclare : { firma, funktion } ou null. */
export function bueroBlockschrift(gabarit) {
  const liste = (gabarit && Array.isArray(gabarit.unterschriften)) ? gabarit.unterschriften : [];
  const k = liste.find((u) => u && u.art === "kennung" && u.blockschrift && u.blockschrift.vonZone === BUERO_ZONE_ID);
  return k ? { firma: k.blockschrift.firma || "", funktion: k.blockschrift.funktion || "" } : null;
}
