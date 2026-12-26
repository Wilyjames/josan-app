# Annexe A — inventaire des gestes d'écriture (couverture)

> Inventaire en lecture seule du 16.12.2026 (agent d'inventaire, relu par ABL-AUDIT). Repris tel quel : la méthode, les tableaux A, B, C et les limites. Écart signalé par l'agent : un grep a balayé un fichier `src/modules/stammdaten/*` dont le nom contient « Lohn » ; seuls deux noms de fonctions sont apparus, rien n'en est utilisé.

# Inventaire des gestes d'écriture — josan-app (branche reprise/ablaeufe-audit-1216)

Méthode : befehle.metier.js (10 Befehle) + toutes les méthodes d'écriture (sSet/dualSchreiben/insert/update/upsert/delete/rpc) des 65 fichiers `*repository*.js` sous src (hors lohn) + data/repositories, lib/audit, lib/dokument, lib/ketten, lib/erfahrung + écritures hors repository dans les modules. 1 geste = 1 méthode d'écriture distincte (doublons façade KV/tables comptés une fois quand identifiables). Lignes = ligne de déclaration de la méthode dans le fichier indiqué (chemin relatif à src/modules sauf mention). Non lus (interdiction) : tout chemin contenant « lohn », AbwesenheitenView.jsx.

## Chiffres

| mesure | valeur |
|---|---|
| gestes d'écriture inventoriés | 614 |
| gestes TECHNIQUES (exclus) | 231 |
| gestes MÉTIER | 383 |
| gestes métier couverts par ≥1 pas d'Ablauf | 328 |
| dont couverts seulement « transversalement » (chat/dispoteam = informer/antworten) | 9 |
| gestes métier SANS Ablauf | 55 |
| **taux de couverture gestes** | **85.6 %** (strict, sans transversal : 83.3 %) |
| modules src/modules (hors lohn) | 80 |
| modules métier (≥1 geste métier propre) | 33 |
| modules métier couverts (≥1 geste porté) | 28 |
| modules métier non couverts | anschlaege, bautagebuch, smart, tagesbericht, todo |
| pas du catalogue | 251 (53 Abläufe) |
| pas fantômes (aucun écran/geste) | 54 |
| pas [lohn] non vérifiables (interdiction) | 8 |
| **taux de pas ancrés dans l'app** | **189/251 = 75,3 %** (189/243 = 77,8 % hors lohn) |

Modules sans écriture propre (UI / lecture / écrans MA qui écrivent via les repositories ci-dessous) : autopilotRessourcen, cockpitMetier, erfahrung (écrit via lib/erfahrung), gemeinsam, geraet, kennzahlenSchirm, ketten (via lib/ketten), konto, ma, ma-design, ma-einreichen (→ abwesenheit/arbeitsunfall/antraege), ma-suche, maB3 (→ kraftstoff/material), maDesign2, maTabbar, maTabbarB2, maTeamB1, maTeamB2, mitteilungen, navigation, pflichten, phasec, postfachDomaenen, pwa, rueckgaengig, schale, suche, telPremium, tutorial, tutorial-integriert, wochenplan (lecture RundDeckung ; écrit via data/repositories/planung), zeitMeldung, zwillingMa, zwillingRechner, zwillingZustand.

## Tableau A — module | écrans | gestes d'écriture | Ablauf porteur | type

| module | écrans | gestes d'écriture (fichier:ligne) | n | Ablauf porteur | M/T |
|---|---|---|---|---|---|
| lib/befehle.metier | (portes communes) | schichtAendern src/lib/befehle.metier.js:48 → planung.writeWeek | 1 | wochenplan_bestaetigung#1, schicht_tausch#1, austritt#2, urlaub_antrag#2, baustellenende#1 | métier |
| lib/befehle.metier |  | durchfuehrungAbschliessen src/lib/befehle.metier.js:71 → durchfuehrung/repository.js:242 setzen | 1 | einsatz_zur_rechnung#1-2, wochenplan_bestaetigung#5 | métier |
| lib/befehle.metier |  | fahrgemeinschaftBestaetigen src/lib/befehle.metier.js:99 / fahrgemeinschaftAblehnen src/lib/befehle.metier.js:360 → fahrgemeinschaft/repository.js:778/843 | 2 | fahrgemeinschaft_ausfall#1, unterkunft_einzug#3, schicht_tausch#2 | métier |
| lib/befehle.metier |  | tankAnfrageEinreichen src/lib/befehle.metier.js:118 → kraftstoff/repository.js:552 einreichen | 1 | tankbeleg#1 (côté MA) | métier |
| lib/befehle.metier |  | materialAusgeben src/lib/befehle.metier.js:141 → material/repository.js:923 bewegungBuchen | 1 | material_qr#1, neueinstellung#4 | métier |
| lib/befehle.metier |  | unterkunftZuordnen src/lib/befehle.metier.js:165 → unterkunft/repository.js:343 belegen | 1 | unterkunft#5, unterkunft_einzug#1 | métier |
| lib/befehle.metier |  | nachtragEinreichen src/lib/befehle.metier.js:214 → projekte/repository.js:690 nachtragStatus | 1 | nachtrag#2,#4,#5 | métier |
| lib/befehle.metier |  | kostenZuordnen src/lib/befehle.metier.js:273 → statistik/repository.js:264 zuordnungSetzen | 1 | projekt_controlling#3, mietmaterial#6 | métier |
| lib/befehle.metier |  | entscheidungUmsetzen src/lib/befehle.metier.js:331 → statistik/entscheidungen.js:123 statusSetzen | 1 | projekt_controlling#5, altfall_klaerung#2 | métier |
| data/repositories/planung | Einsatztabelle (legacy/App.jsx, wochenplan) | writeWeek :197, writeWeekZusammengefuehrt :937, vormerkenWeek :1144 | 3 | wochenplan_bestaetigung#1, schicht_tausch#1, unterweisung_schulung#3, fahrzeug_schaden#2 | métier |
| data/repositories/planung |  | praesenzSetzen :1059, praesenzVerlassen :1100, writeIndex :199 | 3 | - | technique |
| data/repositories/stammdatenTabellen | StammdatenSchirm | mitarbeiterZeileSchreiben :493, austrittZeileSchreiben :435 | 2 | neueinstellung#2 (NA:lohn), austritt#1 (NA:lohn) | métier |
| data/repositories/auditMappe | AuditMappe, AuditParcours | anlegen :180, umfangSetzen :205, befundSetzen :284, gleisSetzen :317, zurueckziehen :363, wiederherstellen :383 | 6 | audit_probe#1, qualitaet_baustelle#1,#5, sicherungsplan#5, nachweis_ablauf#4 | métier |
| lib/audit/nichtkonformitaeten | NkRegister | erfassen :526, wiedereroeffnen :1042 | 2 | nichtkonformitaet#1,#4, arbeitsunfall#4, qm_jahresbewertung#2 | métier |
| lib/dokument/ablage | DokumentAnsicht, LnVersandSchirm | entwurfAnlegen :606, speichern :720, korrigieren :792, freigeben :1003, korrekturAnfordern :1130, zuordnen :1434, papierLnAnlegen :1525, akzeptieren :1625, versionAnlegen :1699, archivieren :1767, rueckgabe :1792, versenden :1912 | 12 | ln_anforderung#1,#3, einsatz_zur_rechnung#3, nachweis_ablauf#3 | métier |
| lib/dokument/ablage |  | nachfuehren :660, geoeffnet :1246, heruntergeladen :1297, anManagerZurueck :1351, zustand :1729, exportieren :1842, geteilt :2077 | 7 | - | technique |
| lib/ketten/repository | KetteSteuerung, AufgabenKetteBlock | vorbereiten :648, freigeben :772, schrittAusfuehren :860, schrittZurueckziehen :980, abbrechen :1087 | 5 | (moteur des Abläufe) | technique |
| lib/erfahrung/repository | ErfahrungAbschnitt | lehreSchreiben :133, lehreSchliessen :182, lehreWiederoeffnen :212 | 3 | prozess_verbesserung#1 | métier |
| abschluss | MonatsAbschluss | schliessen :197, oeffnen :302 | 2 | monatsabschluss_lohn#1 (NA:lohn), #5 | métier |
| abwesenheit | GespraechTermin2Dialog, UrlaubAenderungen, MaAntragZurueckziehen (vue liste non lue) | repository.js erfassen :121, auNachreichen :199, ausDurchfuehrungErledigen :272 | 3 | abwesenheit_ersatz#1 (NA:lohn), arbeitsunfall#1 | métier |
| abwesenheit |  | repository.js aenderungBeantragen :413, aenderungEntscheiden :446 | 2 | urlaub_antrag#1,#3 | métier |
| abwesenheit |  | gespraechTermin.js:88 rpc dispo_chat_termin_anlegen | 1 | mitarbeitergespraech#1 | métier |
| anforderungen | DispoAnforderungen, MaFuerDich | anforderungen.js:57-65 rpc team_anforderung_stellen/erinnern/zurueckziehen/antworten | 4 | aucun | métier |
| anforderungen |  | tauschRepository.js:78-85 rpc team_tausch_vorschlagen/antworten/zurueckziehen/entscheiden | 4 | schicht_tausch#1 | métier |
| anschlaege | SchwarzesBrett, MaAnschlaege, MappeAushaenge | repository.js erstellen :74, aendern :213, loeschen :323 | 3 | aucun | métier |
| anschlaege |  | alsGelesen :420, lesungZuruecknehmen :298, migriereVomLegacy :441 | 3 | - | technique |
| antraege | SonstigeAntraegeBereich, MaSonstigeAntraege, TauschPruefung1213 | antragStellen :302, antragBearbeiten :503, genehmigungZuruecknehmen :969 | 3 | vorschuss#1, mitarbeitergespraech#1, auslagen#1 | métier |
| antraege |  | vorschussAbziehen :831, abzugStornieren :1153 | 2 | vorschuss#3 (lohn) | métier |
| antraege |  | tauschKollegeAntwort :463, tauschUmsetzen :677, tauschZurueckziehen :1056, tauschKollegeAntwortZuruecknehmen :1374 | 4 | schicht_tausch#1 | métier |
| antraege |  | checkinBuchen :1564, checkinKorrigieren :1660 | 2 | wochenplan_bestaetigung#5 | métier |
| antraege |  | antragLoeschen :1246, antragWiederherstellen :1304 | 2 | - | technique |
| arbeitsunfall | ArbeitsunfallMelden, Verbandbuch, KrankUnfallFeld | repository.js:65 melden (rpc arbeitsunfall_melden :66), :99 krank_verknuepfen, :103 verbandbuch_bearbeiten | 3 | arbeitsunfall#1,#3 | métier |
| audit | NkRegister, AuditParcours, AuditMappe, QmUebersicht, MaAbweichungMelden | nachfassenRepository.js:98 nachfassen | 1 | audit_probe#1 | métier |
| autopilotPlanung | AutopilotPlanKarte | tauschAuto.js:37 rpc autopilot_planung_melden | 1 | - | technique |
| bautagebuch | BautagebuchEintrag, BautagebuchBuero | repository.js speichern :74, ausstehendeSenden :90 | 2 | aucun | métier |
| bestaetigung | UnbestaetigtBoard, SchichtBestaetigung, AblehnungKorrigieren | repository.js antwort :167, wocheBestaetigen :244, zuruecknehmen :454, erinnern :761, validieren :834, verwerfen :919, fallErledigt :947, erfassen :679 | 8 | wochenplan_bestaetigung#1 | métier |
| bestaetigung |  | abwesenheitAbgleichen :977 | 1 | abwesenheit_ersatz#1, urlaub_antrag#2 | métier |
| bestaetigung |  | bloeckeVerschieben :510, zeileEntfernt :596, namenUmhaengen.js | 3 | - | technique |
| chat | MaChatSchichten, DispoChatFaeden, AlleMitarbeiterKanal, TeamGruppen, DispoPosteingang | repository.js senden :406/:728/:1050, nachrichtBearbeiten :490, nachrichtZuruecknehmen :530, umfragen.js:90-92 | 6 | (transversal: unterkunft#6, urlaub_antrag#3, problem_baustelle#1,#3, fahrgemeinschaft_ausfall#1) | métier |
| chat |  | alsGelesen :458, lesungZuruecknehmen :576, direktOeffnen :908, archivieren :1330, reaktivieren :1344, abteilungPosteingang :1358, bloeckeVerschieben :1543 | 7 | - | technique |
| dateien | BaustellenPostfach, DokumentAnsicht, SpeicherView | repository.js statusSetzen :128, fotoHinzufuegen :374, fotoVerschieben :665, baustelleArchivieren :302 | 4 | baustellenende#4, problem_baustelle#1, nachtrag#1 | métier |
| dateien |  | wiederherstellen :173, statusEntfernen :214, fotoLoeschen :454, fotoWiederherstellen :572 | 4 | - | technique |
| datencenter | DatencenterView, DokumentPruefung, DokumentPruefDialog | registerRepository.js ablegen :227, ablegenViele :303, zeigerSetzen :354, zeigerSchliessen :398, vorschlagBestaetigen :477, repository.js dokumentSetzen :135 | 6 | nachweis_ablauf#3, strafzettel#1, auslagen#1 | métier |
| datencenter |  | ficheZuruecknehmen :274, zeigerWiederOeffnen :431, zeigerSetzenViele :509, einstellungenSpeichern :102, katalogBeobachten :75 | 5 | - | technique |
| diagnose | DiagnoseView, GateSweepTafel, SystemLupe | divergenzAufheben.js:33 rpc, clientFehler.js | 2 | - | technique |
| dispoteam | KommTeam, DispoTeamPanel, DispoGruppe | nachrichtenRepository.js senden :85, antworten :191, gruppe.js:234 senden | 3 | (transversal comme chat) | métier |
| dispoteam |  | nachrichtenRepository.js uebernehmen :124, aufgabeErledigt :204, aufgabeVermerken :232, erinnerungAbsagen :216 | 4 | aucun | métier |
| dispoteam |  | gelesen :115, zuruecknehmen :136, zustellen :154, reagieren :162, gruppe.js:235-240 vermerken/reagieren/stumm/profil | 8 | - | technique |
| dokumentation | DokumentationBereich | repository.js archivieren :1135, postfachArchiv :1526 | 2 | ln_anforderung#5, baustellenende#4 | métier |
| dokumentation |  | regelnSpeichern :960 | 1 | - | technique |
| durchfuehrung | PraesenzKontrolle, DurchfuehrungBoard | repository.js alleDurchgefuehrt :515, kontrolle.js:183 setzen | 2 | wochenplan_bestaetigung#5, einsatz_zur_rechnung#2, monatsabschluss_lohn#2 | métier |
| einsatzsteuerung | PlanungsPanel, NachweisPanel, SchichtDetail, KontingentPanel | repository.js wechseln :75 (Einstufung/Barem) | 1 | aucun | métier |
| einsatzsteuerung |  | antworten :165, antwortZuruecknehmen :221 (Fälle) | 2 | problem_baustelle#1,#3 | métier |
| einsatzsteuerung |  | setzen :300, setzenViele :333, adresseGeaendert :411, entfernenWo :255/:432 (Distanzmatrix), saat.js:331-636 (Saat/Demo) | 6 | - | technique |
| fahrgemeinschaft | FahrgemeinschaftBereich, FgVorschlaege, FgProbleme, FgNichtOptimiert | repository.js anlegen :116, aendern :153, loeschen :230, einsteigen :281, aussteigen :306, speichern :699, entfernen :743, fahrerWechseln :997, mitfahrtAbsagen :1331 | 9 | fahrgemeinschaft_ausfall#1, unterkunft_einzug#3, schicht_tausch#2, wochenplan_bestaetigung#2 | métier |
| fahrgemeinschaft |  | fahrerAusgefallen :454/:1119, fahrerZurueck :485/:1156, empfangBestaetigen :1247, empfangZurueckziehen :1292, durchgefuehrtSetzen :1216, statusSetzen :1186 | 6 | fahrgemeinschaft_ausfall#1-2 | métier |
| fahrgemeinschaft |  | fgProblemRepository melden :1585, geklaert :1609, wiederOeffnen :1638 | 3 | aucun | métier |
| fahrgemeinschaft |  | bestaetigungAufheben :932, ablehnungAufheben :962, wiederherstellen :353, mitarbeiterEntfernt :393/:1043, stornoKaskade :1387, aktualitaetPruefen :1435, setzen :1524 (Regeln) | 8 | - | technique |
| fuhrpark | FuhrparkBereich, FahrzeugAkte, FahrzeugProtokollSheet, FahrzeugBedarf | repository.js zuordnen :296, zuordnungPeriodeSpeichern :392, zuordnungPeriodeBearbeiten :473, zuordnungPeriodeLoeschen :539, fahrzeugAnfrageStellen :1222, fahrzeugAnfrageErledigen :1259 | 6 | fahrzeug_nehmen#1,#3, fahrzeug_rueckgabe#3, neue_baustelle#3, wochenplan_bestaetigung#2 | métier |
| fuhrpark |  | protokollAnlegen :1310, protokollWiderrufen :1431 | 2 | fahrzeug_nehmen#2, fahrzeug_rueckgabe#1, fahrgemeinschaft_ausfall#2, austritt#3, baustellenende#2 | métier |
| fuhrpark |  | ereignisSpeichern :605, ereignisLoeschen :716, versicherungSpeichern :844, versicherungLoeschen :1078, kfzKostenSpeichern :745, kfzKostenLoeschen :817, fahrzeugDokumentAnlegen :1156, fahrzeugDokumentLoeschen :1190 | 8 | fahrzeug#1,#2,#4, fahrzeug_schaden#3,#4 | métier |
| fuhrpark |  | panneMelden :1492, panneStatusSetzen :1550, schadenMelden :2100 (+schadenMelden.js:83), abzugTuer.js:73/108 | 5 | fahrzeug_schaden#1,#4,#5 | métier |
| fuhrpark |  | fuehrerscheinSetzen :1111 | 1 | fuehrerschein_kontrolle#1 | métier |
| fuhrpark |  | speichern :246 (Fahrzeug anlegen/ändern), loeschen :961 | 2 | jahresabschluss#2 (partiel) | métier |
| fuhrpark |  | einstellungenSpeichern :571/:1791, mitarbeiterEntfernt :1053 | 3 | - | technique |
| koordination | GfCockpit, TeamleiterBereich, Entscheidungsfeld, BerichtLeser, MeineZiele | repository.js todoSpeichern :250, todoStatus :446, todoOrganisation :605, todoOrganisationAkzeptieren :791, todoNachricht :835, todoLoeschen :872 | 6 | aucun | métier |
| koordination |  | zielSpeichern :942, zielRueckmelden :1078, zielStatus :1126, zielLoeschen :1244 | 4 | qm_jahresbewertung#3 | métier |
| koordination |  | berichtSpeichern :1289, berichtStatusSetzen :1503, berichtAnlageNachreichen :1641 | 3 | projekt_wochenstatus#3, projekt_controlling#5 | métier |
| koordination |  | entscheidungSchliessen :1764, entscheidungVertagen :1828, entscheidungAblehnen :1867 | 3 | nachtrag#4, altfall_klaerung#2, steuer_finanzamt#3 | métier |
| koordination |  | todoOrganisationZurueckziehen :708, todoPruefungAufheben :757, berichtArchivieren :1438, berichtWiederherstellen :1460, berichtAlsGelesen :1582, berichtAnlageEntfernen :1690, berichtLoeschen :1712, entscheidungAufschubZuruecknehmen :1923, entscheidungZuruecknehmen :1953, gfLeitlinien.js:78 | 10 | - | technique |
| kraftstoff | KraftstoffAnfrage, MeineAnfragen, KraftstoffLeitstand, LeitstandAnfragen, LeitstandBelege | repository.js annehmen :1283, ablehnen :1625, freigabeKorrigieren :1733, anfrageWiederOeffnen :1693, tuevAbweisen :696 | 5 | tankbeleg#1, fahrzeug#3 | métier |
| kraftstoff |  | belegEinreichen :704, belegErgaenzen :1436, belegPruefen :1822, belegAblehnen :2288, belegTeilAnnehmen :2323, tankbelegDirektAnlegen :844, belegTeilHinzufuegen :4129, belegAbschliessen :4226, belegStellvertretendAnwenden :4271, doppelVersuche :3169 | 10 | tankbeleg#2 | métier |
| kraftstoff |  | lexofficeStatus.js lexofficeFreigeben :186, lexofficeErneutFreigeben :202, lexofficeBearbeiten :218, lexofficeAbgleichen :520 | 4 | tankbeleg#2-3, ust_bwa#1 | métier |
| kraftstoff |  | erinnern :2539, chatSenden :2599, belegverlustErfassen :1552, vorschussFehlend :1585, maNachtraeglich.js:157 belegVerlustMelden | 5 | tank_beleg_fehlt#1,#3 | métier |
| kraftstoff |  | lohnabzugVorschlagen :1951, lohnabzugBestaetigen :2007, lohnabzugAblehnen :2096, lohnabzugStornieren :2154 | 4 | tank_beleg_fehlt#3,#4 | métier |
| kraftstoff |  | rueckzahlungAnfordern :2947, rueckzahlungErledigen :2989, rueckzahlungWiederOeffnen :2455, aufrechnungFreischalten :2503, kraftstoffAusnahme :3979 | 5 | tank_beleg_fehlt#5, monatsabschluss_lohn#3 | métier |
| kraftstoff |  | verbrauchRegelnSpeichern :1137, wegToleranzSpeichern :1176, wochenBegruendungSpeichern :1218, ausgabeKlassieren :1236 | 4 | tank_kontrolle#1 | métier |
| kraftstoff |  | maNachtraeglich.js notfallEinreichen :87, anfrageKorrigieren :110, anfrageZurueckziehen :141 | 3 | tankbeleg#1 (côté MA) | métier |
| kraftstoff |  | tankbelegDirektLoeschen :952, tankbelegWiederherstellen :1039, pruefungWiederOeffnen :2220, bewegungStornieren :2363, belegverlustZuruecknehmen :2416, chatZuruecknehmen :2651, geldAutopilot1214.js:64 | 7 | - | technique |
| ln | LnManagementView, LnPostfach, LnwVorbereitung, LnDossier, LnPruefPanel | anfrageRepository.js anfordern :57, erledigen :125; kanalRepository.js senden :67 | 3 | ln_anforderung#1,#2 | métier |
| ln |  | managementRepository.js neuZuordnen :636, zeitraumAlleZuordnen :726, boxNeuZuordnen :806, alsErhalten :923, lnHochladenMehrere :1634; repository.js einreichen :71/:303 | 6 | ln_anforderung#3, einsatz_zur_rechnung#3 | métier |
| ln |  | postfachRepository.js kwSchliessen :177, kwOeffnen :245, erwartungBestaetigen :294, ausnahmeSetzen :387, prioritaetSetzen :451 | 5 | ln_anforderung#3-5, monatsabschluss_lohn#2 | métier |
| ln |  | dossierRepository.js phaseSetzen :160 | 1 | ln_anforderung#4, rechnung_verfolgung#3 | métier |
| ln | RechnungAbgleich | rechnungRepository.js bestaetigen :191, zeitraumZuordnen :242, ablehnen :301, aufheben :366 | 4 | einsatz_zur_rechnung#6, rechnung_verfolgung#4 (Zahlungseingang) | métier |
| ln |  | erloesSchichtRepository.js zuordnen :26, entfernen :49 | 2 | projekt_controlling#3 | métier |
| ln |  | managementRepository.js tankbelegDateiLoeschen :1063, tankbelegAufheben :1252 | 2 | tankbeleg#2 | métier |
| ln |  | dateiWiederherstellen :1001, tankbelegDateiWiederherstellen :1109, vorschlagWiederherstellen :346, zuruecksetzen :398, erwartungZuruecknehmen :340, ausnahmeZuruecknehmen :413, phaseZuruecknehmen :221, zuruecknehmen :134, pinnen :156, alsGelesen :184, entfernen :190/:338 | 12 | - | technique |
| ma-profil | ProfilMaquette, ProfilTeamNachweise | ProfilMaquette.jsx:331/:341 Profilfoto | 2 | - | technique |
| maHeute | DeinStand, HeuteKarten, MeinZwillingPlatz | autopilotTerrain.js:57 einspruch, :65 meldung_gf_setzen | 2 | - | technique |
| material | MaterialVerfolgung, MaterialMaBereich, MaterialBaustellen, MaterialAktionSheet | repository.js bewegungBuchen :923, transferBuchen :1667, uebergabeBestaetigen :1256, ausgabeStornieren :1758, baustellenQr.js:36/:91 | 6 | material_qr#1, wochenplan_bestaetigung#4, neueinstellung#4, mietmaterial#3 | métier |
| material |  | rueckgabeEinreichen :1876, rueckgabeEntscheiden :1928/:2971, rueckgabeNeuEntscheiden :2058, annahmeKorrigieren :2303 | 5 | material_qr#2, austritt#4 | métier |
| material |  | nichtErhaltenMelden :551, verlustBuchen :2551, verlustNachtraeglichBuchen :2668, defektErledigen :3161, verlustMaMelden :3640, verlustMaEntscheiden :3672, fehlschlagVerbuchen :1412, verlustNachtraeglich.js:102 | 8 | material_verlust#1,#3 | métier |
| material |  | inventarSpeichern :776, inventarFeld :838, inventarLoeschen :869, vorschlagEntscheiden :1079 | 4 | material_qr#3, materialbestellung#1,#3, jahresabschluss#1, mietmaterial#2,#4 | métier |
| material |  | verbrauchBuchen :375, verbrauchsartSetzen :687 | 2 | material_qr#3 | métier |
| material |  | verbrauchZuruecknehmen :491, nichtErhaltenZuruecknehmen :609, bewegungLoeschen :1177, bewegungenLeeren :1210, fehlschlagAufheben :1534, qrEinzelKategorieSetzen :1823, bewegungMengeKorrigieren :2185, stornoAufheben :2470, verlustNachtraeglichStornieren :2708, mitarbeiterEntfernt :2808, baustellenQrEntziehen :65 | 11 | - | technique |
| notation | StellungnahmeBereich, MaStellungnahme | repository.js bewertungHinzufuegen :264, puenktlichkeitBuchen :463, faktVorschlagen :519, ereignisEntscheiden :555 | 4 | aucun | métier |
| notation |  | stellungnahmeSpeichern :615, stellungnahmeAntworten :763, stellungnahmeStatus :875 | 3 | aucun | métier |
| notation |  | schuldEntscheiden :910 | 1 | fahrzeug_schaden#4 | métier |
| notation |  | regelnSpeichern :222, regelnZuruecksetzen :243, bewertungZuruecknehmen :336, puenktlichkeitStornieren :397, bewertungLoeschen :1041, stellungnahmeLoeschen :1071 | 6 | - | technique |
| notifications | NotificationCenter, NotificationBell, PushOptIn | sende/sendeAlle/zurueckziehen/_setStatus/markAlleGelesen/push* (repository.js:319-2170) | 23 | - | technique |
| papierkorb | PapierkorbAnsicht | repository.js (3 écritures) | 3 | - | technique |
| projekte | ProjekteBereich, AkteAnsicht, TrackerCockpit, LvDbPanel, LvLosePanel | repository.js anlegen :328, aendern :381, loeschen :430 | 3 | neue_baustelle#1, baustellenende#1 | métier |
| projekte |  | setzen :159 (Soll/Budget), konsolidieren :257 | 2 | projekt_controlling#1,#4, projekt_wochenstatus#2 | métier |
| projekte | Checkliste | punktGeprueft :208 | 1 | qualitaet_baustelle#2, neue_baustelle#5 | métier |
| projekte | MachbarkeitPanel | varianteSpeichern :511, varianteAnnehmen :545, varianteVerwerfen :582 | 3 | ausschreibung_angebot#2, neue_baustelle#1 | métier |
| projekte | LvDbPanel | katalogSetzen :618 | 1 | ausschreibung_angebot#4 | métier |
| projekte | NachtragModellPanel | nachtragErfassen :636, nachtragStatus :690 | 2 | nachtrag#2,#4,#5 | métier |
| projekte |  | nachtragTerrainRepository.js mehrleistungMelden :46, mehrleistungUebernehmen :67, nachtragNachweisErgaenzen :90, mehrleistungBestaetigen :115 | 4 | nachtrag#1,#3 | métier |
| projekte |  | qmFreigabe.js freigabeErteilen :143, freigabeZurueckziehen :174 | 2 | prozess_verbesserung#3, qm_jahresbewertung#4, ausschreibung_angebot#5 | métier |
| projekte | LnVersandSchirm | lnVersandDaten.js (5 écritures) | 1 | ln_anforderung#1, rechnung_verfolgung#3 | métier |
| projekte |  | projektDokuRepository.js:27 | 1 | baustellenende#4 | métier |
| projektierung | ProjektierungBereich, DossierAblauf, LageplanZeichnung, ErgebnisSeite | repository.js speichern :311, loeschen :367 | 2 | sicherungsplan#1-4 (NA:vier_augen), neue_baustelle#2, ausschreibung_angebot#3 | métier |
| projektierung |  | indexNeuAufbauen :402, regelwerkSpeichern :432, regelwerkZuruecksetzen :459 | 3 | - | technique |
| rechte | RechteMatrix, RechteJeKonto, ModuleJeProfil | lib/rechte.js (matrice) | 1 | - | technique |
| smart | Lage, DossierSchirm, KatalogSchirm, VerbundenPanel | dossierRepository.js anlegen :108, entscheiden :175, loesungBestaetigen :201, weitergeben :259, aufschieben :148 | 5 | aucun (≈ altfall_klaerung) | métier |
| smart |  | abgleichen :125, wiederOeffnen :218, ketteVermerken :280, woerterbuchRepository.js :82-116, bilanzRepository.js:51 | 6 | - | technique |
| stammdaten | StammdatenSchirm, BaustellenAdressenPanel, KontenPruefung, PlanungNachVertrag, WochenkontingentListe | StammdatenSchirm.jsx add :373, neuerMitarbeiterMitSpur :379, del :388 | 3 | neueinstellung#2 (NA:lohn), austritt#1 (NA:lohn) | métier |
| stammdaten |  | BaustellenAdressenPanel.jsx neu :87, archivUmschalten :72 | 2 | neue_baustelle#1, baustellenende#1 | métier |
| stammdaten |  | deleteAcc StammdatenSchirm.jsx:735, KontoUmhaengen, ArbzgRegelungSchalter.jsx:38 | 3 | - | technique |
| statistik | StatistikBereich, WirtschaftCockpit, KostenInventar, KundenAuswertung | repository.js zuordnungSetzen :264, zuordnungenEntscheiden :397, eigeneKostenSpeichern :584, eigeneKostenLoeschen :683 | 4 | projekt_controlling#3, mietmaterial#6, tank_kontrolle#5 | métier |
| statistik |  | befunde.js befundAnlegen :127, befundAbschliessen :217, aufgabeVerknuepfen :284; entscheidungen.js vorschlagen :75, wirkungErfassen :276 | 5 | projekt_controlling#4-5 | métier |
| statistik |  | kostenmodellSetzen :192, kostenmodellZuruecksetzen :238, zuordnungenZuruecksetzen :314, eigeneKostenWiederherstellen :738, datevEinstellungenSetzen :996, befundZuruecknehmen :190, befundWiedereroeffnen :256, aufgabeTrennen :329, entscheidungen.js korrigieren :191 | 9 | - | technique |
| tagesbericht | TagEditor, MeinTagesbericht, TagesberichteTeam, KwSeite | repository.js tagSchreiben :218, stammSchreiben :235, hinweisBestaetigen :294 | 3 | aucun | métier |
| tagesbericht | TeamCockpit | zielgespraechRepository.js schreiben :169, terminRefSchreiben :176; zieleRepository zieleSchreiben :647, messpunktSchreiben :652 | 4 | aucun | métier |
| tagesbericht |  | fristenRepository.js erledigen :82/:134, schreiben :90/:145 | 3 | aucun | métier |
| tagesbericht |  | dialogRepository.js schreiben :55, punktSetzen :77, punktErledigen :88, weitergabeEntscheiden :104 | 4 | aucun | métier |
| tagesbericht |  | vertretungRepository annehmen :450, ablehnen :474 | 2 | aucun | métier |
| tagesbericht | NetzCockpit, VorschlagPanel | auftragAnlegen :339, auftragUebernehmen :366, herkunftSetzen :391, vorschlagAbwahl :398, schwaerzen :324, stufenSchwaerzen :696, geteiltSetzen :562, ablaufRepository.js :81-103, anhangRepository.js :105/:138, netzVorschlaege.js:63-523 (rpc netz_*) | 20 | - | technique |
| todo | TodoEcke, AufgabePanel, TeamAufgaben | repository.js aufgabeErinnerungenSenden :131, aufgabeErinnerungenZuruecknehmen :180 | 2 | aucun | métier |
| unterkunft | UnterkunftBereich, UnterkunftHaeuser, UnterkunftUebersicht | repository.js anlegen :147, aendern :183, loeschen :228 | 3 | unterkunft#3, neue_baustelle#4 | métier |
| unterkunft |  | belegungAendern :510, tagSetzen :597, freigeben :740, nachfassBestaetigen :863; unterkunftZuordnungRepository anlegen :1289, aendern :1343, beenden :1372 | 7 | unterkunft#5, unterkunft_einzug#1, unterkunft_auszug#1, schicht_tausch#3, austritt#5 | métier |
| unterkunft | UnterkunftVertraege | unterkunftVertragRepository anlegen :1512, aendern :1553, beenden :1621, stornieren :1684 | 4 | unterkunft#4, unterkunft_auszug#3 | métier |
| unterkunft |  | zahlungErfassen :666, zahlungLoeschen :718; unterkunftZahlungRepository setzen :1993; kautionSchluessel.js:176-179 kautionBuchen/schluesselAusgeben/schluesselZurueck/protokollAnlegen | 7 | unterkunft#8, unterkunft_auszug#2,#3,#5, unterkunft_einzug#2 | métier |
| unterkunft |  | planen :1726, planAbgleichen :1753 | 2 | wochenplan_bestaetigung#3, unterkunft#1 | métier |
| unterkunft | UnterkunftEntscheidung | erfassen :1809, klaerung :1876, korrigieren :1906 | 3 | unterkunft#2, tank_kontrolle#3 | métier |
| unterkunft |  | belegungWiederOeffnen :806, wiederOeffnen :1460/:1589, loeschen :1959, mitarbeiterEntfernt :910, parameterSetzen :2404, aufenthaltEntfernen.js:28 | 7 | - | technique |
| verlauf | VerlaufView, KwWahl | repository.js richtigstellen :155 | 1 | - | technique |
| verwaltung | VerwaltungBereich, BestaetigungenTab | repository.js dokumentSpeichern :774, dokumentPruefen :1276, dokumentAblaufMelden :2610 | 3 | nachweis_ablauf#1,#3, fuehrerschein_kontrolle#2, mitarbeitergespraech#3, abwesenheit_ersatz#2 | métier |
| verwaltung |  | schulungSpeichern :1790 | 1 | unterweisung_schulung#2,#4, qualitaet_baustelle#4 | métier |
| verwaltung |  | urlaubSpeichern :2000, urlaubVerbuchen :2190, urlaubStornieren :2725, urlaubJahrUebernehmen :2144, uebertragVerfallBuchen :2510 | 5 | urlaub_antrag#1,#3, urlaub_antrag#4 (lohn) | métier |
| verwaltung |  | einsatzFreigabeAnfordern :2263, einsatzFreigabeEntscheiden :2334, einsatzFreigabeZurueckziehen :2396 | 3 | urlaub_antrag#2 | métier |
| verwaltung |  | kostenSpeichern :2874, kostenLoeschen :2938 | 2 | eingangsrechnung#2 (partiel), projekt_controlling#3 | métier |
| verwaltung | PsaAusgabeErfassen | psaBestellungSpeichern :3180, psaBestellungLiefern :3221, psaArtikelSpeichern :3069; psaAusgabe.js:103 ausgabeAnlegen, :115 ausgabeUnterschreiben; psaAusgabeBestand.js:119 ausgabeStornieren | 6 | materialbestellung#2,#3, neueinstellung#3,#4 | métier |
| verwaltung | FunktionsListe, KundenStammdaten | funktionenSetzen :3027; funktionenRepository.js funktionenBestaetigen :103 | 2 | aucun | métier |
| verwaltung |  | dokumentTyp* :563-751, dokumentLoeschen :902, dokumentEndgueltigLoeschen :968, dokumentWiederherstellen :1047, schulungLoeschen :1934, schulungWiederherstellen :1967, urlaubVorlageSetzen :2451, urlaubVorlageEntfernen :2485, uebertragVerfallAufheben :2536, kostenWiederherstellen :2987, psaArtikelLoeschen :3125, psaArtikelWiederherstellen :3149, psaLieferungStornieren :3263, psaBestellungLoeschen :3299, psaBestellungWiederherstellen :3361, personalakteTrennen :539, standardTypenSicherstellen :1401, dokumentTypenDublettenZusammenfuehren :1706, medizinischOeffnen :1755, mitarbeiterEntfernt :1089, funktionenZuruecknehmen :178 | 25 | - | technique |
| zeitbefund | Zeiterfassung, IstOhnePerson | repository.js abwesenheitEintragen :575, abwesenheitZuruecknehmen :1292 | 2 | abwesenheit_ersatz#4 (lohn), arbeitsunfall#5 (lohn) | métier |
| zeitbefund |  | istOhnePerson.js:91 personenZuordnen | 1 | projekt_controlling#2 (NA:lohn), monatsabschluss_lohn#4 | métier |
| zwillingRegler | ReglerSeite, Leitstand, VerteilungRegler, WasWaerePanel | vorhersageRepository.js:36 festhalten, traeger.js:31 traegerSetzen, stundenKetteLaden.js:34 sollSetzen, ueberall.js | 4 | - | technique |
| assistent | AssistentFrage, HeuteReiter, AuftraegeListe | lernenRepository.js:62/:72, dauerauftragServer.js:33, vollHandelnTueren.js:40 | 4 | - | technique |
| demo | (aucun écran) | global.js (37 sSet), maB3Palette.js | 2 | - | technique |
| planspiel1215 | PlanspielTor, Einstellen | host/planspiel.gen.js (1) | 1 | - | technique |
| unterkunft | UnterkunftBereich (Meldungen) | unterkunftProblemMelden :2585, unterkunftProblemUebernehmen :2666, unterkunftProblemErledigen :2685 | 3 | unterkunft_problem#1,#3,#4 | métier |
| kraftstoff |  | ersetzenMitBetrag :3574 (Beleg ersetzen) | 1 | tankbeleg#2 | métier |
| ln |  | managementRepository.js lnAblehnungEskalieren :275, lnArtSetzen :1676 | 2 | ln_anforderung#3-4 | métier |
| verwaltung |  | dokumentRegelSetzen :3747 | 1 | - | technique |

## Tableau B — gestes métier SANS Ablauf → propositions de nouveaux Abläufe (55 gestes)

| # | proposition (Ablauf) | gestes regroupés (fichier:ligne) | n | profils |
|---|---|---|---|---|
| B1 | **Aufgabe delegieren und nachhalten** (Anforderung mit Frist, Todo, Erinnerung, Erledigt) | anforderungen/anforderungen.js:57-65 (stellen/erinnern/zurueckziehen/antworten) ; koordination/repository.js todoSpeichern :250, todoStatus :446, todoOrganisation :605, todoOrganisationAkzeptieren :791, todoNachricht :835, todoLoeschen :872 ; dispoteam/nachrichtenRepository.js uebernehmen :124, aufgabeErledigt :204, erinnerungAbsagen :216, aufgabeVermerken :232 ; todo/repository.js :131, :180 | 16 | master/GF, teamleiter, einsatzleiter, verwaltung, mitarbeiter (+ tous profils destinataires) |
| B2 | **Tagesbericht und Wochenziele** (Tagesbericht schreiben, Frist erledigen, Ziel/Messpunkt, Zielgespräch, Dialog-Punkt) | tagesbericht/repository.js tagSchreiben :218, stammSchreiben :235, hinweisBestaetigen :294 ; zieleSchreiben :647, messpunktSchreiben :652 ; zielgespraechRepository.js :169, :176 ; fristenRepository.js :82/:134, :90/:145 ; dialogRepository.js :55, :77, :88, :104 | 14 | tous profils bureau (einsatzleiter, lnb, kraftstoff, fuhrpark, material, unterkunft, verwaltung, projektmanager, qm, statistiker) + master/GF |
| B3 | **Vertretung bei Abwesenheit eines Profils** | tagesbericht/repository.js vertretungRepository annehmen :450, ablehnen :474 | 2 | tous profils bureau, master/GF |
| B4 | **Bewertung und Stellungnahme eines Mitarbeiters** (Pünktlichkeit, Ereignis, Stellungnahme des MA) | notation/repository.js bewertungHinzufuegen :264, puenktlichkeitBuchen :463, faktVorschlagen :519, ereignisEntscheiden :555, stellungnahmeSpeichern :615, stellungnahmeAntworten :763, stellungnahmeStatus :875 | 7 | einsatzleiter, teamleiter, mitarbeiter, master/GF |
| B5 | **Fall-Dossier zur Entscheidung** (Lage → Dossier → GF-Entscheidung → Lösung bestätigt) — ou rattacher à altfall_klaerung#1-3 | smart/dossierRepository.js anlegen :108, aufschieben :148, entscheiden :175, loesungBestaetigen :201, weitergeben :259 | 5 | projektmanager, master/GF, (tout profil émetteur) |
| B6 | **Aushang am Schwarzen Brett** | anschlaege/repository.js erstellen :74, aendern :213, loeschen :323 | 3 | verwaltung, einsatzleiter, qm, master/GF ; lecteur mitarbeiter |
| B7 | **Einstufung und Funktionen eines Mitarbeiters** (Barem/Einstufung, Funktionsliste bestätigen) | einsatzsteuerung/repository.js wechseln :75 ; verwaltung/repository.js funktionenSetzen :3027 ; verwaltung/funktionenRepository.js funktionenBestaetigen :103 | 3 | einsatzleiter, verwaltung, master/GF |
| B8 | **Problem in der Fahrgemeinschaft** | fahrgemeinschaft/repository.js fgProblemRepository melden :1585, geklaert :1609, wiederOeffnen :1638 | 3 | mitarbeiter, fahrgemeinschaft, fuhrpark |
| B9 | **Bautagebuch führen** | bautagebuch/repository.js speichern :74, ausstehendeSenden :90 | 2 | teamleiter, einsatzleiter, projektmanager, qm |

Total B = 16+14+2+7+5+3+3+3+2 = 55.

Remarques : (a) les 9 gestes chat/dispoteam « transversal » sont comptés couverts via les pas « informieren/antworten » ; si on les exclut, ajouter **B10 Kommunikation Dispo↔Mitarbeiter** (chat/repository.js senden :406/:728/:1050, nachrichtBearbeiten :490, nachrichtZuruecknehmen :530, chat/umfragen.js:90-92 ; dispoteam/nachrichtenRepository.js senden :85, antworten :191, gruppe.js:234), profils : tous. (b) anforderungen (B1) pourrait aussi porter mietmaterial#1 / unterkunft#1 « Bedarf melden » (générique).

## Tableau C — pas du catalogue sans écran ni geste dans l'app (« fantômes ») — 54

| famille | pas (ablauf#n) | raison |
|---|---|---|
| Lexoffice (12) | eingangsrechnung#1, auslagen#4, einsatz_zur_rechnung#7, fahrzeug#5, fahrzeug_schaden#6, materialbestellung#4, mietmaterial#5, nachtrag#7, storno_ausgangsrechnung#5, unterkunft#7, unterkunft_auszug#4, ust_bwa#3 | Lexoffice n'existe que pour les Tankbelege (kraftstoff/lexofficeStatus.js:186-520) ; aucune Eingangs-/Ausgangsrechnung, aucun Partner |
| Zahlung / Kontoführung (10) | auslagen#5, eingangsrechnung#3, fahrzeug#6, fahrzeug_schaden#7, materialbestellung#6, monatsabschluss_lohn#6, tankbeleg#4, vorschuss#2, steuer_finanzamt#5, rechnung_verfolgung#1 | pas de module Konto/Zahlungen (modules/konto = 1 fichier, aucune écriture) ; seuls paiements écrits : Unterkunft (unterkunft/repository.js:666, :1993) et Zahlungseingang retiré avec Rechnung-Zuordnung (ln/rechnungRepository.js:366) |
| Ausgangsrechnung schreiben / Tabelle / Storno (8) | baustellenende#3, einsatz_zur_rechnung#4, einsatz_zur_rechnung#5, nachtrag#6, storno_ausgangsrechnung#1, #2, #4, rechnung_verfolgung#2 | ln/rechnungRepository.js ne fait que le rapprochement Rechnung↔LN (bestaetigen :191, aufheben :366) ; aucune création de facture, Ausgangsrechnungs-Tabelle, Storno ni contact client |
| Rechnungsprüfung Eingang (1) | materialbestellung#5 | pas d'objet Eingangsrechnung (verwaltung kostenSpeichern :2874 = coûts ventilés, pas une facture fournisseur) |
| Steuerberater / Steuer / Bilanz (12) | einsatz_zur_rechnung#8, monatsabschluss_lohn#7, storno_ausgangsrechnung#6, jahresabschluss#3, #4, #5, #6, ust_bwa#2, ust_bwa#4, steuer_finanzamt#1, #2, #4 | aucun module ; seul réglage statistik datevEinstellungenSetzen :996 (technique). « Finanzamt », « Altfall », « Ausschreibung », « Strafzettel », « Inventur », « Management-Review » n'apparaissent que dans planspiel1215 (texte du jeu) |
| Ausschreibung / Angebot (2) | ausschreibung_angebot#1, #6 | pas d'objet Ausschreibung/Angebot/Frist d'Abgabe ; seule la Machbarkeit (projekte varianteSpeichern :511) et le LV (katalogSetzen :618) existent |
| Altfall (2) | altfall_klaerung#1, #3 | pas de liste Altfälle ; plus proche : smart/dossierRepository.js (B5) |
| Auslage (1) | auslagen#2 | pas d'objet Auslage rattaché à un Einsatz (seulement Sonstiger Antrag, antraege/repository.js:302) |
| Tankkarte / Tankfreigabe par Fahrer (2) | fahrzeug_nehmen#4, fahrgemeinschaft_ausfall#3 | la freigabe est par Anfrage (kraftstoff annehmen :1283), pas d'objet Tankkarte/Freigabe permanente Fahrer↔Fahrzeug |
| Kunde informieren (1) | abwesenheit_ersatz#3 | aucun canal client dans l'app |
| Action terrain pure (2) | arbeitsunfall#2, problem_baustelle#2 | « vor Ort / Sicherung anpassen » : pas de geste (au mieux projektierung speichern :311) |
| Strafzettel (1) | strafzettel#4 | Anhörungsbogen : aucun objet Strafzettel (scan seul via datencenter ablegen) |

Non vérifiables (interdiction lohn, non comptés fantômes) — 8 : auslagen#3, austritt#7 (NA:lohn, partie SV-Abmeldung), austritt#8, material_verlust#4, monatsabschluss_lohn#5, neueinstellung#1, strafzettel#5, unterkunft_problem#5.

Pas couverts seulement par un écran générique (non fantômes, mais sans geste dédié) : fuehrerschein_kontrolle#3, nachweis_ablauf#2, mitarbeitergespraech#2, tank_beleg_fehlt#2, strafzettel#3, tank_kontrolle#4, unterkunft_problem#2, schicht_tausch#4, neue_baustelle#6, storno_ausgangsrechnung#3, material_verlust#2 (Einsatztabelle / Durchführung / Material-Bewegung) ; strafzettel#2, tank_kontrolle#2, fahrzeug_rueckgabe#2 (lecture Zuordnung/Protokoll) ; austritt#6 (kraftstoff Rückzahlung) ; mietmaterial#1 (Anforderung générique + MaterialMiete) ; material_verlust#5 (material vorschlagEntscheiden :1079 / PSA-Bestellung) ; neue_baustelle#7, nichtkonformitaet#2,#3,#5, qualitaet_baustelle#3, unterweisung_schulung#1,#5, qm_jahresbewertung#1 (audit : NkRegister, AuditParcours, QmUebersicht) ; neueinstellung#5 (unterkunft belegen) ; prozess_verbesserung#2 (rechte/Schalter, technique) ; projekt_wochenstatus#1 (projekte TrackerCockpit konsolidieren :257).

## Limites
- Détection des méthodes par heuristique (méthodes d'objet indentées de 2 espaces + fonctions exportées vérifiées pour unterkunft/kraftstoff/ln/verwaltung) ; quelques écritures internes (helpers) peuvent manquer, et certains repositories (lib/audit/nichtkonformitaeten.js) ont sans doute plus de gestes que les 2 détectés.
- Écrans : composants .jsx principaux (par taille) ; AbwesenheitenView.jsx et tout fichier *lohn* non ouverts.
- Incident : un grep `*.js` dans src/modules/stammdaten/ a balayé (sans affichage de contenu utile) le fichier src/modules/stammdaten/austrittLohnGlocke.js, dont le nom contient « Lohn » ; seules les déclarations `function austrittLohnGlocke`/`austrittLohnMelden` (l.41/67) sont apparues ; rien n'en est utilisé dans ce rapport.
