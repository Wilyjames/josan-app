// ma-checkin-ns (c) : sonde du contrôle responsive (scripts/v10/ma-checkin-ns-groessen.mjs).
// Servie par vite DANS la page de l'app réelle (même React, même CSS) : monte le
// VRAI écran MaSonstigeAntraege (ansicht « checkin ») avec une semaine qui porte
// une Schicht AUJOURD'HUI — la démo locale n'en a aucune pour le compte de recette.
// Données inventées. Aucun réseau, aucune base.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaSonstigeAntraege from "../../src/modules/antraege/components/MaSonstigeAntraege.jsx";

const zwei = (n) => String(n).padStart(2, "0");
export function montieren(ziel) {
  const h = new Date(); const d = (h.getDay() + 6) % 7;
  const mo = new Date(h); mo.setDate(h.getDate() - d);
  const so = new Date(mo); so.setDate(mo.getDate() + 6);
  const tag = `${zwei(mo.getDate())}.${zwei(mo.getMonth() + 1)}-${zwei(so.getDate())}.${zwei(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
  const days = Array.from({ length: 7 }, (_, i) => (i === d ? { uhrzeit: "06:45 - 15:00" } : {}));
  const titles = Array.from({ length: 7 }, (_, i) => (i === d ? "Karlsruhe Gbf Gleis 4 · Nordring" : ""));
  const week = { tag, monday: `${mo.getFullYear()}-${zwei(mo.getMonth() + 1)}-${zwei(mo.getDate())}`,
    blocks: [{ titles, days, pers: [{ perDay: { [d]: { gemeldet: "Probe Mitarbeiter" } } }] }] };
  const root = createRoot(ziel);
  root.render(createElement(QueryClientProvider, { client: new QueryClient() },
    createElement(MaSonstigeAntraege, { me: { id: "MA-PROBE", name: "Probe Mitarbeiter" }, week, ansicht: "checkin", toast: () => {} })));
  return root;
}
