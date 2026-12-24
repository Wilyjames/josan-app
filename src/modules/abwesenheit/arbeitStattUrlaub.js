// ============================================================
//  AUDIT 10.11.2026 · URLAUB B1 — DÉCISION A DE PROPRIETAIRE : « LE TRAVAIL L'EMPORTE ».
//
//  Un Urlaub accordé tombe sur un jour où le Mitarbeiter a une Schicht payée
//  (faite, confirmée) : ce jour-là le congé n'est ni payé
//  (lohn/nachweis.js#kategorienAusDaten) ni débité (verwaltung/logic.js#
//  belegteTageAusFakten). On n'efface RIEN : l'Antrag reste « genehmigt », et
//  la Verwaltung le lit ici, nommé jour par jour, pour corriger le plan ou
//  l'Antrag elle-même.
//
//  Deuxième cas, même règle : l'Einsatzleitung a REFUSÉ la Einsatz-Freigabe
//  (« die Schicht bleibt, er arbeitet trotz Urlaub »). La Schicht à venir
//  reste due ; le jour où elle est faite, le congé cède — on le dit d'avance.
//
//  La question « ce jour est-il travaillé ? » a UNE réponse : `arbeitsTageVon`
//  (la même que la paie). Ce fichier ne la recalcule pas.
// ============================================================
import { arbeitsTageVon, istLeserFuer } from "../lohn/nachweis.js";
import { abwesenheitInKraft } from "./regeln.js"; import { schichtenOhneNamensgleiche } from "../verwaltung/antragZuordnung.js";
import { gleicherName } from "../../lib/format.js";
import { dayDate, isoDay, berlinTag } from "../../lib/dates.js";
import { statusWirkung } from "../../lib/lohn.js";

const tagIso = (e) => {
  const d = e && (e.date instanceof Date ? e.date : dayDate(e.monday, e.tag));
  return d && !isNaN(d) ? isoDay(d) : "";
};

/** Les jours d'Urlaub accordé qui cèdent au travail.
 *  Rend [{ antragId, name, datum, grund }] trié — `grund` :
 *   · "gearbeitet"          — une Schicht payée ce jour-là : le congé ne compte pas ;
 *   · "freigabe_abgelehnt"  — Freigabe refusée, la Schicht (à venir) reste due. */
export function urlaubArbeitKonflikte({ antraege = [], einsaetze = [], freigaben = null, heute = berlinTag(new Date()), ist = null, befund = null } = {}) {
  const out = [];
  const arbeitJeName = new Map();
  for (const a of Array.isArray(antraege) ? antraege : []) {
    if (!a || a.typ !== "urlaub" || !abwesenheitInKraft(a) || !a.von) continue;
    const von = String(a.von).slice(0, 10), bis = String(a.bis || a.von).slice(0, 10);
    const maId = a.maId || a.mitarbeiterId || "", wer = `${maId}|${a.name}`, seine = schichtenOhneNamensgleiche(Array.isArray(einsaetze) ? einsaetze : [], maId);
    if (!arbeitJeName.has(wer)) arbeitJeName.set(wer, arbeitsTageVon(seine, a.name, null, heute, istLeserFuer(ist, befund))); const arbeit = arbeitJeName.get(wer);
    const gesehen = new Set();
    for (const t of arbeit) {
      if (t < von || t > bis) continue;
      gesehen.add(t);
      out.push({ antragId: a.id || null, name: a.name, datum: t, grund: "gearbeitet" });
    }
    const f = freigaben && a.id ? freigaben[a.id] : null;
    if (!f || f.status !== "abgelehnt") continue;
    for (const e of seine) {
      if (!e || !gleicherName(e.name, a.name)) continue;
      const t = tagIso(e);
      if (!t || t < von || t > bis || gesehen.has(t)) continue;
      const w = e.wirk || statusWirkung(e.status);
      // geplant : bestätigt ou en attente de confirmation — pas storniert, pas « nicht durchgeführt »
      if (!(e.unbestaetigt || (w && w.zaehlt))) continue;
      gesehen.add(t);
      out.push({ antragId: a.id || null, name: a.name, datum: t, grund: "freigabe_abgelehnt" });
    }
  }
  return out.sort((x, y) => x.datum.localeCompare(y.datum) || String(x.name).localeCompare(String(y.name), "de"));
}

// AUDIT 10.11.2026 · URLAUB m2 — le MA demandait un Urlaub sur des jours passés (02.–03.11, Schichten
// « durchgeführt ») sans un mot. La demande reste possible (un congé oublié se régularise), mais elle se DIT
// avant l'envoi : ces jours-là ont peut-être été travaillés — et le travail l'emporte (décision A, ci-dessus).
export const URLAUB_VERGANGEN_TEXT = "Der Urlaub beginnt vor heute. An Tagen, an denen du schon gearbeitet hast, zählt die Arbeit — dort wird kein Urlaubstag bezahlt oder abgezogen. Trotzdem senden?";
export const urlaubImVergangenen = (von, heute) => !!von && !!heute && String(von).slice(0, 10) < String(heute).slice(0, 10);
