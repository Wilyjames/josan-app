// ============================================================
//  08.11.2026 · KOMM-2 (a) tête 2 — LE PANNEAU « AUFGABEN » DE TEAM (côté Dispo).
//  Maquette team-app : « Dieselbe Liste wie im Modul Aufgaben » — Für mich ·
//  Von mir vergeben · An Abteilungen · Alle. Pur : lit les tâches du module
//  (useMeineTodos → koordination, même cache) ; aucune règle recopiée. Le
//  statut se lit par `statusInfo`, le retard par `istUeberfaellig` (Frist
//  opposable), le tri par `todosSortiert` ; « Für meine Abteilung übernehmen »
//  passe par `fuerAbteilungUebernehmen` (teamAufgabe.js) puis `todoSpeichern`,
//  dont la porte (`todoFehler`) juge.
// ============================================================
import { clean } from "../../lib/format.js";
import { statusInfo, istUeberfaellig, todosSortiert, massgeblicheFrist } from "../koordination/logic.js";
import { TEAM_ABTEILUNGEN } from "./teamAufgabe.js";

export const TEAM_AUFGABEN_FILTER = Object.freeze([
  Object.freeze({ k: "mir", label: "Für mich" }),
  Object.freeze({ k: "vergeben", label: "Von mir vergeben" }),
  Object.freeze({ k: "abt", label: "An Abteilungen" }),
  Object.freeze({ k: "alle", label: "Alle" }),
]);

const ABGESCHLOSSEN = ["geprueft", "storniert", "verworfen"];
// Les états « ouverts » du module (koordination/logic.js `istOffen`, non exporté ; même liste que teamAufgabe.js OFFEN).
const istOffen = (t) => !!t && ["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"].includes(t.status);

/** `ich` = { kontoId, drole }. */
const FILTER = {
  mir: (t, ich) => !ABGESCHLOSSEN.includes(t.status)
    && ((clean(ich.kontoId) && clean(t.besitzerId) === clean(ich.kontoId)) || (!clean(t.besitzerId) && clean(ich.drole) && clean(t.besitzerRolle) === clean(ich.drole))),
  vergeben: (t, ich) => !!clean(ich.drole) && clean(t.zugewiesenVon) === clean(ich.drole),
  abt: (t) => !clean(t.besitzerId) && TEAM_ABTEILUNGEN.includes(clean(t.besitzerRolle)),
  alle: () => true,
};

/** Une ligne : titre, porteur ou Abteilung, statut (module), Frist, retard, geste possible. */
export function teamAufgabeZeile(t, ich = {}, now = new Date()) {
  const s = statusInfo(t.status) || { label: String(t.status || ""), farbe: "grau" };
  const traeger = clean(t.besitzerName) || (clean(t.besitzerId) ? "" : clean(t.besitzerRolle));
  const uebernehmbar = !clean(t.besitzerId) && !!clean(ich.drole) && clean(t.besitzerRolle) === clean(ich.drole)
    && !!clean(ich.kontoId) && ["offen", "zugewiesen"].includes(t.status);
  return {
    id: t.id, titel: clean(t.titel), status: t.status, statusLabel: s.label, farbe: s.farbe,
    traeger, abteilung: !clean(t.besitzerId) && TEAM_ABTEILUNGEN.includes(clean(t.besitzerRolle)),
    frist: massgeblicheFrist(t) || null, ueberfaellig: !!istUeberfaellig(t, now), uebernehmbar,
    ausTeam: t.refTabelle === "team_nachrichten",
  };
}

/** Le panneau : liste filtrée (tri du module : ouvertes d'abord, priorité, Frist opposable), compteurs par filtre. */
export function teamAufgabenAnsicht(todos, filter = "mir", ich = {}, now = new Date()) {
  const alle = (Array.isArray(todos) ? todos : []).filter((t) => t && t.id);
  const f = FILTER[filter] || FILTER.mir;
  const zaehler = Object.fromEntries(TEAM_AUFGABEN_FILTER.map((x) => [x.k, alle.filter((t) => FILTER[x.k](t, ich) && istOffen(t)).length]));
  return { zeilen: todosSortiert(alle.filter((t) => f(t, ich))).map((t) => teamAufgabeZeile(t, ich, now)), zaehler };
}

/** La pastille du rail « Aufgaben » (maquette) : mes tâches à faire + mes tâches rendues « erledigt » à vérifier. */
export function teamAufgabenPastille(todos, ich = {}) {
  const alle = (Array.isArray(todos) ? todos : []).filter((t) => t && t.id);
  return alle.filter((t) => FILTER.mir(t, ich) && ["zugewiesen", "unzureichend"].includes(t.status)).length
    + alle.filter((t) => FILTER.vergeben(t, ich) && t.status === "erledigt").length;
}
