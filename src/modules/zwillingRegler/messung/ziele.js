// ============================================================
//  MESURE (Z1, 13.12.2026) — TOUT OBJECTIF DU CONCEPT EST MESURÉ (clé zwilling:messung_alles_1213). PUR.
//  Tableau : docs/z1-rapports/mesure-1213.md. Les objectifs que ziele.js disait « ohne Quelle » reçoivent leur source :
//   · côté serveur, agrégée (zwilling_messung_lesen, profil principal seulement) : diagnose, au_3t, vorschuss, schaden,
//     unfall, unfall_ursache, miete, anpassung, leer, fahrt_person, wirtschaft ;
//   · côté écran, depuis des données que l'écran lit déjà : ausser_lv (la règle de N3, nachtragKandidaten
//     « funktion_fremd »), schalter_fiche (le manifeste généré au build).
//  Chaque objectif nomme sa SOURCE à l'écran. Une source vide (rien à mesurer encore) : « Noch keine Messung seit
//  <Datum> » — jamais « erreicht ». Une source non lue : « nicht gemessen ». Aucun nom, aucun montant, rien de médical.
// ============================================================

const txt = (v) => (v == null ? "" : String(v)).trim();
const isoTag = (s) => { const t = txt(s).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null; };
export const deTag = (iso) => { const t = isoTag(iso); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : ""; };

/** profil:objectif → { quelle (clé dans messung.quellen ou messung.lokal), text : la source nommée à l'écran }. */
export const MESSUNG_ZIELE = Object.freeze({
  "master:diagnose": { quelle: "diagnose", text: "Quelle: Fehlerzähler der App (gleicher Fehler ≥ 2× in 7 Tagen)" },
  // Ligne 50 : la condition « System » dans sa propre unité (jamais en heures) — qualité des données et Lexoffice.
  "master:datenqualitaet": { quelle: "datenqualitaet", text: "Quelle: Wochenplan, nächste 28 Tage · Einheit: Planzeilen mit Namen ohne Personen-ID" },
  "master:lexoffice": { quelle: "lexoffice", text: "Quelle: Lexoffice-Übertragung der Tankbelege · Einheit: Belege (fehlgeschlagen, aufgegeben, über 24 Std. wartend)" },
  "master:schalter_fiche": { quelle: "schalter_fiche", lokal: true, text: "Quelle: Schalter-Verzeichnis der App (Beschreibung und Rückweg je Schalter)" },
  "lohn:au_3t": { quelle: "au_3t", text: "Quelle: Abwesenheiten (Krankmeldung ohne AU, ab 3 Tagen)" },
  "lohn:vorschuss_2t": { quelle: "vorschuss", text: "Quelle: Anträge (Vorschuss: Status und Datum)" },
  "chefin:entscheidung_2t": { quelle: "vorschuss", text: "Quelle: Entscheidungsliste und Anträge (Vorschuss: Status und Datum)" },
  "projektmanager:ausser_lv": { quelle: "ausser_lv", lokal: true, text: "Quelle: Wochenplan × LV-Soll × Nachträge" },
  "fuhrpark:schaden": { quelle: "schaden", text: "Quelle: Schadensmeldungen (Status) und Verbandbuch (bearbeitet)" },
  "verwaltung:unfall": { quelle: "unfall", text: "Quelle: Verbandbuch (bearbeitet)" },
  "qm:unfall_ursache": { quelle: "unfall_ursache", text: "Quelle: Nichtkonformitäten aus Arbeitsunfällen (Bewertung)" },
  "material:miete": { quelle: "miete", text: "Quelle: Mietmaterial (geplante Rückgabe)" },
  "unterkunft:anpassung": { quelle: "anpassung", text: "Quelle: Planänderungen × „Belegung angepasst“" },
  "unterkunft:leer": { quelle: "leer", text: "Quelle: Verträge × Belegungen (letzte 28 Nächte)" },
  "fahrgemeinschaft:fahrt_person": { quelle: "fahrt_person", text: "Quelle: Antworten der Mitarbeiter-App („Ich komme“, „Kann nicht mitfahren“)" },
  "statistiker:wirtschaft": { quelle: "wirtschaft", text: "Quelle: aktive Projekte × „Wirtschaftlichkeit geprüft“" },
  // Ligne 124 (Notation) : des faits vers un nombre, que la personne valide — jamais posé en silence.
  "einsatzleiter:notenpunkte": { quelle: "notenpunkte", text: "Quelle: Kraftstoff-Anfragen ohne Tankbeleg (ab 7 Tagen) und offene Notenvorschläge der Notation" },
  "chefin:notenpunkte": { quelle: "notenpunkte", text: "Quelle: Kraftstoff-Anfragen ohne Tankbeleg (ab 7 Tagen) und offene Notenvorschläge der Notation" },
});

