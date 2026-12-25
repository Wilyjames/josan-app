#!/usr/bin/env node
// =============================================================================
// scripts/rechte/zurueck-auf-27-10.mjs — K4-RECHTE-ZURUECK (30.10.2026)
// ENTSCHEID DES INHABERS (#43 6522735763, Korrektur 6522744937) :
// « alle Zugänge je Profil wie am 27.10.2026 (Ende des Tages) » — Rechte,
// Menüs (ansicht.*), Module je Profil (Sicht auf role_permissions), Sonderrechte
// (sonder.*), Lesen und Schreiben. NICHT der Ort der Daten (KV oder Tabellen).
// Ausdrückliche Ausnahme von « bestehende Rechte nie ändern » : NUR für diesen
// Datenlauf, den der Deploy mit eigenem OK des Inhabers ausführt. Im Code wird
// kein Recht an eine Rolle gebunden ; das Skript schreibt nur Zeilen.
//
// ZUGANGS-TABELLEN (die je Profil sagen, wer was darf, und ein Journal haben) :
//   role_permissions     (rolle, permission)            — Rechte, Menüs, Module, Sonder, Lesen, Schreiben
//   plan_spalten_rechte  (rolle, spalte, darf_schreiben) — Spalten des Wochenplans
//   rechte_katalog.standard — NUR die Spalte, NUR fuhrpark/notation/verwaltung.daten_lesen
//                        (K1 #43 6524187269 Punkt 2 ; Ziel STANDARD_27_10, kein Journal)
// Alles andere (Katalog, Kopplung Menü→Recht, Schreibmatrix, Teilrechte,
// Verlauf je Domäne, Daten, app_state/KV) bleibt UNBERÜHRT : das sind Wachen
// bzw. Mechanik, siehe docs/RECHTE-ZURUECK-27-10.md.
//
// WOHER DER STAND VOM 27.10. KOMMT (Quelle « journal », Standard) :
//   trg_99_audit schreibt JEDE Zeile, die in role_permissions / plan_spalten_rechte
//   eingefügt oder gelöscht wird (Migration oder Rechte-Schirm), in derselben
//   Transaktion nach event_log (typ '<tabelle>.insert|update|delete', payload =
//   die Zeile). Der Stand am Stichtag = heute, rückwärts um jedes Ereignis seit
//   dem Stichtag zurückgespielt. Das ist Prod selbst, nicht eine Nachbildung.
//   Gegenprobe : das Code-Delta aus den Migrationen (CODE_DELTA unten,
//   PGlite 0440fc7d9 gegen ad11ace5f). Nicht leer : Abbruch (Exit 2), es sei denn,
//   die Abweichung kommt nachweislich vom Schirm (event_log.akteur gesetzt).
// RECHTE, DIE ES AM STICHTAG NICHT GAB (keine Zeile im zurückgespielten Stand) : bleiben wie
//   heute und werden als « neu, nicht 27.10. » gezeigt (z. B. sonder.antrag_tausch,
//   sonder.papierkorb_lesen, schreiben.dossier, schreiben.stammdaten_import,
//   lohn.zuschlaege_bearbeiten). Sie zu leeren hieße, neue Wachen für alle zu
//   schließen ; das entscheidet der Inhaber getrennt (Doku, Abschnitt Wachen).
//
// INHABER-ENTSCHEIDE (QCM 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md auf
// origin/docs/inhaber-entscheide ; Koordinator #43 6527934779, 6527959803, 6527972049) —
// K1-RECHTE-27 :
//   C1.a b  : auch die Änderungen am Rechte-Schirm seit dem Stichtag gehen zurück (Journal, wie bisher).
//   C1.b b  : « retire » — die MA-Projektion (20261029180600/180700) fällt : SCHALTER « C1.b »
//             (app_state_eigen_spec ohne « ma », state:fuhrpark ohne Weißliste) ; chat:konv als NEUE
//             Migration 20261031127000. 20261029180800 (Dispo-Marke) bleibt : ihr Rückweg wäre ein
//             Entzug (fünf Schlüssel), den das QCM nicht nennt.
//             NICHT dazu : Bucket « nur eigene Dateien » (20261030360100), trg_15z (20261030260000).
//   C1.c b  : die Regel « Menü weg = Ansicht weg » fällt : SCHALTER « C1.c » (ansicht_rechte.folgt_menue).
//   C1.d.1 a: einsatzleiter|sonder.antrag_sonstige (Sonstige/Gespräch entscheiden wie am 27.10.).
//   C1.d.2 a: SCHALTER « C1.d.2 » — die E-Mail-Gruppe von app:stammdaten wieder mit mitarbeiter.write allein.
//   C1.d.3 a: kein Datenpunkt (Prüfpunkt in der Vorschau, siehe tankbelegOhneDateien).
//   C1.d.4 a: qualitaetsmanagement|schreiben.dossier.
//   C1.d.5 a: SCHALTER « C1.d.5 » — state:auditmappen wieder ohne Zeile der Schreibmatrix.
//   C1.e a  : rechte_katalog.standard der drei daten_lesen (wie bisher).
//   C1.f a  : die Plan-Spalten (plan_spalten_rechte) BLEIBEN wie heute — nichts zurück.
//   K05.22 b: teamleiter|schreiben.plan nie im Ziel (der Server prüft es, fix/cockpit-k4-k05-plan-schreiben).
// ERWARTUNG (Deploy 6527972049 ; Regel des Inhabers : ein Daten-Lauf stoppt, wenn die Zahlen abweichen,
//   in BEIDE Richtungen ; K1-PRÜFER-Q #43 6531020556 Befund 2 — K1-RECHTE-27b) : jede Zahl muss GENAU
//   stimmen (29 Code-Zeilen, 14 Zeilen ohne Code aus dem Journal, die Entscheide, der Standard und die
//   Schalter-Zeilen wie benannt). Zu viele ODER zu wenige : Exit 2, nichts geschrieben.
//   NACH DEM LAUF (--ja, --rollback) : der Stand muss genau das Ziel sein und genau so viele Zeilen
//   müssen sich geändert haben wie gezählt — sonst Exit 2 mit dem Rückweg (--rollback <id>).
//   Die zweite Vorschau nach dem Lauf : --nachher (dann ist überall 0 die Erwartung).
//
// Aufruf (Verbindung NUR beim Deploy ; im Repo keine Secrets) :
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> [--vorschau]
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> --ja --pruefsumme <aus der Vorschau> [--gross]
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> --rollback <sicherungs-id> --pruefsumme <x>
//     (die Prüfsumme druckt die Vorschau ; ohne passende Prüfsumme : Exit 2)
//   Optionen : --stichtag 2026-10-27T23:00:00Z (Standard = 28.10. 00:00 Berlin)
//              --behalten-ab 2026-10-29T23:00:00Z (Standard = 30.10. 00:00 Berlin : Schirm-Änderungen ab dann bleiben)
//              --json (Vorschau maschinenlesbar)
//              --nachher (zweite Vorschau nach dem Lauf : Erwartung 0 überall)
//              --erwartung journalSchirm=13,entscheide=2 (einzelne Zahlen der ERWARTUNG ersetzen ; nur nach
//                Meldung einer ABWEICHUNG und dem OK des Koordinators — sonst gilt ERWARTET genau ;
//                gedruckt als « ERWARTUNG ÜBERSCHRIEBEN: name standard → wert », Teil der Prüfsumme :
//                Vorschau und --ja mit derselben --erwartung, sonst Exit 2 ; ein fremder Name : Exit 1)
//   node scripts/rechte/zurueck-auf-27-10.mjs --delta-erzeugen   → PGlite aus git : CODE_DELTA/STANDARD_27_10 (stdout) + Bank-Fixture (Migrationsliste)
//
// --vorschau schreibt nichts. --ja : 1) Sicherung des heutigen Stands beider
// Tabellen, der drei Standards und der SCHALTER-Zeilen (K1-RECHTE-27) in public.sicherungen (art vor_wiederherstellung, welt 'zugaenge',
// quelle 'rechte-zurueck-27-10', inhalt = alle Zeilen ; KEINE sicherung_tabellen-
// Zeile, damit wiederherstellung_tabellen() sie nie für einen Daten-Restore
// nimmt), 2) Stand vom Stichtag herstellen, alles in EINER Transaktion, mit
// Prüfsumme gegen die Vorschau (hat sich etwas geändert : Abbruch, nichts
// geschrieben). Idempotent : ist nichts zu tun, schreibt --ja nichts.
// --rollback <id> : Stand aus der Sicherung zurück (vorher wieder eine Sicherung).
// Exit : 0 ok · 1 Aufruf/Verbindung · 2 Abbruch (Prüfsumme, Größe ohne --gross, Zahlen weichen ab —
//        vorher oder nach dem Lauf ; nach dem Lauf mit dem Rückweg --rollback <id>).
// =============================================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
export const STICHTAG = "2026-10-27T23:00:00Z";       // 28.10.2026 00:00 Europe/Berlin (MEZ)
export const ZIEL_COMMIT = "0440fc7d9";               // letzter Mainline-Commit vor 28.10. 00:00 MEZ
export const HEUTE_COMMIT = "b0df45d7a";              // r363.4 Zugkopf (Prod-Ziel des Deploys)
export const QUELLE = "rechte-zurueck-27-10";
// Koordinator (Deploy #43 6529470853, 30.10.) : was am 30.10. (ab 00:00 Berlin) in der App am Rechte-Schirm
// gesetzt oder entzogen wurde, ist neuerer Wille des Inhabers bzw. der Admins — es BLEIBT (eigene Gruppe
// « heute in der App gesetzt, bleibt »). Ausnahme nur ein QCM-Retrait genau dieser Zeile (K05.22), markiert.
export const BEHALTEN_AB = "2026-10-29T23:00:00Z";
export const GROSS = 150;
// K1 (#43 6524187269, Punkt 2) : der Katalog-STANDARD dieser drei Rechte wurde
// mit dem Rückschnitt (20261029180500) gesetzt ; zurück auf den 27.10., sonst
// gilt der gekürzte Standard weiter. Nur die Spalte `standard`, nur diese Zeilen.
export const STANDARD_RECHTE = ["fuhrpark.daten_lesen", "notation.daten_lesen", "verwaltung.daten_lesen"];                              // mehr Zeilen als das : nur mit --gross

export const DROLE = { administrator: "master", geschaeftsfuehrung: "chefin", materialwirtschaft: "material",
  ln_manager: "lnb", qualitaetsmanagement: "qm" };
export const art = (p) => p.startsWith("ansicht.") ? "Menü/Modul" : p.startsWith("sonder.") ? "Sonderrecht"
  : (p.startsWith("schreiben.") || /\.(write|bearbeiten|setzen|pflegen)$|_bearbeiten$|_pflegen$/.test(p)) ? "Schreiben" : "Lesen/sonstige";

const rpKey = (r) => `${r.rolle}|${r.permission}`;
const psrKey = (r) => `${r.rolle}|${r.spalte}`;
const sortiert = (a) => [...a].sort();

