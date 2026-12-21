// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — LE RATTACHEMENT DE L'EXISTANT AU CATALOGUE (KATALOG-1213, 1535 lignes).
//
//  Chaque règle de la file (Kompass), chaque signal du Netz, chaque modèle d'Ablauf et chaque étape des chaînes du code
//  reçoit l'identifiant de SA ligne du catalogue. Règle de choix (Lesebestätigung §6, point 4) :
//    1. une ligne marquée « von der Inhaberin gewählt » (eig) l'emporte ;
//    2. sinon la ligne qui porte le code de la règle entre parenthèses ;
//    3. sinon la seule ligne au même libellé.
//  Les autres lignes au même sens sont nommées « doublon », jamais fusionnées. Un rattachement qui n'est pas sûr porte
//  sicher: false et figure dans le rapport de couverture (docs/zwilling/KATALOG-ABDECKUNG-1213.md).
//  Ce fichier est la SEULE source : la migration 20261213030000 en recopie le contenu (scripts/zwilling/katalog-sql.mjs).
// ============================================================

const r = (id, sicher = true, doubletten = [], notiz = "") => Object.freeze({ id, sicher, doubletten: Object.freeze(doubletten), notiz });

/** Les 46 règles de la file (ENTSCHEIDUNG_REGELN, C2_REGELN, SCHALTER_REGELN). */
export const REGEL_ANKER = Object.freeze({
  schicht_problem: r("0dba20a081", true, ["ff0f1bbaf6"]),
  ln_fehlt: r("e1653ac7cc", true, ["efdcaae0f0"]),
  ln_abgelehnt: r("7ed277c4b4", true, ["29bc0f2a73"]),
  schicht_unbestaetigt: r("c86873d2fb", true, ["f56a1ed2f6"]),
  kraftstoff_offen: r("4a1d1b18d8", true, ["d88f8f32dc"]),
  beleg_fehlt: r("9899055b69", true, ["fb0e28a49b"]),
  ma_nicht_planbar: r("de31dc5d62", true, ["a6948c781c"]),
  aufgabe_ueberfaellig: r("d7cfba763f"),
  einweisung_fehlt: r("e37c792ac2", true, ["414ea23b8b"]),
  kontrolle_offen: r("e7d22331bf"),
  abwesenheit_offen: r("335a0459fe", true, ["976507ed0b"]),
  material_nicht_bereit: r("79427f6b08", true, ["e7e69da37b"]),
  unterkunft_fehlt: r("1481e579d5"),
  lohn_ist_abweichung: r("be375f100b", true, ["7bc9ebbefe"]),
  fahrt_nach_planaenderung: r("f9afe582d7", true, ["8a0bd763f2"]),
  bericht_kritisch: r("27a269011e"),
  aufgabe_blockiert: r("b2111964c6"),
  lohn_abrechnung_ungesehen: r("282b535520"),
  ln_scan_ohne_zuordnung: r("421772a1a3"),
  ln_freigabe_ohne_empfaenger: r("333c9f59bb"),
  ln_unterschrift_fehlt: r("ea05a5b655"),
  ln_ruecklauf_zu_pruefen: r("cca94a92ae"),
  ln_zuordnung_abweichung: r("4dad2aaefd"),
  pflicht_vor_einsatz: r("2452583a25"),
  ln_korrektur_angefordert: r("5a4d53d80b", true, ["071ed033b7"]),
  nachweis_laeuft_ab: r("32071d350b", true, ["e7a1a36137", "603e9b8a11"]),
  fahrzeug_tuev_laeuft_ab: r("088b69fe90"),
  fuehrerschein_laeuft_ab: r("4c7447bbd6"),
  material_rueckgabe_ueberfaellig: r("89210278cb"),
  monat_nicht_abschliessbar: r("7dbabe5b6f"),
  nk_wirksamkeit_offen: r("38c7db424f"),
  nk_frist_ueberschritten: r("db73d7e2e7"),
  dokument_auffaelligkeit: r("a41fe51345"),
  anforderung_ueberfaellig_bestaetigung: r("9f00b5cd46", true, ["6d2b1e392a", "f438c0dd63"], "ligne « 6 Flüsse » choisie par la propriétaire"),
  anforderung_ueberfaellig_ln: r("9f00b5cd46", true, ["f438c0dd63"], "ligne « 6 Flüsse » choisie par la propriétaire"),
  anforderung_ueberfaellig_kraftstoff: r("9f00b5cd46", true, ["f438c0dd63"], "ligne « 6 Flüsse » choisie par la propriétaire"),
  anforderung_ueberfaellig_verfuegbarkeit: r("9f00b5cd46", true, ["f438c0dd63"], "ligne « 6 Flüsse » choisie par la propriétaire"),
  anforderung_ueberfaellig_anschlaege: r("9f00b5cd46", true, ["f438c0dd63"], "ligne « 6 Flüsse » choisie par la propriétaire"),
  anforderung_ueberfaellig_checkliste: r("9f00b5cd46", true, ["f438c0dd63"], "ligne « 6 Flüsse » choisie par la propriétaire"),
  tausch_offen: r("4b1e0f68cf", true, ["937d749eab"]),
  lv_alarm: r("fc586ddb5c"),
  bestand_niedrig: r("5bef0563d6"),
  fahrzeug_bedarf: r("0aa9c4414f", false, ["76bd9e971d"], "deux lignes « Fahrzeug benötigt » (Fuhrpark, Glocke), aucune ne porte le code : celle du module Fuhrpark est retenue"),
  rechnung_fehlt: r("8e2257e6bd", false, ["bc748aacbf"], "deux lignes « Rechnung fehlt » ; la règle C2 vise le plan de la semaine : la ligne « aktive Baustelle der Woche » est retenue"),
  kette_schritt_wartet: r("dbe1536584", true, ["66c453da28"]),
  nk_bewertung_offen: r("3b3b572fe5", true, ["cce27198a1"]),
});

