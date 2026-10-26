// 26.10.2026 — LA MAISON NE PARLE PLUS QU'ALLEMAND (décision du propriétaire).
// Les cinq autres langues (fr, en, tr, pl, ro), leurs dictionnaires (≈ 400 ko ici,
// 5,6 Mo dans l'ancien `i18n.auto.js`), `nachtraege()` et la fusion tardive sont
// supprimés. L'allemand EST la clé : `tt("Deutscher Text")` rend le texte tel quel.
// Les exports restent (LANG, LANGS, tt, ttFor, ttSatz, ttSatzFor, setActiveLang,
// uebersetzungenLaden, activeLocale) pour que les ~300 appelants n'aient pas à
// bouger ; ils sont désormais de simples identités. Les données en base (champs
// « sprache » des profils) ne sont PAS touchées : l'interface les ignore.

const LANG = "de";
const LANGS = [["de", "Deutsch"]];

/** Les dates et les nombres se lisent toujours en de-DE. */
function activeLocale() { return "de-DE"; }

/** Le texte allemand EST la clé : rien à chercher, rien à remplacer. */
function tt(str) { return str; }

/** Même chose pour « une langue nommée » : on écrit toujours en allemand. */
// eslint-disable-next-line no-unused-vars
function ttFor(lang, str) { return str; }

export { LANG, LANGS, tt, ttFor, activeLocale };

/** Un texte composé par la logique : déjà allemand, rien à traduire. */
export function ttSatz(str) { return str; }

// eslint-disable-next-line no-unused-vars
export function ttSatzFor(lang, str) { return str; }

/** Plus de langue à choisir ; ne pose que l'attribut <html lang>. */
// eslint-disable-next-line no-unused-vars
export function setActiveLang(l) {
  try { if (typeof document !== "undefined" && document.documentElement)
    document.documentElement.lang = activeLocale(); } catch { /* hors DOM */ }
}

/** Plus rien à télécharger (garde l'API pour d'éventuels appelants). */
// eslint-disable-next-line no-unused-vars
export function uebersetzungenLaden(lang) { return Promise.resolve(false); }
