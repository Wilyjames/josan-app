// ============================================================
//  UNE FEUILLE POSÉE DANS <head>, PAS UN FICHIER DE PLUS DANS dist/assets.
//  (13.11.2026, train 37, M2.t34-a ; même geste que src/modules/smart/zieleStil.js)
//
//  Un `import "./x.css"` dans un morceau qui n'a pas d'autre feuille crée un
//  .css de plus dans dist/assets. La coque borne ses assets (MAX_ASSETS,
//  public/sw.js), et on ne monte jamais la borne. Le .css reste la source ;
//  le module le lit par `?inline` (une chaîne) et le pose une seule fois,
//  quand son morceau se charge, comme le ferait la feuille.
// ============================================================

/** Pose `css` dans <head> sous l'id `id`, une seule fois. `false` : pas de document, chaîne vide, ou déjà posée. */
export function stilEinsetzen(id, css, doc = typeof document !== "undefined" ? document : null) {
  if (!css || !doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(id)) return false;
  const st = doc.createElement("style");
  st.id = id;
  st.textContent = css;
  doc.head.appendChild(st);
  return true;
}
