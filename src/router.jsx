// ============================================================
//  Router — palier 1 du strangler fig (PLAN-V2 §4.1).
//  Une unique route catch-all "*" rend l'app legacy telle quelle ;
//  les futurs modules v2 prendront des routes dédiées au-dessus,
//  jusqu'à ce que le catch-all soit vide (palier 4).
// ============================================================
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router";

// `legacy` = l'arbre existant (App du harnais dev, ou AuthGate qui
// rend App après connexion). Aucun changement de comportement.
export default function AppRouter({ legacy }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={legacy} />
      </Routes>
    </BrowserRouter>
  );
}
