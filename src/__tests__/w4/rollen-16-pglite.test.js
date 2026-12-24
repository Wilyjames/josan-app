// ============================================================
//  W4 « Rollen-16 » (27.10.2026) — les SEIZE rôles contre Release 3.2 (Rechte-Einheit comprise).
//
//  Toutes les migrations dans PGlite, un compte par rôle (15 profils Dispo
//  + le Mitarbeiter), session `authenticated`, RLS active. On mesure les
//  fonctions du serveur elles-mêmes (aktuelle_rollen, app_state_lesbar,
//  app_state_schreibbar, app_state_eigen_lesen, role_permissions) et on les
//  croise avec le menu du client (ansichtenVon, src/lib/roles.js).
//   ① aucun rôle ne tombe sur `else null` ;
//   ② la table Rôle × Domaine = docs/W4-ROLLEN-16.md (dérive → rouge) ;
//   ③ aucun menu dont le serveur refuse la donnée (KV) ;
//   ④ données personnelles : € par personne, Personalakte, santé, sauvegardes ;
//   ⑤ écriture : clés de paie, Personalakte, sauvegardes, Bereiche client = serveur.
//  Les écarts sont des `it.fails` avec leur numéro (A1…A10 du document) :
//  ils passent tant que l'écart existe, ils rougissent le jour où il est réparé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { ALLE_PROFILE, SCHREIB_BEREICHE, ROLLEN_DEF, ansichtenVon } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft",
  lnb: "ln_manager", qm: "qualitaetsmanagement" };
