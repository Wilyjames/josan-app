// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LES MOTS (allemand simple). FEUILLE : aucun import.
//  Une étape se ferme par un FAIT que l'app observe, ou parce que quelqu'un le déclare : il n'y a rien d'autre dans le code
//  (lib/zwilling/katalog.js `ende` ; tagesbericht/ablauf.js FERTIG). Une clé inconnue est montrée comme telle.
// ============================================================
export const ENDE_MENSCH = "Jemand meldet den Schritt als erledigt";
/** `ende` du catalogue → le fait qui ferme l'étape. */
export const ENDE_TEXT = Object.freeze({
  "glocke:au_eingegangen": "AU-Bescheinigung eingegangen",
  "glocke:rechnung_zugeordnet": "Rechnung zugeordnet",
  "glocke:fz_protokoll": "Übergabe-Protokoll liegt vor",
  "glocke:ln_angefordert": "Leistungsnachweis angefordert",
  "glocke:nachtrag_eingereicht": "Nachtrag eingereicht",
  "glocke:nachtrag_entschieden": "Nachtrag entschieden",
  "glocke:dokument_angefordert": "Dokument angefordert",
  "glocke:dokument_freigegeben": "Dokument freigegeben",
  "glocke:kraftstoff_rueckzahlung": "Kraftstoff-Rückzahlung gebucht",
  "glocke:unterkunft_zugewiesen": "Unterkunft zugewiesen",
  "glocke:schulung_angekuendigt": "Schulung angekündigt",
  "bedingung:abwesenheit.kunde_entschieden": "Über die Kundeninformation ist entschieden",
  "bedingung:erneuerung_tuev.erneuert": "TÜV ist erneuert",
  "bedingung:erneuerung_tuev.einsaetze_gesichert": "Fahrten bis zum TÜV sind gesichert",
  "bedingung:erneuerung_fuehrerschein.erneuert": "Führerschein ist erneuert",
  "bedingung:erneuerung_fuehrerschein.einsaetze_gesichert": "Fahrer für die Schichten ist gesichert",
  "bedingung:erneuerung_nachweis.erneuert": "Nachweis ist erneuert",
  "bedingung:erneuerung_nachweis.einsaetze_gesichert": "Schichten sind gesichert",
  "bedingung:neuer_auftrag.machbarkeit_entschieden": "Über die Machbarkeit ist entschieden",
  "bedingung:neuer_auftrag.unterkunft_geprueft": "Unterkunft ist geprüft",
  "bedingung:neuer_auftrag.fahrzeug_bereitgestellt": "Fahrzeug ist bereitgestellt",
  "bedingung:neuer_auftrag.baustelle_angelegt": "Baustelle ist angelegt",
  "bedingung:neuer_auftrag.posten_eroeffnet": "Posten sind eröffnet",
  "bedingung:neuer_auftrag.material_geplant": "Material ist geplant",
  "bedingung:neuer_auftrag.einweisung_vorbereitet": "Einweisung ist vorbereitet",
  "bedingung:aufnahme.stammdaten_angelegt": "Stammdaten sind angelegt",
  "bedingung:aufnahme.pflichtdokumente_vollstaendig": "Pflichtdokumente sind vollständig",
  "bedingung:aufnahme.unterweisungen_zugewiesen": "Unterweisungen sind zugewiesen",
  "bedingung:aufnahme.konto_eingeladen": "App-Zugang ist eingeladen",
  "bedingung:aufnahme.planbar": "Die Person ist planbar",
  "bedingung:abwesenheit.bestaetigung_erhalten": "Der Ersatz hat bestätigt",
  "bedingung:abwesenheit.unterkunft_geprueft": "Unterkunft ist geprüft",
  "bedingung:baustellenende.ln_abgeschlossen": "Leistungsnachweise sind abgeschlossen",
  "bedingung:baustellenende.material_zurueck": "Material ist zurück",
  "bedingung:baustellenende.unterkunft_beendet": "Unterkunft ist beendet",
  "bedingung:baustellenende.unterlagen_vollstaendig": "Unterlagen sind vollständig",
  "bedingung:baustellenende.abschluss_vorbereitet": "Abschluss ist vorbereitet",
  "bedingung:audit_probe.probe_gezogen": "Probe ist gezogen",
  "bedingung:audit_probe.luecken_geschlossen": "Lücken sind geschlossen",
  "bedingung:audit_probe.paket_erstellt": "Nachweis-Paket ist erstellt",
  "bedingung:audit_probe.meldung_vorbereitet": "Meldung ist vorbereitet",
  "bedingung:erneuerung_material.erneuert": "Material ist zurück oder ersetzt",
  "bedingung:erneuerung_material.einsaetze_gesichert": "Material für die Schichten ist gesichert",
  "bedingung:ersatz_schichten.ersatz_gefunden": "Ersatz ist gefunden",
  "bedingung:ersatz_schichten.nachweis_geprueft": "Nachweise des Ersatzes sind geprüft",
});
export function endeText(ende) {
  if (!ende) return { art: "mensch", text: ENDE_MENSCH };
  return { art: "fakt", text: ENDE_TEXT[ende] || "Ein Fakt der App (Name nicht hinterlegt)" };
}

