// supabase.js d'abord (installe window.storage + le mode Team), puis le verrou d'app.
import "./supabase.js";
import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import AuthGate from "./AuthGate.jsx";
import App from "./legacy/App.jsx";
import AppRouter from "./router.jsx";
import { queryClient } from "./data/queryClient.js";

const params = new URLSearchParams(location.search);
// Harnais de dev — DÉSACTIVÉ en production (import.meta.env.DEV = false au build).
//  ?dev=dispo        → compte Disposition/master + données démo locales
//  ?dev=ma&mid=<id>  → compte Mitarbeiter + données démo locales
const dev = import.meta.env.DEV ? params.get("dev") : null;

// Mode DÉMO accessible AUSSI EN PRODUCTION (bouton « Demo testen » du login) :
//  ?demo=dispo|ma pose le drapeau, sinon on lit sessionStorage. 100 % local —
//  compte __devDemo → setDemo(true) → aucune lecture/écriture Supabase, données
//  d'exemple seedées en mémoire (P0..P8, toutes les nouvelles fonctionnalités).
const qDemo = params.get("demo");
if (qDemo && typeof sessionStorage !== "undefined") {
  sessionStorage.setItem("josan_demo", "1");
  sessionStorage.setItem("josan_demo_role", qDemo === "ma" ? "ma" : "dispo");
  const mid = params.get("mid"); if (mid) sessionStorage.setItem("josan_demo_mid", mid);
  try { history.replaceState(null, "", location.pathname); } catch (_) {}
}
const demoRole = (typeof sessionStorage !== "undefined" && sessionStorage.getItem("josan_demo") === "1")
  ? (sessionStorage.getItem("josan_demo_role") || "dispo") : null;
const demoMid = params.get("mid")
  || (typeof sessionStorage !== "undefined" && sessionStorage.getItem("josan_demo_mid"))
  || "daniel-hebinger";

const rolle = dev || demoRole; // dev (local) prioritaire, sinon démo prod
let tree;
if (rolle === "dispo") tree = <App account={{ role: "disposition", drole: "master", email: "demo@josan.app", __devDemo: true }} />;
else if (rolle === "ma") tree = <App account={{ role: "mitarbeiter", mitarbeiter_id: demoMid, __devDemo: true }} />;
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
