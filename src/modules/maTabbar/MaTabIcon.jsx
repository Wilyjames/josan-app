// ============================================================
//  LAUF 4 · MA-DESIGN-3 (repris par B2) — les six icônes de la barre du bas,
//  recopiées de la maquette (coord/uebergabe · maquettes/ma-mitarbeiter-app.html,
//  const IC : heute, plan, stunden, team, tank, material). L'onglet « Team »
//  garde son id « chat » dans l'app : seule la peinture change.
//  B2 (08.11) : la feuille de la barre revient ici (./maquette-tabbar.css) ;
//  le trait est porté par l'icône elle-même (attributs SVG), la palette
//  (.mx-tabbar button svg, [aria-current] svg) ne règle que taille et couleur.
// ============================================================
import "./maquette-tabbar.css";

const P = {
  heute: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  plan: <><rect x="3" y="4" width="18" height="18" rx="2.5" /><path d="M8 2v4M16 2v4M3 10h18M8 14h2M14 14h2M8 18h2" /></>,
  stunden: <><circle cx="12" cy="12" r="9.5" /><path d="M12 6.5V12l3.5 2" /></>,
  chat: <><path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" /><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" /></>,
  tank: <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5" />,
  material: <><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></>,
};

export function MaTabIcon({ id }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{P[id] || null}</svg>
  );
}
