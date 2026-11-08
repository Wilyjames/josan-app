// ============================================================
//  08.11.2026 · LAUF 4 · B1-r3 — (d) les SOUS-ÉCRANS de B2 (MaTeamUnterSchirm, claude/ma-design-b2 @ 03c7ba0ef5,
//  ligne : MA-DESIGN-B2/MONTAGE-SOUS-ECRANS.md). Pur.
//  DÉCIDÉ : maTeamB2/ n'est pas sur cette branche et n'entre qu'ACCEPTÉ (décision B) — le conteneur le cherche par
//  import.meta.glob (rien si absent, aucune casse) et garde les composants de prod tant qu'il manque ; le plus réversible.
//  viewAs / Nur-Ansicht : le sous-écran GROUPE ne s'ouvre pas (team_gruppe_lesen répond pour auth.uid) — consigne de B.
// ============================================================

/** La ligne → l'art du sous-écran de B2 (« gruppe » | « sakra » | « brett ») ou null. */
export function unterSchirmArt(z) {
  if (!z) return null;
  if (z.art === "gruppe" || z.art === "unterweisung") return "gruppe";
  if (z.art === "sakra" || z.art === "brett") return z.art;
  return null;
}

/** Ce que le tap ouvre : { gesperrt } (groupe en Nur-Ansicht), { unter: { art, id } } (B2 présent) ou { ansicht } (prod). */
export function unterSchirmZiel(z, { nurLesen = false, b2 = false } = {}) {
  const art = unterSchirmArt(z);
  if (!art) return null;
  if (art === "gruppe" && nurLesen) return { gesperrt: true };
  if (b2) return { unter: { art, id: art === "gruppe" ? z.gruppeId : null } };
  return { ansicht: art === "gruppe" ? "gruppen" : art };
}
