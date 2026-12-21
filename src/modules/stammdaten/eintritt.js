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
import { berlinTagPlus } from "../../lib/dates.js"; import { schalterAn } from "../../lib/schalterKarte.js";   // hotfix 11.12 : stammdaten:eintritt_fix_1211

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

// ============================================================
//  11.12.2026 · HOTFIX (ordre de la propriétaire) — « EINTRITT » NE SE SAISIT PAS.
//  Mesuré au navigateur (Chromium de-DE, ?dev=dispo) : la date tapée au clavier ne tient pas. Le champ
//  est contrôlé par la valeur RANGÉE (`value={m.eintritt||""}`) et la garde de frappe ci-dessus rend la
//  main sans rien ranger : au premier chiffre de l'année (« 0002-03-15 »), React remet l'input à la
//  valeur rangée — vide — et efface jour, mois et année. Chaque chiffre repart de zéro ; « 15032025 »
//  finit sur un champ vide. Le Geburtstag voisin, sans garde, tient (mais écrit 4 fois).
//  Derrière read_from["stammdaten:eintritt_fix_1211"] = "an" (AUS = l'écran d'avant, octet pour octet) :
//  le champ garde un BROUILLON local de ce que la personne tape. La garde reste : une année en frappe,
//  une date refusée (+1 an, toast) ou un champ vidé en route n'écrivent rien ; la date entière et
//  permise s'écrit une fois, par `upd`, comme avant. À la sortie du champ, le brouillon tombe : un
//  champ vidé s'écrit vide (effacer reste permis), le reste revient à la valeur rangée.
// ============================================================
export const EINTRITT_FIX_1211 = "stammdaten:eintritt_fix_1211";
export const eintrittFixAn = () => { try { return schalterAn(EINTRITT_FIX_1211) === true; } catch { return false; } };

/** AN : un `onChange` du champ → { entwurf (ce que l'input montre), schreiben (null = rien), fehler (null = rien à dire) }. */
export function eintrittSchritt(wert, heute) {
  const v = String(wert == null ? "" : wert);
  if (!v || eintrittInFrappe(v)) return { entwurf: v, schreiben: null, fehler: null };
  const fehler = eintrittFehler(v, heute);
  return fehler ? { entwurf: v, schreiben: null, fehler } : { entwurf: v, schreiben: v, fehler: null };
}

/** AN : à la sortie du champ — "" si le champ a été vidé et qu'une date était rangée (on efface), sinon null. */
export function eintrittBeimVerlassen(entwurf, gespeichert) {
  return entwurf === "" && String(gespeichert || "") !== "" ? "" : null;
}