/** Les objectifs ajoutés sous la clé (Ist « Arbeitsunfall » des lignes 276 et 324). */
export const EXTRA_ZIELE = Object.freeze({
  master: [{ id: "datenqualitaet", text: "Jede geplante Person mit Personen-ID im Plan", regeln: [] },
    { id: "lexoffice", text: "Jeder Tankbeleg in Lexoffice angekommen", regeln: [] }],
  verwaltung: [{ id: "unfall", text: "Jeder Arbeitsunfall im Verbandbuch bearbeitet", regeln: [] }],
  qm: [{ id: "unfall_ursache", text: "Ursache jedes Arbeitsunfalls bewertet", regeln: [] }],
  einsatzleiter: [{ id: "notenpunkte", text: "Jeder Notenpunkt aus Fakten binnen 2 Werktagen entschieden", regeln: [] }],
  chefin: [{ id: "notenpunkte", text: "Jeder Notenpunkt aus Fakten binnen 2 Werktagen entschieden", regeln: [] }],
});

/** Les seuils des objectifs mesurés qui en ont un (le concept, réglable par zwilling_frist « objektiv »). */
export const MESSUNG_SCHWELLEN = Object.freeze({
  "unterkunft:anpassung": { art: "alter", wert: 2, einheit: "werktage" },
  "statistiker:wirtschaft": { art: "alter", wert: 7, einheit: "tage" },
  "einsatzleiter:notenpunkte": { art: "alter", wert: 2, einheit: "werktage" },
  "chefin:notenpunkte": { art: "alter", wert: 2, einheit: "werktage" },
});

/** Les gestes (la plus petite saisie) et leur texte. */
export const GESTEN = Object.freeze({
  belegung_angepasst: { text: "Belegung angepasst", profil: "unterkunft" },
  wirtschaft_geprueft: { text: "Wirtschaftlichkeit geprüft", profil: "statistiker" },
  // Ligne 124, une seule source (Z1 + t2, 13.12) : la Notation propose et décide ; la mesure COMPTE et mène à l'écran
  // Notation — aucun point n'est posé ni proposé d'ici. « notenpunkt » (ancien corps, inverse 631200) mène au même endroit.
  notation: { text: "In der Notation entscheiden", profil: "einsatzleiter", view: "notation" },
  notenpunkt: { text: "In der Notation entscheiden", profil: "einsatzleiter", view: "notation" },
});

/** Les objectifs du profil ajoutés sous la clé. */
export const extraZiele = (profil) => (EXTRA_ZIELE[txt(profil)] || []).map((z) => ({ ...z, regeln: [...z.regeln] }));

/** La source d'un objectif sous la clé, ou null. */
export const messungZiel = (profil, ziel) => MESSUNG_ZIELE[`${txt(profil)}:${txt(ziel)}`] || null;

/**
 * La mesure d'un objectif.
 * @param def      messungZiel(...)
 * @param messung  { quellen: {…serveur}, lokal: {…écran}, seit } ou null
 * @returns null (source non lue) | { leer: true, seit } (rien à mesurer encore) | { faelle, fakten }
 */
