// ============================================================
//  T44 · 41 P65 — CE QUE LA PHOTO DEVIENT À L'ENVOI, sans écran.
//
//  La règle est celle du Fuhrpark (`modules/fuhrpark/fotoAnhang.js`), elle-même
//  celle de la Krankmeldung (`lib/files.js`, K1-OFFLINE) : LE BINAIRE N'ENTRE
//  JAMAIS DANS LA FILE (n°416). Il part au magasin tout de suite ; la
//  déclaration n'emporte que son id (`fotoDatei`), qui est le seul champ que la
//  file hors ligne garde (warteschlange.js FELDER).
//
//  Sans réseau, le magasin refuse : la déclaration part SANS photo — elle n'est
//  pas perdue, elle attend dans la file comme toute saisie — et l'écran DIT
//  FOTO_SPAETER_TEXT. Un refus qui n'est pas un défaut de réseau (taille, type,
//  droit) lève comme avant : on ne l'avale pas.
// ============================================================
import { anhangOderOhneNetz } from "../../lib/files.js";

export const neueFotoId = () => (typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID()
  : "auf-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Dépose la photo préparée et rend `{ fotoDatei, fotoSpaeter }`.
 *  Pas de photo : `{ fotoDatei: null, fotoSpaeter: false }` — exactement l'écran d'aujourd'hui. */
export async function unfallFotoAblegen(foto, { ablegen = anhangOderOhneNetz, id = null } = {}) {
  if (!foto || !foto.data) return { fotoDatei: null, fotoSpaeter: false };
  const fid = id || neueFotoId();
  const r = await ablegen(fid, { ...foto, name: foto.name || "Unfall-Foto.jpg" });
  if (r && r.gespeichert) return { fotoDatei: fid, fotoSpaeter: false };
  return { fotoDatei: null, fotoSpaeter: true };
}
