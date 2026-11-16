// ============================================================
//  08.11 · MA-DESIGN-2c (CHARTE PREMIUM) — l'émoticône de la palette : celles que la maquette pose dans le texte
//  (⏰ 🔕 ⚠ ✋ ⭐ 🚗 📍 🕓 🕒 ⏳, maquettes/palette/ecrans/plan.png), dans UNE boîte : carrée (--mx-ic-m), police
//  d'émoticône nommée (pas de carré vide), centrée sur la ligne, jamais rétrécie (règle .mx-emo, stil.js).
//  `text` : la maquette dessine ce signe en GLYPHE noir (⚠ de « Problem … melden », dk-plan.png) — même boîte,
//  police du texte, sélecteur de variation texte (U+FE0E).
//  Décorative : le mot qui suit dit tout (aria-hidden) ; là où elle serait seule, l'appelant donne le libellé.
//  Banc : __tests__/mq2-emo.test.js.
// ============================================================

/** Une émoticône de la palette. `z` : le caractère ; `text` : rendu en glyphe de texte. */
export function Emo({ z, text = false }) {
  return text
    ? <span className="mx-emo mx-emo-t" aria-hidden="true">{z + "\uFE0E"}</span>
    : <span className="mx-emo" aria-hidden="true">{z}</span>;
}
