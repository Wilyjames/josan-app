// ============================================================
//  Notifications événementielles du planning — logique pure
//  (trous A1 + A3 de docs/LACUNES-CONFIRMEES.md). Construit les payloads
//  de la cloche à partir d'événements du Baustellenkasten :
//    A1 — un Schicht bascule storniert / Ausfall → « Baustelle storniert »
//         au SEUL Mitarbeiter planifié (an:'ma:<id>'), jamais en diffusion.
//    A3 — l'Einsatzleiter planifie du matériel → « Material geplant » au
//         SEUL profil Materialwirtschaft (an:'dispo:material').
//  Aucune I/O : renvoie des payloads que notificationsRepository.sende émet.
//  Testable sans React.
// ============================================================
import { statusWirkung } from "../../lib/lohn.js";
import { clean } from "../../lib/format.js";

// A1 — statuts « la Baustelle n'a plus lieu » (Wortlaut §3 : storniert +
// les trois variantes Ausfallschicht). Le Mitarbeiter planifié est prévenu.
export const STORNO_STATUS = [
  "Storniert", "Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt",
];
export const istStornoStatus = (st) => STORNO_STATUS.includes(clean(st));

/** Libellé lisible du statut d'annulation (réutilise statusWirkung). */
export function stornoLabel(status) {
  const w = statusWirkung(status);
  return w.label || clean(status) || "Storniert";
}

/** A1 — payload « Baustelle storniert » pour UN Mitarbeiter (ciblé). `ziel`
 *  peut porter le ciblage fin (weekTag/block/tag) pour agrandir la carte. */
export function baustelleStorniertNotif(maId, baustelle, status, ziel = {}) {
  return {
    an: "ma:" + maId,
    typ: "baustelle_storniert",
    prioritaet: "wichtig",
    titel: "Baustelle storniert",
    text: `${baustelle || "—"} — ${stornoLabel(status)}. Dieser Einsatz findet nicht statt.`,
    ziel: { tab: "plan", ...ziel },
  };
}

// ============================================================
//  Wortlaut 18.07 — routage prioritaire + notifs dynamiques ciblées.
//  Réponse MA (absage/accept/pendeln) → EINSATZPLANUNG en priorité ;
//  MA planifié / Schicht geändert → le MITARBEITER concerné en priorité.
//  Chaque ziel porte le ciblage fin (weekTag + bi/block + tag) pour ouvrir
//  la chose concernée EN GRAND au clic (deep-link Kasten / mcard).
// ============================================================
const ANTWORT_LABEL = { bestaetigt: "bestätigt", abgelehnt: "abgesagt", pendeln: "noch unsicher" };

/** Réponse d'un Mitarbeiter → Einsatzplanung (Einsatzleitung). bestätigt = info,
 *  absage/pendeln = wichtig (section « Zu erledigen » de la cloche). */
export function zuweisungStatusNotif({ name, status, baustelle, tag = "", grund = null, ziel = {} }) {
  const lbl = ANTWORT_LABEL[status] || status;
  return {
    an: "dispo:einsatzleiter",
    typ: "zuweisung_status",
    prioritaet: status === "bestaetigt" ? "info" : "wichtig",
    titel: `${name}: ${lbl}`,
    text: `${baustelle || "—"}${tag ? " · " + tag : ""} — ${name} hat ${lbl}${grund ? ` (${grund})` : ""}.`,
    ziel: { view: "plan", ...ziel },
  };
}

/** MA planifié sur un Schicht → le Mitarbeiter concerné (priorité wichtig). */
export function schichtZuweisungNotif(maId, baustelle, ziel = {}) {
  return {
    an: "ma:" + maId,
    typ: "schicht_zuweisung",
    prioritaet: "wichtig",
    titel: "Neue Schicht zugewiesen",
    text: `${baustelle || "—"} — bitte bestätigen.`,
    ziel: { tab: "plan", ...ziel },
  };
}

/** Schicht d'un MA modifié (heure/date/lieu) → le Mitarbeiter concerné : la
 *  Bestätigung est erloschen, à re-confirmer (kritisch). */
export function schichtAenderungNotif(maId, baustelle, ziel = {}) {
  return {
    an: "ma:" + maId,
    typ: "schicht_aenderung",
    prioritaet: "kritisch",
    titel: "Schicht geändert — neu bestätigen",
    text: `${baustelle || "—"} — Zeit/Ort/Datum wurde geändert. Bitte erneut bestätigen.`,
    ziel: { tab: "plan", ...ziel },
  };
}

