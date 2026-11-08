// ============================================================
//  08.11 · MA-DESIGN-2c (CHARTE PREMIUM) — l'émoticône de la palette : celles que la maquette pose dans le texte
//  (⏰ 🔕 ⚠ ✋ ⭐ 🚗 📍 🕓 🕒 ⏳, maquettes/palette/ecrans/plan.png), dans UNE boîte : carrée (1,2 em du texte voisin),
//  police d'émoticône nommée (pas de carré vide), centrée sur la ligne, jamais rétrécie (règle .mx-emo, stil.js).
//  Décorative : le mot qui suit dit tout (aria-hidden) ; là où elle serait seule, l'appelant donne le libellé.
//  Banc : __tests__/mq2-emo.test.js.
// ============================================================

/** Une émoticône de la palette. `z` : le caractère. */
export function Emo({ z }) {
  return <span className="mx-emo" aria-hidden="true">{z}</span>;
}