// Code-Delta der Migrationen 0440fc7d9 → b0df45d7a (PGlite, Seed früh ; erzeugt mit
// --delta-erzeugen). NUR Gegenprobe und Katalog-Standard — nie die Quelle des Ziels.
export const CODE_DELTA = Object.freeze({
  zurueck: ["einsatzplaner|abschluss.summen_lesen","einsatzplaner|anschlaege.select","einsatzplaner|anschlaege.write","einsatzplaner|antraege.daten_lesen","einsatzplaner|baustellen.write","einsatzplaner|chat.archiv.select","einsatzplaner|dateien.write","einsatzplaner|dispo.kollegen_lesen","einsatzplaner|distanz.write","einsatzplaner|durchfuehrung.select","einsatzplaner|durchfuehrung.write","einsatzplaner|einsatzsteuerung.select","einsatzplaner|erinnerungen.select","einsatzplaner|finanzen.daten_lesen","einsatzplaner|fuhrpark.daten_lesen","einsatzplaner|interne_post.write","einsatzplaner|kraftstoff.daten_lesen","einsatzplaner|material.planen","einsatzplaner|material.select","einsatzplaner|mitarbeiter.select","einsatzplaner|mitteilungen.select","einsatzplaner|mitteilungen.write","einsatzplaner|nachweise.select","einsatzplaner|notation.daten_lesen","einsatzplaner|plan.anlegen","einsatzplaner|plan.select","einsatzplaner|plan.write","einsatzplaner|presence.select","einsatzplaner|projekte.daten_lesen","einsatzplaner|stammdaten.adressen_lesen","einsatzplaner|unterkunft.daten_lesen","einsatzplaner|verlauf.alle_lesen","einsatzplaner|verwaltung.daten_lesen","einsatzplaner|verwaltung.write","einsatzplaner|whatsapp.erfassen","einsatzplaner|whatsapp.select","einsatzplaner|zeitbefund.select","fahrgemeinschaft|notation.daten_lesen","fahrgemeinschaft|verwaltung.daten_lesen","fuhrpark|notation.daten_lesen","fuhrpark|verwaltung.daten_lesen","kraftstoff|notation.daten_lesen","kraftstoff|verwaltung.daten_lesen","ln_manager|fuhrpark.daten_lesen","ln_manager|notation.daten_lesen","ln_manager|verwaltung.daten_lesen","lohn|fuhrpark.daten_lesen","lohn|notation.daten_lesen","materialwirtschaft|fuhrpark.daten_lesen","materialwirtschaft|notation.daten_lesen","materialwirtschaft|verwaltung.daten_lesen","projektmanager|fuhrpark.daten_lesen","projektmanager|notation.daten_lesen","projektmanager|verwaltung.daten_lesen","statistiker|fuhrpark.daten_lesen","statistiker|notation.daten_lesen","statistiker|verwaltung.daten_lesen","teamleiter|fuhrpark.daten_lesen","unterkunft|fuhrpark.daten_lesen","unterkunft|notation.daten_lesen","unterkunft|verwaltung.daten_lesen","verwaltung|notation.daten_lesen"],
  faellt: ["administrator|baustellen.adresse_bearbeiten","administrator|lohn.saetze_pflegen","administrator|lohn.zuschlaege_bearbeiten","administrator|schreiben.dossier","administrator|schreiben.erloes_zuordnung","administrator|schreiben.stammdaten_import","administrator|schreiben.urlaubkonto","administrator|sonder.antrag_tausch","administrator|sonder.baustelle_ueberall_loeschen","administrator|sonder.kontrolle_vorbereiten","administrator|sonder.lohnsperren_baustelle","administrator|sonder.papierkorb_lesen","administrator|sonder.pruefung_aufheben","einsatzleiter|ansicht.todosall","einsatzleiter|baustellen.adresse_bearbeiten","einsatzleiter|schreiben.dossier","einsatzleiter|sonder.antrag_tausch","einsatzleiter|sonder.kontrolle_vorbereiten","einsatzleiter|sonder.lohnsperren_baustelle","einsatzleiter|todos.alle_lesen","einsatzleiter|todos.zuweisen","fahrgemeinschaft|schreiben.dossier","fuhrpark|schreiben.dossier","geschaeftsfuehrung|baustellen.adresse_bearbeiten","geschaeftsfuehrung|lohn.saetze_pflegen","geschaeftsfuehrung|lohn.zuschlaege_bearbeiten","geschaeftsfuehrung|schreiben.dossier","geschaeftsfuehrung|schreiben.erloes_zuordnung","geschaeftsfuehrung|schreiben.stammdaten_import","geschaeftsfuehrung|schreiben.urlaubkonto","geschaeftsfuehrung|sonder.antrag_tausch","geschaeftsfuehrung|sonder.baustelle_ueberall_loeschen","geschaeftsfuehrung|sonder.lohnsperren_baustelle","kraftstoff|schreiben.dossier","ln_manager|schreiben.dossier","ln_manager|schreiben.erloes_zuordnung","lohn|ansicht.urlaubverw","lohn|lohn.saetze_pflegen","lohn|lohn.zuschlaege_bearbeiten","lohn|schreiben.dossier","lohn|schreiben.urlaubkonto","materialwirtschaft|schreiben.dossier","projektmanager|schreiben.dossier","projektmanager|sonder.kontrolle_vorbereiten","qualitaetsmanagement|sonder.kontrolle_vorbereiten","qualitaetsmanagement|sonder.lohnsperren_baustelle","statistiker|schreiben.dossier","statistiker|schreiben.erloes_zuordnung","teamleiter|baustellen.adresse_bearbeiten","teamleiter|schreiben.dossier","teamleiter|schreiben.stammdaten_import","teamleiter|sonder.antrag_tausch","teamleiter|sonder.pruefung_aufheben","unterkunft|baustellen.adresse_bearbeiten","unterkunft|schreiben.dossier","verwaltung|baustellen.adresse_bearbeiten","verwaltung|schreiben.dossier","verwaltung|schreiben.urlaubkonto","verwaltung|sonder.antrag_urlaub","verwaltung|sonder.papierkorb_lesen"],
});
export const STANDARD_27_10 = Object.freeze({"notation.daten_lesen":[],"fuhrpark.daten_lesen":[],"verwaltung.daten_lesen":[]});

// ---------------------------------------------------------------------------
// K1-RECHTE-27 : die Entscheide des Inhabers (QCM 30.10.2026). Je Zeile von
// role_permissions : soll = true (kommt dazu), false (nie im Ziel). Es sind
// Datenzeilen dieses Laufs, KEIN Code bindet ein Recht an eine Rolle.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// K4-RECHTE-ZURUECK-2 : die 16 Rechte-Migrationen, die der Zug seit ad11ace5f
// mitbringt (ad11ace5f..b0df45d7a). Sie sind Entscheide des Inhabers NACH dem
// Stichtag — der Rückweg dreht sie NICHT still zurück (Rechte-Regel #20
// 6491613069 : ein bestehendes Recht ändert sich nur durch einen QCM-Entscheid).
// Beide Gruppen stehen als Datenzeilen in ENTSCHEIDE ; `schonSo` heißt : heute
// ist der Stand schon so, der Eintrag hält ihn nur fest und zählt darum nicht
// in ERWARTET.entscheide.
// ---------------------------------------------------------------------------
// K05.4b (20261031123700_k05_4b_einsatzplaner_standard_weg) : « delete from
// role_permissions where rolle = 'einsatzplaner' » — alle Zeilen weg, und im
// Kopf der Migration ausdrücklich « Ne pas le re-semer : les droits par défaut
// viennent du catalogue (rechte_katalog.standard) ». Am 27.10. hatte die Rolle
// 37 Zeilen (34 davon noch auf ad11ace5f, 3 hatte 20261029180500 schon
// genommen). Das Journal würde alle 37 zurückstellen ; der Rückweg darf sie
// nicht wieder vergeben. Darum je Zeile ein Retrait.
const K05_4B_EINSATZPLANER = Object.freeze(["abschluss.summen_lesen", "anschlaege.select", "anschlaege.write", "antraege.daten_lesen", "baustellen.write", "chat.archiv.select", "dateien.write", "dispo.kollegen_lesen", "distanz.write", "durchfuehrung.select", "durchfuehrung.write", "einsatzsteuerung.select", "erinnerungen.select", "finanzen.daten_lesen", "fuhrpark.daten_lesen", "interne_post.write", "kraftstoff.daten_lesen", "material.planen", "material.select", "mitarbeiter.select", "mitteilungen.select", "mitteilungen.write", "nachweise.select", "notation.daten_lesen", "plan.anlegen", "plan.select", "plan.write", "presence.select", "projekte.daten_lesen", "stammdaten.adressen_lesen", "unterkunft.daten_lesen", "verlauf.alle_lesen", "verwaltung.daten_lesen", "verwaltung.write", "whatsapp.erfassen", "whatsapp.select", "zeitbefund.select"]);
// QCM R1 (20261031150000_qcm_r1_rechte, FEHLER 69 : « R1 geht vor », #43
// 6538582210) : diese Zeilen liegen auf Rechten, die es am 27.10. schon gab —
// der Rückweg würde sie entziehen. R1 geht vor, sie bleiben.
// (lohn|verwaltung.daten_lesen braucht keinen Eintrag : R1 gibt genau das
//  zurück, was 20261029180500 genommen hatte, Ziel und HEUTE sind gleich.)
const QCM_R1_ZEILEN = Object.freeze([["einsatzleiter", "ansicht.todosall"], ["einsatzleiter", "todos.alle_lesen"], ["einsatzleiter", "todos.zuweisen"], ["lohn", "ansicht.urlaubverw"], ["verwaltung", "sonder.antrag_urlaub"]]);

// G40 (Proprietaire 09.11.2026, 20261109110000_g40_einsatzleitung_ohne_lohn) : « l'Einsatzleitung
// ne voit en aucun cas les salaires » — remplace Q23 du 02.09. Décision du propriétaire APRÈS le
// Stichtag, comme K05.4b : le Rückweg ne rend pas ces quatre droits à l'EL. Je Zeile ein Retrait.
export const G40_EL_OHNE_LOHN = Object.freeze(["lohn.select", "lohn.saetze_lesen", "sonder.plan_lohnschaetzung", "ansicht.lohnauto"]);