const srv = (d) => SERVER[d] || d;
const U = (i) => `00000000-0000-4000-8000-0000000d6${String(i).padStart(3, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, U(i)]));
const MA2 = U(99);
const FZ = ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis",
  "fzfahrten", "fzversicherung", "fzkosten"];

// 27.10.2026 — menu → données qu'il lit à l'ouverture (document, section 6).
const ANSICHT_DATEN = {
  fuel: { kv: ["state:fuelreq"], tab: ["kraftstoff.select"] },
  ...Object.fromEntries(FZ.map((v) => [v, { kv: ["state:fuhrpark"], tab: ["fuhrpark.select"] }])),
  lohn: { kv: ["state:lohnfreigabe", "state:lohnkonfig", "state:nachweis"], tab: ["lohn.select"] },
  lohnmonat: { kv: ["state:lohnfreigabe", "state:nachweis"], tab: ["lohn.select"] },
  loehne: { kv: ["state:lohnkonfig", "state:nachweis"], tab: ["lohn.select"] },
  lohnauto: { kv: ["state:buero", "state:nachweis"], tab: ["lohn.select"] },
  verlauf: { kv: ["state:eventlog"], tab: ["verlauf.select"] },
  notation: { kv: ["state:notation"], tab: ["stellungnahmen.select", "bewertung.select"] },
  medizinisch: { kv: [], tab: ["personal.gesundheit_lesen", "dokumente.medizinisch.select"] },
  stamm: { kv: ["app:stammdaten"], tab: ["mitarbeiter.select"] },
  dokumente: { kv: ["state:verwaltung"], tab: ["dokumente.select"] },
  schulungen: { kv: ["state:verwaltung"], tab: ["schulungen.select"] },
  urlaubverw: { kv: ["state:verwaltung"], tab: ["urlaub.select"] },
  psakleidung: { kv: ["state:verwaltung"], tab: ["psa.select"] },
  kosten: { kv: ["state:verwaltung"], tab: ["kosten.select"] },
  bestaetigungen: { kv: ["state:conf2"], tab: ["plan.select"] },
  unterkunft: { kv: ["state:unterkunft_zuordnungen", "state:unterkunft_vertraege"], tab: ["unterkunft.select"] },
  fahrgemeinschaft: { kv: ["state:fahrgemeinschaft_vorschlaege"], tab: ["fahrgemeinschaft.select"] },
  material: { kv: ["state:material"], tab: ["material.select"] },
  matverfolgung: { kv: ["state:material"], tab: ["material.select"] },
  ln: { kv: ["state:ln", "state:lnanfragen"], tab: ["ln.select"] },
  speicher: { kv: ["state:ln"], tab: ["ln.select"] },
  projekte: { kv: ["state:projekte", "state:nachtraege"], tab: ["projekte.select"] },
  rentab: { kv: ["state:statistik", "state:finanzen"], tab: ["statistik.select"] },
  statzuord: { kv: ["state:statistik"], tab: ["kosten.select"] },
  statkosten: { kv: ["state:statistik", "state:lohnkosten"], tab: ["kosten.select"] },
  defizit: { kv: ["state:statistik"], tab: ["statistik.select"] },
  finanzen: { kv: ["state:finanzen"], tab: ["rentabilitaet.select"] },
  antr: { kv: ["state:antraege", "state:sonstige_antraege"], tab: [] },
  abwesenheiten: { kv: ["state:antraege"], tab: [] },
  durchfuehrung: { kv: ["state:durchfuehrung", "state:elkontrolle"], tab: ["durchfuehrung.select"] },
  unbest: { kv: ["state:durchfuehrung"], tab: ["durchfuehrung.select"] },
  wa: { kv: ["state:wa"], tab: ["whatsapp.select"] },
  msgs: { kv: ["state:msgs", "state:dispomsgs"], tab: [] },
  // 27.10.2026 (R3.2, 030700) : lecture pure `todos.alle_lesen` — `todos.uebersicht` ouvre aussi l'écriture.
  todosall: { kv: ["state:koordination", "state:todos"], tab: ["todos.alle_lesen"] },
  koord: { kv: ["state:koordination"], tab: [] }, ziele: { kv: ["state:koordination"], tab: [] },
  ueberwachung: { kv: ["state:koordination"], tab: [] }, todos: { kv: ["state:todos"], tab: [] },
  qmcockpit: { kv: ["state:nichtkonformitaeten", "state:qm_freigaben"], tab: [] },
  abweichungen: { kv: ["state:nichtkonformitaeten"], tab: [] },
  auditmappe: { kv: ["state:nichtkonformitaeten", "state:qm_freigaben"], tab: [] },
  berichte: { kv: [], tab: ["berichte.select"] },
  entscheidungen: { kv: ["state:statistik_entscheidungen"], tab: [] },
  diagnose: { kv: ["backup:admin_reset:latest"], tab: ["config.write"] },
  plan: { kv: ["plan:week:x", "plan:index"], tab: ["plan.select"] },
  quartal: { kv: ["plan:index"], tab: ["plan.select"] }, bilanz: { kv: ["plan:index"], tab: ["plan.select"] },
  cockpit: { kv: ["plan:index"], tab: ["plan.select"] }, gfcockpit: { kv: ["plan:index"], tab: ["plan.select"] },
  monat: { kv: ["state:monatsabschluss"], tab: [], eigen: true },
  postfach: { kv: ["state:datencenter", "state:dokumentationen"], tab: [] },
  datencenter: { kv: ["state:datencenter"], tab: [] }, dokumentation: { kv: ["state:dokumentationen"], tab: [] },
};
const OHNE_DATEN = ["lage", "assistent", "konto", "showroom"];

// 27.10.2026 — les domaines du document : [nom, clés KV, droits de table, vues].
const DOMAENEN = [
  ["Planung (Wochenplan)", ["plan:week:x"], ["plan.select"], ["plan", "quartal", "bilanz", "cockpit", "gfcockpit"]],
  ["Stammdaten (Personal-Fiche)", ["app:stammdaten"], ["mitarbeiter.select"], ["stamm"]],
  ["Personalakte", ["state:personalakte"], ["personal.select"], []],
  ["Verwaltung (Dossiers, Urlaub, Schulung, PSA)", ["state:verwaltung"], ["dokumente.select", "urlaub.select"], ["dokumente", "schulungen", "urlaubverw", "psakleidung", "kosten"]],
  ["Gesundheit (AU/medizinisch)", [], ["personal.gesundheit_lesen"], ["medizinisch"]],
  ["Lohn (Freigabe, Nachweis, Konfig)", ["state:lohnfreigabe", "state:nachweis", "state:lohnkonfig"], ["lohn.select"], ["lohn", "lohnmonat", "loehne", "lohnauto"]],
  ["Lohnsätze (Stundensätze je Person)", ["state:lohnsaetze", "state:lohnkonditionen"], ["lohnsatz.select"], []],
  ["€ je Person (Monatsabschluss, Zeitbefunde)", ["state:monatsabschluss", "state:zeitbefunde"], ["lohn.betraege_lesen"], []],
  ["Lohnkosten (aggregiert)", ["state:lohnkosten"], [], ["statkosten"]],
  ["Büro-Stunden", ["state:buero"], ["lohn.select"], []],
  ["Kraftstoff", ["state:fuelreq"], ["kraftstoff.select"], ["fuel"]],
  ["Fuhrpark (Führerscheine, Protokolle)", ["state:fuhrpark"], ["fuhrpark.select"], FZ],
  ["Notation (Bewertungen, Stellungnahmen)", ["state:notation"], ["stellungnahmen.select"], ["notation"]],
  ["Verlauf (Journal)", ["state:eventlog"], ["verlauf.select"], ["verlauf"]],
  ["Leistungsnachweise", ["state:ln"], ["ln.select"], ["ln", "speicher"]],
  ["Material", ["state:material"], ["material.select"], ["material", "matverfolgung"]],
  ["Unterkunft", ["state:unterkunft_zuordnungen"], ["unterkunft.select"], ["unterkunft"]],
  ["Fahrgemeinschaft", ["state:fahrgemeinschaft_vorschlaege"], ["fahrgemeinschaft.select"], ["fahrgemeinschaft"]],
  ["Projekte & Nachträge", ["state:projekte"], ["projekte.select"], ["projekte"]],
  ["Statistik & Kosten", ["state:statistik"], ["statistik.select"], ["rentab", "statzuord", "defizit"]],
  ["Finanzen (Erlöse)", ["state:finanzen"], ["rentabilitaet.select"], ["finanzen"]],
  ["Anträge & Abwesenheiten", ["state:antraege"], [], ["antr", "abwesenheiten"]],
  ["Durchführung", ["state:durchfuehrung"], ["durchfuehrung.select"], ["durchfuehrung", "unbest"]],
  ["WhatsApp-Rückmeldungen", ["state:wa"], ["whatsapp.select"], ["wa"]],
  ["Nachrichten", ["state:msgs"], [], ["msgs"]],
  ["Benachrichtigungen (Glocke)", ["state:notifv2"], [], []],
  ["Koordination & Aufgaben", ["state:koordination"], ["todos.alle_lesen"], ["koord", "todosall", "ziele", "ueberwachung", "todos"]],
  ["QM (Nichtkonformitäten, Freigaben)", ["state:nichtkonformitaeten"], [], ["qmcockpit", "abweichungen", "auditmappe"]],
  ["Berichte", [], ["berichte.select"], ["berichte"]],
  ["Entscheidungen", ["state:statistik_entscheidungen"], [], ["entscheidungen"]],
  ["Dateien & Datencenter", ["state:datencenter"], ["dateien.select"], ["postfach", "datencenter", "dokumentation"]],
  ["Bestätigungen", ["state:conf2"], ["plan.select"], ["bestaetigungen"]],
  ["Diagnose / Sicherungen", ["backup:x"], ["config.write"], ["diagnose"]],
];

// 27.10.2026 — la table du document (Lesen·Schreiben·Menü, ᵗ = menu sans droit de table),
// colonnes dans l'ordre de ROLLEN.
const ERWARTET = {
  // S1 (03.11.2026, 20261103180290 EIN) : plan:week:* sans ligne de matrice — la Ergänzung exige un
  // domaine d'écriture du plan ; unterkunft, fahrgemeinschaft, statistiker, projektmanager, qm n'écrivent plus.
  "Planung (Wochenplan)": "LSM LSM LSM LSM L–M L–M L–M LSM LSM LSM LSM LSM LSM L–M L–M Ls·",
  // 27.10.2026 (R3.2, RLS-Schreiben) : kraftstoff et lohn écrivent LEURS champs de la fiche
  // (groupes `kraftstoff` et `lohn` de 20261028020400, `oeffnet`), le reste reste projeté (`e`, 3.1 040770/040790).
  "Stammdaten (Personal-Fiche)": "LSM LSM eSM eSM eS– e–– e–– eS– e–– eSM eS– e–– e–– e–– e–M es·",   // K1 30.10.2026 : unterkunft écrit SA part (baustellenAdr, groupe `baustellen_adresse`, droit baustellen.adresse_bearbeiten, 20261031146100)   // r35 (28.10.2026, Inhaber) : le Teamleiter écrit (schreiben.stammdaten_import, 20261029180900)
  // 27.10.2026 (R3.2) : qm par projection sans €/santé (personal.akte_lesen 030800, 040820), la ligne entière à personal.select.
  "Personalakte": "LS– LS– ––– ––– ––– ––– ––– ––– ––– LS– ––– ––– ––– ––– e–– ––·",
  // r35 (27.10.2026, 20261029180500) — A4 : sans menu, « e » = la projection Dispo (notation/fuhrpark/verwaltung) ;
  // lohn lit les trois entières (exceptions nommées : schreiben.durchfuehrung, schreiben.abschluss).
  // DROITS-FUITES B2 (06.11.2026, décision de Proprietaire) : la ligne entière seulement avec dokumente.medizinisch.select ;
  // teamleiter, einsatzleiter, lohn et qm lisent la part « dispo » (tout sauf le médical) et écrivent par elle.
  "Verwaltung (Dossiers, Urlaub, Schulung, PSA)": "LSM LSM eS– eS– e–– e–– e–– e–– e–– LSM eSM e–– e–– e–– e–M e–·",   // QCM B7 b (30.10.2026) : lohn LS– → LSM (menu « Urlaub »)
  "Gesundheit (AU/medizinisch)": "L–M L–M L–– L–– ––– ––– ––– ––– ––– L–M ––– ––– ––– ––– ––Mᵗ ––·",
  "Lohn (Freigabe, Nachweis, Konfig)": "LSM LSM ––– ––– ––– ––– ––– ––– ––– ––– LSM ––– ––– ––– ––Mᵗ ––·",   // G40 (Proprietaire 09.11, 20261109110000) : einsatzleiter L–M → ––– — l EL ne voit en aucun cas les salaires (remplace Q23)
  "Lohnsätze (Stundensätze je Person)": "LS– LS– ––– ––– ––– ––– ––– ––– ––– ––– LS– ––– ––– ––– ––– ––·",
  "€ je Person (Monatsabschluss, Zeitbefunde)": "LS– LS– e–– e–– e–– e–– e–– e–– e–– e–– LS– e–– e–– e–– e–– e–·",
  // 27.10.2026 A12 (coordination) : qm lit l'agrégat state:lohnkosten (personalkosten.select rendu).
  "Lohnkosten (aggregiert)": "LSM LSM ––– ––– ––– ––– L–M ––– ––– ––– LS– ––– ––– L–– L–M ––·",   // G40 (Proprietaire 09.11) : einsatzleiter L–– → ––– — des euros de salaire, même agrégés
  "Büro-Stunden": "LS– LS– ––– ––– ––– ––– ––– ––– ––– ––– LS– ––– ––– ––– ––– e–·",   // 19.11.2026 (T45.3 P60 b, 20261119100100) : le Mitarbeiter lit SA part (ses jours confirmés, date seulement)   // G40 (Proprietaire 09.11) : einsatzleiter L–– → ––– — state:buero est une clé de paie (serrure 13.08) ; l EL ne la lisait que par Q23
  "Kraftstoff": "LsM LsM esM es– e–– e–– e–– LsM es– es– LsM e–– es– e–– e–M es·",
  "Fuhrpark (Führerscheine, Protokolle)": "LSM LSM e–– LSM e–– L–M e–– L–M LSM LSM L–– e–– e–– e–– L–M es·",
  "Notation (Bewertungen, Stellungnahmen)": "LSM LSM LSM LSM e–– e–– e–– e–– e–– e–– LS– e–– e–– e–– L–M es·",
  // S1 (03.11.2026, 20261103180290 EIN) : la ligne state:eventlog* (A4, menu Verlauf) armée — sans le
  // menu, le journal se lit par verlauf_seite (table), plus au KV ; le MA ne lit plus le KV du journal.
  "Verlauf (Journal)": "LSM LSM LSM ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– LSM ––·",
  // r35 (20261029180600, E6) : le Mitarbeiter lit sa part (le Kasten de sa Schicht).
  "Leistungsnachweise": "LSM LSM LSM LS– L–– L–– L–– LS– LS– LS– LS– L–– LSM L–– L–M es·",
  // r35 (20261029180600, E4) : le Mitarbeiter lit sa part (ses mouvements ; ceux des autres sans personne).
  "Material": "LSM LSM L–M LSM L–– L–– L–– L–– L–– LS– L–– LSM L–– L–– L–M es·",
  // S1 (03.11.2026, 20261103180290 EIN) : le MA ne lit plus state:unterkunft_zuordnungen (hors liste blanche ;
  // MaUnterkunftPanel/Kommend ne lisent que state:unterkunft, qui reste ouvert).
  "Unterkunft": "LSM LSM L–M LSM LSM L–M L–– L–– L–– LSM L–– L–– L–– L–– L–M ––·",
  // r35 Nachzug (20261029180700) : le Mitarbeiter ne lit plus les propositions (part vide).
  "Fahrgemeinschaft": "LSM LSM L–M LSM L–M LSM L–– L–– LSM L–– L–– L–– L–– L–– L–M e–·",
  "Projekte & Nachträge": "LSM LSM L–M L–– L–– L–– LSM L–– L–– L–– L–– L–– L–M LSM L–M ––·",   // 04.12.2026 · lnb L–– → L–M : le LN-Management VOIT Projekte (PROPRIÉTAIRE « oui c est neccessaire », DECISIONS-PROPRIETAIRE.md ; migration 20261204400000) — lecture et menu, jamais l écriture
  // S1 (03.11.2026, 20261103180290 EIN) : le MA ne lit plus statistik (lesematrix S1, hors liste blanche).
  "Statistik & Kosten": "LsM LsM LsM Ls– Ls– Ls– LsM Ls– Ls– Ls– Ls– Ls– Ls– LsM LsM ––·",
  "Finanzen (Erlöse)": "LSM LSM L–M LS– L–– L–– L–M L–– L–– L–– L–– L–– L–– L–– L–M ––·",
  "Anträge & Abwesenheiten": "LSM LSM eSM eSM eSM eSM eS– eS– eS– eSM eSM eS– eS– eS– eSM es·",
  // S1 (03.11.2026, 20261103180290 EIN) : écriture hors matrice fermée (Ergänzung : domaine du plan/LN requis).
  // DROITS-FUITES B1 (06.11.2026, 20261106120000) : le Mitarbeiter ne lit plus la clé entière, sa part (« e »).
  "Durchführung": "LSM LSM LSM LSM L–– L–– L–– LS– LS– LS– LSM LS– LS– L–– L–M es·",
  // S1 (03.11.2026, 20261103180290 EIN) : écriture hors matrice fermée (Ergänzung : domaine du plan/LN requis).
  // DROITS-FUITES B1 (06.11.2026, 20261106120000) : le Mitarbeiter lit sa part (« e »).
  "WhatsApp-Rückmeldungen": "LSM LSM LSM LSM L–– L–– L–– LS– LS– LS– L–– LS– LS– L–– L–M es·",
  // r35 (20261029180600, E3) : le Mitarbeiter lit son fil seulement.
  "Nachrichten": "LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM es·",
  "Benachrichtigungen (Glocke)": "LS– LS– LS– LS– LS– LS– LS– LS– LS– LS– LS– LS– LS– LS– LS– Ls·",
  // S1 (03.11.2026, 20261103180290 EIN) : clé hors liste blanche du MA (aucun écran MA ne la lit).
  "Koordination & Aufgaben": "LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM LSM ––·",
  // KV-DROITS A10 (07.11.2026, 20261108100300) : le MA lit ses saisies et SES questions (projection « e »), plus la liste entière.
  "QM (Nichtkonformitäten, Freigaben)": "LsM LsM LsM LsM LsM LsM LsM LsM LsM LsM LsM LsM LsM LsM LsM es·",
  "Berichte": "L–M L–M L–– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– L–M ––·",
  // S1 (03.11.2026, 20261103180290 EIN) : statistik_* fermé au MA (lesematrix S1).
  "Entscheidungen": "LSM LSM LS– L–– L–– L–– LS– L–– L–– L–– L–– L–– L–– L–– L–M ––·",
  // S1 (03.11.2026, 20261103180290 EIN) : clé hors liste blanche du MA (aucun écran MA ne la lit).
  "Dateien & Datencenter": "LSM LSM LSM LSM L–M L–M L–M LSM LSM LSM LSM L–M LSM L–M L–M ––·",
  // S1 (03.11.2026, 20261103180290 EIN) : écriture hors matrice fermée (Ergänzung : domaine du plan/LN requis).
  // DROITS-FUITES B1 (06.11.2026, 20261106120000) : le Mitarbeiter lit sa part (« e »).
  "Bestätigungen": "LSM LSM LS– LS– L–– L–– L–– LS– LS– LSM LS– LS– LS– L–– L–M es·",
  "Diagnose / Sicherungen": "LSM LS– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––– ––Mᵗ ––·",
};

const WERTE = {
  "state:fuelreq": { anfragen: [{ id: "a1", maId: "ma-1" }, { id: "a2", maId: "ma-2" }],
    lohnabzuege: [{ id: "l2", maId: "ma-2", maName: "Bert Beispiel", betrag: 55 }], konten: { "ma-2": { saldo: -55 } } },
  "state:notation": { bewertungEreignisse: [{ id: "e2", mitarbeiterId: "ma-2", delta: -3 }], stellungnahmen: [], notenVorschlaege: [] },
  "state:fuhrpark": { fahrzeuge: [{ id: "f1", mitarbeiterId: "ma-2" }], fuehrerscheine: { "ma-2": { klasse: "C" } } },
  // 27.10.2026 (R3.2) — gehalt2 a un type NON médical (040820 : un type introuvable compte comme médical).
  "state:verwaltung": { maDokumente: [{ id: "d2", mitarbeiterId: "ma-2" }, { id: "gehalt2", mitarbeiterId: "ma-2", typId: "t-gehalt" }],
    dokumentTypen: [{ id: "t-gehalt", kategorie: "lohn" }], urlaubKonto: { "ma-2": { anspruch: 24 } } },
  "state:antraege": [{ id: "an2", maId: "ma-2", name: "Bert Beispiel", typ: "krank", von: "2026-10-20" }],
  "state:sonstige_antraege": [{ id: "so2", maId: "ma-2", typ: "vorschuss", betrag: 300 }],
  "state:eventlog": [{ id: "ev2", aktion: "x", details: { maId: "ma-2" } }],
  "app:stammdaten": { mitarbeiter: [{ id: "ma-2", name: "Bert Beispiel", pin: "1234", tel: "0170" }] },
  "state:finanzen": { erloese: [{ id: "r1", betrag: 1000 }] },
  "state:lohnsaetze": { "ma-2": { satz: 19 } },
  // 27.10.2026 (R3.2) — une akte avec un AU, un accès médical et un montant (Inhaber : qm lit sans €/santé).
  "state:personalakte": { dokumente: { au2: { typ: "au", medizinisch: true, dateiId: "f-au-bert", fname: "AU_Bert.pdf", notiz: "krank" },
    gehalt2: { typ: "gehalt", betrag: 2345, notiz: "Gehaltsnachweis" } }, medizinischZugriffe: [{ id: "z2", maId: "ma-2" }] },
};
// 27.10.2026 — clés « demo: » : mêmes règles (app_state_grundschluessel), aucune donnée réelle touchée.
// 27.10.2026 — « ziele » vit dans state:koordination (pas de clé state:ziele) : hors sonde, voir A1 du document.
const SCHREIB_PROBE = ["state:notation", "state:fuhrpark", "state:material", "state:anschlaege"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const liestZeile = (d, key) => als(KONTO[d], async () => {
  const r = await q("select value from public.app_state where key = $1", [key]);
  return r.length ? JSON.parse(r[0].value) : null;
});
async function schreibtZeile(d, key) {
  try {
    return (await als(KONTO[d], () => q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key",
      [key, JSON.stringify({ ueberschrieben: d })]))).length === 1;
  } catch { return false; }
}

const M = { lesbar: {}, schreibbar: {}, eigenTeil: {}, rollen: {}, rechte: {}, eigen: new Set(), nurMa: new Set(), teil: new Set(), maRegel: [] };
const hat = (d, recht) => (M.rechte[srv(d)] || new Set()).has(recht);
const maRegel = (k) => M.maRegel.some((p) => p === k || (p.endsWith("*") && k.startsWith(p.slice(0, -1))));
// 27.10.2026 (R3.2) : le menu suit `ansicht.<vue>` de role_permissions (roles.js#ansichtenVon), table posée en beforeAll.
const menueVon = (d) => (d === "mitarbeiter" ? [] : ansichtenVon(d));
const tabFehlt = (d, v) => (ANSICHT_DATEN[v]?.tab || []).filter((p) => !hat(d, p));

function zelle(d, [, keys, tabs, views]) {
  const ma = d === "mitarbeiter";
  let L;
  if (keys.length) {
    const ja = keys.filter((k) => M.lesbar[d][k]);
    L = ja.length === keys.length ? "L" : ja.length ? "l" : keys.some((k) => M.eigenTeil[d][k]) ? "e" : "–";   // 27.10.2026 (R3.2) : « e » = la projection RENVOIE une part (040820 : lesen_mit)
  } else L = tabs.every((p) => hat(d, p)) ? "L" : "–";
  let S = "–";
  const k0 = keys[0];
  if (k0) {
    const sb = M.schreibbar[d][k0];
    S = ma ? (maRegel(k0) && (sb || M.eigen.has(k0)) ? "s" : "–") : sb ? (M.teil.has(k0) ? "s" : "S") : "–";
  }
  const meine = views.filter((v) => menueVon(d).includes(v));
  const Me = ma ? "·" : meine.length ? "M" : "–";
  return L + S + Me + (Me === "M" && meine.some((v) => tabFehlt(d, v).length) ? "ᵗ" : "");
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, d, ref] of [[KONTO.mitarbeiter, "mitarbeiter", "ma-1"], [MA2, "ma2", "ma-2"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, d + "@r16.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, d + "@r16.test", ref, ref === "ma-1" ? "Anna Muster" : "Bert Beispiel"]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@r16.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@r16.test", d]);
  }
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  for (const k of SCHREIB_PROBE)
    await q("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", ["demo:" + k]);

  const rp = await q("select rolle::text rolle, permission from public.role_permissions");
  for (const r of rp) (M.rechte[r.rolle] ??= new Set()).add(r.permission);
  setRechteZeilen(rp);
  for (const r of await q("select grundschluessel g from public.app_state_eigen_spec")) M.eigen.add(r.g);
  // 19.11.2026 (A.mig, T45.3 / 20261119100100) : une spec qui ne porte QUE la part « ma » ne donne rien à une session Dispo
  // (app_state_eigen_spec_fuer : spec - dispo - ma - ma_schalter = {} → null) ; pour un profil Dispo, ce n'est pas une part.
  for (const r of await q("select grundschluessel g from public.app_state_eigen_spec where spec ? 'ma' and not (spec ? 'dispo') and (spec - 'ma' - 'ma_schalter') = '{}'::jsonb")) M.nurMa.add(r.g);
  // 27.10.2026 (R3.2) — une clé projetée sans ligne rend null à tous : on pose une ligne vide pour mesurer la part.
  for (const k of M.eigen) await q("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", [k]);
  for (const r of await q("select grundschluessel g from public.app_state_teilrecht where scharf")) M.teil.add(r.g);
  M.maRegel = (await q("select muster from public.app_state_ma_schreibregel")).map((r) => r.muster);
  const keys = new Set(["state:lohnsaetze", "state:lohnkonditionen", "state:sonstige_antraege", ...SCHREIB_PROBE,
    "backup:admin_reset:latest", "state:personalakte", "state:monatsabschluss", "state:zeitbefunde"]);
  for (const [, ks] of DOMAENEN) ks.forEach((k) => keys.add(k));
  for (const a of Object.values(ANSICHT_DATEN)) a.kv.forEach((k) => keys.add(k));
  for (const d of ROLLEN) {
    M.lesbar[d] = {}; M.schreibbar[d] = {}; M.eigenTeil[d] = {};
    await als(KONTO[d], async () => {
      M.rollen[d] = (await q("select public.aktuelle_rollen() r"))[0].r;
      for (const k of keys) {
        const r = (await q("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [k]))[0];
        M.lesbar[d][k] = r.l; M.schreibbar[d][k] = r.s;
        if (M.eigen.has(k) && !r.l) M.eigenTeil[d][k] = (await q("select public.app_state_eigen_lesen($1) e", [k]))[0].e != null;
      }
    });
  }
}, 300000);
afterAll(async () => { setRechteZeilen([]); if (db) await db.close(); });

const LOHN_JE_PERSON = ["master", "chefin", "lohn"];
const dispoMit = (key) => ALLE_PROFILE.filter((d) => M.lesbar[d][key]);
// 27.10.2026 (R3.2) — A7 mesuré sur 117734d79 : todosall réparé (030700). Restent, VOULUS : medizinisch
// (santé masquée, Inhaber) et diagnose (config.write = écriture, la vue s'ouvre nurLesen).
const A7_GEWOLLT = { qm: ["diagnose", "medizinisch"] };
// 27.10.2026 (R3.2, 3b7963886) — A12 : qm garde les menus Lohn (ansicht.*) mais plus aucun lohn.* (coordination :
// « personenbezogene Ganz-Zeilen-Rechte für QM ausnehmen »). DÉCISION (coordination) : les pages Lohn par personne
// restent SANS donnée (un avis à la place, voulu) ; l'AGRÉGAT state:lohnkosten se lit comme le statistiker.
const A12_QM_LOHN = ["lohnauto", "loehne", "lohn", "lohnmonat"];
const A12_KV = ["qm:lohnauto state:buero", "qm:lohnauto state:nachweis", "qm:loehne state:lohnkonfig", "qm:loehne state:nachweis",
  // 27.10.2026 A12 (coordination) : « state:lohnkosten (Aggregat) für qm lesbar » — personalkosten.select rendu.
  "qm:lohn state:lohnkonfig", "qm:lohn state:nachweis",   // 13.11.2026 L-D7 v2 : state:lohnfreigabe est projetée (20261113433000) — lue « en part », plus un refus
  "qm:lohnmonat state:nachweis"];
const A12_AGGREGAT = ["qm:statkosten state:lohnkosten"];
const BEKANNT_A7 = { qm: [...A12_QM_LOHN, "diagnose", "medizinisch"] };
// 27.10.2026 (R3.2, 3b7963886) — coordination : qm garde dokumentation/koordination (Audit-Probe, Nachfassen), pas
// dokument-senden ; dokumentation.write est le droit de la TABLE miroir — qm écrit la clé KV (schreiben.dokumentation).
// 27.10.2026 R3.3 Inhaber-Entscheid : + schreiben.akte (Migration 20261029144000) — trois, plus deux.
const A6_QM_FEHLT = ["dokumentation.write", "schreiben.akte", "schreiben.dokument-senden", "schreiben.dossier"];   // 28.10.2026 · Koordinator 28.10, 13:3x (PR #18) : neue Domäne dossier, qm verpasst vier statt drei Schreibrechte — Lücke state:dossiers ohne Matrixzeile geschlossen (20261030280000)
const A6_QM_LESEN = ["dokumentation.select", "mitarbeiter.select", "plan.select"];
// 27.10.2026 (R3.2) — A11 : la Diagnose de qm (nurLesen) charge la sauvegarde ; le serveur la lui cache, VOULU
// (€ je Person dedans). La vue le dit au lieu de « aucune sauvegarde » (30d8b12cb).
const BEKANNT_A11 = ["qm:diagnose backup:admin_reset:latest"];
const menueOhneTabelle = () => Object.fromEntries(ALLE_PROFILE
  .map((d) => [d, menueVon(d).filter((v) => tabFehlt(d, v).length)]).filter(([, l]) => l.length));

describe("W4 · les 16 rôles contre Release 3.2", () => {
  it("① aucun rôle ne tombe sur « else null » : rôle serveur, droits, profil Dispo", async () => {
    expect(new Set(ROLLEN).size).toBe(16);
    expect([...ALLE_PROFILE].sort()).toEqual(ROLLEN.filter((d) => d !== "mitarbeiter").sort());
    for (const d of ALLE_PROFILE) {
      expect((await q("select public.rolle_aus_drole('dispo', $1)::text r", [d]))[0].r, d).toBe(srv(d));
      expect(M.rollen[d], d).toEqual([srv(d)]);
      expect((M.rechte[srv(d)] || new Set()).size, d).toBeGreaterThan(0);
    }
    expect(M.rollen.mitarbeiter).toEqual(["mitarbeiter"]);
    expect(M.rechte.mitarbeiter).toBeUndefined();   // il lit par projection, écrit entrée par entrée
    const profil = (await q("select drole from public.app_state_dispo_profil")).map((r) => r.drole).sort();
    expect(profil).toEqual([...ALLE_PROFILE].sort());
    for (const r of await q("select bereich, drole from public.app_state_bereich_standard"))
      expect(ALLE_PROFILE, `${r.bereich} ${r.drole}`).toContain(r.drole);
    for (const [b, v] of Object.entries(SCHREIB_BEREICHE)) for (const d of v.standard) expect(ALLE_PROFILE, b).toContain(d);
  });

  it("② la table Rôle × Domaine est celle du document", () => {
    expect(Object.keys(ERWARTET)).toEqual(DOMAENEN.map((x) => x[0]));
    for (const dom of DOMAENEN) {
      const ist = ROLLEN.map((d) => zelle(d, dom)).join(" ");
      expect(ist, dom[0]).toBe(ERWARTET[dom[0]]);
    }
  });

  const kvFehlt = () => {
    const fehlt = [];
    for (const d of ALLE_PROFILE) for (const v of menueVon(d)) {
      if (OHNE_DATEN.includes(v)) continue;
      const a = ANSICHT_DATEN[v];
      if (!a) { fehlt.push(`${d}:${v} ohne Abbildung`); continue; }
      // 27.10.2026 — une clé à projection serveur se lit « en part » par tout compte (kvEigen.js, supabase.js) : pas un refus.
      for (const k of a.kv) if (!M.lesbar[d][k] && !(M.eigen.has(k) && !M.nurMa.has(k))) fehlt.push(`${d}:${v} ${k}`);   // 19.11.2026 (T45.3) : une part « ma » seule n'est pas une part Dispo
    }
    return fehlt;
  };
  it("③ aucun menu dont le serveur refuse la donnée (KV) — les 15 profils, hors A11 et A12", () => {
    expect(kvFehlt()).toEqual([...A12_KV, ...BEKANNT_A11]);
  });
  // 27.10.2026 — Koordinator-Entscheid A12 : « QM behält die Menüs … aber ohne personenbezogene Beträge … Keine
  // maskierte Lohn-Projektion in 3.2 » ; (1) state:lohnkosten lesbar, (2) wo die Lesung verweigert wird, ein klarer
  // Hinweis. Le cas mesure donc : statkosten a ses données ; chaque refus restant est sur un menu Lohn, et ce
  // menu porte le bandeau « Beträge je Person nur für Lohn, Geschäftsführung und Administrator ».
  it("A12 · mittel : qm-Menüs Lohn — Statkosten mit Daten, Lohn/Lohnmonat/Löhne/Lohnauto mit Hinweis statt leer", () => {
    const qmFehlt = kvFehlt().filter((x) => x.startsWith("qm:") && !BEKANNT_A11.includes(x));
    expect(qmFehlt.filter((x) => x.startsWith("qm:statkosten "))).toEqual([]);
    expect(M.lesbar.qm["state:lohnkosten"]).toBe(true);   // 952392e55 : l'agrégat comme le statistiker
    expect(kvFehlt().filter((x) => A12_AGGREGAT.includes(x))).toEqual([]);
    expect([...new Set(qmFehlt.map((x) => x.slice(3).split(" ")[0]))].filter((v) => !A12_QM_LOHN.includes(v))).toEqual([]);
    const app = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    for (const v of A12_QM_LOHN)
      expect(app, v).toMatch(new RegExp(`view==="${v}"&&<><LohnBetragHinweis drole=\\{drole\\}(?: schirm="lohnauto")?/>`));
    const hinweis = fs.readFileSync(new URL("../../modules/lohn/components/LohnBetragHinweis.jsx", import.meta.url), "utf8");
    expect(hinweis).toContain("Beträge je Person nur für Lohn, Geschäftsführung und Administrator");
  });
  // 27.10.2026 — le rendu est prouvé par w4-diagnose-sicherung-nur-admin.test.jsx ; ici, l'ancre dans la vue.
  it("A11 · niedrig : qm-Diagnose (nurLesen) sagt « nur für den Administrator » statt « keine Sicherung »", () => {
    const quelle = fs.readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    expect(quelle).toMatch(/!resetBackup && props\.nurLesen && <span data-testid="dg-sicherung-nur-admin">/);
    expect(quelle).toContain("Inhalt nur für den Administrator");
  });

  it("③ A7 est exactement la liste du document (rien de neu)", () => {
    expect(menueOhneTabelle()).toEqual(BEKANNT_A7);
  });
  it("A7 · Menü ⇒ Tabellen-Leserecht (3.2 : qm todosall über todos.alle_lesen, 030700)", () => {
    const rest = Object.fromEntries(Object.entries(menueOhneTabelle())
      .map(([d, l]) => [d, l.filter((v) => !(A7_GEWOLLT[d] || []).includes(v) && !(d === "qm" && A12_QM_LOHN.includes(v)))])
      .filter(([, l]) => l.length));   // A12 : écart à part
    expect(rest).toEqual({});
  });

  it("④ € je Person, Personalakte, Sicherungen : la ligne entière aux seuls ayants droit", () => {
    expect(dispoMit("state:monatsabschluss")).toEqual(LOHN_JE_PERSON);
    expect(dispoMit("state:zeitbefunde")).toEqual(LOHN_JE_PERSON);
    // 27.10.2026 (R3.2) : la ligne ENTIÈRE reste à personal.select ; qm lit par projection (personal.akte_lesen, 040820) : ④b.
    expect(dispoMit("state:personalakte")).toEqual(["master", "chefin", "verwaltung"]);
    expect(dispoMit("backup:admin_reset:latest")).toEqual(["master", "chefin"]);
    for (const k of ["state:monatsabschluss", "state:zeitbefunde"]) expect(M.eigen.has(k), k).toBe(true);
  });

  // 27.10.2026 — INHABER-ENTSCHEID (coordination) : « QM liest die Personalakte, aber OHNE € und OHNE
  // Gesundheit (Projektion) ». Construit par la Rechte-Einheit sur fix/r32-rechte-integration : rouge voulu d'ici là.
  it("④b · qm liest die Personalakte ohne € und ohne Gesundheit (Projektion 040820, personal.akte_lesen 030800)", async () => {
    const ganz = await liestZeile("qm", "state:personalakte");
    const v = ganz ?? (await als(KONTO.qm, () => q("select public.app_state_eigen_lesen('state:personalakte') r")))[0].r;
    expect(v, "qm sieht die Akte").toBeTruthy();
    expect(JSON.stringify(v)).toMatch(/gehalt2|Gehaltsnachweis/);
    expect(JSON.stringify(v)).not.toMatch(/2345|AU_Bert|f-au-bert|krank|"z2"/);
  });

  // 27.10.2026 — Release 3.2 : 20261027040800 arme l'interrupteur des fichiers de santé.
  it("④ santé : personal.gesundheit_lesen nommé, fichiers armés en 3.2 (040800)", async () => {
    const wer = Object.keys(M.rechte).filter((r) => M.rechte[r].has("personal.gesundheit_lesen")).sort();
    expect(wer).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung", "teamleiter", "verwaltung"]);
    const z = (await q("select scharf from public.app_state_lesematrix where grundschluessel = '#gesundheitsdateien'"))[0];
    expect(z.scharf).toBe(true);
  });

  it("④ le Mitarbeiter ne lit aucune ligne personnelle entière ; sa part sans collègue", async () => {
    for (const k of ["state:fuelreq", "state:notation", "state:fuhrpark", "state:verwaltung", "state:monatsabschluss",
      "state:zeitbefunde", "state:personalakte", "state:lohnsaetze", "state:nachweis", "state:lohnkosten", "backup:admin_reset:latest"])
      expect(M.lesbar.mitarbeiter[k], k).toBe(false);
    for (const k of ["state:fuelreq", "state:notation", "state:fuhrpark", "state:verwaltung"]) {
      const r = await als(KONTO.mitarbeiter, () => q("select public.app_state_eigen_lesen($1) r", [k]));
      expect(JSON.stringify(r[0].r), k).not.toMatch(/ma-2|Bert/);
    }
  });

  it("⑤ écriture : paie, Personalakte, sauvegardes ; le Mitarbeiter n'écrit pas le blob", () => {
    const schreibt = (k) => ALLE_PROFILE.filter((d) => M.schreibbar[d][k]);
    expect(schreibt("state:monatsabschluss")).toEqual(LOHN_JE_PERSON);
    expect(schreibt("state:personalakte")).toEqual(["master", "chefin", "verwaltung"]);
    expect(schreibt("backup:admin_reset:latest")).toEqual(["master", "chefin"]);
    expect(schreibt("state:lohnsaetze")).toEqual(LOHN_JE_PERSON);
    for (const k of ["state:fuelreq", "state:notation", "state:fuhrpark", "state:verwaltung", "state:monatsabschluss", "state:personalakte"])
      expect(M.schreibbar.mitarbeiter[k], k).toBe(false);
  });

  it("⑤ les Bereiche du serveur = ceux du client (mêmes profils)", async () => {
    const st = {};
    for (const r of await q("select bereich, drole from public.app_state_bereich_standard")) (st[r.bereich] ??= []).push(r.drole);
    for (const [b, l] of Object.entries(st)) {
      expect(SCHREIB_BEREICHE[b], b).toBeDefined();
      expect([...l].sort(), b).toEqual([...SCHREIB_BEREICHE[b].standard].sort());
    }
  });

  // ---------- les écarts du document, prouvés (passent tant qu'ils existent) ----------
  it("A1 · mesuré : un profil hors Bereich écrit des clés sans ligne de schreibmatrix", async () => {
    expect(await schreibtZeile("material", "demo:state:notation")).toBe(false);
  });
  // 27.10.2026 — les Bereiche dont le client écrit vraiment la clé (RLS-Schreiben, 12436c2d7) :
  // notation aussi par la Durchführung (bewertungEinmalig) et le plan ; fuhrpark/material aussi par
  // la Verwaltung (mitarbeiterEntfernt) et la cascade Baustelle (plan).
  it("A1 · hoch : state:notation/fuhrpark/material/anschlaege nur für die schreibenden Bereiche", async () => {
    const BEREICHE = { "state:notation": ["notation", "durchfuehrung", "plan"], "state:fuhrpark": ["fuhrpark", "verwaltung", "plan"],
      "state:material": ["material", "verwaltung", "plan"], "state:anschlaege": ["anschlaege"] };
    const darf = (d, k) => BEREICHE[k].some((b) => SCHREIB_BEREICHE[b].standard.includes(d));
    const durch = [];
    for (const k of SCHREIB_PROBE) for (const d of ALLE_PROFILE)
      if (!darf(d, k) && await schreibtZeile(d, "demo:" + k)) durch.push(`${d}:${k}`);
    expect(durch).toEqual([]);
  });

  it("A2 · mesuré : state:fuelreq entier pour master/chefin/kraftstoff/lohn seuls, les autres par projection (040770)", () => {
    expect(dispoMit("state:fuelreq")).toEqual(["master", "chefin", "kraftstoff", "lohn"]);
  });
  it("A2 · hoch : Lohnabzüge € je Person (state:fuelreq) nur master/chefin/lohn/kraftstoff", async () => {
    const sehen = [];
    for (const d of ALLE_PROFILE.filter((x) => ![...LOHN_JE_PERSON, "kraftstoff"].includes(x))) {
      const v = await liestZeile(d, "state:fuelreq");
      if (v && Array.isArray(v.lohnabzuege) && v.lohnabzuege.some((l) => l.betrag != null)) sehen.push(d);
    }
    expect(sehen).toEqual([]);
  });

  // 27.10.2026 — reste de A2 mesuré sur fix/r31-stammdaten-pin (63f96c63b) : le solde par personne.
  it("A2b · hoch : Kraftstoff-Konten (Saldo € je Person) nur master/chefin/lohn/kraftstoff", async () => {
    const sehen = [];
    for (const d of ALLE_PROFILE.filter((x) => ![...LOHN_JE_PERSON, "kraftstoff"].includes(x))) {
      let v = await liestZeile(d, "state:fuelreq");
      if (!v) { const r = await als(KONTO[d], () => q("select public.app_state_eigen_lesen($1) r", ["state:fuelreq"])); v = r[0].r && JSON.parse(r[0].r.value); }
      if (v && v.konten && Object.values(v.konten).some((k) => k && k.saldo != null)) sehen.push(d);
    }
    expect(sehen).toEqual([]);
  });

  it("A3 · hoch : der Mitarbeiter liest keine Anträge (Krank, Vorschuss) der Kollegen", async () => {
    const a = await liestZeile("mitarbeiter", "state:antraege");
    const s = await liestZeile("mitarbeiter", "state:sonstige_antraege");
    expect(JSON.stringify([a, s])).not.toMatch(/ma-2|Bert/);
  });

  // r35 (27.10.2026, 20261029180500) : notation/fuhrpark/verwaltung geschlossen — *.daten_lesen auf die
  // Menü-Inhaber zurückgeschnitten, ohne Menü die Dispo-Projektion. Benannte Ausnahmen am RECHT (Lesezeile « a|b ») :
  // schreiben.durchfuehrung (bucht Bewertungen in notation), schreiben.abschluss (Monatsabschluss archiviert alle Bücher)
  // — heute über die Menü-Inhaber hinaus nur lohn.
  const A4_BEDARF = { "state:notation": ["notation"], "state:fuhrpark": FZ,
    "state:verwaltung": ["dokumente", "schulungen", "urlaubverw", "psakleidung", "kosten", "medizinisch", "stamm"] };
  const A4_AUSNAHME = ["lohn:state:notation", "lohn:state:fuhrpark"];   // QCM B7 b (30.10.2026) : lohn:state:verwaltung n est plus une exception — il porte le menu « Urlaub »
  const a4Ohne = (bedarf) => {
    const ohne = [];
    for (const [k, views] of Object.entries(bedarf))
      for (const d of dispoMit(k)) if (!views.some((v) => menueVon(d).includes(v))) ohne.push(`${d}:${k}`);
    return ohne;
  };
  it("A4 · mittel : notation/verwaltung/fuhrpark nur lesbar mit Menü-Bedarf (Ausnahme benannt)", () => {
    expect(a4Ohne(A4_BEDARF)).toEqual(A4_AUSNAHME);
    expect(hat("lohn", "schreiben.durchfuehrung"), "Grund der Ausnahme (notation)").toBe(true);
    expect(hat("lohn", "schreiben.abschluss"), "Grund der Ausnahme (Monatsabschluss)").toBe(true);
  });
  // r35 : der Journal-Teil bleibt offen, bis Schritt 3 von docs/BETRIEB-VERLAUF-TABELLE.md die Lesezeile
  // state:eventlog* (ansicht.verlauf, 20261029180400) scharf schaltet.
  // S1 (03.11.2026) : 20261103180290 (EIN) arme la ligne — l'écart A4 (journal) est fermé.
  it("A4 · mittel : Journal nur lesbar mit Menü-Bedarf (armé par S1)", () => {
    expect(a4Ohne({ "state:eventlog": ["verlauf"] })).toEqual([]);
  });

  it("A5 · mittel : Stundensätze je Person nur master/chefin/lohn (qm, einsatzleiter)", () => {
    expect(dispoMit("state:lohnsaetze")).toEqual(LOHN_JE_PERSON);
    expect(dispoMit("state:lohnkonditionen")).toEqual(LOHN_JE_PERSON);
  });

  it("A6 · mesuré : qm manque exactement quatre ÉCRITURES que les 14 autres ont (voulu, coordination 27.10 ; + dossier, Koordinator 28.10 13:3x)", () => {
    const andere = ALLE_PROFILE.filter((d) => d !== "qm").map((d) => M.rechte[srv(d)]);
    const gemein = [...andere[0]].filter((p) => andere.every((s) => s.has(p)));
    expect(gemein.filter((p) => !hat("qm", p)).sort()).toEqual(A6_QM_FEHLT);
  });
  it("A6 · mittel : qm hat plan.select, mitarbeiter.select, dokumentation.select (.write : QM liest nur)", () => {
    for (const p of A6_QM_LESEN) expect(hat("qm", p), p).toBe(true);
  });

  // r35 (27.10.2026) : app:stammdaten (projection) et state:finanzen (false) sont déjà fermés ; reste le journal,
  // dont la ligne state:eventlog* (ansicht.verlauf, 20261029180400) arrive DÉSARMÉE — elle s'arme à l'étape 3 de
  // docs/BETRIEB-VERLAUF-TABELLE.md, après la reprise du KV et read_from.verlauf = tables. Jusque-là : it.fails.
  // S1 (03.11.2026) : 20261103180290 (EIN) — l'écart A8 est fermé.
  it("A8 · niedrig : der Mitarbeiter liest Journal, Stammdaten, Erlöse nicht ganz (armé par S1)", () => {
    for (const k of ["state:eventlog", "app:stammdaten", "state:finanzen"]) expect(M.lesbar.mitarbeiter[k], k).toBe(false);
  });

  it("A9 · niedrig : rolle_v2 kennt die 15 Profile", async () => {
    for (const d of ALLE_PROFILE) expect((await q("select public.rolle_v2($1) r", [d]))[0].r, d).toBe(srv(d));
  });

  // r34 (27.10.2026) : geschlossen — qm steht in ROLLEN_DEF (roles.js, zeilenneutral).
  it("A10 · niedrig : ROLLEN_DEF (Demo-PIN) kennt qm", () => {
    expect(Object.keys(ROLLEN_DEF)).toContain("qm");
  });

  // 27.10.2026 — SOLL du Inhaber (document, section 7).
  it("S1 · Administrator hat alle Rechte (3.1 : lohnklaerung.antworten, material.status, personalkosten.select fehlten)", () => {
    const alle = new Set(Object.values(M.rechte).flatMap((s) => [...s]));
    expect([...alle].filter((p) => !hat("master", p)).sort()).toEqual([]);
  });
  it("S2 · QM sieht alle Menüs (3.1 : 35 von 68 ; 3.2 : 68, nur lesend)", () => {
    expect(menueVon("master").filter((v) => !menueVon("qm").includes(v))).toEqual([]);
  });
});
