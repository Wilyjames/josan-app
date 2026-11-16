// ============================================================
//  27.10.2026 · W4 « Lese-Umstellung » — D'OÙ CHAQUE CLÉ MIROITÉE SE RELIT.
//
//  POURQUOI. Les copies serveur (KV_SPIEGEL, quellenRegister.js) remplissent
//  une table par domaine, une ligne par entité, mais aucune lecture ne s'y
//  branchait : l'écran lisait toujours le bloc app_state. Ce registre dit,
//  par domaine de copie, comment la valeur KV se RECOMPOSE depuis ses lignes
//  (la même spécification `kv4_teile` que le miroir), et ce qui l'empêche
//  encore quand c'est le cas (`sperre`).
//
//  L'interrupteur est `app_config.read_from["kvs:<domaine>"]` = kv | dual |
//  tables (backendFlag.modusFuer). Préfixe `kvs:` : `read_from.chat`,
//  `read_from.ln`… désignent déjà les ANCIENNES branches v2 (nachrichten,
//  leistungsnachweise), que seul write_to=tables remplit — deux sens pour un
//  nom, c'était le piège du 24.07.
//
//  Module FEUILLE : aucun import. La migration 20261027060000 sème la même
//  table côté serveur (kv_lese_quellen) ; le banc w4-lese-quellen.test.js
//  exige que les deux disent la même chose.
// ============================================================

/** Préfixe des domaines de lecture dans app_config.read_from. */
export const LESE_PRAEFIX = "kvs:";

const L = (pfad, extra = {}) => ({ teil: "", pfad, form: "liste", ...extra });
const O = (pfad) => ({ teil: "", pfad, form: "objekt" });

