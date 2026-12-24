// UNTERKUNFT · l'annonce des lits réservés en silence, avec « Plan senden » (ZWILLING-SMART-4, T4). À part de stilleBetten.js (Z0, 24.12.2026) :
// celui-ci entre dans les Worker ; avec l'import du repository, chacun embarquait toute l'app et « vite build » passait de 7 à plus de 14 Go.
import { stilleVon } from "./stilleBetten.js";
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);

/** Après un envoi réussi : chaque personne servie apprend son lit. Rend les noms de ceux à qui il n'a pas pu être dit. */
export async function stilleMitteilen({ week, maIds, akteur = "", repo = null }) {
  const von = txt(week && week.monday).slice(0, 10); if (!von || !L(maIds).length) return [];
  const bis = new Date(Date.parse(`${von}T12:00:00Z`) + 6 * 864e5).toISOString().slice(0, 10);
  const r = repo || (await import("./repository.js")).unterkunftRepository;
  const l = stilleVon(await r.liste(), { maIds, von, bis }); if (!l.length) return [];
  try { await r.stilleMelden(l.map(({ u, b }) => ({ unterkunftId: u.id, belegungId: b.id })), akteur); return []; }
  catch (e) { console.warn("[unterkunft] still", e); return [...new Set(l.map(({ b }) => txt(b.name)).filter(Boolean))]; }
}
