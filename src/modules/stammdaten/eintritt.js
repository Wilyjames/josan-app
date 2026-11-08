// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — LE CHAMP « EINTRITT » DE LA FICHE
//  MITARBEITER (décision du propriétaire, Vorschlag retenu).
//
//  La fiche des Mitarbeiter (Stammdaten, table MITARBEITER) ne montrait pas la
//  date d'entrée : elle ne se saisissait qu'à la fiche du Büro-Personal ou par
//  l'import, et l'alerte des fiches incomplètes (AUD-D02-G1-003) la réclamait
//  sans endroit pour la poser. Elle se saisit maintenant sur la ligne, par le
//  même chemin que les autres champs (`upd` → mitarbeiterSchreiben, mêmes
//  droits `maDarf`, même entrée Verlauf « mitarbeiter_geaendert » avant →
//  après). Affichage de-DE (DatumFeld), stockage en jour ISO comme
//  `geburtstag`. Règle : pas au-delà d'un an après aujourd'hui (une entrée
//  prévue se pose, une faute de frappe sur l'année non). L'import ne change pas.
// ============================================================
import { berlinTagPlus } from "../../lib/dates.js";

export const EINTRITT_ZUKUNFT_TAGE = 366;
export const EINTRITT_ZU_SPAET = "Eintritt liegt mehr als ein Jahr in der Zukunft — bitte das Datum prüfen.";
export const EINTRITT_UNLESBAR = "Eintritt: kein gültiges Datum.";

/** Le plus tard permis : aujourd'hui + 1 an (jour ISO). */
export const eintrittMax = (heute) => berlinTagPlus(heute, EINTRITT_ZUKUNFT_TAGE) || "";

/** L'année encore en frappe (« 0002 », « 0202 » : le champ natif émet à chaque
 *  chiffre de l'année) : rien ne s'écrit, rien ne se dit — sans cela, quatre
 *  écritures et quatre entrées Verlauf pour une seule date. */
export const eintrittInFrappe = (wert) => { const m = /^(\d{4})-/.exec(String(wert || "")); return !!m && +m[1] < 1950; };

/** null = la valeur se pose ; sinon le motif du refus. Vide = effacer, permis. */
export function eintrittFehler(wert, heute) {
  const v = String(wert == null ? "" : wert).trim();
  if (!v) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  if (!d || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return EINTRITT_UNLESBAR;
  const max = eintrittMax(heute);
  if (max && v > max) return EINTRITT_ZU_SPAET;
  return null;
}
