// ============================================================
//  NUIT 30.11 · L3 vague 2 (C11-LNKL) — LA KLÄRUNG A UNE ÉCHÉANCE.
//
//  Décision (propriétaire via M3) : deux jours ouvrés par défaut, une puce
//  « überfällig » à l'écran, la relance par le serveur
//  (migration 20261130121000, job l3-klaerung-fristen) — pas de Wächter du
//  navigateur. Une seule clé pour les trois :
//  read_from["ln:klaerung_frist_1130"] = "an" (AUS : la Klärung d'hier).
//  La règle de calcul est LA MÊME que celle du serveur
//  (`_l3_plus_werktage`, `_l3_klaerung_soll`) : lundi–vendredi, les jours
//  fériés ne sont pas connus et comptent comme ouvrés ; l'échéance est
//  `frist`, sinon le jour (Berlin) de `createdAt` + 2 jours ouvrés.
//  Pure, sauf la lecture de l'interrupteur.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const KLAERUNG_FRIST_SCHALTER = "ln:klaerung_frist_1130";
export const KLAERUNG_FRIST_WERKTAGE = 2;

export function klaerungFristAn() {
  try { return schalterAn(KLAERUNG_FRIST_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => String(v == null ? "" : v).trim();

/** « AAAA-MM-JJ » d'un jour réel, ou "". */
export function tagIso(v) {
  const s = txt(v); const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? s : "";
}

/** Le jour de Berlin d'un instant ISO, ou "". */
export function berlinerTag(iso) {
  const t = Date.parse(txt(iso));
  if (!Number.isFinite(t)) return "";
  try {
    BERLIN = BERLIN || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });   // construit une fois : appelé des milliers de fois par « Rechnung fehlt », le construire coûtait plus que tout le reste
    return BERLIN.format(new Date(t));
  } catch { return ""; }
}
let BERLIN = null;

/** n jours ouvrés (lundi–vendredi) après le jour donné. */
export function plusWerktage(iso, n = KLAERUNG_FRIST_WERKTAGE) {
  const s = tagIso(iso); if (!s) return "";
  const d = new Date(s + "T00:00:00Z"); let k = 0;
  while (k < Math.max(0, n | 0)) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) k++; }
  return d.toISOString().slice(0, 10);
}

/** L'échéance d'une Klärung : sa `frist`, sinon createdAt + 2 jours ouvrés. */
export const klaerungFristVon = (k) => tagIso(k && k.frist) || plusWerktage(berlinerTag(k && k.createdAt));

/** Vrai si la Klärung attend encore (offen ou beantwortet) et que son échéance est passée. */
export function klaerungUeberfaellig(k, heute = berlinerTag(new Date().toISOString())) {
  if (!k || !["offen", "beantwortet"].includes(k.status)) return false;
  const f = klaerungFristVon(k);
  return !!f && !!tagIso(heute) && f < heute;
}
