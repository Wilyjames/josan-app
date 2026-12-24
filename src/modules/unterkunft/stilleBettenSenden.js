// ============================================================
//  UNTERKUNFT · « Plan senden » annonce les lits réservés en silence (T4, 24.12.2026). À part de stilleBetten.js, qui n'est que du calcul :
//  ce fichier-ci ouvre le magasin.
// ============================================================
import { stilleVon } from "./stilleBetten.js";
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Après un envoi réussi : chaque personne servie apprend son lit. Rend les noms de ceux à qui il n'a pas pu être dit. */
export async function stilleMitteilen({ week, maIds, akteur = "", repo = null }) {
  const von = txt(week && week.monday).slice(0, 10); if (!von || !(Array.isArray(maIds) && maIds.length)) return [];
  const bis = new Date(Date.parse(`${von}T12:00:00Z`) + 6 * 864e5).toISOString().slice(0, 10);
  const r = repo || (await import("./repository.js")).unterkunftRepository;
  const l = stilleVon(await r.liste(), { maIds, von, bis }); if (!l.length) return [];
  try { await r.stilleMelden(l.map(({ u, b }) => ({ unterkunftId: u.id, belegungId: b.id })), akteur); return []; }
  catch (e) { console.warn("[unterkunft] still", e); return [...new Set(l.map(({ b }) => txt(b.name)).filter(Boolean))]; }
}
