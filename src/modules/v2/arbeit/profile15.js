// ============================================================
//  V2 · concept §11 (tableau des quinze profils) + 11.1 — LE TRAVAIL DE CHAQUE PROFIL DU BUREAU.
//  Clé concept:v2_arbeit_1219 (AUS, porte dans index.js). Module PUR : il n'importe que szenario/profile.js (pur).
//
//  Pour chacun des 15 profils (ids de src/lib/roles.js, DROLE_LABEL) : la question du jumeau, la première action ou
//  preuve à produire, et le résultat suivi — mot pour mot le tableau du concept §11, en allemand.
//  Règles :
//   - Le tableau ne crée AUCUNE permission (`rechteZusaetzlich` = []).
//   - Seules les grandeurs déclarées ici sortent ; tout autre champ des faits (montant, motif, ville…) est ignoré.
//   - Faits non lus (null) → « nicht gelesen » ; grandeur absente ou non numérique → « nicht gemessen », jamais 0.
//   - 11.1 : « gelesen » est gardé à part ; « erledigt » seulement quand le profil (ou son suppléant habilité) atteste.
//   - Lohnbuchhaltung : état de traitement seulement, aucun montant. Lohn et Projektmanager : manuel (Wunsch des Chefs).
//   - Verwaltung : validité à la date utile, motif privé masqué (aucun motif n'est lu).
// ============================================================
import { aufgabeStand } from "../szenario/profile.js";

const g = (key, label, einheit = "Anzahl") => Object.freeze({ key, label, einheit });
const p = (o) => Object.freeze({ ...o, ergebnis: Object.freeze(o.ergebnis), manuell: !!o.manuell });

export const PROFILE_15 = Object.freeze([
  p({ profil: "chefin", name: "Geschäftsführung",
    frage: "Welche Zusage verlangt meine Entscheidung?",
    ersteAktion: "Szenario wählen und die Grenzen des Mandats festlegen",
    ergebnis: [g("leistung_gehalten", "Gehaltene Leistungen"), g("reserve_std", "Reserve", "Std."), g("kosten_eur", "Verfolgte Kosten", "€")] }),
  p({ profil: "teamleiter", name: "Teamleiter",
    frage: "Welches Team kann die geplante Last nicht aufnehmen?",
    ersteAktion: "Aufgaben verteilen und die Vertretung prüfen",
    ergebnis: [g("bearbeitung_std", "Bearbeitungsdauer", "Std."), g("aufgaben_ohne_deckung", "Aufgaben ohne Deckung")] }),
  p({ profil: "master", name: "Administrator",
    frage: "Welches fehlende Konto oder welche Datenanomalie verhindert die Aktion?",
    ersteAktion: "Konto und Akte abgleichen oder die Anomalie bearbeiten",
    ergebnis: [g("zugaenge_funktionieren", "Tatsächlich funktionierende Zugänge"), g("wieder_bestaetigbar", "Wieder bestätigbares Volumen")] }),
  p({ profil: "einsatzleiter", name: "Einsatzleitung",
    frage: "Wer kann jeden Posten gleichzeitig besetzen?",
    ersteAktion: "Einen zulässigen Plan erstellen und bestätigen lassen",
    ergebnis: [g("teams_bereit", "Bereite Teams"), g("zusagen_stabil", "Stabile bestätigte Einsätze")] }),
  p({ profil: "statistiker", name: "Statistiker",
    frage: "Welches wirtschaftliche Ergebnis ist begründet?",
    ersteAktion: "Kosten, Erlöse und Entscheidungen abgleichen",
    ergebnis: [g("anteil_zugeordnet_pct", "Zugeordneter Anteil", "%"), g("abweichung_dokumentiert", "Dokumentierte wirtschaftliche Abweichungen")] }),
  p({ profil: "kraftstoff", name: "Kraftstoff",
    frage: "Welche Fahrten verursachen Kosten oder einen offenen Beleg?",
    ersteAktion: "Annahmen, Nachweise und offene Belege prüfen",
    ergebnis: [g("kosten_bekannt_eur", "Bekannte Kosten", "€"), g("km", "Kilometer", "km"), g("posten_unbekannt", "Noch unbekannte Posten")] }),
  p({ profil: "fuhrpark", name: "Fuhrpark",
    frage: "Welches zulässige Fahrzeug erreicht die Baustelle rechtzeitig?",
    ersteAktion: "Eine Verfügbarkeit und ihre Ausweichlösung bestätigen",
    ergebnis: [g("fahrten_gesichert", "Gesicherte Fahrten"), g("abhaengige_einsaetze", "Abhängige Einsätze")] }),
  p({ profil: "verwaltung", name: "Verwaltung",
    frage: "Welche Akte oder welche Pflicht läuft ab?",
    ersteAktion: "Einen Nachweis prüfen oder die Erneuerung organisieren",
    ergebnis: [g("gueltig_zum_stichtag", "Gültig zum Stichtag"), g("ablauf_vor_stichtag", "Läuft vor dem Stichtag ab")],
    hinweis: "Privater Grund ausgeblendet." }),
  p({ profil: "lohn", name: "Lohnbuchhaltung",
    frage: "Welches freigegebene Element wartet auf menschliche Prüfung?",
    ersteAktion: "Im Lohnmodul prüfen, nach den Rechten",
    ergebnis: [g("wartet_pruefung", "Warten auf Prüfung"), g("geprueft", "Geprüft")],
    manuell: true, hinweis: "Nur Bearbeitungsstand, kein Betrag. Lohn: manuell, auf Wunsch des Chefs." }),
  p({ profil: "material", name: "Materialwirtschaft",
    frage: "Welche Einheit fehlt und wann kann sie ankommen?",
    ersteAktion: "Zuweisen, versenden oder die Rückgabe prüfen",
    ergebnis: [g("rechtzeitig_vor_ort", "Rechtzeitig am richtigen Ort"), g("fehlend", "Fehlende Einheiten")] }),
  p({ profil: "lnb", name: "LN-Management",
    frage: "Welche Leistungen haben noch keinen annehmbaren Nachweis?",
    ersteAktion: "Den fehlenden Beleg anfordern oder eine Ablehnung korrigieren",
    ergebnis: [g("std_nachgewiesen", "Nachgewiesene Stunden", "Std."), g("rueckmeldung_tage", "Dauer bis Rückmeldung", "Tage")] }),
  p({ profil: "projektmanager", name: "Projektmanager",
    frage: "Welches neue Volumen können wir garantieren?",
    ersteAktion: "Auftrag, Zuordnung, LV und Nachtragsbedarf bestätigen",
    ergebnis: [g("menge_freigegeben", "Freigegebene Menge"), g("menge_ausgefuehrt", "Ausgeführte Menge"), g("menge_rest", "Noch abzurufende Menge")],
    manuell: true, hinweis: "Projekte: manuell, auf Wunsch des Chefs." }),
  p({ profil: "unterkunft", name: "Unterkunft",
    frage: "Ist jede benötigte Nacht gesichert?",
    ersteAktion: "Buchungen bestätigen und ungenutzte Nächte bearbeiten",
    ergebnis: [g("naechte_fehlend", "Fehlende Nächte"), g("naechte_gebucht", "Gebuchte Nächte"), g("naechte_ungenutzt", "Ungenutzte Nächte")] }),
  p({ profil: "fahrgemeinschaft", name: "Fahrgemeinschaft",
    frage: "Wer droht seine Fahrt zu verlieren?",
    ersteAktion: "Die Gruppe neu bilden, Fahrer und Plätze prüfen",
    ergebnis: [g("mitfahrer_gedeckt", "Gedeckte Mitfahrer"), g("route_bestaetigt", "Bestätigte neue Routen")] }),
  p({ profil: "qm", name: "Qualitätsmanagement",
    frage: "Welche Abhängigkeit oder Ursache kehrt trotz Korrekturen wieder?",
    ersteAktion: "Den Nachweis prüfen, eine Maßnahme festlegen und ihre Wirkung prüfen",
    ergebnis: [g("wiederholungen", "Wiederkehrende Abweichungen"), g("massnahme_wirksam", "Beobachtet wirksame Maßnahmen")] }),
]);