/** A1 — payloads pour tous les Mitarbeiter planifiés (non « abgelehnt ») d'un
 *  Schicht qui vient de basculer storniert/Ausfall. `einsaetze` = weekEinsaetze
 *  filtrés sur ce block+jour ; `maId(name)` résout l'id ; `statusMap`
 *  (wochenStatus) sert à exclure ceux qui ont déjà refusé — rien à annuler
 *  pour eux. Un payload par Mitarbeiter (dédupliqué par id). */
export function stornoNotifikationen(einsaetze, status, maId, statusMap) {
  if (!istStornoStatus(status)) return [];
  const list = einsaetze || [];
  const baustelle = (list[0] && list[0].baustelle) || "—";
  const seen = new Set();
  const out = [];
  for (const e of list) {
    const bs = statusMap && typeof statusMap.get === "function" ? statusMap.get(e.id) : null;
    if (bs && bs.st === "abgelehnt") continue; // déjà refusé → pas concerné
    const id = maId ? maId(e.name) : e.maId;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(baustelleStorniertNotif(id, baustelle, status));
  }
  return out;
}

/** A3 — payload « Material geplant » pour le SEUL profil Materialwirtschaft.
 *  ziel ouvre la vue matériel (view:'material'), déclencheur de son travail. */
export function materialGeplantNotif(baustelle, ziel = {}) {
  return {
    an: "dispo:material",
    typ: "material_geplant",
    prioritaet: "wichtig",
    titel: "Material geplant",
    text: `${baustelle || "—"}: Material wurde vom Einsatzleiter geplant — bitte Status & Bestand pflegen.`,
    ziel: { view: "material", ...ziel },
  };
}

// ============================================================
//  Todos — délégation à une Abteilung (Wortlaut 18.07 : « quand on
//  attribue un travail à une Abteilung, elle EN REÇOIT LA NOTIFICATION
//  et il lui est dit de soumettre une organisation + respecter le Frist »).
//  Le domaine ciblé (an:'dispo:<rolle>') n'est livré qu'à ce profil.
// ============================================================

/** Une tâche vient d'être ASSIGNÉE à une Abteilung → notif à ce profil :
 *  organiser + tenir la Frist. Ouvre « Meine Aufgaben » au clic. */
export function aufgabeZugewiesenNotif(besitzerRolle, { titel, deadline = null, prioritaet = "wichtig", von = null } = {}) {
  const fristTxt = deadline ? ` Frist: ${String(deadline).slice(0, 10)}.` : "";
  return {
    an: "dispo:" + besitzerRolle,
    typ: "aufgabe_zugewiesen",
    prioritaet: prioritaet === "kritisch" ? "kritisch" : "wichtig",
    titel: "Neue Aufgabe zugewiesen",
    text: `${titel || "Aufgabe"}${von ? " · von " + von : ""} — bitte eine Organisation vorschlagen und die Frist einhalten.${fristTxt}`,
    ziel: { view: "todos" },
  };
}

/** Le porteur a proposé/actualisé une organisation → l'Auftraggeber:in
 *  (Teamleiter/GF) est notifié pour l'accepter (Überwachung). */
export function organisationVorgeschlagenNotif(zugewiesenVon, { titel, besitzerRolle = null, organisationDeadline = null } = {}) {
  const dTxt = organisationDeadline ? ` (bis ${String(organisationDeadline).slice(0, 10)})` : "";
  return {
    an: "dispo:" + zugewiesenVon,
    typ: "aufgabe_organisation",
    prioritaet: "info",
    titel: "Organisation vorgeschlagen",
    text: `${besitzerRolle ? besitzerRolle + ": " : ""}${titel || "Aufgabe"} — Organisation vorgeschlagen${dTxt}. Bitte prüfen und akzeptieren.`,
    ziel: { view: "ueberwachung" },
  };
}

/** L'Auftraggeber:in a accepté l'organisation → le porteur est notifié. */
export function organisationAkzeptiertNotif(besitzerRolle, { titel } = {}) {
  return {
    an: "dispo:" + besitzerRolle,
    typ: "aufgabe_organisation_ok",
    prioritaet: "info",
    titel: "Organisation akzeptiert",
    text: `${titel || "Aufgabe"} — deine Organisation wurde akzeptiert. Bitte fristgerecht erledigen.`,
    ziel: { view: "todos" },
  };
}
