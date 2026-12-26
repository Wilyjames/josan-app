// ============================================================
//  27.10.2026 · RELEASE 3.2 — F9 (décision du coordinateur) : « KRANK GEMELDET »
//  AU CONSTAT N'ÉTAIT L'ABSENCE DE PERSONNE.
//
//  La Durchführung pose « nicht durchgeführt — Krank gemeldet » : la Schicht
//  n'est pas payée, et c'était tout. Aucune Krankmeldung n'existait — ni
//  compte, ni Lohnfortzahlung, ni AU réclamée. Décision : le constat ouvre
//  une Krankmeldung « offen / zu klären » (status `eingereicht`, AUCUNE
//  suite de paie tant qu'elle n'est pas confirmée) et sonne chez la
//  Verwaltung, qui la confirme ou la refuse dans les Anträge.
//
//  Par la MÊME porte que le dépôt (`abwesenheitTor.erfassen`) : elle relit
//  l'état frais, et une Krankmeldung déjà posée sur ce jour (ouverte ou
//  accordée) ne se double pas.
// ============================================================
import { clean } from "../../lib/format.js"; import { berlinDatum } from "../../lib/dates.js"; import { logEreignis } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abwesenheitTor } from "./repository.js";

/** Rend `{ angelegt, antrag, grund, benachrichtigt? }` — `angelegt: false` quand une absence
 *  couvre déjà ce jour (ou que le jour n'est pas une date). */
export async function krankAusDurchfuehrung({ name, maId = null, tag, akteur = null, baustelle = "", id = null } = {}) {
  const t = String(tag || "").slice(0, 10);
  const wer = clean(name);
  if (!wer || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return { angelegt: false, grund: "ohne Datum" };
  const neu = { id: id || "krank-df-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    typ: "krank", name: wer, maId: maId || null, von: t, bis: t, status: "eingereicht",
    quelle: "durchfuehrung", erstellt: new Date().toISOString(),
    detail: "Durchführung: Krank gemeldet — zu klären" + (clean(baustelle) ? ` (${clean(baustelle)})` : "")
      + (clean(akteur) ? ` · erfasst von ${clean(akteur)}` : "") };
  // La porte des absences a sa garde (`abwesenheit`) : un profil qui constate
  // sans pouvoir poser d'absence (Teamleiter) est refusé — la Verwaltung est
  // alors sonnée quand même, pour qu'elle la saisisse elle-même.
  let tor = null;
  try { tor = await abwesenheitTor.erfassen({ neu, schreibe: "direkt", akteur }); }
  catch (e) { console.warn("[abwesenheit] Krank aus Durchführung", e); }
  if (tor && !tor.ok && tor.konflikt) return { angelegt: false, grund: "schon erfasst" };
  const angelegt = !!(tor && tor.ok && (!tor.doppelt || id));   // Z3 26.12 : avec un `id` donné, « doppelt » = la même, reprise après un tunnel : elle est là
  const benachrichtigt = await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "krank_aus_durchfuehrung",
    prioritaet: "wichtig", id: "krank-aus-durchfuehrung:" + (angelegt ? neu.id : `${wer}:${t}`),
    titel: "Krank gemeldet (Durchführung) — Krankmeldung klären",
    text: `${wer}: ${berlinDatum(t)} — die Schicht ist als „Krank gemeldet“ nicht durchgeführt. `
      + (angelegt ? "Die Krankmeldung wartet auf Bestätigung (erst dann Lohnfortzahlung, AU anfordern)."
        : "Bitte die Krankmeldung erfassen (sie konnte nicht automatisch angelegt werden)."),
    ziel: { view: "antr" } }).then(() => true, (e) => { console.warn("[abwesenheit] Glocke Krank aus Durchführung", e); return false; });   // N4 (13.12, app-A MOYEN) : la cloche tombée remonte (`benachrichtigt: false`) jusqu'à l'écran qui constate
  return { angelegt, antrag: angelegt ? neu : null, ...(benachrichtigt ? {} : { benachrichtigt: false }) };
}

/** 12.11.2026 · ba04-8 — le constat corrigé retire la Krankmeldung qu'il avait ouverte (porte
 *  `abwesenheitTor.ausDurchfuehrungErledigen`). Rend la réponse de la porte ; une porte refusée
 *  (profil sans `abwesenheit`) rend `{ ok: false, fehler }` — l'appelant sonne alors la Verwaltung. */
export async function krankAusDurchfuehrungZuruecknehmen({ name, maId = null, tag, akteur = null, grund = "Durchführung korrigiert" } = {}) {
  let r; try { r = await abwesenheitTor.ausDurchfuehrungErledigen({ name, maId, tag, grund, akteur }); }
  catch (e) { console.warn("[abwesenheit] Krank aus Durchführung zurück", e); return { ok: false, fehler: String((e && e.message) || e) }; }
  const a = r && r.ok && !r.unveraendert ? r.antrag : null;   // la trace d'un retrait réel (jamais d'un second appel sans effet)
  if (a) await logEreignis({ domaene: "antraege", aktion: "antrag_zurueckgezogen", akteur: akteur || null,
    vorher: r.vorher || "eingereicht", nachher: "storniert", grund: a.zurueckGrund,
    ref: { antragId: a.id, typ: a.typ, name: a.name, von: a.von, bis: a.bis || a.von }, details: { quelle: "durchfuehrung" } })
    .catch((e) => console.warn("[abwesenheit] Verlauf", e));
  return r;
}
