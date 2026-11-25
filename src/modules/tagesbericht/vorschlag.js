// ============================================================
//  TAGESBERICHT · F2 — les textes du Vorschlag (purs, sans React) : la date courte et la ligne proposée pour un
//  groupe du Verlauf. Ce qui DÉCRIT, jamais ce qui juge (T5 §2.1 règle 6) : « Einsatzplanung: 14 Vorgänge im
//  Cockpit (Schicht angelegt 9) », jamais « abgeschlossen ». Aucun texte du rapport ne passe ici ; rien ne part.
// ============================================================
import { tt, activeLocale } from "../../i18n.js";
import { formatFuer } from "../../lib/dates.js";
import { bereichName } from "../verlauf/bereiche.js";
import { aktionLabel } from "../verlauf/aktionen.js";

// LISTES D'ADMISSION — jumelles AU CARACTÈRE PRÈS des tableaux v_domaenen / v_rollen / v_aktionen de
// supabase/migrations/20261125280000_tagesbericht_vorschlag.sql (banc vorschlag-admission.test.js). Tous hors
// paie (décision P2 NON). Un code hors liste n'est jamais compté au serveur ni nommé à l'écran.
export const VORSCHLAG_DOMAENEN = Object.freeze(['anschlaege', 'audit', 'datencenter', 'dateien', 'dossier', 'einsatzsteuerung',
  'erfahrung', 'fahrgemeinschaft', 'fuhrpark', 'kette', 'koordination', 'kraftstoff', 'ln', 'material',
  'notation', 'plan', 'planung', 'projekte', 'smart', 'stammdaten', 'statistik', 'unterkunft', 'verwaltung',
  'zugaenge']);
export const VORSCHLAG_ROLLEN = Object.freeze(['teamleiter', 'einsatzleiter', 'unterkunft', 'fahrgemeinschaft', 'statistiker',
  'projektmanager', 'kraftstoff', 'fuhrpark', 'verwaltung', 'material', 'lnb', 'qm']);
export const VORSCHLAG_AKTIONEN = Object.freeze(['schicht_geaendert', 'schicht_zugewiesen', 'schicht_entfernt',
  'schicht_status_geaendert', 'woche_angelegt', 'woche_kopiert', 'plan_kasten_freigegeben',
  'plan_kasten_uebernommen', 'plan_vorschlag_uebernommen', 'artikel_angelegt', 'artikel_geaendert',
  'ausgabe_gebucht', 'rueckgabe_gebucht', 'ln_angefordert', 'ln_eingereicht', 'ln_erhalten', 'ln_akzeptiert',
  'ln_abgelehnt', 'ln_korrigiert', 'aufgabe_angelegt', 'aufgabe_geaendert', 'aufgabe_status_geaendert',
  'problem_gemeldet', 'problem_erledigt', 'projekt_angelegt', 'projekt_geaendert', 'fahrzeug_geaendert',
  'fahrt_angelegt', 'dokument_erfasst', 'befund_angelegt', 'nichtkonformitaet_erfasst', 'kette_schritt_erledigt']);

/** « Fr 20.11. » */
export function kurzDatum(datum) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(datum || ""));
  if (!t) return String(datum || "");
  const d = new Date(+t[1], +t[2] - 1, +t[3], 12);
  const wt = formatFuer(activeLocale(), { weekday: "short" }).format(d).replace(/\.$/, "");
  return `${wt} ${t[3]}.${t[2]}.`;
}

/** La ligne proposée pour un groupe du Verlauf : ce qui décrit, jamais ce qui juge (T5 §2.1 règle 6). */
export function verlaufZeile(g) {
  if (!g || !VORSCHLAG_DOMAENEN.includes(g.domaene) || !VORSCHLAG_ROLLEN.includes(g.rolle)) return null;
  const n = Number(g.anzahl) || 0;
  // un code hors admission n'est JAMAIS nommé, même si un serveur ancien ou fautif le rendait
  const teile = (g.aktionen || []).filter((a) => a && VORSCHLAG_AKTIONEN.includes(a.aktion)).map((a) => {
    const name = aktionLabel(a.aktion, tt) || a.aktion.replace(/_/g, " ");
    return `${name} ${Number(a.anzahl) || 0}`;
  });
  return `${bereichName(g.domaene, tt)}: ${n} ${n === 1 ? tt("Vorgang") : tt("Vorgänge")} ${tt("im Cockpit")}`
    + (teile.length ? ` (${teile.join(" · ")})` : "");
}