/** Les 53 modèles d'Ablauf (tagesbericht_ablaeufe) → leur ligne « lib/zwilling (Katalog) », par le nom exact. */
export const MODELL_ANKER = Object.freeze({
  abwesenheit_ersatz: "4011837408",
  altfall_klaerung: "a360d8e1cb",
  arbeitsunfall: "13e89d0f61",
  audit_probe: "0f771368a3",
  auslagen: "07e5ff6f3a",
  ausschreibung_angebot: "2b0f8bcff1",
  austritt: "9d951e77bb",
  baustellenende: "2e2d73e535",
  eingangsrechnung: "150f82a44b",
  einsatz_zur_rechnung: "1b3c3dae2c",
  fahrgemeinschaft_ausfall: "424aa2505a",
  fahrzeug: "d57cfdaecb",
  fahrzeug_nehmen: "c515064200",
  fahrzeug_rueckgabe: "90dd71cd99",
  fahrzeug_schaden: "0a1d476592",
  fuehrerschein_kontrolle: "73ae34271f",
  jahresabschluss: "62e2dbae6a",
  ln_anforderung: "a0b84dbd7a",
  material_qr: "308b968d98",
  material_verlust: "d3627b77d1",
  materialbestellung: "456f6bafd6",
  mietmaterial: "62cdfd28dc",
  mitarbeitergespraech: "1ab6accf0c",
  monatsabschluss_lohn: "e107707936",
  nachtrag: "816767e15f",
  nachweis_ablauf: "8665c2bfd6",
  neue_baustelle: "570320b9c1",
  neueinstellung: "b04164a44b",
  nichtkonformitaet: "9ded7270dc",
  problem_baustelle: "2f5c784f64",
  projekt_controlling: "4e19221872",
  projekt_wochenstatus: "3a8b9f99c7",
  prozess_verbesserung: "742cb98528",
  qm_jahresbewertung: "f6534f0a3a",
  qualitaet_baustelle: "acb0659f80",
  rechnung_verfolgung: "6aefe17cc1",
  schicht_tausch: "ad48744772",
  sicherungsplan: "89dbfbc526",
  steuer_finanzamt: "2bb430139c",
  storno_ausgangsrechnung: "4875483eb7",
  strafzettel: "7ca9cbfa51",
  tank_beleg_fehlt: "0cc548cf32",
  tank_kontrolle: "385e4b6df9",
  tankbeleg: "75a1374164",
  unterkunft: "78af960ea2",
  unterkunft_auszug: "7380ab3060",
  unterkunft_einzug: "bf2055d83a",
  unterkunft_problem: "8c918152ab",
  unterweisung_schulung: "21df1ec7ad",
  urlaub_antrag: "2abb70e544",
  ust_bwa: "9fd2eb9873",
  vorschuss: "4dff437266",
  wochenplan_bestaetigung: "d7f58486d2",
});

