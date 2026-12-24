// FONCTIONS-1, 24.12.2026 — was nach dem Öffnen eines Schirms noch kommt : das genaue Feld, die offene Zahl, das Haus. Eine Stelle für jede Antwort von Wily (App.jsx#oeffneZiel ruft sie).
// Und « die letzte Zahl » : der Schirm der Rentabilität und Wily merken sich dieselbe, damit « Woraus besteht die Zahl? » weiß, welche gemeint ist. Nur im Speicher der Seite.
import { feldZiel } from "./feldZiel1224.js"; import { zielSetzen } from "../../modules/suche/ziel.js";

const WARTET_MS = 20000, GILT_MS = 10 * 60000, hoerer = new Set();
let post = null, letzte = null;

/** Eine Zahl der Rentabilität öffnen. Ist der Schirm noch nicht da, wartet sie kurz auf ihn. `z` : { k, s, periode?, anker? } */
export function zahlPost(z) { if (hoerer.size) { hoerer.forEach((f) => f(z)); return; } post = { z, bis: Date.now() + WARTET_MS }; }
/** Der Schirm hört zu ; was schon wartet, bekommt er sofort. → aufhören() */
export function zahlPostHoeren(f) { hoerer.add(f); if (post) { const p = post; post = null; if (Date.now() < p.bis) f(p.z); } return () => { hoerer.delete(f); }; }

/** { k, s, periode, anker, drole, q? } : zuletzt geöffnet oder von Wily genannt. `q` : was der Schirm gerechnet hat. */
export function zahlMerken(z) { letzte = z ? { ...z, um: Date.now() } : null; }
export function letzteZahl(drole) { return letzte && letzte.drole === drole && Date.now() - letzte.um < GILT_MS ? letzte : null; }

export function zielImFeld(z) {
  if (!z) return;
  if (z.haus) zielSetzen("unterkunft", "haus:fokus", { hausId: z.haus, seg: "haeuser" });
  if (z.zahl) zahlPost(z.zahl);
  if (z.feld) feldZiel({ feld: z.feld, oeffner: typeof z.oeffner === "function" ? z.oeffner : null });
}