/** Les cinq gestes du moteur (concept §5). */
export const AKTION_TEXT = Object.freeze({
  vorbereiten: "bereitet vor, ein Mensch macht fertig", starten: "startet den nächsten Ablauf", weitergeben: "gibt an die nächste Stelle weiter",
  erinnern: "erinnert", schliessen: "schließt, sobald der Fakt da ist",
});
/** Les niveaux du Netz (concept Netz §6). */
export const NIVEAU_TEXT = Object.freeze({ 0: "Aus", 1: "Schlägt vor", 2: "Macht es, wenn niemand widerspricht", 3: "Macht es sofort" });
/** Les six garde-fous. */
export const SCHUTZ_TEXT = Object.freeze({ paie: "Lohn", person: "Entscheidung über eine Person", signatur: "Unterschrift", kunde: "Geht an den Kunden", geld: "Geld", unumkehrbar: "Nicht umkehrbar" });

/** Les quatre motifs de blocage (concept Netz §9) : aucun point orange ou rouge sans l'un d'eux. */
export const MOTIV = Object.freeze({ verspaetet: "verspaetet", keinTraeger: "kein_traeger", mensch: "wartet_mensch", fakt: "wartet_fakt" });
export const MOTIV_TEXT = Object.freeze({ verspaetet: "In Verzug", kein_traeger: "Heute ist niemand zuständig", wartet_mensch: "Wartet auf einen Menschen", wartet_fakt: "Wartet auf einen Fakt" });

/** Les 17 fonctions, quand la lecture ne donne pas leur nom. */
export const FUNKTION_TEXT = Object.freeze({
  buchhaltung: "Buchhaltung", ln_ausgang: "LN und Ausgangsrechnung", einsatzleitung: "Einsatzleitung", personal_lohn: "Personal und Lohn", verwaltung: "Verwaltung", steuer: "Steuer",
  lager_fuhrpark: "Lager und Fuhrpark", rechnung_unterkunft: "Rechnung und Unterkunft", qm: "Qualität", rechnungswesen: "Rechnungswesen", sicherung: "Sicherung", tank_ln: "Tanken und LN",
  bilanz_eingang: "Bilanz und Eingangsrechnung", material_logistik: "Material und Logistik", fuhrpark_uebergabe: "Fuhrpark-Übergabe",
  projekt_altlasten_steuer: "Projekt, Altfälle, Steuer", ausschreibung_qm: "Ausschreibung und Qualität",
});
export const FUNKTION_IDS = Object.freeze(Object.keys(FUNKTION_TEXT));

export const datumText = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : null);
export const seitText = (n) => `Seit ${n} ${n === 1 ? "Werktag" : "Werktagen"}`;
export const tageText = (n) => `${n} ${n === 1 ? "Werktag" : "Werktage"}`;
