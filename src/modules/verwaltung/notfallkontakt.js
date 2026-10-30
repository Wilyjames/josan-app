// ============================================================
//  QCM DES INHABERS, 30.10.2026 · LOS-PA1 — WER DEN NOTFALLKONTAKT SIEHT.
//
//  Zwei Antworten des Inhabers treffen hier zusammen, und beide zeigen auf
//  DIE SERVERREGEL, nicht auf eine neue Liste:
//
//   K09.19  « Contact d'urgence : qui le voit ? »
//           → a) Corriger le TEXTE selon la règle du serveur, SANS TOUCHER
//                AUX DROITS.
//   K26.7e  « Contact d'urgence lu par les 15 profils bureau »
//           → a) Non : le limiter à la liste retenue en K09.19 (⚠ retrait).
//
//  WAS GEMESSEN WAR. Der Hinweis unter dem Feld sagte seit immer:
//  „Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und
//  Administrator." Der Server sagt etwas anderes, und er sagt es an zwei
//  Stellen gleich:
//   · `app_state_eigen_spec` für `app:stammdaten` entfernt
//     `mitarbeiter.*fremd.notfallName` und `…notfallTel`, wenn das Konto
//     NICHT `personal.select|mitarbeiter.write` trägt
//     (supabase/migrations/20261027040750_app_state_stammdaten_projektion.sql,
//     scharf seit 20261027040760);
//   · `stammdaten_fichen_lesen` gibt die ganze Fiche nur bei
//     `mitarbeiter.write` (20261010140000).
//  Die zwei Rechte sind gesät als
//   · `personal.select`   → verwaltung, geschaeftsfuehrung, administrator
//     (20260902140000_n403_personalakte.sql:38-40)
//   · `mitarbeiter.write` → administrator, geschaeftsfuehrung, verwaltung
//     (20260718990000_seed_config.sql:80-82) + teamleiter
//     (20261010130000_w532_stammdaten_fiche.sql:55)
//  Ihre Vereinigung sind VIER Profile: Administrator, Geschäftsführung,
//  Verwaltung, Teamleiter. Der alte Satz nannte die EINSATZLEITUNG, die das
//  Recht serverseitig nie hatte, und verschwieg Verwaltung und Teamleiter.
//  Ein Hinweis, der über seine eigene Regel irrt, ist keine Kleinigkeit: er
//  ist das Versprechen, das ein Mitarbeiter liest, bevor er die Nummer
//  seiner Frau einträgt.
//
//  KEIN RECHT WIRD HIER ANGEFASST (K09.19 wörtlich: « sans toucher aux
//  droits »). Diese Datei GIBT kein Recht und NIMMT keines. Sie liest die
//  lebende Quelle (`role_permissions` über `rechtOderStandard`) und trägt nur
//  den Rückfall, wie `GESUNDHEIT_REPLI` und `MITARBEITER_WRITE_SERVER` es
//  tun — den Rückfall, den der Server gesät hat, Zeile für Zeile oben
//  belegt. Ein unbekanntes oder leeres Profil sieht NICHTS: sich hier zu
//  irren kostet die Telefonnummer eines Angehörigen, nicht eine Anzeige.
// ============================================================
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { MITARBEITER_WRITE_SERVER } from "../../lib/roles.js";

/** Die beiden Rechte, die der Server prüft — in seiner Schreibweise. */
export const NOTFALL_RECHTE = Object.freeze(["personal.select", "mitarbeiter.write"]);

/** Rückfall je Recht, so wie die Migrationen es gesät haben (oben belegt). */
export const PERSONAL_SELECT_REPLI = Object.freeze(["master", "chefin", "verwaltung"]);
export const NOTFALL_REPLI = Object.freeze({
  "personal.select": PERSONAL_SELECT_REPLI,
  "mitarbeiter.write": MITARBEITER_WRITE_SERVER,
});

/** Liest dieses Profil den Notfallkontakt EINES ANDEREN?
 *  Die eigene Fiche bleibt dem Mitarbeiter immer ganz — das entscheidet der
 *  Server über `*fremd`, nicht diese Funktion. */
export function darfNotfallkontaktLesen(drole) {
  const d = String(drole == null ? "" : drole).trim();
  if (!d) return false;
  return NOTFALL_RECHTE.some((r) => rechtOderStandard(r, d, NOTFALL_REPLI[r]));
}

/** Die fünfzehn Profile des Hauses — genau die „15 profils bureau", von denen
 *  K26.7e spricht. `DROLE_ORDER` taugt dafür nicht: der Administrator steht
 *  dort nicht drin, und er ist der erste, der den Kontakt lesen darf. */
export const NOTFALL_ALLE_PROFILE = Object.freeze(Object.keys(DROLE_LABEL));

/** Die Profile, die ihn lesen — AUS DER REGEL abgeleitet, nie abgeschrieben. */
export function notfallProfile() {
  return NOTFALL_ALLE_PROFILE.filter((d) => darfNotfallkontaktLesen(d));
}

/** Ihre Bezeichnungen, wie ein Mensch sie auf dem Schirm liest. */
export function notfallProfilNamen() {
  return notfallProfile().map((d) => DROLE_LABEL[d] || d);
}

// ------------------------------------------------------------
//  DER SATZ. Er steht als FESTE deutsche Zeichenkette da und nicht
//  zusammengesetzt, weil `tt()` ihn in sechs Sprachen nachschlägt — ein
//  Satz, der sich bei jedem Rendern selbst zusammenbaut, findet seine
//  Übersetzung nie. Dass er die RICHTIGEN vier nennt, bleibt trotzdem
//  bewiesen und nicht behauptet: die Bank `qcm-los-pa1-personalakte.test.js`
//  vergleicht die Namen IM SATZ mit `notfallProfilNamen()` und fällt, sobald
//  ein Recht in `role_permissions` wandert, ohne dass der Satz nachzieht.
//  Genau diese Lücke war der Befund K09.19.
// ------------------------------------------------------------
export const NOTFALL_SICHT_TEXT =
  "Den Notfallkontakt sehen nur Administrator, Geschäftsführung, Verwaltung und Teamleiter — für den Ernstfall.";

/** Dieselbe Aussage im Einrichtungs-Assistenten, wo das Feld schon darüber
 *  steht und das Subjekt daher fehlen darf. */
export const NOTFALL_SICHT_TEXT_KURZ =
  "Sehen nur Administrator, Geschäftsführung, Verwaltung und Teamleiter — für den Ernstfall.";

/** Was auf dem Platz einer Spalte steht, die dieses Konto nicht ausfahren
 *  darf (K26.7e, ⚠ retrait): die Spalte bleibt, ihr Inhalt nicht. */
export const NOTFALL_EXPORT_GESPERRT = "— (kein Recht)";
