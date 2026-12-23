// ============================================================
//  Les rendus « AUS à l'octet » (md5) ne doivent pas dépendre du jour où le banc tourne.
//  Le bloc « Älter als 14 Tage » des Vorschläge du Netz compte les jours de Berlin depuis erstellt_am
//  à partir de l'horloge : sans date figée, les empreintes de la base rougissaient d'elles-mêmes après le 13.12.
//  Le rendu serveur est synchrone : on fige Date le temps d'un rendu, puis on rend l'horloge réelle.
// ============================================================
import { vi } from "vitest";

export const FESTE_ZEIT = Date.parse(process.env.AUS_FESTE_ZEIT || "2026-12-10T10:00:00Z");

export function mitFesterZeit(fn) {
  vi.useFakeTimers({ toFake: ["Date"], now: FESTE_ZEIT });
  try { return fn(); } finally { vi.useRealTimers(); }
}

/** 8dbed0ad4d3 (23.12.2026, sans clé) : une échéance s'écrit avec son année. LISTE FERMÉE : cette seule phrase du Cockpit, ramenée à sa forme d'avant ; tout autre octet reste comparé. */
export const fristOhneJahr = (html) => html.replace("ist überfällig (seit 30.11.2026).", "ist überfällig (seit 30.11.).");
