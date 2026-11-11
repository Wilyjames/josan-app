// AV-08 — LE NOM MASQUÉ NE DOIT JAMAIS ÊTRE RÉÉCRIT DANS LE REGISTRE.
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

const ORIGINAL = new WeakMap();

export function merkeOriginal(maskiert, original) {
  if (maskiert && original && typeof maskiert === "object") ORIGINAL.set(maskiert, original);
  return maskiert;
}

/** La copie à écrire : le vrai nom revient, le drapeau `maskiert` part. Un type
 *  qui n'est pas masqué ressort tel quel (même objet). */
export function entmaskiert(typ) {
  if (!typ || typeof typ !== "object" || !typ.maskiert) return typ;
  const o = ORIGINAL.get(typ);
  const { maskiert, ...rest } = typ;
  void maskiert;
  return o && o.name != null ? { ...rest, name: o.name } : rest;
}
