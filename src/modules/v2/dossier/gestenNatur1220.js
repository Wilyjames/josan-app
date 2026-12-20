// ============================================================
//  V2 · DOSSIER · gestenNatur1220.js (C3, 20.12.2026, RESTE-CONCEPT 14-10, concept 14.1 l. 1008) — LA NATURE D'UN GESTE DE LA
//  VERNETZUNG et la confirmation qu'il demande. Le concept : « Chaque opération doit préciser si elle est préparatoire, réversible,
//  soumise à un accord ou irréversible. L'ordre vise à obtenir les confirmations nécessaires avant de créer des engagements
//  difficiles à annuler. »
//  Clé concept:v2_gesten_natur_1220 (AUS) : `naturAn` faux → l'écran « Entscheidung anlegen » est celui d'avant, à l'octet.
//  La nature se LIT dans ce que le geste fait déjà (registre gesten.js de la Vernetzung), jamais inventée :
//    · pas de `ausfuehren`            → « vorbereitend » : le geste n'écrit rien, il ne fait qu'un Vorschlag (plafond 2) ;
//    · `deckel` < 4 (acte humain par nature : signature, parole du Mitarbeiter, acte légal) → « zustimmungspflichtig » ;
//    · `deckelFuer` (le plafond dépend du cas) → nature NON établie : « Art nicht festgelegt » ;
//    · `rueckgaengig`                 → « umkehrbar » ;
//    · `ausfuehren` sans `rueckgaengig` → « unumkehrbar » (l'app ne peut pas défaire l'écriture) ;
//    · puis la règle du dossier (entscheidung.js › operationPlanen) : geld ou Lexoffice → « zustimmungspflichtig » sauf « unumkehrbar ».
//  Confirmation : vorbereitend 0 (aucune), umkehrbar 1 (« Bestätigen »), zustimmungspflichtig / unumkehrbar / nicht festgelegt 2
//  (case à cocher explicite, puis « Verbindlich ausführen »). Le contrôle ne débloque RIEN : il ne fait qu'ajouter une confirmation
//  devant le même appel ; il n'écrit rien, n'envoie rien.
//  PUR : aucune lecture, aucune écriture, aucune horloge.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { OP_ARTEN } from "./entscheidung.js";

export const NATUR_SCHALTER = "concept:v2_gesten_natur_1220";
export const naturAn = (karte = schalterAn) => { try { return karte(NATUR_SCHALTER) === true; } catch { return false; } };

export const OFFEN = "nicht_festgelegt";
export const NATUR_TEXT = Object.freeze({
  vorbereitend: "Vorbereitend", umkehrbar: "Umkehrbar", zustimmungspflichtig: "Zustimmungspflichtig", unumkehrbar: "Nicht umkehrbar",
  [OFFEN]: "Art nicht festgelegt",
});
export const NATUR_SATZ = Object.freeze({
  vorbereitend: "Schreibt nichts: nur ein Vorschlag.",
  umkehrbar: "Kann rückgängig gemacht werden.",
  zustimmungspflichtig: "Braucht eine Zustimmung.",
  unumkehrbar: "Kann nicht rückgängig gemacht werden.",
  [OFFEN]: "Die Art dieses Schritts ist nicht festgelegt.",
});
const BESTAETIGUNG = Object.freeze({ vorbereitend: 0, umkehrbar: 1, zustimmungspflichtig: 2, unumkehrbar: 2, [OFFEN]: 2 });
const NUR_MENSCH = /(^|[:_\-\s.])(geld|lexoffice)([:_\-\s.]|$)/i;   // même règle que entscheidung.js (NUR_MENSCH), « . » en plus : ids des gestes
const txt = (v) => (v == null ? "" : String(v)).trim();
const fn = (f) => typeof f === "function";

/** La nature d'un geste (objet du registre) : { art, text, satz, bestaetigung (0|1|2) }. Geste absent ou illisible → « Art nicht festgelegt ». */
export function gesteNatur(g) {
  let art = OFFEN;
  if (g && typeof g === "object" && txt(g.id)) {
    if (!fn(g.ausfuehren)) art = "vorbereitend";
    else if (Number.isInteger(g.deckel) && g.deckel >= 0 && g.deckel < 4) art = "zustimmungspflichtig";
    else if (g.deckelFuer != null) art = OFFEN;
    else art = fn(g.rueckgaengig) ? "umkehrbar" : "unumkehrbar";
    if (art !== OFFEN && art !== "unumkehrbar" && (NUR_MENSCH.test(txt(g.id)) || NUR_MENSCH.test(txt(g.ablauf)))) art = "zustimmungspflichtig";
  }
  if (art !== OFFEN && !OP_ARTEN.includes(art)) art = OFFEN;
  return Object.freeze({ art, text: NATUR_TEXT[art], satz: NATUR_SATZ[art], bestaetigung: BESTAETIGUNG[art] });
}

/** La nature du geste `id` parmi les gestes enregistrés (`alle`) ; id inconnu → « Art nicht festgelegt ». */
export function natur(id, alle = []) {
  const k = txt(id);
  const g = k && Array.isArray(alle) ? alle.find((x) => x && txt(x.id) === k) : null;
  return gesteNatur(g || null);
}

/** Le libellé d'un geste avec sa nature : « Erinnerung senden · Nicht umkehrbar ». */
export const mitNatur = (text, id, alle) => `${text} · ${natur(id, alle).text}`;