export const ENTSCHEIDE = Object.freeze([
  { id: "C1.d.1", rolle: "einsatzleiter", permission: "sonder.antrag_sonstige", soll: true,
    grund: "Einsatzleitung entscheidet « Sonstige » und « Gespräch » wieder (kannBearbeiten fragt sonder.antrag_sonstige seit 46c055692 ; vorher zustaendigFuer)" },
  { id: "C1.d.4", rolle: "qualitaetsmanagement", permission: "schreiben.dossier", soll: true,
    grund: "QM schreibt state:dossiers wieder (Schreibmatrix seit 520318def / 20261030280000)" },
  { id: "K05.22", rolle: "teamleiter", permission: "schreiben.plan", soll: false,
    grund: "Retrait : der Teamleiter schreibt den Plan auf dem Server nicht (Tür plan.write UND schreiben.plan, 20261031110400)" },
  ...K05_4B_EINSATZPLANER.map((permission) => ({ id: "K05.4b", rolle: "einsatzplaner", permission, soll: false, schonSo: true,
    grund: "Retrait : K05.4b hat dem Einsatzplaner alle Zeilen genommen (20261031123700, « Ne pas le re-semer ») — der Rückweg vergibt sie nicht wieder" })),
  ...QCM_R1_ZEILEN.map(([rolle, permission]) => ({ id: "QCM.R1", rolle, permission, soll: true, schonSo: true,
    grund: "R1 geht vor (FEHLER 69, #43 6538582210) : 20261031150000 hat diese Zeile nach dem Stichtag gesetzt — sie bleibt" })),
  ...G40_EL_OHNE_LOHN.map((permission) => ({ id: "G40", rolle: "einsatzleiter", permission, soll: false, schonSo: true,
    grund: "Retrait : G40 (Proprietaire 09.11.2026, 20261109110000) — die Einsatzleitung sieht keine Löhne ; der Rückweg vergibt sie nicht wieder" })),
  // G1 (Proprietaire 09.11.2026, 20261109110500) : « Lohn/Büro importe le Rechnungsausgang chaque mois » — après le Stichtag ; elle reste.
  { id: "G1", rolle: "lohn", permission: "rechnung.register.import", soll: true, schonSo: true,
    grund: "G1 (Proprietaire 09.11.2026, 20261109110500) : Lohn importiert den Rechnungsausgang jeden Monat — die Zeile bleibt" },
  // N30 (DECISIONS-1111 n° 30, 11.11.2026, 20261111308000) : la Geschäftsführung pflegt les Führerscheine — après le Stichtag ; elle reste.
  { id: "N30", rolle: "geschaeftsfuehrung", permission: "sonder.fuehrerschein_pflegen", soll: true, schonSo: true,
    grund: "N30 (DECISIONS-1111 n° 30, 11.11.2026, 20261111308000) : die Geschäftsführung pflegt Führerscheine — die Zeile bleibt" },
  // HOTFIX-FLOTTE (ordre du propriétaire 11.11 12:05Z, HOTFIX-FLOTTE §C ; spec bus 20261111T120902Z-M2-A-f520 §C, 20261111400500, posée au 31g) : le planificateur
  // (qui écrit le plan) coche « mit Auto » — après le Stichtag ; elles restent. administrator l'a déjà au Stichtag dans ce monde.
  ...["einsatzleiter", "geschaeftsfuehrung"].map((rolle) => ({ id: "HF-AUTO", rolle, permission: "sonder.plan_mit_auto", soll: true, schonSo: true,
    grund: "HOTFIX-FLOTTE (ordre du propriétaire 11.11 12:05Z, §C, 20261111400500) : wer den Plan schreibt, setzt « mit Auto » — die Zeile bleibt" })),
  // LNB-PROJEKTE (Proprietaire 04.12.2026, « oui c est neccessaire », DECISIONS-PROPRIETAIRE.md ; 20261204400000) : le LN-Management VOIT Projekte
  // (pour atteindre LN-Versand) — après le Stichtag ; elle reste. projekte.select (son couplage) existait déjà au Stichtag (20260912220000).
  { id: "LNB-PJ", rolle: "ln_manager", permission: "ansicht.projekte", soll: true, schonSo: true,
    grund: "LNB-PROJEKTE (Proprietaire 04.12.2026, 20261204400000) : das LN-Management sieht Projekte (für LN-Versand), nur lesend — die Zeile bleibt" },
]);

// Die Zahlen, die GENAU stimmen müssen (Deploy 6527972049 : « 29 Zeilen plus die 14 aus dem Journal » ;
// Inhaber : anhalten bei jeder Abweichung, zu viele wie zu wenige — K1-RECHTE-27b).
// K4-RECHTE-ZURUECK-2 : auf dem Zugkopf b0df45d7a sind es 25 Code-Zeilen statt 29 —
//   · 37 Zeilen gehen an K05.4b (Retrait, s. oben), darunter die 3 einsatzplaner|*.daten_lesen,
//     die vorher mitgezählt haben ;
//   · lohn|verwaltung.daten_lesen zählt nicht mehr : QCM R1 (20261031150000) gibt sie heute
//     schon zurück, Ziel und HEUTE sind gleich (FEHLER 69, « R1 geht vor »).
// `entscheide` zählt nur die Einträge, die etwas ändern — die schonSo-Einträge halten nur
// den heutigen Stand fest (Deploy: die Zahl 25 gehört in die Bedingung 6533606814).
export const ERWARTET = Object.freeze({ journalCode: 25, journalSchirm: 14, entscheide: ENTSCHEIDE.filter((e) => !e.schonSo).length, standard: STANDARD_RECHTE.length,
  schalter: Object.freeze({ "C1.c": 19, "C1.b": 13, "C1.d.2": 1, "C1.d.5": 1 }) });
// Die zweite Vorschau nach dem Lauf (--nachher) : nichts mehr zu tun, überall 0.
export const NACHHER = Object.freeze({ journalCode: 0, journalSchirm: 0, entscheide: 0, standard: 0,
  schalter: Object.freeze(Object.fromEntries(Object.keys(ERWARTET.schalter).map((k) => [k, 0]))) });
/** --erwartung « journalSchirm=13,C1.c=19 » : einzelne Zahlen ersetzen ; ein unbekannter Name oder keine ganze Zahl : Exit 1.
 *  K1-RECHTE-27c (K1-PRÜFER-Q #43 6532098963, Auflagen 1–2) : nur EIGENE Namen der Grundlage (Object.hasOwn — kein
 *  constructor, toString … aus Object.prototype) ; jede gesetzte Zahl steht in `ueberschrieben` (nicht aufzählbar,
 *  die Form der Erwartung bleibt) : { name, standard, wert } — gedruckt als « ERWARTUNG ÜBERSCHRIEBEN: », in der Prüfsumme. */
export function erwartungLesen(text, basis = ERWARTET) {
  const e = { ...basis, schalter: { ...basis.schalter } };
  const ueberschrieben = [];
  for (const teil of String(text || "").split(",").map((x) => x.trim()).filter(Boolean)) {
    const m = /^([A-Za-z0-9.]+)=(\d+)$/.exec(teil);
    if (!m) throw Object.assign(new Error(`--erwartung : « ${teil} » ist nicht Name=Zahl`), { exit: 1 });
    if (Object.hasOwn(basis.schalter, m[1])) { ueberschrieben.push({ name: m[1], standard: basis.schalter[m[1]], wert: Number(m[2]) }); e.schalter[m[1]] = Number(m[2]); }
    else if (m[1] !== "schalter" && Object.hasOwn(basis, m[1]) && typeof basis[m[1]] === "number") { ueberschrieben.push({ name: m[1], standard: basis[m[1]], wert: Number(m[2]) }); e[m[1]] = Number(m[2]); }
    else throw Object.assign(new Error(`--erwartung : « ${m[1]} » gibt es nicht (${[...Object.keys(e).filter((k) => k !== "schalter"), ...Object.keys(e.schalter)].join(", ")})`), { exit: 1 });
  }
  return Object.defineProperty(e, "ueberschrieben", { value: ueberschrieben, enumerable: false });
}

// Stabile Form (Schlüssel sortiert) : jsonb ordnet die Schlüssel selbst, JS nicht.
export const stabil = (v) => Array.isArray(v) ? `[${v.map(stabil).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + stabil(v[k])).join(",")}}` : JSON.stringify(v === undefined ? null : v);
const gleich = (a, b) => stabil(a) === stabil(b);

// 20261029180600 §6 : die Weißliste der fremden Fahrzeuge (MA-Projektion « fuhrpark »).
export const WEISSLISTE_FZ = Object.freeze(["id", "kennzeichen", "name", "typ", "verbrauch", "tuevBis", "status", "adac", "adacNummer", "adacBis", "sitze", "deletedAt", "createdAt"]);
const fzWie2710 = (t) => { const rest = { ...t }; delete rest.fremd; delete rest.fremd_felder; return { ...rest, fremd: "voll", fremd_ohne: ["mitarbeiterId"] }; };

export const KV_DROITS = Object.freeze(["state:unterkunft", "state:hinweise",
  // KV-DROITS A10 (20261108100300) : idem, six clés de plus — la fin du balayage KV, pas une projection C1.b.
  "state:chatindex", "state:fileindex", "state:notifstatus", "state:nichtkonformitaeten", "state:dokumentregister", "state:dokumentregister_zeiger"]);
// ln-l123 L-2 (20261107192600) : Kanal SAKRA, LN-Klärung, LN-Anfragen — une part MA posée après le Stichtag, pas une projection C1.b.
export const LN_L123 = Object.freeze(["state:sakrakanal", "state:lnklaerung", "state:lnanfragen"]);
// notation-brett (20261107132600) : Schwarzes Brett, Anschläge et leurs lectures — une part MA posée après le Stichtag, pas une projection C1.b.
export const NOTATION_BRETT = Object.freeze(["state:anschlaege", "state:anschlag_lesungen"]);
// doku-mineurs D-3 (20261107115200) : l'archive de la Dokumentation sans les entrées avec montants — une part MA posée après le Stichtag, pas une projection C1.b.
export const DOKU_MINEURS = Object.freeze(["state:dokumentationen"]);
// lot L (20261111111300) : le Mitarbeiter lit le statut du mois clos, sans le schnappschuss (minutes payées des collègues) — une part MA posée après le Stichtag, pas une projection C1.b.
export const LOT_L_1111 = Object.freeze(["state:monatsabschluss"]);
// M1.ba-01 (20261112418420, 12.11) : Unterkunft — le MA lit ses signalements (clé neuve, née après le Stichtag) — une part MA posée après le Stichtag, pas une projection C1.b.
export const UK_PROBLEME_1112 = Object.freeze(["state:unterkunft_probleme"]);
// T45.3 P60 (b) (20261119100100, 19.11) : le MA lit SES Bürotage confirmés, date seulement (W1I.3) — une part MA posée après le Stichtag, pas une projection C1.b.
export const P60B_BUERO_1119 = Object.freeze(["state:buero"]);
export const DROITS_FUITES_B1 = Object.freeze(["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"]);
/** C1.b : die Teil-Spec eines Schlüssels ohne die MA-Projektion — genau die ROLLBACK-Köpfe von
 *  20261029180600/180700 (« spec - 'ma' », leere Zeile weg) und die Weißliste von state:fuhrpark zurück. */
