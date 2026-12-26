// ============================================================
//  TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026) — nom de table (tel que la sonnette du serveur le dit, migration 20261224024000) → racines des requêtes qui la montrent.
//  Pur, sans import. Premier motif qui va gagne, du plus précis au plus large. Une table sans requête rend [] : ses écrans écoutent par `useTabellenRunde`.
//  Le banc src/data/__tests__/tabellen-klingel-1226.test.js tient chaque table de la migration à une entrée.
// ============================================================
const CHAT = [["chat"], ["chat-unread"], ["chat-abt-ma"], ["chat-abt-buero"]], ANFORDERUNG = [["frisch", "anforderungen"], ["c2", "anforderungen"]];
export const TABELLEN_ZIELE = Object.freeze([
  [/^notifications$/, [["notifications"], ["postfach"]]],
  [/^alle_kanal_profil$/, [["alle-profil"]]],
  [/^team_alle_/, [["team-alle"], ["chat-unread"]]],
  [/^team_gruppen/, [["team-gruppen-meine"], ["chat-unread"]]],
  [/^team_reaktionen$|^ma_chat_|^dispo_|^team_(anzeigename|eingaenge|schulungen|checkin_)/, []],
  [/^team_anforderung|^smart_relais$/, ANFORDERUNG],
  [/^team_tausch$/, [...ANFORDERUNG, ["sonstige_antraege"]]],
  [/^nachrichten$/, CHAT],
  [/^ma_checkin_status$/, [["sonstige_antraege", "checkin_status"]]],
  [/^ma_plan_geoeffnet$/, [["bestaetigung", "plan-geoeffnet"]]],
  [/^zuweisungen$/, [["bestaetigung"], ["unbestaetigt"]]],
  [/^planungs_faelle$/, [["planungsfaelle"], ["einsatzsteuerung", "faelle"]]],
  [/^arbzg_ausnahmen$|^vertrag_kontingent_freigaben$/, [["einsatzsteuerung"]]],
  [/^netz_signal_regler$|^zwilling_frist$/, [["zwilling-ma"], ["fuhrpark"]]],
  [/^zwilling_vertretung$|^tagesbericht_(funktionen|zuordnungen|ablaeufe)$/, [["tagesbericht"], ["zwilling-ma"], ["n3", "traegerOhneRecht"]]],
  [/^tagesbericht_/, [["tagesbericht"], ["zwilling-ma"]]],
  [/^netz_|^zwilling_/, [["zwilling-ma"]]],
  [/^kraftstoff_|^tankbelege$|^geld_/, [["kraftstoff"], ["ln", "tankbelegzuordnung"]]],
  [/^lohn_/, [["lohn"], ["nachweis"], ["abschluss"]]],
  [/^material_lohnabzuege$/, [["lohn"], ["material"]]],
  [/^kosten_zuordnungen$/, [["fin"], ["statistik"]]],
  [/^verfuegbarkeit_woche/, [["verfuegbarkeit-woche"]]],   // A4 26.12 : « Wer ist da? »
  [/^standardwerte$|^betriebswerte_verlauf$/, [["fuhrpark"]]],
  [/^bautagebuch_eintraege$|^projekt_dokumentation$/, [["projekte"]]],
  [/^psa_ausgaben$/, [["verwaltung"]]],
  [/^arbeitsunfaelle$/, [["verwaltung"], ["n3", "verbandbuch"]]],   // RADAR 26.12 : la règle « Unfallanzeige » lit le Verbandbuch sous sa propre clé (hooks/useC2Quellen.js)
  [/^ln_mail_/, [["ln"], ["admin-morgen"]]],
  [/^leistungsnachweise$|^ln_/, [["ln"]]],
  [/^audit_probe_ablage$/, [["smart", "audit-probe-lage"]]],   // 20261226011400 : le Compliance-Radar
  [/^papierkorb$/, [["papierkorb"], ["fahrgemeinschaft", "papierkorb"], ["sonstige_antraege", "papierkorb"]]],
  [/^fahrzeug/, [["fuhrpark"], ["kraftstoff"]]],
  [/^rechte_je_konto$|^v2_baustelle_sicht_1220$|^sicherungen$|^divergenz_marken$/, [["admin-morgen"]]],
]);
/** Les racines d'une table ; null : inconnue de la carte (le banc l'interdit). */
export function zieleDerTabelle(name) { const z = TABELLEN_ZIELE.find(([m]) => m.test(name)); return z ? z[1] : null; }
/** Les tables des réglages du Zwilling et du réseau : un changement passe par `einstellungGeaendert` (niveaux, délais et objectifs relus d'abord, puis chaque écran prévenu). */
export const istReglerTabelle = (n) => /^(netz_(?!motor_(aktionen|vorgaenge)|schritt_teile)|standardwerte|betriebswerte_verlauf)/.test(n) || /^zwilling_(ablauf_stufe|autonomie|bereich_stopp|frist|katalog|profil|regler|schutz|schwelle|selbst|soll|stufe5|vertretung)/.test(n);
