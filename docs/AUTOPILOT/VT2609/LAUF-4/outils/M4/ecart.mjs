// ============================================================
//  M4 · L'ÉCART, LAVÉ DE CE QUI CHANGE À CHAQUE COURSE.
//
//  POURQUOI CE FICHIER EXISTE. Le contrôle IDEMPOTENCE nomme les clefs que le
//  second appel a fait apparaître. Certaines sont des clefs de MAGASIN, stables
//  (`state:dokumente`, `<meldungen>`) ; d'autres sont des clefs de FICHIER
//  frappées à l'exécution — `file:doku-1xv6adm` — et elles ne seront JAMAIS les
//  mêmes deux fois. Les écrire telles quelles dans un rendu, c'est y écrire un
//  nombre tiré au sort : le lecteur croit lire une mesure, et un banc qui les
//  affirme tombe au prochain tour sans que rien de l'app ait changé.
//
//  CE QUE LA MESURE DIT VRAIMENT : « trois clefs de fichier sont apparues »,
//  pas « celles-ci ». On garde donc le préfixe (il nomme la famille de la clef)
//  et le COMPTE (il dit combien), et on jette le tirage.
//
//  `file:doku-1xv6adm, file:doku-6w7k0j9, state:fileindex`
//     →  `file:doku-* ×2, state:fileindex`
// ============================================================

/** Une clef frappée à l'exécution : préfixe, tiret, suite de lettres et de
 *  chiffres minuscules. Les clefs d'état (`state:…`, `demo:…`, `<meldungen>`)
 *  ne portent pas de tirage et traversent intactes. */
const TIRAGE = /^(file:[a-z]+)-[a-z0-9]{5,}$/;

/** L'écart d'un contrôle, lavé : trié, les tirages réduits à `préfixe-*` et
 *  leur nombre dit en clair. Rend toujours un tableau, jamais `null`. */
export function ecartLave(abweichung) {
  const n = new Map();
  for (const e of abweichung || []) {
    const m = TIRAGE.exec(String(e));
    const k = m ? `${m[1]}-*` : String(e);
    n.set(k, (n.get(k) || 0) + 1);
  }
  return [...n.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([k, v]) => (v > 1 ? `${k} ×${v}` : k));
}
