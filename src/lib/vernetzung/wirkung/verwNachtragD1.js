// ============================================================
//  C2-ROUGES-SUITE p14 (22.12.2026) — DOMAINE verw, lot V6.verw.4 (Nachtrag D1) : l'Ablauf trouvé à la relecture intégrale de D1
//  (d1-zusammenfuehren : 488 gestes). Même clé que V6.verw.1 (vernetzung:wirkung_verw_1217) ; enregistré par verw.js.
//  AUCUN déclencheur, AUCUN exécuteur : le même pas a déjà sa Wirkung dans l'Ablauf « Planung nach Vertrag »
//  (verwStamm.js, st.wochenkontingent, ≤ 2) ; ici le signal seul, pour qu'un même fait ne parte jamais deux fois.
// ============================================================
export const VERW_NACHTRAG_D1_GESTEN = Object.freeze([
  Object.freeze({ id: "st.d1.wochenkontingentSetzen", ablauf: "D1.stammdaten.wochenkontingentSetzen", schritt: "stammdaten.wochenkontingentSetzen",
    text: "Wochenkontingent ohne Vertrag erfassen", entwurf: () => ({}), deckel: 1,
    deckelGrund: "Wirkt schon im Ablauf „Planung nach Vertrag“ (ein Fall, ein Vorgang): hier nur das Signal" }),
]);
export const VERW_NACHTRAG_D1_AUSLOESER = Object.freeze([]);
