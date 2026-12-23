// ============================================================
//  MA-3 · MEINE SACHEN · 23.12.2026 — DIE SUCHE KENNT DIE APP.
//  Vu au banc : « Urlaub », « Tank », « Passwort », « Lohn » → « Nichts gefunden. »
//  La feuille ne cherchait que dans les Schichten, le matériel et les demandes
//  déjà faites. Ici, les endroits de l'app du Mitarbeiter, avec les mots que
//  l'on tape. Pur : aucune donnée, aucun droit ; chaque ligne mène à un écran
//  que la barre, l'en-tête ou « Anträge » ouvre déjà.
// ============================================================
import { MA_NAV_TABS } from "../maTabbar/maNavLogik.js";

const b = (titel, sub, tab, ziel, worte) => Object.freeze({ titel, sub, tab, ziel, worte });
export const SUCH_BEREICHE = Object.freeze([
  b("Urlaub beantragen", "Anträge", "antr", { modal: "urlaub" }, "urlaub frei abwesenheit fortbildung unbezahlt"),
  b("Krankmeldung", "Anträge", "antr", { modal: "krank" }, "krank krankmeldung au attest arzt krankenschein"),
  b("Vorschuss", "Anträge", "antr", { bereich: "vorschuss" }, "vorschuss geld lohn abschlag"),
  b("Schicht-Tausch", "Anträge", "antr", { bereich: "tausch" }, "tausch tauschen schicht kollege"),
  b("Gespräch", "Anträge", "antr", { modal: "gespraech" }, "gespräch mitarbeitergespräch termin"),
  b("Sonstiger Antrag", "Anträge", "antr", { modal: "sonstige" }, "sonstiger antrag anliegen wunsch"),
  b("Check-in", "Anträge", "antr", { bereich: "checkin" }, "check-in checkin vor ort feierabend"),
  b("Kraftstoff", "Tank", "tank", null, "tank tanken kraftstoff benzin diesel beleg tankbeleg quittung"),
  b("Meine Lohnabrechnungen", "Profil", "profil", { karte: "pf-lohn" }, "lohn lohnabrechnung abrechnung gehalt"),
  b("Meine Daten", "Profil", "profil", { karte: "pf-daten" }, "daten adresse telefon nummer startpunkt anschrift"),
  b("Meine Nachweise", "Profil", "profil", { karte: "pf-nachw" }, "nachweis nachweise schein sehtest tauglichkeit dokument dokumente führerschein"),
  b("Meine Unterweisungen", "Profil", "profil", { karte: "pf-schul" }, "unterweisung schulung"),
  b("Anzeige", "Profil", "profil", { karte: "pf-anz" }, "anzeige dunkel hell schrift schriftgröße einstellungen"),
  b("Notfallkontakt und Geburtstag", "Profil", "profil", { karte: "pf-notf" }, "notfallkontakt notfall geburtstag"),
  b("Meine Verfügbarkeit", "Profil", "profil", { karte: "pf-verf" }, "verfügbarkeit verfügbar freie tage"),
  b("Benachrichtigungen", "Profil", "profil", { karte: "pf-push" }, "push benachrichtigung benachrichtigungen mitteilung einstellungen"),
  b("Passwort ändern", "Profil", "profil", { karte: "pf-pw" }, "passwort kennwort login einstellungen"),
  b("Mein Fahrzeug", "Profil", "profil", { karte: "pf-fz" }, "fahrzeug auto bus wagen panne schaden unfall übergabe rückgabe protokoll tüv"),
  b("Meine Unterkunft", "Profil", "profil", { karte: "pf-unterk" }, "unterkunft zimmer bett wohnung pension hotel"),
  b("Meine Fahrgemeinschaft", "Profil", "profil", { karte: "pf-fg" }, "fahrgemeinschaft mitfahren fahrer treffpunkt"),
  b("Meine Unterschriften", "Profil", "profil", { karte: "pf-unters" }, "unterschrift unterschriften unterschrieben"),
  ...MA_NAV_TABS.filter(([id]) => id !== "tank").map(([id, wort]) => b(wort, "Bereich", id, null, { heute: "heute", plan: "plan schicht einsatz woche", stunden: "stunden zeiten arbeitszeit urlaubskonto", chat: "team chat nachricht disposition büro", material: "material werkzeug psa qr" }[id] || "")),
]);

const falten = (s) => String(s || "").toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Chaque mot tapé commence un mot du titre ou de la liste. */
export function bereichTreffer(q, bereiche = SUCH_BEREICHE) {
  const roh = falten(q).trim(); const gesucht = roh.split(/\s+/).filter(Boolean);
  if (roh.length < 2) return [];
  return bereiche.filter((x) => { const worte = falten(x.titel + " " + x.worte).split(/\s+/); return gesucht.every((g) => worte.some((w) => w.startsWith(g))); });
}

/** La carte du Profil vient avec son écran (paresseux) : on l'attend un peu, puis on y va. Sans elle : l'écran, simplement. */
export function karteZeigen(id, { doc = typeof document === "undefined" ? null : document, versuche = 25, warten = 120, planer = setTimeout } = {}) {
  if (!doc || !id) return;
  const el = doc.getElementById(id);
  if (el) { el.scrollIntoView({ block: "start" }); return; }
  if (versuche > 0) planer(() => karteZeigen(id, { doc, versuche: versuche - 1, warten, planer }), warten);
}