/** Les étapes des dix chaînes du code (<code de la chaîne>#<nr>) → leur ligne « lib/ketten », dans l'ordre du catalogue. */
const kette = (code, ids) => ids.map((id, i) => [code + "#" + (i + 1), id]);
export const KETTEN_ANKER = Object.freeze(Object.fromEntries([
  ...kette("abwesenheit", ["59d4c625c5", "7915f46f48", "4b6e97db74", "a41e4fb654", "def6eb8399", "8aa3402575"]),
  ...kette("baustellenende", ["5edd3863ba", "7c0548bfdc", "35407d2234", "4fbc57ad40", "74126eb3cd"]),
  ...kette("neuer_auftrag", ["214fb46656", "37130478e9", "c924b20355", "4b51d2c78b", "6aa91f581e", "48f85946ab"]),
  ...kette("aufnahme", ["a93b0d126d", "c66c6d34ba", "9c0faf7657", "cf2dc7e43e", "57becdec78"]),
  ...kette("audit_probe", ["bbd03c9139", "989e4aa1a1", "e65356afa4", "8c1bebd368"]),
  ...kette("erneuerung_nachweis", ["30717967f6", "8edaba26d8"]),
  ...kette("erneuerung_tuev", ["61ad65acb2", "a3c190bd3f"]),
  ...kette("erneuerung_fuehrerschein", ["cb5490dc9a", "c7f3aefd22"]),
  ...kette("erneuerung_material", ["ee27c4f6b2", "a22593943c"]),
  ...kette("ersatz_schichten", ["a18746ab54", "60e0401e60"]),
]));

/** Lignes des chaînes sans étape de code propre (doublons ou ajouts du catalogue) — nommées dans le rapport. */
export const KETTEN_ZEILEN_OHNE_SCHRITT = Object.freeze([
  "78586d4646",   // Baustellenende « Schritt 6+ : Lektion » — la leçon est lue par la chaîne, pas une étape numérotée
  "9ed89480fe", "f5a581edbb", "ee1cfe3c7d", "1cc930fe53", "3cc6eab411",   // Aufnahme, seconde rédaction
  "a3e4ab3a9d", "d985633fab", "19918583d8",   // Audit-Probe, seconde rédaction
  "7366d95638", "c1532e2aac", "8676191657",   // Erneuerung / Ersatz, seconde rédaction
]);

/** Un signal du Netz porte le code de sa règle : il prend la ligne de la règle. */
export function signalAnker(typ) {
  return REGEL_ANKER[String(typ || "")] || null;
}

// ============================================================
//  Z1 · CORRECTIF APRÈS L'AUDIT (13.12.2026, ch. 10 « Qui reçoit quoi ») — LES CLOCHES ET LES ÉVÉNEMENTS RATTACHÉS.
//  Clé zwilling:katalog_ueberall_1213 (fiche docs/schalter/zwilling-katalog-ueberall-1213.md). La migration
//  20261213110000 recopie ces tables dans zwilling_anker (art « glocke » et « ereignis ») par
//  scripts/zwilling/katalog-ueberall-sql.mjs ; le banc compare les deux.
//  Règle de choix : la ligne du module « notifications » dont le déclencheur nomme le type (« Meldung typ „…“ ») ;
//  chaque type n'en a qu'une. Aucune ligne du catalogue n'est changée, aucun choix eig.
// ============================================================

