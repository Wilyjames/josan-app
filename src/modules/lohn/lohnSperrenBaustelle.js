// ============================================================
//  QCM C10 · INHABER-ENTSCHEID 30.10.2026 (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md)
//  « QM et EL voient les blocages de paie d'un chantier ? — Oui, une liste
//  sans montants. »
//
//  WER auf DIESER Baustelle (ein Kasten einer Woche) eine gesperrte
//  Lohn-Freigabe hätte, und WARUM — dieselbe Regel wie die Tür der Paie
//  (`maPlanbarFuerEinsaetze` : jede gearbeitete Journée mit ihrer Funktion, an
//  ihrem Datum ; die Pflicht-Nachweise immer). Ausgabe : nur Name und Gründe.
//  Kein Betrag, kein Satz, keine Stunde : die Liste kennt diese Felder nicht.
//  Das Recht : `sonder.lohnsperren_baustelle` (rechteKatalog.js, 20261031137000).
// ============================================================
import { maPlanbarFuerEinsaetze, sperrGrundText } from "../verwaltung/logic.js";
import { maByName } from "../../lib/lohn.js";
import { clean } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js"; import { personalUngelesen, PERSONAL_UNGELESEN } from "./satzUngelesen.js";

export const LOHNSPERREN_RECHT = "sonder.lohnsperren_baustelle";
export const OHNE_AKTE_GRUND = "Keine Mitarbeiter-Akte — Lohn nicht freigebbar";

/** Die Einsätze eines Kastens (`weekEinsaetze(week)` gefiltert auf `bi`),
 *  mit dem Datum ihres Tages. */
export function kastenEinsaetze(einsaetze, week, bi) {
  return (einsaetze || []).filter((e) => e && e.block === bi && clean(e.name))
    .map((e) => ({ name: clean(e.name), maId: clean(e.maId), funktion: clean(e.funktion),
      datum: (week && dayDate(week.monday, e.tag)) || null }));
}

/** [{ name, gruende: [Text] }] — nach Name sortiert, ohne Beträge. */
export function lohnSperrenBaustelle({ einsaetze = [], sd = null, maDokumente = [], dokumentTypen = [], jetzt = new Date() } = {}) {
  const jePerson = new Map();
  for (const e of einsaetze || []) {
    const m = (e.maId && ((sd && sd.mitarbeiter) || []).find((x) => x && x.id === e.maId)) || maByName(sd, e.name) || null;
    const k = m ? "id:" + m.id : "name:" + e.name.toLowerCase();
    if (!jePerson.has(k)) jePerson.set(k, { m, name: (m && m.name) || e.name, eins: [] });
    if (e.funktion && e.datum) jePerson.get(k).eins.push({ funktion: e.funktion, datum: e.datum });
  }
  const out = [], blind = personalUngelesen(sd);   // Z4 24.12 : ohne gelesene Mitarbeiter-Liste ist « keine Akte » keine Aussage
  for (const { m, name, eins } of jePerson.values()) {
    if (!m) { out.push({ name, gruende: [blind ? PERSONAL_UNGELESEN : OHNE_AKTE_GRUND] }); continue; }
    const docs = (maDokumente || []).filter((d) => d && d.mitarbeiterId === m.id && !d.deletedAt);
    const p = maPlanbarFuerEinsaetze(docs, dokumentTypen || [], eins, sd, jetzt, { maId: m.id });   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur
    if (p && !p.planbar) out.push({ name, gruende: (p.gruende || []).map(sperrGrundText) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, "de"));
}
