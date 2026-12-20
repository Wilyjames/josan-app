// m1/ba-04-chantier-1111 (11.11.2026) — revue durchfuehrung H3.
// Un constat « nicht durchgeführt — Krank gemeldet » ouvre une Krankmeldung automatique chez la
// Verwaltung (abwesenheit/ausDurchfuehrung.js). Quand ce même constat est CORRIGÉ (durchgeführt,
// autre motif) ou REPRIS (offen), la Krankmeldung restait ouverte pour un jour travaillé, sans un mot.
// Ici on ne supprime rien et on ne décide pas à la place de la Verwaltung : on le lui DIT.
import { clean } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { notificationsRepository } from "../notifications/repository.js";
import { schalterAn } from "../../data/backendFlag.js";
import { krankDfZuruecknehmenAn } from "../abwesenheit/krankDfSchalter.js";

// Train 41 · P1 P20 (= P4 PN-06), couloir LZ : la cloche est un comportement NEUF → derrière
// read_from["durchfuehrung:krank_zurueck_melden"] = "an" ; AUS (défaut) = aujourd'hui, aucune cloche.
export const KRANK_ZURUECK_SCHALTER = "durchfuehrung:krank_zurueck_melden";
export function krankZurueckMeldenAn() {
  try { return schalterAn(KRANK_ZURUECK_SCHALTER) === true; } catch { return false; }
}

/** Vrai quand l'entrée d'avant était « Krank gemeldet » et que le nouveau constat ne l'est plus. */
export function krankZurueckgenommen(vorherEintrag, status, grund) {
  const warKrank = !!(vorherEintrag && vorherEintrag.st === "nicht_durchgefuehrt" && clean(vorherEintrag.grundId) === "krank");
  return warKrank && !(status === "nicht_durchgefuehrt" && clean(grund) === "krank");
}

export async function krankZurueckMelden({ vorherEintrag, status, grund, name, schichtDatum, baustelle = "", akteur = null } = {}) {
  if (!krankZurueckMeldenAn() || !krankZurueckgenommen(vorherEintrag, status, grund)) return false;
  // T41 · « 1 geste = 1 avis » (décision M4) : sous ba04-8 EIN, le retour à « offen » suit le seul chemin
  // ba04-8 (retrait de la Krankmeldung, ou sa cloche de repli) ; H3 ne sonne pas en plus.
  if (status === "offen" && krankDfZuruecknehmenAn()) return false;
  const wer = clean(name); const t = String(schichtDatum || "").slice(0, 10);
  const jetzt = status === "durchgefuehrt" ? "jetzt als „durchgeführt“ festgehalten" : status === "offen" ? "der Befund wurde zurückgenommen" : "jetzt mit einem anderen Grund festgehalten";
  const gesendet = await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "krank_aus_durchfuehrung_zurueck", prioritaet: "wichtig",
    id: `krank-aus-durchfuehrung-zurueck:${wer}:${t}:${Date.now().toString(36)}`,
    titel: "Krank gemeldet zurückgenommen (Durchführung) — Krankmeldung prüfen",
    text: `${wer}: ${t ? berlinDatum(t) : ""} — die Schicht war „Krank gemeldet“, ${jetzt}${clean(baustelle) ? ` (${clean(baustelle)})` : ""}${clean(akteur) ? ` · von ${clean(akteur)}` : ""}. `
      + "Die automatisch eröffnete Krankmeldung dieses Tages bitte prüfen und gegebenenfalls ablehnen.",
    ziel: { view: "antr" } }).then(() => true, () => false);   // M3 audit-fix 08.12 (23) : une cloche tombée n'est plus annoncée envoyée
  return gesendet;
}