export function specOhneMa(k, v) {
  // 03.11.2026 (20261103160000, Audit : der MA las fremde Tankbeleg-Zuordnungen) : die MA-Teil-Spec von
  // state:tankbelegzuordnung ist KEINE der Projektionen 20261029180600/180700, die C1.b zurücknimmt — sie bleibt.
  if (k === "state:tankbelegzuordnung") return v;
  // 06.11.2026 (KV-DROITS, 20261108100000, décision 20261103180000) : la part MA de ces deux clés ferme
  // une lecture entière des séjours et des Hinweise d'autrui — pas une projection 20261029180600/180700.
  if (KV_DROITS.includes(k)) return v;
  if (LN_L123.includes(k)) return v;   // t24 : idem pour ln-l123 (sinon C1.b compte 16 > 13)
  if (NOTATION_BRETT.includes(k)) return v;   // t24 : idem pour notation-brett (sinon C1.b compte 15 > 13)
  if (DOKU_MINEURS.includes(k)) return v;   // t25 : idem pour doku-mineurs D-3 (sinon C1.b compte 14 > 13)
  if (LOT_L_1111.includes(k)) return v;   // lot L : idem pour state:monatsabschluss (sinon C1.b compte 14 > 13)
  if (UK_PROBLEME_1112.includes(k)) return v;   // M1.ba-01 12.11 : idem pour state:unterkunft_probleme (sinon C1.b compte 14 > 13)
  if (P60B_BUERO_1119.includes(k)) return v;   // T45.3 19.11 : idem pour state:buero (sinon C1.b compte 14 > 13)
  // 06.11.2026 (DROITS-FUITES B1, 20261106120000, décision du propriétaire) : la part MA de ces sept clés
  // ferme une fuite mesurée en prod (le MA lisait les blobs entiers de ses collègues) — pas une projection
  // 20261029180600/180700 : C1.b ne la reprend pas.
  if (DROITS_FUITES_B1.includes(k)) return v;
  const s0 = v && v.spec;
  if (!s0 || typeof s0 !== "object" || Array.isArray(s0)) return v;
  const s = { ...s0 };
  delete s.ma;
  if (k === "state:fuhrpark" && Array.isArray(s.teile))
    s.teile = s.teile.map((t) => t && t.feld === "fahrzeuge" && t.fremd === "felder" && !("fremd_ohne" in t) && gleich(t.fremd_felder, WEISSLISTE_FZ) ? fzWie2710(t) : t);
  if (!Object.keys(s).length) return null;
  return gleich(s, s0) ? v : { spec: s, notiz: v.notiz == null ? null : v.notiz };
}

const zerlege = (k) => { const i = k.indexOf("|"); return [k.slice(0, i), k.slice(i + 1)]; };
const textArr = (a) => `array[${a.map((x) => lit(x)).join(", ")}]::text[]`;
const jlit = (v) => `${lit(JSON.stringify(v))}::jsonb`;

// SCHALTER : Zeilen außerhalb von role_permissions, die die Entscheide zurückstellen. Jede : `lesen`
// (nur SELECT, Zeilen { k, v }), `ziel(v, k)` (null = Zeile weg), `sql(k, v)` (setzen bzw. löschen).
// nurAendern : der Schalter legt keine Zeile an und löscht keine (Rollback : nur die gesicherten Schlüssel).
export const SCHALTER = Object.freeze([
  { id: "C1.c", tabelle: "ansicht_rechte", nurAendern: true,
    was: "Regel « Menü weg = Ansicht weg » aus : folgt_menue → false (trg_50_menue_weg nimmt kein Recht mehr mit)",
    lesen: "select ansicht || '|' || permission as k, to_jsonb(folgt_menue) as v from public.ansicht_rechte",
    ziel: (v) => (v === true ? false : v),
    sql: (k, v) => { const [a, p] = zerlege(k); return `update public.ansicht_rechte set folgt_menue = ${v ? "true" : "false"} where ansicht = ${lit(a)} and permission = ${lit(p)};`; } },
  { id: "C1.b", tabelle: "app_state_eigen_spec",
    was: "MA-Projektion aus : Teil-Spec « ma » weg (leere Zeile weg), state:fuhrpark ohne Weißliste der fremden Fahrzeuge",
    lesen: "select grundschluessel as k, jsonb_build_object('spec', spec, 'notiz', notiz) as v from public.app_state_eigen_spec",
    ziel: (v, k) => specOhneMa(k, v),
    sql: (k, v) => v === null ? `delete from public.app_state_eigen_spec where grundschluessel = ${lit(k)};`
      : `insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values (${lit(k)}, ${jlit(v.spec)}, ${v.notiz == null ? "null" : lit(v.notiz)})
  on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;` },
  { id: "C1.d.2", tabelle: "app_state_feldgruppe", nurAendern: true,
    was: "E-Mail einer MA-Karte wieder mit mitarbeiter.write allein (Rückweg von 20261029181000)",
    lesen: "select grundschluessel || '|' || gruppe as k, to_jsonb(rechte) as v from public.app_state_feldgruppe where grundschluessel = 'app:stammdaten' and gruppe = 'email'",
    ziel: (v) => (gleich(v, ["mitarbeiter.write&schreiben.verwaltung"]) ? ["mitarbeiter.write"] : v),
    sql: (k, v) => { const [g, gr] = zerlege(k); return `update public.app_state_feldgruppe set rechte = ${textArr(v || [])} where grundschluessel = ${lit(g)} and gruppe = ${lit(gr)};`; } },
  { id: "C1.d.5", tabelle: "app_state_schreibmatrix",
    was: "state:auditmappen wieder ohne Zeile der Schreibmatrix (Rückweg von 20261030030100)",
    lesen: "select grundschluessel || '|' || bereich as k, 'true'::jsonb as v from public.app_state_schreibmatrix where grundschluessel = 'state:auditmappen'",
    ziel: (v, k) => (k === "state:auditmappen|audit_mappe" ? null : v),
    sql: (k, v) => { const [g, b] = zerlege(k); return v === null ? `delete from public.app_state_schreibmatrix where grundschluessel = ${lit(g)} and bereich = ${lit(b)};`
      : `insert into public.app_state_schreibmatrix (grundschluessel, bereich) values (${lit(g)}, ${lit(b)}) on conflict do nothing;`; } },
]);
const mitV = (rows) => rows.map((r) => ({ k: r.k, v: typeof r.v === "string" ? JSON.parse(r.v) : r.v }));

/** Ziel je Schalter : im Lauf aus `ziel`, im Rollback aus der Sicherung. */
export function schalterZiele(ist, gesichert = null) {
  const z = {};
  for (const s of SCHALTER) {
    const heute = ist[s.id] || [];
    if (gesichert) {
      const g = new Map((gesichert[s.id] || []).map((r) => [r.k, r.v]));
      z[s.id] = [...(gesichert[s.id] || []).map((r) => ({ k: r.k, v: r.v })),
        ...heute.filter((r) => !g.has(r.k)).map((r) => ({ k: r.k, v: s.nurAendern ? r.v : null }))];
    } else z[s.id] = heute.map((r) => ({ k: r.k, v: s.ziel(r.v, r.k) }));
  }
  return z;
}
export function schalterDiff(ist, ziel) {
  const d = {};
  for (const s of SCHALTER) {
    const h = new Map((ist[s.id] || []).map((r) => [r.k, r.v]));
    d[s.id] = (ziel[s.id] || []).filter((r) => (h.has(r.k) ? !gleich(h.get(r.k), r.v) : r.v !== null))
      .map((r) => ({ k: r.k, heute: h.has(r.k) ? h.get(r.k) : null, ziel: r.v }));
  }
  return d;
}

/** Die Entscheide auf das Ziel (role_permissions) ; nur was sich ändert, steht in `liste`. */
export function entscheideAnwenden(zielRp) {
  const m = new Map(zielRp.map((r) => [rpKey(r), r])), liste = [];
  for (const e of ENTSCHEIDE) {
    const k = `${e.rolle}|${e.permission}`;
    if (e.soll && !m.has(k)) { m.set(k, { rolle: e.rolle, permission: e.permission }); liste.push({ id: e.id, k, soll: true }); }
    if (!e.soll && m.has(k)) { m.delete(k); liste.push({ id: e.id, k, soll: false }); }
  }
  return { rp: [...m.values()], liste };
}

/** C1.d.3 (Prüfpunkt, keine Datenzeile) : der Knopf « Tankbeleg zuordnen » fragt
 *  schreiben.tankbeleg_zuordnung UND schreiben.dateien (46c055692). Am 27.10. hatten ihn
 *  master, chefin, kraftstoff ; im Standard und in Prod (85caef48e) hat jeder Inhaber
 *  von tankbeleg_zuordnung auch dateien. Wem es im Ziel fehlt, nennt die Vorschau. */
export const tankbelegOhneDateien = (rp) => { const s = new Set(rp.map(rpKey));
  return sortiert(rp.filter((r) => r.permission === "schreiben.tankbeleg_zuordnung" && !s.has(`${r.rolle}|schreiben.dateien`)).map((r) => r.rolle)); };

/** Erwartung (Deploy 6527972049, Inhaber) : jede Zahl, die von der benannten abweicht — zu viele ODER zu wenige —, hält den Lauf an. */
export const abweichung = (was, n, soll) => (n === soll ? null : `${was} ${n} ${n < soll ? "<" : ">"} ${soll} (${n < soll ? "zu wenige" : "zu viele"})`);
export function erwartungPruefen(diffJ, diff, erwartet = ERWARTET) {
  const zc = new Set(CODE_DELTA.zurueck);
  const code = diffJ.zurueck.filter((k) => zc.has(k)).length;
  const ohneCode = diffJ.zurueck.length + diffJ.faellt.length - code;
  const schalter = Object.fromEntries(SCHALTER.map((s) => [s.id, (diff.schalter[s.id] || []).length]));
  const abw = [abweichung("Journal, Code-Zeilen", code, erwartet.journalCode),
    abweichung("Journal, Zeilen ohne Code (Schirm)", ohneCode, erwartet.journalSchirm),
    abweichung("Entscheide", diff.entscheide.length, erwartet.entscheide),
    abweichung("Katalog-Standard", diff.std.length, erwartet.standard),
    ...SCHALTER.map((s) => abweichung(`Schalter ${s.id}`, schalter[s.id], erwartet.schalter[s.id]))].filter(Boolean);
  return { code, ohneCode, entscheide: diff.entscheide.length, standard: diff.std.length, schalter, soll: erwartet, abweichungen: abw, ueberschrieben: erwartet.ueberschrieben || [] };
}

/** Nach dem Lauf (K1-RECHTE-27b) : der Stand ist genau das Ziel, und es haben sich genau so viele Zeilen
 *  geändert wie die Vorschau gezählt hat — nicht mehr, nicht weniger. Gibt die Abweichungen zurück. */
