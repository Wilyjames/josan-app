// ============================================================
//  UNTERKUNFT · RESERVIERT, NOCH NICHT MITGETEILT (ZWILLING-SMART-4, T4, 24.12.2026 ; décision de COORD).
//  Un plan pris par « Ja » réserve le lit sans rien dire à la personne (`still: true` sur le séjour, écrit par belegen).
//  Le bureau le voit et le compte comme les autres. La personne l'apprend avec « Plan senden » (planSenden.js), pas avant :
//  ses écrans passent par `ohneStille`. Sans clé propre : aucun séjour n'est muet si personne ne l'a demandé.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);

/** Les maisons sans les séjours pas encore annoncés : ce que la personne peut lire. Rien de muet → la même liste. */
export function ohneStille(unterkuenfte) {
  if (!L(unterkuenfte).some((u) => L(u && u.belegungen).some((b) => b && b.still))) return unterkuenfte;
  return unterkuenfte.map((u) => (L(u && u.belegungen).some((b) => b && b.still) ? { ...u, belegungen: u.belegungen.filter((b) => !(b && b.still)) } : u));
}

/** Les séjours muets de ces personnes qui touchent ces jours : [{ u, b }]. */
export function stilleVon(unterkuenfte, { maIds, von, bis }) {
  const wer = new Set(L(maIds).map(txt).filter(Boolean));
  return L(unterkuenfte).flatMap((u) => L(u && u.belegungen).filter((b) => b && b.still && wer.has(txt(b.maId)) && txt(b.von).slice(0, 10) <= bis && (!txt(b.bis) || txt(b.bis).slice(0, 10) >= von)).map((b) => ({ u, b })));
}

/** Après un envoi réussi : chaque personne servie apprend son lit. Rend les noms de ceux à qui il n'a pas pu être dit. */
export async function stilleMitteilen({ week, maIds, akteur = "", repo = null }) {
  const von = week && week.monday ? berlinTag(week.monday) : ""; if (!von || !L(maIds).length) return [];   // le lundi est gardé en UTC (la veille, 22 ou 23 h) : son jour se lit à Berlin
  const bis = berlinTagPlus(von, 6);
  const r = repo || (await import("./repository.js")).unterkunftRepository;
  const l = stilleVon(await r.liste(), { maIds, von, bis }); if (!l.length) return [];
  try { await r.stilleMelden(l.map(({ u, b }) => ({ unterkunftId: u.id, belegungId: b.id })), akteur); return []; }
  catch (e) { console.warn("[unterkunft] still", e); return [...new Set(l.map(({ b }) => txt(b.name)).filter(Boolean))]; }
}