/** Les 132 types de cloche (Glocke) nommés par le catalogue → leur ligne. */
export const GLOCKE_ANKER = Object.freeze({
  schicht_zuweisung: "38de7e7293",
  schicht_aenderung: "bc9823b18c",
  schicht_bestaetigung: "aa4003cf24",
  baustelle_storniert: "9dbe24d7c3",
  ma_notfall: "c69d08f18e",
  ma_problem: "9daa4470ca",
  ma_absage: "b7217b8fa2",
  zuweisung_status: "54975b12ae",
  schicht_problem: "75642fe64f",
  abwesenheit_konflikt: "34b3179b49",
  antrag_neu: "898a1efe13",
  antrag_rueckfrage: "2d47a2ca95",
  tausch_anfrage: "ec14a51619",
  tausch_entscheiden: "e233846f56",
  tausch_umsetzen: "1c2b7bf9ee",
  einsatz_freigabe_neu_offen: "d08a2b3951",
  au_eingegangen: "9b92d3eb62",
  au_fehlt: "4750d435aa",
  arbeitsunfall: "5d9da7680f",
  dokument_ablauf: "c338194794",
  dokument_ungueltig: "726b77cf92",
  dokument_unklar: "726b77cf92",
  unterlage_angefordert: "efd40e428f",
  nachweis_eingereicht: "79d494a15d",
  fahrgemeinschaft_adresse_pruefen: "a12158f79f",
  ln_angefordert: "98c01b8848",
  ln_abgelehnt: "a20c807223",
  ln_in_korrektur: "c75c440733",
  ln_unterschrift_angefordert: "da728573da",
  ln_eskalation: "73e4e766a6",
  ln_abgelehnt_eskalation: "c3ae3c6551",
  ln_abrechenbar: "b7d4313311",
  ln_klaerung: "3c93cb4dab",
  ln_aktualisieren: "55c2a6f52c",
  ln_sakra_geaendert: "9543fa9929",
  ln_unterwegs_reexamen: "88c6b88266",
  dokument_unterschrieben: "feb880dfda",
  ln_phase: "d4eaf4ebf4",
  nachtrag_abrechenbar: "a833080193",
  kraftstoff_anfrage: "07448118fc",
  tankbeleg_eingereicht: "7fee3b0a73",
  tankbeleg_ergaenzt: "b89e3af32e",
  tankbeleg_doppelt: "e02fe9c4e6",
  tankbeleg_verloren_gemeldet: "0268471aeb",
  tankbeleg_mahnung: "d7b2ddb11b",
  tankbeleg_fehlt: "222112907f",
  tankbeleg_abgelehnt: "6b13c026a0",
  tankbeleg_doppelt_freigegeben: "db0a1f9d1b",
  kraftstoff_nachricht: "456a805448",
  kraftstoff_rueckzahlung: "f75e2af196",
  kraftstoff_lohnabzug: "4446ee4961",
  kraftstoff_lohnabzug_verschoben: "3676a82be6",
  kraftstoff_freigabe: "2941e64148",
  kraftstoff_ueber_schaetzung: "f7c8db48aa",
  fahrgemeinschaft_kraftstoff_konflikt: "e291e8918a",
  fuhrpark_lohnabzug: "d71cf5ce5b",
  austritt_lohn_schluss: "5d79a3835e",
  lohn_klaerung: "734f89fed0",
  zeit_meldung_folge: "ec0da0caf9",
  ist_abweichung: "e965463fe4",
  zeitbefund_abgerechnet: "921d6d7f19",
  material_nicht_erhalten: "c24076217a",
  material_bestand_niedrig: "7ecaf92df4",
  material_rueckgabe_faellig: "af8e64731c",
  material_rueckgabe_pruefung: "4a69417cf1",
  material_uebergabe_fehlgeschlagen: "d8805a4a28",
  material_verlust_ma: "d363884dc5",
  material_baustelle_entfallen: "3790d4d262",
  material_verbrauch_abweichend: "a1f987fff1",
  fz_anfrage: "afc8fb2230",
  fz_bedarf: "76bd9e971d",
  fz_tuev: "1003c24b2b",
  fahrzeug_tuev: "bdf7739317",
  fz_fuehrerschein: "55a51f0eb8",
  fz_panne: "d869bcef1a",
  fahrgemeinschaft_fahrzeug_problem: "7bcb27413c",
  fahrgemeinschaft_abgelehnt: "c202a7be45",
  fahrgemeinschaft_storno: "3e7639e23b",
  fahrgemeinschaft_fahrer_fehlt: "2e21cdd684",
  unterkunft_suche_offen: "6b7f76a43f",
  unterkunft_bedarf_offen: "d5989cc214",
  unterkunft_nachfass: "66f0844dd6",
  unterkunft_leerstand_warnung: "cb7b1faa7a",
  unterkunft_abgewaehlt: "f8fad9ea47",
  unterkunft_zahlung_klaerung: "9dc3d8ed8a",
  unterkunft_problem: "4ba01eb4d5",
  unterkunft_bett_doppelt: "5d8e266d77",
  unterkunft_haus_doppelt: "0b09a36cf9",
  unterkunft_kapazitaet_unzureichend: "228ed8f3e0",
  unterkunft_belegung_ohne_konto: "9f88923cd5",
  unterkunft_austritt_monat_zu: "7ef883c4b8",
  unterkunft_entscheidung: "9a259f631e",
  nichtkonformitaet_qm_neu: "f43ec94fd5",
  nichtkonformitaet: "11e8bb6419",
  stellungnahme_offen: "b39a15d613",
  notenvorschlag_offen: "a514d09363",
  bautagebuch_behinderung: "f8aceeae02",
  postfach_eingang: "c46288b909",
  verfuegbarkeit_anfrage: "4ac1b6d927",
  verfuegbarkeit_beantwortet: "7ae02e83fd",
  machbarkeit_angenommen: "25097289cd",
  umbenennen_plan_offen: "0b85cfb970",
  mehrleistung_gemeldet: "d019e780f9",
  nachtrag_eingereicht: "853c43d63c",
  lv_alarm: "0f9497ef8b",
  projektierung_erinnerung: "c9b1068d9e",
  statistik_befund: "3483b5a81b",
  statistik_entscheidung: "557ad598f7",
  aufgabe_zugewiesen: "c571a252fa",
  aufgabe_erinnerung: "ab93a9bdf2",
  aufgabe_eskaliert: "bfb2dbdba5",
  aufgabe_rueckmeldung: "a5f60b97d8",
  aufgabe_unzureichend: "d09db4d236",
  aufgabe_wiedergeoeffnet: "4ce26925cc",
  aufgabe_organisation: "907461da2a",
  ziel_zugewiesen: "c284c755be",
  ziel_unzureichend: "063ad08ecf",
  ziel_rueckmeldung: "70e2805ab2",
  bericht_gemeldet: "fb6b175500",
  kette_freigabe_noetig: "9ebd93679d",
  assistent_relais: "ec82be6ee6",
  dossier_weitergegeben: "0bf53b102c",
  assistent_wache_eingetreten: "ecdd678482",
  entscheidung_geoeffnet: "4de95e578c",
  entscheidung_abgelehnt: "936e352d65",
  entscheidung_vertagt: "028266c9df",
  entscheidung_geschlossen: "bf9451174f",
  entscheidung_aufschub_zurueckgenommen: "cf522b26fa",
  verlauf_richtiggestellt: "557473a200",
  anschlag_erinnerung: "d9de1bd7e2",
  tagesbericht_weitergabe: "73d0e1a3bf",
  tagesbericht_braucht_gf: "a96b7a191d",
});

