// ============================================================
//  Logic Todo — fonctions PURES (testées).
//  P5 (Wortlaut 18.07, §2.7) : le « coin todo » de CHAQUE profil Dispo.
//    · 3 sources (auto_vorschlag / zugewiesen / selbst) — miroir public.todos,
//      partagé avec le module koordination (même store state:koordination :
//      une tâche assignée par le Teamleiter/GF apparaît ICI chez le porteur,
//      et l'organisation qu'il propose remonte à l'Überwachung).
//    · VUE CALENDRIER + deadlines : chaque tâche tombe sur le jour de sa
//      deadline (grille mensuelle) ; les tâches sans terme dans un bac à part.
//    · AUTO-Recensement : autoTodos() dérive des Vorschläge depuis les
//      anomalies (LN manquant, Beleg manquant, Dokument läuft ab, Schicht
//      nicht bestätigt) → le profil concerné les übernimmt dans son coin.
//  Réutilise les enums/chips/tri/validation du module koordination (source
//  unique de vérité) : on ne redéfinit rien, on ré-exporte.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
import {
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todoZusammenfassung,
  // Les trois Bereiche du profil (Wortlaut 18.07) — définis chez koordination,
  // ré-exportés ici comme tout le reste : une seule source de vérité.
  bereichZaehler, meinArbeitstag, offeneFristen, BEREICHE,
} from "../koordination/logic.js";

export {
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todoZusammenfassung,
  // Les trois Bereiche du profil (Wortlaut 18.07) — définis chez koordination,
  // ré-exportés ici comme tout le reste : une seule source de vérité.
  bereichZaehler, meinArbeitstag, offeneFristen, BEREICHE,
};

const MONATE_LANG = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

// ---------- « Meine » Aufgaben : celles de mon rôle OU de mon compte ----------
/** Tâches visibles dans le coin d'un profil : besitzerRolle == mon rôle Dispo
 *  ou besitzerId == mon compte. */
export function meineTodos(todos, { rolle, id } = {}) {
  return (todos || []).filter((t) =>
    (rolle && t.besitzerRolle === rolle) ||
    (id && t.besitzerId === id));
}

// ---------- Deadline → jour (clé de calendrier) ----------
/** Jour (ISO yyyy-mm-dd) sur lequel tombe une tâche dans le calendrier =
 *  celui de sa deadline. null = pas de terme (bac « ohne Termin »). */
export function deadlineTag(t) {
  if (!t || !t.deadline) return null;
  const d = new Date(t.deadline);
  return Number.isNaN(d.getTime()) ? null : isoDay(d);
}

/** Tâches sans deadline (affichées hors grille). */
export function todosOhneTermin(todos) {
  return todosSortiert((todos || []).filter((t) => !deadlineTag(t)));
}

// ---------- Grille mensuelle (6 semaines × 7 jours, lundi → dimanche) ----------
/** Grille d'un mois : tableau de 6 semaines de 7 cellules { iso, tag, imMonat, datum }. */
export function monatsGitter(jahr, monatIndex) {
  const erster = new Date(jahr, monatIndex, 1);
  // Décalage lundi=0 … dimanche=6.
  const versatz = (erster.getDay() + 6) % 7;
  const start = new Date(jahr, monatIndex, 1 - versatz);
  const wochen = [];
  for (let w = 0; w < 6; w++) {
    const tage = [];
    for (let d = 0; d < 7; d++) {
      const datum = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
      tage.push({
        iso: isoDay(datum), tag: datum.getDate(),
        imMonat: datum.getMonth() === monatIndex, datum,
      });
    }
    wochen.push(tage);
  }
  return wochen;
}

/** Libellé « Monat Jahr » (DE). */
export function monatLabel(jahr, monatIndex) {
  return `${MONATE_LANG[monatIndex] || ""} ${jahr}`;
}

/** Calendrier des tâches d'un mois : chaque cellule reçoit ses tâches (par
 *  deadline), plus les compteurs offen/überfällig ; ohneTermin séparé. */
