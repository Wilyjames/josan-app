// ============================================================
//  M3 · 08.12.2026 — CORRECTIFS DE LA LECTURE COMPLÈTE « gros-3 » (Projekte, Komm-Team, NK-Register, Audit-Parcours).
//  Interrupteur `projekte:fix_gros3_1208` (carte read_from, "an" seul allume). AUS : chaque écran se comporte
//  comme avant, octet pour octet. Fiche : docs/schalter/projekte-fix-gros3-1208.md.
//  Banc : src/__tests__/m3-fix-gros3-1208/fix-gros3.test.jsx.
//  Fonctions pures : les écrans ne font que les appeler (l'interrupteur se lit ici, une fois).
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const FIX_GROS3_SCHALTER = "projekte:fix_gros3_1208";
export function fixGros3An() { try { return schalterAn(FIX_GROS3_SCHALTER) === true; } catch { return false; } }

const t = (v) => (v == null ? "" : String(v).trim());

/** Le Mitarbeiter choisi par son ID dans l'annuaire → `{ name, verantwortlichId }`, ou null (n°6, n°8). */
export function verantwortlichNachId(mitarbeiter, id) {
  const i = t(id);
  if (!i) return null;
  const m = (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((x) => x && t(x.id) === i) || null;
  return m && t(m.name) ? { name: t(m.name), verantwortlichId: i } : null;
}

/** n°9 — le Mitarbeiter d'un fil Postfach : par ID d'abord ; par nom seulement si aucun ID ne répond
 *  ET que le nom est unique dans l'annuaire. `null` : le repli de l'écran (le nom du fil) prend la main. */
export function postMaFinden(verz, faden) {
  if (!faden) return null;
  const l = Array.isArray(verz) ? verz : [];
  const perId = faden.maId ? l.find((m) => m && m.id === faden.maId) : null;
  if (perId) return perId;
  if (!faden.wer) return null;
  const gleich = l.filter((m) => m && m.name === faden.wer);
  return gleich.length === 1 ? gleich[0] : null;
}

/** n°33 — une clé localStorage propre au compte (un appareil partagé ne passe pas ses marques au profil suivant). */
export function kontoSchluessel(basis, kontoId, an = fixGros3An()) {
  const k = t(kontoId);
  return an && k ? `${basis}:${k}` : basis;
}

/** n°35 — le nom d'une bulle de groupe : le prénom, sauf si un autre membre porte le même prénom (alors le nom entier). */
export function blasenName(name, mitglieder, an = fixGros3An()) {
  const voll = String(name);
  const vor = voll.split(" ")[0] || voll;
  if (!an || !vor) return vor;
  const doppelt = (Array.isArray(mitglieder) ? mitglieder : [])
    .some((x) => x && t(x.name) && t(x.name) !== t(voll) && (t(x.name).split(" ")[0]) === vor);
  return doppelt ? voll : vor;
}
