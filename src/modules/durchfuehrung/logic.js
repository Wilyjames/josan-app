// ============================================================
//  DURCHFÜHRUNG — le constat APRÈS coup (Wortlaut 24.07) :
//    « le einsatzplaner doit pouvoir dire signifier a la fin si le
//      mitarbeiter a fait le schicht ou pas »
//
//  À NE PAS CONFONDRE avec la Bestätigung : celle-ci est une PROMESSE, faite
//  AVANT par le Mitarbeiter (« je viendrai »). Ici c'est un CONSTAT, fait
//  APRÈS par l'Einsatzplaner (« il est venu / il n'est pas venu »). Un MA
//  peut avoir bestätigt puis ne pas être venu — les deux informations sont
//  donc distinctes et doivent coexister.
//
//  À NE PAS CONFONDRE non plus avec le statut de la Schicht (D.status :
//  Erfolgreich / Ausfallschicht / Storniert), qui vaut pour le CHANTIER
//  entier. Le constat est PAR MITARBEITER : sur trois personnes planifiées,
//  une seule peut ne pas s'être présentée.
//
//  Clé de Schicht : la MÊME que la Bestätigung (`b<block>:t<tag>:p<pi>`) —
//  les deux volets parlent ainsi du même objet.
//  Logique pure (aucun React, aucune écriture).
// ============================================================
import { clean } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";

export const DURCH_KEY = "state:durchfuehrung";
export const DURCH_QK = ["durchfuehrung"];

/** Clé semaine+MA — identique à la Bestätigung (wKey). */
export const dwKey = (tag, name) => `${tag}_${name}`;
/** Clé de Schicht — identique à la Bestätigung (sKey). */
export const dsKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

export const DURCH_STATUS = ["offen", "durchgefuehrt", "nicht_durchgefuehrt"];
export const DURCH_META = {
  offen:               { label: "Noch nicht bestätigt", ic: "○", chip: "slate", farbe: "" },
  durchgefuehrt:       { label: "Durchgeführt",         ic: "✓", chip: "green", farbe: "gruen" },
  nicht_durchgefuehrt: { label: "Nicht durchgeführt",   ic: "✗", chip: "red",   farbe: "rot" },
};
export const durchMeta = (s) => DURCH_META[s] || DURCH_META.offen;

/** Motifs proposés — texte libre toujours possible en plus. */
export const AUSFALL_GRUENDE = [
  { id: "nicht_erschienen", label: "Nicht erschienen (ohne Abmeldung)" },
  { id: "krank",            label: "Krank gemeldet" },
  { id: "verspaetet_weg",   label: "Zu spät — Einsatz nicht angetreten" },
  { id: "ersetzt",          label: "Durch andere Person ersetzt" },
  { id: "storniert",        label: "Einsatz kurzfristig storniert" },
  { id: "sonstiges",        label: "Sonstiges" },
];
export const grundLabel = (id) =>
  (AUSFALL_GRUENDE.find((g) => g.id === id) || {}).label || "";

/** L'entrée enregistrée pour UNE Schicht d'UN Mitarbeiter (ou null). */
export function eintragVon(state, tag, name, schichtKey) {
  const w = (state || {})[dwKey(tag, name)];
  return (w && w.schichten && w.schichten[schichtKey]) || null;
}

/** Statut effectif — « offen » tant que l'Einsatzplaner n'a rien constaté. */
export function statusVon(state, tag, name, schichtKey) {
  const e = eintragVon(state, tag, name, schichtKey);
  return (e && e.st) || "offen";
}

/** Un constat n'a de sens qu'une fois la Schicht TERMINÉE : avant, on ne peut
 *  pas savoir. Sans heure de fin exploitable, on se rabat sur la fin du jour. */
export function istFaellig(einsatz, monday, jetzt = new Date()) {
  const d = dayDate(monday, einsatz.tag);
  if (!d) return false;
  const ende = new Date(d);
  const bis = clean(einsatz.bis);
  const m = bis.match(/^(\d{1,2})[:.](\d{2})$/);
  if (m) {
    ende.setHours(+m[1], +m[2], 0, 0);
    // Service de nuit (fin ≤ début) : la Schicht se termine le LENDEMAIN.
    const von = clean(einsatz.von).match(/^(\d{1,2})[:.](\d{2})$/);
    if (von) {
      const debut = +von[1] * 60 + +von[2], fin = +m[1] * 60 + +m[2];
      if (fin <= debut) ende.setDate(ende.getDate() + 1);
    }
  } else {
    ende.setHours(23, 59, 59, 999);
  }
  return jetzt.getTime() >= ende.getTime();
}

/** Liste de travail de l'Einsatzplaner : toutes les Schichten TERMINÉES de la
 *  semaine, avec leur constat. Triée : à constater d'abord, puis par jour. */
export function arbeitsliste(week, state, jetzt = new Date(), einsaetze = []) {
  if (!week) return [];
  const out = [];
  for (const e of einsaetze) {
    if (!e || !e.name) continue;
    if (!istFaellig(e, week.monday, jetzt)) continue;
    const key = dsKey(e);
    const rec = eintragVon(state, week.tag, e.name, key);
    out.push({
      ...e,
      schichtKey: key,
      status: (rec && rec.st) || "offen",
      grundId: (rec && rec.grundId) || "",
      notiz: (rec && rec.notiz) || "",
      akteur: (rec && rec.akteur) || "",
      ts: (rec && rec.ts) || "",
      datum: dayDate(week.monday, e.tag),
    });
  }
  const rang = { offen: 0, nicht_durchgefuehrt: 1, durchgefuehrt: 2 };
  return out.sort((a, b) =>
    (rang[a.status] - rang[b.status]) || (a.tag - b.tag) || String(a.name).localeCompare(String(b.name)));
}

/** Compteurs pour l'en-tête + le badge de navigation. */
export function bilanz(liste) {
  const b = { faellig: liste.length, offen: 0, durchgefuehrt: 0, nichtDurchgefuehrt: 0 };
  for (const z of liste) {
    if (z.status === "durchgefuehrt") b.durchgefuehrt++;
    else if (z.status === "nicht_durchgefuehrt") b.nichtDurchgefuehrt++;
    else b.offen++;
  }
  return b;
}

/** Badge de navigation : nombre de Schichten terminées SANS constat. */
export const badge = (liste) => liste.filter((z) => z.status === "offen").length;

/** Effet d'un constat sur la paie et les coûts — miroir de statusWirkung().
 *  Une Schicht NON effectuée ne doit ni être payée, ni compter dans les
 *  statistiques, ni porter de carburant. Tout autre état laisse le calcul
 *  d'origine intact (`null` = « je ne me prononce pas »). */
export function wirkungVon(status) {
  if (status !== "nicht_durchgefuehrt") return null;
  return { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false,
    label: "Nicht durchgeführt" };
}
