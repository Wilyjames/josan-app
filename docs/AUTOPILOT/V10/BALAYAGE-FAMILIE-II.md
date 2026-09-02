# BALAYAGE FAMILLE (ii) : LES EXPORTS SANS LECTEUR DE PRODUCTION

Généré le 2026-09-02 par scripts/v10/balayage/familie-ii.mjs (V10, l'organe des
balayages). 2033 exports examinés dans 293
fichiers de production ; 399 candidats sans aucun lecteur de
production hors de leur propre fichier, dont 98 que pas même un
banc ne nomme. Bancs lus : 673, plus 97 bancs d'agents
(agenten-*.test.js), comptés à part — voir la note sur les colonnes.

AVERTISSEMENT, à relire avant toute action : ceci est une liste de
CANDIDATS, pas de condamnés. Quatre pièges connus et documentés :
premièrement, un usage dynamique ou une convention inhabituelle échappe à
la détection textuelle ; deuxièmement, certains « code mort » sont VOULUS
et protégés par le Wortlaut (l'exemple canonique est l'entrée 158, le
réglage ÜZ — à ne pas confondre avec la garde n158 « kein Akt ohne Spur »,
élargie le 02.09 à tous les repositories) ; troisièmement, un export lu
seulement par les bancs peut être une surface de test légitime ;
quatrièmement, ce balayage ne voit que `export function|const|let|var|class` :
`export default`, `export { … }`, `export * from` et les déclarations
déstructurées lui sont INVISIBLES, donc absents du rapport — leur silence
ici n'est pas un quitus. Chaque candidat exige l'instruction complète de
la campagne : mesure, question s'il le faut, jamais de suppression sans
motif écrit.

LES DEUX COLONNES DE LECTEURS (séparées le 03.09.2026). « bancs » compte
les fichiers de test ordinaires : y figurer plaide pour une surface de
test légitime. « agents » compte les bancs de la campagne de mesure de la
nuit du 02.09 (src/**/__tests__/agenten-<territoire>-*.test.js), où un
défaut se prouve par `it.fails(...)` — le test PASSE tant que le défaut
existe et se retourne en `it(...)` à la réparation. Un export dont le seul
lecteur est un agent n'est pas protégé : cet échafaudage partira avec la
campagne. Le catalogue généré src/i18n.auto.js est écarté des deux listes.