export const PROFIL_IDS = Object.freeze(PROFILE_15.map((x) => x.profil));
const NICHT_GELESEN = "nicht gelesen", NICHT_GEMESSEN = "nicht gemessen";

function wertLesen(fakten, def) {
  if (fakten == null) return { ...def, wert: null, stand: NICHT_GELESEN };
  const v = Object.prototype.hasOwnProperty.call(fakten, def.key) ? fakten[def.key] : undefined;
  if (typeof v === "number" && Number.isFinite(v) && v >= 0) return { ...def, wert: v, stand: "gemessen" };
  return { ...def, wert: null, stand: NICHT_GEMESSEN };
}

/**
 * Le travail d'un profil. eingabe = { fakten: { [key]: nombre } | null, ereignisse: [{ art: "gelesen"|"bestaetigt", profil }],
 *   vertreter: { profil, recht } | null }
 * → { profil, name, frage, ersteAktion, ergebnisse:[{ key, label, einheit, wert, stand }], aktion:{ gelesen, erledigt, bestaetigtVon,
 *     abgelehnt }, status, manuell, automatisch, rechteZusaetzlich, hinweis } ; profil inconnu → null.
 */
export function profilArbeit(profil, { fakten = null, ereignisse = [], vertreter = null } = {}) {
  const d = PROFILE_15.find((x) => x.profil === profil);
  if (!d) return null;
  const ergebnisse = d.ergebnis.map((def) => wertLesen(fakten, def));
  const aktion = aufgabeStand({ profil: d.profil, vertreter }, ereignisse);
  return {
    profil: d.profil, name: d.name, frage: d.frage, ersteAktion: d.ersteAktion, ergebnisse, aktion,
    status: aktion.erledigt ? "erledigt" : aktion.gelesen ? "gelesen" : "offen",
    manuell: d.manuell, automatisch: !d.manuell, rechteZusaetzlich: [], hinweis: d.hinweis || null,
  };
}

/** Les 15 profils d'un coup ; `jeProfil` = { [profil]: { fakten, ereignisse, vertreter } }. Toujours 15 lignes, dans l'ordre du concept. */
export function alleProfile(jeProfil = {}) {
  return PROFILE_15.map((d) => profilArbeit(d.profil, (jeProfil && jeProfil[d.profil]) || {}));
}
