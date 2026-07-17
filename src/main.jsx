// supabase.js d'abord (installe window.storage + le mode Team), puis le verrou d'app.
import "./supabase.js";
import React from "react";
import { createRoot } from "react-dom/client";
import AuthGate from "./AuthGate.jsx";
import App from "./legacy/App.jsx";
import AppRouter from "./router.jsx";

// Harnais de dev — DÉSACTIVÉ en production (import.meta.env.DEV = false au build).
//  ?dev=dispo        → compte Disposition/master + données démo locales
//  ?dev=ma&mid=<id>  → compte Mitarbeiter + données démo locales
const dev = import.meta.env.DEV ? new URLSearchParams(location.search).get("dev") : null;
let tree;
if (dev === "dispo") tree = <App account={{ role: "disposition", drole: "master", email: "master@josan.local", __devDemo: true }} />;
else if (dev === "ma") tree = <App account={{ role: "mitarbeiter", mitarbeiter_id: new URLSearchParams(location.search).get("mid") || "", __devDemo: true }} />;
else tree = <AuthGate />;

createRoot(document.getElementById("root")).render(<AppRouter legacy={tree} />);

// PWA : app installable sur téléphone (icône écran d'accueil, plein écran).
// Uniquement en production — évite d'interférer avec le HMR en développement.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
