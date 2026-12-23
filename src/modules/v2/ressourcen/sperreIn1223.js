// V2 · ce véhicule est-il refusé (TÜV) pendant ce temps ? Fichier à part et sans clé : le `kern.js` de la page le transporte aussi.
// `sperre` = toujours ; `sperreAb: { ab, text }` = à partir de cette minute (écrit par ./tuevJeTag1223.js, clé fix:v2_tuev_je_tag_1223).
/** Ce que disent les lecteurs : le motif si le véhicule est refusé pendant ce temps, sinon null. Sans `sperreAb` (clé éteinte) : comme hier. */
export function sperreIn(eigenschaften, segment) {
  const e = eigenschaften || {};
  if (e.sperre) return e.sperre;
  return e.sperreAb && segment && segment.bis > e.sperreAb.ab ? e.sperreAb.text : null;
}
