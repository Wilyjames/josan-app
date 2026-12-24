// MA-3 · 23.12.2026 — les lignes de MaSonstigeKurz.jsx, calculées à part. Pur, lecture seule.
import { euro } from "../../lib/format.js";
import { anzeigeTag, berlinTag } from "../../lib/dates.js";
import { sonstigeSatz } from "../ma-design/infoSatz.js";
import { antraegeVon, statusInfo, typInfo } from "./logic.js";

export const RUECKFRAGE_AN_DICH = "Rückfrage — wartet auf dich";
const KLASSE = { gruen: "genehmigt", rot: "abgelehnt" };   // les pastilles de la liste d'à côté (st-chip), même couleur par sens
const person = (mitarbeiter, id) => ((mitarbeiter || []).find((m) => m && m.id === id) || {}).name || "";
/** Le jour de BERLIN de la demande : envoyée à 0 h 30, elle est d'aujourd'hui, pas d'hier (UTC). */
const gestellt = (a) => { const d = new Date((a && (a.createdAt || a.updatedAt)) || NaN); return isNaN(d) ? "" : anzeigeTag(berlinTag(d)); };

/** Ce qui dit DE QUOI il s'agit : la Schicht et le collègue d'un Tausch, le jour de la demande. */
export function antragWorum(a, mitarbeiter = []) {
  if (!a) return "";
  const mit = a.typ === "tausch" ? person(mitarbeiter, a.zielMitarbeiterId) : "";
  return [a.typ === "tausch" && a.schichtRef ? a.schichtRef.label : "", mit ? "mit " + mit : "", gestellt(a) ? "von dir gestellt am " + gestellt(a) : ""].filter(Boolean).join(" · ");
}

/** Les demandes d'un collègue qui attendent MA réponse d'abord, puis les miennes, la plus récente en tête. */
export function sonstigeKurz(antraege, meId, mitarbeiter = []) {
  if (!meId) return [];
  const anMich = (antraege || []).filter((a) => a && a.typ === "tausch" && a.status === "kollege" && a.zielMitarbeiterId === meId)
    .map((a) => ({ id: a.id, ic: "🙋", titel: "Tausch-Anfrage an dich", detail: [a.name, a.schichtRef && a.schichtRef.label].filter(Boolean).join(" · "),
      bereich: "tausch", info: "Bis zu deiner Antwort bleibt die Schicht bei " + (a.name || "deinem Kollegen") + ".", knopf: "Antworten", klasse: "eingereicht", wort: "wartet auf dich", status: a.status }));
  const meine = antraegeVon(antraege, meId).map((a) => { const t = typInfo(a.typ), s = statusInfo(a.status);
    return { id: a.id, ic: t.ic, titel: t.label, detail: [a.betrag != null ? euro(a.betrag) : "", antragWorum(a, mitarbeiter)].filter(Boolean).join(" · "),
      info: sonstigeSatz(a, { kollege: person(mitarbeiter, a.zielMitarbeiterId) }), bereich: a.typ === "vorschuss" ? "vorschuss" : "tausch", knopf: "Ansehen", frage: a.status === "rueckfrage" ? a : null, klasse: KLASSE[s.farbe] || "eingereicht", wort: s.key === "rueckfrage" ? RUECKFRAGE_AN_DICH : s.label, status: s.key }; });
  return [...anMich, ...meine];
}