export async function nachDemLaufPruefen(db, vorher, ziel, diff) {
  const rp = await db.lesen(SQL_IST_RP), psr = await db.lesen(SQL_IST_PSR), std = await db.lesen(SQL_IST_STD);
  const sch = {};
  for (const s of SCHALTER) sch[s.id] = mitV(await db.lesen(s.lesen));
  // eine Schalter-Zeile, die es nachher nicht mehr gibt, zählt als « Zeile weg » (v = null)
  const mitWeg = (vor, nach) => Object.fromEntries(SCHALTER.map((s) => { const n = new Set((nach[s.id] || []).map((r) => r.k));
    return [s.id, [...(nach[s.id] || []), ...(vor[s.id] || []).filter((r) => !n.has(r.k)).map((r) => ({ k: r.k, v: null }))]]; }));
  const geaendert = unterschied(vorher.rp, rp, vorher.psr, psr, [], vorher.std, std), geaendertS = schalterDiff(vorher.schalter, mitWeg(vorher.schalter, sch));
  const offen = unterschied(rp, ziel.rp, psr, ziel.psr, [], std, ziel.std), offenS = schalterDiff(sch, ziel.schalter);
  const nOffen = offen.anzahl + Object.values(offenS).reduce((n, l) => n + l.length, 0);
  return [abweichung("role_permissions geändert", geaendert.zurueck.length + geaendert.faellt.length, diff.zurueck.length + diff.faellt.length),
    abweichung("plan_spalten_rechte geändert", geaendert.psr.length, diff.psr.length),
    abweichung("Katalog-Standard geändert", geaendert.std.length, diff.std.length),
    ...SCHALTER.map((s) => abweichung(`Schalter ${s.id} geändert`, geaendertS[s.id].length, (diff.schalter[s.id] || []).length)),
    nOffen ? `vom Ziel fehlen noch ${nOffen} Zeile(n)` : null].filter(Boolean);
}

// ---------------------------------------------------------------------------
// Prüfsumme wie in SQL : md5 der sortierten Zeilen.
// ---------------------------------------------------------------------------
export const SQL_HASH_RP = "select md5(coalesce(string_agg(rolle::text || '|' || permission, ',' order by (rolle::text || '|' || permission) collate \"C\"), '')) as h from public.role_permissions";
export const SQL_HASH_PSR = "select md5(coalesce(string_agg(rolle::text || '|' || spalte || '|' || darf_schreiben::text, ',' order by (rolle::text || '|' || spalte) collate \"C\"), '')) as h from public.plan_spalten_rechte";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const cSort = (a, b) => (Buffer.compare(Buffer.from(a), Buffer.from(b)));
export const hashRp = (rows) => md5(rows.map(rpKey).sort(cSort).join(","));
export const hashPsr = (rows) => md5(rows.map((r) => [psrKey(r), `${psrKey(r)}|${r.darf_schreiben}`]).sort((x, y) => cSort(x[0], y[0])).map((x) => x[1]).join(","));

// ---------------------------------------------------------------------------
// Lesen (nur SELECT) : heutiger Stand und Journal seit dem Stichtag.
// ---------------------------------------------------------------------------
export const SQL_IST_RP = "select rolle::text as rolle, permission from public.role_permissions";
export const SQL_IST_STD = `select recht, standard from public.rechte_katalog where recht in (${STANDARD_RECHTE.map((r) => `'${r}'`).join(", ")})`;
export const SQL_HASH_STD = `select md5(coalesce(string_agg(recht || '=' || coalesce(array_to_string(standard, ','), '-'), ';' order by recht collate "C"), '')) as h from public.rechte_katalog where recht in (${STANDARD_RECHTE.map((r) => `'${r}'`).join(", ")})`;
export const hashStd = (rows) => md5([...rows].sort((a, b) => cSort(a.recht, b.recht)).map((r) => `${r.recht}=${r.standard == null ? "-" : r.standard.join(",")}`).join(";"));
export const SQL_IST_PSR = "select rolle::text as rolle, spalte, darf_schreiben from public.plan_spalten_rechte";
export const sqlJournal = (stichtag) => {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(stichtag)) throw new Error("Stichtag ungültig : " + stichtag);
  return `select id::text as id, am, typ, payload, (akteur is not null) as ueber_schirm from public.event_log
 where am >= '${stichtag}'::timestamptz and tabelle in ('role_permissions', 'plan_spalten_rechte')
   and typ in ('role_permissions.insert', 'role_permissions.delete', 'role_permissions.update',
               'plan_spalten_rechte.insert', 'plan_spalten_rechte.delete', 'plan_spalten_rechte.update')
 order by am desc, id desc`;
};

/** Spielt das Journal rückwärts ab : vom heutigen Stand zum Stand am Stichtag.
 *  STRENG (Prüfer-RZ) : ein insert, dessen Zeile heute fehlt, ein delete, dessen
 *  Zeile heute da ist, ein leeres Journal — Exit 2, nichts geschrieben. */
export function rueckwaerts(istRp, istPsr, journal, behaltenAb = null) {
  const fehl = (m) => { throw Object.assign(new Error("Journal nicht schlüssig : " + m), { exit: 2 }); };
  if (!journal.length) fehl("kein Ereignis seit dem Stichtag");
  const rp = new Map(istRp.map((r) => [rpKey(r), { rolle: r.rolle, permission: r.permission }]));
  const psr = new Map(istPsr.map((r) => [psrKey(r), { rolle: r.rolle, spalte: r.spalte, darf_schreiben: r.darf_schreiben }]));
  let schirm = 0;
  const herkunft = new Map();   // Schlüssel → ueber_schirm des ältesten Ereignisses
  const heuteSchirm = new Set();  // Schlüssel, die ab behaltenAb am Schirm gesetzt/entzogen wurden
  const ab = behaltenAb ? new Date(behaltenAb).getTime() : Infinity;   // new Date : ein Date-Objekt (PGlite) behält die Millisekunden
  for (const e of journal) {            // neueste zuerst
    const roh = typeof e.payload === "string" ? JSON.parse(e.payload) : e.payload;
    const p = roh && roh.alt && roh.neu ? { ...roh, alt: { ...roh.neu, ...roh.alt } } : roh;   // 25.12.2026 : alt trägt nur das Geänderte (20261224016900)
    const [tab, op] = e.typ.split(".");
    if (e.ueber_schirm) schirm++;
    const m = tab === "role_permissions" ? rp : psr;
    const key = tab === "role_permissions" ? rpKey : psrKey;
    const zeile = (z) => tab === "role_permissions" ? { rolle: z.rolle, permission: z.permission }
      : { rolle: z.rolle, spalte: z.spalte, darf_schreiben: z.darf_schreiben };
    if (op === "insert") { if (!m.has(key(p))) fehl(`insert ${e.id} ${key(p)} fehlt heute`); m.delete(key(p)); }
    else if (op === "delete") { if (m.has(key(p))) fehl(`delete ${e.id} ${key(p)} ist heute da`); m.set(key(p), zeile(p)); }
    else if (op === "update") { if (!m.has(key(p.neu))) fehl(`update ${e.id} ${key(p.neu)} fehlt heute`); m.delete(key(p.neu)); m.set(key(p.alt), zeile(p.alt)); }
    if (tab === "role_permissions") herkunft.set(key(op === "update" ? p.alt : p), !!e.ueber_schirm);
    if (tab === "role_permissions" && e.ueber_schirm && new Date(e.am).getTime() >= ab)
      for (const z of op === "update" ? [p.alt, p.neu] : [p]) heuteSchirm.add(key(z));
  }
  return { rp: [...rp.values()], psr: [...psr.values()], ereignisse: journal.length, schirm, herkunft, heuteSchirm };
}

/** Prüfer-RZ : ein Recht « gab es » am Stichtag, wenn es im zurückgespielten
 *  Stand mindestens eine Zeile hat (der Administrator hat jedes). Rechte ohne
 *  Zeile am Stichtag werden NIE angefasst : sie bleiben wie heute. */
export function zielMitNeuen(istRp, zielRp) {
  const alt = new Set(zielRp.map((r) => r.permission));
  const neu = istRp.filter((r) => !alt.has(r.permission));
  const ziel = new Map(zielRp.map((r) => [rpKey(r), r]));
  for (const r of neu) ziel.set(rpKey(r), r);
  return { ziel: [...ziel.values()], neu };
}

/** Der Unterschied je Profil. */
export function unterschied(istRp, zielRp, istPsr, zielPsr, neu = [], istStd = [], zielStd = []) {
  const I = new Set(istRp.map(rpKey)), Z = new Set(zielRp.map(rpKey));
  const zurueck = sortiert([...Z].filter((k) => !I.has(k))), faellt = sortiert([...I].filter((k) => !Z.has(k)));
  const je = {};
  const fach = (rolle) => (je[rolle] ||= { zurueck: [], faellt: [], neu: [] });
  for (const k of zurueck) { const [r, p] = k.split("|"); fach(r).zurueck.push(p); }
  for (const k of faellt) { const [r, p] = k.split("|"); fach(r).faellt.push(p); }
  for (const r of neu) fach(r.rolle).neu.push(r.permission);
  const zp = new Map(zielPsr.map((r) => [psrKey(r), r])), ip = new Map(istPsr.map((r) => [psrKey(r), r]));
  const psr = [];
  for (const [k, z] of zp) { const i = ip.get(k); if (!i || i.darf_schreiben !== z.darf_schreiben) psr.push({ k, heute: i ? i.darf_schreiben : null, ziel: z.darf_schreiben }); }
  for (const [k, i] of ip) if (!zp.has(k)) psr.push({ k, heute: i.darf_schreiben, ziel: null });
  const zs = new Map(zielStd.map((r) => [r.recht, r.standard])), std = [];
  for (const r of istStd) if (zs.has(r.recht) && JSON.stringify(zs.get(r.recht)) !== JSON.stringify(r.standard)) std.push({ recht: r.recht, heute: r.standard, ziel: zs.get(r.recht) });
  return { zurueck, faellt, je, psr, std, anzahl: zurueck.length + faellt.length + psr.length + std.length };
}

/** Gegenprobe : das Code-Delta muss im Journal stehen ; was das Journal mehr
 *  zurückdreht, muss vom Schirm kommen (akteur gesetzt). Sonst Abbruch. */
export function gegenprobe(diff, roh, alt) {
  const zc = new Set(CODE_DELTA.zurueck), fc = new Set(CODE_DELTA.faellt.filter((k) => alt.has(k.split("|")[1])));
  const zj = new Set(diff.zurueck), fj = new Set(diff.faellt), ziel = new Set(roh.rp.map(rpKey));
  const ohneSchirm = (k) => !(roh.herkunft && roh.herkunft.get(k));
  return {
    // was die Migrationen seit dem Stichtag weggenommen haben, muss zurückkommen ; das « weg » des
    // Code-Deltas sind lauter Rechte ohne Zeile am Stichtag (bleiben) — es prüft sich über journalNichtCode
    codeNichtJournal: [...zc].filter((k) => alt.has(k.split("|")[1]) && !ziel.has(k)).map((k) => "zurück " + k),
    journalNichtCode: [...[...zj].filter((k) => !zc.has(k) && ohneSchirm(k)).map((k) => "zurück " + k), ...[...fj].filter((k) => !fc.has(k) && ohneSchirm(k)).map((k) => "weg " + k)],
  };
}

