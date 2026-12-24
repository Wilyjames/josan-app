// AV-08 (VW-02) — LE NOM MASQUÉ NE DOIT JAMAIS ÊTRE RÉÉCRIT DANS LE REGISTRE.
//
// `medizinSicht` remplace le nom d'un type médical par « Pflichtuntersuchung »
// pour un profil sans `personal.gesundheit_lesen`. Or ce profil peut ÉCRIRE la
// Verwaltung (Plansperre je Funktion, ✎ du type) : la copie masquée repartait
// telle quelle vers `dokumentTypSpeichern`, et le vrai nom était perdu pour
// tous.
//
// Ici, l'objet masqué garde un lien vers son original dans une WeakMap : rien
// d'énumérable, rien de rendu, rien de sérialisé. Seul le chemin d'écriture
// (`entmaskiert`) le relit, pour réécrire le vrai nom. Le profil avait déjà
// l'original en mémoire (le masque est posé côté client) : aucune fuite neuve.
//
// Interrupteur AUS par défaut : `entmaskiert` rend alors l'objet REÇU, au même
// octet — le défaut d'aujourd'hui, nom masqué compris. Fiche :
// docs/schalter/verwaltung-medizin-name-bewahren.md
import { schalterAn } from "../../lib/schalterKarte.js";   // 15.11.2026 · VERLAUF n°4 (t40-regel-graph-rein) : le drapeau se lit par le LECTEUR PUR de src/lib/schalterKarte.js, posé par backendFlag.js (readFromKarte) — mêmes valeurs, même contrat (carte[clé] === "an"), plus aucun chemin statique vers le magasin depuis le graphe de la règle. Comme P76. Ligne REMPLACÉE : le compte de lignes ne bouge pas.

export const MEDIZIN_NAME_BEWAHREN_SCHALTER = "verwaltung:medizin_name_bewahren";

export function medizinNameBewahrenAn() {
  try { return schalterAn(MEDIZIN_NAME_BEWAHREN_SCHALTER); } catch { return false; }
}

const ORIGINAL = new WeakMap();

export function merkeOriginal(maskiert, original) {
  if (maskiert && original && typeof maskiert === "object") ORIGINAL.set(maskiert, original);
  return maskiert;
}

/** La copie à écrire : le vrai nom revient, le drapeau `maskiert` part. Un type
 *  qui n'est pas masqué ressort tel quel (même objet). AUS : tout ressort tel
 *  quel. */
export function entmaskiert(typ) {
  if (!medizinNameBewahrenAn()) return typ;
  if (!typ || typeof typ !== "object" || !typ.maskiert) return typ;
  const o = ORIGINAL.get(typ);
  const { maskiert, pflichtAusnahme, ...rest } = typ;   // les deux signes du masque ne s'écrivent pas
  void maskiert; void pflichtAusnahme;
  return o && o.name != null ? { ...rest, name: o.name } : rest;
}
