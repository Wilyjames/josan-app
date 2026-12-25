// REGLER-100 n° 1 (25.12.2026) : ce que l'essai admet, avec sa raison. Une ligne de plus = une décision, jamais un oubli.

/** Les VALEURS d'app_config (pas les clés an/aus) : [clé, unité, où elle se règle, qui la lit]. */
export const APP_CONFIG = Object.freeze({
  deadline_bestaetigung_h: ["Std.", "Einstellungen, Fristen", "app, ville, serveur"],
  erinnerung_stufen_intervall_h: ["Std.", "Einstellungen, Fristen", "app, ville, serveur"],
  ln_eskalation_ablehnungen: ["Mal", "Einstellungen, Fristen", "app, ville, serveur"],
  vorabfahrt_erinnerung_h: ["Std.", "Einstellungen, Fristen", "app, ville"],
  vorabfahrt_dringend_h: ["Std.", "Einstellungen, Fristen", "app, ville"],
  vorabfahrt_alarm_h: ["Std.", "Einstellungen, Fristen", "app, ville"],
  vorabfahrt_ersatz_h: ["Std.", "Einstellungen, Fristen", "app, ville"],
  kraftstoff_verbrauch_auto_l100: ["l/100 km", "Kraftstoff, Auswertung", "app, ville, serveur"],
  kraftstoff_verbrauch_bus_l100: ["l/100 km", "Kraftstoff, Auswertung", "app, ville, serveur"],
  kraftstoff_preis_eur_l: ["€/l", "Stammdaten", "ville, serveur"],
  pausenregeln: ["Tabelle", "fest : la loi et la paie", "ville, serveur"],
  zuverlaessigkeit_start: ["Punkte", "fest : base d'une note", "ville, serveur"],
  bewertung_delta_stellungnahme: ["Punkte", "fest : base d'une note", "ville, serveur"],
  netz_frist_mindest: ["Werktage", "fest : garde du serveur", "serveur"],
});
/** Lues seulement par un chemin du serveur que la production n'utilise pas : montrées, pas réglables (CSS-BUERO, 25.12.). */
export const OHNE_WIRKUNG = Object.freeze(["ln_eskalation_rolle", "tankbeleg_erinnerung_tage"]);

/** Exportées, lues seulement au serveur ou par un banc : le miroir d'une valeur SQL. */
export const NUR_SPIEGEL = Object.freeze({
  QUITTUNG_STUNDEN: "= tagesbericht_auftrag_quittung_stunden()", FRIST_VORLAUF_TAGE: "= serveur, heute + 7", ZUSATZ_INDEX: "place dans la cellule de jour", DEMO_PREIS: "démo",
});

/** Même nom, même valeur, deux fichiers : aujourd'hui voulu, avec la raison. Toute autre paire est rouge. */
export const ZWEIMAL = Object.freeze({
  DEMO_VERSAND_LIMIT: "App.jsx est figé ; adminTuer.js en porte la copie", MAX_TAGE: "bornes de lecture, sans lien", BEGRUENDUNG_MIN: "longueur d'un texte", TAGE: "fenêtres locales",
  VORLAUF: "fenêtres locales", VORAUS_TAGE: "fenêtres locales", TAGE_VORAUS: "fenêtres locales", MAX_WOCHEN: "la ville et son simulateur", DRINGEND_MIN: "un jour, en minutes",
  HORIZONT_TAGE: "Aushang vor Schicht, 14 jours, quatre lectures", HORIZONT: "14 jours, deux lectures", WOCHEN: "fenêtres locales", FENSTER_MAX_TAGE: "bornes de lecture",
  MASSSTAB_TOLERANZ: "lageplanVorher garde l'ancien écran", AS_TOLERANZ_M: "lageplanVorher", ZIELBREITE: "lageplanVorher", ZIELBREITE_MAX: "lageplanVorher", ZIELBREITE_SCHIRM: "lageplanVorher",
  FRIST: "attente réseau en millisecondes", SCHWELLE: "deux mesures sans lien",
  GLEICHER_KM: "géométrie", TOL_KM: "géométrie", ABEND_AB_STUNDE: "le soir, 16 h", EINSPRUCH_STUNDEN: "gesten.js mène ; un banc compare (zwillingNeu)",
});

/** Les nombres du code qui restent fixes, et pourquoi (montrés dans la table). */
export const FESTE = Object.freeze([
  ["Heures par semaine, alarme", "48 Std.", "la loi"], ["Ruhezeit, heures par jour, pauses", "11 Std., 10 Std.", "la loi et la paie"], ["Minijob, Verpflegung", "–", "la loi et la paie"], ["Lohn, Vorschuss, Lexoffice", "–", "le Chef seul"],
  ["Material dehors trop longtemps", "7 Tage", "le serveur compte les mêmes 7 jours dans son propre code : régler l'app seule ferait deux vérités"], ["Fin d'une location", "3 Tage", "le serveur a les mêmes 3 jours"],
  ["Unterkunft, « Noch aktuell? »", "7 Tage", "le serveur a les mêmes 7 jours"], ["Klärung d'un Leistungsnachweis", "2 Werktage", "le serveur a les mêmes 2 jours"],
  ["Klage sans réponse (Qualität)", "48 Werkstunden", "l'étage fait partie de l'identité de la cloche"], ["Contrat : tolérance au-dessus des heures", "15 %", "touche aux heures payées : le Chef"],
  ["Ablauf resté sans mouvement", "30 Tage", "**sans lecteur** : lib/ketten/veraltet.js, aucun écran ne l'appelle"], ["Certificat jamais reçu, dossier fermé", "30 Tage", "touche à la paie"], ["Archive des informations", "30 Tage", "rangement, rien n'est perdu"], ["Attentes réseau (_MS)", "–", "technique"],
]);
