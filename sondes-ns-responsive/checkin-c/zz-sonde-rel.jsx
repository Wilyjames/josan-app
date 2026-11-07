// Sonde C.rel-dt (arbre jetable, non poussé) : monte le VRAI MaSonstigeAntraege (ansicht checkin)
// avec une Schicht inventée aujourd'hui, À LA PLACE du contenu de l'écran Check-in réel.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaSonstigeAntraege from "/src/modules/antraege/components/MaSonstigeAntraege.jsx";

const zwei = (n) => String(n).padStart(2, "0");
export function montieren(ziel, { done = false } = {}) {
  const h = new Date(); const d = (h.getDay() + 6) % 7;
  const mo = new Date(h); mo.setDate(h.getDate() - d);
  const so = new Date(mo); so.setDate(mo.getDate() + 6);
  const tag = `${zwei(mo.getDate())}.${zwei(mo.getMonth() + 1)}-${zwei(so.getDate())}.${zwei(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
  const days = Array.from({ length: 7 }, (_, i) => (i === d ? { uhrzeit: "06:45 - 15:00" } : {}));
  const titles = Array.from({ length: 7 }, (_, i) => (i === d ? "Karlsruhe Gbf Gleis 4 · Nordring Ost" : ""));
  const week = { tag, monday: `${mo.getFullYear()}-${zwei(mo.getMonth() + 1)}-${zwei(mo.getDate())}`,
    blocks: [{ titles, days, pers: [{ perDay: { [d]: { gemeldet: "Erika Beispiel" } } }] }] };
  const root = createRoot(ziel);
  root.render(createElement(QueryClientProvider, { client: new QueryClient() },
    createElement(MaSonstigeAntraege, { me: { id: "MA-PROBE", name: "Erika Beispiel" }, week, ansicht: "checkin", toast: () => {} })));
  return root;
}
