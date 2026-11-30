// ============================================================
//  M9 (30.11.2026) · C24 — LA QUESTION DU DÉCIDEUR, le temps d'une réponse.
//  Chargé seulement sous antraege:gespraech_termin_ma_1130 (import dynamique de gespraechTerminMaVersuch) : une
//  racine React à elle (un <div> ajouté à <body>, retiré après la réponse) rend GespraechTerminDialog. App.jsx
//  n'est pas touché. → { lokal, bis, ort } ou null (« Ohne Termin », Échap, clic à côté, pas de document).
// ============================================================
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import GespraechTerminDialog from "./components/GespraechTerminDialog.jsx";

export function gespraechTerminFragen(antrag) {
  return new Promise((fertig) => {
    if (typeof document === "undefined" || !document.body) return fertig(null);
    const el = document.createElement("div");
    el.setAttribute("data-anker", "gespraech-termin-wurzel");
    document.body.appendChild(el);
    const root = createRoot(el);
    let zu = false;
    const ende = (antwort) => {
      if (zu) return; zu = true;
      fertig(antwort || null);
      setTimeout(() => { try { root.unmount(); } catch { /* déjà parti */ } el.remove(); }, 0);
    };
    root.render(createElement(GespraechTerminDialog, { name: antrag && antrag.name, onFertig: ende }));
  });
}