export function todosKalender(todos, { jahr, monat, now = new Date() } = {}) {
  const j = jahr != null ? jahr : now.getFullYear();
  const m = monat != null ? monat : now.getMonth();
  const heuteIso = isoDay(now);
  const proTag = new Map();
  for (const t of todos || []) {
    const k = deadlineTag(t);
    if (!k) continue;
    if (!proTag.has(k)) proTag.set(k, []);
    proTag.get(k).push(t);
  }
  const wochen = monatsGitter(j, m).map((woche) =>
    woche.map((zelle) => {
      const liste = todosSortiert(proTag.get(zelle.iso) || []);
      const offen = liste.filter((t) => t.status === "offen" || t.status === "in_arbeit");
      return {
        ...zelle,
        heute: zelle.iso === heuteIso,
        todos: liste,
        offen: offen.length,
        ueberfaellig: liste.filter((t) => istUeberfaellig(t, now)).length,
      };
    }));
  return {
    jahr: j, monat: m, label: monatLabel(j, m), heuteIso,
    wochen, ohneTermin: todosOhneTermin(todos),
  };
}

/** Navigation de mois : renvoie { jahr, monat } décalé de +/- delta mois. */
export function monatVerschieben(jahr, monat, delta) {
  const d = new Date(jahr, monat + delta, 1);
  return { jahr: d.getFullYear(), monat: d.getMonth() };
}

// ============================================================
//  AUTO-Recensement (source « auto_vorschlag ») — dérive des Vorschläge
//  depuis les anomalies. Fonction PURE : reçoit déjà les anomalies comptées
//  par les autres modules (LN, Kraftstoff, Verwaltung, Bestätigung), n'en
//  fetch aucune → testable et sans cycle d'import.
// ============================================================
//  Mapping anomalie → Abteilung responsable :
//    LN manquant           → lnb
//    Tankbeleg manquant    → kraftstoff
//    Dokument läuft ab/ex. → verwaltung
//    Schicht nicht bestät. → einsatzleiter
export const VORSCHLAG_ROLLE = {
  ln: "lnb", beleg: "kraftstoff", dok: "verwaltung", unbest: "einsatzleiter",
};

const isoInTagen = (n, now = new Date()) =>
  new Date(now.getTime() + n * 86400000).toISOString();

/** Dérive les tâches auto (drafts) depuis les anomalies. Chaque draft a une
 *  `vorschlagKey` STABLE (idempotence de l'übernehmen). */