| export | fichier | bancs | agents |
|---|---|---|---|
| versucheNeuLaden | src/components/FaulerBildschirm.jsx | 0 | 0 |
| etikettenFehler | src/components/QrCode.jsx | 1 | 0 |
| DEBOUNCE_MS | src/data/broadcast.js | 1 | 0 |
| planTopic | src/data/broadcast.js | 1 | 0 |
| starteTabellenRealtime | src/data/realtimeTabellen.js | 1 | 0 |
| FLAG_KEY | src/data/repositories/planung.js | 1 | 0 |
| leseSyncFehler | src/data/repositories/planung.js | 0 | 0 |
| matStatusEnum | src/data/repositories/planung.js | 1 | 0 |
| planungBackend | src/data/repositories/planung.js | 1 | 0 |
| rowsToWeek | src/data/repositories/planung.js | 1 | 0 |
| schichtStatusEnum | src/data/repositories/planung.js | 1 | 0 |
| SYNC_LOG_KEY | src/data/repositories/planung.js | 1 | 0 |
| weekToRows | src/data/repositories/planung.js | 1 | 0 |
| schichtOrt | src/data/schichtTor.js | 1 | 0 |
| aufgabeBereit | src/lib/aktionen.js | 1 | 0 |
| aufgabePrioritaet | src/lib/aktionen.js | 2 | 0 |
| meldungNochGueltig | src/lib/aktionen.js | 0 | 0 |
| meldungPrioritaet | src/lib/aktionen.js | 2 | 0 |
| PRIO_KLASSEN | src/lib/aktionen.js | 1 | 0 |
| PRIO_REGELN_STANDARD | src/lib/aktionen.js | 1 | 0 |
| PRIO_STUFEN | src/lib/aktionen.js | 1 | 0 |
| prioRegelnMitStandard | src/lib/aktionen.js | 0 | 0 |
| ADMIN_RESET_AUDIT_KEY | src/lib/backup.js | 0 | 1 |
| BACKUP_VERSION | src/lib/backup.js | 1 | 2 |
| backupDateiname | src/lib/backup.js | 3 | 1 |
| _registerLeeren | src/lib/befehle.js | 0 | 0 |
| befehlDefinition | src/lib/befehle.js | 2 | 0 |
| BefehlFehler | src/lib/befehle.js | 2 | 0 |
| befehlsListe | src/lib/befehle.js | 1 | 0 |
| materialAusgeben | src/lib/befehle.metier.js | 1 | 0 |
| schichtAendern | src/lib/befehle.metier.js | 1 | 0 |
| tankAnfrageEinreichen | src/lib/befehle.metier.js | 1 | 0 |
| NEULADEN_ABSTAND_MS | src/lib/chunkFehler.js | 1 | 0 |
| MONATE | src/lib/dates.js | 0 | 0 |
| quartalLabel | src/lib/dates.js | 1 | 0 |
| BEFUND_SCHWERE | src/lib/diagnose.js | 0 | 0 |
| REPARATUR_ART | src/lib/diagnose.js | 0 | 0 |
| DIENSTE | src/lib/dienste.js | 1 | 0 |
| wirkungsDienst | src/lib/dienste.js | 1 | 0 |
| cellV | src/lib/excel.js | 0 | 0 |
| parseZeitraum | src/lib/excel.js | 0 | 0 |
| pickVal | src/lib/excel.js | 0 | 0 |
| sheetMaxRow | src/lib/excel.js | 0 | 0 |
| exDatum | src/lib/export/brand.js | 2 | 0 |
| exStundenHM | src/lib/export/brand.js | 1 | 0 |
| exZahl | src/lib/export/brand.js | 2 | 0 |
| LOHN_PORTEN | src/lib/export/brand.js | 1 | 0 |
| datevBetrag | src/lib/export/datev.js | 3 | 1 |
| datevDatum | src/lib/export/datev.js | 2 | 1 |
| datevDatum8 | src/lib/export/datev.js | 0 | 0 |
| extfKopf | src/lib/export/datev.js | 0 | 1 |
| kostenZuBuchungen | src/lib/export/datev.js | 2 | 0 |
| manuelleRechnungenZuBuchungen | src/lib/export/datev.js | 1 | 0 |
| rechnungenZuBuchungen | src/lib/export/datev.js | 2 | 1 |
| dokumentZeilen | src/lib/export/dokument.js | 1 | 0 |
| fusszeile | src/lib/export/excel.js | 0 | 0 |
| kopfband | src/lib/export/excel.js | 0 | 0 |
| readDataUrl | src/lib/files.js | 0 | 0 |
| _frageZuruecksetzen | src/lib/frage.js | 1 | 0 |
| _warteschlangeLaenge | src/lib/frage.js | 1 | 0 |
| katalogMitZusatz | src/lib/funktionen.js | 1 | 0 |
| nurGrundlohn | src/lib/funktionen.js | 2 | 0 |
| kaestenJeRechnungsNr | src/lib/geld.js | 1 | 1 |
| nrmBst | src/lib/geld.js | 1 | 0 |
| GEO | src/lib/geo.js | 1 | 0 |
| simplifyAddr | src/lib/geo.js | 2 | 0 |
| MAX_TREFFER | src/lib/globalSuche.js | 1 | 0 |
| herkunftDatum | src/lib/herkunft.js | 1 | 0 |
| abwesenheitOeffentlich | src/lib/impakt.js | 1 | 0 |
| kanalRegisterLeeren | src/lib/kanalstatus.js | 0 | 1 |
| kanalZustand | src/lib/kanalstatus.js | 0 | 1 |
| AUSFALL_BEZAHLT_ZUSCHLAEGE | src/lib/lohn.js | 1 | 0 |
| normPausen | src/lib/lohn.js | 1 | 0 |
| PAUSE_DEF | src/lib/lohn.js | 2 | 0 |
| pauseMinFor | src/lib/lohn.js | 1 | 0 |
| gemerkterBlob | src/lib/lohnsaetze.js | 0 | 0 |
| LOHN_FELDER | src/lib/lohnsaetze.js | 1 | 1 |
| lohnsaetzeLesen | src/lib/lohnsaetze.js | 0 | 0 |
| lohnsaetzeVergessen | src/lib/lohnsaetze.js | 1 | 0 |
| lohnTeil | src/lib/lohnsaetze.js | 1 | 0 |
| NEULADUNG_SPERRE_MS | src/lib/neuladung.js | 1 | 0 |
| sollNeuLaden | src/lib/neuladung.js | 1 | 0 |
| PLAN_TRENNER | src/lib/planNachricht.js | 3 | 0 |
| planEmpfaenger | src/lib/planNachricht.js | 6 | 0 |
| FUNKTION_SCHEIN | src/lib/planungsAssistent.js | 1 | 0 |
| tuerLage | src/lib/planungsAssistent.js | 2 | 0 |
| KEIN_PROFIL | src/lib/roles.js | 1 | 2 |
| KEIN_PROFIL_TEXT | src/lib/roles.js | 0 | 0 |
| MATERIAL_SCHREIBT | src/lib/roles.js | 3 | 0 |
| schreibRechteFehler | src/lib/roles.js | 4 | 3 |
| istLadeSchreiben | src/lib/sentinelle.js | 1 | 0 |
| konstatiere | src/lib/sentinelle.js | 1 | 0 |
| LADEFENSTER_MS | src/lib/sentinelle.js | 1 | 0 |
| liesKonstate | src/lib/sentinelle.js | 1 | 0 |
| pruefeLohnCent | src/lib/sentinelle.js | 1 | 0 |
| pruefePlanbarkeit | src/lib/sentinelle.js | 1 | 0 |
| SENTINELLE_KEY | src/lib/sentinelle.js | 1 | 0 |
| sitzungTotSchonGemeldet | src/lib/sitzung-tot.js | 0 | 0 |
| KUNDEN_STANDARD | src/lib/stammdaten.js | 1 | 0 |
| verwaisteLohnsaetze | src/lib/stammdaten.js | 1 | 1 |
| beimStartSenden | src/lib/storage.js | 1 | 1 |
| istEigeneSchreibung | src/lib/storage.js | 2 | 0 |
| istVerweigert | src/lib/storage.js | 0 | 0 |
| KOLLISION_MELDUNG | src/lib/storage.js | 2 | 0 |
| seitherGeschrieben | src/lib/storage.js | 1 | 0 |
| versionVergessen | src/lib/storage.js | 0 | 1 |
| akteurPerson | src/lib/verlauf.js | 2 | 1 |
| EVENTLOG_ARCHIV_KEY | src/lib/verlauf.js | 3 | 1 |
| richtigstellungenMitArchiv | src/lib/verlauf.js | 0 | 0 |
| istTeilzeit | src/lib/vertrag.js | 2 | 0 |
| istVollzeit | src/lib/vertrag.js | 3 | 1 |
| krankBezahlt | src/lib/vertrag.js | 3 | 0 |
| STEUERKLASSE_INFO | src/lib/vertrag.js | 0 | 0 |
| steuerklasseVon | src/lib/vertrag.js | 4 | 0 |
| vertragVon | src/lib/vertrag.js | 1 | 0 |
| BESTAETIGUNG_PFLICHT_AB | src/lib/woche.js | 6 | 0 |
| bestaetigungsStand | src/lib/woche.js | 0 | 0 |
| icsStamp | src/lib/woche.js | 0 | 0 |
| istBestandGeschuetzt | src/lib/woche.js | 1 | 0 |
| STATUS_LABEL | src/lib/woche.js | 1 | 0 |
| AU_MAHN_STUFEN | src/modules/abwesenheit/logic.js | 3 | 0 |
| periodenStatus | src/modules/abwesenheit/logic.js | 1 | 1 |
| verfPerioden | src/modules/abwesenheit/logic.js | 1 | 0 |
| gueltigBisTag | src/modules/anschlaege/logic.js | 0 | 0 |
| istDispoLesung | src/modules/anschlaege/logic.js | 1 | 0 |
| ANTRAG_ERLEDIGT | src/modules/antraege/logic.js | 1 | 0 |
| ANTRAG_TIMELINE_WORT | src/modules/antraege/timeline.js | 2 | 0 |
| FARBE | src/modules/bestaetigung/logic.js | 0 | 0 |
| fingerprintVon | src/modules/bestaetigung/logic.js | 3 | 0 |
| schichtEndeAusSnap | src/modules/bestaetigung/logic.js | 0 | 1 |
| selbstAntwortErlaubtAusSnap | src/modules/bestaetigung/logic.js | 0 | 0 |
| vergleicheSchnappschuss | src/modules/bestaetigung/logic.js | 2 | 0 |
| ERINNER_KEY | src/modules/bestaetigung/repository.js | 1 | 1 |
| RUECK_KEY | src/modules/bestaetigung/repository.js | 1 | 0 |
| BESTAETIGUNG_FRIST_H | src/modules/bestaetigung/rueck.js | 1 | 0 |
| FELD_WORT | src/modules/bestaetigung/versionierung.js | 0 | 0 |
| RELANCE_REGELN_STANDARD | src/modules/bestaetigung/versionierung.js | 0 | 1 |
| RELANCE_STUFEN | src/modules/bestaetigung/versionierung.js | 0 | 0 |
| RELANCE_WORT | src/modules/bestaetigung/versionierung.js | 0 | 0 |
| relanceRang | src/modules/bestaetigung/versionierung.js | 1 | 0 |
| relanceRegelnMitStandard | src/modules/bestaetigung/versionierung.js | 0 | 0 |
| baustelleKonvId | src/modules/chat/logic.js | 4 | 0 |
| baustelleTeam | src/modules/chat/logic.js | 3 | 0 |
| zielBaustellen | src/modules/dateien/logic.js | 3 | 0 |
| DUBLETTE_WAHRSCHEINLICH | src/modules/dateien/qualitaet.js | 2 | 1 |
| MANGEL_WORT | src/modules/dateien/qualitaet.js | 0 | 0 |
| QUALITAET_MAENGEL | src/modules/dateien/qualitaet.js | 1 | 0 |
| QUALITAET_REGELN_STANDARD | src/modules/dateien/qualitaet.js | 0 | 0 |
| qualitaetRegelnMitStandard | src/modules/dateien/qualitaet.js | 0 | 0 |
| VOLLSTAENDIG_ZUSTAND | src/modules/dateien/qualitaet.js | 1 | 0 |
| ZUSTAND_WORT | src/modules/dateien/qualitaet.js | 0 | 0 |
| ALLES_ROLLEN | src/modules/datencenter/logic.js | 3 | 1 |
| BEARB_META | src/modules/datencenter/logic.js | 0 | 0 |
| bearbStatusVon | src/modules/datencenter/logic.js | 2 | 0 |
| kategorienFuer | src/modules/datencenter/logic.js | 8 | 1 |
| demoRaumLeeren | src/modules/demo/global.js | 0 | 0 |
| GLOBAL_DEMO_KEY | src/modules/demo/global.js | 2 | 1 |
| KOMPLETT_LEEREN | src/modules/demo/global.js | 3 | 1 |
| BEKANNTE_SCHLUESSEL | src/modules/diagnose/sammler.js | 0 | 0 |
| ERLAUBTE_PREFIXE | src/modules/diagnose/sammler.js | 1 | 0 |
| LEGACY_PREFIXE | src/modules/diagnose/sammler.js | 1 | 0 |
| KORREKTUR_ARTEN | src/modules/durchfuehrung/abschluss.js | 0 | 0 |
| KORREKTUR_WORT | src/modules/durchfuehrung/abschluss.js | 1 | 0 |
| KONTROLL_STATUS | src/modules/durchfuehrung/kontrolle.js | 1 | 0 |
| KONTROLLE_KEY | src/modules/durchfuehrung/kontrolle.js | 2 | 0 |
| KONTROLLE_QK | src/modules/durchfuehrung/kontrolle.js | 0 | 0 |
| dsKey | src/modules/durchfuehrung/logic.js | 2 | 0 |
| DURCH_META | src/modules/durchfuehrung/logic.js | 0 | 0 |
| eintragVon | src/modules/durchfuehrung/logic.js | 3 | 0 |
| istAbgesagt | src/modules/durchfuehrung/logic.js | 2 | 0 |
| istFaellig | src/modules/durchfuehrung/logic.js | 1 | 0 |
| ABDECKUNG_AUS_TEXT | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| ABDECKUNG_SCHWELLE | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| ABDECKUNG_UNBEKANNT | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| abwesenheitAm | src/modules/einsatzsteuerung/logic.js | 2 | 1 |
| ACHSE_LABEL | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| AENDERUNG | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| aenderungText | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| aktionNochGueltig | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| ALT_BEWERTUNG_LABEL | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| ALT_BEWERTUNG_STICHTAG | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| betroffenePersonen | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| betroffeneZellen | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| BEWERTBAR_MIN_POSTEN | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| DISTANZ_GRUND | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| DISTANZ_TEXT | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| distanzEintrag | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| distanzLage | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| distanzSchluesselTeile | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| EBENE | src/modules/einsatzsteuerung/logic.js | 6 | 1 |
| EBENE_TITEL | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| eintragFuerWert | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| ESKALATION_TAGE | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| FAKT | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| FALL_FAKT_PRUEFER | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| FALL_GRUND | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| FALL_STATUS | src/modules/einsatzsteuerung/logic.js | 4 | 0 |
| fallAnlegen | src/modules/einsatzsteuerung/logic.js | 6 | 0 |
| fallFakt | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| fallGrundText | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| fallSchluessel | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| festschreibungIntakt | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| fristAusSchicht | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| fristUeberschritten | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| GEO_MAX_VERSUCHE | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| GEWICHTE_BASIS | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| grenzeIntakt | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| gruppiertNachPerson | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| ID_FELD | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| istFallStatus | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| jugeableArten | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| KORREKTUR_MAX | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| KORREKTUR_MIN | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| KORREKTUR_NEUTRAL | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| korrekturZuruecksetzen | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| KOSTEN_GETEILT | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| KOSTEN_REIHENFOLGE | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| MAGERER_GEWINN_JE_PERSON | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| maNachId | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| maSuchen | src/modules/einsatzsteuerung/logic.js | 3 | 0 |
| NAMENSFELDER | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| namensPatch | src/modules/einsatzsteuerung/logic.js | 2 | 1 |
| NOTE_GEWICHT_PRO_PUNKT | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| OPTIMIERER_BESCHRIFTUNG | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| OPTIMIERER_VERBOTENE_BESCHRIFTUNG | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| PERSONEN_FELDER | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| REPARATUR | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| schulungAm | src/modules/einsatzsteuerung/logic.js | 1 | 1 |
| SIMULATION_FAEHIGKEITEN | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| SIMULATION_VERBOTEN | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| simulationAbgelaufen | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| sperreBleibtSperre | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| sperrPraedikat | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| strategieGewichte | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| SYSTEMATIK_EINIGKEIT | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| SYSTEMATIK_MIN_PROBEN | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| SYSTEMATIK_SCHWELLE_PROZENT | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| TRENNER | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| UEBERNAHME | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| unantastbareGruende | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| UNBEKANNT_TEXT | src/modules/einsatzsteuerung/logic.js | 0 | 1 |
| unbekannteSchluessel | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| unterscheider | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| VERBRAUCH_GRUND | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| VERBRAUCH_LAGE | src/modules/einsatzsteuerung/logic.js | 0 | 0 |
| VERBRAUCH_QUELLE | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| verhandelbareSchluessel | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| vorschlagKeyVon | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| zellenMaId | src/modules/einsatzsteuerung/logic.js | 0 | 1 |
| zellSchluessel | src/modules/einsatzsteuerung/logic.js | 1 | 0 |
| zuverlaessigkeitsDimension | src/modules/einsatzsteuerung/logic.js | 2 | 0 |
| BAREM_KEY | src/modules/einsatzsteuerung/repository.js | 0 | 0 |
| DISTANZ_KEY | src/modules/einsatzsteuerung/repository.js | 0 | 0 |
| istSaat | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| SAAT_ADRESSE | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| SAAT_FAHRZEUG_KOSTEN_TAG | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| SAAT_ORTE | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| SAAT_SCHEINE | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| saatAdressen | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| saatAlleLeute | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| saatDistanzen | src/modules/einsatzsteuerung/saat.js | 0 | 0 |
| amTagDatum | src/modules/fahrgemeinschaft/logic.js | 0 | 0 |
| fahrgemeinschaftEmpfehlung | src/modules/fahrgemeinschaft/logic.js | 2 | 0 |
| FAHRT_GESPERRTE_STATUS | src/modules/fahrgemeinschaft/logic.js | 1 | 0 |
| SITZE_STANDARD | src/modules/fahrgemeinschaft/logic.js | 2 | 0 |
| wohnzone | src/modules/fahrgemeinschaft/logic.js | 1 | 0 |
| zeitGrappen | src/modules/fahrgemeinschaft/logic.js | 1 | 1 |
| FG_ABLEHNUNG_EMPFAENGER | src/modules/fahrgemeinschaft/repository.js | 1 | 0 |
| FG_BESTAETIGUNG_EMPFAENGER | src/modules/fahrgemeinschaft/repository.js | 1 | 0 |
| FG_STORNO_EMPFAENGER | src/modules/fahrgemeinschaft/repository.js | 1 | 0 |
| FG_VORSCHLAG_EMPFAENGER | src/modules/fahrgemeinschaft/repository.js | 1 | 0 |
| EFFIZIENZ_REGELN_STANDARD | src/modules/fuhrpark/effizienz.js | 1 | 0 |
| EFFIZIENZ_WORT | src/modules/fuhrpark/effizienz.js | 1 | 0 |
| effizienzRegelnMitStandard | src/modules/fuhrpark/effizienz.js | 1 | 0 |
| PROTOKOLL_ART | src/modules/fuhrpark/logic.js | 0 | 0 |
| TUEV_ABGELAUFEN_MARKE | src/modules/fuhrpark/logic.js | 1 | 0 |
| TUEV_STUFEN | src/modules/fuhrpark/logic.js | 1 | 1 |
| zielAdresseVon | src/modules/kraftstoff/hooks.js | 0 | 0 |
| adresseGenau | src/modules/kraftstoff/logic.js | 3 | 1 |
| belegverlustErlaubt | src/modules/kraftstoff/logic.js | 1 | 0 |
| GENEHMIGT_STATUS | src/modules/kraftstoff/logic.js | 2 | 0 |
| istZuordnungFreigegeben | src/modules/kraftstoff/logic.js | 1 | 0 |
| KRAFTSTOFF_STATUS | src/modules/kraftstoff/logic.js | 1 | 0 |
| ocrSummeAusTexten | src/modules/kraftstoff/logic.js | 3 | 1 |
| offeneZuordnungen | src/modules/kraftstoff/logic.js | 1 | 0 |
| PHASEN | src/modules/kraftstoff/logic.js | 0 | 0 |
| RUECKZAHLUNG_GRUND | src/modules/kraftstoff/logic.js | 0 | 0 |
| rund1 | src/modules/kraftstoff/logic.js | 0 | 0 |
| umwegKmSumme | src/modules/kraftstoff/logic.js | 1 | 0 |
| VERBRAUCH_MAX_KM | src/modules/kraftstoff/logic.js | 1 | 0 |
| zuordnungZiele | src/modules/kraftstoff/logic.js | 0 | 0 |
| erkenneSumme | src/modules/kraftstoff/ocr.js | 0 | 0 |
| PLAUSI_REGELN_STANDARD | src/modules/kraftstoff/plausibilitaet.js | 0 | 0 |
| plausiRegelnMitStandard | src/modules/kraftstoff/plausibilitaet.js | 0 | 0 |
| KRAFTSTOFF_FREIGABE_UEBERWACHUNG | src/modules/kraftstoff/repository.js | 2 | 0 |
| LOHNABZUG_STATUS | src/modules/kraftstoff/repository.js | 0 | 0 |
| LNANFRAGE_KEY | src/modules/ln/anfrageRepository.js | 0 | 0 |
| berichteFuer | src/modules/ln/kanal.js | 1 | 0 |
| KLAERUNG_KEY | src/modules/ln/klaerung.js | 1 | 0 |
| refKey | src/modules/ln/klaerung.js | 0 | 0 |
| LN_QUELLE | src/modules/ln/logic.js | 1 | 0 |
| LN_QUELLE_META | src/modules/ln/logic.js | 1 | 0 |
| lnRelevant | src/modules/ln/logic.js | 3 | 0 |
| quelleVon | src/modules/ln/logic.js | 2 | 0 |
| PRUEF_GEWICHT | src/modules/ln/pruefscore.js | 0 | 0 |
| RECHNUNG_VERLAUF | src/modules/ln/rechnung.js | 1 | 0 |
| BUERO_ABSCHLUSS_KEY | src/modules/lohn/buero.js | 0 | 1 |
| BUERO_KEY | src/modules/lohn/buero.js | 2 | 1 |
| BUERO_KONFIG_KEY | src/modules/lohn/buero.js | 0 | 1 |
| bueroDatevZeilen | src/modules/lohn/buero.js | 1 | 0 |
| einsatzTageVon | src/modules/lohn/nachweis.js | 1 | 1 |
| VMA_STANDARD | src/modules/lohn/nachweis.js | 0 | 0 |
| verlaufSeiten | src/modules/lohn/nachweisPdf.js | 1 | 0 |
| VORLAGE_FARBEN | src/modules/lohn/nachweisVorlage.js | 0 | 0 |
| LOHN_PRUEF_REGELN_STANDARD | src/modules/lohn/pruefassistent.js | 1 | 0 |
| lohnPruefRegelnMitStandard | src/modules/lohn/pruefassistent.js | 0 | 0 |
| LAGE_GEBUNDEN | src/modules/material/bestandslage.js | 2 | 0 |
| einheitDraussen | src/modules/material/logic.js | 2 | 0 |
| einheitHalter | src/modules/material/logic.js | 1 | 0 |
| einheitSaldo | src/modules/material/logic.js | 2 | 0 |
| einheitTraeger | src/modules/material/logic.js | 1 | 0 |
| entlastendeRueckgaben | src/modules/material/logic.js | 1 | 0 |
| matCodeKollisionen | src/modules/material/logic.js | 1 | 0 |
| seitFuerMenge | src/modules/material/logic.js | 1 | 0 |
| uebergabeUnbeantwortet | src/modules/material/logic.js | 3 | 0 |
| unterwegsAnteile | src/modules/material/logic.js | 2 | 0 |
| vorschlagGrundText | src/modules/material/logic.js | 1 | 0 |
| OBJEKTIV_AKTIONEN | src/modules/notation/logic.js | 0 | 0 |
| QUELLE_LABEL | src/modules/notation/logic.js | 0 | 0 |
| regelnDiff | src/modules/notation/repository.js | 1 | 0 |
| zerlege | src/modules/notifications/aufraeumen.js | 3 | 0 |
| baustelleStorniertNotif | src/modules/notifications/ereignisse.js | 4 | 0 |
| MATERIAL_GEPLANT_PRAEFIX | src/modules/notifications/ereignisse.js | 1 | 0 |
| materialRueckgabeFaelligNotif | src/modules/notifications/ereignisse.js | 1 | 0 |
| rueckgabeFaelligBasis | src/modules/notifications/ereignisse.js | 3 | 0 |
| STORNO_STATUS | src/modules/notifications/ereignisse.js | 2 | 0 |
| stornoLabel | src/modules/notifications/ereignisse.js | 1 | 0 |
| UEBERGABE_FEHL_PRAEFIX | src/modules/notifications/ereignisse.js | 1 | 0 |
| UEBERNOMMEN_PRAEFIX | src/modules/notifications/ereignisse.js | 1 | 0 |
| uebernommenBasis | src/modules/notifications/ereignisse.js | 0 | 0 |
| AKTION_KINDS | src/modules/notifications/logic.js | 3 | 0 |
| FRIST_TYPEN | src/modules/notifications/logic.js | 1 | 0 |
| istDispoZiel | src/modules/notifications/logic.js | 1 | 0 |
| PRIO_RANG | src/modules/notifications/logic.js | 2 | 0 |
| vergleicheZuErledigen | src/modules/notifications/logic.js | 5 | 0 |
| zielErreichbar | src/modules/notifications/logic.js | 6 | 1 |
| bauePushPayload | src/modules/notifications/push.js | 2 | 0 |
| DEMO_ENDPOINT | src/modules/notifications/push.js | 1 | 0 |
| pushUrgency | src/modules/notifications/push.js | 3 | 0 |
| urlBase64ToUint8Array | src/modules/notifications/push.js | 2 | 0 |
| _kvBackend | src/modules/notifications/repository.js | 1 | 1 |
| _resetDemo | src/modules/notifications/repository.js | 110 | 5 |
| demoSeed | src/modules/notifications/repository.js | 2 | 0 |
| KV_NOTIF_V2_KEY | src/modules/notifications/repository.js | 6 | 1 |
| KV_STATUS_KEY | src/modules/notifications/repository.js | 5 | 1 |
| meldungUnveraendert | src/modules/notifications/repository.js | 1 | 0 |
| gehoertZuProjekt | src/modules/projekte/logic.js | 2 | 0 |
| betragCtVon | src/modules/projekte/nachtrag.js | 0 | 0 |
| NACHTRAG_ARTEN | src/modules/projekte/nachtrag.js | 1 | 0 |
| NACHTRAG_REGELN_STANDARD | src/modules/projekte/nachtrag.js | 0 | 0 |
| NACHTRAG_STATUS_WORT | src/modules/projekte/nachtrag.js | 0 | 0 |
| NACHTRAG_WORT | src/modules/projekte/nachtrag.js | 1 | 0 |
| nachtragRegelnMitStandard | src/modules/projekte/nachtrag.js | 0 | 0 |
| NACHTRAG_ABRECHENBAR_EMPFAENGER | src/modules/projekte/repository.js | 1 | 0 |
| NACHTRAG_EINGEREICHT_EMPFAENGER | src/modules/projekte/repository.js | 1 | 0 |
| ENTSCHEIDUNG_KEY | src/modules/statistik/entscheidungen.js | 1 | 0 |
| WIRTSCHAFT_REGELN_KEY | src/modules/statistik/entscheidungen.js | 1 | 0 |
| kostenAusFuhrpark | src/modules/statistik/hooks.js | 1 | 0 |
| anteilSchluessel | src/modules/statistik/logic.js | 0 | 0 |
| aufteilungFehler | src/modules/statistik/logic.js | 1 | 1 |
| giltInZeitraum | src/modules/statistik/logic.js | 2 | 0 |
| kostenSpalte | src/modules/statistik/logic.js | 1 | 0 |
| LAST_BASEN | src/modules/statistik/logic.js | 0 | 0 |
| modellSchluessel | src/modules/statistik/logic.js | 0 | 0 |
| positionBetragCt | src/modules/statistik/logic.js | 2 | 1 |
| traegtLast | src/modules/statistik/logic.js | 1 | 0 |
| zielBaustelleVon | src/modules/statistik/logic.js | 1 | 0 |
| kostenAusEreignissen | src/modules/statistik/sammler.js | 2 | 0 |
| kostenAusKraftstoff | src/modules/statistik/sammler.js | 2 | 0 |
| kostenAusMaterial | src/modules/statistik/sammler.js | 1 | 0 |
| kostenAusSchulungen | src/modules/statistik/sammler.js | 2 | 0 |
| kostenAusUnterkunft | src/modules/statistik/sammler.js | 10 | 0 |
| prognoseRechnen | src/modules/statistik/wirtschaft.js | 5 | 0 |
| ursachenAnalyse | src/modules/statistik/wirtschaft.js | 5 | 0 |
| fristAusEreignis | src/modules/todo/logic.js | 1 | 0 |
| belegtIstGeplant | src/modules/unterkunft/logic.js | 1 | 0 |
| VERTRAG_WARNUNG_TAGE | src/modules/unterkunft/logic.js | 4 | 0 |
| WARN_AUSLASTUNG | src/modules/unterkunft/logic.js | 1 | 0 |
| UNTERKUNFT_BELEGUNG_EMPFAENGER | src/modules/unterkunft/repository.js | 3 | 0 |
| UNTERKUNFT_ZUORDNUNG_EMPFAENGER | src/modules/unterkunft/repository.js | 1 | 0 |
| DOKUMENT_REGEL_STANDARD | src/modules/verwaltung/logic.js | 2 | 0 |
| gebuchteUrlaubstage | src/modules/verwaltung/logic.js | 1 | 0 |
| urlaubstageListe | src/modules/verwaltung/logic.js | 1 | 0 |
| verdraengteUrlaubstage | src/modules/verwaltung/logic.js | 2 | 0 |
| PERSONALAKTE_KEY | src/modules/verwaltung/repository.js | 1 | 0 |
| QUALIS_KEY | src/modules/verwaltung/repository.js | 0 | 0 |
| downloadSharePointExcel | src/sharepoint.js | 0 | 0 |
| sharepointConfigured | src/sharepoint.js | 0 | 0 |
| FS_SKALA | src/styles.js | 1 | 0 |


