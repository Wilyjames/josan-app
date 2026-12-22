// K4 · 22.12.2026 — l'entrée du paquet. Le dessin des bâtiments passe par le pied host/pied1221/villeUploads.js (chargé à l'ouverture d'un
// lieu). Ici : la ville est (re)lue → un bâtiment ouvert (ou le prochain) relit ses Belege. Idempotent, rien n'est écrit.
import { belegeVergessen } from "./lesen.js";
export function montieren(app) { belegeVergessen(); if (app) app._vuStand = (app._vuStand || 0) + 1; return app; }
