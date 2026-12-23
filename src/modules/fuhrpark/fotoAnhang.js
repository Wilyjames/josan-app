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
import { prepFile, anhangOderOhneNetz, dateiNachNetzausfallWarten } from "../../lib/files.js";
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

/** Enregistre les photos préparées. Rend `{ ids, ohneNetz }` (+ `wartend` : combien attendent sur l'appareil).
 *  AUDIT A2 (30.11.2026) : le réseau qui tombe EN COURS d'envoi ne fait plus perdre la photo — elle entre dans la
 *  file hors ligne des fichiers (lib/files.js#dateiNachNetzausfallWarten, la même que `saveFile` hors ligne), garde
 *  son id dans la pièce et part au retour du réseau ; les suivantes y vont directement. Sans cette file (démo, poste
 *  seul, sans IndexedDB) : comme avant, `ids` ne garde que celles déjà parties et `ohneNetz` vaut true. */
export async function fotosAblegen(fotos, praefix = "Foto") {
  const ids = []; let ohneNetz = false, netzWeg = false, wartend = 0;
  for (const [i, f] of (fotos || []).entries()) {
    if (ohneNetz) break;
    const id = neueId(); const datei = { ...f, name: f.name || `${praefix}-${i + 1}.jpg` };
    const r = netzWeg ? { gespeichert: false, ohneNetz: true } : await anhangOderOhneNetz(id, datei);
    if (r.gespeichert) { ids.push(id); if (r.wartet) { wartend++; netzWeg = true; } continue; }
    netzWeg = true;
    if (await dateiNachNetzausfallWarten(id, datei)) { ids.push(id); wartend++; } else ohneNetz = true;
  }
  return wartend ? { ids, ohneNetz, wartend } : { ids, ohneNetz };
}

/** Ce que la ligne du bureau dit d'un procès-verbal, au-delà des colonnes : Zustand, Mängel, photos. */
export function protokollBefund(p) {
  const zustand = clean(p && p.zustand); const maengel = clean(p && p.maengel);
  const fotos = fotoIdsSauber(p && p.fotoIds);
  return { zustand: zustand || null, maengel: maengel || null, fotos };
}

// Geste 2 hors ligne : la panne qui ATTEND dans la file ne dit pas « ✓ … benachrichtigt » (même règle
// qu'AUD-D10-303 pour le PV, FahrzeugProtokollSheet). Le Fuhrpark n'apprend rien tant qu'elle n'est pas partie.
export const NICHT_GESENDET_PANNE = "Panne nicht gesendet — sie liegt nur auf diesem Gerät und wird automatisch nachgesendet, sobald die Verbindung steht. Der Fuhrpark weiß noch nichts.";
/** Le mot rendu au Mitarbeiter après « Panne melden » : { text, art } (art : undefined | "warn"). */
export function panneQuittung({ wartet = false, fotoOhneNetz = false, mitFoto = false, fotoWartet = false } = {}) {   // audit L6 (30.11, relecture A2) : `fotoWartet` = la photo attend le réseau sur l'appareil (fa.wartend)
  if (wartet) return { text: "⚠ " + NICHT_GESENDET_PANNE + (fotoOhneNetz ? " " + FZ_FOTO_OHNE_NETZ_TEXT : "") + (fotoWartet && !fotoOhneNetz ? " · " + FZ_FOTO_WARTET_TEXT : ""), art: "warn" };
  if (fotoOhneNetz) return { text: "⚠ Panne gemeldet · " + FZ_FOTO_OHNE_NETZ_TEXT, art: "warn" };
  if (fotoWartet) return { text: "⚠ Panne gemeldet — der Fuhrpark wurde benachrichtigt · " + FZ_FOTO_WARTET_TEXT, art: "warn" };
  return { text: "✓ Panne gemeldet — der Fuhrpark wurde benachrichtigt" + (mitFoto ? " · mit Foto" : ""), art: undefined };
}

// ============================================================
//  AUDIT L6 (30.11.2026, relecture d'A2) — LA PHOTO QUI ATTEND LE RÉSEAU SE DIT.
//  Depuis A2, une photo dont l'envoi tombe en route attend sur l'appareil (`fotosAblegen` rend
//  `wartend`) : l'écran ne disait que « gemeldet », comme si elle était partie. Le mot s'ajoute,
//  en avertissement, partout où une photo de PV ou de panne est envoyée.
//  (Le catalogue `tt` est l'identité depuis le 26.10 : l'allemand EST la clé, rien à ajouter ailleurs.)
// ============================================================
export const FZ_FOTO_WARTET_TEXT = "Foto wird gesendet, sobald wieder Netz da ist";
/** « · Foto wird gesendet, sobald wieder Netz da ist » quand une photo attend sur l'appareil, sinon "". */
export function fotoWartetZusatz(fa, uebersetzen = (x) => x) {
  return fa && fa.wartend ? " · " + uebersetzen(FZ_FOTO_WARTET_TEXT) : "";
}
