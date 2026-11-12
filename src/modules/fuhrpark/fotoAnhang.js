// ============================================================
//  BA-05 TERRAIN (12.11.2026, M1.ba-05) — LES PHOTOS DU VÉHICULE.
//
//  Geste 1 (prendre / rendre) : le procès-verbal portait km, Tank, Zustand,
//  Mängel et signature — et AUCUNE photo. Le bureau relisait « Kratzer hinten
//  links » sans pouvoir voir la rayure. Geste 2 (Panne melden) : la porte
//  `panneMelden` acceptait `fotoId` depuis le 23.07, mais aucun écran du
//  Mitarbeiter ne l'envoyait.
//
//  LA RÈGLE HORS LIGNE est celle de la Krankmeldung (lib/files.js, K1-OFFLINE) :
//  le binaire n'entre jamais dans la file (n°416). Sans réseau, la saisie part
//  SANS ses photos (elle attend dans la file comme toute saisie) et l'écran le
//  DIT en allemand ; un refus du serveur (taille, type, droit) lève comme avant.
// ============================================================
import { prepFile, anhangOderOhneNetz } from "../../lib/files.js";
import { clean } from "../../lib/format.js";

export const FZ_FOTOS_MAX = 6;
export const FZ_FOTO_OHNE_NETZ_TEXT = "Ohne Netz: die Fotos konnten nicht hochgeladen werden — die Meldung ist gespeichert, bitte die Fotos nachreichen.";
export const FZ_FOTO_ZU_VIELE = `Höchstens ${FZ_FOTOS_MAX} Fotos.`;

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "fzf-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Les ids de photos d'une pièce : chaînes non vides, sans doublon, au plus FZ_FOTOS_MAX. */
export function fotoIdsSauber(ids) {
  return [...new Set((Array.isArray(ids) ? ids : []).map((x) => clean(x)).filter(Boolean))].slice(0, FZ_FOTOS_MAX);
}

/** Prépare les fichiers choisis à l'écran (compression d'image, type contrôlé). */
export async function fotosVorbereiten(files, schon = []) {
  const liste = [...(files || [])];
  if (schon.length + liste.length > FZ_FOTOS_MAX) throw new Error(FZ_FOTO_ZU_VIELE);
  const out = [];
  for (const f of liste) out.push(await prepFile(f));
  return out;
}

/** Enregistre les photos préparées. Rend `{ ids, ohneNetz }` : sans réseau,
 *  `ids` ne garde que celles déjà parties et `ohneNetz` vaut true. */
export async function fotosAblegen(fotos, praefix = "Foto") {
  const ids = []; let ohneNetz = false;
  for (const [i, f] of (fotos || []).entries()) {
    if (ohneNetz) break;
    const id = neueId();
    const r = await anhangOderOhneNetz(id, { ...f, name: f.name || `${praefix}-${i + 1}.jpg` });
    if (r.gespeichert) ids.push(id); else ohneNetz = true;
  }
  return { ids, ohneNetz };
}

/** Ce que la ligne du bureau dit d'un procès-verbal, au-delà des colonnes : Zustand, Mängel, photos. */
export function protokollBefund(p) {
  const zustand = clean(p && p.zustand); const maengel = clean(p && p.maengel);
  const fotos = fotoIdsSauber(p && p.fotoIds);
  return { zustand: zustand || null, maengel: maengel || null, fotos };
}
