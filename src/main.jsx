// supabase.js d'abord (installe window.storage + le mode Team), puis le verrou d'app.
import "./supabase.js";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import AuthGate from "./AuthGate.jsx";
import App from "./legacy/App.jsx";
import AppRouter from "./router.jsx";
import { queryClient } from "./data/queryClient.js";

// Harnais de dev — DÉSACTIVÉ en production (import.meta.env.DEV = false au build).
//  ?dev=dispo        → compte Disposition/master + données démo locales
//  ?dev=ma&mid=<id>  → compte Mitarbeiter + données démo locales
// La démo en PRODUCTION s'active depuis l'app elle-même (Stammdaten → « Demo-Modus
// starten »), overlay local sur le rôle connecté — pas depuis l'écran de connexion.
const params = new URLSearchParams(location.search);
const dev = import.meta.env.DEV ? params.get("dev") : null;
// Banc de recette public, strictement local : aucune lecture/écriture Supabase.
const demo = params.get("demo");
let tree;
if (dev === "dispo" || demo === "dispo") tree = <App account={{ role: "disposition", drole: "master", email: "master@josan.local", __devDemo: true }} />;
else if (dev === "ma" || demo === "ma") tree = <App account={{ role: "mitarbeiter", mitarbeiter_id: params.get("mid") || "", __devDemo: true }} />;
else tree = <AuthGate />;

// QueryClientProvider (PLAN-V2 §4.1) : inoffensif tant que rien n'appelle useQuery —
// prépare le data layer v2 (repositories + broadcast → invalidateQueries).
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <AppRouter legacy={tree} />
  </QueryClientProvider>
);

// PWA : app installable sur téléphone (icône écran d'accueil, plein écran).
// Uniquement en production — évite d'interférer avec le HMR en développement.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
