// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LA CARTE DES MODULES.
//
//  Inhaber (via coordination) : « Der Administrator muss einem Profil MODULE
//  manuell hinzufügen und entfernen können, je Modul mit Modus: Lesen,
//  Schreiben oder Lesen + Schreiben (plus kein Zugriff) ». Un module = une vue
//  du menu (`ansicht.<vue>`). Pour chaque module :
//    liest    les droits serveur que la vue LIT (tables, RLS) — la base est la
//             table des domaines de la Rollen-Prüfung (fix/r31-rollen-16,
//             docs/W4-ROLLEN-16.md §2, DOMAENEN : clé KV → droit de table →
//             vues) ;
//    schreibt les domaines d'écriture (`schreiben.<bereich>`) que ses gestes
//             passent à la garde (torWache) — relevés porte par porte.
//  Ce fichier ne décide RIEN : la seule source reste role_permissions. Il dit
//  quelles lignes un « mode » pose ou retire. Feuille sans import (roles.js
//  et rechteSpeicher.js le lisent).
//
//  Les domaines transverses (meldungen, lesequittung, nachrichten hors msgs,
//  dokument-senden, akte, kette, erfahrung, sakra) ne sont rattachés à aucun
//  module : ils servent partout, ils se règlent dans « ALLE RECHTE ».
// ============================================================
/** Koordination 27.10.2026 (Fachentscheid « GEBEN », exception fixe) : ni le
 *  couplage menu → droit, ni le mode « Lesen » ne donnent ces droits — paie,
 *  taux, santé, droits, config. Ils ont leur propre Haken dans ALLE RECHTE.
 *  lohn.select / lohnsatz.select : les mêmes montants et taux sous l'ancien nom.
 *  antraege.vorschuss_entscheiden (27.10.2026, Inhaber via RLS-Lesen, 040785) :
 *  accorder/refuser une avance — jamais par un menu ni un module. */
export const KOPPLUNG_NIE_LISTE = Object.freeze(["lohn.betraege_lesen", "sonder.verdienst_je_person",
  "lohn.saetze_lesen", "personal.gesundheit_lesen", "rechte.write", "config.write",
  "lohn.select", "lohnsatz.select", "antraege.vorschuss_entscheiden"]);

