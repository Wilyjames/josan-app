// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA PLACE D'UNE CARTE QUI SE LIT ENCORE : sa forme et sa hauteur, aucun mot, aucun nombre.
//  « Start » est la première page de l'app : la rangée tient ses trois places dès la première image, rien ne se déplace quand les
//  nombres arrivent (stil/karten.css : la même hauteur que la carte finie).
// ============================================================
import "../stil/karten.css";

export default function BlickPlatz() {
  return <div className="wpl-karte wpl-karte-platz" data-still="" aria-hidden="true"><i /><i /><i /><i /></div>;
}
