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
export function abwesenheitsKonflikte(week, statusMap, istAbwesend, maId) {
  if (!week || !statusMap || typeof istAbwesend !== "function") return [];
  const out = [];
  for (const e of weekEinsaetze(week)) {
    if (!e.wirk.zaehlt) continue; // storniert/Ausfall ne compte pas — rien à basculer
    if ((statusMap.get(e.id) || {}).st !== "bestaetigt") continue; // seul le vert bascule
    const dd = week.monday ? dayDate(week.monday, e.tag) : null;
    const tagIso = dd ? isoDay(dd) : null;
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

/** Beschreibung du planungs_fall (documentation Admin/GF/Teamleiter/Einsatzleiter). */
export const abwesenheitFallText = (k) =>
  `${k.name} ist am ${k.tagIso || "?"} abwesend (${k.grund}), war aber für ` +
  `${k.baustelle} bestätigt eingeplant. Die Zuweisung wurde auf „pendeln" gesetzt — ` +
  `Ersatz prüfen oder Einsatz anpassen.`;

/** Motif inscrit dans l'entrée conf2 repassée en pendeln. */
export const abwesenheitPendelnGrund = (k) =>
  `Abwesenheit (${k.grund}) am ${k.tagIso || "?"} — Zuweisung erneut prüfen`;

/** Notification à l'Einsatzleiter (routage strict — SEUL ce profil). */
export function abwesenheitNotif(k) {
  return {
    an: "dispo:einsatzleiter",
    typ: "abwesenheit_konflikt",
    prioritaet: "wichtig",
    titel: "Abwesenheit kollidiert mit Zuweisung",
    text: `${k.name}: Abwesenheit (${k.grund}) am ${k.tagIso || "?"} trotz bestätigter ` +
      `Zuweisung (${k.baustelle}). Zuweisung steht jetzt auf „pendeln".`,
    ziel: { view: "unbest" },
  };
}
