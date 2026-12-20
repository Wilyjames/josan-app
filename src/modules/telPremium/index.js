// ============================================================
//  TEL-PREMIUM 1215 — la couche « téléphone premium », importée par src/main.jsx (morceau d'entrée : aucun nouveau
//  morceau). Ordre : jetons (T1), composants partagés (T1), écrans Mitarbeiter (T2), Zentrale (T3), Fachbereiche (T4).
//  Chaque règle : dans @media (max-width: 40rem) ET préfixée html[data-tel-premium] — sans la clé, rien ne s'applique.
// ============================================================
import "./basis.css";
import "./komponenten.css";
import "./t2-mitarbeiter.css";
import "./t3-zentrale.css";
import "./t4-fachbereiche.css";
import { telPremiumStarten } from "./schalter.js";

telPremiumStarten();
