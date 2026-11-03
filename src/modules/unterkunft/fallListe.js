// ============================================================
//  PERF 03.11.2026 — la liste des cas de l'écran Unterkunft-Entscheidung.
//  La carte d'un cas (`UkeFall`, UnterkunftEntscheidung.jsx) est mémoïsée :
//  elle ne se redessine que si quelque chose de SON dossier a bougé.
//  `fallGleich` est ce jugement ; il vit ici pour que le banc le lise sans
//  monter l'écran. Banc : src/__tests__/perf-0311/unterkunft-liste.test.jsx
// ============================================================

/** Combien de cas la liste montre d'abord ; « Mehr anzeigen » ajoute la page suivante. */
export const FALL_SEITE = 20;

/** Les gestes qu'une carte appelle — toujours ceux du DERNIER rendu de l'écran. */
export const FALL_GESTEN = Object.freeze(["festhalten", "zuordnungAnlegen", "kandidatEntfernen", "schritt",
  "rueckblickSpeichern", "zuruecknehmen", "setzeAngebot", "setAngebote", "setWahlen", "setGruende",
  "setBeduerfnisse", "setSchrittGruende", "setRueckblicke"]);

const FALL_GLEICH = ["d", "eintrag", "regeln", "darfIchSchreiben", "faelle", "unterkuenfte", "zuordnungen",
  "entscheidungen", "tankAnfragen", "weeks", "baustellenAdr", "api"];
const FALL_JE_SCHLUESSEL = ["angebote", "wahlen", "fehler", "beduerfnisse", "schrittGruende", "rueckblicke"];

/** Deux rendus d'une carte sont égaux quand rien de CE dossier n'a bougé. */
export function fallGleich(a, b) {
  for (const n of FALL_GLEICH) if (a[n] !== b[n]) return false;
  if (typeof a.messen !== typeof b.messen || !a.toast !== !b.toast) return false;
  const k = b.d && b.d.schluessel;
  for (const n of FALL_JE_SCHLUESSEL) if ((a[n] || {})[k] !== (b[n] || {})[k]) return false;
  for (const s of ["", "|wahl", "|kand"]) if ((a.gruende || {})[k + s] !== (b.gruende || {})[k + s]) return false;
  return true;
}