export function messungFaelle(def, messung) {
  if (!def || !messung || typeof messung !== "object") return null;
  const q = def.lokal ? (messung.lokal || {})[def.quelle] : (messung.quellen || {})[def.quelle];
  if (!q || typeof q !== "object" || !Array.isArray(q.faelle)) return null;
  const stand = q.stand_quelle ? { stand_quelle: txt(q.stand_quelle) } : {};   // ligne 361
  if (!(Number(q.basis) > 0)) return { leer: true, seit: isoTag(q.seit) || isoTag(messung.seit), ...stand };
  const faelle = q.faelle.filter((f) => f && typeof f === "object").map((f) => ({
    id: txt(f.id), text: txt(f.text) || "Fall", seit: f.seit == null ? null : txt(f.seit), tag: isoTag(f.tag),
    ...(Number.isFinite(Number(f.stunden)) && f.stunden !== null ? { stunden: Number(f.stunden) } : {}),
    ...(f.geste && GESTEN[f.geste] ? { geste: f.geste, ref: txt(f.ref) } : {}),
  }));
  return { faelle, fakten: q.fakten && typeof q.fakten === "object" ? q.fakten : null, ...stand };
}

/** La ligne de source à l'écran (avec les faits agrégés de l'AU). */
export function quelleZeile(def, m) {
  if (!def) return null;
  const teile = [def.text];
  const f = m && m.fakten;
  if (f && Number.isFinite(Number(f.abwesenheiten_28t))) {
    teile.push(`28 Tage: ${Number(f.abwesenheiten_28t)} ${Number(f.abwesenheiten_28t) === 1 ? "Krankmeldung" : "Krankmeldungen"}, ${Number(f.tage_28t) || 0} Fehltage`);
  }
  const st = deStand(m && m.stand_quelle);   // ligne 361 : la dernière écriture de la source, datée par le serveur
  if (st) teile.push(`Stand ${st}`);
  return teile.join(" · ");
}

/** « Noch keine Messung seit <Datum> » (sans date lue : sans date, jamais inventée). */
/** « 12.12.2026, 14:05 » (heure de Berlin) ; une date illisible : rien, jamais inventée. */
export function deStand(iso) {
  if (!iso) return "";
  const d = new Date(String(iso));
  if (Number.isNaN(d.getTime())) return "";
  const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);
  return t;
}

export const nochKeineMessung = (seit) => (deTag(seit) ? `Noch keine Messung seit ${deTag(seit)}` : "Noch keine Messung");

/** Le mot sous « Keine Aktion offen » quand la mesure est lue (r.messung) : vrai pour CE profil. */
export function ruheText(r) {
  const z = (r && Array.isArray(r.ziele)) ? r.ziele : [];
  if (z.some((x) => x.stand === "nicht_gemessen" || x.stand === "nicht_messbar")) return "Einige Ziele sind noch nicht gemessen.";
  if (z.some((x) => x.stand === "abweichung")) return "Die Abweichungen stehen unter „Meine Ziele“.";
  return "Alle Ziele sind gemessen.";
}

/** Les gestes ouverts d'un objectif (au plus 6), pour les boutons. */
export function offeneGesten(faelle) {
  return (Array.isArray(faelle) ? faelle : []).filter((f) => f && f.geste && f.ref).slice(0, 6)
    .map((f) => ({ art: f.geste, ref: f.ref, text: f.text, knopf: GESTEN[f.geste].text, ...(GESTEN[f.geste].view ? { view: GESTEN[f.geste].view } : {}) }));
}

/** JUMEAU-2 (24.12.2026) — le mot du titre quand aucune heure ni aucun écart n'est à dire : « nicht gemessen » seulement si une source n'est PAS LUE ;
 *  toutes lues et vides : « noch nichts zu messen ». Aucun objectif sans mesure : null (le « 0 Std. · nichts überfällig » d'hier). PUR. */
export function ohneZahlWort(ziele) {
  const l = (Array.isArray(ziele) ? ziele : []).filter((x) => x && x.stand === "nicht_gemessen");
  return !l.length ? null : l.every((x) => x.leerGelesen === true) ? "noch nichts zu messen" : "nicht gemessen";
}