// ---------------------------------------------------------------------------
// Schreiben : eine Transaktion, Prüfsumme, Sicherung, Stand herstellen.
// ---------------------------------------------------------------------------
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const kvWerte = (rows) => rows.length ? `select * from (values ${rows.map((r) => `(${lit(r.k)}, ${jlit(r.v)})`).join(", ")}) t(k, v)` : "select null::text as k, null::jsonb as v where false";
/** Die Schalter in der Transaktion : vorher genau die Vorschau, dann setzen, am Ende genau das Ziel. */
function sqlSchalter(schalterVorher, schalterZiel) {
  if (!schalterVorher) return { pruefen: "", setzen: "", ende: "" };
  const pr = [], se = [], en = [];
  for (const s of SCHALTER) {
    const vor = schalterVorher[s.id] || [], ziel = schalterZiel[s.id] || [];
    pr.push(`exists ((${s.lesen}) except (${kvWerte(vor)})) or exists ((${kvWerte(vor)}) except (${s.lesen}))`);
    for (const d of schalterDiff({ [s.id]: vor }, { [s.id]: ziel })[s.id]) se.push(s.sql(d.k, d.ziel));
    const da = ziel.filter((r) => r.v !== null), weg = ziel.filter((r) => r.v === null).map((r) => r.k);
    en.push(`exists ((${kvWerte(da)}) except (${s.lesen}))` + (s.nurAendern ? "" : ` or exists ((${s.lesen}) except (${kvWerte(da)}))`)
      + (weg.length ? ` or exists (select 1 from (${s.lesen}) x where x.k in (${weg.map(lit).join(", ")}))` : ""));
  }
  return {
    pruefen: `do $rz$ begin
  if ${pr.join("\n     or ")} then
    raise exception 'rechte-zurueck: Schalter-Zeilen seit der Vorschau geändert — nichts geschrieben' using errcode = '40001';
  end if;
end $rz$;`,
    setzen: se.join("\n"),
    ende: `do $rz$ begin
  if ${en.join("\n     or ")} then
    raise exception 'rechte-zurueck: Schalter-Ziel nicht erreicht — zurückgerollt' using errcode = 'P0001';
  end if;
end $rz$;`,
  };
}

export function sqlHerstellen({ zielRp, zielPsr, zielStd = [], hashRpVorher, hashPsrVorher, hashStdVorher = null, sicherungId, grund, stichtag, schalterVorher = null, schalterZiel = {} }) {
  const werte = zielRp.map((r) => `(${lit(r.rolle)}, ${lit(r.permission)})`).join(",\n  ");
  const pwerte = zielPsr.map((r) => `(${lit(r.rolle)}, ${lit(r.spalte)}, ${r.darf_schreiben ? "true" : "false"})`).join(",\n  ");
  const sch = sqlSchalter(schalterVorher, schalterZiel);
  return `begin;
do $rz$ begin
  if (${SQL_HASH_RP}) <> ${lit(hashRpVorher)} or (${SQL_HASH_PSR}) <> ${lit(hashPsrVorher)}${hashStdVorher ? ` or (${SQL_HASH_STD}) <> ${lit(hashStdVorher)}` : ""} then
    raise exception 'rechte-zurueck: Zugangs-Tabellen seit der Vorschau geändert — nichts geschrieben' using errcode = '40001';
  end if;
end $rz$;
${sch.pruefen}
insert into public.sicherungen (id, art, welt, quelle, grund, wer, schluessel, source_key, inhalt)
select ${lit(sicherungId)}::uuid, 'vor_wiederherstellung', 'zugaenge', ${lit(QUELLE)}, ${lit(grund)},
       'scripts/rechte/zurueck-auf-27-10.mjs',
       (select count(*) from public.role_permissions)::int + (select count(*) from public.plan_spalten_rechte)::int,
       ${lit(QUELLE + "|" + sicherungId)},
       jsonb_build_object('zweck', 'zugaenge', 'stichtag', ${lit(stichtag)},
         'role_permissions', (select coalesce(jsonb_agg(jsonb_build_object('rolle', rolle::text, 'permission', permission)
                               order by rolle::text, permission), '[]'::jsonb) from public.role_permissions),
         'plan_spalten_rechte', (select coalesce(jsonb_agg(jsonb_build_object('rolle', rolle::text, 'spalte', spalte, 'darf_schreiben', darf_schreiben)
                               order by rolle::text, spalte), '[]'::jsonb) from public.plan_spalten_rechte),
         'rechte_katalog_standard', (select coalesce(jsonb_agg(jsonb_build_object('recht', recht, 'standard', standard) order by recht), '[]'::jsonb)
                               from public.rechte_katalog where recht in (${STANDARD_RECHTE.map(lit).join(", ")}))${schalterVorher ? `,
         'schalter', ${jlit(schalterVorher)}` : ""});
-- K1-RECHTE-27 : die Schalter VOR den Zeilen (C1.c : folgt_menue aus, damit kein Menü-Entzug ein Recht mitnimmt)
${sch.setzen}
create temp table _rz_rp (rolle text not null, permission text not null) on commit drop;
${zielRp.length ? `insert into _rz_rp (rolle, permission) values\n  ${werte};` : ""}
create temp table _rz_psr (rolle text not null, spalte text not null, darf_schreiben boolean not null) on commit drop;
${zielPsr.length ? `insert into _rz_psr (rolle, spalte, darf_schreiben) values\n  ${pwerte};` : ""}
-- zweimal : Auslöser (Menü weg → gekoppeltes Recht weg ; neues Recht → Administrator) dürfen nachziehen, der Ziel-Stand gewinnt
delete from public.role_permissions rp where not exists (select 1 from _rz_rp z where z.rolle = rp.rolle::text and z.permission = rp.permission);
insert into public.role_permissions (rolle, permission) select rolle::public.rolle, permission from _rz_rp on conflict do nothing;
delete from public.role_permissions rp where not exists (select 1 from _rz_rp z where z.rolle = rp.rolle::text and z.permission = rp.permission);
insert into public.role_permissions (rolle, permission) select rolle::public.rolle, permission from _rz_rp on conflict do nothing;
delete from public.plan_spalten_rechte p where not exists (select 1 from _rz_psr z where z.rolle = p.rolle::text and z.spalte = p.spalte);
insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben) select rolle::public.rolle, spalte, darf_schreiben from _rz_psr
  on conflict (rolle, spalte) do update set darf_schreiben = excluded.darf_schreiben
  where public.plan_spalten_rechte.darf_schreiben is distinct from excluded.darf_schreiben;
${zielStd.map((r) => `update public.rechte_katalog set standard = ${r.standard == null ? "null" : `array[${r.standard.map(lit).join(", ")}]::text[]`} where recht = ${lit(r.recht)} and standard is distinct from ${r.standard == null ? "null" : `array[${r.standard.map(lit).join(", ")}]::text[]`};`).join("\n")}
do $rz$ begin
  if exists (select rolle::text, permission from public.role_permissions except select rolle, permission from _rz_rp)
     or exists (select rolle, permission from _rz_rp except select rolle::text, permission from public.role_permissions)
     or exists (select rolle::text, spalte, darf_schreiben from public.plan_spalten_rechte except select * from _rz_psr)
     or exists (select * from _rz_psr except select rolle::text, spalte, darf_schreiben from public.plan_spalten_rechte) then
    raise exception 'rechte-zurueck: Ziel-Stand nicht erreicht — zurückgerollt' using errcode = 'P0001';
  end if;
end $rz$;
${sch.ende}
commit;`;
}
export const sqlSicherungLesen = (id) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Sicherungs-ID ungültig : " + id);
  return `select inhalt from public.sicherungen where id = '${id}'::uuid and quelle = '${QUELLE}'`;
};

// ---------------------------------------------------------------------------
// Ablauf (Executor-unabhängig : PGlite in der Bank, Management-API beim Deploy).
// db = { lesen(sql) → rows, schreiben(sql) }
// ---------------------------------------------------------------------------
export const SQL_JOURNAL_MAX = "select coalesce(max(id), 0)::text as m, min(am) as beginn from public.event_log";
export const SQL_PARTITIONEN = `select pg_get_expr(c.relpartbound, c.oid) as grenze from pg_partition_tree('public.event_log'::regclass) t
  join pg_class c on c.oid = t.relid where t.isleaf`;
/** Deckt das Journal den Stichtag ab ? Beginn vor dem Stichtag und eine Partition, die ihn enthält. */
export function journalDeckt(beginn, grenzen, stichtag) {
  const t = Date.parse(stichtag);
  if (!beginn || Date.parse(beginn) > t) return `Journal beginnt erst ${beginn ? new Date(beginn).toISOString() : "nie"}`;
  const ok = grenzen.some((g) => {
    if (/DEFAULT/i.test(g)) return true;
    const m = /FROM \('([^']+)'\) TO \('([^']+)'\)/i.exec(g || "");
    return m && Date.parse(m[1]) <= t && t < Date.parse(m[2]);
  });
  return ok ? null : "keine Partition von event_log enthält den Stichtag";
}
export const pruefsummeVon = (teile) => crypto.createHash("sha256").update(JSON.stringify(teile)).digest("hex").slice(0, 16);