export function autoTodos(anomalien = {}, now = new Date()) {
  const V = [];
  const {
    lnOffen = [], belegeFehlen = [], dokAblauf = [], schichtUnbestaetigt = [],
    rechnungOffen = [], anfrageOffen = [], kostenAnomalie = [],
  } = anomalien;

  for (const x of lnOffen) {
    const ref = x.key || x.id || x.baustelle || "";
    V.push({
      vorschlagKey: "auto:ln:" + ref,
      besitzerRolle: VORSCHLAG_ROLLE.ln,
      titel: `LN zuordnen: ${x.baustelle || "Baustelle"}`,
      beschreibung: "System-Radar: Baustelle dieser Woche ohne Leistungsnachweis.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "leistungsnachweise", refId: x.id || null,
      deadline: isoInTagen(2, now),
    });
  }
  for (const x of belegeFehlen) {
    const ref = x.id || x.mitarbeiter || "";
    V.push({
      vorschlagKey: "auto:beleg:" + ref,
      besitzerRolle: VORSCHLAG_ROLLE.beleg,
      titel: `Tankbeleg fehlt${x.mitarbeiter ? ": " + x.mitarbeiter : ""}`,
      beschreibung: "Genehmigte Kraftstoff-Anfrage ohne hochgeladenen Beleg — nachfassen.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "kraftstoff_anfragen", refId: x.id || null,
      deadline: isoInTagen(1, now),
    });
  }
  for (const x of dokAblauf) {
    const ref = x.refId || x.id || x.maName || "";
    const ex = !!x.abgelaufen;
    V.push({
      vorschlagKey: "auto:dok:" + ref,
      besitzerRolle: VORSCHLAG_ROLLE.dok,
      titel: `${ex ? "Dokument abgelaufen" : "Dokument läuft ab"}${x.maName ? ": " + x.maName : ""}`,
      beschreibung: `${x.typ || "Voraussetzungs-Dokument"} ${ex ? "ist abgelaufen — Mitarbeiter nicht planbar." : `läuft in ${x.tage ?? "?"} Tagen ab.`} Verlängerung anfordern.`,
      prioritaet: ex ? "kritisch" : "wichtig", quelle: "auto_vorschlag",
      refTabelle: "ma_dokumente", refId: x.refId || null,
      deadline: ex ? isoInTagen(-1, now) : isoInTagen(Math.max(1, +x.tage || 7), now),
    });
  }
  for (const x of rechnungOffen) {
    const ref = x.key || x.baustelle || "";
    V.push({
      vorschlagKey: "auto:re:" + ref,
      besitzerRolle: "lnb",
      titel: `Rechnung fehlt: ${x.baustelle || "Baustelle"}`,
      beschreibung: "System-Radar: Baustelle dieser Woche ohne zugeordnete Rechnung.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "rechnungen", refId: null, deadline: isoInTagen(3, now),
    });
  }
  for (const x of anfrageOffen) {
    const ref = x.id || x.mitarbeiter || "";
    V.push({
      vorschlagKey: "auto:anfrage:" + ref,
      besitzerRolle: "kraftstoff",
      titel: `Kraftstoff-Anfrage unbearbeitet${x.mitarbeiter ? ": " + x.mitarbeiter : ""}`,
      beschreibung: "Eine eingereichte Kraftstoff-Anfrage wartet auf Bearbeitung.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "kraftstoff_anfragen", refId: x.id || null, deadline: isoInTagen(1, now),
    });
  }
  for (const x of kostenAnomalie) {
    const ref = x.id || x.ref || "";
    V.push({
      vorschlagKey: "auto:kosten:" + ref,
      besitzerRolle: "statistiker",
      titel: x.titel || "Kosten-Anomalie prüfen",
      beschreibung: x.beschreibung || "Auffällige Abweichung bei den Kosten — bitte prüfen.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "kosten", refId: x.id || null, deadline: isoInTagen(3, now),
    });
  }
  // Schichten non bestätigt : agrégé (nombre) OU liste détaillée.
  const anzahlUnbest = Array.isArray(schichtUnbestaetigt)
    ? schichtUnbestaetigt.length : (+schichtUnbestaetigt || 0);
  if (anzahlUnbest > 0) {
    V.push({
      vorschlagKey: "auto:unbest",
      besitzerRolle: VORSCHLAG_ROLLE.unbest,
      titel: `${anzahlUnbest} Schicht(en) nicht bestätigt — nachfassen`,
      beschreibung: "Mitarbeiter haben ihre Schicht noch nicht bestätigt.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "zuweisungen", refId: null,
      deadline: isoInTagen(1, now),
    });
  }
  return V;
}

/** Ne garde que les Vorschläge PAS encore repris (dédup par vorschlagKey ;
 *  fallback refTabelle+refId pour les tâches auto déjà seedées sans clé). */
export function neueVorschlaege(drafts, todos) {
  const keys = new Set();
  const refs = new Set();
  for (const t of todos || []) {
    if (t.vorschlagKey) keys.add(t.vorschlagKey);
    if (t.quelle === "auto_vorschlag" && t.refTabelle && t.refId)
      refs.add(t.refTabelle + ":" + t.refId);
  }
  return (drafts || []).filter((d) =>
    !keys.has(d.vorschlagKey) &&
    !(d.refTabelle && d.refId && refs.has(d.refTabelle + ":" + d.refId)));
}

/** Vorschläge d'une Abteilung (le coin d'un profil ne voit que les siens ;
 *  master/chefin/teamleiter voient tout). */
export function vorschlaegeFuer(drafts, rolle) {
  if (!rolle || rolle === "master" || rolle === "chefin" || rolle === "teamleiter")
    return drafts || [];
  return (drafts || []).filter((d) => d.besitzerRolle === rolle);
}

// ---------- Préparation d'une tâche « selbst » avant persistance ----------
/** Normalise une tâche perso (quelle selbst) posée par le profil courant. */
export function selbstTodo(f, { rolle, id } = {}) {
  return {
    besitzerRolle: rolle || null,
    besitzerId: id || null,
    titel: clean(f.titel),
    beschreibung: clean(f.beschreibung) || null,
    prioritaet: f.prioritaet || "info",
    dateien: Array.isArray(f.dateien) ? f.dateien : [],
    deadline: f.deadline ? new Date(f.deadline).toISOString() : null,
    quelle: "selbst",
  };
}
