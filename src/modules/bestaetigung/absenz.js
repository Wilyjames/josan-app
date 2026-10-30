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

// ============================================================
//  QCM N3 (30.10.2026, Entscheid des Inhabers) — EINE GEMELDETE ABWESENHEIT
//  LEHNT DEN KÜNFTIGEN EINSATZ AB; DER HEUTIGE BLEIBT EINE MELDUNG.
//
//  Frage des QCM : « Absence signalée : la mission passe en "refusée" ? »
//  Antwort : « a) Oui pour les missions futures ; le jour même reste un
//  message ».
//
//  BEFUND auf der Basis (ad11ace5f) : A2 setzte JEDEN betroffenen Tag auf
//  „pendeln" — den künftigen wie den heutigen (`abwesenheitAbgleichen`,
//  bestaetigung/repository.js l.896, mit `abwesenheitPendelnGrund` oben).
//  „pendeln" heißt: die Zuweisung wartet wieder auf eine Antwort. Für einen
//  Einsatz in drei Tagen, dessen Mann seine Abwesenheit gemeldet hat, ist das
//  zu schwach: er steht weiter im Plan und wartet, statt abgelehnt zu sein.
//
//  ZWEI HÄLFTEN, genau wie die Antwort :
//   · TAG > HEUTE  → „abgelehnt". Der künftige Einsatz ist abgelehnt.
//   · TAG <= HEUTE → „pendeln", unverändert wie bisher. Das ist das
//     „message" der Antwort: der planungs_fall und die Glocke an den
//     Einsatzleiter sagen es, aber nichts wird abgelehnt.
//
//  ENTSCHIEDEN (die Antwort sagt es nicht ausdrücklich, die sichere Lösung
//  wird gebaut, es wird nicht angehalten) :
//   ① Der heutige Tag behält GENAU die Behandlung von vorher. Die Antwort
//     sagt „reste un message" — „bleibt", nicht „wird". Also wird dem
//     heutigen Tag nichts GENOMMEN: sein Übergang grün → pendeln war schon
//     die Meldung und bleibt sie. Ihn jetzt still zu entschärfen hieße,
//     einen bestehenden Schutz abzubauen, und das steht in keiner Antwort.
//   ② Ein Tag in der VERGANGENHEIT wird wie heute behandelt, nicht wie die
//     Zukunft. Einen gelaufenen Einsatz nachträglich abzulehnen würde eine
//     Leistung umschreiben, die die Lohnabrechnung schon gelesen hat.
//     „missions futures" heißt künftig, und die Vergangenheit ist es nicht.
//   ③ Ohne Datum (kein `tagIso`, keine Uhr) bleibt es „pendeln": ohne zu
//     wissen, ob der Tag künftig ist, wird nicht abgelehnt.
//
//  Kein Recht wird angefasst (N3 ist kein ⚠ retrait), keine Rolle steht im
//  Code, die Glocke bleibt beim strengen Routing an `dispo:einsatzleiter`.
//  Bank : src/__tests__/qcm/n3-abwesenheit-lehnt-kuenftige-ab.test.js
// ============================================================

/** Der heutige Tag in derselben Zeitrechnung wie der Rest des Hauses
 *  (MSP.2 : die Telefone stehen auf deutscher Zeit). */
export const n3HeuteIso = (jetzt = new Date()) => isoDay(jetzt instanceof Date ? jetzt : new Date(jetzt));

/** N3 — was der Konflikt `k` mit der Zuweisung macht : „abgelehnt" für einen
 *  künftigen Tag, „pendeln" für heute, früher und das Unbekannte. */
export function n3Wirkung(k, heuteIso = n3HeuteIso()) {
  const tag = String((k && k.tagIso) || "").slice(0, 10);
  const heute = String(heuteIso || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag) || !/^\d{4}-\d{2}-\d{2}$/.test(heute)) return "pendeln";
  return tag > heute ? "abgelehnt" : "pendeln";
}

/** Der Grund in der conf2-Zeile. Für heute bleibt er wörtlich der von vorher. */
export const n3Grund = (k, wirkung) => wirkung === "abgelehnt"
  ? `Abwesenheit (${k.grund}) am ${k.tagIso || "?"} — gemeldete Abwesenheit, Einsatz abgelehnt`
  : abwesenheitPendelnGrund(k);

/** Die Beschreibung des planungs_fall. Für heute bleibt sie die von vorher. */
export const n3FallText = (k, wirkung) => wirkung === "abgelehnt"
  ? `${k.name} ist am ${k.tagIso || "?"} abwesend (${k.grund}), war aber für `
    + `${k.baustelle} bestätigt eingeplant. Der Einsatz liegt in der Zukunft und wurde `
    + `auf „abgelehnt" gesetzt — Ersatz einplanen.`
  : abwesenheitFallText(k);

/** Die Glocke an den Einsatzleiter. Für heute bleibt sie die von vorher. */
export function n3Notif(k, wirkung) {
  if (wirkung !== "abgelehnt") return abwesenheitNotif(k);
  return {
    an: "dispo:einsatzleiter",
    typ: "abwesenheit_konflikt",
    prioritaet: "wichtig",
    titel: "Abwesenheit kollidiert mit künftigem Einsatz — abgelehnt",
    text: `${k.name}: Abwesenheit (${k.grund}) am ${k.tagIso || "?"} trotz bestätigter `
      + `Zuweisung (${k.baustelle}). Der künftige Einsatz steht jetzt auf „abgelehnt" — Ersatz einplanen.`,
    ziel: { view: "unbest" },
  };
}
