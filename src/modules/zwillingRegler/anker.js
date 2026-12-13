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
