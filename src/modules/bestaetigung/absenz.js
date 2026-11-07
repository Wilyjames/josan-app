// ============================================================
//  A2 — Abwesenheit ↔ Zuweisung (trou A2 de docs/LACUNES-CONFIRMEES.md).
//  Quand une absence genehmigt (Urlaub/Krank) ou une Nicht-Verfügbarkeit
//  (state:verf 'nein') chevauche une Zuweisung déjà bestätigt (verte), la
//  Zuweisung doit repasser en « pendeln », un planungs_fall documente le
//  conflit (visible Admin/GF/Teamleiter/Einsatzleiter) et l'Einsatzleiter
//  est notifié. Ce fichier ne contient QUE la logique pure ; l'application
//  (flip conf2 + persistance du fall + envoi cloche) vit dans le repository
//  (rueckRepository.abwesenheitAbgleichen). Testable sans React.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { sKey, schnappschuss } from "./logic.js";

/** Détecte les Zuweisungen vertes en conflit avec une absence.
 *  statusMap = wochenStatus(week, conf, conf2).
 *  istAbwesend(name, maId, isoTag) → raison (string) si absent, sinon falsy.
 *  maId(name) → id du Mitarbeiter (clé de state:verf). */
//  07.11.2026 · PS-05 (audit plan-schicht) — `grenze` = { geschlossen } :
//  l'écrivain AUTOMATIQUE (abwesenheitAbgleichen, lancé à la lecture du
//  Wochenplan) ne touche pas une Schicht d'un mois CLOS (`geschlossen(monat)`
//  → true ; le repository la rend fail-closed) : une AU saisie après coup ne
//  défait pas la paie d'un mois payé ; la corriger est un geste humain
//  (réouverture du mois, Einsatzleitung). Une Schicht passée d'un mois OUVERT
//  bascule toujours (Wortlaut A2, « une promesse ne survit pas à une
//  absence » ; S053 : l'Einsatzleitung tranche après coup) — la paie de ce
//  mois n'est pas encore faite. Sans `grenze` : détection pure, inchangée.
export function abwesenheitsKonflikte(week, statusMap, istAbwesend, maId, grenze = null) {
  if (!week || !statusMap || typeof istAbwesend !== "function") return [];
  const out = [];
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt) continue; // storniert/Ausfall ne compte pas — rien à basculer
    if ((statusMap.get(e.id) || {}).st !== "bestaetigt") continue; // seul le vert bascule
    const dd = week.monday ? dayDate(week.monday, e.tag) : null;
    const tagIso = dd ? isoDay(dd) : null;
    if (grenze) {
      if (!tagIso) continue;                                    // jour illisible : on ne touche pas
      if (typeof grenze.geschlossen !== "function" || grenze.geschlossen(tagIso.slice(0, 7))) continue; // mois clos (fail-closed)
    }
    const id = maId ? maId(e.name) : null;
    const grund = istAbwesend(e.name, id, tagIso);
    if (!grund) continue;
    out.push({
      name: e.name, maId: id, tag: week.tag, day: e.tag, tagIso,
      schichtKey: sKey(e), baustelle: e.baustelle, grund,
      snap: schnappschuss(e, week.monday),
    });
  }
  return out;
}

// 04.11.2026 · AUD-D05-G2-007 — le texte exposait le code interne « pendeln »
// et la date ISO (« am 2026-11-04 ») : le mot de l'écran (« noch unsicher »,
// ANTWORT_LABEL de notifications/ereignisse.js) et TT.MM.JJJJ.
const tagDe = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || ""))
  ? `${String(iso).slice(8, 10)}.${String(iso).slice(5, 7)}.${String(iso).slice(0, 4)}` : "?");

/** Beschreibung du planungs_fall (documentation Admin/GF/Teamleiter/Einsatzleiter). */
export const abwesenheitFallText = (k) =>
  `${k.name} ist am ${tagDe(k.tagIso)} abwesend (${k.grund}), war aber für ` +
  `${k.baustelle} bestätigt eingeplant. Die Zuweisung steht jetzt auf „noch unsicher“ — ` +
  `Ersatz prüfen oder Einsatz anpassen.`;

/** Motif inscrit dans l'entrée conf2 repassée en pendeln. */
export const abwesenheitPendelnGrund = (k) =>
  `Abwesenheit (${k.grund}) am ${tagDe(k.tagIso)} — Zuweisung erneut prüfen`;

/** Notification à l'Einsatzleiter (routage strict — SEUL ce profil). */
export function abwesenheitNotif(k) {
  return {
    an: "dispo:einsatzleiter",
    typ: "abwesenheit_konflikt",
    prioritaet: "wichtig",
    titel: "Abwesenheit kollidiert mit Zuweisung",
    text: `${k.name}: Abwesenheit (${k.grund}) am ${tagDe(k.tagIso)} trotz bestätigter ` +
      `Zuweisung (${k.baustelle}). Zuweisung steht jetzt auf „noch unsicher“.`,
    ziel: { view: "unbest" },
  };
}

/** AUD-D05-G2-007 — le salarié apprend que sa Zusage est levée par le système
 *  (sa réponse passait en silence de « bestätigt » à « noch unsicher »). */
export function abwesenheitMaNotif(k) {
  if (!k || !k.maId) return null;
  return {
    an: "ma:" + k.maId,
    typ: "abwesenheit_konflikt",
    id: `abwesenheit-konflikt-ma:${k.tag}:${k.schichtKey}`,
    prioritaet: "normal",
    titel: "Deine Zusage ist aufgehoben",
    text: `${k.baustelle} · ${tagDe(k.tagIso)}: Abwesenheit (${k.grund}) — du musst diese Schicht nicht antreten. Die Einsatzleitung plant neu.`,
    ziel: { view: "plan" },
  };
}
