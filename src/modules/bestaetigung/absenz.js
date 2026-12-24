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
import { weekEinsaetze } from "../../lib/woche.js"; import { N3_SCHALTER, n3An } from "../../lib/business1213.js";   // Z1 N3 (13.12)
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";
import { schalterAn } from "../../data/backendFlag.js";   // P3 P48
import { sKey, schnappschuss } from "./logic.js"; import { erledigtSiebenAn } from "../notifications/erledigtSieben1223.js";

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
      if (typeof grenze.beantwortet === "function" && grenze.beantwortet(e)) continue;   // « Hat gearbeitet », « Ist krank gegangen » : un humain a tranché, la Schicht reste payée
    }
    const id = (e.maId != null && String(e.maId).trim()) || (maId ? maId(e.name) : null);   // AUDIT PLANUNG 08.12 (B2) : la maId de la case d'abord, le nom ensuite (nom de cellule ≠ fiche : le conflit se perdait)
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

/** Le mot de l'écran pour le statut écrit — c'est lui qui paraît dans les textes. */
const statusWort = (st) => (st === "abgelehnt" ? "abgesagt" : "noch unsicher");

/** Beschreibung du planungs_fall (documentation Admin/GF/Teamleiter/Einsatzleiter).
 *  `st` dit ce qui a VRAIMENT été écrit : sans lui, le texte reste celui d'hier. */
export const abwesenheitFallText = (k, st = "pendeln") =>
  `${k.name} ist am ${tagDe(k.tagIso)} abwesend (${k.grund}), war aber für ` +
  `${k.baustelle} bestätigt eingeplant. Die Zuweisung steht jetzt auf „${statusWort(st)}“ — ` +
  `Ersatz prüfen oder Einsatz anpassen.`;

// ============================================================
//  P3 P48 (= P1 P44) · 14.11.2026 — UNE ABSENCE SUR UN JOUR À VENIR N'EST PAS
//  UNE INCERTITUDE. `read_from["abwesenheit:kollision_zukunft_abgelehnt"] = "an"`,
//  AUS par défaut : sans elle, tout conflit repasse en « pendeln », comme hier.
// ============================================================
export const P48_SCHALTER = "abwesenheit:kollision_zukunft_abgelehnt";

/** AUS par défaut, et AUS dès que la lecture tombe : jamais de bascule dans le doute. */
export function zukunftAbgelehntAn() {
  try { return schalterAn(P48_SCHALTER) === true; } catch { return false; }
} const r4IdAn = () => { try { return schalterAn("concept:v2_signal_zustaende_1218") === true; } catch { return false; } };   // V2-RACCORD R4 (clé écrite en toutes lettres : aucun import de la V2 hors des hôtes nommés, banc zeit)

/** LE STATUT QUE LE CONFLIT ÉCRIT : « abgelehnt » pour un jour STRICTEMENT à venir
 *  (sous la clé), « pendeln » partout ailleurs.
 *
 *  Le jour MÊME reste « pendeln » : la journée est commencée, l'Einsatzleitung peut
 *  encore avoir fait venir quelqu'un. Le jour passé aussi (S053 : elle tranche après
 *  coup). Les deux bornes se lisent du même côté — le jour ISO de Berlin — pour qu'une
 *  Schicht ne change pas d'avis entre 23 h et 1 h. */
export function abwesenheitStatusFuer(k, jetzt = new Date()) {
  if (!zukunftAbgelehntAn()) return "pendeln";
  const tag = k && typeof k.tagIso === "string" ? k.tagIso.slice(0, 10) : "";
  let heute;
  try { heute = berlinTag(jetzt instanceof Date ? jetzt : new Date(jetzt)) || ""; } catch { heute = ""; }
  if (!tag || !heute) return "pendeln";          // une date illisible ne décide rien
  return tag > heute ? "abgelehnt" : "pendeln";
}

/** Motif inscrit dans l'entrée conf2 repassée en pendeln. */
export const abwesenheitPendelnGrund = (k) =>
  `Abwesenheit (${k.grund}) am ${tagDe(k.tagIso)} — Zuweisung erneut prüfen`;

/** Motif inscrit dans l'entrée conf2 passée en abgelehnt (jour à venir, P3 P48) :
 *  il ne DEMANDE rien, il CONSTATE — c'est toute la différence avec « erneut prüfen ». */
export const abwesenheitAbgelehntGrund = (k) =>
  `Abwesenheit (${k.grund}) am ${tagDe(k.tagIso)} — Einsatz abgesagt, Ersatz einplanen`;

/** Le motif qui va avec le statut écrit. */
export const abwesenheitGrundFuer = (k, st = "pendeln") =>
  (st === "abgelehnt" ? abwesenheitAbgelehntGrund(k) : abwesenheitPendelnGrund(k));

/** Notification à l'Einsatzleiter (routage strict — SEUL ce profil). */
export function abwesenheitNotif(k, st = "pendeln") {
  return {
    an: "dispo:einsatzleiter", ...(r4IdAn() || erledigtSiebenAn() ? { id: `abwesenheit-konflikt:${k.tag}:${k.schichtKey}` } : {}),   // V2-RACCORD R4 (12.2, clé concept:v2_signal_zustaende_1218) : l'identifiant de la Schicht (même forme que la cloche MA, aucun motif) — rattachement au signal V2 ; AUS : la cloche d'hier
    typ: "abwesenheit_konflikt",
    prioritaet: "wichtig",
    titel: "Abwesenheit kollidiert mit Zuweisung",
    text: `${k.name}: Abwesenheit (${k.grund}) am ${tagDe(k.tagIso)} trotz bestätigter ` +
      `Zuweisung (${k.baustelle}). Zuweisung steht jetzt auf „${statusWort(st)}“.`,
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
    prioritaet: n3An(N3_SCHALTER.prioritaet) ? "wichtig" : "normal",   // Z1 N3 (13.12) : fix:glocke_prioritaet_zusage_au_1213 — « normal » est rangé « info » (ne compte pas) : le MA risquait de venir quand même
    titel: "Deine Zusage ist aufgehoben",
    text: `${k.baustelle} · ${tagDe(k.tagIso)}: Abwesenheit (${k.grund}) — du musst diese Schicht nicht antreten. Die Einsatzleitung plant neu.`,
    ziel: { view: "plan" },
  };
}
