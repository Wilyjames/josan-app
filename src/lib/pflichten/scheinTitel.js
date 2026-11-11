// ============================================================
//  LE NOM D'UN TITRE PORTE-T-IL CE MOT-CLÉ ? (11.11.2026, l-revue-d, candidate 1)
//  Règle UNIQUE de `scheineFuer` (planungsAssistent.js) et de `passt`
//  (pflichten/deckung.js) : avant, les deux jugeaient par SOUS-CHAÎNE, et
//  « LF » se lisait dans « HELFER », « MO » dans « Motorsägenschein », « ARB »
//  dans « Arbeitsschutzunterweisung », « HELFER » dans « Ersthelfer », « BÜP »
//  dans « HBÜP », « BEDIENER » dans « Hilfsbediener » : un homme sans le titre
//  était affiché couvert, classé qualifié.
//  Maintenant : le mot-clé COMMENCE un mot du nom (« LF-Schein », « Lokführer-
//  schein », « SiPo-Schein » restent lus) ; un mot-clé de trois lettres ou
//  moins doit être le mot ENTIER (« MO/LF », « 275 MO LF »). Un mot est une
//  suite de lettres ; chiffre, espace, tiret, barre le bornent.
//  Fichier léger, sans dépendance : deckung.js ne doit pas tirer le planning.
// ============================================================
const LETTRE = /\p{L}/u;
const istLettre = (c) => !!c && LETTRE.test(c);

/** @param {string} name nom du titre (Schein, document)
 *  @param {string} wort mot-clé du catalogue (`FUNKTION_SCHEIN`)
 *  @returns {boolean} */
export function scheinTitelPasst(name, wort) {
  const n = String(name || "").toUpperCase();
  const w = String(wort || "").toUpperCase().trim();
  if (!w || !n) return false;
  const kurz = (w.match(/\p{L}|\d/gu) || []).length <= 3;
  for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + 1)) {
    if (istLettre(n[i - 1]) && istLettre(w[0])) continue;              // au milieu d'un mot
    if (kurz && istLettre(w[w.length - 1]) && istLettre(n[i + w.length])) continue;   // court : mot entier
    return true;
  }
  return false;
}
