// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1 : G19, G20, G21) — clé `hotfix:prognose_klar_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-prognose-klar-1216.md. Vorausblick et Planungsassistent : dire ce qui est compté.
//   G19 : Abwesenheit — les 4 tuiles commencent la semaine EN COURS (jours d'aujourd'hui à dimanche), comme la
//         Bedarfsprognose ; les jours d'absence se comptent du lundi au dimanche, une fois par personne et par jour
//         (deux Anträge qui se chevauchent ne doublent rien ; accordé l'emporte sur demandé).
//   G20 : Abdeckung — les heures du plan incluent la pause (la Kette compte net) : on l'écrit.
//   G21 : Wochenprognose Kraftstoff — une source tombée n'est plus une hypothèse muette : « teilweise gemessen » et
//         ce qui a été supposé.
//  Fonctions PURES ; clé AUS : les appelants gardent la branche d'hier, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const PROGNOSE_KLAR_SCHALTER = "hotfix:prognose_klar_1216";
export function prognoseKlarAn() {
  try { return schalterAn(PROGNOSE_KLAR_SCHALTER) === true; } catch { return false; }
}

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** G19 · les jours comptés d'une semaine : lundi → dimanche, sans les jours passés. */
export function wochenTage(montag, heute) {
  return [0, 1, 2, 3, 4, 5, 6].map((i) => plus(montag, i)).filter((iso) => !heute || iso >= heute);
}
/** G19 · le premier lundi des tuiles : la semaine en cours (k = 0). */
export const ersteWoche = () => 0;

/** G19 · compte personnes et jours, une fois par personne et par jour ; accordé l'emporte sur demandé.
 *  `treffer` : [{ wer, iso, sicher: bool }] → { sicher: { personen, tage }, moeglich: { personen, tage } } */
export function abwesenheitZaehlen(treffer) {
  const s = new Map(), m = new Map();
  for (const t of Array.isArray(treffer) ? treffer : []) {
    if (!t || !t.wer || !t.iso) continue;
    const k = `${t.wer}|${t.iso}`;
    if (t.sicher) { s.set(k, t.wer); m.delete(k); } else if (!s.has(k)) m.set(k, t.wer);
  }
  return { sicher: { personen: new Set(s.values()).size, tage: s.size }, moeglich: { personen: new Set(m.values()).size, tage: m.size } };
}

/** G20 · la phrase de l'Ist, avec la pause dite. */
export function abdeckungIst(geplant, basis, anteil) {
  return `Mit dem Vorschlag ${geplant} von ${basis} geplant (Planzeiten inkl. Pause, ${anteil})`;
}

/** G21 · les hypothèses prises faute de lecture. */
export function kraftstoffAnnahmen({ matrix, regeln, uk }) {
  const a = [];
  if (!matrix || (typeof matrix === "object" && !Object.keys(matrix).length)) a.push("Entfernungen nicht lesbar");
  if (!regeln) a.push("Weg-Toleranz nicht lesbar — 0 % angenommen");
  if (!Array.isArray(uk)) a.push("Unterkünfte nicht lesbar — Abfahrt vom Wohnort angenommen");
  return a;
}
/** G21 · la tuile : « teilweise gemessen » quand une hypothèse a été prise ; ton « warn ». */
export function kachelMitAnnahmen(k, annahmen) {
  if (!k || !Array.isArray(annahmen) || !annahmen.length || k.ton === "grau") return k;
  return { ...k, fuss: `${k.fuss ? `${k.fuss} · ` : ""}teilweise gemessen`, ton: k.ton === "ok" ? "warn" : k.ton, title: annahmen.join(" · ") };
}