/** Rattachements NON SÛRS (sicher: false) : nommés et visibles, mais ils ne déplacent aucun destinataire. */
export const GLOCKE_ANKER_UNSICHER = Object.freeze({
  // Le message de chantier ou d'Abteilung écrit au bureau : la ligne la plus proche (« Nachricht eines Mitarbeiters:
  // Antworten / Archivieren », Cockpit entier) décrit qui PEUT répondre, pas qui doit sonner. Les destinataires restent
  // ceux que la propriétaire a fixés le 12.09 (fil de chantier : profils du plan + Teamleitung ; fil d'Abteilung : cette
  // Abteilung seule, jamais une question de paie chez tout le bureau). À trancher par la propriétaire.
  chat_nachricht: r("ca24cb7af2", false, [], "ligne d'action (qui répond), pas de réception ; destinataires de la propriétaire (12.09)"),
});

/** Paie, absence, santé : ces cloches ne quittent JAMAIS le chemin d'hier (même règle que ZWILLING_GESCHUETZT). */
export const GLOCKE_GESCHUETZT = Object.freeze([
  "abwesenheit_konflikt", "antrag_neu", "antrag_rueckfrage", "au_eingegangen", "au_fehlt", "arbeitsunfall",
  "kraftstoff_rueckzahlung", "kraftstoff_lohnabzug", "kraftstoff_lohnabzug_verschoben", "kraftstoff_freigabe", "fuhrpark_lohnabzug",
  "austritt_lohn_schluss", "lohn_klaerung", "zeit_meldung_folge", "ist_abweichung", "zeitbefund_abgerechnet",
  "unterkunft_zahlung_klaerung", "unterkunft_austritt_monat_zu",
]);

