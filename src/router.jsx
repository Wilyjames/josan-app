// ============================================================
//  Router — palier 1 du strangler fig (PLAN-V2 §4.1).
//  Une unique route catch-all "*" rend l'app legacy telle quelle ;
//  les futurs modules v2 prendront des routes dédiées au-dessus,
//  jusqu'à ce que le catch-all soit vide (palier 4).
// ============================================================
import { BrowserRouter, Routes, Route } from "react-router";
import { faul } from "./components/FaulerBildschirm.jsx";

// 23.12.2026 · PLANSPIEL-FASSUNG — première route dédiée : le passage qui lit les données de la Fassung du Planspiel avec la
// session, puis rend la main à la page statique « /planspiel-fassung/ » (modules/planspielFassung/laden.js : le contrat).
// Chargé à la demande, par l'aide de la maison (jamais un `React.lazy` nu). Le chemin est tenu hors de la règle de l'accueil
// par lib/startAnsicht.js (DURCHGAENGE) : sans cela le démarrage le réécrirait en « / » avant le premier rendu.
const PlanspielFassungLaden = faul(() => import("./modules/planspielFassung/Laden.jsx"), { still: true });

// `legacy` = l'arbre existant (App du harnais dev, ou AuthGate qui
// rend App après connexion). Aucun changement de comportement.
export default function AppRouter({ legacy }) {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/planspiel-fassung-laden" element={<PlanspielFassungLaden />} />
        <Route path="*" element={legacy} />
      </Routes>
    </BrowserRouter>
  );
}
