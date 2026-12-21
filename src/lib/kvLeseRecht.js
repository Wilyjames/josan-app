// ============================================================
//  K4-QUELLE-NOTATION · 30.10.2026 (Meldung Nr. 13) — LESEN FOLGT DEM RECHT,
//  UND EINE VERWEIGERUNG IST KEINE « QUELLE FEHLT ».
//  NACHGEBAUT K4-NOTATION-BAU · 30.10.2026 nach dem Urteil ROT von
//  K1-PRÜFER-R (6531963988), Weg beschlossen durch Leitstand K4 (6532009660).
//
//  MESSUNG. Der Material-Manager sah « Quelle fehlt: state:notation ». Kette :
//  PlanEdit (legacy/App.jsx, `useNotation()`) → notationRepository.uebersicht
//  → sGet("state:notation") → die Zeile ist per RLS verborgen → supabase.js
//  liest die Dispo-Projektion (app_state_eigen_lesen, 20261029180500) → die
//  Projektion war in diesem Fall leer → `quelle_fehlt` (kvEigen.js) → Band in
//  OfflineLeiste. Die Leere war eine Folge des RECHTS, kein Lesefehler.
//
//  WAS DER ERSTE GRIFF FALSCH MACHTE (die zwei ROT-Befunde).
//   B1. Er setzte das Ganz-Lesen von `state:<name>` mit GENAU EINEM Recht
//     gleich, nach dem Namen des Schlüssels. Der Server liest ganz mit EINEM
//     VON MEHREREN : die Lesezeile der Matrix nennt neben dem Menü-Recht die
//     benannten Ausnahmen (20261029180500.sql:221/224/227, begründet :41-50 —
//     die Durchführung bucht Bewertungen, der Monatsabschluss archiviert alle
//     Bücher ; :51 : heute betrifft das lohn). Für lohn kam ein « gewusstes
//     Nein » heraus, obwohl der Server ganz liefert : der Wochenplan fragte
//     nicht mehr, und die Dokumentation bekam ein leeres Buch — das
//     `monatArchivieren` als `stand: "endgueltig"` ablegt.
//   B2. Ohne Recht ist die Projektion NICHT leer (:338-341 nimmt nur
//     notenVorschlaege, regelnVerlauf, stellungnahmen.*.antworten und
//     bewertungEreignisse.*.notiz). Ein Dispo-Profil ohne Menü liest die
//     übrigen Felder — Zuverlässigkeit, offene Stellungnahmen (Bank
//     r35-a4-dispo-projektion-pglite, BEDARF). Die Anfrage zu unterdrücken
//     war die stille Sperre, die die Migration ausdrücklich ausschliesst
//     (:8-10 : « eine reine Sperre nähme Profilen, was sie heute SEHEN »).
//
//  DIE REGEL JETZT.
//   · Niemand hört auf zu fragen. `useNotation`, das Baustellen-Postfach und
//     die Dokumentation lesen wie vorher — der Server liefert die ganze Zeile
//     ODER die benannte Projektion, und er allein urteilt (RLS).
//   · Gefiltert wird nur das BAND : ein `quelle_fehlt` für einen Schlüssel,
//     dessen Ganz-Lesen diesem Konto fehlt, heisst « eingeschränkte Sicht »,
//     nicht « Lesefehler ». Wer ganz lesen DARF und trotzdem eine leere
//     Projektion bekommt, sieht den Lesefehler weiter : die Zeile hätte
//     kommen müssen.
//   · Die Rechte je Schlüssel kommen aus EINER Quelle (STATE_GANZ_RECHTE,
//     Spiegel der Lesematrix), mit ALLEN Rechten der Lesezeile « a|b|c » —
//     nie nach einem Namensschema geraten (Auflage K3-PRÜFER-V, 6531599077).
//   · `false` nur, wenn für JEDES Recht der Lesezeile die Tabelle gelesen ist
//     UND das Recht kennt UND keine Rolle des Kontos es trägt. Sonst `null`
//     (unbekannt) : nichts wird gefiltert, der Server urteilt.
//  Bänke : src/__tests__/k4/quelle-fehlt-lesematrix.test.jsx (dieser Griff),
//          src/__tests__/k4/quelle-fehlt-recht.test.jsx (der erste Griff).
// ============================================================
import { useEffect, useState } from "react";
import { liveRollen, rechteAbonnieren } from "./rechteSpeicher.js";
import { verlaufAkteur, aufAkteur } from "./verlauf.js";

const grund = (key) => String(key || "").replace(/^demo:/, "");

