// ============================================================
//  WORTLAUT 525 — L'UNTERKUNFT-POSTFACH. « il doit egalement avoir un
//  lohnpostfach , un unterkunftpoßfach , bref chaque profil doit avoir un
//  postfach » (Proprietaire, CEO, 09.10.2026). Concept
//  docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md §4 (Unterkunft : Fälle à
//  décider, Verträge, échéances).
//
//  M2.reste-non-fait, 12.11.2026. PUR : les données que l'écran Unterkunft lit
//  déjà (Verträge, Zahlungen, Entscheidungen), mises à la forme de la coque
//  (gemeinsam/postfachLogik.js). Aucune seconde règle : le statut d'une
//  échéance est `zahlungStatus` (logic.js). Chaque entrée renvoie à l'onglet
//  qui la traite (`geste.seg`). Interrupteur AUS read_from["postfach:unterkunft"].
// ============================================================
import { zahlungStatus, zahlungDifferenz, vertragFortgesetzt } from "./logic.js";
import { euro } from "../../lib/format.js";
import { POSTFACH_STAND, quelleOk, quelleStumm } from "../gemeinsam/postfachLogik.js"; import { berlinTag } from "../../lib/dates.js";

export const UK_POSTFACH_SCHALTER = "postfach:unterkunft";
export const ukPostfachAn = (karte) => !!karte && typeof karte === "object" && karte[UK_POSTFACH_SCHALTER] === "an";

export const UK_POSTFACH_QUELLEN = Object.freeze([
  { id: "zahlungen", label: "Mietzahlungen", herkunft: "Unterkunft · Verträge & Zahlungen" },
  { id: "vertraege", label: "Verträge, die enden", herkunft: "Unterkunft · Verträge & Zahlungen" },
  { id: "buchungen", label: "Entschiedene Unterkünfte ohne Buchung", herkunft: "Unterkunft · Entscheidung" },
]);
const HERKUNFT = Object.fromEntries(UK_POSTFACH_QUELLEN.map((q) => [q.id, q.herkunft]));
const OFFEN = new Set(["Überfällig", "Fällig", "Teilbezahlt", "In Klärung"]);
const tag = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x || "")) ? String(x).slice(0, 10) : null);
const plusTage = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const lesen = (id, daten, fehler, bauen) => {
  if (fehler) return quelleStumm(id, typeof fehler === "string" ? fehler : "nicht lesbar");
  if (daten == null) return quelleStumm(id, "nicht geladen");
  return quelleOk(id, bauen(daten));
};
const hausName = (unterkuenfte, id) => ((unterkuenfte || []).find((u) => u && u.id === id) || {}).name || "—";

/** Les échéances : à faire (überfällig, fällig, teilbezahlt, in Klärung), geplant sous 7 jours ; bezahlt = erledigt (3 derniers mois). */
export function zahlungenQuelle(zahlungen, { heuteIso = "", unterkuenfte = [], fehler = null } = {}) {
  return lesen("zahlungen", zahlungen, fehler, (l) => {
    const h = tag(heuteIso); if (!h) return [];
    const datum = new Date(h + "T12:00:00Z");
    const out = [];
    for (const z of Array.isArray(l) ? l : []) {
      if (!z || !z.id) continue;
      const st = zahlungStatus(z, datum);
      const f = tag(z.faelligAm);
      const zuTun = OFFEN.has(st) || (st === "Geplant" && f && f <= plusTage(h, 7));
      const erledigt = st === "Bezahlt" && f && f >= plusTage(h, -92);
      if (!zuTun && !erledigt) continue;
      out.push({ id: "zahlung:" + z.id, domaene: "unterkunft", art: "zahlung",
        titel: `${st} · ${hausName(unterkuenfte, z.unterkunftId)} · ${z.monat || f || "—"} · ${euro(zuTun ? Math.max(0, zahlungDifferenz(z)) : (+z.betragIst || 0))}`,
        objekt: z.unterkunftId || null, zeitraum: z.monat || null, frist: zuTun ? f : null,
        stand: zuTun ? (st === "In Klärung" || st === "Teilbezahlt" ? POSTFACH_STAND.IN_ARBEIT : POSTFACH_STAND.NEU) : POSTFACH_STAND.ERLEDIGT,
        herkunft: HERKUNFT.zahlungen, geste: { seg: "vertraege" }, datum: f });
    }
    return out;
  });
}

/** Les Verträge actifs qui finissent dans les 30 jours. */
export function vertraegeQuelle(vertraege, { heuteIso = "", unterkuenfte = [], fehler = null } = {}) {
  return lesen("vertraege", vertraege, fehler, (l) => {
    const h = tag(heuteIso); if (!h) return [];
    return (Array.isArray(l) ? l : []).filter((v) => v && v.status === "Aktiv" && tag(v.bis) && tag(v.bis) >= h && tag(v.bis) <= plusTage(h, 30) && !vertragFortgesetzt(v, l))
      .map((v) => ({ id: "vertrag:" + v.id, domaene: "unterkunft", art: "vertrag",
        titel: `Vertrag endet am ${tag(v.bis)} · ${hausName(unterkuenfte, v.unterkunftId)}${v.partner ? " · " + v.partner : ""}`,
        objekt: v.unterkunftId || null, zeitraum: tag(v.bis).slice(0, 7), frist: tag(v.bis), stand: POSTFACH_STAND.NEU,
        herkunft: HERKUNFT.vertraege, geste: { seg: "vertraege" }, datum: tag(v.von) }));
  });
}

/** Les décisions « Unterkunft » prises, pas encore réservées (gebucht non dit vrai), non retirées. */
export function buchungenQuelle(entscheidungen, { heuteIso = "", fehler = null } = {}) {
  return lesen("buchungen", entscheidungen, fehler, (l) => {
    const h = tag(heuteIso);
    return (Array.isArray(l) ? l : []).filter((e) => e && e.wahl === "unterkunft" && !e.zurueckgenommen && e.gebucht !== true
      && (!h || !tag(e.bis) || tag(e.bis) >= h))
      .map((e) => ({ id: "buchung:" + e.id, domaene: "unterkunft", art: "buchung",
        titel: `Buchung offen · ${e.mitarbeiterName || "—"} · ${e.baustelle || "—"}${tag(e.von) ? " · ab " + tag(e.von) : ""}`,
        objekt: e.mitarbeiterName || null, zeitraum: (tag(e.von) || "").slice(0, 7) || null, frist: tag(e.von),
        stand: e.gebucht === false ? POSTFACH_STAND.IN_ARBEIT : POSTFACH_STAND.NEU,
        herkunft: HERKUNFT.buchungen, geste: { seg: "entscheidung" }, datum: instantTag(e.entschiedenAm) || instantTag(e.ts) }));   // M3 c3ox (29.11) : le JOUR DE BERLIN de la décision (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00, le mois d'avant le 1er)
  });
}

/** M3 c3ox (29.11) — le JOUR DE BERLIN d'un instant (modèle : kraftstoff/belegStellvertretend.js `instantTag`).
 *  Un jour seul (« 2026-11-20 ») reste ce jour ; un instant sans fuseau se lit en UTC ; illisible : null. */
function instantTag(x) {
  const s = String(x || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return null;
  const b = berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s) ? s : s + "Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : null;
}
