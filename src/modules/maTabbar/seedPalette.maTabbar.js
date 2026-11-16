// ============================================================
//  08.11.2026 · LAUF 4 · B2 — FRAGMENT DE SEED de la navigation MA, aux données
//  des captures de la palette (coord/uebergabe · maquettes/palette/ecrans :
//  heute-*.png, team.png, dk-*.png). Fichier passif : aucun appel, aucune
//  écriture ; demoData.js n'est pas touché. Pseudonymes de la maquette (MA-n).
// ============================================================
export const SEED_PALETTE_NAV = Object.freeze({
  name: "MA-13",
  rolle: "Sakra",
  /** Pastilles de la barre (id de l'app : l'onglet Team est « chat »). */
  pastillen: Object.freeze({ heute: 0, plan: 5, stunden: 0, chat: 7, tank: 2, material: 4 }),
});