export const MODUL_KARTE = Object.freeze({
  // Planung
  plan:            { liest: ["plan.select"], schreibt: ["plan", "einsatz_freigabe"] },
  quartal:         { liest: ["plan.select"], schreibt: [] },
  bilanz:          { liest: ["plan.select"], schreibt: [] },
  // `dateien.select` couplé (27.10.2026, coordination ②) : le registre `dateien`
  // suit les règles des fichiers (040790) et la santé est armée (040800) —
  // une ligne `au` ne se lit plus par ce droit seul.
  datencenter:     { liest: ["dateien.select"], schreibt: ["dateien"] },
  postfach:        { liest: ["dateien.select"], schreibt: ["dateien", "tankbeleg_zuordnung"] },
  notation:        { liest: ["stellungnahmen.select", "notation.daten_lesen"], schreibt: ["notation"] },   // r35 : la clé entière suit le menu (A4)
  // Steuerung · Geschäftsführung · Statistik
  cockpit:         { liest: ["plan.select"], schreibt: [] },
  gfcockpit:       { liest: ["plan.select"], schreibt: [] },
  berichte:        { liest: ["berichte.select"], schreibt: ["berichte_lesen"] },
  entscheidungen:  { liest: [], schreibt: ["entscheidung", "entscheidung_vorschlag"] },
  monat:           { liest: [], schreibt: ["bestaetigung"] },   // MonatView : abschlussRepository.istGeschlossen (KV, sans montants) ; bestaetigungRepository.zuruecknehmen
  finanzen:        { liest: ["rentabilitaet.select"], schreibt: [] },
  rentab:          { liest: ["statistik.select", "rentabilitaet.select"], schreibt: [] },
  statzuord:       { liest: ["statistik.select"], schreibt: ["kosten"] },
  statkosten:      { liest: [], schreibt: [] },
  defizit:         { liest: ["statistik.select"], schreibt: [] },
  // Koordination
  koord:           { liest: [], schreibt: ["koordination"] },
  todosall:        { liest: ["todos.alle_lesen"], schreibt: ["koordination"] },   // 27.10.2026 A7 : lecture pure (030700)
  ziele:           { liest: [], schreibt: ["ziele"] },
  ueberwachung:    { liest: [], schreibt: ["koordination"] },
  todos:           { liest: [], schreibt: ["koordination"] },
  // Kraftstoff · Fuhrpark · Material · LN
  fuel:            { liest: ["kraftstoff.select"], schreibt: ["kraftstoff"] },
  fzliste:         { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzzuord:         { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzprotokoll:     { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzpostfach:      { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzfuehrerschein: { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzadac:          { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzwartung:       { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzereignis:      { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzfahrten:       { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzversicherung:  { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  fzkosten:        { liest: ["fuhrpark.select", "fuhrpark.daten_lesen"], schreibt: ["fuhrpark"] },
  material:        { liest: ["material.select"], schreibt: ["material"] },
  matverfolgung:   { liest: ["material.select"], schreibt: ["material"] },
  ln:              { liest: ["ln.select"], schreibt: ["ln", "ln_anforderung", "dokument_archivieren"] },
  speicher:        { liest: ["ln.select"], schreibt: [] },
  // Kommunikation
  wa:              { liest: ["whatsapp.select"], schreibt: [] },
  unbest:          { liest: ["durchfuehrung.select"], schreibt: ["bestaetigung"] },
  durchfuehrung:   { liest: ["durchfuehrung.select"], schreibt: ["durchfuehrung"] },
  msgs:            { liest: ["mitteilungen.select"], schreibt: ["nachrichten"] },
  antr:            { liest: [], schreibt: ["antraege"] },
  abwesenheiten:   { liest: [], schreibt: ["abwesenheit"] },
  // Lohn — lohn.select / lohnsatz.select sont KOPPLUNG_NIE : « Lesen » ouvre
  // la vue, les montants restent masqués ; le droit se donne dans ALLE RECHTE.
  lohnauto:        { liest: ["lohn.select"], schreibt: ["lohn"] },
  lohn:            { liest: ["lohn.select"], schreibt: ["lohn", "lohn_abzuege", "lohn_export"] },
  lohnmonat:       { liest: ["lohn.select"], schreibt: ["lohn", "buero", "zeitbefund"] },
  loehne:          { liest: ["lohnsatz.select"], schreibt: ["lohn"] },
  // Protokoll · Projekte · System
  dokumentation:   { liest: ["dokumentation.select"], schreibt: ["dokumentation"] },
  verlauf:         { liest: ["verlauf.select"], schreibt: ["verlauf"] },
  projekte:        { liest: ["projekte.select"], schreibt: ["projekte", "nachtrag", "nachtrag_entscheiden"] },
  diagnose:        { liest: [], schreibt: [] },
  // Verwaltung · Personal & Kosten — r35 (27.10.2026, A4) : verwaltung.daten_lesen (la clé entière) suit
  // ces menus ; sans eux, la projection Dispo (20261029180500). Idem fuhrpark.daten_lesen pour fz*.
  stamm:           { liest: ["mitarbeiter.select", "verwaltung.daten_lesen"], schreibt: ["verwaltung", "stammdaten_import"] },
  dokumente:       { liest: ["dokumente.select", "verwaltung.daten_lesen"], schreibt: ["verwaltung"] },
  schulungen:      { liest: ["schulungen.select", "verwaltung.daten_lesen"], schreibt: ["verwaltung"] },
  urlaubverw:      { liest: ["urlaub.select", "verwaltung.daten_lesen"], schreibt: ["verwaltung", "abwesenheit", "urlaubkonto"] },   // QCM B7 b (30.10.2026) : le compte de congés
  bestaetigungen:  { liest: ["plan.select"], schreibt: ["verwaltung"] },
  kosten:          { liest: ["kosten.select", "verwaltung.daten_lesen"], schreibt: ["verwaltung"] },
  psakleidung:     { liest: ["psa.select", "verwaltung.daten_lesen"], schreibt: ["verwaltung"] },
  medizinisch:     { liest: ["personal.gesundheit_lesen", "verwaltung.daten_lesen"], schreibt: ["verwaltung"] },
  // Unterkunft & Fahrten
  unterkunft:      { liest: ["unterkunft.select"], schreibt: ["unterkunft"] },
  fahrgemeinschaft:{ liest: ["fahrgemeinschaft.select"], schreibt: ["fahrgemeinschaft"] },
  // Qualität
  qmcockpit:       { liest: [], schreibt: ["qm_freigabe", "nachfassen"] },
  abweichungen:    { liest: [], schreibt: ["nichtkonformitaet", "nichtkonformitaet_massnahme", "nichtkonformitaet_abschluss", "nichtkonformitaet_melden"] },
  auditmappe:      { liest: [], schreibt: ["audit_mappe"] },
  // Team · Smart (sans données propres)
  konto:           { liest: [], schreibt: [] },
  showroom:        { liest: [], schreibt: [] },
  assistent:       { liest: [], schreibt: [] },
  lage:            { liest: [], schreibt: [] },
});