/** Le destinataire est celui que l'ACTE nomme (titulaire d'une tâche, auteur, profil d'une règle, réponse à une
 *  question…) : la ligne dit à quel profil cela va d'ordinaire, pas à qui CE message va. Chemin d'hier. */
export const GLOCKE_ZIEL_VOM_AKT = Object.freeze([
  "aufgabe_zugewiesen", "aufgabe_erinnerung", "aufgabe_eskaliert", "aufgabe_rueckmeldung", "aufgabe_unzureichend",
  "aufgabe_wiedergeoeffnet", "aufgabe_organisation", "ziel_zugewiesen", "ziel_unzureichend", "ziel_rueckmeldung",
  "entscheidung_geoeffnet", "entscheidung_abgelehnt", "entscheidung_vertagt", "entscheidung_geschlossen",
  "entscheidung_aufschub_zurueckgenommen", "assistent_relais", "assistent_wache_eingetreten", "dossier_weitergegeben",
  "verlauf_richtiggestellt", "tagesbericht_weitergabe", "tagesbericht_braucht_gf", "bericht_gemeldet", "kette_freigabe_noetig",
  "ln_klaerung", "ln_sakra_geaendert", "ln_unterwegs_reexamen", "dokument_unterschrieben", "kraftstoff_ueber_schaetzung",
  "projektierung_erinnerung", "statistik_befund", "statistik_entscheidung",
]);

/** Les événements de la file unique (zwilling_ereignis_melden, étape 2) → leur ligne. « planaenderung » n'a pas de
 *  ligne propre au catalogue : il garde ses profils d'hier. */
export const EREIGNIS_ANKER = Object.freeze({
  neuer_auftrag: "570320b9c1",
  baustellenende: "2e2d73e535",
  aufnahme: "b04164a44b",
  nachweis_ablauf: "8665c2bfd6",
  ln_abgelehnt: "7ed277c4b4",
  krankmeldung: "4011837408",
  arbeitsunfall: "13e89d0f61",
});
/** Absence et santé : rattachés (visibles), destinataires d'hier. */
export const EREIGNIS_GESCHUETZT = Object.freeze(["krankmeldung", "arbeitsunfall"]);

/** La ligne d'un type de cloche qui DÉPLACE ses destinataires sous la clé, ou null (chemin d'hier). */
export function glockeZeile(typ) {
  const t = String(typ || "");
  if (GLOCKE_GESCHUETZT.includes(t) || GLOCKE_ZIEL_VOM_AKT.includes(t)) return null;
  return Object.prototype.hasOwnProperty.call(GLOCKE_ANKER, t) ? GLOCKE_ANKER[t] : null;
}

/** Les rattachements du correctif, à plat (forme de zwilling_anker) : ce que la migration 20261213110000 recopie. */
export function ueberallAnker() {
  return [
    ...Object.entries(GLOCKE_ANKER).map(([element, id]) => ({ art: "glocke", element, id, sicher: true,
      notiz: GLOCKE_GESCHUETZT.includes(element) ? "paie, absence ou santé : chemin d'hier"
        : GLOCKE_ZIEL_VOM_AKT.includes(element) ? "destinataire nommé par l'acte : chemin d'hier" : "" })),
    ...Object.entries(GLOCKE_ANKER_UNSICHER).map(([element, a]) => ({ art: "glocke", element, id: a.id, sicher: false, notiz: a.notiz })),
    ...Object.entries(EREIGNIS_ANKER).map(([element, id]) => ({ art: "ereignis", element, id, sicher: true,
      notiz: EREIGNIS_GESCHUETZT.includes(element) ? "absence ou santé : profils d'hier" : "" })),
  ];
}
