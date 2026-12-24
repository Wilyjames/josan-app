// ============================================================
//  JUMEAU-2 (24.12.2026, constat de COORD2 : la Lage disait 128 « angekündigt », la base en avait 179) — LES ORDRES, SANS EN PERDRE.
//  `zwilling_auftraege_lesen` sans filtre rend les 200 DERNIERS ordres : un jour chargé, ceux d'hier encore annoncés en sortent et le nombre est faux.
//  Avec un filtre d'état elle en rend jusqu'à 1000. Ici : la lecture d'avant ; pleine (200), deux de plus — tout ce qui est ouvert, tout ce qui est
//  terminé — et chaque ordre une fois. En dessous de 200, rien ne manque : aucun appel de plus. Un seul endroit : Lage, ville et Pupitre comptent pareil.
// ============================================================
export const LETZTE = 200, HOECHSTENS = 1000;
export const OFFENE_STAENDE = Object.freeze(["vorschlag", "wartet_ja", "einspruch_frist", "faellig", "rueckgaengig_laeuft"]);
export const FERTIGE_STAENDE = Object.freeze(["ausgefuehrt", "fehler", "abgelehnt", "einspruch", "rueckgaengig", "verworfen"]);
/** @param lesen (args) → [ordre] | { fehler } (AUFTRAG_PORTEN.lesen) ; une des deux lectures de plus tombée : les 200 d'avant, et `istGekuerzt` le dit. */
export async function auftraegeGanz(lesen) {
  const l = await lesen({}); if (!Array.isArray(l) || l.length < LETZTE) return l;
  const [offen, fertig] = await Promise.all([lesen({ p_status: [...OFFENE_STAENDE] }), lesen({ p_status: [...FERTIGE_STAENDE] })].map((p) => Promise.resolve(p).catch(() => null)));
  if (!Array.isArray(offen) || !Array.isArray(fertig)) return l;
  const m = new Map(); for (const a of [...offen, ...fertig, ...l]) if (a && a.id && !m.has(a.id)) m.set(a.id, a);
  return [...m.values()].sort((a, b) => String(b.erstellt_am || "").localeCompare(String(a.erstellt_am || "")));
}
/** Peut-il en manquer ? 200 tout juste : seule la première lecture a répondu ; 1000 et plus : la limite du serveur (les plus anciens). */
export const istGekuerzt = (l) => Array.isArray(l) && (l.length === LETZTE || l.length >= HOECHSTENS);
