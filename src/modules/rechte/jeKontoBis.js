// ============================================================
//  M3 · 08.12.2026 · audit modC — « Einzelne Personen » : LA DATE DE FIN.
//  Le serveur (rechte_je_konto_geben, 20261113432720) refuse une fin passée
//  (22023 « Das Ende liegt in der Vergangenheit. ») : l'écran la proposait,
//  puis le refus arrivait. Et la fin « jusqu'au jour J » se lisait à
//  l'heure du POSTE (`new Date("J T23:59:59")`) : sur un poste hors de
//  Berlin, le droit finissait des heures trop tôt ou trop tard.
//  Ici : le jour J vaut jusqu'à 23:59:59 À BERLIN ; un jour avant aujourd'hui
//  (Berlin) ne part pas au serveur.
// ============================================================
import { berlinTag, berlinInstant } from "../../lib/dates.js";

/** Le premier jour de fin possible : aujourd'hui, à Berlin (« AAAA-MM-JJ »). */
export const jeKontoBisMin = (jetzt = new Date()) => berlinTag(jetzt);

/** `{ iso }` (null sans date) ou `{ fehler }` pour un jour illisible ou passé. */
export function jeKontoBisIso(tag, jetzt = new Date()) {
  const t = String(tag || "").trim();
  if (!t) return { iso: null };
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  const d = m ? berlinInstant(+m[1], +m[2], +m[3], 23, 59, 59) : null;
  if (!d || berlinTag(d) !== t) return { fehler: "Das Ende ist kein gültiges Datum." };
  if (t < jeKontoBisMin(jetzt) || d.getTime() <= new Date(jetzt).getTime()) return { fehler: "Das Ende liegt in der Vergangenheit." };
  return { iso: d.toISOString() };
}
