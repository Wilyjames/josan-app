// ============================================================
//  T11 (12.11.2026, M1.ba-12) — LE FIL D'UNE BAUSTELLE TERMINÉE S'ÉCRIT ENCORE N JOURS (30 par défaut, réglable),
//  puis lecture seule. Concept : coord/bus-1111 travail/concepts/T11.md (validé par le propriétaire).
//
//  INTERRUPTEUR `read_from["chat:nach_abschluss"] = "ein"`, STANDARD AUS (absent ou toute autre valeur) :
//  AUS = l'app d'aujourd'hui (le fil passe en lecture seule dès la fin). Le délai : `read_from["chat:nach_abschluss_tage"]`
//  (entier 0…365, sinon 30). Le serveur lit les MÊMES deux valeurs (migration T11, garde chat:konv:*).
//  Fiche : docs/schalter/chat-nach-abschluss.md.
//
//  LE JOUR DE FIN (J) se lit dans l'id du fil, comme `konvArchiviert` (logic.js) et comme le serveur : le jour de la
//  Schicht pour un fil s_…_t<n>, le dimanche de la semaine pour un fil de Baustelle b_…, la base pour un fil privé d_….
//  Écriture permise jusqu'à J + N inclus (J+29 et J+30 écrivent pour N = 30), refusée dès J + N + 1.
//  Un id sans semaine lisible : null — on ne juge que ce qu'on sait daté (même règle que konvArchiviert).
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { dayDate, montagVonWeekTag } from "../../lib/dates.js";

export const NACH_ABSCHLUSS_SCHALTER = "chat:nach_abschluss";
export const NACH_ABSCHLUSS_TAGE = "chat:nach_abschluss_tage";
export const NACH_ABSCHLUSS_STANDARD = 30;

const karteVon = (karte) => { try { return karte || readFromKarte(); } catch { return {}; } };

export function nachAbschlussAn(karte = null) { return karteVon(karte)[NACH_ABSCHLUSS_SCHALTER] === "ein"; }

/** Le délai en jours : un entier 0…365 dans read_from, sinon 30. */
export function nachAbschlussFrist(karte = null) {
  const w = karteVon(karte)[NACH_ABSCHLUSS_TAGE];
  const n = typeof w === "number" ? w : /^\s*\d+\s*$/.test(String(w == null ? "" : w)) ? Number(w) : NaN;
  return Number.isInteger(n) && n >= 0 && n <= 365 ? n : NACH_ABSCHLUSS_STANDARD;
}

/** J, le dernier jour du fil (minuit local), lu dans son id ; null si l'id n'est pas daté. */
export function konvLetzterTag(konvId) {
  const s = String(konvId || "");
  const d = s.match(/^d_([bs]_.+?_b\d+(?:_t\d+)?)_.+$/);
  const basis = d ? d[1] : s;
  const sm = basis.match(/^s_(.+)_b\d+_t(\d+)$/);
  const bm = basis.match(/^b_(.+)_b\d+$/);
  const slugTag = sm ? sm[1] : bm ? bm[1] : null;
  if (!slugTag) return null;
  const montag = montagVonWeekTag(slugTag.replace(/^(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{2})$/, "$1.$2-$3.$4.$5"));
  if (!montag) return null;
  const t = dayDate(montag, sm ? Number(sm[2]) : 6);
  if (!t) return null;
  t.setHours(0, 0, 0, 0);
  return t;
}

const TAG_MS = 86400000;
const mitternacht = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

/** Jours d'écriture qui restent après la fin : ≥ 0 = on écrit encore ; < 0 = délai passé.
 *  null : interrupteur AUS ou id non daté. Avant J, N + les jours jusqu'à J (l'appelant ne demande que pour un fil terminé). */
export function nachAbschlussRest(konvId, { heute = new Date(), karte = null } = {}) {
  if (!nachAbschlussAn(karte)) return null;
  const j = konvLetzterTag(konvId);
  if (!j) return null;
  const h = mitternacht(heute);
  // avant J (un fil de Baustelle dont les journées sont finies avant le dimanche de l'id) : N + les jours jusqu'à J
  return nachAbschlussFrist(karte) - Math.round((h.getTime() - j.getTime()) / TAG_MS);
}

/** Le fil terminé s'écrit encore (EIN et dans le délai). */
export function nachAbschlussOffen(konvId, opt = {}) {
  const r = nachAbschlussRest(konvId, opt);
  return r != null && r >= 0;
}

/** Le bandeau : « Baustelle abgeschlossen – noch X Tage ». */
export function nachAbschlussText(rest) {
  if (rest == null || rest < 0) return "";
  return "Baustelle abgeschlossen – noch " + rest + (rest === 1 ? " Tag" : " Tage");
}