// zeilen : « kv4 » = table de forme commune (quelle, teil, eintrag_id, daten) ;
// « eigen » = table à elle, relue par sa propre requête (migration).
// sperre : pourquoi la lecture tables n'est pas offerte (null = offerte).
// spiegel : le domaine de copie (KV_SPIEGEL) quand il n'a pas le nom du domaine de lecture.
export const KV_LESE_QUELLEN = Object.freeze({
  // --- Stammdaten, listes, caches (risque faible) ---------------------------
  geo: { schluessel: "geo:", praefix: true, spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "eigen", tabelle: "geo_cache", sperre: null },
  geoadr: { schluessel: "geoadr:", praefix: true, spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "eigen", tabelle: "geo_cache", sperre: null },
  route: { schluessel: "route:", praefix: true, spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "eigen", tabelle: "geo_cache", sperre: null },
  bareme: { schluessel: "state:bareme", spec: [L(["historie"], { id: ["abIso", "baremId"] })], zeilen: "eigen", tabelle: "bareme", sperre: null },
  dokumentregister: { schluessel: "state:dokumentregister", spec: [L([], { id: "wurzel" })], zeilen: "eigen", tabelle: "dokumentregister", sperre: null },
  dokumentregister_zeiger: { schluessel: "state:dokumentregister_zeiger", spec: [L([])], zeilen: "eigen", tabelle: "dokumentregister_zeiger", sperre: null },
  qualis: { schluessel: "state:qualis", spec: [L([])], zeilen: "kv4", tabelle: "ma_kv_qualis", sperre: null },
  dispoprofile: { schluessel: "state:dispoprofiles", spec: [O([])], zeilen: "eigen", tabelle: "dispo_profile", sperre: null },
  akten: { schluessel: "state:akten", spec: [L(["eintraege"], { id: "nummer" })], zeilen: "eigen", tabelle: "akten", sperre: null },
  dokumentationen: { schluessel: "state:dokumentationen", spec: [L(["eintraege"], { id: "id" })], zeilen: "eigen", tabelle: "dokumentationen", sperre: null },
  // 27.10.2026 perf : 8,7 Mo sur Staging — recomposer coûte des secondes par lecture et par écriture
  dokumente: { schluessel: "state:dokumente", spec: [L([])], zeilen: "eigen", tabelle: "ausgangsdokumente",
    sperre: "Wert zu groß (Staging 8,7 MB, 982 Dokumente): Form und Rekomposition kosten Sekunden je Schreiben/Lesen; die Tür liest > 1 MB ohnehin aus dem KV." },
  dossiers: { schluessel: "state:dossiers", spec: [L([])], zeilen: "eigen", tabelle: "dossiers", sperre: null },
  hinweise: { schluessel: "state:hinweise", spec: [O([])], zeilen: "kv4", tabelle: "baustellen_kv_hinweise", sperre: null },
  koordination: { schluessel: "state:koordination", zeilen: "kv4", tabelle: "koordination_kv_eintraege", sperre: null,
    spec: [{ teil: "todos", pfad: ["todos"], form: "liste" }, { teil: "ziele", pfad: ["ziele"], form: "liste" },
      { teil: "berichte", pfad: ["berichte"], form: "liste" }, { teil: "entscheidungen", pfad: ["entscheidungen"], form: "liste" },
      { teil: "entscheidungAufschuebe", pfad: ["entscheidungAufschuebe"], form: "liste", id: "lfd" }] },
  rechnreg: { schluessel: "state:rechnreg", zeilen: "kv4", tabelle: "rechnung_kv_eintraege", sperre: null,
    spec: [{ teil: "rows", pfad: ["rows"], form: "liste", id: "nr" }, { teil: "stand", pfad: ["stand"], form: "wert" }] },
  rechnungzuordnung: { schluessel: "state:rechnungzuordnung", spec: [O([])], zeilen: "kv4", tabelle: "rechnung_kv_eintraege", sperre: null },
  // --- Abläufe (risque moyen) ------------------------------------------------
  chat: { schluessel: "chat:konv:", praefix: true, spec: [L(["messages"])], zeilen: "kv4", tabelle: "chat_kv_nachrichten", sperre: null },
  msgs: { schluessel: "state:msgs", spec: [L([])], zeilen: "kv4", tabelle: "chat_kv_nachrichten", sperre: null },
  dispomsgs: { schluessel: "state:dispomsgs", spec: [L([])], zeilen: "kv4", tabelle: "chat_kv_nachrichten", sperre: null },
  praesenz: { schluessel: "plan:praesenz:", praefix: true, spec: [O([])], zeilen: "eigen", tabelle: "plan_praesenz", sperre: null },
  notifstatus: { schluessel: "state:notifstatus", spec: [{ teil: "", pfad: [], form: "notifstatus" }], zeilen: "eigen", tabelle: "notification_quittungen", sperre: null },
  wa: { schluessel: "state:wa", spec: [O([])], zeilen: "eigen", tabelle: "wochenplan_versand", sperre: null },
  psaq: { schluessel: "state:psaq", spec: [O([])], zeilen: "eigen", tabelle: "psa_quittungen", sperre: null },
  lnanfragen: { schluessel: "state:lnanfragen", spec: [L([])], zeilen: "kv4", tabelle: "ln_kv_anfragen", sperre: null },
  ln: { schluessel: "state:ln", spec: [O([])], zeilen: "kv4", tabelle: "ln_kv_nachweise", sperre: null },
  antraege: { schluessel: "state:antraege", spec: [L([])], zeilen: "kv4", tabelle: "antraege_kv_eintraege", sperre: null },
  sonstige_antraege: { schluessel: "state:sonstige_antraege", zeilen: "kv4", tabelle: "antraege_kv_eintraege", sperre: null,
    spec: [{ teil: "antraege", pfad: ["antraege"], form: "liste" }, { teil: "checkins", pfad: ["checkins"], form: "liste" }] },
  elkontrolle: { schluessel: "state:elkontrolle", spec: [O([])], zeilen: "eigen", tabelle: "einsatz_kontrollen", sperre: null },
  warueck: { schluessel: "state:warueck", spec: [L([])], zeilen: "kv4", tabelle: "bestaetigung_kv_rueckmeldungen", sperre: null },
  verf: { schluessel: "state:verf", spec: [{ teil: "", pfad: [], form: "objekt2" }], zeilen: "eigen", tabelle: "ma_verfuegbarkeit", sperre: null },
  zeitbefunde: { schluessel: "state:zeitbefunde", spec: [O([])], zeilen: "eigen", tabelle: "zeitbefunde", sperre: null },   // 27.10.2026 : freigegeben (RLS-Lesen) — verweigert = Part ohne € über die Tür, Schreiben über app_state_eigen_schreiben
  ist: { schluessel: "state:ist", spec: [O([])], zeilen: "eigen", tabelle: "ist_zeiten", sperre: null },
  fuelwk: { schluessel: "state:fuelwk", spec: [O([])], zeilen: "eigen", tabelle: "kraftstoff_wochen", sperre: null },
  tankbelegzuordnung: { schluessel: "state:tankbelegzuordnung", spec: [O([])], zeilen: "kv4", tabelle: "kraftstoff_kv_eintraege",
    sperre: null },   // 28.10.2026 R3.4 : freigegeben — RLS-Schreiben abgeschlossen (zuordnungAendern in eigener Schlange, audit défaut 8) ; Miroir kvs_tankbelegzuordnung (20261027020600), Forme et parité : banc r34-tankbelegzuordnung-lesen-pglite
  fuelreq: { schluessel: "state:fuelreq", zeilen: "kv4", tabelle: "kraftstoff_kv_eintraege",
    sperre: null,   // 27.10.2026 R3.2 : freigegeben (Release 3.1 grün) — der MA liest seine Part über die Tür (20261027070000)
    spec: [{ teil: "anfragen", pfad: ["anfragen"], form: "liste" }, { teil: "transaktionen", pfad: ["transaktionen"], form: "liste" },
      { teil: "belege", pfad: ["belege"], form: "liste" }, { teil: "bewegungen", pfad: ["bewegungen"], form: "liste" },
      { teil: "konten", pfad: ["konten"], form: "objekt" }, { teil: "chats", pfad: ["chats"], form: "liste" },
      { teil: "rueckzahlungen", pfad: ["rueckzahlungen"], form: "liste" }, { teil: "lohnabzuege", pfad: ["lohnabzuege"], form: "liste" },
      { teil: "belegverluste", pfad: ["belegverluste"], form: "liste" }, { teil: "verbrauchRegeln", pfad: ["verbrauchRegeln"], form: "wert" }] },
  fuhrpark: { schluessel: "state:fuhrpark", zeilen: "eigen", tabelle: "fuhrpark_kv_eintraege + fahrzeuge",
    sperre: null,   // 27.10.2026 R3.2 : freigegeben (Release 3.1 grün) — der MA liest seine Part über die Tür (20261027070000)
    spec: [{ teil: "fahrzeuge", pfad: ["fahrzeuge"], form: "liste" },
      { teil: "zuordnungen", pfad: ["zuordnungen"], form: "liste" }, { teil: "einstellungen", pfad: ["einstellungen"], form: "wert" },
      { teil: "ereignisse", pfad: ["ereignisse"], form: "liste" }, { teil: "kfzKosten", pfad: ["kfzKosten"], form: "liste" },
      { teil: "versicherungen", pfad: ["versicherungen"], form: "liste" }, { teil: "fuehrerscheine", pfad: ["fuehrerscheine"], form: "objekt" },
      { teil: "protokolle", pfad: ["protokolle"], form: "liste" }, { teil: "dokumente", pfad: ["dokumente"], form: "liste" },
      { teil: "fahrzeugAnfragen", pfad: ["fahrzeugAnfragen"], form: "liste" }] },
  notation: { schluessel: "state:notation", zeilen: "kv4", tabelle: "notation_kv_eintraege",
    sperre: null,   // 27.10.2026 R3.2 : freigegeben (Release 3.1 grün) — der MA liest seine Part über die Tür (20261027070000)
    spec: [{ teil: "bewertungEreignisse", pfad: ["bewertungEreignisse"], form: "liste" }, { teil: "stellungnahmen", pfad: ["stellungnahmen"], form: "liste" },
      { teil: "notenVorschlaege", pfad: ["notenVorschlaege"], form: "liste" }, { teil: "regeln", pfad: ["regeln"], form: "wert" }] },
  // --- Lohn, Bestätigung, Personal (zuletzt) --------------------------------
  // 27.10.2026 : la FENÊTRE du KV en forme commune (20261027080100) ; l'historique reste dans kaskaden / sentinelle_konstate (audit)
  kaskaden: { schluessel: "state:kaskade_journal", spec: [L([])], zeilen: "kv4", tabelle: "kaskade_kv_eintraege", sperre: null },
  sentinelle: { schluessel: "state:sentinelle", zeilen: "kv4", tabelle: "sentinelle_kv_eintraege", sperre: null,
    spec: [{ teil: "konstate", pfad: ["konstate"], form: "liste", id: ["art", "schluessel", "am"] }] },
  // 27.10.2026 : conf2 et conf (v1) en forme commune (20261027080000), un seul miroir « bestaetigungen »
  bestaetigungen: { schluessel: "state:conf2", spec: [O([])], zeilen: "kv4", tabelle: "bestaetigung_kv_eintraege", sperre: null },
  bestaetigungen_v1: { schluessel: "state:conf", spiegel: "bestaetigungen", spec: [O([])], zeilen: "kv4", tabelle: "bestaetigung_kv_eintraege", sperre: null },
  erinner: { schluessel: "state:erinner", spec: [{ teil: "", pfad: [], form: "objektliste" }], zeilen: "eigen", tabelle: "bestaetigung_erinnerungen", sperre: null },
  lohnkonfig: { schluessel: "state:lohnkonfig", spec: [O([])], zeilen: "eigen", tabelle: "lohn_konfig", sperre: null },
  lohnabschluss: { schluessel: "state:lohnabschluss", spec: [{ teil: "", pfad: [], form: "objekt2" }], zeilen: "eigen", tabelle: "lohn_abrechnungsstand", sperre: null },
  lohnklaerung: { schluessel: "state:lohnklaerung", spec: [L([])], zeilen: "eigen", tabelle: "lohn_klaerungsfaelle", sperre: null },
  lohnkosten: { schluessel: "state:lohnkosten", spec: [O([])], zeilen: "kv4", tabelle: "lohnkosten_kv_perioden", sperre: null },
  personalakte: { schluessel: "state:personalakte", zeilen: "eigen", tabelle: "personalakte_kv_dokumente + medizinisch_zugriffe", sperre: null,
    spec: [{ teil: "dokumente", pfad: ["dokumente"], form: "objekt" }, { teil: "medizinischZugriffe", pfad: ["medizinischZugriffe"], form: "liste" }] },
  // --- Spiegel, die den Wert NICHT ganz tragen (gesperrt, Grund) ------------
  stammdaten: { schluessel: "app:stammdaten", spec: [O([])], zeilen: null, tabelle: "mitarbeiter",
    sperre: "Eigener Lesezweig read_from.verwaltung (stammdatenTabellen.js); Fiche in Spalten, Blockfelder (funktionen, kunden …) ohne Tabelle." },
  // 29.10.2026 EXT Domänen E (20261031070000) : der ganze Wert in Formgemeinschaft — der alte Spiegel (Sätze als Zahlen
  // in lohn_stundensaetze, nicht umkehrbar) bleibt daneben ; read_from.lohn (lohnsaetze.js) unberührt
  lohnsaetze: { schluessel: "state:lohnsaetze", zeilen: "kv4", tabelle: "lohnsatz_kv_eintraege", sperre: null,
    spec: [{ teil: "loehne", pfad: ["loehne"], form: "objekt" }, { teil: "funktionsZusaetze", pfad: ["funktionsZusaetze"], form: "wert" },
      { teil: "zuschlaege", pfad: ["zuschlaege"], form: "wert" }, { teil: "vma", pfad: ["vma"], form: "wert" }] },
  verwaltung: { schluessel: "state:verwaltung", spec: [O([])], zeilen: null, tabelle: "urlaub_konto",
    sperre: "Teilspiegel: nur urlaubKonto; maDokumente/maFunktionen/dokumentTypen ohne Spiegel (Inhaber-Entscheid trg_60_planbar)." },
  // 27.10.2026 : la valeur entière en forme commune (20261027080000) — l'ancien miroir (inventar) reste à côté
  material: { schluessel: "state:material", zeilen: "kv4", tabelle: "material_kv_eintraege", sperre: null,
    spec: [{ teil: "inventar", pfad: ["inventar"], form: "liste" }, { teil: "bewegungen", pfad: ["bewegungen"], form: "liste" },
      { teil: "rueckgaben", pfad: ["rueckgaben"], form: "liste" }, { teil: "verbrauch", pfad: ["verbrauch"], form: "liste" },
      { teil: "nichtErhalten", pfad: ["nichtErhalten"], form: "liste" }, { teil: "audit", pfad: ["audit"], form: "liste" },
      { teil: "vorschlagEntscheidungen", pfad: ["vorschlagEntscheidungen"], form: "wert" },
      { teil: "qrEinzelKategorien", pfad: ["qrEinzelKategorien"], form: "wert" },
      { teil: "geloeschteStammdaten", pfad: ["geloeschteStammdaten"], form: "wert" }] },
  unterkunft_entscheidungen: { schluessel: "state:unterkunft_entscheidungen", zeilen: "eigen", tabelle: "unterkunft_entscheidungen + unterkunft_kandidaten", sperre: null,
    spec: [{ teil: "entscheidungen", pfad: ["entscheidungen"], form: "liste" }, { teil: "kandidaten", pfad: ["kandidaten"], form: "liste" }] },
  // 29.10.2026 EXT Domänen F1 (20261031091000) : der ganze Wert in Formgemeinschaft, ein Monat je Zeile — der Spiegel
  // von R3.5 (monatsabschluesse, nur ^YYYY-MM$) bleibt daneben ; wer nur die Part liest (ohne Beträge), liest sie wie bisher
  monatsabschluss: { schluessel: "state:monatsabschluss", spec: [O([])], zeilen: "kv4", tabelle: "monatsabschluss_kv_eintraege", sperre: null },
  // --- 29.10.2026 EXT F2 · K3-F2-UNTERKUNFT (20261031092000 / 20261031092100) : Unterkunft (7) und
  // Fahrgemeinschaft (6), je Bereich eine Formtabelle ; Schalter kvs:<d> fehlt = kv (read_from.unterkunft /
  // read_from.fahrgemeinschaft, die alten v2-Zweige, sind andere Schalter)
  unterkunft: { schluessel: "state:unterkunft", spec: [L(["unterkuenfte"])], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  unterkunft_regeln: { schluessel: "state:unterkunft_regeln", spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  unterkunft_entscheidung_regeln: { schluessel: "state:unterkunft_entscheidung_regeln", spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  unterkunft_vertraege: { schluessel: "state:unterkunft_vertraege", spec: [L(["vertraege"])], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  unterkunft_zahlungen: { schluessel: "state:unterkunft_zahlungen", spec: [L(["zahlungen"])], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  unterkunft_zuordnungen: { schluessel: "state:unterkunft_zuordnungen", spec: [L(["zuordnungen"])], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  unterkunft_elmarke: { schluessel: "state:unterkunft:elmarke", spec: [L(["marken"])], zeilen: "kv4", tabelle: "unterkunft_kv_eintraege", sperre: null },
  fahrgemeinschaft: { schluessel: "state:fahrgemeinschaft", spec: [L(["fahrten"])], zeilen: "kv4", tabelle: "fahrgemeinschaft_kv_eintraege", sperre: null },
  fahrgemeinschaft_papierkorb: { schluessel: "state:fahrgemeinschaft_papierkorb", spec: [L([])], zeilen: "kv4", tabelle: "fahrgemeinschaft_kv_eintraege", sperre: null },
  fahrgemeinschaft_probleme: { schluessel: "state:fahrgemeinschaft_probleme", spec: [L(["probleme"])], zeilen: "kv4", tabelle: "fahrgemeinschaft_kv_eintraege", sperre: null },
  fahrgemeinschaft_regeln: { schluessel: "state:fahrgemeinschaft_regeln", spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "kv4", tabelle: "fahrgemeinschaft_kv_eintraege", sperre: null },
  fahrgemeinschaft_vorschlaege: { schluessel: "state:fahrgemeinschaft_vorschlaege", zeilen: "kv4", tabelle: "fahrgemeinschaft_kv_eintraege", sperre: null,
    spec: [{ teil: "vorschlaege", pfad: ["vorschlaege"], form: "liste" }, { teil: "stand", pfad: ["stand"], form: "wert" }] },
  fahrgemeinschaften: { schluessel: "state:fahrgemeinschaften", spec: [L(["fahrgemeinschaften"])], zeilen: "kv4", tabelle: "fahrgemeinschaft_kv_eintraege", sperre: null },
  // --- K3-F2-PLANUNG (29.10.2026, #20 6492896022) : Plan F2, Lesequelle kv4, Schalter fehlt = kv ---------
  //  Planung/Koordination + smart-bilanz (20261031094000) → planung_kv_eintraege (referenz : die Schlüssel überleben die
  //  Werksrückstellung) ; Kanäle (20261031094100) → kanal_kv_eintraege (betrieb : alle drei werden geleert)
  ketten: { schluessel: "state:ketten", spec: [L([])], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  planungsfaelle: { schluessel: "state:planungsfaelle", spec: [L([])], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  steuerfaelle: { schluessel: "state:steuerfaelle", spec: [{ teil: "faeden", pfad: ["faeden"], form: "objekt" }], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  lehren: { schluessel: "state:lehren", spec: [L([])], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  finanzen: { schluessel: "state:finanzen", zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null,
    spec: [{ teil: "rechnungen", pfad: ["rechnungen"], form: "liste" }, { teil: "ausgaben", pfad: ["ausgaben"], form: "liste" },
      { teil: "kostenmodell", pfad: ["kostenmodell"], form: "liste" }, { teil: "matpreise", pfad: ["matpreise"], form: "objekt" },
      { teil: "reglinks", pfad: ["reglinks"], form: "objekt" }, { teil: "regZeit", pfad: ["regZeit"], form: "objekt" }] },
  distanzmatrix: { schluessel: "state:distanzmatrix", spec: [{ teil: "eintraege", pfad: ["eintraege"], form: "objekt" }], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  aufgabenerinnerung: { schluessel: "state:aufgabenerinnerung", spec: [O([])], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  aufgabenerinnerung_zurueck: { schluessel: "state:aufgabenerinnerung-zurueck", spec: [O([])], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  chatindex: { schluessel: "state:chatindex", spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "kv4", tabelle: "kanal_kv_eintraege", sperre: null },
  sakrakanal: { schluessel: "state:sakrakanal", spec: [{ teil: "messages", pfad: ["messages"], form: "liste" }], zeilen: "kv4", tabelle: "kanal_kv_eintraege", sperre: null },
  lnklaerung: { schluessel: "state:lnklaerung", spec: [L([])], zeilen: "kv4", tabelle: "kanal_kv_eintraege", sperre: null },
  smart_bilanz: { schluessel: "state:smart-bilanz", spec: [{ teil: "wochen", pfad: ["wochen"], form: "liste", id: "woche" }], zeilen: "kv4", tabelle: "planung_kv_eintraege", sperre: null },
  // --- Ende K3-F2-PLANUNG ---
  // 29.10.2026 EXT Domänen F2 · K3-F2-STATISTIK (20261031093000) : Statistik/Projekte und QM in Formgemeinschaft
  statistik: { schluessel: "state:statistik", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "zuordnungen", pfad: ["zuordnungen"], form: "objekt" }, { teil: "eigeneKosten", pfad: ["eigeneKosten"], form: "liste" }, { teil: "papierkorb", pfad: ["papierkorb"], form: "liste" }, { teil: "einstellungen", pfad: ["einstellungen"], form: "wert" }] },
  statistik_befunde: { schluessel: "state:statistik_befunde", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "befunde", pfad: ["befunde"], form: "liste" }] },
  statistik_entscheidungen: { schluessel: "state:statistik_entscheidungen", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "entscheidungen", pfad: ["entscheidungen"], form: "liste" }] },
  statistik_wirtschaftregeln: { schluessel: "state:statistik_wirtschaftregeln", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "wert" }] },
  projekte: { schluessel: "state:projekte", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  nachtraege: { schluessel: "state:nachtraege", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  kundenkataloge: { schluessel: "state:kundenkataloge", zeilen: "kv4", tabelle: "statistik_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  nichtkonformitaeten: { schluessel: "state:nichtkonformitaeten", zeilen: "kv4", tabelle: "qm_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  qm_freigaben: { schluessel: "state:qm_freigaben", zeilen: "kv4", tabelle: "qm_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  auditmappen: { schluessel: "state:auditmappen", zeilen: "kv4", tabelle: "qm_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  nachfassen: { schluessel: "state:nachfassen", zeilen: "kv4", tabelle: "qm_kv_eintraege", sperre: null,
    spec: [{ teil: "eintraege", pfad: ["eintraege"], form: "objekt" }] },
  // 29.10.2026 EXT Domänen F2 · K3-F2-STATISTIK (20261031098000) : Lohn/Büro in Formgemeinschaft
  lohn: { schluessel: "state:lohn", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  lohnexporte: { schluessel: "state:lohnexporte", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "items", pfad: ["items"], form: "liste" }] },
  lohnfreigabe: { schluessel: "state:lohnfreigabe", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  lohnkonditionen: { schluessel: "state:lohnkonditionen", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  lohnsonderfall: { schluessel: "state:lohnsonderfall", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  nachweis: { schluessel: "state:nachweis", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  azkkorrektur: { schluessel: "state:azkkorrektur", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] }, azkeinstellungen: { schluessel: "state:azkeinstellungen", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null, spec: [{ teil: "", pfad: [], form: "liste" }] },   // P1 P26 (14.11, train 41) : miroir seul, 20261113433305_p26_kvs_azkeinstellungen.sql, Schalter kv_spiegel.azkeinstellungen AUS
  buero: { schluessel: "state:buero", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "liste" }] },
  bueroabschluss: { schluessel: "state:bueroabschluss", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  buerokonfig: { schluessel: "state:buerokonfig", zeilen: "kv4", tabelle: "lohn_kv_eintraege", sperre: null,
    spec: [{ teil: "", pfad: [], form: "objekt" }] },
  // --- 29.10.2026 EXT Plan F2 · Dateien-Register (K4-F2-DATEIEN, 20261031095000 … 095090) ---------
  // Formgemeinschaft dateien_kv_eintraege (betrieb) ; dokumentation_regeln und baustellenfotos_papierkorb in
  // dateien_kv_bleibend (referenz : nicht in KOMPLETT_LEEREN, überleben den Werksreset). Schalter read_from["kvs:<d>"]
  // fehlt = kv. fileindex : Liste von Kennungen → ein Wert.
  dateien_archiv: { schluessel: "state:dateien_archiv", spec: [O([])], zeilen: "kv4", tabelle: "dateien_kv_eintraege", sperre: null },
  dateien_status: { schluessel: "state:dateien_status", spec: [O([])], zeilen: "kv4", tabelle: "dateien_kv_eintraege", sperre: null },
  datencenter: { schluessel: "state:datencenter", zeilen: "kv4", tabelle: "dateien_kv_eintraege", sperre: null,
    spec: [{ teil: "dokumente", pfad: ["dokumente"], form: "objekt" }] },
  dokumentkatalog: { schluessel: "state:dokumentkatalog", spec: [L([], { id: ["version", "beobachtetAb"] })], zeilen: "kv4",
    tabelle: "dateien_kv_eintraege", sperre: null },
  dokumentation_regeln: { schluessel: "state:dokumentation_regeln", zeilen: "kv4", tabelle: "dateien_kv_bleibend", sperre: null,
    spec: [{ teil: "schwellen", pfad: ["schwellen"], form: "wert" }] },
  baustellenfotos: { schluessel: "state:baustellenfotos", spec: [O([])], zeilen: "kv4", tabelle: "dateien_kv_eintraege", sperre: null },
  baustellenfotos_papierkorb: { schluessel: "state:baustellenfotos_papierkorb", spec: [L([], { id: ["baustelleKey", "id"] })], zeilen: "kv4",
    tabelle: "dateien_kv_bleibend", sperre: null },
  ln_postfach: { schluessel: "state:ln_postfach", zeilen: "kv4", tabelle: "dateien_kv_eintraege", sperre: null,
    spec: [{ teil: "kwAbschluesse", pfad: ["kwAbschluesse"], form: "liste" }, { teil: "erwartungen", pfad: ["erwartungen"], form: "liste" }] },
  fileindex: { schluessel: "state:fileindex", spec: [{ teil: "", pfad: [], form: "wert" }], zeilen: "kv4", tabelle: "dateien_kv_eintraege", sperre: null },
  // --- 29.10.2026 EXT F2 Legacy ohne Tor (K4-F2-LEGACY, 20261031096000) : bisher ohne Spiegel ; Standard kv ---
  anwesen: { schluessel: "state:anwesen", spec: [O([])], zeilen: "kv4", tabelle: "durchfuehrung_kv_eintraege", sperre: null },
  durchfuehrung: { schluessel: "state:durchfuehrung", spec: [O([])], zeilen: "kv4", tabelle: "durchfuehrung_kv_eintraege", sperre: null },
  brett: { schluessel: "state:brett", spec: [L([])], zeilen: "kv4", tabelle: "anschlag_kv_eintraege", sperre: null },
  brettack: { schluessel: "state:brettack", spec: [O([])], zeilen: "kv4", tabelle: "anschlag_kv_eintraege", sperre: null },
  anschlaege: { schluessel: "state:anschlaege", zeilen: "kv4", tabelle: "anschlag_kv_eintraege", sperre: null,
    spec: [{ teil: "items", pfad: ["items"], form: "liste" }, { teil: "rufe", pfad: ["rufe"], form: "wert" }] },
  anschlag_lesungen: { schluessel: "state:anschlag_lesungen", spec: [O([])], zeilen: "kv4", tabelle: "anschlag_kv_eintraege", sperre: null },
  // --- 31.10.2026 UMZUG D9 (20261031540000) : die sieben Schlüssel ohne Spiegel ; Standard kv ---
  baustelle_delete_audit: { schluessel: "state:baustelle_delete_audit", spec: [{ teil: "", pfad: [], form: "liste" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
  admin_reset_audit: { schluessel: "state:admin_reset_audit", spec: [{ teil: "", pfad: [], form: "liste" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
  showroom: { schluessel: "state:showroom", spec: [{ teil: "", pfad: [], form: "liste" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
  abschluss: { schluessel: "state:abschluss", spec: [{ teil: "", pfad: [], form: "objekt" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
  app_ui: { schluessel: "app:ui", spec: [{ teil: "lang", pfad: ["lang"], form: "wert" }, { teil: "standard", pfad: ["standard"], form: "wert" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
  woerterbuch: { schluessel: "state:woerterbuch", spec: [{ teil: "", pfad: [], form: "liste" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
  erloeszuordnung: { schluessel: "state:erloeszuordnung", spec: [{ teil: "", pfad: [], form: "objekt" }], zeilen: "kv4", tabelle: "rest_kv_eintraege", sperre: null },
});

/** Le domaine de lecture d'une clé KV, ou null (clé non miroitée). */
export function leseDomaeneVon(key) {
  if (typeof key !== "string" || !key) return null;
  for (const [d, q] of Object.entries(KV_LESE_QUELLEN)) {
    if (q.praefix ? key.startsWith(q.schluessel) && key.length > q.schluessel.length
      : key === q.schluessel || (q.weitere || []).includes(key)) return d;
  }
  return null;
}

/** La lecture tables est-elle offerte pour ce domaine ? (pas de `sperre`) */
export function leseOffen(domaene) {
  const q = KV_LESE_QUELLEN[domaene];
  return !!(q && q.zeilen && !q.sperre);
}