export async function lauf(db, { modus = "vorschau", stichtag = STICHTAG, behaltenAb = BEHALTEN_AB, sicherungId = null, gross = false, pruefsumme = null, erwartet = ERWARTET, log = console.log } = {}) {
  const istRp = await db.lesen(SQL_IST_RP), istPsr = await db.lesen(SQL_IST_PSR), istStd = await db.lesen(SQL_IST_STD);
  const istSchalter = {};
  for (const s of SCHALTER) istSchalter[s.id] = mitV(await db.lesen(s.lesen));
  const [{ m: maxId, beginn }] = await db.lesen(SQL_JOURNAL_MAX);
  let roh, neu = [], probe = null, diffJ = null, entscheide = [], psrBleibt = [], heute = [];
  if (modus === "rollback") {
    const z = await db.lesen(sqlSicherungLesen(sicherungId));
    if (!z.length) throw Object.assign(new Error("Sicherung nicht gefunden (oder nicht von diesem Skript) : " + sicherungId), { exit: 1 });
    const inhalt = typeof z[0].inhalt === "string" ? JSON.parse(z[0].inhalt) : z[0].inhalt;
    roh = { rp: inhalt.role_permissions, psr: inhalt.plan_spalten_rechte, std: inhalt.rechte_katalog_standard || [], ereignisse: 0, schirm: 0,
      schalter: schalterZiele(istSchalter, inhalt.schalter || Object.fromEntries(SCHALTER.map((s) => [s.id, istSchalter[s.id]]))) };
  } else {
    const luecke = journalDeckt(beginn, (await db.lesen(SQL_PARTITIONEN)).map((r) => r.grenze), stichtag);
    if (luecke) throw Object.assign(new Error(luecke), { exit: 2 });
    roh = rueckwaerts(istRp, istPsr, await db.lesen(sqlJournal(stichtag)), behaltenAb);
    const alt = new Set(roh.rp.map((r) => r.permission));
    const m = zielMitNeuen(istRp, roh.rp);
    roh.rp = m.ziel; neu = m.neu;
    // « heute in der App gesetzt, bleibt » (6529470853) : je Schlüssel, den der Schirm ab behaltenAb berührt hat, gilt HEUTE
    const istK = new Set(istRp.map(rpKey)), zm = new Map(roh.rp.map((r) => [rpKey(r), r]));
    for (const k of sortiert([...roh.heuteSchirm])) {
      if (istK.has(k) === zm.has(k)) continue;
      const [rolle, permission] = zerlege(k);
      if (istK.has(k)) zm.set(k, { rolle, permission }); else zm.delete(k);
      heute.push({ k, da: istK.has(k) });
    }
    roh.rp = [...zm.values()];
    roh.std = Object.entries(STANDARD_27_10).map(([recht, standard]) => ({ recht, standard }));
    roh.alt = alt;
    // Gegenprobe und Erwartung am reinen Journal-Stand (vor den Entscheiden)
    // Die Zeilen der ENTSCHEIDE erklärt der Entscheid, nicht das Journal (sonst sähe die zweite Vorschau
    // nach dem Lauf ihre eigenen Zeilen als « ohne Code » und hielte an).
    const ek = new Set(ENTSCHEIDE.map((e) => `${e.rolle}|${e.permission}`));
    const dj = unterschied(istRp, roh.rp, istPsr, roh.psr, neu);
    diffJ = { ...dj, zurueck: dj.zurueck.filter((k) => !ek.has(k)), faellt: dj.faellt.filter((k) => !ek.has(k)) };
    probe = gegenprobe(diffJ, roh, alt);
    probe.codeNichtJournal = probe.codeNichtJournal.filter((x) => !roh.heuteSchirm.has(x.replace(/^zurück /, "")));   // heute am Schirm entzogen : bleibt (6529470853)
    // C1.f (a) : die Plan-Spalten bleiben wie heute ; die Vorschau nennt, was das Journal zurückstellen würde
    psrBleibt = diffJ.psr; roh.psr = istPsr;
    const e = entscheideAnwenden(roh.rp);
    roh.rp = e.rp; entscheide = e.liste.filter((x) => istK.has(x.k) !== x.soll)   // nur, was gegen HEUTE etwas ändert
      .map((x) => ({ ...x, heute: roh.heuteSchirm.has(x.k) }));                   // ein QCM-Retrait trifft eine heute gesetzte Zeile : markiert
    roh.schalter = schalterZiele(istSchalter);
  }
  const diff = unterschied(istRp, roh.rp, istPsr, roh.psr, neu, istStd, roh.std);
  diff.entscheide = entscheide;
  diff.schalter = schalterDiff(istSchalter, roh.schalter);
  diff.psrBleibt = psrBleibt;
  diff.heute = heute;
  diff.anzahl += Object.values(diff.schalter).reduce((n, l) => n + l.length, 0);
  const erwartung = diffJ ? erwartungPruefen(diffJ, diff, erwartet) : null;
  const hinweise = modus === "rollback" ? [] : tankbelegOhneDateien(roh.rp).map((r) => `C1.d.3 : ${r} hat schreiben.tankbeleg_zuordnung ohne schreiben.dateien — der Knopf « Tankbeleg zuordnen » fehlt ihm (dem Koordinator melden)`);
  const summe = pruefsummeVon([stichtag, sicherungId, hashRp(istRp), hashPsr(istPsr), hashStd(istStd), diff.zurueck, diff.faellt, diff.psr, diff.std,
    stabil(istSchalter), stabil(diff.schalter), diff.entscheide, behaltenAb, diff.heute,
    erwartung ? stabil(erwartung.soll) : null]);   // K1-RECHTE-27c (Auflage 1) : Vorschau und --ja mit derselben Erwartung (--erwartung, --nachher)
  const ek2 = new Set(diff.entscheide.map((x) => x.k));
  const zaehlung = { rueckkehr: diff.zurueck.filter((k) => !ek2.has(k)).length + diff.faellt.filter((k) => !ek2.has(k)).length,
    qcmEntscheide: diff.entscheide.length, qcmRetraits: diff.entscheide.filter((x) => !x.soll).length,
    qcmSchalter: Object.values(diff.schalter).reduce((n, l) => n + l.length, 0), standard: diff.std.length,
    heuteBleibt: heute.length, heuteDa: heute.filter((x) => x.da).length, heuteWeg: heute.filter((x) => !x.da).length };
  const bericht = { modus, stichtag, behaltenAb, zaehlung, heute: { rp: istRp.length, psr: istPsr.length }, ziel: { rp: roh.rp.length, psr: roh.psr.length },
    journal: { ereignisse: roh.ereignisse, ueberSchirm: roh.schirm, maxId }, diff, probe, erwartung, hinweise, pruefsumme: summe, sicherungId: null, geschrieben: false };
  berichtDrucken(bericht, log);
  // Leitstand K4 (#36 6524662287) : app_state_ma_sitzung() erkennt ein MA-Konto daran, dass
  // `mitarbeiter` KEINE Zeile in role_permissions hat ; eine Zeile schaltet trg_15 für alle MA ab.
  const maZeilen = roh.rp.filter((r) => r.rolle === "mitarbeiter" && !istRp.some((i) => i.rolle === "mitarbeiter" && i.permission === r.permission));
  if (maZeilen.length) throw Object.assign(new Error(`Plan enthält ${maZeilen.length} Zeile(n) für rolle = 'mitarbeiter' (${maZeilen.map((r) => r.permission).join(", ")}) : `
    + "eine solche Zeile schaltet die MA-Wache (trg_15, app_state_ma_sitzung) für alle Mitarbeiter ab — nie zurückspielen ; nichts geschrieben"), { exit: 2, bericht });
  if (probe && (probe.codeNichtJournal.length || probe.journalNichtCode.length))
    throw Object.assign(new Error("Gegenprobe nicht leer — Journal und Migrationen passen nicht zusammen ; nichts geschrieben"), { exit: 2, bericht });
  if (erwartung && erwartung.abweichungen.length)
    throw Object.assign(new Error(`Zahlen weichen von der Erwartung ab (${erwartung.abweichungen.join(" ; ")}) — anhalten und melden (Deploy 6527972049) ; nichts geschrieben`
      + " ; Rückweg : keiner nötig, der Stand ist unverändert (nach einem früheren Lauf : --rollback <dessen Sicherungs-id>)"), { exit: 2, bericht });
  if (modus === "vorschau") return bericht;
  if (modus === "rollback" && !pruefsumme) { log("Vorschau des Rollbacks — nichts geschrieben. Schreiben mit --pruefsumme " + summe); return bericht; }
  if (pruefsumme !== summe) throw Object.assign(new Error(`Prüfsumme ${pruefsumme || "(fehlt)"} ≠ ${summe} : erst die Vorschau zeigen, dann mit deren --pruefsumme schreiben`
    + (erwartung ? " (die Erwartung gehört dazu : Vorschau und --ja mit derselben --erwartung bzw. --nachher)" : "")), { exit: 2, bericht });
  if (!diff.anzahl) { log("Nichts zu tun — der Stand ist schon erreicht. Nichts geschrieben."); return bericht; }
  if (diff.anzahl > GROSS && !gross) throw Object.assign(new Error(`${diff.anzahl} Änderungen > ${GROSS} : nur mit --gross (Inhaber hat die Vorschau gesehen)`), { exit: 2 });
  const id = crypto.randomUUID();
  await db.schreiben(sqlHerstellen({ zielRp: roh.rp, zielPsr: roh.psr, zielStd: diff.std.map((x) => ({ recht: x.recht, standard: x.ziel })), hashRpVorher: hashRp(istRp), hashPsrVorher: hashPsr(istPsr), hashStdVorher: hashStd(istStd), sicherungId: id, stichtag,
    schalterVorher: istSchalter, schalterZiel: roh.schalter,
    grund: modus === "rollback" ? `vor Rollback auf Sicherung ${sicherungId}` : `Zugänge vor Rückstellung auf ${stichtag} (Inhaber #43 6522744937, QCM 30.10. C1.a–f, K05.22)` }));
  bericht.sicherungId = id; bericht.geschrieben = true;
  log(`GESCHRIEBEN. Sicherung des Stands davor : ${id}  (Rollback : Vorschau mit --rollback ${id}, dann mit deren --pruefsumme)`);
  // NACH DEM LAUF (Inhaber : anhalten bei jeder Abweichung) : Ziel erreicht, und genau so viele Änderungen wie gezählt
  bericht.nachDemLauf = await nachDemLaufPruefen(db, { rp: istRp, psr: istPsr, std: istStd, schalter: istSchalter }, { rp: roh.rp, psr: roh.psr, std: roh.std, schalter: roh.schalter }, diff);
  if (bericht.nachDemLauf.length) {
    log(`\nNACH DEM LAUF : ABWEICHUNG : ${bericht.nachDemLauf.join(" ; ")} — ANHALTEN UND MELDEN\n   Rückweg : --rollback ${id} (Vorschau), dann --rollback ${id} --pruefsumme <aus deren Vorschau>`);
    throw Object.assign(new Error(`Nach dem Lauf weichen die Zahlen ab (${bericht.nachDemLauf.join(" ; ")}) — anhalten und melden ; `
      + `Rückweg : --rollback ${id} (Vorschau), dann --rollback ${id} --pruefsumme <aus deren Vorschau>`), { exit: 2, bericht });
  }
  log("NACH DEM LAUF : Ziel erreicht, Zahlen wie in der Vorschau — passt");
  return bericht;
}

