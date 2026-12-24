// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES ICÔNES AU TRAIT. Celles de la maison (gemeinsam/LinienIcon.jsx : grille 24,
//  trait 1,8, bouts ronds, currentColor) ; ici seulement les deux qui n'y sont pas. La taille suit le texte (stil/grund.css : en em).
// ============================================================
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";

const EIGEN = {
  funke: "m11 3 1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9zM18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z",   // Smart
  fokus: "M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",   // « Ganze Stadt »
};

export default function Zeichen({ name }) {
  if (!EIGEN[name]) return <LinienIcon name={name} size={18} strich={1.7} />;
  return (
    <svg className="linien-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={EIGEN[name]} /></svg>
  );
}
