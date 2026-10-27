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
import { sSet } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "./repository.js";

/** Rend `{ angelegt, antrag, grund }` — `angelegt: false` quand une absence
 *  couvre déjà ce jour (ou que le jour n'est pas une date). */
export async function krankAusDurchfuehrung({ name, maId = null, tag, akteur = null, baustelle = "" } = {}) {
  const t = String(tag || "").slice(0, 10);
  const wer = clean(name);
  if (!wer || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return { angelegt: false, grund: "ohne Datum" };
  const neu = { id: "krank-df-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    typ: "krank", name: wer, maId: maId || null, von: t, bis: t, status: "eingereicht",
    quelle: "durchfuehrung", erstellt: new Date().toISOString(),
    detail: "Durchführung: Krank gemeldet — zu klären" + (clean(baustelle) ? ` (${clean(baustelle)})` : "")
      + (clean(akteur) ? ` · erfasst von ${clean(akteur)}` : "") };
  const tor = await abwesenheitTor.erfassen({ neu,
    schreibe: async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; } });
  if (!tor.ok) return { angelegt: false, grund: tor.konflikt ? "schon erfasst" : "nicht geschrieben" };
  await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "krank_aus_durchfuehrung",
    prioritaet: "wichtig", id: "krank-aus-durchfuehrung:" + neu.id,
    titel: "Krank gemeldet (Durchführung) — Krankmeldung klären",
    text: `${wer}: ${t} — die Schicht ist als „Krank gemeldet“ nicht durchgeführt. Die Krankmeldung wartet auf Bestätigung (erst dann Lohnfortzahlung, AU anfordern).`,
    ziel: { view: "antr" } }).catch(() => {});
  return { angelegt: true, antrag: neu };
}
