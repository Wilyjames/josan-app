// MA-TELEFON · 23.12.2026 (trouvé par A3) — deux avis « Dein Dokument ist abgelaufen » le même jour : la ligne montrait le plus récent, et celui
// qui empêche de travailler restait caché sous « und 1 weitere ». Celui-là passe devant. PUR, rien n'est lu ni écrit.
// Les deux textes sont ceux de verwaltung/ablaufSperrt1223.js (le banc compare) ; pas d'import : la cloche ne charge pas la Verwaltung.
export const SPERRT_WORT = "nicht mehr planbar";
export const SPERRT_TUN = "Bitte lade das neue Dokument in deiner Personalakte hoch.";

/** Vrai si cet avis dit qu'un document échu ferme le plan. */
export const dokumentSperrt = (n) => !!n && n.typ === "dokument_ablauf" && String(n.text || "").includes(SPERRT_WORT);
/** Ce que la personne doit faire ; vide pour le bureau, et si le texte le dit déjà. */
export const sperrtTun = (n) => (dokumentSperrt(n) && String(n.an || "").startsWith("ma:") && !String(n.text).includes(SPERRT_TUN) ? SPERRT_TUN : "");
