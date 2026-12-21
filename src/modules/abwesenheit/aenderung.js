// ============================================================
//  M1.ba-02 · T06 (12.11.2026) — URLAUB ACCORDÉ : RACCOURCIR OU ANNULER.
//  Après l'accord, le Mitarbeiter ne pouvait ni annuler ni raccourcir son
//  Urlaub (le selbstrueckzug ne vaut que pour une demande NON tranchée).
//  Ici, la RÈGLE PURE, sans écriture :
//   · la demande (« Änderung beantragen ») : sur un Urlaub GENEHMIGT ; art
//     « storno » (tout annuler) ou « kuerzen » (nouvelles dates DANS la
//     période accordée) ; motif obligatoire ;
//   · JOURS PASSÉS NON MODIFIABLES : un jour avant `heute` reste tel qu'il
//     était — un congé commencé ne s'annule pas en entier, il se raccourcit
//     et garde son début ;
//   · la décision du bureau : refuser exige un motif ;
//   · le plan du solde quand c'est accepté (règle du propriétaire : le solde
//     baisse ou remonte avec les demandes approuvées) : ce que l'entrée avait
//     compté revient (`urlaubStornoPlan`, la même règle que le storno), puis
//     les jours qui restent se recomptent (`neueUrlaubstage`, la même règle
//     que la réservation). Aucune seconde arithmétique.
//  INTERRUPTEUR : read_from["abwesenheit:aenderung_nach_genehmigung"] = "an".
//  STANDARD AUS = l'app d'aujourd'hui à l'identique.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { urlaubStornoPlan, neueUrlaubstage, urlaubstageListe } from "../verwaltung/logic.js";

export const AENDERUNG_SCHALTER = "abwesenheit:aenderung_nach_genehmigung";

/** L'interrupteur. Un booléen passé (banc) l'emporte ; toute erreur vaut AUS. */
export function aenderungAn(schalter = null) {
  if (typeof schalter === "boolean") return schalter;
  try { return schalterAn(AENDERUNG_SCHALTER) === true; } catch { return false; }
}

const tag = (s) => String(s || "").slice(0, 10);
const istTag = (s) => /^\d{4}-\d{2}-\d{2}$/.test(tag(s));
/** Tous les jours civils de [von, bis] (fin de semaine comprise). */
function kalendertage(von, bis) {
  const a = new Date(tag(von) + "T12:00:00"), b = new Date(tag(bis || von) + "T12:00:00");
  if (isNaN(a) || isNaN(b) || b < a) return [];
  const out = [];
  for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) out.push(d.toISOString().slice(0, 10));
  return out;
}

/** La demande du Mitarbeiter est-elle recevable ? → null | texte (allemand, passe par tt). */
export function aenderungFehler(antrag, { art, von = null, bis = null, grund = "" } = {}, heute) {
  if (!antrag || antrag.typ !== "urlaub") return "Nur ein Urlaub kann geändert werden.";
  if (antrag.status !== "genehmigt") return "Nur ein genehmigter Urlaub kann geändert werden.";
  if (!String(grund || "").trim()) return "Grund ist Pflicht.";
  const h = tag(heute);
  const aVon = tag(antrag.von), aBis = tag(antrag.bis || antrag.von);
  if (art === "storno") {
    if (h && aVon < h) return "Der Urlaub hat schon begonnen — vergangene Tage bleiben. Bitte verkürzen statt stornieren.";
    return null;
  }
  if (art !== "kuerzen") return "Unbekannte Änderung.";
  if (!istTag(von) || !istTag(bis) || tag(bis) < tag(von)) return "Bitte gültige Daten angeben (von ≤ bis).";
  const nVon = tag(von), nBis = tag(bis);
  if (nVon < aVon || nBis > aBis) return "Verkürzen geht nur innerhalb des genehmigten Zeitraums.";
  if (nVon === aVon && nBis === aBis) return "Der Zeitraum ist unverändert.";
  if (h) {
    // Jours passés : chaque jour avant `heute` est dans l'ancien ET dans le nouveau, ou dans aucun.
    const alt = new Set(kalendertage(aVon, aBis)), neu = new Set(kalendertage(nVon, nBis));
    for (const t of alt) if (t < h && !neu.has(t)) return "Vergangene Urlaubstage können nicht geändert werden.";
  }
  return null;
}

/** La décision du bureau : refuser exige un motif. → null | texte. */
export function entscheidFehler({ annehmen, grund = "" } = {}) {
  if (!annehmen && !String(grund || "").trim()) return "Grund ist Pflicht, wenn die Änderung abgelehnt wird.";
  return null;
}

/** Le plan du solde si l'Änderung est ACCEPTÉE (pur). Rend
 *  { status, von, bis, zurueck, neuGebucht, delta } — `delta` = jours rendus au solde. */
export function saldoPlan(konto, antrag, { art, von = null, bis = null } = {}, { feiertage = [] } = {}) {
  const gebucht = { ...((konto && konto.gebuchteAntraege) || {}) };
  const id = antrag && antrag.id;
  const { zurueck } = urlaubStornoPlan(gebucht, id);
  if (art === "storno") return { status: "storniert", von: tag(antrag.von), bis: tag(antrag.bis || antrag.von), zurueck, neuGebucht: 0, delta: zurueck };
  const ohne = { ...gebucht }; delete ohne[id];
  const ferien = new Set((feiertage || []).map(tag));
  const neuGebucht = neueUrlaubstage(ohne, tag(von), tag(bis)).filter((t) => !ferien.has(t)).length;
  return { status: "genehmigt", von: tag(von), bis: tag(bis), zurueck, neuGebucht, delta: zurueck - neuGebucht };
}

/** Les jours ouvrés que l'Änderung libère (pour la Disposition : Schichten à rouvrir). */
export function freieTage(antrag, { art, von = null, bis = null } = {}) {
  const alt = urlaubstageListe(antrag && antrag.von, antrag && (antrag.bis || antrag.von));
  if (art === "storno") return alt;
  const neu = new Set(urlaubstageListe(von, bis));
  return alt.filter((t) => !neu.has(t));
}

//  T40 (ajout M4) : la MÊME condition sert au composant du geste et à l'hôte qui le pose
//  (Team › Gesendet), pour que l'hôte n'entoure rien quand rien ne se peint — sous AUS,
//  son écran reste celui d'aujourd'hui, à l'octet.
export function aenderungMoeglich(antrag, { nurLesen = false, schalter = null } = {}) {
  return !(!aenderungAn(schalter) || nurLesen || !antrag || antrag.typ !== "urlaub" || antrag.status !== "genehmigt");
}
