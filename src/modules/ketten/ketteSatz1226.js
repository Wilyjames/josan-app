// ============================================================
//  SMART · KETTE (JUMEAU-2, 26.12.2026, clé smart:kette_klar_1226) — LES PHRASES D'UNE ATTENTE, UNE SEULE FOIS : la carte « Ketten » et Wily disent la même chose.
//  PUR : ni lecture, ni écriture. Les données viennent de `kettenLage` (lib/ketten/ketteKompass.js).
// ============================================================
import { WARTET as A } from "../../lib/ketten/ketteKlar1226.js";
import { anzeigeTag } from "../../lib/dates.js";

export const KETTE_NAME = Object.freeze({ abwesenheit: "Ersatz", baustellenende: "Abschluss der Baustelle", neuer_auftrag: "Neuer Auftrag", aufnahme: "Aufnahme", audit_probe: "Audit-Probe", erneuerung_nachweis: "Nachweis erneuern",
  erneuerung_tuev: "TÜV", erneuerung_fuehrerschein: "Führerschein", erneuerung_material: "Material", ersatz_schichten: "Ersatz für Schichten" });

/** « seit 24.12. (2 Tage) » ; sans heure connue : rien. */
export const seit = (iso, jetzt = Date.now()) => { const t = Date.parse(iso || ""); if (!Number.isFinite(t)) return ""; const n = Math.floor((jetzt - t) / 864e5); return `seit ${anzeigeTag(iso)}${n > 0 ? ` (${n} ${n === 1 ? "Tag" : "Tage"})` : ""}`; };

/** « Ersatz: Musterstadt · Schritt 2 von 6 » */
export const kopf = (w) => [`${KETTE_NAME[w.kette] || "Kette"}${w.name ? `: ${w.name}` : ""}`, w.von ? `Schritt ${w.nr} von ${w.von}` : ""].filter(Boolean).join(" · ");

/** Ce qui m'attend. */
export function wasWartet(w) {
  if (w.art === A.JA) return "wartet auf dein Ja";
  if (w.art === A.FEHLER) return "ging nicht";
  if (w.art === A.ZUSAGE) return w.wartetPerson ? `${w.wartetPerson} hat noch nicht zugesagt` : "Der Ersatz hat noch nicht zugesagt";
  if (w.art === A.STEHT) return "blockiert";
  if (w.art === A.FEHLT) return "die Aufgabe dazu fehlt";
  if (w.art === A.VORBEI) return "Die Schicht ist vorbei";
  return "wartet auf deine Aufgabe";
}
/** Ce qui attend chez quelqu'un d'autre. */
export const wasFehlt = (w) => (w.art === A.JA ? "das Ja fehlt" : w.art === A.AUFGABE ? "Aufgabe offen" : wasWartet(w));
/** Chez qui : les profils, en codes. */
export const beiWem = (w) => (w.bei && w.bei.length ? w.bei : w.fuer || []);