/** SPIEGEL der Lesezeilen von public.app_state_lesematrix für die Schlüssel
 *  mit einer Dispo-Projektion (letzte Zeile der Kette ; die Bank quelle-fehlt-
 *  lesematrix vergleicht mit ALLEN Migrationen ; A2-droits-02 : verwaltung = B2 20261106120500).
 *  Je Schlüssel ALLE Rechte seiner Lesezeile « a|b|c » : das Menü-Recht und
 *  die benannten Ausnahmen. Kommt ein Schlüssel oder ein Recht hinzu, gehört
 *  es hierher — der Code leitet nichts aus einem Namen ab. */
export const STATE_GANZ_RECHTE = Object.freeze({
  "state:notation": Object.freeze(["notation.daten_lesen", "schreiben.durchfuehrung", "schreiben.abschluss"]),
  "state:fuhrpark": Object.freeze(["fuhrpark.daten_lesen", "schreiben.abschluss"]),
  "state:verwaltung": Object.freeze(["dokumente.medizinisch.select"]),   // A2-droits-02 (13.11.2026) : depuis B2 (20261106120500 l.177-180) la ligne ENTIÈRE est au médical ; les autres lisent la part « dispo »
});

/** Die Rechte, von denen das GANZE Lesen eines Schlüssels abhängt — oder null
 *  (kein Schlüssel der Lesematrix : nichts zu filtern). */
export const kvGanzRechte = (key) => STATE_GANZ_RECHTE[grund(key)] || null;

/** Die Rollen eines Akteurs (drole ∪ droles), ohne Doppel. */
export const akteurRollen = (a) => (a ? [...new Set([a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].filter(Boolean).map(String))] : []);

/** true : das Konto darf ganz lesen ; false : die Tabelle sagt nein für JEDES
 *  Recht der Lesezeile ; null : unbekannt. */
export function kvGanzLesbar(key, rollen = akteurRollen(verlaufAkteur())) {
  const rechte = kvGanzRechte(key);
  const r = Array.isArray(rollen) ? rollen.filter(Boolean).map(String) : [];
  if (!rechte || !r.length) return null;
  let allesBekannt = true;
  for (const recht of rechte) {
    const live = liveRollen(recht);
    if (!live) { allesBekannt = false; continue; }   // die Tabelle sagt zu diesem Recht nichts
    if (r.some((d) => live.includes(d))) return true;
  }
  return allesBekannt ? false : null;
}

/** Darf dieses Konto den Schlüssel GANZ lesen ? Nur ein gewusstes Nein ist
 *  ein Nein. ACHTUNG : diese Auskunft sperrt KEINE Anfrage mehr (B2) — sie
 *  sagt dem Band, ob eine leere Projektion ein Fehler oder das Recht ist. */
export const kvLesenErlaubt = (key, rollen) => kvGanzLesbar(key, rollen) !== false;

/** Die « Quelle fehlt »-Schlüssel, geteilt : `lesefehler` (das Konto darf ganz
 *  lesen, oder die Tabelle sagt nichts — die Zeile hätte kommen müssen) und
 *  `eingeschraenkt` (gewusstes Nein : die Projektion IST das Recht). */
export function quelleFehltGeteilt(liste, rollen) {
  const lesefehler = []; const eingeschraenkt = [];
  for (const k of Array.isArray(liste) ? liste : []) if (!maGeschlossen(k, rollen)) (kvGanzLesbar(k, rollen) === false ? eingeschraenkt : lesefehler).push(k);   // HOTFIX 13.11 (prod, app MA, Plan) : « Quelle fehlt — Dokumente » — voir MA_GESCHLOSSEN
  return { lesefehler, eingeschraenkt };
}
/** HOTFIX 13.11.2026 : la ligne ENTIÈRE de ces clés est fermée par droit à la session Mitarbeiter (app_state_ma_lese_urteil, e16_01 ; ses documents passent par ses portes, dokumente_ma_koepfe_lesen / dokumente_ketten_der_ids) : sa chute n'est pas une source perdue — aucune bande pour lui (ni « Quelle fehlt » ni « Eingeschränkte Sicht », choix B de M4) ; tout autre profil, toute autre clé : comme avant. Banc : src/__tests__/hotfix-1311-quelle-dokumente/ */ export const MA_GESCHLOSSEN = Object.freeze(["state:dokumente"]); const maGeschlossen = (key, rollen) => MA_GESCHLOSSEN.includes(grund(key)) && Array.isArray(rollen) && rollen.length > 0 && rollen.every((r) => String(r) === "mitarbeiter");   // strict (relecture s-lib37, OUI M4 18:30Z) : un double rôle Dispo + MA garde sa vraie panne
/** Ein Zähler, der bei jedem Wechsel der Rechte oder des Akteurs springt. */
export function useRechteStand() {
  const [stand, setStand] = useState(0);
  useEffect(() => {
    const neu = () => setStand((n) => n + 1);
    const ab1 = rechteAbonnieren(neu); const ab2 = aufAkteur(neu);
    return () => { ab1(); ab2(); };
  }, []);
  return stand;
}
