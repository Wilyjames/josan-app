// ============================================================
//  M8.material · nuit 21.11.2026 (n°234, repris de lnw — M6 ojns ; constat ukqc, Projektierung) — LE REFUS
//  D'UNE SCHICHT ÉCRIT LA MÊME LIGNE « ✕ ABGELEHNT » AU FIL, QU'IL VIENNE DE LA CARTE OU DE LA CLOCHE.
//
//  La carte du plan (MaPlan.jsx, `antworte`) ajoute au fil Dispo du Mitarbeiter la ligne
//  « ✕ ABGELEHNT · <Baustelle> · <Tag> <Datum>: <Grund> » ; le refus depuis la cloche (App.jsx, composant MA,
//  `onEntscheidung`) écrivait la Bestätigung mais AUCUNE ligne, même en ligne : la Disposition ne lisait le
//  refus qu'à la carte.
//
//  `abgelehntZeile` est la fonction COMMUNE : elle rend la ligne de la carte, octet pour octet ; la cloche
//  l'appelle sous la clé NEUVE `ma:refus_glocke_msgs_1121` ("an" seul allume). Clé éteinte : la cloche comme
//  hier, aucune ligne. MaPlan.jsx garde son expression (fichier figé : j1 nombre de lignes, t36/e1 empreinte du
//  texte, citations par ligne) ; le banc rougit si l'une des deux s'écarte de l'autre. Faire appeler cette
//  fonction par MaPlan demande de re-signer l'empreinte t36 — à trancher par son porteur.
//  Fiche : docs/schalter/ma-refus-glocke-msgs-1121.md. Banc : src/__tests__/m8-nuit-1121/refus-glocke-msgs.test.js.
// ============================================================
import { tt } from "../../i18n.js";
import { DAYS, dateLabel, dayDate } from "../../lib/dates.js";
import { uid } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const REFUS_GLOCKE_MSGS_SCHALTER = "ma:refus_glocke_msgs_1121";

export function refusGlockeMsgsAn() {
  try { return schalterAn(REFUS_GLOCKE_MSGS_SCHALTER) === true; } catch { return false; }
}

/** La ligne du fil Dispo qui dit le refus — celle que la carte du plan écrivait déjà. */
export function abgelehntZeile({ maId, name, baustelle, tag, monday, grund, id = uid(), ts = new Date().toISOString() }) {
  const dd2 = dayDate(monday, tag);
  return { id, maId, name, from: "ma", topic: "allgemein",
    text: `✕ ABGELEHNT · ${baustelle} · ${tt(DAYS[tag])}${dd2 ? " " + dateLabel(dd2) : ""}${grund ? ": " + grund : ""}`,
    ts, rd: false, rm: true };
}