export function berichtDrucken(b, log = console.log) {
  log(`== ${b.modus.toUpperCase()} · Stichtag ${b.stichtag} · Quelle ${b.modus === "rollback" ? "Sicherung" : "Journal"} · event_log max(id) ${b.journal.maxId}`);
  log(`role_permissions heute ${b.heute.rp} → Ziel ${b.ziel.rp} · plan_spalten_rechte ${b.heute.psr} → ${b.ziel.psr} · Journal ${b.journal.ereignisse} Ereignisse (davon ${b.journal.ueberSchirm} über den Schirm)`);
  for (const [rolle, v] of Object.entries(b.diff.je).sort()) {
    if (!v.zurueck.length && !v.faellt.length && !v.neu.length) continue;
    log(`\n-- ${rolle}${DROLE[rolle] ? " (" + DROLE[rolle] + ")" : ""} : kommt zurück ${v.zurueck.length} · fällt weg ${v.faellt.length} · neu, nicht 27.10. (bleibt) ${v.neu.length}`);
    for (const [was, liste] of [["kommt zurück", v.zurueck], ["fällt weg", v.faellt], ["neu, nicht 27.10.", v.neu]]) {
      const g = {};
      for (const p of liste) (g[art(p)] ||= []).push(p);
      for (const [a, ps] of Object.entries(g)) log(`   ${was} · ${a} : ${sortiert(ps).join(", ")}`);
    }
  }
  if (b.diff.std.length) log(`\n-- Katalog-Standard (C1.e) : ${b.diff.std.map((x) => `${x.recht} [${(x.heute || []).join(",")}] → [${(x.ziel || []).join(",")}]`).join(" · ")}`);
  if (b.diff.psr.length) log(`\n-- plan_spalten_rechte : ${b.diff.psr.map((x) => `${x.k} ${x.heute}→${x.ziel}`).join(" · ")}`);
  if ((b.diff.psrBleibt || []).length) log(`\n-- plan_spalten_rechte BLEIBEN wie heute (C1.f a), das Journal hätte zurückgestellt : ${b.diff.psrBleibt.map((x) => `${x.k} ${x.heute}→${x.ziel}`).join(" · ")}`);
  for (const e of b.diff.entscheide || []) log(`\n-- Entscheid ${e.id}${e.soll ? "" : " (QCM-Retrait)"} : ${e.soll ? "kommt dazu" : "fällt weg"} ${e.k}${e.heute ? " — ⚠ TRIFFT EINE HEUTE IN DER APP GESETZTE ZEILE (Retrait geht vor)" : ""} (${(ENTSCHEIDE.find((x) => x.id === e.id) || {}).grund || ""})`);
  if ((b.diff.heute || []).length) {
    log(`\n-- heute in der App gesetzt, bleibt (Schirm ab ${b.behaltenAb}, 6529470853) : ${b.diff.heute.length} Zeile(n) — die Rückkehr zum 27.10. überschreibt sie nicht`);
    for (const x of b.diff.heute) log(`   ${x.da ? "gesetzt, bleibt da" : "entzogen, bleibt weg"} : ${x.k}`);
  }
  for (const s of SCHALTER) {
    const l = (b.diff.schalter || {})[s.id] || [];
    if (!l.length) continue;
    log(`\n-- Schalter ${s.id} · ${s.tabelle} : ${l.length} Zeile(n) — ${s.was}`);
    const zeig = (v) => (v === null ? null : stabil(v && typeof v === "object" && "spec" in v ? v.spec : v));   // C1.b : die Spec, nicht die Notiz
    for (const x of l.slice(0, 40)) log(`   ${x.k} : ${x.heute === null ? "(keine Zeile)" : zeig(x.heute).slice(0, 140)} → ${x.ziel === null ? "(Zeile weg)" : zeig(x.ziel).slice(0, 140)}`);
  }
  for (const h of b.hinweise || []) log(`\nHINWEIS ${h}`);
  const soll = (b.erwartung && b.erwartung.soll) || ERWARTET;
  // K1-RECHTE-27c (Auflage 1) : eine gesetzte --erwartung ist als Überschreibung erkennbar, eigene Zeile
  if (b.erwartung && (b.erwartung.ueberschrieben || []).length)
    log(`\nERWARTUNG ÜBERSCHRIEBEN: ${b.erwartung.ueberschrieben.map((u) => `${u.name} ${u.standard} → ${u.wert}`).join(" · ")}`);
  if (b.erwartung) log(`\nERWARTUNG (Deploy 6527972049, genau) : Journal ${b.erwartung.code} Code (= ${soll.journalCode}) + ${b.erwartung.ohneCode} ohne Code (= ${soll.journalSchirm})`
    + ` · Entscheide ${b.erwartung.entscheide} (= ${soll.entscheide}) · Standard ${b.erwartung.standard} (= ${soll.standard})`
    + ` · ${SCHALTER.map((s) => `${s.id} ${b.erwartung.schalter[s.id]} (= ${soll.schalter[s.id]})`).join(" · ")}`
    + (b.erwartung.abweichungen.length ? `\n   ABWEICHUNG : ${b.erwartung.abweichungen.join(" ; ")} — ANHALTEN UND MELDEN` : " — passt"));
  if (b.probe) {
    log(`\nGegenprobe Code-Delta (Migrationen ${ZIEL_COMMIT}..${HEUTE_COMMIT}) : im Code, nicht im Journal ${b.probe.codeNichtJournal.length} · im Journal, nicht im Code ${b.probe.journalNichtCode.length}`);
    for (const x of b.probe.codeNichtJournal.slice(0, 40)) log("   Code≠Journal " + x);
    for (const x of b.probe.journalNichtCode.slice(0, 80)) log("   Journal≠Code " + x);
  }
  if (b.zaehlung) log(`\nZÄHLUNG : 27.10-Rückkehr ${b.zaehlung.rueckkehr} Zeilen · QCM-Entscheide ${b.zaehlung.qcmEntscheide} (davon Retraits ${b.zaehlung.qcmRetraits})`
    + ` · QCM-Schalter ${b.zaehlung.qcmSchalter} · Katalog-Standard ${b.zaehlung.standard} · heute in der App gesetzt, bleibt ${b.zaehlung.heuteBleibt} (da ${b.zaehlung.heuteDa}, weg ${b.zaehlung.heuteWeg})`);
  log(`Summe : ${b.diff.zurueck.length} zurück, ${b.diff.faellt.length} weg (darin ${(b.diff.entscheide || []).length} Entscheide), ${b.diff.psr.length} Plan-Spalten, ${b.diff.std.length} Katalog-Standard, `
    + `${SCHALTER.map((s) => `${((b.diff.schalter || {})[s.id] || []).length} ${s.id}`).join(", ")}.`);
  log(`PRÜFSUMME ${b.pruefsumme}   (für --ja bzw. --rollback : --pruefsumme ${b.pruefsumme})`);
}

// ---------------------------------------------------------------------------
// --stand-erzeugen : beide Stände in PGlite aus git (nur lokal, nichts im Netz).
// Seed früh (nach der Tabelle, wie in Prod im Juli), dann die Migrationen in der
// Reihenfolge von scripts/lib/migrations-bootstrap.mjs.
// ---------------------------------------------------------------------------
export async function pgliteBauen(migrationsDir, seedPfad, { nur = null, nachher = null } = {}) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { pgcrypto } = await import("@electric-sql/pglite/contrib/pgcrypto");
  const { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } = await import("../lib/migrations-bootstrap.mjs");
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const seed = fs.readFileSync(seedPfad, "utf8");
  let seedDrin = false;
  const alle = await migrationsReihenfolge(migrationsDir);
  const spielen = async (f) => {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(migrationsDir, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
    if (!seedDrin) {
      try { await db.exec("begin;\n" + seed + "\ncommit;"); seedDrin = true; } catch { await db.exec("rollback").catch(() => {}); }
    }
  };
  for (const f of alle.filter((x) => !nur || nur.includes(x))) await spielen(f);
  if (nachher) { await nachher(db); for (const f of alle.filter((x) => nur && !nur.includes(x))) await spielen(f); }
  return db;
}

async function deltaErzeugen() {
  const { execFileSync } = await import("node:child_process");
  const os = await import("node:os");
  const raus = {};
  for (const [name, commit] of [["e27", ZIEL_COMMIT], ["heute", HEUTE_COMMIT]]) {
    const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "rz-"));
    execFileSync("sh", ["-c", `git archive ${commit} supabase/migrations supabase/seed.sql | tar -x -C ${dir}`]);
    const db = await pgliteBauen(path.join(dir, "supabase/migrations"), path.join(dir, "supabase/seed.sql"));
    raus[name] = {
      migrationen: fs.readdirSync(path.join(dir, "supabase/migrations")).filter((f) => f.endsWith(".sql")).sort(),
      rp: new Set((await db.query(SQL_IST_RP)).rows.map(rpKey)),
      standard: Object.fromEntries((await db.query(SQL_IST_STD)).rows.map((r) => [r.recht, r.standard])),
    };
    await db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const { e27: E, heute: H } = raus;
  // Bank-Fixture : NUR die Migrationsliste des Stichtags
  fs.writeFileSync(path.join(HIER, "../../src/__tests__/rechte/zurueck-auf-27-10.migrationen.json"), JSON.stringify(E.migrationen).replace(/","/g, '",\n"') + "\n");
  console.log(JSON.stringify({ CODE_DELTA: { zurueck: [...E.rp].filter((x) => !H.rp.has(x)).sort(), faellt: [...H.rp].filter((x) => !E.rp.has(x)).sort() },
    STANDARD_27_10: E.standard, rp: { e27: E.rp.size, heute: H.rp.size } }, null, 1));
}

// ---------------------------------------------------------------------------
// Verbindung beim Deploy : Supabase Management-API (wie scripts/k4/duplikat-suche.mjs).
// Lesen mit read_only ; nur SELECT/WITH.
// ---------------------------------------------------------------------------
export const REF_MUSTER = /^[a-z]{20}$/;
export function apiDb(ref, token) {
  if (!REF_MUSTER.test(ref || "")) throw Object.assign(new Error("--ref ungültig (20 Kleinbuchstaben erwartet)"), { exit: 1 });
  const q = async (query, readOnly) => {
    const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(readOnly ? { query, read_only: true } : { query }),
    });
    const t = await r.text();
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status} : ${t.slice(0, 400)}`), { exit: /40001/.test(t) ? 2 : 1 });
    return t ? JSON.parse(t) : [];
  };
  return {
    lesen: (sql) => { if (!/^\s*(select|with)\b/i.test(sql)) throw new Error("lesen : nur SELECT"); return q(sql, true); },
    schreiben: (sql) => q(sql, false),
  };
}

/** Die Kommandozeile (K1-RECHTE-27c, Auflage 3 : durch eine Bank abgedeckt). Beim Deploy : Verbindung über apiDb ;
 *  die Bank gibt dbVon (PGlite), env, aus und fehler. */
export async function main(argv, { env = process.env, dbVon = apiDb, aus = console.log, fehler = console.error } = {}) {
  const a = (n) => argv.includes(n);
  const w = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  if (a("--delta-erzeugen")) return deltaErzeugen();
  const modi = ["--vorschau", "--ja", "--rollback"].filter(a);
  if (modi.length > 1) { fehler("Genau EIN Modus : --vorschau, --ja oder --rollback."); process.exitCode = 1; return; }
  if (a("--quelle")) { fehler("--quelle gibt es nicht mehr : Quelle ist immer das Journal."); process.exitCode = 1; return; }
  const ref = w("--ref"), token = env.SUPABASE_ACCESS_TOKEN;
  if (!ref || !token) { fehler("SUPABASE_ACCESS_TOKEN und --ref <ref> nötig (nur beim Deploy)."); process.exitCode = 1; return; }
  const modus = a("--rollback") ? "rollback" : a("--ja") ? "ja" : "vorschau";
  const erwartet = erwartungLesen(w("--erwartung"), a("--nachher") ? NACHHER : ERWARTET);
  const b = await lauf(dbVon(ref, token), { modus, sicherungId: w("--rollback"), stichtag: w("--stichtag") || STICHTAG, behaltenAb: w("--behalten-ab") || BEHALTEN_AB,
    pruefsumme: w("--pruefsumme"), gross: a("--gross"), erwartet, log: a("--json") ? () => {} : aus });
  if (a("--json")) aus(JSON.stringify(b, null, 1));
  return b;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((e) => { console.error("FEHLER : " + e.message); process.exitCode = e.exit || 1; });
}
