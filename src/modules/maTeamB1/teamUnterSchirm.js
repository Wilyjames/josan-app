// ============================================================
//  08.11.2026 · LAUF 4 · B1-r3 — (d) les SOUS-ÉCRANS de B2 (MaTeamUnterSchirm, claude/ma-design-b2 @ 03c7ba0ef5,
//  ligne : MA-DESIGN-B2/MONTAGE-SOUS-ECRANS.md). Pur.
//  B1-r4 : maTeamB2/ pris de claude/ma-design-b2 eb4c056640 (ACCEPTÉ), monté par import statique — le conteneur
//  appelle toujours b2: true ; la branche { ansicht } (prod) ne reste que pour l'appel sans option (bancs d'avant).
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
