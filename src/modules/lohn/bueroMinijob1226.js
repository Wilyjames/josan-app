// 26.12.2026 (A6) — EIN MINIJOB IM BÜRO ÜBER DER GRENZE SAGTE NICHTS. Auf der Baustelle deckelt die App (lib/lnOptimierung.js) ; das Büro
// zahlt die ganze Summe, und niemand las, dass sie über der Grenze liegt. Hier steht nur der Hinweis : kein Betrag, kein Export ändert sich.
// Schalter lohn:buero_minijob_hinweis_1226 (AUS). Die Grenze ist die der Baustelle (`minijobGrenze`), je Monat ; der Vertrag der am Monatsende.
import { schalterAn } from "../../data/backendFlag.js";
import { istGeringfuegig, minijobGrenze } from "../../lib/lnOptimierung.js";
import { maVertragAm } from "../../lib/vertrag.js";

export const BUERO_MINIJOB_SCHALTER = "lohn:buero_minijob_hinweis_1226";
export const bueroMinijobAn = () => { try { return schalterAn(BUERO_MINIJOB_SCHALTER) === true; } catch { return false; } };
/** Wie viel über der Grenze ({ grenze, mehr }), oder null. `betrag` ohne VMA (steuerfrei, zählt nicht mit). */
export function bueroMinijobUeber(sd, maId, monat, betrag) {
  const m = /^\d{4}-\d{2}$/.test(String(monat || "")) ? monat : null, ma = m && ((sd && sd.mitarbeiter) || []).find((x) => x && x.id === maId); if (!ma) return null;
  const ende = `${m}-${String(new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate()).padStart(2, "0")}`; if (!istGeringfuegig(maVertragAm(ma, ende))) return null;
  const grenze = minijobGrenze(sd, m), mehr = Math.round(((+betrag || 0) - grenze) * 100) / 100; return mehr > 0 ? { grenze, mehr } : null;
}