## Deux lignes que la nuit du 02→03.09.2026 a rendues parlantes

<!-- 03.09.2026, tick d'adaptation doc-BALAYAGE-FAMILIE-II. Rapport re-mesuré à
     froid après les 45 agents de réparation (AGENTEN-BILAN-2026-09-02.md) ;
     décisions Q06/Q41 et Q27 retenues (dossier des règles K-1525, clos par
     K-1542). Faits vérifiés par lecture de src/ cette nuit. -->

- **`KEIN_PROFIL_TEXT`** (src/lib/roles.js, aucun lecteur : ni production, ni
  banc, ni banc d'agent) — Q06/Q41 veut qu'un profil inconnu ouvre « konto »
  avec ce texte, jamais le menu master. La moitié de la règle vit :
  `KEIN_PROFIL` route bien vers « konto » (roles.js:315) et des bancs le
  gardent. L'autre moitié est orpheline — la chaîne « Kein Profil hinterlegt —
  bitte bei der Disposition melden. » n'est rendue NULLE PART dans src/ ; hors
  sa déclaration (roles.js:501) elle n'est citée que par un commentaire de son
  propre fichier (roles.js:314). À instruire vers le HAUT : ce n'est pas un
  export à supprimer, c'est un écran à brancher.
- **`TUEV_ABGELAUFEN_MARKE`** (src/modules/fuhrpark/logic.js, 1 banc) — faux
  positif, ligne close, à ne pas ré-instruire : la marque « — ⚠ TÜV abgelaufen »
  que Q27 fait porter aux `<select>` de Kfz-Kosten, Versicherung et Ereignisse
  est composée par `fahrzeugAuswahlLabel` DANS le même fichier (logic.js:81) ;
  aucune production extérieure n'a besoin de la constante, et son unique banc
  la garde à bon droit.

<!-- 03.09.2026 : l'instrument estampille `new Date().toISOString()`, soit le
     jour UTC. Lancé à 01h4x heure locale il date ce rapport du 02.09 alors que
     la nuit est celle du 03 ; la mesure ci-dessus est donc celle de la nuit du
     02→03.09.2026. La correction de l'horodatage appartient à familie-ii.mjs,
     pas à ce document. -->

LECTURE DES BILANS VITEST, pour qui instruira ces lignes : la suite fait ~770
fichiers / ~10 700 tests en 6 à 10 minutes et elle compte des « expected fail »
qui NE SONT PAS des rouges — un `it.fails(...)` qui passe PROUVE un défaut
encore vivant, et se retourne en `it(...)` à la réparation. Un décompte qui le
prend pour un échec condamne des lignes saines.
