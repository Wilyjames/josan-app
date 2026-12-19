// ============================================================
//  I174d (COMPTE 2, 19.12.2026) — PUPITRE 1217 sous le surveillant de paie.
//  Le banc src/modules/planspiel1215/host/pupitre/__tests__/pupitre-1217.test.jsx (zone en lecture seule pour le compte 2)
//  lit toutes les migrations sans filtre : son filtre de paie est livré en patch,
//  docs/plan-1217/compte2/besoins/I174/01-pupitre-1217-filtre-paie.patch, à appliquer par son propriétaire.
//  Ce relais REFUSE de rejouer le banc tant que ce filtre n'y est pas (contrôle de texte du banc, qui n'est pas un fichier de paie),
//  puis coupe le chargement transitif de la paie par des bouchons (noms relevés chez les importeurs) et rejoue le banc tel quel.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { vi } from "vitest";
// PAIE (COORD2 19.12, I174d) : le graphe d'import atteint la paie (lib/roles.js → lib/lohnKontoProfile.js, lib/geld.js → lib/lohn.js,
// lib/woche.js…). Chaque module de paie importé dans src/ est remplacé par un bouchon AVANT tout chargement : le fichier réel n'est
// jamais ouvert. Les noms viennent des lignes d'import des importeurs (jamais de la paie). Bouchon neutre : une valeur qui se laisse
// appeler (→ undefined), parcourir (vide), lire (→ bouchon) et écrire en texte (""). Clé de paie AUS, aucun droit de paie.
const { __paieStub } = vi.hoisted(() => {
  const neutre = () => {
    const f = function () { return undefined; };
    return new Proxy(f, { get(t, k) {
      if (k === Symbol.iterator) return function* () {};
      if (k === Symbol.toPrimitive || k === "toString" || k === "valueOf") return () => "";
      if (k === "then" || k === Symbol.toStringTag || k === "$$typeof") return undefined;
      if (k === "length") return 0;
      if (k in t) return t[k];
      return neutre();
    } });
  };
  return { __paieStub: (namen, mitDefault) => Object.fromEntries([...namen.map((n) => [n, neutre()]), ...(mitDefault ? [["default", () => null]] : [])]) };
});
vi.mock("../../components/LohnAusgleichHinweis.jsx", () => ({ default: () => null }));
vi.mock("../../lib/lohn.js", () => __paieStub(["LNW_BIS_2400","LNW_ZUSCHLAEGE_WIE_PAIE","LOHNART_GRUNDLOHN","MINDEST_PFLICHT_AB","PAUSENREGEL","RENTABILITAET_WIE_PAIE","ZUSCHLAG_DEF","ZUSCHLAG_TYP","deutscheFeiertage","einsatzAnzeigeTotal","feiertageFuerJahr","geldLinie","gueltigAbVon","isSakraEinsatz","isSakraFn","istEinsatz","istTagVersatz","kategorienLohn","konstatOffen","lohnMonatSperrtKosten","lohnSchalterAn","lohnStamm","lohnVoll","lohnartFuerRegel","lohnartKollisionen","maByName","mitFestenLohnarten","mitUezTagesVorlauf","naechsteFreieLohnart","netMinutes","normSd","pauseMinFor","rateFor","regelGiltAm","satzHerkunft","setAusfallBezahltZuschlaege","setPausenregel","statusWirkung","vmaRegelAm","vmaTagesSatz","zuschlaegeFuer","zuschlagPflicht","zuschlagRegelnAm"], false));
vi.mock("../../lib/lohnEinstellungenWirkung.js", () => __paieStub(["lohnEinstellungWert"], false));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheideQuelle: () => {} }));
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d == null || d === "" ? [] : [String(d)]), istLohnRecht: () => false }));
vi.mock("../../lib/lohnMineurs.js", () => __paieStub(["LOHN_MINEURS","lohnMineurAn"], false));
vi.mock("../../lib/lohnSchalter1117b1.js", () => __paieStub(["urlaubArbeitMitIstAn"], false));
vi.mock("../../lib/lohnSchalter1117b1e.js", () => __paieStub(["bueroEinsaetzeFuer"], false));
vi.mock("../../lib/lohnWocheSchaetzung.js", () => __paieStub(["wochenLohnSchaetzung"], false));
vi.mock("../../lib/lohnarten.js", () => __paieStub(["ABZUG_LOHNARTEN","VMA_LOHNART"], false));
vi.mock("../../lib/lohnsaetze.js", () => __paieStub(["LOHNSAETZE_KEY","STAMMDATEN_KEY","darfLohnsaetzePflegen","gemerkteLohnsaetze","lohnsaetzeMerken","ohneLohnTeil","saetzeLesbar","stammdatenLesen","stammdatenSchreiben","verschmelzen"], false));
vi.mock("../../lib/tutorial/kapitel/lohn.js", () => __paieStub(["KAPITEL_LOHN"], false));
vi.mock("../../lib/woche.js", () => __paieStub(["DOPPELFUNKTIONEN_STANDARD","EINGEBAUTE_CODES","FUNKTIONEN","FUNKTIONS_KATALOG","MAT_STATUS","NICHT_DURCHGEFUEHRT","UNVOLLSTAENDIG_TEXT","aktiveBaustellenNamen","allEinsaetze","auslastungStufe","bestaetigungsTorLesen","blockDays","blockHatEinsatz","buildAbsences","buildICSWecker","computeWeek","effektiveZelle","eigeneFunktionPruefen","einsaetzeImZeitraum","emptyBlock","fingerprint","funktionAnzeige","funktionsCode","funktionsKuerzel","funktionsLabel","geplanteSchicht","gleicherFingerprint","hinweisFuer","isAbsent","markenNormalisieren","nextShifts","niemandVorOrt","normFeld","normOrt","normZeit","packWeek","problemSchichten","ruheVerstoesse","sakraOf","schichtenVonQuelleSetzen","schnappschuss","setBestaetigungsTor","setDurchfuehrung","setEigeneFunktionen","unpackWeek","weekAuslastung","weekEinsaetze","weekEinsaetzeSichtbar","weekIndexForDate","zeileUnvollstaendig","zusatzNormalisieren","zusatzZusammenfassen"], false));
vi.mock("../../modules/antraege/lohnAuditFix1208.js", () => __paieStub(["loeschSperre","vorschussSperrstandPruefen","vorschussZielMonat"], false));
vi.mock("../../modules/dateien/lohnexport.js", () => __paieStub(["EXPORT_STAND","EXPORT_TYPEN","LOHNEXPORT_HERKUNFT","LOHNEXPORT_KEY","LOHNEXPORT_QK","ersetztText","exportBilanz","exportKanalVon","exportMann","exportMonat","exportPersonen","exportSchluessel","exportTyp","gehalteneExporte","glockenDateien","lohnExportAblegen","lohnExportEintrag","lohnExportListe","lohnExportName","lohnExportRepository","pruefsumme"], false));
vi.mock("../../modules/dokumentation/buecher/lohn.js", () => __paieStub(["LOHN_DOMAENEN","lohnbuch"], false));
vi.mock("../../modules/fuhrpark/lohnEntscheidung.js", () => __paieStub(["lohnEntscheidungenLesen"], false));
vi.mock("../../modules/lohn/abrechnungGlocke.js", () => __paieStub(["lohnAbrechnungGlockeAus"], false));
vi.mock("../../modules/lohn/abrechnungenGruppenSchalter.js", () => __paieStub(["abrechnungenGruppenAn"], false));
vi.mock("../../modules/lohn/auditFix1208.js", () => __paieStub(["auditFix1208An"], false));
vi.mock("../../modules/lohn/azk.js", () => __paieStub(["AZK_KORREKTUR_KEY"], false));
vi.mock("../../modules/lohn/azkAuszahlungMonat.js", () => __paieStub(["azkAuszahlungStatistik"], false));
vi.mock("../../modules/lohn/azkEinstellungenRegel.js", () => __paieStub(["AZK_EINSTELLUNGEN_KEY"], false));
vi.mock("../../modules/lohn/buero.js", () => __paieStub(["BUERO_QK","bueroAbwesenheitDazu","bueroKategorienJeMa","bueroLohnMonat","bueroRepository","seedeDemoBuero"], false));
vi.mock("../../modules/lohn/bueroPersonal.js", () => __paieStub(["DISPO_VERZEICHNIS_KEY","siehtBueroPersonal"], false));
vi.mock("../../modules/lohn/components/DatevPnrFeld.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/EinsatzbereichFeld.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/LohnBetragHinweis.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/LohnSperrenBaustelle.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/RechnungsausgangImport.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/StundensatzMatrix.jsx", () => __paieStub(["StundensatzAbweichungen"], false));
vi.mock("../../modules/lohn/components/ZuschlagRegelZusatz.jsx", () => __paieStub(["UezHinweis","UezSchwelle","ZuschlagEinheitWahl"], false));
vi.mock("../../modules/lohn/datevGrundlage.js", () => __paieStub(["datevGrundlageCsv","datevGrundlageZeilen"], false));
vi.mock("../../modules/lohn/datevOhnePnr.js", () => __paieStub(["datevOhnePnrFragen","datevZeilenOhnePnr"], false));
vi.mock("../../modules/lohn/doppelzeile.js", () => __paieStub(["ohneDoppelzeilen"], false));
vi.mock("../../modules/lohn/einheit.js", () => __paieStub(["LOHN_EINGAENGE","lohnMonatEinheitlich"], false));
vi.mock("../../modules/lohn/farben.js", () => __paieStub(["AMBER_LESBAR"], false));
vi.mock("../../modules/lohn/feiertagAltEditor.js", () => __paieStub(["altEditorFeiertagDazu"], false));
vi.mock("../../modules/lohn/grundlageAusgleich.js", () => __paieStub(["grundlageAusgleichArgument","useGrundlageAusgleich"], false));
vi.mock("../../modules/lohn/hooks.js", () => __paieStub(["useLohnSonderfaelle"], false));
vi.mock("../../modules/lohn/klaerung.js", () => __paieStub(["LOHN_KLAERUNG_QK","lohnKlaerungRepository"], false));
vi.mock("../../modules/lohn/konditionen.js", () => __paieStub(["konditionenAnwenden","lohnMotorNachziehen"], false));
vi.mock("../../modules/lohn/konditionenVorladen.js", () => __paieStub(["useKonditionenVorladen"], false));
vi.mock("../../modules/lohn/lnVersionenMarke.js", () => __paieStub(["mitLnMarkeNachLoeschen"], false));
vi.mock("../../modules/lohn/logic.js", () => __paieStub(["NACHTRAG_SPALTE","mindestAusGeld","mindestJeTag","mindestZeile","zaehltMit"], false));
vi.mock("../../modules/lohn/lohnAusgleich.js", () => __paieStub(["abschlussVorher","lohnAusgleich"], false));
vi.mock("../../modules/lohn/lohnGruppeKategorien.js", () => __paieStub(["kategorienQuellenJeFiche"], false));
vi.mock("../../modules/lohn/lohnGruppeMaId.js", () => __paieStub(["fichenMitNamen","lohnGruppeMaIdAn","lohnGruppeResolver","lohnKarteFiche","lohnKartePrueflinge","lohnKarteZeile"], false));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeSonderfall.js", () => __paieStub(["mindestGruppen","mindestJeTagSumme","sonderfallMaId","sonderfallZelle"], false));
vi.mock("../../modules/lohn/lohnMonatQuelle.js", () => __paieStub(["lohnMonatArgumente","lohnMonatKonfig","useLohnMonatQuellen"], false));
vi.mock("../../modules/lohn/lohnabrechnungen.js", () => __paieStub(["lohnabrechnungenGruppen"], false));
vi.mock("../../modules/lohn/meineAbrechnungen.js", () => __paieStub(["abrechnungenAnzeigen","meineLohnabrechnungen"], false));
vi.mock("../../modules/lohn/mindestGrund.js", () => __paieStub(["MINDEST_GRUND_HINWEIS","MINDEST_OHNE_GRUND","MINDEST_SD_QK","mindestGrundFehler","mindestGrundPflicht","mindestGrundPruefen","mindestStammdatenLesen"], false));
vi.mock("../../modules/lohn/nachweis.js", () => __paieStub(["KATEGORIE_VORRANG","arbeitsTageVon","einTagEineKategorie","istLeserFuer","kategorienAusDaten","kategorienVerlauf","vmaRegel"], false));
vi.mock("../../modules/lohn/pruefassistent.js", () => __paieStub(["PRUEF_URSACHE","lohnAnomalien","lohnZeilenAus"], false));
vi.mock("../../modules/lohn/rechnungsausgangImport.js", () => __paieStub(["lnOffenbachImportAn"], false));
vi.mock("../../modules/lohn/rechte.js", () => __paieStub(["NUR_SUIVI_ROLLEN","darfLohn","lohnSchreibRollen","rechtEntzogenText"], false));
vi.mock("../../modules/lohn/repository.js", () => __paieStub(["LOHN_KONDITIONEN_KEY","LOHN_KONFIG_KEY","seedeDemoLohn"], false));
vi.mock("../../modules/lohn/sonderfallNamen.js", () => __paieStub(["sonderfallNamenRepository"], false));
vi.mock("../../modules/lohn/stammdatenRueckleser.js", () => __paieStub(["geprueftSchreiben"], false));
vi.mock("../../modules/lohn/stundenkontoGutschrift.js", () => __paieStub(["abwesenheitsTage","stundenkontoGutschrift"], false));
vi.mock("../../modules/lohn/stundenlohnFeld.js", () => __paieStub([], true));
vi.mock("../../modules/lohn/stundenlohnTabelle.js", () => __paieStub(["beimVerlassen","stammdatenHeute","stundenlohnAlteTabelle"], false));
vi.mock("../../modules/lohn/uezEditorSperre.js", () => __paieStub(["UEZ_EDITOR_SPERRE_TEXT","uezAktivGesperrt","uezEditorEntschaerfen"], false));
vi.mock("../../modules/lohn/vertragsWochen.js", () => __paieStub(["stundenkontoSoll","vertragsWochenstunden"], false));
vi.mock("../../modules/lohn/zeilenDerPerson.js", () => __paieStub(["lohnZeilenDerPerson"], false));
vi.mock("../../modules/lohn/zuschlagSaetze.js", () => __paieStub(["ZS_FS","ZS_NUR_LESEN","darfZuschlaegeBearbeiten"], false));
vi.mock("../../modules/ma-profil/lohnNeuMarke.js", () => __paieStub(["lohnNeuFuer","profilGlockenTypen"], false));
vi.mock("../../modules/statistik/lohnPforte.js", () => __paieStub(["useLohnPforte"], false));
vi.mock("../../modules/statistik/lohnSichtbarkeit.js", () => __paieStub(["KLEINE_GRUPPE_HINWEIS","LOHN_NICHT_SICHTBAR","istKleineGruppe"], false));
vi.mock("../../modules/statistik/lohnkosten.js", () => __paieStub(["LOHNKOSTEN_FEHLEN_WORT","LOHNKOSTEN_QK","agregatVon","lohnkostenAblegen","lohnkostenBeimAbschluss","lohnkostenFehlenAusSumme","lohnkostenLaden","lohnkostenRepository","lohnkostenServerAn","mitLohnkosten","serverMonate"], false));
vi.mock("../../modules/tagesbericht/vertretungQuelle.js", () => __paieStub(["VORAUS_TAGE","kontenNamen","meineProjizieren","meineZeitraum","planProjizieren","ungedecktJeFunktion"], false));
vi.mock("../../modules/verlauf/lohnMaske.js", () => __paieStub(["GEHALT_AKTIONEN","KORREKTUR_AKTION","STUNDENSATZ_AKTIONEN","betragVerdeckt","gehaltMaskieren","lohnsatzMaskeAn"], false));
vi.mock("../../modules/zeitbefund/maLohnSicht.js", () => __paieStub(["MA_IST_GEPRUEFT_LESEN","abrechnungGlocke","geprueftNichtFrei","korrekturGlocke","korrekturGlockeWeg","maIstLage","maLohnGlockeSenden","maLohnGlockeZurueckziehen"], false));
vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));
const BANC = path.resolve(__dirname, "../../modules/planspiel1215/host/pupitre/__tests__/pupitre-1217.test.jsx");
if (!/\.filter\(\(f\) => !paieMig\(f\)\)/.test(fs.readFileSync(BANC, "utf8"))) throw new Error("PAIE : le filtre des migrations (patch besoins/I174/01) n'est pas dans pupitre-1217 — banc NON lancé");
await import("../../modules/planspiel1215/host/pupitre/__tests__/pupitre-1217.test.jsx");
