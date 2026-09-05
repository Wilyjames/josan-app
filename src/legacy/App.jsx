/* eslint-disable react-hooks/immutability, react-hooks/static-components, react-hooks/purity, react-hooks/exhaustive-deps -- legacy monolith uses controlled mutations, inline render helpers and stable compatibility effects */
// ============================================================
//  JOSAN v15_1 — App principale (Vite)
//  Couleurs+CSS -> ./styles.js   ·   Traductions -> ./i18n.js
// ============================================================
import React from "react";
import { C, css, FONT_STACK } from "../styles.js";
import { LOGO } from "../lib/logo.js";
// 03.09 (renvoi de la vague 2) : un NOM de chantier n est pas une adresse. Seul
// point de passage autorise vers le carnet — il rend "" au lieu de deviner.
import { baustellenAdresse } from "../lib/baustellen-adresse.js";
import { LANG, tt, ttFor, LANGS, setActiveLang, activeLocale } from "../i18n.js";
import { supabase } from "../supabase.js";
import { DAYS, DAYS_S, isoWeek, dateLabel, isoDay, weekTagFor, montagVonWeekTag, weekLabel, dayDate, revDate, today0, tageBis, monthKey, monthLabel, heuteIso, zukunftAnker, berlinDatum } from "../lib/dates.js";
import { setVerlaufAkteur, logEreignis, verlaufAkteur } from "../lib/verlauf.js";
import { schichtStatusSpur } from "../lib/planspur.js";
import { wochenFenster, inBloecken, ordneNachIndex } from "../lib/ladeplan.js";
import { letzterTagMitTeam, teamVomVortagAnwenden } from "../lib/vortag.js";
import { emLow, tsLabel, clean, gleicherName, namensSchluessel, arbzgHinweise, schluesselKarteNormalisieren, isX, euro, parseHM, fmtH, initials, normTel, waLink, slug, uid, fmtCountdown, splitUhrzeit } from "../lib/format.js";
import { planNachricht, planNachrichtenAlle, findetStatt } from "../lib/planNachricht.js";
import { urlaubsAnspruchStandard } from "../lib/vertrag.js";
import { DOKUMENT_REGELN, dokumentRegel, dokumentRegelLabel, schulungsSperren, urlaubAnspruchAnzeige, urlaubRestAnzeige, urlaubKontoAnzeige, uebertragGueltig, belegteTageAusFakten, urlaubGenommenEffektiv } from "../modules/verwaltung/logic.js";
// 04.09.2026 — S86/S97 : `ausstehendeSchreibungen` / `ausstehendeFremdeKonten`
// existaient depuis R24 et n'étaient importées par AUCUN écran de la Dispo :
// la file hors ligne se DIT maintenant ici (compteur, déconnexion, comptes garés).
import { istTeamModus, DEMO, setDemo, sGet, sSet, istKollision, modus, schreibFehlerText, ausstehendeSchreibungen, ausstehendeFremdeKonten, ausstandVerwerfen, verworfeneSchreibungen, ausstandWiederherstellen } from "../lib/storage.js";
// 05.09.2026 · S97 — les phrases du conflit et de la file d'attente (module pur).
import { schreibFehlerSatz, haltZeile, schluesselText } from "../lib/kollisionsText.js";
import { distanceKm, naehe } from "../lib/geo.js";
import { demoData } from "../lib/demoData.js";
// S35 : `darfDokumentRegel` / `dokumentRegelSetzen` — le droit et la porte du
// régime documentaire, lus là où ils vivent (jamais recopiés dans l'écran).
import { verwaltungRepository, darfDokumentRegel, dokumentRegelSetzen } from "../modules/verwaltung/repository.js";
import Bestaetigen from "../components/Bestaetigen.jsx";
import FrageHost from "../components/FrageHost.jsx";
import { frage } from "../lib/frage.js";
import OfflineLeiste from "../components/OfflineLeiste.jsx";
// S88 (04.09.2026) — le bandeau « Neue Version verfügbar ». Il manquait :
// un déploiement changeait le sol sous la main (skipWaiting dans `install`),
// la saisie en cours partait avec le rechargement.
import NeueVersionBanner from "../modules/pwa/components/NeueVersionBanner.jsx";
import { expiredCerts, arbzgMap, kandidatenBefund } from "../lib/planungsAssistent.js";
// U0.1 — l'identifiant sur la Schicht. Le monolithe n'appelle que : il ne
// décide ni quel identifiant écrire, ni comment lire une cellule ancienne.
import { namensListe, personDerZelle, leereZelle, leereZeile, zeileSichtbarAmTag, darfEingeplantWerden, istNamensPraefix, sperrText, planungsKontext, befund as schichtBefund, befundAnsicht, wochenBefund, qualitaetsZeilen, meineAngaben , zellenEntscheidung, zellenRefusText , baremAnzeige , scoreBeitraege , schichtKosten, kostenText, kostenZeilen, LAGE , optimierbareSchichten, reparaturenListe , fallEinordnen, faelleAbgleichen, aufgabenVorschlaege, FALL_ART , achsenAbweichung, ACHSE , aktion, AKTION_ART, simulationAnlegen, simulationMarkieren, uebernahmePlan, uebernahmeBericht, nurLesefaehigkeiten , STRATEGIE, STRATEGIE_LABEL, gewichteFuer , gewichteBasis , verbrauchJe100, kraftstoffKosten, planungsDistanz, MATRIX_ART , optimierungVorschlag, optimierungenEinzeln, optimierungText , korrekturFaktor, korrekturText , benachrichtigungenBuendeln, benachrichtigungText , systematikText, distanzAnzeige , optimierungAnnehmen, optimierungAblehnen  , vorschlagFestschreiben , systematikOhnePersonenurteil , fahrtKostenTeilen, streckenSumme, KOSTEN_LABEL, KOSTEN_ART, lageText , baremWechselText , korrigiertePrognose, schluesselKonflikt , prognoseGegenRealitaet, ACHSEN_REIHENFOLGE , abweichungGrundText , fahrtPosten, summe , letzteAntwort, beantwortetAberOffen , bascheVergleich } from "../modules/einsatzsteuerung/logic.js";
import GlobalSearch from "../components/GlobalSearch.jsx";
import DateiVorschau from "../components/DateiVorschau.jsx";
import StabilesFeld from "../components/StabilesFeld.jsx";
import DatumFeld from "../components/DatumFeld.jsx";
import RichtigstellungMarke from "../components/RichtigstellungMarke.jsx";
import DurchfuehrungBoard from "../modules/durchfuehrung/components/DurchfuehrungBoard.jsx";
import MaSearch from "../components/MaSearch.jsx";
import { faul } from "../components/FaulerBildschirm.jsx";
import { downloadText, compressImage, prepFile, saveFile, getFile, downloadDataUrl } from "../lib/files.js";
// n°241 : les noms des fichiers de paie ont UNE autorite (lib/export/brand.js),
// et la PORTE y est un argument obligatoire — deux ecrans ne peuvent plus
// ecrire le meme fichier pour le meme mois.
import { lohnDateiname } from "../lib/export/brand.js";
import { DROLE_LABEL, DROLE_IC, DROLE_DESC, dpAvatarId, dispoName, dispoVorname, vornameVon, dispoEintragFaellig, ansichtenVon, startAnsicht, darfSchreiben, DARF_RECHTE_AENDERN, SCHREIB_BEREICHE, schreibRollen, schreibRechteFehler, bilanzAbschnitte, TOPICS, TOPIC_C, ROLE_TOPICS, msgTopic, ROLLEN_DEF, DROLE_ORDER, droleListe, maAnsichtAustritt, maAnsichtLesequittung, maAnsichtSchreibrecht, MA_ANSICHT_SPERRWORT, istAdmin, unentziehbar, KEIN_PROFIL, KEIN_PROFIL_TEXT } from "../lib/roles.js";
import { statusWirkung, ZUSCHLAG_DEF, ZUSCHLAG_TYP, lohnVoll, setPausenregel, setAusfallBezahltZuschlaege, normSd, isSakraFn, netMinutes, maByName, rateFor, zusatzFuer, satzHerkunft, kategorienLohn, geldLinie, einsatzAnzeigeTotal, lohnartFuerRegel, mitFestenLohnarten, naechsteFreieLohnart, lohnartKollisionen, lohnartFuerZuschlagName, ZUSCHLAG_LOHNART_BASIS } from "../lib/lohn.js";
// n°168 — « ce qu'un retrait emporte, et ce qu'il laisse » : la règle vit
// dans son module, lisible par un test sans DOM.
import { mitarbeiterEntfernen } from "../lib/stammdaten.js";
// 03.09.2026, agents — R22 · A10, second volet du n°168 : `verwaisteLohnsaetze`
// (lib/stammdaten.js:80) savait déjà NOMMER les salaires sans porteur, et son
// propre commentaire disait servir « à DIRE ce qu'un magasin traîne déjà » —
// mais AUCUN écran ne l'appelait, seulement son banc. L'écran des Stundenlöhne
// les montre désormais (LohnSaetze). Import SÉPARÉ à dessein : le banc n°168 ⑨
// mesure la ligne du dessus mot pour mot ; l'allonger l'aurait fait rougir.
import { verwaisteLohnsaetze } from "../lib/stammdaten.js";
// 04.09.2026, scénario S34 — LA LIGNE ORPHELINE DIT DEPUIS QUAND ELLE L'EST.
// Le Lohn-Monat garde le nom d'un homme parti au milieu du mois (sa ligne vient
// des Einsätze, pas des Stammdaten) et l'affichait EXACTEMENT comme celle d'un
// homme encore en poste. `austrittsDatum` (lib/stammdaten.js) est la seule
// source qui puisse encore dire le jour, la fiche ayant disparu. Import SÉPARÉ
// pour la même raison que la ligne du dessus : le banc n°168 ⑨ mesure la ligne
// `mitarbeiterEntfernen` mot pour mot.
import { austrittsDatum } from "../lib/stammdaten.js";
// n°173 — « durchgehend » ne se dit que si les jours se suivent vraiment.
import { tagesSpanne } from "../lib/spanne.js";
// S32 (04.09.2026) — la porte des comptes refusait (401 mesuré) et l'écran
// disait « Noch keine Rollen-Zugänge. » : le statut HTTP est le fait, il vit là.
import { adminAntwortFehler } from "../lib/kontenFehler.js";
// S26 (04.09.2026) : « Lädt … » n'est plus le repli d'une fiche introuvable.
import { maStartZiel } from "../lib/profil-laden.js";
import { PSA_BASE, PSA, SAFE_BASE, SAFE, psaFor, safeFor } from "../lib/psa.js";
import { FUNKTIONEN, STATUS, statusLabel, einsaetzeImZeitraum, MAT_STATUS, packWeek, unpackWeek, emptyBlock, weekEinsaetze, blockDays, problemSchichten, computeWeek, allEinsaetze, weekIndexForDate, sakraOf, buildAbsences, isAbsent, teamHatSakra, nextShifts, buildICS, weekAuslastung, auslastungStufe, ruheVerstoesse, geplanteSchicht, AUSLASTUNG_SEUIL_H, noteStufe, aktiveBaustellenNamen, istLetzteSchicht, tagHatDaten, tagAmBoard, setDurchfuehrung, setBestaetigungsTor } from "../lib/woche.js";
// n°64 : le Treffpunkt est un champ libre — parfois une adresse, parfois un
// lien de carte très long. Une seule règle décide ce qui s'affiche et où mène
// le bouton Route, pour les six écrans qui le montrent.
import { treffpunktTeile, treffpunktRoute, treffpunktLinkLabel } from "../lib/treffpunkt.js";
import { planungRepository } from "../data/repositories/planung.js";
import { queryClient } from "../data/queryClient.js";
import { useQuery } from "@tanstack/react-query";
import { NotificationBell, PushOptIn } from "../modules/notifications/index.js";
import { notificationsRepository, seedeDemoNotifications, zuweisungIstNeuAufDerZelle } from "../modules/notifications/repository.js";
import { KRANK_IM_URLAUB_EMPFAENGER, urlaubstageImKrank, antragStatusMeldung } from "../modules/abwesenheit/logic.js";
import AbwesenheitWaechter from "../modules/abwesenheit/components/AbwesenheitWaechter.jsx";
import { stornoNotifikationen, materialGeplantNotif, stornoMeldungFaellig, stornoAufgehoben, hinfaelligeStornoNotifs, schichtZuweisungNotif, schichtAenderungNotif, baustelleGeloeschtNotif, schichtProblemNotif, veralteteSchichtNotifs, DISPO_BOXEN_BEI_STORNO, rechtEntzogenNotif, mitteilungNotif } from "../modules/notifications/ereignisse.js";
import { sicheresZiel } from "../modules/notifications/logic.js";
import { useBestaetigung, useUnbestaetigt, SchichtBestaetigung, GanzeWocheLeiste, UnbestaetigtBoard, seedeDemoBestaetigung, bestaetigungRepository, sKey as bstKey, wKey, schnappschuss as bstSchnappschuss, alleSchichtenVon as bstAlleSchichten, selbstAntwortErlaubt, wochenBilanz } from "../modules/bestaetigung/index.js";
// 03.09.2026 (14 h) — le §3.4 relu du SNAPSHOT, pour la garde de `tauschAnwenden`.
// `index.js` n'en réexporte pas encore la variante « ausSnap » (renvoi « offen ») :
// on lit la logique à sa source, sans en écrire une seconde.
import { selbstAntwortErlaubtAusSnap } from "../modules/bestaetigung/logic.js";
import { rueckRepository } from "../modules/bestaetigung/repository.js";
// 04.09.2026 — S03/S99 : « le mois est-il verrouillé ? » se pose AUSSI dans
// App.jsx. Jusqu'ici la seule occurrence du fichier était un commentaire.
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { MitAutoRecap, useLeitstand, useLeitstandBadge, seedeDemoKraftstoff, wocheDynamisch, besondereFahrten, schichtTag, FUELREQ_KEY, kraftstoffProBaustelle, baustellenkaesten, pauschalKraftstoff, fuelPrognose, KraftstoffWaechter, belegFehlt, schichtKoordinaten } from "../modules/kraftstoff/index.js";
// n°110 : le gros Warnung du Mitarbeiters — SES LN manquants (Sakra/BÜP).
import { lnFehltFuerMa } from "../modules/ln/logic.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { seedeDemoLn, seedeDemoLnManagement, seedeDemoSakraKanal, istSakra, istLnPflichtig, tankbelegDateien, lnManagementRepository, rechnungRepository, TANKBELEG_ZUORDNUNG_QK, LN_ESKALATION_SCHWELLE, lnAblehnungEskalieren } from "../modules/ln/index.js";
import { reTageDesBlocks, boxKey } from "../modules/ln/management.js";
// 05.09.2026, S61 — `dispoIch` : l'identité de l'accès Dispo connecté, pour
// que le bureau signe le fil de chantier de son NOM et pas de son rôle.
import { seedeDemoChat, chatRepository, dispoIch } from "../modules/chat/index.js";
import { seedeDemoDateien } from "../modules/dateien/index.js";
import { FuhrparkWaechter, FahrzeugProtokollSheet, useFuhrpark, fuehrerscheinStatus } from "../modules/fuhrpark/index.js";
// U0.2 : maPlanbar / funktionenVon / PRUEF_LABEL ne sont plus importes ici —
// la regle des documents a quitte le monolithe avec la porte unique.
import { seedeDemoVerwaltung, useVerwaltung, nichtPlanbar } from "../modules/verwaltung/index.js";
// Cahier §9 (Bloc 3) : les deux modules qui n'existaient pas.
import { unterkunftRepository, UNTERKUNFT_QK, maUnterkunftAm, maHausStatus,
  unterkunftFuerBaustelle, unterkunftPasstZuBaustelle,
  unterkunftRegelnRepository, unterkunftProblemMelden, UNTERKUNFT_PROBLEM_EMPFAENGER, REGELN_STANDARD,
  unterkunftZuordnungRepository, kapazitaetsBilanz,
  // n°254 : le terme du contrat ne se lit plus dans la fiche.
  unterkunftVertragRepository, vertragsHinweis } from "../modules/unterkunft/index.js";
import { fahrgemeinschaftenRepository, fgProblemRepository, fgVorschlagRepository, maFgStatusAm, kraftstoffKonflikte, FG_PROBLEM_EMPFAENGER } from "../modules/fahrgemeinschaft/index.js";
import { schichtBereitschaft, BEREITSCHAFT_FARBE, BEREITSCHAFT_WORT } from "../lib/bereitschaft.js";
// §5.2 : ce qui est PRÊT avant la Schicht, ce qui est COMPLET après.
import { abschlussAmpel, AMPEL_FARBE, AMPEL_WORT, ISTZEIT_PFLICHT_AB } from "../modules/durchfuehrung/abschluss.js";
// S04 : la différence Ist ./. geplant (« +0:40 ») — logique pure, un seul calcul.
import { istAbweichung } from "../modules/durchfuehrung/differenz.js";
import { abwesenheitsImpakt, schichtAenderungsImpakt } from "../lib/impakt.js";
// n°92 : la démo respecte TOUTES les fonctionnalités — seeds des modules
// qui restaient vides au banc (Unterkunft, Fahrgemeinschaft, Büro, LN-Klärung).
import { seedeDemoUnterkunft } from "../modules/unterkunft/repository.js";
import { distanzRepository, DISTANZ_QK, baremRepository, BAREM_QK,
  faelleRepository, FAELLE_QK } from "../modules/einsatzsteuerung/repository.js";
import SaatPanel from "../modules/einsatzsteuerung/components/SaatPanel.jsx";
import GeoLauf from "../modules/einsatzsteuerung/components/GeoLauf.jsx";
import BaremEditor from "../modules/einsatzsteuerung/components/BaremEditor.jsx";
import AdressenErfassen from "../modules/einsatzsteuerung/components/AdressenErfassen.jsx";
import { saatSichtbar } from "../modules/einsatzsteuerung/saat.js";
import { seedeDemoFahrgemeinschaft } from "../modules/fahrgemeinschaft/repository.js";
import { seedeDemoBuero } from "../modules/lohn/buero.js";
import { vmaRegel, kategorienAusDaten, kategorienVerlauf } from "../modules/lohn/nachweis.js";
import { KATEGORIE_LOHNART } from "../modules/lohn/logic.js";
import { LOHN_KONFIG_KEY } from "../modules/lohn/repository.js";
// n°231 : ce menu-ci a ses propres portes d'export. Elles lisent la clôture
// par la MEME autorite que le module et que l'ecran (« deux portes, une table »).
import { abschlussVermerk, VERMERK_SPALTEN, vermerkFelder } from "../modules/abschluss/logic.js";
import { ABSCHLUSS_KEY } from "../modules/abschluss/repository.js";
// 05.09.2026, S79 — LE PANNEAU DE L'ABSCHLUSS ENTRE DANS « MONAT & STATISTIK ».
// Le banc de la matrice (agenten-axe-r06-a1…, table `TUER`) declare depuis
// toujours que l ecran d ecriture du domaine « abschluss » est la vue `monat` ;
// le panneau, lui, ne vivait QUE dans `lohnauto`. La declaration etait donc
// fausse, et la porte inatteignable pour tout profil que la matrice nomme sans
// lui donner le Lohn-Monat (mesure S79 : le Teamleiter). Elle devient vraie.
import MonatsAbschluss from "../modules/abschluss/components/MonatsAbschluss.jsx";
import { kostenJeKopf } from "../modules/unterkunft/logic.js";
import { seedeDemoLnKlaerung } from "../modules/ln/klaerung.js";
// 04.09.2026 — S20 : l'Ist-Zeit d'un mois CLOS ne s'écrit plus en silence ;
// elle ouvre un cas de Klärung chez la paie (voir `saveIst`, MaPlan).
import { lohnKlaerungRepository } from "../modules/lohn/klaerung.js";
import { seedeDemoStatistik } from "../modules/statistik/index.js";
import { seedeDemoLohn } from "../modules/lohn/index.js";
import { seedeDemoKoordination } from "../modules/koordination/index.js";
import { StellungnahmeBanner, seedeDemoNotation, useNotation, hinweiseFuerPersonen,
  // Inventaire 08.08 : ces deux-la existaient sans etre appelees.
  hatOffeneStellungnahme, verursacherFuerBaustelle } from "../modules/notation/index.js";
import { installFehlerCapture, seedeDemoDiagnose, ladeDiagnose } from "../modules/diagnose/index.js";
import { seedeDemoSonstigeAntraege, sonstigeAntraegeRepository, tauschImPlan, TAUSCH_REFUS, TAUSCH_REFUS_TEXT } from "../modules/antraege/index.js";
import { seedeDemoAnschlaege, anschlaegeRepository } from "../modules/anschlaege/index.js";
import { materialVerlauf, materialDokumentVerlauf, verlaufFiltern, stornoMaterial, keinMaterialAusgang, periodenLabel as matPeriodenLabel, periodenKey as matPeriodenKey, useMaterial, seedeDemoMaterial, lagerInventar, inventarRadar, inventarKennzahlen, artikelLoeschreichweite, MAT_KATEGORIEN, MAT_LAGER, artikelLager, matLagerIcon, matKategorieLabel, MaterialWaechter, materialEngpass, meinMaterial, materialPlanStatus, artikelStand, offeneRueckgaben, ueberfaelligGrundLabel, DRAUSSEN_STATUS, normName, mengeZahl } from "../modules/material/index.js";
import { AUSGABE_TYPEN, FIN_DEF, normFin, KM_EINHEIT, KM_KAT, isRegStorno, buildGeld, calcFuelWeek, kostenmodellRechnen, doppeltMitFuer, doppelteZuordnung, kaestenFuerZeitraum } from "../lib/geld.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../lib/baustelleCascade.js";
import { VERTRAGSARTEN, STEUERKLASSEN, steuerklasseLabel } from "../lib/vertrag.js";
// Bloc 6 (Wortlaut 41/42) : les deux interrupteurs du master.
import { setGlobalDemo, kuerzlichGeschrieben, antwortAnwenden } from "../lib/storage.js";
// n°370 — les trois champs de PAIE ne vivent plus dans `app:stammdaten` :
// les cinq lectures les re-fusionnent, les trois écritures les en séparent.
import { LOHNSAETZE_KEY, stammdatenLesen, stammdatenSchreiben, lohnsaetzeMerken, gemerkteLohnsaetze, verschmelzen } from "../lib/lohnsaetze.js";
import { globalDemoStatus } from "../modules/demo/global.js";


const {useState,useMemo,useRef,useEffect,useCallback}=React;

// ============================================================
//  Bloc 27b (Wortlaut 58/79) : OPTIMISATION FRONTEND — les écrans de
//  module se chargent À LA DEMANDE (React.lazy). Le shell démarre léger,
//  chaque profil ne télécharge que ses vues. Aucune fonction retirée
//  (n°60 : menus sacrés) — seul le MOMENT du chargement change.
// ============================================================
//  AUDIT 08.08 — `faul` n'avait AUCUNE barrière d'erreur. Un fichier
//  d'écran disparu (déploiement pendant que l'onglet est ouvert) faisait
//  remonter l'échec jusqu'à la racine : React démontait toute l'app, écran
//  blanc, sans un mot. Il vit maintenant dans FaulerBildschirm.jsx, qui
//  recharge une fois puis explique. Rien d'autre ne change.
const KraftstoffBereich=faul(()=>import("../modules/kraftstoff/components/KraftstoffBereich.jsx"));
const KraftstoffLeitstand=faul(()=>import("../modules/kraftstoff/components/KraftstoffLeitstand.jsx"));
const DatencenterView=faul(()=>import("../modules/datencenter/components/DatencenterView.jsx"));
const SakraLnBereich=faul(()=>import("../modules/ln/components/SakraLnBereich.jsx"));
const LnManagementView=faul(()=>import("../modules/ln/components/LnManagementView.jsx"));
const MaChatSchichten=faul(()=>import("../modules/chat/components/MaChatSchichten.jsx"));
// 04.09.2026, ronde ABC (A ①, S61) — l'autre côté du même fil de chantier.
const DispoChatFaeden=faul(()=>import("../modules/chat/components/DispoChatFaeden.jsx"));
const BaustellenPostfach=faul(()=>import("../modules/dateien/components/BaustellenPostfach.jsx"));
const FuhrparkBereich=faul(()=>import("../modules/fuhrpark/components/FuhrparkBereich.jsx"));
const VerwaltungBereich=faul(()=>import("../modules/verwaltung/components/VerwaltungBereich.jsx"));
const UnterkunftBereich=faul(()=>import("../modules/unterkunft/components/UnterkunftBereich.jsx"));
const FahrgemeinschaftBereich=faul(()=>import("../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"));
const StatistikBereich=faul(()=>import("../modules/statistik/components/StatistikBereich.jsx"));
const LohnBereich=faul(()=>import("../modules/lohn/components/LohnBereich.jsx"));
const TeamleiterBereich=faul(()=>import("../modules/koordination/components/TeamleiterBereich.jsx"));
const GfCockpit=faul(()=>import("../modules/koordination/components/GfCockpit.jsx"));
const TodoEcke=faul(()=>import("../modules/todo/components/TodoEcke.jsx"));
const StellungnahmeBereich=faul(()=>import("../modules/notation/components/StellungnahmeBereich.jsx"));
const DiagnoseView=faul(()=>import("../modules/diagnose/components/DiagnoseView.jsx"));
const VerlaufView=faul(()=>import("../modules/verlauf/components/VerlaufView.jsx")); // n°99
const AbwesenheitenView=faul(()=>import("../modules/abwesenheit/components/AbwesenheitenView.jsx")); // n°103
const ProjekteBereich=faul(()=>import("../modules/projekte/components/ProjekteBereich.jsx")); // n°108
const SonstigeAntraegeBereich=faul(()=>import("../modules/antraege/components/SonstigeAntraegeBereich.jsx"));
const MaSonstigeAntraege=faul(()=>import("../modules/antraege/components/MaSonstigeAntraege.jsx"));
const SchwarzesBrett=faul(()=>import("../modules/anschlaege/components/SchwarzesBrett.jsx"));
const MaAnschlaege=faul(()=>import("../modules/anschlaege/components/MaAnschlaege.jsx"));
const MaterialVerfolgung=faul(()=>import("../modules/material/components/MaterialVerfolgung.jsx"));
const MaterialLage=faul(()=>import("../modules/material/components/MaterialLage.jsx"));
// §6.1/§6.5 : la prévision du besoin et la cascade d'une annulation — la
// logique est pure et testée, elle s'appelle là où le geste a lieu.
import { bedarfPrognose, stornoKaskade } from "../modules/material/bestandslage.js";
const MaterialMaBereich=faul(()=>import("../modules/material/components/MaterialMaBereich.jsx"));

// ---------- V13: Sprachen (DE Standard · FR · EN · TR · PL · RO) ----------




// ================================================================
// JOSAN-BAHNBETRIEB · EINSATZPLANUNG — V15.1 · NAVY & GOLD
// V15.1: Excel-Kopplung erweitert — liest/schreibt Rechnungs-Nr. („Rechnung /
// Ref."-Zeile je Kasten), Stammdaten-Extras (Geburtstag/Sprache/Notfallkontakt),
// Status-Alias „Ausfallschicht nicht bezahlt" wird als „unbezahlt" verstanden
// V15: Premium-Redesign in der Tiefe — Modals mit Navy-Hero & Gold-CTA (wie der
// Erst-Login), Login-Bildschirm pur & edel (Gradient-Marke, Glas-Karte), Seiten-
// leiste/Karten/KPI/Tabellen/Buttons/Eingaben/Toasts/Tabbar verfeinert, sanfte
// Übergänge, Gold-Fokusringe, Dark-Mode abgestimmt
// V14: Statistiker verwaltet KEINE Rechnungen mehr — Rechnungsausgang ist eine
// stille Datenbank in seinen Stammdaten (antwortet nur auf gültige Rechnungs-Nr.
// an einer Baustelle) · Baustellen-Karte = 3 Volets (⬇ Einnahmen | ⬆ Ausgaben mit
// echten Stundenlöhnen, chantierbezogenem Kraftstoff, Pauschalen | Gewinn/Verlust)
// Tag für Tag · Cash & Risiko entfernt · LN-Status je Chantier frei wählbar +
// MA-Benachrichtigung (in seiner Sprache) bei Annahme/Ablehnung · Sakra/Team
// anschreiben (auch bei abgelehnt) · Zertifikate je MA in den Stammdaten ·
// MA-Sprachwahl jederzeit im Kopfbereich
// V13: Baustelle-first Erlöse (Kasten-Rechnungsnr aus Excel/App, Register nur
// als Betragsquelle, manuelle Zuordnung mit Einsatzzeitraum, automatische
// Übertragung der Nr. auf alle betroffenen Kästen, pro-rata-Abzug je Chantier) ·
// Diagramm-Legenden & Achsenwerte · LN per WhatsApp/Excel + Sakra anschreiben ·
// Bestätigung manuell setzbar (WhatsApp) · Mitteilungen 2.0 (Suche, Themenfilter,
// Tagestrenner) · 6 Sprachen (DE/FR/EN/TR/PL/RO) überall · Premium-Willkommen ·
// Geburtstags-Gratulation · MA-Plan ohne Leertage · Startpunkt selbst pflegbar ·
// Demo mit Vollszenarien für alle Rollen
// V12: Rechnungsausgang-Register (bezahlt zählt) · Kostenmodell pauschal ·
// LN-Workflow + LN-Management · Statistik-Cockpit 2.0 · Mitarbeiter 2.0
// (Ist-Zeiten, Verfügbarkeit, Schwarzes Brett, Erst-Login, Sprachen) ·
// Dark-Mode & Schriftgröße · adaptive KPI-Kacheln · Sidebar-Fix
// V11: Status steuert Geld (Storniert=0 · Ausfall bezahlt/unbezahlt/
// offen), Rechnungen je A-NUMMER (verteilen sich automatisch auf die
// Einsätze), Gewinn-Cockpit pro Tag/MA/Funktion/Baustelle mit Selbst-
// kostensatz & Prognose, programmierbare Zuschläge (Nacht/So/Feiertag,
// Beginn & Prozent einstellbar) + MA-Verlauf & Monats-Abschluss,
// Kraftstoff-Verlauf + WhatsApp-Berichte an die Chefin + Budget,
// Material-Verlauf/Bestand/Rückgabe-Radar, Ruhezeit-Radar, Wochen-
// Abschluss, Broadcast, Nachfass, Schicht-Tausch, Nachweise (Qualis).
// V10.1: Rollen-Login (Rolle wählen → PIN), Themen-Mitteilungen je
// Rolle (Allgemein/Problem/Lohn/Kraftstoff/Material), Kraftstoff
// Hin+Rück & Parameter & Wochenplan daneben, Lohn-Monat (Kalender-
// monat, alle MA & Einsätze), Material mit Datum & Tages-Team-
// Nachricht, Kosten & Erlöse (Ausgaben/Rechnungen/Rentabilität je
// Funktion & Baustelle, Woche/Monat), Plan-an-alle-Button, MA-App
// responsive + Problem-Meldung, App-Datei mit eingebetteten Daten
// (Mitarbeiter brauchen kein Excel).
// Harmonisiert mit Logo & Excel (Blau #0060A8 / #004890).
// NEU in V10: Rollen-Zugriff für die Disposition (Master · Chefin ·
// Einsatzleiter · Statistiker · Kraftstoff · Lohnbüro · Material)
// mit PIN je Rolle (Stammdaten → ZUGRIFF), gefilterte Navigation,
// Anträge-Filter für Einsatzleiter (nur Urlaub/Krank), neue Ansichten
// Kraftstoff, Stundenlöhne & Material (bearbeitbar).
// Aus V9: Quartal-Konzept, Pausenformel, Doppelschicht auf
// "Gemeldet als", Treffpunkt & Ansprechpartner je Tag, Sakra-
// Hervorhebung, WhatsApp-Neutext, Verdienst-Schätzung, Monats- &
// Quartalsstatistik, Mitteilungen, Team-Chat, Lohnabrechnungen,
// Krankmeldung mit AU-Foto. Speicher-Keys kompatibel zu V5–V9.
// ================================================================


// ---------- Design Tokens (Logo-Blau) ----------


// ---------- App-Datei mit eingebetteten Daten (Mitarbeiter brauchen kein Excel) ----------
function exportSeedApp(data,hinweise,toast){
  try{
    const seed={weeks:data.weeks.map(packWeek),
      stammdaten:{...data.stammdaten,dispoPin:"x"+Math.random().toString(36).slice(2,10),rollen:{...ROLLEN_DEF}},
      hinweise:hinweise||{}};
    const doc=document.documentElement.cloneNode(true);
    const root=doc.querySelector("#root");
    if(root)root.innerHTML='<div id="boot0">Josan Einsatzplanung wird geladen …</div>';
    doc.querySelectorAll("script[data-seed]").forEach(s=>s.remove());
    const s=document.createElement("script");s.setAttribute("data-seed","1");
    s.textContent="window.__SEED__="+JSON.stringify(seed).replace(/<\/script/gi,"<\\/script")+";";
    const babel=doc.querySelector('script[type="text/babel"]');
    if(!babel)throw new Error("Quelltext nicht gefunden");
    babel.parentNode.insertBefore(s,babel);
    downloadText(`Josan_App_mit_Daten_${heuteIso()}.html`,"<!DOCTYPE html>\n"+doc.outerHTML,"text/html");
    toast&&toast(tt("App-Datei mit eingebetteten Daten erzeugt — an die Mitarbeiter weitergeben"));
  }catch(e){toast&&toast("Export fehlgeschlagen: "+e.message,"err");}}


// ---------- Icons ----------
const Ic=({d,size=18,sw=1.8})=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const I={
 cockpit:<Ic d={<><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>}/>,
 plan:<Ic d={<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></>}/>,
 chart:<Ic d={<><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7" rx=".8"/><rect x="10.5" y="6" width="3" height="12" rx=".8"/><rect x="16" y="9" width="3" height="9" rx=".8"/></>}/>,
 grid:<Ic d={<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></>}/>,
 rows:<Ic d={<><path d="M4 6h16M4 12h16M4 18h10"/></>}/>,
 send:<Ic d={<><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></>}/>,
 inbox:<Ic d={<><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5 5h14l3 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6l3-7z"/></>}/>,
 mail:<Ic d={<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>}/>,
 chat:<Ic d={<><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 11h.01M13 11h.01M17 11h.01"/></>}/>,
 doc:<Ic d={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></>}/>,
 users:<Ic d={<><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>}/>,
 logout:<Ic d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></>}/>,
 // n°297 : la fleche de RETOUR. `logout` sort d'une porte ; celle-ci revient
 // sur ses pas. Le pictogramme compte autant que le mot : sur un telephone,
 // le `title` ne se survole pas — on ne voit QUE le dessin.
 zurueck:<Ic d={<path d="M19 12H5M12 19l-7-7 7-7"/>}/>,
 wallet:<Ic d={<><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/></>}/>,
 user:<Ic d={<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>}/>,
 clock:<Ic d={<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>}/>,
 print:<Ic d={<><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/></>}/>,
 copy:<Ic d={<><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>}/>,
 plus:<Ic d={<path d="M12 5v14M5 12h14"/>}/>,
 alert:<Ic d={<><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></>}/>,
 check:<Ic d={<path d="M20 6 9 17l-5-5"/>}/>,
 excel:<Ic d={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13l6 6M15 13l-6 6"/></>}/>,
 camera:<Ic d={<><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>}/>,
 fuel:<Ic d={<path d="M12 3.2C15.4 7.3 18 10.6 18 13.4a6 6 0 0 1-12 0C6 10.6 8.6 7.3 12 3.2z"/>}/>,
 box:<Ic d={<><path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></>}/>,
 qr:<Ic d={<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM19 19h2v2h-2zM14 19h2M19 14h2"/></>}/>,
 euro:<Ic d={<><path d="M18 6.5A7.5 7.5 0 1 0 18 17.5"/><path d="M4 10.5h9M4 13.5h9"/></>}/>,
 calc:<Ic d={<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></>}/>,
};

// ---------- UI Atoms ----------
function Ring({pct,size=64,color=C.prim,label}){const r=(size-8)/2;const c=2*Math.PI*r;
  return(<div className="ring-wrap"><svg width={size} height={size}>
    <circle cx={size/2} cy={size/2} r={r} stroke={C.lineSoft} strokeWidth="7" fill="none"/>
    <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round"
      strokeDasharray={c} strokeDashoffset={c*(1-pct)} transform={`rotate(-90 ${size/2} ${size/2})`} style={{transition:"stroke-dashoffset .5s"}}/>
    <text x="50%" y="52%" dominantBaseline="middle" textAnchor="middle" fontSize={size*0.24} fontWeight="800" fill={C.ink}>{Math.round(pct*100)}%</text>
  </svg>{label&&<span className="ring-label">{label}</span>}</div>);}
function Spark({values,color=C.prim,h=44,fmt}){const max=Math.max(1,...values);const bw=100/Math.max(1,values.length);
  return(<svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" style={{height:h}}>
    {values.map((v,i)=><rect key={i} x={i*bw+bw*0.15} width={bw*0.7} y={40-(v/max)*36-2} height={(v/max)*36+2} rx="1.5" fill={color} opacity={0.35+0.65*(v/max)}>
      <title>{fmt?fmt(v,i):String(Math.round(v*10)/10)}</title></rect>)}
  </svg>);}
function Sec({n,t,sub,children,actions}){return(<section className="sec">
  <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
    {actions&&<span className="sec-act">{actions}</span>}</div>
  {sub&&<div className="sec-sub">{tt(sub)}</div>}<div className="sec-b">{children}</div></section>);}
// 04.09.2026, règle (2) de Wilfrid — C-2. Une tuile qui RÉSUME un objet doit
// s'ouvrir. `Kpi` n'acceptait aucun clic : le chiffre « 7 offene Anträge »
// restait un chiffre. `onOpen` est facultatif — une KPI sans destination reste
// exactement ce qu'elle était (pas de curseur menteur, pas de rôle ARIA vide).
function Kpi({l,v,c,ic,onOpen}){
  const auf=onOpen?{className:"kpi klickbar",role:"button",tabIndex:0,title:tt("Öffnen"),
    onClick:onOpen,onKeyDown:(ev)=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();onOpen();}}}
    :{className:"kpi"};
  return(<div {...auf}><div className="ka" style={{background:c||C.ink}}/>
  <div className="kpi-row"><div className={"kv"+(String(v??"").length>10?" long":"")} style={{color:c||C.ink}}>{v}</div>{ic&&<span className="kic" style={{color:c||C.slate}}>{ic}</span>}</div>
  <div className="kl">{tt(l)}</div></div>);}
function Empty({children}){return<div className="empty">{typeof children==="string"?tt(children):children}</div>;}
// n°105 : un état vide n'est jamais un cul-de-sac — il mène à la Planung,
// où la semaine se crée DIRECTEMENT dans l'app.
function KeineWoche({go}){return(<Empty>
  <p style={{marginTop:0,fontWeight:700}}>{tt("Keine Woche vorhanden.")}</p>
  {go&&<button className="btn-prim" style={{width:"auto"}} onClick={()=>go("plan")}>➕ {tt("Woche anlegen")}</button>}
  <div className="hint" style={{marginTop:10}}>{tt("Die Disposition beginnt direkt in der App — ein Excel-Import bleibt optional.")}</div>
</Empty>);}
function applyUi(u){const r=document.documentElement;
  r.dataset.theme=(u&&u.theme==="dunkel")?"dark":"light";
  r.dataset.fs=(u&&u.fs==="gross")?"big":"norm";}
const FOTO={};
function Avatar({id,name,size=44}){
  const[src,setSrc]=useState(FOTO[id]??null);
  useEffect(()=>{let on=true;
    if(FOTO[id]!==undefined){setSrc(FOTO[id]);return;}
    if(!id){return;}
    sGet("foto:"+id,null).then(v=>{FOTO[id]=v;if(on)setSrc(v);});
    return()=>{on=false;};},[id]);
  return src?<img className="av-img" style={{width:size,height:size}} src={src} alt=""/>
    :<div className="av" style={{width:size,height:size,fontSize:Math.round(size*0.36)}}>{initials(name||"?")}</div>;}
function LogoChip({h=26}){return<span className="logo-chip"><img src="/logo.png" alt="Josan-Bahnbetrieb" style={{height:h}}/></span>;}

// Salutation subtile à chaque connexion : petite pastille translucide en haut, qui s'efface.
function WelcomeSplash({name,id,onDone}){
  // Toujours le PRÉNOM (1er token), jamais le rôle. Sans nom → salut sans nom.
  const vor=(name||"").split(" ")[0]||"";
  const h=new Date().getHours();
  const greet=h<5?tt("Schöne Nacht"):h<11?tt("Guten Morgen"):h<14?tt("Hallo"):h<18?tt("Guten Tag"):tt("Guten Abend");
  useEffect(()=>{const t=setTimeout(onDone,2400);return()=>clearTimeout(t);},[]);
  return(<div className="wtoast" onClick={onDone}>
    {id&&<Avatar id={id} name={name||""} size={28}/>}
    <span className="wtoast-t"><b>{greet}{vor?", "+vor:""}</b> <span className="wtoast-wave">👋</span></span>
  </div>);
}

// ============================================================
//  03.09.2026 (17 h) — R16 · A14 : « LE MÊME CONTENU », DIT UNE FOIS.
//
//  Sert la garde du n°307 (zéro ré-écriture au repos). Comparer des objets
//  d'état par identité ne sert à rien — les setters de l'app en fabriquent un
//  neuf à chaque appel (`{...ancien, [clé]: valeur}`) — et `JSON.stringify`
//  nu dépend de l'ORDRE d'insertion des clés : deux annuaires identiques
//  écrits dans un ordre différent passeraient pour un changement, et
//  l'écriture partirait quand même. On sérialise donc avec les clés TRIÉES,
//  récursivement. Fonction pure et exportée : un banc la joue sans React.
// ============================================================
// ============================================================
//  03.09.2026 (17 h) — R13 · A4 : LA BANNIÈRE « UNTERKUNFT-FÄLLE » VOIT TOUT
//  CE QUE LE MODULE SAIT PRODUIRE, ET C'EST MAINTENANT PROUVABLE.
//
//  `maHausStatus` (unterkunft/logic.js §7) rend CINQ verdicts. Le tri en
//  seaux vivait en clair, recopié dans DEUX lecteurs de l'Einsatztabelle (le
//  compteur de l'en-tête de Schicht et la bannière des Fälle) : deux copies
//  d'une énumération, c'est exactement la façon dont le sixième verdict de
//  demain disparaîtra d'un seul des deux. C'est déjà arrivé une fois — le
//  02.09, `andere_baustelle` (« il a un lit, mais pas pour CE chantier », le
//  fait créé par le n°149) ne tombait dans aucun seau et la bannière écrivait
//  « Unterkunft-Fälle 0 » sur le même écran où la cellule passait en ambre.
//
//  La règle est donc extraite en fonction pure et exportée, avec la LISTE des
//  verdicts qu'elle doit couvrir : un banc confronte les deux, et un verdict
//  ajouté au module sans être trié ici fait rougir le banc au lieu de
//  disparaître de l'écran en silence.
//
//  LES TROIS SEAUX, et pourquoi. « fall » : il n'a pas de lit POUR CE JOUR-LÀ
//  — pas de lit du tout (`fehlt`) ou un lit qui appartient à un autre
//  chantier (`andere_baustelle`) ; dans les deux cas quelqu'un doit agir.
//  « unklar » : `pruefung` — il MANQUE une adresse (celle du salarié ou celle
//  de la Baustelle), donc on ne sait pas s'il a besoin d'un lit ; inventer un
//  Fall sur une inconnue serait le défaut inverse, mais le taire ferait lire
//  « 0 Fall » comme « tout le monde est logé » (G2). « kein » : `vorhanden`
//  (il dort ici) et `nicht_notwendig` (il habite à côté) — rien à dire.
// ============================================================
/** Les cinq verdicts de `maHausStatus` — l'énumération que le tri doit couvrir. */
// eslint-disable-next-line react-refresh/only-export-components
export const HAUS_STUFEN=["vorhanden","andere_baustelle","fehlt","pruefung","nicht_notwendig"];
/** Un verdict 🏠 → son seau dans l'Einsatztabelle : "fall" | "unklar" | "kein". */
// eslint-disable-next-line react-refresh/only-export-components
export const hausStufeSeau=(stufe)=>(stufe==="fehlt"||stufe==="andere_baustelle")?"fall"
  :stufe==="pruefung"?"unklar":"kein";

// eslint-disable-next-line react-refresh/only-export-components
export const stableJson=(v)=>{
  const norm=(x)=>{
    if(Array.isArray(x))return x.map(norm);
    if(x&&typeof x==="object")return Object.keys(x).sort()
      .reduce((o,k)=>{o[k]=norm(x[k]);return o;},{});
    return x;
  };
  try{return JSON.stringify(norm(v));}catch{return String(v);}
};

// ================================================================
// ROOT
// ================================================================
export default function App({account,onSignOut}={}){
  const[data,setData]=useState(null);
  const[loaded,setLoaded]=useState(false);
  const[screen,setScreen]=useState("landing");
  const[session,setSession]=useState(null);
  const[viewAsMa,setViewAsMa]=useState(null);   // Master/Chefin : voir la vue d'un Mitarbeiter précis
  const[welcome,setWelcome]=useState(null);     // accueil premium à la connexion
  const welcomedRef=useRef(false);
  // 03.09.2026 (soir) · K-1728 — le déclencheur d'échéance au BOOT.
  const ablaufGemeldetRef=useRef(false);
  const routedRef=useRef(false);
  // n°307 : ce que CETTE session a déjà inscrit dans l'annuaire Dispo. Tenu ici,
  // au-dessus de l'écran Disposition, pour survivre à ses montages/démontages.
  const dpEintragRef=useRef(null);
  // Mode démo : interrupteur (Master/Chefin) persisté en session ; rechargement propre au bascule.
  const demoOn=typeof sessionStorage!=="undefined"&&sessionStorage.getItem("josan_demo")==="1";
  const setDemoMode=(on)=>{try{if(on)sessionStorage.setItem("josan_demo","1");else sessionStorage.removeItem("josan_demo");}catch{}location.reload();};
  // Démo : basculer vers n'importe quel rôle Dispo, un Mitarbeiter, ou l'onboarding d'un nouveau MA
  const applyDemoRole=(v)=>{setViewAsMa(null);setWelcome(null);
    if(v==="new"){const mas=data?.stammdaten?.mitarbeiter||[];const m=mas[0];
      if(m){setStammdaten({...data.stammdaten,mitarbeiter:mas.map(x=>x.id===m.id?{...x,setupOk:false}:x)});setSession({role:"ma",name:m.name});setScreen("ma");}return;}
    if(v.startsWith("d:")){setSession({role:"dispo",drole:v.slice(2)});setScreen("dispo");}
    else if(v.startsWith("m:")){setSession({role:"ma",name:v.slice(2)});setScreen("ma");}};
  // Isole le mode démo AVANT les effets de chargement (rien n'est lu/écrit vers Supabase)
  useMemo(()=>{setDemo(demoOn||!!(account&&account.__devDemo));},[account,demoOn]);
  const[wi,setWi]=useState(0);
  const[antraege,setAntraegeS]=useState([]);
  const[hinweise,setHinweiseS]=useState({});
  const[conf,setConfS]=useState({});
  // n°345 (Wortlaut 169) : les cartes persistees a cle-nom (state:conf,
  // state:conf2, state:wa) rattrapent leurs vieilles cles en casse
  // d'origine AU CHARGEMENT, une fois, avec re-ecriture. Le fait qui
  // justifie cette ecriture de montage n'est pas le montage : c'est la
  // presence d'une cle d'avant la loi, et elle disparait en s'ecrivant.
  const confGeladen=(v)=>{const n=schluesselKarteNormalisieren(v);if(n!==v)sSet("state:conf",n);setConfS(n);return n;};
  const waGeladen=(v)=>{const n=schluesselKarteNormalisieren(v);if(n!==v)sSet("state:wa",n);setWaStateS(n);return n;};
  const conf2Geladen=(v)=>{const n=schluesselKarteNormalisieren(v);if(n!==v)sSet("state:conf2",n);return n;};
  const dfGeladen=(v)=>{const n=schluesselKarteNormalisieren(v);if(n!==v)sSet("state:durchfuehrung",n);setDurchfuehrung(n);return n;};
  const[waState,setWaStateS]=useState({});
  const[msgs,setMsgsS]=useState([]);
  const[lohn,setLohnS]=useState([]);
  const[fin,setFinS]=useState(FIN_DEF);
  const[fuelwk,setFuelwkS]=useState({});
  const[lohnAb,setLohnAbS]=useState({});
  const[abschluss,setAbschlussS]=useState({});
  const[qualis,setQualisS]=useState([]);
  const[rechnreg,setRechnregS]=useState({stand:"",rows:[]});
  const[lnState,setLnStateS]=useState({});
  const[ist,setIstS]=useState({});
  const[verf,setVerfS]=useState({});
  const[brett,setBrettS]=useState([]);
  const[brettAck,setBrettAckS]=useState({});
  const[psaq,setPsaqS]=useState({});
  const[anwesen,setAnwesenS]=useState({});
  const[dispoProfiles,setDispoProfilesS]=useState({}); // infos perso des accès Disposition (nom, tel, anniversaire) — partagé
  const[dispoMsgs,setDispoMsgsS]=useState([]);          // messages directs Dispo ↔ Dispo (avec copie/CC)
  const[showroom,setShowroomS]=useState([]);            // Showroom : fil d'échange commun de la Disposition
  const[ui,setUiS]=useState({theme:"hell",fs:"normal",lang:"de"});
  const[toasts,setToasts]=useState([]);
  const fileRef=useRef();const saveT=useRef({});

  // ============================================================
  //  03.09.2026 (soir) · K-1729 — LE POINT UNIQUE OÙ UN REFUS DEVIENT UN
  //  ÉCRAN TRADUIT. Mesuré (messung-k1729-refus-sans-tt) : des motifs venus
  //  de portes réelles (`abschlussRepository.schliessen`,
  //  `schreibRechteFehler`) arrivaient BRUTS dans cette div, en allemand,
  //  langue active fr — alors que le catalogue connaissait déjà la phrase.
  //  La dette était de BRANCHEMENT : cinquante appelants, un seul point de
  //  rendu. `tt()` cherche la clef ENTIÈRE d'abord et rend la chaîne
  //  inchangée quand elle n'est pas au catalogue : un message déjà traduit
  //  (la plupart des appelants enveloppent déjà) reste intact, et un texte
  //  composé (« ✓ Baustelle · 3 Kasten ») n'est jamais mutilé.
  //  Un `msg` qui ne serait pas une chaîne (un nœud React) passe tel quel.
  // ============================================================
  const toast=useCallback((msg,type="ok")=>{const id=uid();
    setToasts(t=>[...t,{id,msg:toastText(msg),type}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),2600);},[]);

  // Auto-connexion via le compte Supabase (login email/mot de passe).
  // Le rôle vient du COMPTE (table profiles), jamais d'un choix à l'écran.
  // CORRECTION 3 : capture globale des erreurs (window.onerror + Promise-Ablehnungen)
  // dès le montage — alimente le cockpit « System-Health / Diagnose » (nur Admin).
  // Recharge d'abord le journal persisté (localStorage) puis attache les écouteurs.
  useEffect(()=>{ladeDiagnose();const off=installFehlerCapture();return off;},[]);

  // Multi-profils par compte (Wortlaut 18.07) : un e-mail peut porter plusieurs
  // rôles. Après la page d'accueil (login), une PAGE DE CHOIX DU PROFIL s'affiche
  // pour ces comptes ; le choix est mémorisé pour la session (pas de re-demande
  // à chaque navigation). « Profil wechseln » (Mein Konto) y revient.
  const droleList=useMemo(()=>droleListe(account),[account]);
  const droleKey=account&&account.email?("josan_drole:"+emLow(account.email)):"josan_drole";
  // Choisit un profil → entre dans l'app avec ce rôle (et le mémorise).
  const chooseDrole=(d)=>{if(!droleList.includes(d))return;
    try{sessionStorage.setItem(droleKey,d);}catch{}
    setViewAsMa(null);setSession({role:"dispo",drole:d});setScreen("dispo");};
  // Revenir à la page de choix (depuis Mein Konto) — efface le choix mémorisé.
  const zurProfilwahl=()=>{try{sessionStorage.removeItem(droleKey);}catch{}
    setViewAsMa(null);setSession(null);setScreen("profilwahl");};
  useEffect(()=>{
    if(routedRef.current||!account)return; // router UNE seule fois (sinon écrase les bascules démo)
    if(account.role==="disposition"){
    let rem=null;try{rem=sessionStorage.getItem(droleKey);}catch{}
      // Plusieurs profils + aucun choix mémorisé → page de choix du profil.
      if(droleList.length>1&&!(rem&&droleList.includes(rem))){
        setScreen("profilwahl");routedRef.current=true;return;
      }
      // 03.09.2026 — WILFRID TRANCHE (renvoi (a) de la vague 3) : LES DEUX
      // REPLIS « master » S'EN VONT. `droleListe` ne rend JAMAIS une liste
      // vide — elle rend `[KEIN_PROFIL]` quand le compte ne porte aucun
      // profil connu (roles.js l.512). Les deux `||"master"` ne pouvaient
      // donc se déclencher qu'au jour où quelqu'un changerait `droleListe` ;
      // ce jour-là, un compte au `drole` inconnu se serait ouvert sur le
      // TROUSSEAU DE L'ADMINISTRATOR. C'est exactement ce que Q06/Q41 a
      // interdit le 02.09 (`ansichtenVon`, `startAnsicht`) — la porte
      // d'entrée gardait la vieille règle. Mesure : `startAnsicht(KEIN_PROFIL)`
      // rend "konto", `ansichtenVon(KEIN_PROFIL)` rend [] — 0 vue, contre les
      // 60 du Master.
      let start=account.drole||droleList[0]||KEIN_PROFIL;
      if(rem&&droleList.includes(rem))start=rem;
      if(!droleList.includes(start))start=droleList[0]||KEIN_PROFIL;
      setSession({role:"dispo",drole:start});
      setScreen("dispo");routedRef.current=true;
    }else if(account.role==="mitarbeiter"){
      // 05.09.2026 · S26 — MÊME RÈGLE QUE L'ÉCRAN DE REPLI (`maOhneAkte`,
      // plus bas) : une seule copie du choix, dans lib/profil-laden.js.
      // `routedRef` ne se ferme QUE sur une fiche trouvée — le jour où la
      // Verwaltung rattache une fiche à ce compte, le prochain passage des
      // données pose la session sans qu'on recharge la page.
      const ziel=maStartZiel({role:account.role,mitarbeiterId:account.mitarbeiter_id,
        email:account.email,mitarbeiter:data?(data.stammdaten?.mitarbeiter||[]):null});
      if(ziel.ziel!=="ma")return; // on retrouve le nom une fois les données chargées
      setSession({role:"ma",name:ziel.name});setScreen("ma");routedRef.current=true;
    }
  },[account,data]);

  // ============================================================
  //  03.09.2026 — WILFRID TRANCHE (Q20) : UN DROIT RETIRÉ DEVIENT RETIRÉ AU
  //  PROCHAIN CHANGEMENT D'ÉCRAN DE LA PERSONNE VISÉE.
  //
  //  CE QUE CELA REMPLACE. Le banc R06/A12 (agenten-r06-das-entzogene-recht-
  //  wartet-auf-morgen.test.js) a mesuré, texte à l'appui, que la vérité
  //  fraîche ARRIVAIT DÉJÀ et était jetée : `AuthGate.jsx` relit
  //  `profiles(role, drole, droles)` à chaque changement d'objet session, et
  //  `onAuthStateChange` pose `setSession(s)` sur TOUS les événements,
  //  `TOKEN_REFRESHED` compris — soit au moins une relecture par heure (JWT
  //  Supabase 3 600 s). En face, l'effet de routage ci-dessus sort sur
  //  `if(routedRef.current||!account)return;` : le compte frais repassait, et
  //  trois mots le jetaient. `session={role:"dispo",drole:"lohn"}` restait
  //  figé pour la vie de l'onglet — avec ses 19 vues et ses deux domaines
  //  d'écriture, dont `abschluss`, la clôture du mois.
  //
  //  CE QUI EST POSÉ ICI, et rien de plus. Le routage INITIAL garde sa garde
  //  (`routedRef`) — sinon les bascules de la démo seraient écrasées. Ce
  //  second effet ne route pas : il RELIT. Quand le profil que l'onglet tient
  //  ne figure plus dans la liste fraîche du compte, il le retire tout de
  //  suite ; le repli est le profil restant, ou KEIN_PROFIL (0 vue) quand il
  //  n'en reste aucun. Lecture la plus PRUDENTE des choix laissés ouverts :
  //  on ne coupe PAS la session (personne ne perd son travail en cours) et on
  //  ne cache rien — un toast nomme le profil retiré, à l'écran, au moment où
  //  il tombe.
  //
  //  MESURE. Retirer `lohn` à un onglet ouvert : au plus tard au prochain
  //  rafraîchissement de jeton (≤ 1 h) et au plus tôt au prochain passage du
  //  compte, `drole` cesse d'être "lohn" → `ansichtenVon` retombe de 19 vues
  //  à celles du profil restant, et `go()` (ci-dessous, Dispo) refuse la vue
  //  avec son motif au prochain changement d'écran.
  // ============================================================
  const rechteToastRef=useRef("");
  useEffect(()=>{
    if(!account||account.role!=="disposition")return;
    if(!session||session.role!=="dispo")return;
    const jetzt=session.drole;
    if(!jetzt||droleList.includes(jetzt))return;
    // Le profil que l'onglet tenait n'est plus au compte : on le lâche.
    const neu=droleList[0]||KEIN_PROFIL;
    // Le choix mémorisé de l'onglet nommait le profil retiré — il partirait
    // sinon ressusciter le droit au prochain montage.
    try{if(sessionStorage.getItem(droleKey)===jetzt)sessionStorage.removeItem(droleKey);}catch{/* noop */}
    setViewAsMa(null);
    setSession({role:"dispo",drole:neu});
    if(rechteToastRef.current!==jetzt){rechteToastRef.current=jetzt;
      toast(`${DROLE_LABEL[jetzt]||jetzt} — ${tt("Deine Rolle wurde geändert. Diese Ansicht ist für dein Profil nicht mehr freigegeben.")}`,"warn");}
  },[droleList.join("|"),session&&session.drole,account&&account.id]);

  // Bloc 2 (mission 48, Wortlaut 52) : CHAQUE trace porte l'utilisateur ET son
  // rôle, quel que soit le module (Statistiker, Unterkunft, Chat…). La session
  // déclare l'acteur ici une seule fois — logEreignis le reprend partout où
  // l'appelant ne le précise pas. Déconnexion → acteur effacé.
  useEffect(()=>{
    if(!session){setVerlaufAkteur(null);return;}
    if(session.role==="ma")setVerlaufAkteur({name:session.name||"",rolle:"mitarbeiter"});
    else setVerlaufAkteur({name:dispoVorname(account?.email,dispoProfiles)||account?.email||"",
      rolle:session.drole||"dispo"});
  },[session,account,dispoProfiles]);

  // Accueil premium une fois par connexion (l'app se remonte à chaque login)
  useEffect(()=>{
    if(welcomedRef.current||!session)return;
    if(session.role==="ma"){if(!data)return;
      // n°322 : même homme, même question — `maByName` la pose pour tous.
      const m=maByName(data.stammdaten,session.name);
      setWelcome({name:vornameVon(session.name),id:m?.id||null});}
    // Wortlaut 19.07 : saluer par PRÉNOM, jamais par le rôle. Le prénom vient du
    // profil Dispo (Mein Konto) ; s'il est vide, la salutation s'affiche sans nom.
    else if(session.role==="dispo"){setWelcome({name:dispoVorname(account?.email,dispoProfiles),id:account?.email?dpAvatarId(account.email):null});}
    else return;
    welcomedRef.current=true;
  },[session,data]);

  // ============================================================
  //  03.09.2026 (soir) · K-1728 — L'ÉCHÉANCE SONNE AU BOOT, PLUS SEULEMENT
  //  QUAND QUELQU'UN OUVRE LA VERWALTUNG.
  //
  //  Mesuré (messung-k1728-ablaufmelden-nicht-am-boot) : après le boot seul,
  //  le magasin portait deux échéances actives et ZÉRO cloche `dok-ablauf:*` ;
  //  la porte du magasin, elle, sonnait dès qu'on l'appelait. Le manque était
  //  ici — `repository.js` l. 932 le disait lui-même : « le vrai déclencheur
  //  est au boot (App.jsx), qui ne m'appartient pas ».
  //  La porte est idempotente par palier (identifiant déterministe) et
  //  n'écrit RIEN dans `state:verwaltung` : l'appeler au démarrage ne fait pas
  //  d'un boot une écriture (garde n°158 tenue).
  // ============================================================
  useEffect(()=>{
    if(ablaufGemeldetRef.current||!session||!data)return;
    ablaufGemeldetRef.current=true;
    ablaufAmBootMelden(data.stammdaten).catch(e=>console.warn("[boot] Ablauf-Meldung",e));
  },[session,data]);

  // Charge la DÉMO en local (interrupteur Master/Chefin, ou ?dev en local) — aucune écriture Supabase.
  useEffect(()=>{
    if(!(demoOn||(account&&account.__devDemo))||data)return;
    const d=demoData();
    setData({weeks:d.weeks.map(w=>unpackWeek(packWeek(w))),stammdaten:normSd(d.stammdaten)});
    setWi(d.weeks.length>1?1:0);
    const S=d.demoStates||{};
    setAntraegeS(S.antraege||[]);setMsgsS(S.msgs||[]);setBrettS(S.brett||[]);setBrettAckS(S.brettack||{});
    setLnStateS(S.ln||{});setIstS(S.ist||{});setVerfS(S.verf||{});setAnwesenS(S.anwesen||{});setPsaqS(S.psaq||{});
    setQualisS(S.qualis||[]);setFuelwkS(S.fuelwk||{});setHinweiseS(S.hinweise||{});setConfS(S.conf||{});
    setRechnregS(S.rechnreg||{stand:"",rows:[]});setFinS(normFin(S.finanzen||null));
    setDispoProfilesS(S.dispoprofiles||{});setDispoMsgsS(S.dispomsgs||[]);setShowroomS(S.showroom||[]);
    // P2 : la semaine COURANTE de la démo montre les 4 états de Bestätigung
    seedeDemoBestaetigung(d.weeks[d.weeks.length>1?1:0]);
    // P3 : Kraftstoff-Anfragen (3 statuts + Beleg manquant + saldo) + Fuhrpark
    seedeDemoKraftstoff(d.weeks);
    // P4 : LN du Sakra (angefordert/eingereicht/abgelehnt) — merge dans state:ln
    // et resync React (une seule clé partagée par la vue v1 et le module).
    // + LN-Management : re-Zuordnung + Verlauf « qui a fait quoi ».
    setLnStateS(seedeDemoLnManagement(d.weeks,seedeDemoLn(d.weeks,S.ln||{})));
    seedeDemoSakraKanal(d); // P4 : canal groupe LN-Management ↔ Sakras (Wortlaut §14)
    seedeDemoChat(d); // P6 : chat par Schicht — Daniel : 2 Schicht-Gruppen (Team) + 1 Privatchat (Wortlaut §4)
    seedeDemoAnschlaege(); // P6 : Schwarzes Brett — 2 Anschläge, dont 1 gezielt (Sakras) (Wortlaut §7-P6)
    seedeDemoDateien(d.weeks); // P6 : Eingang (fichiers classés par domaine) + Baustellen-Postfach (photos du chantier)
    seedeDemoVerwaltung(); // P5 : Dokumente/Scheine (1 expiré→non planbar, 1 J-15), Schulungen, Urlaub, Kosten, PSA & Kleidung, medizinisch
    seedeDemoStatistik(); // P7 : décisions de Zuordnung (1 Vorschlag ouvert, 1 bestätigt, 1 manuell) + 1 Kosten propre (Statistiker)
    seedeDemoLohn(); // P7 : Lohn-Konfig einstellbar (Ausfall bezahlt ohne Zuschläge, Rundung, Ziel h)
    seedeDemoMaterial(); // Correction 18.07 : inventaire réel du Lager (13 articles, 2 sous seuil → radar)
    seedeDemoKoordination(); // P5 : todos (3 sources), Ziele (atteint/manqué/ouvert), Berichte → Teamleiter & GF
    seedeDemoNotation(d.stammdaten.mitarbeiter); // P5 : 1 Stellungnahme + Verursacher, notes objectives (bestätigt-Quote/Pünktlichkeit)
    seedeDemoSonstigeAntraege(d.stammdaten.mitarbeiter, d.weeks[d.weeks.length>1?1:0]); // P5 : 1 Tausch + 1 Vorschuss + Check-ins
    seedeDemoDiagnose(); // CORRECTION 3 : journal System-Health non vide (1 warning mémoire + 2 anomalies/Fehler)
    seedeDemoUnterkunft(); // n°92 : 2 Unterkünfte (Belegungen offen/zu, Zahlung, Vertrag)
    seedeDemoFahrgemeinschaft(); // n°92 : 2 Fahrten (Fahrer, Plätze, Mitfahrer, Ziel — Bloc 25)
    seedeDemoBuero(); // n°92 : Büro-Tage (2 geprüft → Nachweis n°71, 1 offen)
    seedeDemoLnKlaerung(d.weeks[0]&&d.weeks[0].tag); // n°92 : Klärung LN offen + close (Durchführung-Board)
    seedeDemoNotifications(); // n°94 : LA CLOCHE — 12 notifs Dispo (routées) + notifs MA
  },[account,data]);

  const[demoGlobal,setDemoGlobalS]=useState(false);
  useEffect(()=>{if(DEMO){setLoaded(true);return;}(async()=>{
    // Wortlaut 42 : le drapeau de la démo globale se lit AVANT tout —
    // s'il est levé, chaque clé lue ensuite vient du monde parallèle.
    try{const gf=await globalDemoStatus();setGlobalDemo(!!gf.aktiv);setDemoGlobalS(!!gf.aktiv);}catch{/* boot */}
    let idx=await planungRepository.listWeeks();
    if((!idx||!idx.length)&&typeof window!=="undefined"&&window.__SEED__){
      try{const S=window.__SEED__;
        const weeks=(S.weeks||[]).map(unpackWeek);
        if(weeks.length){
          const nd={weeks,stammdaten:normSd(S.stammdaten||demoData().stammdaten)};
          await persistAll(nd);
          if(S.hinweise){setHinweiseS(S.hinweise);sSet("state:hinweise",S.hinweise);}
          idx=weeks.map(w=>w.tag);}
      }catch(e){console.error("seed",e);}}
    // On charge TOUJOURS (même sans données) : l'app doit être accessible pour importer ensuite.
    // JAMAIS de repli sur les données de démo — hors démo, l'app ne montre QUE le vrai Excel.
    // Bloc 4 (mission 48) : « Ne charge pas toutes les années en une seule
    // fois » — la FENÊTRE récente d'abord (peinture rapide), le reste du
    // plan s'hydrate en arrière-plan par vagues, dans l'ordre de l'index.
    const fenster=wochenFenster(idx||[]);
    const weeks=[];
    // 03.09.2026 — LE DEMARRAGE LISAIT EN SERIE. Mesure en production : chaque
    // aller-retour Supabase coute 150 a 400 ms depuis ici ; la fenetre de
    // semaines puis vingt-cinq clefs d etat, lues UNE PAR UNE, faisaient a elles
    // seules 8 a 12 s — et sous le filet des 15 s (voir plus bas) la barre
    // laterale n arrivait plus en 60 s. Les lectures independantes partent
    // ensemble ; l ordre des setters ne change pas.
    weeks.push(...(await Promise.all(fenster.sofort.map((tag)=>planungRepository.readWeek(tag).catch(()=>null)))).filter(Boolean));
    const sd=await stammdatenLesen();          // n°370 : blob + `state:lohnsaetze`
    setData({weeks,stammdaten:normSd(sd)});
    const t=weekIndexForDate({weeks},today0());if(t>=0)setWi(t);
    // 03.09.2026 — UNE SEULE VAGUE au lieu de vingt-cinq allers-retours en serie
    // (mesure : voir la fenetre des semaines juste au-dessus). Les setters
    // gardent leur ordre d origine ; la porte de confirmation se branche AVANT
    // le premier rendu des totaux, comme avant.
    const [vAntraege,vHinweise,vConf,vConf2,vWa,vMsgs,vLohn,vFin,vFuelwk,vLohnAb,vAbschluss,vQualis,vRechnreg,vLn,vIst,vVerf,vBrett,vBrettAck,vPsaq,vAnwesen,vDispoProfiles,vDispoMsgs,vShowroom,vDf]=await Promise.all([
      sGet("state:antraege",[]),sGet("state:hinweise",{}),sGet("state:conf",{}),sGet("state:conf2",{}),
      sGet("state:wa",{}),sGet("state:msgs",[]),sGet("state:lohn",[]),sGet("state:finanzen",null),
      sGet("state:fuelwk",{}),sGet("state:lohnabschluss",{}),sGet("state:abschluss",{}),sGet("state:qualis",[]),
      sGet("state:rechnreg",{stand:"",rows:[]}),sGet("state:ln",{}),sGet("state:ist",{}),sGet("state:verf",{}),
      sGet("state:brett",[]),sGet("state:brettack",{}),sGet("state:psaq",{}),sGet("state:anwesen",{}),
      sGet("state:dispoprofiles",{}),sGet("state:dispomsgs",[]),sGet("state:showroom",[]),sGet("state:durchfuehrung",{}),
    ]);
    setAntraegeS(vAntraege);
    setHinweiseS(vHinweise);
    {const c1=confGeladen(vConf),c2=conf2Geladen(vConf2);
      // Porte de confirmation (cahier §2) : sans elle branchée, une Schicht
      // non confirmée compterait comme avant — la brancher AVANT le premier
      // rendu des totaux.
      setBestaetigungsTor({conf:c1,conf2:c2});}
    waGeladen(vWa);
    setMsgsS(vMsgs);
    setLohnS(vLohn);
    setFinS(normFin(vFin));
    setFuelwkS(vFuelwk);
    setLohnAbS(vLohnAb);
    setAbschlussS(vAbschluss);
    setQualisS(vQualis);
    setRechnregS(vRechnreg);
    setLnStateS(vLn);
    setIstS(vIst);
    setVerfS(vVerf);
    setBrettS(vBrett);
    setBrettAckS(vBrettAck);
    // P6 : migration unique de l'ancien Schwarzes Brett → Anschläge (idempotent).
    try{await anschlaegeRepository.migriereVomLegacy();}catch(e){console.warn("[anschlaege] Migration",e);}
    setPsaqS(vPsaq);
    setAnwesenS(vAnwesen);
    setDispoProfilesS(vDispoProfiles);
    setDispoMsgsS(vDispoMsgs);
    setShowroomS(vShowroom);
    dfGeladen(vDf); // constat post-Schicht → Lohn/Statistik · n°345 : rattrapage des clés
    // n°233 : la case « Ausfall (bezahlt): Zuschläge einrechnen » vit dans son
    // sidecar, et le module Lohn ne se monte qu'en visitant son écran. Sans ce
    // chargement au démarrage, le Nachweis, le DATEV et le bandeau de coût du
    // plan calculaient sur la valeur par défaut (sans majoration) pendant que
    // la ligne de paie, elle, appliquait la case. On l'applique ici, à la
    // source — comme le constat de Durchführung juste au-dessus.
    setAusfallBezahltZuschlaege((await sGet(LOHN_KONFIG_KEY,{}))?.ausfallBezahltZuschlaege);
    const u=await sGet("app:ui",{theme:"hell",fs:"normal"});setUiS(u);applyUi(u);
    setLoaded(true);
    // Hydratation PROGRESSIVE des semaines hors fenêtre (archives lointaines,
    // futur lointain) : par vagues, sans bloquer l'écran. La fusion garde la
    // version DÉJÀ en mémoire quand elle existe (édition/temps réel gagnent),
    // et la semaine affichée se ré-ancre par TAG — l'écran ne saute pas quand
    // l'historique arrive devant elle dans l'ordre de l'index.
    if(fenster.spaeter.length){(async()=>{
      for(const welle of inBloecken(fenster.spaeter,20)){
        const geladen=(await Promise.all(welle.map(t=>planungRepository.readWeek(t).catch(()=>null)))).filter(Boolean);
        if(!geladen.length)continue;
        let vorher=null,nachher=null;
        setData(d=>{if(!d)return d;
          vorher=d.weeks;nachher=ordneNachIndex(idx||[],[...d.weeks,...geladen]);
          return{...d,weeks:nachher};});
        if(vorher&&nachher)setWi(i=>{const t=(vorher[i]||{}).tag;
          const j=nachher.findIndex(w=>w.tag===t);
          return j>=0?j:Math.max(0,Math.min(i,nachher.length-1));});
      }
    })();}
    })();},[]);

  useEffect(()=>{if(!istTeamModus()||DEMO)return;   // pas de sync temps réel en mode démo (sinon écrase les données de démonstration)
    let rtTimer=null;
    const refresh=async(change={})=>{
      const key=change&&change.key||"";const tout=!key;
      // Les semaines font partie du même graphe de données que Material/QR :
      // une modification distante du planning doit donc remplacer la copie
      // React locale, pas seulement invalider un badge.
      // ROLLBACK 24.07 : le garde-fou anti-echo pose plus tot est RETIRE — il
      // etait la seule modification touchant la SYNCHRONISATION elle-meme, et
      // Wilfrid signale que plus rien ne se synchronise. On revient au
      // comportement exact d'avant : toute notification de changement relit les
      // semaines. (Le correctif de saisie sera repose autrement, apres
      // diagnostic — voir plus bas : la protection PENDANT la frappe reste,
      // elle, assuree par le champ non controle.)
      // Bloc 4 : un changement d'UNE semaine ne recharge plus TOUT le plan —
      // seule la semaine touchée est relue et remplacée en place (même
      // comportement de synchro pour elle, réseau divisé par le nombre de
      // semaines). L'index et le filet 15 s gardent la relecture complète.
      // GARDE ANTI-ÉCHO (06.08, bug réel : « la saisie s'efface seule ») —
      // une clé que CE client vient d'écrire, ou une semaine dont la frappe
      // est encore dans la file (saveT), ne se recharge PAS : l'écho du
      // serveur arrivait PENDANT la frappe et écrasait les caractères
      // suivants. Un vrai changement distant est rattrapé au tick suivant.
      const inTipparbeit=(tag)=>saveT.current[tag]!=null||kuerzlichGeschrieben("plan:week:"+tag);
      if(key.startsWith("plan:week:")&&!tout){
        const tag=key.slice("plan:week:".length);
        if(!inTipparbeit(tag)){
          // n°283, balayage de famille — MÊME FORME, MÊME FICHIER : la garde
          // de frappe était elle aussi jugée AVANT l'aller-retour. C'est le
          // bug du 06.08 (« la saisie s'efface seule ») gardé à l'entrée
          // seulement : une semaine lue avant la frappe revenait après elle.
          const losAm=Date.now();
          const w=await planungRepository.readWeek(tag);
          // Périmée : on ne l'applique pas — mais le reste du cycle continue,
          // les autres clés n'ont rien à voir avec cette semaine-là.
          if(!inTipparbeit(tag)&&antwortAnwenden("plan:week:"+tag,losAm)){
            setData(d=>{if(!d)return d;
              const i=d.weeks.findIndex(x=>x.tag===tag);
              if(!w)return i<0?d:{...d,weeks:d.weeks.filter(x=>x.tag!==tag)};
              if(i>=0){const weeks=d.weeks.slice();weeks[i]=w;return{...d,weeks};}
              const weeks=[...d.weeks,w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));
              return{...d,weeks};});
          }
        }
      }else if(tout||key==="plan:index"){
        const idx=await planungRepository.listWeeks();const weeks=[];
        for(const tag of idx||[]){const w=await planungRepository.readWeek(tag);if(w)weeks.push(w);}
        setData(d=>{if(!d)return d;
          // les semaines en cours de frappe gardent leur version LOCALE
          const misch=weeks.map(w=>inTipparbeit(w.tag)?(d.weeks.find(x=>x.tag===w.tag)||w):w);
          for(const lokal of d.weeks)if(inTipparbeit(lokal.tag)&&!misch.some(x=>x.tag===lokal.tag))misch.push(lokal);
          return{...d,weeks:misch};});
        setWi(i=>Math.max(0,Math.min(i,Math.max(0,weeks.length-1))));
      }
      // n°283 : la garde se juge DEUX fois — avant de partir, et sur la
      // réponse. Sans le second contrôle, une lecture partie avant la saisie
      // revenait après elle et remettait l'état d'AVANT à l'écran : la recette
      // qu'on venait d'enregistrer disparaissait, sans un mot, alors que le
      // serveur l'avait acceptée. `antwortAnwenden` compare à l'instant où
      // CETTE lecture a commencé — une fenêtre en millisecondes ne peut pas
      // répondre à cette question-là.
      const lade=async(k,setter,fb,transform=x=>x)=>{
        if(!(tout||key===k)||kuerzlichGeschrieben(k))return;
        const losAm=Date.now();
        const wert=await sGet(k,fb);
        if(!antwortAnwenden(k,losAm))return;
        setter(transform(wert));};
      await Promise.all([
        // n°370 — DEUX clés, et chacune doit rafraîchir la MÊME vue. Le blob
        // qui revient du temps réel n'a plus de taux : le re-fusionner avec
        // les derniers connus, sinon les Stundenlöhne se videraient à l'écran
        // au premier écho d'une modification de Mitarbeiter.
        lade("app:stammdaten",sd=>setData(d=>d?{...d,stammdaten:normSd(verschmelzen(sd,gemerkteLohnsaetze()))}:d),null),
        lade(LOHNSAETZE_KEY,ls=>{lohnsaetzeMerken(ls);
          setData(d=>d?{...d,stammdaten:normSd(verschmelzen(d.stammdaten,ls))}:d);},null),
        lade("state:antraege",setAntraegeS,[]),lade("state:hinweise",setHinweiseS,{}),
        (async()=>{if(tout||key==="app:demoglobal"){
          try{const gf=await globalDemoStatus();
            setGlobalDemo(!!gf.aktiv);setDemoGlobalS(!!gf.aktiv);}catch{/* réseau */}}})(),
        lade("state:conf",confGeladen,{}),lade("state:wa",waGeladen,{}),
        // La porte de confirmation relit ses deux cartes à chaque cycle —
        // une confirmation donnée sur un autre appareil doit compter ICI.
        (async()=>{if(tout||key==="state:conf"||key==="state:conf2"){
          const[c1r,c2r]=await Promise.all([sGet("state:conf",{}),sGet("state:conf2",{})]);
          const c1=schluesselKarteNormalisieren(c1r),c2=conf2Geladen(c2r);
          setBestaetigungsTor({conf:c1,conf2:c2});}})(),
        lade("state:msgs",setMsgsS,[]),lade("state:lohn",setLohnS,[]),
        lade("state:finanzen",setFinS,null,normFin),lade("state:fuelwk",setFuelwkS,{}),
        lade("state:lohnabschluss",setLohnAbS,{}),lade("state:abschluss",setAbschlussS,{}),
        lade("state:qualis",setQualisS,[]),lade("state:rechnreg",setRechnregS,{stand:"",rows:[]}),
        lade("state:ln",setLnStateS,{}),lade("state:ist",setIstS,{}),
        lade("state:verf",setVerfS,{}),lade("state:brett",setBrettS,[]),
        lade("state:brettack",setBrettAckS,{}),lade("state:psaq",setPsaqS,{}),
        lade("state:anwesen",setAnwesenS,{}),lade("state:dispoprofiles",setDispoProfilesS,{}),
        lade("state:dispomsgs",setDispoMsgsS,[]),lade("state:showroom",setShowroomS,[]),
        // Le constat de Durchführung change la PAIE : il doit être relu comme
        // le reste, sinon un « nicht durchgeführt » saisi ailleurs resterait
        // invisible dans les calculs de ce navigateur.
        lade("state:durchfuehrung",dfGeladen,{}),
        lade("app:ui",setUiS,{theme:"hell",fs:"normal",lang:"de"},x=>{applyUi(x);return x;}),
      ]);
      // Tous les repositories (Material, Fuhrpark, Kraftstoff, Verwaltung,
      // notifications, statistiques…) recalculent leurs projections à partir
      // de leur source unique après chaque changement partagé.
      queryClient.invalidateQueries();
    };
    const planifie=(change)=>{clearTimeout(rtTimer);rtTimer=setTimeout(()=>refresh(change),180);};
    // 03.09.2026 — LE FILET DE SECURITE RECHARGEAIT TOUT LE MAGASIN TOUTES LES
    // QUINZE SECONDES, dans chaque onglet ouvert, visible ou non : mesure en
    // production, 6 relectures completes du plan et 261 requetes en 60 s pour
    // UN navigateur — et un tiers du quota de sortie du mois. Le temps reel
    // (storage.subscribe, juste dessous) porte les changements a l instant ;
    // le filet ne rattrape que ce qu il aurait manque. Deux minutes, et rien
    // tant que l onglet est cache : il relira tout en revenant au premier plan.
    const t=setInterval(()=>{if(typeof document!=="undefined"&&document.hidden)return;refresh({});},120000);
    const sichtbar=()=>{if(typeof document!=="undefined"&&!document.hidden)planifie({});};
    if(typeof document!=="undefined")document.addEventListener("visibilitychange",sichtbar);
    const unsub=(window.storage&&window.storage.subscribe)?window.storage.subscribe(planifie):null; // temps réel instantané
    return()=>{clearInterval(t);clearTimeout(rtTimer);if(unsub)unsub();if(typeof document!=="undefined")document.removeEventListener("visibilitychange",sichtbar);};},[]);

  // ------------------------------------------------------------
  //  MIROIR d'un état React vers le magasin partagé.
  //
  //  Depuis le compare-and-swap (06.08), une écriture peut être REFUSÉE parce
  //  qu'un autre navigateur a écrit entre-temps. Ces setters-ci ne se rejouent
  //  PAS comme une méthode de repository : leur valeur est déjà calculée à
  //  partir de l'état React — c'est-à-dire précisément l'état qui a vieilli.
  //  La réécrire par-dessus l'autre, ce serait refaire l'écrasement silencieux
  //  qu'on vient de supprimer, juste dans l'autre sens.
  //
  //  Alors on ne tranche pas à la place des gens : on le DIT, et on rapatrie la
  //  version fraîche. L'utilisateur refait son geste sur des données à jour.
  //  Une seconde de gêne vaut mieux qu'une modification disparue sans un mot.
  // ============================================================
  //  13.08 · DÉFAUT n°119 — L'EFFET PARTAIT AVANT QUE LA DÉCISION SOIT
  //  ACQUISE (S-144).
  //
  //  Mesuré à l'écran, deux écrivains sur `state:antraege` : la Verwaltung
  //  refuse un congé (version 17 → 18), l'Einsatzleitung l'accorde sur sa
  //  version devenue périmée. Le compare-and-swap fait son travail —
  //  l'écriture EST refusée, le magasin garde `abgelehnt`. Mais l'écran, lui,
  //  a dit trois choses en même temps :
  //
  //      « Antrag genehmigt »
  //      « Ein anderes Gerät hat gerade gespeichert — deine Ansicht wird
  //        aktualisiert. »
  //      « 🏖 2 Urlaubstag(e) vom Konto abgezogen »
  //
  //  Le message de succès annonçait ce qui n'avait pas eu lieu, et surtout
  //  **le décompte est parti quand même** : deux jours retirés du compte d'un
  //  Mitarbeiter pour un congé REFUSÉ. Le compte vit sur une autre clé, avec
  //  son propre verrou — son écriture, elle, a réussi.
  //
  //  L'écran se rattrapait au filet de 15 s (l'Antrag repassait sous
  //  ABGELEHNT). Les jours de congé, non. **Ce que le rattrapage ne répare
  //  pas, il ne faut pas le déclencher.**
  //
  //  `spiegelSchreiben` RETOURNE désormais si l'écriture a tenu. Les appelants
  //  qui déclenchent quelque chose derrière peuvent — et doivent — attendre.
  // ============================================================
  const spiegelSchreiben=useCallback((key,v)=>
    Promise.resolve(sSet(key,v)).then(()=>true).catch(e=>{
      if(!istKollision(e)){console.warn("[storage]",key,e);return false;}
      toast(tt("Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert."),"err");
      queryClient.invalidateQueries();
      return false;
    }),[toast]);
  // Urlaub/Krank vivent dans state:antraege, qui n'a pas de repository : ce
  // setter est leur SEUL écrivain. Sans invalidation ciblée ici, les écrans qui
  // les lisent (Lohn → « antraege », Verwaltung) attendaient le balayage global
  // des 15 s. Le n°39 veut l'effet immédiat, et le n°96 veut que Verwaltung et
  // Lohn voient la décision — pas quinze secondes plus tard.
  // n°119 : rend le VERDICT de l'écriture. L'affichage reste optimiste (c'est
  // ce qui donne une app vive), mais tout ce qui a des conséquences —
  // décompte de congés, notification, message de succès — attend de savoir.
  const setAntraege=(v)=>{setAntraegeS(v);
    const ok=spiegelSchreiben("state:antraege",v);
    queryClient.invalidateQueries({queryKey:["antraege"]});return ok;};
  const setHinweise=(v)=>{setHinweiseS(v);spiegelSchreiben("state:hinweise",v);};
  const setConf=(v)=>{setConfS(v);spiegelSchreiben("state:conf",v);
    setBestaetigungsTor({conf:v}); // la porte voit la projection v1 fraîche
    queryClient.invalidateQueries({queryKey:["bestaetigung"]});}; // P2 : tri-état à jour (Wochenboard/MA)
  const setWaState=(v)=>{setWaStateS(v);spiegelSchreiben("state:wa",v);};
  const setMsgs=(v)=>{setMsgsS(v);spiegelSchreiben("state:msgs",v);};
  const setLohn=(v)=>{setLohnS(v);spiegelSchreiben("state:lohn",v);};
  // n°278 : depuis que le Baustellen-Postfach lit les recettes saisies à la
  // main, une écriture ici doit l'atteindre TOUT DE SUITE — le balayage global
  // des 15 s est un filet, pas le mécanisme (n°39, banc invalidation-clefs).
  const setFin=(v)=>{setFinS(v);spiegelSchreiben("state:finanzen",v);
    queryClient.invalidateQueries({queryKey:["fin"]});};
  const setFuelwk=(v)=>{setFuelwkS(v);spiegelSchreiben("state:fuelwk",v);};
  const setLohnAb=(v)=>{setLohnAbS(v);spiegelSchreiben("state:lohnabschluss",v);};
  const setAbschluss=(v)=>{setAbschlussS(v);spiegelSchreiben("state:abschluss",v);};
  const setQualis=(v)=>{setQualisS(v);spiegelSchreiben("state:qualis",v);};
  const setRechnreg=(v)=>{setRechnregS(v);spiegelSchreiben("state:rechnreg",v);};
  const setLnState=(v)=>{setLnStateS(v);spiegelSchreiben("state:ln",v);};
  const setIst=(v)=>{setIstS(v);spiegelSchreiben("state:ist",v);};
  const setVerf=(v)=>{setVerfS(v);spiegelSchreiben("state:verf",v);};
  const setBrett=(v)=>{setBrettS(v);spiegelSchreiben("state:brett",v);};
  const setBrettAck=(v)=>{setBrettAckS(v);spiegelSchreiben("state:brettack",v);};
  const setPsaq=(v)=>{setPsaqS(v);spiegelSchreiben("state:psaq",v);};
  const setAnwesen=(v)=>{setAnwesenS(v);spiegelSchreiben("state:anwesen",v);};
  // ============================================================
  //  03.09.2026 (17 h) — R16 · A14, GARDE DU n°307 : « ZÉRO RÉ-ÉCRITURE AU
  //  REPOS, MESURABLE AU RÉSEAU ».
  //
  //  Le n°307 avait coupé la BOUCLE (l'auto-inscription se rejouait sans fin
  //  entre deux sessions du même accès : la règle vit dans
  //  `roles.js#dispoEintragFaellig`, la mémoire de la session dans
  //  `dpEintragRef`). Il restait l'écriture À VIDE : ce setter-ci partait vers
  //  le magasin partagé À CHAQUE appel, même quand la valeur était identique
  //  au contenu déjà en place. « Mein Konto → Speichern » sans avoir rien
  //  changé faisait monter la version de `state:dispoprofiles` d'un cran, ce
  //  qui réveille le temps réel de TOUS les onglets ouverts (storage.subscribe
  //  → `refresh` → `invalidateQueries`) pour un octet inchangé — et, sur un
  //  compare-and-swap, expose les autres à une collision gratuite.
  //
  //  On compare le CONTENU, pas la référence : `setDispoProfiles` reçoit
  //  toujours un objet neuf (`{...(dispoProfiles||{}), [clé]: …}`), donc une
  //  égalité par identité ne verrait jamais rien. L'état React est posé quand
  //  même — il est déjà égal, React ne re-rendra pas —, seule l'écriture
  //  RÉSEAU est coupée. `stableJson` trie les clés : deux objets identiques
  //  écrits dans un ordre différent ne sont pas un changement.
  // ============================================================
  const setDispoProfiles=(v)=>{setDispoProfilesS(v);
    if(stableJson(v)===stableJson(dispoProfiles))return false;
    return spiegelSchreiben("state:dispoprofiles",v);};
  const setDispoMsgs=(v)=>{setDispoMsgsS(v);spiegelSchreiben("state:dispomsgs",v);};
  const setShowroom=(v)=>{setShowroomS(v);spiegelSchreiben("state:showroom",v);};
  const setUi=(v)=>{setUiS(v);applyUi(v);spiegelSchreiben("app:ui",v);};
  // Persistance des semaines : UN SEUL point de passage — le repository planung
  // (PLAN-V2 §4.1 palier 2). Flag 'kv' (défaut) = délégation pure vers sSet
  // ("plan:week:"+tag, packWeek) : comportement strictement identique.
  // ============================================================
  //  05.09.2026 · S97 — « LE SEMIS NE SURVIT PAS AU F5, ET PERSONNE NE DIT
  //  POURQUOI ». Mesuré à l'écran : une Baustelle posée dans le Wochenplan
  //  disparaissait au rechargement, sans un mot.
  //
  //  DEUX DÉFAUTS, DANS CETTE SEULE FONCTION.
  //
  //  ① ELLE ABANDONNAIT AU PREMIER REFUS. Le `for … await` s'arrêtait net :
  //  une collision sur une semaine ANCIENNE (ou sur `plan:index`, la clef la
  //  plus disputée de la maison — chaque session qui ajoute une semaine la
  //  réécrit en entier) emportait tout ce qui venait après, c'est-à-dire la
  //  semaine NEUVE, celle qu'on était précisément en train de créer, et les
  //  Stammdaten. Le refus d'une écriture qui n'intéresse personne faisait
  //  échouer celle qui compte.
  //
  //  ② SON ÉCHEC ÉTAIT MUET AUX DEUX ENDROITS QUI L'APPELLENT SANS `await`
  //  (`addWeek`, `copyWeek`). La promesse rejetée partait à la poubelle : la
  //  semaine s'affichait, on y planifiait une soirée entière, et le F5
  //  révélait qu'elle n'avait jamais existé. C'est mot pour mot le défaut que
  //  §14.3 a corrigé quatre lignes plus bas pour `saveWeekDebounced` — « le
  //  planificateur repartait avec une semaine qu'il croyait sauvée » — et
  //  qui vivait encore ici.
  //
  //  LA RÈGLE : CHAQUE PIÈCE TENTE SA CHANCE, ET CE QUI N'EST PAS PARTI SE
  //  NOMME. On continue la boucle, on ramasse les refus, et on lève à la fin
  //  une erreur qui DIT LESQUELS. Les cinq appelants qui font déjà `await`
  //  voient toujours une erreur — leur contrat ne change pas ; les deux
  //  autres reçoivent enfin de quoi parler.
  // ============================================================
  const persistAll=async(d)=>{
    const fehler=[];
    try{await planungRepository.writeIndex(d.weeks.map(w=>w.tag));}
    catch(e){fehler.push({was:tt("Wochen-Übersicht"),e});}
    for(const w of d.weeks){
      try{await planungRepository.writeWeek(w.tag,w);}
      catch(e){fehler.push({was:`${tt("Wochenplan")} ${w.tag}`,e});}
    }
    // n°370 : la paie part dans `state:lohnsaetze`, le blob part sans elle.
    try{await stammdatenSchreiben(d.stammdaten,{schreiben:sSet,drole:session?.drole});}
    catch(e){fehler.push({was:tt("Stammdaten"),e});}
    if(!fehler.length)return;
    const err=new Error(`${tt("Nicht gespeichert")}: ${fehler.map(f=>f.was).join(" · ")} — `
      +schreibFehlerSatz(fehler[0].e,tt(schreibFehlerText(fehler[0].e))));
    err.teile=fehler;
    throw err;};
  // La saisie est protegee de deux facons (correctif 24.07) : l'entree est
  // RETIREE de la file une fois ecrite, ce qui permet a `refresh` de savoir
  // s'il reste des frappes non sauvegardees.
  // §14.3 : l'écriture était en « fire-and-forget ». Après les dix reprises
  // du compare-and-swap, un échec ne disait RIEN : la modification restait
  // à l'écran et n'était pas enregistrée. Le planificateur repartait avec
  // une semaine qu'il croyait sauvée. Désormais il l'apprend, en clair.
  const saveWeekDebounced=(w)=>{clearTimeout(saveT.current[w.tag]);
    saveT.current[w.tag]=setTimeout(()=>{delete saveT.current[w.tag];
      planungRepository.writeWeek(w.tag,w)
        .catch(e=>{console.warn("[plan] Woche nicht gespeichert",e);
          // S97 (05.09.2026) : la phrase de la maison, PUIS l'état du serveur
          // quand on a pu le lire (heure et valeur). `schreibFehlerText` n'est
          // pas touchée — deux bancs l'épinglent mot pour mot.
          toast(schreibFehlerSatz(e,tt(schreibFehlerText(e))),"err");});},400);};

  const updateWeek=useCallback((i,mut)=>{setData(d=>{const weeks=d.weeks.slice();
    const w=JSON.parse(JSON.stringify(weeks[i]));mut(w);weeks[i]=w;saveWeekDebounced(w);
    return{...d,weeks};});},[]);
  // n°370 — l'écran garde l'objet COMPLET (les 109 lecteurs de `sd.loehne`
  // ne changent pas) ; c'est la porte du magasin qui sépare les deux clés.
  // Un échec de la clé de paie remonte ici : le blob n'est alors pas écrit
  // du tout, et la personne l'apprend au lieu de perdre un taux en silence.
  const setStammdaten=(sd)=>{setData(d=>({...d,stammdaten:sd}));
    stammdatenSchreiben(sd,{schreiben:spiegelSchreiben,drole:session?.drole})
      .catch(e=>{console.warn("[stammdaten]",e);toast(tt(schreibFehlerText(e)),"err");});};
  // ============================================================
  //  13.08 · DÉFAUT n°131 — « ELLE EXISTE DÉJÀ », ET C'ÉTAIT FAUX.
  //
  //  TEST 9 (planification longue durée) demande d'aller jusqu'à cent ans.
  //  À +50 ans tout passe : `10.08-16.08.76` s'ajoute proprement. À +100 ans,
  //  rien ne se crée et l'écran répond « Woche existiert schon ».
  //
  //  C'est faux, et c'est ce qui compte : le tag d'une semaine porte l'année
  //  sur DEUX chiffres (`dateTagLabel` → `slice(2)`). Une semaine de 2126
  //  produit exactement le tag d'une semaine de 2026 — et ce tag est la CLÉ
  //  du magasin (`plan:week:<tag>`). L'app ne voyait pas une année lointaine :
  //  elle voyait la semaine de 2026, déjà là.
  //
  //  Le risque n'est pas de planifier en 2126 — personne ne le fera. C'est
  //  qu'une faute de frappe sur l'année (2126 pour 2026) mène silencieusement
  //  sur une AUTRE semaine, celle-là bien réelle et pleine de monde.
  //
  //  On ne change pas le format : ce tag est l'identité de toutes les semaines
  //  déjà stockées, et une migration pour un cas centenaire coûterait plus
  //  qu'elle ne protège. On REFUSE ce qu'on ne sait pas représenter, et on dit
  //  pourquoi — « un refus exige son motif », et le motif doit être vrai.
  // ============================================================
  const JAHR_MIN=2000,JAHR_MAX=2099;   // ce que deux chiffres désignent sans ambiguïté
  const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);
    if(isNaN(m))return "ungueltig";
    const j=m.getFullYear();
    if(j<JAHR_MIN||j>JAHR_MAX)return "jahr";
    const w={tag:weekTagFor(m),monday:m.toISOString(),blocks:[]};
    let created=false;
    setData(d=>{if((d?.weeks||[]).some(x=>x.tag===w.tag))return d;
      created=true;
      const weeks=[...(d?.weeks||[]),w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));
      // n°105 : JAMAIS de Stammdaten de démo dans un monde réel — un monde
      // vierge démarre vide (les Mitarbeiter s'ajoutent dans Stammdaten).
      // S97 (05.09.2026) : la semaine neuve s'affiche AVANT d'être écrite —
      // c'est voulu. Ce qui ne l'était pas : que son écriture puisse échouer
      // sans un mot. Elle le dit maintenant, et elle nomme ce qui n'est pas
      // parti (`persistAll` ci-dessus).
      const nd={weeks,stammdaten:d?.stammdaten||normSd({mitarbeiter:[]})};
      persistAll(nd).catch(e=>{console.warn("[plan] Woche nicht angelegt",e);
        toast((e&&e.message)||tt("Speichern fehlgeschlagen"),"err");});
      setWi(weeks.findIndex(x=>x.tag===w.tag));return nd;});
    return created?"ok":"existiert";};
  // n°105 : « ce n'est plus nécessaire d'importer le Einsatzplan — la
  // Disposition se fait directement dans l'application. » Le démarrage à
  // vide : la semaine COURANTE est créée, les Stammdaten existants (ou
  // vierges) sont repris — l'Excel reste une option, plus une condition.
  const leerStarten=async()=>{
    const m=new Date();m.setDate(m.getDate()-((m.getDay()+6)%7));m.setHours(0,0,0,0);
    const w={tag:weekTagFor(m),monday:m.toISOString(),blocks:[]};
    const sdRoh=await stammdatenLesen();        // n°370 : blob + `state:lohnsaetze`
    const nd={weeks:[w],stammdaten:normSd(sdRoh||{mitarbeiter:[]})};
    await persistAll(nd);setData(nd);setWi(0);
    toast(tt("Woche angelegt — die Planung kann direkt in der App beginnen."));
  };
  // ============================================================
  //  02.09.2026, agents — CE QUE LA COPIE DE SEMAINE NE DOIT PAS EMPORTER.
  //
  //  Q54, tranché par Wilfrid : « effacer aussi rechnr (facture du Kasten)
  //  et shareId à la copie de semaine ». Une facture encaissée UNE fois ne
  //  peut pas être rattachée à deux Kasten — `geld.js#doppelteZuordnung`
  //  excuse explicitement « un seul chantier, même sur plusieurs semaines :
  //  normal », donc elle ne crierait pas (A11). Et deux Schichten ne
  //  partagent pas un seul lien de partage.
  //
  //  Q55, tranché par Wilfrid : « copier gemeldet seulement, vider
  //  abgerechnet dans la semaine copiée ». `abgerechnet` est un fait du
  //  PASSÉ (le remplaçant saisi après coup) ; woche.js:329 pose `ab||gm`,
  //  donc le remplaçant d'un jour vécu deviendrait le planifié d'un jour à
  //  venir — et c'est ce nom-là que liraient la Bestätigung et la paie.
  //
  //  A5 : le garde-fou d'année d'`addWeek` (JAHR_MIN/JAHR_MAX) protège aussi
  //  la copie — deux portes ne peuvent pas donner deux réponses au même fait.
  //  A13 (« qui a posé, qui a retiré, QUI A COPIÉ ») : la copie entre au
  //  Verlauf ; un toast de trois secondes ne porte aucun nom d'auteur.
  // ============================================================
  //  02.09.2026 — décision de Wilfrid, les 245 : LA COPIE POSE LA QUESTION À
  //  LA PORTE, pour chaque personne reportée. C'était la PISTE OUVERTE du
  //  n°189 (« copyWeek recopie une semaine entière +7 jours sans consulter la
  //  porte UNE SEULE FOIS … Lu dans le code, JAMAIS joué ») ; elle est jouée.
  //  L'ancienne lecture — « ce n'est pas un contournement : la copie est un
  //  brouillon, l'écran repeindra les cellules en rouge » — est renversée :
  //  Wortlaut 171 et 33 valent au geste, pas seulement à l'affichage. Un nom
  //  que `darfEingeplantWerden` refuse au jour CIBLE (congé approuvé, document
  //  expiré, formation, indisponibilité) n'est pas reporté ; le POSTE reste,
  //  vide, pour que l'Einsatzleiter voie ce qui est à repourvoir, et chaque
  //  écarté est nommé avec son motif (`sperrText`, comme les six autres écrans
  //  qui écrivent une cellule) puis inscrit au Verlauf.
  //  La porte arrive du PlanEdit (`tuerFuerName`), qui seul tient le contexte
  //  mémoïsé (documents, formations, disponibilités) : une porte, un contexte,
  //  jamais une seconde règle recopiée ici (garde G1 / U0.2).
  const copyWeek=(srcI,tuerFuerNamen)=>{setData(d=>{const src=d.weeks[srcI];const m=revDate(src.monday);if(!m)return d;
    const nmon=new Date(m);nmon.setDate(m.getDate()+7);
    const jahr=nmon.getFullYear();
    if(jahr<JAHR_MIN||jahr>JAHR_MAX){toast(tt("Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern."),"warn");return d;}
    const tag=weekTagFor(nmon);
    if(d.weeks.some(x=>x.tag===tag)){toast(tt("Zielwoche existiert bereits"),"warn");return d;}
    const blocks=JSON.parse(JSON.stringify(src.blocks));
    blocks.forEach(b=>{b.rechnr="";b.days.forEach(D=>{D.status="";D.kritisch="";D.ln="";D.lo="";D.re="";D.shareId="";});
      (b.pers||[]).forEach(p=>(p.perDay||[]).forEach(pd=>{pd.abgerechnet="";pd.abMaId="";}));});
    // La porte, appelée pour chaque nom reporté, sur la DATE CIBLE (+7 jours) :
    // c'est le jour d'arrivée qui décide, jamais le jour d'origine.
    const abgewiesen=[];
    if(typeof tuerFuerNamen==="function")blocks.forEach((b,bi)=>(b.pers||[]).forEach(p=>(p.perDay||[]).forEach((pd,dd)=>{
      const nm=clean(pd&&pd.gemeldet);if(!nm)return;
      const datum=new Date(nmon);datum.setDate(nmon.getDate()+dd);
      const urteil=tuerFuerNamen(nm,datum,clean(pd.funktion))||{};
      if(urteil.erlaubt!==false)return;
      abgewiesen.push({name:nm,block:bi,tag:dd,gruende:urteil.gruende||[]});
      // Le poste reste ouvert, la personne s'en va : la copie ne doit pas
      // effacer le travail à faire, seulement le nom que la porte refuse.
      pd.gemeldet="";pd.maId="";pd.auto="";})));
    const refus=[...new Map(abgewiesen.map(a=>[a.name+"|"+(sperrText(a.gruende,tt,dateLabel)||""),a])).values()]
      .map(a=>{const gr=sperrText(a.gruende,tt,dateLabel);
        return "⛔ "+a.name+" "+tt("kann nicht eingeplant werden")+(gr?" — "+gr:"");}).join(" · ");
    const w={tag,monday:nmon.toISOString(),blocks};
    const weeks=[...d.weeks,w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));
    // S97 (05.09.2026) : « Woche kopiert → … » se disait quoi qu'il arrive,
    // y compris quand aucune des semaines n'avait atteint le serveur. Le toast
    // de succès reste (la copie EST faite à l'écran) ; l'échec d'écriture a
    // maintenant le sien, et il nomme ce qui n'est pas parti.
    const nd={...d,weeks};
    persistAll(nd).catch(e=>{console.warn("[plan] Woche nicht kopiert",e);
      toast((e&&e.message)||tt("Speichern fehlgeschlagen"),"err");});
    logEreignis({domaene:"plan",aktion:"woche_kopiert",ref:tag,vorher:src.tag,nachher:tag,
      details:{quelle:src.tag,ziel:tag,kaesten:blocks.length,
        // A13 : la trace dit AUSSI qui n'est pas venu, et pourquoi.
        abgewiesen:abgewiesen.map(a=>({name:a.name,block:a.block,tag:a.tag,gruende:a.gruende}))}}).catch(()=>{});
    setWi(weeks.findIndex(x=>x.tag===tag));
    toast("Woche kopiert → "+tag+(refus?" · "+refus:""),refus?"warn":undefined);return nd;});};

  const loadFile=(f)=>{const rd=new FileReader();
    rd.onload=async(e)=>{try{
      // Bloc 27b : xlsx + parseur chargés à la demande (hors chunk principal).
      const {leseWorkbook,parseWorkbook}=await import("../lib/excel.js");
      const wb=leseWorkbook(e.target.result);
      const p=parseWorkbook(wb);if(!p.weeks.length)throw new Error("Keine Wochenblätter gefunden");
      const oldSd=data?.stammdaten;const merged=p.stammdaten;
      if(oldSd){merged.dispoPin=oldSd.dispoPin||"2026";merged.loehne=oldSd.loehne||{};merged.psa=oldSd.psa||{};
        merged.baustellenAdr=oldSd.baustellenAdr||{};
        merged.rollen={...ROLLEN_DEF,...(oldSd.rollen||{})};
        if(oldSd.zuschlaege)merged.zuschlaege=oldSd.zuschlaege;
        merged.chefTel=oldSd.chefTel||"";merged.fuelBudget=oldSd.fuelBudget||0;merged.zielStunden=oldSd.zielStunden||40;
        // Union des Mitarbeiter : aucun perdu entre les imports (le fichier gagne, PIN existant conservé).
        const byId=new Map((oldSd.mitarbeiter||[]).map(m=>[m.id,m]));
        merged.mitarbeiter.forEach(m=>{const o=byId.get(m.id);byId.set(m.id,o?{...m,pin:o.pin||m.pin}:m);});
        merged.mitarbeiter=[...byId.values()];}
      // Journal des fichiers importés (nom + nb de semaines + date) — pour savoir quels trimestres sont déjà là.
      const fname=(f&&f.name)||"Import";
      const prevImp=(oldSd&&oldSd.imports)||[];
      merged.imports=[...prevImp.filter(x=>x.name!==fname),{name:fname,ts:new Date().toISOString(),n:p.weeks.length}];
      // Fusion des SEMAINES : on ACCUMULE les trimestres (continuité annuelle des calculs).
      // Une semaine ré-importée (même tag) est remplacée ; les autres semaines déjà chargées sont conservées.
      const impTags=new Set(p.weeks.map(w=>w.tag));
      const kept=(data?.weeks||[]).filter(w=>!impTags.has(w.tag));
      const allWeeks=[...kept,...p.weeks].sort((a,b)=>String(a.monday||"").localeCompare(String(b.monday||"")));
      const nd={weeks:allWeeks.map(u=>unpackWeek(packWeek(u))),stammdaten:normSd(merged)};
      setData(nd);const t=weekIndexForDate(nd,today0());setWi(t>=0?t:0);
      await persistAll(nd);
      toast(`Import: ${p.weeks.length} Wochen geladen · insgesamt ${nd.weeks.length} Wochen · ${merged.mitarbeiter.length} MA`);}
      catch(err){toast("Import-Fehler: "+err.message,"err");}};
    rd.readAsArrayBuffer(f);};
  const importSharePoint=async()=>{try{
    const mod=await import("../sharepoint.js");
    if(!mod.sharepointConfigured()){toast("SharePoint noch nicht konfiguriert (Client-ID in .env fehlt).","warn");return;}
    const a=await frage({titel:tt("SharePoint-Import"),gefahr:false,
      eingabe:{label:"SharePoint-Link zur Excel-Datei einfügen",pflicht:true,
        platzhalter:"https://…"},okLabel:tt("Laden")});
    if(!a.ok)return;
    const url=a.text;
    toast("SharePoint: Datei wird geladen …");
    const buf=await mod.downloadSharePointExcel(url);
    loadFile(new Blob([buf]));
  }catch(e){toast("SharePoint-Fehler: "+(e&&e.message||e),"err");}};
  const clearWeeks=async()=>{
    // Acte massif ET irréversible : le mot à saisir rend le geste volontaire.
    if(!await frage({titel:tt("Gesamte Einsatzplanung entfernen?"),
      text:tt("Alle importierten Wochen und ALLE damit verbundenen Baustellen-Daten werden entfernt."),
      details:tt("Material/QR, Rückgaben, Prüfungen, Verpflegung/Kosten, Dateien und Benachrichtigungen werden ebenfalls gelöscht.")
        +"\n"+tt("Mitarbeiter, Löhne und Einstellungen bleiben erhalten.")
        // 04.09.2026, règle (1) de Wilfrid : l'acte le plus lourd de ce fichier
        // n'avait le mot « irréversible » que dans le commentaire ci-dessus —
        // pas dans la boîte que la personne LIT. La phrase entre dans le texte.
        +"\n"+tt("Dieser Schritt ist unwiderruflich."),
      wort:tt("LÖSCHEN"),okLabel:tt("OK, löschen")}))return;
    const plan=baustellenLoeschplan(data.weeks,{alles:true});
    try{
      await baustelleSidecarsLoeschen(plan,{wer:account?.email||"Administration",grund:"Gesamte Einsatzplanung entfernt"});
      // Une semaine vide est aussi ecrite pour purger le backend tables/dual ;
      // l'index vide suffit ensuite pour le backend KV.
      await Promise.all((data.weeks||[]).map(w=>planungRepository.writeWeek(w.tag,{...w,blocks:[]})));
      const nd={weeks:[],stammdaten:{...data.stammdaten,imports:[]}};setData(nd);setWi(0);await persistAll(nd);
      setHinweise(await sGet("state:hinweise",{}));setLnState(await sGet("state:ln",{}));setFin(normFin(await sGet("state:finanzen",null)));
      toast(`✓ Einsatzplanung entfernt · ${plan.refs.length} Baustellenkasten vollständig bereinigt`);
    // 03.09.2026 (soir) · K-1691 — une collision de la cascade s'affichait
    // BRUTE (« Kollision: state:lohn »). `schreibFehlerText` est la phrase
    // humaine que le reste de l'app montre déjà (l. 1011/1022) ; le repli
    // « Löschen fehlgeschlagen » reste celui de ce geste-ci.
    }catch(e){toast(tt(e&&e.message?schreibFehlerText(e):"Löschen fehlgeschlagen"),"err");}};
  const useDemo=async()=>{const d=demoData();
    const nd={weeks:d.weeks.map(w=>unpackWeek(packWeek(w))),stammdaten:normSd(d.stammdaten)};
    setData(nd);setWi(d.weeks.length>1?1:0);await persistAll(nd);
    const S=d.demoStates||{};
    setAntraege(S.antraege||[]);setMsgs(S.msgs||[]);setBrett(S.brett||[]);setBrettAck(S.brettack||{});
    setLnState(S.ln||{});setIst(S.ist||{});setVerf(S.verf||{});setAnwesen(S.anwesen||{});setPsaq(S.psaq||{});
    setQualis(S.qualis||[]);setFuelwk(S.fuelwk||{});setHinweise(S.hinweise||{});setConf(S.conf||{});
    setRechnreg(S.rechnreg||{stand:"",rows:[]});setFin(normFin(S.finanzen||null));
    setDispoProfiles(S.dispoprofiles||{});setDispoMsgs(S.dispomsgs||[]);setShowroom(S.showroom||[]);
    seedeDemoBestaetigung(d.weeks[d.weeks.length>1?1:0]); // 4 états de Bestätigung visibles
    seedeDemoKraftstoff(d.weeks); // P3 : Anfragen Kraftstoff + Fuhrpark + saldo
    setLnState(seedeDemoLnManagement(d.weeks,seedeDemoLn(d.weeks,S.ln||{}))); // P4 : LN Sakra + LN-Management (re-Zuordnung, Verlauf)
    seedeDemoSakraKanal(d); // P4 : canal groupe LN-Management ↔ Sakras (Wortlaut §14)
    seedeDemoChat(d); // P6 : chat par Schicht — Daniel : 2 Schicht-Gruppen (Team) + 1 Privatchat (Wortlaut §4)
    seedeDemoAnschlaege(); // P6 : Schwarzes Brett — 2 Anschläge, dont 1 gezielt (Sakras) (Wortlaut §7-P6)
    seedeDemoDateien(d.weeks); // P6 : Eingang (fichiers classés par domaine) + Baustellen-Postfach (photos du chantier)
    seedeDemoVerwaltung(); // P5 : Dokumente/Scheine (1 expiré→non planbar, 1 J-15), Schulungen, Urlaub, Kosten, PSA & Kleidung, medizinisch
    seedeDemoStatistik(); // P7 : décisions de Zuordnung (1 Vorschlag ouvert, 1 bestätigt, 1 manuell) + 1 Kosten propre (Statistiker)
    seedeDemoLohn(); // P7 : Lohn-Konfig einstellbar (Ausfall bezahlt ohne Zuschläge, Rundung, Ziel h)
    seedeDemoMaterial(); // Correction 18.07 : inventaire réel du Lager (13 articles, 2 sous seuil → radar)
    seedeDemoKoordination(); // P5 : todos (3 sources), Ziele (atteint/manqué/ouvert), Berichte → Teamleiter & GF
    seedeDemoNotation(d.stammdaten.mitarbeiter); // P5 : 1 Stellungnahme + Verursacher, notes objectives (bestätigt-Quote/Pünktlichkeit)
    seedeDemoSonstigeAntraege(d.stammdaten.mitarbeiter, d.weeks[d.weeks.length>1?1:0]); // P5 : 1 Tausch + 1 Vorschuss + Check-ins
    seedeDemoDiagnose(); // CORRECTION 3 : journal System-Health non vide (1 warning mémoire + 2 anomalies/Fehler)
    seedeDemoUnterkunft(); // n°92 : 2 Unterkünfte (Belegungen offen/zu, Zahlung, Vertrag)
    seedeDemoFahrgemeinschaft(); // n°92 : 2 Fahrten (Fahrer, Plätze, Mitfahrer, Ziel — Bloc 25)
    seedeDemoBuero(); // n°92 : Büro-Tage (2 geprüft → Nachweis n°71, 1 offen)
    seedeDemoLnKlaerung(d.weeks[0]&&d.weeks[0].tag); // n°92 : Klärung LN offen + close (Durchführung-Board)
    // n°94 : sans ce seed, la cloche restait VIDE quand la démo est chargée
    // depuis un compte réel (backend kv) — le trou signalé par Wilfrid.
    seedeDemoNotifications();
    toast("Demo geladen — alle Rollen & Szenarien aktiv (Rollen-PINs 1111–7777, Master 2026)");};

  if(!loaded)return<div className="boot"><style>{css}</style>
    <div className="boot-c">
      <img className="boot-logo" src="/logo.png" alt="Josan Cockpit"/>
      <div className="boot-mark"><b>JOSAN</b><i>COCKPIT</i></div>
      <div className="boot-bar"><span/></div>
      <div className="boot-sub">{tt("wird geladen")}</div>
    </div></div>;

  // Wortlaut 42 : quand la démo globale est branchée, TOUT LE MONDE le voit.
  const demoBanner=demoGlobal?<div style={{position:"fixed",top:0,left:0,right:0,zIndex:9999,
    background:"#B45A1B",color:"#fff",textAlign:"center",fontWeight:700,fontSize:"var(--fs-md)",
    padding:"4px 8px",letterSpacing:.5}}>🧪 {tt("GLOBALE DEMO — nichts hier zählt im echten Betrieb. Der Master schaltet sie im System-Health-Cockpit ab.")}</div>:null;

  const shared={data,wi,setWi,antraege,setAntraege,hinweise,setHinweise,conf,setConf,waState,setWaState,
    msgs,setMsgs,lohn,setLohn,fin,setFin,fuelwk,setFuelwk,lohnAb,setLohnAb,abschluss,setAbschluss,
    qualis,setQualis,rechnreg,setRechnreg,lnState,setLnState,ist,setIst,verf,setVerf,
    brett,setBrett,brettAck,setBrettAck,psaq,setPsaq,anwesen,setAnwesen,ui,setUi,toast,setStammdaten,clearWeeks,importSharePoint,demoOn,setDemoMode,updateWeek};

  setActiveLang((screen==="ma"&&session?.name)
    // n°322 : la LANGUE de l'homme se perdait sur une espace — il lisait son
    // app en allemand alors que son dossier disait « ro ».
    ?((maByName(data?.stammdaten,session.name)?.sprache)||ui.lang||"de")
    :(ui.lang||"de"));

  // Connecté via un compte, mais AUCUNE donnée en base → import (Disposition) ou patienter (Mitarbeiter)
  if(account&&!data)
    return(<div className="app-bg"><style>{css}</style>{demoBanner}
      <div style={{minHeight:"100svh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,padding:24,textAlign:"center",fontFamily: "var(--jf)"}}>
        <div style={{fontWeight:900,fontSize:"var(--fs-3xl)"}}>{tt("Noch keine Daten")}</div>
        {account.role==="disposition"?<>
          {/* n°105 : la Disposition commence DANS l'app — l'Excel est une option. */}
          <div style={{color:"#7E8B9C",maxWidth:340,fontSize:"var(--fs-lg)",lineHeight:1.5}}>{tt("Die Disposition beginnt direkt in der App: Woche anlegen, Mitarbeiter erfassen, planen. Ein Excel-Import bleibt optional.")}</div>
          <button className="btn-prim" style={{maxWidth:240}} onClick={leerStarten}>➕ {tt("Direkt in der App starten")}</button>
          <button className="btn-ghost" style={{maxWidth:240}} onClick={()=>fileRef.current.click()}>{tt("Excel importieren (optional)")}</button>
        </>:<div style={{color:"#7E8B9C",maxWidth:340,fontSize:"var(--fs-lg)",lineHeight:1.5}}>{tt("Dein Plan ist noch nicht verfügbar. Bitte später erneut versuchen.")}</div>}
        {onSignOut&&<button className="linkbtn" onClick={onSignOut}>{tt("Abmelden")}</button>}
      </div>
      <input ref={fileRef} type="file" accept=".xlsx" style={{display:"none"}} onChange={(e)=>{if(e.target.files[0])loadFile(e.target.files[0]);e.target.value="";}}/>
    </div>);
  // ============================================================
  //  04.09.2026 — S26 / S28 : L'HOMME SANS FICHE NE TOURNE PLUS DANS LE VIDE.
  //
  //  Mesuré à l'écran (scénarios terrain S26 et S28, deux couloirs de profil
  //  distincts, jusqu'à 60 s d'attente) : un compte `mitarbeiter` dont le
  //  `mitarbeiter_id` ne désigne PLUS personne — la fiche a été supprimée, et
  //  le reset du 04.09 au soir en a retiré — se connecte, la session naît, et
  //  l'écran reste sur « Lädt … » POUR TOUJOURS. La cause est le routeur
  //  ci-dessus : il ne pose une session que `if(m)`. Pas de fiche, pas de
  //  session ; pas de session, le garde suivant rend le sablier — sans fin et
  //  sans un mot. Un homme doit pouvoir LIRE ce qui ne va pas et RESSORTIR.
  //  Le repli n'INVENTE aucune identité : ouvrir le plan d'un autre serait
  //  pire que le sablier. Il nomme le fait, montre l'adresse du compte, et
  //  rend la porte de sortie.
  // ============================================================
  //  05.09.2026, S26 — LA RÈGLE DESCEND D'UN ÉTAGE. Ce test vivait ici seul,
  //  dans une expression que rien ne peut lire sans DOM, et il redisait mot
  //  pour mot le `find` du routeur ci-dessus : deux copies d'un même choix,
  //  qui dérivent au premier changement. `maStartZiel` (lib/profil-laden.js)
  //  la tient désormais pour les deux surfaces, à côté de ses sœurs n°57 et
  //  n°165, et sépare les TROIS faits que « Lädt … » confondait : j'attends
  //  (`warten`), ta fiche n'est pas là (`keine_akte`), ton rôle n'est pas un
  //  métier (`rolle_unbekannt`).
  const maOhneAkte=!!account&&!session
    &&maStartZiel({role:account.role,mitarbeiterId:account.mitarbeiter_id,email:account.email,
      mitarbeiter:data?(data.stammdaten?.mitarbeiter||[]):null}).ziel==="keine_akte";
  if(maOhneAkte)
    return(<div className="app-bg"><style>{css}</style>{demoBanner}
      <div style={{minHeight:"100svh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,padding:24,textAlign:"center",fontFamily: "var(--jf)"}}>
        <div style={{fontWeight:900,fontSize:"var(--fs-3xl)"}}>{tt("Kein Mitarbeiter-Datensatz")}</div>
        <div style={{color:"#7E8B9C",maxWidth:340,fontSize:"var(--fs-lg)",lineHeight:1.5}}>{tt("Dieses Konto ist mit keinem Mitarbeiter verknüpft. Bitte wende dich an die Disposition.")}</div>
        {account.email&&<div className="hint" style={{fontSize:"var(--fs-sm)"}}>{account.email}</div>}
        {onSignOut&&<button className="linkbtn" onClick={onSignOut}>{tt("Abmelden")}</button>}
      </div></div>);
  // Auto-connexion en cours (données présentes, session en attribution).
  // Exception : la page de CHOIX DU PROFIL (multi-profils) s'affiche sans session.
  if(account&&!session&&screen!=="profilwahl")
    return(<div className="app-bg"><style>{css}</style>{demoBanner}
      <div style={{minHeight:"100svh",display:"flex",alignItems:"center",justifyContent:"center",color:"#8894A2",fontFamily: "var(--jf)"}}>{tt("Lädt …")}</div></div>);

  return(<div className={"app-bg"+(demoOn?" demoact":"")}><style>{css}</style>{demoBanner}
    {/* P8 : le bandeau hors ligne, au-dessus de tout — une file d'attente
        invisible est presque aussi mauvaise qu'une perte. */}
    <OfflineLeiste nurLesen={screen==="dispo"&&!!viewAsMa}/>
    {/* 10.08 : la boîte de la maison, montée UNE fois pour toute l'app.
        Elle remplace les fenêtres système — invisibles en WebView native,
        incapables de dire ce qu'on perd, et validées d'un geste distrait. */}
    <FrageHost/>
    {/* S88 : la version neuve s'annonce et ATTEND le mot de la personne. */}
    <NeueVersionBanner/>
    {demoOn&&<div className="demo-bar no-print">
      <span className="demo-badge">{tt("🎭 Demo")}</span>
      {/* 03.09.2026 (14 h) — LE DERNIER REPLI « master » DE App.jsx S'EN VA.
            Q (commit 2de37825, le 03.09 au matin) a tranché : le repli d'un
            profil absent est KEIN_PROFIL, jamais « master ». Ces trois lignes
            étaient restées derrière — le sélecteur de la barre Demo montrait
            « 👑 Administrator » à une session SANS drole, et le `value`
            « d:master » qu'il rendait à `applyDemoRole` reposait le trousseau
            le plus large. C'est le rejeu R06 mot pour mot (« un profil que la
            matrice ne connaît plus hérite du Master »), réparé côté lib/roles
            et oublié ici. KEIN_PROFIL n'est ni dans DROLE_LABEL ni dans
            DROLE_IC — c'est voulu : ce n'est pas un métier. On le nomme donc
            par son texte de maison (KEIN_PROFIL_TEXT) et par un jeton neutre. */}
      <DemoRolePicker
        value={session?.role==="ma"?("m:"+session.name):("d:"+(session?.drole||KEIN_PROFIL))}
        label={session?.role==="ma"?(session.name||"Mitarbeiter")
          :tt(DROLE_LABEL[session?.drole||KEIN_PROFIL]||KEIN_PROFIL_TEXT)}
        icon={session?.role==="ma"?"👤":(DROLE_IC[session?.drole||KEIN_PROFIL]||"🚫")}
        mitarbeiter={data?.stammdaten?.mitarbeiter}
        onPick={applyDemoRole}/>
      <button className="demo-exit" onClick={()=>setDemoMode(false)} title={tt("Demo-Modus beenden")}>✕</button>
    </div>}
    {welcome&&<WelcomeSplash {...welcome} onDone={()=>setWelcome(null)}/>}
    {screen==="landing"&&<Login data={data} ui={ui} setUi={setUi} onFile={()=>fileRef.current.click()} onDemo={useDemo} onSharePoint={importSharePoint}
      onDispo={(pin,role)=>{const p=String(pin||"");if(!p)return "Bitte PIN eingeben.";
        const sd=data?.stammdaten;
        if(role==="master"){
          if(p===String(sd?.dispoPin||"2026")){setSession({role:"dispo",drole:"master"});setScreen("dispo");return true;}
          return "PIN falsch.";}
        const rl=(sd?.rollen)||{};
        if(!rl[role])return "Rolle deaktiviert — PIN unter Stammdaten → ZUGRIFF hinterlegen.";
        if(p===String(rl[role])){setSession({role:"dispo",drole:role});setScreen("dispo");return true;}
        return "PIN falsch.";}}
      onMA={(name,pin)=>{const m=data?.stammdaten?.mitarbeiter.find(x=>x.name===name);
        if(!m||pin!==(m.pin||"0000"))return false;setSession({role:"ma",name});setScreen("ma");return true;}}/>}
    {screen==="dispo"&&viewAsMa&&data&&<MA {...shared} name={viewAsMa} viewAs
      onHome={()=>setViewAsMa(null)}/>}
    {screen==="profilwahl"&&<ProfilWahl account={account} droleList={droleList} onPick={chooseDrole}
      onHome={()=>{if(onSignOut)onSignOut();else{setScreen("landing");setSession(null);}}}/>}
    {/* 03.09.2026 — WILFRID TRANCHE (renvoi (a), même famille que l.~470) :
        le TROISIÈME repli « master » de la porte d'entrée. Sans session, cet
        écran servait le trousseau de l'Administrator ; il sert désormais
        KEIN_PROFIL — 0 vue, l'écran « Mein Konto » et KEIN_PROFIL_TEXT. */}
    {screen==="dispo"&&!viewAsMa&&data&&<Dispo {...shared} drole={session?.drole||KEIN_PROFIL} account={account}
      droleList={droleList} onProfilwahl={droleList.length>1?zurProfilwahl:null}
      dispoProfiles={dispoProfiles} setDispoProfiles={setDispoProfiles} dpEintragRef={dpEintragRef}
      dispoMsgs={dispoMsgs} setDispoMsgs={setDispoMsgs} showroom={showroom} setShowroom={setShowroom}
      updateWeek={updateWeek} addWeek={addWeek} copyWeek={copyWeek}
      onExport={async()=>{const {exportWorkbook}=await import("../lib/excel.js");exportWorkbook(data);toast(tt("Excel exportiert"));}} onImport={()=>fileRef.current.click()}
      onViewAsMa={setViewAsMa}
      onHome={()=>{if(onSignOut)onSignOut();else{setScreen("landing");setSession(null);}}}/>}
    {screen==="ma"&&data&&<MA {...shared} name={session.name}
      onHome={()=>{if(onSignOut)onSignOut();else{setScreen("landing");setSession(null);}}}/>}
    <input ref={fileRef} type="file" accept=".xlsx" style={{display:"none"}}
      onChange={(e)=>{if(e.target.files[0])loadFile(e.target.files[0]);e.target.value="";}}/>
    <div className="toasts">{toasts.map(t=><div key={t.id} className={"toast "+t.type}>{t.msg}</div>)}</div>
    {/* n°117 : `OfflineBanner` était ICI, et disait le CONTRAIRE de la
        `OfflineLeiste` montée 45 lignes plus haut. Voir le composant en bas
        du fichier — il ne se monte plus nulle part. */}
  </div>);
}

// ============================================================
//  13.08 · DÉFAUT n°117 — DEUX BANDEAUX HORS LIGNE, DEUX PROMESSES OPPOSÉES.
//
//  Ici vivait `OfflineBanner`. Mesuré en production pendant S-141, réseau
//  coupé : les DEUX bandeaux s'affichaient EN MÊME TEMPS, sur le même écran.
//
//      .off-leiste      « Kein Netz — Deine Eingaben werden gespeichert
//                         und später gesendet. »
//      .offline-banner  « Offline — letzter bekannter Stand. Änderungen
//                         erst wieder mit Internet speichern. »
//
//  L'un promet que la saisie part plus tard ; l'autre annonce qu'elle ne
//  sera pas enregistrée. Un Mitarbeiter dans un tunnel lit les deux et ne
//  sait pas s'il doit refaire sa saisie — le doute exact que la file P8
//  avait été construite pour supprimer.
//
//  C'est `OfflineLeiste` qui dit vrai : `sSet` met bien l'écriture en attente
//  (`ausstandMerken`) et elle repart au retour du réseau. Le bandeau supprimé
//  ici décrivait un état antérieur à la file — son propre commentaire disait
//  d'ailleurs « les écritures attendront le retour », l'inverse de son texte.
//  Un composant dont le commentaire contredit l'affichage a menti deux fois.
//
//  `OfflineLeiste` le remplace en tout point : elle dit la coupure, COMPTE ce
//  qui attend, et offre de forcer l'envoi. Elle ne paraît qu'en mode team —
//  et c'est juste : en mode local, une écriture ne dépend d'aucun réseau,
//  donc il n'y a rien à annoncer.
// ============================================================

// ================================================================
// LOGIN
// ================================================================
function Login({data,onFile,onDemo,onDispo,onMA,ui,setUi,onSharePoint}){
  const[tab,setTab]=useState("ma");const[sel,setSel]=useState("");const[pin,setPin]=useState("");
  const[dpin,setDpin]=useState("");const[dsel,setDsel]=useState("master");const[err,setErr]=useState("");
  const names=data?data.stammdaten.mitarbeiter.map(m=>m.name):[];
  const G=data?{w:data.weeks.length,ma:data.stammdaten.mitarbeiter.length,
    s:allEinsaetze(data).length,h:fmtH(allEinsaetze(data).reduce((s,e)=>s+e.net,0))}:null;
    return(<div className="login">
    <div className="lg-brand"><div className="lg-deco"/>
      <div className="lg-brand-in">
        <div className="lg-logo"><LogoChip h={56}/></div>
        <h1>{tt("Einsatz­planung")}</h1>
        <p>{tt("Planen · Bestätigen · Erinnern · Auswerten.")}<br/>{tt("Excel bleibt verbunden — Import & Export in beide Richtungen.")}</p>
        <div className={"mode-badge "+modus()}>{modus()==="team"?tt("● Team-Modus · geteilte Daten (für alle Nutzer dieser App sichtbar)"):tt("● Lokaler Modus · Daten bleiben auf diesem Gerät")}</div>
        {G&&<div className="lg-kpis">
          <div><b>{G.w}</b><span>{tt("Wochen")}</span></div><div><b>{G.ma}</b><span>{tt("Mitarbeiter")}</span></div>
          <div><b>{G.s}</b><span>{tt("Einsätze")}</span></div><div><b>{G.h}</b><span>{tt("Netto h")}</span></div></div>}
      </div></div>
    <div className="lg-form">
      <div className="lg-card">
        {setUi&&<select className="lang-sel lg-lang no-print" value={(ui&&ui.lang)||"de"} title={tt("Sprache / Language")}
          onChange={e=>setUi({...ui,lang:e.target.value})}>
          {LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>}
        <div className="seg"><button className={tab==="ma"?"on":""} onClick={()=>{setTab("ma");setErr("");}}>{tt("Mitarbeiter")}</button>
          <button className={tab==="dispo"?"on":""} onClick={()=>{setTab("dispo");setErr("");}}>{tt("Disposition")}</button></div>
        {tab==="ma"?(<>
          <label className="lbl">{tt("Name")}</label>
          <select className="inp" value={sel} onChange={e=>{setSel(e.target.value);setErr("");}} disabled={!data}>
            <option value="">{data?tt("— wählen —"):tt("erst Daten laden")}</option>{names.map(n=><option key={n}>{n}</option>)}</select>
          <label className="lbl">PIN</label>
          <input className="inp" inputMode="numeric" value={pin} placeholder={tt("4-stellig")} type="password"
            onChange={e=>{setPin(e.target.value);setErr("");}}
            onKeyDown={e=>e.key==="Enter"&&(onMA(sel,pin)||setErr(tt("Name oder PIN falsch.")))}/>
          {err&&<div className="errbox">{err}</div>}
          <button className="btn-prim" disabled={!sel} onClick={()=>{if(!onMA(sel,pin))setErr(tt("Name oder PIN falsch."));}}>{tt("Anmelden")}</button>
          <div className="hint">{tt("PIN: letzte 4 Ziffern der Telefonnummer, sonst 0000 — änderbar im Profil oder durch die Disposition.")}</div></>)
        :(<>
          <label className="lbl">{tt("Rolle")}</label>
          <select className="inp" value={dsel} onChange={e=>{setDsel(e.target.value);setErr("");}}>
            {["master",...DROLE_ORDER].map(k=><option key={k} value={k}>{tt(DROLE_LABEL[k])}</option>)}</select>
          <label className="lbl">PIN</label>
          <input className="inp" inputMode="numeric" type="password" value={dpin}
            placeholder={dsel==="master"?"Standard: 2026":"PIN — Rolle "+DROLE_LABEL[dsel]}
            onChange={e=>{setDpin(e.target.value);setErr("");}}
            onKeyDown={e=>{if(e.key==="Enter"){const r=onDispo(dpin,dsel);if(r!==true)setErr(r||"PIN falsch.");}}}/>
          {err&&<div className="errbox">{err}</div>}
          <button className="btn-prim" onClick={()=>{const r=onDispo(dpin,dsel);if(r!==true)setErr(r||"PIN falsch.");}}>{tt("Disposition öffnen")}</button>
          <div className="hint">{tt("Zuerst Rolle wählen, dann PIN. Master-Standard: 2026. Rollen-PINs vergibt Master/Chefin unter Stammdaten → ZUGRIFF (leeres Feld = Rolle deaktiviert).")}</div></>)}
        <div className="lg-div"/>
        <div className="lg-src">
          <button className="btn-dark sm" onClick={onFile}>{I.excel}<span>{tt("Excel importieren")}</span></button>
          {onSharePoint&&<button className="btn-ghost sm" onClick={onSharePoint}>{tt("☁ SharePoint")}</button>}
          <button className="btn-ghost sm" onClick={onDemo}>{tt("Demo laden")}</button></div>
      </div>
      <div className="lg-foot">{tt("Josan-Bahnbetrieb · Einsatzplanung V15.1")}</div>
    </div></div>);
}

// ================================================================
// WEEK PICKER
// ================================================================
function WeekPicker({data,wi,setWi}){
  if(!data.weeks.length)return null;
  // 05.09.2026 · S60 — LE SÉLECTEUR DE SEMAINE N'AVAIT PAS DE NOM.
  // Mesuré à l'écran : « chevron de semaine sans texte accessible », KW38
  // jamais atteinte. Trois commandes dont le seul libellé était un guillemet
  // typographique (‹ / ›) et une liste sans étiquette : ni un lecteur d'écran
  // ni personne ne pouvait les nommer. Le geste ne change pas, il se NOMME.
  return(<div className="wp">
    <button aria-label={tt("Vorherige Woche")} title={tt("Vorherige Woche")}
      onClick={()=>setWi(Math.max(0,wi-1))} disabled={wi===0}>‹</button>
    <select aria-label={tt("Woche wählen")} title={tt("Woche wählen")}
      value={wi} onChange={e=>setWi(+e.target.value)}>
      {data.weeks.map((w,i)=><option key={w.tag} value={i}>{weekLabel(w)}</option>)}</select>
    <button aria-label={tt("Nächste Woche")} title={tt("Nächste Woche")}
      onClick={()=>setWi(Math.min(data.weeks.length-1,wi+1))} disabled={wi===data.weeks.length-1}>›</button></div>);
}
// n°60/62 (04.08, capture de Wilfrid) : le 2ᵉ champ de date ajouté à côté du
// sélecteur KW est RETIRÉ — « tu dois effacer une des dates et garder une
// date ». UNE seule navigation : les flèches + le sélecteur KW. Le futur
// sans fin vit dans la Wochen-Übersicht (colonnes ＋ KW cliquables).

// ================================================================
// DISPO — Sidebar mit Gruppen
// ================================================================
const NAVG=[
 // P5 (décision 18.07) : profil GESCHÄFTSFÜHRUNG refondu — Zahlen-Cockpit
 // (tous les chiffres de toutes les Abteilungen) + Berichte remontés.
 ["GESCHÄFTSFÜHRUNG",[["gfcockpit","Zahlen-Cockpit",I.chart],["berichte","Berichte",I.doc]]],
 // P5 : profil TEAMLEITER — coordination : todos de toutes les Abteilungen,
 // assigner, objectifs jour/semaine, überwachung de l'avancée, escalades.
 ["KOORDINATION",[["koord","Koordination",I.cockpit],["todosall","Alle Aufgaben",I.inbox],["ziele","Ziele",I.check],["ueberwachung","Überwachung",I.chart]]],
 ["STEUERUNG",[["cockpit","Cockpit",I.cockpit],["monat","Monat & Statistik",I.chart],["finanzen","Kosten & Erlöse",I.euro]]],
 // P7 : profil STATISTIKER — remontée des Kosten (Vorschlag Zuordnung),
 // rentabilité par chantier automatique (+ Pauschal-Umlage carburant),
 // Kostenmodell flexible, analyse de déficit (mesures + chiffres). Ces vues
 // n'apparaissent que pour statistiker (+ GF/Admin), filtrées par `allow`.
 ["STATISTIK",[["rentab","Rentabilität je Baustelle",I.chart],["statzuord","Kosten-Zuordnung",I.inbox],["statkosten","Kostenmodell",I.euro],["defizit","Defizit-Analyse",I.alert]]],
 // Cahier §13 (Bloc 5.3) : menus consolidés — « Material » est LE module
 // complet (l'ancienne mosaïque semaine s'édite dans le Wochenplan, #10).
 // n°60 (04.08) : « restaure les menu d avant..Material /material qr..remets la
 // version comme c etait » — les DEUX entrées reviennent, à l'identique.
 ["PLANUNG",[["plan","Wochenplan",I.plan],["quartal","Wochen-Übersicht",I.grid],["bilanz","Wochenbilanz",I.rows],["postfach","Baustellen-Postfach",I.box],["datencenter","Datencenter",I.box],["fuel","Kraftstoff",I.fuel],["material","Material",I.box],["matverfolgung","Material-QR",I.qr],["ln","Leistungsnachweise",I.check],["notation","Notation & Stellungnahme",I.alert]]],
 ["KOMMUNIKATION",[["wa","WhatsApp",I.send],["unbest","Bestätigungen",I.clock],["durchfuehrung","Durchführung",I.check],["msgs","Mitteilungen",I.mail],["antr","Anträge",I.inbox],["abwesenheiten","Abwesenheiten",I.users]]],
 // P6 (Wortlaut §25) : réception des fichiers classés — chaque profil Dispo voit
 // les fichiers de SON domaine (klassifikation). Présent pour tous (STATS_BASE).
 // P5 (Wortlaut 18.07 §2.7) : le coin todo de CHAQUE profil — vue calendrier,
 // 3 sources, auto-recensement, cycle Organisation & messages.
 ["MEINE AUFGABEN",[["todos","Meine Aufgaben",I.inbox]]],
 // P5 : profil Fuhrpark — SÉPARÉ de Kraftstoff (Wortlaut 17.07/18.07),
 // menus ultra-détaillés. Ces vues n'apparaissent que pour fuhrpark (+ GF/Admin).
 // Cahier §9 (Bloc 3) : Unterkunft (🏠 logements) + Fahrgemeinschaft (covoiturage
 // de chantier) — géré Einsatzplanung/Verwaltung/Fuhrpark, filtré par `allow`.
 ["UNTERKUNFT & FAHRTEN",[["unterkunft","Unterkunft",I.box],["fahrgemeinschaft","Fahrgemeinschaft",I.users]]],
 ["FUHRPARK",[["fzliste","Fahrzeugliste",I.grid],["fzzuord","Auto ↔ Mitarbeiter",I.users],["fzprotokoll","Übergabe-Protokolle",I.doc],["fzpostfach","Fahrzeugpostfach",I.inbox],["fzfuehrerschein","Führerscheine",I.user],["fzadac","ADAC",I.check],["fzwartung","TÜV & Wartung",I.clock],["fzereignis","Ereignisse",I.alert],["fzfahrten","Fahrten je Fahrzeug",I.chart],["fzversicherung","Versicherung",I.doc],["fzkosten","Kfz-Kosten",I.euro]]],
 // P5 : profil Verwaltung — cinq menus détaillés (Dokumente pilote le blocage
 // planbar J-30/J-7 ; les Kosten remontent au Statistiker ; medizinisch = DSGVO).
 ["PERSONAL & KOSTEN",[["dokumente","Dokumente & Scheine",I.doc],["schulungen","Schulungen",I.check],["urlaubverw","Urlaub",I.calc],["bestaetigungen","Bestätigungen",I.check],["kosten","Kosten",I.euro],["psakleidung","PSA & Kleidung",I.box],["medizinisch","Medizin. Unterlagen",I.users]]],
 // n°60 (04.08) : « restaure tout..meme les menu lohn d avant..tout les 3 menu
 // lohn d avant » — la ligne d'AVANT le commit 12f0ef4, à l'identique.
 ["VERWALTUNG",[["lohnauto","Lohn (automatisch)",I.calc],["lohn","Lohnabrechnungen",I.doc],["lohnmonat","Lohn-Monat",I.calc],["loehne","Stundenlöhne",I.wallet],["speicher","Speicher",I.grid],["stamm","Stammdaten",I.users]]],
 // CORRECTION 3 : cockpit Diagnostic / Santé de l'app — EXCLUSIF Administrator
 // (« diagnose » n'est présent que dans DISPO_ALLOW.master → ce groupe
 //  n'apparaît que pour lui, filtré par `allow` comme les autres).
 // n°99 : LE VERLAUF de toute l'app — « qui a fait quoi », accessible à
 // l'Administrator, la Geschäftsführung et le chef d'équipe (Wortlaut
 // principal). Les traces existaient depuis le Bloc 2 ; il leur manquait
 // un écran. Le groupe n'apparaît que pour ces trois profils (allow).
 // n°108 : le Projektmanagement — Projekte je Kunde/Nummern, Soll/Ist, Nachträge.
 ["PROJEKTMANAGEMENT",[["projekte","Projekte & Nachträge",I.chart]]],
 ["PROTOKOLL",[["verlauf","Verlauf (wer hat was getan)",I.doc]]],
 ["SYSTEM",[["diagnose","System-Health",I.alert]]],
 ["TEAM",[["konto","Mein Konto",I.user],["showroom","Showroom",I.chat]]]];
// Multi-profils par compte (Wortlaut 18.07) : page de CHOIX DU PROFIL, affichée
// juste après la connexion pour un e-mail qui porte plusieurs rôles. Design
// premium (navy/or, cartes de profil) cohérent avec l'écran d'accueil.
function ProfilWahl({droleList,onPick,onHome}){
  return(<div className="pw-root"><style>{css}</style>
    <div className="pw-bg1"/><div className="pw-bg2"/>
    <div className="pw-panel">
      <h1 className="pw-h1">{tt("Profil wählen")}</h1>
      <p className="pw-sub">{tt("Wähle dein Profil, um fortzufahren.")}</p>
      <div className="pw-grid">
        {(droleList||[]).map((d,i)=>(
          <button key={d} className="pw-tile" style={{animationDelay:(i*55)+"ms"}} onClick={()=>onPick&&onPick(d)}>
            <span className="pw-ic">{DROLE_IC[d]||"👤"}</span>
            <span className="pw-txt">
              <span className="pw-role">{tt(DROLE_LABEL[d]||d)}</span>
              {DROLE_DESC[d]&&<span className="pw-desc">{tt(DROLE_DESC[d])}</span>}
            </span>
          </button>))}
      </div>
      <button className="pw-out" onClick={onHome}>{I.logout}<span>{tt("Abmelden")}</span></button>
    </div>
  </div>);
}
// Sélecteur de rôle en démo — menu déroulant raffiné (sections + icônes + avatars)
function DemoRolePicker({value,label,icon,mitarbeiter,onPick}){
  const[open,setOpen]=useState(false);
  const roles=["master",...DROLE_ORDER];
  return(<div className={"drp"+(open?" open":"")}>
    <button className="drp-btn" onClick={()=>setOpen(o=>!o)}><span className="drp-cur"><span className="drp-ic">{icon}</span><span className="drp-lbl">{label}</span></span><i>▾</i></button>
    {open&&<><div className="drp-ov" onClick={()=>setOpen(false)}/>
    <div className="drp-panel">
      <div className="drp-sec">{tt("Disposition")}</div>
      {roles.map(k=><button key={k} className={"drp-item"+(value==="d:"+k?" on":"")} onClick={()=>{onPick("d:"+k);setOpen(false);}}><span className="drp-ic">{DROLE_IC[k]}</span>{tt(DROLE_LABEL[k])}</button>)}
      <div className="drp-sec">{tt("Mitarbeiter")}</div>
      <button className={"drp-item"+(value==="new"?" on":"")} onClick={()=>{onPick("new");setOpen(false);}}><span className="drp-ic">🆕</span>{tt("Neuer Mitarbeiter (Einrichtung)")}</button>
      {(mitarbeiter||[]).map(m=><button key={m.id} className={"drp-item"+(value==="m:"+m.name?" on":"")} onClick={()=>{onPick("m:"+m.name);setOpen(false);}}><Avatar id={m.id} name={m.name} size={22}/>{m.name}</button>)}
    </div></>}
  </div>);
}

// Modal réutilisable : changer son propre mot de passe (Supabase)
function PasswordModal({onClose,toast,demo}){
  const[p1,setP1]=useState("");const[p2,setP2]=useState("");const[show,setShow]=useState(false);
  const[busy,setBusy]=useState(false);const[err,setErr]=useState("");
  const save=async()=>{if(p1.length<6){setErr(tt("Passwort: mindestens 6 Zeichen"));return;}
    if(p1!==p2){setErr(tt("Passwörter stimmen nicht überein"));return;}
    if(demo){toast&&toast(tt("Passwort geändert"));onClose();return;}   // démo : simulation, aucun vrai changement
    setBusy(true);const{error}=await supabase.auth.updateUser({password:p1});setBusy(false);
    if(error){setErr(error.message);return;}toast&&toast(tt("Passwort geändert"));onClose();};
  return(<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div className="modal">
      <div className="modal-h"><span className="antrag-ic" style={{background:C.prim}}>🔑</span>
        <b>{tt("Passwort ändern")}</b><button className="m-x" onClick={onClose}>{tt("×")}</button></div>
      <label className="lbl">{tt("Neues Passwort")}</label>
      <input className="inp" type={show?"text":"password"} value={p1} onChange={e=>{setP1(e.target.value);setErr("");}} autoComplete="new-password"/>
      <label className="lbl">{tt("Wiederholen")}</label>
      <input className="inp" type={show?"text":"password"} value={p2} onChange={e=>{setP2(e.target.value);setErr("");}} autoComplete="new-password"/>
      <button type="button" className="linkbtn" onClick={()=>setShow(s=>!s)}>{show?"🙈 "+tt("verbergen"):"👁 "+tt("Passwort anzeigen")}</button>
      {err&&<div className="hint" style={{color:C.red}}>{err}</div>}
      <div className="m-actions"><button className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
        <button className="btn-prim" style={{width:"auto"}} disabled={busy} onClick={save}>{busy?"…":tt("Passwort speichern")}</button></div>
    </div></div>);
}

// "Mitarbeiter-Ansicht" (Master/Chefin) — groupe de nav identique aux autres, avec avatars
function MaViewSwitch({list,onPick}){
  const[open,setOpen]=useState(false);
  return(<div className={"side-grp mvs-grp"+(open?" gopen":"")}>
    <button className="side-grp-h" onClick={()=>setOpen(o=>!o)}><span>{tt("Mitarbeiter-Ansicht")}</span><i className="grp-caret">›</i></button>
    <div className="side-grp-items">
      {list.map(m=><button key={m.id} onClick={()=>onPick(m.name)}><Avatar id={m.id} name={m.name} size={22}/><span>{m.name}</span></button>)}</div>
  </div>);
}
// ============================================================
//  03.09.2026 (14 h) — LA GARDE §3.4, POSÉE SUR LE SEUL APPELANT DIRECT
//  DU MAGASIN `state:conf2` QUI NE L'AVAIT PAS.
//
//  CONSTAT. `bestaetigungRepository.antwort(…)` a TROIS appelants de
//  production. Deux passent par la porte du module — `schichtBestaetigen`
//  (modules/bestaetigung/befehle.js l.61-78 : ① le droit d'écrire pour
//  quelqu'un d'autre, ② le §3.4 « après la fin de la Schicht, le
//  Mitarbeiter ne répond plus lui-même — seule l'Einsatzleitung inscrit,
//  par le chemin stellvertretend, qui exige motif et source ») et
//  `wocheBestaetigen` (l.122, le même §3.4 relu du snapshot). Le
//  troisième — `tauschAnwenden`, ici — appelait le magasin NU : aucun
//  droit vérifié, aucun motif exigé, aucune source exigée. Son commentaire
//  du 11.08 dit « on ne contourne donc RIEN » ; c'était vrai de l'intention
//  et faux du code, qui n'avait simplement pas de porte.
//
//  CE QUE ÇA CHANGE. La règle est recopiée ICI dans les mêmes termes, mais
//  comme FONCTION PURE et exportée : un banc peut la jouer sans monter
//  React, et les deux branches du §3.4 (le Mitarbeiter lui-même / la
//  stellvertretend) se prouvent séparément. Elle ne remplace pas la porte
//  du module — elle l'applique là où l'écran ne peut pas encore y passer
//  (l'hôte legacy est le seul à tenir `updateWeek`, et `befehlDefinieren`
//  n'est pas monté dans App.jsx).
//
//  Rend `null` quand l'écriture est permise, sinon LE MOTIF — un refus sans
//  motif est ce que la maison a déjà refusé trois fois (n°214, 09.08).
// ============================================================
//  L'EXPORT ET SA DÉROGATION, dite plutôt que subie. `react-refresh` veut
//  qu'un fichier d'écran n'exporte que des composants (les constantes sont
//  tolérées : c'est ainsi que passe ISTZEIT_PFLICHT_AB). Une RÈGLE MÉTIER
//  n'est ni l'un ni l'autre, et sa place propre serait `modules/bestaetigung`
//  — hors de la propriété de cet agent aujourd'hui (renvoi « offen » :
//  déplacer `tauschAntwortFehler` dans `modules/bestaetigung/befehle.js` et
//  ne garder ici que l'appel). En attendant, la garde vit à côté de son seul
//  appelant et reste JOUABLE par un banc : une règle qu'on ne peut pas jouer
//  n'est pas prouvée. Le coût est un rechargement à chaud de plus en
//  développement ; le refus, une porte non testée en production.
// 03.09.2026 (soir) · K-1729 — LE MOT QUE LE TOAST MONTRE. Nommé et exporté
// pour qu'un banc puisse le jouer avec de VRAIS motifs de refus, sans monter
// l'écran : c'est la fonction que `toast()` appelle, pas une copie.
// eslint-disable-next-line react-refresh/only-export-components
export const toastText=(msg)=>typeof msg==="string"?tt(msg):msg;

// 03.09.2026 (soir) · K-1728 — LA PORTE QUE LE BOOT APPELLE. Nommée et
// exportée pour qu'un banc puisse la jouer sans monter tout l'écran : c'est
// EXACTEMENT ce que l'effet de démarrage exécute, pas une copie. Même
// dérogation que la voisine ci-dessous, et pour la même raison : une porte
// qu'aucun banc ne peut jouer n'est pas prouvée.
// eslint-disable-next-line react-refresh/only-export-components
export const ablaufAmBootMelden=(stammdaten,now=new Date())=>
  verwaltungRepository.dokumentAblaufMelden({
    mitarbeiter:(stammdaten&&stammdaten.mitarbeiter)||[],now});

// eslint-disable-next-line react-refresh/only-export-components
export const tauschAntwortFehler=({drole,grund,quelle,snap,stellvertretend=true,jetzt}={})=>{
  if(stellvertretend){
    // ① befehle.js l.61-63 : qui inscrit à la place d'un autre doit en avoir
    //    le droit. Sans cette ligne, n'importe quel profil monté sur l'écran
    //    des Anträge signait une Bestätigung au nom du repreneur.
    if(!darfSchreiben("bestaetigung",drole))
      return "Nachträglich bestätigt nur die Einsatzleitung — diesem Profil fehlt das Schreibrecht für Bestätigungen.";
    // ② le chemin stellvertretend « exige motif et source » (befehle.js
    //    l.74-78). Sans eux, la ligne du Verlauf porte une signature anonyme.
    if(!clean(grund))return "Eine stellvertretende Bestätigung braucht einen Grund.";
    if(!clean(quelle))return "Eine stellvertretende Bestätigung braucht eine Quelle.";
    return null;
  }
  // ③ §3.4 mot pour mot, relu du SNAPSHOT (même arithmétique que la porte
  //    de la semaine : un seul juge, jamais deux).
  if(snap&&!selbstAntwortErlaubtAusSnap(snap,jetzt||new Date()))
    return "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";
  return null;
};

// ============================================================
//  03.09.2026 (17 h) — R06 · A12 : CE QUE Q20 N'AVAIT PAS ENCORE FERMÉ.
//
//  Q20 a posé la relecture (l'effet qui lâche un profil disparu du compte, et
//  `go()` qui consulte la liste fraîche avant de changer d'écran). Re-mesuré
//  ce soir, TROIS trous restaient — et ils portaient tous le même mot,
//  `abschluss`, la clôture qui fige la paie :
//
//   (1) LE MENU NE PASSAIT PAS PAR `go()`. Les boutons de la barre latérale
//       — la surface de navigation que TOUT LE MONDE utilise — appelaient
//       `setView(id)` NU. Le point d'étranglement de Q20 était donc contourné
//       par le chemin le plus emprunté de l'app : la relecture existait et la
//       navigation réelle ne la traversait pas.
//   (2) LE MENU SE CALCULAIT SUR LE PROFIL PÉRIMÉ SEUL. `ansichtenVon(drole)`
//       ne connaissait que ce que l'onglet TIENT, jamais ce que le compte DIT
//       aujourd'hui : dans le rendu qui précède l'effet, les 19 vues du profil
//       retiré étaient encore listées, et cliquables.
//   (3) L'ÉCRAN DÉJÀ OUVERT SURVIVAIT AU RETRAIT. `view` est un `useState` ;
//       l'effet qui le repose est branché sur `[drole]` et tourne APRÈS le
//       rendu. Quelqu'un ASSIS sur `lohnmonat` gardait donc l'écran — et ses
//       boutons d'écriture — pendant tout le rendu où le droit venait de
//       tomber. Le domaine d'écriture ne se retire pas « au prochain écran »
//       pour qui ne change pas d'écran.
//
//  LA RÈGLE EST DONC EXTRAITE ICI, en FONCTION PURE et exportée : un banc la
//  joue sans monter React, et les trois dérivations (menu · écran · domaines
//  d'écriture) viennent d'UN SEUL calcul au lieu de trois lectures qui
//  divergent. Elle ne décide rien de neuf — elle applique `roles.js`
//  (`ansichtenVon`, `startAnsicht`, `darfSchreiben`) au COUPLE
//  « ce que l'onglet tient » / « ce que le compte dit », et donne raison au
//  second. Pas de coupure de session (personne ne perd son travail en cours),
//  conformément à Q20.
//
//  `droleList` vide ou absente = on ne sait pas (démo, Mitarbeiter-Ansicht,
//  premier rendu) : dans le doute on ne retire RIEN, comme `rechtNochDa()`.
// ============================================================
// eslint-disable-next-line react-refresh/only-export-components
export const dispoSitzung=({drole,droleList=null,ansicht=null,schreibRechte=null}={})=>{
  const frisch=Array.isArray(droleList)&&droleList.length?droleList:null;
  const gueltig=!frisch||frisch.includes(drole);
  // Le repli est celui de l'effet Q20, au mot près : le profil restant, ou
  // KEIN_PROFIL (0 vue) — jamais le trousseau du Master (n°155, n°156).
  const wirksam=gueltig?drole:(frisch[0]||KEIN_PROFIL);
  const menu=ansichtenVon(wirksam);
  const start=startAnsicht(wirksam);
  return{
    drole:wirksam,entzogen:!gueltig,menu,start,
    // L'écran RENDU, pas l'écran choisi : une vue hors du menu retombe sur
    // l'accueil du profil, dans le rendu MÊME où le droit tombe.
    ansicht:ansicht&&menu.includes(ansicht)?ansicht:start,
    schreibt:Object.keys(SCHREIB_BEREICHE).filter(b=>darfSchreiben(b,wirksam,schreibRechte)),
  };
};

// ============================================================
//  04.09.2026 — S86 · « Die Warteschlange gehört dem Konto, nicht dem Telefon »
//  et S97 · « la saisie refusée est gardée en attente, marquée verweigert ».
//
//  CE QUI MANQUAIT. `storage.js` sait depuis R24 ce qui attend
//  (`ausstehendeSchreibungen`) et ce qui est GARÉ au compte d'un autre
//  (`ausstehendeFremdeKonten`, l.533) — cette seconde porte n'était importée
//  par AUCUN écran. Et « Abmelden » partait sans un mot, la file pleine :
//  Osman se déconnectait en croyant tout envoyé, Ibrahim ne voyait nulle part
//  que trois saisies dormaient au compte d'Osman sur le même téléphone.
//
//  Ce pied de menu dit les deux, et le bouton POSE LA QUESTION avant de
//  partir. Il ne décide rien : il rend visible ce que le magasin retient.
//  Aucun droit d'écriture n'est en jeu (on ne touche à rien) — donc aucune
//  garde de rôle ni de mois clos : ce serait une garde qui ment.
// ============================================================
// 04.09.2026 — LE JOURNAL DE SON PROPRE DOMAINE. Les domaines du Verlauf
// (`logEreignis({domaene})`) qu'un profil sans la vue globale `verlauf` a le
// droit de relire, parce qu'ils sont LES SIENS. Ce n'est pas la matrice des
// droits d'écriture (SCHREIB_BEREICHE n'a ni « verwaltung » ni « antraege ») :
// c'est la liste des tiroirs dont ce profil est le tenancier.
// eslint-disable-next-line react-refresh/only-export-components
export const EIGENE_VERLAUF_DOMAENEN={
  verwaltung:["verwaltung","antraege","dateien"],
};

function WarteschlangeFuss({onHome,toast}){
  const[offen,setOffen]=useState(0);
  const[zurueck,setZurueck]=useState(0);
  const[fremd,setFremd]=useState([]);
  // ============================================================
  //  04.09.2026 — S97 · L'ENTRÉE RETENUE S'ABANDONNE, ET ELLE VA AU
  //  PAPIERKORB.
  //
  //  MESURÉ (ronde 6) : la file n'offrait que « rejouer »
  //  (`ausstandBestaetigen`). Une saisie refusée par une session morte —
  //  fausse, faite sur la mauvaise semaine, ou simplement remplacée depuis —
  //  n'avait AUCUNE sortie : elle restait à réclamer un OK que personne ne
  //  voulait plus donner, et le compteur rouge « verweigert » ne descendait
  //  jamais. La porte est arrivée (`storage.js#ausstandVerwerfen`, S97) avec
  //  sa règle : motif obligatoire, trace d'abord, CORBEILLE — jamais un
  //  effacement sec, parce qu'une saisie retenue peut porter de l'argent.
  //
  //  Elle rend `{ok,fehler}` et ne jette pas : ce pied de menu n'est pas un
  //  repository, il DIT ce qui s'est passé. Chaque refus de la porte (« ce
  //  qui attend le réseau repart seul », « Verlauf injoignable », « pas de
  //  place ») arrive tel quel à l'écran, sans être reformulé ici.
  //
  //  Aucune garde de rôle : la file est celle de CE compte, sur CE téléphone,
  //  et ce qui est garé au compte d'un autre n'est jamais touché (la porte
  //  aligne le compte avant de lire). Aucune garde de mois clos : rien n'est
  //  écrit dans un mois — l'entrée n'a jamais atteint le dépôt.
  // ============================================================
  const[halt,setHalt]=useState([]);
  const[korb,setKorb]=useState([]);
  const[korbOffen,setKorbOffen]=useState(false);
  const sagen=(t,art)=>{if(toast)toast(t,art);else console.warn("[warteschlange]",t);};
  const wer=()=>{const a=verlaufAkteur();return (a&&a.name)||null;};
  useEffect(()=>{
    const zaehlen=()=>{
      try{
        const l=ausstehendeSchreibungen();
        setOffen(l.length);
        setZurueck(l.filter(x=>x.wartetAufBestaetigung).length);
        setHalt(l.filter(x=>x.wartetAufBestaetigung));
        setFremd(ausstehendeFremdeKonten());
        setKorb(verworfeneSchreibungen());
      }catch{/* magasin absent : on se tait */}
    };
    zaehlen();
    const t=setInterval(zaehlen,5000);
    return()=>clearInterval(t);
  },[]);
  const neuZaehlen=()=>{try{
    const l=ausstehendeSchreibungen();
    setOffen(l.length);setZurueck(l.filter(x=>x.wartetAufBestaetigung).length);
    setHalt(l.filter(x=>x.wartetAufBestaetigung));setKorb(verworfeneSchreibungen());
  }catch{/* magasin absent */}};
  const verwerfen=async(key)=>{
    // S97 : la boîte nomme CE QU'ON JETTE, pas la clef de magasin.
    const a=await frage({titel:tt("Diese Eingabe verwerfen?"),gefahr:true,text:schluesselText(key).text,
      details:tt("Sie wird nie gesendet. Sie geht in den Papierkorb der Warteschlange und kann von dort zurückgeholt werden."),
      eingabe:{label:tt("Grund (Pflicht)"),pflicht:true,mehrzeilig:true},
      okLabel:tt("Verwerfen")});
    if(!a||!a.ok)return;
    const r=await ausstandVerwerfen(key,a.text,wer());
    if(!r||!r.ok){sagen(tt((r&&r.fehler)||"Nichts wurde verworfen"),"err");neuZaehlen();return;}
    neuZaehlen();
    sagen(tt("Eingabe verworfen — sie liegt im Papierkorb."));};
  const zurueckholen=async(key)=>{
    const r=await ausstandWiederherstellen(key,wer());
    if(!r||!r.ok){sagen(tt((r&&r.fehler)||"Nichts wurde wiederhergestellt"),"err");neuZaehlen();return;}
    neuZaehlen();
    sagen(tt("Zurückgeholt — sie wartet wieder auf dein OK."));};
  const abmelden=async()=>{
    if(offen>0){
      if(!await frage({titel:tt("Abmelden, obwohl noch etwas wartet?"),gefahr:true,
        text:`${offen} ${offen===1?tt("Änderung wartet"):tt("Änderungen warten")} — ${tt("sie bleiben auf diesem Gerät und gehören deinem Konto. Sie werden erst gesendet, wenn du dich wieder anmeldest.")}`,
        okLabel:tt("Trotzdem abmelden")}))return;
    }
    onHome&&onHome();
  };
  return(<>
    {offen>0&&<div className="fuss-warte no-print" role="status">
      <b>{offen}</b> {offen===1?tt("Änderung wartet"):tt("Änderungen warten")}
      {zurueck>0&&<span className="fuss-warte-halt"> · <b>{zurueck}</b> {tt("verweigert — wartet auf dein OK")}</span>}
    </div>}
    {/* S97 : une entrée retenue par nom, avec sa seule sortie honnête.
        05.09.2026, remesure — LE NOM ÉTAIT UNE CLEF DE MAGASIN. La ligne
        affichait `plan:week:14.09-20.09.26` : le scénario range « le conflit
        dit en anglais technique (409 conflict) au lieu d'une phrase » parmi
        ses signatures d'échec, et une clef de KV est la même faute dans une
        autre langue de machine. `haltZeile` (module pur) rend les trois
        morceaux que le magasin savait déjà : CE QUE la saisie porte, POURQUOI
        elle est retenue, QUAND. La clef reste, en infobulle : on ne la perd
        pas, on cesse d'en faire la seule chose lisible. */}
    {halt.map(x=>{const z=haltZeile(x);return(<div key={x.key} className="fuss-halt no-print">
      <span className="fuss-konto" title={z.roh}>{z.was}</span>
      <span className="fuss-grund">{z.warum}{z.wann?` · ${z.wann}`:""}</span>
      <button className="fuss-verwerfen" onClick={()=>{verwerfen(x.key).catch(e=>console.warn("[warteschlange] verwerfen",e));}}
        title={tt("Diese Eingabe verwerfen")}>✕ {tt("Verwerfen")}</button>
    </div>);})}
    {korb.length>0&&<div className="fuss-korb no-print">
      <button className="fuss-korb-kopf" onClick={()=>setKorbOffen(!korbOffen)}>
        🗑 <b>{korb.length}</b> {korb.length===1?tt("verworfene Eingabe"):tt("verworfene Eingaben")} {korbOffen?"▴":"▾"}</button>
      {korbOffen&&korb.map(x=><div key={x.key} className="fuss-halt">
        <span className="fuss-konto">{x.key}</span>
        {x.grund&&<span className="fuss-grund">{x.grund}</span>}
        <button className="fuss-verwerfen" onClick={()=>{zurueckholen(x.key).catch(e=>console.warn("[warteschlange] wiederherstellen",e));}}
          title={tt("Zurück in die Warteschlange")}>↩ {tt("Wiederherstellen")}</button>
      </div>)}
    </div>}
    {fremd.map(f=><div key={f.konto} className="fuss-fremd no-print" role="status"
      title={tt("Diese Einträge gehören einem anderen Konto und werden nie von deinem Konto gesendet.")}>
      <b>{f.anzahl}</b> {f.anzahl===1?tt("Eintrag ist auf einem anderen Konto geparkt"):tt("Einträge sind auf einem anderen Konto geparkt")}
      <span className="fuss-konto">{f.konto}</span>
    </div>)}
    <button className="side-out" onClick={abmelden}>{I.logout}<span>{tt("Abmelden")}</span></button>
  </>);
}

function Dispo(props){
  const{data,wi,setWi,antraege,msgs,onHome,drole,ui,setUi,onViewAsMa}=props;
  const[pwModal,setPwModal]=useState(false);
  const[sucheOpen,setSucheOpen]=useState(false);
  // Raccourci Ctrl+K / ⌘K → recherche globale (comme le bouton 🔎).
  useEffect(()=>{const onKey=(e)=>{if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){e.preventDefault();setSucheOpen(true);}};
    window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[]);
  // Auto-inscription dans l'annuaire Dispo (partagé) : chaque accès apparaît pour la
  // messagerie & le Showroom, même sans être Master. N'écrit que si absent / rôle changé.
  // n°307 : « rôle changé » veut dire changé PAR CETTE SESSION. La règle vit dans
  // `roles.js#dispoEintragFaellig` (elle y est expliquée et prouvée au banc) ; la
  // mémoire de ce que cette session a déjà inscrit vit dans `dpEintragRef`, tenu
  // par App — donc au-dessus des montages/démontages de cet écran (Profil wechseln,
  // aller-retour Mitarbeiter-Ansicht), qui ne doivent rien ré-écrire.
  useEffect(()=>{if(!props.account?.email||!props.setDispoProfiles)return;
    const ref=props.dpEintragRef;
    const e=dispoEintragFaellig({email:props.account.email,drole,
      dispoProfiles:props.dispoProfiles,zuletzt:ref?ref.current:null});
    if(ref)ref.current=drole;
    if(e.schreiben)props.setDispoProfiles({...(props.dispoProfiles||{}),[e.schluessel]:e.eintrag});
  },[props.account?.email,drole,props.dispoProfiles]);
  // 02.09.2026 — décision de Wilfrid, les 245 : UN PROFIL QUE LA MATRICE NE
  // CONNAÎT PAS NE REÇOIT PAS LE TROUSSEAU DE L'ADMINISTRATOR. La ligne disait
  // `DISPO_ALLOW[drole]||DISPO_ALLOW.master` — repli sur le PLUS LARGE des
  // droits, `diagnose` compris, la seule vue que le Wortlaut 161 réserve
  // nommément à l'Administrator. L'ancienne règle, écrite au-dessus de
  // `droleListe` (roles.js) — « repli sur [drole] puis ["master"] » — est
  // renversée : quand l'app ne sait pas QUI regarde, elle ne répond plus « le
  // Master » (n°155, n°156). On ne recopie pas ici la forme sûre : on appelle
  // l'autorité UNIQUE que la maison s'est donnée le même jour,
  // `roles.js#ansichtenVon` — `istProfil(drole) ? DISPO_ALLOW[drole] : []` —,
  // celle qu'utilise déjà la serrure de la paie (`lohnsaetze.js#darfLohnsaetze`).
  // Repli sur RIEN, et pas d'index hérité (`DISPO_ALLOW["constructor"]`). Un
  // compte au rôle disparu (« controlling », renommé « statistiker ») voit
  // donc un menu vide au lieu des soixante vues du Master, et la Disposition
  // le dit au lieu de le servir.
  // n°156 : l'accueil est DÉCLARÉ (DROLE_START), plus le premier élément d'une liste.
  // 03.09.2026 (17 h) — R06 · A12 : l'état garde LE CHOIX de l'onglet ; ce qui
  // est RENDU passe par `dispoSitzung`, qui confronte ce choix à la liste
  // fraîche du compte. Un droit retiré n'attend donc plus un tour de rendu :
  // le menu et l'écran tombent dans la même passe (trous (2) et (3) ci-dessus).
  const[gewaehlteAnsicht,setView]=useState(()=>startAnsicht(drole));
  const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});
  const allow=sitzung.menu;
  const view=sitzung.ansicht;
  const NAV=NAVG.map(([grp,items])=>[grp,items.filter(it=>allow.includes(it[0]))]).filter(g=>g[1].length);
  const[menuOpen,setMenuOpen]=useState(false);
  // ============================================================
  //  04.09.2026 (20 h 25) — RONDE RESPONSIVE · LE TIROIR ☰.
  //
  //  Le tiroir existait déjà (`.side.open` + le voile `.side-ov`, ouvert par
  //  `.burger`). Il lui manquait les deux gestes que TOUT LE MONDE essaie
  //  sur un téléphone, et qui n'étaient nulle part :
  //    · la touche Échap — sur un clavier physique (tablette, PC étroit),
  //      c'est le réflexe pour refermer une surcouche ;
  //    · le corps qui ne défile plus DERRIÈRE le tiroir. Sans ce verrou, un
  //      doigt qui effleure le voile fait glisser la page du dessous : on
  //      referme le menu et on a perdu sa place dans un écran de 3 000 px.
  //
  //  Le verrou se pose sur `document.body` et se retire à la fermeture ET au
  //  démontage — un `overflow:hidden` oublié fige l'app entière.
  // ============================================================
  useEffect(()=>{if(!menuOpen)return undefined;
    const beiTaste=(e)=>{if(e.key==="Escape"||e.key==="Esc")setMenuOpen(false);};
    window.addEventListener("keydown",beiTaste);
    let vorher=null;
    try{vorher=document.body.style.overflow;document.body.style.overflow="hidden";}catch{/* pas de DOM (rendu serveur) */}
    return()=>{window.removeEventListener("keydown",beiTaste);
      try{document.body.style.overflow=vorher||"";}catch{/* pas de DOM */}};
  },[menuOpen]);
  const[planZiel,setPlanZiel]=useState(null); // deep-link cloche → ouvrir un Kasten « en grand » (Wortlaut 18.07)
  // Test final 10.08 · S-082 : deep-link cloche → LE Leistungsnachweis, pas la liste.
  const[lnZiel,setLnZiel]=useState(null);
  // 04.09.2026 (20 h 05) — deep-link cloche → LE fil de chantier visé, pas la
  // liste des Mitteilungen (`ziel:{view:"msgs",konvId}`, chatNachrichtNotifs).
  const[chatZiel,setChatZiel]=useState(null);
  // Deep-link QR matériel : ?mat=<id> (scanné par l'appareil photo natif) →
  // ouvre l'écran Material > Verfolgung sur cet article. On nettoie l'URL.
  const[matDeepId,setMatDeepId]=useState(()=>{try{return new URLSearchParams(window.location.search).get("mat")||null;}catch{return null;}});
  const[matDeepUnit,setMatDeepUnit]=useState(()=>{try{const n=+new URLSearchParams(window.location.search).get("unit");return n>0?n:null;}catch{return null;}});
  useEffect(()=>{if(!matDeepId)return;
    // 11.08 — « plus de clic en silence pour tous les profils ». Un QR scanné
    // qui n'ouvre rien est le pire des silences : la personne a fait un geste
    // physique, et l'app ne bronche pas. On dit pourquoi.
    if(allow.includes("matverfolgung"))setView("matverfolgung");
    else if(allow.includes("material"))setView("material");
    else props.toast&&props.toast(tt("Material — Diese Ansicht ist für dein Profil nicht freigegeben"),"warn");
    try{const u=new URL(window.location.href);u.searchParams.delete("mat");u.searchParams.delete("unit");window.history.replaceState({},"",u.pathname+u.search+u.hash);}catch{/* noop */}
  },[]);
  // Deep-link QR FAHRZEUG (?fz=<id>, Wortlaut 23.07) : côté Dispo → la vue
  // Zuordnung/Protokolle (le Manager scanne pour ouvrir le protocole).
  useEffect(()=>{try{const fz=new URLSearchParams(window.location.search).get("fz");
    if(!fz)return;
    if(allow.includes("fzzuord"))setView("fzzuord");
    else props.toast&&props.toast(tt("Fahrzeug-Zuordnung — Diese Ansicht ist für dein Profil nicht freigegeben"),"warn");
    const u=new URL(window.location.href);u.searchParams.delete("fz");window.history.replaceState({},"",u.pathname+u.search+u.hash);
  }catch{/* noop */}},[]);
  const[openGrp,setOpenGrp]=useState(()=>{const v=startAnsicht(drole);return (NAVG.find(g=>g[1].some(it=>it[0]===v))||NAVG[0]||["",[]])[0];});
  // P5 : au changement de rôle (démo DemoRolePicker), la vue courante peut ne
  // plus être autorisée — on la ramène sur la 1re vue du rôle (pas de contenu
  // d'un autre profil, ex. Zahlen-Cockpit GF chez le Teamleiter).
  // 03.09.2026 (17 h) — R06 · A12 : la comparaison porte sur le CHOIX de
  // l'onglet (`gewaehlteAnsicht`), plus sur la vue rendue — celle-là est déjà
  // corrigée par `dispoSitzung`, donc le test « !allow.includes(view) » ne
  // pouvait plus jamais être vrai et l'état restait sale (retour arrière du
  // navigateur, réapparition du droit). Cet effet range l'ÉTAT et le groupe de
  // menu ouvert ; le rendu, lui, n'attend rien. Il écoute aussi la liste
  // fraîche du compte : c'est elle qui porte le retrait.
  useEffect(()=>{if(!allow.includes(gewaehlteAnsicht)){const d=sitzung.start;setView(d);
    setOpenGrp((NAVG.find(g=>g[1].some(it=>it[0]===d))||NAVG[0]||["",[]])[0]);}
  },[drole,(props.droleList||[]).join("|")]);
  const week=data.weeks[wi];
  // Badge « Anträge » : Tausch/Vorschuss ont leur propre section (P5) ; Lohn ne
  // traite que celle-ci → son badge legacy (Urlaub/Krank) reste à 0.
  const seesAntrag=(a)=>{
    if(a.typ==="tausch"||a.typ==="vorschuss")return false;
    if(drole==="lohn")return false;
    return drole==="einsatzleiter"?(a.typ==="urlaub"||a.typ==="krank"):true;
  };
  // 04.09.2026, ronde ABC — `ROLE_TOPICS[drole]` LU BRUT : NON CHANGÉ, ET
  //  VOICI POURQUOI C'EST ÉCRIT ICI plutôt que corrigé en silence.
  //  Le remplacement demandé est `const topics=themenVon(drole);` :
  //  `themenVon` (lib/roles.js:667) rend [] pour tout ce qui n'est PAS un
  //  profil — chaîne vide, profil renommé, espace collée depuis un tableau,
  //  `"toString"` (qui rend ici une fonction héritée d'Object et casse
  //  `topics.includes`). Le repli `Object.keys(TOPICS)` donne aujourd'hui à un
  //  nom inconnu LES SIX SUJETS, dont `lohn`, le fil de paie de chaque salarié.
  //  MAIS le banc `__tests__/agenten-rollen-mitteilungs-themen.test.js`
  //  (garde-fou l.63 et cas ⑤ l.116) ancre ce correctif sur le TEXTE EXACT de
  //  cette ligne, et ce banc n'appartient pas à ce territoire. Changer la ligne
  //  sans changer son ancre ferait rougir un banc voisin, et le désarmer serait
  //  pire que le trou. La ligne à poser et les deux ancres à déplacer sont
  //  nommées dans « offen » de cette ronde.
  const topics=ROLE_TOPICS[drole]||Object.keys(TOPICS);
  const openA=antraege.filter(a=>(a.status==="eingereicht"||a.status==="in_pruefung")&&seesAntrag(a)).length;
  const unread=msgs.filter(m=>m.from==="ma"&&!m.rd&&topics.includes(msgTopic(m))).length;
  // Audit 23.07 : le badge doit décompter (a) le haken LN du plan, (b) une
  // acceptation par BOX (Leistungszeitraum, clé `${tag}|${bi}|box`), (c) les
  // jours Storniert (508/509 : un jour storniert n'exige aucun Nachweis).
  const lnOffen=(()=>{if(!week)return 0;let n=0;
    week.blocks.forEach((b,bi)=>{
      const box=(props.lnState||{})[`${week.tag}|${bi}|box`];
      for(let d=0;d<7;d++){const D=b.days[d];
      if(!(D.uhrzeit||D.kunde||D.anr))continue;
      if(clean(D.status)==="Storniert")continue;
      if(isX(D.ln))continue;
      if(box&&box.bestaetigt)continue;
      const rec=(props.lnState||{})[lnKey(week.tag,bi,d)];
      if(!rec||rec.st==="abgelehnt")n++;}});return n;})();
  // P2 : badge « Wer hat nicht bestätigt » — MA en attente + retours WhatsApp
  // à valider + planungs_faelle offen (le hook rend 0 sans semaine).
  const ub=useUnbestaetigt(week,{waState:props.waState});
  const ubBadge=allow.includes("unbest")?ub.badge:0;
  // P3 : badge Kraftstoff (anfragen eingereicht + Belege zu prüfen) — seulement
  // pour les rôles qui traitent la file (gestionnaire, Master, Chefin).
  const kfBadge=useLeitstandBadge(allow.includes("fuel")&&["master","chefin","kraftstoff"].includes(drole||""));
  const badge=(id)=>id==="antr"&&openA>0?openA:id==="msgs"&&unread>0?unread:id==="ln"&&lnOffen>0?lnOffen:id==="unbest"&&ubBadge>0?ubBadge:id==="fuel"&&kfBadge>0?kfBadge:0;
  const label=NAVG.flatMap(g=>g[1]).find(n=>n[0]===view)?.[1]||"";
  // ============================================================
//  go — CHANGER DE VUE, ET DIRE POURQUOI QUAND ON NE PEUT PAS.
//
//  Wilfrid, 11.08 : « qu'il n'y ai plus de clic en silence pour tous les
//  profils ». `go` était le point d'étranglement de TOUTE la navigation
//  Disposition — et il retournait au néant : `if(allow.includes(v))setView(v)`
//  sans `else`. Une vue hors du profil produisait un clic qui ne fait rien,
//  pour n'importe quel appelant, présent ou futur. On croit l'app cassée.
//
//  C'est la décision du 09.08 appliquée à la navigation : UN REFUS EXIGE SON
//  MOTIF. On corrige ICI, une fois, plutôt qu'à chaque bouton — un futur
//  appelant hérite du bon comportement sans le savoir.
//
//  Le retour booléen sert aux appelants qui enchaînent (ouvrir une semaine
//  PUIS la vue) : inutile de poser un deep-link vers un écran qui ne s'est
//  pas ouvert.
  // ============================================================
  // 03.09.2026 — WILFRID TRANCHE (Q20) : ON RELIT LES DROITS AVANT CHAQUE
  // CHANGEMENT D'ÉCRAN. `allow` est calculé à partir du `drole` que l'onglet
  // tient ; `props.droleList` est la liste FRAÎCHE du compte, relue par
  // AuthGate à chaque changement d'objet session (jeton rafraîchi compris,
  // ≥ 1×/h). Quand les deux se contredisent, c'est la liste fraîche qui a
  // raison : le profil a été retiré pendant que l'onglet était ouvert. On ne
  // navigue pas, et on DIT pourquoi — un refus muet ferait croire l'app
  // cassée (décision du 11.08, « plus de clic en silence »). L'effet de
  // relecture d'App (Q20) reposera `session.drole` juste après ; ce garde-ci
  // est le filet du geste lui-même, pour le cas où l'écran change AVANT que
  // React n'ait rejoué l'effet.
  const droleFrisch=props.droleList;
  const rechtNochDa=()=>!Array.isArray(droleFrisch)||!droleFrisch.length||droleFrisch.includes(drole);
  const go=(v)=>{if(rechtNochDa()&&allow.includes(v)){setView(v);return true;}
    if(!rechtNochDa()){props.toast&&props.toast(
      `${tt(DROLE_LABEL[drole]||drole)} — ${tt("Deine Rolle wurde geändert. Diese Ansicht ist für dein Profil nicht mehr freigegeben.")}`,"warn");
      return false;}
    // On NOMME la vue refusée : « nicht freigegeben » sans dire laquelle est
    // un demi-refus. Le libellé vient du menu (NAVG), pas d'une table à part.
    const nom=NAVG.flatMap(g=>g[1]).find(n=>n[0]===v)?.[1]||v;
    // ============================================================
    //  04.09.2026 — S83, 08:13 : « le refus est tracé au Verlauf ».
    //
    //  CE QUI MANQUAIT (audit, §« un droit qui tombe au milieu de la
    //  séance ») : aucun refus d'écriture ni de navigation n'écrivait au
    //  journal, et le message ne nommait PAS le profil qui refuse — le
    //  Teamleiter lisait « nicht freigegeben » sans savoir si c'était SON
    //  profil ou un écran disparu. Le refus dit maintenant les deux —
    //  l'écran ET le profil — et il laisse une ligne : un droit qui manque
    //  se prouve six mois plus tard comme tout le reste (n°158).
    //
    //  Best-effort : une trace qui échoue ne bloque jamais un refus.
    // ============================================================
    props.toast&&props.toast(
      `${tt(nom)} — ${tt("Diese Ansicht ist für dein Profil nicht freigegeben")} (${tt(DROLE_LABEL[drole]||drole)})`,"warn");
    logEreignis({domaene:"system",aktion:"zugriff_verweigert",ref:v,
      vorher:view,nachher:view,
      grund:`${nom} — nicht in DISPO_ALLOW[${drole}]`,
      details:{ansicht:v,profil:drole,art:"navigation"}})
      .catch(e=>console.warn("[go] Verlauf",e));
    return false;};
  // ============================================================
  //  oeffneZiel — LE SEUL CHEMIN POUR « VA VOIR LÀ-BAS ».
  //
  //  Il vivait en ligne dans le `onOpen` de la cloche. Le 11.08, Wilfrid :
  //  « les cas qui remontent dans le Prüfassistent doivent pouvoir être
  //  cliquables afin d'arriver à l'endroit où le problème se trouve. » —
  //  un deuxième appelant. Le recopier aurait donné deux navigations qui
  //  divergent au premier deep-link ajouté d'un seul côté. On l'extrait :
  //  la cloche et le Prüfassistent ouvrent EXACTEMENT la même porte, avec
  //  les mêmes gardes (`go` refuse une vue hors du profil courant).
  // ============================================================
  const oeffneZiel=(z)=>{if(!z)return;
    // Le refus et son motif vivent dans `go` — un seul juge. Ici on se
    // contente de ne pas poser de deep-link vers un écran qui ne s'est pas
    // ouvert : un Kasten agrandi sur une vue restée fermée est un fantôme.
    if(z.view&&!go(z.view))return;
    // résout la semaine par weekTag (clé stable) sinon wi
    const idx=z.weekTag?data.weeks.findIndex(w=>w.tag===z.weekTag):(z.wi!=null?z.wi:-1);
    if(idx>=0&&data.weeks[idx])setWi(idx);
    // Notif dynamique : au clic, ouvrir le Kasten concerné EN GRAND (deep-link PlanEdit)
    if(z.view==="plan"&&z.bi!=null)setPlanZiel({bi:z.bi,weekTag:z.weekTag||null,t:Date.now()});
    // S-082 : « ouvre PRECISEMENT le LN » — l'ecran seul laissait
    // le manager chercher sa ligne dans une liste de la semaine.
    if(z.view==="ln"&&z.lnKey)setLnZiel({key:z.lnKey,weekTag:z.weekTag||null,t:Date.now()});
    // 04.09.2026 (20 h 05) : « Neue Nachricht: <Baustelle> » ouvre LE fil, pas
    // l'écran. Même doctrine que le Kasten et le LN ci-dessus.
    if(z.view==="msgs"&&z.konvId)setChatZiel(z.konvId);};
  // ============================================================
  //  tauschAnwenden — LE VORSCHLAG DEVIENT UN ÉCHANGE RÉEL.
  //
  //  Wilfrid a tranché : « Vorschlag puis confirmation ». L'accord de
  //  l'Einsatzleitung ne touche pas le plan ; c'est ce geste-ci qui l'écrit.
  //  Il vit ICI parce que seul l'hôte tient les semaines et leur écriture
  //  (`updateWeek`) — le dépôt des Anträge n'a pas à connaître le plan.
  //
  //  Il lève au lieu d'échouer en silence : `tauschUmsetzen` exécute cette
  //  fonction AVANT de marquer l'Antrag, donc une exception laisse l'Antrag
  //  « genehmigt » et le travail à faire. Un Antrag marqué fait sur un plan
  //  inchangé serait précisément le mensonge que le test final traque.
  // ============================================================
  const tauschAnwenden=async(a)=>{
    const r=(a&&a.schichtRef)||{};
    const i=data.weeks.findIndex(w=>w.tag===r.weekTag);
    if(i<0)throw new Error("Die Woche dieser Schicht ist nicht geladen");
    const ma=(data.stammdaten.mitarbeiter||[]).find(m=>m.id===a.zielMitarbeiterId);
    if(!ma||!ma.name)throw new Error("Der Kollege steht nicht in den Stammdaten");
    // Sans valeur tant que le brouillon n'a pas ete visite : si updateWeek
    // ne rappelait pas, on leve au lieu de lire un verdict imaginaire.
    let verdikt;
    // ------------------------------------------------------------
    //  11.08 — CETTE FONCTION NE POUVAIT PAS ABOUTIR. Deux fautes empilées,
    //  toutes deux sur la dernière ligne du parcours :
    //
    //  ① `updateWeek` n'existe pas dans cette portée. `Dispo(props)` ne le
    //     destructure pas ; la ligne 1440, elle, passe bien `props.updateWeek`.
    //     Appliquer un échange levait donc un ReferenceError.
    //  ② la forme visée n'est pas celle de l'état vivant. `b.p[pi][tag]` avec
    //     `zelle[1]` est la forme SÉRIALISÉE (woche.js:179) ; en mémoire un
    //     bloc porte `pers[pi].perDay[tag] = {funktion,gemeldet,…}`. Même une
    //     fois ① réparé, `b.p` valait `undefined` et l'échange sortait par
    //     « Diese Schicht steht nicht mehr an ihrer Stelle » — un message qui
    //     accuse le plan d'un défaut de code.
    //
    //  Le garde-fou du dessus a bien joué son rôle : rien n'a jamais été
    //  marqué fait sur un plan inchangé. La fonction cassait franchement au
    //  lieu de mentir — c'est exactement ce qu'elle promet.
    //
    //  ③ `abgerechnet` prime sur `gemeldet` partout (`weekEinsaetze` :
    //     `name = ab || gm`). Écrire le seul `gemeldet` sur une Schicht déjà
    //     décomptée produirait un échange INVISIBLE : accordé, écrit, et sans
    //     effet à l'écran. On refuse plutôt, avec le motif.
    // ------------------------------------------------------------
    // ------------------------------------------------------------
    //  11.08 · DÉFAUT n°71 — LE PLAN CHANGEAIT, ET L'APP DISAIT QUE NON.
    //
    //  La ligne d'avant écrivait `verdikt` DANS le mutateur d'`updateWeek` —
    //  lequel s'exécute à l'intérieur d'un updater React, pas dans la foulée
    //  de l'appel. React l'évalue parfois sur-le-champ (optimisation « eager
    //  state », quand la file d'updates est vide), parfois plus tard. Le
    //  verdict était donc lu AVANT d'être écrit, une fois sur deux.
    //
    //  Mesuré à l'écran : le premier échange (file vide) a réussi ; le second,
    //  lancé juste après l'approbation, a levé « Diese Schicht steht nicht
    //  mehr an ihrer Stelle » — alors que le mutateur, lui, avait bel et bien
    //  posé le nom. La cellule portait le repreneur, l'Antrag restait
    //  `genehmigt`, et la Zusage n'était jamais reportée en confirmation.
    //  **Le travail fait, annoncé non fait** : le mensonge que le garde-fou
    //  devait empêcher, exactement retourné.
    //
    //  On sépare donc les deux temps. Le verdict se prend sur un DOUBLE du
    //  plan — décision pure, aucun effet — et l'écriture n'a lieu qu'ensuite,
    //  quand il n'y a plus rien à décider. Un jugement qui dépend du moment
    //  où React se réveille n'est pas un jugement.
    // ------------------------------------------------------------
    verdikt=tauschImPlan(JSON.parse(JSON.stringify(data.weeks[i])),r,ma.name);
    if(!verdikt)throw new Error("Diese Schicht steht nicht mehr an ihrer Stelle im Plan");
    if(verdikt.grund===TAUSCH_REFUS.abgerechnet)
      throw new Error(`Diese Schicht ist bereits auf ${verdikt.wer} abgerechnet — ein Tausch würde nichts mehr ändern`);
    // 05.09.2026 · S03 — LE DOUBLON SE NOMME, avec l'homme et son chantier.
    // « Hasan bereits eingeplant » : le refus doit dire QUI et OÙ, sinon
    // l'Einsatzleitung ne sait pas sur qui rabattre l'échange.
    if(verdikt.grund===TAUSCH_REFUS.doppelt)
      throw new Error(`${verdikt.wer} ist an diesem Tag bereits eingeplant${verdikt.wo?` (${verdikt.wo})`:""} — zweimal am selben Tag geht nicht`);
    // Un refus exige son motif (décision du 09.08) : trois causes distinctes
    // se cachaient derrière une seule phrase, qui accusait le plan d'un
    // défaut de code. Chacune se nomme.
    if(!verdikt.ok)throw new Error(TAUSCH_REFUS_TEXT[verdikt.grund]||"Diese Schicht steht nicht mehr an ihrer Stelle im Plan");
    props.updateWeek(i,w=>{tauschImPlan(w,r,ma.name);});
    // ------------------------------------------------------------
    //  11.08 · DÉFAUT n°70 — L'HEURE QUI N'ÉTAIT PLUS À PERSONNE.
    //
    //  Le nom changeait de main dans le plan, l'aval du repreneur restait
    //  dans l'Antrag. Or la paie ne lit que `conf2` : la Schicht sortait de
    //  la paie de l'ancien et n'entrait pas dans celle du nouveau. Mesuré en
    //  production : total du mois passé de 5 à 4 Einsätze, sans un mot.
    //
    //  Et le repreneur ne pouvait pas rattraper : la Schicht étant passée,
    //  son clic est refusé — « nachträglich bestätigt nur die
    //  Einsatzleitung ». C'est la règle, et elle est juste ; simplement
    //  personne ne franchissait la porte à sa place.
    //
    //  On ne contourne donc RIEN : c'est l'Einsatzleitung qui inscrit, parce
    //  que c'est elle qui vient de cliquer. Sa justification n'est pas
    //  inventée — c'est la Zusage horodatée du repreneur, citée dans le
    //  motif, et la source `tausch` dit d'où vient cette confirmation.
    // ------------------------------------------------------------
    const zusage=a.kollegeAm?` (Zusage ${dateLabel(new Date(a.kollegeAm))})`:"";
    const tauschGrund=`Schichttausch: übernommen von ${a.name||"—"}${zusage}`;
    // 03.09.2026 (14 h) — LA PORTE, ENFIN FRANCHIE. C'était le seul des trois
    // appelants de `bestaetigungRepository.antwort` sans garde §3.4 en amont.
    // Voir `tauschAntwortFehler` ci-dessus : droit d'écrire pour un autre,
    // motif, source. On lève AVANT le magasin — `tauschUmsetzen` marque
    // l'Antrag après cette fonction, donc un refus laisse l'Antrag
    // « genehmigt » et le travail à faire, jamais un fait annoncé faux.
    const torFehler=tauschAntwortFehler({drole,grund:tauschGrund,quelle:"tausch",
      snap:verdikt.snap,stellvertretend:true});
    if(torFehler)throw new Error(torFehler);
    await bestaetigungRepository.antwort({
      tag:r.weekTag, name:ma.name, schichtKey:bstKey({block:r.block,tag:r.tag,pi:r.pi}),
      status:"bestaetigt", snap:verdikt.snap, quelle:"tausch",
      grund:tauschGrund,
    });};
  return(<div className="shell">
    <aside className={"side no-print"+(menuOpen?" open":"")}>
      <div className="side-brand"><LogoChip h={44}/>
        <div className="side-wordmark"><b>JOSAN</b><span>Cockpit</span></div>
        <button className="side-close no-print" onClick={()=>setMenuOpen(false)} aria-label="Menü schließen">✕</button></div>
      <nav className="side-nav" id="side-nav" aria-label={tt("Menü")}>
      {NAV.map(([grp,items])=>{const gopen=openGrp===grp;const gb=items.reduce((s,it)=>s+badge(it[0]),0);return(<div key={grp} className={"side-grp"+(gopen?" gopen":"")}>
        <button className="side-grp-h" onClick={()=>setOpenGrp(gopen?null:grp)}><span>{tt(grp)}</span>{gb>0&&<i className="grp-alert">{gb}</i>}<i className="grp-caret">›</i></button>
        {/* 03.09.2026 (17 h) — R06 · A12, trou (1) : LE MENU PASSE PAR `go()`.
            Ces boutons appelaient `setView(id)` NU. C'est la surface de
            navigation la plus empruntée de l'app, et elle contournait la
            relecture des droits de Q20 (`rechtNochDa`) : la garde existait, le
            chemin réel ne la traversait pas. `go()` refuse ET dit pourquoi
            (décision du 11.08, « plus de clic en silence ») ; le panneau ne se
            referme que si l'écran s'est vraiment ouvert. */}
        <div className="side-grp-items">{items.map(([id,lbl,ic])=>(<button key={id} className={view===id?"on":""} onClick={()=>{if(go(id))setMenuOpen(false);}}>
          {ic}<span>{tt(lbl)}</span>{badge(id)>0&&<i className="badge">{badge(id)}</i>}</button>))}</div>
      </div>);})}
      {onViewAsMa&&istAdmin(drole)&&(data?.stammdaten?.mitarbeiter?.length>0)&&
        <MaViewSwitch list={data.stammdaten.mitarbeiter} onPick={(name)=>{onViewAsMa(name);setMenuOpen(false);}}/>}
      </nav>
      <div className="side-foot">
        <div className="ui-tgl no-print">
          <button title={tt("Hell / Dunkel")} onClick={()=>setUi({...ui,theme:ui.theme==="dunkel"?"hell":"dunkel"})}>{ui.theme==="dunkel"?"☀️":"🌙"}</button>
          <button title={tt("Schriftgröße")} onClick={()=>setUi({...ui,fs:ui.fs==="gross"?"normal":"gross"})}>{ui.fs==="gross"?"🔡":"🔠"}</button>
          <button title={tt("Passwort ändern")} onClick={()=>setPwModal(true)}>🔑</button></div>
        <select className="lang-sel no-print" value={ui.lang||"de"} title={tt("Sprache / Language")}
          onChange={e=>setUi({...ui,lang:e.target.value})}>
          {LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
        <div className={"mode-pill "+modus()}>{tt(modus()==="team"?"Team-Modus":"Lokal")}</div>
        {/* Wortlaut 23.07 : un compte MULTI-PROFILS change de profil SANS se
            abmelden — retour direct à la page de choix, session conservée. */}
        {props.onProfilwahl&&<button className="side-out side-wechsel" onClick={()=>{setMenuOpen(false);props.onProfilwahl();}}>🔀<span>{tt("Profil wechseln")}</span></button>}
        {/* S86 : la file se dit, et « Abmelden » ne part plus en silence. */}
        <WarteschlangeFuss onHome={onHome} toast={props.toast}/></div>
    </aside>
    {/* Le voile qui ferme le tiroir : `.side-ov` porte le fond et l'animation,
        `.side-schleier` dit ce que c'est (l'écran sombre au-dessus du contenu). */}
    {menuOpen&&<div className="side-ov side-schleier no-print" aria-hidden="true" onClick={()=>setMenuOpen(false)}/>}
    <main className="main">
      <header className="mainbar no-print">
        {/* 44×44 par la classe `.burger` (loi du pouce L2) ; le nom est TRADUIT —
            un lecteur d'écran turc ou polonais lisait « Menu » en allemand. */}
        <button className="burger no-print" onClick={()=>setMenuOpen(true)}
          aria-label={tt("Menü")} aria-expanded={menuOpen} aria-controls="side-nav">☰</button>
        <div className="mainbar-t">{tt(label)}</div>
        {/* ============================================================
            05.09.2026, S04 « Ist-Zeiten unter dem Regen » — L'ÉCRAN QUI
            CONSTATE N'AVAIT PAS DE SEMAINE.
            `durchfuehrung` (Durchführung-Board + Präsenz-Kontrolle) consomme
            `week` comme le Plan : « Keine zählenden Schichten in dieser
            Woche » est sa phrase. Mais il manquait à cette liste — donc AUCUN
            sélecteur de semaine dans son en-tête. L'Einsatzleitung restait
            clouée sur la semaine que le Plan avait laissée derrière lui : au
            vendredi 11.09, on ne pouvait plus rien constater du jeudi 10.09
            d'une autre semaine, ni rattraper une KW passée. Mesuré à l'écran :
            board cadré sur KW36, 0/0/0/0, et pas un bouton pour en sortir.
            Un écran par semaine sans choix de semaine n'est pas un écran :
            c'est une semaine imposée. ============================================================ */}
        {["plan","bilanz","wa","unbest","fuel","material","ln","durchfuehrung"].includes(view)&&week&&<WeekPicker data={data} wi={wi} setWi={setWi}/>}
        <div className="mainbar-tools no-print">
          {/* Sentinelle matériel : émet « Rückgabe fällig » (dernier détenteur +
              Materialwirtschaft) dès qu'un Einsatz fini a du matériel dehors —
              ids déterministes, remplace au lieu d'empiler. Rend null. */}
          <MaterialWaechter weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter}/>
          {/* Sentinelle TÜV (Wortlaut 23.07) : Meldungen 2 Monate / 1 Monat /
              1 Woche vor Ablauf — Fuhrpark + Leitung, ids déterministes. */}
          <FuhrparkWaechter/>
          {/* Sentinelle du Tankbeleg manquant (25.07) : la relance existait mais
              exigeait qu'un humain y pense — donc elle n'arrivait jamais quand
              tout le monde est occupé. 3 / 7 / 14 jours, ids déterministes. */}
          <KraftstoffWaechter/>
          {/* Sentinelle de l AU manquante (n°112) : l app promet « Die AU
              kannst du auch spaeter nachreichen » — et personne ne la
              reclamait. 3 / 7 / 14 jours, ids deterministes PORTANT le role. */}
          <AbwesenheitWaechter antraege={props.antraege} mitarbeiter={data.stammdaten.mitarbeiter}/>
          {/* P2 : cloche unifiée (PLAN-V2 §5) — le ziel navigue vers la vue legacy concernée.
              A5 : sicheresZiel garantit une cible ouvrable par le rôle courant (jamais de clic mort). */}
          <NotificationBell who={{art:"dispo",drole}} toast={props.toast}
            onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:"dispo",drole}))}/>
          <button className="mbt" title={tt("Suche in der ganzen App")} onClick={()=>setSucheOpen(true)}>🔎</button>
          {/* m-dup : outils déjà présents dans le pied du tiroir ☰ → masqués sur
              petit écran pour que la barre tienne sur UNE ligne (titre lisible). */}
          <button className="mbt m-dup" title={tt("Hell / Dunkel")} onClick={()=>setUi({...ui,theme:ui.theme==="dunkel"?"hell":"dunkel"})}>{ui.theme==="dunkel"?"☀️":"🌙"}</button>
          <select className="mbt-lang m-dup" value={ui.lang||"de"} title={tt("Sprache / Language")} onChange={e=>setUi({...ui,lang:e.target.value})}>{LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
          <button className="mbt m-dup" title={tt("Passwort ändern")} onClick={()=>setPwModal(true)}>🔑</button>
          <button className="mbt" title={tt("Abmelden")} onClick={onHome}>{I.logout}</button>
        </div>
      </header>
      {/* n°281 : `fin` porte les factures SAISIES A LA MAIN — sans lui la loupe
          ne relit qu'une des deux portes par lesquelles l'argent entre. */}
      {sucheOpen&&<GlobalSearch data={data} antraege={antraege} rechnreg={props.rechnreg} fin={props.fin} allow={allow}
        onClose={()=>setSucheOpen(false)}
        onNavigate={(v,z)=>{if(!v)return;
          if(z&&z.weekTag){const idx=data.weeks.findIndex(w=>w.tag===z.weekTag);if(idx>=0)setWi(idx);}
          // n°300 : la loupe a RÉSOLU l'unité que l'homme a tapée — la jeter
          // ici rouvrirait l'article « sur aucune unité », et le mot
          // « Nr. 002 » du résultat serait décoratif.
          if(z&&z.matId){setMatDeepId(z.matId);setMatDeepUnit(z.einheitNr||null);}
          go(v);
          if(v==="plan"&&z&&z.bi!=null)setPlanZiel({bi:z.bi,weekTag:z.weekTag||null,t:Date.now()});}}/>}
      <div className="content">
        {/* n°105 : la Disposition se fait DIRECTEMENT dans l'app — créer une
            semaine est le chemin premier, l'Excel une simple option. */}
        {!data.weeks.length&&istAdmin(drole)&&<div className="import-banner no-print">
          <span>🗓 {tt("Noch keine Woche angelegt — die Disposition beginnt direkt in der App.")}</span>
          <button className="btn-prim" style={{width:"auto"}} onClick={()=>go("plan")}>➕ {tt("Woche anlegen")}</button>
          <button className="btn-ghost" onClick={props.onImport}>{tt("Excel importieren (optional)")}</button></div>}
        {view==="cockpit"&&<Cockpit {...props} goto={(v,i)=>{if(i!=null)setWi(i);go(v);}}/>}
        {/* 05.09.2026, S79 : `goto` — le panneau de l'Abschluss renvoie vers
            l'écran où un point ouvert se traite ; sans lui les chiffres du
            panneau ne mènent nulle part (même contrat qu'au Cockpit). */}
        {view==="monat"&&<MonatView {...props} goto={go}/>}
        {view==="plan"&&<PlanEdit {...props} week={week} planZiel={planZiel}/>}
        {view==="quartal"&&<QuartalView data={data} openWeek={(i)=>{setWi(i);go("plan");}}
          anlegen={props.addWeek?(mon)=>{props.addWeek(mon);go("plan");}:null}/>}
        {view==="bilanz"&&(week?<Bilanz week={week} sd={data.stammdaten} drole={drole}/>:<KeineWoche go={go}/>)}
        {view==="fuel"&&<KraftstoffFuelView {...props} week={week} drole={drole}/>}
        {view==="material"&&<MaterialView {...props} week={week} drole={drole}
          matDeepId={view==="material"?matDeepId:null} matDeepUnit={matDeepUnit} onMatDeepConsumed={()=>{setMatDeepId(null);setMatDeepUnit(null);}}/>}
        {view==="matverfolgung"&&<MatVerfolgungStandalone {...props} drole={drole}
          matDeepId={matDeepId} matDeepUnit={matDeepUnit} onMatDeepConsumed={()=>{setMatDeepId(null);setMatDeepUnit(null);}}/>}
        {view==="wa"&&(week?<WhatsAppExport {...props} week={week} drole={drole}/>:<KeineWoche go={go}/>)}
        {view==="unbest"&&(week?<UnbestaetigtBoard {...props} week={week} drole={drole}/>:<KeineWoche go={go}/>)}
        {/* Wortlaut 24.07 : le constat APRÈS coup — le pendant du volet
            Bestätigung (promesse AVANT). */}
        {view==="durchfuehrung"&&(week?<DurchfuehrungBoard week={week} data={data} drole={drole} toast={props.toast}
          ist={props.ist} anwesen={props.anwesen} setIst={props.setIst} setAnwesen={props.setAnwesen}/>:<KeineWoche go={go}/>)}
        {/* ============================================================
            04.09.2026, ronde ABC (liste A ①, S61) — LE FIL DE CHANTIER AVAIT
            UN SEUL CÔTÉ. Le Mitarbeiter ouvrait le fil de sa Schicht
            (MaChatSchichten) et personne au bureau ne pouvait lui répondre :
            einsatzleiter, material et teamleiter n'avaient AUCUN écran pour
            écrire dessus. Une question posée depuis le chantier — « la Zufahrt
            est fermée, on fait quoi ? » — attendait un coup de téléphone que
            rien ne trace, ou restait sans réponse.
            L'écran neuf (`DispoChatFaeden`) se monte DANS la vue des
            Mitteilungen, au-dessus des fils individuels : c'est le même
            endroit, dans la tête de celui qui répond, et cela n'invente aucune
            entrée de menu que la matrice des vues ne connaîtrait pas.
            La clé de fil est celle du Mitarbeiter (`baustelleKonvId`) — sinon
            la Disposition parlerait toute seule dans un fil parallèle, en
            croyant avoir répondu. Le droit est tenu deux fois : par le
            composant et par la porte.
            05.09.2026, S61 — `me={null}` : le bureau écrivait SANS NOM. Le
            composant envoie `vonName: michName || drole`, donc c'était le SLUG
            DU RÔLE (« einsatzleiter ») qui signait la bulle, alors que l'écran
            promet « dein Name steht an der Nachricht » — et la cloche du
            chantier disait « einsatzleiter: … » : l'homme apprenait qu'une
            CHAISE lui avait parlé, pas qui. Sans lecteur non plus :
            `chatBilanz(store,null)` compte TOUT comme non lu, pastille rouge
            perpétuelle sur chaque fil, y compris sur ses propres messages.
            `dispoIch` (modules/chat/logic.js) rend l'identité de l'accès
            connecté — clé `dpAvatarId`, nom du profil, jamais un libellé de
            rôle. ============================================================ */}
        {view==="msgs"&&<DispoChatFaeden data={data} week={week} drole={drole}
          schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}
          me={dispoIch(props.account?.email,props.dispoProfiles)} tt={tt} toast={props.toast}
          fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)}/>}
        {view==="msgs"&&<MsgsView {...props} topics={topics}/>}
        {view==="antr"&&<>
          {/* n°96 (06.08) : « tout doit être visible par ces Abteilungen
              (Verwaltung, Einsatzplanung, Lohn) » — le Lohn voit désormais
              AUSSI les Urlaub/Krank (l'exclusion du 18.07 est levée). La
              DÉCISION Urlaub/Vorschuss appartient à la GF ou au Teamleiter
              (verrouillée dans le composant). */}
          <Antraege {...props}/>
          <SonstigeAntraegeBereich drole={drole} toast={props.toast}
            mitarbeiter={data.stammdaten.mitarbeiter} tauschAnwenden={tauschAnwenden}/>
        </>}
        {/* n°103 : l'Übersicht des absences — qui manque quand (Urlaub, Krank,
            nicht verfügbar), périodes von–bis, « heute abwesend » en tête. */}
        {/* n°213 : la porte du « nachreichen » a besoin de l'ECRIVAIN unique de
            state:antraege — `setAntraege` (n°119 : il rend son verdict). */}
        {view==="abwesenheiten"&&<AbwesenheitenView antraege={props.antraege} verf={props.verf} data={data}
          setAntraege={props.setAntraege} toast={props.toast}
          drole={drole} akteur={DROLE_LABEL[drole]||"Einsatzleitung"}/>}
        {view==="lohn"&&<LohnView {...props}/>}
        {view==="lohnmonat"&&<LohnMonatView {...props}/>}
        {view==="loehne"&&<LohnSaetzeView {...props}/>}
        {/* P7 (Wortlaut §24/§11) : profil LOHN optimisé — calcul automatique
            paramétrable (un composant à 3 onglets) : Lohn-Monat automatisch
            (Grundlohn + Zuschläge, règle Ausfall bezahlt), Mitarbeiter-Verlauf
            Tag/Woche/Monat (base d'export CSV/DATEV), Konditionen einstellbar
            (Stundensätze, Zuschläge, Pausenregeln + réglages v2). Réutilise
            lib/lohn.js — mêmes chiffres que Lohn-Monat v1 & buildGeld. */}
        {view==="lohnauto"&&<LohnBereich data={data} ist={props.ist} drole={drole} lnState={props.lnState}
          setStammdaten={props.setStammdaten} toast={props.toast} goto={go} onZiel={oeffneZiel}/>}
        {view==="finanzen"&&<FinanzenView {...props}/>}
        {/* P7 (Wortlaut §20/§64) : profil STATISTIKER — quatre menus détaillés
            (un seul composant routé par `view`) : Rentabilität je Baustelle
            (auto + Pauschal-Umlage carburant), Kosten-Zuordnung (Vorschläge :
            annehmen / ablehnen / manuell zuordnen), Kostenmodell (Kosten propres
            + remontées), Defizit-Analyse (Maßnahmen + Zahlen). buildGeld fournit
            Lohn/Kraftstoff/Erlös par Einsatz ; les Kosten remontent de la Verwaltung. */}
        {["statzuord","rentab","statkosten","defizit"].includes(view)&&
          <StatistikBereich view={view} data={data} fin={props.fin} setFin={props.setFin} fuelwk={props.fuelwk}
            rechnreg={props.rechnreg} ist={props.ist} toast={props.toast} goto={go} drole={drole}/>}
        {view==="ln"&&<LnManagementView {...props} week={week} wi={wi} drole={drole} lnZiel={lnZiel}
          akteur={DROLE_LABEL[drole]||"LN-Management"}
          klassisch={<LNView {...props} week={week} drole={drole}/>}/>}
        {/* Wortlaut 24.07 (15) : DATENCENTER — tous les documents de l'app en un
            seul endroit, classés AUTOMATIQUEMENT par catégorie, tri modifiable. */}
        {view==="datencenter"&&<DatencenterView data={data} toast={props.toast} drole={drole}/>}
        {view==="speicher"&&<SpeicherView {...props}/>}
        {/* P6 : Baustellen-Postfach — dossier complet du chantier (LN, RE, Tankbelege,
            conso carburant, matériel, photos, Ereignisse, communication) en LECTURE. */}
        {view==="postfach"&&<BaustellenPostfach data={data} lnState={props.lnState}
          rechnreg={props.rechnreg} toast={props.toast} drole={drole}
          updateWeek={props.updateWeek} setLnState={props.setLnState}/>}
        {/* CORRECTION 3 : Cockpit « System-Health / Diagnose » — nur Administrator
            (garde double : la vue n'est routée que si le rôle a « diagnose »,
            exclusif au master via DISPO_ALLOW).
            n°304 : ce `drole==="master"` est le SEUL du fichier qui reste, et
            il reste par décision de Wilfrid — Wortlaut 161, « LIMITE
            INCHANGÉE : diagnose reste réservé à l'Administrator ». Il ne pose
            donc PAS la question d'`istAdmin`, et ne doit jamais l'appeler. */}
        {view==="diagnose"&&drole==="master"&&<DiagnoseView {...props} week={week} drole={drole}/>}
        {/* n°99 : le journal global — lecture seule, filtres, archives, CSV.
            La garde `allow` (roles.js) le réserve à Admin/GF/Teamleiter. */}
        {view==="verlauf"&&<VerlaufView toast={props.toast}/>}
        {/* n°108 : Projekte & Nachträge — le Projektmanager (et la direction). */}
        {view==="projekte"&&<ProjekteBereich data={data} drole={drole} toast={props.toast}/>}
        {view==="stamm"&&<Stammdaten {...props} onExport={props.onExport} onImport={props.onImport}/>}
        {/* 04.09.2026 — LE JOURNAL DE SON PROPRE DOMAINE (audit des écrans,
            §« aucun écran de Verlauf pour … verwaltung … alors que les
            scénarios S41-S60 leur demandent d'y relire leurs propres
            écritures »). La vue GLOBALE `verlauf` reste ce qu'elle est —
            Admin / GF / Teamleiter, garde `allow` de roles.js, on n'y touche
            pas. Ce qui manquait est autre chose : relire CE QU'ON A ÉCRIT
            SOI-MÊME. La Verwaltung tient déjà l'écran Stammdaten ; son
            journal se lit ici, borné à ses domaines d'écriture (`sitzung.schreibt`,
            la dérivation unique de R06 · A12) et SANS le geste de correction. */}
        {view==="stamm"&&!allow.includes("verlauf")&&EIGENE_VERLAUF_DOMAENEN[drole]&&
          <VerlaufView toast={props.toast} nurDomaenen={EIGENE_VERLAUF_DOMAENEN[drole]}/>}
        {/* P5 : profil Fuhrpark — SÉPARÉ de Kraftstoff (Wortlaut 17.07/18.07),
            six menus détaillés dans un seul composant routé par `view` :
            Fahrzeugliste, Zuordnung Auto↔MA, TÜV & Wartung, Ereignisse,
            Fahrten je Fahrzeug (aus Einsatzplan + Anfragen), Kfz-Kosten. */}
        {["fzliste","fzzuord","fzprotokoll","fzpostfach","fzfuehrerschein","fzadac","fzwartung","fzereignis","fzfahrten","fzversicherung","fzkosten"].includes(view)&&
          <FuhrparkBereich view={view} mitarbeiter={data.stammdaten.mitarbeiter} data={data} toast={props.toast} drole={drole}/>}
        {/* Cahier §9 (Bloc 3) : Unterkunft + Fahrgemeinschaft. */}
        {view==="unterkunft"&&<UnterkunftBereich mitarbeiter={data.stammdaten.mitarbeiter}
          baustellen={aktiveBaustellenNamen(data.weeks)} baustellenAdr={data.stammdaten.baustellenAdr||{}}
          weeks={data.weeks} toast={props.toast} akteur={DROLE_LABEL[drole]||"Verwaltung"} drole={drole}/>}
        {view==="fahrgemeinschaft"&&<FahrgemeinschaftBereich mitarbeiter={data.stammdaten.mitarbeiter}
          baustellen={aktiveBaustellenNamen(data.weeks)} weeks={data.weeks}
          baustellenAdr={data.stammdaten.baustellenAdr||{}} toast={props.toast}
          akteur={DROLE_LABEL[drole]||"Einsatzplanung"} drole={drole}/>}
        {/* P5 : profil Verwaltung — cinq menus détaillés (un seul composant routé
            par `view` : Dokumente/planbar, Schulungen, Urlaub, Kosten, medizinisch DSGVO). */}
        {["dokumente","schulungen","urlaubverw","bestaetigungen","kosten","psakleidung","medizinisch"].includes(view)&&
          <VerwaltungBereich view={view} drole={drole} mitarbeiter={data.stammdaten.mitarbeiter} toast={props.toast}
            baustellen={aktiveBaustellenNamen(data.weeks)} einstellungen={data.stammdaten}
            akteur={DROLE_LABEL[drole]||"Verwaltung"}/>}
        {/* P5 : profil TEAMLEITER — coordination (todos aller Abteilungen +
            zuweisen, Ziele, Überwachung, Eskalationen). goto guardé par allow. */}
        {["koord","todosall","ziele","ueberwachung"].includes(view)&&
          <TeamleiterBereich view={view} toast={props.toast} akteur={drole}
            mitarbeiter={data.stammdaten.mitarbeiter} week={week} lnState={props.lnState}
            einstellungen={data.stammdaten}
            istErreichbar={(v)=>allow.includes(v)} goto={go}/>}
        {/* P5 : profil GESCHÄFTSFÜHRUNG — Zahlen-Cockpit (tous les chiffres) +
            Berichte. Réutilise buildGeld (mêmes chiffres que le Gewinn-Cockpit). */}
        {["gfcockpit","berichte"].includes(view)&&
          <GfCockpit view={view} toast={props.toast} akteur={drole}
            benutzerVorname={dispoVorname(props.account?.email,props.dispoProfiles)}
            mitarbeiter={data.stammdaten.mitarbeiter} data={data} fin={props.fin} fuelwk={props.fuelwk}
            week={week} lnState={props.lnState} waState={props.waState} goto={go}/>}
        {/* P5 (Wortlaut 18.07 §2.7) : coin todo du profil courant — calendrier,
            3 sources, auto-recensement des anomalies, Organisation & messages. */}
        {view==="todos"&&<TodoEcke drole={drole} kontoId={emLow(props.account?.email)||null} toast={props.toast}
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}
        {/* P5 (§2.6) : Notation & Stellungnahme — note objective (bestätigt-Quote +
            Pünktlichkeit) & manuelle, Verursacher senkt die Note. Nur Dispo/Leitung. */}
        {view==="notation"&&<StellungnahmeBereich toast={props.toast} akteur={drole}
          mitarbeiter={data.stammdaten.mitarbeiter} week={week}/>}
        {view==="konto"&&<KontoView account={props.account} drole={drole} data={data} toast={props.toast} demoOn={props.demoOn}
          dispoProfiles={props.dispoProfiles} setDispoProfiles={props.setDispoProfiles}
          droleList={props.droleList} onProfilwahl={props.onProfilwahl}/>}
        {view==="showroom"&&<ShowroomView account={props.account} drole={drole} toast={props.toast} demoOn={props.demoOn}
          dispoProfiles={props.dispoProfiles} setDispoProfiles={props.setDispoProfiles}
          dispoMsgs={props.dispoMsgs} setDispoMsgs={props.setDispoMsgs}
          showroom={props.showroom} setShowroom={props.setShowroom}/>}
      </div>
    </main>
    {pwModal&&<PasswordModal onClose={()=>setPwModal(false)} toast={props.toast}/>}
  </div>);
}

// ---------- COCKPIT ----------
// `conf` (l'ancien magasin « semaine entière ») a quitté la signature le
// 08.08 : le Cockpit lit désormais le tri-état par vacation, comme l'écran
// Bestätigungen. Le prop reste passé par le spread, simplement plus lu.
function Cockpit({data,antraege,msgs,goto,qualis,drole,waState,fin,fuelwk,abschluss,setAbschluss,ist,setIst,anwesen,verf,rechnreg}){
  const now=today0();
  const twi=weekIndexForDate(data,now);
  const week=twi>=0?data.weeks[twi]:null;
  const tag=week?Math.floor((now-revDate(week.monday))/86400000):null;
  const E=week?weekEinsaetze(week):[];
  const heute=E.filter(e=>e.tag===tag).sort((a,b)=>(a.von||"").localeCompare(b.von||""));
  const S=week?computeWeek(week):null;
  const abs=useMemo(()=>buildAbsences(antraege),[antraege]);
  // Décision 18.07 : l'alerte « Ruhezeit < 11 h » a été retirée du Cockpit
  // (Wortlaut : « les Ruhezeit ne doivent pas entrer là-dedans »).
  const trend=useMemo(()=>{const wks=data.weeks.slice(-12);
    const hs=wks.map(w=>computeWeek(w).net/60);
    let gw=null;const Fh=normFin(fin);
    // Même socle que le Gewinn-Cockpit (FinanzenView) : Rechnungsausgang importé
    // + Ist-Zeiten — sinon le trend contredisait l'écran Finanzen (audit 23.07).
    const regRows=(rechnreg&&rechnreg.rows)||[];
    if((Fh.rechnungen||[]).length||regRows.length){const G=buildGeld(data,fin,{fuelwk,rechnreg,ist});
      gw=wks.map(w=>{const i=data.weeks.indexOf(w);
        return G.valid.filter(e=>e.wi===i).reduce((s,e)=>s+(G.erloes[e.id]||0)-(G.lohnBy[e.id]||0)-(G.fuelBy[e.id]||0),0);});}
    return{wks,hs,gw};},[data,fin,fuelwk,rechnreg,ist]);
  const withE=[...new Set(E.map(e=>e.name))];
  // ============================================================
  //  SCÉNARIO S003/S011 (campagne 150, 08.08) — LE COCKPIT COMPTAIT SUR
  //  L'ANCIEN MAGASIN.
  //
  //  Il lisait `conf[tag_nom]` — `state:conf`, la confirmation « semaine
  //  entière » d'avant. Les confirmations vivent depuis longtemps dans
  //  `state:conf2`, par vacation et en trois états. Ce composant n'a jamais
  //  reçu la nouvelle source : il ne l'a même pas en props.
  //
  //  Mesuré sur le staging : six vacations confirmées sur sept, une seule
  //  ouverte (Carla). L'écran Bestätigungen disait « (1) », le badge du menu
  //  « 1 », et le Cockpit de la Geschäftsführung « 0/5 bestätigt · 5
  //  unbestätigt ». Le tableau de bord de la direction annonçait zéro pour
  //  cent alors que l'équipe avait répondu.
  //
  //  On demande désormais à la MÊME source que l'écran qui fait autorité.
  // ============================================================
  const bestC=useBestaetigung(week);
  const bilC=useMemo(()=>wochenBilanz(week,bestC.statusMap),[week,bestC.statusMap]);
  const confN=bilC.gruen, confGesamt=bilC.gesamt;
  const openA=antraege.filter(a=>a.status==="eingereicht");
  const unread=msgs.filter(m=>m.from==="ma"&&!m.rd).length;
  const warns=[];
  // 04.09.2026, règle (2) — C-1 : ces quatre-là nomment une Schicht qui vit dans
  // le Wochenplan. Chacune part avec son écran, comme les six familles plus bas.
  if(week){S.doppel.forEach(d=>warns.push({t:`Doppelschicht (Gemeldet): ${d.name} am ${tt(DAYS[d.tag])}`,c:C.amber,ziel:{view:"plan"}}));
    E.forEach(e=>{const a=isAbsent(abs,e.name,dayDate(week.monday,e.tag));
      if(a)warns.push({t:`${e.name} ist am ${tt(DAYS[e.tag])} ${a==="Krank"?"krankgemeldet":"abwesend ("+a+")"} — aber eingeplant (${e.baustelle})`,c:C.red,ziel:{view:"plan"}});});
    blockDays(week).filter(b=>b.kritisch).forEach(b=>warns.push({t:`Kritisch: ${b.name} (${tt(DAYS[b.tag])})`,c:C.red,ziel:{view:"plan"}}));
    S.pend.forEach(b=>warns.push({t:`Ausfall OHNE Entscheidung (bezahlt/unbezahlt): ${b.name} (${tt(DAYS[b.tag])}) — zählt bis dahin nirgends`,c:C.red,ziel:{view:"plan"}}));
    // ============================================================
    //  SCÉNARIOS S006/S007 (campagne 150, 08.08) — LE TEMPS DE TRAVAIL NE
    //  REMONTAIT PAS.
    //
    //  `arbzgMap` calcule depuis longtemps les deux infractions de l'ArbZG :
    //  plus de 10 h sur une journée (§3) et moins de 11 h de repos entre
    //  deux vacations (§5). Trois endroits la lisent — mais AUCUN ne la
    //  nomme ici : sur le Kasten elle ne produit qu'un ⚠ muet (« Hinweis:
    //  Zertifikat / Arbeitszeit prüfen »), et le détail n'apparaît qu'une
    //  fois le Kasten OUVERT.
    //
    //  Mesuré sur le staging : Dora finit samedi 22:00 et reprend dimanche
    //  06:00 — huit heures de repos. Emil enchaîne treize heures. Le Cockpit
    //  annonçait « 1 Warnung », et c'était la double affectation. Les deux
    //  infractions au code du travail n'étaient nulle part.
    //
    //  Un planificateur qui n'ouvre pas le Kasten ne les voit jamais. Elles
    //  rejoignent donc la liste des conflits du jour, nommées.
    // ============================================================
    {const az=arbzgMap(week);
     for(const [cle,motifs] of Object.entries(az)){
       const i=cle.lastIndexOf("|");if(i<0)continue;
       const nm=cle.slice(0,i),d=+cle.slice(i+1);
       // 04.09.2026, règle (2) — C-1 : chaque avertissement porte SON écran.
       for(const m of motifs)warns.push({t:`Arbeitszeit: ${nm} am ${tt(DAYS[d])} — ${m===">10h"?tt("mehr als 10 Stunden an einem Tag"):tt("weniger als 11 Stunden Ruhe zur vorherigen Schicht")}`,c:C.red,ziel:{view:"plan"}});}}}
  (qualis||[]).forEach(qq=>{if(!qq.ablauf)return;const dl=Math.floor((revDate(qq.ablauf)-today0())/86400000);
    if(dl<30){const nm=data.stammdaten.mitarbeiter.find(m=>m.id===qq.maId)?.name||"?";
      warns.push({t:dl<0?`Nachweis ABGELAUFEN: ${qq.name} — ${nm}`:`Nachweis läuft in ${dl} Tagen ab: ${qq.name} — ${nm}`,c:dl<0?C.red:C.amber,ziel:{view:"stamm"}});}});
  msgs.filter(m=>m.from==="ma"&&!m.rd&&msgTopic(m)==="problem").forEach(m=>
    warns.push({t:`⚠ Problem gemeldet — ${m.name}: ${m.text.replace(/^⚠?\s*PROBLEM\s*·?\s*/i,"").slice(0,90)}`,c:C.red,ziel:{view:"msgs"}}));
  // Test final 09.08 · S-075 : le cockpit savait nommer le problème REMONTÉ par
  // un Mitarbeiter (ligne au-dessus) et ignorait celui que l'Einsatzleitung
  // constate elle-même. Une Schicht marquée « Problem » reste sur cet écran
  // tant que le statut tient — la notification se lit une fois, le radar dure.
  problemSchichten(week).forEach(b=>
    warns.push({t:`🚧 ${tt("Schicht auf Problem-Status")}: ${b.name} — ${tt(DAYS[b.tag])}${b.uhrzeit?` · ${b.uhrzeit}`:""} — ${tt("Ursache klären")}`,c:C.red,ziel:{view:"plan"}}));
  msgs.filter(m=>m.from==="ma"&&!m.rd&&m.text&&m.text.startsWith("✋ ABSAGE")).forEach(m=>
    warns.push({t:`${m.text.slice(0,110)} — ${m.name}`,c:C.amber,ziel:{view:"msgs"}}));
  if(week)E.forEach(e=>{const m=maByName(data.stammdaten,e.name);const dd=dayDate(week.monday,e.tag);
    if(m&&dd&&((verf||{})[m.id]||{})[isoDay(dd)]==="nein")
      warns.push({t:`Verfügbarkeits-Konflikt: ${e.name} hat ${tt(DAYS[e.tag])} als „kann nicht“ gemeldet — ist aber eingeplant (${e.baustelle})`,c:C.red,ziel:{view:"plan"}});});
  const bdays=(data.stammdaten.mitarbeiter||[]).filter(m=>{if(!m.geburtstag)return false;
    const b=new Date(m.geburtstag);return !isNaN(b)&&b.getDate()===now.getDate()&&b.getMonth()===now.getMonth();});
  const istOffen=Object.entries(ist||{}).filter(([,r])=>r&&r.st==="offen");
  bdays.forEach(m=>{const age=now.getFullYear()-new Date(m.geburtstag).getFullYear();
    warns.unshift({t:`🎂 Heute hat ${m.name} Geburtstag (${age}) — die App gratuliert automatisch in seiner Sprache.`,c:"#C29A4B"});});
  const seen=new Set();const uw=warns.filter(w=>!seen.has(w.t)&&seen.add(w.t));
  // ============================================================
  //  04.09.2026, règle (2) de Wilfrid — C-1. « Vérifier toutes les tuiles :
  //  si c'est cliquable, ouvrable, etc. » Les lignes de WARNUNGEN & KONFLIKTE
  //  nommaient une Schicht, un Nachweis ou un message PRÉCIS et ne menaient
  //  nulle part — deux lignes plus bas, les mêmes faits avaient leur bouton.
  //  Chaque avertissement porte désormais son `ziel` ; celui qui n'en a pas
  //  (anniversaire) s'ouvre au moins en lecture, jamais dans le vide.
  // ============================================================
  const oeffneWarnung=async(w)=>{
    if(w&&w.ziel&&w.ziel.view)return goto(w.ziel.view,w.ziel.view==="plan"?twi:undefined);
    await frage({titel:tt("Warnung"),text:w&&w.t,gefahr:false,okLabel:tt("Schließen")});};
  return(<div>
    <div className="cock-head">
      <div><div className="cock-date">{now.toLocaleDateString(activeLocale(),{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}</div>
        <div className="cock-sub">{week?weekLabel(week):tt("Keine Woche für heute angelegt")}</div></div>
      {week&&<Ring pct={confGesamt?confN/confGesamt:0} label={`${confN}/${confGesamt} bestätigt`}/>}
    </div>
    <div className="kpis big">
      <Kpi l="Einsätze heute" v={heute.length} c={C.prim} ic={I.clock}/>
      <Kpi l="Schichten Woche" v={S?S.schichten:0}/>
      <Kpi l="Netto-h Woche" v={S?fmtH(S.net):"0:00"} c={C.prim}/>
      {/* C-2 : les deux `goto` existaient déjà quinze lignes plus bas — ce n'est
          pas une invention, c'est le même geste posé sur la tuile qui l'annonce. */}
      <Kpi l="Offene Anträge" v={openA.length} c={openA.length?C.amber:C.slate} ic={I.inbox} onOpen={()=>goto("antr")}/>
      <Kpi l="Neue Mitteilungen" v={unread} c={unread?C.amber:C.slate} ic={I.mail} onOpen={()=>goto("msgs")}/>
      <Kpi l="Unbestätigt" v={week?confGesamt-confN:0} c={(week&&confGesamt-confN)?C.amber:C.slate}/>
      <Kpi l="Kritisch" v={S?S.kritisch:0} c={S&&S.kritisch?C.red:C.slate} ic={I.alert}/>
      <Kpi l="Warnungen" v={uw.length} c={uw.length?C.red:C.green}/>
    </div>
    <div className="cock-cols">
      <Sec n="☀" t="HEUTE IM EINSATZ" actions={week&&<button className="linkbtn" onClick={()=>goto("plan",twi)}>{tt("Woche öffnen →")}</button>}>
        {heute.length?heute.map((e,i)=>(<div key={i} className="drow">
          <span className="time-pill">{e.uhrzeit||"—"}</span><span className="b w150">{e.name}</span>
          <span className="tagfn">{e.funktion}</span><span className="grow fns">{e.baustelle}</span>
          {isSakraFn(e.funktion)&&<span className="sakra-chip">{tt("⭐ Sakra")}</span>}
          {(()=>{const a=(anwesen||{})[e.id];if(!a)return null;
            const l=a.st==="vorort"?"🟢 vor Ort":a.st==="unterwegs"?"🚗 unterwegs":"🏁 Feierabend";
            return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{l}</span>;})()}
          {e.auto&&<span title={tt("Fahrzeug")}>🚗</span>}{e.kritisch&&<span className="wchip red">{tt("kritisch")}</span>}
        </div>)):<Empty>{week?tt("Heute keine Einsätze."):tt("Für heute ist keine Woche angelegt.")}</Empty>}
      </Sec>
      <Sec n="⚠" t="WARNUNGEN & KONFLIKTE">
        {uw.length?uw.map((w,i)=><div key={i} className="warnrow klickbar" style={{borderLeftColor:w.c}}
            role="button" tabIndex={0} title={w.t} onClick={()=>oeffneWarnung(w)}
            onKeyDown={(ev)=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();oeffneWarnung(w);}}}>{w.t}</div>)
          :<div className="okrow">{I.check}<span>{tt("Keine Konflikte — sauber geplant.")}</span></div>}
        {openA.length>0&&<button className="linkbtn mt" onClick={()=>goto("antr")}>{openA.length} {tt("offene Anträge ansehen →")}</button>}
        {unread>0&&<button className="linkbtn mt" onClick={()=>goto("msgs")}>{unread} {tt("neue Mitteilungen lesen →")}</button>}
      </Sec>
    </div>
    {week&&S&&["master","chefin","einsatzleiter"].includes(drole||"")&&(()=>{
      const sent=withE.length>0&&withE.every(n=>(waState||{})[wKey(week.tag,n)]);
      const ok={gesendet:sent,bestaetigt:withE.length>0&&confN===withE.length,ln:S.oLN===0,re:S.oRE===0};
      const ab=!!(abschluss&&abschluss[week.tag]&&abschluss[week.tag].abgerechnet);
      const Chip=({on,l})=><span className={"wchip "+(on?"green":"amber")}>{on?"✓":"·"} {l}</span>; /* 04.09 (07 h), K-1923 : plus d encre en ligne — le theme sombre a son jeton */
      return(<Sec n="✔" t={`WOCHEN-ABSCHLUSS · ${week.tag}`}
        sub="Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.">
        <div className="drow"><Chip on={ok.gesendet} l="Plan gesendet"/><Chip on={ok.bestaetigt} l="alle bestätigt"/>
          <Chip on={ok.ln} l="LN komplett"/><Chip on={ok.re} l="RE komplett"/><Chip on={ab} l="abgerechnet"/>
          {/* 04.09.2026, règle (1) de Wilfrid — A1-15. La clôture comptable d'une
              semaine se posait et se DÉFAISAIT d'un seul doigt, sans un mot :
              une semaine déjà facturée redevenait ouverte en silence. La reprise
              part maintenant avec sa raison (motif obligatoire), la pose avec sa
              question. Les deux nomment la semaine. */}
          {["master","chefin"].includes(drole||"")&&<button className="linkbtn" onClick={async()=>{
            if(!setAbschluss)return;
            const a=ab
              ? await frage({titel:tt("Abrechnung dieser Woche zurücksetzen?"),text:weekLabel(week),
                  details:tt("Die Woche gilt danach wieder als NICHT abgerechnet."),gefahr:true,
                  okLabel:tt("Ja, zurücksetzen"),eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}})
              : await frage({titel:tt("Woche als abgerechnet markieren?"),text:weekLabel(week),
                  details:tt("Die Woche gilt danach als fertig abgerechnet."),gefahr:true,
                  okLabel:tt("Ja, markieren")});
            // avec `eingabe`, frage() rend {ok,text} ; sans, un booléen.
            if(!(ab?(a&&a.ok):a))return;
            setAbschluss({...(abschluss||{}),[week.tag]:{...((abschluss||{})[week.tag]||{}),
              abgerechnet:!ab,ts:new Date().toISOString(),
              ...(ab?{ruecksetzGrund:String((a&&a.text)||"")}:{})}});}}>
            {ab?tt("abgerechnet zurücksetzen"):tt("als abgerechnet markieren")}</button>}</div></Sec>);})()}
    {istOffen.length>0&&["master","chefin","einsatzleiter"].includes(drole||"")&&<Sec n="🕒" t={`IST-ZEITEN BESTÄTIGEN (${istOffen.length})`}
      sub={`Abweichung größer als ±${data.stammdaten.istToleranz||15} Min — bitte prüfen. Bestätigte Ist-Zeiten fließen in den Lohn.`}>
      {istOffen.map(([id,r])=>{const e=allEinsaetze(data).find(x=>x.id===id);
        return(<div key={id} className="drow"><span className="b w150">{e?e.name:id}</span>
          <span className="fns">{e?`${e.baustelle} · ${tt(DAYS_S[e.tag])}`:""}</span>
          <span className="mono">{tt("Plan")} {e?fmtH(e.net):""} {tt("→ Ist")} {r.von}–{r.bis} ({fmtH(netMinutes(r.von,r.bis))})</span>
          <span className="grow"/>
          {/* 04.09.2026, règle (1) + décision de la session (§F) — A1-16. Ces
              deux boutons décident d'un relevé d'heures qui ENTRE DANS LE LOHN.
              Le refus part avec sa raison ; l'acceptation nomme la personne et
              les heures qu'elle fait payer. */}
          <button className="linkbtn" onClick={async()=>{
            if(!await frage({titel:tt("Ist-Zeiten bestätigen?"),
              text:`${e?e.name:id} · ${r.von}–${r.bis} (${fmtH(netMinutes(r.von,r.bis))})`,
              details:tt("Die bestätigten Ist-Zeiten fließen in den Lohn dieses Monats."),
              gefahr:true,okLabel:tt("Ja, bestätigen")}))return;
            setIst({...ist,[id]:{...r,st:"ok"}});}}>{tt("bestätigen ✓")}</button>
          <button className="linkbtn" style={{color:C.red}} onClick={async()=>{
            const a=await frage({titel:tt("Ist-Zeiten ablehnen?"),
              text:`${e?e.name:id} · ${r.von}–${r.bis} (${fmtH(netMinutes(r.von,r.bis))})`,
              details:tt("Die gemeldeten Zeiten zählen dann nicht für den Lohn. Der Mitarbeiter wird benachrichtigt."),
              gefahr:true,okLabel:tt("Ja, ablehnen"),eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}});
            if(!a||!a.ok)return;
            setIst({...ist,[id]:{...r,st:"abgelehnt",motiv:String(a.text||"")}});}}>{tt("ablehnen")}</button></div>);})}
    </Sec>}
    {trend.wks.length>1&&<Sec n="↗" t={`TREND — LETZTE ${trend.wks.length} WOCHEN`}>
      <div className="fns" style={{fontSize:"var(--fs-xxs)",fontWeight:900,letterSpacing:".5px",marginBottom:2}}>{tt("NETTO-STUNDEN / WOCHE")}</div>
      <Spark values={trend.hs} color={C.prim} h={42}/>
      {trend.gw&&["master","chefin"].includes(drole||"")&&<><div className="fns" style={{fontSize:"var(--fs-xxs)",fontWeight:900,letterSpacing:".5px",margin:"10px 0 2px"}}>{tt("GEWINN / WOCHE (Rechnungen − Lohn − Kraftstoff)")}</div>
        <Spark values={trend.gw.map(x=>Math.max(0,x))} color={C.green} h={42}/>
        {trend.gw.some(x=>x<0)&&<div className="hint">{tt("Wochen mit Verlust erscheinen im Balken als 0 — Details im Gewinn-Cockpit.")}</div>}</>}
      <div className="spark-legend"><span>{trend.wks[0]?.tag||""}</span><span>{trend.wks[trend.wks.length-1]?.tag||""}</span></div>
    </Sec>}
  </div>);
}

// ---------- Wochenboard (Kalender-Ansicht · Phase 1) ----------
function wbStatus(D){
  if(!D)return"b";
  if(clean(D.kritisch).toUpperCase()==="JA")return"r";
  const s=clean(D.status);
  if(s==="Erfolgreich")return"g";
  if(s==="Problem"||s==="Ausfallschicht bezahlt")return"a";
  if(/^Ausfallschicht/i.test(s))return"r";
  if(s==="Storniert")return"x";
  return"b";
}
// Wochenplan « Atelier » : pastilles d'équipe + libellés de statut
const WM_AVA=["linear-gradient(135deg,#3C6598,#294B72)","linear-gradient(135deg,#3E7A4C,#255233)","linear-gradient(135deg,#7A5CA8,#4A3670)","linear-gradient(135deg,#B06A22,#7C4713)","linear-gradient(135deg,#B0893C,#7A5B20)","linear-gradient(135deg,#46616E,#2C3E46)"];
function wmInitials(n){if(!n)return"–";const p=String(n).trim().split(/\s+/).filter(Boolean);if(!p.length)return"–";return((p[0][0]||"")+(p.length>1?(p[p.length-1][0]||""):(p[0][1]||""))).toUpperCase();}
function wmAva(n){let h=0;const s=String(n||"");for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return WM_AVA[h%WM_AVA.length];}
// Le libellé de la pastille vient du STATUT RÉEL (lib/woche.js — même endroit
// que le catalogue STATUS, pour qu'ils ne puissent plus diverger), jamais de la
// classe de couleur. Le drapeau `kritisch` garde sa couleur et son ⚠ : ce n'est
// pas un statut, il ne s'affiche donc pas comme tel.
function WochenboardGrid({week,conf,bestVon,search,filters,maxH,qualis,arbzg,onOpen,onAddDay,onDelSchicht}){
  if(!week)return null;
  // n°400 : le mosaique ne decide plus tout seul ce qu'est un jour actif —
  // il lit la MEME autorite que le detail du Kasten, `toggleDay` et
  // `istLetzteSchicht` (lib/woche.js#tagAmBoard). Avant, il comptait
  // `titles[d]` en plus, et un Kasten d'un jour rendait DEUX cartes.
  const dayActive=(b,d)=>tagAmBoard(b,d);
  const span=(b)=>{const a=[];for(let d=0;d<7;d++)if(dayActive(b,d))a.push(d);return a;};
  const todayISO=isoDay(new Date());
  const days=Array.from({length:7},(_,d)=>({d,dt:dayDate(week.monday,d)}));
  const F=filters||{};const query=(search||"").trim().toLowerCase();
  const hasFilter=!!(query||F.status||F.kunde||F.ma||F.funktion||F.auto);
  const matchCard=(b,d)=>{const D=b.days[d];const tp=b.pers.map(p=>p.perDay[d]);
    if(query){const hay=[b.titles[d],b.titles.find(Boolean),D.kunde,D.anr,D.tp,D.ap,b.rechnr,
      ...tp.flatMap(pd=>[pd.gemeldet,pd.abgerechnet,pd.funktion]),...(b.mat||[]).map(m=>m.name)].map(x=>clean(x)).join(" ").toLowerCase();
      if(!hay.includes(query))return false;}
    if(F.status&&clean(D.status)!==F.status)return false;
    if(F.kunde&&clean(D.kunde)!==F.kunde)return false;
    if(F.ma&&!tp.some(pd=>clean(pd.gemeldet)===F.ma||clean(pd.abgerechnet)===F.ma))return false;
    if(F.funktion&&!tp.some(pd=>clean(pd.funktion)===F.funktion))return false;
    if(F.auto&&!tp.some(pd=>isX(pd.auto)&&(clean(pd.gemeldet)||clean(pd.abgerechnet))))return false;
    return true;};
  const card=(b,bi,d)=>{const D=b.days[d];const sp=span(b);
    // P2 : farbe = tri-état par (Schicht, Person) — règle verte (bestVon),
    // repli sur l'ancien state:conf (semaine entière) sans le module.
    const team=b.pers.map((p,pi)=>({pd:p.perDay[d],pi})).filter(({pd})=>clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion))
      .map(({pd,pi})=>({fn:clean(pd.funktion),nm:clean(pd.gemeldet||pd.abgerechnet),auto:isX(pd.auto),
        maId:clean(pd.maId)||clean(pd.abMaId),   // n155 : l identifiant voyage avec le nom
        farbe:bestVon?bestVon(bi,d,pi):null}));
    const names=team.map(t=>t.nm).filter(Boolean);const dd=dayDate(week.monday,d);
    const warn=team.some(t=>t.nm&&((qualis?expiredCerts(qualis,t.nm,dd,t.maId).length:0)||arbzgHinweise(arbzg,t.nm,d).length));
    return{bi,cls:wbStatus(D),status:clean(D.status),title:clean(b.titles[d])||b.titles.find(Boolean)||"—",kunde:clean(D.kunde),anr:clean(D.anr),uhrzeit:clean(D.uhrzeit),warn,
      // n°326 : la carte lit ce que le geste va lire — le libellé du « × »
      // ne peut plus promettre une Schicht quand la cascade attend derrière.
      letzte:istLetzteSchicht(b,d),
      // n°173 : la plage ne se résume pas à son premier et son dernier jour —
      // « durchgehend » ne se dit que si les jours se suivent VRAIMENT.
      team,...(()=>{const s=tagesSpanne(sp);
        return{multi:s.mehrtaegig,from:s.von,to:s.bis,tage:s.anzahl,durchgehend:s.durchgehend};})(),
      names:names.length,
      confd:bestVon?team.filter(t=>t.nm&&t.farbe==="gruen").length
        :names.filter(n=>conf&&conf[wKey(week.tag,n)]).length,
      ln:isX(D.ln),re:isX(D.re),lo:isX(D.lo)};};
  const grid=days.map(({d})=>{const list=[];(week.blocks||[]).forEach((b,bi)=>{if(dayActive(b,d)&&matchCard(b,d))list.push(card(b,bi,d));});return list;});
  const totalMatch=grid.reduce((s,l)=>s+l.length,0);
  const mon=days[0].dt,sun=days[6].dt;const kw=mon?isoWeek(mon):"";
  const fmt=(dt)=>dt?dt.toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"}).replace(/\.$/,""):"";
  // ============================================================
  //  15.08 · DÉFAUT n°164 — L'ANNÉE ÉTAIT COLLÉE AU JOUR.
  //
  //  L'en-tête affichait « Sonntag 16.082026 » en allemand et « Dimanche
  //  16/082026 » en français : `${fmt(sun)}${sun.getFullYear()}`, sans le
  //  moindre séparateur. Présent dans les SIX langues, depuis toujours.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit : `fmt` produit
  //  déjà une date LOCALISÉE (10.08 · 10/08), et l'année était recollée à la
  //  main par-dessus. Or le séparateur d'une date n'est pas une constante :
  //  il appartient à la locale, qui le connaît. On le lui redemande donc,
  //  en formatant la date COMPLÈTE d'un seul geste.
  // ============================================================
  const fmtJahr=(dt)=>dt?dt.toLocaleDateString(activeLocale(),
    {day:"2-digit",month:"2-digit",year:"numeric"}).replace(/\.$/,""):"";
  return(<div className="wm no-print">
    <div className="wm-head"><span className="wm-kw">{tt("KW")} {kw}</span>
      <span className="wm-range">{mon?`${tt(DAYS[0])} ${fmt(mon)} – ${tt(DAYS[6])} ${fmtJahr(sun)}`:""}</span>
      {hasFilter&&<span className="wm-found">{totalMatch} {tt("Treffer")}</span>}</div>
    <div className="wm-scroll" style={maxH?{maxHeight:maxH+"px"}:undefined}><div className="wm-grid">
      {days.map(({d,dt},di)=>{const cards=grid[di];
        return(<div key={d} className={"wm-col"+(d>=5?" we":"")+(dt&&isoDay(dt)===todayISO?" today":"")}>
          <div className="wm-dh"><span className="wm-n">{dt?String(dt.getDate()).padStart(2,"0"):""}</span><span className="wm-d">{tt(DAYS_S[d])}</span>{dt&&isoDay(dt)===todayISO&&<span className="wm-today">{tt("Heute")}</span>}</div>
          {cards.map(c=>(
            <div key={c.bi} className={"wm-card st-"+c.cls} role="button" tabIndex={0}
              onClick={()=>onOpen(c.bi)} onKeyDown={e=>{if(e.key==="Enter")onOpen(c.bi);}}>
              <span className="wm-spine"/>
              {c.multi&&<span className="wm-span">⇥ {tt(DAYS_S[c.from])}–{tt(DAYS_S[c.to])} · {c.durchgehend?tt("durchgehend"):`${c.tage} ${tt("Tage")}`}</span>}
              <div className="wm-top">
                <span className="wm-name">{c.title}</span>
                {statusLabel(c.status)&&<span className={"wm-state st-"+c.cls}><span className="wm-sd"/>{tt(statusLabel(c.status))}</span>}
                {/* n°160 : la marque se pose CONTRE le statut démenti — c'est
                    cette carte-là qui affiche encore « AUSFALL · UNBEZAHLT ». */}
                <RichtigstellungMarke bezug={{weekTag:week.tag,bi:c.bi,tag:d}}/>
                {c.warn&&<span className="wm-warn" title={tt("Hinweis: Zertifikat / Arbeitszeit prüfen")}>⚠</span>}
                {onDelSchicht&&<button className={"wm-del"+(c.letzte?" kaskade":"")}
                  title={c.letzte?tt("Letzte Schicht dieses Kastens — löscht die Baustelle in der ganzen Anwendung"):tt("Schicht löschen")}
                  onClick={e=>{e.stopPropagation();onDelSchicht(c.bi,d);}}>{tt("×")}</button>}
              </div>
              <div className="wm-meta">{c.uhrzeit&&<b>{c.uhrzeit}</b>}{c.uhrzeit&&(c.kunde||c.anr)&&<i className="wm-dot"/>}{c.kunde&&<span className="wm-kunde">{c.kunde}</span>}{c.anr&&<span className="wm-anr">{c.anr}</span>}</div>
              {c.team.length>0&&<div className="wm-crew">{c.team.map((t,i)=>(
                <div key={i} className="wm-crow"><span className="wm-ava" style={{backgroundImage:wmAva(t.nm||t.fn)}}>{wmInitials(t.nm)}</span>
                  <span className="wm-ci"><b className={t.nm&&t.farbe?"bst-nm-"+t.farbe:""}>{t.nm||tt("(offen)")}</b><em>{t.fn||"—"}</em></span>{t.auto&&<span className="wm-car">🚗</span>}</div>))}</div>}
              <div className="wm-foot">
                <span className="wm-ticks"><span className={"wm-tick"+(c.ln?" on":"")}>LN</span><span className={"wm-tick"+(c.re?" on":"")}>RE</span><span className={"wm-tick"+(c.lo?" on":"")}>LO</span></span>
                <span className={"wm-conf"+(c.names&&c.confd===c.names?" done":"")}>{c.names&&c.confd===c.names?"✓ ":""}{c.confd}/{c.names}</span>
              </div>
            </div>))}
          {/* 05.09.2026 — S20 (la Schicht sur le bord du mois). LE GESTE QUI
                CRÉE UNE SCHICHT N'ÉTAIT PAS UN BOUTON. Cette tuile « ＋
                Baustelle » est LE chemin de création d'un Kasten sur un jour
                donné (`addForDay` : bloc neuf + 07:00-15:00 + ouverture du
                Kasten) — et c'était un `div role="button" tabIndex=0` qui
                n'écoutait QUE la touche Entrée. Trois conséquences mesurées :
                (1) au clavier, la barre d'espace — le geste normal sur un
                bouton, WAI-ARIA button pattern — ne créait rien ; (2) aucune
                énumération de boutons (lecteur d'écran, sonde SCHIRM) ne
                voyait le geste : la remesure S20 a conclu « aucun bouton de
                création dans le Wochenplan » et n'a donc pas pu jouer la
                création de BS-KETTE-NACHT ; (3) en lecture seule (`onAddDay`
                nul) la tuile restait cliquable-en-apparence et ne faisait
                rien. Un vrai `<button>` rend les trois : Entrée ET Espace, un
                nom accessible, et un refus que le navigateur porte lui-même.
                05.09.2026, S04 : ce commentaire était posé DANS l'expression
                de retour du `.map` — une accolade de commentaire suivie du
                `<button>` : deux expressions collées dans un `=>( … )`,
                et le fichier ne se parsait plus du tout
                (« Unexpected token key », l. 2965). L'app entière ne se
                compilait pas. Un commentaire JSX n'est valide qu'en position
                d'ENFANT ; il remonte donc ici, au-dessus du `.map`. */}
          {!hasFilter&&Array.from({length:Math.max(0,3-cards.length)}).map((_,i)=>(
            <button key={"e"+i} type="button" className="wm-slot" disabled={!onAddDay}
              style={{font:"inherit",color:"inherit"}} title={tt("Baustelle hinzufügen")}
              onClick={()=>onAddDay&&onAddDay(d)}>
              <span className="wm-slot-ic">＋</span><span className="wm-slot-t">{tt("Baustelle")}</span></button>))}
          {!hasFilter&&cards.length>=3&&onAddDay&&<button className="wm-add no-print" onClick={()=>onAddDay(d)}>+ {tt("Schicht")}</button>}
          {hasFilter&&!cards.length&&<div className="wm-free">—</div>}
        </div>);})}
    </div></div>
  </div>);
}

// ---------- PLAN (editierbar · Gemeldet/Abgerechnet · Treffpunkt/Ansprechpartner) ----------
// Hinweise (KEIN Blocker): abgelaufene Zertifikate + Arbeitszeitgesetz (11h Ruhe, >10h)
// Combien de candidats l'assistant MONTRE. Lu par le rendu ET par le
// comparatif de strategie (U7.1) : deux 10 recopies auraient diverge au
// premier reglage, et la puce aurait juge un ecran qui n'existe plus.
const VU_KANDIDATEN=10;
// ============================================================
//  03.09.2026 — WILFRID TRANCHE (Q27) : LA DATE DE BASCULE DE L'IST-ZEIT.
//
//  Q21 a tranché que LES HEURES DU PLAN NE COMPTENT PAS COMME RÉEL. Le chip
//  « Abschluss-Ampel » du Wochenplan (Kasten) faisait pourtant l'inverse : son
//  `zeitenErfasst` valait le SEUL contrôle de FORMAT de la case `uhrzeit`
//  (`/^\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}$/`) — c'est-à-dire l'heure
//  PLANIFIÉE, saisie avant la Schicht. Un « 07:00-15:00 » tapé le lundi
//  rendait donc l'Ampel verte le samedi, sans qu'une seule heure réelle ait
//  jamais été déclarée. Le point rouge « Ist-Zeiten fehlen — die Schicht
//  zählt sonst 0 Stunden » d'`abschlussAmpel` ne pouvait littéralement pas
//  se déclencher depuis cet écran.
//
//  POURQUOI UNE DATE, et pas un basculement sec. Rendre l'exigence
//  rétroactive repeindrait en ROUGE toutes les semaines déjà closes de
//  l'historique — des mois de Schichten dont personne ne peut plus saisir
//  l'Ist-Zeit, et dont la paie est déjà payée. Une Ampel rouge sur du passé
//  irréparable ne dit rien à personne : elle apprend seulement à ignorer la
//  couleur. La règle nouvelle ne vaut donc QUE pour les jours à partir du
//  01.09.2026 — le premier jour du mois en cours au moment de la décision,
//  donc le premier mois entier que la maison peut encore tenir. Avant :
//  l'ancien contrôle de format, inchangé, mot pour mot.
//
//  MESURE. Semaine du 31.08 au 06.09.2026 : le lundi 31.08 garde l'ancienne
//  règle (format seul) ; les six jours du 01.09 au 06.09 exigent une Ist-Zeit
//  en table `ist` — 1 jour à l'ancienne, 6 à la neuve.
// ============================================================
// ============================================================
//  03.09.2026 (14 h) — LA CONSTANTE N'A PLUS DE JUMEAU.
//
//  Elle était écrite DEUX fois, mot pour mot : ici, et
//  `modules/durchfuehrung/abschluss.js` l.32. Deux littéraux pour une seule
//  décision, c'est une divergence en attente : le jour où la maison recule
//  la bascule, l'un des deux écrans garde l'ancienne date et l'Ampel du plan
//  contredit l'Ampel de la Durchführung — le défaut R10, mot pour mot, dans
//  l'autre sens. La VÉRITÉ vit dans le module (c'est lui qui juge l'Ist-Zeit
//  au fond) ; App.jsx la LIT et la ré-exporte, pour que les appelants du
//  legacy n'aient rien à changer.
// ============================================================
export { ISTZEIT_PFLICHT_AB };
function PlanEdit({data,week,wi,updateWeek,addWeek,copyWeek,hinweise,setHinweise,conf,antraege,toast,fin,fuelwk,drole,verf,ist,qualis,lnState,setLnState,rechnreg,planZiel,setStammdaten,setIst,setQualis}){
  // 03.09.2026 (R08/A6) — LES POSTES OUVERTS A L'INSTANT, PAR CLE
  // `${week.tag}:${bi}:${pi}:${d}`. Depuis Q25 la ligne neuve est entierement
  // vide, et le corps de la table ne montre que ce qui porte quelque chose CE
  // jour-la : sans cet ensemble, « + Mitarbeiter » n'ouvrait plus aucun champ.
  // Il est d'ECRAN et n'est jamais serialise — un rechargement efface les
  // postes restes vides, et aucune ligne fantome ne s'installe dans le plan
  // (K-0079, les seize « (offen) »). Les index sont stables : `delP` ne fait
  // JAMAIS de splice au milieu (les Bestaetigungen sont clees par position),
  // il ne retire que les dernieres lignes vides — une cle perimee ne peut donc
  // pas designer la ligne d'un autre.
  const[frischeZeilen,setFrischeZeilen]=useState(()=>new Set());
  const[newMon,setNewMon]=useState("");
  const[freiOpen,setFreiOpen]=useState({});
  // E2 : quel candidat a son detail de score ouvert (un seul a la fois).
  const[warumOffen,setWarumOffen]=useState(null);
  const[search,setSearch]=useState("");
  const[openBi,setOpenBi]=useState(null);
  // La question posée par la miniature avant de supprimer une Schicht
  // (Wortlaut 25.07, 28) — null tant que personne ne demande rien.
  const[loeschFrage,setLoeschFrage]=useState(null);
  const[mosaicH,setMosaicH]=useState(300);
  // NIVEAU 1 (décision 08.08.2026) : une Stellungnahme ouverte suit L'HOMME,
  // pas le chantier. La Disposition la voit partout où elle le planifie, y
  // compris sur une autre Baustelle. Jamais bloquant, jamais montré au MA.
  const notation=useNotation();
  // P6 : Baustellen-Postfach ouvert depuis le Kasten (modal, LECTURE) — dossier
  // complet du chantier (LN, RE, Tankbelege, conso, matériel, photos, Ereignisse).
  const[postfachBi,setPostfachBi]=useState(null);
  // A3 : « Material geplant » n'est émise qu'une fois par Schicht-Tag et par
  // session (dédup — la saisie caractère par caractère ne spamme pas la cloche).
  const matNotifiziert=useRef(new Set());
  const zuweisNotifiziert=useRef(new Set()); // dédup notif « MA planifié » (weekTag:bi:d:maId)
  const aendNotifiziert=useRef(new Set());   // dédup notif « Schicht geändert » (weekTag:bi:d)
  const entferntNotifiziert=useRef(new Set()); // dédup notif « aus Schicht entfernt » (weekTag:bi:d:pi:maId)
  // ============================================================
  //  05.09.2026 · S77 — LE KASTEN QUE LA CASCADE N'AVAIT PAS ENCORE EMPORTÉ.
  //
  //  MESURÉ à l'écran (scénario S77, 05.09) : « LÖSCHEN » confirmé, le corps
  //  de page portait ENCORE « P-KETTE-S77 » 1,5 s plus tard. Ce n'est pas la
  //  sonde qui lit mal : `delB` ne retire le Kasten des `weeks` qu'APRÈS
  //  `baustelleSidecarsLoeschen` — ~50 magasins KV, binaires compris. Pendant
  //  tout cet intervalle le Kasten reste affiché, et son « × » reste
  //  CLIQUABLE : un second clic rouvre la boîte et peut lancer une DEUXIÈME
  //  cascade sur le même plan. Le récit l'exige au bord (2) : « une seule
  //  cascade, pas deux ».
  //
  //  Deux manques, un remède. Le verrou est SYNCHRONE (leçon du n°118,
  //  `bstLaufend` l. ~11776 : un `useState` s'arme au rendu SUIVANT, et les
  //  deux clics partent dans le même tick) ; l'état, lui, est visible — la
  //  maison dit qu'elle travaille au lieu de montrer un Kasten intact.
  // ============================================================
  const loeschLaeuft=useRef(new Set());
  const[loeschtBi,setLoeschtBi]=useState(null);
  const[filters,setFilters]=useState({status:"",kunde:"",ma:"",funktion:"",auto:false});
  const[filterOpen,setFilterOpen]=useState(false);
  const maNames=data.stammdaten.mitarbeiter.map(m=>m.name);
  const kundenStamm=useMemo(()=>[...new Set((data.stammdaten.kunden||[]).map(clean).filter(Boolean))],[data.stammdaten.kunden]);
  const kundeMerken=(v)=>{const n=clean(v);if(!n||kundenStamm.some(k=>k.toLowerCase()===n.toLowerCase())||!setStammdaten)return;
    setStammdaten({...data.stammdaten,kunden:[...kundenStamm,n]});toast&&toast(`✓ ${n} · ${tt("Kunde zu Stammdaten hinzugefügt")}`);};
  const abs=useMemo(()=>buildAbsences(antraege),[antraege]);
  const arbzg=useMemo(()=>arbzgMap(week),[week]);
  // Gemeinsame Material-Stammdaten/QR-Quelle: Planung, Bestand und Scanner
  // verwenden dieselben Artikel-IDs. Freie Altwerte bleiben sichtbar.
  const planMat=useMaterial();
  const vw=useVerwaltung(); // Bloc 9 : documents obligatoires -> verrou de planification
  const matCatalog=useMemo(()=>[...new Set([
    ...(planMat.inventar||[]).map(a=>clean(a.name)),
    ...(data.weeks||[]).flatMap(w=>(w.blocks||[]).flatMap(b=>(b.mat||[]).map(m=>clean(m.name)))),
  ].filter(Boolean))].sort((a,b)=>a.localeCompare(b)),[planMat.inventar,data.weeks]);
  // Synchro Wochenplanung ↔ Material-QR : ce qui est ACTUELLEMENT dehors (scans)
  // s'affiche sur la box du chantier — même source que Material-Verfolgung.
  const qrDraussenAlle=useMemo(()=>offeneRueckgaben(planMat.inventar,planMat.bewegungen,data.weeks,new Date(),planMat.rueckgaben),
    [planMat.inventar,planMat.bewegungen,data.weeks,planMat.rueckgaben]);
  // P2 : tri-état lecture seule pour le Wochenboard (règle verte —
  // vert = bestätigt à la version courante ; les heures « bestätigt »
  // ne comptent QUE le vert ; les totaux computeWeek/Lohn restent inchangés).
  const best=useBestaetigung(week);
  // Wortlaut 23.07 (11) : le planner voit le FUHRPARK en planifiant —
  // Führerschein, voiture privée/de firme, véhicules encore verfügbar.
  const fpk=useFuhrpark();
  // Cahier §9 (Bloc 3.1) : la 🏠 à côté de chaque Mitarbeiter du plan —
  // où dort-il ce jour-là, d'après le module Unterkunft.
  const ukQ=useQuery({queryKey:UNTERKUNFT_QK,queryFn:()=>unterkunftRepository.liste()});
  const unterkuenfte=ukQ.data||[];
  // n°254 : la colonne 🏠 doit dire « si c'est abgelaufen » (Wortlaut 06.08), et
  // depuis le n°253 c'est le CONTRAT qui le sait — pas le champ de la fiche.
  // MEME clé de cache que le module Unterkunft (UnterkunftBereich l. 32) : une
  // seule lecture, pas une seconde source de vérité dans le monolithe. Si la
  // requête échoue, la liste reste vide et le terme retombe sur la fiche —
  // le doute ne fait pas taire l'infobulle.
  const ukVertragQ=useQuery({queryKey:["unterkunft","vertraege"],queryFn:()=>unterkunftVertragRepository.liste()});
  const ukVertraege=ukVertragQ.data||[];
  // REVUE 08.08 (§3.1) : sans les Zuordnungen, « places libres » compterait
  // les lits promis à une autre Baustelle — on proposerait une solution qui
  // n'existe pas. Mieux vaut ne rien proposer que proposer du vide.
  // U4.3 · LA MATRICE A ENFIN UN ENDROIT OU VIVRE.
  // `vw.distanzMatrix` n'a JAMAIS existe : `useVerwaltung()` ne rend pas ce
  // champ. Le `|| {}` en faisait un objet vide a chaque rendu, donc
  // `planungsDistanz` repondait toujours « Entfernung nicht berechnet » — et
  // le motif avait l'air d'un manque de donnees alors que c'etait un manque
  // de MAGASIN. Six unites inertes pour un champ qui n'existait pas.
  const distQ=useQuery({queryKey:DISTANZ_QK,queryFn:()=>distanzRepository.lesen()});
  const distanzMatrix=distQ.data||{};
  // U7.4 · L'HISTORIQUE DES BAREMES. Je passais `baremAnzeige([])` — une liste
  // vide EN DUR, faute d'endroit ou la ranger. Le bandeau disait donc vrai,
  // mais une verite qui ne pouvait jamais changer : c'est une autre facon de
  // ne rien dire.
  const baremQ=useQuery({queryKey:BAREM_QK,queryFn:()=>baremRepository.lesen()});
  const baremHistorie=baremQ.data||[];
  // U3.4 · LES REPONSES. Seul le FIL est persiste — la detection se recalcule
  // depuis les faits a chaque affichage. Ce qui doit survivre, c'est ce que
  // des humains ont dit : une reponse ne se recalcule pas.
  const faedenQ=useQuery({queryKey:FAELLE_QK,queryFn:()=>faelleRepository.lesen()});
  const faelleFaeden=faedenQ.data||{};
  const ukZuordQ=useQuery({queryKey:["unterkunft","zuordnungen"],
    queryFn:()=>unterkunftZuordnungRepository.liste()});
  const ukZuordnungen=ukZuordQ.data||[];

  // ============================================================
  //  E5/E9 · LES CINQ BRIQUES DE COUT D'UNE JOURNEE DE BLOC.
  //
  //  UNE SEULE PORTE (G1). La puce du Kasten et le bandeau « optimierbar »
  //  lisent le MEME calcul : deux calculs auraient fini par se contredire, et
  //  c'est precisement une contradiction de ce genre qu'un optimiseur
  //  transforme en decision. Aucune regle nouvelle ici — l'assemblage des
  //  donnees maison, puis `schichtKosten` (U5.1) qui juge. La regle vit dans
  //  le module, pas dans ce fichier.
  // ============================================================
  const tagesKosten=(b,d,dd)=>{
    const team=(b.pers||[]).filter(p=>{const pd=p.perDay[d];
      return clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion);});
    if(!team.length)return null;
    const vma=vmaRegel(data.stammdaten);
    // `dd` ARRIVE ICI COMME OBJET Date, pas comme chaine ISO — les deux
    // appelants passent `dayDate(...)`. `dd+"T00:00:00"` concatenait donc
    // « Mon Aug 03 2026 … T00:00:00 », soit une Date invalide, donc
    // `tageImMonat` = NaN, donc un montant NaN.
    //
    // ET LE PIRE N'ETAIT PAS LE NaN. `schichtKosten` traite un montant non
    // fini comme inconnu — mais il reprend MON motif, qui disait
    // « Monatsmiete auf die Tage des Monats verteilt ». L'ecran affichait donc
    // « unbekannt » avec l'explication d'un calcul QUI N'AVAIT PAS EU LIEU.
    // Un motif de reussite colle sur un echec : le lecteur croit comprendre.
    const jt=new Date(dd);
    const tageImMonat=new Date(jt.getFullYear(),jt.getMonth()+1,0).getDate();
    // L'HORAIRE VIT SUR LE JOUR DU BLOC, pas sur la cellule de la personne —
    // `weekEinsaetze` le lit ainsi (woche.js:245). Ma premiere version cherchait
    // `pd.von`/`pd.bis`, qui n'existent pas : le Lohn sortait a 0 pour TOUS les
    // blocs, et la puce annoncait « ca. 0.00 EUR » comme si la journee etait
    // gratuite. Le banc ne pouvait pas le voir : schichtKosten recevait un 0
    // parfaitement valide. C'est l'ecran qui mentait, pas le calcul.
    const[vonB,bisB]=splitUhrzeit(((b.days&&b.days[d])||{}).uhrzeit);
    const minB=(vonB&&bisB)?netMinutes(vonB,bisB):0;
    let lohnS=0,vmaS=0,ukS=0,ukTreffer=0,satzTreffer=0;
    // U5.2/U5.3 · LE KRAFTSTOFF, ENFIN CALCULABLE.
    // Il ne l'etait pas parce que la matrice n'avait aucun magasin — pas
    // parce que la regle manquait. Trois faits sont necessaires et tous
    // existent maintenant : la distance (U4.3), la consommation (U5.2) et le
    // prix au litre. Il en manque un, le poste sort du total en le disant.
    const preisL=+data.stammdaten.preis||0;
    let kmS=0,fahrer=0,fzVerbrauch=null;const wege=[];
    team.forEach(p=>{
      const pd=p.perDay[d];const m=personDerZelle(data.stammdaten,pd).ma;if(!m)return;
      const satz=rateFor(data.stammdaten,m.id,pd.funktion)||0;
      if(satz>0)satzTreffer++;
      lohnS+=satz*(minB/60);
      if(minB>=(+vma.abStunden||8)*60)vmaS+=(+vma.satz||0);
      const t=maUnterkunftAm(unterkuenfte,m.id,dd);
      if(t){ukTreffer++;ukS+=(kostenJeKopf(t.unterkunft,dd,ukZuordnungen)||0)/tageImMonat;}
      // SEULS CEUX QUI CONDUISENT consomment. Compter le trajet de chaque
      // passager multiplierait le carburant par la taille de l'equipe — et le
      // total aurait l'air precis. La colonne « mit Auto » existe depuis
      // toujours ; c'est elle qui dit qui prend le volant.
      if(!isX(pd.auto))return;
      const dist=planungsDistanz(distanzMatrix,
        {art:MATRIX_ART.MA_BAU,von:m.start,nach:b.addr});
      if(dist.km==null)return;
      fahrer++;kmS+=dist.km*2;   // aller-retour : la personne rentre le soir
      wege.push({name:m.name,km:dist.km*2,lage:dist.lage,grund:dist.grund});
      // LA CONSOMMATION DU VEHICULE REEL D'ABORD. `verbrauchJe100` classe la
      // moyenne maison en `geschaetzt`, et `darfRanken` la refuse — un total
      // bati dessus ne departagera jamais rien. La fiche du vehicule, elle,
      // est `berechnet`. On la cherche donc avant de se rabattre.
      const fz=(fpk.fahrzeuge||[]).find(f=>f&&f.mitarbeiterId===m.id);
      if(fz&&+fz.verbrauch>0&&fzVerbrauch==null)fzVerbrauch=fz;
    });
    // U5.1 · LE FAHRZEUGANTEIL. Le motif standard dit « Kein Kostenmodell fuer
    // diese Funktion » : l'app affirme donc depuis toujours qu'un modele de
    // couts DEVRAIT exister. Il n'existait pas — comme la matrice, c'etait un
    // magasin manquant, pas une regle manquante.
    //
    // Le modele le plus petit qui soit honnete : un COUT JOURNALIER PAR
    // VEHICULE, regle une fois (`sd.fahrzeugKostenTag`), multiplie par le
    // nombre de vehicules engages ce jour-la. Amortissement, assurance et
    // entretien sont des charges de POSSESSION : elles courent que le vehicule
    // roule ou non, donc les rapporter au jour et non au kilometre est ce que
    // fait n'importe quelle comptabilite.
    // Non regle -> 0 -> le poste reste inconnu AVEC son motif. On n'invente
    // aucun chiffre : on ouvre la case, on ne la remplit pas d'office.
    const fzTag=+data.stammdaten.fahrzeugKostenTag||0;
    const autosAmTag=team.filter(p=>isX(p.perDay[d].auto)).length;
    // U5.3 · LE TRAJET SE PARTAGE ENTRE CEUX QUI MONTENT DEDANS.
    // Le carburant est paye par le conducteur mais consomme par l equipe :
    // l imputer entierement a celui qui tient le volant serait une charge
    // nominative deguisee en detail comptable. `fahrtKostenTeilen` refuse
    // d ailleurs de diviser par 1 — sans occupants connus il n impute A
    // PERSONNE, plutot que de tout mettre sur le conducteur.
    const insassen=team.map(p2=>{const m2=personDerZelle(data.stammdaten,p2.perDay[d]).ma;
      return m2?m2.id:null;}).filter(Boolean);
    const strecken=wege;
    return{team,insassen,strecken,kosten:schichtKosten({
      // DEUX RAISONS DE NE PAS SAVOIR, DEUX MOTIFS DISTINCTS — et dans les deux
      // cas le poste sort du total en se faisant NOMMER, au lieu de valoir zero
      // (regle n°1 de U0.3, appliquee a mon propre code). Sans horaire :
      // « Arbeitszeit unbekannt ». Sans taux : « Kein Stundensatz hinterlegt »,
      // le motif standard de U5.1.
      ...(minB&&satzTreffer?{lohn:{betrag:lohnS,lage:LAGE.BERECHNET}}
        :(!minB?{lohn:{betrag:null,grund:tt("Arbeitszeit unbekannt")}}:{})),
      ...(minB?{vma:{betrag:vmaS,lage:LAGE.BERECHNET}}:{}),
      // CORRECTION DE MA PROPRE CLASSIFICATION. J'avais mis GESCHAETZT en
      // raisonnant « une repartition n'est pas une mesure ». L'enumeration
      // tranche autrement, et elle a raison : `GESCHAETZT` y est defini comme
      // « moyenne maison ». Or ce nombre n'est la moyenne de rien — c'est LE
      // loyer de CETTE Unterkunft, divise par SES occupants et par les jours
      // reels du mois. Trois grandeurs exactes et une regle enoncee : c'est un
      // calcul.
      //
      // La consequence n'etait pas theorique. `darfRanken(geschaetzt)` vaut
      // false, donc le TOTAL cessait d'etre `vergleichbar` (LAGE_RANG prend le
      // minimum), donc `bewertbarkeit` refusait chaque Schicht, donc
      // l'optimiseur ne pouvait RIEN proposer — jamais, pour personne qui
      // dort quelque part. Une prudence de trop, et une unite entiere se tait.
      // ON NE POSE LA BRIQUE QUE SI LE NOMBRE EST FINI. Sinon on laisse
      // `schichtKosten` mettre SON motif standard (« Keine Unterkunft
      // zugeordnet ») : un motif qui explique COMMENT on a calcule n'a rien
      // a faire sur un poste qu'on n'a pas su calculer.
      ...(ukTreffer&&Number.isFinite(ukS)?{unterkunft:{betrag:ukS,lage:LAGE.BERECHNET,
        grund:tt("Monatsmiete auf die Tage des Monats verteilt")}}:{}),
      // `kraftstoffKosten` rend un POSTE deja juge (montant, lage, motif) ;
      // `schichtKosten` attend une brique brute. On lui repasse donc les trois
      // champs plutot que de recopier sa logique de motifs — deux endroits qui
      // decident « pourquoi on ne sait pas » auraient fini par ne plus dire
      // la meme chose.
      ...(fzTag>0&&autosAmTag?{fahrzeug:{betrag:Math.round(fzTag*autosAmTag*100)/100,
        lage:LAGE.BERECHNET}}:{}),
      ...(fahrer?(()=>{const verbrauch=verbrauchJe100({fahrzeug:fzVerbrauch,
        hausmittel:+data.stammdaten.verbrauch||0});
        const kp=kraftstoffKosten({km:kmS,
        kmLage:LAGE.GEMESSEN,verbrauch,preisJeLiter:preisL});
        return kp.betrag==null?{kraftstoff:{betrag:null,grund:kp.grund}}
          :{kraftstoff:{betrag:kp.betrag,lage:kp.lage,grund:kp.grund}};})():{}),
    })};
  };
  // Konzept 07.08 §7 : la 🏠 a QUATRE états — vorhanden · fehlt · Prüfung ·
  // nicht notwendig. Le seuil de « loin » vient des Regeln réglables.
  const ukRegelnQ=useQuery({queryKey:["unterkunft","regeln"],queryFn:()=>unterkunftRegelnRepository.lesen()});
  const ukRegeln=ukRegelnQ.data||REGELN_STANDARD;
  // n°149 : `andere_baustelle` en AMBRE — ni vert (tout va bien), ni rouge
  // (il manque un lit). Il en a un ; il est ailleurs. C'est un fait à voir,
  // pas une faute à sanctionner : un logement peut servir deux chantiers
  // voisins, et c'est la Verwaltung qui tranche.
  const HAUS_FARBE={vorhanden:"#3E7A4C",andere_baustelle:"#B0893C",fehlt:"#A2332F",pruefung:"#B0893C",nicht_notwendig:"#6b7280"};
  // UNE SEULE FOIS LA RÈGLE (inventaire 08.08). Cette fonction RÉÉCRIVAIT ici
  // ce que `maHausStatus` (unterkunft/logic.js) dit déjà — et qui, du coup,
  // n'était appelée par personne. Deux calculs pour un même objet finissent
  // toujours par ne plus dire pareil : le jour où le seuil de « bedarf »
  // change dans le module, cet écran garderait l'ancien.
  // Les appelants ont déjà résolu « il en a un » (`uh`) ; on ne redemande donc
  // pas la liste des Unterkünfte, on ne juge ici que le BESOIN.
  // n°149 : `if(uh) return "vorhanden"` était UNE PORTE DE TROP — elle rendait
  // « tout va bien » sans jamais regarder OÙ le logement se trouve. Mesuré au
  // TEST 50 : le même vert sur T12-B, T12-C et T12-D-APRES pour un logement
  // rattaché à T12-C. La règle de comparaison vit dans le module (une seule
  // fois, `unterkunftPasstZuBaustelle`) ; on ne la réécrit pas ici.
  const hausStufeVon=(nmw,uh,bAdr,bName)=>{
    if(uh)return unterkunftPasstZuBaustelle(uh.unterkunft,bName)?"vorhanden":"andere_baustelle";
    return maHausStatus({maStart:startVon(nmw),baustellenAdr:bAdr,regeln:ukRegeln}).stufe;
  };
  // Konzept FG 07.08 §20 : l'indicateur Fahrgemeinschaft par Mitarbeiter —
  // Fahrer / Mitfahrer / Problem — depuis les FG VALIDÉES, jamais un statut
  // de Schicht.
  const fgQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn:()=>fahrgemeinschaftenRepository.liste()});
  const fgListe=fgQ.data||[];
  const fgVorQ=useQuery({queryKey:["fahrgemeinschaft","vorschlaege"],queryFn:()=>fgVorschlagRepository.liste()});
  const fgVorschlaegeListe=fgVorQ.data||[];
  const fgChipVon=(nmw,dd)=>{
    if(!nmw||!dd||(!fgListe.length&&!fgVorschlaegeListe.length))return null;
    const s=maFgStatusAm({fahrgemeinschaften:fgListe,vorschlaege:fgVorschlaegeListe,maIdOderName:nmw,datum:isoDay(dd)});
    if(s.stufe==="fahrer")return{txt:"F",farbe:"#3E7A4C",titel:tt("Fahrer der Fahrgemeinschaft")+(s.fg&&s.fg.treffpunkt?" · "+s.fg.treffpunkt:"")};
    if(s.stufe==="mitfahrer")return{txt:"M",farbe:"#3C6598",titel:tt("Mitfahrer")+(s.fg?" · "+tt("Fahrer")+": "+((s.fg.fahrer||{}).name||"?"):"")};
    if(s.stufe==="problem")return{txt:"!",farbe:"#A2332F",titel:tt("Fahrgemeinschaft hat ein Problem — prüfen")};
    if(s.stufe==="vorschlag")return{txt:"V",farbe:"#B0893C",titel:tt("Fahrgemeinschaft vorgeschlagen — noch nicht bestätigt")};
    return null;
  };
  const freieAutos=useMemo(()=>(fpk.fahrzeuge||[]).filter(f=>!f.mitarbeiterId&&f.status==="verfuegbar"),[fpk.fahrzeuge]);
  const autoInfoVon=(maId)=>{
    if(!maId)return null;
    const firmen=(fpk.fahrzeuge||[]).find(f=>f.mitarbeiterId===maId);
    if(firmen)return{art:"firma",label:"🚗 "+firmen.kennzeichen};
    if(((fpk.fuehrerscheine||{})[maId]||{}).privatAuto)return{art:"privat",label:"🚙 Privat"};
    return{art:"keins",label:"⚠ kein Auto"};
  };
  // Wortlaut : « où est-ce que la consommation de carburant et les Tankbelege
  // sont joints au Baustellenkasten ? » → le Kasten lit EN LECTURE SEULE le
  // sidecar Kraftstoff (state:fuelreq, Anfragen/Belege) + les Zuordnungen
  // Tankbeleg→Kasten (state:tankbelegzuordnung). Mêmes queryKeys que le hook
  // LN-Management → cache partagé, mise à jour immédiate après une Zuordnung.
  const fuelreqQ=useQuery({queryKey:["ln","fuelreq"],queryFn:()=>sGet(FUELREQ_KEY,null)});
  const tbZuordnungQ=useQuery({queryKey:TANKBELEG_ZUORDNUNG_QK,queryFn:()=>lnManagementRepository.tankbelegZuordnungList()});
  const fuelreq=fuelreqQ.data||null;
  const tbZuordnung=tbZuordnungQ.data||{};
  const tankbelegeAlle=useMemo(()=>tankbelegDateien(fuelreq,data.stammdaten,tbZuordnung),[fuelreq,data.stammdaten,tbZuordnung]);
  // Wortlaut 18.07 §111 : les Tankbelege des Besondere Fahrten non rattachables
  // sont PAUSCHALISÉS — leur coût est réparti à parts égales sur TOUS les
  // Baustellenkästen. La part par chantier s'ajoute au coût carburant du Kasten.
  const kaestenAlle=useMemo(()=>baustellenkaesten(data.weeks),[data.weeks]);
  const pauschal=useMemo(()=>pauschalKraftstoff(fuelreq,{kaesten:kaestenAlle,tankbelegZuordnung:tbZuordnung}),[fuelreq,kaestenAlle,tbZuordnung]);
  // ============================================================
  //  05.09.2026, S58 — LA MEME FACTURE SUR DEUX CHANTIERS, MUETTE
  //  A L'ENDROIT MEME OU ON L'ECRIT.
  //
  //  `geld.js#doppelteZuordnung` nomme ce cas depuis le n°274, et la carte
  //  « ERLÖS JE BAUSTELLE » porte la puce rouge. Mais cette carte ne connait
  //  QUE les chantiers qui ont des Einsätze dans la période : deux Kästen
  //  neufs, sans une seule Schicht, portant la MEME Rechnungs-Nr., ne
  //  paraissent nulle part — mesuré le 05.09 sur P-KETTE-S58-BAHNHOF et
  //  P-KETTE-S58-BRUECKE : zéro mot, sur zéro écran.
  //
  //  Le champ `.k2-rechnr` du Kasten est l'endroit où l'humain TAPE le
  //  numéro. Doctrine n°83 : « elle paraît ici, à l'endroit même où on l'a
  //  saisie ». Doctrine n°274 : « on NOMME, on ne résout pas » — donc une
  //  puce, jamais un refus ; la répartition pro-rata reste le calcul de la
  //  maison, et le mot est le MEME que celui de la carte Erlös (une seule
  //  formulation pour un seul fait).
  // ============================================================
  const doppelteRe=useMemo(()=>doppelteZuordnung(data,rechnreg),[data,rechnreg]);
  // A4 : TOUS les profils Dispo voient le Wochenplan (Wortlaut §8/§21), mais
  // l'ÉCRITURE de la mosaïque reste réservée à einsatzleiter/master/chefin
  // (DISPO_PLAN_SCHREIBT). Les autres = LECTURE SEULE. Exception §3.2 : le
  // profil Kraftstoff écrit sa seule colonne « mit Auto » (kannAuto ci-dessous).
  // Wortlaut : « la règle d'accès et d'écriture en détail du tableau de
  // planification peut être changée par l'administrateur, le geschäftsführer ou
  // le chef d'équipe » → surcharge enregistrée dans les Stammdaten ; sans
  // surcharge, la règle standard s'applique à l'identique.
  const schreibRechte=(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null;
  const nurLesen=!darfSchreiben("plan",drole,schreibRechte);
  const kannAuto=drole==="kraftstoff"; // colonne « mit Auto » réservée au Kraftstoff
  // Material : le Material-Manager (+ planificateurs) édite la mosaïque matériel
  // même si le reste du plan lui est en lecture seule (Wortlaut 19.07).
  const kannMaterial=darfSchreiben("material",drole,schreibRechte);
  // ============================================================
  //  04.09.2026 — S13/S20/S97/S99 · LE MOIS CLOS ENTRE ENFIN DANS LE PLAN.
  //
  //  MESURÉ (ronde 6, section « app-jsx ») : `PlanEdit` ne consultait JAMAIS
  //  `abschlussRepository.istGeschlossen`. On modifiait l'heure, le statut, le
  //  nom d'un homme, et on SUPPRIMAIT une Schicht d'un mois déjà clôturé —
  //  c'est-à-dire d'un mois dont la paie est partie. Toutes les autres portes
  //  de la maison (Bestätigung, Lohn, Kraftstoff, LN) posent la question ; la
  //  seule qui fabrique les heures ne la posait pas.
  //
  //  POURQUOI UN ÉTAT ET PAS UN `await` DANS `mut()`. `mut` est SYNCHRONE et
  //  appelé depuis une centaine d'endroits (onChange de champ, onBlur, drag).
  //  Le rendre asynchrone changerait le contrat de tout l'écran — exactement
  //  le genre de changement qui apporte une erreur. La question est donc posée
  //  UNE fois par semaine affichée, par mois touché (une semaine peut chevaucher
  //  deux mois : `KW 40` porte septembre ET octobre), et le refus se lit
  //  SYNCHRONIQUEMENT au moment du geste. Tant que la réponse n'est pas
  //  revenue, rien n'est bloqué — on ne refuse jamais sur une ignorance.
  //
  //  La phrase du refus est CELLE de `tagRuecknahme` (n°326 : une seule
  //  autorité de mot pour un seul fait), et elle NOMME le mois.
  // ============================================================
  const[monatZu,setMonatZu]=useState({});
  useEffect(()=>{let abgebrochen=false;
    (async()=>{
      if(!week||!week.monday)return;
      const monate=[...new Set([0,1,2,3,4,5,6].map(d=>{const dd=dayDate(week.monday,d);return dd?monthKey(dd):null;}).filter(Boolean))];
      const stand={};
      for(const m of monate){
        try{stand[m]=!!(await abschlussRepository.istGeschlossen(m));}
        catch(e){console.warn("[plan] Abschluss-Stand",e);stand[m]=false;}
      }
      if(!abgebrochen)setMonatZu(stand);
    })();
    return()=>{abgebrochen=true;};
  },[week&&week.tag]);
  const monatVonTag=(d)=>{const dd=week&&week.monday?dayDate(week.monday,d):null;return dd?monthKey(dd):null;};
  /** Le jour tombe-t-il dans un mois clôturé ? Faux tant qu'on ne sait pas. */
  const tagGesperrt=(d)=>{const m=monatVonTag(d);return !!(m&&monatZu[m]);};
  /** Le refus qui NOMME le mois — et qui ne ment pas : il rend `true`. */
  const monatSperrt=(d)=>{
    if(!tagGesperrt(d))return false;
    toast(`${monthLabel(monatVonTag(d))} — ${tt("Monat abgeschlossen: keine Änderung mehr möglich.")}`,"err");
    return true;};
  // A2 : à la LECTURE du planning, réconcilie les absences avec les Zuweisungen
  // vertes — une Zuweisung bestätigt dont le MA est absent (Urlaub/Krank genehmigt
  // ou state:verf 'nein') repasse en « pendeln », un planungs_fall documente le
  // conflit et l'Einsatzleiter est notifié (rueckRepository, idempotent : n'écrit
  // rien sans conflit neuf → pas de boucle). Profils lecture seule exclus.
  useEffect(()=>{
    if(nurLesen||!week||!week.tag||best.laedt)return;
    const maId=(name)=>maByName(data.stammdaten,name)?.id;
    const istAbwesend=(name,id,isoTag)=>{
      if(!isoTag)return null;
      const a=abs.get(`${name}|${isoTag}`);
      if(a)return a;
      const v=id&&verf&&verf[id]&&verf[id][isoTag];
      return v==="nein"?"nicht verfügbar":null;
    };
    rueckRepository.abwesenheitAbgleichen({week,istAbwesend,maId})
      .then(r=>{if(r&&r.faelle&&r.faelle.length&&toast)
        toast(`${r.faelle.length} bestätigte Zuweisung(en) wegen Abwesenheit auf „pendeln" gesetzt — Einsatzleitung benachrichtigt.`,"err");})
      .catch(e=>console.warn("[plan] abwesenheit-abgleich",e));
  },[week&&week.tag,best.statusMap,abs,verf,nurLesen]);
  // Deep-link cloche : au clic sur une notif « plan », ouvrir le Kasten concerné
  // EN GRAND (Wortlaut 18.07). Déclencheur = planZiel.t. Placé AVANT le early-return
  // (règle des hooks) ; openKasten est résolu à l'exécution du callback.
  useEffect(()=>{if(planZiel&&planZiel.bi!=null&&week&&week.blocks[planZiel.bi])openKasten(planZiel.bi);
  },[planZiel&&planZiel.t]);
  // E6 : l'etat de simulation est un HOOK — il doit vivre au-dessus du retour
  // anticipe, comme le contexte juste en dessous. Pose plus bas, il n'etait
  // appele que sur les rendus qui atteignent cette ligne : l'ordre des hooks
  // changeait d'un rendu a l'autre, et React ne le pardonne pas.
  const[sim,setSim]=useState(null);
  // ET UN REF A COTE DE L'ETAT, POUR UNE RAISON PRECISE.
  // `setSim(null)` ne change PAS la variable `sim` que la closure de `setP`
  // a capturee a ce rendu : React planifie la mise a jour, il ne reecrit pas
  // le passe. Au moment de la reprise, les `setP(...)` s'executent donc
  // SYNCHRONEMENT avec un `sim` encore truthy — et chaque action se
  // re-empilerait dans la simulation qu'on est en train de vider.
  //
  // L'ecran aurait affiche « 3/3 uebernommen » sans qu'une seule cellule
  // bouge. Defaut silencieux, et de la pire famille : celle ou le compte-rendu
  // est juste et le monde inchange.
  //
  // Un ref se lit et s'ecrit dans le meme tour de boucle. C'est le seul
  // instrument qui tienne ici.
  const simAus=useRef(false);
  // E7 · U7.1-U7.3 BRANCHEES — LA STRATEGIE DE CLASSEMENT.
  // Le defaut reste `AUSGEWOGEN`, dont les poids SONT `GEWICHT` : tant que
  // personne ne choisit, aucun classement existant ne bouge d'un rang.
  // LA STRATEGIE ACTIVE VIENT DE L'HISTORIQUE, PAS D'UN ETAT DE SESSION.
  //
  // Defaut que je viens de creer et de mesurer : l'historique est persiste,
  // `strategie` etait un `useState`. Apres rechargement, le bandeau annoncait
  // « Günstig · seit … » (lu dans l'historique) pendant que l'assistant
  // classait en Ausgewogen (l'etat local remis a son defaut). L'ecran mentait
  // sur ce qui pilote l'ordre — le defaut exact que E2 avait ferme sur
  // l'etoile, reintroduit par la porte d'a cote.
  //
  // Un bareme est une DECISION D'ENTREPRISE, pas une preference d'onglet :
  // il se lit la ou il est ecrit. `baremAnzeige` rend celui qui vaut
  // aujourd'hui ; le selecteur ne fait que proposer d'en enregistrer un autre.
  const baremHeute=useMemo(()=>baremAnzeige(baremHistorie,isoDay(new Date())),
    [baremHistorie]);
  const strategie=baremHeute.strategie||STRATEGIE.AUSGEWOGEN;
  const gewichte=useMemo(()=>gewichteFuer(strategie,baremHeute.aktiv&&baremHeute.aktiv.gewichte),
    [strategie,baremHeute]);
  const[baremOffen,setBaremOffen]=useState(false);
  const[adrOffen,setAdrOffen]=useState(false);
  // U1.2 — LE CONTEXTE DE PLANIFICATION, CONSTRUIT UNE FOIS.
  // Place ICI, au-dessus du retour anticipe : c'est le dernier endroit ou un
  // hook est legal dans ce composant. La version precedente reconstruisait
  // l'objet a CHAQUE rendu — donc a chaque frappe — et chaque personne de
  // chaque jour rebalayait tous les Antraege. La garde anti-echo de
  // storage.js existe parce que des relectures effacaient les caracteres que
  // les gens tapaient : un cockpit qui recalcule en permanence est une
  // machine a relire. Le contexte est gele et porte ses index (G11).
  // GARDE G11 — DEUXIEME TENTATIVE, apres une premiere qui a echoue.
  //
  // `useDeferredValue` n'a rien donne (mediane 36 -> 43,6 ms) : il planifie
  // un SECOND rendu, et dans un evenement discret les deux passes tombent
  // dans la meme frappe. Le travail total ne baisse pas.
  //
  // Le concept disait la vraie reponse et je l'avais mal lue : « on ne
  // recalcule que la Schicht ouverte — ET ON LE DIT ». Ce n'est pas
  // « plus tard », c'est PAS DU TOUT pendant le geste. Le bandeau est un
  // resume de SEMAINE : tant qu'un Kasten est ouvert, il garde sa derniere
  // valeur et l'annonce ; il se refait a la fermeture. Le tiroir, lui,
  // reste exact au caractere pres — c'est la ligne qu'on corrige.
  const[bannerZeilen,setBannerZeilen]=useState([]);
  const[bannerVeraltet,setBannerVeraltet]=useState(false);
  const planKontext=useMemo(()=>planungsKontext({
    stammdaten:data.stammdaten,
    maDokumente:vw.maDokumente,dokumentTypen:vw.dokumentTypen,maFunktionen:vw.maFunktionen,
    antraege,schulungen:vw.schulungen,verfuegbarkeit:verf,
    qualis,arbzg,unterkuenfte,
    // U4.3 : la matrice des distances entre comme une VALEUR. Le tiroir la
    // LIT, il ne geocode jamais pendant qu'on planifie. Elle est vide tant
    // que la file de remplissage n'est pas branchee — et l'ecran le DIT
    // (« Entfernung nicht berechnet ») au lieu d'afficher un 0 km qui se
    // multiplierait par un tarif kilometrique.
    distanzMatrix,
  }),[data.stammdaten,vw.maDokumente,vw.dokumentTypen,vw.maFunktionen,
    antraege,vw.schulungen,verf,qualis,arbzg,unterkuenfte,distanzMatrix]);
  useEffect(()=>{
    if(openBi!=null){setBannerVeraltet(true);return;}   // un Kasten est ouvert : on ne touche a rien
    setBannerZeilen(week?qualitaetsZeilen(wochenBefund(planKontext,week)):[]);
    setBannerVeraltet(false);
  },[openBi,week,planKontext]);
  if(!week)return nurLesen?<Empty>{tt("Noch keine Woche vorhanden.")}</Empty>:(<Empty>
    <p style={{marginTop:0,fontWeight:700}}>{tt("Noch keine Woche vorhanden.")}</p>
    <div className="row2 row2-eng">
      <DatumFeld className="inp" value={newMon} onChange={e=>setNewMon(e.target.value)}/>
      {/* n°131 : `addWeek` rend désormais un CODE, pas un booléen — toute
          chaîne étant truthy, un `&&` annoncerait « angelegt » même sur un
          refus. Le premier écran de l'app dirait le contraire de ce qui
          s'est passé. */}
      <button className="btn-prim" disabled={!newMon} onClick={()=>{
        const r=addWeek(newMon);
        if(r==="ok")toast(tt("Woche angelegt"));
        else if(r==="jahr")toast(tt("Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern."),"warn");
        else if(r==="ungueltig")toast(tt("Kein gültiges Datum"),"warn");
        else toast(tt("Woche existiert schon"),"warn");}}>{tt("Woche anlegen")}</button></div>
    <div className="hint" style={{marginTop:12}}>{tt("Datum = Montag. Die Planung geschieht direkt in der App — ein Excel-Import bleibt optional.")}</div></Empty>);

  const E=weekEinsaetze(week);
  const withE=[...new Set(E.map(e=>e.name))];
  const dayCount={};const dayWo={};E.forEach(e=>{if(!e.gm)return;const k=e.gm+"|"+e.tag;dayCount[k]=(dayCount[k]||0)+1;(dayWo[k]||(dayWo[k]=new Set())).add(e.baustelle||"?");});
  const monthH={};allEinsaetze(data).forEach(x=>{if(!x.wirk.zaehlt)return;const dd=dayDate(x.monday,x.tag);
    // n°321 : carte indexée par nom, remplie depuis le plan et lue (l. 3347)
    // avec un nom de Stammdaten — même autorité des deux côtés.
    if(dd&&week.monday&&monthKey(dd)===monthKey(revDate(week.monday)||dd)){const k=namensSchluessel(x.name);monthH[k]=(monthH[k]||0)+x.net;}});
  // Auslastung der ANGEZEIGTEN Woche je Mitarbeiter (Wortlaut §10: nicht überlasten).
  const weekH=weekAuslastung(week);
  const noten=data.stammdaten.noten||{};
  const AUSL_C={ok:C.green,warn:C.amber,over:C.red};
  const NOTE_C={gut:C.green,mittel:C.amber,schwach:C.red};
  // Wochen-Auslastung als Chip (Σ h/W, Ampel). Nur bei geplanten Stunden.
  // n°321 : `weekAuslastung` pose désormais ses clés sous l'autorité unique —
  // cette porte-ci les demande de la même façon, quel que soit l'appelant.
  const auslChip=(name)=>{const wh=name&&weekH[namensSchluessel(name)];if(!wh)return null;
    return<span className="wchip" title={`${tt("Auslastung diese Woche")} — ${tt("Referenz ArbZG")} ${AUSLASTUNG_SEUIL_H} h/W`}
      style={{background:C.lineSoft,color:AUSL_C[auslastungStufe(wh)]}}>Σ {fmtH(wh)} {tt("h/W")}</span>;};
  // RUHEZEIT — ArbZG §5 : onze heures entre la fin d'une Schicht et le début
  // de la suivante. `ruheVerstoesse` calculait cela depuis toujours et
  // N'ÉTAIT APPELÉ PAR PERSONNE (inventaire du 08.08) : la règle existait,
  // le planificateur ne la voyait jamais. Elle rejoint la pastille de charge
  // hebdomadaire, sa voisine naturelle — même loi, même endroit.
  // ============================================================
  //  TEST 16 · DÉFAUT n°179 — LA PASTILLE DE REPOS SUIVAIT LA PERSONNE,
  //  PAS LE JOUR.
  //
  //  `ruheJeName` était indexé par NOM seul, sur `ruheVerstoesse(data)`
  //  appelé SANS bornes de dates — donc sur toutes les semaines de la base.
  //  Une personne ayant un repos trop court n'importe où portait « ⏱ x.x h »
  //  sur CHACUNE de ses lignes, dans toutes les semaines, y compris les jours
  //  parfaitement réglementaires.
  //
  //  Mesuré à l'écran le 16.08 : après avoir provoqué un vrai conflit
  //  jeudi 22:00-06:00 → vendredi 07:00 (une heure de repos), la pastille
  //  « ⏱ 1.0 H » s'affichait aussi sur la Schicht du DIMANCHE, précédée du
  //  vendredi 15:00 — quarante et une heures de repos. Le panneau HINWEISE,
  //  lui, se taisait correctement : il est indexé `personne|jour`.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit. `ruheVerstoesse`
  //  rend `{name, gap, vonE, zuE}` : les deux Schichten de la paire sont
  //  nommées, avec leur semaine et leur jour. L'agrégation les jetait pour
  //  ne garder que le nom.
  //
  //  On marque désormais LES DEUX BOUTS de la paire — celle qui finit trop
  //  tard et celle qui commence trop tôt — parce que le planificateur peut
  //  agir sur l'une ou sur l'autre, et que « Schicht kürzen oder Person
  //  tauschen » vaut pour les deux. Mais seulement celles-là.
  // ============================================================
  const ruheJeTag={};
  for(const v of ruheVerstoesse(data)){
    for(const e of [v.vonE,v.zuE]){
      if(!e)continue;
      const k=`${namensSchluessel(v.name)}|${e.weekTag}|${e.tag}`;
      const p=ruheJeTag[k]||(ruheJeTag[k]={n:0,min:99});
      p.n++;if(v.gap<p.min)p.min=v.gap;}}
  // n°321 : clé de personne des deux côtés — l'avertissement de repos ne peut
  // pas dépendre d'une espace.
  const ruheChip=(name,weekTag,tag)=>{const r=name&&ruheJeTag[`${namensSchluessel(name)}|${weekTag}|${tag}`];if(!r)return null;
    return<span className="wchip" title={`${tt("Ruhezeit unter 11 h zwischen zwei Schichten")} — ${tt("Referenz ArbZG")} §5`}
      style={{background:C.lineSoft,color:C.red}}>⏱ {r.min.toFixed(1)} h</span>;};
  // Leistungsnote als Chip (★, Ampel). Nur Dispo/Leitung — nie beim Mitarbeiter.
  // U0.1 : quand la cellule est connue, la note se rattache par l'IDENTIFIANT.
  // Le nom seul rendait toujours le premier homonyme — donc la note d'un
  // homme s'affichait sur la ligne d'un autre.
  const noteChip=(name,zelle)=>{const ma=zelle?personDerZelle(data.stammdaten,zelle).ma:(name&&maByName(data.stammdaten,name));const st=ma&&noteStufe(noten[ma.id]);if(!st)return null;
    return<span className="wchip" title={tt("Leistungsnote (nur für Disposition sichtbar)")}
      style={{background:C.lineSoft,color:NOTE_C[st]}}>★ {(+noten[ma.id]).toFixed(1)}</span>;};
  // Assistant de planification (Wortlaut 18.07) : Vorschlag des candidats
  // DISPONIBLES, classés « meilleur candidat » = disponible/veut travailler +
  // BONNE NOTE + MOINS CHER (Stundensatz dans la fonction) + charge équilibrée.
  const kandidatSatz=(n,fn=null)=>{const m=maByName(data.stammdaten,n);return m?rateFor(data.stammdaten,m.id,fn):0;};
  const startVon=(n)=>{const m=maByName(data.stammdaten,n);return (m&&m.start)||"";};
  // Proximité domicile → Baustelle (Planungs-Assistent) : instantané via PLZ/Ort.
  const naeheVon=(n,bAddr)=>bAddr?naehe(startVon(n),bAddr):{stufe:null,grund:""};
  // Le classement lui-même vit dans lib/planungsAssistent.js — c'est le seul
  // endroit où la machine CONSEILLE un humain sur le choix d'une personne,
  // il devait devenir testable. Ici on ne fait plus que fournir le contexte.
  const verfAmTag=(n,dd)=>{const m=maByName(data.stammdaten,n);
    return dd&&m?(((verf||{})[m.id]||{})[isoDay(dd)]||""):"";};
  // U0.2 — LE CONTEXTE DE LA PORTE UNIQUE. Un seul objet, deux appelants :
  // l'ecran (`gesperrt`) et l'ecriture (`setP`). Retirer un verrou ici le
  // retire des deux cotes — c'est tout l'objet de la garde G1.
  // U1.2 : plus d'objet neuf a chaque rendu — c'est LE contexte memoise
  // ci-dessus, gele et indexe. Un seul objet pour l'ecran et l'ecriture.
  const tuerKontext=planKontext;
  // La porte, figee sur ce contexte. `ma` est la personne RESOLUE (U0.1) :
  // deux homonymes ont chacun SES documents et SES formations.
  // n°343 · Wortlaut (171) : le NOM voyage jusqu'a la porte. `ma` seul ne
  // suffit pas — `personDerZelle` rend la personne EFFECTIVE, donc un nom sans
  // dossier pose dans `gemeldet` passait derriere un `abgerechnet` bien reel.
  const tuer=(ma,dd,funktion,name)=>darfEingeplantWerden(ma,{datum:dd,funktion,name},tuerKontext);
  const tuerFuerName=(name,dd,funktion)=>tuer(personDerZelle(data.stammdaten,{gemeldet:name}).ma,dd,funktion,name);
  const assistCtx=(dd)=>({stammdaten:data.stammdaten,sd:data.stammdaten,noten,
    monatsMinuten:monthH,wochenMinuten:weekH,qualis,arbzg,namen:maNames,abwesenheiten:abs,
    verfuegbar:(n)=>verfAmTag(n,dd),
    // AUDIT 06.08 (JOSAN-P1-032) — `schulungen` n'était JAMAIS transmis :
    // `freieKandidaten` teste `schulungen && inSchulung(...)`, donc le verrou
    // des formations restait inerte. Le n°72 dit pourtant : « pendant ce temps
    // où il est en formation, il ne doit pas être programmable ». Le
    // commentaire du filtre annonçait « une exclusion dure, au même titre
    // qu'un congé » — elle ne s'appliquait pas une seule fois.
    // `abs` ne contient que les Anträge (Urlaub/Krank), jamais les Schulungen.
    schulungen:schulungsSperren(vw.schulungen||[]),
    // U0.2 : LA PORTE, litteralement. Ce n'est plus « le meme verrou que
    // setP » par ressemblance — c'est le meme contexte, passe a la meme
    // fonction. JOSAN-P1-022 ne peut plus revenir par derive, parce qu'il
    // n'y a plus deux codes a deriver. L'assistant appelle la porte
    // lui-meme : rien a oublier de brancher.
    tuerKontext});
  // Wortlaut (30) : l'assistant doit proposer ceux qui MATCHENT avec la
  // fonction voulue. Encore faut-il savoir laquelle : c'est celle du premier
  // poste ouvert du jour — exactement celui que « 1-Klick einplanen » remplira.
  const offeneFunktion=(bi,d)=>{const b=week.blocks[bi];if(!b)return null;
    const p=b.pers.find(pp=>{const pd=pp.perDay[d];return clean(pd.funktion)&&!clean(pd.gemeldet)&&!clean(pd.abgerechnet);});
    return p?clean(p.perDay[d].funktion)||null:null;};
  const befundFor=(bi,d,bAddr)=>kandidatenBefund(week,d,
    assistCtx(dayDate(week.monday,d)),{funktion:offeneFunktion(bi,d),adresse:bAddr,gewichte});
  // Team vom Vortag (audit per-profil) : reprend fonctions + noms du dernier
  // jour actif AVANT d, sans écraser l'existant ; notifs dédupliquées.
  // Bloc 6 (mission 48) : la règle de fusion vit dans lib/vortag.js (testée) —
  // un VORSCHLAG pur : seules les cellules vides sont remplies.
  const teamVomVortag=(bi,d)=>{if(nurLesen)return;
    const b=week.blocks[bi];if(!b)return;
    const p=letzterTagMitTeam(b,d);
    if(p<0){toast(tt("Kein vorheriger Tag mit Team in dieser Baustelle."),"warn");return;}
    let namen=[],abgelehnt=[];
    // Bloc 9 : le Vorschlag ne propose pas un MA bloqué par ses documents.
    // AUDIT 06.08 (JOSAN-P1-017) — il ne lisait QUE cette règle-là. La saisie
    // manuelle vérifiait alors DEUX verrous séparés — les documents d'un côté,
    // les absences approuvées de l'autre (Urlaub, Krank, Schulung, « nicht
    // verfügbar »). « Team vom Vortag » écrit directement par `mut`, en
    // contournant `setP` — il replanifiait donc un Mitarbeiter EN CONGÉ
    // APPROUVÉ et lui envoyait « Neue Schicht zugewiesen » par-dessus. Une
    // règle appliquée à un endroit, ignorée à l'autre : même famille que le
    // n°75.
    //
    // DEPUIS U0.2 il n'y a plus deux verrous à recopier : il y a UNE PORTE,
    // `darfEingeplantWerden`, atteinte ici par `tuerFuerName`. Ce commentaire
    // garde les anciens noms pour que l'historique reste lisible — mais ils
    // ne désignent plus aucun code : ne les cherchez pas, ils n'existent pas.
    // n°189 : on passe le VERDICT COMPLET, plus seulement `.erlaubt`. La porte
    // motive depuis toujours ; c'est ici que le motif se perdait, et l'ecarte
    // disparaissait sans un mot — alors que le panneau « NICHT MOGLICH » qui
    // le nommait s'efface justement quand la ligne redevient vide.
    mut(w=>{const r=teamVomVortagAnwenden(w.blocks[bi],p,d,
      {darfName:(n,fn)=>tuerFuerName(n,dayDate(week.monday,d),fn)});
      namen=r.namen;abgelehnt=r.abgelehnt;});
    namen.forEach(nm=>{const id=maByName(data.stammdaten,nm)?.id;if(!id)return;
      const key=`${week.tag}:${bi}:${d}:${id}`;
      if(zuweisNotifiziert.current.has(key))return;
      zuweisNotifiziert.current.add(key);
      const baustelle=(b.titles[d]||b.titles.find(Boolean))||"—";
      melde(schichtZuweisungNotif(id,baustelle,{wi,weekTag:week.tag,block:bi,tag:d}));});
    // n°189 : « qui est repris, QUI NE L'EST PAS ». Meme phrase que les six
    // ecrans qui ecrivent une cellule (`zellenRefusText`) — un ecarte se
    // nomme, et son motif vient de la porte, jamais d'ici.
    const refus=abgelehnt.map(a=>{const gr=sperrText(a.gruende,tt,dateLabel);
      return "⛔ "+a.name+" "+tt("kann nicht eingeplant werden")+(gr?" — "+gr:"");}).join(" · ");
    toast(namen.length
      ?("✓ "+tt("Team vom Vortag übernommen")+" ("+namen.length+")"+(refus?" · "+refus:""))
      :(refus||tt("Nichts zu übernehmen — Zeilen schon besetzt.")),
    refus?(namen.length?"warn":"err"):undefined);};
  // 1-Klick einplanen (Assistent) : pose le candidat sur la 1re ligne du jour
  // dont la fonction est remplie mais le nom vide — sinon crée une ligne.
  // setP déclenche déjà la notif « Neue Schicht zugewiesen » (dédupliquée).
  const einplanen=(bi,d,n)=>{if(nurLesen)return;
    // S13 — avant la ligne neuve, pas après : `setP` refuse déjà le mois clos,
    // mais il refuserait APRÈS que `mut` ait poussé une ligne vide dans le
    // Kasten. Un refus qui laisse une trace derrière lui n'est pas un refus.
    if(monatSperrt(d))return;
    const b=week.blocks[bi];
    let pi=b.pers.findIndex(p=>{const pd=p.perDay[d];return clean(pd.funktion)&&!clean(pd.gemeldet)&&!clean(pd.abgerechnet);});
    if(pi<0){mut(w=>{w.blocks[bi].pers.push(leereZeile());});
      pi=b.pers.length;} // index de la ligne fraîchement ajoutée
    setP(bi,pi,d,"gemeldet",n);
    // U7.2 · LE BAREME QUI A PRODUIT CE CLASSEMENT EST ENREGISTRE AVEC LUI.
    //
    // C'est ICI que la question se pose, pas dans l'optimiseur : cliquer
    // « einplanen » sur un candidat propose, c'est ACCEPTER un classement.
    // Six mois plus tard, quelqu'un demande « pourquoi Anna et pas Bernd ? ».
    // Rejouer le tri avec le bareme d'AUJOURD'HUI repondrait a une question
    // qu'on n'a pas posee : la decision a ete prise avec d'autres poids.
    //
    // Sans l'ID, l'explication est fausse ET ELLE A L'AIR VRAIE — ce qui est
    // pire que de ne pas savoir. Meme doctrine que U2.2 : on ne convertit pas
    // le passe.
    //
    // `vorschlagFestschreiben` fige les NOMBRES, pas seulement leur empreinte :
    // un ID seul obligerait a esperer qu'une table de baremes existe encore
    // dans six mois. Les poids, eux, se relisent tels quels.
    // n°159 : l'acteur de session dit QUI ; `details.wer` garde le rôle qui a décidé.
    logEreignis({domaene:"einsatzsteuerung",aktion:"vorschlag_angenommen",
      ref:`${week.tag}:${bi}:${d}`,
      details:vorschlagFestschreiben({wer:drole||"dispo",wann:isoDay(new Date()),
        strategie,gewichte,kandidat:n})});};

  // nurLesen : toute mutation est gelée — SAUF la colonne « mit Auto »
  // (mutAuto), qui reste la colonne du profil Kraftstoff. Pour les éditeurs
  // du plan (nurLesen=false) mutAuto écrit aussi ; pour les autres profils
  // en lecture (statistiker/lohn/material/lnb) elle est gelée comme le reste.
  const mut=(fn)=>{if(nurLesen)return;updateWeek(wi,fn);};
  const mutAuto=(fn)=>{if(nurLesen&&!kannAuto)return;updateWeek(wi,fn);};
  // ============================================================
  //  04.09.2026 — RONDE ABC, DÉCISION C6 (tranchée sur recommandation) :
  //  « QUE ENGAGE `mat[mi].tag` VIS-À-VIS DU MOIS CLOS ? »
  //
  //  LA QUESTION. La colonne Material d'un Kasten porte un `tag`. Dans le
  //  plan importé c'est un INDICE DE JOUR (0…6, la colonne de la semaine) ;
  //  dans un Kasten saisi à la main, ou venu d'un Excel plus vieux, on trouve
  //  aussi une DATE écrite (`14.09.`, `14.09.2026`, `2026-09-14`). Et il
  //  arrive qu'il ne porte RIEN : du matériel posé sur un chantier sans
  //  Schicht ce jour-là.
  //
  //  CE QUI EST TRANCHÉ. Le matériel sur un jour SANS Schicht reste un état
  //  NORMAL — on ne le refuse pas, on ne l'appelle pas anomalie. Le verrou du
  //  mois clos ne mord QUE si `tag` se LIT comme une date (indice de jour de
  //  la semaine affichée, `JJ.MM.`, `JJ.MM.AAAA` ou ISO) ET que ce mois est
  //  clôturé. Un `tag` vide, un texte, un indice hors 0…6 : la lecture rend
  //  `null` et le geste passe — on ne refuse JAMAIS sur une ignorance
  //  (même doctrine que `tagGesperrt`, qui est faux tant qu'on ne sait pas).
  //
  //  POURQUOI ÇA COMPTE. Une Ausgabe de matériel est une PIÈCE : elle nourrit
  //  la Statistik des coûts du chantier, donc un mois déjà facturé. Jusqu'ici
  //  `mutMat` ne consultait pas `abschlussRepository.istGeschlossen` — on
  //  ajoutait, corrigeait et SUPPRIMAIT une ligne de matériel d'un mois clos
  //  en silence, pendant que la ligne d'heures juste à côté était protégée
  //  depuis la ronde 7.
  //
  //  L'année manquante (`14.09.`) est celle du lundi de la semaine affichée :
  //  c'est la seule qu'on connaisse, et elle ne s'invente pas ailleurs.
  // ============================================================
  /** La clé de mois que `mat.tag` engage — `null` quand il ne se lit pas. */
  const matTagMonat=(v)=>{
    if(v==null)return null;
    const s=String(v).trim();
    if(!s)return null;
    if(/^[0-6]$/.test(s))return monatVonTag(Number(s));
    if(/^\d{4}-\d{2}-\d{2}$/.test(s))return monthKey(s);
    const m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})?$/.exec(s);
    if(m){
      const jahr=m[3]?Number(m[3]):(()=>{const mo=week&&week.monday?revDate(week.monday):null;return mo?mo.getFullYear():null;})();
      const mon=Number(m[2]);
      if(!jahr||mon<1||mon>12)return null;
      return `${jahr}-${String(mon).padStart(2,"0")}`;
    }
    return null;};
  /** Le refus qui NOMME le mois. Faux — donc passant — sur tout `tag` illisible. */
  const matSperrt=(v)=>{
    const m=matTagMonat(v);
    if(!m||!monatZu[m])return false;
    toast(`${monthLabel(m)} — ${tt("Monat abgeschlossen: keine Änderung mehr möglich.")}`,"err");
    return true;};
  const mutMat=(fn,tagWert)=>{if(!kannMaterial)return;
    if(tagWert!==undefined&&matSperrt(tagWert))return;
    updateWeek(wi,fn);};
  const scrollDetail=()=>setTimeout(()=>{const el=typeof document!=="undefined"&&document.getElementById("k2-detail");el&&el.scrollIntoView({behavior:"smooth",block:"start"});},70);
  const openKasten=(bi)=>{setOpenBi(bi);scrollDetail();};
  // Une carte existante n'est jamais supprimee implicitement en fermant le
  // detail : la suppression doit passer par delB et sa cascade documentee.
  const closeDetail=()=>setOpenBi(null);
  // ============================================================
  //  05.09.2026 · S01 — LE KASTEN NAISSAIT SANS TRACE.
  //
  //  MESURE (S01, `PROTOKOLL > Verlauf`) : la création du Kasten
  //  `BS-KETTE-NORD` KW37 ne se retrouvait dans AUCUNE ligne du journal, alors
  //  que le tableau d'impact du scénario l'exige (`plan.kasten.angelegt`,
  //  acteur, avant `—`). Asymétrie franche : sa SUPPRESSION (`delB`) écrit
  //  déjà sa ligne, avec cascade et mot tapé ; sa pose, non. Un Kasten est
  //  l'objet dont descendent les Einsätze, les Bestätigungen, les nuits, la
  //  paie — n158 « kein Akt ohne Spur » ne peut pas s'arrêter à sa porte.
  //
  //  CE QUE LA LIGNE DIT, ET CE QU'ELLE NE DIT PAS. Un Kasten naît VIDE : le
  //  nom du chantier et les hommes arrivent après, chacun avec sa propre ligne
  //  (`schicht_zugewiesen`). La ligne de naissance porte donc ce qui est vrai à
  //  cet instant — la semaine et le rang du Kasten — et rien de plus. Écrire
  //  « 20 Einsätze » ici serait dater d'avant un fait qui n'a pas eu lieu.
  //  Le payload reste en allemand : le Verlauf est la mémoire de la maison
  //  (doctrine S02), pas un écran traduit.
  // ============================================================
  const kastenAngelegt=(idx,d)=>{logEreignis({domaene:"plan",aktion:"kasten_angelegt",ref:week.tag,
    vorher:null,nachher:`Kasten ${idx+1}`,
    details:{woche:week.tag,block:idx,...(d===undefined?{}:{tag:d})}}).catch(()=>{});};
  const addB=()=>{if(nurLesen)return;const idx=week.blocks.length;mut(w=>w.blocks.push(emptyBlock()));kastenAngelegt(idx);openKasten(idx);};
  const addForDay=(d)=>{if(monatSperrt(d))return;if(nurLesen)return;const idx=week.blocks.length;mut(w=>{const nb=emptyBlock();nb.days[d].uhrzeit="07:00-15:00";w.blocks.push(nb);});kastenAngelegt(idx,d);openKasten(idx);};
  const startResize=(e)=>{e.preventDefault();const y0=(e.touches?e.touches[0].clientY:e.clientY),h0=mosaicH;
    const move=(ev)=>{const y=ev.touches?ev.touches[0].clientY:ev.clientY;setMosaicH(Math.max(160,Math.min(760,h0+(y-y0))));};
    const up=()=>{window.removeEventListener("mousemove",move);window.removeEventListener("mouseup",up);window.removeEventListener("touchmove",move);window.removeEventListener("touchend",up);};
    window.addEventListener("mousemove",move);window.addEventListener("mouseup",up);window.addEventListener("touchmove",move,{passive:false});window.addEventListener("touchend",up);};
  // Wortlaut 25.07 (28) : la miniature demande confirmation AVANT de supprimer.
  // La boîte de la maison remplace le confirm() du navigateur — celui-ci
  // disparaît dans une WebView native, et ne peut pas dire CE QU'ON PERD.
  const delSchichtAusfuehren=(bi,d)=>{
    const b=week.blocks[bi];if(!b)return;
    // S99 — la garde est REDITE ici : ce point d'entrée est rappelé par la
    // boîte de confirmation (`loeschFrage.onOk`), donc par un tick différent
    // de celui du clic. Entre les deux, la clôture du mois a pu tomber.
    if(monatSperrt(d))return;
    // Un MA confirmé retiré par la suppression du jour doit être prévenu —
    // même trou de synchro que delP/setP (audit 23.07, « Aus Schicht entfernt »).
    const namen=b.pers.map(p=>clean(p.perDay[d]&&p.perDay[d].gemeldet)).filter(Boolean);
    b.pers.forEach((p,pi)=>{const nm=clean(p.perDay[d]&&p.perDay[d].gemeldet);
      // 03.09.2026 (renvoi (b)) : par ID, jamais par le premier homonyme.
      if(nm)meldeEntfernt(bi,pi,d,nm,clean(p.perDay[d]&&(p.perDay[d].maId||p.perDay[d].abMaId)));});
    // 02.09.2026, agents — « Supprimer une Schicht entière n'écrit aucun
    // procès verbal au Verlauf ». Wortlaut (40) : « la suppression est une
    // cascade automatique, DOCUMENTÉE » ; A13 : « la suppression cascade
    // laisse son procès verbal ». La seule trace possible venait de
    // `meldeEntfernt`, qui SORT avant d'écrire quand la Bestätigung n'est ni
    // « bestaetigt » ni « geaendert » — cinq hommes posés le matin même
    // partaient donc sans une ligne. Le même geste fait cellule par cellule
    // (setP) en laisse une par nom : deux chemins, un seul tracé.
    logEreignis({domaene:"plan",aktion:"schicht_geloescht",ref:week.tag,
      vorher:namen.join(", ")||null,nachher:null,
      details:{woche:week.tag,block:bi,tag:d,
        baustelle:clean(b.titles&&b.titles[d])||clean((b.titles||[]).find(Boolean))||"—",
        personen:namen,material:((b.mat||[]).filter(x=>x&&Number(x.tag)===d)).length}}).catch(()=>{});
    // 02.09.2026 — décision de Wilfrid, les 245 : LE MATÉRIEL DATÉ D'UN JOUR
    // SUPPRIMÉ PART AVEC LE JOUR. Cela renverse la lecture d'hier, celle qui
    // excusait l'oubli : « le matériel n'est pas un enfant de la Schicht mais
    // du KASTEN ; `tag` n'est qu'une étiquette de jour, librement éditable par
    // le Materialwirt (`mat[mi].tag=+e.target.value`), donc "du matériel sur
    // un jour sans Schicht" est un état NORMAL, pas un orphelin. » Cet état
    // reste normal quand c'est un humain qui le pose ; il ne l'est plus quand
    // c'est la suppression qui le fabrique. La précaution déjà écrite dans
    // `delSchicht` — « au lieu d'un splice local qui laisserait Material/Kosten
    // orphelins » — ne valait que pour la DERNIÈRE Schicht du Kasten ; elle
    // vaut maintenant pour toutes. Le prédicat est celui du procès verbal
    // ci-dessus, au caractère près : ce qui est compté est exactement ce qui
    // est retiré (n°326 — la boîte ne ment ni en trop, ni en moins).
    mut(w=>{const z=w.blocks[bi];if(!z)return;Object.assign(z.days[d],{uhrzeit:"",kunde:"",anr:"",ln:"",lo:"",re:"",status:"",kritisch:"",tp:"",ap:""});z.titles[d]="";z.pers.forEach(p=>Object.assign(p.perDay[d],leereZelle()));
      z.mat=(z.mat||[]).filter(x=>!(x&&Number(x.tag)===d));});
    setOpenBi(null);};
  const delSchicht=(bi,d)=>{const b=week.blocks[bi];if(!b)return;
    // S99 — LE MOIS CLOS REFUSE LA SUPPRESSION. La question se pose ICI et
    // pas dans `delSchichtAusfuehren` : le refus doit arriver AVANT la boîte
    // de confirmation, sinon on fait relire une cascade à quelqu'un pour lui
    // dire non ensuite. (`delSchichtAusfuehren` porte quand même sa garde :
    // c'est la porte que la boîte rappelle, et elle ne doit jamais dépendre
    // de qui l'appelle.)
    if(monatSperrt(d))return;
    // Si c'est la derniere Schicht, supprimer le Kasten via la cascade globale
    // au lieu d'un splice local qui laisserait Material/Kosten orphelins.
    // n°326 : le MEME fait que le libellé du bouton — une seule autorité
    // (lib/woche.js#istLetzteSchicht), sinon l'étiquette et le geste
    // divergent, et c'est exactement ce qui s'est produit.
    if(istLetzteSchicht(b,d)){delB(bi);return;}
    const D=b.days[d]||{};
    const titel=clean(b.titles[d])||clean((b.titles||[]).find(Boolean))||tt("Baustelle");
    const team=b.pers.map(p=>clean(p.perDay[d]&&p.perDay[d].gemeldet)).filter(Boolean);
    // 02.09.2026, agents — « La boîte de confirmation ne nomme pas le
    // matériel qu'elle vide ». Elle comptait les personnes et taisait les
    // lignes de `b.mat` posées sur CE jour : l'Einsatzleiter validait en
    // croyant n'avoir perdu que des affectations. A10 exige la cascade
    // « nommée, comptée, documentée ». (Allemand sans tt() : aucune clef i18n
    // existante ne porte cette phrase, et le banc interdit d'en créer une.)
    // 02.09.2026 — décision de Wilfrid, les 245 : la phrase disait « …bleiben
    // am Baustellenkasten stehen — sie werden NICHT gelöscht », parce que
    // c'était alors la vérité du geste. `delSchichtAusfuehren` emporte
    // désormais les lignes de CE jour ; l'annonce suit l'acte, au même
    // prédicat, sinon la boîte redevient l'étalon n°326 à l'envers.
    const matDesTages=(b.mat||[]).filter(x=>x&&Number(x.tag)===d);
    setLoeschFrage({bi,d,titel,
      text:`${tt(DAYS[d])} · ${titel}${D.uhrzeit?" · "+D.uhrzeit:""}`,
      details:[
        team.length?`${team.length} ${tt("eingeplante Person(en) werden entfernt und benachrichtigt")}: ${team.join(", ")}`:tt("Niemand ist an diesem Tag eingeplant."),
        matDesTages.length?`${matDesTages.length} Material-Position(en) dieses Tages werden mit dem Tag gelöscht`:"Kein Material an diesem Tag",
        tt("Die Baustelle selbst bleibt bestehen — nur dieser Tag wird geleert."),
        // 04.09.2026, règle (1) : le jour vidé ne revient pas — aucune corbeille
        // ne le garde. La boîte le disait par omission ; elle le dit par écrit.
        tt("Dieser Schritt ist unwiderruflich."),
      ].join(" · ")});};
  // ============================================================
  //  03.09.2026, agents R08 — LA DUPLICATION D'UN KASTEN PASSE ELLE AUSSI
  //  PAR LA PORTE.
  //
  //  MESURÉ : `dupB` recopiait `pers[].perDay` tel quel. Les noms retombent
  //  sur les MÊMES jours — donc les mêmes congés approuvés, les mêmes
  //  formations et les mêmes documents expirés s'appliquent — et aucune
  //  question n'était posée. Une équipe entière se reposait sur une seconde
  //  Baustelle le même jour, alors que la même pose faite à la main dans la
  //  cellule aurait été REFUSÉE avec motif par `zellenEntscheidung`.
  //
  //  MÊME DÉCISION QUE `copyWeek` (les 245, 02.09 : « la copie pose la
  //  question à la porte, pour chaque personne reportée ») : Wortlaut 171 et
  //  33 valent à l'ÉCRITURE, pas seulement à l'affichage. `dupB` était le
  //  dernier des gestes qui écrivent des cellules en masse — `setP`,
  //  `teamVomVortag`, `copyWeek` avaient déjà la leur — à ne pas la consulter.
  //
  //  La porte arrive de l'écran (`tuerFuerName`, seul détenteur du contexte
  //  mémoïsé : documents, formations, disponibilités — U0.2 / garde G1) ; le
  //  POSTE reste ouvert pour que l'Einsatzleiter voie ce qui est à repourvoir,
  //  l'écarté est nommé avec le motif DE LA PORTE (`sperrText`, comme les six
  //  autres écrans qui écrivent une cellule) et il entre au Verlauf
  //  (A13 : « qui a posé, qui a retiré, QUI A COPIÉ »).
  // ============================================================
  const dupB=async(bi)=>{
    // ============================================================
    //  04.09.2026 — CHAT/§« bloeckeVerschieben sans frage() ».
    //
    //  MESURÉ : `dupB` insère un Kasten AU MILIEU (`splice(bi+1,0,cp)`), ce qui
    //  RENUMÉROTE tous les Kasten suivants — et fait donc DÉPLACER, chez le
    //  chat comme chez les Bestätigungen, des fils entiers et des réponses
    //  déjà données (`chatRepository.bloeckeVerschieben`, `bestaetigungRepository.
    //  bloeckeVerschieben`, plus bas dans cette même fonction). Son voisin
    //  `delB`, dont la cascade est du même ordre, demande confirmation depuis
    //  le 04.08 ; celui-ci ne demandait rien. Un geste qui renomme les fils
    //  d'une autre équipe se confirme, comme celui qui les efface.
    //
    //  La question est posée AVANT toute écriture — rien n'est à rattraper
    //  ensuite. Pas de motif obligatoire : la duplication ne DÉFAIT aucune
    //  décision, elle en ajoute une (la doctrine du motif vaut pour ce qui
    //  revient sur un acte tranché).
    // ============================================================
    if(nurLesen)return;
    const bTitel=clean(((week.blocks[bi]||{}).titles||[]).find(Boolean))||`${tt("Baustelle")} ${bi+1}`;
    if(!await frage({titel:tt("Baustellenkasten duplizieren?"),gefahr:true,text:bTitel,
      details:tt("Die Kopie wird direkt daneben eingefügt. Chat-Threads und Bestätigungen der folgenden Kästen rücken mit — sie behalten ihre Baustelle, aber die Nummerierung ändert sich."),
      okLabel:tt("Duplizieren")}))return;
    let abgewiesen=[];
    mut(w=>{const cp=JSON.parse(JSON.stringify(w.blocks[bi]));
    cp.days.forEach(D=>{D.status="";D.kritisch="";D.ln="";D.lo="";D.re="";});
    // La porte, nom par nom, sur le jour où la copie retombe — ici le MÊME
    // jour que la source : c'est ce jour-là qui décide, comme partout.
    // (Liste locale puis affectation : `mut` passe par un updater React qui
    // peut être rejoué — on ne veut pas d'un écarté compté deux fois.)
    const raus=[];
    (cp.pers||[]).forEach(p=>(p.perDay||[]).forEach((pd,dd)=>{
      const nm=clean(pd&&pd.gemeldet);if(!nm)return;
      const urteil=tuerFuerName(nm,dayDate(week.monday,dd),clean(pd.funktion))||{};
      if(urteil.erlaubt!==false)return;
      raus.push({name:nm,tag:dd,gruende:urteil.gruende||[]});
      // Le poste reste ouvert, la personne s'en va : la duplication ne doit
      // pas effacer le travail à faire, seulement le nom que la porte refuse.
      pd.gemeldet="";pd.maId="";pd.auto="";}));
    abgewiesen=raus;
    w.blocks.splice(bi+1,0,cp);});
    const refus=[...new Map(abgewiesen.map(a=>[a.name+"|"+(sperrText(a.gruende,tt,dateLabel)||""),a])).values()]
      .map(a=>{const gr=sperrText(a.gruende,tt,dateLabel);
        return "⛔ "+a.name+" "+tt("kann nicht eingeplant werden")+(gr?" — "+gr:"");}).join(" · ");
    // 02.09.2026, agents — A13 « qui a posé, qui a retiré, QUI A COPIÉ » :
    // la duplication d'un Kasten ne laissait rien non plus. Même ligne que
    // `woche_kopiert`, à l'échelle du Kasten.
    // 03.09.2026 — et, comme `woche_kopiert`, la trace dit AUSSI qui n'est
    // pas venu avec le clone, et pourquoi.
    logEreignis({domaene:"plan",aktion:"kasten_dupliziert",ref:week.tag,
      vorher:null,nachher:clean((week.blocks[bi]&&week.blocks[bi].titles||[]).find(Boolean))||null,
      details:{woche:week.tag,quelleBlock:bi,zielBlock:bi+1,
        abgewiesen:abgewiesen.map(a=>({name:a.name,block:bi+1,tag:a.tag,gruende:a.gruende}))}}).catch(()=>{});
    // n°189 : un écarté se NOMME. Aucun libellé neuf — c'est la phrase des
    // cinq autres écrans (`kann nicht eingeplant werden` + `sperrText`).
    if(refus)toast(refus,"warn");
    // Les fils de chat portent l'index du bloc : l'insertion décale bi+1…
    // (audit 23.07 — sinon une équipe voit les messages d'une autre Baustelle).
    chatRepository.bloeckeVerschieben(week.tag,bi+1).catch(e=>console.warn("[plan] chat-verschub",e));
    // 03.09.2026, agents (rejeu R08) — ET LES BESTÄTIGUNGEN AUSSI. La loi du
    // lieu est écrite trois cents lignes plus bas, dans `delP` : « JAMAIS de
    // splice au milieu : les Bestätigungen (conf2) sont clées par POSITION de
    // ligne … décaler les lignes suivantes ferait passer un MA vert à
    // "offen" ». `dupB` faisait ce splice au niveau des KASTEN et ne déplaçait
    // que les fils de chat. Rejoué avec la MÊME personne dans le Kasten source
    // et dans son voisin (le cas ordinaire — une équipe revient sur deux
    // Baustellen la même semaine), la vraie `wochenStatus` rendait deux
    // mensonges d'un seul geste : le clone que personne n'a confirmé passait
    // BESTÄTIGT, et le voisin réellement confirmé retombait à « offen ».
    // Même remède que le chat, au même endroit, tracé de la même façon.
    bestaetigungRepository.bloeckeVerschieben(week.tag,bi+1).catch(e=>console.warn("[plan] conf2-verschub",e));};
  const delB=async(bi)=>{
    if(nurLesen)return;
    const block=week.blocks[bi];if(!block)return;
    // S77 — verrou synchrone : tant que la cascade travaille sur CE Kasten,
    // aucun second geste ne repart dessus (le « × » reste à l'écran le temps
    // des ~50 magasins).
    const loeschSchluessel=`${week.tag}|${bi}`;
    if(loeschLaeuft.current.has(loeschSchluessel))return;
    const originalTitel=clean((block.titles||[]).find(Boolean));
    const titel=originalTitel||`${tt("Baustelle")} ${bi+1}`;
    // Wortlaut 40 (réaffirmé le 04.08) : suppression manuelle = TOUT est
    // exclu, dans toute l'application — la cascade complète, toujours.
    const plan=baustellenLoeschplan(data.weeks,{weekTag:week.tag,bi,baustelle:originalTitel});
    // Cascade sur toute l'application, réparable seulement par un backup.
    if(!await frage({titel:tt("Baustelle wirklich vollständig löschen?"),text:titel,
      details:`${plan.refs.length} ${tt("Baustellenkasten")} · Material/QR · Rückgaben · LN · Dateien · Zuordnungen · Benachrichtigungen\n\n${tt("Diese Löschung betrifft die ganze Anwendung und kann nur über ein Backup wiederhergestellt werden.")}\n${tt("Dieser Schritt ist unwiderruflich.")}`,
      wort:tt("LÖSCHEN"),okLabel:tt("OK, löschen")}))return;
    // Le mot est écrit, la maison part : le verrou s'arme AVANT le premier
    // `await`, et l'écran le dit (bord (1) du récit : après un « Abbrechen »,
    // rien ne s'est armé, le Kasten reste entier et cliquable).
    loeschLaeuft.current.add(loeschSchluessel);setLoeschtBi(bi);
    const maNamen=new Set();
    plan.refs.forEach((r)=>{const w=data.weeks.find(x=>x.tag===r.weekTag);const b=w&&w.blocks[r.bi];
      (b&&b.pers||[]).forEach(p=>(p.perDay||[]).forEach(pd=>{const n=clean(pd.gemeldet)||clean(pd.abgerechnet);if(n)maNamen.add(n);}));});
    try{
      // n°77 : feedback immédiat — la cascade travaille, l'écran le dit.
      toast(`⏳ ${titel} ${tt("wird gelöscht …")}`);
      // ============================================================
      //  13.08 · DÉFAUT n°130 — LE JOURNAL NOMMAIT UN RÔLE, PAS UNE PERSONNE.
      //
      //  Mesuré au TEST 5 : la suppression de `T5-BAU-DELETE` s'inscrivait
      //  « 👤 master · Administrator ». Le même journal, quarante minutes plus
      //  tôt, portait « 👤 wilfried_r@yahoo.fr · Administrator » pour un simple
      //  changement de statut. Deux actes de la même session, deux identités.
      //
      //  On passait `drole` — l'identifiant du PROFIL. Or un profil n'est pas
      //  quelqu'un : plusieurs personnes partagent `master`. Sur l'acte le plus
      //  destructeur de l'app, « qui » redevenait « lequel d'entre eux ».
      //
      //  L'ironie : la suppression de TOUT le plan (ligne ~830) passait déjà
      //  `account?.email`. C'est le geste le plus fréquent qui était le moins
      //  traçable.
      //
      //  Même source que le n°128 : `verlaufAkteur()` — le NOM, jamais l'objet.
      // ============================================================
      //  (`account` n'est pas en scope ici — le lint l'a dit avant moi ;
      //   `verlaufAkteur()` porte déjà le nom de la session, c'est sa raison
      //   d'être.)
      const werLoescht=verlaufAkteur()?.name||drole||"Disposition";
      const erg=await baustelleSidecarsLoeschen(plan,{wer:werLoescht,grund:"Baustelle im Einsatzplan gelöscht"});
      const proWoche={};plan.refs.forEach(r=>(proWoche[r.weekTag]||(proWoche[r.weekTag]=new Set())).add(r.bi));
      data.weeks.forEach((w,i)=>{const ids=proWoche[w.tag];if(ids)updateWeek(i,nw=>{nw.blocks=nw.blocks.filter((_,idx)=>!ids.has(idx));});});
      setHinweise(await sGet("state:hinweise",{}));
      setLnState(await sGet("state:ln",{}));
      await Promise.allSettled([...maNamen].map(name=>{const id=maByName(data.stammdaten,name)?.id;
        return id?notificationsRepository.sende(baustelleGeloeschtNotif(id,titel)):Promise.resolve();}));
      setOpenBi(null);setPostfachBi(null);
      toast(`✓ ${titel} · ${erg.kaesten} ${tt("Kasten vollständig gelöscht")}`);
    // 03.09.2026 (soir) · K-1691 — MESURÉ à l'écran le 03.09 (piece
    // R08-C77-KOLLISION-ODER-REFUS.json) : la cascade partielle rendait
    // « Kollision: state:lohn » tel quel, un nom de clef technique là où il
    // faut une phrase. `schreibFehlerText` la donne (KOLLISION_MELDUNG).
    }catch(e){toast(tt(e&&e.message?schreibFehlerText(e):"Löschen fehlgeschlagen"),"err");}
    // Le verrou se rend dans TOUS les cas — une cascade qui échoue laisse un
    // Kasten qu'il faut pouvoir reprendre.
    finally{loeschLaeuft.current.delete(loeschSchluessel);setLoeschtBi(null);}
  };
  const setTitle=(bi,val)=>{
    // L'Ort fait partie du fingerprint de Bestätigung : le renommer fait passer
    // les confirmés en « neu bestätigen » — il faut le leur DIRE (dédup session).
    if(!nurLesen){const b0=week.blocks[bi];
      if(b0)for(let d=0;d<7;d++)if(b0.days[d].uhrzeit||b0.days[d].kunde||b0.days[d].anr)meldeAenderung(bi,d);}
    // 02.09.2026, agents — « Renommer une Baustelle laisse son adresse
    // orpheline sous l'ancien nom ». `stammdaten.baustellenAdr` est clé par
    // le NOM : renommé, le chantier perd son adresse (matrice « OHNE
    // STARTADRESSE », Unterkunft « keine Adresse hinterlegt », maBedarfStufe
    // « pruefen »), et l'ancienne entrée survit à un chantier qui n'existe
    // plus sous ce nom (A10, orphelin). Le voisin `setAddr` sait déjà qu'un
    // déménagement périme les trajets : la même conscience manquait d'un
    // cran au-dessus. On DÉPLACE l'entrée, on ne la duplique pas — deux
    // adresses pour un chantier seraient deux autorités.
    const altTitel=clean((week.blocks[bi]&&week.blocks[bi].titles||[]).find(Boolean));
    const neuTitel=clean(val);
    if(!nurLesen&&setStammdaten&&altTitel&&neuTitel&&altTitel!==neuTitel){
      const adrBuch={...((data.stammdaten&&data.stammdaten.baustellenAdr)||{})};
      const alteAdr=clean(adrBuch[altTitel]);
      if(alteAdr&&!clean(adrBuch[neuTitel])){
        delete adrBuch[altTitel];adrBuch[neuTitel]=alteAdr;
        setStammdaten({...data.stammdaten,baustellenAdr:adrBuch});
        logEreignis({domaene:"stammdaten",aktion:"baustellen_adresse_verschoben",ref:neuTitel,
          vorher:altTitel,nachher:neuTitel,details:{adresse:alteAdr}}).catch(()=>{});
      }
    }
    mut(w=>{const b=w.blocks[bi];
    for(let d=0;d<7;d++)if(b.titles[d]||b.days[d].uhrzeit||b.days[d].kunde||b.days[d].anr)b.titles[d]=val;
    if(!b.titles.some(Boolean))b.titles[0]=val;});};
  const setAddr=(bi,v)=>{
    const alt=week&&week.blocks[bi]&&week.blocks[bi].addr;
    mut(w=>{w.blocks[bi].addr=v;});
    // MEME REGLE DE L'AUTRE COTE. Une Baustelle qui demenage perime TOUS les
    // trajets qui y menent — et il y en a un par salarie, pas un seul.
    {
      distanzRepository.adresseGeaendert({alt,neu:v},"stammdaten")
        .then(n2=>{if(n2)toast(`${n2} ${tt("Strecken verworfen — Adresse geändert")}`,"warn");})
        .catch(e=>console.warn("[distanz] invalidierung",e));
    }};
  const toggleDay=async(bi,d)=>{
    const b0=week.blocks[bi];const D0=b0&&b0.days[d];if(!b0)return;
    const aktiv=!!(D0.uhrzeit||D0.kunde||D0.anr);
    if(aktiv&&!nurLesen){
      // Désactiver un jour où des personnes sont posées = les retirer :
      // garde-fou + notif « Aus Schicht entfernt » aux confirmés (audit 23.07).
      // 03.09.2026 (renvoi (b)) : l'identifiant de la cellule part avec le nom
      // — c'est LUI qui désigne la personne à prévenir, pas l'homonyme.
      const betroffen=b0.pers.map((p,pi)=>({pi,nm:clean(p.perDay[d]&&p.perDay[d].gemeldet),
        id:clean(p.perDay[d]&&(p.perDay[d].maId||p.perDay[d].abMaId))})).filter(x=>x.nm);
      // 02.09.2026 — décision de Wilfrid, les 245 : DÉSACTIVER UN JOUR EMPORTE
      // SON MATÉRIEL, exactement comme le supprimer. Deux chemins produisaient
      // le même orphelin ; une règle sans autorité unique finit toujours par se
      // contredire (garde G1). Le garde-fou ne parlait que des personnes
      // (« X eingeplante Person(en) werden von diesem Tag entfernt ») : il
      // nomme désormais aussi les lignes de `mat` de ce jour, et la doctrine
      // n°158 veut que l'écriture laisse sa ligne au Verlauf — celle-ci n'en
      // laissait aucune. Prédicat identique à `delSchichtAusfuehren` :
      // compté = annoncé = retiré. (Allemand sans tt() : aucune clef i18n
      // existante ne porte cette phrase, et le banc interdit d'en créer une.)
      const matDesTages=(b0.mat||[]).filter(x=>x&&Number(x.tag)===d);
      if(betroffen.length||matDesTages.length){
        // n°145 : le rouge reste — des affectations disparaissent vraiment. Mais
        // le bouton nomme LE geste demandé, pas une suppression qui n'a pas lieu.
        if(!await frage({titel:tt("Tag deaktivieren?"),okLabel:tt("Tag deaktivieren"),
          text:`${betroffen.length} ${tt("eingeplante Person(en) werden von diesem Tag entfernt.")}`,
          details:[betroffen.map(x=>x.nm).join(", "),
            matDesTages.length?`${matDesTages.length} Material-Position(en) dieses Tages werden mit dem Tag gelöscht`:"",
          ].filter(Boolean).join(" · ")}))return;
        betroffen.forEach(x=>meldeEntfernt(bi,x.pi,d,x.nm,x.id));}
      logEreignis({domaene:"plan",aktion:"tag_deaktiviert",ref:week.tag,
        vorher:betroffen.map(x=>x.nm).join(", ")||null,nachher:null,
        details:{woche:week.tag,block:bi,tag:d,
          baustelle:clean(b0.titles&&b0.titles[d])||clean((b0.titles||[]).find(Boolean))||"—",
          personen:betroffen.map(x=>x.nm),material:matDesTages.length}}).catch(()=>{});}
    if(!aktiv&&!nurLesen){
      // Réactivation avec 07:00-15:00 par défaut → les anciens confirmés du jour
      // repassent « geaendert » : notif « neu bestätigen » (dédup session).
      const key=`${week.tag}:${bi}:${d}`;
      if(!aendNotifiziert.current.has(key)){
        const seen=new Set();const baustelle=(b0.titles[d]||b0.titles.find(Boolean))||"—";
        b0.pers.forEach(p=>{const nm=clean(p.perDay[d]&&p.perDay[d].gemeldet);if(!nm)return;
          const id=maByName(data.stammdaten,nm)?.id;
          if(id&&!seen.has(id)){seen.add(id);melde(schichtAenderungNotif(id,baustelle,{wi,weekTag:week.tag,block:bi,tag:d}));}});
        if(seen.size)aendNotifiziert.current.add(key);}}
    mut(w=>{const b=w.blocks[bi];const D=b.days[d];
    if(D.uhrzeit||D.kunde||D.anr){Object.assign(D,{uhrzeit:"",kunde:"",anr:"",ln:"",lo:"",re:"",status:"",kritisch:"",tp:"",ap:""});b.titles[d]="";
      // 02.09.2026 — les 245 : le matériel du jour désactivé part avec lui
      // (même geste que `delSchichtAusfuehren`, même prédicat).
      b.mat=(b.mat||[]).filter(x=>!(x&&Number(x.tag)===d));}
    else{D.uhrzeit="07:00-15:00";b.titles[d]=b.titles.find(Boolean)||"";
      // n°400 : le repli de nom pose par `setTitle` (l.2797) quand le Kasten
      // n'avait AUCUN jour a fait son temps — le nom vit desormais sur un
      // vrai jour. Laisse en place, il restait plante sur un jour vide et le
      // mosaique y voyait une seconde Schicht. On guerit la DONNEE, pas
      // seulement l'affichage.
      for(let i=0;i<7;i++)if(i!==d&&!tagHatDaten(b,i))b.titles[i]="";}});};
  // Émission cloche best-effort (miroir des benachrichtige_* serveur).
  const melde=(n)=>{notificationsRepository.sende(n).catch(e=>console.warn("[plan] notification",e));};
  // A1 : bascule storniert/Ausfall → « Baustelle storniert » au SEUL Mitarbeiter
  // planifié (non abgelehnt) de ce Schicht (block+jour). Jamais de diffusion.
  const meldeStorno=(bi,d,status,grund)=>{
    const eins=weekEinsaetze(week).filter(e=>e.block===bi&&e.tag===d);
    const zielFein={wi,weekTag:week.tag,block:bi,tag:d};
    stornoNotifikationen(eins,status,(name)=>maByName(data.stammdaten,name)?.id,best.statusMap,zielFein,grund).forEach(melde);
    // Test final 10.08 · S-077 — ET ON RETIRE CE QUI N'A PLUS D'OBJET.
    // Annoncer l'annulation ne suffit pas : la demande « bitte bestätigen »
    // restait dans la cloche du même homme, BOUTONS ACTIFS, sous le message
    // qui la démentait. Une consigne périmée se retire, elle ne se commente
    // pas. Le ciblage est exact (semaine + bloc + jour) et le retrait est
    // best-effort : un échec ici ne doit jamais manger le changement de statut.
    const maIds=[...new Set(eins.map(e=>maByName(data.stammdaten,e.name)?.id).filter(Boolean))];
    // n°187 : la purge ne regardait que les boites des MITARBEITER. Une
    // consigne adressee a la Disposition — « ein Problem festgestellt »,
    // « Material bitte pflegen » — survivait a l annulation de sa Schicht.
    // Meme doctrine, memes destinataires : une consigne perimee se retire.
    const boxen=[...maIds.map(id=>({art:"ma",id})),
      ...DISPO_BOXEN_BEI_STORNO.map(drole=>({art:"dispo",drole}))];
    Promise.all(boxen.map(who=>notificationsRepository.list(who)
      .then(l=>Promise.all(veralteteSchichtNotifs(l,zielFein).map(nid=>notificationsRepository.zurueckziehen(nid))))))
      .then(()=>queryClient.invalidateQueries({queryKey:["notifications"]}))
      .catch(e=>console.warn("[plan] veraltete Schicht-Notifs",e));
    // Test final 10.08 · S-077 — ET LE COVOITURAGE DU JOUR.
    // Le contrôle `fgAktualitaet` existait, mais son seul déclencheur était
    // l'ouverture de l'onglet Fahrgemeinschaft sur ce jour précis : entre
    // l'annulation et cette visite, le conducteur lisait « Baustelle
    // storniert » dans sa cloche et un covoiturage confirmé sur sa carte.
    // Le juge est ici, à la porte. Plus personne du groupe sur ce chantier ce
    // jour-là → la FG est dissoute ; il en reste → « Problem », quelqu'un
    // doit réorganiser. Best-effort, comme le reste : un échec de cascade ne
    // mange jamais le changement de statut.
    try{
      const dd=dayDate(week.monday,d);
      if(dd){const datum=isoDay(dd);
        // `mut()` vient d'écrire, mais la closure tient encore l'ANCIEN plan :
        // sans cette substitution la journée annulée compterait comme active
        // et la cascade ne verrait rien. Le nouveau statut est celui qu'on
        // nous passe — la même valeur qui part aux notifications.
        const eintraege=[];
        for(const w2 of (data.weeks||[]))for(const e2 of weekEinsaetze(w2)){
          const d2=dayDate(w2.monday,e2.tag);
          if(!d2||isoDay(d2)!==datum||!clean(e2.name))continue;
          const dieseSchicht=w2.tag===week.tag&&e2.block===bi&&e2.tag===d;
          eintraege.push({name:e2.name,baustelle:e2.baustelle,
            status:dieseSchicht?status:(e2.status||"")});}
        const baustelle=(week.blocks[bi]&&(week.blocks[bi].titles[d]||week.blocks[bi].titles.find(Boolean)))||"";
        fahrgemeinschaftenRepository.stornoKaskade({datum,baustelle,eintraege},"Einsatzleitung")
          .catch(e=>console.warn("[plan] FG-Storno-Kaskade",e));}
    }catch(e){console.warn("[plan] FG-Storno-Kaskade",e);}};
  // n°234 — LA SCHICHT A DE NOUVEAU LIEU : ON RETIRE L'ANNONCE CONTRAIRE.
  // Symétrique exact de la purge ci-dessus, appliquée cette fois à l'annonce
  // d'annulation elle-même. Sans elle, un homme dont la journée est rétablie
  // garde dans sa cloche « Dieser Einsatz findet nicht statt » — mesuré :
  // le message du TEST 49 y dormait encore 40 minutes après le rétablissement.
  // Ciblage exact (semaine + bloc + jour) et best-effort, comme le reste.
  const zieheStornoMeldungZurueck=(bi,d)=>{
    const eins=weekEinsaetze(week).filter(e=>e.block===bi&&e.tag===d);
    const zielFein={wi,weekTag:week.tag,block:bi,tag:d};
    const maIds=[...new Set(eins.map(e=>maByName(data.stammdaten,e.name)?.id).filter(Boolean))];
    Promise.all(maIds.map(id=>notificationsRepository.list({art:"ma",id})
      .then(l=>Promise.all(hinfaelligeStornoNotifs(l,zielFein).map(nid=>notificationsRepository.zurueckziehen(nid))))))
      .then(()=>queryClient.invalidateQueries({queryKey:["notifications"]}))
      .catch(e=>console.warn("[plan] Storno-Meldung zurueckziehen",e));};
  // A3 : saisie de matériel par l'Einsatzleiter → « Material geplant » au SEUL
  // profil Materialwirtschaft (déclencheur de son travail, Wortlaut 17.07).
  const meldeMaterial=(bi,d)=>{
    const key=`${week.tag}:${bi}:${d}`;
    if(matNotifiziert.current.has(key))return;
    matNotifiziert.current.add(key);
    const b=week.blocks[bi];const baustelle=(b&&(b.titles[d]||b.titles.find(Boolean)))||"—";
    melde(materialGeplantNotif(baustelle,{wi,tag:week.tag,bi}));};
  // Wortlaut 18.07 : changement d'un Schicht déjà confirmé → notif « neu bestätigen »
  // au(x) MA concerné(s) (Bestätigung erloschen). Dédup 1×/Schicht/session, et
  // seulement si au moins un MA avait confirmé (pas de spam en planification initiale).
  // 05.09.2026 · S03 — `aenderung` ({feld,alt,neu}) voyage jusqu'à la cloche :
  // « ancienne heure → nouvelle heure ». Sans lui, le message disait
  // « Zeit/Ort/Datum wurde geändert » — trois champs sous un mot, aucune valeur.
  const meldeAenderung=(bi,d,aenderung=null)=>{
    const key=`${week.tag}:${bi}:${d}`;
    if(aendNotifiziert.current.has(key))return;
    const eins=weekEinsaetze(week).filter(e=>e.block===bi&&e.tag===d);
    const betroffen=eins.filter(e=>{const s=best.statusMap.get(e.id);return s&&(s.st==="bestaetigt"||s.st==="geaendert");});
    if(!betroffen.length)return;
    aendNotifiziert.current.add(key);
    const b=week.blocks[bi];const baustelle=(b&&(b.titles[d]||b.titles.find(Boolean)))||"—";
    const seen=new Set();
    betroffen.forEach(e=>{const id=maByName(data.stammdaten,e.name)?.id;
      if(id&&!seen.has(id)){seen.add(id);melde(schichtAenderungNotif(id,baustelle,{wi,weekTag:week.tag,block:bi,tag:d},aenderung));}});
    // §12.3 — LE VERLAUF DIT CE QUE ÇA A ENTRAÎNÉ. C'est l'exemple même du
    // concept : « 6 Bestätigungen zurückgesetzt, Fahrgemeinschaft muss neu
    // geprüft werden ». Sans ces conséquences, le journal prouve qu'on a
    // changé une heure ; il n'explique pas pourquoi six personnes ne se
    // sont plus présentées.
    try{
      const dd=dayDate(week.monday,d);
      const fgBetroffen=!!(dd&&betroffen.some(e=>{
        const st=maFgStatusAm({fahrgemeinschaften:fgListe,vorschlaege:fgVorschlaegeListe,
          maIdOderName:e.name,datum:isoDay(dd)}).stufe;
        return st==="fahrer"||st==="mitfahrer"||st==="vorschlag";}));
      // 05.09.2026 · S03 — LE JOURNAL DISAIT « CHANGÉ », JAMAIS DE QUOI À QUOI.
      // La ligne portait ses CONSÉQUENCES (§12.3, ci-dessus) et pas le FAIT :
      // le Verlauf a deux colonnes « vorher / nachher », et celle-ci les
      // laissait vides. L'impact attendu du scénario les nomme mot pour mot —
      // « avant 06:00–16:00, après 13:00–23:00 ». Une trace qui prouve qu'on a
      // touché à une heure sans dire laquelle ne se relit pas : c'est ce que
      // l'Einsatzleitung vient chercher quand la question se pose trois
      // semaines plus tard.
      const aend=aenderung||{};
      logEreignis({domaene:"planung",aktion:"schicht_geaendert",
        ref:{weekTag:week.tag,block:bi,tag:d,baustelle},
        vorher:clean(aend.alt)||null,nachher:clean(aend.neu)||null,
        details:{feld:aend.feld||null,
          wirkung:{bestaetigungenZurueck:betroffen.length,
            betroffene:[...new Set(betroffen.map(e=>e.name))],
            fahrgemeinschaft:fgBetroffen,notifikationen:seen.size}}})
        .catch(err=>console.warn("[plan] Verlauf",err));
    }catch(err){console.warn("[plan] Verlauf",err);}};
  // CORRECTION 06.08 (bug signalé : « on n'arrive pas à changer le statut
  // d'une Baustelle, ça bugue ») : l'ÉCRITURE PASSE D'ABORD. Auparavant
  // mut() était la dernière ligne — la moindre erreur dans une notification
  // (destinataire inconnu, Mitarbeiter absent des Stammdaten…) ou un
  // window.prompt annulé empêchait le statut d'être enregistré, sans le
  // moindre message. Désormais : on écrit, PUIS on notifie ; chaque effet
  // de bord est isolé, un échec ne peut plus manger la saisie.
  const setDay=async(bi,d,f,v)=>{
    // S20 — LE MOIS CLOS REFUSE LE STATUT ET L'HEURE. `status` décide de
    // l'argent (Storniert = 0, Ausfall bezahlt/unbezahlt), `uhrzeit` décide
    // des heures : les deux champs de cette porte sont de la paie. Le refus
    // vient AVANT l'écriture — ici, contrairement au 06.08, il n'y a rien à
    // sauver : on ne veut justement pas que la saisie passe.
    if(monatSperrt(d))return;
    const D=week.blocks[bi]&&week.blocks[bi].days[d];
    const altStatus=clean(D&&D.status)||"geplant";
    // 05.09.2026 · S03 — la valeur d'AVANT, lue avant `mut` : la cloche
    // « neu bestätigen » doit dire l'ancienne heure ET la nouvelle. Après
    // l'écriture, `D` porte déjà la nouvelle et l'ancienne n'existe plus.
    const altWert=clean(D&&D[f]);
    const neuStatus=clean(v)||"geplant";
    const istStatus=f==="status";
    // n°234 — CE QUI COMPTE EST OÙ L'ON ARRIVE, PAS D'OÙ L'ON VIENT. Cette
    // ligne testait autrefois l'entrée dans la famille (`!istStornoStatus(alt)
    // && istStornoStatus(neu)`) : « bezahlt → unbezahlt » n'allumait donc rien,
    // et c'est pourtant la transition qui retire sa paie au Mitarbeiter. La
    // règle vit maintenant dans le module, avec son banc.
    const wirdStorniert=istStatus&&stornoMeldungFaellig(D&&D.status,v);
    // …et la sortie de la famille : la Schicht a de nouveau lieu, l'annonce
    // « findet nicht statt » qui dort dans sa cloche est devenue fausse.
    const stornoZurueckgenommen=istStatus&&stornoAufgehoben(D&&D.status,v);
    // 1) LA SAISIE, toujours et d'abord.
    mut(w=>{w.blocks[bi].days[d][f]=v;});
    if(nurLesen)return;
    // 2) LE MOTIF — demandé APRÈS l'écriture, et c'est délibéré. La boîte de la
    // maison est asynchrone : la demander avant rendrait l'enregistrement du
    // statut dépendant d'une réponse, et c'est exactement le bug du 06.08
    // (« on n'arrive pas à changer le statut, ça bugue »). Le motif ne sert
    // qu'au Verlauf et à la notification, qui viennent après — il peut donc
    // attendre. Le statut, lui, est déjà posé.
    let grund=null;
    // S-075 : « Problem » rejoint les statuts qui demandent leur motif. Une
    // escalade sans cause n'est pas exploitable par celui qui la reçoit.
    if(istStatus&&altStatus!==neuStatus&&(wirdStorniert||neuStatus==="Problem")){
      try{
        const a=await frage({titel:tt("Grund für diesen Status?"),
          text:`${(week.blocks[bi]&&(week.blocks[bi].titles[d]||week.blocks[bi].titles.find(Boolean)))||"—"} · ${statusLabel(neuStatus)||neuStatus}`,
          details:tt("Der Grund kommt in den Verlauf und in die Benachrichtigung."),
          // 05.09.2026 — S29 : « Le Grund est Pflicht ». Le scénario terrain
          // range « le storno écrit sans Grund » parmi ses signatures d'échec,
          // et ce motif ne sert pas qu'au Verlauf : la cascade
          // `schichtStorniert` (quelques lignes plus bas) le fait voyager
          // jusqu'au TEXTE DE LA CLOCHE que reçoit le Mitarbeiter dont la
          // demande tombe en `entfallen`. Un « (optional) » y laissait une
          // chute muette — le défaut n°221, déplacé d'un cran. La maison a
          // déjà ce mot pour le même geste ailleurs (« Ja, stornieren ») :
          // même étiquette, même Pflicht.
          // L'ORDRE, LUI, NE CHANGE PAS : la saisie est écrite AVANT la
          // question (doctrine du 06.08, dix lignes plus haut). Le champ ne se
          // valide plus à vide ; un abandon de la boîte ne mange pas le statut.
          gefahr:false,eingabe:{label:tt("Grund (Pflicht)"),pflicht:true,mehrzeilig:true},okLabel:tt("Speichern")});
        grund=(a&&a.ok&&a.text.trim())||null;
      }catch{grund=null;}
    }
    // 3) Les effets de bord — chacun isolé.
    if(istStatus&&altStatus!==neuStatus){
      // Bloc 3 (mission 48) : CHAQUE changement de statut entre au Verlauf —
      // ancien statut, nouveau statut, personne responsable, date+heure, motif.
      try{schichtStatusSpur({week,bi,d,alt:altStatus,neu:neuStatus,grund})
        .catch(err=>console.warn("[plan] Verlauf",err));}
      catch(err){console.warn("[plan] Verlauf",err);}
    }
    if(wirdStorniert){
      try{meldeStorno(bi,d,v,grund);}catch(err){console.warn("[plan] Storno-Notif",err);}
      // ============================================================
      //  04.09.2026 — G8 ① : LE DÉCLENCHEUR QUI MANQUAIT À LA CASCADE.
      //
      //  `sonstigeAntraegeRepository.schichtStorniert` (repository.js:857) est
      //  écrite, prouvée et idempotente — et elle n'avait AUCUN appelant
      //  d'écran. Les Tausch et Vorschuss d'une Schicht annulée ne s'éteignaient
      //  que par la convergence PARESSEUSE de `schichtenAbgleichen`, au prochain
      //  affichage du module : entre les deux, le Mitarbeiter voyait sa demande
      //  « en cours » sur une Schicht qui n'aurait plus lieu. Le Wortlaut du
      //  06.08 dit l'inverse mot pour mot : « tout ce qui concerne le schicht
      //  doit etre storniert … MEME CHEZ LES MITARBEITER ».
      //
      //  BEST-EFFORT, JAMAIS BLOQUANT : la leçon du 06.08 (« on n'arrive pas à
      //  changer le statut, ça bugue ») tient toujours — un effet de bord ne
      //  mange pas la saisie. Le motif du storno voyage avec la cascade ; la
      //  porte écrit sa propre trace et ses propres cloches.
      // ============================================================
      sonstigeAntraegeRepository.schichtStorniert({tag:week.tag,
        schichtRef:{weekTag:week.tag,block:bi,tag:d},
        akteur:(verlaufAkteur()&&verlaufAkteur().name)||drole||null,grund})
        .catch(err=>console.warn("[plan] Antrag-Kaskade",err));
    }
    if(stornoZurueckgenommen){
      try{zieheStornoMeldungZurueck(bi,d);}catch(err){console.warn("[plan] Storno-Meldung zurueckziehen",err);}
    }
    // Test final 09.08 · S-075 — LE CONSTAT « PROBLEM » A ENFIN UN DESTINATAIRE.
    // Mesuré en production : la bascule sur « Problem » n'émettait rien (cloche
    // inchangée à 89), et les deux écrans qui devraient la porter affichaient
    // « sauber geplant » et « alles im grünen Bereich ». Le Verlauf, lui,
    // enregistrait déjà le changement — la trace existait, la remontée non.
    if(istStatus&&altStatus!==neuStatus&&neuStatus==="Problem"){
      try{const b=week.blocks[bi];const baustelle=(b&&(b.titles[d]||b.titles.find(Boolean)))||"—";
        melde(schichtProblemNotif(baustelle,{tag:tt(DAYS[d]),grund,
          ziel:{wi,weekTag:week.tag,block:bi,tag:d}}));}
      catch(err){console.warn("[plan] Problem-Notif",err);}
    }
    if((f==="uhrzeit"||f==="tp")&&clean(v)){
      try{meldeAenderung(bi,d,{feld:f,alt:altWert,neu:clean(v)});}
      catch(err){console.warn("[plan] Änderungs-Notif",err);}
    }};
  // Audit LIVE 06.08 : la ligne neuve arrivait PRÉ-REMPLIE avec le premier
  // Mitarbeiter de la liste (alphabétique) — en production, ça affectait
  // « Alain » par accident, notification réelle comprise. La ligne naît VIDE.
  //
  // Q25, tranchée par Wilfrid le 02.09.2026 : LA FONCTION NON PLUS N'EST PLUS
  // PRÉ-CHOISIE. Elle l'était — `FUNKTIONEN[0]`, c'est-à-dire « 100 SI »,
  // premier de la liste — et le commentaire d'alors la disait « inerte tant
  // qu'aucun nom n'est saisi ». Le scan du plan réel (K-0079, 29.08, lecture
  // seule des 17 semaines) a montré le contraire : SEIZE lignes « (offen) »
  // sur 51 lignes de personnel, dont QUATORZE en 100 SI et deux en 150 SA.
  // Une fonction que personne n'a choisie n'est pas inerte : elle se voit sur
  // la carte du mosaïque et elle part avec la ligne. La fonction est un choix,
  // jamais un héritage de l'ordre de la liste — le sélecteur porte déjà son
  // « — Funktion — » vide, et la carte affiche « — » quand rien n'est choisi.
  // 03.09.2026 (R08/A6) — LA LIGNE NEUVE SE DECLARE, SINON ELLE NAIT INVISIBLE.
  // Depuis Q25 la cellule ouverte est entierement vide ; le corps de la table
  // ne montre que les lignes qui portent quelque chose CE jour-la (les sept
  // jours partagent `pers`). Sans cette declaration, « + Mitarbeiter » n'ouvrait
  // plus aucun champ — mesure a l'ecran en production, R08-A6-REPETITION.json.
  // Le fait est d'ECRAN, jamais ecrit dans la semaine : aucune ligne fantome
  // ne doit survivre a un rechargement (K-0079, les seize « (offen) »).
  const addP=(bi,d)=>{
    const pi=(week&&week.blocks[bi]&&week.blocks[bi].pers.length)||0;
    mut(w=>{const row=leereZeile();
      row.perDay[d]=leereZelle();w.blocks[bi].pers.push(row);});
    setFrischeZeilen(alt=>{const neu=new Set(alt);neu.add(`${week&&week.tag}:${bi}:${pi}:${d}`);return neu;});
  };
  // Un MA CONFIRMÉ retiré/remplacé doit être PRÉVENU — sinon il se présente au
  // chantier (trou synchro plan↔Bestätigung). Dédup par semaine/jour/ligne/MA.
  // 03.09.2026 — WILFRID TRANCHE (renvoi (b) de la vague 3) : ON PRÉVIENT PAR
  // IDENTIFIANT, PLUS PAR NOM. `maByName` rend le PREMIER homonyme de la
  // liste : chez deux « Müller », l'homme réellement retiré de la Schicht ne
  // recevait rien, et son homonyme recevait un « du bist für diesen Einsatz
  // NICHT mehr eingeplant » qui ne le concernait pas — la notification la plus
  // grave de l'app (`prioritaet:"kritisch"`), envoyée à côté. La clé de
  // déduplication (`weekTag:bi:d:pi:id`) portait le même mauvais id, donc le
  // vrai destinataire restait muet même à la seconde tentative.
  // `zellenEntscheidung` rend déjà `entferntId` (logic.js l.3268-3273) ; on le
  // fait voyager. Repli sur `maByName` UNIQUEMENT quand l'appelant n'a pas
  // d'id — une cellule historique écrite avant que `maId` n'existe.
  const meldeEntfernt=(bi,pi,d,altName,altId)=>{
    if(nurLesen||!clean(altName))return;
    const bs=best.statusMap&&best.statusMap.get(`${week.tag}_${bi}_${d}_${pi}`);
    if(!bs||(bs.st!=="bestaetigt"&&bs.st!=="geaendert"))return; // jamais confirmé → rien à annuler
    const id=clean(altId)||maByName(data.stammdaten,clean(altName))?.id;if(!id)return;
    const key=`${week.tag}:${bi}:${d}:${pi}:${id}`;
    if(entferntNotifiziert.current.has(key))return;
    entferntNotifiziert.current.add(key);
    const b=week.blocks[bi];const baustelle=(b&&(b.titles[d]||b.titles.find(Boolean)))||"—";
    melde({an:"ma:"+id,typ:"schicht_entfernt",prioritaet:"kritisch",
      titel:"Aus Schicht entfernt",
      text:`${baustelle} · ${tt(DAYS[d])} — du bist für diesen Einsatz NICHT mehr eingeplant.`,
      ziel:{tab:"plan",wi,weekTag:week.tag,block:bi,tag:d}});
    // REVUE 08.08 — §3.3 : retirer quelqu'un d'une Schicht confirmée
    // déclenche une chaîne (Fahrgemeinschaft, Unterkunft, Material,
    // Kraftstoff, Lohn, LN). L'analyse existait, testée, et n'était
    // appelée NULLE PART : l'Einsatzleiter retirait un nom et ne voyait
    // jamais ce qu'il venait de déclencher. Elle part maintenant au
    // Verlauf, et l'essentiel s'affiche tout de suite.
    try{
      const dd=dayDate(week.monday,d);
      const fgSt=dd?maFgStatusAm({fahrgemeinschaften:fgListe,vorschlaege:fgVorschlaegeListe,
        maIdOderName:clean(altName),datum:isoDay(dd)}).stufe:"";
      const imp=schichtAenderungsImpakt({name:clean(altName),baustelle,
        datum:dd?isoDay(dd):"",
        zustand:{bestaetigt:true,
          inFahrgemeinschaft:fgSt==="fahrer"||fgSt==="mitfahrer",
          istFahrer:fgSt==="fahrer",
          unterkunft:!!(dd&&maUnterkunftAm(unterkuenfte,clean(altName),dd)),
          materialGeplant:(b&&b.mat?b.mat:[]).filter(m=>(+(m.tag??0))===d).length,
          kraftstoffAnfrage:false,
          lnOffen:!!(b&&b.days&&b.days[d]&&clean(b.days[d].ln))}});
      logEreignis({domaene:"planung",aktion:"aus_schicht_entfernt",
        ref:{weekTag:week.tag,block:bi,tag:d,baustelle},nachher:clean(altName),
        details:{wirkung:{bestaetigungenZurueck:1,betroffene:[clean(altName)],
          fahrgemeinschaft:fgSt==="fahrer"||fgSt==="mitfahrer",
          material:(b&&b.mat?b.mat:[]).filter(m=>(+(m.tag??0))===d).length,
          notifikationen:1},folgen:imp.folgen}})
        .catch(err=>console.warn("[plan] Verlauf",err));
      if(imp.folgen.length>1)
        toast(`${imp.titel} — ${imp.folgen.map(f=>tt(f.text)).join(" · ")}`,"warn");
    }catch(err){console.warn("[plan] Impakt",err);}};
  // U0.2 — `planbarGrund` et `absenzGrund` ONT DISPARU D'ICI.
  //
  // Ces deux fonctions etaient la moitie « ecriture » d'une regle dont
  // l'autre moitie vivait dans `planungsAssistent.js`. Deux codes pour une
  // question — et « en formation » y existait en DEUX implementations : un
  // balayage de tableau ici, une Map la-bas. C'est la panne JOSAN-P1-022 en
  // attente de son cas limite : l'ecran propose, l'ecriture refuse.
  //
  // La regle vit maintenant dans `darfEingeplantWerden` (couche A), appelee
  // par `tuer(...)` ci-dessus. L'ecran (`gesperrt`), l'ecriture (`setP`), le
  // Team vom Vortag, le panneau d'impact et la liste « qui pourrait
  // remplacer » appellent LE MEME objet. Retirer un verrou se fait a un seul
  // endroit — c'est exactement ce que la garde G1 exige.
  // U6.5 — LA DÉCISION A QUITTÉ CE FICHIER. Elle vivait ici : résolution de
  // l'identifiant (U0.1), interrogation de la porte (U0.2), choix de qui
  // prévenir. Cinq gestes métier dans une fermeture de composant React, donc
  // intestables. Ils sont désormais dans `zellenEntscheidung`, et ce qui
  // reste ci-dessous est ce qui doit rester : appliquer, afficher, notifier.
  //
  // Rien n'a changé de comportement — un refactoring qui répare en même temps
  // qu'il déplace ne se relit pas (même principe qu'en U2.1).
  // ============================================================
  //  E6 · U6.1-U6.4 BRANCHEES — LE MODE SIMULATION.
  //
  //  `sim === null` : desarme, l'app se comporte exactement comme avant.
  //  Arme, les affectations ne touchent plus la semaine : elles s'empilent
  //  dans une liste d'ACTIONS, chacune retenant le `vorher` de la cellule.
  //
  //  L'INTERCEPTION EST AU POINT D'ECRITURE UNIQUE (`setP`), et c'est tout
  //  l'interet d'avoir sorti la decision du monolithe en U6.5 : il n'y a
  //  qu'un endroit ou une cellule change, donc qu'un endroit a detourner. Une
  //  simulation branchee sur trois chemins d'ecriture en aurait rate un, et
  //  ce chemin-la aurait ecrit pour de vrai pendant que l'ecran affichait
  //  « SIMULATION ».
  //
  //  CE QU'ELLE NE PEUT PAS FAIRE, structurellement : `simulationAnlegen` ne
  //  recoit ni notificateur, ni depot, ni `mut`. Elle n'a pas les MOYENS
  //  d'envoyer quoi que ce soit — ce n'est pas une promesse, c'est une
  //  absence de capacite (U6.3).
  // ============================================================
  const simAn=(a)=>setSim(s=>simulationAnlegen({
    aktionen:[...((s&&s.aktionen)||[]),a],
    angelegtAm:(s&&s.angelegtAm)||isoDay(new Date()),
    gueltigBis:(s&&s.gueltigBis)||isoDay(new Date(Date.now()+7*86400000)),
    wer:(s&&s.wer)||drole||"",
  }));
  // 03.09.2026, agents R8/A6 — LES DEUX REGISTRES DE DÉDOUBLONNAGE SE VIDENT.
  // Mesuré à l'écran : Anna posée lundi sur la cellule (notif « Neue Schicht
  // zugewiesen »), retirée par l'Einsatzleiter (notif « Aus Schicht
  // entfernt »), puis REPOSÉE le même jour sur la même cellule. La clef
  // d'affectation était encore dans `zuweisNotifiziert` — les deux Sets se
  // remplissaient (`.add`) et s'interrogeaient (`.has`) sans JAMAIS se vider —
  // donc aucune notification ne repartait : Anna savait qu'elle était retirée,
  // jamais qu'elle était de nouveau attendue, alors que le Verlauf, lui,
  // enregistrait bien les trois gestes. Retirer un nom REND sa clef de pose.
  //
  // La clef de pose ignore la ligne (`weekTag:bi:d:maId`, cf. le registre) :
  // elle n'est donc rendue que si le nom ne tient plus AUCUNE autre ligne du
  // même Kasten ce jour-là — sans quoi la double pose du même nom (A6)
  // rouvrirait la notification de quelqu'un qui reste planifié.
  const zuweisNotifFreigeben=(bi,pi,d,altName)=>{
    const n=clean(altName);if(!n)return;
    const id=maByName(data.stammdaten,n)?.id;if(!id)return;
    const pers=week.blocks[bi]?.pers||[];
    if(pers.some((r,j)=>j!==pi&&clean(r?.perDay?.[d]?.gemeldet)===n))return;
    zuweisNotifiziert.current.delete(`${week.tag}:${bi}:${d}:${id}`);};
  const setP=(bi,pi,d,f,v)=>{
    // S13 — LE MOIS CLOS REFUSE LA CELLULE. C'est la porte qui écrit le NOM
    // d'un homme sur un jour : elle fabrique la paie. Aucune exception, pas
    // même la colonne « mit Auto » — un mois clôturé est clôturé pour tous.
    if(monatSperrt(d))return;
    const zelle=week.blocks[bi]?.pers[pi]?.perDay[d]||{};
    // SEULES l'affectation et la fonction se simulent : ce sont les deux
    // champs que `AKTION_ART` sait nommer. Le reste (auto, notes) continue
    // d'ecrire — et l'ecran le dit, plutot que de faire croire que tout est
    // gele. Une simulation qui pretend couvrir plus qu'elle ne couvre est
    // pire que pas de simulation du tout.
    if(sim&&!simAus.current){
      const art=f==="gemeldet"?(clean(v)?AKTION_ART.ZUWEISEN:AKTION_ART.ENTFERNEN)
        :(f==="funktion"?AKTION_ART.FUNKTION:null);
      if(art){
        // `vorher` EST TOUJOURS L'OCCUPANT DE LA CELLULE, jamais le champ
        // modifie. Raison : `aktionVerdikt` appelle `lesen(bi,pi,tag)` — une
        // signature PAR CELLULE, sans nom de champ. Elle ne peut donc relire
        // qu'une seule valeur, et la seule qui ait un sens pour toutes les
        // arts est l'affectation.
        //
        // Mesure a l'ecran : avec `vorher = la fonction`, la reprise comparait
        // « 100 SI » a « T4-MA-STORNO » et declarait l'action « inzwischen
        // geaendert » alors que RIEN n'avait bouge. Un faux « quelqu'un est
        // passe » est pire qu'une absence de garde : il apprend a passer outre.
        //
        // Et la semantique est meilleure : changer la fonction d'une cellule
        // reste valide tant que c'est LA MEME PERSONNE qui l'occupe.
        const a=aktion({art,bi,pi,tag:d,wert:v,vorher:zelle.gemeldet||""});
        if(a){simAn(a);return;}
      }
    }
    // n°423 : un nom en cours de frappe (préfixe d'un nom connu) ne passe pas
    // la porte — il n'est pas encore quelqu'un. Le champ (StabilesFeld) garde
    // le texte tapé ; la porte juge le nom complet, une fois.
    if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;
    const e=zellenEntscheidung({zelle,feld:f,wert:v,stammdaten:data.stammdaten,
      tuer:(ma,funktion,name)=>tuer(ma,dayDate(week.monday,d),funktion,name),
      funktion:zelle.funktion,nurLesen});
    if(!e.erlaubt){const txt=zellenRefusText(e,tt,dateLabel);if(txt)toast(txt,"err");return;}
    // n°422 (K-0263, confirmé à l'écran le 29.08) : la pose d'un nom au plan
    // — et son retrait — n'écrivaient AUCUNE ligne au Verlauf. La rubrique A13
    // (la trace) l'exige : qui a mis qui, où, quel jour.
    const spurBaustelle=()=>{const b=week.blocks[bi];return (b&&(b.titles[d]||b.titles.find(Boolean)))||"—";};
    if(e.entfernt){
      // 03.09.2026 (renvoi (b)) : `zellenEntscheidung` rend `entferntId` a cote
      // du nom — il designe la personne, la ou le nom peut en designer deux.
      meldeEntfernt(bi,pi,d,e.entfernt,e.entferntId);
      // 03.09.2026, agents R8/A6 — vider la cellule rend la clef de pose
      // (voir `zuweisNotifFreigeben`) : reposer le même nom le même jour
      // prévient de nouveau, au lieu de se taire.
      zuweisNotifFreigeben(bi,pi,d,e.entfernt);
      logEreignis({domaene:"plan",aktion:"schicht_entfernt",ref:week.tag,vorher:e.entfernt,nachher:null,
        details:{woche:week.tag,block:bi,tag:d,baustelle:spurBaustelle(),funktion:zelle.funktion||null}}).catch(()=>{});}
    if(e.zugewiesen){const key=`${week.tag}:${bi}:${d}:${e.zugewiesen}`;
      // 02.09.2026, agents — « Les deux moitiés du Verlauf du plan ne parlent
      // pas la même langue ». `e.zugewiesen` est un IDENTIFIANT
      // (clean(patch.maId) || idFuerName), `e.entfernt` est un NOM : la ligne
      // « pose » immatriculait là où la ligne « retire » nomme, et les deux
      // lignes d'une même cellule ne se rejoignaient pas à l'œil (A13). La
      // décision SAIT le nom — elle le rend dans `e.name` : c'est LUI qui
      // entre au journal, l'identifiant restant dans `details` pour lever
      // l'homonymie sans changer la monnaie de la ligne.
      logEreignis({domaene:"plan",aktion:"schicht_zugewiesen",ref:week.tag,vorher:zelle.gemeldet||null,nachher:e.name||e.zugewiesen,
        details:{woche:week.tag,block:bi,tag:d,baustelle:spurBaustelle(),funktion:zelle.funktion||null,maId:e.zugewiesen}}).catch(()=>{});
      // 03.09.2026, agents R8/A6 — SYMÉTRIQUE DU RETRAIT. Le registre des
      // retraits (`weekTag:bi:d:pi:maId`) ne se libérait pas davantage : une
      // personne retirée, reposée, puis RETIRÉE une seconde fois ne recevait
      // plus le « Aus Schicht entfernt » — `meldeEntfernt` sortait sur son
      // `.has(key)` et elle se présentait au chantier. Reposer un nom rend sa
      // clef de retrait, sur CETTE ligne (la clef porte `pi`).
      entferntNotifiziert.current.delete(`${week.tag}:${bi}:${d}:${pi}:${e.zugewiesen}`);
      // 04.09.2026 (ronde 9), K-0318 — LA GARDE QUI SURVIT AU REMONTAGE.
      // `zuweisNotifiziert` naît avec le composant : sortir du Wochenplan et y
      // revenir remonte `PlanEdit` (l.2286, sans `key`) et vide le Set. Or
      // `zellenEntscheidung` rend `zugewiesen` dès que le champ est un champ de
      // NOM qui résout quelqu'un — sans exiger que la personne CHANGE : éditer
      // une cellule qui reste occupée par le même homme (un espace de trop, la
      // forme décorée « Nom · Ville » choisie dans la liste, une casse corrigée)
      // entre ici avec `entfernt` VIDE, donc sans rendre aucune clef. Après un
      // remontage, il réapprenait une affectation qu'il connaissait déjà.
      // La garde de DONNÉE lit la cellule d'AVANT le patch : ce qui y était déjà
      // n'est pas une pose neuve. Une cellule vidée, elle, ne porte plus
      // personne — la repose du même nom prévient de nouveau (agents R8/A6).
      if(zuweisungIstNeuAufDerZelle({stammdaten:data.stammdaten,zelle,zugewiesen:e.zugewiesen})
        &&!zuweisNotifiziert.current.has(key)){zuweisNotifiziert.current.add(key);
        const baustelle=spurBaustelle();
        melde(schichtZuweisungNotif(e.zugewiesen,baustelle,{wi,weekTag:week.tag,block:bi,tag:d}));}}
    (f==="auto"?mutAuto:mut)(w=>{Object.assign(w.blocks[bi].pers[pi].perDay[d],e.patch);});};
  // ============================================================
  //  05.09.2026 · S01 — UN NOM QUI S'EFFACE DOIT DIRE POURQUOI.
  //
  //  `setP` n'a qu'UN retour muet sur la colonne des noms : le préfixe de
  //  n°423 (« on est en train d'écrire, ce n'est pas encore quelqu'un »).
  //  Pendant la frappe ce silence est juste — un toast par lettre serait le
  //  défaut n°423 lui-même. Mais quand le champ PERD LE FOCUS, la frappe est
  //  finie : depuis S01 `StabilesFeld` rend la cellule à sa valeur réelle, et
  //  un texte abandonné disparaît. Disparaître sans un mot est la même faute,
  //  en plus petit.
  //
  //  Le refus de la PORTE, lui, a déjà dit son motif (`zellenRefusText`) au
  //  dernier caractère : la garde ci-dessous ne s'arme QUE sur le préfixe,
  //  pour ne jamais doubler ce message. Les deux textes existent déjà dans
  //  les cinq langues — aucune chaîne neuve n'entre ici.
  // ============================================================
  const nameEntgangen=(bi,pi,d,rohwert)=>{
    const t=clean(rohwert);if(!t)return;
    const zelle=week.blocks[bi]?.pers[pi]?.perDay[d]||{};
    if(clean(zelle.gemeldet)===t)return;                // la cellule l'a pris : rien à dire
    if(!istNamensPraefix(data.stammdaten,t))return;     // la porte a déjà parlé
    toast(`⛔ ${t} ${tt("kann nicht eingeplant werden")} — ${tt("Kein Mitarbeiter mit diesem Namen")}`,"err");};
  // 03.09.2026, agents R8/A13 — LA CORBEILLE DE LA CELLULE LAISSE UNE TRACE.
  // Mesuré : `delP` effaçait le nom, la fonction et l'identifiant sans écrire
  // UNE SEULE ligne de Verlauf. `meldeEntfernt` n'en écrit une
  // (`aus_schicht_entfernt`) que si la Bestätigung valait « bestaetigt » ou
  // « geaendert » — sinon elle sort avant. Une cellule posée le matin, pas
  // encore confirmée, jetée l'après-midi : le nom disparaissait du plan et RIEN
  // nulle part ne disait qui l'avait retiré ni quand. Vider le MÊME champ à la
  // main (setP, valeur vide) laissait, lui, sa ligne `schicht_entfernt` — deux
  // gestes pour un seul effet, une seule trace. La corbeille écrit désormais
  // la même ligne ; `details.quelle` dit lequel des deux gestes l'a produite.
  const delP=(bi,pi,d)=>{
    // S13 — même verrou que `setP` : vider la cellule d'un mois clos, c'est
    // retirer des heures déjà payées.
    if(monatSperrt(d))return;
    const zelle=week.blocks[bi]?.pers[pi]?.perDay[d]||{};
    const altName=clean(zelle.gemeldet);
    // 03.09.2026 (renvoi (b)) : l'id de la cellule vide part avec elle.
    meldeEntfernt(bi,pi,d,zelle.gemeldet,clean(zelle.maId)||clean(zelle.abMaId));
    // `mut` refuse d'écrire en lecture seule : la trace suit la donnée.
    if(altName&&!nurLesen){
      zuweisNotifFreigeben(bi,pi,d,altName);
      const bk=week.blocks[bi];const baustelle=(bk&&(bk.titles[d]||bk.titles.find(Boolean)))||"—";
      logEreignis({domaene:"plan",aktion:"schicht_entfernt",ref:week.tag,vorher:altName,nachher:null,
        details:{woche:week.tag,block:bi,tag:d,baustelle,funktion:zelle.funktion||null,quelle:"zelle_geleert"}}).catch(()=>{});
    }
    mut(w=>{const b=w.blocks[bi];Object.assign(b.pers[pi].perDay[d],leereZelle());
    // JAMAIS de splice au milieu : les Bestätigungen (conf2) sont clées par
    // POSITION de ligne (b{bi}:t{d}:p{pi}) — décaler les lignes suivantes
    // ferait passer un MA vert à « offen » et sauterait sa notif de retrait.
    // On ne retire que les DERNIÈRES lignes entièrement vides (aucun décalage).
    while(b.pers.length&&!b.pers[b.pers.length-1].perDay.some(x=>x.gemeldet||x.abgerechnet||x.funktion))b.pers.pop();});};
  // Material je Tag — dieselben Daten wie MaterialView (b.mat, tag = der Tag).
  // C6 — le `tag` de la ligne voyage AVEC le geste : c'est lui, et lui seul,
  // qui décide si le mois clos refuse (voir `matSperrt` plus haut).
  const matTagVon=(bi,mi)=>{const m=week&&week.blocks[bi]&&week.blocks[bi].mat[mi];return m?m.tag:undefined;};
  const addMat=(bi,d)=>mutMat(w=>{w.blocks[bi].mat.push({tag:d,artikelId:"",name:"",menge:"",status:"",standort:""});},d);
  const setMat=(bi,mi,f,v)=>{
    // La garde AVANT la cloche : un mois clos ne doit pas non plus faire
    // sonner « Material gemeldet » pour une écriture qui n'aura pas lieu.
    if(matSperrt(matTagVon(bi,mi)))return;
    if(kannMaterial&&f==="name"&&clean(v)){const m=week.blocks[bi]&&week.blocks[bi].mat[mi];meldeMaterial(bi,m?(+(m.tag??0)):0);}
    mutMat(w=>{const m=w.blocks[bi].mat[mi];m[f]=v;
      if(f==="name"){const a=(planMat.inventar||[]).find(x=>clean(x.name).toLowerCase()===clean(v).toLowerCase());m.artikelId=a?a.id:"";}
    });};
  // 04.09.2026, règle (1) — A1-38. Une ligne de matériel planifié partait sur
  // un « × » de 18 px, sans un mot. La boîte NOMME l'article et sa quantité.
  const delMat=async(bi,mi)=>{const m=(week&&week.blocks[bi]&&week.blocks[bi].mat[mi])||{};
    if(!await frage({titel:tt("Position löschen?"),
      text:[clean(m.name)||tt("(ohne Namen)"),m.menge?`${m.menge} ${m.einheit||""}`.trim():""].filter(Boolean).join(" · "),
      details:tt("Die Zeile verschwindet aus der Planung dieses Tages."),
      gefahr:true,okLabel:tt("Ja, löschen")}))return;
    mutMat(w=>{w.blocks[bi].mat.splice(mi,1);},matTagVon(bi,mi));};
  const renderKasten=(b,bi)=>{
    const hk=`${wi}_${bi}`;const title=b.titles.find(Boolean)||"";
    const act=[];for(let d=0;d<7;d++){const D=b.days[d];if(D.uhrzeit||D.kunde||D.anr)act.push(d);}
    return(<div key={bi} id={`kasten-${wi}-${bi}`} className="bcard k2">
      <div className="k2-head"><span className="k2-rail"/>
        <label className="k2-name-edit" title={tt("Baustellen-Name bearbeiten")}>
          <span className="k2-name-label">✎ {tt("Baustellen-Name")}</span>
          <StabilesFeld className="k2-name" placeholder={tt("Baustellen-Name …")} value={title}
            readOnly={nurLesen} onFocus={e=>e.currentTarget.select()} onChange={e=>setTitle(bi,e.target.value)}/>
        </label>
        {act.length>=2&&<span className="k2-span">{tt(DAYS_S[act[0]])} → {tt(DAYS_S[act[act.length-1]])}</span>}
        {/* NOTATION §3.4 — une Stellungnahme OUVERTE sur ce chantier se dit
            au planificateur, à l'endroit où il replanifie. `hatOffeneStellungnahme`
            et `verursacherFuerBaustelle` existaient et n'étaient appelées par
            personne (inventaire 08.08) : la question restait posée dans le
            module Notation, sans jamais remonter ici.
            NOMMÉ ≠ FAUTIF : on affiche « concerné », jamais « responsable » —
            la faute se tranche à la main (schuldStand), et elle seule fait
            bouger une note. */}
        {(()=>{const st=notation.stellungnahmen||[];
          if(!hatOffeneStellungnahme(st,title))return null;
          const ids=verursacherFuerBaustelle(st,title);
          const noms=ids.map(id=>{const m=(data.stammdaten.mitarbeiter||[]).find(x=>x.id===id);
            return m?m.name:id;}).filter(Boolean);
          return<span className="wchip" style={{background:C.lineSoft,color:C.amber}}
            title={noms.length?`${tt("Betroffen")}: ${noms.join(", ")} — ${tt("benannt heißt nicht schuldig")}`:tt("Stellungnahme offen")}>
            ✍ {tt("Stellungnahme offen")}{noms.length?` (${noms.length})`:""}</span>;})()}
        {/* §14 — DANS QUELLE MAISON loger l'équipe de CE chantier. L'écran
            savait déjà combien de places restent EN TOUT (ukFrei) ; il ne
            disait pas laquelle. `unterkunftFuerBaustelle` répondait à cette
            question et n'était appelée par personne (inventaire 08.08). */}
        {(()=>{const d0=act[0];const dd0=d0!=null?dayDate(week.monday,d0):null;
          if(!dd0)return null;
          const u=unterkunftFuerBaustelle(unterkuenfte,title,dd0,ukZuordnungen);
          if(!u)return null;
          return<span className="wchip" style={{background:C.lineSoft,color:"#3C6598"}}
            title={tt("Unterkunft dieser Baustelle mit freiem Platz")}>🏠 {u.name}</span>;})()}
        <div className="k2-hbtns">
          <button className="k2-mini" title={tt("Baustellen-Postfach — komplettes Dossier (LN, Rechnung, Tankbelege, Material, Fotos, Ereignisse)")} onClick={()=>setPostfachBi(bi)}>🗂</button>
          {!nurLesen&&<button className="k2-mini" title={tt("Duplizieren")} onClick={()=>{dupB(bi).catch(e=>console.warn("[plan] duplizieren",e));}}>{I.copy}</button>}
          {/* S77 — pendant la cascade (~50 magasins), le Kasten est encore là :
              l'écran doit dire qu'il part, et le bouton ne doit plus repartir. */}
          {!nurLesen&&<button className="k2-mini danger" disabled={loeschtBi===bi}
            title={loeschtBi===bi?tt("wird gelöscht …"):tt("Löschen")}
            onClick={()=>delB(bi)}>{loeschtBi===bi?"⏳":tt("×")}</button>}
          <button className="k2-close" onClick={closeDetail}>✕ {tt("Zuklappen")}</button></div></div>
      <div className="k2-strip"><span className="k2-ic">⚑</span>
        <StabilesFeld className="k2-in flat" placeholder={tt("Besondere Anforderungen (z. B. Sehtest · Zufahrt Tor 3) …")}
          value={hinweise[hk]||""} readOnly={nurLesen} onChange={e=>{if(!nurLesen)setHinweise({...hinweise,[hk]:e.target.value});}}/></div>
      <div className="k2-strip"><span className="k2-ic">📍</span>
        <StabilesFeld className="k2-in flat" placeholder={tt("Baustellen-Adresse / Ort (für km- & Kraftstoffberechnung) …")}
          value={b.addr||""} onChange={e=>setAddr(bi,e.target.value)}/>
        <span className="k2-ic" title="Rechnungs-Nr. — verteilt die Rechnung des Registers auf diesen Kasten (und alle Kästen mit gleicher Baustelle + A-Nummer)">🧾</span>
        <StabilesFeld className="k2-in flat k2-rechnr" placeholder={tt("Rechnungs-Nr. (optional)")}
          value={b.rechnr||""} onChange={e=>mut(w=>{w.blocks[bi].rechnr=e.target.value;})}/>
        {/* S58 — la même facture déjà posée sur un AUTRE chantier : nommée ici,
            à l'endroit de la saisie, avant que la carte Erlös ne la voie. */}
        {(()=>{const andere=doppeltMitFuer(doppelteRe,b.rechnr,title);
          if(!andere.length)return null;
          return<span className="wchip red k2-rechnr-doppelt"
            title={tt("Dieselbe Rechnung liegt auch auf:")+" "+andere.join(", ")}>
            ⚠ {tt("Dieselbe Rechnung liegt auch auf:")} {andere.join(", ")} — {tt("Betrag wird pro-rata geteilt")}</span>;})()}</div>
      {/* P5 (§2.6) : rappel bandeau si une Stellungnahme est ouverte pour ce chantier. */}
      <StellungnahmeBanner baustelle={title} mitarbeiter={data.stammdaten.mitarbeiter}/>
      {/* Material-QR ↔ Wochenplanung : matériel actuellement SORTI sur cette
          Baustelle (source unique = bewegungen du scanner). Rouge si überfällig. */}
      {(()=>{const qd=qrDraussenAlle.filter(o=>clean(o.baustelle).toLowerCase()===clean(title).toLowerCase());
        if(!qd.length)return null;
        const ueber=qd.some(o=>o.ueberfaellig);
        return(<div className="k2-strip" style={{alignItems:"flex-start"}}><span className="k2-ic">📦</span>
          <div style={{display:"flex",flexWrap:"wrap",gap:5,alignItems:"center",padding:"4px 0"}}>
            <b className="fns" style={{color:ueber?C.red:C.slate}}>{tt("Material draußen (QR)")}:</b>
            {qd.map(o=>(<span key={o.artikelId} className={"wchip "+(o.ueberfaellig?"red":(o.inPruefung>0?"amber":"slate"))}
              title={(o.seit?tt("seit")+" "+dateLabel(new Date(o.seit)):"")+(o.inPruefung>0?" · "+o.inPruefung+" "+tt("in Prüfung"):"")}>
              {o.name}: {o.menge}{o.ueberfaellig?" ⏰":""}{o.inPruefung>0?" ⏳":""}</span>))}
          </div></div>);})()}
      <div className="k2-days">{DAYS_S.map((ds,d)=>{const D=b.days[d];const on=!!(D.uhrzeit||D.kunde||D.anr);
        return<button key={d} className={"daychip"+(on?" on":"")} onClick={()=>toggleDay(bi,d)}>{ds}</button>;})}</div>
      {!act.length&&<div className="k2-empty"><span className="k2-empty-ic">🗓</span><span>{tt("Oben die Tage wählen — dann Mitarbeiter, Material und Status planen.")}</span></div>}
      {b.days.map((D,d)=>{const on=D.uhrzeit||D.kunde||D.anr;if(!on)return null;
        const kr=clean(D.kritisch).toUpperCase()==="JA";
        const stC=kr?C.red:D.status==="Erfolgreich"?C.green:D.status==="Ausfallschicht bezahlt"?C.amber:String(D.status||"").startsWith("Ausfallschicht")?C.red:D.status==="Problem"?C.amber:D.status==="Storniert"?C.slate:C.line;
        const dd=dayDate(week.monday,d);
        return(<div key={d} className="k2-day" style={{borderLeft:`4px solid ${stC}`}}>
          <div className="k2-dayh"><b className="k2-dn">{tt(DAYS[d])}</b>
            {/* n°160 : une rectification du Verlauf qui vise CE jour se voit
                ICI, là où la valeur démentie continue de s'afficher. */}
            <RichtigstellungMarke bezug={{weekTag:week.tag,bi,tag:d}}/>
            {/* Konzept Optimierung 08.08 §3.1 — SCHICHT-BEREITSCHAFT : la
                Schicht est-elle PRÊTE ? Score + niveau + ce qui est ouvert,
                solutions comprises, dans le title. */}
            {(()=>{
              const leute=b.pers.map((pp,pi)=>({pd:pp.perDay[d],pi}))
                .filter(x=>x.pd&&clean(x.pd.gemeldet||x.pd.abgerechnet));
              if(!leute.length)return null;
              const zeitOk=!clean(D.uhrzeit)||/^\s*\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}\s*$/.test(D.uhrzeit);
              const personen=leute.map(({pd,pi})=>{const nmw=pd.gemeldet||pd.abgerechnet;
                return{name:nmw,funktion:pd.funktion,
                  bestaetigt:best.farbeVonId(`${week.tag}_${bi}_${d}_${pi}`)==="gruen",
                  // U0.2 : le motif vient de la porte — donc exactement celui
                  // que l'ecriture opposerait, mot pour mot.
                  // n°343 : le nom effectif de la cellule part avec elle — une
                  // cellule HISTORIQUE au nom sans dossier se NOMME ici plutot
                  // que de passer pour saine (Wortlaut 171 ⑤ : elle s'affiche,
                  // elle ne se re-ecrit pas).
                  nichtPlanbar:(()=>{const u=tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,
                    clean(pd.abgerechnet)||clean(pd.gemeldet));
                    return u.erlaubt?null:sperrText(u.gruende,tt,dateLabel);})(),
                  abwesend:dd?isAbsent(abs,nmw,dd):null,
                  warnung:dd&&expiredCerts(qualis,nmw,dd,clean(pd.maId)||clean(pd.abMaId)).length?tt("Zert. abgelaufen"):null,
                  doppelt:!!(pd.gemeldet&&dayCount[pd.gemeldet+"|"+d]>1)};});
              const mitAuto=leute.some(({pd})=>isX(pd.auto));
              const fgStatus=(()=>{
                if(!dd||(!fgListe.length&&!fgVorschlaegeListe.length))return "unnoetig";
                const st_=personen.map(pp=>maFgStatusAm({fahrgemeinschaften:fgListe,
                  vorschlaege:fgVorschlaegeListe,maIdOderName:pp.name,datum:isoDay(dd)}).stufe);
                if(st_.some(x=>x==="fahrer"||x==="mitfahrer"))return "bestaetigt";
                if(st_.some(x=>x==="vorschlag"))return "vorschlag";
                return "unnoetig";})();
              const ukZahlen=(()=>{let fehlt=0,pruefen=0;
                if(dd)for(const pp of personen){
                  // 02.09.2026, agents — Q23, tranché par Wilfrid (« bug franc :
                  // réparer comme la recommandation »). Sans le 4e argument,
                  // `unterkunftPasstZuBaustelle` rend `true` par construction :
                  // ce lecteur ne pouvait JAMAIS voir un lit rattaché à une
                  // AUTRE Baustelle (n°149). Le nom du chantier du jour part
                  // avec la question.
                  const st_=hausStufeVon(pp.name,maUnterkunftAm(unterkuenfte,pp.name,dd),b.addr,clean(b.titles&&b.titles[d]));
                  // 03.09.2026 (17 h) — R13 · A4 : UN SEUL TRI POUR LES TROIS
                  // LECTEURS (`hausStufeSeau`, en tête de fichier). Cette ligne
                  // recopiait l'énumération de `maHausStatus` — c'est par cette
                  // recopie que `andere_baustelle` avait disparu d'un compteur.
                  const s_=hausStufeSeau(st_);if(s_==="fall")fehlt++;else if(s_==="unklar")pruefen++;}
                return{fehlt,pruefen};})();
              const stunden=(()=>{if(!dd||!zeitOk||!clean(D.uhrzeit))return null;
                const m=String(D.uhrzeit).match(/^\s*(\d{1,2})[:.](\d{2})/);if(!m)return null;
                const start=new Date(dd);start.setHours(+m[1],+m[2],0,0);
                return Math.round((start-new Date())/3600000);})();
              // REVUE 08.08 — §3.1 promet des SOLUTIONS, et personne ne les
              // lui donnait : ersatzKandidaten, unterkunftFrei et le nombre
              // de problèmes matériel n'étaient jamais transmis. Résultat,
              // chaque « loesung » valait null et le détecteur matériel ne
              // pouvait pas se déclencher. On les calcule ici, pour de vrai.
              const matDesTages=b.mat.filter(m=>(+(m.tag??0))===d);
              const matProblem=matDesTages.filter(m=>{
                const st=materialPlanStatus(m,title,planMat.inventar,planMat.bewegungen,planMat.rueckgaben);
                return /nicht im Bestand|fehlgeschlagen|defekt|nicht geliefert|abgelehnt/i
                  .test(clean(m.status)||st.status);}).length;
              // Qui pourrait remplacer : planifiable, present, et pas deja
              // pris ce jour-la. U0.2 — c'etait la TROISIEME copie de la regle
              // (apres l'assistant et setP), et elle divergeait deja : elle
              // ignorait les formations. Elle passe par la porte.
              const ersatz=dd?(data.stammdaten.mitarbeiter||[])
                .filter(m=>clean(m&&m.name))
                .filter(m=>tuer(m,dd,"").erlaubt&&!(dayCount[clean(m.name)+"|"+d]>0))
                .map(m=>clean(m.name))
                :[];
              const ukFrei=dd?unterkuenfte.filter(u=>u&&u.aktiv!==false)
                .reduce((s,u)=>s+(kapazitaetsBilanz(u,ukZuordnungen,dd).frei||0),0):0;
              const br=schichtBereitschaft({personen,zeitOk,
                fahrer:{noetig:personen.length>0,vorhanden:mitAuto||fgStatus==="bestaetigt"},
                fahrgemeinschaft:fgStatus,unterkunft:ukZahlen,
                material:{geplant:matDesTages.length,problem:matProblem},
                stundenBisStart:stunden!=null&&stunden>=0?stunden:null,
                ersatzKandidaten:ersatz,unterkunftFrei:ukFrei,
                hinweise:hinweiseFuerPersonen(notation.stellungnahmen,notation.bewertungEreignisse,
                  personen,data.stammdaten.mitarbeiter)});
              const titel=br.offen.length
                ?br.offen.map(c=>"• "+c.text+(c.loesung?" → "+c.loesung:"")).join(String.fromCharCode(10))
                :tt("Schicht ist bereit");
              return <span className="wchip" title={titel}
                style={{background:BEREITSCHAFT_FARBE[br.stufe],color:"#fff",marginLeft:4,cursor:"help"}}>
                ⚙ {br.prozent}{"% · "}{tt(BEREITSCHAFT_WORT[br.stufe])}</span>;
            })()}
            {/* Konzept Optimierung 08.08 §5.2 — ABSCHLUSS-AMPEL. La
                Bereitschaft dit si la Schicht peut PARTIR ; l'Ampel dit si
                elle peut être CLOSE. Elle n'apparaît qu'une fois le jour
                passé : avant, « incomplet » ne veut rien dire. */}
            {(()=>{
              if(!dd||dd>new Date())return null;
              const leute=b.pers.map(pp=>pp.perDay[d])
                .filter(pd=>pd&&clean(pd.gemeldet||pd.abgerechnet));
              if(!leute.length)return null;
              // 03.09.2026 — WILFRID TRANCHE (Q27) : voir ISTZEIT_PFLICHT_AB,
              // au-dessus de PlanEdit. Le format de la case `uhrzeit` reste
              // l'ancien contrôle ; à partir de la date de bascule il ne
              // SUFFIT plus — il faut une Ist-Zeit déclarée dans la table
              // `ist`, clé `${week.tag}_${bi}_${d}_${pi}` (lib/woche.js).
              // CHOIX SECONDAIRE, lecture la plus prudente (celle qui ne
              // cache rien) : l'Ist-Zeit est exigée de CHAQUE personne de la
              // Schicht, pas d'une seule. Deux hommes dehors dont un seul a
              // déclaré ses heures, c'est une Schicht dont les heures réelles
              // sont incomplètes — la paie du second vaudrait 0.
              const formatOk=/^\s*\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}\s*$/.test(D.uhrzeit||"");
              const istPflicht=!!dd&&isoDay(dd)>=ISTZEIT_PFLICHT_AB;
              const istAlleErfasst=b.pers.every((pp,pi)=>{
                const pd=pp.perDay[d];
                if(!pd||!clean(pd.gemeldet||pd.abgerechnet))return true; // personne sur cette ligne ce jour-là
                const r=ist&&ist[`${week.tag}_${bi}_${d}_${pi}`];
                return !!(r&&clean(r.von)&&clean(r.bis));});
              const zeitOk=istPflicht?(formatOk&&istAlleErfasst):formatOk;
              const am=abschlussAmpel({
                durchgefuehrt:!!clean(D.status),
                statusGesetzt:!!clean(D.status),
                teamErfasst:leute.some(pd=>clean(pd.abgerechnet)),
                zeitenErfasst:zeitOk,
                /* n°257 — MÊME FAMILLE : `m.status` est la surcharge MANUELLE,
                   vide dans la vie normale. L'Ampel comptait donc TOUJOURS zéro
                   matériel dehors et déclarait la Schicht close ; son voisin
                   `matProblem`, quarante lignes plus haut, lit pourtant déjà
                   `clean(m.status)||materialPlanStatus(...).status`. */
                materialOffen:b.mat.filter(m=>(+(m.tag??0))===d&&clean(m.name)
                  &&DRAUSSEN_STATUS.includes(clean(m.status)
                    ||materialPlanStatus(m,title,planMat.inventar,planMat.bewegungen,planMat.rueckgaben).status)).length});
              const t=am.punkte.length
                ?am.punkte.map(p=>"• "+p.was+" → "+p.wo).join(String.fromCharCode(10))
                :tt("Schicht ist vollständig");
              return <span className="wchip" title={t}
                style={{background:AMPEL_FARBE[am.ampel],color:"#fff",marginLeft:4,cursor:"help"}}>
                ✔ {tt(AMPEL_WORT[am.ampel])}</span>;
            })()}
            {(()=>{const ok=!clean(D.uhrzeit)||/^\s*\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}\s*$/.test(D.uhrzeit);
              return<StabilesFeld className="k2-in t" value={D.uhrzeit} placeholder={tt("07:00-15:00")}
                style={ok?undefined:{borderColor:C.red,boxShadow:`0 0 0 2px ${C.red}33`}}
                title={ok?undefined:tt("Format 07:00-15:00 — sonst zählt die Schicht 0 Stunden (Lohn/Statistik)!")}
                onChange={e=>setDay(bi,d,"uhrzeit",e.target.value)}/>;})()}
            <StabilesFeld className="k2-in grow" list="k2-kunden" value={D.kunde} placeholder={tt("Kunde")} onChange={e=>setDay(bi,d,"kunde",e.target.value)} onBlur={e=>kundeMerken(e.target.value)}/>
            <StabilesFeld className="k2-in s" value={D.anr} placeholder={tt("A-Nr.")} onChange={e=>setDay(bi,d,"anr",e.target.value)}/>
            {!nurLesen&&<button className="linkbtn" title={tt("Funktionen + Namen des letzten aktiven Tages übernehmen (nichts wird überschrieben)")}
              onClick={()=>teamVomVortag(bi,d)}>👥 {tt("Team vom Vortag")}</button>}
            {/* n°325 — LE BOUTON NE DIT PLUS « 0 » TOUT SEUL.
                Mesuré le 22.08 : `🧠 Assistent: 0` sur trois jours d'affilée,
                alors que PERSONNE n'était planifié — le zéro venait entièrement
                de la porte, qui écartait les 69 pour documents manquants. Le
                planificateur lisait « il n'y a personne » et n'ouvrait même pas
                le panneau. Le compte des bloqués s'affiche donc À CÔTÉ du zéro,
                sans l'ouvrir : c'est le seul endroit où il change une décision. */}
            {(()=>{const bf=befundFor(bi,d,b.addr);const gs=bf.gesperrt||{anzahl:0};
              return<button className="linkbtn" style={{marginLeft:nurLesen?"auto":undefined}}
                title={tt("Planungs-Assistent: beste Vorschläge — Nähe zur Baustelle · verfügbar · frisch · Note · günstigster Satz + Warnungen (Sakra, ArbZG, Zertifikate)")
                  +(gs.anzahl>0?" · "+gs.anzahl+" "+tt("von der Planungs-Tür gesperrt — Gründe im Assistenten"):"")}
                onClick={()=>setFreiOpen({...freiOpen,[d]:!freiOpen[d]})}>🧠 {tt("Assistent")}: {bf.kandidaten.length}
                {gs.anzahl>0?` · ⛔ ${gs.anzahl}`:""}</button>;})()}</div>
          {/* n°107 : les NUMÉROS DE FACTURATION — Projekt-Nr. pour TOUS les
              clients (InfraGO, Leonhard Weiss, les autres) aux côtés de
              l'A-Nr. ; Share-ID + SAP-Nr. pour les Projekte Fahrwegdienst
              (FWD). Ils voyagent jusqu'au Postfach — la Rechnung s'écrit
              sans chercher. */}
          <div className="k2-rech">
            <span className="k2-rech-t" title={tt("Rechnungsnummern — damit die Rechnung ohne Suchen geschrieben wird")}>🧾</span>
            <StabilesFeld className="k2-in s" value={D.pnr} placeholder={tt("Projekt-Nr.")}
              title={tt("Projektnummer — für die Rechnung (InfraGO, Leonhard Weiss, alle Kunden)")}
              onChange={e=>setDay(bi,d,"pnr",e.target.value)}/>
            <StabilesFeld className="k2-in s" value={D.shareId} placeholder={tt("Share-ID (FWD)")}
              title={tt("Share-ID-Nummer — Fahrwegdienst-Projekte (FWD)")}
              onChange={e=>setDay(bi,d,"shareId",e.target.value)}/>
            <StabilesFeld className="k2-in s" value={D.sap} placeholder={tt("SAP-Nr. (FWD)")}
              title={tt("SAP-Nummer — Fahrwegdienst-Projekte (FWD)")}
              onChange={e=>setDay(bi,d,"sap",e.target.value)}/>
          </div>
          {freiOpen[d]&&(()=>{
            const bAddr=b.addr;const dd=dayDate(week.monday,d);
            const zielFn=offeneFunktion(bi,d);
            const befund=befundFor(bi,d,bAddr);
            const frei=befund.kandidaten;
            const busy=new Set(E.filter(x=>x.tag===d).map(x=>x.name));
            const vOf=(n)=>{const m=maByName(data.stammdaten,n);return dd&&m?((verf||{})[m.id]||{})[isoDay(dd)]||"":"";};
            const saetze=frei.map(n=>kandidatSatz(n)).filter(s=>s>0);const minSatz=saetze.length?Math.min(...saetze):0;
            const nc={nah:C.green,mittel:C.amber,fern:C.slate};const nl={nah:tt("nah"),mittel:tt("mittel"),fern:tt("fern")};
            const team=b.pers.filter(p=>{const pd=p.perDay[d];return clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion);});
            // n°341 : un Sakra malade ne tient plus le poste — `teamHatSakra`
            // consulte les absences, que cette fonction connaît déjà (`abs`).
            const hatSakra=teamHatSakra(team,d,{abs,datum:dd});
            const autos=team.filter(p=>isX(p.perDay[d].auto)).length;
            // U0.1 : le coût de l'équipe se calcule par IDENTIFIANT quand la cellule
            // en porte un. Au passage, la personne retenue devient celle de la
            // convention maison — « abgerechnet ∥ gemeldet », comme weekEinsaetze —
            // alors que ce calcul-ci lisait l'inverse : il facturait le taux du
            // déclaré là où la paie retenait le facturé.
            const teamKost=team.reduce((s,p)=>{const m=personDerZelle(data.stammdaten,p.perDay[d]).ma;return s+(m?rateFor(data.stammdaten,m.id,p.perDay[d].funktion):0);},0);
            // n°325 : ceux que LA PORTE écarte ont désormais leur propre bloc,
            // avec un motif plus riche (`sperrText` : le type de document, la
            // période du congé, le thème de la formation). Les en laisser une
            // copie ici les ferait paraître deux fois sur le même panneau —
            // `🔒 Nicht verfügbar` garde donc ce que la porte NE dit pas :
            // « schon eingeplant », et ce que seul l'écran sait voir.
            const gesperrtNamen=new Set(((befund.gesperrt&&befund.gesperrt.personen)||[]).map(p=>p.name));
            // n°409 : ceux que le titre a fait RECULER. Ils sont proposables —
            // ils sont simplement derriere les titulaires. La liste vient du
            // Befund, jamais recalculee ici : un second calcul du meme fait est
            // un second endroit ou il peut diverger.
            const nachgereihtNamen=new Set(((befund.nachgereiht&&befund.nachgereiht.namen)||[]));
            const nichtFrei=maNames.filter(n=>!frei.includes(n)&&!gesperrtNamen.has(n)&&(busy.has(n)||isAbsent(abs,n,dd)||vOf(n)==="nein"))
              .map(n=>({n,grund:isAbsent(abs,n,dd)||(busy.has(n)?tt("schon eingeplant"):tt("nicht verfügbar"))})).slice(0,6);
            const row=(n)=>{const m=maByName(data.stammdaten,n);const nh=naeheVon(n,bAddr);
              const satz=kandidatSatz(n);const st=m&&noteStufe(noten[m.id]);
              // n°321 : `n` vient de `maNames` (Stammdaten) ; `arbzg` et
              // `monthH` sont posées depuis le plan. Sans clé normalisée, le
              // candidat dont le nom diverge paraît libre de toute charge et
              // sans avertissement ArbZG — donc recommandé en premier.
              // n°393 : c'était ICI le seul lecteur juste des quatre. Il ne
              // fabrique plus sa clé lui-même non plus — `arbzgHinweise` la
              // tient pour tout le monde, et un seul site ne peut plus être
              // le seul à avoir raison.
              const nK=namensSchluessel(n);
              const exp=m?expiredCerts(qualis,n,dd,m.id):[];const az=arbzgHinweise(arbzg,n,d);const wl=monthH[nK]||0;
              const warumK=`${bi}_${d}_${n}`;
              return(<div key={n} className="team-pill" style={{alignItems:"center",flexWrap:"wrap"}}>
                {vOf(n)==="plus"&&<b style={{color:C.green,marginRight:3}} title={tt("möchte arbeiten")}>✋</b>}
                <b style={{marginRight:2}}>{n}</b>
                {/* n°409 — LE RANG SE DIT, SINON LE RECUL EST AUSSI MUET QUE
                    L'ETAIT LE MASQUAGE. Sans cette puce, le planificateur voit
                    six noms et ne sait plus lesquels portent le Schein de la
                    fonction demandee : on aurait remplace un filtre silencieux
                    par un ordre silencieux. */}
                {nachgereihtNamen.has(n)&&<span className="wchip red"
                  title={tt("Kein gültiger Schein für diese Funktion — nachgereiht, nicht ausgeschlossen")}>
                  🎓 {tt("ohne Schein")}</span>}
                {/* E2 · U2.1 BRANCHEE — « pourquoi celui-la ? »
                    Le score existait depuis toujours, enferme dans un
                    scalaire. D4-3 du concept : « une recommandation qu on ne
                    peut pas expliquer six mois plus tard est indefendable
                    devant n importe qui — Betriebsrat, salarie, ou soi-meme ».
                    Chaque contribution est nommee, avec sa valeur brute, son
                    poids et son produit — y compris celles qui valent ZERO,
                    sinon on ne saurait pas si le terme a joue ou n a pas ete
                    calcule (U2.1 F5). */}
                <button className="linkbtn no-print" title={tt("Warum dieser Vorschlag?")}
                  onClick={()=>setWarumOffen(warumOffen===warumK?null:warumK)}
                  style={{marginLeft:2,color:C.slate}}>ⓘ</button>
                {warumOffen===warumK&&(()=>{
                  const sb=scoreBeitraege(n,assistCtx(dd),{datum:dd,tag:d,funktion:zielFn,adresse:bAddr,gewichte});
                  return(<div className="fns" style={{flexBasis:"100%",marginTop:4,paddingLeft:6,
                    borderLeft:`2px solid ${C.slate}`,color:C.slate}}>
                    <b>{tt("Warum dieser Vorschlag?")}</b> — {tt("Gesamt")} {Math.round(sb.gesamt)}
                    {/* 04.09 (ronde responsive) : la ligne d'explication tenait sur
                        deux largeurs en px (170 + 70) — sous 390 px elles poussaient
                        les points hors du cadre. Le couple maison `.drow` + `.w150`
                        + `.grow` porte la MEME lecture et replie l'etiquette sur sa
                        propre ligne sous 620 px ; `.drow.dim` remplace l'opacite
                        posee a la main sur un terme qui n'a pas joue. */}
                    {sb.beitraege.map(c=>(
                      <div key={c.code} className={"drow"+(c.punkte?"":" dim")}>
                        <span className="w150">{tt(c.text)}</span>
                        <span className="grow">{String(c.wert===""||c.wert==null?"—":c.wert)}</span>
                        <b style={{color:c.punkte>0?C.green:(c.punkte<0?C.red:C.slate)}}>
                          {c.punkte>0?"+":""}{Math.round(c.punkte*10)/10}
                        </b>
                        {c.grund?<em style={{fontStyle:"normal"}}>— {tt(c.grund)}</em>:null}
                      </div>))}
                  </div>);
                })()}
                {/* U4.3 · LA DISTANCE, MAINTENANT QU'ELLE EXISTE.
                    `distanzAnzeige` distingue le nombre de son ETAT : une
                    distance devinee ne s'ecrit pas des memes caracteres qu'une
                    distance relevee. Sans cette distinction, le defaut de
                    `routeKm` ressortirait intact a l'affichage et tout U4
                    n'aurait servi a rien. */}
                {(()=>{const dz=distanzAnzeige(planungsDistanz(distanzMatrix,
                  {art:MATRIX_ART.MA_BAU,von:(m&&m.start)||"",nach:bAddr}));
                  if(dz.zahl==null)return null;
                  return<em className="fns" style={{fontStyle:"normal",
                    color:dz.geschaetzt?C.slate:C.prim}}
                    title={dz.geschaetzt?tt("geschätzt"):tt("gemessen")}>
                    {`${dz.zahl} km${dz.geschaetzt?" ~":""}`}</em>;})()}
                {nh.stufe&&<em className="fns" title={nh.grund} style={{fontStyle:"normal",color:nc[nh.stufe]}}>🏠 {nl[nh.stufe]}</em>}
                {satz>0&&<em className="fns" style={{fontStyle:"normal",color:satz===minSatz?C.prim:C.slate,fontWeight:satz===minSatz?800:400}}>{euro(satz)}{tt("/h")}{satz===minSatz?" 💶":""}</em>}
                <em className="fns" style={{fontStyle:"normal",color:AUSL_C[auslastungStufe(weekH[n]||0)]}}>{fmtH(weekH[n]||0)} {tt("h/W")}</em>
                <em className="fns" style={{fontStyle:"normal"}}>{fmtH(wl)} {tt("h/M")}{wl<20?" 🌱":""}</em>
                {/* D1 BASCULEE — l etoile ne pese PLUS dans le classement.
                    La laisser telle quelle ferait croire au planificateur
                    qu elle departage encore : l ecran mentirait sur ce qui
                    pilote l ordre. U2.2 rule 1 : elle reste LISIBLE et
                    cesse simplement de compter — donc elle le dit. */}
                {st&&<em className="fns" title={tt("alte Bewertung — zählt nicht mehr für die Reihenfolge")}
                  style={{fontStyle:"normal",color:C.slate,opacity:.65}}>★ {(+noten[m.id]).toFixed(1)} <span style={{fontSize:"0.85em"}}>{tt("(alt)")}</span></em>}
                {exp.length>0&&<span className="wchip red" title={exp.join(", ")}>{tt("⚠ Zert.")}</span>}
                {az.length>0&&<span className="wchip amber" title="Arbeitszeitgesetz">{tt("⚠ ArbZG")}</span>}
                {(()=>{if(!m)return null;
                  const fs=fuehrerscheinStatus((fpk.fuehrerscheine||{})[m.id]);
                  const ai=autoInfoVon(m.id);
                  return<>
                    {/* n°332 — BALAYAGE : « kein Führerschein » pour un permis
                        EXPIRÉ était faux — il en a un, il est périmé. Le chip
                        dit maintenant lequel des deux faits il montre. */}
                    {!fs.fahrbereit&&<span className="wchip red" title={tt(fs.label)}>🪪 {tt(fs.status==="abgelaufen"?"Führerschein abgelaufen":"kein Führerschein")}</span>}
                    {ai&&ai.art==="firma"&&<span className="wchip green" title={tt("Firmenwagen zugeordnet")}>{ai.label}</span>}
                    {ai&&ai.art==="privat"&&<span className="wchip green" title={tt("hat ein privates Auto")}>{ai.label}</span>}
                    {ai&&ai.art==="keins"&&<span className="wchip amber" title={freieAutos.length?tt("Kein Auto — verfügbar im Fuhrpark:")+" "+freieAutos.map(f=>f.kennzeichen).join(", "):tt("Kein Auto — und kein Fahrzeug frei im Fuhrpark")}>{tt("⚠ kein Auto")}</span>}
                  </>;})()}
                {!hatSakra&&m&&isSakraFn(m.funktion)&&<span className="wchip green" title={tt("Dem Team fehlt ein Sakra — dieser Kandidat kann es stellen")}>⭐ {tt("Sakra-fähig")}</span>}
                {!nurLesen&&<button className="btn-mini assist-plus" style={{marginLeft:"auto"}}
                  title={tt("Direkt einplanen — Zeile wird angelegt, Name gesetzt, Benachrichtigung geht raus")}
                  onClick={()=>einplanen(bi,d,n)}>＋ {tt("einplanen")}</button>}
              </div>);};
            return(<div className="frei-list" style={{flexDirection:"column",alignItems:"stretch",gap:6}}>
              <div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center"}}>
                <span className={"wchip "+(hatSakra?"green":"red")}>{hatSakra?tt("⭐ Sakra ok"):tt("⚠ kein Sakra")}</span>
                {teamKost>0&&<span className="wfakt"><span className="k">💶 {tt("Team")}</span>
                  <span className="v">{euro(teamKost)}</span>
                  <span className="r">{tt("/h")}</span></span>}
                {/* E5 · U5.1/U5.4 BRANCHEES — le cout du jour, AVEC SES TROUS.
                    La puce voisine dit un TAUX (EUR/h) ; celle-ci dit un
                    COUT, et surtout ce qu elle ignore. Deux totaux qui
                    affichent 300 EUR ne se valent pas si l un ignore
                    l Unterkunft — c est tout l objet de U0.3, pose en E0 et
                    sans usage reel jusqu ici.
                    Ce qui n est pas calculable a cet endroit sort du total et
                    se fait NOMMER : le Fahrzeuganteil demande le modele de
                    couts, le Kraftstoff demande la matrice de distances, qui
                    est vide et le dit deja au bandeau. */}
                {(()=>{
                  // PORTEE : ce bloc-ci, ce jour-ci — le meme perimetre que
                  // `teamKost` juste au-dessus. Un total SEMAINE affiche a cote
                  // d'un taux BLOC serait le « total non comparable » que U0.3
                  // refuse : deux nombres cote a cote qu'on croit du meme monde.
                  const tk=tagesKosten(b,d,dd);
                  if(!tk)return null;
                  const k=tk.kosten;
                  const kraft=(k.posten||[]).find(x=>x&&x.name===KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]);
                  const geteilt=fahrtKostenTeilen(kraft,tk.insassen);
                  const wegSumme=streckenSumme(tk.strecken);
                  return<>
                  {/* UN FAIT, PAS UN JETON. `wchip` est uppercase / 900 /
                      nowrap : « CA. 165.00 EUR, OHNE FAHRZEUGANTEIL,
                      UNTERKUNFT, KRAFTSTOFF » y devenait une phrase de
                      soixante caracteres en capitales grasses qui debordait
                      et ecrasait les vrais jetons a cote.
                      Le NOMBRE et ce qu'il IGNORE se separent : le nombre ne
                      bouge pas, le complement tronque. C'est l'inverse de ce
                      qui se passait — la phrase poussait le nombre dehors. */}
                  <span className="wfakt" title={kostenZeilen(k,{tt}).map(z=>`${z.name}: ${z.text}${z.grund?" — "+z.grund:""}`).join(String.fromCharCode(10))}>
                    <span className="k">🧮</span>
                    <span className="v">{k.betrag==null?tt("unbekannt"):`${k.betrag.toFixed(2)} EUR`}</span>
                    {k.fehlend.length>0&&<span className="r">
                      {`${tt("ohne")} ${k.fehlend.map(f=>tt(f.name)).join(", ")}`}</span>}
                  </span>
                  {/* U5.3 · CE QUE CHACUN PORTE, ET LE CHEMIN PARCOURU.
                      Le carburant est paye par le conducteur mais consomme par
                      l equipe. `fahrtKostenTeilen` refuse de diviser par 1 :
                      sans occupants connus il n impute A PERSONNE, plutot que
                      de tout mettre sur celui qui tient le volant.
                      Et `streckenSumme` porte l etat du cumul : un total de
                      kilometres qui contient une distance inconnue le dit, au
                      lieu de faire passer un trou pour un zero. */}
                  {geteilt.jeKopf!=null&&<span className="wfakt"
                    title={`${tt(geteilt.grund)} · ${tk.insassen.length} ${tt("Insassen")}`}>
                    <span className="k">👥</span>
                    <span className="v">{`${geteilt.jeKopf.toFixed(2)} EUR`}</span>
                    <span className="r">{`/${tt("Kopf")}`}</span></span>}
                  {wegSumme.betrag!=null&&<span className="wfakt"
                    title={lageText(wegSumme,{tt,einheit:"km",dezimalen:1})}>
                    <span className="k">🛣</span>
                    <span className="v">{`${wegSumme.betrag.toFixed(1)} km`}</span></span>}
                  </>;
                })()}
                <span className="wchip slate">🚗 {autos}/{team.length} {tt("mit Auto")}</span>
                <span className={"wchip "+(freieAutos.length?"blue":"slate")} title={freieAutos.map(f=>f.kennzeichen+(f.name?" ("+f.name+")":"")).join(", ")||tt("kein Fahrzeug frei")}>🚘 {freieAutos.length} {tt("Fahrzeug(e) frei")}</span>
              </div>
              <div className="fns" style={{color:C.slate}}>🧠 {tt("Beste Vorschläge — Nähe · verfügbar · frisch · Note · günstig")}{bAddr?"":" · "+tt("Baustellen-Adresse setzen für Nähe")}
                {/* U7.1 · L'EFFET REEL DE LA STRATEGIE, MESURE ICI ET PAS AILLEURS.
                    Le bandeau de semaine ne peut pas le savoir : il n'a aucune
                    liste sous les yeux. Ma premiere version y affichait
                    « Reihenfolge geaendert » des qu'une strategie etait choisie —
                    et c'etait FAUX : mesure a l'ecran, « Guenstig » ne deplacait
                    personne, parce qu'aucun candidat n'a de taux horaire et que
                    tripler le poids de zero donne zero.
                    Une puce qui annonce un changement qui n'a pas eu lieu est le
                    meme defaut que l'etoile de E2 : l'ecran ment sur ce qui
                    pilote l'ordre. On compare donc les DEUX classements, et on
                    dit lequel des deux cas on est.
                    Le comparatif ne tourne que si une strategie est choisie :
                    par defaut, aucun travail en plus. */}
                {strategie!==STRATEGIE.AUSGEWOGEN&&(()=>{
                  // ON COMPARE LES DIX QUI SONT A L'ECRAN, pas les 68 du calcul.
                  // Mesure : « Guenstig » reordonne bien la liste complete, mais
                  // le mouvement se produit APRES le rang 10 — le planificateur
                  // voit exactement les memes noms dans le meme ordre. Annoncer
                  // « Reihenfolge geaendert » etait vrai du tableau et faux de
                  // l'ecran ; c'est une puce qui repond a une question que
                  // personne ne pose. La ligne 3121 rend `frei.slice(0,10)` :
                  // c'est ce nombre-la qui fait foi, et il est lu ici, pas
                  // recopie — deux 10 auraient diverge au premier reglage.
                  const voll=kandidatenBefund(week,d,assistCtx(dd),
                    {funktion:zielFn,adresse:bAddr,gewichte:gewichteBasis()}).kandidaten||[];
                  const vollJetzt=befund.kandidaten||[];
                  const base=voll.slice(0,VU_KANDIDATEN);
                  const jetzt=vollJetzt.slice(0,VU_KANDIDATEN);
                  const memeListe=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
                  const gleich=memeListe(base,jetzt);
                  // DEUX RAISONS DE NE RIEN VOIR BOUGER, ET ON LES MESURE au lieu
                  // de les deviner : soit le classement complet est identique
                  // (les criteres ponderes n'ont aucune donnee), soit il a bouge
                  // mais APRES le dixieme rang. Ma premiere version affirmait la
                  // premiere dans les deux cas — un motif faux sur une phrase
                  // vraie, ce qui est plus difficile a rattraper qu'une erreur
                  // franche : personne ne revient verifier un « pourquoi » qui
                  // a l'air plausible.
                  const tiefer=gleich&&!memeListe(voll,vollJetzt);
                  return<span className={"wchip "+(gleich?"":"amber")} style={{marginLeft:6}}
                    title={!gleich?tt("Ändert nur die Reihenfolge der Vorschläge — nie die Sperren")
                      :(tiefer?tt("Die Änderung liegt hinter den angezeigten Plätzen")
                        :tt("Die gewichteten Kriterien haben hier keine Daten"))}>
                    {tt(STRATEGIE_LABEL[strategie])} — {tt(gleich?"Reihenfolge unverändert":"Reihenfolge geändert")}</span>;
                })()}</div>
              {/* Wortlaut (30) : proposer ceux qui MATCHENT la fonction — et DIRE
                  qui a été écarté. Un filtre muet ferait croire à une pénurie. */}
              {/* U2.4 · LES DEUX CLASSEMENTS COTE A COTE.
                  D1-④ : « afficher les deux classements cote a cote et
                  regarder ou ils divergent. S ils divergent partout, ce n est
                  pas le nouveau qui est faux : c est que l ancien pilotait la
                  maison depuis des mois. »

                  ET LA COUVERTURE S AFFICHE AVEC LA DIVERGENCE, TOUJOURS.
                  Sans les deux nombres, « 0 Platzwechsel » se lit « les deux
                  systemes sont d accord » — alors qu il veut dire « ni l un ni
                  l autre ne pilote quoi que ce soit ». Mesure du 14.08 : 0
                  etoile sur 69, 3 evenements de notation. `GEWICHT.note = 8`
                  multiplie zero pour tout le monde depuis toujours.

                  Cette puce ne bascule rien. Elle mesure, et un humain lit. */}
              {(()=>{
                const kand=frei.map(n2=>{const m2=maByName(data.stammdaten,n2);
                  if(!m2)return null;
                  return{maId:m2.id,
                    ereignisse:(notation.bewertungEreignisse||[])
                      .filter(e=>e&&(e.maId===m2.id||e.mitarbeiterId===m2.id))};
                }).filter(Boolean);
                if(!kand.length)return null;
                const v=bascheVergleich(kand,{alteNoten:noten});
                // TROIS FAITS, PAS UNE PHRASE. Ecrite d'un trait, cette ligne
                // faisait cent caracteres et se lisait comme une note de bas de
                // page — alors qu'elle porte les DEUX nombres sans lesquels
                // « 0 Platzwechsel » ment. Separes, ils se comparent d'un coup
                // d'oeil, et le zero de couverture saute aux yeux.
                return<div className="fns" style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:3}}>
                  <span className="wfakt"><span className="k">🔬 {tt("Platzwechsel")}</span>
                    <span className="v">{v.platzwechsel}</span></span>
                  <span className={"wfakt"+(v.alteNotenGesetzt?"":" warn")}>
                    <span className="k">{tt("alte ★")}</span>
                    <span className="v">{v.alteNotenGesetzt}/{kand.length}</span></span>
                  <span className={"wfakt"+(v.abdeckung.mitDaten?"":" warn")}>
                    <span className="k">{tt("mit Ereignissen")}</span>
                    <span className="v">{v.abdeckung.mitDaten}/{v.abdeckung.gesamt}</span></span>
                  {!v.dimensionAktiv&&<span className="wfakt warn">
                    <span className="r">{tt("Dimension aus — zu wenig Abdeckung")}</span></span>}
                </div>;})()}
              {zielFn&&<div className="fns" style={{color:C.prim,fontWeight:700}}>
                🎓 {tt("Schein für")} {zielFn}
                {/* n°409 : le mot d'avant etait « ausgeblendet » — MASQUES — et il
                    disait vrai du code : les non-titulaires quittaient la liste.
                    Le Wortlaut (30) ne demande pas qu'ils disparaissent, il
                    demande qu'ils ne soient pas en TETE. Ils sont donc tous la,
                    derriere, et chacun porte son 🎓 dans sa ligne. */}
                {befund.nachgereiht.anzahl>0?` · ${befund.nachgereiht.anzahl} ${tt("ohne Schein — nachgereiht")}`:""}
                {befund.abgelaufen.length?` · ${befund.abgelaufen.length} ${tt("Schein abgelaufen")}: ${befund.abgelaufen.join(", ")}`:""}
                {befund.keinScheinHinterlegt?` · ${tt("kein Schein hinterlegt — alle werden gezeigt")}`:""}
              </div>}
              {frei.slice(0,VU_KANDIDATEN).map((n)=>row(n))}
              {!frei.length&&<span className="fns">{tt("niemand frei")}</span>}
              {/* n°325 — LE MOTIF DU REFUS VA JUSQU'À L'ÉCRAN.
                  « niemand frei » et rien d'autre : c'est le défaut mesuré le
                  22.08. La porte AVAIT ses motifs — `darfEingeplantWerden` rend
                  `{erlaubt, gruende}` depuis le 09.08 — mais l'assistant n'en
                  gardait qu'un booléen. Ici le compte, les motifs et les noms.
                  Aucun libellé neuf pour les motifs : `sperrText` est celui
                  qu'emploient déjà `setP` et « Team vom Vortag ». Un seul texte
                  de refus dans la maison, donc un refus qui ne peut pas se
                  contredire d'un écran à l'autre. */}
              {(()=>{const gs=befund.gesperrt;
                if(!gs||!gs.anzahl)return null;
                const CODE_WORT={dokument:"Dokument",abwesend:"abwesend",schulung:"Schulung",nicht_verfuegbar:"nicht verfügbar"};
                const teile=Object.entries(gs.nachCode||{}).map(([c,k])=>`${tt(CODE_WORT[c]||c)} ${k}`);
                if(gs.ohneGrund)teile.push(`${tt("ohne Grund")} ${gs.ohneGrund}`);
                const zeigen=(gs.personen||[]).slice(0,VU_KANDIDATEN);
                return<>
                  <div className="fns" style={{color:C.slate,marginTop:2}}
                    title={tt("Diese Mitarbeiter sind nicht frei — die Planungs-Tür hat sie ausgeschlossen. Ein Mitarbeiter kann mehrere Gründe tragen, deshalb kann die Summe der Gründe größer sein als die Zahl der Personen.")}>
                    ⛔ {tt("Gesperrt")}: {gs.anzahl}{teile.length?" · "+teile.join(" · "):""}</div>
                  {zeigen.map((p)=>(<div key={p.name} className="team-pill" style={{opacity:.55,alignItems:"center"}}>
                    <b style={{marginRight:2}}>{p.name}</b>
                    <span className="wchip slate">{sperrText(p.gruende,tt,dateLabel)||tt("gesperrt")}</span></div>))}
                  {gs.anzahl>zeigen.length&&<div className="fns" style={{color:C.slate}}>
                    … {gs.anzahl-zeigen.length} {tt("weitere")}</div>}
                </>;})()}
              {nichtFrei.length>0&&<>
                <div className="fns" style={{color:C.slate,marginTop:2}}>🔒 {tt("Nicht verfügbar")}</div>
                {nichtFrei.map((x)=>(<div key={x.n} className="team-pill" style={{opacity:.55,alignItems:"center"}}>
                  <b style={{marginRight:2}}>{x.n}</b>
                  {(()=>{const nh=naeheVon(x.n,bAddr);return nh.stufe?<em className="fns" style={{fontStyle:"normal",color:nc[nh.stufe]}}>🏠 {nl[nh.stufe]}</em>:null;})()}
                  <span className="wchip slate">{x.grund}</span></div>))}
              </>}
            </div>);
          })()}
          <div className="k2-logi">
            <StabilesFeld className="k2-in grow" value={D.tp} placeholder={tt("📍 Treffpunkt")} onChange={e=>setDay(bi,d,"tp",e.target.value)}/>
            <StabilesFeld className="k2-in grow" value={D.ap} placeholder={tt("👤 Ansprechpartner (Name · Tel · Mail)")} onChange={e=>setDay(bi,d,"ap",e.target.value)}/></div>
          <div className="k2-teamwrap"><table className="k2-team"><thead><tr>
            <th>{tt("Funktion")}</th><th>{tt("Gemeldet als")}</th><th>{tt("Abgerechnet als")}</th><th className="c" title={tt("Unterkunft — wo schläft er an diesem Tag (Wortlaut 45bis)")}>🏠{(()=>{
              // Konzept 07.08 §7 : le compteur du jour — combien de planifiés
              // viennent de loin SANS logement ce jour-là.
              const fehlt=b.pers.filter(p=>{const pd=p.perDay[d];const nmw=pd&&(pd.gemeldet||pd.abgerechnet);
                if(!clean(nmw))return false;
                // 02.09.2026, agents — Q23 : même cécité que `ukZahlen`. Le
                // compteur de l'en-tête reçoit désormais le chantier du jour ;
                // un lit qui appartient à une AUTRE Baustelle n'est pas un lit
                // ici (n°149), il compte donc dans le même chiffre.
                const st_=hausStufeVon(nmw,dd?maUnterkunftAm(unterkuenfte,nmw,dd):null,b.addr,clean(b.titles&&b.titles[d]));
                // 03.09.2026 (17 h) — R13 · A4 : le seau, pas la liste recopiée.
                return hausStufeSeau(st_)==="fall";}).length;
              return fehlt?<span className="wchip red" title={tt("ohne Unterkunft, wohnen weit")} style={{marginLeft:3}}>{fehlt}</span>:null;})()}</th><th className="c">🚗{(()=>{
              // Konzept FG §20 : le compteur par Schicht — combien de planifiés
              // ne sont encore DANS aucune Fahrgemeinschaft (ni Vorschlag).
              if(!fgListe.length&&!fgVorschlaegeListe.length)return null;
              const offen=b.pers.filter(p=>{const pd=p.perDay[d];const nmw=pd&&(pd.gemeldet||pd.abgerechnet);
                if(!clean(nmw)||!dd)return false;
                return maFgStatusAm({fahrgemeinschaften:fgListe,vorschlaege:fgVorschlaegeListe,
                  maIdOderName:nmw,datum:isoDay(dd)}).stufe==="nicht_organisiert";}).length;
              return offen?<span className="wchip amber" title={tt("noch nicht organisiert — keine Fahrgemeinschaft, kein Vorschlag")} style={{marginLeft:3}}>{offen}</span>:null;})()}</th><th className="c"/></tr></thead>
            <tbody>{b.pers.map((p,pi)=>{const pd=p.perDay[d];const has=zeileSichtbarAmTag(pd,frischeZeilen.has(`${week.tag}:${bi}:${pi}:${d}`));if(!has)return null;
              const nmw=pd.gemeldet||pd.abgerechnet;const a=isAbsent(abs,nmw,dd);const dbl=pd.gemeldet&&dayCount[pd.gemeldet+"|"+d]>1;const dblWo=dbl?[...(dayWo[pd.gemeldet+"|"+d]||[])].join(", "):"";
              const exp=expiredCerts(qualis,nmw,dd,clean(pd.maId)||clean(pd.abMaId));const az=arbzgHinweise(arbzg,nmw,d);
              const nmC=clean(pd.abgerechnet)||clean(pd.gemeldet); // Auslastung/Note: gleiche Konvention wie weekEinsaetze
              // Système de couleur Bestätigung AUSSI pendant la planification (Wortlaut 18.07 :
              // « ça doit aussi se montrer sur la grosse carte pendant qu'il planifie ») — live via statusMap.
              const bstFarbe=best.farbeVonId(`${week.tag}_${bi}_${d}_${pi}`); // "gruen"|"orange"|"rot"|null
              return(<tr key={pi}>
                <td><select className="k2-in cell" value={pd.funktion} onChange={e=>setP(bi,pi,d,"funktion",e.target.value)}>
                  <option value="">{tt("— Funktion —")}</option>{[...new Set([pd.funktion,...FUNKTIONEN])].filter(Boolean).map(f=><option key={f}>{f}</option>)}</select>{isSakraFn(pd.funktion)&&<span className="sakra-chip">⭐</span>}</td>
                <td><StabilesFeld list="k2-manames" className={"k2-in cell"+(bstFarbe?" bst-nm-"+bstFarbe:"")} title={bstFarbe==="gruen"?tt("bestätigt"):bstFarbe==="orange"?tt("unsicher / neu zu bestätigen"):bstFarbe==="rot"?tt("nicht bestätigt"):""} value={pd.gemeldet||""} placeholder={tt("Name …")} onChange={e=>setP(bi,pi,d,"gemeldet",e.target.value)} onBlur={e=>nameEntgangen(bi,pi,d,e.target.value)}/>{auslChip(nmC)}{ruheChip(nmC,week.tag,d)}{noteChip(nmC,pd)}{a&&<span className="wchip red">{a}!</span>}{dbl&&<span className="wchip amber" title={tt("Am selben Tag mehrfach eingeplant")+": "+dblWo}>{tt("Doppel:")} {dayCount[pd.gemeldet+"|"+d]}{tt("×")}</span>}{exp.length>0&&<span className="wchip red" title={exp.join(", ")}>⚠ {tt("Zert. abgelaufen")}</span>}{az.map((w,wj)=><span key={wj} className="wchip amber" title="Arbeitszeitgesetz">⚠ {w}</span>)}</td>
                <td><input list="k2-manames" className="k2-in cell" value={pd.abgerechnet||""} placeholder={tt("wie gemeldet")} onChange={e=>setP(bi,pi,d,"abgerechnet",e.target.value)}/></td>
                {/* Wortlaut 45bis : LA COLONNE UNTERKUNFT — remontée automatique
                    du module, setzen manuel par jour et par homme. Choisir un
                    logement ferme proprement la période d'un autre (déménagé). */}
                <td className="c">{(()=>{const uh=nmw&&dd?maUnterkunftAm(unterkuenfte,nmw,dd):null;
                  // Konzept 07.08 §7 : QUATRE états, pas deux — vorhanden ·
                  // fehlt (loin, sans lit) · Prüfung (adresse inconnue) ·
                  // nicht notwendig (habite à côté).
                  const stufe=nmw?hausStufeVon(nmw,uh,b.addr,title):null;
                  const stufeText={fehlt:tt("Wohnt weit — Unterkunft fehlt"),
                    pruefung:tt("Adresse prüfen — Bedarf unklar"),
                    // n°149 : le fait, nommé. Pas un verdict.
                    andere_baustelle:tt("Unterkunft gehört zu einer anderen Baustelle"),
                    nicht_notwendig:tt("Wohnt nah — keine Unterkunft notwendig")}[stufe]||"";
                  // Bloc 24 : la colonne 🏠 dit TOUT — Unterkunft, période,
                  // Baustelle, date de fin, problèmes éventuels.
                  const uhTitel=(()=>{if(!uh)return stufeText||tt("Keine Unterkunft an diesem Tag");
                    const u=uh.unterkunft,b=uh.belegung||{};
                    // n°254 : le terme sort de l'AUTORITÉ UNIQUE du n°253 — le
                    // contrat fait foi, `u.vertragsEnde` n'est plus que le repli.
                    // Cette colonne était le dernier lecteur du champ nu : elle
                    // pouvait annoncer « abgelaufen » sur une maison dont le
                    // contrat court encore, et se taire sur celle dont il est fini.
                    // n°255 : la FENÊTRE d'alerte est une RÈGLE du module, pas un
                    // chiffre du code — l'écran Regeln le promet en toutes lettres :
                    // « Die Schwellen des Moduls — einstellbar hier, nirgends im
                    // Code fest verdrahtet ». Cette colonne gardait 60 en dur : à
                    // 140 réglés, l'Übersicht annonçait « endet in 135 Tagen » et
                    // elle se taisait sur la même maison, le même jour.
                    // `ukRegeln` est déjà chargé ici (l. 2218) — aucune source de
                    // plus, un argument. Règle absente ⇒ le défaut du module parle.
                    const heute=isoDay(new Date());let problem="";
                    const vh=vertragsHinweis(u,ukVertraege,heute,ukRegeln.vertragWarnTage);
                    if(vh.art==="abgelaufen")problem=tt("Vertrag abgelaufen");
                    else if(vh.art==="endet_bald")problem=tt("Vertrag endet in")+" "+vh.tage+" "+tt("Tagen");
                    return `🏠 ${u.name}${u.adresse?" · "+u.adresse:""}`
                      +` · ${tt("Zeitraum")}: ${b.von||"?"} – ${b.bis||tt("offen")}`
                      +` · ${tt("Baustelle")}: ${u.baustelle||"—"}`
                      +` · ${tt("Vertragsende")}: ${vh.ende||"—"}`
                      // n°149 : l'écart de Baustelle était DÉJÀ dans cette
                      // infobulle — « Baustelle: T12-C » — et personne ne
                      // pouvait le voir : une infobulle n'existe pas au doigt.
                      // Il est dit maintenant, en clair et en couleur.
                      +(stufe==="andere_baustelle"?` · ⚠ ${stufeText}`:"")
                      +(problem?` · ⚠ ${problem}`:"");})();
                  return(<select className="k2-in cell k2-in-uk"
                    style={{...(stufe&&stufe!=="nicht_notwendig"
                      ?{borderColor:HAUS_FARBE[stufe],boxShadow:stufe==="fehlt"?`0 0 0 1px ${HAUS_FARBE.fehlt}55`:undefined}
                      :{})}} disabled={nurLesen||!nmw||!dd}
                    value={(uh&&uh.unterkunft.id)||""}
                    title={uhTitel}
                    onChange={async e=>{try{
                      // n°322 : sur un nom divergent l'Unterkunft partait avec
                      // `maId:null` — l'homme logé n'était rattaché à personne.
                      const maId=(maByName(data.stammdaten,nmw)||{}).id||null;
                      await unterkunftRepository.tagSetzen({maId,name:nmw,datum:isoDay(dd),unterkunftId:e.target.value||null},DROLE_LABEL[drole]||"Einsatzplanung");
                      toast(e.target.value?tt("Unterkunft gesetzt ✓"):tt("Unterkunft entfernt"));
                    }catch(err){toast(err.message,"err");}}}>
                    <option value="">{tt("—")}</option>
                    {unterkuenfte.map(u=><option key={u.id} value={u.id}>🏠 {u.name}</option>)}
                  </select>);})()}
                  {/* n°149 : la couleur ne suffit pas — elle disparaît à
                      l'impression et n'existe pas pour un daltonien. Le fait
                      se lit aussi en toutes lettres. */}
                  {(()=>{const uh2=nmw&&dd?maUnterkunftAm(unterkuenfte,nmw,dd):null;
                    if(!uh2||unterkunftPasstZuBaustelle(uh2.unterkunft,title))return null;
                    return<span className="wchip amber" style={{marginLeft:3}}
                      title={tt("Unterkunft gehört zu einer anderen Baustelle")}>⚠ {uh2.unterkunft.baustelle}</span>;})()}</td>
                <td className="c"><input type="checkbox" checked={isX(pd.auto)} disabled={nurLesen&&!kannAuto} onChange={e=>setP(bi,pi,d,"auto",e.target.checked?"X":"")}/>{(()=>{
                  // Konzept FG §20 : Fahrer / Mitfahrer / Problem, à côté du Auto-Häkchen.
                  const c=fgChipVon(nmw,dd);
                  return c?<span className="wchip" title={c.titel} style={{background:c.farbe,color:"#fff",marginLeft:2}}>🚗{c.txt}</span>:null;})()}</td>
                <td className="c">{!nurLesen&&<button className="edp-del" onClick={()=>delP(bi,pi,d)}>{tt("×")}</button>}</td></tr>);})}
            </tbody></table>
            {!nurLesen&&<button className="btn-addp" onClick={()=>addP(bi,d)}>+ {tt("Mitarbeiter")}</button>}
            {/* U1.3 / DEFAUT n153 — LE TIROIR, VISIBLE AVEC LE PLAN.
                Il etait d'abord dans le panneau « Assistent », qui est REPLIE
                par defaut : le planificateur ne voyait « cette Schicht a 2
                avertissements » qu'en cherchant quelqu'un d'autre. L'assistant
                sert a AJOUTER un homme ; le Befund parle de l'equipe DEJA la.
                Appel + rendu seulement : `befundAnsicht` forme les sections. */}
            {(()=>{
              const posten=(b.pers||[]).map(p=>(p&&p.perDay&&p.perDay[d])||null)
                .filter(z=>z&&(clean(z.gemeldet)||clean(z.abgerechnet)))
                .map(z=>({zelle:z,funktion:z.funktion}));
              if(!posten.length)return null;
              // `befund` est DEJA pris dans ce scope (le rapport de l'assistant) :
              // sans alias l'appel se resolvait sur un OBJET et le tiroir
              // plantait a l'ouverture. eslint l'a vu comme un import inutilise
              // — le symptome, pas la cause.
              const sekt=befundAnsicht(schichtBefund(planKontext,{datum:dayDate(week.monday,d),tag:d,baustelle:(b.titles[d]||b.titles.find(Boolean)||""),posten}));
              if(!sekt.length)return null;
              // LES COULEURS DE NIVEAU VIVENT DANS LA FEUILLE, PAS ICI.
              // Elles etaient en styles en ligne : le filet d'un cote, la
              // couleur du texte de l'autre, et rien ne garantissait qu'ils
              // restent d'accord. Une seule classe par niveau, et la gravite
              // se lit au FOND autant qu'au filet — un lecteur presse voit le
              // rouge avant de lire quoi que ce soit.
              const chip={verboten:"red",warnung:"amber",datenlage:"slate"};
              return(<div className="befund">
                {sekt.map(sek=>(
                  <div key={sek.ebene} className={"befund-sek "+sek.ebene}>
                    <div className="befund-kopf">
                      <span>{sek.ebene==="verboten"?"⛔":sek.ebene==="warnung"?"⚠":"❓"}</span>
                      <span>{tt(sek.titel)}</span>
                      {/* LE COMPTE EST UN JETON, PAS UNE PARENTHESE. « (1) » se
                          lit comme une note de bas de page ; c'est pourtant le
                          nombre de personnes concernees. */}
                      <span className="n">{sek.anzahl}</span>
                    </div>
                    {sek.zeilen.map(z=>(
                      <div key={z.wer} className="befund-zeile">
                        <b>{z.wer}</b>
                        {z.punkte.map((pt,pi)=>(
                          <span key={pi} style={{marginLeft:6}}>
                            {/* U4.3 : le compte d'un constat agrege est un NOMBRE,
                                donc il ne traverse pas `tt` — c'est ce qui permet
                                au libelle allemand de rester une chaine FIXE et
                                traduisible (I6). */}
                            <span className={"wchip "+chip[sek.ebene]}>{tt(pt.text)}{pt.zahl?` (${pt.zahl})`:""}</span>
                            {pt.fix&&<em style={{fontStyle:"normal",marginLeft:4}}>→ {tt(pt.fix)}</em>}
                          </span>))}
                      </div>))}
                  </div>))}
              </div>);
            })()}</div>
          <div className="k2-subh">🧰 <span>{tt("Material")}</span></div>
          {(()=>{const rows=b.mat.map((m,mi)=>({m,mi})).filter(({m})=>(+(m.tag??0))===d);
            return rows.length?(<div className="k2-teamwrap"><table className="k2-team k2-mat"><thead><tr>
              <th>{tt("Material")}</th><th>{tt("Menge")}</th><th>{tt("Einheit")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th><th className="c"/></tr></thead>
              <tbody>{rows.map(({m,mi})=>{const auto=materialPlanStatus(m,title,planMat.inventar,planMat.bewegungen,planMat.rueckgaben);
                const art=(planMat.inventar||[]).find(a=>a.id===(m.artikelId||auto.artikelId));const st=art&&artikelStand(art,planMat.bewegungen);const mg=+(String(m.menge||"").replace(",","."));
                return(<tr key={mi}>
                <td><input list="k2-matnames" className="k2-in cell" readOnly={!kannMaterial} value={m.name||""} placeholder={tt("Material")} onChange={e=>setMat(bi,mi,"name",e.target.value)}/></td>
                <td><input className="k2-in cell mat-mg" readOnly={!kannMaterial} value={m.menge??""} placeholder={tt("Mg.")} onChange={e=>setMat(bi,mi,"menge",e.target.value)}/></td>
                {/* n°109 : l'UNITÉ à côté de la Menge — Meter, Kilo, Stück… */}
                <td><input list="k2-einheiten" className="k2-in cell mat-mg" readOnly={!kannMaterial} value={m.einheit||""} placeholder={tt("Stück")} onChange={e=>setMat(bi,mi,"einheit",e.target.value)}/></td>
                <td><select className="k2-in cell" disabled={!kannMaterial} value={m.status||""} onChange={e=>setMat(bi,mi,"status",e.target.value)}>
                  <option value="">{tt("Automatisch")}: {tt(auto.status)}</option>{[...new Set(MAT_STATUS.filter(Boolean))].map(s=><option key={s} value={s}>{tt(s)}</option>)}</select>
                  {!m.status&&<span className="fns">{tt("QR ·")} {tt(auto.status)}</span>}</td>
                <td><input className="k2-in cell" readOnly={!kannMaterial} value={m.standort||""} placeholder={auto.standort||tt("Standort")} onChange={e=>setMat(bi,mi,"standort",e.target.value)}/></td>
                <td className="c">{kannMaterial&&<button className="edp-del" title={tt("Position löschen")} onClick={()=>delMat(bi,mi)}>{tt("×")}</button>}
                  {clean(m.name)&&!art&&<span className="wchip red">{tt("nicht im Bestand")}</span>}
                  {art&&mg>0&&st&&mg>st.imLager&&<span className="wchip red">{tt("fehlt")} {Math.round((mg-st.imLager)*100)/100}</span>}</td></tr>);})}
              </tbody></table></div>):null;})()}
          {kannMaterial&&<button className="btn-addp" onClick={()=>addMat(bi,d)}>+ {tt("Material")}</button>}
          <datalist id="k2-einheiten">{["Stück","Meter","Kilo","Liter","Paar","Rolle","Satz","Karton"].map(u=><option key={u} value={u}/>)}</datalist>
          <div className="k2-foot">
            {/* n°94 : « qu'il n'y ait pas une fonctionnalité qui tombe dans le
                vide — qu'on déclenche une action qui ne donne aucune suite ».
                `setDay` passe par `mut()`, gelé en lecture seule : le choix
                revenait en arrière sans un mot. Les champs matériel et les
                boutons se désactivent déjà ; ce sélecteur restait seul à
                paraître actionnable. */}
            <select className="k2-in st-sel" disabled={nurLesen} value={D.status} onChange={e=>setDay(bi,d,"status",e.target.value)}>
              {[...new Set([D.status||"",...STATUS])].map(s=><option key={s} value={s}>{s?tt(s):tt("— Status —")}</option>)}</select>
            {statusWirkung(D.status).pending&&<span className="wchip red">{tt("Entscheidung offen: bezahlt / unbezahlt?")}</span>}
            <label className={"k2-chk kr"+(kr?" on":"")}><input type="checkbox" checked={kr} onChange={e=>setDay(bi,d,"kritisch",e.target.checked?"JA":"NEIN")}/>{tt("Kritisch")}</label>
            <span className="k2-flags">
              <label className="k2-chk"><input type="checkbox" checked={isX(D.ln)} onChange={e=>setDay(bi,d,"ln",e.target.checked?"X":"")}/>LN</label>
              <label className="k2-chk"><input type="checkbox" checked={isX(D.re)} onChange={e=>setDay(bi,d,"re",e.target.checked?"X":"")}/>RE</label>
              <label className="k2-chk"><input type="checkbox" checked={isX(D.lo)} onChange={e=>setDay(bi,d,"lo",e.target.checked?"X":"")}/>LO</label></span></div>
        </div>);})}
      {/* ⛽ Kraftstoff & Tankbelege DU chantier (dossier chantier) — Wortlaut :
          la consommation genehmigt + les Tankbelege rattachés sont visibles ICI,
          en LECTURE SEULE (l'attribution/note reste au LN-Management). */}
      {!!act.length&&(()=>{
        const kastenKey=`${week.tag}|${bi}`;
        const anrs=[...new Set(b.days.map(D=>clean(D.anr)).filter(Boolean))];
        const kf=kraftstoffProBaustelle(fuelreq,{namen:[title,b.addr],anrs,weekTag:week.tag,bi,
          tankbelegZuordnung:tbZuordnung,verbrauch:+(data.stammdaten&&data.stammdaten.verbrauch)||null});
        // Multi-cibles (Zeitraum/A-Nr) : le Beleg apparaît dans CHAQUE Kasten visé,
        // pas seulement le premier (audit 23.07).
        const tbs=tankbelegeAlle.filter(t=>t.baustelleKey===kastenKey||(Array.isArray(t.ziele)&&t.ziele.some(x=>x&&x.baustelleKey===kastenKey)));
        const pauschalAnteil=pauschal.proBaustelle||0;
        const leer=!kf.anfragen.length&&!tbs.length&&!(pauschalAnteil>0);
        return(<div className="k2-fuel">
          <div className="k2-subh">⛽ <span>{tt("Kraftstoff & Tankbelege")}</span></div>
          {leer
            ?<div className="k2-empty"><span className="k2-empty-ic">⛽</span><span>{tt("Kein Kraftstoff/Tankbeleg für diese Baustelle")}</span></div>
            :<>
              {!!kf.anfragen.length&&<div className="k2-fuelsum" title={tt("Genehmigte Kraftstoff-Anfragen dieser Baustelle (Summe)")}>
                <span className="k2-fuelsum-l">Σ {tt("Verbrauch")}</span>
                <b>{kf.km.toFixed(1)} km</b>
                {kf.hatLiter&&<><span className="k2-fuelsum-sep">·</span><b>{kf.liter.toFixed(1)} L</b></>}
                <span className="k2-fuelsum-sep">·</span><b>{euro(kf.betrag)}</b>
                <em className="fns">{kf.anfragen.length} {kf.anfragen.length===1?tt("genehmigte Fahrt"):tt("genehmigte Fahrten")}</em>
              </div>}
              {pauschalAnteil>0&&<div className="k2-fuelsum" title={tt("Anteil der pauschalisierten Besondere-Fahrten-Tankbelege (auf alle Baustellen verteilt)")}>
                <span className="k2-fuelsum-l">Σ {tt("Pauschal (Besondere Fahrten)")}</span>
                <b>{euro(pauschalAnteil)}</b>
                <em className="fns">{tt("Anteil auf")} {pauschal.anzahlBaustellen} {tt("Baustellen")}</em>
              </div>}
              {!!tbs.length&&<ul className="k2-tblist">
                {tbs.map(t=>(<li key={t.belegId}>
                  <span className="k2-tb-ma">⛽ {t.maName}</span>
                  {t.note&&<span className="k2-tb-note"> — 📝 {t.note}</span>}
                  {t.belegBetrag!=null?<em className="fns"> · {euro(t.belegBetrag)}</em>:t.betragGesendet!=null?<em className="fns"> · {euro(t.betragGesendet)}</em>:null}
                </li>))}
              </ul>}
            </>}
        </div>);})()}
    </div>);
  };

  return(<div>
    <div className="plan-toolbar no-print">
      {!nurLesen&&<button className="btn-dark" onClick={addB}>{I.plus}<span>{tt("Baustelle")}</span></button>}
      {/* 02.09.2026 — les 245 : la copie emporte LA PORTE avec elle. `tuerFuerName`
          est la porte unique de cet écran (U0.2), figée sur le contexte mémoïsé. */}
      {!nurLesen&&<button className="btn-ghost" onClick={()=>copyWeek(wi,tuerFuerName)}>{I.copy}<span>{tt("Woche kopieren → +7")} {tt("Tage")}</span></button>}
      <button className="btn-ghost" onClick={()=>window.print()}>{I.print}<span>{tt("Drucken")}</span></button>
      <button className="btn-ghost" onClick={()=>printEinsatzplan(week,toast)}>📄<span>{tt("Plan als PDF")}</span></button>
      {!nurLesen&&<button className="btn-ghost" onClick={async()=>{const {exportBaukastenExcel}=await import("../lib/excel.js");exportBaukastenExcel(data,toast);}}>📊<span>{tt("Excel (Baukasten)")}</span></button>}
      <div className="conf-pill" title={tt("Nur grün bestätigte Schichten zählen in die bestätigten Stunden")}>✓ {best.bilanz.gruen}/{withE.length} {tt("bestätigt")} · {fmtH(best.bilanz.minuten)} h</div>
      {!nurLesen&&<div className="addweek"><DatumFeld className="inp" value={newMon} onChange={e=>setNewMon(e.target.value)}/>
        {/* n°131 : trois issues, trois messages. « existiert schon » était
            servi aussi quand l'année n'était pas représentable — un refus au
            motif faux envoie chercher le problème là où il n'est pas. */}
        <button className="btn-ghost" disabled={!newMon} onClick={()=>{
          const r=addWeek(newMon);
          if(r==="ok")toast(tt("Woche angelegt"));
          else if(r==="jahr")toast(tt("Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern."),"warn");
          else if(r==="ungueltig")toast(tt("Kein gültiges Datum"),"warn");
          else toast(tt("Woche existiert schon"),"warn");
          setNewMon("");}}>{tt("+ Woche")}</button></div>}
    </div>
    {nurLesen&&<div className="hint no-print" style={{margin:"0 0 10px"}}>🔒 {kannAuto
      ?tt("Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Deine Spalte: „mit Auto“ 🚗 (im Kasten-Detail änderbar).")
      :tt("Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Änderungen nimmst du in deinem eigenen Bereich vor.")}</div>}
    {(()=>{const kunden=[...new Set((week.blocks||[]).flatMap(b=>b.days.map(D=>clean(D.kunde))).filter(Boolean))].sort();
      const nf=[filters.status,filters.kunde,filters.ma,filters.funktion,filters.auto].filter(v=>v&&v!==false).length;
      const clearAll=()=>{setSearch("");setFilters({status:"",kunde:"",ma:"",funktion:"",auto:false});};
      return(<div className="fsearch no-print">
        <div className="fsearch-bar"><span className="fsearch-ic">🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={tt("Suchen — Baustelle · A-Nr. · Mitarbeiter · Material · Treffpunkt · Funktion …")}/>
          <button className={"fsearch-fbtn"+(filterOpen||nf?" on":"")} onClick={()=>setFilterOpen(!filterOpen)}>⚙ {tt("Filter")}{nf?` · ${nf}`:""}</button>
          {(search||nf)&&<button className="fsearch-x" onClick={clearAll} title={tt("Zurücksetzen")}>{tt("×")}</button>}</div>
        {filterOpen&&<div className="fsearch-facets">
          <select value={filters.status} onChange={e=>setFilters({...filters,status:e.target.value})}><option value="">{tt("Status: alle")}</option>{STATUS.filter(Boolean).map(s=><option key={s} value={s}>{tt(s)}</option>)}</select>
          <select value={filters.kunde} onChange={e=>setFilters({...filters,kunde:e.target.value})}><option value="">{tt("Kunde: alle")}</option>{kunden.map(k=><option key={k} value={k}>{k}</option>)}</select>
          <select value={filters.ma} onChange={e=>setFilters({...filters,ma:e.target.value})}><option value="">{tt("Mitarbeiter: alle")}</option>{maNames.map(n=><option key={n} value={n}>{n}</option>)}</select>
          <select value={filters.funktion} onChange={e=>setFilters({...filters,funktion:e.target.value})}><option value="">{tt("Funktion: alle")}</option>{FUNKTIONEN.map(f=><option key={f} value={f}>{f}</option>)}</select>
          <label className="fsearch-chk"><input type="checkbox" checked={filters.auto} onChange={e=>setFilters({...filters,auto:e.target.checked})}/>🚗 {tt("mit Auto")}</label>
        </div>}
      </div>);})()}
    {["master","chefin","einsatzleiter"].includes(drole||"")&&(()=>{
      // CORRECTION 08.08 (S001, navigateur) : ce bandeau annonce des heures
      // « GEPLANT » et un Lohn ESTIME — deux chiffres de PLANIFICATION. Le
      // filtre `wirk.zaehlt` y faisait entrer la porte de confirmation : un
      // chantier entierement staffe affichait « 0:00 h geplant · Lohn 0,00 € »
      // tant qu'aucun Mitarbeiter n'avait clique. C'est l'indicateur principal
      // de l'Einsatzleiter, et il mentait sur ce qu'il venait de planifier.
      // Un Storniert / Ausfall unbezahlt reste dehors (il n'est plus prevu) ;
      // un « pas encore confirme » entre, puisqu'il EST prevu.
      const EV=E.filter(x=>x.wirk.zaehlt||x.unbestaetigt);
      // Meme correction, un cran plus bas : `lohnVoll` rend 0 des que
      // `wirk.lohn` est faux — c'est JUSTE pour la paie, et on n'y touche pas.
      // Ici on veut une ESTIMATION de ce que la semaine va couter : on rejoue
      // donc le meme moteur avec l'effet du seul STATUT (statusWirkung), sans
      // la porte de confirmation. Un Storniert reste a 0 ; un Ausfall bezahlt
      // garde ses heures, et ses majorations suivent la case des Konditionen —
      // exactement comme au calcul reel.
      //
      // n°233 : cette derniere phrase etait FAUSSE. `lohnVoll` ignorait la
      // case, donc ce bandeau annoncait 63,28 € de moins que ce que la paie
      // versait pour la meme Schicht. Le drapeau de module le lui apprend
      // desormais, sans changer une ligne ici.
      const lohnS=EV.reduce((s,x)=>s+lohnVoll(data.stammdaten,
        {...x,wirk:statusWirkung(x.status)},dayDate(week.monday,x.tag),ist&&ist[x.id]).total,0);
      const anrs=new Set(EV.map(x=>x.anr).filter(Boolean));
      const rech=(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))).reduce((s,r)=>s+(+r.betrag||0),0);
      const fu=(fuelwk&&fuelwk[week.tag])?fuelwk[week.tag].eur:0;
      // 03.09.2026 — Q23 (finition) : le chiffre reste celui de la SEMAINE —
      // ce bandeau est un résumé de semaine, pas de mois — mais depuis « chaque
      // jour à son mois » il peut tomber dans DEUX mois. Son `title` le dit,
      // ou dit que la semaine est encore comptée à l'ancienne règle.
      const fuTitel=fu?wochenMonatsTitel(fuelwk[week.tag]):"";
      const saldo=rech-lohnS-fu;
      return(<div className="geld-banner no-print">🕒 {fmtH(EV.reduce((s,x)=>s+x.net,0))} {tt("h geplant · Lohn ≈")} <b>{euro(lohnS)}</b>{fu?<> {tt("· Kraftstoff")} <b title={fuTitel||undefined}>{euro(fu)}</b></>:null}
        {rech?<> {tt("· Rechnungen (A-Nr. der Woche)")} <b>{euro(rech)}</b> {tt("· Saldo")} <b style={{color:saldo>=0?"#A5DBAA":"#E3A0A0"}}>{euro(saldo)}</b></>
          :<span style={{color:"#8894A2"}}> {tt("· noch keine Rechnung zu den A-Nummern dieser Woche")}</span>}
      </div>);})()}
    {/* U1.4 — PLANUNGSQUALITAET, EN NOMBRES. Chaque ligne dit combien de
        SCHICHTEN reparer et lesquelles ; un clic ouvre la premiere. Jamais
        de pourcentage : « 92 % de qualite » ne dit a personne quelle Schicht
        reparer, et 92 % sur huit Schichten n est pas le meme apres-midi que
        92 % sur deux cents. Appel + rendu : `qualitaetsZeilen` decide. */}
    {(()=>{
      // GARDE G11 ROUGE, rejeu de cloture E1 : mediane 36 ms, max 50,3 ms —
      // contre 10,7 ms mesures a U1.2. La cause etait ce bandeau : il
      // recalculait TOUTE la semaine a chaque rendu, donc a chaque frappe.
      // C'est le risque n11 mot pour mot — le cockpit qui devient une
      // machine a relire.
      //
      // Le concept prevoit la reponse : « au-dessus du budget, on ne
      // recalcule que la Schicht ouverte ». Le tiroir (une Schicht) reste
      // donc live et exact pendant la frappe ; le bandeau, qui est un
      // resume de SEMAINE, suit avec un rendu de retard. Un compte de
      // semaine n'a pas a etre juste au caractere pres — la ligne qu'on
      // corrige, si.
      const zeilen=bannerZeilen;
      if(!zeilen.length)return null;
      const farbe={verboten:C.red,warnung:C.amber,datenlage:C.slate};
      return(<div className="geld-banner no-print reihe">
        <b>{tt("Planungsqualität")}</b>
        {bannerVeraltet&&<em className="fns" style={{fontStyle:"normal",color:C.slate}}>{tt("Aktualisiert beim Schließen")}</em>}
        {zeilen.map(z=>(
          <button key={z.code} className="linkbtn" title={`${tt(z.fix)} — ${z.schichten.map(x=>`${x.baustelle} ${tt(DAYS[x.tag])}`).join(", ")}`}
            onClick={()=>{const s=z.schichten[0];if(!s)return;openKasten(s.bi);
              // REVUE E1 : ouvrir le bloc sans le JOUR faisait atterrir le
              // planificateur sur le lundi quand le probleme etait mercredi,
              // dans un panneau a jours empiles. La ligne menait au bon
              // batiment, pas a la bonne porte. On amene la vue au jour.
              setTimeout(()=>{try{const cible=[...document.querySelectorAll("*")]
                .filter(e=>e.children.length===0&&e.textContent.trim()===tt(DAYS[s.tag]));
                if(cible.length)cible[cible.length-1].scrollIntoView({block:"center",behavior:"smooth"});
              }catch{/* le scroll est un confort, jamais une condition */}},350);}}
            style={{color:farbe[z.ebene],border:`1px solid ${farbe[z.ebene]}`,borderRadius:6,padding:"1px 7px"}}>
            {z.anzahl} {tt("×")} {tt(z.text)}
          </button>))}
      </div>);
    })()}
    {/* E7 · U7.4 branchee — LE BAREME ACTIF EST TOUJOURS VISIBLE.
        Il ne vit PAS dans la banniere de qualite : celle-ci disparait quand
        il n y a rien a signaler, alors que le bareme doit se voir meme —
        surtout — quand tout va bien. Un classement qui change sans qu on
        sache lequel s applique est exactement ce que U7.4 interdit.
        Aucun historique n est encore enregistre : `baremAnzeige([])` le DIT
        (« Kein Barème hinterlegt — Standardgewichte ») au lieu d inventer un
        barème que personne n a choisi. */}
    {/* U4.4 · LE REMPLISSAGE DE LA MATRICE.
        Les adresses de chantier viennent de TOUTES les semaines, pas de la
        semaine courante : une matrice remplie semaine par semaine
        redemanderait les memes trajets a chaque changement de vue, et le
        service public nous bloquerait pour rien. Les doublons sont ecartes
        avant l'appel — `fehlendeStrecken` les ecarte deja par sa cle, mais
        autant ne pas les lui donner.
        Le bandeau ne s'affiche QUE s'il reste des trajets a calculer : un
        bouton qui ne sert a rien finit par etre clique quand meme. */}
    {(()=>{
      const adressen=[...new Set(((data.weeks)||[]).flatMap(w=>((w&&w.blocks)||[])
        .map(b=>clean(b&&b.addr))).filter(Boolean))];
      // 04.09.2026, ronde ABC — LA CORRECTION DU KM NE SE MONTAIT POUR
      //  PERSONNE. `GeoLauf` porte sa propre garde depuis la ronde 7 :
      //  `darfKorrigieren = !!drole && darfSchreiben("plan", drole,
      //  schreibRechte)` (GeoLauf.jsx:74) — « sans drole fourni par l'hôte,
      //  rien ne se monte : on ne devine pas un droit ». Or l'unique hôte, ce
      //  bloc, ne passait NI `drole` NI `schreibRechte` : la garde était donc
      //  toujours fausse, et le bouton de correction d'une distance — un km
      //  qui devient un euro de trajet — n'existait pour aucun profil. Le
      //  droit était réglable dans la matrice et inatteignable à l'écran.
      //  `akteur` part avec, pour que la trace nomme quelqu'un.
      return<GeoLauf matrix={distanzMatrix} mitarbeiter={data.stammdaten.mitarbeiter||[]}
        baustellen={adressen} tt={tt} toast={toast}
        drole={drole} schreibRechte={schreibRechte}
        akteur={(()=>{const a=verlaufAkteur();return (a&&a.name)||DROLE_LABEL[drole]||null;})()}
        onErfassen={nurLesen?null:()=>setAdrOffen(true)}/>;
    })()}
    {/* LA SAISIE GROUPEE. Les chantiers listes viennent de la SEMAINE
        COURANTE : `updateWeek(wi, …)` ne peut ecrire que celle-la, et
        proposer un champ pour un chantier d'une autre semaine promettrait une
        ecriture qui n'aurait pas lieu. Un formulaire qui accepte une saisie
        et ne l'enregistre pas est pire que pas de formulaire. */}
    {adrOffen&&!nurLesen&&<AdressenErfassen
      mitarbeiter={data.stammdaten.mitarbeiter||[]}
      baustellen={((week&&week.blocks)||[]).map((b,bi)=>({bi,
        titel:clean(b&&(b.titles||[]).find(Boolean))||`#${bi+1}`,
        addr:clean(b&&b.addr)})).filter(x=>!x.addr)}
      tt={tt} onSchliessen={()=>setAdrOffen(false)}
      onSpeichern={(maWerte,bauWerte)=>{
        const liste=(data.stammdaten.mitarbeiter||[]).map(m=>{
          const v=clean(maWerte[m&&m.id]);
          return (m&&v)?{...m,start:v}:m;});
        const nMa=Object.values(maWerte).filter(v=>clean(v)).length;
        if(nMa)setStammdaten({...data.stammdaten,mitarbeiter:liste});
        const bi=Object.keys(bauWerte).filter(k=>clean(bauWerte[k]));
        if(bi.length)mut(w=>{for(const k of bi)w.blocks[+k].addr=clean(bauWerte[k]);});
        setAdrOffen(false);
        toast(`${nMa} ${tt("Startadressen")} · ${bi.length} ${tt("Baustellen-Adressen")}`,"ok");}}/>}
    {saatSichtbar(drole)&&<SaatPanel data={data} setStammdaten={setStammdaten} week={week}
      wi={wi} updateWeek={updateWeek} ist={ist} setIst={setIst}
      qualis={qualis} setQualis={setQualis} toast={toast}/>}
    {(()=>{
      const b=baremAnzeige(baremHistorie,isoDay(new Date()),tt);   // meme source que `strategie`
      const dernier=baremHistorie.length?baremHistorie[baremHistorie.length-1]:null;
      return(<div className="geld-banner no-print reihe">
        <b>{tt("Barème")}</b>
        <span className="fns" style={{color:C.slate}}>{b.text}</span>
        {/* U7.4 · LE DERNIER CHANGEMENT, EN CLAIR. `baremWechselText` dit ce
            qui a REELLEMENT bouge, poids par poids — et « keine Auswirkung
            auf die Reihenfolge » quand le geste n'a rien change. Un
            historique qui se remplit de changements sans effet ne se relit
            plus, et c'est celui-la qu'on consulte le jour d'une contestation. */}
        {dernier&&<span className="wchip" title={baremWechselText(dernier,tt)}>
          {dernier.ohneWirkung?tt("ohne Wirkung"):tt("zuletzt geändert")}</span>}
        {/* U7.1/U7.3 : la strategie change les POIDS, jamais les INTERDITS.
            `STRATEGIE_UNANTASTBAR` nomme ce qu'elle ne peut pas toucher — la
            porte (`darfEingeplantWerden`), ses motifs, et le poids du titre.
            « Guenstig » ne fera donc jamais monter quelqu'un sans permis :
            elle ne reordonne que des gens deja autorises. Une strategie qui
            pourrait desserrer un verrou ne serait pas une strategie, ce
            serait une derogation — et une derogation se signe. */}
        <select className="k2-in" value={strategie}
          onChange={e=>{const v=e.target.value;
            // « Personnalise » N ENREGISTRE RIEN tout de suite : il ouvre
            // l editeur. Enregistrer un bareme vide au moment du choix
            // ecraserait le bareme courant par des poids que personne n a
            // encore saisis — et l historique porterait un changement que son
            // auteur n a pas voulu.
            if(v===STRATEGIE.BENUTZERDEFINIERT){setBaremOffen(true);return;}
            // ON ENREGISTRE LE GESTE, pas seulement son effet. `baremWechsel`
            // refuse sans auteur ni date — « un classement qui change sans
            // qu'on puisse dire qui l'a decide n'est pas defendable devant la
            // personne qu'il declasse ». On ne contourne pas ce refus.
            baremRepository.wechseln({nach:{strategie:v,gewichte:gewichteFuer(v)},
              wer:drole||"dispo",abIso:isoDay(new Date())},drole||"dispo")
              .then(r=>{if(!r.ok)toast(tt("Barème nicht gespeichert"),"warn");})
              .catch(err=>console.warn("[barem]",err));}}
          title={tt("Ändert nur die Reihenfolge der Vorschläge — nie die Sperren")}>
          {[STRATEGIE.AUSGEWOGEN,STRATEGIE.GUENSTIG,STRATEGIE.WENIGSTE_AENDERUNGEN,
            STRATEGIE.BENUTZERDEFINIERT]
            .map(k=><option key={k} value={k}>{tt(STRATEGIE_LABEL[k])}</option>)}
        </select>
      </div>);
    })()}
    {baremOffen&&!nurLesen&&<BaremEditor basis={gewichte} wer={drole||"dispo"} tt={tt}
      onAbbrechen={()=>setBaremOffen(false)}
      onSpeichern={(g)=>{setBaremOffen(false);
        baremRepository.wechseln({nach:{strategie:STRATEGIE.BENUTZERDEFINIERT,gewichte:g},
          wer:drole||"dispo",abIso:isoDay(new Date())},drole||"dispo")
          .then(r=>{if(!r.ok)toast(tt("Barème nicht gespeichert"),"warn");
            else toast(tt("Barème gespeichert"),"ok");})
          .catch(err=>console.warn("[barem]",err));}}/>}
    {/* U5.3 · LES TRAJETS DE LA SEMAINE, PAR CHANTIER.
        Le Kasten dit le cout d UNE journee ; celui-ci dit ou part l argent
        des DEPLACEMENTS sur la semaine. `fahrtPosten` nomme chaque poste par
        sa destination — « Kraftstoff — T6-BAU » — parce qu un total de
        carburant sans ses destinations ne se discute pas : on ne sait pas
        quel chantier coute cher.
        Et `summe` porte l etat : un total ou une destination reste inconnue
        sort en « ca. » avec le nom du chantier fautif, jamais en nombre net. */}
    {(()=>{
      const posten2=[];const wege=[];
      (week.blocks||[]).forEach((b,bi)=>{if(!b)return;
        for(let d=0;d<7;d++){
          const D=(b.days&&b.days[d])||{};
          if(!(clean(D.uhrzeit)||clean(D.kunde)||clean(D.anr)))continue;
          const tk=tagesKosten(b,d,dayDate(week.monday,d));if(!tk)continue;
          // LA DESTINATION INCLUT LE JOUR — dans une vue HEBDOMADAIRE, trois
          // journees vers le meme chantier produisaient trois lignes portant
          // le meme nom et des montants differents. Le lecteur ne pouvait pas
          // les distinguer : meme defaut que les deux puces « Unterkunft »
          // jumelles de ce matin, et meme correctif — ce qui differencie deux
          // lignes doit etre DANS la ligne.
          const ziel=`${clean(b.titles&&b.titles[d])||clean(D.kunde)||`#${bi+1}`} · ${tt(DAYS_S[d])}`;
          const kp=(tk.kosten.posten||[]).find(x=>x&&x.name===KOSTEN_LABEL[KOSTEN_ART.KRAFTSTOFF]);
          if(kp&&kp.betrag!=null)posten2.push(fahrtPosten({ziel},kp));
          for(const w of (tk.strecken||[]))wege.push(w);
        }});
      if(!posten2.length&&!wege.length)return null;
      const ges=summe(posten2);
      const km=streckenSumme(wege);
      return(<div className="geld-banner no-print reihe">
        <b>{tt("Fahrten")}</b>
        {km.betrag!=null&&<span className="fns" style={{color:C.slate}}>
          {`${km.betrag.toFixed(1)} km`}</span>}
        {ges.betrag!=null&&<span className="wchip"
          title={ges.posten.map(p=>`${p.name}: ${p.betrag==null?tt("unbekannt"):p.betrag.toFixed(2)}`)
            .join(String.fromCharCode(10))}>
          {kostenText(ges,{tt,einheit:"EUR",dezimalen:2,gruende:false})}</span>}
        {!posten2.length&&<span className="fns" style={{color:"#B0893C"}}>
          {tt("keine Fahrtkosten berechenbar")}</span>}
      </div>);
    })()}
    {/* ============================================================
        E9 · U9.1 BRANCHEE — CE QUI S'OPTIMISE, ET CE QUI SE REPARE D'ABORD.

        L'unite existait depuis E9, benchee, et rien ne l'appelait. Branchee,
        elle dit aujourd'hui « 0 sur 7 » — et c'est LA BONNE REPONSE, pas un
        echec. `bewertbarkeit` exige un cout `vergleichbar` (U0.3) : tant que
        le Fahrzeuganteil et le Kraftstoff manquent, comparer deux Schichten
        reviendrait a faire gagner celle dont on sait le MOINS. Un optimiseur
        qui proposerait quand meme serait exactement le defaut que toute cette
        campagne poursuit.

        CE BANDEAU N'EST DONC PAS UN COMPTEUR, C'EST UNE LISTE DE COURSES.
        `reparaturenListe` regroupe par cause et compte : « 7 x Kein
        Kostenmodell fuer diese Funktion » se repare en une fois, dans un
        ecran qui existe deja (Kostenmodell). « 7 Schichten non evaluables »
        ne se repare pas — c'est du constat.

        Il s'affiche MEME quand tout va bien, pour la meme raison que le
        bareme : un optimiseur muet et un optimiseur qui n'a rien trouve
        s'ecrivent autrement.
        ============================================================ */}
    {(()=>{
      const schichten=[];
      (week.blocks||[]).forEach((b,bi)=>{if(!b)return;
        for(let d=0;d<7;d++){
          const D=(b.days&&b.days[d])||{};
          if(!(clean(D.uhrzeit)||clean(D.kunde)||clean(D.anr)))continue;
          const tk=tagesKosten(b,d,dayDate(week.monday,d));
          if(!tk)continue;
          schichten.push({ref:`${clean(b.titles&&b.titles[d])||clean(D.kunde)||`#${bi+1}`} · ${tt(DAYS_S[d])}`,
            kosten:tk.kosten,bi,d,dd:dayDate(week.monday,d),addr:b.addr,team:tk.team});
        }});
      if(!schichten.length)return null;
      const o=optimierbareSchichten(schichten);
      const rep=reparaturenListe(o.nichtBewertbar);
      // U9.2/U9.3 · LES PROPOSITIONS.
      // On ne cherche QUE sur les Schichten evaluables : proposer une economie
      // calculee sur un total troue serait annoncer un gain imaginaire, et
      // c'est exactement ce que `bewertbarkeit` existe pour empecher. Le
      // filtre n'est donc pas une optimisation de calcul, c'est la regle.
      //
      // LE LEVIER : remplacer quelqu'un par un candidat MOINS CHER qui porte
      // le meme Schein et passe la porte. On ne touche jamais aux interdits —
      // `befundFor` a deja applique `darfEingeplantWerden` et le filtre par
      // titre, donc tout candidat propose ici est deja autorise.
      const vorschlaege=[];
      for(const sch of o.bewertbar){
        const bl=week.blocks[sch.bi];if(!bl)continue;
        const zielFn=offeneFunktion(sch.bi,sch.d);
        const frei=befundFor(sch.bi,sch.d,sch.addr).kandidaten||[];
        if(!frei.length)continue;
        const[vonB,bisB]=splitUhrzeit(((bl.days&&bl.days[sch.d])||{}).uhrzeit);
        const std=(vonB&&bisB)?netMinutes(vonB,bisB)/60:0;
        if(!std)continue;
        for(const p of (bl.pers||[])){
          const pd=p.perDay[sch.d];const m=personDerZelle(data.stammdaten,pd).ma;if(!m)continue;
          if(zielFn&&clean(pd.funktion)!==zielFn)continue;
          const satzAlt=rateFor(data.stammdaten,m.id,pd.funktion)||0;
          if(!satzAlt)continue;
          for(const n2 of frei.slice(0,VU_KANDIDATEN)){
            const mn=maByName(data.stammdaten,n2);if(!mn)continue;
            const satzNeu=rateFor(data.stammdaten,mn.id,pd.funktion)||0;
            if(!satzNeu)continue;
            const gewinn=Math.round((satzAlt-satzNeu)*std*100)/100;
            if(gewinn<=0)continue;
            // LA PROPOSITION PORTE SES ACTIONS. Sans elles, « accepter »
            // n'aurait rien a appliquer — et `optimierungAnnehmen` rendrait un
            // `ok:true` sur une liste vide, soit le compte-rendu juste sur le
            // monde inchange, deja rencontre a la reprise de simulation.
            const pi=(bl.pers||[]).indexOf(p);
            const akt=[aktion({art:AKTION_ART.ZUWEISEN,bi:sch.bi,pi,tag:sch.d,
              wert:mn.name,vorher:clean(pd.gemeldet)})].filter(Boolean);
            vorschlaege.push(optimierungVorschlag({
              titel:`${sch.ref}: ${m.name} → ${mn.name}`,
              aktionen:akt,ersparnis:gewinn,
              // Le gain hérite de l'etat du total dont il vient : `bewertbar`
              // garantit `darfRanken`, donc BERECHNET est exact ici.
              ersparnisLage:LAGE.BERECHNET,
              // Un remplacement demande UNE confirmation a l'arrivant, et
              // derange DEUX personnes : celle qui perd la journee et celle
              // qui la prend. U9.3 les compte, il ne les cache pas.
              bestaetigungenNeu:1,
              entfernte:[m.name],hinzugefuegte:[mn.name]}));
          }
        }
      }
      const opt=optimierungenEinzeln(vorschlaege.sort((a,b)=>(b.gewinn||0)-(a.gewinn||0)));
      return(<div className="geld-banner no-print reihe">
        <b>{tt("Optimierbar")}</b>
        <span className="fns" style={{color:o.bewertbar.length?C.green:C.slate}}>
          {o.bewertbar.length} / {o.gesamt}</span>
        {/* DEUX PUCES « Unterkunft » COTE A COTE, mesure a l'ecran : le meme
            poste manque pour DEUX raisons differentes (pas de logement
            attribue / pas de contrat). `reparaturenListe` groupe bien par
            `nom|motif` — c'est l'AFFICHAGE qui n'en montrait que le nom, et
            deux puces jumelles se lisent comme un bug de comptage.
            Quand un nom revient, il porte donc son motif : c'est ce qui
            distingue deux reparations differentes, et c'est justement ce que
            ce bandeau existe pour dire. */}
        {(()=>{const compte={};rep.forEach(r=>{compte[r.name]=(compte[r.name]||0)+1;});
          return rep.map((r,i)=>(<span key={i} className="wchip" title={tt(r.grund)}>
            {`${r.anzahl}× ${tt(r.name)}${compte[r.name]>1?" — "+tt(r.grund):""}`}</span>));})()}
        {!rep.length&&o.bewertbar.length===o.gesamt&&
          <span className="fns" style={{color:C.green}}>{tt("nichts zu reparieren")}</span>}
        {opt.anzahl>0&&<span style={{flexBasis:"100%",height:0}}/>}
        {opt.vorschlaege.slice(0,4).map((v,i)=>(
          <span key={"o"+i} className={"wchip "+(v.mager?"amber":"green")}
            title={optimierungText(v,tt)}>
            {`💡 ${v.titel}`}
            {/* U9.3 · ACCEPTER NE MODIFIE RIEN — CA CHARGE LA SIMULATION.
                `optimierungAnnehmen` le dit lui-meme : ses actions « repartent
                vers U6.2, qui les rejouera UNE PAR UNE par le chemin normal —
                droits, controles, impacts, Verlauf, notifications ». Un
                optimiseur qui ecrirait directement contournerait toutes ces
                portes, et la decision cesserait d'etre humaine.
                Le planificateur voit donc la proposition ARMEE dans le bac a
                sable, avec son compte-rendu de reprise, et decide. */}
            {!nurLesen&&<button className="linkbtn" style={{marginLeft:6}}
              onClick={()=>{const r=optimierungAnnehmen(v,{wer:drole||"dispo",am:isoDay(new Date())});
                if(!r.ok){toast(tt("Vorschlag nicht übernehmbar"),"warn");return;}
                setSim(simulationAnlegen({aktionen:r.aktionen,
                  angelegtAm:isoDay(new Date()),
                  gueltigBis:isoDay(new Date(Date.now()+7*86400000)),wer:drole||""}));
                toast(tt("In die Simulation geladen — prüfen und übernehmen."),"ok");}}>
              {tt("Übernehmen")}</button>}
            {!nurLesen&&<button className="linkbtn" style={{marginLeft:4}}
              onClick={async()=>{
                // U9.3 : UN REFUS EXIGE SON MOTIF. La fonction le refuse sans,
                // et c'est la meme regle que le refus de planification —
                // « un refus exige son motif », decision du 09.08.
                //
                // PAR LA BOITE DE LA MAISON, jamais `prompt()`. Le banc n°124
                // l'a rattrape sur-le-champ : une fenetre systeme n'est ni
                // traduite, ni stylee, ni testable, et sur mobile elle bloque
                // l'application. `frage()` porte deja un champ obligatoire —
                // c'est le meme geste, avec le refus integre.
                const a=await frage({titel:tt("Warum abgelehnt?"),gefahr:false,
                  eingabe:{label:tt("Motiv"),pflicht:true},okLabel:tt("Ablehnen")});
                if(!a.ok)return;
                const r=optimierungAblehnen(v,{wer:drole||"dispo",am:isoDay(new Date()),grund:a.text||""});
                if(!r.ok){toast(tt("Ohne Motiv wird nichts abgelehnt"),"warn");return;}
                logEreignis({domaene:"einsatzsteuerung",aktion:"optimierung_abgelehnt",
                  ref:week.tag,details:r.abgelehnt});
                toast(tt("Abgelehnt — mit Motiv festgehalten"),"ok");}}>
              {tt("Ablehnen")}</button>}
          </span>))}
        {opt.mager>0&&<span className="fns" style={{color:"#B0893C"}}
          title={tt("Weniger als 5 EUR pro gestörter Person")}>
          {`${opt.mager}× ${tt("mager")}`}</span>}
        {o.bewertbar.length>0&&!opt.anzahl&&<span className="fns" style={{color:C.slate}}>
          {tt("kein günstigerer Vorschlag gefunden")}</span>}
      </div>);
    })()}
    {/* ============================================================
        E3 · U3.1-U3.3 BRANCHEES — LE COMPTEUR DEVIENT UN CAS DATE.

        L'app comptait DEJA les gens planifies loin de chez eux sans logement :
        une pastille rouge dans l'en-tete du Kasten, un nombre, rien d'autre.
        Regle juste et muette — la forme de defaut la plus frequente de cette
        campagne. Un nombre ne porte ni echeance, ni destinataire, ni suite.

        Ce que E3 ajoute par-dessus le meme declencheur :
          · un SCHLUESSEL stable (art|baustelle|datum), donc deux jours de la
            meme Baustelle ne se confondent pas et ne se comptent pas deux fois ;
          · une ECHEANCE calculee sur la date de la SCHICHT, jamais sur
            aujourd'hui — U3.3, et la lecon du n154 ;
          · une FERMETURE qui suit LE FAIT : `faelleAbgleichen` relit les
            Belegungen ; un cas se ferme quand quelqu'un est loge, pas quand
            quelqu'un a clique.

        CE QUI N'EST PAS AFFICHE, ET POURQUOI. `aufgabenVorschlaege` rend aussi
        une ESCALADE (« ouvert depuis N jours »). Elle demande une memoire du
        premier jour de vue, qui n'est pas persistee ici : sans elle, `seitTag`
        vaut aujourd'hui et l'escalade afficherait 0 a chaque rechargement.
        Un 0 faux est pire qu'un champ absent — G2. L'echeance, elle, se
        deduit de la date de la Schicht et ne demande aucune memoire : elle
        est donc vraie, et c'est elle qu'on montre.
        ============================================================ */}
    {(()=>{
      let faelle=[];const aktiv=new Set();const unklar=new Set();
      (week.blocks||[]).forEach((b,bi)=>{if(!b)return;
        for(let d=0;d<7;d++){
          const D=(b.days&&b.days[d])||{};
          if(!(clean(D.uhrzeit)||clean(D.kunde)||clean(D.anr)))continue;
          const dd2=dayDate(week.monday,d);
          const sk=`${week.tag}_${bi}_${d}`;aktiv.add(sk);
          // MEME DECLENCHEUR que la pastille de l'en-tete (ligne ~3044) : on ne
          // reinvente pas la regle « loin + pas loge », on la reutilise. Deux
          // detecteurs auraient fini par ne plus compter pareil, et l'ecran
          // aurait affiche un nombre a cote d'une liste qui le contredit.
          const ohne=[];
          (b.pers||[]).forEach(p=>{const pd=p.perDay[d];
            const m=personDerZelle(data.stammdaten,pd).ma;if(!m)return;
            const st=hausStufeVon(m.name,maUnterkunftAm(unterkuenfte,m.id,dd2),b.addr,clean(b.titles&&b.titles[d]));
            // 02.09.2026, agents — Q23, tranché par Wilfrid (« bug franc :
            // réparer comme la recommandation de la page des 59 »).
            // `maHausStatus` rend CINQ verdicts ; ce bloc n'en connaissait que
            // deux. `andere_baustelle` (le fait créé par le n°149 : il a un
            // lit, mais pas pour CE chantier) ne tombait ni dans `ohne` ni
            // dans `unklar` — il disparaissait du compteur, et la bannière
            // écrivait « Unterkunft-Fälle 0 » sur le MÊME écran où la cellule
            // passait en ambre. A4 : « la bannière voit tous ses cas ».
            // Il n'a pas de lit POUR CE JOUR-LÀ : c'est un cas, pas un doute.
            // 03.09.2026 (17 h) — R13 · A4 : LE TRI NE SE RECOPIE PLUS. Les
            // deux branches ci-dessous répétaient l'énumération de
            // `maHausStatus` ; c'est cette recopie qui avait laissé tomber
            // `andere_baustelle` le 02.09. Elles appellent maintenant
            // `hausStufeSeau` (en tête de fichier), et un banc confronte cette
            // fonction à la LISTE des cinq verdicts que le module sait rendre :
            // un sixième verdict fera rougir le banc au lieu de disparaître.
            if(hausStufeSeau(st)==="fall")ohne.push(m.id);
            // « pruefung » = `maBedarfStufe` a rendu "pruefen" : il MANQUE une
            // adresse (celle du salarie ou celle de la Baustelle), donc on ne
            // sait pas si cette personne a besoin d'un lit. Ce n'est PAS un cas
            // — inventer un Fall sur une inconnue serait le defaut inverse.
            // Mais ca ne peut pas non plus disparaitre de l'ecran : sans ca,
            // « 0 Fall » se lirait « tout le monde est loge », alors que la
            // phrase vraie est « je ne sais pas pour quatre personnes ». G2.
            else if(hausStufeSeau(st)==="unklar")unklar.add(m.id);});
          if(!ohne.length)continue;
          faelle=fallEinordnen(faelle,{art:FALL_ART.UNTERKUNFT,
            baustelle:clean(b.titles&&b.titles[d])||clean(D.kunde)||`#${bi+1}`,
            datum:dd2,ref:{schichtKey:sk},betroffene:ohne,
            zielBereich:"unterkunft"}).faelle;
        }});
      if(!faelle.length&&!unklar.size)return null;
      // U3.1 · DEUX CAS QUI SE DISPUTENT UNE CLE.
      // La cle est `art|baustelle|datum`. Si deux blocs portent le MEME titre
      // le meme jour — un copier-coller, un chantier renomme a moitie — leurs
      // cas se confondent : le second disparait dans le premier, avec ses
      // personnes. `schluesselKonflikt` ne corrige rien, il NOMME la collision.
      // La corriger d'office choisirait un libelle a la place de quelqu'un.
      const konflikte=schluesselKonflikt(faelle);
      // ON RECOLLE LE FIL AU CAS. Les reponses vivent a part, mais elles
      // appartiennent au cas : les afficher separement obligerait le lecteur
      // a faire le rapprochement lui-meme, et il ne le ferait pas.
      faelle=faelle.map(f=>({...f,
        antwort:(faelleFaeden[f.schluessel]&&faelleFaeden[f.schluessel].antwort)||[]}));
      const ab=faelleAbgleichen(faelle,{unterkuenfte,aktiveSchichten:aktiv});
      const{vorschlaege}=aufgabenVorschlaege(ab.faelle,{heute:isoDay(new Date())});
      if(!vorschlaege.length&&!unklar.size)return null;
      const spaet=vorschlaege.filter(v=>v.ueberfaellig).length;
      const nom=(id)=>{const m=(data.stammdaten.mitarbeiter||[]).find(x=>x.id===id);return m?m.name:id;};
      return(<div className="geld-banner no-print reihe">
        <b>{tt("Unterkunft-Fälle")}</b>
        <span className="fns" style={{color:C.slate}}>{vorschlaege.length}</span>
        {spaet>0&&<span className="wchip red">{`${spaet}× ${tt("überfällig")}`}</span>}
        {vorschlaege.slice(0,6).map(v=>{const f=ab.faelle.find(x=>x.schluessel===v.fallSchluessel)||{};
          const la=letzteAntwort(f);
          return(<span key={v.vorschlagKey}
            className={"wchip"+(beantwortetAberOffen(f)?" amber":(v.ueberfaellig?" red":""))}
            title={[`${(v.betroffene||[]).map(nom).join(", ")} — ${tt("Frist")}: ${v.frist}`,
              ...((f.antwort||[]).map(a=>`${a.am} ${a.wer}${a.bereich?` (${a.bereich})`:""}: ${a.text}`))]
              .join(String.fromCharCode(10))}>
            {`${f.baustelle||""} · ${f.datum||""} (${(v.betroffene||[]).length})`}
            {/* U3.4 · REPONDRE N EST PAS FERMER. `fallBeantworten` laisse le
                statut intact : c'est U3.2 qui ferme, sur un FAIT. D'ou la
                couleur ambre quand quelqu'un a repondu ET que le probleme est
                toujours la — le cas qui, sans ca, aurait l'air traite. */}
            {la?<em style={{fontStyle:"normal",marginLeft:4}}
              title={`${la.am} ${la.wer}: ${la.text}`}>💬{(f.antwort||[]).length}</em>:null}
            {!nurLesen&&<button className="linkbtn" style={{marginLeft:4}}
              onClick={async()=>{
                const a=await frage({titel:tt("Antwort zum Fall"),gefahr:false,
                  text:`${f.baustelle||""} · ${f.datum||""}`,
                  eingabe:{label:tt("Antwort"),pflicht:true,mehrzeilig:true},
                  okLabel:tt("Antworten")});
                if(!a.ok)return;
                const r=await faelleRepository.antworten(f,
                  {bereich:f.zielBereich||"",wer:drole||"dispo",text:a.text||"",
                   am:isoDay(new Date())},drole||"dispo");
                toast(r.ok?tt("Antwort festgehalten — der Fall bleibt offen")
                  :tt("Ohne Text wird nichts festgehalten"),r.ok?"ok":"warn");}}>
              {tt("Antworten")}</button>}
          </span>);})}
        {konflikte.map((k,i)=>(<span key={"kk"+i} className="wchip red"
          title={`${tt("Gleicher Schlüssel, zwei Bezeichnungen")}: ${k.labels.join(" / ")}`}>
          {tt("Schlüssel-Konflikt")}</span>))}
        {unklar.size>0&&<span className="wchip amber"
          title={`${[...unklar].map(nom).join(", ")} — ${tt("Startadresse oder Baustellen-Adresse fehlt")}`}>
          {`${unklar.size}× ${tt("nicht beurteilbar")}`}</span>}
      </div>);
    })()}
    {/* ============================================================
        E8 · U8.1-U8.2 BRANCHEES — PREVU CONTRE REEL, ET LE MOT « MESURE ».

        `achsenAbweichung` compare une prevision a une mesure et refuse de
        conclure quand l'une des deux manque : `keine_messung`, `keine_prognose`,
        `beides_unbekannt` — trois motifs distincts, parce qu'ils ne se
        reparent pas pareil. Le pourcentage n'existe pas sur une prevision
        nulle : diviser par zero donnerait « +infini % », qu'un ecran
        afficherait sans sourciller.

        MESURE DU JOUR : `state:ist` est VIDE en production. Personne n'a
        encore pointe d'heures reelles. Le bandeau annonce donc « 0 / 4
        gemessen » — et c'est la seule phrase vraie. Le silence aurait laissé
        croire que le plan tombe juste ; il ne tombe ni juste ni faux, il n'est
        pas encore confronte.

        `systematischeFehler` ne parle qu'a partir de 5 echantillons concordants
        a 70 % et au-dela de 5 % d'ecart (U8.2). En dessous, il dit POURQUOI il
        se tait — `zu_wenige_proben` — au lieu de rendre une liste vide qu'on
        lirait « aucun biais ».
        ============================================================ */}
    {(()=>{
      const zeilen=E.map(e=>{
        const r=ist&&ist[e.id];
        const istMin=(r&&r.von&&r.bis)?netMinutes(r.von,r.bis):null;
        return{ref:{baustelle:clean(e.baustelle)||clean(e.kunde)||"—"},
          achsen:{[ACHSE.STUNDEN]:achsenAbweichung(e.net||null,istMin)}};
      });
      if(!zeilen.length)return null;
      const gemessen=zeilen.filter(z=>z.achsen[ACHSE.STUNDEN].vergleichbar).length;
      // U8.2 · ON PASSE PAR LA PORTE GARDEE, PAS PAR LA BRUTE.
      // `systematischeFehler` calcule ce qu'on lui demande, y compris un
      // constat PAR PERSONNE si la cle de regroupement se trouve etre un nom.
      // Aujourd'hui mon `ref` ne porte que `baustelle`, donc la garde ne se
      // declenche pas — et c'est exactement pourquoi il faut l'appeler
      // maintenant : le jour ou quelqu'un ajoutera `name` au `ref` (« montre-
      // moi le biais par personne », demande parfaitement naturelle), l'appel
      // brut produirait ce jugement SANS que rien ne le signale.
      //
      // « Un constat par personne est une evaluation d'etres humains : elle
      // doit etre expressement demandee. » La garde ne l'interdit pas — elle
      // exige qu'on l'assume.
      const garde=systematikOhnePersonenurteil(zeilen,{achse:ACHSE.STUNDEN});
      const echte=(garde.befunde||[]).filter(b=>b.systematisch);
      return(<div className="geld-banner no-print reihe">
        <b>{`${tt("Plan")} / ${tt("Ist")}`}</b>
        <span className="fns" style={{color:gemessen?C.slate:"#B0893C"}}>
          {`${gemessen} / ${zeilen.length} ${tt("gemessen")}`}</span>
        {!gemessen&&<span className="wchip amber" title={tt("Ohne Ist-Zeiten kann keine Abweichung berechnet werden")}>
          {tt("keine Ist-Zeiten erfasst")}</span>}
        {/* J'AVAIS REECRIT CETTE PHRASE A LA MAIN. `systematikText` (U8.2) la
            produit deja, avec l'axe, le sens, le POURCENTAGE et le nombre de
            mesures. Ma version disait « systematisch zu knapp geplant » sans
            dire de combien : le planificateur voyait un verdict sans son
            ampleur, et ne pouvait pas juger s'il valait une correction.
            Deux formulations pour un meme fait auraient fini par diverger —
            G1, et je venais de l'enfreindre moi-meme. */}
        {echte.map(b=>(<span key={b.gruppe} className="wchip red"
          title={`${b.n} ${tt("Proben")} · ${tt("Median")} ${b.medianProzent}%`}>
          {systematikText({...b,achse:ACHSE.STUNDEN},tt)}</span>))}
        {/* U8.1 · LE BILAN SUR LES CINQ AXES, ET CE QU'IL IGNORE.
            Mon bandeau ne parlait que des heures. `prognoseGegenRealitaet`
            passe les CINQ — Stunden, Kilometer, Kraftstoff, Anwesenheit,
            Kosten — et NOMME ceux qu'il ne peut pas comparer, avec le motif
            de chacun. « Un bilan qui ne dit pas ce qu'il ignore laisse croire
            qu'il a tout vu », et c'est le reproche exact qu'on ferait a un
            ecran qui titre « Plan / Ist » en ne montrant qu'une colonne. */}
        {(()=>{const std=E.reduce((a,e)=>a+(e.net||0),0)/60;
          const istStd=E.reduce((a,e)=>{const r=ist&&ist[e.id];
            return a+((r&&r.von&&r.bis)?netMinutes(r.von,r.bis):0);},0)/60;
          const bil=prognoseGegenRealitaet({ref:{baustelle:week.tag},
            plan:{[ACHSE.STUNDEN]:Math.round(std*10)/10},
            ist:{[ACHSE.STUNDEN]:istStd?Math.round(istStd*10)/10:null}});
          return<span className="wchip" title={bil.fehlend.map(f=>
            `${tt(f.name)}: ${abweichungGrundText(f.grund,tt)}`).join(String.fromCharCode(10))}>
            {`${bil.vergleichbareAchsen} / ${ACHSEN_REIHENFOLGE.length} ${tt("Achsen")}`}</span>;})()}
        {garde.abgelehnt&&<span className="wchip amber" title={tt(garde.hinweis)}>
          {tt("Personen-Befund nicht angefordert")}</span>}
        {garde.ueberPersonen&&<span className="wchip red" title={tt(garde.hinweis)}>
          {tt("Bewertung von Personen")}</span>}
        {gemessen>0&&!echte.length&&!garde.abgelehnt&&<span className="fns" style={{color:C.slate}}>
          {tt("kein systematischer Fehler erkennbar")}</span>}
        {/* U8.3 · LE FACTEUR DE CORRECTION — mesure, borne, et DATE.
            Il ne se declenche que sur un biais SYSTEMATIQUE (U8.2) : corriger
            une prevision sur trois mesures concordantes par hasard reviendrait
            a inscrire le bruit dans le plan.
            `korrekturText` dit combien de mesures le fondent et depuis quand.
            Un facteur sans son echantillon est un chiffre qu'on ne peut ni
            contester ni refaire — et il s'appliquerait pourtant a de vraies
            journees de travail. */}
        {echte.map(b=>{const k=korrekturFaktor(b,{am:isoDay(new Date())});
          // U8.3 · ET CE QUE LE FACTEUR CHANGE EN HEURES REELLES.
          // « ×1.052 » ne dit rien a personne. Les memes heures corrigees, si :
          // c'est le nombre qu'on inscrira au devis, et celui qu'on defendra.
          // `korrigiertePrognose` porte les deux — le brut ET le corrige — parce
          // qu'un chiffre corrige sans son origine ne se verifie plus.
          const std=Math.round(E.reduce((a,e)=>a+(e.net||0),0)/60*10)/10;
          const kp=korrigiertePrognose(std,k);
          return(<span key={"k"+b.gruppe} className="wchip amber"
            title={`${korrekturText(k,tt)}${kp.aktiv?` · ${kp.roh} h → ${kp.korrigiert} h`:""}`}>
            {kp.aktiv?`✎ ${kp.roh} h → ${kp.korrigiert} h`:`✎ ×${k.faktor}`}</span>);})}
      </div>);
    })()}
    {/* E6 · LE BANDEAU DE SIMULATION. Il porte la MARQUE, le compte des
        actions, et le compte-rendu de reprise AVANT qu'on reprenne — pour
        qu'on sache ce qui ne passera pas avant de cliquer, pas apres. */}
    {!nurLesen&&(()=>{
      if(!sim){
        return(<div className="geld-banner no-print reihe">
          <b>{tt("Simulation")}</b>
          <span className="fns" style={{color:C.slate}}>{tt("aus — Änderungen wirken sofort")}</span>
          <button className="linkbtn" onClick={()=>setSim(simulationAnlegen({
            angelegtAm:isoDay(new Date()),
            gueltigBis:isoDay(new Date(Date.now()+7*86400000)),wer:drole||""}))}>
            {tt("Simulation starten")}</button>
        </div>);
      }
      const m=simulationMarkieren(sim,{heute:isoDay(new Date())});
      // `nurLesefaehigkeiten` ECARTE tout ce qui n'est pas `lesen`/`tuer` :
      // meme si on passait `melde` ici par distraction, il n'arriverait pas
      // de l'autre cote. C'est la garde structurelle de U6.3, pas un rappel.
      const plan=uebernahmePlan(sim,nurLesefaehigkeiten({
        lesen:(bi,pi,tag)=>{const z=week.blocks[bi]?.pers[pi]?.perDay[tag]||{};return z.gemeldet||"";},
        tuer:(ma,tag)=>tuer(ma,dayDate(week.monday,tag)),
      }));
      return(<div className="geld-banner no-print reihe" style={{border:`2px dashed ${m.abgelaufen?C.red:"#B0893C"}`}}>
        <b style={{color:m.abgelaufen?C.red:"#B0893C"}}>🧪 {tt(m.marke)}</b>
        <span className="fns" style={{color:C.slate}}>{tt(m.hinweis)}</span>
        <span className="wchip">{`${sim.aktionen.length}× ${tt("Änderung")}`}</span>
        <span className="fns" style={{color:C.slate}}>{uebernahmeBericht(plan,tt)}</span>
        {plan.veraltet.map((v,i)=>(<span key={"v"+i} className="wchip amber"
          title={`${tt("gesehen")}: ${v.gesehen||"—"} · ${tt("jetzt")}: ${v.jetzt||"—"}`}>
          {tt("inzwischen geändert")}</span>))}
        {plan.gesperrt.map((v,i)=>(<span key={"g"+i} className="wchip red"
          title={sperrText(v.gruende||[],tt,dateLabel)}>{tt("nicht mehr möglich")}</span>))}
        <span className="grow"/>
        <button className="linkbtn" disabled={!plan.anwendbar.length||m.abgelaufen}
          onClick={()=>{
            // ON REPREND EN SORTANT DU MODE D'ABORD : sinon `setP` re-empilerait
            // chaque action dans la simulation qu'on est en train de vider, et
            // rien ne serait jamais applique. Le defaut aurait ete silencieux —
            // l'ecran aurait affiche « 3/3 uebernommen » sans qu'une cellule bouge.
            const anwendbar=plan.anwendbar.map(v=>v.aktion);
            const bericht=uebernahmeBericht(plan,tt);
            simAus.current=true;           // synchrone : c'est ce qui compte
            setSim(null);                  // asynchrone : pour le prochain rendu
            // U6.4 · UNE SEULE NOTIFICATION PAR PERSONNE.
            // `setP` deduplique par CELLULE (`week:bi:d:nom`) : quelqu'un
            // repris sur trois jours recevait TROIS messages, a la seconde,
            // pour une seule decision. On ne lui apprend rien de plus au
            // troisieme — on lui apprend juste a ne plus les lire.
            //
            // On pre-remplit donc le registre de `setP` avec les cles que la
            // reprise va toucher : il les croit deja envoyees et se tait. Puis
            // on envoie UN message par personne, listant ses changements
            // TRIES PAR JOUR (`benachrichtigungenBuendeln`).
            //
            // Detourner le registre plutot que d'ajouter un drapeau a `setP` :
            // le registre EXISTE pour ca — empecher un doublon — et on lui
            // demande exactement son metier, a une autre echelle.
            const buendel=benachrichtigungenBuendeln(plan);
            anwendbar.forEach(a=>{if(a.art!==AKTION_ART.ZUWEISEN)return;
              const mm=maByName(data.stammdaten,clean(a.wert));
              if(mm)zuweisNotifiziert.current.add(`${week.tag}:${a.bi}:${a.tag}:${mm.id}`);});
            try{
            anwendbar.forEach(a=>{
              const f=a.art===AKTION_ART.FUNKTION?"funktion":"gemeldet";
              setP(a.bi,a.pi,a.tag,f,a.art===AKTION_ART.ENTFERNEN?"":a.wert);});
            }finally{simAus.current=false;}
            // LE MESSAGE GROUPE, apres coup : on ne previent que de ce qui est
            // REELLEMENT passe. Prevenir de ce qu'on s'apprete a faire ferait
            // partir un message pour une action qu'un verrou peut encore
            // refuser — et personne ne reviendrait le dementir.
            for(const bd of buendel){
              const mm=maByName(data.stammdaten,clean(bd.wer));if(!mm)continue;
              const bau=(week.blocks[bd.aenderungen[0]&&bd.aenderungen[0].zelle
                ?+String(bd.aenderungen[0].zelle).split(":")[0]:0]||{}).titles;
              melde({...schichtZuweisungNotif(mm.id,(bau&&bau.find(Boolean))||"—",
                {wi,weekTag:week.tag}),
                text:`${benachrichtigungText(bd,tt)} — ${tt("bitte bestätigen.")}`});
            }
            toast(bericht,plan.anwendbar.length===plan.gesamt?"ok":"warn");}}>
          {tt("Übernehmen")}</button>
        <button className="linkbtn" onClick={()=>setSim(null)}>{tt("Verwerfen")}</button>
      </div>);
    })()}
    <WochenboardGrid week={week} wi={wi} conf={conf} bestVon={(bi,d,pi)=>best.farbeVonId(`${week.tag}_${bi}_${d}_${pi}`)} search={search} filters={filters} maxH={openBi!=null?mosaicH:null} qualis={qualis} arbzg={arbzg} onOpen={openKasten} onAddDay={nurLesen?null:addForDay} onDelSchicht={nurLesen?null:delSchicht}/>
    {/* Wortlaut 25.07 (28) : la miniature demande d'abord, supprime ensuite. */}
    {loeschFrage&&<Bestaetigen
      titel={tt("Diese Schicht wirklich löschen?")}
      text={loeschFrage.text} details={loeschFrage.details}
      okLabel={tt("OK, Schicht löschen")}
      onAbbrechen={()=>setLoeschFrage(null)}
      onOk={()=>{const f=loeschFrage;setLoeschFrage(null);delSchichtAusfuehren(f.bi,f.d);
        toast(`🗑 ${tt("Schicht gelöscht")} — ${f.titel}`);}}/>}
    <div className="print-title">{tt("Einsatzplan ·")} {weekLabel(week)} {tt("· Josan-Bahnbetrieb")}</div>
    {/* n°152 : deux personnes du même nom donnaient DEUX options identiques —
        le planificateur ne pouvait pas designer laquelle, et la cellule retombait
        toujours sur la premiere. Un nom unique reste exactement ce qu'il etait. */}
    <datalist id="k2-manames">{namensListe(data.stammdaten).map(e=><option key={e.maId} value={e.wert}/>)}</datalist>
    <datalist id="k2-matnames">{matCatalog.map(n=><option key={n} value={n}/>)}</datalist>
    <datalist id="k2-kunden">{kundenStamm.map(n=><option key={n} value={n}/>)}</datalist>
    {openBi!=null&&<div className="wm-resize no-print" onMouseDown={startResize} onTouchStart={startResize} title={tt("Ziehen, um die Grösse anzupassen")}><span className="wm-resize-grip"/></div>}
    {openBi!=null&&week.blocks[openBi]&&<div className="k2-detail" id="k2-detail">{renderKasten(week.blocks[openBi],openBi)}</div>}
    {postfachBi!=null&&week.blocks[postfachBi]&&<BaustellenPostfach embedded data={data} lnState={lnState||{}} rechnreg={rechnreg}
      toast={toast} drole={drole} updateWeek={updateWeek} setLnState={setLnState} baustelleKey={`${week.tag}|${postfachBi}`} onClose={()=>setPostfachBi(null)}/>}
    {!week.blocks.length&&<Empty>{tt("Noch keine Baustelle — oben „+ Baustelle\".")}</Empty>}
  </div>);
}

// ---------- BILANZ (9 Blöcke) ----------
function Bilanz({week,sd,drole}){
  // 03.09 : le repli d'un profil absent de la table était `BILANZ_SECS.master`
  // — les neuf blocs, dont l'argent du 04. Le découpage se demande maintenant
  // à roles.js, qui ne donne RIEN à un nom que la matrice ignore (Q06/Q41).
  const showSec=(id)=>bilanzAbschnitte(drole).includes(id);
  // Wochenbilanz-Konvention: Name = "Abgerechnet als" (leer = wie gemeldet) · Ausnahme Doppelschicht = "Gemeldet als"
  // n°190 : la Wochenbilanz est un rapport de PLANIFICATION, pas une paie.
  // Elle annoncait « 0 Schichten · 0:00 · 0 Mitarbeiter » sur une semaine
  // portant 22:30 h — tout en listant, deux sections plus bas, les 5 memes
  // Schichten « ohne LN ». Le Wortlaut du 04.08 ne l autorise a exclure que
  // storniert/geloescht.
  const S=useMemo(()=>computeWeek(week,(e)=>e.ab||e.gm,{basis:"geplant"}),[week]);
  // n°116 : STORNIERT = STORNIERT PARTOUT. Les listes lisaient les données
  // BRUTES : un Schicht storniert restait visible et CONTREDISAIT le compteur
  // (qui, lui, l'excluait déjà). Ici, listes et compteurs voient la même chose.
  const E=useMemo(()=>weekEinsaetze(week).filter(geplanteSchicht),[week]);
  const EB=useMemo(()=>E.map(e=>({...e,name:e.ab||e.gm})),[E]);
  // Les jours : un Schicht STORNIERT sort des listes (n°55 : l'Ausfall reste
  // dû — il doit son LN et sa Rechnung, il reste donc listé).
  const BD=useMemo(()=>blockDays(week).filter(x=>clean(x.status)!=="Storniert"),[week]);
  const maxFn=Math.max(1,...Object.values(S.perFn).map(x=>x.net));
  return(<div>
    {showSec("01")&&<Sec n="01" t="WOCHENÜBERSICHT"><div className="kpis big">
      <Kpi l="Baustellen-Tage" v={S.bstTage}/><Kpi l="Schichten" v={S.schichten}/>
      <Kpi l="Netto-Stunden" v={fmtH(S.net)} c={C.prim}/><Kpi l="Mitarbeiter" v={S.maCount}/>
      <Kpi l="Erfolgreich" v={S.status["Erfolgreich"]||0} c={C.green}/><Kpi l="Kritisch" v={S.kritisch} c={S.kritisch?C.red:C.slate}/>
      <Kpi l="ohne LN" v={S.oLN} c={S.oLN?C.amber:C.slate}/><Kpi l="Doppel (Gemeldet)" v={S.doppel.length} c={S.doppel.length?C.amber:C.slate}/></div></Sec>}
    {showSec("02")&&<Sec n="02" t="STUNDEN PRO FUNKTION">{Object.entries(S.perFn).sort((a,b)=>b[1].net-a[1].net).map(([fn,v])=>(
      <div key={fn} className="bar"><span className="bl">{fn}{isSakraFn(fn)&&" ⭐"}</span>
        <div className="bt"><div className="bf" style={{width:`${v.net/maxFn*100}%`,background:C.prim}}/></div>
        <span className="bv">{fmtH(v.net)} · {v.count}{tt("×")}</span></div>))}
      {!Object.keys(S.perFn).length&&<Empty>{tt("Keine Einsätze.")}</Empty>}</Sec>}
    {showSec("03")&&<Sec n="03" t="MITARBEITER DER WOCHE (ABGERECHNET ALS)"
      sub={'Name = Spalte "Abgerechnet als" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle (09) läuft über "Gemeldet als".'}>
      {/* 04.09 (ronde responsive) : quatre colonnes de LECTURE — le brief de la
          maison veut la carte plutot que le defilement lateral sous 620 px.
          `.tbl-karten` + `data-lbl` : une carte par Mitarbeiter, l'en-tete de
          colonne devient l'etiquette. Un seul DOM, la table reste la table. */}
      <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
      <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Funktionen")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th></tr></thead>
      <tbody>{Object.entries(S.perMA).sort((a,b)=>b[1].net-a[1].net).map(([n,v])=>(
        <tr key={n}><td className="b" data-lbl={tt("Mitarbeiter")}>{n}</td><td className="fns" data-lbl={tt("Funktionen")}>{[...v.fns].join(", ")}</td>
        <td className="r" data-lbl={tt("Einsätze")}>{v.count}</td><td className="r pet" data-lbl={tt("Netto h")}>{fmtH(v.net)}</td></tr>))}</tbody></table></div></Sec>}
    {showSec("04")&&<FuelSec week={week} sd={sd}/>}
    {showSec("05")&&<Sec n="05" t="ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)"><ByDay items={EB} render={(e,i)=>(
      <div key={i} className="drow"><span className="b w150">{e.name}</span><span className="tagfn">{e.funktion}</span>
        <span className="grow fns">{e.baustelle}</span><span className="mono">{e.uhrzeit}</span><span className="pet mono">{fmtH(e.net)}</span></div>)}/></Sec>}
    {/* n°116 : le matériel d'un jour STORNIERT ou AUSFALL n'est plus « im
        Einsatz » — la sortie est annulée (le Material-Bereich le réclame). */}
    {showSec("06")&&(()=>{const matAktiv=week.blocks.flatMap(b=>b.mat.filter(m=>{
      const D=b.days&&b.days[m.tag??0];return !keinMaterialAusgang(D&&D.status);}));
      return<Sec n="06" t="MATERIAL IM EINSATZ">{matAktiv.length?<ByDay items={matAktiv} render={(m,i)=>(
      <div key={i} className="drow"><span className="b w150">{m.name}</span><span className="mono">{tt("Mg.")} {m.menge||"–"}{m.einheit?" "+m.einheit:""}</span>
        <span className="grow fns">{m.standort}</span><span>{m.status}</span></div>)}/>
      :<Empty>{tt("Kein Material erfasst.")}</Empty>}</Sec>;})()}
    {showSec("07")&&<Sec n="07" t="OHNE LEISTUNGSNACHWEIS (LN)"><Missing items={BD.filter(x=>!x.ln)}/></Sec>}
    {showSec("08")&&<Sec n="08" t="OHNE RECHNUNGSFREIGABE (RE)"><Missing items={BD.filter(x=>!x.re)}/></Sec>}
    {showSec("09")&&<Sec n="09" t="DOPPELSCHICHTEN (GEMELDET ALS)">{S.doppel.length?S.doppel.map((d,i)=>(
      <div key={i} className="drow warn"><span className="b w150">{d.name}</span><span>{tt(DAYS[d.tag])}</span>
        <span className="grow fns">{d.list.map(x=>x.baustelle).join(" + ")}</span><span className="mono">{d.list.length} {tt("Einsätze")}</span></div>))
      :<Empty>{tt("Keine Doppelschichten.")}</Empty>}</Sec>}</div>);
}
function ByDay({items,render}){return<>{DAYS.map((day,d)=>{const list=items.filter(x=>x.tag===d);if(!list.length)return null;
  return<div key={d} className="dayblk"><div className="dayname">{day}</div>{list.map(render)}</div>;})}
  {!items.length&&<Empty>{tt("Nichts erfasst.")}</Empty>}</>;}
function Missing({items}){return items.length?<ByDay items={items} render={(x,i)=>(
  <div key={i} className="drow"><span className="b w150">{x.name}</span><span className="grow fns">{x.kunde}</span><span className="mono">{x.uhrzeit}</span></div>)}/>
  :<div className="okrow">{I.check}<span>{tt("Alles vollständig.")}</span></div>;}

// ---------- Kraftstoff: automatische Distanz ----------
function FuelSec({week,sd,drole,setStammdaten,anfragen}){
  const E=useMemo(()=>weekEinsaetze(week),[week]);
  const autos=useMemo(()=>E.filter(e=>e.auto&&e.wirk.fuel),[E]);
  // Wortlaut 17.07 (a) : die Tabelle ist DYNAMISCH — jede GENEHMIGTE Anfrage
  // (mit Umwegen, Start- & Endpunkt) überschreibt ihre Schicht-Zeile oder
  // fügt eine hinzu; Besondere Fahrten (ohne Schicht) = zweiter Volet unten.
  const zeilen=useMemo(()=>wocheDynamisch({autos,anfragen,weekTag:week.tag}),[autos,anfragen,week.tag]);
  const besondere=useMemo(()=>besondereFahrten(anfragen,week.monday),[anfragen,week.monday]);
  // Wortlaut 17.07 (b) : Verbrauch von Auto UND Bus einstellbar.
  const vbFuer=(a)=>a&&a.fahrzeugTyp==="bus"?(+sd.verbrauchBus||12):(+sd.verbrauch||8);
  const[man,setMan]=useState({});
  const[manStart,setManStart]=useState({});
  const[akm,setAkm]=useState({});
  const[run,setRun]=useState(false);
  const[fail,setFail]=useState(0);
  const busy=useRef(false);
  // n°322 : `startVon` (l. 2535) posait déjà la question par `maByName` ;
  // celui-ci, même concept, comparait à l'octet — la tournée partait de nulle
  // part pour un nom divergent.
  const startOf=(n)=>maByName(sd,n)?.start||"";
  // 03.09 : le repli `|| e.baustelle` envoyait le NOM du chantier au géocodeur.
  const endOf=(e)=>clean(week.blocks[e.block]?.addr)||baustellenAdresse(sd.baustellenAdr,e.baustelle);
  // Start effectif = surcharge libre de la ligne, sinon adresse du Stammdaten
  const effStart=(k,n)=>{const m=manStart[k];return (m!=null&&m!=="")?m:startOf(n);};
  const recalcRow=async(k,n,e)=>{const s=effStart(k,n),z=endOf(e);if(!s||!z){setAkm(a=>({...a,[k]:null}));return;}const km=await distanceKm(s,z);setAkm(a=>({...a,[k]:km}));};
  const calc=async(force)=>{
    if(busy.current||!autos.length)return;busy.current=true;setRun(true);
    if(force)setAkm({});
    let f=0;
    for(let i=0;i<autos.length;i++){const e=autos[i];const k=i+"_"+e.name;
      const s=effStart(k,e.name),z=endOf(e);
      if(!s||!z){f++;continue;}
      const km=await distanceKm(s,z);
      if(km==null)f++;
      setAkm(a=>({...a,[k]:km}));}
    setFail(f);setRun(false);busy.current=false;};
  useEffect(()=>{setMan({});setManStart({});setAkm({});setFail(0);
    if(autos.length)calc(false);
  },[week.tag]);
  const effKm=(k)=>{const m=man[k];if(m!=null&&m!=="")return +m;const a=akm[k];return a!=null?Math.round(a*2*10)/10:null;};
  // km einer Zeile : Anfrage genehmigt → ihre km (inkl. Umwege, H+R) — sonst v1.
  const kmVon=(z,i)=>z.anfrage?(z.anfrage.kmBerechnet!=null?+z.anfrage.kmBerechnet:null):(z.einsatz?effKm(i+"_"+z.einsatz.name):null);
  const tot=zeilen.reduce((s,z,i)=>{const km=kmVon(z,i);
    if(km==null){
      // Anfrage genehmigt SANS kmBerechnet (soumise hors-ligne) : son BETRAG
      // freigegeben compte quand même dans la somme (audit 23.07).
      const c0=z.anfrage&&z.anfrage.betragFreigegeben!=null?+z.anfrage.betragFreigegeben:null;
      return c0!=null?{...s,c:s.c+c0}:s;}
    const l=km*vbFuer(z.anfrage)/100;
    const c=z.anfrage&&z.anfrage.betragFreigegeben!=null?+z.anfrage.betragFreigegeben:l*sd.preis;
    return{km:s.km+km,l:s.l+l,c:s.c+c};},{km:0,l:0,c:0});
  const canParam=setStammdaten&&["master","chefin","kraftstoff"].includes(drole||"");
  return(<Sec n="04" t="AUTO · KRAFTSTOFF"
    sub={`Angezeigte km = HIN- & RÜCKFAHRT (Straßenroute OpenStreetMap × 2) · Liter = km × ${sd.verbrauch} l/100 (Bus ${+sd.verbrauchBus||12} l/100) · Kosten = Liter × ${euro(sd.preis)} · Start je Zeile frei änderbar (nur hier — Stammdaten bleibt unberührt) · km manuell überschreibbar (Eingabe = Hin+Rück) · GENEHMIGTE ANFRAGEN überschreiben ihre Zeile: km inkl. Umwege, echter Start & Ziel, Kosten = freigegebener Betrag`}
    actions={autos.length>0&&<button className="linkbtn" onClick={()=>calc(true)}>{run?tt("Berechne …"):tt("↻ km neu berechnen")}</button>}>
    {canParam&&<div className="fuel-params no-print">
      <label className="lbl">{tt("Verbrauch l/100 km")}<input className="inp" type="number" step="0.1" value={sd.verbrauch}
        onChange={e=>setStammdaten({...sd,verbrauch:+e.target.value||8})}/></label>
      <label className="lbl">{tt("Verbrauch Bus l/100 km")}<input className="inp" type="number" step="0.1" value={sd.verbrauchBus??12}
        onChange={e=>setStammdaten({...sd,verbrauchBus:+e.target.value||12})}/></label>
      <label className="lbl">{tt("Kraftstoffpreis €/l")}<input className="inp" type="number" step="0.01" value={sd.preis}
        onChange={e=>setStammdaten({...sd,preis:+e.target.value||2})}/></label>
    </div>}
    {zeilen.length?<><div className="table-scroll"><table className="tbl">
      <thead><tr><th>{tt("Tag")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Start")}</th><th>{tt("Ziel")}</th><th className="r">{tt("km H+R")}</th><th className="r">{tt("Liter")}</th><th className="r">{tt("Kosten")}</th></tr></thead>
      <tbody>{zeilen.map((z,i)=>{const e=z.einsatz,a=z.anfrage;const k=e?i+"_"+e.name:"a_"+(a?a.id:i);
        const km=kmVon(z,i);
        const l=km!=null?km*vbFuer(a)/100:null;
        const kosten=a&&a.betragFreigegeben!=null?+a.betragFreigegeben:(l!=null?l*sd.preis:null);
        const tagIdx=e?e.tag:schichtTag(a&&a.schichtId);
        return(<tr key={k}><td>{tagIdx!=null?tt(DAYS_S[tagIdx]):"—"}</td>
          <td className="b">{e?e.name:(a&&a.name)||"—"}{a&&a.fahrzeugTyp==="bus"&&<span className="wchip amber" style={{marginLeft:6}}>{tt("🚐 Bus")}</span>}</td>
          <td className="fns">{a?<>{a.startAdresse}{(a.umwege||[]).length>0&&<span className="wchip amber" style={{marginLeft:6}} title={(a.umwege||[]).map(u=>`${u.adresse} — ${u.grund}`).join(" · ")}>+{a.umwege.length} {tt("Umweg(e)")}</span>}</>
            /* 04.09.2026, règle (3) : ce style en ligne CASSAIT `.inp` — fs-xs au
               lieu de fs-lg, 5/7 de padding au lieu de 11/12, pour une ADRESSE. */
            :<input className="inp cell w-text" aria-label={tt("Startadresse")} value={manStart[k]??""} placeholder={startOf(e.name)||tt("Startadresse")} onChange={ev=>{setManStart({...manStart,[k]:ev.target.value});setAkm(x=>({...x,[k]:null}));}} onBlur={()=>recalcRow(k,e.name,e)}/>}</td>
          <td className="fns">{a?a.zielAdresse:endOf(e)}</td>
          <td className="r">{a?<span className="kmwrap"><b>{km!=null?String(km).replace(".",","):"–"}</b><i className="kmauto">⛽ {tt("aus Anfrage")}</i></span>
            :<span className="kmwrap">
            <input className="km" type="number" value={man[k]??(akm[k]!=null?Math.round(akm[k]*2*10)/10:"")} placeholder={run&&akm[k]==null?"…":"km"}
              onChange={ev=>setMan({...man,[k]:ev.target.value})}/>
            {man[k]==null&&akm[k]!=null&&<i className="kmauto">{tt("auto ↔")}</i>}</span>}</td>
          <td className="r">{l!=null?l.toFixed(1):"–"}</td>
          <td className="r pet">{kosten!=null?euro(kosten):"–"}</td></tr>);})}
      <tr className="totrow2"><td colSpan="4" className="b">{tt("Summe (Hin & Rück)")}</td>
        <td className="r b">{tot.km?tot.km.toFixed(1):"–"}</td>
        <td className="r b">{tot.km?tot.l.toFixed(1):"–"}</td>
        <td className="r pet">{tot.km?euro(tot.c):"–"}</td></tr></tbody></table></div>
      {fail>0&&!run&&<div className="hint" style={{marginTop:10}}>{fail} {tt("Strecke(n) nicht automatisch ermittelbar — Baustellen-Adresse prüfen oder km manuell eintragen (Automatik benötigt Internet).")}</div>}
      </>
      :<Empty>{tt("Kein Auto-Einsatz.")}</Empty>}
    {/* Wortlaut 17.07 (a) : Volet BESONDERE FAHRTEN — genehmigte Anfragen ohne Schicht dieser Woche. */}
    {besondere.length>0&&(()=>{const bkm=besondere.reduce((s,a)=>s+(+a.kmBerechnet||0),0);
      const beur=besondere.reduce((s,a)=>s+Math.round((+a.betragFreigegeben||0)*100),0)/100;
      return(<div style={{marginTop:14}}>
      <div className="lbl">⭐ {tt("BESONDERE FAHRTEN (OHNE SCHICHT) — FREIGEGEBEN")}</div>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Besonderheit")}</th><th>{tt("Route")}</th><th className="r">km</th><th className="r">{tt("Kosten")}</th></tr></thead>
        <tbody>{besondere.map(a=>(<tr key={a.id}>
          <td className="b">{a.name}{a.fahrzeugTyp==="bus"&&<span className="wchip amber" style={{marginLeft:6}}>{tt("🚐 Bus")}</span>}</td>
          <td className="fns">{a.besonderheitGrund}</td>
          <td className="fns">{a.startAdresse} → {a.zielAdresse}{(a.umwege||[]).length>0&&` (+${a.umwege.length} ${tt("Umweg(e)")})`}{a.hinRueck&&" ↩"}</td>
          <td className="r">{a.kmBerechnet!=null?String(a.kmBerechnet).replace(".",","):"–"}</td>
          <td className="r pet">{a.betragFreigegeben!=null?euro(a.betragFreigegeben):"–"}</td></tr>))}
        <tr className="totrow2"><td colSpan="3" className="b">{tt("Summe Besondere Fahrten")}</td>
          <td className="r b">{bkm?bkm.toFixed(1):"–"}</td>
          <td className="r pet">{euro(beur)}</td></tr></tbody></table></div>
      </div>);})()}</Sec>);
}

// ---------- « Plan der Woche (lesen) » : Wortlaut 17.07 (c) — UNIQUEMENT le
// récapitulatif des Mitarbeiter mit Auto (module kraftstoff/MitAutoRecap),
// plus le plan complet ici. L'ancien WeekMini (plan entier) est supprimé.

// ---------- MONAT & STATISTIK (mit Quartal-Modus) ----------
function MonatView({data,ist,drole,toast,goto}){
  const sd=data.stammdaten;
  const all=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt),[data]);
  // n°188 — meme motif qu au Lohn-Monat : la barre des mois se construit sur
  // ce qui est PLANIFIE, le calcul reste sur ce qui COMPTE.
  const monatsQuelle=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&geplanteSchicht(e)),[data]);
  // ------------------------------------------------------------
  //  02.09.2026 — LE MOIS DANS LEQUEL ON VIT DOIT S'OUVRIR (décision de
  //  Wilfrid, K-1417). Il a vu la barre sauter d'août à décembre et l'a dit ;
  //  puis il a posé lui-même la bonne hypothèse : « je ne sais pas si c est
  //  parcequ il ya que des datens pour ces mois la..si c est le cas c est que
  //  c est normal ». Reproduit dans son navigateur, sa session : août → ›
  //  décembre → › janvier. C'est vrai, et c'est la vérité des données —
  //  septembre, octobre et novembre 2026 ne portent aucune Schicht planifiée.
  //
  //  Ce qui restait faux : le mois COURANT était donc inatteignable tant qu'il
  //  était vide. On ne pouvait pas ouvrir le mois où l'on est, ni y lire le
  //  zéro qui est la réponse juste. Il entre donc TOUJOURS dans la barre. Les
  //  mois vides du PASSÉ, eux, restent absents : la barre dit ce qui a eu
  //  lieu, plus le mois d'aujourd'hui.
  //
  //  L'atterrissage ne bouge pas — on arrive là où l'on arrivait hier : le
  //  mois courant s'il porte des données, sinon le premier mois qui en porte.
  //  Sinon l'écran s'ouvrirait sur un mois vide et l'on croirait tout perdu.
  // ------------------------------------------------------------
  const monateMitDaten=useMemo(()=>[...new Set(monatsQuelle.map(e=>monthKey(e.date)))].sort(),[monatsQuelle]);
  const monatJetzt=monthKey(new Date());
  const months=useMemo(()=>monateMitDaten.includes(monatJetzt)?monateMitDaten:[...monateMitDaten,monatJetzt].sort(),[monateMitDaten,monatJetzt]);
  const[mk,setMk]=useState(()=>monateMitDaten.includes(monatJetzt)?monatJetzt:(monateMitDaten[0]||monatJetzt));
  const[mode,setMode]=useState("monat");
  useEffect(()=>{if(months.length&&!months.includes(mk))setMk(months[0]);},[months.join("|")]);
  const list=mode==="quartal"?all:all.filter(e=>monthKey(e.date)===mk);
  const agg=useMemo(()=>{
    const perMA={},perFn={},perB={},status={};let net=0,eur=0,kritisch=0,autoN=0;
    const dk={};
    list.forEach(e=>{net+=e.net;if(e.kritisch)kritisch++;if(e.auto)autoN++;
      const v=lohnVoll(sd,e,e.date,ist&&ist[e.id]).total;eur+=v;
      // n°321 : « Aktive Mitarbeiter » se compte par PERSONNE. Un homme écrit
      // de deux façons faisait deux lignes et deux têtes dans le KPI.
      const nK=namensSchluessel(e.name);
      const A=perMA[nK]=perMA[nK]||{count:0,net:0,eur:0};A.count++;A.net+=e.net;A.eur+=v;
      if(e.funktion){const F=perFn[e.funktion]=perFn[e.funktion]||{count:0,net:0,eur:0};F.count++;F.net+=e.net;F.eur+=v;}
      const B=perB[e.baustelle]=perB[e.baustelle]||{count:0,net:0};B.count++;B.net+=e.net;
      if(e.status)status[e.status]=(status[e.status]||0)+1;
      if(e.gm){const k=e.gm+"|"+isoDay(e.date);(dk[k]=dk[k]||0),dk[k]++;}});
    const doppel=Object.values(dk).filter(n=>n>1).length;
    return{perMA,perFn,perB,status,net,eur,kritisch,autoN,doppel,count:list.length,
      maN:Object.keys(perMA).length};},[list,sd]);
  const mi=months.indexOf(mk);
  const maxFn=Math.max(1,...Object.values(agg.perFn).map(x=>x.net));
  return(<div>
    <div className="plan-toolbar">
      <div className="seg2">
        <button className={mode==="monat"?"on":""} onClick={()=>setMode("monat")}>{tt("Monat")}</button>
        <button className={mode==="quartal"?"on":""} onClick={()=>setMode("quartal")}>{tt("Gesamt")}</button></div>
      {mode==="monat"?<div className="mp">
        <button onClick={()=>setMk(months[Math.max(0,mi-1)])} disabled={mi<=0}>‹</button>
        <span className="mp-l">{monthLabel(mk)}</span>
        <button onClick={()=>setMk(months[Math.min(months.length-1,mi+1)])} disabled={mi>=months.length-1}>›</button></div>
      :<div className="mp"><span className="mp-l">{tt("Gesamt — alle geladenen Wochen")}</span></div>}
    </div>
    <div className="kpis big">
      <Kpi l="Einsätze" v={agg.count} c={C.prim}/>
      <Kpi l="Netto-Stunden" v={fmtH(agg.net)} c={C.prim}/>
      <Kpi l="Lohnsumme (brutto, geschätzt)" v={euro(agg.eur)} c={C.primDeep} ic={I.wallet}/>
      <Kpi l="Aktive Mitarbeiter" v={agg.maN}/>
      <Kpi l="Erfolgreich" v={agg.status["Erfolgreich"]||0} c={C.green}/>
      <Kpi l="Kritisch" v={agg.kritisch} c={agg.kritisch?C.red:C.slate}/>
      <Kpi l="Auto-Einsätze" v={agg.autoN}/>
      <Kpi l="Doppel (Gemeldet)" v={agg.doppel} c={agg.doppel?C.amber:C.slate}/>
    </div>
    <div className="cock-cols">
      <Sec n="MA" t={`MITARBEITER (${agg.maN}) — STUNDEN & VERDIENST`}>
        <div className="table-scroll"><table className="tbl">
          <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th><th className="r">{tt("Verdienst €")}</th></tr></thead>
          <tbody>{Object.entries(agg.perMA).sort((a,b)=>b[1].net-a[1].net).map(([n,v])=>(
            <tr key={n}><td className="b">{n}</td><td className="r">{v.count}</td>
              <td className="r pet">{fmtH(v.net)}</td><td className="r b">{euro(v.eur)}</td></tr>))}</tbody></table></div>
        <div className="hint" style={{marginTop:8}}>{tt("Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten). Brutto-Schätzung ohne Zuschläge/Abzüge.")}</div>
      </Sec>
      <div>
        <Sec n="FN" t="FUNKTIONEN">{Object.entries(agg.perFn).sort((a,b)=>b[1].net-a[1].net).map(([fn,v])=>(
          <div key={fn} className="bar"><span className="bl">{fn}{isSakraFn(fn)&&" ⭐"}</span>
            <div className="bt"><div className="bf" style={{width:`${v.net/maxFn*100}%`,background:C.prim}}/></div>
            <span className="bv">{fmtH(v.net)} · {euro(v.eur)}</span></div>))}
          {!Object.keys(agg.perFn).length&&<Empty>{tt("Keine Daten.")}</Empty>}</Sec>
        <Sec n="BST" t="TOP BAUSTELLEN">{Object.entries(agg.perB).sort((a,b)=>b[1].net-a[1].net).slice(0,8).map(([b,v])=>(
          <div key={b} className="drow"><span className="grow b">{b}</span>
            <span className="mono">{v.count} {tt("Einsätze")}</span><span className="pet mono">{fmtH(v.net)}</span></div>))}
          {!Object.keys(agg.perB).length&&<Empty>{tt("Keine Daten.")}</Empty>}</Sec>
        <Sec n="ST" t="STATUS">{Object.entries(agg.status).map(([s,n])=>(
          <span key={s} className={"st-big "+(s==="Erfolgreich"?"g":s==="Problem"?"a":s==="Ausfallschicht"?"r":"n")}>{tt(s)}: <b>{n}</b></span>))}
          {!Object.keys(agg.status).length&&<Empty>{tt("Keine Status gesetzt.")}</Empty>}</Sec>
      </div>
    </div>
    {/* ============================================================
        05.09.2026, S79 — L'ÉTAT DU MOIS, ET LA PORTE POUR LE ROUVRIR.

        MESURÉ À L'ÉCRAN (S79, 04.09) : « le rôle Teamleiter n'a AUCUNE entrée
        de menu portant Lohn-Monat/Monatsabschluss », alors que `abschluss` est
        un domaine RÉGLABLE (SCHREIB_BEREICHE, §14.2) que la Geschäftsführung
        peut lui donner. Le droit d'écrire était dynamique, la visibilité de
        l'écran statique : la porte n'existait pour personne hors des trois
        profils du standard, et le scénario S79 — Jörg rouvre 09/2026 — était
        injouable. Le banc de la matrice le déclarait pourtant déjà ainsi
        (`TUER.abschluss = ["monat"]`) : la déclaration était fausse.

        POURQUOI ICI. `monat` est dans STATS_BASE — les quatorze profils l'ont.
        L'écran ne montre RIEN de plus à qui n'a pas le droit : le panneau ne
        rend ses boutons que sous `rechteDienst.darf("abschluss", …)`, et
        l'état d'un mois (offen / geschlossen, qui a fermé) est déjà un fait de
        bureau — « la réouverture est un fait de bureau », S79.

        `nurZustand` : la CLÔTURE ne se prend pas ici. Elle photographie le
        salaire, et le salaire se calcule au Lohn-Monat ; on n'offre pas un
        bouton qui figerait une photo vide. État, photo déjà prise, et la porte
        de réouverture avec son motif obligatoire — rien de plus.
        Onglet « Gesamt » : aucun mois n'est affiché, donc aucun mois à clore.
        ============================================================ */}
    {mode==="monat"&&<MonatsAbschluss monat={mk} monatLabel={monthLabel(mk)} pruefung={null}
      lohnRes={null} drole={drole} toast={toast} goto={goto} nurZustand
      schreibRechte={(sd&&sd.schreibrechte)||null}/>}
  </div>);
}

// ---------- QUARTAL-ÜBERSICHT (MA × Wochen) ----------
function QuartalView({data,openWeek,anlegen}){
  const[q,setQ]=useState("");
  // n°62 (04.08) : « pourkoi l ubersicht s arrete au kw40? … tout doit etre
  // unbegrenz » — après la dernière semaine existante, l'Übersicht OFFRE les
  // semaines futures en continu : un clic crée la semaine et l'ouvre.
  // « weitere Wochen » étend encore — sans fin, sans jamais tout charger.
  const[zukunftN,setZukunftN]=useState(12);
  // Cahier §2 (Bloc 5.1) : « La planification ne doit plus être limitée à un
  // Quartal … théoriquement jusqu'à 100 ans … Les anciennes planifications
  // doivent être AUTOMATIQUEMENT ARCHIVÉES et rester consultables sans perte. »
  // Rien ne s'efface jamais ; les semaines de plus de 8 semaines passent
  // d'elles-mêmes à l'ARCHIV — un clic les rouvre, données complètes.
  const[mitArchiv,setMitArchiv]=useState(false);
  const archivGrenze=useMemo(()=>{const d=new Date();d.setDate(d.getDate()-8*7);return d.getTime();},[]);
  const grid=useMemo(()=>{
    // n°190 : c'est la vue d'ensemble de la CHARGE — qui travaille, quelle
    // semaine. Sur `wirk.zaehlt` elle ne montrait que les Schichten deja
    // confirmees : un Mitarbeiter sans aucune confirmee disparaissait de la
    // liste entiere (les noms se deduisent de `E`), et l ecran annoncait
    // « 1 MA » pour un plan qui en portait trois.
    const alle=data.weeks.map((w,i)=>({w,i,E:weekEinsaetze(w).filter(geplanteSchicht)}));
    const istArchiv=(x)=>{const m=revDate(x.w.monday);return !!m&&m.getTime()<archivGrenze;};
    const archiv=alle.filter(istArchiv);
    const weeks=mitArchiv?alle:alle.filter(x=>!istArchiv(x));
    const names=[...new Set(weeks.flatMap(x=>x.E.map(e=>e.name)))].sort();
    // n°320 — la vue trimestrielle par Mitarbeiter : mêmes deux sources.
    const rows=names.map(name=>({name,cells:weeks.map(({E})=>{const m=E.filter(e=>gleicherName(e.name,name));
      return{count:m.length,net:m.reduce((s,e)=>s+e.net,0)};})}));
    const totals=weeks.map(({E})=>({schichten:E.length}));
    // Les mondays futurs proposés : après la DERNIÈRE semaine existante (ou
    // le lundi courant), en sautant celles qui existent déjà.
    const vorhanden=new Set(data.weeks.map(w=>w.tag));
    const letzter=data.weeks.length?revDate(data.weeks[data.weeks.length-1].monday):null;
    // n°412 (K-0263) : l'ancre etait la DERNIERE semaine existante, quelle
    // qu'elle soit — un tag egare en 2078 et l'Übersicht ne proposait plus que
    // 2078, sans un clic. L'ancre suit la derniere semaine si elle est proche
    // (52 semaines), sinon le lundi courant (src/lib/dates.js, zukunftAnker).
    const basis=zukunftAnker(letzter,today0());
    const zukunft=[];
    for(let k=1;zukunft.length<zukunftN&&k<zukunftN+120;k++){
      const m=new Date(basis.getTime()+k*7*86400000);
      const tag=weekTagFor(m);
      if(!vorhanden.has(tag))zukunft.push({monday:m,tag});
    }
    return{weeks,rows,totals,archivAnzahl:archiv.length,zukunft};},[data,mitArchiv,archivGrenze,zukunftN]);
  const rows=grid.rows.filter(r=>r.name.toLowerCase().includes(q.toLowerCase()));
  return(<div>
    <div className="plan-toolbar"><input className="inp search" placeholder={tt("Mitarbeiter suchen …")} value={q} onChange={e=>setQ(e.target.value)}/>
      <div className="conf-pill">{tt("Übersicht ·")} {rows.length} {tt("MA ·")} {grid.weeks.length} {tt("Wochen")}</div>
      {grid.archivAnzahl>0&&<button className={"btn-ghost sm"+(mitArchiv?" on":"")} onClick={()=>setMitArchiv(v=>!v)}
        title={tt("Wochen älter als 8 Wochen — automatisch archiviert, vollständig konsultierbar, nichts geht verloren")}>
        🗄 {tt("Archiv")} ({grid.archivAnzahl})</button>}</div>
    <div className="matrix-scroll"><table className="matrix"><thead><tr><th className="stick">{tt("Mitarbeiter")}</th>
      {grid.weeks.map((x,i)=><th key={i} className="kwcol" onClick={()=>openWeek(x.i)}>
        KW{revDate(x.w.monday)?isoWeek(revDate(x.w.monday)):"?"}<small>{x.w.tag}</small></th>)}
      {/* n°62 : le futur en continu — cliquer crée la semaine et l'ouvre. */}
      {anlegen&&grid.zukunft.map(z=><th key={"z"+z.tag} className="kwcol" style={{opacity:.55}}
        title={tt("Woche anlegen & öffnen")} onClick={()=>anlegen(isoDay(z.monday))}>
        {tt("＋ KW")}{isoWeek(z.monday)}<small>{z.tag}</small></th>)}
      {anlegen&&<th className="kwcol" style={{opacity:.7}} title={tt("Noch mehr zukünftige Wochen anzeigen — unbegrenzt")}
        onClick={()=>setZukunftN(n=>n+12)}>… +12</th>}
      <th className="sumcol">{tt("Σ h")}</th></tr></thead>
    <tbody>{rows.map(row=>{const tot=row.cells.reduce((s,c)=>s+c.net,0);
      return<tr key={row.name}><td className="stick b">{row.name}</td>
        {row.cells.map((c,i)=><td key={i} className={`mcell ${c.count?"has":""}`} style={c.count?{background:heat(c.net)}:{}}>
          {c.count?<><b>{c.count}</b><span>{fmtH(c.net)}</span></>:""}</td>)}
        {anlegen&&grid.zukunft.map(z=><td key={"z"+z.tag} className="mcell"/>)}
        {anlegen&&<td className="mcell"/>}
        <td className="sumcol">{fmtH(tot)}</td></tr>;})}
      <tr className="totrow"><td className="stick">{tt("Σ Schichten")}</td>
        {grid.totals.map((t,i)=><td key={i} className="mcell tot">{t.schichten||""}</td>)}
        {anlegen&&grid.zukunft.map(z=><td key={"z"+z.tag} className="mcell tot"/>)}
        {anlegen&&<td className="mcell tot"/>}
        <td className="sumcol"/></tr></tbody></table></div>
    {!rows.length&&<Empty>{grid.rows.length?tt("Keine Treffer."):tt("Noch keine Einsätze.")}</Empty>}</div>);
}
function heat(net){const h=net/60;const a=0.10+Math.min(0.45,h/70*0.45);return`rgba(185,154,86,${a.toFixed(2)})`;}

// ---------- WHATSAPP (Neutext: Überblick · Treffpunkt · AP · Sakra · Team) ----------
function WhatsAppExport({data,week,wi,hinweise,conf,setConf,waState,setWaState,toast,msgs,setMsgs,drole}){
  const darfConf=["master","chefin","einsatzleiter"].includes(drole||"");
  const[selName,setSelName]=useState("");
  // n°323 : le pendant DISPO de la clé `state:conf`. `names` vient du plan,
  // donc déjà `clean` — rien ne change aujourd'hui ; mais la clé cesse d'avoir
  // deux fabricants, et c'est l'entrée que le salarié relit l. 9016.
  const toggleConf=async(name)=>{const key=wKey(week.tag,name);
    if(conf[key]){const n={...conf};delete n[key];
      await bestaetigungRepository.zuruecknehmen(week.tag,name); // P2 : le tri-état repart à « offen »
      setConf(n);toast(`Bestätigung von ${name} zurückgenommen`);}
    else{setConf({...conf,[key]:new Date().toISOString()+"|whatsapp"});toast(`${name}: als bestätigt markiert (WhatsApp) ✓`);}};
  const eins=useMemo(()=>weekEinsaetze(week).filter(e=>e.wirk.zaehlt),[week]);
  const names=[...new Set(eins.map(e=>e.name))].sort();
  // n°322 : le TÉLÉPHONE se perdait sur une espace — le lien WhatsApp partait
  // vide et le plan de la semaine n'atteignait jamais l'homme.
  const telOf=(n)=>maByName(data.stammdaten,n)?.tel||"";
  const copy=async(msg)=>{try{await navigator.clipboard.writeText(msg);}catch{
    const ta=document.createElement("textarea");ta.value=msg;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast(tt("Kopiert"));};
  const allText=planNachrichtenAlle(week,eins,wi,hinweise,data.stammdaten);
  const sendAll=async()=>{
    if(!names.length)return;
    // Un envoi ne se reprend pas : la boîte NOMME les destinataires.
    if(!await frage({titel:tt("Einsatzplan an alle Eingeplanten senden?"),gefahr:false,
      text:`${names.length} ${tt("eingeplante Mitarbeiter erhalten eine App-Mitteilung.")}`,
      details:names.join(", "),okLabel:tt("Senden")}))return;
    const now=new Date().toISOString();const add=[];
    names.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
      add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"allgemein",
        text:planNachricht(n,week,eins,wi,hinweise,data.stammdaten),ts:now,rd:true,rm:false});});
    setMsgs([...(msgs||[]),...add]);
    toast(`Plan an ${add.length} Mitarbeiter gesendet (In-App-Mitteilung)`);};
  const unbest=names.filter(n=>!conf[wKey(week.tag,n)]);
  const nachfass=async()=>{if(!unbest.length)return;
    if(!await frage({titel:tt("Unbestätigte erinnern?"),gefahr:false,
      text:`${unbest.length} ${tt("Mitarbeiter erhalten eine Erinnerung per App-Mitteilung.")}`,
      details:unbest.join(", "),okLabel:tt("Erinnern")}))return;
    const now=new Date().toISOString();const add=[];
    unbest.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
      add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"allgemein",
        text:"⏰ "+ttFor(m.sprache||"de","Wochenplan bestätigen")+" · "+week.tag,ts:now,rd:true,rm:false});});
    setMsgs([...(msgs||[]),...add]);toast(`Erinnerung an ${add.length} MA gesendet`);};
  const cur=names.includes(selName)?selName:(names[0]||"");
  const curMsg=cur?planNachricht(cur,week,eins,wi,hinweise,data.stammdaten):"";
  const curTel=telOf(cur);const curKey=wKey(week.tag,cur); // n°345 : le fabricant unique
  const curSent=!!waState[curKey];const curOk=!!conf[curKey];
  // n°270 : le compteur de l ecran doit dire le MEME nombre que l apercu du
  // message qu il affiche a cote — sinon la meme page annonce « 2 Einsatze »
  // au-dessus d un texte qui en annonce 1 et un Ausfall.
  const curCount=eins.filter(e=>e.name===cur&&findetStatt(e)).length;
  // ============================================================
  //  04.09.2026 — S03, 16:43 : « la maison retire la confirmation des quatre
  //  Einsätze du jeudi, ET DE CEUX-LÀ SEULEMENT ».
  //
  //  CE QUI MANQUAIT. Le seul retrait du dépôt était
  //  `bestaetigungRepository.zuruecknehmen(tag,name)` — par HOMME et par
  //  SEMAINE ENTIÈRE — appelé d'un seul endroit, la case de cette vue
  //  (`toggleConf`). Après un changement d'heure sur UN jour, l'Einsatzleitung
  //  n'avait que ce geste-là : elle effaçait la semaine, motifs d'Ablehnung
  //  compris, pour rouvrir un jeudi. Aucun écran ne retirait la confirmation
  //  d'UN SEUL JOUR.
  //
  //  LA PORTE EXISTAIT DÉJÀ : `antwort({schichtKey,status:"offen"})` écrit
  //  l'entrée du jour et sa ligne de Verlauf (`schicht_offen`, vorher→nachher,
  //  grund). Il ne manquait que le bouton — et les trois gardes de la maison :
  //  le rôle (`darfSchreiben("bestaetigung", …)`, surcharge comprise), le mois
  //  clos (`abschlussRepository.istGeschlossen`) et le motif obligatoire.
  //  La cloche part au Mitarbeiter : c'est LUI qui doit re-confirmer.
  // ============================================================
  const best=useBestaetigung(week,cur);
  // La surcharge de la maison est LUE (S38 : quatre écrans l'ignoraient).
  const darfBest=darfSchreiben("bestaetigung",drole||"",(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null);
  const tagesZeilen=eins.filter(e=>e.name===cur&&e.wirk.zaehlt)
    .map(e=>({e,schichtKey:bstKey(e),tag:e.tag,st:(best.statusVon(e)||{}).st||"offen"}))
    .sort((a,b)=>a.tag-b.tag);
  const tagRuecknahme=async(z)=>{
    if(!darfBest){toast(`${tt("Bestätigung")} — ${tt("Für diesen Bereich hast du kein Schreibrecht.")}`,"warn");return;}
    const mon=monthKey(dayDate(week.monday,z.tag));
    if(await abschlussRepository.istGeschlossen(mon)){
      toast(`${monthLabel(mon)} — ${tt("Monat abgeschlossen: keine Änderung mehr möglich.")}`,"err");return;}
    const a=await frage({titel:tt("Bestätigung dieses Tages zurücknehmen?"),gefahr:false,
      text:`${cur} · ${tt(DAYS[z.tag])} — ${tt("nur dieser Tag geht auf « offen » zurück. Die übrige Woche bleibt bestätigt.")}`,
      eingabe:{label:tt("Grund (Pflicht)"),pflicht:true,mehrzeilig:true},
      okLabel:tt("Zurücknehmen")});
    if(!a||!a.ok)return;
    try{
      await bestaetigungRepository.antwort({tag:week.tag,name:cur,schichtKey:z.schichtKey,
        status:"offen",grund:a.text,quelle:"dispo-tag",
        alleSchichten:bstAlleSchichten(week,cur)});
      const m=maByName(data.stammdaten,cur);
      if(m)notificationsRepository.sende({an:"ma:"+m.id,typ:"bestaetigung_zurueckgenommen",
        prioritaet:"wichtig",titel:tt("Bestätigung zurückgenommen"),
        text:`${tt(DAYS[z.tag])} · ${week.tag} — ${tt("bitte diesen Tag erneut bestätigen.")} ${a.text}`,
        ziel:{tab:"plan",wi,weekTag:week.tag,block:z.e.block,tag:z.tag}})
        .catch(e=>console.warn("[wa] notification",e));
      best.refresh();
      toast(`${cur} · ${tt(DAYS[z.tag])} — ${tt("Bestätigung zurückgenommen")}`);
    }catch(e){toast(schreibFehlerText(e),"err");}
  };
  const nSent=names.filter(n=>waState[wKey(week.tag,n)]).length;
  const nOk=names.filter(n=>conf[wKey(week.tag,n)]).length;
  return(<div className="wax">
    <div className="wax-bar no-print">
      {darfConf&&<button className="btn-dark" onClick={sendAll}>📨 <span>{tt("Plan an alle senden")}</span></button>}
      {darfConf&&unbest.length>0&&<button className="btn-ghost" onClick={nachfass}>⏰ <span>{tt("Unbestätigte erinnern (")}{unbest.length})</span></button>}
      <button className="btn-ghost" onClick={()=>copy(allText)}>{tt("Alle Texte kopieren")}</button>
      <button className="btn-ghost" onClick={()=>downloadText("whatsapp_kw.txt",allText)}>TXT</button>
      <div className="wax-prog">
        <span><span className="wax-pd sent"/><b>{nSent}</b>/{names.length} {tt("gesendet")}</span>
        <span><span className="wax-pd ok"/><b>{nOk}</b>/{names.length} {tt("bestätigt")}</span></div>
    </div>
    {names.length?<div className="wax-grid">
      <div className="wax-list">
        {names.map(n=>{const sent=!!waState[wKey(week.tag,n)];const ok=!!conf[wKey(week.tag,n)];const cnt=eins.filter(e=>e.name===n&&findetStatt(e)).length;
          return(<button key={n} className={"wax-row"+(n===cur?" on":"")} onClick={()=>setSelName(n)}>
            <span className={"wax-dot"+(ok?" ok":sent?" sent":"")}/>
            <span className="wax-rn">{n}</span>
            <span className="wax-rc">{cnt}</span>
            {ok?<span className="wax-tag ok">{tt("✓ best.")}</span>:sent?<span className="wax-tag sent">{tt("gesendet")}</span>:<span className="wax-tag off">{tt("offen")}</span>}
          </button>);})}
      </div>
      <div className="wax-detail">
        <div className="wax-dhead">
          <div><div className="wax-dname">{cur}{curOk&&<span className="conf-badge">{tt("✓ bestätigt")}</span>}{curSent&&!curOk&&<span className="wax-sentchip">{tt("✓ gesendet")}</span>}</div>
            <div className="wax-dmeta">{curCount} {tt("Einsätze ·")} {curTel?"+"+curTel:tt("kein Telefon")}</div></div>
          <div className="wax-dbtns no-print">
            {darfConf&&<button className="btn-ghost sm" title={tt("Bestätigung kam per WhatsApp / Telefon? Hier manuell setzen.")} onClick={()=>toggleConf(cur)}>{curOk?tt("↩ zurücknehmen"):tt("✓ bestätigt")}</button>}
            <button className="btn-ghost sm" onClick={()=>copy(curMsg)}>{tt("Kopieren")}</button>
            <a className="btn-wa" href={waLink(curTel,curMsg)} target="_blank" rel="noreferrer" onClick={()=>setWaState({...waState,[curKey]:new Date().toISOString()})}>{I.send}<span>WhatsApp</span></a></div>
        </div>
        {/* S03 — le retrait JOUR PAR JOUR. Il n'apparaît que pour le rôle qui
            a le droit d'écrire dans « bestaetigung » ; les autres ne voient
            pas un bouton qui les refuserait. */}
        {darfBest&&tagesZeilen.length>0&&<div className="wax-tage">
          <div className="wax-tage-h">{tt("Bestätigung je Tag zurücknehmen")}</div>
          {tagesZeilen.map(z=>(
            <div key={z.schichtKey} className="wax-tagz">
              <span className="wax-tagn">{tt(DAYS[z.tag])}</span>
              <span className={"wax-tagst st-"+z.st}>{tt(z.st==="bestaetigt"?"bestätigt":z.st==="abgelehnt"?"abgelehnt":"offen")}</span>
              <span className="grow"/>
              <button className="btn-ghost sm" disabled={z.st!=="bestaetigt"}
                title={tt("Nur diesen Tag auf « offen » zurücksetzen — Grund Pflicht.")}
                onClick={()=>tagRuecknahme(z)}>{tt("↩ Tag zurücknehmen")}</button>
            </div>))}
        </div>}
        <div className="wax-phone"><div className="wax-bubble">{curMsg}<span className="wax-time">{curSent?"✓✓":""}</span></div></div>
      </div>
    </div>:<Empty>{tt("Keine Einsätze in dieser Woche.")}</Empty>}</div>);
}

// ---------- ANTRÄGE (inkl. Krankmeldung mit AU-Datei) ----------
const ANTRAG_META={urlaub:{label:"Urlaub / Abwesenheit",ic:"🏖",c:C.blue},
  krank:{label:"Krankmeldung (AU)",ic:"🤒",c:C.red},
  gespraech:{label:"Mitarbeitergespräch",ic:"💬",c:C.lilac},
  vorschuss:{label:"Vorschuss",ic:"💶",c:C.amber},
  tausch:{label:"Schicht-Tausch",ic:"🔄",c:C.green}};
function Antraege({antraege,setAntraege,toast,drole,msgs,setMsgs,data}){
  const limited=drole==="einsatzleiter";
  // n°96 : la DÉCISION appartient à la GF (chefin) ou au Teamleiter (master
  // en secours). Exception : la KRANKMELDUNG reste décidable par
  // l'Einsatzleitung — il faut remplacer quelqu'un le matin même.
  const darfEntscheiden=(t)=>t==="krank"
    ?["einsatzleiter","chefin","teamleiter","master"].includes(drole)
    :["chefin","teamleiter","master"].includes(drole);
  const[seenAU,setSeenAU]=useState(new Set());
  // Effets d'un Urlaub GENEHMIGT — décompte du solde (CORRECTION 25.07) +
  // libération Einsatzleitung si des Schichten sont touchées (Wortlaut 33).
  // Partagés entre la décision normale et la saisie téléphonique (n°103).
  const urlaubGenehmigtWirkung=(a)=>{
    const m=maByName(data&&data.stammdaten,a.name);
    if(!m)return;
    // ============================================================
    //  03.09.2026 (14 h) — LA LIBÉRATION NE PART PLUS AVANT SA CAUSE.
    //
    //  CONSTAT. Les deux effets étaient posés CÔTE À CÔTE, jamais l'un après
    //  l'autre : `urlaubVerbuchen(...)` lançait sa promesse, et la suite —
    //  `einsatzFreigabeAnfordern`, la Meldung à l'Einsatzleitung, le toast
    //  « Einsatzleitung muss freigeben » — s'exécutait SYNCHRONEMENT, sans
    //  jamais regarder si la réservation avait abouti. Magasin froid, session
    //  morte, refus d'écriture : le compte d'Urlaub ne bougeait pas (l'écran
    //  le disait, depuis A7), et l'Einsatzleitung recevait quand même l'ordre
    //  de libérer des Schichten pour un congé qui n'était décompté nulle
    //  part. Le second effet affirmait un fait que le premier venait de rater.
    //
    //  RÈGLE. Un effet qui NOMME un autre fait attend ce fait. La libération
    //  est donc CHAÎNÉE au succès de la réservation ; sur échec, on ne
    //  réclame rien à personne, et le message d'erreur reste le seul mot dit.
    // ============================================================
    // Wortlaut (33) : le congé ne retire personne du plan tout seul. Si des
    // Schichten sont touchées, l'EINSATZLEITUNG doit libérer d'abord —
    // c'est elle qui sait si le chantier tient sans lui. Déclaré ici, JOUÉ
    // seulement après une réservation réussie (voir ci-dessous).
    const freigabeAnfordern=()=>{
    const betroffen=einsaetzeImZeitraum(data,a.name,a.von,a.bis);
    if(!betroffen.length)return;
    verwaltungRepository.einsatzFreigabeAnfordern({antragId:a.id,maId:m.id,maName:a.name,
      von:a.von,bis:a.bis,schichten:betroffen}).catch(e=>console.warn("[urlaub] Freigabe",e));
    notificationsRepository.sende({an:"dispo:einsatzleiter",typ:"urlaub_freigabe",
      prioritaet:"wichtig",id:"urlaub-frei:"+a.id,
      titel:tt("Urlaub genehmigt — Einsatz freigeben?"),
      text:`${a.name}: ${betroffen.length} ${tt("geplante Schicht(en) betroffen")} (${a.von} – ${a.bis||a.von}).`,
      // La cible menait au Wochenplan, ou RIEN ne montrait la demande : on
      // reclamait une decision a quelqu'un qui n'avait nulle part ou la
      // prendre. Elle mene desormais a l'ecran qui porte l'arbitrage (n°33).
      ziel:{view:"abwesenheiten"}}).catch(()=>{});
    toast(`⚠ ${betroffen.length} ${tt("geplante Schicht(en) — Einsatzleitung muss freigeben")}`,"warn");};
    verwaltungRepository.urlaubVerbuchen({maId:m.id,antragId:a.id,von:a.von,bis:a.bis,
      akteur:DROLE_LABEL[drole]||"Verwaltung"})
      .then(r=>{if(r.tage>0)toast(`🏖 ${r.tage} ${tt("Urlaubstag(e) vom Konto abgezogen")}`);
        // n°217 : deux Anträge chevauchants — les jours déjà comptés ne se
        // recomptent pas, et l'écran le DIT au lieu de se taire.
        else if(r.schonGedeckt)toast(`🏖 ${tt("Tage schon durch anderen Urlaub gezählt — 0 abgezogen")}`,"warn");
        freigabeAnfordern();})
      // 02.09.2026, agents — A7 « le refus d'écriture se dit » : hors ligne
      // ou sur un 401, le congé était approuvé à l'écran et le compte n'avait
      // pas bougé, sans un mot — l'échec n'allait qu'à la CONSOLE.
      .catch(e=>{console.warn("[urlaub] Verbuchung",e);toast("Urlaubstage konnten NICHT vom Konto abgezogen werden","err");});
  };
  // ============================================================
  //  12.08 · DÉFAUT n°111, SECONDE MOITIÉ — LE COMPTE ET LE NACHWEIS NE
  //  DISAIENT PLUS LA MÊME CHOSE.
  //
  //  Le Nachweis ne paie plus qu'une fois le jour disputé (`Krank statt
  //  Urlaub`, mesuré : 79 h → 71 h, −144,00 €). Mais le compte d'Urlaub, lui,
  //  garde ses 3 jours décomptés : **le document de paie dit 2, le compte dit
  //  3.** Deux lecteurs, deux réponses — exactement la maladie que ce journal
  //  traque depuis le n°97.
  //
  //  On ne réécrit PAS le compte tout seul. C'est la doctrine du n°33 : le
  //  congé approuvé ne retire personne du plan de lui-même, l'Einsatzleitung
  //  tranche. Rendre un jour de congé est de la même eau — la Verwaltung sait
  //  s'il y avait un Attest, et c'est elle qui décide.
  //
  //  Ce qui n'est pas acceptable, c'est qu'elle ne le SACHE pas. Le trou
  //  n'était pas la règle, c'était le déclencheur : rien n'appelait personne
  //  quand le fait arrivait.
  // ============================================================
  // La RÈGLE (qui prévenir, et combien de jours sont en cause) vit dans
  // modules/abwesenheit/logic.js — pas ici. Une règle qu'un test ne peut pas
  // lire est une règle que personne ne relit : c'est le n°53, puis le n°109
  // où un banc avait gelé une liste incomplète. Ce composant ne fait plus que
  // l'APPELER au bon moment ; le déclencheur était justement ce qui manquait.
  const krankImUrlaubWirkung=(a)=>{
    const jours=urlaubstageImKrank(antraege||[],a);
    const tage=jours.length;
    if(!tage)return;
    const von=String(a.von||"").slice(0,10);
    const bis=String(a.bis||a.von||"").slice(0,10);
    const txt=`${a.name}: ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung")} `
      +`(${von} – ${bis}). ${tt("Der Nachweis zählt den Tag als Krank — das Urlaubskonto noch nicht.")}`;
    // L'ID PORTE LE DESTINATAIRE. Sans lui, le second avis écrase le premier
    // et un seul profil reçoit quoi que ce soit — le n°60 l'avait écrit noir
    // sur blanc dans ce dépôt, et j'ai refait la faute : mesuré à l'écran,
    // 223 → 224 notifications, seul le Lohn servi, la Verwaltung muette.
    // Une leçon déjà écrite ne protège personne tant qu'on ne la relit pas.
    for(const rolle of KRANK_IM_URLAUB_EMPFAENGER)
      notificationsRepository.sende({an:"dispo:"+rolle,typ:"krank_im_urlaub",
        prioritaet:"wichtig",id:`krank-im-urlaub:${rolle}:${a.id}`,
        titel:tt("Krank im genehmigten Urlaub — Urlaubskonto prüfen"),
        text:txt,ziel:{view:"urlaubverw"}}).catch(()=>{});
    toast(`⚠ ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung — Urlaubskonto prüfen")}`,"warn");
  };
  // n°103 : « où est-ce qu'on écrit que X est malade de telle date à telle
  // date ? » — la saisie BUREAU d'une absence signalée par téléphone. Si le
  // rôle a le droit de décider ce type (Krank : aussi l'Einsatzleitung),
  // elle vaut TOUT DE SUITE (genehmigt → planification, solde, paie) ;
  // sinon elle attend en « Offen » comme un Antrag normal.
  const[teOffen,setTeOffen]=useState(false);
  const[teName,setTeName]=useState("");
  const[teTyp,setTeTyp]=useState("krank");
  const[teVon,setTeVon]=useState("");
  const[teBis,setTeBis]=useState("");
  const[teNotiz,setTeNotiz]=useState("");
  const telErfassen=()=>{
    if(!teName||!teVon){toast(tt("Mitarbeiter und Datum wählen"),"err");return;}
    const sofort=darfEntscheiden(teTyp);
    const jetzt=new Date().toISOString();
    const basis=tt("telefonisch gemeldet")+" — "+tt("erfasst von")+" "+(DROLE_LABEL[drole]||drole);
    const neu={id:uid(),typ:teTyp,name:teName,status:sofort?"genehmigt":"eingereicht",
      erstellt:jetzt,von:teVon,bis:teBis||teVon,
      detail:teNotiz?basis+" · "+teNotiz:basis,quelle:"buero",
      ...(sofort?{entschieden:jetzt}:{})};
    setAntraege([...antraege,neu]);
    logEreignis({domaene:"antraege",aktion:"antrag_telefonisch",nachher:neu.status,
      ref:{antragId:neu.id,typ:neu.typ,name:neu.name,von:neu.von,bis:neu.bis},
      grund:basis}).catch(e=>console.warn("[antraege] Verlauf",e));
    if(sofort&&teTyp==="urlaub")urlaubGenehmigtWirkung(neu);
    // n°111 : la saisie téléphonique vaut TOUT DE SUITE quand le rôle a le
    // droit de décider — c'est donc une seconde porte vers le même fait, et
    // une règle ne vaut que le nombre de portes qu'elle garde.
    if(sofort&&teTyp==="krank")krankImUrlaubWirkung(neu);
    // le Mitarbeiter retrouve la saisie dans SES messages, dans SA langue
    if(setMsgs&&data){const m=maByName(data.stammdaten,teName);const L=(m&&m.sprache)||"de";
      const lbl=(ANTRAG_META[teTyp]&&ANTRAG_META[teTyp].label)||"Antrag";
      setMsgs([...(msgs||[]),{id:uid(),maId:m?m.id:teName,name:teName,from:"dispo",
        von:DROLE_LABEL[drole]||"Disposition",topic:"allgemein",
        text:(sofort?"✅ ":"⏳ ")+ttFor(L,lbl)+" — "+ttFor(L,sofort?"telefonisch erfasst":"erfasst, wartet auf Entscheidung"),
        ts:jetzt,rd:false,rm:false}]);}
    setTeName("");setTeVon("");setTeBis("");setTeNotiz("");setTeOffen(false);
    toast(sofort?tt("Erfasst — gilt sofort und fließt in die Planung ein"):tt("Erfasst — wartet auf Entscheidung (GF / Teamleiter)"));
  };
  // Tausch & Vorschuss sont désormais traités dans la section dédiée (module P5,
  // rendue juste en-dessous) — on les exclut de la liste legacy pour éviter le doublon.
  const sees=(a)=>{
    if(a.typ==="tausch"||a.typ==="vorschuss")return false;
    return limited?(a.typ==="urlaub"||a.typ==="krank"):true;
  };
  // n°119 (S-144) : TOUT ce qui suit attend que l'écriture ait tenu. Sans
  // cette attente, une collision laissait passer « Antrag genehmigt » ET le
  // décompte de deux jours de congé, pour une demande que le magasin venait
  // de garder REFUSÉE. L'affichage, lui, reste optimiste : c'est lui que le
  // filet de 15 s rattrape — pas un compte de congés.
  // n°214 : UN REFUS EXIGE SON MOTIF — decision du 09.08, tenue partout
  // ailleurs et nulle part ici. `→ ablehnen` refusait un conge en UN CLIC :
  // pas de dialogue, pas de champ, et le journal enregistrait `grund: ""`.
  // Le salarie voyait son conge refuse et ne savait jamais pourquoi.
  // Le voisin correct est dans ce fichier, 600 lignes plus bas : le refus de
  // LN ouvre `frage` avec un champ VIDE et OBLIGATOIRE (faute n°27 — un motif
  // pre-rempli accuse le deposant d un defaut qu on n a pas constate).
  // On reprend sa forme exactement, et le motif part avec la decision :
  // dans l Antrag, dans le journal (`grund`), et dans le message au demandeur.
  const antragAblehnen=async(a)=>{
    if(!a)return;
    const r=await frage({titel:tt("Antrag ablehnen?"),
      text:`${a.name||"—"}${a.von?" · "+a.von:""}${a.bis&&a.bis!==a.von?" → "+a.bis:""}`,
      eingabe:{label:tt("Grund der Ablehnung (geht an den Antragsteller)"),
        pflicht:true,mehrzeilig:true,platzhalter:tt("z. B. Besetzung zu knapp in dieser Woche …")},
      okLabel:tt("Ablehnen")});
    if(!r.ok)return;
    await setStatus(a.id,"abgelehnt",r.text);
  };
  const setStatus=async(id,status,grund)=>{const a=antraege.find(x=>x.id===id);
    const ok=await setAntraege(antraege.map(x=>x.id===id?{...x,status,...(grund?{grund}:{}),entschieden:new Date().toISOString()}:x));
    if(!ok)return;   // le refus a déjà été dit, et il a été dit franchement
    // ============================================================
    //  02.09.2026, agents — « L'écran promet "Tage zurückgebucht" AVANT de
    //  savoir, et l'échec d'écriture ne se dit pas » (A7).
    //  Le toast partait vingt lignes AVANT l'appel à `urlaubStornieren`, et
    //  celui-ci était en fire-and-forget. Trois façons de mentir, toutes
    //  atteignables : (1) `maByName` ne trouve personne — aucun storno n'a
    //  lieu ; (2) `urlaubStornieren` rend `{tage:0}` quand rien n'avait été
    //  décompté ; (3) hors ligne ou 401 — la promesse rejette dans une
    //  console. Le storno part donc D'ABORD, on ATTEND son verdict, et la
    //  phrase ne dit que ce qui a réellement été rendu.
    //  (Allemand sans tt() : le banc interdit de créer une clef i18n.)
    // ============================================================
    let stornoSatz="Antrag storniert";
    if(a&&a.typ==="urlaub"&&status!=="genehmigt"&&a.status==="genehmigt"){
      const m0=maByName(data&&data.stammdaten,a.name);
      if(!m0)stornoSatz="Antrag storniert — kein Mitarbeiter zu diesem Namen: Konto NICHT geändert";
      else{
        const r=await verwaltungRepository.urlaubStornieren({maId:m0.id,antragId:a.id,
          akteur:DROLE_LABEL[drole]||"Verwaltung"})
          .catch(e=>{console.warn("[urlaub] Storno",e);toast("Rückbuchung fehlgeschlagen — das Konto wurde NICHT geändert","err");return null;});
        stornoSatz=r&&r.tage>0?`Antrag storniert — Tage zurückgebucht: ${r.tage}`
          :(r?"Antrag storniert — 0 Tage zurückgebucht (nichts war abgezogen)":"Antrag storniert — Konto NICHT geändert");
      }
    }
    toast(status==="genehmigt"?"Antrag genehmigt":status==="in_pruefung"?"Antrag in Prüfung":status==="abgelehnt"?"Antrag abgelehnt":status==="storniert"?stornoSatz:"Antrag wieder offen");
    // Bloc 2 (mission 48) : validation/refus TRACÉS — qui, rôle, ancien→nouveau
    // statut, entité concernée, documents. L'acteur/rôle viennent de la session.
    if(a)logEreignis({domaene:"antraege",aktion:"antrag_"+status,
      vorher:a.status,nachher:status,
      ...(grund?{grund}:{}),
      ref:{antragId:a.id,typ:a.typ,name:a.name,von:a.von||null,bis:a.bis||null},
      dateien:a.fileId?[a.fileId]:null}).catch(e=>console.warn("[antraege] Verlauf",e));
    // n°214 : le motif part chez le DEMANDEUR, pas seulement au journal —
    // meme doctrine que lnNotify pour le LN refuse.
    if(status==="abgelehnt"&&a){const m=maByName(data&&data.stammdaten,a.name);
      if(m){const L=m.sprache||"de";
        setMsgs([...(msgs||[]),{id:uid(),maId:m.id,name:a.name,from:"dispo",topic:"antrag",
          text:`❌ ${ttFor(L,"Dein Antrag wurde abgelehnt")} · ${a.von||""}${a.bis&&a.bis!==a.von?" → "+a.bis:""}${grund?`: ${grund}`:""}`,
          ts:new Date().toISOString(),rd:true,rm:false}]);}}
    // CORRECTION 25.07 : approuver un congé ne décomptait RIEN. Le compteur de
    // jours pris (Verwaltung → Urlaubskonto) restait figé jusqu'à ce que
    // quelqu'un le corrige à la main — et personne ne le corrigeait. Le solde
    // affiché au Mitarbeiter était donc faux toute l'année.
    // Retirer une approbation rend les jours — sinon le solde ne remonte jamais.
    // (le storno lui-même est joué plus haut, AVANT la phrase qui l'annonce)
    if(a&&a.typ==="urlaub"&&status==="genehmigt"&&a.status!=="genehmigt")
      urlaubGenehmigtWirkung(a);
    // n°111 : le déclencheur qui manquait — un Krank confirmé PAR-DESSUS un
    // congé accordé change ce que paie le Nachweis, donc quelqu'un doit
    // regarder le compte.
    if(a&&a.typ==="krank"&&status==="genehmigt"&&a.status!=="genehmigt")
      krankImUrlaubWirkung(a);
    if(a&&setMsgs&&data){const m=maByName(data.stammdaten,a.name);const L=(m&&m.sprache)||"de";
      const lbl=(ANTRAG_META[a.typ]&&ANTRAG_META[a.typ].label)||"Antrag";
      const sm=antragStatusMeldung(status);
      // n°219 : le message ecrasait cinq etats en deux libelles — « in
      // Prüfung » et « storniert » arrivaient chez le Mitarbeiter comme
      // « abgelehnt ». Un acte annonce SON nom (n°144, en miroir).
      const txt=sm.zeichen+" "+ttFor(L,lbl)+" — "+ttFor(L,sm.label);
      setMsgs([...(msgs||[]),{id:uid(),maId:m?m.id:a.name,name:a.name,from:"dispo",von:DROLE_LABEL[drole]||"Disposition",topic:"allgemein",text:txt,ts:new Date().toISOString(),rd:false,rm:false}]);}};
  const openAU=async(a)=>{const f=await getFile(a.fileId);
    if(!f)return toast(tt("Datei nicht gefunden"),"err");
    downloadDataUrl(f.name||("AU_"+a.name+".jpg"),f.data);setSeenAU(v=>new Set(v).add(a.id));};
  // Cahier §12 (Bloc 4.5) : le suivi complet — eingereicht → in Prüfung →
  // genehmigt / abgelehnt. « in Prüfung » dit au Mitarbeiter : on s'en occupe.
  // Bloc 10 (mission 48) : le cycle complet — eingereicht · in Prüfung ·
  // genehmigt · abgelehnt · STORNIERT (annulé ; un genehmigt storniert rend
  // ses jours au compte via urlaubStornieren, déjà branché dans setStatus).
  const groups=[["eingereicht","Offen"],["in_pruefung","In Prüfung"],["genehmigt","Genehmigt"],["abgelehnt","Abgelehnt"],["storniert","Storniert"]];
  return(<div>
    {limited&&<div className="hint" style={{marginBottom:12}}>{tt("Einsatzleiter-Zugriff: nur Urlaub / Abwesenheit und Krankmeldungen (inkl. AU-Download & Entscheidung). Vorschüsse und Gespräche bearbeitet die Chefin.")}</div>}
    {/* n°103 : la saisie BUREAU — quelqu'un appelle malade / empêché. */}
    <Sec n="☎" t={tt("TELEFONISCH GEMELDET — ABSENZ ERFASSEN")}
      sub={tt("Jemand ruft an (krank, verhindert)? Hier erfasst das Büro die Abwesenheit von–bis. Krankmeldungen gelten sofort (auch Einsatzleitung); Urlaub gilt sofort bei GF/Teamleiter — sonst wartet er als offener Antrag. Der Mitarbeiter wird in seinen Mitteilungen informiert.")}>
      {!teOffen?<button className="btn-ghost" onClick={()=>setTeOffen(true)}>☎ {tt("Abwesenheit erfassen")}</button>
      :<div className="tel-form">
        <label>{tt("Mitarbeiter")}
          <select className="inp" value={teName} onChange={e=>setTeName(e.target.value)}>
            <option value="">{tt("— Mitarbeiter —")}</option>
            {(((data||{}).stammdaten||{}).mitarbeiter||[]).map(m=><option key={m.id} value={m.name}>{m.name}</option>)}
          </select></label>
        <label>{tt("Art")}
          <select className="inp" value={teTyp} onChange={e=>setTeTyp(e.target.value)}>
            <option value="krank">🤒 {tt("Krankmeldung (AU)")}</option>
            <option value="urlaub">🏖 {tt("Urlaub / Abwesenheit")}</option>
          </select></label>
        <label>{tt("von")}
          <DatumFeld className="inp" value={teVon} onChange={e=>setTeVon(e.target.value)}/></label>
        <label>{tt("bis")}
          <DatumFeld className="inp" value={teBis} min={teVon} onChange={e=>setTeBis(e.target.value)}/></label>
        <label className="tel-notiz">{tt("Notiz")}
          <input className="inp" placeholder={tt("z. B. AU folgt per Foto")}
            value={teNotiz} onChange={e=>setTeNotiz(e.target.value)}/></label>
        <div className="tel-akt">
          <button className="btn-ghost sm" onClick={()=>setTeOffen(false)}>{tt("Abbrechen")}</button>
          <button className="btn-dark" onClick={telErfassen}>☎ {tt("Erfassen")}</button>
        </div>
      </div>}
    </Sec>
    {groups.map(([st,label])=>{const list=antraege.filter(a=>a.status===st&&sees(a));
      return(<Sec key={st} n={st==="eingereicht"?"!":"·"} t={`${label.toUpperCase()} (${list.length})`}>
        {list.length?list.map(a=>{const M=ANTRAG_META[a.typ]||ANTRAG_META.urlaub;const locked=a.fileId&&!seenAU.has(a.id);
          return(<div key={a.id} className="antrag-row">
            <span className="antrag-ic" style={{background:M.c}}>{M.ic}</span>
            <div className="antrag-body"><div className="antrag-t"><b>{a.name}</b> · {tt(M.label)}</div>
              <div className="antrag-d">{a.detail}</div>
              <div className="antrag-m">{new Date(a.erstellt).toLocaleDateString(activeLocale())}{a.betrag?` · ${euro(a.betrag)}`:""}{a.von?` · ${a.von} → ${a.bis||a.von}`:""}</div>
              {/* Konzept Optimierung 08.08 §2.4/§3.3 — AVANT de décider, ce
                  que cette absence va toucher, et ce qu'on peut y faire.
                  Le motif médical ne quitte JAMAIS cet écran. */}
              {(a.typ==="urlaub"||a.typ==="krank")&&(st==="eingereicht"||st==="in_pruefung")&&(()=>{
                const imp=abwesenheitsImpakt({
                  abwesenheit:{name:a.name,von:a.von,bis:a.bis||a.von},
                  maId:(maByName(data&&data.stammdaten,a.name)||{}).id||null,
                  einsaetze:allEinsaetze(data).map(e=>({name:e.name,baustelle:e.baustelle,
                    datum:e.date?isoDay(e.date):null,status:e.status})),
                });
                if(!imp.anzahl)return null;
                return(<div className="ln-panel" style={{marginTop:6}}>
                  <div className="fns"><b>⚠ {tt("Auswirkungen")}:</b> {imp.betroffen.map(b=>tt(b.text)).join(" · ")}</div>
                  {imp.vorschlaege.map((v,vi)=>(
                    <div key={vi} className="fns" style={{opacity:.85}}>→ {tt(v.text)}</div>))}
                </div>);})()}
              {a.fileId&&<button className="linkbtn" style={{marginTop:6}} onClick={()=>openAU(a)}>{tt("📎 AU-Bescheinigung herunterladen")}{a.fname?` (${a.fname})`:""}</button>}</div>
            {(st==="eingereicht"||st==="in_pruefung")?(darfEntscheiden(a.typ)?<div className="antrag-btns">
              {locked&&<span className="fns" style={{fontSize:"var(--fs-xs)",color:C.amber,alignSelf:"center"}}>{tt("📎 zuerst öffnen")}</span>}
              {st==="eingereicht"&&<button className="btn-ghost sm" onClick={()=>setStatus(a.id,"in_pruefung")}>{tt("→ in Prüfung")}</button>}
              <button className="ok" disabled={locked} onClick={()=>setStatus(a.id,"genehmigt")}>{a.typ==="krank"?tt("Bestätigen"):tt("Genehmigen")}</button>
              <button className="no" disabled={locked} onClick={()=>antragAblehnen(a)}>{tt("Ablehnen")}</button></div>
              // n°96 : les autres Abteilungen VOIENT tout — la décision, elle,
              // attend la GF ou le Teamleiter.
              :<span className="fns" style={{alignSelf:"center"}}>⏳ {tt("Entscheidung: Geschäftsführung / Teamleiter")}</span>)
              :<div className="antrag-btns" style={{flexDirection:"column",alignItems:"flex-end",gap:4}}>
                <span className={"stpill "+(st==="genehmigt"?"g":"r")}>{tt(label)}</span>
                {darfEntscheiden(a.typ)&&<span className="no-print" style={{display:"flex",gap:6}}>
                  {/* 04.09.2026, décision de la session (§F) : une décision qui
                      se prend d'un clic direct demande d'abord « Bist du sicher ? ».
                      Pas de mot d'irréversibilité : la ronde 6-7 laisse revenir
                      dessus (→ offen, → stornieren). */}
                  {st!=="genehmigt"&&st!=="storniert"&&<button className="linkbtn" onClick={async()=>{
                    if(!await frage({titel:tt("Antrag genehmigen?"),text:`${a.name||""} · ${tt(label)||""}`,
                      details:tt("Die beantragten Tage werden vom Urlaubskonto abgezogen. Der Mitarbeiter wird benachrichtigt."),
                      gefahr:true,okLabel:tt("Ja, genehmigen")}))return;
                    setStatus(a.id,"genehmigt");}}>{tt("→ genehmigen")}</button>}
                  {st!=="abgelehnt"&&st!=="storniert"&&<button className="linkbtn" style={{color:C.red}} onClick={()=>antragAblehnen(a)}>{tt("→ ablehnen")}</button>}
                  {/* Bloc 10 : storniert — un genehmigt annulé rend ses jours. */}
                  {/* 04.09.2026, règle (1) — A1-17. On défait ici une décision
                      DÉJÀ tranchée et on recrédite des jours de congé : la
                      question est obligatoire, la raison aussi. */}
                  {st==="genehmigt"&&<button className="linkbtn" style={{color:C.red}} onClick={async()=>{
                    const r=await frage({titel:tt("Genehmigten Antrag stornieren?"),text:`${a.name||""} · ${tt(label)||""}`,
                      details:tt("Die Urlaubstage werden dem Konto wieder gutgeschrieben. Der Mitarbeiter wird benachrichtigt."),
                      gefahr:true,okLabel:tt("Ja, stornieren"),eingabe:{label:tt("Grund (Pflicht)"),pflicht:true}});
                    if(!r||!r.ok)return;
                    setStatus(a.id,"storniert");}}>{tt("→ stornieren")}</button>}
                  <button className="linkbtn" onClick={()=>setStatus(a.id,"eingereicht")}>{tt("→ offen")}</button></span>}</div>}
          </div>);}):<Empty>{tt("Keine Einträge.")}</Empty>}
      </Sec>);})}
    <div className="hint">{tt("Bestätigte Krankmeldungen und genehmigte Urlaube fließen automatisch in die Planung ein: Abwesende werden bei der Zuweisung markiert und im Cockpit gewarnt.")}</div>
  </div>);
}

// ---------- MITTEILUNGEN (Dispo ↔ MA) ----------
function MsgsView({data,msgs,setMsgs,toast,topics,drole}){
  const[editId,setEditId]=useState(null);const[editTxt,setEditTxt]=useState("");
  // Test final 10.08 · S-127 — DÉFAUT n°51 : UNE LISTE VIDE VOULAIT DIRE
  // « TOUT ». `ROLE_TOPICS.statistiker` vaut `[]` — le cahier dit qu'il ne
  // reçoit AUCUN sujet de Mitarbeiter. Le repli lisait cette liste vide comme
  // « pas de restriction » et lui ouvrait les six sujets : mesuré à l'écran, le
  // Statistiker lisait le fil privé de FINALTEST-MA-01, arrêt maladie compris.
  //
  // `undefined` (rôle inconnu du catalogue) et `[]` (rôle qui n'a droit à rien)
  // ne sont PAS la même chose. Seul le premier mérite un repli — et il l'a
  // déjà, à l'endroit qui construit `topics` (`ROLE_TOPICS[drole] || tous`).
  const allowed=Array.isArray(topics)?topics:Object.keys(TOPICS);
  const ohneThemen=allowed.length===0;
  const vis=(m)=>allowed.includes(msgTopic(m));
  const mas=data.stammdaten.mitarbeiter;
  const[sel,setSel]=useState(mas[0]?.id||"");
  const[txt,setTxt]=useState("");
  const[topic,setTopic]=useState(allowed[0]||"allgemein");
  const[q,setQ]=useState("");
  const[fTopic,setFTopic]=useState("");
  const[mobV,setMobV]=useState("list");
  const endRef=useRef();
  const visF=(m)=>vis(m)&&(!fTopic||msgTopic(m)===fTopic);
  const unreadOf=(id)=>msgs.filter(m=>m.maId===id&&m.from==="ma"&&!m.rd&&visF(m)).length;
  const unreadTopic=(t)=>msgs.filter(m=>m.from==="ma"&&!m.rd&&msgTopic(m)===t).length;
  const lastOf=(id)=>msgs.filter(x=>x.maId===id&&visF(x)).slice(-1)[0];
  const list=mas
    .filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()))
    .map(m=>({m,u:unreadOf(m.id),last:lastOf(m.id)}))
    .filter(x=>!fTopic||x.last)
    .sort((a,b)=>(b.u-a.u)||String(b.last?.ts||"").localeCompare(String(a.last?.ts||""))||a.m.name.localeCompare(b.m.name));
  const thread=msgs.filter(m=>m.maId===sel&&vis(m)).sort((a,b)=>a.ts.localeCompare(b.ts));
  const selMa=mas.find(m=>m.id===sel);
  useEffect(()=>{if(!sel)return;
    if(msgs.some(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m)))
      setMsgs(msgs.map(m=>m.maId===sel&&m.from==="ma"&&vis(m)?{...m,rd:true}:m));
  },[sel,msgs.length]);
  useEffect(()=>{endRef.current?.scrollIntoView?.({block:"end"});},[thread.length,sel]);
  // 04.09.2026 (20 h 05) — WILFRID : « les profils ne reçoivent pas de
  // notifications centrales quand ils reçoivent les messages ». Le même tort
  // vivait ici, dans l'autre sens : une Mitteilung écrite au Mitarbeiter
  // n'allumait AUCUNE cloche chez lui — il ne l'apprenait qu'en ouvrant
  // l'onglet. Le payload vient de `mitteilungNotif` (id déterministe par
  // message × personne : un renvoi ne sonne pas deux fois), et l'émission est
  // best-effort — un message écrit ne se dé-écrit pas parce qu'une cloche est
  // tombée.
  const laeute=(liste)=>{const n=(liste||[]).filter(Boolean);
    if(n.length)notificationsRepository.sendeAlle(n).catch(e=>console.warn("[msgs] notification",e));};
  const send=()=>{const t=clean(txt);if(!t||!sel)return;
    const ma=mas.find(m=>m.id===sel);
    const mid=uid();
    setMsgs([...msgs,{id:mid,maId:sel,name:ma?.name||"",from:"dispo",von:DROLE_LABEL[drole]||"Disposition",topic,text:t,ts:new Date().toISOString(),rd:true,rm:false}]);
    laeute([mitteilungNotif(sel,{msgId:mid,text:t,von:DROLE_LABEL[drole]||"Disposition",thema:TOPICS[topic]||""})]);
    setTxt("");};
  const broadcast=async()=>{const t=clean(txt);
    if(!t)return toast(tt("Erst unten den Text eingeben — er geht an ALLE Mitarbeiter"),"warn");
    // Écrire à TOUTE la maison ne se reprend pas : la boîte relit le message
    // et exige le mot. C'est l'acte que le journal a nommé en premier.
    if(!await frage({titel:tt("An ALLE Mitarbeiter senden?"),
      text:`${mas.length} ${tt("Mitarbeiter erhalten diese Mitteilung")} (${tt(TOPICS[topic])}).`,
      details:`„${t}"\n\n${tt("Eine gesendete Mitteilung kann nicht zurückgenommen werden.")}`,
      wort:tt("SENDEN"),okLabel:tt("Senden")}))return;
    const now=new Date().toISOString();
    const neue=mas.map(m=>({id:uid(),maId:m.id,name:m.name,from:"dispo",von:DROLE_LABEL[drole]||"Disposition",topic,text:t,ts:now,rd:true,rm:false}));
    setMsgs([...msgs,...neue]);
    // Une diffusion à TOUTE la maison sans cloche n'atteignait activement
    // personne : chacun devait ouvrir l'onglet pour la découvrir.
    laeute(neue.map(m=>mitteilungNotif(m.maId,{msgId:m.id,text:t,von:m.von,thema:TOPICS[topic]||""})));
    setTxt("");toast(`Broadcast an ${mas.length} Mitarbeiter gesendet`);};
  const allTopics=allowed.length===Object.keys(TOPICS).length;
  // ============================================================
  //  05.09.2026, scénario terrain S72 — LE BRETT NE SE DÉCIDE PLUS PAR
  //  `allTopics`. Mesuré à l'écran : sous Einsatzleitung, la section SCHWARZES
  //  BRETT se monte, et ni le champ « Titel » ni le bouton « Veröffentlichen »
  //  n'y paraissent — parce que `darfVerwalten` valait `allTopics`, c'est-à-dire
  //  « ce profil lit-il les SIX fils de messagerie, dont celui de la PAIE ? ».
  //  Deux questions sans rapport, une seule réponse. Le droit de publier au
  //  Brett est désormais un domaine de la matrice (`SCHREIB_BEREICHE.anschlaege`,
  //  roles.js) : lisible dans le tableau des Schreibrechte, réglable par la
  //  Geschäftsführung, et relu à l'identique par la porte du module.
  //  `allTopics` garde sa seule vraie charge : le bandeau des sujets et le
  //  bouton « 📢 An ALLE » (une diffusion dans les fils, pas un Aushang).
  // ============================================================
  const brettRechte=(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null;
  const dayKey=(ts)=>new Date(ts).toLocaleDateString(activeLocale(),{weekday:"long",day:"2-digit",month:"2-digit"});
  let lastDay="";
  return(<div>
    {!allTopics&&<div className="hint" style={{marginBottom:10}}>
      {tt("Sichtbare Themen für deine Rolle:")} {allowed.map(t=>TOPICS[t]).join(" · ")}.</div>}
    <div className="msg-toolbar no-print">
      <button className={"tchip"+(fTopic===""?" on":"")} onClick={()=>setFTopic("")}>{tt("Alle")}</button>
      {allowed.map(t=>{const u=unreadTopic(t);
        return(<button key={t} className={"tchip"+(fTopic===t?" on":"")} style={{"--tc":TOPIC_C[t]}} onClick={()=>setFTopic(fTopic===t?"":t)}>
          <i style={{background:TOPIC_C[t]}}/>{TOPICS[t]}{u>0&&<b className="tchip-n">{u}</b>}</button>);})}
      <span className="grow"/>
      {allTopics&&<button className="btn-ghost sm" onClick={broadcast}>{tt("📢 An ALLE")}</button>}
    </div>
    {/* P6 : Schwarzes Brett refondé (Anschläge ciblés + Lesebestätigung).
        La direction (allTopics = Master/GF/Teamleiter) veröffentlicht & löscht. */}
    {/* Test final 11.08 · DÉFAUT n°54 — LA LECTURE ÉTAIT ENREGISTRÉE PAR RÔLE.
        L'identifiant du lecteur valait `drole:einsatzleiter` : le MÊME pour
        toute personne portant ce profil. Un avis lu par un seul Einsatzleiter
        s'affichait donc « gelesen ✓ » chez TOUS les autres — l'observation de
        Wilfrid : un avis marqué lu sans que personne (de ces personnes-là)
        n'ait cliqué. Côté Mitarbeiter l'identité était déjà la bonne (`me.id`),
        d'où l'asymétrie qui a masqué le défaut si longtemps.
        `dpAvatarId(email)` est la clé PAR PERSONNE déjà employée ailleurs dans
        l'app. Les anciennes lectures `drole:*` ne correspondent plus : un
        Dispo qui « avait lu » reverra l'avis comme non lu. C'est le bon sens du
        risque — on redemande une lecture au lieu d'en inventer une. */}
    {/* `account` n'existe PAS dans ce composant — ma première version l'a
        utilisé et a blanchi l'écran en production (ReferenceError). L'acteur
        de session, lui, est global et déjà la source d'identité du Verlauf :
        c'est LUI qui nomme chaque acte, donc c'est lui qui doit nommer une
        lecture. Repli sur le rôle uniquement hors session. */}
    <SchwarzesBrett leser={(()=>{const a=verlaufAkteur();const n=(a&&a.name)||"";
      return {istDispo:true,drole,id:n?("d:"+slug(n)):("drole:"+drole),
        name:n||DROLE_LABEL[drole]||"Disposition",
        // S72 : les surcharges voyagent avec le lecteur — la porte du module
        // pose la MÊME question que cette ligne, avec les mêmes réglages.
        schreibRechte:brettRechte};})()}
      darfVerwalten={darfSchreiben("anschlaege",drole,brettRechte)} gesamtMitarbeiter={data.stammdaten.mitarbeiter.length} toast={toast}
      empfaengerQuellen={{mitarbeiter:data.stammdaten.mitarbeiter,
        droles:["master",...DROLE_ORDER],istSakra:(m)=>isSakraFn(m&&m.funktion)}}/>
    {/* n°51 : un profil sans aucun sujet ne reçoit pas une liste vide en
        silence — on lui DIT pourquoi. Le Schwarzes Brett au-dessus et le
        Showroom restent ses canaux ; les fils des Mitarbeiter ne le sont pas. */}
    {ohneThemen
      ? <div className="sec"><div className="sec-b"><div className="hint">
          {tt("Für dieses Profil sind keine Mitarbeiter-Themen freigegeben — die Mitteilungen der Mitarbeiter laufen über die zuständigen Profile. Aushänge am Schwarzen Brett und der Showroom stehen dir offen.")}
        </div></div></div>
      : <>
    <div className={"msgs-layout m-"+mobV}>
    <div className="msgs-list">
      <input className="inp msearch" placeholder={tt("🔎 Mitarbeiter suchen …")} value={q} onChange={e=>setQ(e.target.value)}/>
      {list.map(({m,u,last})=>(
        <button key={m.id} className={"msgs-item"+(sel===m.id?" on":"")} onClick={()=>{setSel(m.id);setMobV("thread");}}>
          <Avatar id={m.id} name={m.name} size={36}/>
          <span className="mi-body"><b>{m.name}{u>0?" •":""}</b>
            <em>{last?(last.from==="dispo"?"Du: ":"")+last.text.slice(0,34):tt("— noch keine Nachrichten —")}</em></span>
          <span className="mi-meta">
            {last&&<time>{new Date(last.ts).toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"})}</time>}
            {last&&<i className="mi-dot" style={{background:TOPIC_C[msgTopic(last)]}}/>}
            {u>0&&<i className="badge">{u}</i>}</span>
        </button>))}
      {!list.length&&<div className="hint" style={{padding:10}}>{tt("Keine Treffer.")}</div>}
    </div>
    <div className="msg-thread">
      <div className="thread-head">
        <button className="msg-back" onClick={()=>setMobV("list")} aria-label={tt("Zurück zur Liste")}>‹</button>
        {selMa&&<><Avatar id={selMa.id} name={selMa.name} size={36}/>
          <div className="th-info">
            <b className="th-name">{selMa.name}</b>
            <span className="th-meta">{selMa.tel?"+"+selMa.tel:tt("kein Telefon")} · {thread.length} {tt("Nachrichten")}</span>
          </div></>}
      </div>
      <div className="bubbles">
        {thread.length?thread.map(m=>{const mine=m.from==="dispo";
          const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;
          const dk=dayKey(m.ts);const showDay=dk!==lastDay;lastDay=dk;
          return(<React.Fragment key={m.id}>
          {showDay&&<div className="day-sep"><span>{dk}</span></div>}
          <div className={"bub"+(mine?" me":"")}>
          <div className="bub-who">{mine?(m.von||tt("Disposition")):m.name}</div>
          {editId===m.id
            ?<span className="ist-form ed"><textarea className="inp cell chat-ta-ed" rows={2} value={editTxt} onChange={e=>setEditTxt(e.target.value)}/>
              <button className="linkbtn" onClick={()=>{const t=clean(editTxt);if(!t)return;setMsgs(msgs.map(x=>x.id===m.id?{...x,text:t,edit:new Date().toISOString()}:x));setEditId(null);}}>OK</button>
              <button className="linkbtn" onClick={()=>setEditId(null)}>✕</button></span>
            :<div className="bub-t">{m.text}{m.edit&&<i className="fns" style={{fontSize:"var(--fs-3xs)"}}> ({tt("bearbeitet")})</i>}</div>}
          <div className="bub-m"><i className="topic-chip" style={{background:TOPIC_C[msgTopic(m)]}}>{TOPICS[msgTopic(m)]}</i>{new Date(m.ts).toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"})}
            {frisch&&editId!==m.id&&<span className="msg-editbar"><button className="linkbtn" style={{marginLeft:8,fontSize:"var(--fs-xxs)"}} onClick={()=>{setEditId(m.id);setEditTxt(m.text);}}>✎ {tt("bearbeiten")}</button>
              <button className="linkbtn del" style={{fontSize:"var(--fs-xxs)"}} onClick={async()=>{if(await frage({titel:tt("Diese Nachricht löschen?"),text:String(m.text||"").slice(0,140)}))setMsgs(msgs.filter(x=>x.id!==m.id));}}>🗑 {tt("löschen")}</button></span>}</div>
          </div></React.Fragment>);}):<Empty>{tt("Noch keine Nachrichten — schreib die erste.")}</Empty>}
        <div ref={endRef}/>
      </div>
      <div className="chat-input big no-print">
        <textarea className="inp chat-ta" rows={3} placeholder={`Mitteilung (${TOPICS[topic]}) an den Mitarbeiter …`} value={txt}
          onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}/>
        <div className="chat-send-row">
          {allowed.length>1&&<select className="inp tsel" value={topic} onChange={e=>setTopic(e.target.value)}>
            {allowed.map(t=><option key={t} value={t}>{TOPICS[t]}</option>)}</select>}
          <span className="grow"/>
          <button className="btn-prim sendbtn" onClick={send}>{I.send}</button>
        </div>
      </div>
      <div className="chat-note">✎ {tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>
    </div>
    </div>
    </>}
  </div>);
}

// ---------- LOHNABRECHNUNGEN (Dispo lädt hoch, MA lädt herunter) ----------
function LohnView({data,lohn,setLohn,toast}){
  const mas=data.stammdaten.mitarbeiter;
  const[sel,setSel]=useState(mas[0]?.id||"");
  const[monat,setMonat]=useState(monthKey(new Date()));
  const fRef=useRef();
  const[fname,setFname]=useState("");
  const up=async()=>{const f=fRef.current?.files?.[0];
    if(!f)return toast(tt("Bitte Datei wählen (PDF oder Foto)"),"warn");
    if(!sel)return;
    try{const pf=await prepFile(f,1600);
      const fid=uid();await saveFile(fid,pf);
      const ma=mas.find(m=>m.id===sel);
      setLohn([...lohn,{id:uid(),maId:sel,name:ma?.name||"",monat,fileId:fid,fname:pf.name,ts:new Date().toISOString()}]);
      fRef.current.value="";setFname("");
      // CORRECTION 25.07 : le toast disait « für X sichtbar » — mais X n'en
      // savait rien. Sa fiche de paie l'attendait sans que personne le lui
      // dise ; il devait penser à aller regarder. Une paie, ça se signale.
      notificationsRepository.sende({an:"ma:"+sel,typ:"lohn_abrechnung",prioritaet:"wichtig",
        id:"lohn:"+sel+":"+monat,
        titel:tt("Deine Lohnabrechnung ist da"),
        text:`${monthLabel(monat)} — ${pf.name}`,
        ziel:{tab:"profil"}}).catch(e=>console.warn("[lohn] Notif",e));
      toast("Lohnabrechnung hochgeladen — "+(ma?.name||"")+" wurde benachrichtigt");}
    catch(err){toast(err.message,"err");}};
  const down=async(l)=>{const f=await getFile(l.fileId);
    if(!f)return toast(tt("Datei nicht gefunden"),"err");
    downloadDataUrl(f.name||`Lohn_${l.monat}.pdf`,f.data);};
  const del=async(l)=>{if(!await frage({titel:tt("Diese Lohnabrechnung löschen?"),
    text:[l&&l.name,l&&l.monat].filter(Boolean).join(" · ")||undefined,
    // 04.09.2026, règle (1) : un bulletin de paie stocké part pour de bon.
    details:tt("Die Datei wird endgültig gelöscht und kann nur über ein Backup zurückgeholt werden.")}))return;
    setLohn(lohn.filter(x=>x.id!==l.id));await sSet("file:"+l.fileId,null);};
  const grouped={};lohn.forEach(l=>{(grouped[l.name]=grouped[l.name]||[]).push(l);});
  // Bloc 11 (mission 48) : recherche globale par Mitarbeiter — aussi ici.
  const[q,setQ]=useState("");
  const passt=(n)=>!q||String(n||"").toLowerCase().includes(q.toLowerCase());
  return(<div>
    {/* 04.09 (ronde responsive) : `.inp.search` borne deja la largeur (280 px)
        et retombe a 100 % sous 390 px — le maxWidth en px doublait la regle
        et empechait le champ de prendre la ligne sur telephone. */}
    <div className="plan-toolbar no-print"><input className="inp search" value={q}
      placeholder={tt("Mitarbeiter suchen …")} onChange={e=>setQ(e.target.value)}/></div>
    <Sec n="⇧" t="LOHNABRECHNUNG HOCHLADEN" sub="PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.">
      {/* 04.09.2026 (17 h 20), Wilfrid : « LOHNABRECHNUNG HOCHLADEN : la date
          n'entre pas dans le cadre. » Le champ Monat vivait dans une colonne de
          grille de 150 px, SANS étiquette : « MM.JJJJ » plus l'icône native du
          calendrier n'y tenaient pas, et le cinquième enfant (le ✕ qui apparaît
          quand un fichier est choisi) débordait d'une grille à quatre colonnes.
          La rangée passe en flex qui replie ; chaque champ porte son `.lbl` et
          sa largeur nommée (`.w-kurz`, `.w-monat` = 12ch + la place de l'icône) ;
          le couple d'actions vit dans `.kf-lt-akt`. Sur 390 px tout se met en
          colonne sans déborder. Aucune logique touchée. */}
      <div className="lohn-form">
        <div className="lohn-feld">
          <span className="lbl">{tt("Mitarbeiter")}</span>
          <select className="inp w-kurz" value={sel} onChange={e=>setSel(e.target.value)}>
            {mas.filter(m=>passt(m.name)).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
        </div>
        <div className="lohn-feld">
          <span className="lbl">{tt("Monat")}</span>
          <input className="inp w-monat" type="month" value={monat} onChange={e=>setMonat(e.target.value)}/>
        </div>
        <div className="lohn-feld lohn-feld-datei">
          <span className="lbl">{tt("Datei")}</span>
          <label className="btn-ghost filebtn">{I.doc}<span>{fname||tt("Datei wählen")}</span>
            <input ref={fRef} type="file" accept="application/pdf,image/*" style={{display:"none"}}
              onChange={e=>setFname(e.target.files?.[0]?.name||"")}/></label>
        </div>
        <div className="kf-lt-akt lohn-akt">
          {fname&&<button type="button" className="linkbtn del" onClick={()=>{if(fRef.current)fRef.current.value="";setFname("");}}>✕ {tt("Entfernen")}</button>}
          <button className="btn-prim lohn-up" onClick={up}>{tt("Hochladen")}</button>
        </div>
      </div></Sec>
    <Sec n="≡" t={`ABGELEGTE ABRECHNUNGEN (${lohn.length})`}>
      {Object.keys(grouped).length?Object.entries(grouped).filter(([name])=>passt(name)).sort().map(([name,list])=>(
        <div key={name} className="dayblk"><div className="dayname">{name}</div>
          {list.sort((a,b)=>b.monat.localeCompare(a.monat)).map(l=>(
            <div key={l.id} className="drow"><span className="b w150">{monthLabel(l.monat)}</span>
              <span className="grow fns">{l.fname}</span>
              <button className="linkbtn" onClick={()=>down(l)}>{tt("Herunterladen")}</button>
              <button className="edp-del" onClick={()=>del(l)}>{tt("×")}</button></div>))}
        </div>)):<Empty>{tt("Noch keine Lohnabrechnungen hochgeladen.")}</Empty>}
    </Sec>
  </div>);
}

// ---------- STUNDENLÖHNE (Stammdaten & eigene Ansicht für Rolle Lohnbüro) ----------
/** Un montant à l'allemande, sans zéros inutiles : 15 → « 15 », 16.5 → « 16,5 ».
 *  Sert aux placeholders du n°133, où la place tient dans une cellule. */
const eurKurz=(n)=>{const v=Math.round((Number(n)||0)*100)/100;
  return (v%1===0?String(v):v.toFixed(2).replace(/0$/,"")).replace(".",",");};
function LohnSaetze({data,setStammdaten}){
  const sd=data.stammdaten;
  // Bloc 11 (mission 48) : recherche globale par Mitarbeiter + barème
  // INDIVIDUEL des Zusätze (l'exemple de Lili : Grundlohn 15 €, SA +1,
  // ATWS B +2 … PAR Mitarbeiter — jamais imposé à tous).
  const[q,setQ]=useState("");
  const[zOffen,setZOffen]=useState(null); // maId de l'éditeur ouvert
  // DÉCISION 08.08.2026 (Wilfrid) : « ceci est dependant du mitarbeiter..il
  // ya pas de cas general ». Le Zusatz par Mitarbeiter existait, mais il
  // vivait derrière un « ± » que personne ne trouvait, sous un tableau
  // global présenté comme LA règle. Il s'ouvre désormais pour tout le monde
  // d'un geste, et le tableau global n'est plus qu'un point de départ.
  const[alleZ,setAlleZ]=useState(false);
  // ============================================================
  //  14.08 · DÉFAUT n°134 — LA PAIE CHANGEAIT SANS LAISSER DE TRACE.
  //
  //  Mesuré au TEST 26 : Steuerklasse de T14-MA-C passée à 3 à 03:32 ; à 03:34
  //  la dernière entrée du Verlauf datait de 03:02, et le mot « Steuerklasse »
  //  n'y figurait nulle part. L'écran du journal promet pourtant, en toutes
  //  lettres : « Jede Entscheidung der App steht hier: wer, wann, was ».
  //
  //  Ce n'est pas la StKl seule. TOUT ce qui passe par `setStammdaten` échappait
  //  au journal — le GRUNDLOHN lui-même, les Zusätze, la Vertragsart, la règle
  //  ÜZ, les volumes. C'est-à-dire exactement ce qui décide de ce que chacun
  //  touche. Un Grundlohn pouvait passer de 15 à 25 €/h sans une ligne.
  //
  //  Deuxième forme du « déclencheur manquant » (n°128) : le journal existe, il
  //  est bon, il archive et se filtre par domaine — mais rien ne l'appelait
  //  quand la paie bougeait.
  //
  //  Un champ nombre appelle son onChange à CHAQUE frappe : journaliser là
  //  écrirait « 1 » puis « 15 ». La trace se prend donc au focus et se compare
  //  au blur — une entrée par changement réel, jamais une par caractère.
  // ============================================================
  //  Le nom du Mitarbeiter part dans `ref`, PAS dans `details` : c'est `ref`
  //  que l'afficheur rend en « clé: valeur » (`refText`, VerlaufView:326).
  //  Rangé dans `details`, il aurait été stocké et jamais montré — la faute
  //  exacte du n°129, une semaine plus tôt, sur la suppression de Baustelle.
  // 03.09.2026 (14 h) — TOUS les codes émis ici passent au SOULIGNÉ ASCII
  // (`feiertag_entfernt`, `zuschlag_regel_geaendert`, `steuerklasse_geaendert`…).
  // Ils étaient les seuls du dépôt à porter un ESPACE : un code de journal est
  // une CLÉ, et `aktionRepli` (repli append-only de K-1676) déplie déjà `_` en
  // espace — les deux formes désignaient le même acte. Le libellé lisible est
  // dans AKTION_LABEL ; l'ancienne clé y reste, marquée « historique ».
  const vorherRef=React.useRef({});
  const journal=(aktion,ref,vorher,nachher)=>{
    const a=vorher==null||vorher===""?"—":String(vorher);
    const b=nachher==null||nachher===""?"—":String(nachher);
    if(a===b)return;
    try{logEreignis({domaene:"lohn",aktion,ref,vorher:a,nachher:b});}catch{/* le journal ne bloque jamais une saisie */}};
  const spur=(k,aktion,ref)=>({
    onFocus:e=>{vorherRef.current[k]=e.target.value;},
    onBlur:e=>{const v0=vorherRef.current[k];
      if(v0!==undefined)journal(aktion,ref,v0,e.target.value);
      delete vorherRef.current[k];}});
  const setLohnSatz=(id,key,v)=>{const L={...(sd.loehne||{})};
    L[id]={...(L[id]||{}),[key]:v===""?"":+v};
    setStammdaten({...sd,loehne:L});};
  const setMaZusatz=(id,code,v)=>{const L={...(sd.loehne||{})};
    const l={...(L[id]||{})};const z={...(l.zusaetze||{})};
    if(v==="")delete z[code];else z[code]=+v;
    l.zusaetze=z;L[id]=l;setStammdaten({...sd,loehne:L});};
  // Cahier §6 + Wortlaut 37 : le Zusatz se règle PAR CODE, dans l'app.
  const setZusatz=(code,v)=>{const Z={...(sd.funktionsZusaetze||{})};
    if(v==="")delete Z[code];else Z[code]=+v;
    setStammdaten({...sd,funktionsZusaetze:Z});};
  // Bloc 2.2/2.5 : Vertragsart et Lohnsteuerklasse — par Mitarbeiter, dans l'app.
  const setMa=(id,patch)=>setStammdaten({...sd,
    mitarbeiter:sd.mitarbeiter.map(x=>x.id===id?{...x,...patch}:x)});
  // Bloc 12 : « Tous les volumes doivent rester configurables » — les
  // Monatsstunden je Vertragsart sind nur DEFAULTS ; leer = Katalogwert,
  // das AZK-Soll folgt sofort der Einstellung.
  const setVolumen=(id,v)=>{const V={...(sd.vertragStunden||{})};
    if(v==="")delete V[id];else V[id]=+v;
    setStammdaten({...sd,vertragStunden:V});};
  const volumenVon=(v)=>{const e=+((sd.vertragStunden||{})[v.id]);
    return Number.isFinite(e)&&e>0?e:null;};
  // ============================================================
  //  03.09.2026, agents — R22 · A10 : LE SALAIRE ORPHELIN QUE PERSONNE
  //  NE REGARDAIT.
  //
  //  Second volet du n°168. La règle disait déjà tout — `verwaisteLohnsaetze`
  //  (lib/stammdaten.js:80) nomme les entrées de `loehne` qui n'appartiennent
  //  plus à aucun Mitarbeiter, et son commentaire annonce servir « au retrait,
  //  ET À DIRE ce qu'un magasin traîne déjà ». Elle n'avait pourtant AUCUN
  //  appelant hors de son banc : le magasin de production portait `{std: 18}`
  //  sous un id sans porteur, la table du dessous se dessine en parcourant
  //  `sd.mitarbeiter` — donc rien ne le montrait, rien ne pouvait l'effacer,
  //  et il repartait dans chaque export et chaque sauvegarde.
  //
  //  La section n'existe QUE s'il y a quelque chose à montrer : un magasin
  //  propre ne gagne pas un bloc vide.
  // ============================================================
  const waisen=verwaisteLohnsaetze(sd);
  const waiseZeile=(id)=>{const L=(sd.loehne||{})[id]||{};
    return{L,satz:L.std!=null&&L.std!==""?`${eurKurz(L.std)} €/h`:"—",
      feste:Object.keys(L).filter(k=>k!=="std"&&k!=="zusaetze"&&L[k]!==""&&L[k]!=null).length,
      zus:Object.keys(L.zusaetze||{}).length};};
  // Ce qui part est de l'ARGENT : le geste passe par la boîte à MOT, comme le
  // retrait d'un Mitarbeiter (n°168), et laisse sa ligne au Verlauf avec le
  // taux qui s'en va — n°158, « dix actes joués, cinq entrées au journal ».
  // `journal` se tait quand vorher===nachher ; un orphelin vide (`{}`, mesuré
  // dans le magasin du 16.08) doit malgré tout laisser sa trace, d'où l'appel
  // direct à `logEreignis`.
  const waiseEntfernen=async(id)=>{const{L,satz,feste,zus}=waiseZeile(id);
    if(!await frage({titel:tt("Wirklich löschen?"),text:id,
      // 04.09.2026, règle (1) : le mot exigé rendait le geste volontaire, mais
      // la boîte ne DISAIT pas que le taux ne revient pas. Elle le dit.
      details:`${satz}${feste?` · ${feste}× €/h`:""}${zus?` · ±${zus}`:""}\n${tt("Dieser Schritt ist unwiderruflich.")}`,
      wort:tt("LÖSCHEN")}))return;
    const Lo={...(sd.loehne||{})};delete Lo[id];
    setStammdaten({...sd,loehne:Lo});
    // 03.09.2026 (14 h) — le code passe au SOULIGNÉ. Il portait des ESPACES
    // (« verwaister stundenlohn entfernt »), seul de son espèce parmi les 296
    // autres codes du dépôt : un code de journal est une CLÉ (filtre d'écran,
    // export, `aktionRepli` qui déplie `_` en espace), pas une phrase. Le
    // libellé lisible vit désormais dans AKTION_LABEL (verlauf/aktionen.js),
    // l'ancienne clé y reste marquée « historique » pour les lignes déjà
    // écrites en production.
    logEreignis({domaene:"lohn",aktion:"verwaister_stundenlohn_entfernt",ref:{id},
      vorher:satz,nachher:null,
      details:{id,std:L.std??null,feste,zusaetze:zus}}).catch(()=>{});};
  return(<>
    <Sec n="+€" t="FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT, KEIN ALLGEMEINER FALL"
      sub="Der Zusatz hängt am MITARBEITER, nicht an der Funktion allein: er wird für jeden einzeln eingestellt (unten, Spalte ± je Mitarbeiter). Was hier steht, ist nur der AUSGANGSWERT für die, bei denen nichts Eigenes hinterlegt ist. UP, Krank, Urlaub und Feiertag erhalten NIE einen Zusatz — nackter Grundlohn.">
      <div className="table-scroll"><table className="tbl loehne">
        <thead><tr>{FUNKTIONEN.map(f=><th key={f} className="r" title={f}>{f.split(" ")[0]}<small>{f.split(" ").slice(1).join(" ")}</small></th>)}</tr></thead>
        <tbody><tr>{FUNKTIONEN.map(f=>{const code=f.split(" ")[0];
          // 03.09 (16 h) : code en souligné — le balayage lit `spur`/`pauseSpur`.
          return(<td key={f} className="r"><input className="inp cell lohn" type="number" step="0.5"
            value={(sd.funktionsZusaetze||{})[code]??""} placeholder="0"
            {...spur(`gz|${code}`,"funktions_zusatz_ausgangswert_geaendert",{funktion:f,einheit:"EUR/h"})}
            onChange={e=>setZusatz(code,e.target.value)}/></td>);})}</tr>
        {/* Combien de Mitarbeiter ont leur PROPRE valeur pour ce code : le
            chiffre dit tout de suite si la ligne du dessus décide encore de
            quelque chose, ou si elle n'est plus qu'un vestige. */}
        <tr className="lm-det">{FUNKTIONEN.map(f=>{const code=f.split(" ")[0];
          const n=Object.values(sd.loehne||{}).filter(l=>l&&l.zusaetze
            &&l.zusaetze[code]!=null&&l.zusaetze[code]!=="").length;
          return(<td key={f} className="r fns">{n?`${n}× eigen`:"—"}</td>);})}</tr></tbody>
      </table></div></Sec>
    <Sec n="h/M" t="VERTRAGSVOLUMEN (STD./MONAT) — JE VERTRAGSART"
      sub="Bloc 12: Geringfügig 36 h (SAKRA) / 40 h · Teilzeit 80/100 h (mit oder ohne Zuschläge) · Werkstudent 80 h · Vollzeit 168 h sind die Ausgangswerte — alle Volumen bleiben einstellbar. Leeres Feld = Katalogwert; das AZK-Soll aller Nachweise folgt sofort.">
      <div className="table-scroll"><table className="tbl loehne">
        <thead><tr>{VERTRAGSARTEN.map(v=><th key={v.id} className="r" title={v.label}>{v.label.split(" ")[0]}<small>{v.label.split(" ").slice(1).join(" ")}</small></th>)}</tr></thead>
        {/* 03.09 (16 h) : code en souligné — le balayage lit `spur`/`pauseSpur`. */}
        <tbody><tr>{VERTRAGSARTEN.map(v=>(<td key={v.id} className="r"><input className="inp cell lohn" type="number" step="1" min="1"
          value={(sd.vertragStunden||{})[v.id]??""} placeholder={String(v.stunden)}
          {...spur(`vol|${v.id}`,"vertragsvolumen_geaendert",{vertragsart:v.label,einheit:"h/Monat"})}
          onChange={e=>setVolumen(v.id,e.target.value)}/></td>))}</tr></tbody>
      </table></div></Sec>
    <Sec n="€/h" t="STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION"
      sub="Std. = individueller GRUNDLOHN. Leere Funktions-Felder: Grundlohn + Zusatz DIESES Mitarbeiters (± je Zeile) — nur wenn dort nichts steht, greift der Ausgangswert oben. Ein ausgefülltes Feld übersteuert alles — es IST der Endsatz.">
      <div className="kf-lt-akt no-print" style={{marginBottom:8}}>
        <input className="inp search" value={q}
          placeholder={tt("Mitarbeiter suchen …")} onChange={e=>setQ(e.target.value)}/>
        {/* Le réglage par Mitarbeiter s'ouvre pour TOUT LE MONDE d'un geste :
            « il ya pas de cas general » (08.08.2026). */}
        <button className="btn-ghost sm" onClick={()=>{setAlleZ(x=>!x);setZOffen(null);}}>
          ± {alleZ?tt("Zusätze einklappen"):tt("Zusätze aller Mitarbeiter einstellen")}</button>
      </div>
      <div className="table-scroll"><table className="tbl loehne">
        <thead><tr><th>{tt("Mitarbeiter")}</th>
          <th title={tt("Vertragsart — Monatsstunden; Überschuss/Fehl geht in das AZK")}>{tt("Vertrag")}</th>
          <th className="r" title={tt("Lohnsteuerklasse 1–6")}>{tt("StKl.")}</th>
          <th className="r">{tt("Std.")}</th>
          {FUNKTIONEN.map(f=><th key={f} className="r" title={f}>{f.split(" ")[0]}<small>{f.split(" ").slice(1).join(" ")}</small></th>)}
        </tr></thead>
        <tbody>{sd.mitarbeiter.filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase())).map(m=>{const L=(sd.loehne||{})[m.id]||{};
          return(<React.Fragment key={m.id}><tr><td className="b">{m.name}
            {/* Le barème de CE Mitarbeiter — nommé, plus caché derrière un signe. */}
            <button className="linkbtn no-print" title={tt("Funktions-Zusätze dieses Mitarbeiters einstellen")}
              onClick={()=>setZOffen(zOffen===m.id?null:m.id)}>± {tt("Zusätze")}</button>
            {L.zusaetze&&Object.keys(L.zusaetze).length>0&&<span className="wchip blue" title={tt("hat eigene Zusätze")}>±{Object.keys(L.zusaetze).length}</span>}
          </td>
            <td><select className="inp cell w-vertrag" value={m.vertrag||""}
              onChange={e=>{journal("vertragsart_geaendert",{mitarbeiter:m.name},m.vertrag,e.target.value);
                setMa(m.id,{vertrag:e.target.value||undefined});}}>
              <option value="">{tt("— kein Vertrag —")}</option>
              {VERTRAGSARTEN.map(v=><option key={v.id} value={v.id}>{v.label}{volumenVon(v)?` → ${volumenVon(v)} h`:""}</option>)}</select></td>
            {/* n°102 : les six classes portent leur libellé légal (§38b EStG) —
                la largeur est BORNÉE (classe stkl), le libellé complet vit
                dans le title et le menu déroulant. */}
            <td className="r"><select className="inp cell stkl" title={steuerklasseLabel(m.steuerklasse)||tt("Lohnsteuerklasse 1–6 (§38b EStG)")} value={m.steuerklasse||""}
              onChange={e=>{journal("steuerklasse_geaendert",{mitarbeiter:m.name},
                m.steuerklasse,e.target.value);
                setMa(m.id,{steuerklasse:e.target.value?+e.target.value:undefined});}}>
              <option value="">{tt("—")}</option>
              {STEUERKLASSEN.map(k=><option key={k} value={k}>{steuerklasseLabel(k)}</option>)}</select></td>
            {/* n282 : la colonne UZ est retiree — il n y a plus qu un regime,
                et il ne se regle plus (Wortlaut 154). */}
            {/* 03.09 (16 h) : code en souligné — le balayage lit `spur`/`pauseSpur`. */}
            <td className="r"><input className="inp cell lohn" type="number" step="0.5" value={L.std??""}
              placeholder="—" {...spur(`std|${m.id}`,"grundlohn_geaendert",{mitarbeiter:m.name,einheit:"EUR/h"})}
              onChange={e=>setLohnSatz(m.id,"std",e.target.value)}/></td>
            {/* n°133 : un champ vide HÉRITE (Grundlohn + Funktions-Zusatz) — et
                jusqu'ici il ne disait pas de quoi. `rateFor` calcule déjà, pour
                ce Mitarbeiter et cette fonction, le taux que la paie versera :
                on l'affiche là où il se règle, au lieu d'un point muet. Le
                title porte l'addition, en chiffres — donc sans phrase à
                traduire. Sans Grundlohn il n'y a rien à hériter : le point
                reste, car afficher « 0 » ferait croire à un taux de zéro. */}
            {FUNKTIONEN.map(f=>{const gesetzt=L[f]!=null&&L[f]!=="";
              const erbt=(!gesetzt&&Number(L.std||0))?rateFor(sd,m.id,f):null;
              const zu=erbt!=null?zusatzFuer(f,L,sd):0;
              // 03.09 (16 h) : code en souligné — le balayage lit `spur`/`pauseSpur`.
              return(<td key={f} className="r"><input className="inp cell lohn" type="number" step="0.5"
                value={L[f]??""} placeholder={erbt!=null?eurKurz(erbt):"·"}
                title={erbt!=null?`${eurKurz(Number(L.std))} € ${tt("geerbt")} ${zu<0?"−":"+"} ${eurKurz(Math.abs(zu))} € ${tt(satzHerkunft(sd,m.id,f).zusatzQuelle==="eigen"?"eigen":"Ausgangswert")} = ${eurKurz(erbt)} €/h`:f}
                {...spur(`fn|${m.id}|${f}`,"fester_stundensatz_geaendert",{mitarbeiter:m.name,funktion:f,einheit:"EUR/h"})}
                onChange={e=>setLohnSatz(m.id,f,e.target.value)}/></td>);})}
          </tr>
          {(alleZ||zOffen===m.id)&&<tr className="lm-det"><td colSpan={5} className="fns" style={{textAlign:"right"}}>
              ± {tt("Zusätze dieses Mitarbeiters (€/h) — leer = Ausgangswert oben")}:</td>
            {FUNKTIONEN.map(f=>{const code=f.split(" ")[0];
              // 03.09 (16 h) : code en souligné — le balayage lit `spur`/`pauseSpur`.
              return(<td key={f} className="r"><input className="inp cell lohn" type="number" step="0.5"
                value={(L.zusaetze||{})[code]??""} placeholder={String((sd.funktionsZusaetze||{})[code]??"·")}
                {...spur(`zu|${m.id}|${code}`,"funktions_zusatz_geaendert",{mitarbeiter:m.name,funktion:f,einheit:"EUR/h"})}
                onChange={e=>setMaZusatz(m.id,code,e.target.value)}/></td>);})}
          </tr>}
          </React.Fragment>);})}</tbody></table></div></Sec>
    {/* R22 · A10 (03.09.2026) — la table du dessus se dessine en parcourant
        `sd.mitarbeiter` : ce qui n'a plus de porteur n'y a JAMAIS de ligne.
        Voici les lignes qu'elle ne peut pas montrer, et le bouton qui manquait. */}
    {/* Le compte va dans le badge `n`, pas dans le titre : un titre bâti par
        interpolation ne se retrouve jamais dans le dictionnaire (I6). */}
    {waisen.length>0&&<Sec n={String(waisen.length)} t="STUNDENLÖHNE OHNE MITARBEITER"
      sub="Diese Stundensätze gehören zu keinem Eintrag der Stammdaten mehr — ein früherer Abgang hat sie zurückgelassen. Sie stehen in keiner Zeile oben und wirken auf keine Berechnung, gehen aber in jeden Export und jede Sicherung mit. Das Entfernen wird im Verlauf festgehalten.">
      <div className="table-scroll"><table className="tbl loehne">
        <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Std.")}</th>
          <th className="r">{tt("Funktionen")}</th><th className="r">{tt("Zusätze")}</th>
          <th className="r no-print" /></tr></thead>
        <tbody>{waisen.map(id=>{const{satz,feste,zus}=waiseZeile(id);
          return(<tr key={id}><td className="b">{tt("Unbekannt")}<span className="wchip red" title={id}>{id}</span></td>
            <td className="r fns">{satz}</td>
            <td className="r fns">{feste?`${feste}× €/h`:"—"}</td>
            <td className="r fns">{zus?`±${zus}`:"—"}</td>
            <td className="r no-print"><button className="edp-del" onClick={()=>waiseEntfernen(id)}>{tt("Entfernen")}</button></td></tr>);})}
        </tbody></table></div></Sec>}</>);}
function LohnSaetzeView(props){return(<div>
  <LohnSaetze data={props.data} setStammdaten={props.setStammdaten}/>
  <div className="hint">{tt("Änderungen wirken sofort auf alle Verdienst-Schätzungen (Monat & Statistik). Der Mitarbeiter sieht nur seine Netto-Arbeitsstunden — nie Geldbeträge.")}</div></div>);}

// ---------- LEISTUNGSNACHWEISE (Sakra lädt hoch · LN-Management prüft) ----------
const lnKey=(tag,bi,d)=>`${tag}|${bi}|${d}`;
function lnName(baustelle,dd,fname){
  const ext=(fname&&/\.(pdf|jpe?g|png)$/i.exec(fname))?/\.(pdf|jpe?g|png)$/i.exec(fname)[0]:".pdf";
  return`LN_${slug(baustelle)||"baustelle"}_${dd?dateLabel(dd).replace(/\D+/g,"-"):"datum"}${ext}`;}
function LNView({data,week,wi,updateWeek,lnState,setLnState,msgs,setMsgs,toast,drole}){
  const[seg,setSeg]=useState("woche");
  const[seen,setSeen]=useState(new Set());
  if(!week&&seg==="woche")return<Empty>{tt("Keine Woche vorhanden.")}</Empty>;
  const E=week?weekEinsaetze(week):[];
  const rows=[];
  if(week)week.blocks.forEach((b,bi)=>{const title=b.titles.find(Boolean)||("Baustelle "+(bi+1));
    for(let d=0;d<7;d++){const D=b.days[d];
      if(!(D.uhrzeit||D.kunde||D.anr))continue;
      const team=E.filter(e=>e.block===bi&&e.tag===d);
      if(!team.length)continue;
      const sak=team.find(e=>isSakraFn(e.funktion));
      const rec0=lnState[lnKey(week.tag,bi,d)];
      // ------------------------------------------------------------
      //  12.08 · DÉFAUT n°96 (suite) — LE n°50 AVAIT UN QUATRIÈME LECTEUR.
      //
      //  Cet écran « Klassisch » lisait le rec BRUT du jour, sans jamais
      //  consulter le Leistungszeitraum accepté ni son horodatage. Mesuré en
      //  production, au même instant, sur FINALTEST-BAU-001 · Mo 10.08 :
      //    · box            → « ✓ AKZEPTIERT · MO ✓ DI ✓ »
      //    · Dateien        → « … v3.png · Akzeptiert »
      //    · Sakra-Qualität → akzeptiert 1 (après le n°96)
      //    · **Klassisch**  → « abgelehnt (Unleserlich / schlechte Qualität) »
      //  Le Verlauf tranche : « LN abgelehnt », puis « LN-Zeitraum akzeptiert
      //  (Vorschlag) · 10.8.2026, 17:23:39 ». La dernière décision fait foi.
      // ------------------------------------------------------------
      const boxRec=lnState[boxKey(week.tag,bi)]||null;
      const boxDeckt=!!(boxRec&&boxRec.bestaetigt&&(!Array.isArray(boxRec.tage)||boxRec.tage.includes(d)));
      const boxNeuer=boxDeckt&&String(boxRec.ts||"")>String((rec0&&rec0.ts)||"");
      const recEff=boxNeuer?{...(rec0||{}),st:"geprueft",ts:boxRec.ts,wer:(rec0&&rec0.wer)||""}:rec0;
      rows.push({bi,d,title,dd:dayDate(week.monday,d),team,sak:sak?sak.name:"",D,
        rec:recEff||(isX(D.ln)?{st:"excel"}:null)});}});
  const setRec=(bi,d,rec)=>setLnState({...lnState,[lnKey(week.tag,bi,d)]:rec});
  const lnNotify=(r,ok,motiv)=>{const wer=(r.rec&&r.rec.wer)||r.sak||(r.team[0]&&r.team[0].name);
    const m=wer&&maByName(data.stammdaten,wer);if(!m)return;
    const L=m.sprache||"de";
    const wo=`${r.title} · ${ttFor(L,DAYS[r.d])}${r.dd?" "+dateLabel(r.dd):""}`;
    const text=ok?`✅ ${ttFor(L,"Dein Leistungsnachweis wurde geprüft und akzeptiert")} · ${wo} — ${ttFor(L,"danke!")}`
                 :`❌ ${ttFor(L,"Dein Leistungsnachweis wurde abgelehnt")} · ${wo}${motiv?`: ${motiv}`:""} — ${ttFor(L,"bitte neu hochladen.")}`;
    setMsgs([...msgs,{id:uid(),maId:m.id,name:m.name,from:"dispo",von:DROLE_LABEL[drole]||"LN-Management",topic:"ln",
      text,ts:new Date().toISOString(),rd:true,rm:false}]);};
  const waErhalten=(r)=>{setRec(r.bi,r.d,{st:"whatsapp",wer:(r.rec&&r.rec.wer)||"",ts:new Date().toISOString()});
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="X";});
    lnNotify(r,true);
    lnLog(r,"ln_erhalten");
    toast(tt("LN als per WhatsApp erhalten markiert ✓"));};
  const sakraAn=(title,dd,team,sakName)=>{const ziel=sakName?team.filter(e=>e.name===sakName):team;
    const now=new Date().toISOString();const add=[];
    ziel.forEach(e=>{const m=maByName(data.stammdaten,e.name);if(!m)return;
      add.push({id:uid(),maId:m.id,name:e.name,from:"dispo",topic:"ln",
        text:`📄 LN fehlt: ${title} · ${dd?dateLabel(dd):""} — bitte den Leistungsnachweis in der App hochladen oder ein Foto an die Disposition senden. Danke!`,ts:now,rd:true,rm:false});});
    if(add.length){setMsgs([...(msgs||[]),...add]);toast(`Nachricht an ${sakName||add.length+" Teammitglieder"} gesendet`);}
    else toast(tt("Kein Mitarbeiter gefunden"),"warn");};
  const sakraMsg=(r)=>sakraAn(r.title,r.dd,r.team,r.sak);
  // ============================================================
  //  04.09.2026, ronde ABC — `lnEntscheider` ÉCRIT EN DUR DANS L'ÉCRAN.
  //  Le domaine `ln` est entré dans `SCHREIB_BEREICHE` à la ronde 7 : la
  //  Geschäftsführung peut désormais RÉGLER qui décide d'un Leistungsnachweis.
  //  Cet écran-ci lisait encore une liste gravée `["master","chefin","lnb"]` —
  //  la surcharge cochée dans les Stammdaten n'y arrivait pas : on cochait
  //  une case qui ne changeait rien, ce qui est pire qu'une case absente.
  //  La liste standard du domaine est EXACTEMENT la même : personne ne gagne
  //  ni ne perd un droit ici ; ce qui change, c'est que le réglage compte.
  // ============================================================
  const lnRechte=(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null;
  const lnDarf=darfSchreiben("ln",drole,lnRechte);
  const lnMustRead=(r)=>r.rec&&r.rec.fileId&&!seen.has(lnKey(week.tag,r.bi,r.d));
  const lnAblehnungZaehlen=(r,motiv)=>{
    const anzahl=((r.rec&&r.rec.anzahlAblehnungen)||0)+1;
    if(anzahl>=LN_ESKALATION_SCHWELLE)
      notificationsRepository.sende({an:"dispo:teamleiter",typ:"ln_eskalation",
        prioritaet:"kritisch",id:`ln-eskalation:${lnKey(week.tag,r.bi,r.d)}`,
        titel:`LN ${anzahl}× abgelehnt — Eskalation`,
        text:`${r.title||"Baustelle"}${((r.rec&&r.rec.wer)||r.sak)?" · "+((r.rec&&r.rec.wer)||r.sak):""}${motiv?" — "+motiv:""}.`,
        ziel:{view:"ln"}}).catch(e=>console.warn("[ln] eskalation",e));
    // 05.09 · S06 — DÈS LE PREMIER REFUS. Mesuré à l'écran : `Koordination`
    // « vide de toute escalade LN », cloches einsatzleiter/projektmanager
    // muettes. Le seuil ci-dessus (2×) traite la QUALITÉ RÉPÉTÉE d'un
    // déposant ; un refus, lui, est un fait qui doit atteindre tout de suite
    // ceux qui peuvent le traiter — celui qui connaît le terrain et celui qui
    // décide d'un Nachtrag. Une PROPOSITION ouverte, jamais une décision.
    lnAblehnungEskalieren({key:lnKey(week.tag,r.bi,r.d),baustelle:r.title||"",
      wer:(r.rec&&r.rec.wer)||r.sak||"",motiv:motiv||"",anzahl,
      akteur:lnAkteur(),datum:r.dd?dateLabel(r.dd):null})
      .catch(e=>console.warn("[ln] eskalation-koordination",e));
    return anzahl;
  };
  const lnLog=(r,aktion,grund)=>{
    try{
      // LE DOMAINE N EST PAS UN DETAIL — il DECIDE qui verra la ligne.
      // `verlaufListe(domaene)` filtre sur `e.domaene === domaene`, et la vue
      // du LN demande "ln". Le module y arrive parce qu il enveloppe la lib
      // (`managementRepository.js:53` injecte `domaene:"ln"`) ; ici on appelle
      // la version BRUTE, qui retombe sur "app". Premiere version de ce
      // correctif : l evenement etait bien ecrit — et invisible. Le
      // declencheur ne suffit pas si la valeur atterrit hors de portee.
      logEreignis({aktion,domaene:"ln",ref:lnKey(week.tag,r.bi,r.d),
        ...(grund?{grund}:{}),
        details:{baustelle:r.title||null,wer:(r.rec&&r.rec.wer)||r.sak||null,
          tag:r.dd||null,quelle:"wochentabelle"}})
        .catch(e=>console.warn("[ln] verlauf",e));
    }catch(e){console.warn("[ln] verlauf",e);}
  };
  const LN_STATI=[["","fehlt"],["hochgeladen","hochgeladen"],["digital","digital erfasst"],["whatsapp","per WhatsApp erhalten"],["geprueft","geprüft ✓"],["abgelehnt","abgelehnt"]];
  // ============================================================
  //  04.09.2026 — ENTSCHEIDUNGEN-OHNE-RÜCKWEG, §10 : DEUX CHEMINS POUR LA
  //  MÊME DÉCISION, DONT UN MUET.
  //
  //  MESURÉ (ronde 6, section « app-jsx ») : ce <select> faisait passer un LN
  //  de `geprueft` à N'IMPORTE QUEL autre statut — « fehlt » compris — SANS
  //  motif, SANS ligne de Verlauf « akzeptanz zurückgenommen », SANS cloche au
  //  déposant et SANS verrou de mois clos. Pendant ce temps la VRAIE porte
  //  existait, avec ses quatre gardes : `lnManagementRepository.
  //  akzeptanzZuruecknehmen` (managementRepository.js:181), branchée sur
  //  l'écran LN-Management (hooks.js:266) et sur lui seul.
  //
  //  On ne retire pas le <select> — il reste le chemin normal des statuts qui
  //  n'ont rien décidé (fehlt → hochgeladen → digital …). On lui retire LA
  //  SEULE transition qui défait une décision : partir de « geprüft ». Celle-là
  //  passe désormais par la porte, comme dans l'autre écran.
  //
  //  Le motif est obligatoire (`frage`, eingabe pflicht) ; le mois clos est
  //  refusé PAR LA PORTE (`lnMonatVerriegelt`) et son message remonte tel quel
  //  au toast — une seule autorité de mot pour un seul fait.
  // ============================================================
  const lnAkteur=()=>{const a=verlaufAkteur();return (a&&a.name)||DROLE_LABEL[drole]||"LN-Management";};
  const akzeptanzZurueck=async(r)=>{
    const key=lnKey(week.tag,r.bi,r.d);
    const wer=(r.rec&&r.rec.wer)||r.sak||(r.team[0]&&r.team[0].name)||null;
    const m=wer&&maByName(data.stammdaten,wer);
    const a=await frage({titel:tt("Akzeptanz dieses LN zurücknehmen?"),gefahr:false,
      text:`${r.title||"—"}${r.dd?" · "+dateLabel(r.dd):""}`,
      details:tt("Der Nachweis geht zurück auf « eingereicht ». Nichts wird gelöscht — wer akzeptiert hatte, bleibt im Verlauf."),
      eingabe:{label:tt("Grund (Pflicht)"),pflicht:true,mehrzeilig:true},
      okLabel:tt("Zurücknehmen")});
    if(!a||!a.ok)return;
    try{
      const res=await lnManagementRepository.akzeptanzZuruecknehmen({key,rec:r.rec,grund:a.text,
        akteur:lnAkteur(),rolle:drole,
        schreibRechte:(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null,
        monat:r.dd?monthKey(r.dd):null,baustelle:r.title,wer,maId:(m&&m.id)||null,
        sprache:(m&&m.sprache)||"de"});
      if(res&&res.ln)setLnState(res.ln);
      // Le crochet du jour retombe : le LN n'est plus acquis.
      updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="";});
      toast(tt("Akzeptanz zurückgenommen — der LN ist wieder zu prüfen."));
    }catch(err){toast(err&&err.message?err.message:schreibFehlerText(err),"err");}};
  const setStatus=(r,st)=>{
    // LE CHEMIN MUET EST FERMÉ : sortir de « geprüft », c'est défaire une
    // décision, et cela ne se fait que par la porte qui parle.
    if(r.rec&&r.rec.st==="geprueft"&&st!=="geprueft"){
      akzeptanzZurueck(r).catch(e=>console.warn("[ln] akzeptanz-zurueck",e));return;}
    if((st==="geprueft"||st==="abgelehnt")&&lnMustRead(r))return toast("Bitte zuerst den Nachweis öffnen","warn");
    // ============================================================
    //  05.09.2026 · S06 — LE SECOND CHEMIN MUET DU MÊME ÉCRAN.
    //
    //  Le bouton « ablehnen » (juste en dessous) demande le motif, l'exige et
    //  l'envoie au déposant : c'est la correction du n°27 — « valider sans lire
    //  accusait le déposant d'un défaut qu'on n'avait pas constaté ». Ce
    //  <select>, lui, écrivait `motiv:"unleserlich / unvollständig"` EN DUR
    //  quand aucun motif n'existait : sans dialogue, sans question, sans que
    //  personne n'ait constaté quoi que ce soit — puis expédiait cette
    //  accusation inventée dans la cloche du Sakra et dans le Verlauf.
    //
    //  S06 demande l'inverse exact : « Tobias met le LN en abgelehnt AVEC LE
    //  MOTIF DU CLIENT », et le Verlauf doit porter « le motif du client ».
    //  Un motif fabriqué par l'app n'est pas le motif du client.
    //
    //  Même remède que pour « sortir de geprüft » quatre lignes plus haut : on
    //  ne retire pas l'entrée du menu, on la fait passer PAR LA PORTE QUI
    //  PARLE. Une seule décision, un seul chemin.
    // ============================================================
    if(st==="abgelehnt"){ablehnen(r).catch(e=>console.warn("[ln] ablehnen",e));return;}
    if(!st){const n={...lnState};delete n[lnKey(week.tag,r.bi,r.d)];setLnState(n);
      updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="";});toast(tt("Status gesetzt: fehlt"));return;}
    const rec={...(r.rec&&r.rec.st!=="excel"?r.rec:{}),st,wer:(r.rec&&r.rec.wer)||"",
      ts:new Date().toISOString(),pruefer:DROLE_LABEL[drole]||"LN"};
    // « abgelehnt » ne passe plus ici (voir le bloc S06 ci-dessus) : le motif
    // inventé et ses trois branches sont partis avec le chemin muet.
    setRec(r.bi,r.d,rec);
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln=(st==="geprueft"||st==="whatsapp")?"X":"";});
    if(st==="geprueft"||st==="whatsapp")lnNotify(r,true);
    if(st==="geprueft")lnLog(r,"ln_akzeptiert");
    else if(st==="whatsapp")lnLog(r,"ln_erhalten");
    toast(tt("LN-Status gespeichert"));};
  const pruefen=(r)=>{if(lnMustRead(r))return toast("Bitte zuerst den Nachweis öffnen","warn");setRec(r.bi,r.d,{...(r.rec||{}),st:"geprueft",pruefTs:new Date().toISOString(),pruefer:DROLE_LABEL[drole]||"LN"});
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="X";});
    lnNotify(r,true);
    lnLog(r,"ln_akzeptiert");
    toast(tt("LN geprüft — LN-Haken gesetzt"));};
  const ablehnen=async(r)=>{if(lnMustRead(r))return toast("Bitte zuerst den Nachweis öffnen","warn");
    // Le prompt proposait « unleserlich / unvollständig » PRÉ-REMPLI : valider
    // sans lire accusait le déposant d'un défaut qu'on n'avait pas constaté.
    // C'est la faute du n°27, en plus discret. Le champ part vide, et il est
    // obligatoire — le motif part chez celui qui a déposé le Nachweis.
    const a=await frage({titel:tt("Leistungsnachweis ablehnen?"),
      // 05.09 · S06 — LE DIALOGUE NE DISAIT PAS QUEL NACHWEIS. `r.baustelle`
      // et `r.datum` n'existent sur AUCUNE ligne de cet écran : les `rows`
      // portent `title` et `dd` (construction ~l.7712). La question posée
      // avant de refuser affichait donc « — », sans chantier ni date, à un
      // homme qui a douze lignes sous les yeux. Refuser le mauvais LN était à
      // un clic. Les deux vrais champs, plus le Sakra concerné.
      text:`${r.title||"—"}${r.dd?" · "+dateLabel(r.dd):""}`,
      details:((r.rec&&r.rec.wer)||r.sak)||undefined,
      eingabe:{label:"Grund der Ablehnung (geht an den Uploader)",pflicht:true,mehrzeilig:true,
        platzhalter:tt("z. B. unleserlich, unvollständig …")},
      okLabel:tt("Ablehnen")});
    if(!a||!a.ok)return;
    const motiv=a.text;
    const anzahl=lnAblehnungZaehlen(r,motiv);
    setRec(r.bi,r.d,{...(r.rec||{}),st:"abgelehnt",motiv,anzahlAblehnungen:anzahl,pruefTs:new Date().toISOString()});
    updateWeek(wi,w=>{w.blocks[r.bi].days[r.d].ln="";});
    lnNotify(r,false,motiv);
    lnLog(r,"ln_abgelehnt",motiv);
    toast(tt("Abgelehnt — Uploader informiert"));};
  const download=async(r)=>{if(!r.rec||!r.rec.fileId)return;setSeen(s=>new Set(s).add(lnKey(week.tag,r.bi,r.d)));
    const f=await getFile(r.rec.fileId);
    if(!f)return toast(tt("Datei nicht gefunden (evtl. freigegeben)"),"err");
    downloadDataUrl(lnName(r.title,r.dd,f.name),f.data);};
  const anmahnen=async()=>{const off=rows.filter(r=>!r.rec||r.rec.st==="abgelehnt");
    if(!off.length)return toast(tt("Nichts anzumahnen"),"warn");
    if(!await frage({titel:tt("Fehlende LN anmahnen?"),gefahr:false,
      text:`${off.length} ${tt("Erinnerung(en) gehen per App-Mitteilung an Sakra bzw. Team.")}`,
      details:[...new Set(off.map(r=>r.title).filter(Boolean))].join(", ")||undefined,
      okLabel:tt("Anmahnen")}))return;
    const now=new Date().toISOString();const add=[];
    off.forEach(r=>{const ziele=r.sak?[r.sak]:[...new Set(r.team.map(e=>e.name))];
      ziele.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
        add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"ln",
          text:`📄 LN fehlt · ${r.title} · ${tt(DAYS[r.d])}${r.dd?" "+dateLabel(r.dd):""} — bitte hochladen oder „digital erfasst“ markieren.`,ts:now,rd:true,rm:false});});});
    setMsgs([...msgs,...add]);toast(`${add.length} Erinnerung(en) gesendet`);};
  const stChip=(rec)=>{if(!rec)return<span className="wchip" style={{background:C.redSoft,color:C.red}}>{tt("fehlt")}</span>;
    if(rec.st==="geprueft")return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{tt("✓ geprüft")}{rec.fileId?"":tt("· digital")}</span>;
    if(rec.st==="abgelehnt")return<span className="wchip" style={{background:C.redSoft,color:C.red}}>{tt("abgelehnt")}</span>;
    if(rec.st==="digital")return<span className="wchip" style={{background:"#E7EEF6",color:C.blue}}>{tt("digital erfasst")}</span>;
    if(rec.st==="whatsapp")return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{tt("✓ per WhatsApp erhalten")}</span>;
    if(rec.st==="excel")return<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{tt("✓ liegt vor (Excel/WhatsApp)")}</span>;
    return<span className="wchip" style={{background:C.amberSoft,color:C.amber}}>{tt("hochgeladen")}</span>;};
  // Verlauf über alle Wochen
  const verlauf=[];
  data.weeks.forEach((w,i)=>{w.blocks.forEach((b,bi)=>{const title=b.titles.find(Boolean)||("Baustelle "+(bi+1));
    for(let d=0;d<7;d++){const rec=lnState[lnKey(w.tag,bi,d)];
      if(rec)verlauf.push({tag:w.tag,wi:i,bi,d,title,dd:dayDate(w.monday,d),rec});}});});
  // ohne LN / ohne RE (Woche) — direkt bearbeitbar
  const BD=week?blockDays(week):[];
  const setFlag=(b,flag,val)=>updateWeek(wi,w=>{w.blocks[b.block].days[b.tag][flag]=val?"X":"";});
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="woche"?"on":""} onClick={()=>setSeg("woche")}>{tt("Woche")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Verlauf")}</button></div>
      {seg==="woche"&&<button className="btn-dark" onClick={anmahnen}>{tt("⏰ Fehlende anmahnen")}</button>}
      {seg==="woche"&&<div className="conf-pill">{rows.filter(r=>r.rec&&(r.rec.st==="geprueft")).length}/{rows.length} {tt("geprüft")}</div>}
    </div>
    {seg==="woche"&&<>
    <Sec n="LN" t={`LEISTUNGSNACHWEISE · ${week.tag}`}
      sub="Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.">
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Sakra / Team")}</th><th>{tt("Status")}</th><th>{tt("von")}</th><th/></tr></thead>
        <tbody>{rows.map((r,i)=>(<tr key={i}>
          <td style={{whiteSpace:"nowrap"}}>{tt(DAYS_S[r.d])} {r.dd?dateLabel(r.dd):""}</td>
          <td className="b">{r.title}</td>
          <td className="fns">{r.sak?("⭐ "+r.sak):r.team.map(e=>e.name.split(" ")[0]).join(", ")}</td>
          <td>{stChip(r.rec)}{r.rec&&r.rec.st==="abgelehnt"&&r.rec.motiv&&<span className="fns" style={{marginLeft:6}}>({r.rec.motiv})</span>}</td>
          <td className="fns">{r.rec?`${r.rec.wer||""} · ${r.rec.ts?new Date(r.rec.ts).toLocaleDateString(activeLocale()):""}`:"—"}</td>
          <td className="r" style={{whiteSpace:"nowrap"}}>
            {r.rec&&r.rec.fileId&&<button className="linkbtn" onClick={()=>download(r)}>⬇ {lnName(r.title,r.dd,r.rec.fname)}</button>}
            {lnDarf&&
              <select className="inp cell ln-st" style={{width:"auto",marginRight:6}} value={r.rec&&r.rec.st!=="excel"?r.rec.st:(r.rec?"whatsapp":"")}
                onChange={e=>setStatus(r,e.target.value)} title={tt("Status wählen")}>
                {LN_STATI.map(([v,l])=><option key={v} value={v}>{tt(l)}</option>)}</select>}
            {(!r.rec||["hochgeladen","digital","abgelehnt"].includes(r.rec.st))&&lnDarf&&
              <button className="linkbtn" style={{marginLeft:4,color:C.green}} onClick={()=>waErhalten(r)}>{tt("📱 per WhatsApp erhalten ✓")}</button>}
            {/* n°209 : UN VERROU MUET N EST PAS UN VERROU JUSTE.
                `pruefen` et `ablehnen` portent tous deux la garde
                `if(lnMustRead(r))return toast("Bitte zuerst den Nachweis
                oeffnen")` — mais leur bouton est `disabled`, et un bouton
                desactive n emet pas de clic : le message etait ecrit et
                INATTEIGNABLE. Le voisin correct existe deja dans le module
                LN (`LnManagementView.jsx:351`), qui affiche « zuerst
                oeffnen » en ambre des que le verrou tombe. On reprend SA
                convention, mot pour mot. */}
            {lnMustRead(r)&&<span className="fns" style={{color:C.amber,marginLeft:8}}>· {tt("zuerst öffnen")}</span>}
            {r.rec&&!["geprueft","excel","whatsapp"].includes(r.rec.st)&&<button className="linkbtn" style={{marginLeft:8}} disabled={lnMustRead(r)} title={lnMustRead(r)?tt("Bitte zuerst den Nachweis öffnen"):undefined} onClick={()=>pruefen(r)}>{tt("✓ geprüft")}</button>}
            {(!r.rec||["hochgeladen","digital","abgelehnt"].includes(r.rec.st))&&r.team.length>0&&
              <button className="linkbtn" style={{marginLeft:8}} onClick={()=>sakraMsg(r)}>📨 {r.sak?tt("Sakra anschreiben"):tt("Team anschreiben")}</button>}
            {r.rec&&!["abgelehnt","excel"].includes(r.rec.st)&&<button className="linkbtn" style={{marginLeft:8,color:C.red}} disabled={lnMustRead(r)} title={lnMustRead(r)?tt("Bitte zuerst den Nachweis öffnen"):undefined} onClick={()=>ablehnen(r)}>{tt("ablehnen")}</button>}
          </td></tr>))}
        </tbody></table></div>
      {!rows.length&&<Empty>{tt("Keine Einsätze in dieser Woche.")}</Empty>}
    </Sec>
    <div className="cock-cols">
    <Sec n="07" t="OHNE LN — DIREKT BEARBEITEN" sub="Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.">
      {BD.filter(x=>!x.ln).length?BD.filter(x=>!x.ln).map((b,i)=>{
        const team=E.filter(e=>e.block===b.block&&e.tag===b.tag);
        const sak=team.find(e=>isSakraFn(e.funktion));
        return(<div key={i} className="drow"><span className="b w150">{b.name}</span><span>{tt(DAYS_S[b.tag])}</span>
          <span className="grow fns">{b.kunde}{sak?` · ⭐ ${sak.name}`:""}</span>
          {team.length>0&&<button className="linkbtn" onClick={()=>sakraAn(b.name,dayDate(week.monday,b.tag),team,sak?sak.name:"")}>📨 {sak?tt("Sakra anschreiben"):tt("Team anschreiben")}</button>}
          <button className="linkbtn" onClick={()=>setFlag(b,"ln",true)}>{tt("LN setzen ✓")}</button></div>);})
        :<div className="okrow">{I.check}<span>{tt("Alle LN vollständig.")}</span></div>}</Sec>
    <Sec n="08" t="OHNE RE (RECHNUNGSFREIGABE) — DIREKT BEARBEITEN">
      {BD.filter(x=>!x.re).length?BD.filter(x=>!x.re).map((b,i)=>(
        <div key={i} className="drow"><span className="b w150">{b.name}</span><span>{tt(DAYS_S[b.tag])}</span>
          <span className="grow fns">{b.kunde}</span>
          <button className="linkbtn" onClick={()=>setFlag(b,"re",true)}>{tt("RE setzen ✓")}</button></div>))
        :<div className="okrow">{I.check}<span>{tt("Alle RE gesetzt.")}</span></div>}</Sec>
    </div></>}
    {seg==="verlauf"&&<Sec n="⟲" t={`LN-VERLAUF — ALLE WOCHEN (${verlauf.length})`}>
      {verlauf.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Woche")}</th><th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("Status")}</th><th>{tt("von")}</th><th/></tr></thead>
        <tbody>{verlauf.sort((a,b)=>b.tag.localeCompare(a.tag)).map((v,i)=>(<tr key={i}>
          <td className="mono">{v.tag}</td><td>{tt(DAYS_S[v.d])} {v.dd?dateLabel(v.dd):""}</td>
          <td className="b">{v.title}</td><td>{stChip(v.rec)}</td>
          <td className="fns">{v.rec.wer||""}</td>
          <td className="r">{v.rec.fileId&&!v.rec.freigegeben&&<button className="linkbtn" onClick={async()=>{
            const f=await getFile(v.rec.fileId);if(!f)return toast(tt("Datei nicht gefunden"),"err");
            downloadDataUrl(lnName(v.title,v.dd,f.name),f.data);}}>{tt("⬇ herunterladen")}</button>}
            {v.rec.freigegeben&&<span className="fns">{tt("Datei freigegeben")}</span>}</td></tr>))}
        </tbody></table></div>:<Empty>{tt("Noch keine LN erfasst.")}</Empty>}
    </Sec>}
  </div>);
}

// ---------- SPEICHER — Übersicht & Freigeben (Dateien löschen, Nachweis-Metadaten bleiben) ----------
function SpeicherView({lnState,setLnState,antraege,setAntraege,lohn,setLohn,qualis,toast,drole}){
  const vollzugriff=["master","chefin"].includes(drole||"");
  const[sizes,setSizes]=useState(null);
  const[busy,setBusy]=useState(false);
  const wochenLN={};
  Object.entries(lnState).forEach(([k,rec])=>{if(!rec||!rec.fileId||rec.freigegeben)return;
    const tag=k.split("|")[0];(wochenLN[tag]=wochenLN[tag]||[]).push({k,rec});});
  const auAlt=antraege.filter(a=>a.fileId&&!a.freigegeben);
  const lohnD=lohn.filter(l=>l.fileId&&!l.freigegeben);
  const qualisD=(qualis||[]).filter(q=>q.fileId);
  // ============================================================
  //  TEST 11 · DÉFAUT n°171 — « BELEGT (DATEIEN GESAMT) » N'ÉTAIT PAS UN TOTAL.
  //
  //  Cet écran énumérait QUATRE catégories écrites à la main (LN, AU, Lohn,
  //  Qualis) et appelait la somme « total ». Or SEIZE écrans déposent des
  //  fichiers par la même porte, `saveFile` : matériel, todo, verwaltung,
  //  demandes, carburant, panneau d'affichage, parc, boîte de chantier,
  //  coordination, chat… Mesuré le 16.08 : le Datencenter portait une pièce
  //  jointe de demande de carburant, et cet écran affichait 0 KB.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit : `saveFile` tient
  //  DÉJÀ `state:fileindex`, la liste de tout ce qui est stocké (posée le
  //  23.07 pour la sauvegarde, faute d'API de listage). La vérité était là ;
  //  l'inventaire regardait ailleurs.
  //
  //  On lit donc l'INDEX, réunion faite avec les quatre catégories connues —
  //  ainsi rien ne manque, et un écran ajouté demain compte tout seul. Un id
  //  dont le binaire n'existe plus (l'index ne se purge pas) ne compte pas :
  //  on ne facture pas un fichier absent.
  // ============================================================
  const messen=async()=>{setBusy(true);
    try{const m={};let tot=0,n=0,sonstige=0,sonstigeB=0;
      const bekannt=new Set([...Object.values(wochenLN).flat().map(x=>x.rec.fileId),
        ...auAlt.map(a=>a.fileId),...lohnD.map(l=>l.fileId),...qualisD.map(q=>q.fileId)].filter(Boolean));
      let index=[];try{const i=await sGet("state:fileindex",[]);if(Array.isArray(i))index=i;}catch{/* index absent */}
      for(const fid of [...new Set([...bekannt,...index])]){
        const f=await getFile(fid);if(!f||!f.data)continue;
        const b=Math.round(f.data.length*0.75);m[fid]=b;tot+=b;n++;
        if(!bekannt.has(fid)){sonstige++;sonstigeB+=b;}}
      m.__tot=tot;m.__n=n;m.__sonstige=sonstige;m.__sonstigeB=sonstigeB;setSizes(m);}
    finally{setBusy(false);}};
  const fmtB=(b)=>b>1048576?(b/1048576).toFixed(1)+" MB":Math.round(b/1024)+" KB";
  const freigebenWoche=async(tag)=>{const list=wochenLN[tag]||[];
    const off=list.filter(x=>x.rec.st!=="geprueft");
    if(off.length&&!await frage({titel:tt("Nicht geprüfte LN freigeben?"),
      text:`${off.length} ${tt("LN dieser Woche sind NICHT geprüft.")}`,
      okLabel:tt("Trotzdem freigeben")}))return;
    // Les fichiers partent pour de bon : mot exigé.
    if(!await frage({titel:tt("LN-Dateien endgültig löschen?"),
      text:`${list.length} ${tt("Datei(en) der Woche")} ${tag}`,
      details:tt("Status & Namen bleiben erhalten."),wort:tt("LÖSCHEN")}))return;
    const ns={...lnState};
    for(const x of list){await sSet("file:"+x.rec.fileId,null);
      ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}
    setLnState(ns);toast(`Woche ${tag}: Speicher freigegeben`);};
  const freigebenAU=async()=>{if(!auAlt.length)return;
    if(!await frage({titel:tt("AU-Dateien endgültig löschen?"),text:`${auAlt.length} ${tt("Datei(en)")}`,
      details:tt("Anträge & Entscheidungen bleiben.")+"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    for(const a of auAlt)await sSet("file:"+a.fileId,null);
    setAntraege(antraege.map(a=>a.fileId?{...a,fileId:null,freigegeben:true}:a));
    toast(tt("AU-Dateien freigegeben"));};
  const freigebenLohn=async()=>{if(!lohnD.length)return;
    if(!await frage({titel:tt("Lohnabrechnungs-Dateien endgültig löschen?"),text:`${lohnD.length} ${tt("Datei(en)")}`,
      details:tt("Einträge bleiben sichtbar.")+"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    for(const l of lohnD)await sSet("file:"+l.fileId,null);
    setLohn(lohn.map(l=>l.fileId?{...l,fileId:null,freigegeben:true}:l));
    toast(tt("Lohn-Dateien freigegeben"));};
  // Tout supprimer d'un coup (uploads reçus visibles pour ce rôle)
  const freigebenAlle=async()=>{const lnAll=Object.values(wochenLN).flat();
    const n=lnAll.length+(vollzugriff?auAlt.length+lohnD.length:0);
    if(!n)return toast(tt("Keine Dateien zum Löschen"),"warn");
    if(!await frage({titel:tt("ALLE empfangenen Upload-Dateien endgültig löschen?"),text:`${n} ${tt("Datei(en)")}`,
      // 04.09.2026, règle (1) : son frère `freigebenWoche` disait « endgültig »,
      // le geste de MASSE ne le disait pas. L'incohérence est levée.
      details:tt("Status, Namen & Nachweise bleiben erhalten.")+"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    const ns={...lnState};for(const x of lnAll){await sSet("file:"+x.rec.fileId,null);ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}setLnState(ns);
    if(vollzugriff){for(const a of auAlt)await sSet("file:"+a.fileId,null);setAntraege(antraege.map(a=>a.fileId?{...a,fileId:null,freigegeben:true}:a));
      for(const l of lohnD)await sSet("file:"+l.fileId,null);setLohn(lohn.map(l=>l.fileId?{...l,fileId:null,freigegeben:true}:l));}
    setSizes(null);toast(tt("Alle Upload-Dateien gelöscht"));};
  // Vider le cache local + recharger (les données de la base restent intactes)
  const clearCache=async()=>{if(!await frage({titel:tt("App-Cache leeren und neu laden?"),gefahr:false,
    text:tt("Deine Daten in der Datenbank bleiben erhalten."),okLabel:tt("Leeren & neu laden")}))return;
    try{Object.keys(localStorage).forEach(k=>{if(/^(app:|state:|plan:|file:|josan)/i.test(k))localStorage.removeItem(k);});}catch{}
    location.reload();};
  return(<div>
    <Sec n="💾" t="SPEICHER-ÜBERSICHT" sub="Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten."
      actions={<button className="linkbtn" onClick={messen} disabled={busy}>{busy?tt("messe …"):(sizes?tt("↻ neu messen"):tt("Größen messen"))}</button>}>
      {sizes&&<div className="kpis"><Kpi l="Belegt (Dateien gesamt)" v={fmtB(sizes.__tot||0)} c={C.prim}/>
        <Kpi l="LN-Dateien" v={Object.values(wochenLN).flat().length}/>
        <Kpi l="AU-Dateien" v={auAlt.length}/><Kpi l="Lohn-Dateien" v={lohnD.length}/>
        {/* n°171 : ce que les AUTRES écrans ont déposé — carburant, matériel,
            chat, parc… Sans cette case, ces fichiers pesaient sans se voir. */}
        <Kpi l="Dateien aus anderen Bereichen" v={sizes.__sonstige||0}
          ic={sizes.__sonstigeB?fmtB(sizes.__sonstigeB):null} c={sizes.__sonstige?C.amber:null}/></div>}
      <h4 style={{margin:"14px 0 6px",fontSize:"var(--fs-sm)",letterSpacing:".5px"}}>{tt("LEISTUNGSNACHWEISE JE WOCHE")}</h4>
      {Object.keys(wochenLN).length?Object.entries(wochenLN).sort((a,b)=>a[0].localeCompare(b[0])).map(([tag,list])=>(
        <div key={tag} className="drow"><span className="b w150">{tag}</span>
          <span className="fns">{list.length} {tt("Datei(en)")}{sizes?` · ${fmtB(list.reduce((s,x)=>s+(sizes[x.rec.fileId]||0),0))}`:""}</span>
          <span className="grow"/>
          <button className="linkbtn" onClick={()=>freigebenWoche(tag)}>{tt("Dateien freigeben")}</button></div>))
        :<Empty>{tt("Keine LN-Dateien gespeichert.")}</Empty>}
      {vollzugriff&&<h4 style={{margin:"14px 0 6px",fontSize:"var(--fs-sm)",letterSpacing:".5px"}}>{tt("WEITERE DATEIEN")}</h4>}
      {!vollzugriff&&<div className="hint">{tt("AU- und Lohn-Dateien verwaltet die Geschäftsführung.")}</div>}
      {vollzugriff&&<>
      <div className="drow"><span className="b w150">{tt("AU-Bescheinigungen")}</span>
        <span className="fns">{auAlt.length} {tt("Datei(en)")}</span><span className="grow"/>
        {auAlt.length>0&&<button className="linkbtn" onClick={freigebenAU}>{tt("freigeben")}</button>}</div>
      <div className="drow"><span className="b w150">{tt("Lohnabrechnungen")}</span>
        <span className="fns">{lohnD.length} {tt("Datei(en)")}</span><span className="grow"/>
        {lohnD.length>0&&<button className="linkbtn" onClick={freigebenLohn}>{tt("freigeben")}</button>}</div>
      <div className="drow"><span className="b w150">{tt("Nachweise (Qualis)")}</span>
        <span className="fns">{qualisD.length} {tt("Datei(en) — bleiben (laufende Gültigkeit)")}</span></div></>}
    </Sec>
    <Sec n="🧹" t="WARTUNG · CACHE & UPLOADS"
      sub="Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.">
      <div className="rowbtns">
        <button className="btn-ghost" style={{color:C.red}} onClick={freigebenAlle}>🗑 {tt("Alle empfangenen Uploads löschen")}</button>
        <button className="btn-ghost" onClick={clearCache}>↻ {tt("App-Cache leeren & neu laden")}</button></div>
    </Sec>
  </div>);
}

// ---------- KRAFTSTOFF-ANSICHT: Woche · Verlauf · WhatsApp-Bericht an die Chefin ----------
// P3 : vue « Kraftstoff » de la Dispo — le LEITSTAND v2 (file des Anfragen,
// Belege+OCR, saldi, Bericht) s'affiche EN PLUS de l'Auswertung v1
// (state:fuelwk, intouchée). Deux volets ; les rôles sans droit de
// traitement (Statistiker & co n'ont pas la vue) gardent la v1 seule.
function KraftstoffFuelView(props){
  const{drole,account,dispoProfiles}=props;
  const kann=["master","chefin","kraftstoff"].includes(drole||"");
  // Wortlaut 17.07 (a) : l'Auswertung est DYNAMIQUE — elle lit les Anfragen
  // genehmigt du repository (même query que le Leitstand, invalidée à chaque
  // Freigabe → la Wochen-Tabelle s'actualise sans recharger).
  const lt=useLeitstand({enabled:kann});
  const[seg,setSeg]=useState(kann?"leitstand":"v1");
  // Wortlaut 18.07 §111 : le Kraftstoff-Manager zuordnet les Tankbelege à une
  // Baustelle DANS SON Leitstand (manuel/auto/pauschal). Cibles = Baustellenkästen
  // de toutes les semaines ; la Zuordnung persiste dans le sidecar PARTAGÉ
  // state:tankbelegzuordnung (même repository que le LN-Management, une seule source).
  const tbZuordnungQ=useQuery({queryKey:TANKBELEG_ZUORDNUNG_QK,queryFn:()=>lnManagementRepository.tankbelegZuordnungList(),enabled:kann});
  const weeksAlle=props.data&&props.data.weeks;
  const kaesten=useMemo(()=>baustellenkaesten(weeksAlle),[weeksAlle]);
  // Konzept FG §16 : le Kraftstoff-Manager VOIT lui-même les équipes
  // validées à N véhicules qui déposent plus de N demandes — sans attendre
  // que l'Einsatzleitung ouvre son propre écran.
  const fgKfQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn:()=>fahrgemeinschaftenRepository.liste(),enabled:kann});
  const fgKonflikte=useMemo(()=>{
    const anfragen=(lt.anfragen||[])
      .filter(a=>!["abgelehnt","storniert"].includes(String(a&&a.status||"").toLowerCase()))
      .map(a=>{const si=a.schichtInfo||{};let tag=null;
        // S-078 : un seul décodeur de schichtId dans l'app — celui-ci lisait
        // depuis le DÉBUT (index 2 = jour), la cascade d'annulation depuis la
        // fin. Les deux tombent juste tant qu'aucun tag de semaine ne porte
        // de « _ » ; le premier qui en porte les sépare en silence.
        const k=a.schichtId?schichtKoordinaten(a.schichtId):null;
        if(k){const w=(weeksAlle||[]).find(x=>x.tag===k.tag);
          const d=w?dayDate(w.monday,k.d):null;tag=d?isoDay(d):null;}
        return{maId:a.maId,name:a.name,datum:tag,baustelle:si.baustelle||""};})
      .filter(a=>a.datum&&a.baustelle);
    return kraftstoffKonflikte(fgKfQ.data||[],anfragen);
  },[lt.anfragen,weeksAlle,fgKfQ.data]);
  if(!kann)return<KraftstoffView {...props}/>;
  const wer=(dispoProfiles&&account&&(dispoProfiles[emLow(account.email)]||{}).name)||tt(DROLE_LABEL[drole]||"Kraftstoff");
  const tbZuordnen=async(belegId,baustelleKey,baustelle,note)=>{
    await lnManagementRepository.tankbelegZuordnen({belegId,baustelleKey,baustelle,note,akteur:wer});
    tbZuordnungQ.refetch();
    queryClient.invalidateQueries({queryKey:["kraftstoff"]});
    queryClient.invalidateQueries({queryKey:["ln","fuelreq"]});
  };
  const tbAufheben=async(belegId,baustelle)=>{
    await lnManagementRepository.tankbelegAufheben({belegId,baustelle,akteur:wer});
    tbZuordnungQ.refetch();
    queryClient.invalidateQueries({queryKey:["kraftstoff"]});
    queryClient.invalidateQueries({queryKey:["ln","fuelreq"]});
  };
  return(<div>
    <div className="seg2 wide no-print">
      <button className={seg==="leitstand"?"on":""} onClick={()=>setSeg("leitstand")}>⛽ {tt("Leitstand (Anfragen & Belege)")}</button>
      {/* P5 (Wortlaut 18.07 : « tout le menu fuhrpark qui est dans kraftstoff doit
          être transféré au profil fuhrpark et effacé de kraftstoff ») : le cockpit
          Fuhrpark n'est PLUS ici — il vit dans le profil Fuhrpark (drole fuhrpark). */}
      <button className={seg==="v1"?"on":""} onClick={()=>setSeg("v1")}>📊 {tt("Auswertung (Wochen-Tabelle)")}</button>
    </div>
    {seg==="leitstand"&&fgKonflikte.length>0&&<section className="sec">
      <div className="sec-h"><span className="sec-n">🚗</span>
        <span className="sec-t">{tt("FAHRGEMEINSCHAFT WIDERSPRICHT ANFRAGEN")} ({fgKonflikte.length})</span></div>
      <div className="sec-b">{fgKonflikte.map((k,i)=>(
        <div key={i} className="drow"><span className="wchip red">⛽</span>
          <span className="grow">{k.text}</span></div>))}</div>
    </section>}
    {seg==="leitstand"&&<KraftstoffLeitstand wer={wer} drole={drole} toast={props.toast} weeks={props.data.weeks}
      preisEurL={+((props.data.stammdaten||{}).preis)||null}
      kaesten={kaesten} zuordnung={tbZuordnungQ.data||{}} onZuordnen={tbZuordnen} onAufheben={tbAufheben}/>}
    {seg==="v1"&&<KraftstoffView {...props} anfragen={lt.anfragen} onBeleg={()=>setSeg("leitstand")}/>}
  </div>);
}
// ============================================================
//  03.09.2026 — Q23, FINITION : LES CHIFFRES DE SEMAINE DISENT ENFIN DANS
//  QUEL(S) MOIS ILS TOMBENT.
//
//  CE QUI ÉTAIT DÉJÀ FAIT. Wilfrid a tranché « chaque jour à son mois » ;
//  `lib/geld.js#calcFuelWeek` écrit `proTag` ({ "YYYY-MM-DD": {km,l,eur} }) et
//  le total du MOIS l'agrège (`monthSum`, plus bas), le rapport mensuel aussi.
//
//  CE QUI RESTAIT, et pourquoi ce n'est PAS un chiffre à recouper. Trois
//  lecteurs rendent un total de SEMAINE : le bandeau argent de la semaine
//  (vue Plan), le rapport WhatsApp « KW xx », et le « Ist » de la prognose.
//  Q23 range les JOURS dans leur mois ; elle ne coupe pas une semaine en deux
//  — un total de semaine reste juste, et le découper serait répondre à une
//  question que personne n'a posée. Ce qui manquait est autre chose : depuis
//  Q23, ce total n'appartient plus forcément à UN mois, et aucun des trois ne
//  le disait. Le chef qui compare son rapport KW à son rapport mensuel ne
//  pouvait pas savoir pourquoi les deux ne s'additionnent pas.
//
//  LA RÈGLE APPLIQUÉE ICI : le chiffre ne bouge pas, il se NOMME. Quand
//  `proTag` existe, on annonce la part de chaque mois ; quand il manque
//  (semaine calculée avant le contrat), on dit que la semaine est encore
//  comptée à l'ancienne — le même mot que le total du mois emploie déjà,
//  jamais un silence qui laisserait croire à un partage qui n'a pas eu lieu.
//
//  Aucune chaîne neuve : le libellé se compose de clés déjà traduites dans
//  les cinq langues (« Ganze Woche », « Tage », le mot de l'ancienne règle).
// ============================================================
/** Part de chaque mois dans un relevé de semaine — `null` si la semaine n'a
 *  pas de `proTag` (rien ne permet alors de savoir quel jour a roulé). */
const wochenMonatsAnteile=(rec)=>{
  const pt=(rec&&rec.proTag&&typeof rec.proTag==="object"&&!Array.isArray(rec.proTag))?rec.proTag:null;
  if(!pt)return null;
  const m={};
  Object.keys(pt).forEach(t=>{const mk=String(t).slice(0,7);if(!/^\d{4}-\d{2}$/.test(mk))return;
    const v=pt[t]||{};
    if(!m[mk])m[mk]={mk,km:0,l:0,eur:0,tage:0};
    m[mk].km+=+v.km||0;m[mk].l+=+v.l||0;m[mk].eur+=+v.eur||0;m[mk].tage++;});
  const liste=Object.keys(m).sort().map(mk=>({...m[mk],
    km:Math.round(m[mk].km*10)/10,l:Math.round(m[mk].l*10)/10,eur:Math.round(m[mk].eur*100)/100}));
  return liste.length?liste:null;
};
/** Le `title` d'un chiffre de SEMAINE : le total reste celui de la semaine, et
 *  cette phrase dit dans quel(s) mois il tombe — ou qu'on l'ignore encore. */
const wochenMonatsTitel=(rec)=>{
  if(!rec)return "";
  const ms=wochenMonatsAnteile(rec);
  if(!ms)return tt("Ganze Woche")+" — 1 "
    +tt("Woche(n) noch nach der alten Regel gezählt (ganze Woche im Monat des Montags) — neu berechnen verteilt sie auf die Tage.");
  if(ms.length===1)return tt("Ganze Woche")+" · "+monthLabel(ms[0].mk);
  return tt("Ganze Woche")+" · "
    +ms.map(x=>`${monthLabel(x.mk)}: ${x.tage} ${tt("Tage")} · ${euro(x.eur)}`).join(" · ");
};
function KraftstoffView({data,week,fuelwk,setFuelwk,toast,drole,setStammdaten,anfragen,onBeleg}){
  const sd=data.stammdaten;
  const[seg,setSeg]=useState("woche");
  const[busyW,setBusyW]=useState("");
  const months=useMemo(()=>[...new Set(data.weeks.map(w=>{const m=revDate(w.monday);return m?monthKey(m):null;}).filter(Boolean))].sort(),[data]);
  const[selM,setSelM]=useState(months[months.length-1]||monthKey(new Date()));
  useEffect(()=>{if(months.length&&!months.includes(selM))setSelM(months[months.length-1]);},[months.join("|")]);
  // Carnet d'adresses des chantiers (toutes les semaines) — pour un km plus précis, réutilisé chaque semaine.
  const baustellen=useMemo(()=>{const m=new Map();
    allEinsaetze(data).forEach(e=>{const b=clean(e.baustelle);if(!b||b==="—")return;m.set(b,(m.get(b)||0)+1);});
    return[...m.entries()].map(([name,count])=>({name,count})).sort((a,b)=>a.name.localeCompare(b.name));},[data]);
  const setAdr=(name,val)=>setStammdaten({...sd,baustellenAdr:{...(sd.baustellenAdr||{}),[name]:clean(val)}});
  const adrCount=baustellen.filter(b=>clean((sd.baustellenAdr||{})[b.name])).length;
  const calc=async(wt)=>{if(busyW)return;setBusyW(wt);
    try{await calcFuelWeek(data,sd,wt,fuelwk,setFuelwk,toast);}finally{setBusyW("");}};
  const rowsAll=data.weeks.map(w=>{const E=weekEinsaetze(w).filter(e=>e.auto&&e.wirk.fuel);
    return{tag:w.tag,monday:revDate(w.monday),n:E.length,rec:fuelwk[w.tag]};});
  const known=rowsAll.filter(r=>r.rec&&r.rec.km>0);
  const avg=known.length?known.reduce((s,r)=>s+r.rec.km,0)/known.length:0;
  // ============================================================
  //  03.09.2026 — WILFRID TRANCHE (Q23, partie écran) : LE CARBURANT SE RANGE
  //  PAR JOUR DANS SON MOIS, PLUS PAR LE LUNDI DE SA SEMAINE.
  //
  //  CE QUE CELA REMPLACE, mot pour mot : `rowsAll.filter(r => r.monday &&
  //  monthKey(r.monday) === mk)` — le mois d'une semaine ENTIÈRE valait le
  //  mois de son LUNDI. Une semaine à cheval versait donc ses sept jours au
  //  mois du lundi : la semaine du 31.08 au 06.09.2026 mettait SIX jours de
  //  septembre dans le total d'AOÛT, budget et comparaison au mois précédent
  //  compris — et le rapport WhatsApp du mois partait au chef avec.
  //
  //  LA SOURCE. `lib/geld.js#calcFuelWeek` rend désormais `proTag` :
  //  `{ "YYYY-MM-DD": { km, l, eur } }`, dont la somme vaut les totaux de la
  //  semaine (contrat de l'agent « geld »). L'écran l'agrège par mois.
  //
  //  LES SEMAINES DÉJÀ CALCULÉES. Un enregistrement écrit AVANT ce contrat
  //  n'a pas de `proTag` : rien ne permet de savoir quel jour a roulé. On
  //  retombe alors sur l'ancienne règle du lundi — et ON LE DIT, dans le
  //  `title` du total et dans le rapport, au lieu de laisser croire à une
  //  répartition qui n'a pas eu lieu. Recalculer la semaine la fait passer à
  //  la règle neuve.
  //
  //  MESURE. Semaine 31.08–06.09.2026 : 1 jour rangé en août, 6 en septembre.
  // ============================================================
  const proTagVon=(rec)=>(rec&&rec.proTag&&typeof rec.proTag==="object"&&!Array.isArray(rec.proTag))?rec.proTag:null;
  // Les semaines qui TOUCHENT ce mois — une semaine à cheval figure dans les deux.
  const monthRows=(mk)=>rowsAll.filter(r=>{const pt=proTagVon(r.rec);
    return pt?Object.keys(pt).some(t=>String(t).slice(0,7)===mk)
             :!!(r.monday&&monthKey(r.monday)===mk);});
  const monthSum=(mk)=>{let km=0,l=0,eur=0,n=0,altRegel=0;
    rowsAll.forEach(r=>{if(!r.rec)return;const pt=proTagVon(r.rec);
      if(pt){let treffer=false;
        Object.keys(pt).forEach(t=>{if(String(t).slice(0,7)!==mk)return;
          const v=pt[t]||{};km+=+v.km||0;l+=+v.l||0;eur+=+v.eur||0;treffer=true;});
        if(treffer)n++;}
      else if(r.monday&&monthKey(r.monday)===mk){
        km+=+r.rec.km||0;l+=+r.rec.l||0;eur+=+r.rec.eur||0;n++;altRegel++;}});
    return{km:Math.round(km*10)/10,l:Math.round(l*10)/10,eur:Math.round(eur*100)/100,n,altRegel};};
  // Le mot qui accompagne un total encore rangé à l'ancienne — jamais muet.
  const altRegelHinweis=(s)=>s&&s.altRegel
    ?`${s.altRegel} ${tt("Woche(n) noch nach der alten Regel gezählt (ganze Woche im Monat des Montags) — neu berechnen verteilt sie auf die Tage.")}`
    :"";
  const budget=+sd.fuelBudget||0;
  const copy=async(msg)=>{try{await navigator.clipboard.writeText(msg);}catch{
    const ta=document.createElement("textarea");ta.value=msg;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast(tt("Bericht kopiert"));};
  const chefTel=normTel(sd.chefTel||"");
  const wkBericht=(wt)=>{const w=data.weeks.find(x=>x.tag===wt);const rec=fuelwk[wt];
    if(!rec)return null;
    const m=w?revDate(w.monday):null;const kw=m?isoWeek(m):"?";
    const i=data.weeks.findIndex(x=>x.tag===wt);
    const prev=i>0?fuelwk[data.weeks[i-1].tag]:null;
    const cmp=prev&&prev.eur>0?Math.round((rec.eur-prev.eur)/prev.eur*100):null;
    // 03.09.2026 — Q23 (finition) : LE RAPPORT DE SEMAINE DIT SON/SES MOIS.
    // Le total KW ne change pas — c'est bien la semaine qu'on rapporte — mais
    // il cesse de laisser croire qu'il tombe dans un seul mois : sans cette
    // ligne, la Chefin qui additionne ses rapports KW ne retrouvait pas la
    // « Summe » du rapport mensuel, sans savoir pourquoi.
    const ms=wochenMonatsAnteile(rec);
    // ============================================================
    //  03.09.2026 — LE RAPPORT WHATSAPP PARLE ENFIN LA LANGUE DE QUI LE LIT.
    //  Tout ce message était écrit en allemand brut, HORS de tt() : c'est le
    //  seul texte de l'app qui SORT de l'app — la Chefin le copie tel quel
    //  dans WhatsApp. Un écran allemand se contourne ; un message allemand
    //  envoyé à quelqu'un qui ne lit pas l'allemand ne se contourne pas.
    //  RIEN D'AUTRE NE BOUGE : mêmes sauts de ligne, mêmes puces, mêmes
    //  emojis, mêmes chiffres aux mêmes décimales, même ordre. Seuls les MOTS
    //  passent par tt(). « KW », « km », « l », « % » et le nom de la maison
    //  restent tels quels — ce sont les termes internationaux du garde i18n.
    // ============================================================
    const monatsZeile=ms
      ?(ms.length>1
        ?`\n📅 ${tt("Woche über zwei Monate")}: `+ms.map(x=>`${monthLabel(x.mk)} ${x.tage} ${tt("Tg")} · ${euro(x.eur)}`).join(" · ")
        :`\n📅 ${tt("Ganze Woche im Monat")} ${monthLabel(ms[0].mk)}`)
      :`\n📅 ${tt("Ganze Woche — noch nach der alten Regel gezählt (kein Tagesdetail; neu berechnen verteilt sie auf die Tage)")}`;
    return`*JOSAN-BAHNBETRIEB · ${tt("Kraftstoff-Bericht")} KW ${String(kw).padStart(2,"0")}*\n_${wt}_\n\n🚗 ${tt("Auto-Einsätze")}: ${rec.n}\n↔ ${rec.km.toFixed(1)} km (${tt("Hin & Rück")})\n⛽ ${rec.l.toFixed(1)} l · 💶 ${euro(rec.eur)}\n(${tt("Verbrauch")} ${sd.verbrauch} l/100 km · ${tt("Preis")} ${euro(sd.preis)}/l)`+
      monatsZeile+
      (cmp!=null?`\n${tt("Vergleich Vorwoche")}: ${cmp>0?"▲":cmp<0?"▼":"·"} ${Math.abs(cmp)} %`:"")+
      (rec.fails?`\n⚠ ${rec.fails} ${tt("Strecke(n) ohne Route — km ggf. unvollständig")}`:"")+
      `\n\nJosan-Bahnbetrieb · ${tt("Kraftstoff")}`;};
  const moBericht=(mk)=>{const rs=monthRows(mk);const s=monthSum(mk);
    if(!s.n)return null;
    const idx=months.indexOf(mk);const pm=idx>0?monthSum(months[idx-1]):null;
    const cmp=pm&&pm.eur>0?Math.round((s.eur-pm.eur)/pm.eur*100):null;
    // 03.09.2026 — même règle qu'au rapport de semaine : chaque phrase et
    // chaque libellé passe par tt(), le format de ligne ne bouge pas d'un
    // caractère (voir le bloc au-dessus de `monatsZeile`).
    let t=`*JOSAN-BAHNBETRIEB · ${tt("Kraftstoff-Bericht")} ${monthLabel(mk)}*\n\n`;
    // 03.09.2026 — WILFRID TRANCHE (Q23) : LA LIGNE DE LA SEMAINE DIT LA PART
    // QUI TOMBE DANS CE MOIS, pas le total de la semaine. Sinon les lignes du
    // rapport ne s'additionnaient plus à la « Summe » juste dessous — un
    // rapport qui se contredit lui-même sous les yeux du chef.
    rs.forEach(r=>{const kw=r.monday?String(isoWeek(r.monday)).padStart(2,"0"):"?";
      if(!r.rec){t+=`KW ${kw} · ${tt("noch nicht berechnet")}\n`;return;}
      const pt=proTagVon(r.rec);
      if(!pt){t+=`KW ${kw} · ${(+r.rec.km||0).toFixed(0)} km · ${euro(r.rec.eur)} (${tt("ganze Woche — alte Regel")})\n`;return;}
      let km=0,eur=0,tage=0,tageGesamt=0;
      Object.keys(pt).forEach(tg=>{const v=pt[tg]||{};tageGesamt++;
        if(String(tg).slice(0,7)!==mk)return;km+=+v.km||0;eur+=+v.eur||0;tage++;});
      t+=`KW ${kw} · ${km.toFixed(0)} km · ${euro(Math.round(eur*100)/100)}`
        +(tage<tageGesamt?` (${tage}/${tageGesamt} ${tt("Tage in diesem Monat")})`:"")+`\n`;});
    t+=`\n*${tt("Summe")}: ${s.km.toFixed(1)} km · ${s.l.toFixed(1)} l · ${euro(s.eur)}*`;
    if(s.altRegel)t+=`\n⚠ ${s.altRegel} ${tt("Woche(n) noch nach der alten Regel gezählt (ganze Woche im Monat des Montags) — neu berechnen verteilt sie auf die Tage.")}`;
    if(budget)t+=`\n${tt("Budget")} ${euro(budget)}: ${Math.round(s.eur/budget*100)} % ${tt("verbraucht")}`;
    if(cmp!=null)t+=`\n${tt("Vergleich Vormonat")}: ${cmp>0?"▲":cmp<0?"▼":"·"} ${Math.abs(cmp)} %`;
    t+=`\n\nJosan-Bahnbetrieb · ${tt("Kraftstoff")}`;return t;};
  const sendWA=(msg)=>{if(!msg)return toast(tt("Erst berechnen — keine Daten"),"warn");
    window.open(waLink(chefTel,msg),"_blank");};
  const canParam=["master","chefin","kraftstoff"].includes(drole||"");
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="woche"?"on":""} onClick={()=>setSeg("woche")}>{tt("Woche")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Verlauf & Bericht")}</button>
        <button className={seg==="adressen"?"on":""} onClick={()=>setSeg("adressen")}>📍 {tt("Adressen")}</button></div>
      {seg==="verlauf"&&<div className="conf-pill">{known.length}/{rowsAll.length} {tt("Wochen berechnet")}</div>}
      {seg==="adressen"&&<div className="conf-pill">{adrCount}/{baustellen.length} {tt("Adressen erfasst")}</div>}
    </div>
    {seg==="woche"&&(week?<div className="fuel-cols">
      <FuelSec week={week} sd={sd} drole={drole} setStammdaten={setStammdaten} anfragen={anfragen}/>
      <MitAutoRecap weeks={data.weeks} anfragen={anfragen} startIso={isoDay(revDate(week.monday))} onBeleg={onBeleg}/></div>:<Empty>{tt("Keine Woche vorhanden.")}</Empty>)}
    {seg==="verlauf"&&<>
    {(()=>{const pg=fuelPrognose(data,fuelwk,week&&week.tag);if(!pg)return null;
      const ist=pg.ist;return(<Sec n="⛽" t="KRAFTSTOFF-PROGNOSE — LAUFENDE WOCHE"
        sub={`Voraussichtlicher Kraftstoff dieser Woche aus den geplanten „mit Auto“-Schichten × Ø-Verbrauch je Auto-Schicht (Basis: ${pg.basisWochen} berechnete Woche${pg.basisWochen===1?"":"n"}). Indikativ — der Wochen-Verlauf unten bleibt maßgeblich.`}>
        <div className="prog-grid">
          <div className="prog-card"><span className="prog-k">{tt("Geplante Auto-Schichten")}</span><b className="prog-v">{pg.autoSchichten}</b></div>
          <div className="prog-card"><span className="prog-k">{tt("Prognose Liter")}</span><b className="prog-v">{pg.prognoseL!=null?`~ ${pg.prognoseL.toFixed(1)} l`:"–"}</b></div>
          <div className="prog-card hi"><span className="prog-k">{tt("Prognose Kosten")}</span><b className="prog-v">{pg.prognoseEur!=null?`~ ${euro(pg.prognoseEur)}`:"–"}</b></div>
          {/* 03.09.2026 — Q23 (finition) : le « Ist » est le relevé de la
              SEMAINE en cours (la prognose est hebdomadaire, elle ne rend
              aucun chiffre de mois). Il garde donc son total de semaine, et
              son `title` nomme le ou les mois où ces jours tombent — ou dit
              que la semaine est encore comptée à l'ancienne règle. */}
          <div className="prog-card" title={ist?wochenMonatsTitel(ist)||undefined:undefined}><span className="prog-k">{ist?tt("Bereits berechnet (Ist)"):tt("Ist")}</span><b className="prog-v">{ist?euro(ist.eur):tt("noch offen")}</b></div>
        </div>
        {!pg.hatBasis&&<div className="hint" style={{marginTop:8}}>{tt("Noch keine berechnete Woche als Basis — berechne unten mindestens eine Woche für eine belastbare Prognose.")}</div>}
      </Sec>);})()}
    <Sec n="↔" t="VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE"
      sub={`Je Woche einmal „berechnen“ (Straßenroute, Hin & Rück) — Ergebnis bleibt gespeichert. Anomalie-Markierung ab +30 % über dem Schnitt der berechneten Wochen (${avg?avg.toFixed(0)+" km":"–"}).`}>
      <Spark values={rowsAll.map(r=>r.rec?r.rec.eur:0)} color={C.prim} h={46}/>
      <div className="spark-legend"><span>{rowsAll[0]?.tag||""}</span><span>{rowsAll[rowsAll.length-1]?.tag||""}</span></div>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Woche")}</th><th className="r">{tt("Auto-Einsätze")}</th><th className="r">{tt("km H+R")}</th><th className="r">{tt("Liter")}</th><th className="r">{tt("Kosten")}</th><th/><th/></tr></thead>
        <tbody>{rowsAll.map(r=>(<tr key={r.tag}>
          <td className="b">{r.tag}{r.rec&&avg>0&&r.rec.km>avg*1.3&&<span className="wchip red" style={{marginLeft:6}}>{tt("Anomalie +")}{Math.round((r.rec.km/avg-1)*100)} %</span>}</td>
          <td className="r">{r.n}</td>
          <td className="r">{r.rec?r.rec.km.toFixed(1):"–"}</td>
          <td className="r">{r.rec?r.rec.l.toFixed(1):"–"}</td>
          <td className="r pet">{r.rec?euro(r.rec.eur):"–"}</td>
          <td className="r"><button className="linkbtn" disabled={!!busyW} onClick={()=>calc(r.tag)}>{busyW===r.tag?tt("berechne …"):(r.rec?tt("↻ neu"):tt("berechnen"))}</button></td>
          <td className="r"><button className="linkbtn" onClick={()=>sendWA(wkBericht(r.tag))} title={tt("WhatsApp-Bericht an die Chefin")}>{tt("📲 Bericht")}</button></td>
        </tr>))}</tbody></table></div>
    </Sec>
    <Sec n="M" t="MONATS-BERICHT AN DIE CHEFIN"
      sub={chefTel?`Empfängerin: +${chefTel} (Stammdaten → ZUGRIFF änderbar).`:"Keine Chefin-Nummer hinterlegt (Stammdaten → ZUGRIFF) — WhatsApp öffnet mit freier Empfängerwahl."}>
      <div className="fin-form">
        <select className="inp" style={{maxWidth:190}} value={selM} onChange={e=>setSelM(e.target.value)}>
          {months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select>
        <button className="btn-wa" onClick={()=>sendWA(moBericht(selM))}>{I.send}<span>{tt("WhatsApp Monats-Bericht")}</span></button>
        <button className="btn-ghost sm" onClick={()=>{const b=moBericht(selM);b?copy(b):toast(tt("Erst Wochen berechnen"),"warn");}}>{tt("Kopieren")}</button>
      </div>
      {(()=>{const s=monthSum(selM);
        // 03.09.2026 — WILFRID TRANCHE (Q23) : un total encore rangé à
        // l'ancienne (semaine sans `proTag`) le DIT dans son title, au lieu de
        // se faire passer pour une répartition par jour.
        return s.n?<div className="kpis" title={altRegelHinweis(s)||undefined}>
          <Kpi l={"km "+monthLabel(selM)} v={s.km.toFixed(0)}/>
          <Kpi l="Liter" v={s.l.toFixed(1)}/>
          <Kpi l="Kosten" v={euro(s.eur)} c={C.prim}/>
          <Kpi l={budget?`Budget ${euro(budget)}`:"Budget (Parameter)"} v={budget?Math.round(s.eur/budget*100)+" %":"–"} c={budget&&s.eur>budget?C.red:C.slate}/>
        </div>:<Empty>{tt("Für")} {monthLabel(selM)} {tt("noch keine Woche berechnet.")}</Empty>;})()}
      {canParam&&<div className="fin-form" style={{marginTop:10}}>
        <label className="lbl" style={{margin:0}}>{tt("Monats-Budget €")}<input className="inp" type="number" style={{width:110}} value={sd.fuelBudget||""}
          placeholder={tt("0 = aus")} onChange={e=>setStammdaten({...sd,fuelBudget:e.target.value===""?0:+e.target.value})}/></label>
      </div>}
    </Sec></>}
    {seg==="adressen"&&<Sec n="📍" t="BAUSTELLEN-ADRESSEN"
      sub="Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige. Prüfen = Abgleich mit der echten deutschen Adressbasis (OpenStreetMap) — Wortlaut 47.">
      {baustellen.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Baustelle")}</th><th>{tt("Vollständige Adresse (Straße Nr., PLZ Ort)")}</th><th>{tt("Prüfung")}</th><th className="r">{tt("Einsätze")}</th></tr></thead>
        <tbody>{baustellen.map(b=>(<tr key={b.name}>
          <td className="b">{b.name}</td>
          <td><input className="inp cell" defaultValue={(sd.baustellenAdr||{})[b.name]||""} placeholder="z. B. Bahnhofstr. 1, 67655 Kaiserslautern"
            onBlur={e=>{if(clean(e.target.value)!==clean((sd.baustellenAdr||{})[b.name]))setAdr(b.name,e.target.value);}}/></td>
          <td><AdressePruefChip adresse={(sd.baustellenAdr||{})[b.name]||""}/></td>
          <td className="r fns">{b.count}</td></tr>))}</tbody></table></div>
        :<Empty>{tt("Noch keine Baustellen — zuerst einen Einsatzplan importieren.")}</Empty>}
      <div className="hint" style={{marginTop:8}}>{tt("Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin & Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.")}</div>
    </Sec>}
  </div>);
}

// ---------- Adresse prüfen (Wortlaut 47.3) : ✓ echte Adresse / ⚠ nicht gefunden ----------
// Jamais un blocage : une adresse de chantier peut être plus neuve que la
// carte — l'humain garde le dernier mot, le chip DIT seulement ce qu'il sait.
function AdressePruefChip({adresse}){
  const[st,setSt]=useState(null); // null | "laeuft" | "geprueft" | "unbekannt" | "leer"
  const pruefen=async()=>{setSt("laeuft");
    try{const{adressePruefen}=await import("../lib/geo.js");
      setSt((await adressePruefen(adresse)).status);}
    catch{setSt("unbekannt");}};
  if(!clean(adresse))return<span className="fns">—</span>;
  return(<span className="no-print">
    {st==="geprueft"&&<span className="wchip green" title={tt("In der echten Adressbasis (OpenStreetMap) gefunden")}>✓ {tt("geprüft")}</span>}
    {st==="unbekannt"&&<span className="wchip amber" title={tt("Nicht gefunden — Adresse prüfen oder sie ist neuer als die Karte")}>⚠ {tt("nicht gefunden")}</span>}
    {st==="laeuft"&&<span className="fns">…</span>}
    {(st==null)&&<button className="linkbtn" onClick={pruefen}>🌍 {tt("prüfen")}</button>}
    {(st==="geprueft"||st==="unbekannt")&&<button className="linkbtn" style={{marginLeft:4}} onClick={pruefen}>↻</button>}
  </span>);
}

// ---------- MATERIAL: Woche bearbeiten · Verlauf · Bestand & Rückgabe-Radar ----------
function MatTeamMsg({week,bi,title,data,msgs,setMsgs,toast}){
  const E=useMemo(()=>weekEinsaetze(week).filter(x=>x.block===bi&&x.wirk.zaehlt),[week,bi]);
  const days=[...new Set(E.map(x=>x.tag))].sort();
  const[md,setMd]=useState(days[0]??0);
  const[txt,setTxt]=useState("");
  useEffect(()=>{if(days.length&&!days.includes(+md))setMd(days[0]);},[days.join("|")]);
  const team=[...new Set(E.filter(x=>x.tag===+md).map(x=>x.name))];
  const send=()=>{const t=clean(txt);if(!t)return;
    if(!team.length)return toast(tt("An diesem Tag war niemand auf der Baustelle"),"warn");
    const dd=dayDate(week.monday,+md);
    const now=new Date().toISOString();const add=[];
    team.forEach(n=>{const m=maByName(data.stammdaten,n);if(!m)return;
      add.push({id:uid(),maId:m.id,name:n,from:"dispo",topic:"material",
        text:`📦 MATERIAL · ${title} · ${DAYS[+md]}${dd?" "+dateLabel(dd):""}: ${t}`,ts:now,rd:true,rm:false});});
    setMsgs([...msgs,...add]);setTxt("");
    toast(`Material-Mitteilung an ${add.length} MA (${DAYS_S[+md]}) gesendet`);};
  if(!days.length)return null;
  return(<div className="mat-msg no-print">
    <select className="inp tsel" value={md} onChange={e=>setMd(+e.target.value)}>
      {days.map(d=>{const dd=dayDate(week.monday,d);return<option key={d} value={d}>{tt(DAYS_S[d])}{dd?" "+dateLabel(dd):""}</option>;})}</select>
    <input className="inp" placeholder={`An das Team des Tages (${team.length} MA${team.length?": "+team.map(n=>n.split(" ")[0]).join(", "):""}) …`}
      value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/>
    <button className="btn-prim sendbtn" onClick={send}>{I.send}</button>
  </div>);
}
// Vue dédiée « Material-Verfolgung (QR) » — accès Admin/Teamleiter/Chef/
// Einsatzplaner/Material-Manager (roles.js). Autonome (hook useMaterial).
// n°304 (Wortlaut 161) : la prop `admin` — Administrator-Werkzeuge, Storno
// d'une Ausgabe, suppression d'une ligne de journal, Audit, interrupteurs
// Einzel-QR — vient de `roles.js#istAdmin`, l'autorité unique. Elle disait
// `drole==="master"` et démentait la phrase que l'écran de choix de profil
// promet à la GF : « voller Zugriff (wie Master) ».
function MatVerfolgungStandalone({data,toast,account,dispoProfiles,drole,matDeepId,matDeepUnit,onMatDeepConsumed,updateWeek}){
  const mat=useMaterial();
  const werName=(account&&dispoProfiles)?dispoName(account.email,dispoProfiles,null):(DROLE_LABEL[drole]||"Lager");
  // 04.09.2026, ronde ABC — LE STORNO N'EST PAS UN OUTIL D'ADMINISTRATEUR.
  //  Annuler une Ausgabe est un geste de MAGASIN : c'est le Material-Manager
  //  qui voit revenir la caisse, et jusqu'ici il ne pouvait pas le poser —
  //  seul `admin` (Administrator/GF) le pouvait, donc en pratique personne au
  //  moment où ça arrive. Le domaine `material` de la matrice dit déjà QUI :
  //  `MATERIAL_SCHREIBT` + toute surcharge enregistrée. `admin` garde ce qui
  //  est vraiment administratif (audit, suppression de ligne de journal,
  //  interrupteurs QR) : deux droits différents ne partagent plus un mot.
  return <MaterialVerfolgung mat={mat} weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter}
    wer={werName} toast={toast} openId={matDeepId} openEinheit={matDeepUnit} onOpenConsumed={onMatDeepConsumed} admin={istAdmin(drole)}
    drole={drole} darfStorno={darfSchreiben("material",drole,(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null)}
    onPlanMengeAendern={(v,menge)=>{if(!updateWeek||v?.wi==null)return;updateWeek(v.wi,w=>{const m=w.blocks?.[v.bi]?.mat?.[v.mi];if(m)m.menge=menge;});}}/>;
}
function MaterialView({data,week,wi,updateWeek,msgs,setMsgs,toast,account,dispoProfiles,drole,matDeepId,matDeepUnit,onMatDeepConsumed}){
  const[seg,setSeg]=useState(matDeepId?"verfolgung":"woche");
  // Deep-link ?mat=<id> : bascule sur l'onglet Verfolgung dès l'arrivée.
  useEffect(()=>{if(matDeepId)setSeg("verfolgung");},[matDeepId]);
  const werName=(account&&dispoProfiles)?dispoName(account.email,dispoProfiles,null):(DROLE_LABEL[drole]||"Lager");
  const[q,setQ]=useState("");
  const[stF,setStF]=useState("");
  // P5 : Verlauf filtrable Tag/Woche/Monat/Jahr (Wortlaut : « le Verlauf par
  // jour, semaine et mois … toutes les infos importantes filtrables »).
  const[vPer,setVPer]=useState("alle");
  const[vAnker,setVAnker]=useState(isoDay(new Date()));
  // Logique matérielle centralisée (module material, testée). Le scanner/les
  // Bewegungen sont la source du statut affiché dans Verlauf et Einsatzplan.
  const mat=useMaterial();
  const planVerlauf=useMemo(()=>materialVerlauf(data.weeks,{inventar:mat.inventar,bewegungen:mat.bewegungen,rueckgaben:mat.rueckgaben}),[data.weeks,mat.inventar,mat.bewegungen,mat.rueckgaben]);
  const verlauf=useMemo(()=>materialDokumentVerlauf(data.weeks,{inventar:mat.inventar,bewegungen:mat.bewegungen,rueckgaben:mat.rueckgaben,audit:mat.audit}),
    [data.weeks,mat.inventar,mat.bewegungen,mat.rueckgaben,mat.audit]);
  const vAnkerIso=vPer==="alle"?null:(vAnker?new Date(vAnker).toISOString():null);
  const gefiltert=useMemo(()=>verlaufFiltern(verlauf,{periode:vPer,ankerIso:vAnkerIso,suche:q,status:stF}),
    [verlauf,vPer,vAnkerIso,q,stF]);
  // n°419 (K-0257, 29.08) : ce memo posait « heute » a MINUIT et le figeait
  // pour toute la session, pendant que Material-QR (MaterialVerfolgung.jsx)
  // passe new Date() a la MEME offeneRueckgaben — la meme position sortait
  // UEBERFAELLIG d'un cote et pas de l'autre, au meme instant. Une seule
  // horloge : l'instant reel, memorise sur les memes dependances que les
  // memos qui le lisent (pas un new Date() par render, qui casserait le cache).
  const heute=useMemo(()=>new Date(),[mat.inventar,mat.bewegungen,data.weeks]);
  const radar=useMemo(()=>offeneRueckgaben(mat.inventar,mat.bewegungen,data.weeks,heute).filter(r=>r.ueberfaellig),[mat.inventar,mat.bewegungen,data.weeks,heute]);
  // Correction 18.07 : Bestand & Radar = VRAI inventaire du Lager (sidecar
  // state:material), suivi en TEMPS RÉEL en croisant l'inventaire avec le
  // Verlauf (sorties/retours). Le Rückgabe-Radar de CET écran est la seule
  // liste qui porte ce nom (n°309 / Wortlaut 164 ①) : il vient de
  // `offeneRueckgaben` — inventaire × mouvements QR —, jamais du Verlauf.
  // Alerte Engpass : matériel planifié absent/insuffisant au Lager (Einsatzplaner).
  const engpass=useMemo(()=>materialEngpass(mat.inventar,mat.bewegungen,data.weeks,{now:heute}),[mat.inventar,mat.bewegungen,data.weeks,heute]);
  const inventar=useMemo(()=>lagerInventar(mat.inventar,verlauf,{bewegungen:mat.bewegungen}),[mat.inventar,mat.bewegungen,verlauf]);
  const radarW=inventar.reduce((s,a)=>s+(radar.some(r=>r.artikelId===a.id)?a.preis:0),0);
  const invNach=useMemo(()=>inventarRadar(inventar),[inventar]);
  const invK=useMemo(()=>inventarKennzahlen(inventar),[inventar]);
  const stornoMat=useMemo(()=>stornoMaterial(planVerlauf),[planVerlauf]);
  // §6.1 — LA PRÉVISION DU BESOIN. Elle ne s'appuie que sur ce qui s'est
  // VRAIMENT passé sur cette même Baustelle : les fois précédentes, combien
  // de matériel pour combien de gens et combien de jours. Ramené à
  // l'équipe et à la durée d'aujourd'hui. C'est une proposition — chaque
  // ligne dit d'où elle sort, et l'Einsatzleiter décide.
  const[bedarfBi,setBedarfBi]=useState(null);
  const teamUndTage=(b)=>{
    const tage=b.days.filter((D,i)=>D.uhrzeit||D.kunde||D.anr||b.titles[i]).length||1;
    const leute=new Set();
    (b.pers||[]).forEach(p=>(p.perDay||[]).forEach(pd=>{
      const n=clean(pd&&(pd.gemeldet||pd.abgerechnet));if(n)leute.add(n);}));
    return{tage,team:leute.size};};
  const bedarfVorschlag=(b,titel)=>{
    const{tage,team}=teamUndTage(b);
    const historie=[];
    for(const w of data.weeks||[]){
      if(!w||(week&&w.tag===week.tag))continue;   // la semaine en cours ne se prédit pas elle-même
      for(const hb of w.blocks||[]){
        const ht=(hb.titles||[]).find(Boolean)||"";
        if(!ht||normName(ht)!==normName(titel))continue;
        const h=teamUndTage(hb);
        for(const m of hb.mat||[]) if(clean(m.name))
          historie.push({baustelleTyp:titel,name:m.name,menge:mengeZahl(m.menge)||0,
            teamGroesse:h.team||1,tage:h.tage});
      }
    }
    return bedarfPrognose({baustelleTyp:titel,teamGroesse:team,tage},historie,{});};
  const[invForm,setInvForm]=useState(null); // null | {id?,name,kategorie,gruppe,einheit,bestand,mindest,preis,standort,notiz,lager,qrAnzahl}
  const[invLager,setInvLager]=useState("alle"); // filtre 2-Lager : alle | baustelle | buero
  const invSpeichern=async()=>{try{await mat.inventarSpeichern(invForm);toast("✓ "+tt("Artikel gespeichert"));setInvForm(null);}catch(e){toast(tt(e.message),"err");}};
  // n°391 (29.08) — LA BOÎTE NOMME SA CIBLE ET CE QU'ELLE EMPORTE.
  // Elle ne disait que « Artikel wirklich aus dem Inventar entfernen? » dans
  // un tableau de 25 corbeilles identiques. La portée se calcule AVANT la
  // question (n°261) : le nom, le stock, ce qui est encore dehors chantier
  // par chantier, et les écritures que la suppression efface avec l'article.
  const invLoeschen=async(a)=>{
    const artikel=(a&&typeof a==="object")?a:(mat.inventar||[]).find(x=>x.id===a);
    const r=artikelLoeschreichweite(artikel,{bewegungen:mat.bewegungen,rueckgaben:mat.rueckgaben});
    const zeilen=[];
    if(r.draussen>0)zeilen.push(`⚠ ${r.draussen} ${tt("noch draußen")}: `
      +r.baustellen.map(b=>`${b.baustelle} (${b.menge})`).join(" · "));
    if(r.defekt>0)zeilen.push(`${r.defekt} ${tt("defekt")}`);
    zeilen.push(`${r.bewegungen} ${tt("Bewegung(en)")} · ${r.rueckgaben} ${tt("Rückgabe(n)")} `
      +tt("verschwinden mit dem Artikel"));
    if(r.offeneRueckgaben>0)zeilen.push(`${r.offeneRueckgaben} ${tt("Rückgabe(n)")} ${tt("in Prüfung")}`
      +` — ${tt("danach nicht mehr entscheidbar")}`);
    if(r.stammdatum)zeilen.push(tt("Stammdaten-Artikel — er wird auch beim nächsten Start nicht wieder angelegt."));
    zeilen.push(tt("Nur über ein Backup wiederherstellbar."));
    // 04.09.2026, règle (1) : « Backup » n'est pas l'un des trois mots que la
    // maison reconnaît comme irréversibilité — la phrase manquait.
    zeilen.push(tt("Dieser Schritt ist unwiderruflich."));
    if(!await frage({titel:tt("Artikel wirklich aus dem Inventar entfernen?"),
      text:`${r.name} · ${tt("Bestand")} ${r.bestand}${r.einheit?" "+r.einheit:""}`,
      details:zeilen.join("\n"),okLabel:tt("OK, löschen")}))return;
    await mat.inventarLoeschen(r.id);toast(tt("Artikel entfernt"));};
  // Aperçu intégré (DateiVorschau) — les navigateurs bloquent la navigation
  // vers une data:-URL (onglet blanc) → jamais de window.open ici.
  const[matVorschau,setMatVorschau]=useState(null);
  const openMaterialDokument=async(v)=>{if(!v?.fotoId)return;
    try{const f=await getFile(v.fotoId);if(!f||!f.data)return toast(tt("Datei nicht gefunden"),"err");
      setMatVorschau({...f,name:f.name||v.fotoName||"Material-Rueckgabe"});}
    catch{toast(tt("Datei konnte nicht geöffnet werden"),"err");}};
  const mut=(fn)=>updateWeek(wi,fn);
  const setPlanMaterial=(bi,mi,f,v)=>mut(w=>{const m=w.blocks[bi].mat[mi];m[f]=v;
    if(f==="name"){const a=mat.inventar.find(x=>clean(x.name).toLowerCase()===clean(v).toLowerCase());m.artikelId=a?a.id:"";}});
  const total=week?week.blocks.reduce((s,b)=>s+b.mat.length,0):0;
  const planBloecke=useMemo(()=>!week?[]:week.blocks.map((b,bi)=>{
    const tage=[];(b.days||[]).forEach((d,i)=>{if(d&&(d.uhrzeit||d.kunde||d.anr)||(b.titles||[])[i])tage.push(i);});
    (b.mat||[]).forEach(m=>{if(clean(m&&m.name))tage.push(m.tag??0);});
    const aktiv=tage.length>0||clean(b.addr);
    return {b,bi,ersterTag:tage.length?Math.min(...tage):99,aktiv};
  }).filter(x=>x.aktiv).sort((a,b)=>a.ersterTag-b.ersterTag||a.bi-b.bi),[week]);
  const dayLabels=(b)=>{const ds=[...new Set([...b.mat.map(m=>m.tag??0),
      ...b.days.map((D,i)=>(D.uhrzeit||D.kunde||D.anr||b.titles[i])?i:-1)])].filter(d=>d>=0).sort();
    return ds.map(d=>{const dd=dayDate(week.monday,d);return tt(DAYS_S[d])+(dd?" "+dateLabel(dd):"");}).join(" · ");};
  const PERIODEN=[["tag","Tag"],["woche","Woche"],["monat","Monat"],["jahr","Jahr"],["alle","Alle"]];
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="woche"?"on":""} onClick={()=>setSeg("woche")}>{tt("Woche (bearbeiten)")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Verlauf")}</button>
        <button className={seg==="bestand"?"on":""} onClick={()=>setSeg("bestand")}>{tt("Bestand & Radar")}</button>
        <button className={seg==="verfolgung"?"on":""} onClick={()=>setSeg("verfolgung")}>📷 {tt("QR-Verfolgung")}</button>
        {/* Konzept Optimierung 08.08 §6 : l'état RÉEL, la réutilisation et
            ce que le matériel coûte pour rien. */}
        <button className={seg==="lage"?"on":""} onClick={()=>setSeg("lage")}>📉 {tt("Lage & Analyse")}</button></div>
      {seg==="woche"&&week&&<div className="conf-pill">📦 {total} {tt("Positionen ·")} {weekLabel(week)}</div>}
    </div>
    {/* §6.5 — la cascade se voit AUSSI là où l'on planifie : c'est en
        annulant qu'on doit apprendre ce que ça déclenche, pas en allant
        chercher l'onglet Bestand. */}
    {seg==="woche"&&stornoMat.length>0&&<div className="warn-gross" style={{marginBottom:12}} role="alert">
      🚨 <b>{tt("MATERIAL-AUSGANG ANNULLIERT")} ({stornoMat.length})</b> — {tt(stornoKaskade(stornoMat).text)}
      <button className="linkbtn no-print" style={{marginLeft:8}}
        onClick={()=>setSeg("bestand")}>{tt("Was mit jeder Position passiert")}</button>
    </div>}
    {seg==="woche"&&engpass.length>0&&<section className="mat-engpass"><div className="mat-engpass-h"><span className="mat-engpass-ic">!</span><div>
      <b>{tt("Materialprüfung vor Einsatz erforderlich")}</b><small>{tt("Der aktuelle Lagerbestand reicht für die folgenden Planungen nicht vollständig aus.")}</small></div></div>
      <div className="mat-engpass-grid">{engpass.map((e,i)=><article key={i} className="mat-engpass-card"><b>{e.name}</b><span>🚧 {e.baustelle} · {tt("geplant")} {e.benoetigt} · {e.imBestand?`${tt("verfügbar")} ${e.imLager} · ${tt("fehlt")} ${e.fehlt}`:tt("nicht im Lagerbestand angelegt")}</span></article>)}</div></section>}
    {seg==="woche"&&(week?<>
    {planBloecke.map(({b,bi},anzeigeIndex)=>{const title=b.titles.find(Boolean)||("Baustelle "+(anzeigeIndex+1));
      return(<Sec key={bi} n={String(anzeigeIndex+1).padStart(2,"0")} t={title.toUpperCase()}
        sub={"Baustellen-Tage: "+(dayLabels(b)||"—")}>
        {b.mat.length>0?<div className="table-scroll"><table className="tbl">
          <thead><tr><th>{tt("Tag · Datum")}</th><th>{tt("Material")}</th><th>{tt("Menge")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th><th/></tr></thead>
          <tbody>{b.mat.map((m,mi)=>{const auto=materialPlanStatus(m,title,mat.inventar,mat.bewegungen,mat.rueckgaben);return(<tr key={mi}>
            <td style={{whiteSpace:"nowrap"}}><select className="inp cell" value={m.tag??0} onChange={e=>mut(w=>{w.blocks[bi].mat[mi].tag=+e.target.value;})}>
              {DAYS_S.map((d,i)=><option key={i} value={i}>{d}</option>)}</select>
              <span className="fns" style={{marginLeft:6,fontSize:"var(--fs-xs)"}}>{(()=>{const dd=dayDate(week.monday,m.tag??0);return dd?dateLabel(dd):"";})()}</span></td>
            <td><StabilesFeld className="inp cell" list={`material-stammdaten-${bi}`} value={m.name||""} placeholder={tt("Material")} onChange={e=>setPlanMaterial(bi,mi,"name",e.target.value)}/></td>
            <td><StabilesFeld className="inp cell mat-mg" value={m.menge??""} placeholder={tt("Mg.")} onChange={e=>setPlanMaterial(bi,mi,"menge",e.target.value)}/></td>
            {/* n°141 : DIRE D'OÙ VIENT LE STATUT AUTOMATIQUE — l'écran du
                Wochenplan le fait depuis toujours (« QR · bei Mitarbeiter ») ;
                celui-ci, qui porte le MÊME réglage, affichait « Automatisch:
                bei Mitarbeiter » sans sa provenance. Or « l'app a deviné » et
                « quelqu'un a scanné ce matériel » ne se corrigent pas de la
                même main : le second est un fait physique enregistré. */}
            <td><select className="inp cell" value={m.status||""} onChange={e=>setPlanMaterial(bi,mi,"status",e.target.value)}>
              <option value="">{tt("Automatisch")}: {tt(auto.status)}</option>{MAT_STATUS.filter(Boolean).map(s=><option key={s} value={s}>{tt(s)}</option>)}</select>
              {!m.status&&<span className="fns">{tt("QR ·")} {tt(auto.status)}</span>}</td>
            <td><StabilesFeld className="inp cell" value={m.standort||""} placeholder={auto.standort||tt("Standort")} onChange={e=>setPlanMaterial(bi,mi,"standort",e.target.value)}/></td>
            {/* 04.09.2026, règle (1) — A1-38, deuxième porte (Materialplanung). */}
            <td><button className="edp-del" title={tt("Position löschen")} onClick={async()=>{
              if(!await frage({titel:tt("Position löschen?"),
                text:[clean(m.name)||tt("(ohne Namen)"),m.menge?`${m.menge} ${m.einheit||""}`.trim():""].filter(Boolean).join(" · "),
                details:tt("Die Zeile verschwindet aus der Planung dieses Tages."),
                gefahr:true,okLabel:tt("Ja, löschen")}))return;
              mut(w=>{w.blocks[bi].mat.splice(mi,1);});}}>{tt("×")}</button></td>
          </tr>);})}</tbody></table><datalist id={`material-stammdaten-${bi}`}>{mat.inventar.map(a=><option key={a.id} value={a.name}>{a.gruppe||matKategorieLabel(a.kategorie)}</option>)}</datalist></div>:<Empty>{tt("Kein Material erfasst.")}</Empty>}
        <div className="kf-lt-akt no-print" style={{marginTop:10}}>
          <button className="btn-addp" onClick={()=>mut(w=>{w.blocks[bi].mat.push({tag:0,artikelId:"",name:"",menge:"",status:"",standort:""});})}>{tt("+ Material")}</button>
          {/* §6.1 — ce que les fois précédentes sur CETTE Baustelle disent
              du besoin d'aujourd'hui. Proposition, jamais imposition. */}
          <button className="btn-ghost sm" onClick={()=>setBedarfBi(bedarfBi===bi?null:bi)}>
            📋 {tt("Bedarf aus der Historie")}</button>
        </div>
        {bedarfBi===bi&&(()=>{const vs=bedarfVorschlag(b,title);
          const schon=new Set((b.mat||[]).map(m=>normName(m.name)).filter(Boolean));
          const neu=vs.filter(v=>!schon.has(normName(v.name)));
          return(<div className="kf-item blau" style={{marginTop:8}}>
            <div className="kf-item-h"><b className="kf-item-t">📋 {tt("Vorschlag aus ähnlichen Einsätzen")}</b>
              <span className="grow" />
              {neu.length>0&&<button className="btn-ghost sm" onClick={()=>{
                mut(w=>{neu.forEach(v=>w.blocks[bi].mat.push({tag:0,artikelId:v.artikelId||"",
                  name:v.name,menge:String(v.menge),status:"",standort:""}));});
                setBedarfBi(null);}}>{tt("alle übernehmen")}</button>}
            </div>
            {!vs.length&&<div className="hint">{tt("Diese Baustelle wurde noch nie mit Material geplant — es gibt nichts, woraus sich etwas ableiten ließe.")}</div>}
            {vs.length>0&&!neu.length&&<div className="hint">{tt("Alles Vorgeschlagene steht schon in der Liste.")}</div>}
            {neu.map((v,i)=>(
              <div key={i} className="kf-item-z">
                <span><b>{`${v.menge}×`}</b> {v.name}</span>
                <span className="fns">{tt(v.quelle)}</span>
                <span className="grow" />
                <button className="linkbtn no-print" onClick={()=>mut(w=>{
                  w.blocks[bi].mat.push({tag:0,artikelId:v.artikelId||"",name:v.name,
                    menge:String(v.menge),status:"",standort:""});})}>+ {tt("übernehmen")}</button>
              </div>))}
          </div>);})()}
        <MatTeamMsg week={week} bi={bi} title={title} data={data} msgs={msgs} setMsgs={setMsgs} toast={toast}/>
      </Sec>);})}
    {!planBloecke.length&&<Empty>{tt("Diese Woche hat keine Baustellen.")}</Empty>}
    <div className="hint">{tt("Änderungen werden sofort gespeichert und beim Excel-Export in die M-Zeilen geschrieben. Die Tages-Nachricht geht an alle MA, die an dem Tag auf der Baustelle eingeplant sind.")}</div>
    </>:<Empty>{tt("Keine Woche vorhanden.")}</Empty>)}
    {seg==="verlauf"&&<>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        {PERIODEN.map(([k,l])=><button key={k} className={vPer===k?"on":""} onClick={()=>setVPer(k)}>{tt(l)}</button>)}</div>
      {vPer!=="alle"&&<DatumFeld className="inp" style={{maxWidth:160}} value={vAnker} onChange={e=>setVAnker(e.target.value)}/>}
      <input className="inp search" placeholder={tt("Material / Baustelle / Standort suchen …")} value={q} onChange={e=>setQ(e.target.value)}/>
      <select className="inp" style={{maxWidth:180}} value={stF} onChange={e=>setStF(e.target.value)}>
        <option value="">{tt("alle Status")}</option>{MAT_STATUS.filter(Boolean).map(s=><option key={s} value={s}>{tt(s)}</option>)}</select>
      <div className="conf-pill">{gefiltert.length} {tt("Einträge")}{vPer!=="alle"?` · ${matPeriodenLabel(matPeriodenKey(vAnkerIso,vPer),vPer)}`:""}</div>
    </div>
    <Sec n="⟲" t={`MATERIAL-VERLAUF — ${vPer==="alle"?"ALLE WOCHEN":(matPeriodenLabel(matPeriodenKey(vAnkerIso,vPer),vPer)||"").toUpperCase()}`} sub="Was wurde wann, wo, in welchem Zustand bearbeitet — filterbar pro Tag, Woche, Monat und Jahr (neueste zuerst).">
      {gefiltert.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Quelle")}</th><th>{tt("Zeitpunkt")}</th><th>{tt("Aktion")}</th><th>{tt("Baustelle")}</th><th>{tt("Material")}</th><th className="r">{tt("Mg.")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th><th>{tt("Dokumentation")}</th></tr></thead>
        <tbody>{gefiltert.slice(0,400).map((v,i)=>(<tr key={i}>
          <td className="mono">{v.tag||tt(v.quelle||"Planung")}</td>
          <td>{v.dtag!=null?tt(DAYS_S[v.dtag]):tt(v.quelle==="audit"?"Audit":"QR")}{v.date?" "+dateLabel(v.date):""}{v.ts&&v.dtag==null?<div className="fns">{new Date(v.ts).toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"})}</div>:null}{statusWirkung(v.dayStatus).zaehlt===false&&v.dayStatus?<span className="wchip red" style={{marginLeft:6}}>{tt(v.dayStatus)}</span>:null}</td>
          <td><b>{tt(v.aktion||"Planung")}</b>{v.wer?<div className="fns">{v.wer}</div>:null}</td>
          <td className="b">{v.baustelle}</td><td>{v.name}</td><td className="r">{v.menge?(v.menge+(v.einheit?" "+v.einheit:"")):"–"}</td>
          <td>{tt(v.status||"–")}</td><td className="fns">{v.standort||"–"}</td>
          <td className="fns">{v.zustand?<b>{tt(v.zustand)}</b>:null}{v.notiz?` · ${v.notiz}`:""}{v.pruefer?<div>{tt("Prüfer")}: <b>{v.pruefer}</b></div>:null}{v.pruefNotiz?<div>{v.pruefNotiz}</div>:null}{v.dokumentation?<div>{tt(v.dokumentation)}</div>:null}{v.fotoId?<button className="linkbtn no-print" onClick={()=>openMaterialDokument(v)}>📎 {tt("Foto öffnen")}</button>:null}</td></tr>))}
        </tbody></table></div>:<Empty>{tt("Nichts gefunden.")}</Empty>}
      {gefiltert.length>400&&<div className="hint">{tt("Nur die ersten 400 Treffer angezeigt — Suche verfeinern.")}</div>}
    </Sec></>}
    {seg==="verfolgung"&&<MaterialVerfolgung mat={mat} weeks={data.weeks} mitarbeiter={data.stammdaten.mitarbeiter} wer={werName} toast={toast}
      openId={matDeepId} openEinheit={matDeepUnit} onOpenConsumed={onMatDeepConsumed} admin={istAdmin(drole)}
      drole={drole} darfStorno={darfSchreiben("material",drole,(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null)}
      onPlanMengeAendern={(v,menge)=>{if(v?.wi==null)return;updateWeek(v.wi,w=>{const m=w.blocks?.[v.bi]?.mat?.[v.mi];if(m)m.menge=menge;});}}/>}
    {/* §6 — les positions qui sont DEHORS (Verlauf) + le stock du Lager.
        Le prix et l'ancienneté viennent de l'inventaire : sans eux,
        l'analyse rendrait des quantités sans valeur. */}
    {seg==="lage"&&<MaterialLage
      positionen={planVerlauf.filter(v=>DRAUSSEN_STATUS.includes(clean(v.status))||clean(v.status)==="defekt")
        .map(v=>{const a=(mat.inventar||[]).find(x=>normName(x.name)===normName(v.artikel||v.name));
          return{artikelId:a&&a.id,name:v.artikel||v.name,menge:v.menge,status:v.status,
            baustelle:v.baustelle,preisCt:a?Math.round((+a.preis||0)*100):0,
            seitTagen:v.monday?Math.round((Date.now()-new Date(v.monday).getTime())/86400000):null};})}
      bestand={(inventar||[]).map(a=>({artikelId:a.id,name:a.name,menge:a.verfuegbar??a.bestand,
        minMenge:+a.mindest||0,verbrauch30:a.verbrauch30}))}/>}
    {seg==="bestand"&&<>
    {/* Correction 18.07 : VRAI inventaire du Lager — tous les articles avec
        quantité en stock (saisie/édition dans l'app) ; le disponible se
        recalcule en TEMPS RÉEL = Gesamtbestand − aktuell draußen (Verlauf). */}
    <div className="kf-lt-betraege" style={{marginBottom:12}}>
      <div className="kf-lt-b frei"><span className="lbl" style={{margin:0}}>{tt("Artikel im Lager")}</span><b>{invK.artikel}</b></div>
      <div className="kf-lt-b"><span className="lbl" style={{margin:0}}>{tt("Aktuell draußen")}</span><b>{invK.draussen}</b></div>
      <div className="kf-lt-b"><span className="lbl" style={{margin:0}}>{tt("Unter Mindest")}</span><b style={{color:invK.unterMindest?C.red:undefined}}>{invK.unterMindest}</b></div>
      <div className="kf-lt-b"><span className="lbl" style={{margin:0}}>{tt("Lagerwert")}</span><b>{euro(invK.wert)}</b></div>
    </div>
    <Sec n="📦" t={`INVENTAR — LAGERBESTAND (${inventar.length})`}
      sub="Alle Artikel des Lagers mit Bestand. Verfügbar = Gesamtbestand − aktuell auf Baustellen/bei Mitarbeitern − als defekt zurückgegeben (aus dem Verlauf, in Echtzeit). Defektes bleibt im Lager, zählt aber nicht als einsatzbereit. Fällt „Verfügbar“ unter den Mindestbestand, schlägt der Nachbestell-Radar an.">
      <div className="kf-lt-akt no-print" style={{marginBottom:8}}>
        {!invForm&&<button className="btn-addp" onClick={()=>setInvForm({name:"",kategorie:"sonstiges",gruppe:"Sonstiges",einheit:"Stück",bestand:"",mindest:"",preis:"",standort:"",notiz:"",lager:"baustelle",qrAnzahl:""})}>+ {tt("Artikel")}</button>}
        <div className="seg2" style={{marginLeft:"auto"}}>
          <button className={invLager==="alle"?"on":""} onClick={()=>setInvLager("alle")}>{tt("Alle")}</button>
          <button className={invLager==="baustelle"?"on":""} onClick={()=>setInvLager("baustelle")}>🏗 {tt("Baustellen-Lager")}</button>
          <button className={invLager==="buero"?"on":""} onClick={()=>setInvLager("buero")}>🏢 {tt("Büro & Firmen-Inventar")}</button></div>
      </div>
      {invForm&&<div className="kf-item blau" style={{marginBottom:10}}>
        <div className="fp-form">
          <label className="lbl">{tt("Bezeichnung")} *
            <input className="inp" value={invForm.name} onChange={e=>setInvForm({...invForm,name:e.target.value})}/></label>
          <label className="lbl">{tt("Kategorie")}
            <select className="inp" value={invForm.kategorie} onChange={e=>setInvForm({...invForm,kategorie:e.target.value})}>
              {MAT_KATEGORIEN.map(k=><option key={k} value={k}>{tt(matKategorieLabel(k))}</option>)}</select></label>
          <label className="lbl">{tt("Gruppe")}
            <input className="inp" value={invForm.gruppe||""} onChange={e=>setInvForm({...invForm,gruppe:e.target.value})} placeholder={tt("z. B. ATWS, FA, Signalisierung")}/></label>
          <label className="lbl">{tt("Einheit")}
            <input className="inp" value={invForm.einheit} onChange={e=>setInvForm({...invForm,einheit:e.target.value})} placeholder="Stück"/></label>
          <label className="lbl">{tt("Gesamtbestand")}
            <input className="inp" type="number" min="0" step="1" value={invForm.bestand} onChange={e=>setInvForm({...invForm,bestand:e.target.value})}/></label>
          <label className="lbl">{tt("Mindestbestand")}
            <input className="inp" type="number" min="0" step="1" value={invForm.mindest} onChange={e=>setInvForm({...invForm,mindest:e.target.value})}/></label>
          <label className="lbl">{tt("Wert € / Einheit")}
            <input className="inp" type="number" min="0" step="0.01" value={invForm.preis} onChange={e=>setInvForm({...invForm,preis:e.target.value})}/></label>
          <label className="lbl">{tt("Standort im Lager")}
            <input className="inp" value={invForm.standort||""} onChange={e=>setInvForm({...invForm,standort:e.target.value})}/></label>
          <label className="lbl">{tt("Lager")}
            <select className="inp" value={invForm.lager||artikelLager(invForm)} onChange={e=>setInvForm({...invForm,lager:e.target.value})}>
              {MAT_LAGER.map(([l,lb])=><option key={l} value={l}>{matLagerIcon(l)} {tt(lb)}</option>)}</select></label>
          <label className="lbl" title={tt("Jede Einheit bekommt ihren eigenen QR-Code (Nr. 1…N) — alle Etiketten auf einmal druckbar")}>{tt("Anzahl Einzel-QR (optional)")}
            <input className="inp" type="number" min="0" step="1" value={invForm.qrAnzahl??""} placeholder={tt("z. B. 10")} onChange={e=>setInvForm({...invForm,qrAnzahl:e.target.value})}/></label>
        </div>
        <div className="kf-lt-akt" style={{marginTop:8}}>
          <button className="btn-prim fp-einst-btn" onClick={invSpeichern}>{tt("Speichern")}</button>
          <button className="btn-ghost sm" onClick={()=>setInvForm(null)}>{tt("Abbrechen")}</button></div>
      </div>}
      {inventar.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Artikel")}</th><th>{tt("Kategorie")}</th><th>{tt("Gruppe")}</th><th className="r">{tt("Gesamt")}</th><th className="r">{tt("Draußen")}</th><th className="r">{tt("Defekt")}</th><th className="r">{tt("Verfügbar")}</th><th className="r">{tt("Mindest")}</th><th className="r">{tt("Wert €")}</th><th>{tt("Standort")}</th><th className="no-print"/></tr></thead>
        <tbody>{inventar.filter(a=>invLager==="alle"||artikelLager(a)===invLager).map(a=>(<tr key={a.id}>
          <td className="b">{artikelLager(a)==="buero"&&<span title={tt("Büro & Firmen-Inventar")}>🏢 </span>}{a.name}{a.unterMindest&&<span className="wchip red" style={{marginLeft:6}}>{tt("nachbestellen")}</span>}</td>
          <td className="fns">{tt(matKategorieLabel(a.kategorie))}</td>
          <td className="fns">{a.gruppe||"—"}</td>
          <td className="r mono">{a.bestand} {a.einheit}</td>
          <td className="r mono">{a.draussen||"–"}</td>
          {/* 09.08 : la casse a sa colonne. Sans elle, « Verfügbar » tombe
              sous « Gesamt » sans que rien n'explique pourquoi — et le
              magasinier croit à une erreur de comptage. */}
          <td className="r mono" style={{color:a.defekt?C.red:undefined}}
            title={a.defekt?tt("Als defekt zurückgegeben — im Lager, aber nicht einsatzbereit"):""}>{a.defekt||"–"}</td>
          {/* 03.09.2026 — WILFRID TRANCHE (renvoi (d) de la vague 3) : LA
              BRANCHE AMBRE EST MORTE, ELLE S'EN VA. Elle disait
              `a.verfuegbar<0 ? C.amber : undefined` — un disponible NEGATIF
              peint en ambre pour signaler « il y en a plus dehors que
              possede ». Le 02.09, Wilfrid a tranche l'inverse dans
              `modules/material/logic.js` : « un depot n'a pas de stock
              negatif ». Mesure, les deux chemins de cette fonction :
              `verfuegbar = st ? st.imLager : Math.round(Math.max(0, bestand −
              d − defekt)*100)/100`, et `imLager` vaut lui-meme
              `Math.round(Math.max(0, bestand − draussen − defekt)*100)/100`
              (logic.js l.781). Le plancher est 0 des DEUX cotes :
              `a.verfuegbar<0` ne peut plus etre vrai. Une condition qui ne
              peut pas se declencher n'avertit personne — elle fait seulement
              croire que le cas est couvert. Le cas, lui, est desormais dit
              ailleurs : `unterMindest` (rouge) et le Nachbestell-Radar. */}
          <td className="r mono b" style={{color:a.unterMindest?C.red:undefined}}>{a.verfuegbar}</td>
          <td className="r mono">{a.mindest??"–"}</td>
          <td className="r mono">{a.preis?euro(a.preis):"–"}</td>
          <td className="fns">{a.standort||"–"}</td>
          <td className="no-print"><button className="linkbtn" onClick={()=>setInvForm({...a,bestand:a.bestand,mindest:a.mindest??"",preis:a.preis})}>✎</button> <button className="linkbtn" onClick={()=>invLoeschen(a)}>🗑</button></td>
        </tr>))}
        </tbody></table></div>:<Empty>{tt("Noch kein Artikel im Lager-Inventar — „+ Artikel“ oder Demo laden.")}</Empty>}
    </Sec>
    <Sec n="🛒" t={`NACHBESTELL-RADAR (${invNach.length})`}
      sub="Artikel, deren verfügbarer Lagerbestand unter den Mindestbestand gefallen ist — nachbestellen oder von der Baustelle zurückholen.">
      {invNach.length?invNach.map(a=>(<div key={a.id} className="warnrow" style={{borderLeftColor:C.amber}}>
        📦 {a.name} · {tt("Verfügbar")} {a.verfuegbar} &lt; {tt("Mindest")} {a.mindest} — {tt("fehlen")} <b>{a.fehlt}</b> {a.einheit}{a.draussen?` · ${a.draussen} ${tt("draußen")}`:""}</div>))
        :<div className="okrow">{I.check}<span>{tt("Alle Artikel über dem Mindestbestand.")}</span></div>}
    </Sec>
    {/* Wortlaut 160 (21.08) — le radar montre l'UNION des deux retards, et
        CHAQUE LIGNE DIT LEQUEL. Le texte de la section a promis pendant des
        mois l'ancienneté pendant que la liste ne montrait que la fin
        d'Einsatz : il dit désormais exactement ce que sa liste montre. */}
    <Sec n="⚠" t={`RÜCKGABE-RADAR (${radar.length})${radarW?` — DRAUSSEN: ${euro(radarW)}`:""}`}
      sub="Nie zurückgebuchtes Material, noch „auf Baustelle“ oder „bei Mitarbeiter“ — entweder ist der letzte Stand älter als 7 Tage, oder der Einsatz ist laut Plan vorbei. Jede Zeile nennt ihren Grund.">
      {radar.length?radar.map(v=>(<div key={v.artikelId+"|"+v.baustelle} className="warnrow" style={{borderLeftColor:C.red}}>
        {v.name} · {v.menge} {tt("draußen")} ({v.baustelle}{v.seit?` · ${tt("seit")} ${dateLabel(new Date(v.seit))}`:""})
        {v.grund?<> — <b>{tt(ueberfaelligGrundLabel(v.grund))}</b></>:null}</div>))
        :<div className="okrow">{I.check}<span>{tt("Nichts überfällig: alles zurück — oder keine 7 Tage draußen und der Einsatz läuft noch.")}</span></div>}
      {/* n°116 : « lorsqu'un Schicht est storniert ou Ausfallschicht, la
          planification de la sortie du matériel doit être ANNULÉE ». La
          liste était un simple texte gris — elle devient une vraie
          réclamation, position par position. */}
      {/* Konzept Optimierung 08.08 §6.5 — LA CASCADE. Savoir qu'une Schicht
          est annulée ne suffit pas : chaque position reçoit une SUITE, et
          celles qui demandent un geste humain se distinguent des autres.
          Rien n'est effacé — le Verlauf reste. */}
      {stornoMat.length>0&&(()=>{const k=stornoKaskade(stornoMat.map(v=>({...v,
          kostenCt:Math.round((+((mat.inventar||[]).find(a=>normName(a.name)===normName(v.name))||{}).preis||0)
            *(mengeZahl(v.menge)||0)*100)})));
        return(<div className="warn-gross" style={{marginTop:12}} role="alert">
        <div>🚨 <b>{tt("MATERIAL-AUSGANG ANNULLIERT")} ({stornoMat.length})</b> — {tt(k.text)}</div>
        {k.kostenHinweis&&<div className="warn-gross-sub">
          {euro(k.wertBetroffenCt/100)} — {tt(k.kostenHinweis)}</div>}
        {k.positionen.slice(0,12).map((v,i)=>(
          <div key={i} className="drow" style={{background:"transparent",padding:"2px 0"}}>
            <span className="b w150">{v.name}</span>
            <span className="mono">{tt("Mg.")} {v.menge||"–"}</span>
            <span className="grow fns">{v.baustelle} · {tt(DAYS[v.dtag]||"")}{v.dateIso?" "+v.dateIso:""}</span>
            <span className={"wchip "+(v.handeln?"red":"slate")}>{tt(v.folge)}</span>
            {/* §6.5 — nommer la conséquence ne suffit pas : le geste est ici.
                Ce qui n'est jamais sorti se retire du plan ; ce qui est
                dehors se reprend là où les mouvements se bookent. */}
            {v.neueLage==="verfuegbar"
              ?<button className="linkbtn no-print" title={tt("Diese Planposition entfernen — der Bedarf besteht nicht mehr")}
                 onClick={async()=>{if(!await frage({titel:tt("Position entfernen?"),text:`${v.name} · ${v.baustelle}`}))return;
                   updateWeek(v.wi,w=>{w.blocks[v.bi].mat.splice(v.mi,1);});}}>
                 {tt("Position entfernen")}</button>
              :<button className="linkbtn no-print" title={tt("Rückgabe dort erfassen, wo die Bewegungen gebucht werden")}
                 onClick={()=>setSeg("verfolgung")}>{tt("Rückgabe erfassen")}</button>}
          </div>))}
        {k.positionen.length>12&&<span className="warn-gross-sub">… {k.positionen.length-12} {tt("weitere")}</span>}
      </div>);})()}
    </Sec></>}
    {matVorschau&&<DateiVorschau file={matVorschau} name={matVorschau.name} onClose={()=>setMatVorschau(null)}/>}
  </div>);
}

// ---------- LOHN-MONAT (Kalendermonat · Zuschläge · MA-Verlauf · Monats-Abschluss) ----------
function ZuschlagConfig({sd,setStammdaten}){
  const Z=sd.zuschlaege||ZUSCHLAG_DEF;
  // n°226 : ces Regeln et cette liste de Feiertage SONT la paie (NZ/SZ/FZ et
  // la Feiertagsvergütung n°104/n°223) — même trace que LohnSaetze (n°134) :
  // `ref` porte le sujet, a===b n'écrit rien, le journal ne bloque jamais.
  // 03.09.2026 (14 h) — TOUS les codes émis ici passent au SOULIGNÉ ASCII
  // (`feiertag_entfernt`, `zuschlag_regel_geaendert`, `steuerklasse_geaendert`…).
  // Ils étaient les seuls du dépôt à porter un ESPACE : un code de journal est
  // une CLÉ, et `aktionRepli` (repli append-only de K-1676) déplie déjà `_` en
  // espace — les deux formes désignaient le même acte. Le libellé lisible est
  // dans AKTION_LABEL ; l'ancienne clé y reste, marquée « historique ».
  const vorherRef=React.useRef({});
  const journal=(aktion,ref,vorher,nachher)=>{
    const a=vorher==null||vorher===""?"—":String(vorher);
    const b=nachher==null||nachher===""?"—":String(nachher);
    if(a===b)return;
    try{logEreignis({domaene:"lohn",aktion,ref,vorher:a,nachher:b});}catch{/* le journal ne bloque jamais une saisie */}};
  const spur=(k,aktion,ref)=>({
    onFocus:e=>{vorherRef.current[k]=e.target.value;},
    onBlur:e=>{const v0=vorherRef.current[k];
      if(v0!==undefined)journal(aktion,ref,v0,e.target.value);
      delete vorherRef.current[k];}});
  // n°292 (Wortlaut 159 ④) : toute ecriture GELE d abord les numeros de
  // Lohnart. Ensuite, plus rien ne les deplace — ni une desactivation, ni une
  // suppression, ni un changement d ordre.
  const upd=(i,f,v)=>{const regeln=mitFestenLohnarten(Z.regeln).map((r,x)=>x===i?{...r,[f]:v}:r);
    setStammdaten({...sd,zuschlaege:{...Z,regeln}});};
  const kollisionen=lohnartKollisionen(Z.regeln);
  const kollidiert=(r,i)=>kollisionen.some(k=>k.lohnart===lohnartFuerRegel(r,i));
  const updTage=(i,wd)=>{const r=Z.regeln[i];const t=new Set(r.tage||[]);
    const hatte=t.has(wd);
    journal("zuschlag_regel_geaendert",{regel:r.name||"—",feld:"tag "+DAYS_S[wd]},hatte?"an":"aus",hatte?"aus":"an");
    t.has(wd)?t.delete(wd):t.add(wd);upd(i,"tage",[...t].sort());};
  const add=()=>{const la=naechsteFreieLohnart(Z.regeln);
    // Wortlaut 159 ② : le defaut se pose UNE fois, ici, au rang de la regle.
    journal("zuschlag_regel_hinzugefuegt",{regel:"Neuer Zuschlag"},"—",`10% nacht (inaktiv) · Lohnart ${la}`);
    setStammdaten({...sd,zuschlaege:{...Z,regeln:[...mitFestenLohnarten(Z.regeln),{id:uid(),name:"Neuer Zuschlag",proz:10,typ:"nacht",von:"22:00",bis:"06:00",tage:[],aktiv:false,lohnart:la}]}});};
  // 04.09.2026, règle (1) : une règle de majoration EST du salaire (nuit,
  // week-end). La boîte nomme ce qui part et dit que rien ne le rend.
  const del=async(i)=>{const rr=Z.regeln[i]||{};
    if(await frage({titel:tt("Zuschlag-Regel löschen?"),text:rr.name||undefined,
      details:`${rr.proz??"?"}% ${rr.typ||"?"}${rr.von?` · ${rr.von}–${rr.bis||""}`:""}\n${tt("Der Zuschlag wird ab sofort nicht mehr berechnet. Dieser Schritt ist unwiderruflich.")}`,
      okLabel:tt("Ja, löschen")})){
    const r=Z.regeln[i]||{};
    journal("zuschlag_regel_geloescht",{regel:r.name||"—"},`${r.proz??"?"}% ${r.typ||"?"} · Lohnart ${lohnartFuerRegel(r,i)}`,"—");
    // Geler AVANT de retirer : les survivantes gardent leur numero.
    setStammdaten({...sd,zuschlaege:{...Z,regeln:mitFestenLohnarten(Z.regeln).filter((_,x)=>x!==i)}});}};
  const[fTxt,setFTxt]=useState("");
  const addF=()=>{const d=clean(fTxt);if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return;
    if(!(Z.feiertage||[]).includes(d)){
      journal("feiertag_hinzugefuegt",{datum:d},"—",d);
      setStammdaten({...sd,zuschlaege:{...Z,feiertage:[...(Z.feiertage||[]),d].sort()}});}
    setFTxt("");};
  const delF=(d)=>{journal("feiertag_entfernt",{datum:d},d,"—");
    setStammdaten({...sd,zuschlaege:{...Z,feiertage:(Z.feiertage||[]).filter(x=>x!==d)}});};
  return(<div>
    <Sec n="%" t="ZUSCHLAG-REGELN — BEGINN, ENDE, PROZENT: ALLES EINSTELLBAR"
      sub="Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.">
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Aktiv")}</th><th>{tt("Name")}</th><th className="r">%</th><th>{tt("Art")}</th><th>{tt("von")}</th><th>{tt("bis")}</th><th>{tt("Tage")}</th><th className="r">{tt("Lohnart")}</th><th/></tr></thead>
        {/* 03.09 (16 h) : les cinq `spur(…)` de cette ligne portaient encore
            « zuschlag-regel geaendert » — la clé souligné existait déjà côté
            `journal(…)`. Un acte, une clé ; le balayage lit `spur`/`pauseSpur`. */}
        <tbody>{Z.regeln.map((r,i)=>(<tr key={r.id||i}>
          <td><input type="checkbox" checked={!!r.aktiv} onChange={e=>{
            journal("zuschlag_regel_geaendert",{regel:r.name||"—",feld:"aktiv"},r.aktiv?"an":"aus",e.target.checked?"an":"aus");
            upd(i,"aktiv",e.target.checked);}}/></td>
          <td><input className="inp cell" value={r.name} {...spur(`zr|${r.id||i}|name`,"zuschlag_regel_geaendert",{regel:r.name||"—",feld:"name"})} onChange={e=>upd(i,"name",e.target.value)}/></td>
          <td className="r"><input className="inp cell lohn" type="number" value={r.proz} {...spur(`zr|${r.id||i}|proz`,"zuschlag_regel_geaendert",{regel:r.name||"—",feld:"prozent"})} onChange={e=>upd(i,"proz",e.target.value===""?"":+e.target.value)}/></td>
          <td><select className="inp cell" value={r.typ} onChange={e=>{
            journal("zuschlag_regel_geaendert",{regel:r.name||"—",feld:"art"},ZUSCHLAG_TYP[r.typ]||r.typ,ZUSCHLAG_TYP[e.target.value]||e.target.value);
            upd(i,"typ",e.target.value);}}>
            {Object.entries(ZUSCHLAG_TYP).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></td>
          {/* 04.09.2026, règle (3) : largeur nommée en `ch` (w-zeit) au lieu d'un
              74 px inventé sur place ; `num` aligne l'heure à droite. */}
          <td><input className="inp cell w-zeit num" aria-label={tt("von")} placeholder={tt("––:––")} value={r.von||""} {...spur(`zr|${r.id||i}|von`,"zuschlag_regel_geaendert",{regel:r.name||"—",feld:"von"})} onChange={e=>upd(i,"von",e.target.value)}/></td>
          <td><input className="inp cell w-zeit num" aria-label={tt("bis")} placeholder={tt("––:––")} value={r.bis||""} {...spur(`zr|${r.id||i}|bis`,"zuschlag_regel_geaendert",{regel:r.name||"—",feld:"bis"})} onChange={e=>upd(i,"bis",e.target.value)}/></td>
          <td style={{whiteSpace:"nowrap"}}>{r.typ==="tag"?DAYS_S.map((d,wd)=>(
            <label key={wd} className="chk" style={{display:"inline-flex",marginRight:4}}>
              <input type="checkbox" checked={(r.tage||[]).includes(wd)} onChange={()=>updTage(i,wd)}/>{d}</label>))
            :<span className="fns">—</span>}</td>
          <td className="r"><input className="inp cell lohn" type="number" step="1" value={lohnartFuerRegel(r,i)} {...spur(`zr|${r.id||i}|lohnart`,"zuschlag_regel_geaendert",{regel:r.name||"—",feld:"DATEV-Lohnart"})} onChange={e=>upd(i,"lohnart",e.target.value===""?"":+e.target.value)}/>
            {kollidiert(r,i)&&<span className="wchip amber" style={{marginLeft:6}}>{tt("Nummer doppelt vergeben")}</span>}</td>
          <td><button className="edp-del" onClick={()=>del(i)}>{tt("×")}</button></td></tr>))}
        </tbody></table></div>
      <button className="btn-addp" style={{marginTop:8}} onClick={add}>{tt("+ Zuschlag-Regel")}</button>
    </Sec>
    <Sec n="🎌" t={`FEIERTAGE (${(Z.feiertage||[]).length})`} sub="Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).">
      <div className="fin-form">
        <DatumFeld className="inp" value={fTxt} onChange={e=>setFTxt(e.target.value)}/>
        <button className="btn-ghost sm" onClick={addF}>{tt("+ Feiertag")}</button></div>
      <div>{(Z.feiertage||[]).map(d=>(<span key={d} className="wchip" style={{background:"#F6EFDD",color:"#8F7434",margin:"0 6px 6px 0",display:"inline-flex",alignItems:"center",gap:6}}>
        {d}<button className="edp-del" style={{fontSize:"var(--fs-md)"}} onClick={()=>delF(d)}>{tt("×")}</button></span>))}</div>
    </Sec>
  </div>);
}
// Prestige-Dokument: Einsatzplan der Woche als brandiertes PDF (Baukasten-Format)
// n°124 : `sagen` porte le message à l'écran (toast) au lieu d'une fenêtre
// système. Repli sur console si l'appelant n'en fournit pas — jamais `alert`.
function printEinsatzplan(week,sagen){
  const dire=(m)=>{ if(sagen)sagen(m,"warn"); else console.warn("[pdf]",m); };
  if(!week||!(week.blocks||[]).length){dire(tt("Keine Baustellen in dieser Woche."));return;}
  const mon=revDate(week.monday);const kw=mon?isoWeek(mon):"";
  const dstr=mon?mon.toLocaleDateString(activeLocale())+" – "+new Date(mon.getTime()+6*86400000).toLocaleDateString(activeLocale()):week.tag;
  const cards=(week.blocks||[]).map(b=>{
    const title=(b.titles||[]).find(Boolean)||"—";
    const act=[];for(let d=0;d<7;d++){const D=b.days[d];if(D.uhrzeit||D.kunde||D.anr)act.push(d);}
    if(!act.length)return "";
    // n°173 : même règle qu'à l'écran — une flèche entre deux jours ne doit
    // pas laisser croire que les jours du milieu sont travaillés.
    const sp2=tagesSpanne(act);
    const span=sp2.mehrtaegig?"<span class=km>"+DAYS_S[sp2.von]+" → "+DAYS_S[sp2.bis]
      +(sp2.durchgehend?"":" ("+sp2.anzahl+" "+tt("Tage")+")")+"</span>":"";
    const days=act.map(d=>{const D=b.days[d];
      const team=(b.pers||[]).map(p=>p.perDay[d]).filter(pd=>(pd.gemeldet||pd.abgerechnet||pd.funktion));
      const rows=team.map(pd=>"<tr><td>"+(pd.funktion||"—")+"</td><td>"+(pd.gemeldet||"—")+"</td><td>"+(pd.abgerechnet||"<i style=color:#9AA5B2>wie gemeldet</i>")+"</td><td class=c>"+(isX(pd.auto)?"🚗":"")+"</td></tr>").join("");
      // n°64 : dans le plan imprimé/exporté, une URL de carte de 200 caractères
      // faisait exploser la ligne. Le texte reste, le lien devient un mot.
      const tpT=treffpunktTeile(D.tp);
      const tpTxt=[tpT.text,tpT.url?`<a href="${tpT.url}">🗺 ${treffpunktLinkLabel(tpT.host)}</a>`:""].filter(Boolean).join(" ");
      const logi=[tpTxt?"📍 "+tpTxt:"",D.ap?"👤 "+D.ap:""].filter(Boolean).join(" &nbsp;·&nbsp; ");
      return "<div class=kd><div class=kdh><b>"+tt(DAYS[d])+"</b> <span>"+[D.uhrzeit,D.kunde,D.anr].filter(Boolean).join(" · ")+"</span>"+(D.status?" <span class=stt>"+D.status+"</span>":"")+"</div>"+(logi?"<div class=logi>"+logi+"</div>":"")+(rows?"<table class=tm><thead><tr><th>Funktion</th><th>Gemeldet als</th><th>Abgerechnet als</th><th class=c>🚗</th></tr></thead><tbody>"+rows+"</tbody></table>":"")+"</div>";
    }).join("");
    return "<div class=k><div class=kh><span class=kn>"+title+"</span>"+span+"</div>"+days+"</div>";
  }).join("");
  const now=new Date().toLocaleDateString(activeLocale());
  const html="<!doctype html><html lang=de><head><meta charset=utf-8><title>Einsatzplan KW "+kw+"</title><style>"
    +"*{box-sizing:border-box;margin:0;padding:0}body{font-family:"+FONT_STACK+";color:#12253D;padding:30px 34px;font-size:12px}"
    +".head{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#0C1826,#13233A);color:#fff;padding:18px 24px;border-radius:12px;margin-bottom:18px}"
    +".bl{display:flex;align-items:center;gap:12px}.logo{height:40px}.brand{font-size:19px;font-weight:900;letter-spacing:2px;color:#D4BC85}.brand small{display:block;font-size:9px;letter-spacing:3px;color:#9DB0C4;font-weight:700;margin-top:2px}"
    +".doc{text-align:right}.doc h1{font-size:16px;font-weight:900;color:#D4BC85}.doc div{font-size:11px;color:#CFE0F0;margin-top:3px}"
    +".k{border:1px solid #E3E7ED;border-radius:11px;overflow:hidden;margin-bottom:13px;break-inside:avoid}"
    +".kh{background:linear-gradient(120deg,#13233A,#1B324E);padding:9px 14px;display:flex;align-items:center;gap:10px}.kn{color:#D4BC85;font-size:15px;font-weight:900}"
    +".km{color:#D4BC85;font-size:10px;font-weight:800;border:1px solid rgba(185,154,86,.5);padding:1px 8px;border-radius:20px}"
    +".kd{padding:9px 14px;border-top:1px solid #EEF1F5}.kd:first-of-type{border-top:none}.kdh{font-size:12px;margin-bottom:5px}.kdh b{color:#12253D}.kdh span{color:#5A6572}"
    +".stt{background:#F6EFDD;color:#8F7434;font-size:9.5px;font-weight:800;padding:1px 7px;border-radius:20px;margin-left:4px}"
    +".logi{font-size:10.5px;color:#5A6572;margin-bottom:5px}"
    +".tm{width:100%;border-collapse:collapse}.tm th{font-size:8.5px;text-transform:uppercase;letter-spacing:.4px;color:#76828F;text-align:left;padding:2px 7px;border-bottom:1px solid #B99A56}.tm th.c,.tm td.c{text-align:center;width:34px}"
    +".tm td{padding:3px 7px;font-size:11px;border-bottom:1px solid #F1F3F7}.tm td:first-child{font-weight:800;color:#8F7434}"
    +".foot{margin-top:16px;padding-top:10px;border-top:1px solid #E3E7ED;font-size:9px;color:#76828F}@media print{body{padding:0}@page{margin:13mm}}"
    +"</style></head><body>"
    +"<div class=head><div class=bl><img class=logo src=\""+LOGO+"\"><div class=brand>JOSAN<small>BAHNBETRIEB</small></div></div><div class=doc><h1>Einsatzplan · KW "+kw+"</h1><div>"+dstr+"</div></div></div>"
    +cards
    +"<div class=foot>Erstellt am "+now+" · Josan-Bahnbetrieb · Disposition</div></body></html>";
  const w=window.open("","_blank");if(!w){dire(tt("Bitte Pop-ups erlauben, um die PDF zu erzeugen."));return;}
  w.document.write(html);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch{}},400);
}
// Prestige-Dokument: Lohnabrechnung als brandiertes PDF (Druck → als PDF speichern)
// n°225 : la fiche reçoit AUSSI les catégories du mois (kategorienAusDaten,
// même pont que le Lohn-Monat) — sans elles, elle refusait même le document
// d'un mois entièrement payé en Krank, et son « Brutto gesamt » contredisait
// l'écran au-dessus. Le tableau reste par Einsatz ; la boîte ABRECHNUNG dit
// l'argent complet, catégorie par catégorie (Grundlohn nu, n°224).
function printLohnabrechnung(data,sd,name,mk,ist,sagen,kategorien){
  const dire=(m)=>{ if(sagen)sagen(m,"warn"); else console.warn("[pdf]",m); };
  // n°320 — LE BULLETIN DE PAIE. Une espace surnuméraire et le PDF sortait
  // vide : zéro ligne, zéro heure, pour un homme qui a travaillé.
  const all=allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt&&gleicherName(e.name,name)&&monthKey(e.date)===mk).sort((a,b)=>a.date-b.date);
  const maK=maByName(sd,name);
  const kl=(kategorien&&kategorien.length&&maK)?kategorienLohn(sd,maK,kategorien):null;
  const katSum=(kl&&kl.betrag)||0;
  if(!all.length&&!(katSum>0)){dire(tt("Keine Einsätze für")+" "+name+" "+tt("in")+" "+monthLabel(mk)+".");return;}
  const eF=(n)=>(n||0).toLocaleString(activeLocale(),{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
  const hF=(min)=>((min||0)/60).toLocaleString(activeLocale(),{minimumFractionDigits:2,maximumFractionDigits:2});
  let grund=0,neth=0,zusum,brutto;const zuAgg={};
  const trs=all.map(e=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);
    // n°195 : une fiche de paie totalise les heures PAYEES. Elle additionnait
    // celles du PLAN et les posait sous un montant calcule sur le REEL — le
    // salarie lisait « Netto-Stunden 7,50 h » au-dessus de 88,00 €, soit
    // 22,00 €/h affiches qui ne redonnaient pas le montant paye.
    grund+=L.grund;neth+=L.net;
    L.zu.list.forEach(z=>{zuAgg[z.name]=(zuAgg[z.name]||0)+z.eur;});
    const zt=L.zu.list.length?L.zu.list.map(z=>z.name.split(" ")[0]+" "+eF(z.eur)).join("<br>"):"–";
    // Meme regle pour la PLAGE : celle qui a servi au calcul, pas celle prevue.
    const uz=(L.ist&&L.von&&L.bis)?(L.von+"-"+L.bis):(e.uhrzeit||"—");
    // n°230 : sur la fiche REMISE au salarie, le total d une ligne est la somme
    // de ce que cette ligne imprime — il additionnera lui-meme, a la main.
    return "<tr><td>"+dateLabel(e.date)+" · <b>"+(e.baustelle||"—")+"</b></td><td>"+(e.funktion||"—")+"</td><td class=r>"+uz+"</td><td class=r>"+hF(L.net)+"</td><td class=r>"+(L.rate?eF(L.rate):"—")+"</td><td class=r>"+eF(geldLinie(L.grund))+"</td><td class=r>"+zt+"</td><td class=r b>"+eF(einsatzAnzeigeTotal(L))+"</td></tr>";
  }).join("");
  // n°230 : la fiche remise au salarie applique la MEME regle que la porte de
  // la paie et que le Stundenzettel — chaque ligne de Zuschlag du mois arrondie
  // au centime (`lib/lohn.js#geldLinie`), et le Brutto n est que la somme des
  // lignes affichees. Elle additionnait l exact et arrondissait le total : ses
  // propres puces ne faisaient pas son propre « Brutto gesamt ».
  for(const k of Object.keys(zuAgg))zuAgg[k]=geldLinie(zuAgg[k]);
  grund=geldLinie(grund);
  zusum=geldLinie(Object.values(zuAgg).reduce((s,v)=>s+v,0));
  brutto=geldLinie(grund+zusum);
  const zuBreak=Object.entries(zuAgg).map(([n,v])=>"<div class=srow><span>"+n+"</span><span>"+eF(v)+"</span></div>").join("");
  const now=new Date().toLocaleDateString(activeLocale());
  const html="<!doctype html><html lang=de><head><meta charset=utf-8><title>Lohnabrechnung "+name+" "+mk+"</title><style>"
    +"*{box-sizing:border-box;margin:0;padding:0}body{font-family:"+FONT_STACK+";color:#12253D;padding:32px 36px;font-size:12px}"
    +".head{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#0C1826,#13233A);color:#fff;padding:20px 26px;border-radius:12px}"
    +".bl{display:flex;align-items:center;gap:13px}.logo{height:44px}.brand{font-size:20px;font-weight:900;letter-spacing:2px;color:#D4BC85}.brand small{display:block;font-size:10px;letter-spacing:3px;color:#9DB0C4;font-weight:700;margin-top:2px}"
    +".doc{text-align:right}.doc h1{font-size:17px;font-weight:900;color:#D4BC85}.doc div{font-size:11px;color:#CFE0F0;margin-top:3px}"
    +".meta{display:flex;gap:26px;margin:22px 2px 12px;flex-wrap:wrap}.meta div span{display:block;font-size:9px;text-transform:uppercase;letter-spacing:.6px;color:#76828F;font-weight:800}.meta div b{font-size:14px;color:#12253D}"
    +"table{width:100%;border-collapse:collapse;margin-top:6px}thead{display:table-header-group}th{font-size:9px;text-transform:uppercase;letter-spacing:.4px;color:#76828F;text-align:left;padding:7px 8px;border-bottom:2px solid #B99A56}th.r,td.r{text-align:right}"
    +"td{padding:7px 8px;border-bottom:1px solid #EEF1F5;font-size:11px;vertical-align:top}tr{break-inside:avoid}td.b{font-weight:900}tr.tot td{border-top:2px solid #B99A56;background:#F6EFDD;font-weight:900;font-size:12px;padding:9px 8px}"
    +".sum{margin:20px 0 0 auto;width:320px;border:1px solid #E3E7ED;border-radius:12px;overflow:hidden;break-inside:avoid}.srow{display:flex;justify-content:space-between;padding:8px 14px;font-size:12px;border-bottom:1px solid #EEF1F5}"
    +".srow.h{background:#0C1826;color:#D4BC85;font-weight:900;text-transform:uppercase;letter-spacing:.5px;font-size:10.5px}.srow.big{background:#F6EFDD;font-weight:900;font-size:15px;color:#12253D;border-bottom:none}"
    +".foot{margin-top:24px;padding-top:12px;border-top:1px solid #E3E7ED;font-size:9px;color:#76828F;line-height:1.5}@media print{body{padding:0}@page{margin:13mm}}"
    +"</style></head><body>"
    +"<div class=head><div class=bl><img class=logo src=\""+LOGO+"\"><div class=brand>JOSAN<small>BAHNBETRIEB</small></div></div><div class=doc><h1>Lohnabrechnung</h1><div>"+monthLabel(mk)+"</div></div></div>"
    +"<div class=meta><div><span>Mitarbeiter</span><b>"+name+"</b></div><div><span>Zeitraum</span><b>"+monthLabel(mk)+"</b></div><div><span>Einsätze</span><b>"+all.length+"</b></div><div><span>Netto-Stunden</span><b>"+hF(neth)+" h</b></div></div>"
    +"<table><thead><tr><th>Datum · Baustelle</th><th>Funktion</th><th class=r>Uhrzeit</th><th class=r>Netto h</th><th class=r>Satz</th><th class=r>Grundlohn</th><th class=r>Zuschläge</th><th class=r>Gesamt</th></tr></thead><tbody>"
    +trs+"<tr class=tot><td colspan=5>Summe "+monthLabel(mk)+"</td><td class=r>"+eF(grund)+"</td><td class=r>"+eF(zusum)+"</td><td class=r>"+eF(brutto)+"</td></tr></tbody></table>"
    +"<div class=sum><div class='srow h'><span>Abrechnung</span><span></span></div><div class=srow><span>Grundlohn</span><span>"+eF(grund)+"</span></div>"+zuBreak+"<div class=srow><span><b>Zuschläge gesamt</b></span><span><b>"+eF(zusum)+"</b></span></div>"
    // n°225 : une ligne par catégorie PAYÉE (heures × Grundlohn nu) — le
    // « Brutto gesamt » redevient la somme de ce que la boîte énumère.
    +(kl?Object.values(kl.je).filter(k=>k.summe>0).map(k=>"<div class=srow><span>"+k.kuerzel+" "+hF(k.stunden*60)+" h</span><span>"+eF(k.summe)+"</span></div>").join(""):"")
    +"<div class='srow big'><span>Brutto gesamt</span><span>"+eF(brutto+katSum)+"</span></div></div>"
    +"<div class=foot>Erstellt am "+now+" · Josan-Bahnbetrieb · Grundlage: Einsatzplanung, Stundenlöhne und Zuschlagsregeln (Nacht/Sonntag/Feiertag). Diese Aufstellung dient der Kalkulation und ersetzt keine amtliche Lohn- und Gehaltsabrechnung.</div>"
    +"</body></html>";
  const w=window.open("","_blank");if(!w){dire(tt("Bitte Pop-ups erlauben, um die PDF zu erzeugen."));return;}
  w.document.write(html);w.document.close();setTimeout(()=>{try{w.focus();w.print();}catch{}},400);
}
function LohnMonatView({data,lohnAb,setLohnAb,toast,setStammdaten,updateWeek,ist,antraege}){
  // §10 : « Son salaire ne doit pas non plus pouvoir être libéré ou payé tant
  // que la Verwaltung n'a pas validé la situation. » (voir JOSAN-P1-047)
  const vwLohn=useVerwaltung();
  const sd=data.stammdaten;
  const[seg,setSeg]=useState("alle");
  const[nurOk,setNurOk]=useState(false);
  const all=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)}))
    .filter(e=>e.date&&e.wirk.zaehlt),[data]);
  // ============================================================
  //  TEST 22 · DEFAUT n°188 — TROIS MOIS DE PLAN ETAIENT INATTEIGNABLES.
  //
  //  Le navigateur de mois se construisait sur `all`, c est-a-dire sur les
  //  Einsaetze QUI COMPTENT (`wirk.zaehlt`). Or une Schicht NON CONFIRMEE
  //  vaut `zaehlt:false` depuis le Stichtag du 04.08. Consequence : un mois
  //  dont AUCUNE Schicht n est confirmee disparait de la barre — on ne peut
  //  meme pas y aller pour constater qu il n y a rien.
  //
  //  Mesure du 16.08, ecran Lohn-Monat, apres rechargement complet :
  //      barre : August 2026 -> Februar 2027, puis « › » DESACTIVE
  //      plan  : 2026-08:12 · 2026-12:1 · 2027-01:1 · 2027-02:4 · 2027-03:2
  //  Decembre 2026, janvier 2027 et mars 2027 portent des journees et sont
  //  inatteignables — donc aussi inexportables, l export DATEV/CSV portant
  //  sur le mois AFFICHE.
  //
  //  CAUSE, famille (i) — une porte de trop : le filtre de PAIE servait
  //  aussi de filtre de NAVIGATION. Ce sont deux questions differentes :
  //  « quels mois existent dans le plan » et « combien paie-t-on dedans ».
  //  Le calcul garde `wirk.zaehlt` — aucun montant ne change ; seule la
  //  liste des mois s appuie desormais sur ce qui est PLANIFIE.
  // ============================================================
  const monatsQuelle=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)}))
    .filter(e=>e.date&&geplanteSchicht(e)),[data]);
  const months=useMemo(()=>[...new Set(monatsQuelle.map(e=>monthKey(e.date)))].sort(),[monatsQuelle]);
  const[mk,setMk]=useState(()=>{const c=monthKey(new Date());return months.includes(c)?c:(months[months.length-1]||c);});
  useEffect(()=>{if(months.length&&!months.includes(mk))setMk(months[months.length-1]);},[months.join("|")]);
  const[open,setOpen]=useState({});
  const[selMa,setSelMa]=useState(sd.mitarbeiter[0]?.name||"");
  // Bloc 11 (mission 48) : recherche globale par Mitarbeiter — aussi ici.
  const[qMa,setQMa]=useState("");
  const passtMa=(n)=>!qMa||String(n||"").toLowerCase().includes(qMa.toLowerCase());
  const mi=months.indexOf(mk);
  const list=all.filter(e=>monthKey(e.date)===mk&&(!nurOk||e.status==="Erfolgreich"||e.status==="Ausfallschicht bezahlt"));
  // ============================================================
  //  27.08 · DÉFAUT n°377 — CET ÉCRAN AFFICHAIT LA CLÉ, PAS LE NOM.
  //
  //  Mesuré en production sur T4-MA-STORNO, même session, même minute :
  //
  //      module LOHN-MONAT   « T4-MA-STORNO »  1 · 4:00 · 88,00 €
  //      écran LOHN-GRUNDLAGE « t4-ma-storno »  1 · 4:00 · 88,00 €
  //
  //  Mêmes chiffres, casse divergente — et les SEPT lignes du mois
  //  d'août étaient dans ce cas, donc les 69 Mitarbeiter réels aussi.
  //
  //  CAUSE, famille (i) — une valeur détournée de son office : le n°321
  //  a donné à cette carte une clé de COMPARAISON (`namensSchluessel`,
  //  minuscule, pour que deux écritures d'un même homme se rejoignent).
  //  Le rendu, le CSV et le DATEV lisaient ensuite cette CLÉ comme si
  //  elle était le nom. La clé reste ce qu'elle est (loi du n°321, on
  //  n'y touche pas) ; l'agrégat porte désormais, à côté d'elle, le NOM
  //  À MONTRER — celui des Stammdaten quand l'homme y figure, celui de
  //  la cellule sinon. Même source que le module (`A.name`) et le
  //  Verlauf, qui eux affichaient juste.
  //
  //  Les identifiants techniques, eux, continuent de naître de la CLÉ
  //  (`abM[id]`, `pnr` de repli) : les déplacer aurait changé la clef de
  //  la case « abgerechnet » déjà posée — une libération de salaire ne
  //  se déplace pas pour un défaut d'affichage.
  // ============================================================
  const stammName=useMemo(()=>{const k={};
    for(const ma of sd.mitarbeiter||[])if(ma&&ma.name)k[namensSchluessel(ma.name)]=ma.name;
    return k;},[sd]);
  const rows=useMemo(()=>{const m={};
    // n°377 : une seule porte d'entrée dans la carte, et elle inscrit le
    // nom à montrer en même temps que la clé qui l'indexe.
    const eintrag=(nK,roh)=>{const A=m[nK]=m[nK]||{nom:stammName[nK]||clean(roh)||nK,count:0,net:0,grund:0,zu:0,brutto:0,noRate:0,rows:[],zuschlaege:{}};
      if(!A.nom||A.nom===nK)A.nom=stammName[nK]||clean(roh)||nK;
      return A;};
    list.forEach(e=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);
      // n°321 : le jumeau legacy du défaut mesuré au module. Cette carte est
      // remplie ICI avec le nom de la CELLULE et, vingt lignes plus bas, avec
      // celui des STAMMDATEN (`m[ma.name]`) : une espace de différence, et les
      // absences PAYÉES du mois atterrissaient sur une seconde ligne.
      const nK=namensSchluessel(e.name);
      const A=eintrag(nK,e.name);
      // n°195 : les heures affichees doivent etre CELLES QUI SONT PAYEES.
      // `L.net` = les minutes que `lohnVoll` a effectivement retenues (le REEL
      // quand une Ist-Zeit existe, le plan sinon) ; `e.net` est toujours le
      // plan. Ecrire `e.net` ici mettait la colonne NETTO H en contradiction
      // avec le GRUNDLOHN de la MEME ligne — et l entete de l ecran affirme
      // pourtant « Grundlohn = Netto-Stunden × Stundenlohn je Funktion ».
      A.count++;A.net+=L.net;A.grund+=L.grund;A.zu+=L.zu.sum;A.brutto+=L.total;
      // n°230 : les euros de Zuschlag du MOIS s agregent ici, par Lohnart —
      // `datev()` les recomposait pour lui seul, et personne n arrondissait la
      // ligne. Ils restent EXACTS jusqu a la passe de cloture ci-dessous.
      // n°292 : le numero de Lohnart de la regle voyage avec l euro agrege.
      (L.zu.list||[]).forEach(z=>{const zz=A.zuschlaege[z.name]||(A.zuschlaege[z.name]={name:z.name,lohnart:z.lohnart,h:0,eur:0});
        if(zz.lohnart==null&&z.lohnart!=null)zz.lohnart=z.lohnart;
        zz.h+=z.h;zz.eur+=z.eur;});
      if(!L.rate)A.noRate++;
      A.rows.push({...e,L});});
    // n°224 (TEST 45) : les catégories PAYÉES (UP/Krank/Urlaub/Feiertag) entrent
    // AUSSI ici — même pont (kategorienAusDaten) et même moteur (kategorienLohn)
    // que le module et le Nachweis. Sans elles, cet écran et son DATEV disaient
    // 135,00 € pendant que le Stundenzettel du même mois payait 999,00 €.
    for(const ma of sd.mitarbeiter||[]){
      const kats=kategorienAusDaten({monat:mk,ma,antraege:antraege||[],
        schulungen:(vwLohn&&vwLohn.schulungen)||[],
        feiertage:(sd.zuschlaege&&sd.zuschlaege.feiertage)||[],einsaetze:all});
      if(!kats.length)continue;
      const kl=kategorienLohn(sd,ma,kats);
      if(!kl.stunden&&!Object.keys(kl.je).length)continue;
      // n°321 : la SECONDE porte de la même carte — même autorité sur la clé.
      const nK=namensSchluessel(ma.name);
      const A=eintrag(nK,ma.name);
      A.katStunden=kl.stunden;A.katBetrag=kl.betrag;A.katJe=kl.je;}
    // n282 : le bloc UZ du n229 est RETIRE de cet ecran aussi. Wilfrid,
    // 19.08 (Wortlaut 154) : « les heures supplementaire vont au compteur » ·
    // « et sont considerer le moi d apres ». Le regime « UZ ausbezahlt (+%) »
    // n existe plus ; l excedent part au compte AZK et compte le mois suivant.
    // Cet ecran et SES exports CSV/DATEV n ont donc plus de majoration a taire.
    // n°230 : L ARRONDI, UNE SEULE FOIS, SUR LA LIGNE DE LOHNART DU MOIS.
    // Cet ecran additionnait les euros EXACTS des Einsaetze et n arrondissait
    // qu a l affichage, pendant que son propre DATEV arrondissait CHAQUE ligne
    // ecrite : 355,79 € au Stundenzettel et dans le fichier du Steuerberater,
    // 355,78 € a l ecran, au CSV, au PDF et a l Excel. Meme autorite que le
    // module (`lib/lohn.js#geldLinie`) : un total n est que la somme de ses
    // lignes deja arrondies. Les euros par Einsatz (`A.rows[].L`) restent
    // exacts — ce sont des details de calcul, pas des lignes d argent.
    for(const A of Object.values(m)){
      for(const z of Object.values(A.zuschlaege||{}))z.eur=geldLinie(z.eur);
      A.grund=geldLinie(A.grund);
      A.zu=geldLinie(Object.values(A.zuschlaege||{}).reduce((s,z)=>s+z.eur,0));
      A.brutto=geldLinie(A.grund+A.zu+(A.katBetrag||0));}
    return m;},[list,sd,ist,antraege,vwLohn,mk,all,stammName]);
  const tot=Object.values(rows).reduce((s,v)=>({net:s.net+v.net,grund:s.grund+v.grund,zu:s.zu+v.zu,brutto:s.brutto+v.brutto,count:s.count+v.count}),{net:0,grund:0,zu:0,brutto:0,count:0});
  const abM=lohnAb[mk]||{};
  const toggleAb=(name)=>{const id=maByName(sd,name)?.id||name;
    // AUDIT 06.08 (JOSAN-P1-047) — la case « abgerechnet » EST la libération du
    // salaire, par Mitarbeiter et par mois. Le §10 exige : « Son salaire ne
    // doit pas non plus pouvoir être libéré ou payé tant que la Verwaltung n'a
    // pas validé la situation. » Côté Lohn, `nichtPlanbar` ne servait qu'à un
    // BANDEAU — qui promettait même « erst wenn die Verwaltung das Dossier
    // schließt, wird der Lohn freigegeben » — pendant que cette case cochait
    // sans rien vérifier. Un texte rouge n'est pas un verrou.
    // DÉCOCHER reste permis : retirer une libération n'est pas en accorder une.
    if(!abM[id]){
      const m=maByName(sd,name);
      const gesperrt=m&&nichtPlanbar([m],vwLohn.maDokumente||[],vwLohn.dokumentTypen||[],vwLohn.maFunktionen||{},new Date(),sd)
        .find(x=>!x.planbar);
      if(gesperrt){
        // n°377 : ce refus est nommé à l'homme — il portait la clé
        // minuscule, comme la ligne au-dessus de lui. `m` EST la fiche
        // Stammdaten trouvée deux lignes plus haut : son nom fait foi.
        toast(`⛔ ${m.name||name} — ${tt("Lohn gesperrt, bis die Verwaltung das Dossier schließt")}: ${gesperrt.gruende.map(g=>g.typName).join(", ")}`,"err");
        return;}}
    setLohnAb({...lohnAb,[mk]:{...abM,[id]:abM[id]?null:new Date().toISOString()}});};
  // n°231 : l'etat de cloture du mois, lu au moment d'ecrire le fichier. Ce
  // menu-ci n'a pas de slot d'etat pour `state:monatsabschluss` — on le lit a
  // la demande, une fois par export, par la meme autorite que l'ecran.
  const vermerkFuerExport=async()=>{
    const S=await sGet(ABSCHLUSS_KEY,{});
    return vermerkFelder(abschlussVermerk((S||{})[mk]||null,{summe:{brutto:tot.brutto}}));};
  const csv=async()=>{const vm=await vermerkFuerExport();
    const esc=(x)=>'"'+String(x??"").replace(/"/g,'""')+'"';
    // AUDIT 06.08 (JOSAN-P1-018) — la Steuerklasse MANQUAIT ici. Le n°102 exige
    // qu'elle sorte dans l'export DATEV ET dans le CSV mensuel ; la correction
    // n'avait été portée que dans src/modules/lohn/logic.js. Ce menu-ci garde
    // ses exports d'origine et produit le MÊME nom de fichier : le
    // Steuerberater pouvait recevoir deux fichiers homonymes, l'un avec la
    // classe d'imposition, l'autre sans — sans moyen de les distinguer.
    // n°224 : même colonne AbwesenheitBezahlt que le CSV du module — sans elle,
    // Grundlohn + Zuschlaege n'expliquait plus le Brutto.
    let out="Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abgerechnet;"+VERMERK_SPALTEN+"\n";
    // n°377 : le fichier du Steuerberater portait la CLÉ minuscule dans sa
    // colonne « Mitarbeiter ». Il porte le NOM ; l'`id` de la case
    // « abgerechnet » continue de naître de la clé, inchangé.
    Object.entries(rows).sort((a,b)=>a[1].nom.localeCompare(b[1].nom)).forEach(([n,v])=>{
      const ma=maByName(sd,n);const id=(ma&&ma.id)||n;
      out+=[esc(v.nom),esc((ma&&ma.steuerklasse)||""),v.count,(v.net/60).toFixed(2),v.grund.toFixed(2),v.zu.toFixed(2),(v.katBetrag||0).toFixed(2),v.brutto.toFixed(2),abM[id]?"ja":"nein",vm].join(";")+"\n";});
    // n°241 : cet ecran est LOHN-GRUNDLAGE — le brut seul. Son fichier le dit
    // maintenant dans son NOM (`Josan_Lohn-Grundlage_<mois>.csv`) : il ecrivait
    // le meme nom que le CSV du module, qui porte les Abzuege et l AUSZAHLUNG.
    downloadText(lohnDateiname("Lohn","grundlage",mk),out,"text/csv");toast(tt("Lohn-CSV exportiert"));};
  const datev=async()=>{const vm=await vermerkFuerExport();
    const esc=(x)=>String(x??"").replace(/[;\n"]/g," ").trim();
    // n°292 (Wortlaut 159) : cette porte inventait ses numeros comme celle du
    // module — `laNext=8100` dans l ordre d apparition. Les DEUX lisent
    // desormais le numero ECRIT DANS LA REGLE : deux portes, une autorite.
    const laFor=(zv,zn)=>(zv&&zv.lohnart!=null?zv.lohnart:(lohnartFuerZuschlagName(sd,zn)??ZUSCHLAG_LOHNART_BASIS));
    // JOSAN-P1-018 : même colonne, même place que `csvDatev` du module.
    let out="Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;"+VERMERK_SPALTEN+"\n";
    // n°377 : idem ici — la colonne « Name » du DATEV disait la clé. La
    // « Personalnummer » garde son repli sur la clé (un identifiant ne
    // change pas de valeur parce qu'un affichage etait faux).
    Object.entries(rows).sort((a,b)=>a[1].nom.localeCompare(b[1].nom)).forEach(([n,v])=>{
      const ma=maByName(sd,n);const pnr=(ma&&(ma.personalnr||ma.id))||n;
      const stkl=esc((ma&&ma.steuerklasse)||"");let hSum=0;
      // n°195 : le DATEV part au Lohnbuero. Sa colonne « Stunden » additionnait
      // le PLAN pendant que sa colonne « Betrag » venait du REEL — deux
      // colonnes de la MEME ligne qui ne se recoupaient plus.
      v.rows.forEach(r=>{hSum+=r.L.net;});
      // n°230 : ce fichier ne recompose plus ses propres lignes de Zuschlag. Il
      // ecrit CELLES de l ecran (`v.zuschlaege`, deja arrondies au centime) —
      // sinon la somme de ses lignes ne redonne pas le Brutto de la colonne
      // voisine, et le Steuerberater arbitre un centime tout seul.
      const zAgg=v.zuschlaege||{};
      out+=[esc(pnr),esc(v.nom),stkl,mk,1000,"Grundlohn",(hSum/60).toFixed(2),v.grund.toFixed(2),vm].join(";")+"\n";
      // n°224 : les catégories payées sortent AUSSI par cette porte — mêmes
      // Lohnarten stables (1001..1004) que le DATEV du module, pas de ligne à 0 €.
      Object.entries(v.katJe||{}).forEach(([kid,k])=>{
        if(!KATEGORIE_LOHNART[kid]||!(k&&k.summe>0))return;
        out+=[esc(pnr),esc(v.nom),stkl,mk,KATEGORIE_LOHNART[kid],esc(k.kuerzel),k.stunden.toFixed(2),k.summe.toFixed(2),vm].join(";")+"\n";});
      // n229 : l'UZ mensuel (regime « ausbezahlt ») sort par la meme porte, sous
      // sa Lohnart — comme chaque autre Zuschlag-Art. n°230 : il EST desormais
      // une entree de `v.zuschlaege`, donc cette boucle l ecrit, une fois.
      Object.entries(zAgg).forEach(([zn,zv])=>{out+=[esc(pnr),esc(v.nom),stkl,mk,laFor(zv,zn),esc(zn),zv.h.toFixed(2),zv.eur.toFixed(2),vm].join(";")+"\n";});});
    // n°241 : le DATEV du BRUT porte desormais son propre nom. Il n a pas de
    // ligne `Lohnart 2000` (les retenues) : sous le nom du fichier de
    // reference, le Steuerberater ne pouvait pas savoir lequel des deux il
    // avait ouvert — et le second effacait le premier dans son dossier.
    downloadText(lohnDateiname("DATEV_Lohn","grundlage",mk),out,"text/csv");toast(tt("DATEV-Export erstellt"));};
  // MA-Verlauf: Wochen + Monat des gewählten MA
  // ============================================================
  //  21.08 · DÉFAUT n°322 — LE MÊME ÉCRAN PAYAIT L'HOMME ET NIAIT SON TRAVAIL.
  //
  //  Mesuré en production sur `T4-MA-STORNO`, différentiel A → B → A″ (une
  //  espace finale posée au nom des Stammdaten, restaurée dans le même tick) :
  //
  //      bouton « 📄 Lohnabrechnung als PDF »   1 Einsatz · 4,00 h · 88,00 €
  //      tableau WOCHEN-VERLAUF juste dessous   « Keine Einsätze. »
  //      tableau AUGUST 2026 IM DETAIL          « In diesem Monat keine … »
  //
  //  Le bouton et les deux tableaux sont sur LA MÊME PAGE, nourris par le
  //  MÊME `selMa`. `printLohnabrechnung` (l. 6738) demande `gleicherName` ;
  //  cette ligne-ci comparait à l'octet près. L'homme recevait sa fiche de
  //  paie à 88,00 € pendant que son propre Verlauf disait qu'il n'avait
  //  jamais travaillé — et le Verlauf est ce qu'on ouvre pour VÉRIFIER la
  //  fiche.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit : la règle
  //  d'identité existe (`gleicherName`, n°319/n°320/n°321) et cette ligne ne
  //  la lisait pas. `maAll` nourrit `maWochen` (le Verlauf) ET `maMonat` (le
  //  détail du mois) : une seule comparaison brute vidait les deux tableaux.
  // ============================================================
  const maAll=all.filter(e=>gleicherName(e.name,selMa));
  const maWochen=useMemo(()=>{const m={};maAll.forEach(e=>{const t=data.weeks[e.wi]?.tag||"?";
    const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);const o=m[t]=m[t]||{net:0,brutto:0,zu:0,n:0};
    // n°195 : meme regle pour le Verlauf par mois — les heures suivent ce qui
    // est paye, pas ce qui etait prevu.
    o.n++;o.net+=L.net;o.brutto+=L.total;o.zu+=L.zu.sum;});
    // n°225 (TEST 45) : les catégories PAYÉES (UP/Krank/Urlaub/Feiertag)
    // entrent AUSSI dans ce Wochen-Verlauf — même pont (kategorienVerlauf →
    // kategorienAusDaten) et même moteur (kategorienLohn) que le Lohn-Monat
    // au-dessus. Sans elles, ce tableau disait 135,00 € quand le mois payait
    // 1143,00 €. La journée rejoint la semaine du planning qui la CONTIENT ;
    // sans semaine planifiée, le tag canonique (weekTagFor) la porte.
    const maK=maByName(sd,selMa);
    if(maK){
      const kats=kategorienVerlauf({ma:maK,antraege:antraege||[],
        schulungen:(vwLohn&&vwLohn.schulungen)||[],
        feiertage:(sd.zuschlaege&&sd.zuschlaege.feiertage)||[],einsaetze:all});
      const proWoche={};
      for(const k of kats){
        const d=new Date(String(k.datum)+"T00:00:00");if(isNaN(d))continue;
        const w=data.weeks.find(x=>{const mo=revDate(x&&x.monday);
          return mo&&d>=mo&&d<new Date(mo.getTime()+7*86400000);});
        const mo=new Date(d);mo.setDate(mo.getDate()-((mo.getDay()+6)%7));
        const t=(w&&w.tag)||weekTagFor(mo);
        (proWoche[t]||(proWoche[t]=[])).push(k);}
      for(const[t,liste]of Object.entries(proWoche)){
        const kl=kategorienLohn(sd,maK,liste);
        if(!kl.stunden&&!Object.keys(kl.je).length)continue;
        const o=m[t]=m[t]||{net:0,brutto:0,zu:0,n:0};
        o.katStunden=kl.stunden;o.katBetrag=kl.betrag;o.brutto+=kl.betrag;}}
    return m;},[maAll,sd,selMa,antraege,vwLohn,all,data.weeks]);
  const maMonat=maAll.filter(e=>monthKey(e.date)===mk);
  const zuNames=[...new Set(((sd.zuschlaege||ZUSCHLAG_DEF).regeln||[]).filter(r=>r.aktiv).map(r=>r.name))];
  const mp=(<div className="mp"><button onClick={()=>setMk(months[Math.max(0,mi-1)])} disabled={mi<=0}>‹</button>
    <span className="mp-l">{monthLabel(mk)}</span>
    <button onClick={()=>setMk(months[Math.min(months.length-1,mi+1)])} disabled={mi<0||mi>=months.length-1}>›</button></div>);
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">
        <button className={seg==="alle"?"on":""} onClick={()=>setSeg("alle")}>{tt("Alle Mitarbeiter")}</button>
        <button className={seg==="verlauf"?"on":""} onClick={()=>setSeg("verlauf")}>{tt("Mitarbeiter-Verlauf")}</button>
        <button className={seg==="regeln"?"on":""} onClick={()=>setSeg("regeln")}>{tt("Zuschläge & Feiertage")}</button></div>
      {seg!=="regeln"&&mp}
      {seg==="alle"&&<label className="chk" style={{whiteSpace:"nowrap"}}>
        <input type="checkbox" checked={nurOk} onChange={e=>setNurOk(e.target.checked)}/>{tt("nur Erfolgreich / Ausfall bezahlt")}</label>}
      <input className="inp search no-print" value={qMa}
        placeholder={tt("Mitarbeiter suchen …")} onChange={e=>setQMa(e.target.value)}/>
      {seg==="alle"&&<button className="btn-ghost sm" onClick={csv}>{tt("CSV exportieren")}</button>}
      {seg==="alle"&&<button className="btn-ghost sm" onClick={datev} title={tt("Eine Zeile je Mitarbeiter und Lohnart — für das Lohnbüro/DATEV")}>DATEV-Export</button>}
      {seg==="alle"&&<button className="btn-ghost sm" onClick={()=>window.print()}>{I.print}<span>{tt("Drucken")}</span></button>}
    </div>
    {seg==="alle"&&<>
    <div className="print-title">{tt("Lohn-Monat ·")} {monthLabel(mk)} {tt("· Josan-Bahnbetrieb")}</div>
    <Sec n="€" t={`LOHN-GRUNDLAGE ${monthLabel(mk).toUpperCase()} — ALLE MITARBEITER`}
      sub="Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.">
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th><th className="r">{tt("Grundlohn")}</th><th className="r">{tt("Zuschläge")}</th><th className="r">{tt("Brutto €")}</th><th>{tt("abgerechnet")}</th><th/></tr></thead>
        {/* n°377 : la cellule montre le NOM (`v.nom`), plus la clé de
            comparaison qui l'indexe ; la recherche cherche ce que l'oeil
            lit, et le tri suit l'ordre affiché. La clé `n` reste ce qui
            identifie la ligne (React, `open`, `abM`). */}
        <tbody>{Object.entries(rows).filter(([,v])=>passtMa(v.nom)).sort((a,b)=>a[1].nom.localeCompare(b[1].nom)).map(([n,v])=>{
          const id=maByName(sd,n)?.id||n;
          // 04.09.2026, scénario S34 — LA LIGNE ORPHELINE DIT DEPUIS QUAND.
          // Elle survit à l'Austritt (elle vient des Einsätze) et c'est juste :
          // l'homme a bel et bien travaillé ces jours-là. Mais elle s'affichait
          // comme celle d'un homme encore en poste — le taux se rehausse, la
          // fiche s'ouvre, rien ne dit que le contrat est fini. Le marqueur est
          // DISCRET (une puce, pas une alarme) : la ligne se lit, s'exporte et
          // se paie une dernière fois.
          const ausDatum=austrittsDatum(sd,v.nom);
          return(<React.Fragment key={n}>
          <tr className="lm-row" onClick={()=>setOpen({...open,[n]:!open[n]})}>
            <td className="b">{v.nom}{v.noRate>0&&<span className="wchip amber" style={{marginLeft:8}}>{v.noRate}{tt("× ohne Satz")}</span>}
              {ausDatum&&<span className="wchip" style={{marginLeft:6}}
                title={tt("Der Vertrag ist beendet: die Zeile wird gelesen, exportiert und ein letztes Mal bezahlt — der Stundensatz wird nicht mehr geändert.")}>
                {tt("ausgeschieden")} {berlinDatum(ausDatum)}</span>}
              {/* n°224 : l'argent des absences payées est nommé — il explique
                  l'écart entre Grundlohn et Brutto de la même ligne. */}
              {v.katBetrag>0&&<span className="wchip" style={{marginLeft:6}}>{tt("Abw. bez.")} {euro(v.katBetrag)}</span>}</td>
            <td className="r">{v.count}</td><td className="r pet">{fmtH(v.net)}</td>
            <td className="r">{euro(v.grund)}</td><td className="r">{v.zu?euro(v.zu):"–"}</td>
            <td className="r b">{euro(v.brutto)}</td>
            <td onClick={e=>e.stopPropagation()}><label className="chk"><input type="checkbox" checked={!!abM[id]} onChange={()=>toggleAb(n)}/>{abM[id]?"✓":""}</label></td>
            <td className="r">{open[n]?"▴":"▾"}</td></tr>
          {open[n]&&v.rows.sort((a,b)=>a.date-b.date).map((r,i)=>(<tr key={i} className="lm-det">
            <td className="fns" style={{paddingLeft:22}}>{tt(DAYS_S[r.tag])} {dateLabel(r.date)} · {r.baustelle}{r.wirk.label?` · ${tt(r.wirk.label)}`:""}</td>
            <td className="r fns">{r.funktion||"—"}</td>
            {/* n°195 : la ligne de detail disait 7:30 sous un parent qui dit 4:00. */}
            <td className="r fns">{(r.L.ist&&r.L.von&&r.L.bis)?`${r.L.von}-${r.L.bis}`:(r.uhrzeit||"—")} · {fmtH(r.L.net)}</td>
            <td className="r fns">{r.L.rate?euro(r.L.grund):tt("kein Satz")}</td>
            <td className="r fns">{r.L.zu.list.map(z=>`${z.name.split(" ")[0]} ${euro(z.eur)}`).join(" · ")||"–"}</td>
            {/* n°230 : le total de la ligne = la somme de ce que la ligne
                MONTRE (135,00 + 12,66 + 50,63 = 198,29), et non l exact
                non arrondi qui affichait 198,28 sous ses propres puces. */}
            <td className="r fns">{euro(einsatzAnzeigeTotal(r.L))}</td><td/><td/></tr>))}
          {/* n282 : la ligne UZ du n229 tombe avec le regime supprime
              (Wortlaut 154) — plus aucun excedent n entre dans la colonne
              Zuschlaege du parent ; il part au compte AZK. */}
        </React.Fragment>);})}
        <tr className="totrow2"><td className="b">{tt("Summe")}</td><td className="r b">{tot.count}</td>
          <td className="r b">{fmtH(tot.net)}</td><td className="r b">{euro(tot.grund)}</td>
          <td className="r b">{tot.zu?euro(tot.zu):"–"}</td><td className="r pet">{euro(tot.brutto)}</td><td/><td/></tr>
        </tbody></table></div>
      {!list.length&&<Empty>{tt("Keine Einsätze in diesem Monat.")}</Empty>}
    </Sec>
    <Sec n="LO" t={`LOHN-FREIGABE (LO) — OFFEN IM ${monthLabel(mk).toUpperCase()}`}
      sub="Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.">
      {(()=>{const rowsLo=[];
        data.weeks.forEach((w,i)=>{blockDays(w).forEach(b=>{const dd=dayDate(w.monday,b.tag);
          // Test final 10.08 — UNE JOURNÉE ANNULÉE N'A RIEN À LIBÉRER.
          // Cette liste est la « Kernaufgabe der Lohnbuchhaltung » : les jours
          // de chantier dont la paie n'est pas encore libérée. Elle ne filtrait
          // que sur le MOIS et la coche — jamais sur le statut. Mesuré dans
          // l'app : « Mi 12.08.26 · FINALTEST-BAU-007 · LO setzen ✓ » alors que
          // cette Schicht est STORNIERT — zéro heure, zéro euro, rien à
          // libérer. La Lohnbuchhaltung se voyait offrir un geste sans objet,
          // et pouvait marquer « paie libérée » un jour qui n'a jamais eu lieu.
          // La source unique tranche : si le statut ne produit pas de salaire,
          // le jour n'entre pas. Un Ausfall BEZAHLT reste — lui se paie.
          if(dd&&monthKey(dd)===mk&&!b.lo&&statusWirkung(b.status).lohn)rowsLo.push({wi:i,w,b,dd});});});
        return rowsLo.length?rowsLo.map((r,i)=>(
          <div key={i} className="drow"><span className="mono">{tt(DAYS_S[r.b.tag])} {dateLabel(r.dd)}</span>
            <span className="b w150">{r.b.name}</span><span className="grow fns">{r.b.kunde}</span>
            <span className="fns">{r.w.tag}</span>
            <button className="linkbtn" onClick={()=>updateWeek(r.wi,w=>{w.blocks[r.b.block].days[r.b.tag].lo="X";})}>{tt("LO setzen ✓")}</button></div>))
          :<div className="okrow">{I.check}<span>{tt("Alle Tage des Monats sind LO-freigegeben.")}</span></div>;})()}
    </Sec>
    <div className="hint">{tt("Häkchen „abgerechnet“ = Monats-Abschluss je Mitarbeiter (gespeichert). Fehlende Stundenlöhne unter „Stundenlöhne“ ergänzen.")}</div></>}
    {seg==="verlauf"&&<>
    <div className="plan-toolbar no-print">
      <select className="inp w-name" value={selMa} onChange={e=>setSelMa(e.target.value)}>
        {sd.mitarbeiter.map(m=><option key={m.id} value={m.name}>{m.name}</option>)}</select>
      <button className="btn-dark sm" onClick={()=>{const maP=maByName(sd,selMa);
        // n°225 : la fiche voit les catégories du mois — même pont que le tableau.
        printLohnabrechnung(data,sd,selMa,mk,ist,toast,maP?kategorienAusDaten({monat:mk,ma:maP,antraege:antraege||[],
          schulungen:(vwLohn&&vwLohn.schulungen)||[],feiertage:(sd.zuschlaege&&sd.zuschlaege.feiertage)||[],einsaetze:all}):[]);}}>📄 <span>{tt("Lohnabrechnung als PDF")}</span></button>
    </div>
    <Sec n="W" t={`WOCHEN-VERLAUF — ${selMa.toUpperCase()}`} sub="Alle Wochen, in denen der Mitarbeiter gearbeitet hat.">
      {/* 04.09 (ronde responsive) : cinq colonnes de lecture → cartes sous 620 px. */}
      {Object.keys(maWochen).length?<div className="table-scroll ts-karten"><table className="tbl tbl-karten">
        <thead><tr><th>{tt("Woche")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th><th className="r">{tt("Zuschläge")}</th><th className="r">{tt("Brutto €")}</th></tr></thead>
        {/* n°225 : les semaines se lisent dans l'ordre du calendrier — une
            semaine de pures catégories (Urlaub entier) arrivait sinon en
            queue de table ; la puce « Abw. bez. » (n°224) explique le Brutto. */}
        <tbody>{Object.entries(maWochen).sort((a,b)=>{const A=montagVonWeekTag(a[0]),B=montagVonWeekTag(b[0]);return(A&&B)?A-B:0;}).map(([t,o])=>(<tr key={t}><td className="b" data-lbl={tt("Woche")}>{t}
          {o.katBetrag>0&&<span className="wchip" style={{marginLeft:6}}>{tt("Abw. bez.")} {euro(o.katBetrag)}</span>}</td>
          <td className="r" data-lbl={tt("Einsätze")}>{o.n}</td><td className="r pet" data-lbl={tt("Netto h")}>{fmtH(o.net)}</td>
          <td className="r" data-lbl={tt("Zuschläge")}>{o.zu?euro(o.zu):"–"}</td><td className="r b" data-lbl={tt("Brutto €")}>{euro(o.brutto)}</td></tr>))}
        </tbody></table></div>:<Empty>{tt("Keine Einsätze.")}</Empty>}
    </Sec>
    <Sec n="M" t={`${monthLabel(mk).toUpperCase()} IM DETAIL — JEDER EINSATZ MIT ZUSCHLÄGEN`}
      sub={`Aktive Regeln: ${zuNames.join(" · ")||"keine"} — einstellbar im Tab „Zuschläge & Feiertage“.`}>
      {maMonat.length?<div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Datum · Baustelle")}</th><th>{tt("Funktion")}</th><th className="r">{tt("Uhrzeit · Netto")}</th><th className="r">{tt("Satz")}</th><th className="r">{tt("Grund")}</th>
          {zuNames.map(z=><th key={z} className="r">{z.split(" ")[0]}</th>)}<th className="r">{tt("Gesamt")}</th></tr></thead>
        <tbody>{maMonat.sort((a,b)=>a.date-b.date).map((e,i)=>{const L=lohnVoll(sd,e,e.date,ist&&ist[e.id]);
          const zMap={};L.zu.list.forEach(z=>{zMap[z.name]=z;});
          return(<tr key={i}><td className="b">{tt(DAYS_S[e.tag])} {dateLabel(e.date)} · <span className="fns">{e.baustelle}</span>{e.wirk.label&&<span className="wchip amber" style={{marginLeft:6}}>{tt(e.wirk.label)}</span>}</td>
            {/* n°195 : « JEDER EINSATZ MIT ZUSCHLAEGEN » — les heures d une
                ligne de paie sont celles qui la paient. */}
            <td>{e.funktion||"—"}</td><td className="r mono">{(L.ist&&L.von&&L.bis)?`${L.von}-${L.bis}`:(e.uhrzeit||"—")} · {fmtH(L.net)}</td>
            <td className="r">{L.rate?euro(L.rate):"—"}</td><td className="r">{euro(L.grund)}</td>
            {zuNames.map(z=><td key={z} className="r fns">{zMap[z]?`${zMap[z].h.toFixed(1)}h · ${euro(zMap[z].eur)}`:"–"}</td>)}
            {/* n°230 : ce « Gesamt » est lu a cote des colonnes de Zuschlag
                deja arrondies — il en EST la somme. */}
            <td className="r b">{euro(einsatzAnzeigeTotal(L))}</td></tr>);})}
        <tr className="totrow2"><td className="b" colSpan="4">{tt("Summe")} {monthLabel(mk)}</td>
          <td className="r b">{euro(geldLinie(maMonat.reduce((s,e)=>s+lohnVoll(sd,e,e.date,ist&&ist[e.id]).grund,0)))}</td>
          {zuNames.map(z=><td key={z} className="r b">{(()=>{const s=maMonat.reduce((t,e)=>{const zz=lohnVoll(sd,e,e.date,ist&&ist[e.id]).zu.list.find(x=>x.name===z);return t+(zz?zz.eur:0);},0);return s?euro(s):"–";})()}</td>)}
          {/* n°230 : la Summe du mois additionne les TOTAUX AFFICHES de ses
              lignes — sinon la derniere case contredit la colonne au-dessus. */}
          <td className="r pet">{euro(maMonat.reduce((s,e)=>s+einsatzAnzeigeTotal(lohnVoll(sd,e,e.date,ist&&ist[e.id])),0))}</td></tr>
        </tbody></table></div>:<Empty>{tt("In diesem Monat keine Einsätze für")} {selMa}.</Empty>}
    </Sec></>}
    {seg==="regeln"&&<ZuschlagConfig sd={sd} setStammdaten={setStammdaten}/>}
  </div>);
}

// ---------- KOSTEN & ERLÖSE — GEWINN-COCKPIT V12 (Register · Kunde · Cash · Radar · Bericht) ----------
function LineChart({series,labels,h=130,fmt}){
  const vals=series.flatMap(s=>s.values);if(!vals.length)return null;
  const F=fmt||(v=>String(Math.round(v)));
  const max=Math.max(1,...vals),min=Math.min(0,...vals);
  const W=640,PL=56,n=Math.max(2,series[0].values.length);
  const x=(i)=>PL+8+i*((W-PL-20)/(n-1)),y=(v)=>h-((v-min)/(max-min||1))*(h-20)-10;
  const mid=(max+min)/2;
  return(<div className="chartbox">
   <svg viewBox={`0 0 ${W} ${h}`} style={{width:"100%",height:h,display:"block"}}>
    {[max,mid,min].map((g,i)=>(<g key={i}>
      <line x1={PL} y1={y(g)} x2={W-6} y2={y(g)} stroke="#D8DEE6" strokeDasharray={g===min&&min===0?"":"3 3"} strokeWidth={g===min&&min===0?1.4:1}/>
      <text x={PL-6} y={y(g)+3.5} textAnchor="end" fontSize="10" fill="#8B96A3" fontWeight="700">{F(g)}</text></g>))}
    {series.map((s,si)=><polyline key={si} fill="none" stroke={s.color} strokeWidth="2.5"
      points={s.values.map((v,i)=>`${x(i)},${y(v)}`).join(" ")}/>)}
    {series.map((s,si)=>s.values.map((v,i)=><circle key={si+"_"+i} cx={x(i)} cy={y(v)} r="3.4" fill={s.color}>
      <title>{(labels&&labels[i]?labels[i]+" · ":"")+s.name+": "+F(v)}</title></circle>))}
    {series.map((s,si)=>{const lv=s.values[s.values.length-1];
      return <text key={"lv"+si} x={W-6} y={y(lv)-6} textAnchor="end" fontSize="10.5" fontWeight="900" fill={s.color}>{F(lv)}</text>;})}
   </svg>
   <div className="chart-legend">
     {series.map((s,si)=><span key={si} className="cl-item"><i style={{background:s.color}}/>{s.name}</span>)}
     {labels&&labels.length>0&&<span className="cl-x">← {labels[0]} … {labels[labels.length-1]} →</span>}
   </div>
  </div>);}
function StackBars({items,h=130}){
  const max=Math.max(1,...items.map(it=>it.parts.reduce((s,p)=>s+p.v,0)));
  const names=items[0]?items[0].parts.map(p=>({name:p.name,color:p.color})):[];
  return(<div className="chartbox">
   <div className="stackbars" style={{height:h+22}}>
    {items.map((it,i)=>{const tot=it.parts.reduce((s,p)=>s+p.v,0);
      return(<div key={i} className="sb-col" title={`${it.label} · gesamt ${euro(tot)}`}>
      <span className="sb-v">{tot>0?euro(Math.round(tot)):""}</span>
      <div className="sb-bar">{it.parts.map((p,pi)=>(
        <div key={pi} style={{height:(p.v/max*100)+"%",background:p.color}} title={`${it.label} · ${p.name}: ${euro(p.v)}`}/>))}</div>
      <span className="sb-l">{it.label}</span></div>);})}
   </div>
   <div className="chart-legend">{names.map((p,i)=><span key={i} className="cl-item"><i style={{background:p.color}}/>{p.name}</span>)}
     <span className="cl-x">{tt("Balkenhöhe = € der Woche")}</span></div>
  </div>);}
function BstManuell({r,anrArr,F,setFin,toast,propagateNr,stornoNr,reSync,reQuellen,kastenNr,auditManuell}){
  const[openM,setOpenM]=useState(false);
  const[m,setM]=useState({nr:"",betrag:"",von:isoDay(r.von),bis:isoDay(r.bis),bezahlt:true});
  const add=()=>{if(!(+m.betrag))return toast(tt("Betrag angeben"),"warn");
    if(stornoNr&&clean(m.nr)&&stornoNr(m.nr))return toast(`Rechnung ${clean(m.nr)} ist storniert — kann nicht erfasst werden`,"err");
    const neu=[...F.rechnungen,{id:uid(),nr:clean(m.nr),anr:anrArr[0]||"",baustelle:r.title,
      betrag:+m.betrag,datum:isoDay(new Date()),von:m.von,bis:m.bis,bezahlt:!!m.bezahlt}];
    setFin({...F,rechnungen:neu});
    // n°93 : la saisie manuelle ferme la box LN elle aussi, sur SA période.
    reSync&&reSync(r,reQuellen(r,{nr:kastenNr,rechnungen:neu}));
    // n°278 : l'acte se journalise TOUJOURS, avec SON montant — mais UNE seule
    // fois. `propagateNr` écrit déjà la trace quand il trouve un Kasten à
    // marquer ; on ne complète que le cas où il ne journalise rien (pas de
    // numéro, ou aucun Kasten libre sur la période). Un acte, une ligne.
    const n=clean(m.nr)?propagateNr(m.nr,anrArr[0]||"",m.von,m.bis,r.title,
      {betrag:+m.betrag,zrVon:m.von,zrBis:m.bis}):0;
    if(n===0)auditManuell&&auditManuell(r,{nr:clean(m.nr),betrag:+m.betrag,von:m.von,bis:m.bis});
    setOpenM(false);setM({...m,nr:"",betrag:""});
    toast(`${euro(+m.betrag)} für ${r.title} (${m.von} – ${m.bis}) erfasst${n>0?` — Nr. auf ${n} Kasten übertragen`:""}`);};
  return(<div className="bst-r">
    <span className="fns b">{tt("2 · Manuell:")}</span>
    {!openM?<button className="linkbtn" onClick={()=>setOpenM(true)}>{tt("Betrag für Einsatzzeitraum eintragen …")}</button>
    :<span className="ist-form" style={{flexWrap:"wrap"}}>
      <input className="inp cell" style={{width:110}} placeholder={tt("Rechnungs-Nr.")} value={m.nr} onChange={e=>setM({...m,nr:e.target.value})}/>
      {/* 04.09.2026, règle (3) : largeur nommée pour un montant € (w-betrag). */}
      <input className="inp cell w-betrag" aria-label={tt("Betrag € netto")} type="number" placeholder={tt("Betrag € netto")} value={m.betrag} onChange={e=>setM({...m,betrag:e.target.value})}/>
      <DatumFeld className="inp cell" value={m.von} onChange={e=>setM({...m,von:e.target.value})} title={tt("Zeitraum von")}/>
      <DatumFeld className="inp cell" value={m.bis} onChange={e=>setM({...m,bis:e.target.value})} title={tt("Zeitraum bis")}/>
      <label className="chk"><input type="checkbox" checked={m.bezahlt} onChange={e=>setM({...m,bezahlt:e.target.checked})}/>{tt("bezahlt")}</label>
      <button className="linkbtn" onClick={add}>{tt("speichern ✓")}</button>
      <button className="linkbtn" style={{color:C.slate}} onClick={()=>setOpenM(false)}>{tt("abbrechen")}</button></span>}
  </div>);}
function FinanzenView({data,fin,setFin,fuelwk,setFuelwk,rechnreg,setRechnreg,ist,toast,updateWeek}){
  const sd=data.stammdaten;
  const F=normFin(fin);
  const[tab,setTab]=useState("baustellen");
  const[mode,setMode]=useState("monat");
  const[scen,setScen]=useState("");
  const G=useMemo(()=>buildGeld(data,fin,{fuelwk,rechnreg,ist,fuelPreis:scen!==""?+scen:null}),[data,fin,fuelwk,rechnreg,ist,scen]);
  const months=useMemo(()=>[...new Set(G.valid.map(e=>monthKey(e.date)))].sort(),[G]);
  const weekTags=data.weeks.map(w=>w.tag);
  const[selM,setSelM]=useState(()=>{const c=monthKey(new Date());return months.includes(c)?c:(months[months.length-1]||c);});
  const[selW,setSelW]=useState(weekTags[0]||"");
  useEffect(()=>{if(months.length&&!months.includes(selM))setSelM(months[months.length-1]);},[months.join("|")]);
  useEffect(()=>{if(weekTags.length&&!weekTags.includes(selW))setSelW(weekTags[0]);},[weekTags.join("|")]);
  const pe=useMemo(()=>G.valid.filter(e=>mode==="monat"?monthKey(e.date)===selM:data.weeks[e.wi]?.tag===selW),[G,mode,selM,selW]);
  // Kraftstoff der Baustellen: Wochen im Zeitraum mit Auto-Einsätzen, aber noch nicht berechnet
  const[busyFuel,setBusyFuel]=useState(false);
  const fuelMissing=useMemo(()=>[...new Set(pe.filter(e=>e.auto&&e.wirk.fuel).map(e=>e.wi))].map(wi=>data.weeks[wi]).filter(w=>w&&!fuelwk[w.tag]),[pe,fuelwk,data]);
  const computeFuel=async()=>{if(busyFuel||!setFuelwk)return;setBusyFuel(true);const acc={...fuelwk};
    try{for(const w of fuelMissing){const rec=await calcFuelWeek(data,sd,w.tag,acc,()=>{},toast);if(rec)acc[w.tag]=rec;}setFuelwk(acc);}
    finally{setBusyFuel(false);}};
  // ------------------------------------------------------------
  //  19.08 · DEFAUT n°273 — LA TROISIEME PORTE N'AVAIT PAS DE JOURNAL.
  //
  //  Wortlaut 155 : « cet endroit doit etre synchrone avec le zuordnung qui
  //  sefait au baustellepostfach et dans le module leistungsnachweis ».
  //  L'ARGENT, lui, l'etait deja — et c'est la premiere chose que la mesure a
  //  corrigee, contre le constat de code qui ouvrait cette ligne : les trois
  //  portes ecrivent le MEME `blocks[bi].rechnr`, que `geld.js#rnOf` lit en
  //  regle ①. Joue le 19.08 sur P-TEST17-STORNO : RK-2026-3 posee ICI fait
  //  passer le chantier de « noch ohne Erlos » a 337,80 EUR, et le module LN
  //  l'affiche « zugeordnet » dans la seconde ; « ✕ aufheben » au LN ramene la
  //  Statistik a 0,00 EUR. Les deux sens marchent.
  //
  //  Ce qui manquait, c'est la TRACE. Les deux autres portes ecrivent le
  //  sidecar `state:rechnungzuordnung` + un event_log ; celle-ci n'ecrivait
  //  rien. Mesure a l'ecran, symptome par symptome :
  //    · au Postfach la facture s'affichait SANS provenance, la ou le meme
  //      geste fait au LN affiche « Administrator · 19.08.26 » ;
  //    · au LN la ligne ZUGEORDNET perdait son « manuell · Administrator » ;
  //    · au Verlauf « wer hat was getan » le geste N'EXISTAIT PAS — ni la
  //      pose, ni le retrait, alors qu'il deplace des centaines d'euros.
  //  Une affectation HUMAINE devenait indiscernable d'une deduction
  //  automatique de l'import : exactement ce que le Wortlaut interdit.
  //
  //  Meme famille que le n°93, un cran plus loin : « deux portes pour le meme
  //  acte, une seule referme la boucle ». Le n°93 a rendu le drapeau RE ; il
  //  restait le journal. Et le module en a DEUX, pas une : le champ
  //  « Rechnungs-Nr. (Kasten) » (`setKasten`) et la voie manuelle
  //  (`propagateNr`) — les deux passent desormais par ici.
  // ------------------------------------------------------------
  const auditZuordnung=(ziele,nr,opt)=>{
    if(!ziele||!ziele.length)return;
    const akteur=verlaufAkteur()?.name||"Statistik";
    const rg=nr?(((rechnreg&&rechnreg.rows)||[]).find(x=>clean(x.nr)===nr)||null):null;
    // n°278 : un montant SAISI A LA MAIN n'est dans aucun registre — sans cet
    // argument explicite, le journal note l'attribution et perd les euros.
    const betrag=(opt&&opt.betrag!=null)?opt.betrag:((rg&&rg.eingNetto!=null)?rg.eingNetto:null);
    const zr=(opt&&(opt.zrVon||opt.zrBis))?{zrVon:opt.zrVon||null,zrBis:opt.zrBis||null}:{};
    ziele.forEach(z=>{const key=`${z.wtag}|${z.bi}`;
      const p=nr
        ?rechnungRepository.bestaetigen({key,nr,betrag,akteur,baustelle:z.title,manuell:true,...zr})
        :rechnungRepository.aufheben({key,akteur,baustelle:z.title});
      // n°82 : ne jamais annoncer ce qui n'a pas eu lieu. Le rattachement est
      // deja ecrit ; si le journal echoue, on le DIT au lieu de se taire.
      p.catch(e=>{console.warn("[statistik] Zuordnungs-Audit",e);
        toast(tt("Zuordnung gespeichert — der Verlauf konnte nicht geschrieben werden"),"warn");});});};
  // ------------------------------------------------------------
  //  19.08 · DEFAUT n°278 — L'ACTE MANUEL SE JOURNALISE LUI-MEME.
  //
  //  Le n°273 a donne un journal aux deux portes du module en l'accrochant a
  //  `propagateNr`. La voie manuelle passait par la MEME fonction, on l'a donc
  //  crue couverte. Elle ne l'etait pas, pour deux raisons mesurees a l'ecran :
  //    · `propagateNr` sort AVANT tout si aucun numero n'est saisi — or le
  //      formulaire n'exige QUE le montant (`if(!(+m.betrag))return`). On peut
  //      donc encaisser 500,00 EUR sans numero : zero ligne de journal ;
  //    · avec un numero, `propagateNr` ne journalise que s'il TROUVE un Kasten
  //      a marquer. Sur la periode que la carte propose elle-meme (le seul jour
  //      d'Einsatz), il n'en trouve aucun — 500,00 EUR poses le 19.08 sur
  //      P-TEST17-STORNO, Verlauf inchange a 500 entrees / 32 aujourd'hui.
  //      Elargie a la semaine, la MEME saisie a ecrit sa ligne. (Cette cause-la
  //      — `revDate` rendait minuit UTC contre une Schicht nee minuit LOCALE —
  //      est traitee DANS le n°278 : `lib/geld.js#kaestenFuerZeitraum` borne
  //      par `tagStart`/`tagEnde`, et le banc n278 l'execute.)
  //
  //  La lecon est la meme qu'au n°93 et au n°273, un cran plus loin : le
  //  journal ne doit pas dependre d'un EFFET DE BORD reussi. C'est l'ACTE qui
  //  se raconte — ici la saisie manuelle elle-meme, avec SON montant, celui
  //  qu'aucun registre ne porte. Famille (iii) : la regle existe, elle est
  //  juste, et rien ne l'appelait au moment ou le fait arrive.
  // ------------------------------------------------------------
  const zielFuer=(r)=>{const wk=data.weeks[r.wi];if(!wk)return null;
    return {wi:r.wi,bi:r.bi,wtag:wk.tag,title:r.title};};
  const auditManuell=(r,{nr,betrag,von,bis})=>{const z=zielFuer(r);if(!z)return;
    const num=clean(nr||"");
    // Sans numéro, il n'y a RIEN à attribuer : on n'écrit pas le sidecar (il est
    // indexé par Kasten — une trace sans numéro se recollerait à la facture
    // suivante, la faute même du n°273). L'acte, lui, se journalise toujours.
    if(!num){const akteur=verlaufAkteur()?.name||"Statistik";
      logEreignis({domaene:"ln",aktion:"rechnung_manuell_erfasst",akteur,ref:`${z.wtag}|${z.bi}`,
        details:{baustelle:z.title,nr:"",betrag:betrag==null?null:+betrag,von:von||null,bis:bis||null}})
        .catch(e=>{console.warn("[statistik] manuelle Rechnung — Verlauf",e);
          toast(tt("Zuordnung gespeichert — der Verlauf konnte nicht geschrieben werden"),"warn");});
      return;}
    auditZuordnung([z],num,{betrag:betrag==null?null:+betrag,zrVon:von||null,zrBis:bis||null});};
  // Retrait : l'acte se journalise TOUJOURS, mais on n'efface la trace du
  // Kasten que si elle parle bien de CETTE facture — sinon on detruirait
  // l'audit d'une autre (le sidecar est indexe par Kasten, lecon n°273).
  const auditManuellWeg=(r,nr)=>{const z=zielFuer(r);if(!z)return;
    const key=`${z.wtag}|${z.bi}`;const akteur=verlaufAkteur()?.name||"Statistik";
    rechnungRepository.list().then(alle=>{
      const rec=(alle||{})[key];
      if(rec&&clean(rec.nr||"")&&clean(rec.nr)===clean(nr||""))
        return rechnungRepository.aufheben({key,akteur,baustelle:z.title});
      return logEreignis({domaene:"ln",aktion:"rechnung_manuell_entfernt",akteur,ref:key,
        details:{baustelle:z.title,nr:clean(nr||"")}});})
      .catch(e=>{console.warn("[statistik] manuelle Rechnung entfernt — Verlauf",e);
        toast(tt("Rechnung entfernt — der Verlauf konnte nicht geschrieben werden"),"warn");});};
  // Rechnungs-Nr auf alle betroffenen Kästen (A-Nr + Einsatzzeitraum) schreiben — "alles beginnt bei der Baustelle"
  // n°278, balayage de famille — LA RÈGLE DE PÉRIODE SORT DE L'ÉCRAN.
  // C'était la TROISIÈME écriture de la même règle, et la seule restée sans
  // protection : `revDate("2026-08-20")` rend minuit UTC, soit 02:00 LOCALE en
  // été, quand une Schicht du 20.08 naît à minuit locale — elle tombait donc
  // AVANT sa propre borne de début. Le piège a été nommé le 11.08
  // (`lib/dates.js#tagStart`) et réparé le même jour dans `lib/geld.js` ; ici,
  // jamais. Conséquence mesurée le 19.08 : la période que la carte PRÉ-REMPLIT
  // (von = bis = le jour de l'Einsatz) ne trouvait jamais un seul Kasten —
  // donc ni numéro transmis, ni journal écrit. Une règle, une maison :
  // `lib/geld.js#kaestenFuerZeitraum`.
  // n°273 — les cibles sont choisies AVANT la mutation, sur `data.weeks` :
  // compter et journaliser depuis l'interieur d'un updater React, c'est lire
  // un etat qui n'est pas encore le sien (LECON « un geste par appel »).
  // `opt.betrag` : montant SAISI À LA MAIN — il n'est dans aucun registre, et
  // sans lui le journal noterait l'attribution en perdant les euros (n°278).
  const propagateNr=(nrv,anr,von,bis,titel,opt)=>{if(!updateWeek||!clean(nrv))return 0;
    const ziele=kaestenFuerZeitraum(data,G.valid,{anr,von,bis,titel});
    if(!ziele.length)return 0;
    const proWoche={};ziele.forEach(z=>{(proWoche[z.wi]=proWoche[z.wi]||[]).push(z.bi);});
    Object.entries(proWoche).forEach(([wiK,bis2])=>{updateWeek(+wiK,w=>{
      bis2.forEach(bi=>{if(w.blocks[bi])w.blocks[bi].rechnr=clean(nrv);});});});
    auditZuordnung(ziele,clean(nrv),opt);
    return ziele.length;};
  const inPeriodD=(dstr)=>{const d=revDate(dstr);if(!d)return false;
    if(mode==="monat")return monthKey(d)===selM;
    const i=weekIndexForDate(data,d);return i>=0&&data.weeks[i].tag===selW;};
  // Kostenmodell (Pauschalen) + gedeckte Ist-Ausgaben
  const KM=useMemo(()=>kostenmodellRechnen(F,pe,mode,sd),[F,pe,mode]);
  const gedeckt=(a)=>(F.kostenmodell||[]).some(km=>km.kat===a.typ&&(!km.funktion||km.funktion===a.funktion));
  const ausP=F.ausgaben.map(a=>{
    if(a.monatlich)return{...a,eff:(+a.betrag||0)*(mode==="monat"?1:12/52)};
    return inPeriodD(a.datum)?{...a,eff:+a.betrag||0}:null;}).filter(Boolean);
  const ausFrei=ausP.filter(a=>!gedeckt(a));
  const ausGedeckt=ausP.filter(a=>gedeckt(a));
  const aFnMap={},aBstMap={};let aAllg=0;
  ausFrei.forEach(a=>{if(a.funktion)aFnMap[a.funktion]=(aFnMap[a.funktion]||0)+a.eff;
    else if(a.baustelle)aBstMap[a.baustelle]=(aBstMap[a.baustelle]||0)+a.eff;
    else aAllg+=a.eff;});
  const totNet=pe.reduce((s,e)=>s+e.net,0);
  const fnNet={},bstNet={};
  pe.forEach(e=>{if(e.funktion)fnNet[e.funktion]=(fnNet[e.funktion]||0)+e.net;
    bstNet[e.baustelle]=(bstNet[e.baustelle]||0)+e.net;});
  const orphan=ausFrei.reduce((s,a)=>{
    if(a.funktion&&!fnNet[a.funktion])return s+a.eff;
    if(!a.funktion&&a.baustelle&&!bstNet[a.baustelle])return s+a.eff;return s;},0);
  const kostZ=(e)=>{let k=KM.kmBy[e.id]||0;
    if(e.funktion&&aFnMap[e.funktion]&&fnNet[e.funktion])k+=aFnMap[e.funktion]*e.net/fnNet[e.funktion];
    if(aBstMap[e.baustelle]&&bstNet[e.baustelle])k+=aBstMap[e.baustelle]*e.net/bstNet[e.baustelle];
    if(aAllg&&totNet)k+=aAllg*e.net/totNet;return k;};
  const agg=(keyFn)=>{const m={};pe.forEach(e=>{const k=keyFn(e)||"—";
    const o=m[k]=m[k]||{h:0,ein:0,lohn:0,zu:0,fuel:0,aus:0,n:0};
    o.h+=(G.netBy[e.id]||e.net)/60;o.n++;o.ein+=G.erloes[e.id]||0;o.lohn+=G.lohnBy[e.id]||0;
    o.zu+=G.zuBy[e.id]||0;o.fuel+=G.fuelBy[e.id]||0;o.aus+=kostZ(e);});
    Object.values(m).forEach(o=>{o.gewinn=o.ein-o.lohn-o.fuel-o.aus;});return m;};
  const byTag=agg(e=>isoDay(e.date)),byBst=agg(e=>e.baustelle),byFn=agg(e=>e.funktion),
    byKunde=agg(e=>e.kunde||"— ohne Kunde —"),byMA=agg(e=>e.name);
  const sum=Object.values(byTag).reduce((s,o)=>({ein:s.ein+o.ein,lohn:s.lohn+o.lohn,fuel:s.fuel+o.fuel,aus:s.aus+o.aus,h:s.h+o.h}),{ein:0,lohn:0,fuel:0,aus:0,h:0});
  const gewinn=sum.ein-sum.lohn-sum.fuel-sum.aus-orphan;
  const label=mode==="monat"?monthLabel(selM):("Woche "+selW);
  // Monats-Serie (für Trend & Vorjahr)
  const proMonat=useMemo(()=>{const m={};
    G.valid.forEach(e=>{const k=monthKey(e.date);const o=m[k]=m[k]||{ein:0,lohn:0,fuel:0,h:0};
      o.ein+=G.erloes[e.id]||0;o.lohn+=G.lohnBy[e.id]||0;o.fuel+=G.fuelBy[e.id]||0;o.h+=e.net/60;});
    return m;},[G]);
  const proWoche=useMemo(()=>data.weeks.map((w,i)=>{const E=G.valid.filter(e=>e.wi===i);
    return{tag:w.tag,ein:E.reduce((s,e)=>s+(G.erloes[e.id]||0),0),
      lohn:E.reduce((s,e)=>s+(G.lohnBy[e.id]||0),0),
      fuel:E.reduce((s,e)=>s+(G.fuelBy[e.id]||0),0),h:E.reduce((s,e)=>s+e.net,0)/60};}),[G,data]);
  const vorjahr=useMemo(()=>{const y=(selM||"").slice(0,4);const mm=(selM||"").slice(5,7);
    if(!y)return null;
    const rows=((rechnreg&&rechnreg.rows)||[]).filter(r=>{const d=r.datum?new Date(r.datum):null;
      return d&&d.getFullYear()===+y-1&&String(d.getMonth()+1).padStart(2,"0")===mm&&!isRegStorno(r.status);});
    if(!rows.length)return null;
    return{ein:rows.reduce((s,r)=>s+r.eingNetto,0),n:rows.length};},[rechnreg,selM]);
  // Radar
  const radar=useMemo(()=>{const out=[];
    const mks=Object.keys(proMonat).sort();const i=mks.indexOf(selM);
    if(i>0){const cur=proMonat[selM],prev=proMonat[mks[i-1]];
      const m1=cur.ein>0?(cur.ein-cur.lohn-cur.fuel)/cur.ein:null;
      const m0=prev.ein>0?(prev.ein-prev.lohn-prev.fuel)/prev.ein:null;
      if(m1!=null&&m0!=null&&(m0-m1)>0.05)out.push({c:C.red,t:`Marge ${Math.round(m1*100)} % — ${Math.round((m0-m1)*100)} Pkt. unter Vormonat.`});}
    KM.zeilen.forEach(z=>{const istA=ausGedeckt.filter(a=>a.typ===z.kat&&(!z.funktion||a.funktion===z.funktion)).reduce((s,a)=>s+a.eff,0);
      if(z.soll>0&&istA>z.soll*1.2)out.push({c:C.amber,t:`Pauschale „${z.kat}${z.funktion?" · "+z.funktion:""}“ zu niedrig: Ist ${euro(istA)} vs. eingerechnet ${euro(z.soll)} (${label}).`});});
    return out;},[proMonat,selM,G,KM,ausGedeckt]);
  // CRUD & Daten
  const[na,setNa]=useState({typ:AUSGABE_TYPEN[0],betrag:"",datum:isoDay(new Date()),monatlich:false,funktion:"",baustelle:"",notiz:""});
  const[nk,setNk]=useState({kat:KM_KAT[0],funktion:"",betrag:"",einheit:"monat_ma"});
  const addA=()=>{if(!na.betrag)return toast(tt("Betrag angeben"),"warn");
    setFin({...F,ausgaben:[...F.ausgaben,{...na,id:uid(),betrag:+na.betrag}]});setNa({...na,betrag:"",notiz:""});toast(tt("Ausgabe erfasst"));};
  const addK=()=>{if(!nk.betrag)return toast(tt("Betrag angeben"),"warn");
    setFin({...F,kostenmodell:[...F.kostenmodell,{...nk,id:uid(),betrag:+nk.betrag}]});setNk({...nk,betrag:""});toast(tt("Pauschale angelegt"));};
  const upReg=(e)=>{const f=e.target.files&&e.target.files[0];if(!f)return;
    const rd=new FileReader();
    rd.onload=async(ev)=>{try{
      const {leseWorkbook,parseRegister}=await import("../lib/excel.js");
      const wb=leseWorkbook(ev.target.result);
      const rows=parseRegister(wb);
      if(!rows.length)throw new Error("Keine Rechnungszeilen erkannt");
      const alt=((rechnreg&&rechnreg.rows)||[]).length;
      setRechnreg({stand:new Date().toISOString(),rows});
      toast(`Register geladen: ${rows.length} Rechnungen (vorher ${alt}) · Eingegangen netto gesamt ${euro(rows.reduce((s,r)=>s+r.eingNetto,0))}`);}
      catch(err){toast("Register-Fehler: "+err.message,"err");}};
    rd.readAsArrayBuffer(f);e.target.value="";};
  const baustellen=[...new Set(G.valid.map(e=>e.baustelle))];
  const Neg=({v})=><span className="b" style={{color:v>=0?C.green:C.red}}>{euro(v)}</span>;
  const csv=()=>{const esc=(x)=>'"'+String(x??"").replace(/"/g,'""')+'"';
    let out="Ebene;Schluessel;Stunden;Einnahmen;Lohn;Kraftstoff;Ausgaben;Gewinn\n";
    const dump=(lvl,m)=>Object.entries(m).forEach(([k,o])=>{out+=[lvl,esc(k),o.h.toFixed(2),o.ein.toFixed(2),o.lohn.toFixed(2),o.fuel.toFixed(2),o.aus.toFixed(2),o.gewinn.toFixed(2)].join(";")+"\n";});
    dump("Tag",byTag);dump("Baustelle",byBst);dump("Funktion",byFn);dump("Kunde",byKunde);dump("Mitarbeiter",byMA);
    downloadText(`Josan_Gewinn_${mode==="monat"?selM:selW}.csv`,out,"text/csv");toast(tt("CSV exportiert"));};
  const bericht=useMemo(()=>{const mks=Object.keys(proMonat).sort();const i=mks.indexOf(selM);
    const cur=proMonat[selM]||{ein:0,lohn:0,fuel:0,h:0};
    const prev=i>0?proMonat[mks[i-1]]:null;
    const gw=gewinn;const marge=sum.ein>0?Math.round(gw/sum.ein*100):null;
    const topB=Object.entries(byBst).sort((a,b)=>b[1].gewinn-a[1].gewinn);
    const flopB=topB.slice(-1)[0];const best=topB[0];

    let t=`JOSAN-BAHNBETRIEB · MONATSBERICHT ${monthLabel(selM).toUpperCase()}\n\n`;
    t+=`ERGEBNIS\n${label}: Einnahmen (eingegangen, netto) ${euro(sum.ein)} · Kosten ${euro(sum.lohn+sum.fuel+sum.aus+orphan)} → GEWINN ${euro(gw)}${marge!=null?` (Marge ${marge} %)`:""}.\n`;
    if(prev){const d=cur.ein-prev.ein;t+=`Einnahmen ${d>=0?"+":""}${euro(d)} gegenüber Vormonat.\n`;}
    if(vorjahr)t+=`Vorjahresmonat: ${euro(vorjahr.ein)} eingegangen (${vorjahr.n} Rechnungen) → ${sum.ein>=vorjahr.ein?"+":""}${euro(sum.ein-vorjahr.ein)}.\n`;
    t+=`Geleistet: ${sum.h.toFixed(1)} Netto-Stunden · Lohn inkl. Zuschläge ${euro(sum.lohn)} · Kraftstoff ${euro(sum.fuel)} · Ausgaben/Pauschalen ${euro(sum.aus+orphan)}.\n\n`;
    if(best)t+=`STÄRKSTE BAUSTELLE: ${best[0]} (${euro(best[1].gewinn)}).\n`;
    if(flopB&&flopB[1].gewinn<0)t+=`VERLUSTBAUSTELLE: ${flopB[0]} (${euro(flopB[1].gewinn)}) — prüfen.\n`;
    if(radar.length)t+=`\nHINWEISE\n${radar.map(r=>"• "+r.t).join("\n")}\n`;
    t+=`\nStand: ${new Date().toLocaleDateString(activeLocale())} · Quelle: Einsatzplanung + Rechnungsausgang${rechnreg&&rechnreg.stand?` (Register vom ${new Date(rechnreg.stand).toLocaleDateString(activeLocale())})`:""}`;
    return t;},[proMonat,selM,sum,gewinn,byBst,G,radar,vorjahr,orphan]);
  const copyB=async()=>{try{await navigator.clipboard.writeText(bericht);}catch{
    const ta=document.createElement("textarea");ta.value=bericht;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();}
    toast(tt("Bericht kopiert"));};
  const TABS=[["baustellen","Baustellen"],["blick","Überblick"],["zeit","Zeit & Trend"],["renta","Rentabilität"],["bericht","Bericht"],["daten","Stammdaten"]];
  const TblGeld=({m,keyLbl,extra})=>(<div className="table-scroll"><table className="tbl">
    <thead><tr><th>{keyLbl}</th><th className="r">h</th><th className="r">{tt("Einnahmen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Ausg./Pausch.")}</th><th className="r">{tt("Gewinn")}</th>{extra&&<th className="r">{extra.h}</th>}</tr></thead>
    <tbody>{Object.entries(m).sort((a,b)=>b[1].gewinn-a[1].gewinn).map(([k,o])=>(
      <tr key={k}><td className="b">{k}</td><td className="r">{o.h.toFixed(1)}</td>
        <td className="r">{euro(o.ein)}</td><td className="r">{euro(o.lohn)}</td>
        <td className="r">{o.fuel?euro(o.fuel):"–"}</td><td className="r">{o.aus?euro(o.aus):"–"}</td>
        <td className="r"><Neg v={o.gewinn}/></td>{extra&&<td className="r">{extra.f(k,o)}</td>}</tr>))}
    </tbody></table></div>);
  return(<div>
    <div className="plan-toolbar no-print">
      <div className="seg2">{TABS.map(([k,l])=><button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)}>{tt(l)}</button>)}</div>
      <div className="seg2">
        <button className={mode==="woche"?"on":""} onClick={()=>setMode("woche")}>{tt("Woche")}</button>
        <button className={mode==="monat"?"on":""} onClick={()=>setMode("monat")}>{tt("Monat")}</button></div>
      {mode==="monat"
        ?<select className="inp" style={{maxWidth:190}} value={selM} onChange={e=>setSelM(e.target.value)}>
           {months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select>
        :<select className="inp" style={{maxWidth:225}} value={selW} onChange={e=>setSelW(e.target.value)}>
           {weekTags.map(t=><option key={t} value={t}>{t}</option>)}</select>}
    </div>
    {(rechnreg&&rechnreg.stand)?null:<div className="hint" style={{marginBottom:12}}>{tt("Noch kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. Bis dahin zählen nur manuell erfasste, bezahlte Rechnungen.")}</div>}
    {tab==="baustellen"&&(()=>{
      const regRows=((rechnreg&&rechnreg.rows)||[]).filter(r=>!isRegStorno(r.status));
      const regByNr={};regRows.forEach(r=>{regByNr[r.nr]=r;});
      // Toutes les factures du Register (storno inclus) — pour détecter une facture stornée après coup
      const regAll={};((rechnreg&&rechnreg.rows)||[]).forEach(r=>{regAll[r.nr]=r;});
      const stornoNr=(nr)=>{const rr=regAll[clean(nr)];return rr&&isRegStorno(rr.status)?rr:null;};
      // Baustellen-Liste der Periode: je (Woche, Kasten)
      const kmap={};
      pe.forEach(e=>{const k=e.wi+"|"+e.block;
        const o=kmap[k]=kmap[k]||{wi:e.wi,bi:e.block,title:e.baustelle,wtag:data.weeks[e.wi].tag,
          anrs:new Set(),kunden:new Set(),von:e.date,bis:e.date,net:0,n:0,ein:0,ids:[]};
        if(e.anr)o.anrs.add(e.anr);if(e.kunde)o.kunden.add(e.kunde);
        if(e.date<o.von)o.von=e.date;if(e.date>o.bis)o.bis=e.date;
        o.net+=e.net;o.n++;o.ein+=G.erloes[e.id]||0;o.ids.push(e.id);});
      const rowsB=Object.values(kmap).sort((a,b)=>a.wtag.localeCompare(b.wtag)||a.title.localeCompare(b.title));
      // 12.08 · DÉFAUT n°82 — L'APP ANNONÇAIT UN ENREGISTREMENT QUI N'AVAIT
      // PAS EU LIEU. `setKasten` refuse une facture stornierte et sort — c'est
      // juste. Mais il sortait SANS LE DIRE À SON APPELANT, qui enchaînait un
      // « am Kasten gespeichert » inconditionnel. Mesuré à l'écran : la n° 2169
      // produisait DEUX messages qui se contredisent —
      //   « Rechnung 2169 ist storniert — kann nicht zugeordnet werden »
      //   « Rechnungs-Nr. 2169 am Kasten gespeichert »
      // — et le plan, lui, n'avait rien reçu. Le dernier mot était le faux.
      // Il rend maintenant SI l'écriture a eu lieu ; seul ce booléen autorise
      // à annoncer un succès.
      // ------------------------------------------------------------
      //  12.08 · DÉFAUT n°93 — LA FACTURE ÉTAIT LÀ, ET LA BOX RÉCLAMAIT ENCORE.
      //
      //  Mesuré à la même seconde sur FINALTEST-BAU-001 :
      //    · ici        : « ✓ im Register: 1686,63 € eingegangen · bez. »
      //    · Leistungsnachweise : « OHNE RE », « 4 OHNE RE · 0/4 KOMPLETT ».
      //
      //  `setKasten` n'écrivait que `blocks[bi].rechnr`. Le drapeau que la box
      //  LN lit — `days[d].re` — n'était jamais posé. Le chemin symétrique du
      //  module LN pose pourtant les DEUX depuis toujours : deux portes pour le
      //  même acte, une seule referme la boucle. La saisie MANUELLE avait le
      //  même silence.
      //
      //  `reSync` RECALCULE le drapeau du bloc à partir des factures qui le
      //  couvrent — les deux voies, chacune avec sa période. Un recalcul, pas
      //  un ajout : retirer le numéro doit rendre le RE, comme le n°82 l'a
      //  établi pour le numéro lui-même. Conséquence assumée : une croix RE
      //  posée à la main sans aucune facture derrière ne survit pas à une
      //  saisie de facture sur ce bloc — c'est le fait qui commande le drapeau.
      // ------------------------------------------------------------
      const reSync=(r,quellen)=>{if(!updateWeek)return;
        updateWeek(r.wi,w=>{const b=w.blocks[r.bi];if(!b)return;
          const tage=reTageDesBlocks(w,r.bi,quellen);
          for(let d=0;d<7;d++){const D=b.days[d];if(!D)continue;
            const soll=tage.includes(d);
            if(soll){if(!isX(D.re))D.re="X";}
            else if(isX(D.re))D.re="";}});};
      /** Les factures qui couvrent CE Kasten, après l'acte en cours. */
      const reQuellen=(r,{nr,rechnungen})=>{
        const anrArr=[...r.anrs];const q=[];
        const kn=clean(nr);
        // Un numéro tapé qui ne correspond à AUCUNE ligne du registre n'est pas
        // une facture — mesuré le 12.08 : « 99999 » fermait la box pendant que
        // l'écran d'à côté affichait « Nr. 99999 nicht im Register ». Deux
        // écrans qui se contredisent, et cette fois par ma faute.
        const rg=kn?regByNr[kn]:null;
        if(kn&&rg){const z=(F.regZeit||{})[kn]||{};
          q.push({von:z.von||(rg.von?isoDay(new Date(rg.von)):null),
            bis:z.bis||(rg.bis?isoDay(new Date(rg.bis)):null)});}
        for(const m of (rechnungen||F.rechnungen))
          if((m.baustelle===r.title)||(m.anr&&anrArr.includes(clean(m.anr))))q.push({von:m.von,bis:m.bis});
        return q;};
      const setKasten=(r,nr)=>{if(!updateWeek)return false;
        if(clean(nr)&&stornoNr(nr)){toast(`Rechnung ${clean(nr)} ist storniert — kann nicht zugeordnet werden`,"err");return false;}
        updateWeek(r.wi,w=>{w.blocks[r.bi].rechnr=clean(nr);});
        reSync(r,reQuellen(r,{nr}));
        // n°273 — la trace, dans les DEUX sens (poser / retirer). Voir le bloc
        // de commentaire au-dessus de `auditZuordnung`.
        auditZuordnung([{wtag:r.wtag,bi:r.bi,title:r.title}],clean(nr));
        return true;};
      const offenB=rowsB.filter(r=>r.ein<=0.005);
      return(<>
      <Sec n="🏗" t={`ERLÖS JE BAUSTELLE · ${label.toUpperCase()}`}
        sub="Alles beginnt bei der Baustelle — je Baustelle laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff der Baustelle · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was eine Baustelle verbraucht, wird für die anderen abgezogen.">
        <div className="kpis">
          <Kpi l="Baustellen in der Periode" v={rowsB.length} c={C.prim}/>
          <Kpi l="mit Erlös" v={rowsB.length-offenB.length} c={C.green}/>
          <Kpi l="noch ohne Erlös" v={offenB.length} c={offenB.length?C.amber:C.green}/>
          <Kpi l="Erlös der Periode" v={euro(sum.ein)} c={C.green}/>
        </div>
        {/* ------------------------------------------------------------
            12.08 · DEFAUT n°83 — LA FACTURE QUI NE TROUVAIT PAS SON CHANTIER
            DISPARAISSAIT SANS UN MOT.

            `buildGeld` range depuis toujours ces factures dans `unmatched` —
            une liste qu'AUCUN ecran ne lisait ; seuls les tests la
            connaissaient. Mesure du 12.08 : trois factures payees, 1800 EUR,
            comptees nulle part et signalees nulle part. Le n°75 a supprime UNE
            cause de non-rattachement ; le SILENCE, lui, restait entier — et il
            survivra a la prochaine cause.

            Elle parait donc ici, a l'endroit meme ou on l'a saisie, avec le
            motif : ce n'est pas la meme chose de corriger une periode ou de
            corriger un nom de chantier.
            ------------------------------------------------------------ */}
        {(()=>{const dran=(G.unmatched||[]).filter(u=>u.imBereich);
          const fern=(G.unmatched||[]).length-dran.length;
          const dat=(x)=>{const d=x?new Date(x):null;return d&&!isNaN(d)?dateLabel(d):"";};
          return (<>
        {dran.length>0&&<div className="warn-gross" role="alert" style={{margin:"0 0 12px"}}>
          <div>🚫 <b>{tt("BEZAHLT, ABER KEINER BAUSTELLE ZUGEORDNET")} ({dran.length})</b> — {tt("diese Beträge zählen NIRGENDWO. Nr., A-Nummer, Baustelle oder Zeitraum prüfen.")}</div>
          {dran.slice(0,12).map((u,ui)=><div key={u.id||ui} className="fns" style={{marginTop:4}}>
            {tt("Nr.")} {u.nr||"—"} · {euro(u.eingNetto)} · {u.baustelle||tt("ohne Baustelle")}
            {dat(u.von)?` · ${dat(u.von)}${dat(u.bis)&&dat(u.bis)!==dat(u.von)?"–"+dat(u.bis):""}`:""}
            {" — "}{u.grund==="zeitraum"?tt("kein Einsatztag dieser Baustelle liegt im angegebenen Zeitraum")
              :u.grund==="baustelle_ohne_schichten"?tt("zu dieser Baustelle zählt keine Schicht in diesem Zeitraum")
              :u.grund==="kein_ziel"?tt("weder Rechnungs-Nr. am Kasten, noch A-Nummer, noch Baustelle")
              :tt("keine passende Schicht gefunden")}
          </div>)}
          {dran.length>12&&<div className="fns" style={{marginTop:4}}>… {dran.length-12} {tt("weitere")}</div>}
        </div>}
        {fern>0&&<div className="hint" style={{margin:"0 0 12px"}}>
          {fern} {tt("bezahlte Rechnung(en) betreffen Zeiträume, für die keine Woche geladen ist — sie werden hier nicht gewertet und nicht als Fehler gezählt.")}
        </div>}
          </>);})()}
        {fuelMissing.length>0&&<div className="hint" style={{display:"flex",alignItems:"center",gap:10,margin:"0 0 12px"}}>
          <span style={{flex:1}}>{tt("⛽ Kraftstoff für")} {fuelMissing.length} {tt("Woche(n) im Zeitraum noch nicht berechnet — bis dahin bleibt die Kraftstoff-Spalte leer und die Marge zu hoch.")}</span>
          <button className="btn-ghost sm" disabled={busyFuel} onClick={computeFuel} style={{flex:"0 0 auto"}}>{busyFuel?tt("berechne …"):tt("Jetzt berechnen")}</button></div>}
        {rowsB.map(r=>{const kastenNr=clean((data.weeks[r.wi].blocks[r.bi]||{}).rechnr||"");
          const reg=kastenNr?regByNr[kastenNr]:null;
          const anrArr=[...r.anrs];
          const vorschlaege=!kastenNr?regRows.filter(x=>(x.anr&&anrArr.includes(x.anr))||(F.reglinks[x.nr]===r.title)):[];
          const manuelle=F.rechnungen.filter(x=>(x.baustelle===r.title)||(x.anr&&anrArr.includes(clean(x.anr))));
          const kastenStorno=kastenNr?stornoNr(kastenNr):null;
          // n°274 : la meme facture posee sur un AUTRE chantier. La carte annonce
          // « im Register: 337,80 EUR eingegangen » alors qu'elle n'en recoit
          // qu'une part — sans ce chip, l'ecart n'a aucun nom.
          const doppeltMit=doppeltMitFuer(G.doppelt,kastenNr,r.title);
          const manuStorno=manuelle.filter(m=>stornoNr(m.nr));
          const es=pe.filter(e=>e.wi===r.wi&&e.block===r.bi);
          const kost={lohn:0,fuel:0,aus:0};const tage={};
          es.forEach(e=>{const k=isoDay(e.date);
            const T=tage[k]=tage[k]||{ein:0,lohn:0,fuel:0,aus:0};
            T.ein+=G.erloes[e.id]||0;T.lohn+=G.lohnBy[e.id]||0;T.fuel+=G.fuelBy[e.id]||0;T.aus+=kostZ(e);
            kost.lohn+=G.lohnBy[e.id]||0;kost.fuel+=G.fuelBy[e.id]||0;kost.aus+=kostZ(e);});
          const ausT=kost.lohn+kost.fuel+kost.aus;
          const gwB=r.ein-ausT;
          return(<div key={r.wi+"_"+r.bi} className="bst-card">
            <div className="bst-h">
              <span className="b" style={{fontSize:"var(--fs-lg)"}}>{r.title}</span>
              <span className="fns">{r.wtag} · {dateLabel(r.von)}–{dateLabel(r.bis)} · {[...r.kunden].join(", ")||"—"} · {anrArr.join(", ")||tt("ohne A-Nr.")} · {(r.net/60).toFixed(1)} h</span>
              <span className="grow"/>
              <span className={"wchip"} style={r.ein>0?{background:"#E9F3EA",color:C.green}:{background:C.amberSoft,color:C.amber}}>
                {r.ein>0?`⬇ ${euro(r.ein)}`:tt("noch ohne Erlös")}</span>
              <span className="wchip" style={{background:"#EEF1F5",color:C.ink2}}>⬆ {euro(ausT)}</span>
              <span className="wchip" style={gwB>=0?{background:"#E9F3EA",color:C.green}:{background:C.redSoft,color:C.red}}>
                {gwB>=0?tt("Gewinn"):tt("Verlust")} {euro(gwB)}</span>
            </div>
            {(kastenStorno||manuStorno.length>0)&&<div className="bst-storno">
              ⚠ {kastenStorno
                ?`Rechnung ${kastenNr} ist im Rechnungsausgang STORNIERT (${kastenStorno.status}) — sie darf dieser Baustelle nicht mehr zugeordnet sein. Bitte Rechnungs-Nr. ändern oder entfernen.`
                :`${manuStorno.length} manuell erfasste Rechnung(en) sind inzwischen storniert (${manuStorno.map(m=>m.nr).join(", ")}) — bitte prüfen und ändern.`}</div>}
            <div className="table-scroll" style={{margin:"4px 0 2px"}}><table className="tbl bst-days">
              <thead><tr><th>{tt("Tag")}</th><th className="r">⬇ {tt("Einnahmen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Ausg./Pausch.")}</th><th className="r">+/−</th></tr></thead>
              <tbody>{Object.entries(tage).sort((x,y)=>x[0].localeCompare(y[0])).map(([k,T])=>{const dd=revDate(k);const g=T.ein-T.lohn-T.fuel-T.aus;
                return(<tr key={k}><td className="b">{dd?dd.toLocaleDateString(activeLocale(),{weekday:"short",day:"2-digit",month:"2-digit"}):k}</td>
                  <td className="r">{T.ein?euro(T.ein):"–"}</td><td className="r">{euro(T.lohn)}</td>
                  <td className="r">{T.fuel?euro(T.fuel):"–"}</td><td className="r">{T.aus?euro(T.aus):"–"}</td>
                  <td className="r"><Neg v={g}/></td></tr>);})}
              </tbody></table></div>
            <div className="bst-r">
              <span className="fns b">{tt("1 · Automatisch:")}</span>
              <span className="fns">{tt("Rechnungs-Nr. (Kasten)")}</span>
              <input className="inp cell" style={{width:130}} defaultValue={kastenNr} placeholder={tt("z. B. 26001")}
                onBlur={e=>{const v=clean(e.target.value);if(v===kastenNr)return;
                  // n°82 : on n'annonce le succès que s'il a eu lieu. Et si le
                  // refus tombe, le champ REVIENT à sa valeur réelle — le
                  // laisser afficher un numéro non enregistré appuyait le
                  // mensonge à l'écran, longtemps après le toast.
                  if(setKasten(r,v))toast(v?`Rechnungs-Nr. ${v} am Kasten gespeichert`:"Rechnungs-Nr. entfernt");
                  else e.target.value=kastenNr;}}/>
              {kastenStorno?<span className="wchip red">{tt("⚠ Nr.")} {kastenNr} {tt("STORNIERT (")}{kastenStorno.status}{tt(") — bitte ändern")}</span>
                :reg?<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>
                  {tt("✓ im Register:")} {euro(reg.eingNetto)} {tt("eingegangen")}{reg.offen>0.005?` · ${euro(reg.offen)} offen`:""} · {reg.status||"—"}</span>
                :kastenNr?<span className="wchip red">{tt("Nr.")} {kastenNr} {tt("nicht im Register")}</span>:null}
              {doppeltMit.length>0&&<span className="wchip red">⚠ {tt("Dieselbe Rechnung liegt auch auf:")} {doppeltMit.join(", ")} — {tt("Betrag wird pro-rata geteilt")}</span>}
              {kastenNr&&<span className="fns lz-edit" style={{display:"inline-flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                📅 {tt("Leistungszeitraum")}:
                <DatumFeld className="inp cell" style={{width:150}}
                  value={((F.regZeit||{})[kastenNr]&&F.regZeit[kastenNr].von)||(reg&&reg.von?isoDay(new Date(reg.von)):isoDay(r.von))||""}
                  onChange={e=>setFin({...F,regZeit:{...(F.regZeit||{}),[kastenNr]:{...((F.regZeit||{})[kastenNr]||{}),von:e.target.value}}})}/>
                <span>–</span>
                <DatumFeld className="inp cell" style={{width:150}}
                  value={((F.regZeit||{})[kastenNr]&&F.regZeit[kastenNr].bis)||(reg&&reg.bis?isoDay(new Date(reg.bis)):isoDay(r.bis))||""}
                  onChange={e=>setFin({...F,regZeit:{...(F.regZeit||{}),[kastenNr]:{...((F.regZeit||{})[kastenNr]||{}),bis:e.target.value}}})}/>
                {(F.regZeit||{})[kastenNr]&&<button className="linkbtn" style={{fontSize:"var(--fs-xxs)"}} onClick={()=>{const n={...(F.regZeit||{})};delete n[kastenNr];setFin({...F,regZeit:n});}}>{tt("zurücksetzen")}</button>}
              </span>}
              {vorschlaege.slice(0,3).map(v0=>(<button key={v0.nr} className="linkbtn"
                onClick={()=>{setKasten(r,v0.nr);
                  const n=propagateNr(v0.nr,v0.anr,v0.von,v0.bis,r.title);
                  toast(`Rechnung ${v0.nr} zugeordnet${n>0?` — auf ${n+1} Kasten übertragen`:""}`);}}>
                {tt("Vorschlag: Nr.")} {v0.nr} ({euro(v0.eingNetto)}{tt(") übernehmen")}</button>))}
            </div>
            <BstManuell r={r} anrArr={anrArr} F={F} setFin={setFin} toast={toast} propagateNr={propagateNr} stornoNr={stornoNr}
              reSync={reSync} reQuellen={reQuellen} kastenNr={kastenNr} auditManuell={auditManuell}/>
            {manuelle.length>0&&<div className="bst-r"><span className="fns">{tt("Manuell erfasst:")}</span>
              {manuelle.map(m=><span key={m.id} className="wchip" style={stornoNr(m.nr)?{background:C.redSoft,color:C.red}:m.bezahlt?{background:"#E9F3EA",color:C.green}:{background:C.amberSoft,color:C.amber}}>
                {tt("Nr.")} {m.nr||"—"} · {euro(m.betrag)} · {stornoNr(m.nr)?tt("⚠ STORNIERT — ändern"):(m.bezahlt?tt("bezahlt"):tt("offen"))}
                <button className="linkbtn" style={{marginLeft:6,fontSize:"var(--fs-xxs)"}} onClick={()=>setFin({...F,rechnungen:F.rechnungen.map(x=>x.id===m.id?{...x,bezahlt:!x.bezahlt}:x)})}>{m.bezahlt?tt("→ offen"):tt("→ bezahlt")}</button>
                <button className="edp-del" style={{fontSize:"var(--fs-sm)"}} onClick={()=>{
                  const neu=F.rechnungen.filter(x=>x.id!==m.id);
                  setFin({...F,rechnungen:neu});
                  // n°93 : retirer une facture rend le « ohne RE » — sinon la
                  // box resterait close sur une recette qui n'existe plus.
                  reSync(r,reQuellen(r,{nr:kastenNr,rechnungen:neu}));
                  // n°278 : retirer une recette est un acte, pas un silence.
                  auditManuellWeg(r,m.nr);
                }}>{tt("×")}</button></span>)}</div>}
          </div>);})}
        {!rowsB.length&&<Empty>{tt("Keine Baustellen in dieser Periode.")}</Empty>}
      </Sec>
      </>);})()}
    {tab==="blick"&&<>
    <div className="kpis big">
      <Kpi l={"Eingegangen (netto) "+label} v={euro(sum.ein)} c={C.green}/>
      <Kpi l={"GEWINN "+label} v={euro(gewinn)} c={gewinn>=0?C.green:C.red}/>
      <Kpi l="Marge" v={sum.ein>0?Math.round(gewinn/sum.ein*100)+" %":"–"} c={gewinn>=0?C.green:C.red}/>
      <Kpi l="Lohn inkl. Zuschläge" v={euro(sum.lohn)}/>
      <Kpi l="Kraftstoff" v={sum.fuel?euro(sum.fuel):"–"} c={C.amber}/>
      <Kpi l="Ausgaben + Pauschalen" v={euro(sum.aus+orphan)} c={C.lilac}/>
      <Kpi l="Netto-Stunden" v={sum.h.toFixed(1)+" h"}/>
    </div>
    {radar.length>0&&<Sec n="!" t="ABWEICHUNGS-RADAR">
      {radar.map((r,i)=><div key={i} className="warnrow" style={{borderLeftColor:r.c}}>{r.t}</div>)}</Sec>}
    <Sec n="↗" t="GEWINN JE WOCHE (Einnahmen − Lohn − Kraftstoff)" sub="Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.">
      <LineChart labels={proWoche.map(w=>w.tag)} fmt={euro}
        series={[{name:"Gewinn",color:C.prim,values:proWoche.map(w=>w.ein-w.lohn-w.fuel)},
                 {name:"Einnahmen",color:C.green,values:proWoche.map(w=>w.ein)}]}/></Sec>
    <Sec n="⬛" t="KOSTEN-STRUKTUR JE WOCHE">
      <StackBars items={proWoche.map(w=>({label:w.tag.slice(0,5),parts:[
        {name:"Lohn",v:w.lohn,color:C.ink2},{name:"Kraftstoff",v:w.fuel,color:C.amber}]}))}/>
      <div className="hint">{tt("Ausgaben/Pauschalen sind zeitraumbezogen und erscheinen in den Perioden-Summen (oben) — nicht in der Wochenstruktur.")}</div></Sec>
    <Sec n="T" t={`PRO TAG · ${label.toUpperCase()}`}>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Tag")}</th><th className="r">h</th><th className="r">{tt("Einnahmen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Ausg./Pausch.")}</th><th className="r">{tt("Gewinn")}</th></tr></thead>
        <tbody>{Object.entries(byTag).sort((a,b)=>a[0].localeCompare(b[0])).map(([d,o])=>{const dd=revDate(d);
          return(<tr key={d}><td className="b">{dd?dd.toLocaleDateString(activeLocale(),{weekday:"short",day:"2-digit",month:"2-digit"}):d}</td>
            <td className="r">{o.h.toFixed(1)}</td><td className="r">{euro(o.ein)}</td><td className="r">{euro(o.lohn)}</td>
            <td className="r">{o.fuel?euro(o.fuel):"–"}</td><td className="r">{o.aus?euro(o.aus):"–"}</td>
            <td className="r"><Neg v={o.gewinn}/></td></tr>);})}
        {orphan>0&&<tr><td colSpan="5" className="fns">{tt("nicht zuordenbare Ausgaben")}</td><td className="r">{euro(orphan)}</td><td className="r"><Neg v={-orphan}/></td></tr>}
        </tbody></table></div>
      {!pe.length&&<Empty>{tt("Keine Einsätze im Zeitraum.")}</Empty>}</Sec>
    </>}
    {tab==="zeit"&&<>
    <Sec n="M" t="MONAT FÜR MONAT" sub={vorjahr?`Vorjahresvergleich aus dem Register (Blatt 2025).`:"Vorjahresdaten erscheinen automatisch, wenn das Register 2025-Rechnungen enthält."}>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Monat")}</th><th className="r">{tt("Netto-h")}</th><th className="r">{tt("Eingegangen")}</th><th className="r">{tt("Lohn")}</th><th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Gewinn (operativ)")}</th></tr></thead>
        <tbody>{Object.entries(proMonat).sort((a,b)=>a[0].localeCompare(b[0])).map(([mk,o])=>(
          <tr key={mk} className={mk===selM?"lm-row":""}><td className="b">{monthLabel(mk)}</td>
            <td className="r">{o.h.toFixed(1)}</td><td className="r">{euro(o.ein)}</td>
            <td className="r">{euro(o.lohn)}</td><td className="r">{o.fuel?euro(o.fuel):"–"}</td>
            <td className="r"><Neg v={o.ein-o.lohn-o.fuel}/></td></tr>))}
        </tbody></table></div>
      {vorjahr&&<div className="hint">{tt("Vorjahresmonat (")}{monthLabel(selM).split(" ")[0]} {+selM.slice(0,4)-1}): {euro(vorjahr.ein)} {tt("eingegangen ·")} {vorjahr.n} {tt("Rechnungen →")} {sum.ein>=vorjahr.ein?"▲":"▼"} {euro(Math.abs(sum.ein-vorjahr.ein))}.</div>}
    </Sec>
    <Sec n="h" t="NETTO-STUNDEN JE WOCHE" sub="Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt."><LineChart labels={proWoche.map(w=>w.tag)} fmt={(v)=>v.toFixed(1)+" h"}
      series={[{name:"Stunden",color:C.prim,values:proWoche.map(w=>w.h)}]}/></Sec>
    </>}
    {tab==="renta"&&<>
    <Sec n="FN" t={`PRO FUNKTION · ${label.toUpperCase()}`}
      sub={`Selbstkosten €/h = (Lohn + Kraftstoff + Pauschalen + Ausgaben) ÷ Stunden — automatisch. Ziel = Selbstkosten + ${+F.margeZiel||0} % (Marge-Ziel im Tab Daten).`}>
      <TblGeld m={byFn} keyLbl="Funktion" extra={{h:"Selbst €/h → Ziel",f:(k,o)=>{const s=o.h>0?(o.lohn+o.fuel+o.aus)/o.h:0;
        return `${euro(s)} → ${euro(s*(1+(+F.margeZiel||0)/100))}`;}}}/></Sec>
    <Sec n="KD" t={`PRO KUNDE · ${label.toUpperCase()}`} sub="Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.">
      <TblGeld m={byKunde} keyLbl="Kunde" extra={{h:"Anteil",f:(k,o)=>sum.ein>0?Math.round(o.ein/sum.ein*100)+" %":"–"}}/></Sec>
    <Sec n="BST" t={`PRO BAUSTELLE · ${label.toUpperCase()}`}>
      <TblGeld m={byBst} keyLbl="Baustelle"/></Sec>
    <Sec n="MA" t={`PRO MITARBEITER · ${label.toUpperCase()}`}>
      <TblGeld m={byMA} keyLbl="Mitarbeiter"/></Sec>
    <Sec n="✕" t={`WAS KOSTEN DIE STATUS? · ${label.toUpperCase()}`}>
      {(()=>{const bez=G.all.filter(e=>e.date&&e.status==="Ausfallschicht bezahlt"&&(mode==="monat"?monthKey(e.date)===selM:data.weeks[e.wi]?.tag===selW));
        const storno=G.all.filter(e=>e.date&&(e.status==="Storniert"||e.status==="Ausfallschicht unbezahlt")&&(mode==="monat"?monthKey(e.date)===selM:data.weeks[e.wi]?.tag===selW));
        const bezEur=bez.reduce((s,e)=>s+(G.lohnBy[e.id]||0),0);
        return(<div>
          <div className="drow"><span className="grow b">{tt("Bezahlte Ausfälle")}</span><span>{bez.length} {tt("Einsätze")}</span><span className="b">{euro(bezEur)}</span></div>
          <div className="drow"><span className="grow b">{tt("Storniert / unbezahlt (entgangene Arbeit)")}</span><span>{storno.length} {tt("Einsätze")}</span><span className="fns">{fmtH(storno.reduce((s,e)=>s+e.net,0))} h</span></div>
        </div>);})()}</Sec>
    </>}
    {tab==="bericht"&&<>
    <Sec n="📄" t={`MONATSBERICHT ${monthLabel(selM).toUpperCase()}`} sub="Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.">
      <pre className="wa-msg" style={{whiteSpace:"pre-wrap"}}>{bericht}</pre>
      <div className="rowbtns" style={{marginTop:10}}>
        <button className="btn-dark" onClick={copyB}>{tt("Kopieren")}</button>
        <button className="btn-ghost" onClick={()=>window.print()}>{I.print}<span>{tt("Drucken")}</span></button>
        <a className="btn-wa" href={waLink(normTel(sd.chefTel||""),bericht)} target="_blank" rel="noreferrer">{I.send}<span>{tt("WhatsApp an Chefin")}</span></a>
        <button className="btn-ghost" onClick={csv}>{tt("CSV (alle Ebenen)")}</button></div></Sec>
    </>}
    {tab==="daten"&&<>
    <Sec n="🗄" t="RECHNUNGSAUSGANG — STILLE DATENBANK"
      sub={`Nur eine Hilfe, keine Ansicht: Diese Datenbank zeigt nichts von selbst an. Sie antwortet ausschließlich, wenn an einer Baustelle eine gültige Rechnungs-Nr. steht — dann liefert sie automatisch die Beträge (Eingegangenes Brutto × Netto ÷ Brutto). Immer die aktuelle Version hochladen — sie ersetzt die alte.${rechnreg&&rechnreg.stand?` · Stand: ${new Date(rechnreg.stand).toLocaleString(activeLocale())} · ${(rechnreg.rows||[]).length} Zeilen geladen`:" · Noch keine Datenbank geladen."}`}>
      <label className="btn-dark filebtn" style={{maxWidth:360}}>{I.excel}<span>{tt("Rechnungsausgang (.xlsx) wählen")}</span>
        <input type="file" accept=".xlsx" style={{display:"none"}} onChange={upReg}/></label>
      {((rechnreg&&rechnreg.rows&&rechnreg.rows.length)||(rechnreg&&rechnreg.stand))&&<button className="btn-ghost" style={{marginLeft:10,color:C.red}} onClick={async()=>{if(await frage({titel:tt("Rechnungsausgang-Datenbank entfernen?"),
        text:tt("Die Beträge werden dann nicht mehr automatisch geliefert."),
        details:`${(rechnreg&&rechnreg.rows&&rechnreg.rows.length)||0} ${tt("Zeile(n)")}\n${tt("Dieser Schritt ist unwiderruflich — die Datenbank muss neu hochgeladen werden.")}`,wort:tt("LÖSCHEN")}))setRechnreg({stand:"",rows:[]});}}>{tt("🗑 Entfernen")}</button>}
    </Sec>
    <Sec n="Σ" t="KOSTENMODELL — PAUSCHALEN JE FUNKTION"
      sub="Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.">
      <div className="fin-form">
        <select className="inp" value={nk.kat} onChange={e=>setNk({...nk,kat:e.target.value})}>{KM_KAT.map(k=><option key={k}>{k}</option>)}</select>
        <select className="inp" value={nk.funktion} onChange={e=>setNk({...nk,funktion:e.target.value})}>
          <option value="">{tt("alle Funktionen")}</option>{FUNKTIONEN.map(f=><option key={f}>{f}</option>)}</select>
        <input className="inp" type="number" placeholder={tt("Betrag €")} value={nk.betrag} onChange={e=>setNk({...nk,betrag:e.target.value})}/>
        <select className="inp" value={nk.einheit} onChange={e=>setNk({...nk,einheit:e.target.value})}>
          {Object.entries(KM_EINHEIT).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
        <button className="btn-prim" style={{width:"auto"}} onClick={addK}>{tt("+ Pauschale")}</button></div>
      {(F.kostenmodell||[]).length?F.kostenmodell.map(km=>{
        const z=KM.zeilen.find(x=>x.id===km.id);
        const istA=ausGedeckt.filter(a=>a.typ===km.kat&&(!km.funktion||a.funktion===km.funktion)).reduce((s,a)=>s+a.eff,0);
        return(<div key={km.id} className="drow"><span className="b w150">{km.kat}</span>
          <span className="fns">{km.funktion||tt("alle Funktionen")}</span>
          <span className="mono">{euro(km.betrag)} · {KM_EINHEIT[km.einheit]}</span>
          <span className="grow"/>
          <span className="fns">{label}{tt(": eingerechnet")} {z?euro(z.soll):"–"}{istA?` · Ist ${euro(istA)}`:""}</span>
          {z&&istA>z.soll*1.2&&<span className="wchip red">{tt("zu niedrig")}</span>}
          <button className="edp-del" onClick={()=>setFin({...F,kostenmodell:F.kostenmodell.filter(x=>x.id!==km.id)})}>{tt("×")}</button></div>);})
        :<Empty>{tt("Noch keine Pauschalen — z. B. „PSA/Kleidung · 100 SI · 35 € · €/Monat je MA“.")}</Empty>}
    </Sec>
    <Sec n="−€" t="AUSGABEN (real)" sub="Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).">
      <div className="fin-form">
        <select className="inp" value={na.typ} onChange={e=>setNa({...na,typ:e.target.value})}>
          {[...new Set([...KM_KAT,...AUSGABE_TYPEN])].map(t=><option key={t}>{t}</option>)}</select>
        <input className="inp" type="number" placeholder={tt("Betrag €")} value={na.betrag} onChange={e=>setNa({...na,betrag:e.target.value})}/>
        <DatumFeld className="inp" value={na.datum} onChange={e=>setNa({...na,datum:e.target.value})}/>
        <label className="chk"><input type="checkbox" checked={na.monatlich} onChange={e=>setNa({...na,monatlich:e.target.checked})}/>{tt("monatlich")}</label>
        <select className="inp" value={na.funktion} onChange={e=>setNa({...na,funktion:e.target.value})}>
          <option value="">{tt("— Funktion —")}</option>{FUNKTIONEN.map(f=><option key={f}>{f}</option>)}</select>
        <input className="inp" list="fin-bst3" placeholder={tt("Baustelle (optional)")} value={na.baustelle} onChange={e=>setNa({...na,baustelle:e.target.value})}/>
        <datalist id="fin-bst3">{baustellen.map(b=><option key={b} value={b}/>)}</datalist>
        <input className="inp" placeholder={tt("Notiz")} value={na.notiz} onChange={e=>setNa({...na,notiz:e.target.value})}/>
        <button className="btn-prim" style={{width:"auto"}} onClick={addA}>{tt("+ Ausgabe")}</button></div>
      {F.ausgaben.length?F.ausgaben.slice().sort((a,b)=>String(b.datum).localeCompare(String(a.datum))).map(a=>(
        <div key={a.id} className="drow"><span className="mono">{a.monatlich?tt("monatlich"):a.datum}</span>
          <span className="b w150">{a.typ}</span>
          <span className="fns">{a.funktion||""}{a.funktion&&a.baustelle?" · ":""}{a.baustelle||""}</span>
          {gedeckt(a)&&<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{tt("→ Deckungs-Vergleich")}</span>}
          <span className="grow fns">{a.notiz}</span><span className="b">{euro(a.betrag)}</span>
          <button className="edp-del" onClick={()=>setFin({...F,ausgaben:F.ausgaben.filter(x=>x.id!==a.id)})}>{tt("×")}</button></div>))
        :<Empty>{tt("Noch keine Ausgaben erfasst.")}</Empty>}
      <div className="fin-form" style={{marginTop:10}}>
        <label className="lbl" style={{margin:0}}>{tt("Marge-Ziel %")}<input className="inp" type="number" style={{width:90}} value={F.margeZiel??20}
          onChange={e=>setFin({...F,margeZiel:e.target.value===""?"":+e.target.value})}/></label>
        <label className="lbl" style={{margin:0}}>{tt("Szenario Kraftstoffpreis €/l")}<input className="inp" type="number" step="0.05" style={{width:120}}
          placeholder={String(sd.preis)} value={scen} onChange={e=>setScen(e.target.value)}/></label>
      </div>
    </Sec>
    </>}
  </div>);
}

// ---------- STAMMDATEN (+ Zugriff/Rollen · Stundenlöhne je MA/Funktion) ----------
function ZertPflege({sd,qualis,setQualis,toast}){
  const[maId,setMaId]=useState(sd.mitarbeiter[0]?.id||"");
  const[n,setN]=useState("");const[abl,setAbl]=useState("");const[f,setF]=useState(null);
  const list=(qualis||[]).filter(q=>q.maId===maId).sort((a,b)=>String(a.ablauf||"9999").localeCompare(String(b.ablauf||"9999")));
  const add=async()=>{const nn=clean(n);if(!nn)return toast(tt("Bezeichnung angeben"),"warn");
    try{let fileId,fname;
      if(f){const pf=await prepFile(f,1400);fileId=uid();await saveFile(fileId,pf);fname=pf.name;}
      setQualis([...(qualis||[]),{id:uid(),maId,name:nn,ablauf:abl||"",fileId,fname,von:"Disposition"}]);
      setN("");setAbl("");setF(null);toast(tt("Nachweis gespeichert"));}
    catch(err){toast(err.message,"err");}};
  return(<div>
    <div className="fin-form">
      <select className="inp" value={maId} onChange={e=>setMaId(e.target.value)}>
        {sd.mitarbeiter.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
      <input className="inp" placeholder={tt("Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)")} value={n} onChange={e=>setN(e.target.value)}/>
      <DatumFeld className="inp" title={tt("Ablaufdatum")} value={abl} onChange={e=>setAbl(e.target.value)}/>
      <label className="btn-ghost filebtn">{I.doc}<span>{f?.name||tt("Datei (optional)")}</span>
        <input type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={e=>setF(e.target.files?.[0]||null)}/></label>{f&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>setF(null)}>✕</button>}
      <button className="btn-prim" style={{width:"auto"}} onClick={add}>{tt("Speichern")}</button></div>
    {list.length?list.map(q=>{const dl=q.ablauf?Math.floor((revDate(q.ablauf)-today0())/86400000):null;
      return(<div key={q.id} className="drow"><span className="b w150">{q.name}</span>
        <span className="mono">{q.ablauf||tt("ohne Ablauf")}</span>
        {dl!=null&&dl<30&&<span className={"wchip "+(dl<0?"red":"amber")}>{dl<0?tt("abgelaufen"):`${tt("noch")} ${dl} ${tt("Tage")}`}</span>}
        {q.fileId&&<button className="linkbtn" onClick={async()=>{const ff=await getFile(q.fileId);
          if(!ff)return toast(tt("Datei nicht gefunden"),"err");downloadDataUrl(ff.name||q.name,ff.data);}}>{tt("ansehen")}</button>}
        <span className="grow"/><span className="fns">{q.von||""}</span>
        <button className="edp-del" onClick={()=>setQualis((qualis||[]).filter(x=>x.id!==q.id))}>{tt("×")}</button></div>);})
      :<Empty>{tt("Noch keine Nachweise für diese Person.")}</Empty>}
  </div>);}
// Simulation de la gestion des comptes en mode DÉMO (aucun vrai compte / e-mail)
let DEMO_KONTEN=null;
async function demoAdmin(body,sd){
  if(DEMO_KONTEN===null){
    const mas=(sd?.mitarbeiter||[]);
    DEMO_KONTEN=mas.slice(0,2).map((m,i)=>({id:"dk-"+m.id,email:m.email||slug(m.name)+"@josan.app",role:"mitarbeiter",drole:null,mitarbeiter_id:m.id,aktiv:true,confirmed:i===0,created_at:""}));
    DEMO_KONTEN.push({id:"dk-el",email:"einsatzleitung@josan.app",role:"disposition",drole:"einsatzleiter",aktiv:true,confirmed:true,created_at:""});
    // Le compte Administrator connecté apparaît AUSSI dans la liste (comme en prod)
    // → il peut s'ajouter un 2e rôle via ✎ Rollen (garde-fou : garder master/chefin).
    DEMO_KONTEN.push({id:"dk-master",email:"master@josan.local",role:"disposition",drole:"master",droles:["master"],aktiv:true,confirmed:true,created_at:""});
  }
  const a=body.action;
  if(a==="list")return{profiles:DEMO_KONTEN.slice()};
  if(a==="invite"){DEMO_KONTEN=[...DEMO_KONTEN,{id:"dk-"+uid(),email:body.email,role:body.role,drole:body.drole||null,mitarbeiter_id:body.mitarbeiter_id||null,aktiv:true,confirmed:false,created_at:""}];return{ok:true};}
  if(a==="setRole"){DEMO_KONTEN=DEMO_KONTEN.map(p=>p.id===body.userId?{...p,role:"disposition",drole:body.drole,droles:[body.drole]}:p);return{ok:true};}
  if(a==="setDroles"){const dl=[...new Set(body.droles||[])];DEMO_KONTEN=DEMO_KONTEN.map(p=>p.id===body.userId?{...p,role:"disposition",drole:dl[0]||p.drole,droles:dl}:p);return{ok:true};}
  if(a==="setActive"){DEMO_KONTEN=DEMO_KONTEN.map(p=>p.id===body.userId?{...p,aktiv:!!body.aktiv}:p);return{ok:true};}
  if(a==="delete"){DEMO_KONTEN=DEMO_KONTEN.filter(p=>p.id!==body.userId);return{ok:true};}
  return{ok:true};
}
// ============================================================
//  03.09.2026 — WILFRID TRANCHE (Q21, LA PORTÉE) : ON NE PERD PAS SES DROITS
//  QUE PAR « ✎ Rollen ».
//
//  Depuis ce matin, `saveRollen` prévient l'intéressé quand un profil lui est
//  retiré. Mais DEUX gestes plus lourds encore restaient muets :
//   · DÉSACTIVER un compte — la personne ne perd pas UN profil, elle perd
//     TOUT, y compris le droit d'entrer ;
//   · SUPPRIMER un compte — même chose, et sans retour possible.
//  Mesuré en production le 13.08 (n°127) : le statut bascule, les boutons
//  s'inversent, et la personne l'apprend en butant sur l'écran de connexion.
//  Un droit retiré sans un mot, c'est une porte qu'on ferme dans le dos.
//
//  L'ADRESSE vient du module : `rechtEntzogenNotif` vise `konto:<id>` — UN
//  compte, personne d'autre (5e forme de `passtZuWho`, Q21). On garde donc
//  son enveloppe entière (adresse, `typ`, priorité `kritisch`, titre neutre
//  « Recht geändert ») et on ne réécrit QUE le texte : ici, contrairement au
//  changement de rôles, ce n'est pas un profil qui bouge — c'est l'accès
//  lui-même. Le texte doit dire CE QUI ARRIVE, pas « tes droits ont changé ».
//
//  ON NE SONNE QUE POUR CE QUI SE PERD : réactiver un compte ne sonne pas
//  (même règle qu'un droit AJOUTÉ dans `saveRollen`).
//
//  APRÈS l'écriture et APRÈS le Verlauf, jamais avant, et sans jamais
//  interrompre : une cloche perdue se rattrape, un enregistrement annulé par
//  une cloche, non — d'où le `.catch` qui n'arrête rien.
// ============================================================
/** Q21 — prévient la personne que son ACCÈS vient d'être retiré.
 *  `art` : "deaktiviert" (réversible) ou "geloescht" (définitif). */
function meldeZugangEntzug(kontoId,name,wer,art){
  const n=rechtEntzogenNotif({kontoId,name,wer});
  if(!n)return;
  n.text=(clean(name)?clean(name)+" — ":"")
    +(art==="geloescht"
      ?tt("Dein Zugang wurde gelöscht. Du kannst dich nicht mehr anmelden, alle Rechte sind entzogen.")
      :tt("Dein Zugang wurde deaktiviert. Du kannst dich nicht mehr anmelden und verlierst alle Rechte, bis er wieder aktiviert wird."))
    +(clean(wer)?" ("+tt("geändert von")+" "+clean(wer)+")":"");
  notificationsRepository.sende(n).catch(e=>console.warn("[zugang] notification",e));
}
// ================================================================
// MEIN KONTO (Disposition) — persönlicher Zugang + Passwort + Team-Rollen
// Ein Bereich wie das „Profil" beim Mitarbeiter. Jeder sieht seinen Zugang;
// Master/Chefin vergeben & ändern hier die Rollen des Dispositions-Teams.
// ================================================================
function KontoView({account,drole,data,toast,demoOn,dispoProfiles,setDispoProfiles,droleList,onProfilwahl}){
  const isAdmin=istAdmin(drole);
  const mehrProfile=(droleList||[]).length>1&&typeof onProfilwahl==="function";
  const sd=data?.stammdaten;
  const[pwOpen,setPwOpen]=useState(false);
  // Infos perso de l'accès connecté (nom, tél, anniversaire, photo) — partagées au sein de la Dispo
  const em=emLow(account?.email);
  const myProfile=(dispoProfiles||{})[em]||{};
  const[pName,setPName]=useState(myProfile.name||"");
  const[pTel,setPTel]=useState(myProfile.tel||"");
  const[pGeb,setPGeb]=useState(myProfile.geburtstag||"");
  const[bump,setBump]=useState(0);
  useEffect(()=>{const mp=(dispoProfiles||{})[em]||{};setPName(mp.name||"");setPTel(mp.tel||"");setPGeb(mp.geburtstag||"");
     },[em]);
  const saveInfo=()=>{if(!em){toast&&toast(tt("Kein Konto"),"warn");return;}
    setDispoProfiles&&setDispoProfiles({...(dispoProfiles||{}),[em]:{...(dispoProfiles||{})[em],email:account?.email,drole,name:pName.trim(),tel:pTel.trim(),geburtstag:pGeb}});
    toast&&toast(tt("Gespeichert"));};
  const upFoto=async(e)=>{const f=e.target.files?.[0];if(!f)return;
    try{const d=await compressImage(f,256,0.85);await sSet("foto:"+dpAvatarId(em),d);FOTO[dpAvatarId(em)]=d;setBump(b=>b+1);toast&&toast(tt("Profilfoto gespeichert"));}
    catch{toast&&toast(tt("Foto konnte nicht verarbeitet werden"),"err");}e.target.value="";};
  // 04.09.2026, règle (1) — A1-37. Le visage de quelqu'un partait d'un clic,
  // sans corbeille (le bon modèle existe : BaustellenPostfach delFoto).
  const delFoto=async()=>{
    if(!await frage({titel:tt("Profilfoto entfernen?"),text:pName||account?.email||"",
      details:tt("Das Bild wird endgültig gelöscht. Ein neues Foto kann jederzeit hochgeladen werden."),
      gefahr:true,okLabel:tt("Ja, entfernen")}))return;
    await sSet("foto:"+dpAvatarId(em),null);delete FOTO[dpAvatarId(em)];setBump(b=>b+1);toast&&toast(tt("Profilfoto entfernt"));};
  const[konten,setKonten]=useState(null);   // liste des comptes ; null = pas encore chargé
  // S32 — le TROISIÈME état, celui qui manquait : `[]` disait « il n'y en a
  // aucun » aussi bien après un 200 vide qu'après un 401. Ici vit le fait
  // « la liste n'a PAS pu être lue », avec sa phrase (lib/kontenFehler.js).
  const[kontenFehler,setKontenFehler]=useState("");
  const[busyK,setBusyK]=useState("");
  const[nrEmail,setNrEmail]=useState("");const[nrRole,setNrRole]=useState("einsatzleiter");
  const callAdmin=async(body)=>{
    if(demoOn)return demoAdmin(body,sd);
    const{data:d,error}=await supabase.functions.invoke("admin-accounts",{body});
    // S32 (04.09.2026, scenarios terrain) — LE STATUT ETAIT JETE ICI, exactement
    // comme au n°339. Le corps seul ne separe pas « je ne sais pas qui tu es »
    // (401) de « je sais, et non » (403) : lib/kontenFehler.js lit les deux, et
    // l'erreur levee porte desormais son `status` et le mot brut du serveur.
    if(error)throw await adminAntwortFehler(error);
    if(d&&d.error)throw new Error(d.error);return d;};
  // S32 — « échec ≠ absence » (même famille que les n°57 / n°165 / n°339).
  const loadKonten=async()=>{try{const d=await callAdmin({action:"list"});setKonten(d.profiles||[]);setKontenFehler("");}
    catch(e){setKonten([]);setKontenFehler((e&&e.message)||tt("Dieser Bereich konnte nicht geladen werden."));toast&&toast(e.message,"warn");}};
  useEffect(()=>{if(isAdmin)loadKonten(); },[]);
  const roleKonten=(konten||[]).filter(p=>p.role==="disposition");
  const mine=(p)=>!!(account?.email&&p.email&&p.email.toLowerCase()===account.email.toLowerCase());
  const inviteRole=async()=>{if(!nrEmail)return toast&&toast("E-Mail eingeben","warn");
    const ziel=nrEmail.trim();
    setBusyK("role");try{const result=await callAdmin({action:"invite",email:ziel,role:"disposition",drole:nrRole,redirectTo:location.origin});
      // n°169 — ACCORDER un accès est l'acte le plus lourd de toute l'app :
      // il crée un droit d'entrer, avec un rôle. Il ne laissait aucune trace.
      await logEreignis({domaene:"zugaenge",aktion:"zugang_eingeladen",
        akteur:verlaufAkteur()?.name||"",rolle:verlaufAkteur()?.rolle||"",
        vorher:"kein Zugang",nachher:nrRole,details:{email:ziel,rollen:nrRole}});
      toast&&toast(result?.delivery==="smtp_accepted"
        ? tt("Einladung an den E-Mail-Server übergeben. Bitte auch den Spam-Ordner prüfen.")
        : tt("Einladung gesendet"));
      setNrEmail("");await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  // ============================================================
  //  13.08 · DÉFAUT n°127 — LES ACTES SUR LES COMPTES NE LAISSAIENT AUCUNE
  //  TRACE.
  //
  //  S-139 : « un compte est désactivé → il ne peut plus rien, ET ON SAIT
  //  QUAND ». Joué en production sur un compte réel : le statut bascule bien
  //  (`✓ Aktiv` → `⛔ Deaktiviert`), mais le Verlauf n'en garde RIEN.
  //  Mesuré : zéro ligne pour ce compte.
  //
  //  Or couper l'accès de quelqu'un, supprimer son entrée, remettre son mot
  //  de passe à zéro sont les trois actes les plus lourds de l'application :
  //  ils décident qui entre. Un acte de sécurité sans trace, c'est une porte
  //  qu'on ferme sans dire qui tenait la clé.
  //
  //  Les trois passent désormais par le Verlauf, avec l'e-mail concerné et
  //  l'auteur. Le mot de passe, lui, n'y figure JAMAIS — on trace le geste,
  //  pas le secret.
  // ============================================================
  // TEST 3 (13.08) — DÉFAUT n°128 : cet appel passait `verlaufAkteur()`, l'OBJET
  // {name, rolle}, là où `logEreignis` attend un NOM. Deux entrées sur 139 en
  // portaient un — et elles suffisaient à casser l'écran Verlauf tout entier :
  // « Minified React error #31 — object with keys {name, rolle} ». La trace
  // universelle, rendue illisible par la trace elle-même.
  //
  // `vorher` portait aussi l'e-mail, alors que cette colonne dit l'ANCIEN ÉTAT.
  // L'e-mail vit dans `details`, où il était déjà.
  //
  // (Le commentaire est ICI et non dans le corps : le banc n°127 lit ce corps
  // par le texte, et une glose au milieu le tronquait.)
  const toggleActive=async(p)=>{setBusyK(p.id);
    const an=p.aktiv===false;
    try{await callAdmin({action:"setActive",userId:p.id,aktiv:an});
      await logEreignis({domaene:"zugaenge",aktion:an?"zugang_aktiviert":"zugang_deaktiviert",
        akteur:verlaufAkteur()?.name||"",rolle:verlaufAkteur()?.rolle||"",
        ref:{userId:p.id},vorher:an?"inaktiv":"aktiv",nachher:an?"aktiv":"inaktiv",
        details:{email:p.email||"",rollen:(p.droles||[]).join(", ")||p.drole||""}});
      toast&&toast(an?tt("Zugang aktiviert ✓"):tt("Zugang deaktiviert — im Verlauf dokumentiert"));
      if(!an)meldeZugangEntzug(p.id,p.name||p.email||"",verlaufAkteur()?.name||"","deaktiviert");
      await loadKonten();}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const deleteAcc=async(p)=>{if(!p||!p.id||mine(p))return;
    if(!await frage({titel:tt("Diesen Zugang endgültig löschen?"),text:p&&p.email,
      details:tt("Die Person kann sich danach nicht mehr anmelden."),wort:tt("LÖSCHEN")}))return;
    setBusyK(p.id);try{await callAdmin({action:"delete",userId:p.id});
      await logEreignis({domaene:"zugaenge",aktion:"zugang_geloescht",akteur:verlaufAkteur(),
        ref:{userId:p.id},vorher:p.email||"",details:{email:p.email||""}});
      toast&&toast(tt("Zugang gelöscht"));
      meldeZugangEntzug(p.id,p.name||p.email||"",verlaufAkteur()?.name||"","geloescht");
      await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const resetPw=async(acc)=>{if(!acc||!acc.id){toast&&toast("Noch kein Konto — zuerst einladen.","warn");return;}
    // 04.09.2026, règle (1) — A1-39. Le geste coupe IMMÉDIATEMENT l'accès de
    // quelqu'un : son ancien mot de passe ne vaut plus rien à la seconde même.
    // Il ne peut pas partir d'un doigt qui glisse.
    if(!await frage({titel:tt("Passwort zurücksetzen?"),text:acc.email||"",
      details:tt("Das bisherige Passwort gilt sofort nicht mehr. Die Person muss das neue Passwort erhalten."),
      gefahr:true,okLabel:tt("Ja, zurücksetzen")}))return;
    const temp="J"+Math.random().toString(36).slice(2,8)+Math.floor(10+Math.random()*89);
    setBusyK(acc.email);
    try{await callAdmin({action:"resetPassword",userId:acc.id,newPassword:temp});
      // On trace le GESTE, jamais le secret : le mot de passe temporaire
      // n'entre pas au Verlauf.
      await logEreignis({domaene:"zugaenge",aktion:"passwort_zurueckgesetzt",
        akteur:verlaufAkteur(),ref:{userId:acc.id},details:{email:acc.email||""}});
      // Le mot de passe est DÉJÀ posé sur le serveur quand cette ligne
      // s'exécute. L'`alert()` qui l'affichait se refermait d'un doigt, et
      // rien ne permettait de le retrouver : la personne restait dehors
      // jusqu'à une nouvelle remise à zéro. La boîte le montre en lecture
      // seule, copiable, et ne se ferme ni par Échap ni par un clic à côté.
      await frage({titel:tt("Neues Passwort"),gefahr:false,text:acc.email,
        geheimnis:{label:"Neues Passwort — jetzt notieren oder kopieren",wert:temp},
        details:tt("Bitte der Person mitteilen. Sie kann es danach unter „Mein Konto → Passwort ändern“ selbst ändern.")});}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const openPw=()=>setPwOpen(true);
  // Multi-profils (Wortlaut 18.07) : un compte peut porter PLUSIEURS rôles.
  // On n'invite pas 2× le même e-mail (Auth refuse) → on édite ses droles ici.
  const ALLE_DROLES=["master",...DROLE_ORDER];
  const[rollenEdit,setRollenEdit]=useState(null);
  const[rollenSel,setRollenSel]=useState([]);
  const openRollen=(p)=>{setRollenEdit(p);setRollenSel(droleListe(p));};
  const toggleRolle=(d)=>setRollenSel(s=>s.includes(d)?s.filter(x=>x!==d):[...s,d]);
  const saveRollen=async()=>{if(!rollenEdit)return;
    if(!rollenSel.length)return toast&&toast(tt("Mindestens eine Rolle wählen"),"warn");
    // Garde-fou : on ne se retire pas à soi-même l'accès admin (sinon lock-out).
    if(mine(rollenEdit)&&!rollenSel.some(r=>r==="master"||r==="chefin"))
      return toast&&toast(tt("Du musst Administrator oder Geschäftsführung behalten, sonst verlierst du den Zugang."),"warn");
    setBusyK(rollenEdit.id);
    // 03.09.2026 (Q21) — LE MÊME « AVANT », EN LISTE, ET AVANT TOUT LE RESTE.
    // `alt` (ligne suivante) sert la trace n°169 et ne bouge pas d'un mot — le
    // banc n169 ⑥ découpe le handler à partir du DERNIER `const ` qui précède
    // l'appel admin des rôles, donc rien ne peut s'intercaler entre lui et cet
    // appel. `altListe` sert la cloche Q21 : c'est elle qui dit quels droits
    // ont été RETIRÉS (vorher moins nachher). Capturée ici, avant l'écriture —
    // après, `rollenSel` est le seul état que l'écran porte encore.
    const altListe=droleListe(rollenEdit);
    const ziel=rollenEdit, alt=droleListe(rollenEdit).join(", ");
    try{await callAdmin({action:"setDroles",userId:ziel.id,droles:rollenSel});
      // n°169 — changer les rôles de quelqu'un change ce qu'il peut VOIR et
      // ÉCRIRE dans toute l'app. L'ancien et le nouvel état, tous les deux.
      await logEreignis({domaene:"zugaenge",aktion:"rollen_geaendert",
        akteur:verlaufAkteur()?.name||"",rolle:verlaufAkteur()?.rolle||"",
        ref:{userId:ziel.id},vorher:alt,nachher:rollenSel.join(", "),
        details:{email:ziel.email||""}});
      // ============================================================
      //  03.09.2026 — WILFRID TRANCHE (Q21) : L'INTÉRESSÉ APPREND SON RETRAIT
      //  DE SA CLOCHE, IL NE LE DÉCOUVRE PLUS AU HASARD D'UN ÉCRAN DISPARU.
      //  (banc R06/A12, preuve ③ — elle se retourne en it() avec cette ligne.)
      //
      //  L'ADRESSE. `rechtEntzogenNotif` vise `konto:<id>` — la cinquième
      //  forme de `passtZuWho` (Q21, notifications/logic.js), UN compte et
      //  personne d'autre. `dispo:<drole>` aurait prévenu TOUS les porteurs du
      //  profil plus l'Administrator : l'inverse exact de ce qu'on veut dire.
      //
      //  UNE CLOCHE PAR DROIT RETIRÉ. Un droit AJOUTÉ ne sonne pas : la
      //  question posée est « qu'est-ce que je perds ». Deux retraits d'un même
      //  geste font deux faits (pas d'`id` déterministe côté payload), donc le
      //  second n'efface pas le premier.
      //
      //  LE DOMAINE D'ÉCRITURE N'EST NOMMÉ QUE S'IL EST VRAIMENT PERDU : un
      //  profil RESTANT peut encore l'ouvrir (`rollenSel`), et annoncer une
      //  perte qui n'a pas eu lieu serait un mensonge de plus. La surcharge
      //  maison (`stammdaten.schreibrechte`) est consultée, sinon le calcul
      //  parlerait d'une matrice que la maison n'applique pas.
      //
      //  APRÈS L'ÉCRITURE ET APRÈS LE VERLAUF, jamais avant : les rôles sont
      //  déjà en base et la trace n158 déjà posée. Une cloche perdue se
      //  rattrape ; un enregistrement annulé par une cloche, non — d'où le
      //  `.catch` qui n'interrompt rien.
      // ============================================================
      const entzogen=altListe.filter(d=>!rollenSel.includes(d));
      if(entzogen.length){
        const srMatrix=(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null;
        const werAendert=verlaufAkteur()?.name||"";
        entzogen.forEach(d=>{
          const verloren=Object.keys(SCHREIB_BEREICHE).filter(b=>
            darfSchreiben(b,d,srMatrix)&&!rollenSel.some(r=>darfSchreiben(b,r,srMatrix)));
          const n=rechtEntzogenNotif({kontoId:ziel.id,name:ziel.name||ziel.email||"",
            drole:DROLE_LABEL[d]||d,
            bereich:verloren.map(b=>(SCHREIB_BEREICHE[b]&&SCHREIB_BEREICHE[b].label)||b).join(", "),
            wer:werAendert});
          if(n)notificationsRepository.sende(n).catch(e=>console.warn("[rollen] notification",e));});
      }
      toast&&toast(tt("Rollen gespeichert"));setRollenEdit(null);await loadKonten();}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};

  return(<div>
    {/* 03.09.2026 — WILFRID TRANCHE (renvoi (a) · Q06/Q41) : LE COMPTE SANS
        PROFIL CONNU LE LIT ICI. `startAnsicht(KEIN_PROFIL)` l'amène sur
        « Mein Konto » — le seul écran qui ne montre les affaires de
        personne — et `ansichtenVon(KEIN_PROFIL)` lui rend 0 vue. Sans cette
        ligne il arrivait sur un menu vide, sans un mot : le silence exact
        que le repli « master » cachait auparavant derrière 60 vues. */}
    {drole===KEIN_PROFIL&&<div className="warnrow" style={{borderLeftColor:C.amber,marginBottom:12}} role="alert">
      🔑 {tt(KEIN_PROFIL_TEXT)}</div>}
    <Sec n={DROLE_IC[drole]||"🔑"} t={tt("Mein Zugang")}
      sub="Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.">
      <div style={{display:"flex",gap:18,flexWrap:"wrap",alignItems:"flex-start"}}>
        <div style={{textAlign:"center"}} key={bump}>
          <Avatar id={dpAvatarId(em)} name={pName||DROLE_LABEL[drole]||"?"} size={84}/>
          <div className="rowbtns" style={{justifyContent:"center",marginTop:8}}>
            <label className="btn-ghost filebtn sm">{I.camera}<span>{tt("Foto")}</span>
              <input type="file" accept="image/*" style={{display:"none"}} onChange={upFoto}/></label></div>
          {FOTO[dpAvatarId(em)]&&<button className="linkbtn" style={{color:C.red}} onClick={delFoto}>🗑 {tt("entfernen")}</button>}
        </div>
        <div style={{flex:"1 1 260px",display:"flex",flexDirection:"column",gap:10,minWidth:220}}>
          <label className="lbl" style={{margin:0}}>{tt("Name")}<input className="inp" value={pName} onChange={e=>setPName(e.target.value)} placeholder={tt("Vor- und Nachname")}/></label>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <label className="lbl" style={{flex:"1 1 130px",margin:0}}>{tt("Telefon")}<input className="inp" value={pTel} onChange={e=>setPTel(e.target.value)} placeholder="+49 …"/></label>
            <label className="lbl" style={{flex:"1 1 130px",margin:0}}>{tt("Geburtstag")}<DatumFeld className="inp" value={pGeb} onChange={e=>setPGeb(e.target.value)}/></label>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
            <span className="role-chip" style={{margin:0}}>{DROLE_IC[drole]||"🔑"} {tt(DROLE_LABEL[drole]||"Master")}</span>
            <span style={{color:C.slate,fontSize:"var(--fs-md)",wordBreak:"break-all"}}>{account?.email||(demoOn?tt("demo@josan.app"):"—")}</span>
          </div>
          <div className="rowbtns" style={{marginTop:2}}>
            <button className="btn-prim" style={{width:"auto"}} onClick={saveInfo}>{tt("Speichern")}</button>
            <button className="btn-ghost" style={{width:"auto"}} onClick={openPw}>🔑 {tt("Passwort ändern")}</button>
            {mehrProfile&&<button className="btn-ghost" style={{width:"auto"}} onClick={onProfilwahl}>🔀 {tt("Profil wechseln")}</button>}</div>
          {mehrProfile&&<div className="hint" style={{marginTop:2}}>{tt("Dein Konto hat mehrere Profile")}: {droleList.map(d=>tt(DROLE_LABEL[d]||d)).join(" · ")}.</div>}
        </div>
      </div>
    </Sec>

    {isAdmin&&<Sec n="🔐" t="TEAM & ROLLEN"
      sub="Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.">
      <div className="rowbtns" style={{alignItems:"flex-end",flexWrap:"wrap",gap:10}}>
        <label className="lbl" style={{flex:"1 1 200px",margin:0}}>E-Mail<input className="inp" type="email" value={nrEmail} placeholder="name@…" onChange={e=>setNrEmail(e.target.value)}/></label>
        <label className="lbl" style={{flex:"0 1 210px",margin:0}}>{tt("Rolle")}<select className="inp" value={nrRole} onChange={e=>setNrRole(e.target.value)}>
          {["master",...DROLE_ORDER].map(k=><option key={k} value={k}>{tt(DROLE_LABEL[k])}</option>)}</select></label>
        <button className="btn-prim" style={{width:"auto"}} disabled={busyK==="role"} onClick={inviteRole}>{busyK==="role"?"…":tt("Einladen")}</button>
      </div>
      <div className="hint" style={{marginTop:6}}>{tt("Mehrere Profile für eine Person? Nicht dieselbe E-Mail erneut einladen (ein Konto pro E-Mail) — sondern unten beim Konto über „✎ Rollen“ mehrere Rollen zuweisen.")}</div>
      {rollenEdit&&<div className="kf-item blau" style={{margin:"10px 0"}}>
        <div className="kf-item-h"><b className="kf-item-t">🎭 {tt("Rollen / Profile")} — {rollenEdit.email}</b></div>
        <div className="hint">{tt("Wähle alle Profile dieses Kontos. Das erste ist die Standardrolle; bei mehreren erscheint nach dem Login eine Profil-Auswahl.")}</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,margin:"10px 0"}}>
          {ALLE_DROLES.map(d=>(<label key={d} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"7px 11px",minHeight:40,boxSizing:"border-box",
            border:"1.5px solid "+(rollenSel.includes(d)?C.prim:C.line),borderRadius:11,cursor:"pointer",
            background:rollenSel.includes(d)?C.primPale:"transparent",fontSize:"var(--fs-md)",fontWeight:700}}>
            <input type="checkbox" checked={rollenSel.includes(d)} onChange={()=>toggleRolle(d)}/>
            <span>{DROLE_IC[d]||"•"} {tt(DROLE_LABEL[d]||d)}</span></label>))}
        </div>
        <div className="kf-lt-akt">
          <button className="btn-prim fp-einst-btn" disabled={busyK===rollenEdit.id} onClick={saveRollen}>{tt("Speichern")}</button>
          <button className="btn-ghost sm" onClick={()=>setRollenEdit(null)}>{tt("Abbrechen")}</button>
        </div>
      </div>}
      {konten===null?<div className="hint" style={{marginTop:10}}>{tt("Lädt …")}</div>:
        <div className="table-scroll" style={{marginTop:12}}><table className="tbl">
          <thead><tr><th>E-Mail</th><th>{tt("Rolle")}</th><th>{tt("Status")}</th><th/></tr></thead>
          <tbody>{roleKonten.length?roleKonten.map(p=>(<tr key={p.id}>
            <td>{p.email}{mine(p)&&<span className="hint" style={{marginLeft:6}}>({tt("du")})</span>}</td>
            <td><div style={{display:"flex",flexWrap:"wrap",gap:4,alignItems:"center"}}>
              {droleListe(p).map(d=><span key={d} className="wchip" title={tt(DROLE_LABEL[d]||d)}>{DROLE_IC[d]||"•"} {tt(DROLE_LABEL[d]||d)}</span>)}
              <button className="linkbtn" disabled={busyK===p.id} onClick={()=>openRollen(p)}>✎ {tt("Rollen")}</button>
            </div></td>
            <td>{p.aktiv===false?tt("⛔ Deaktiviert"):p.confirmed?tt("✓ Aktiv"):tt("⏳ Eingeladen")}</td>
            <td style={{whiteSpace:"nowrap"}}>
              <button className="linkbtn" disabled={busyK===p.email} onClick={()=>resetPw(p)}>Reset</button>
              {!mine(p)&&<button className="linkbtn" disabled={busyK===p.id} onClick={()=>toggleActive(p)} style={{marginLeft:10}}>{p.aktiv===false?tt("Aktivieren"):tt("Deaktivieren")}</button>}
              {!mine(p)&&<button className="linkbtn del" style={{color:C.red,marginLeft:10}} disabled={busyK===p.id} onClick={()=>deleteAcc(p)}>{tt("Löschen")}</button>}
            </td></tr>)):
            /* S32 — LA PHRASE QUI MENTAIT. Après un refus de la porte des
               comptes (401 mesuré à l'écran le 04.09), la liste était vidée et
               cette ligne AFFIRMAIT qu'aucun accès Disposition n'existe. Une
               liste non lue n'est pas une liste vide. */
            <tr><td colSpan={4} className="hint">{kontenFehler||tt("Noch keine Rollen-Zugänge.")}</td></tr>}</tbody></table></div>}
      {/* 03.09.2026 — WILFRID TRANCHE (Q20). L'ANCIENNE PHRASE disait
          « … sieht die neue Rolle beim nächsten Öffnen der App. » : elle
          était EXACTE tant que `routedRef` figeait `session.drole` pour la
          vie de l'onglet (banc R06/A12, preuve ①). Elle ne l'est plus. La
          relecture des droits est posée (App, effet Q20) et `go()` la
          consulte avant chaque changement d'écran : le retrait prend effet
          au prochain écran, pas à la prochaine ouverture. La phrase suit le
          fait — sinon l'app promettrait de nouveau l'inverse de ce qu'elle
          fait, dans l'autre sens. */}
      <div className="hint" style={{marginTop:8}}>{tt("Die Rolle wird sofort gespeichert. Wer die App gerade offen hat, sieht die Änderung beim nächsten Wechsel des Bildschirms.")}</div>
    </Sec>}

    {pwOpen&&<PasswordModal onClose={()=>setPwOpen(false)} toast={toast} demo={demoOn}/>}
  </div>);
}
// ================================================================
// SHOWROOM (Disposition) — EINE Verfassen-Box mit Empfängerauswahl:
// ans ganze Team (öffentlich) ODER privat an Personen und/oder Funktionen (+CC).
// Darunter: öffentlicher Team-Feed (angepinnt + Antworten) und privater Posteingang.
// ================================================================
function ShowroomView({account,drole,toast,dispoProfiles,dispoMsgs,setDispoMsgs,showroom,setShowroom}){
  const isAdmin=istAdmin(drole);
  const me=emLow(account?.email);
  const meName=dispoName(account?.email,dispoProfiles,null);
  const roster=Object.values(dispoProfiles||{}).filter(p=>p&&p.email&&emLow(p.email)!==me);
  const roles=[...new Set(roster.map(p=>p.drole).filter(Boolean))];   // im Team vorhandene Funktionen
  const nameOf=(e)=>dispoName(e,dispoProfiles,null);
  const emailsOfRole=(r)=>roster.filter(p=>p.drole===r).map(p=>emLow(p.email));
  const[view,setView]=useState("feed");                 // feed (öffentlich) | privat
  const unreadDM=(dispoMsgs||[]).filter(m=>emLow(m.from)!==me&&[...(m.to||[]),...(m.cc||[])].map(emLow).includes(me)&&!(m.readBy||[]).map(emLow).includes(me)).length;

  // -------- Verfassen : Empfänger = ganzes Team ODER Personen/Funktionen (privat) --------
  const[team,setTeam]=useState(true);
  const[toPeople,setToPeople]=useState([]);const[toRoles,setToRoles]=useState([]);const[cc,setCc]=useState([]);
  const[txt,setTxt]=useState("");
  const tog=(setter,list,v)=>setter(list.includes(v)?list.filter(x=>x!==v):[...list,v]);
  const resolveTo=()=>{const s=new Set(toPeople);toRoles.forEach(r=>emailsOfRole(r).forEach(e=>s.add(e)));return [...s];};
  const send=()=>{const t=txt.trim();if(!t)return toast&&toast(tt("Nachricht eingeben"),"warn");
    if(!me)return toast&&toast(tt("Kein Konto"),"warn");
    if(team){setShowroom([...(showroom||[]),{id:uid(),from:account.email,fromName:meName,drole,text:t,ts:new Date().toISOString(),pinned:false,replies:[]}]);
      setTxt("");toast&&toast(tt("An das Team gesendet"));setView("feed");return;}
    const tos=resolveTo();if(!tos.length)return toast&&toast(tt("Empfänger wählen"),"warn");
    setDispoMsgs([...(dispoMsgs||[]),{id:uid(),from:account.email,fromName:meName,to:tos,cc:cc.filter(e=>!tos.includes(e)),text:t,ts:new Date().toISOString(),readBy:[me]}]);
    setTxt("");setToPeople([]);setToRoles([]);setCc([]);toast&&toast(tt("Private Nachricht gesendet"));setView("privat");};
  const recipientCount=team?0:resolveTo().length;

  // -------- Feed (öffentlich) : anpinnen + antworten --------
  const[replyOpen,setReplyOpen]=useState(null);const[replyTxt,setReplyTxt]=useState("");
  const addReply=(pid)=>{const t=replyTxt.trim();if(!t)return;
    setShowroom((showroom||[]).map(p=>p.id===pid?{...p,replies:[...(p.replies||[]),{id:uid(),from:account.email,fromName:meName,text:t,ts:new Date().toISOString()}]}:p));setReplyTxt("");setReplyOpen(null);};
  const togglePin=(pid)=>setShowroom((showroom||[]).map(p=>p.id===pid?{...p,pinned:!p.pinned}:p));
  const delPost=async(pid)=>{const p0=(showroom||[]).find(p=>p.id===pid);
    if(await frage({titel:tt("Beitrag wirklich löschen?"),text:String((p0&&p0.text)||"").slice(0,140)||undefined}))setShowroom((showroom||[]).filter(p=>p.id!==pid));};
  const canManage=(p)=>isAdmin||emLow(p.from)===me;
  const clearFeed=async()=>{const weg=(showroom||[]).filter(p=>!p.pinned).length;
    if(await frage({titel:tt("Team-Feed leeren?"),text:`${weg} ${tt("Beitrag/Beiträge werden gelöscht.")}`,
      details:tt("Angepinnte Mitteilungen bleiben erhalten."),wort:tt("LÖSCHEN")}))
      setShowroom((showroom||[]).filter(p=>p.pinned));};
  const feed=[...(showroom||[])].sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
  const pinned=feed.filter(p=>p.pinned);
  const hasUnpinned=feed.some(p=>!p.pinned);
  const PostCard=(p)=>(<div key={p.id} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"12px 0",borderTop:`1px solid ${C.line}`}}>
    <Avatar id={dpAvatarId(p.from)} name={p.fromName} size={36}/>
    <div style={{flex:1,minWidth:0}}>
      <div style={{display:"flex",alignItems:"baseline",gap:8,flexWrap:"wrap"}}>
        <b style={{fontSize:"var(--fs-md)"}}>{p.fromName||p.from}</b>
        {p.drole&&<span style={{fontSize:"var(--fs-xxs)",color:C.slate}}>{DROLE_IC[p.drole]||""} {tt(DROLE_LABEL[p.drole]||"")}</span>}
        <span style={{fontSize:"var(--fs-xs)",color:C.slate,marginLeft:"auto"}}>{tsLabel(p.ts)}{p.pinned?" · 📌":""}</span></div>
      <div style={{whiteSpace:"pre-wrap",fontSize:"var(--fs-lg)",lineHeight:1.5,marginTop:3}}>{p.text}</div>
      <div className="msg-editbar" style={{marginTop:6}}>
        <button className="linkbtn" onClick={()=>{setReplyOpen(replyOpen===p.id?null:p.id);setReplyTxt("");}}>{tt("Antworten")}</button>
        {canManage(p)&&<button className="linkbtn" onClick={()=>togglePin(p.id)}>{p.pinned?tt("Lösen"):tt("Anpinnen")}</button>}
        {canManage(p)&&<button className="linkbtn del" style={{color:C.red}} onClick={()=>delPost(p.id)}>{tt("Löschen")}</button>}</div>
      {(p.replies||[]).length>0&&<div style={{marginTop:8,paddingLeft:12,borderLeft:"2px solid rgba(120,132,150,.25)",display:"flex",flexDirection:"column",gap:8}}>
        {p.replies.map(r=>(<div key={r.id} style={{display:"flex",gap:8,alignItems:"flex-start"}}>
          <Avatar id={dpAvatarId(r.from)} name={r.fromName} size={26}/>
          <div style={{flex:1,minWidth:0}}><div style={{display:"flex",gap:6,alignItems:"baseline",flexWrap:"wrap"}}><b style={{fontSize:"var(--fs-sm)"}}>{r.fromName||r.from}</b><span style={{fontSize:"var(--fs-xxs)",color:C.slate}}>{tsLabel(r.ts)}</span></div>
            <div style={{whiteSpace:"pre-wrap",fontSize:"var(--fs-md)",lineHeight:1.45}}>{r.text}</div></div></div>))}</div>}
      {replyOpen===p.id&&<div className="chat-send-row" style={{marginTop:8}}>
        <input className="inp" placeholder={tt("Antwort schreiben …")} value={replyTxt} onChange={e=>setReplyTxt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addReply(p.id)}/>
        <button className="btn-prim sendbtn" style={{width:"auto"}} onClick={()=>addReply(p.id)}>{tt("Senden")}</button></div>}
    </div></div>);

  // -------- Privat : Posteingang + als gelesen markieren --------
  const inbox=(dispoMsgs||[]).filter(m=>{const all=[emLow(m.from),...(m.to||[]).map(emLow),...(m.cc||[]).map(emLow)];return all.includes(me);}).sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
  useEffect(()=>{if(view!=="privat")return;
    const upd=(dispoMsgs||[]).map(m=>{const rcpt=[...(m.to||[]),...(m.cc||[])].map(emLow);
      return(emLow(m.from)!==me&&rcpt.includes(me)&&!(m.readBy||[]).map(emLow).includes(me))?{...m,readBy:[...(m.readBy||[]),me]}:m;});
    if(upd.some((m,i)=>m!==(dispoMsgs||[])[i]))setDispoMsgs(upd);
   },[view]);

  const ChipPerson=(p,list,setter)=>{const e=emLow(p.email);const dis=setter===setCc&&toPeople.includes(e);
    return(<button key={e} disabled={dis} className={"chip-pick"+(list.includes(e)?" on":"")} onClick={()=>tog(setter,list,e)}>
      <Avatar id={dpAvatarId(e)} name={nameOf(p.email)} size={20}/> {nameOf(p.email)}</button>);};

  return(<div>
    <Sec n="✍️" t="NEUE NACHRICHT" sub="Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.">
      <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
        <button className={"chip-pick"+(team?" on":"")} onClick={()=>setTeam(true)}>🌐 {tt("Ganzes Team")}</button>
        <button className={"chip-pick"+(!team?" on":"")} onClick={()=>setTeam(false)}>🔒 {tt("Privat auswählen")}</button>
      </div>
      {!team&&(roster.length===0
        ?<div className="hint" style={{marginBottom:10}}>{tt("Noch keine weiteren Dispositions-Zugänge angemeldet. Sobald sich Kolleginnen/Kollegen einmal anmelden, erscheinen sie hier.")}</div>
        :<div style={{marginBottom:10}}>
          <div className="lbl" style={{marginBottom:4}}>{tt("An")} — {tt("Personen")}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:10}}>{roster.map(p=>ChipPerson(p,toPeople,setToPeople))}</div>
          {roles.length>0&&<><div className="lbl" style={{marginBottom:4}}>{tt("An")} — {tt("Funktionen")}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:10}}>
            {roles.map(r=><button key={r} className={"chip-pick"+(toRoles.includes(r)?" on":"")} onClick={()=>tog(setToRoles,toRoles,r)}>{DROLE_IC[r]||"•"} {tt(DROLE_LABEL[r]||r)}</button>)}</div></>}
          <div className="lbl" style={{marginBottom:4}}>{tt("Kopie (CC)")}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{roster.map(p=>ChipPerson(p,cc,setCc))}</div>
        </div>)}
      <textarea className="inp chat-ta" placeholder={team?tt("Nachricht an das ganze Team …"):tt("Private Nachricht …")} value={txt} onChange={e=>setTxt(e.target.value)}/>
      <div className="rowbtns" style={{marginTop:8,alignItems:"center"}}>
        <button className="btn-prim" style={{width:"auto"}} onClick={send}>{team?"📢 "+tt("An das Team senden"):"🔒 "+tt("Privat senden")}</button>
        {!team&&recipientCount>0&&<span className="hint" style={{margin:0}}>{recipientCount} {tt("Empfänger")}</span>}</div>
    </Sec>

    <div className="seg2" style={{margin:"4px 0 14px"}}>
      <button className={view==="feed"?"on":""} onClick={()=>setView("feed")}>💬 {tt("Team-Feed")}</button>
      <button className={view==="privat"?"on":""} onClick={()=>setView("privat")}>📥 {tt("Privat")}{unreadDM>0?" ("+unreadDM+")":""}</button></div>

    {view==="feed"?<>
      {pinned.length>0&&<Sec n="📌" t={tt("Angepinnte Mitteilungen")}>{pinned.map(PostCard)}</Sec>}
      <Sec n="💬" t="TEAM-FEED" sub="Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles."
        actions={isAdmin&&hasUnpinned?<button className="linkbtn" style={{color:C.red}} onClick={clearFeed}>🗑 {tt("Feed leeren")}</button>:null}>
        {feed.length?<div className="feed-scroll">{feed.map(PostCard)}</div>:<Empty>{tt("Noch keine Beiträge — schreib den ersten!")}</Empty>}
      </Sec>
    </>:
      <Sec n="📥" t="PRIVATE NACHRICHTEN" sub="Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.">
        {inbox.length?<div className="feed-scroll">{inbox.map(m=>{const mine=emLow(m.from)===me;const unread=!mine&&!(m.readBy||[]).map(emLow).includes(me);
          return(<div key={m.id} style={{padding:"11px 0",borderTop:`1px solid ${C.line}`}}>
            <div style={{display:"flex",gap:9,alignItems:"flex-start"}}>
              <Avatar id={dpAvatarId(m.from)} name={m.fromName} size={32}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",gap:8,alignItems:"baseline",flexWrap:"wrap"}}>
                  <b style={{fontSize:"var(--fs-md)"}}>{mine?tt("Du"):(m.fromName||m.from)}</b>
                  <span style={{fontSize:"var(--fs-xs)",color:C.slate,marginLeft:"auto"}}>{tsLabel(m.ts)}</span>
                  {unread&&<span className="tab-badge" style={{position:"static"}}>{tt("neu")}</span>}</div>
                <div style={{fontSize:"var(--fs-xs)",color:C.slate,marginTop:1}}>{tt("An")}: {(m.to||[]).map(nameOf).join(", ")}{(m.cc||[]).length?" · CC: "+(m.cc||[]).map(nameOf).join(", "):""}</div>
                <div style={{whiteSpace:"pre-wrap",fontSize:"var(--fs-lg)",lineHeight:1.5,marginTop:3}}>{m.text}</div></div></div>
          </div>);})}</div>:<Empty>{tt("Noch keine privaten Nachrichten.")}</Empty>}
      </Sec>}
  </div>);
}
function Stammdaten({data,setStammdaten,onExport,onImport,drole,hinweise,toast,qualis,setQualis,clearWeeks,importSharePoint,demoOn,setDemoMode}){
  const sd=data.stammdaten;
  // Seuls Administrator, GF et Teamleiter changent les règles d'exploitation
  // (Wortlaut) : une bascule ici bloque ou débloque toute la planification.
  const darfRegelnAendern=DARF_RECHTE_AENDERN.includes(drole);
  // S35 (04.09.2026) — LA SPERRREGEL A SON PROPRE DROIT, LU À LA PORTE.
  // Il ajoute la Verwaltung au cercle (c'est son métier, et le scénario
  // l'envoie basculer le régime) sans toucher au droit de régler la matrice.
  const darfDokRegel=darfDokumentRegel(drole);
  // La bascule est une DÉCISION : elle peut rendre tout un effectif non
  // planifiable en un clic. Question d'abord, porte ensuite — la porte garde
  // le droit, prévient les nouveaux bloqués et écrit au Verlauf.
  const dokRegelWechseln=async(r)=>{
    if(dokumentRegel(sd)===r)return;
    if(!await frage({titel:tt("Sperrregel für die Planung ändern?"),gefahr:r==="auch_fehlend",
      text:tt(dokumentRegelLabel(r)),
      details:r==="auch_fehlend"
        ?tt("Streng: ohne hinterlegten Nachweis keine Planung. Sperrt sofort alle Mitarbeiter mit unvollständiger Akte.")
        :tt("Standard: eine unvollständige Akte hält den Betrieb nicht an; nur ein abgelaufener Nachweis sperrt."),
      okLabel:tt("Regel ändern")}))return;
    try{
      const res=await dokumentRegelSetzen(r,{drole,stammdaten:sd,
        schreiben:async(sdNeu)=>{setStammdaten(sdNeu);return true;}});
      if(res.neuGesperrt.length)
        toast(`${res.neuGesperrt.length} ${tt("Mitarbeiter neu gesperrt")}`,"warn");
    }catch(e){toast(tt(e&&e.message)||tt("Nicht möglich"),"err");}
  };
  // ------------------------------------------------------------
  //  03.09.2026, agents (banc rollen-schreibrechte-ohne-schirm, A4 · ①③) —
  //  LA CLAUSE DU WORTLAUT N'AVAIT PAS DE MÉCANISME.
  //  Mesuré à la source : `SCHREIB_BEREICHE` (treize domaines étiquetés) n'était
  //  rendue par aucun écran, `schreibRechteFehler` n'était appelée nulle part, et
  //  `stammdaten.schreibrechte` n'était JAMAIS écrite — App.jsx et
  //  FuhrparkBereich.jsx ne faisaient que la lire. La règle « peut être changée
  //  par l'administrateur, le geschäftsführer ou le chef d'équipe » était lisible
  //  dans le code, exécutable par la fonction, et inatteignable par la personne à
  //  qui elle est adressée. Voici sa porte, sous la même garde
  //  (`darfRegelnAendern`) que les autres règles d'exploitation.
  //  Le validateur parle AVANT d'enregistrer : rien n'entre dans les Stammdaten
  //  sans être passé par `schreibRechteFehler` — décocher la dernière rôle d'un
  //  domaine est refusé et DIT, au lieu de retomber en silence sur le standard.
  // ------------------------------------------------------------
  const schreibRechte=(sd&&sd.schreibrechte)||null;
  // 05.09.2026 · S19 — LA LIGNE DE VERLAUF NE DISAIT QUE LA CLE TECHNIQUE.
  // `ref:bereich` (la chaine « lohn_abzuege ») : `bezugText` ne deplie
  // `details` que lorsque `ref` porte un IDENTIFIANT NU (n°136), donc le
  // libelle « Lohnabzüge » range juste a cote n'atteignait jamais l'ecran.
  // Qui relit le journal cherchait « Lohnabzüge » et ne trouvait rien.
  // `ref` devient l'objet que `refText` ecrit en toutes lettres : la cle ET
  // le libelle traduit, sur la meme ligne. Rien d'autre ne bouge — ni le
  // domaine `stammdaten`, ni le code `schreibrechte_geaendert` : le journal
  // est append-only, les lignes deja ecrites gardent leur forme.
  const rechteSpur=(bereich,vorher,nachher)=>{
    if(vorher===nachher)return;                       // le journal ne dit pas le rien
    logEreignis({domaene:"stammdaten",aktion:"schreibrechte_geaendert",
      ref:{bereich,feld:tt((SCHREIB_BEREICHE[bereich]||{}).label||bereich)},
      vorher,nachher,details:{bereich,label:(SCHREIB_BEREICHE[bereich]||{}).label||bereich}})
      .catch(()=>{});                                 // le journal ne bloque jamais une saisie
    // ============================================================
    //  04.09.2026 — S83 · « RECHT GEÄNDERT » SONNE ENFIN CHEZ CEUX QUI
    //  RÉPONDENT DE LA MAISON.
    //
    //  MESURÉ (ronde 6) : cette porte écrivait sa ligne de Verlauf et
    //  n'appelait AUCUN `melde`. Trois rôles peuvent changer la matrice
    //  (`DARF_RECHTE_AENDERN` : master, chefin, teamleiter) — le Teamleiter
    //  pouvait donc retirer à l'Einsatzleitung le droit d'écrire le plan, et
    //  la Geschäftsführung ne l'apprenait qu'en relisant le journal, si elle
    //  y pensait. Un droit qui change en silence est un droit qu'on découvre
    //  au moment où il manque.
    //
    //  La cloche part à `master` ET `chefin` — jamais au seul auteur du
    //  geste. `id` déterministe par domaine : dix clics sur la même matrice
    //  ne font pas dix cloches, seulement la dernière vérité.
    //  Aucun code d'action neuf : la trace reste `schreibrechte_geaendert`.
    // ============================================================
    const wer=(verlaufAkteur()&&verlaufAkteur().name)||DROLE_LABEL[drole]||drole||"—";
    const feld=tt((SCHREIB_BEREICHE[bereich]||{}).label||bereich);
    ["master","chefin"].forEach(ziel=>{
      notificationsRepository.sende({an:"dispo:"+ziel,typ:"recht_geaendert",prioritaet:"wichtig",
        id:`recht-geaendert:${bereich}`,titel:tt("Schreibrecht geändert"),
        text:`${feld} — ${vorher||tt("(keine)")} → ${nachher||tt("(keine)")} · ${wer}`,
        ziel:{view:"stamm"}}).catch(e=>console.warn("[stamm] Recht-Notif",e));});
    // ============================================================
    //  04.09.2026 — S31 · CELUI À QUI ON RETIRE LE DROIT NE L'APPRENAIT
    //  QU'EN BUTANT DESSUS.
    //
    //  MESURÉ (S31, ligne « Notifications » de son tableau d'impact : « le
    //  profil touché est prévenu, pas laissé dans le noir »). La cloche
    //  ci-dessus part à `master` et `chefin` — ceux qui RÉPONDENT de la
    //  maison. Le profil dont le droit vient d'être retiré, lui, ne recevait
    //  RIEN : sa session reste ouverte (elle ne doit surtout pas se fermer),
    //  son menu reste entier, et il découvrait le retrait au moment où
    //  « Speichern » refuse — un brouillon en cours dans les mains. C'est
    //  exactement l'écran que S31 joue à 14 h 03.
    //
    //  CE QUI PART ICI. Une cloche par profil TOUCHÉ, dans les DEUX sens :
    //  annoncer « entzogen » à quelqu'un qui vient de RECEVOIR le droit
    //  serait faux (la leçon de `rechtEntzogenNotif`, Q21). `master` et
    //  `chefin` en sont exclus : ils ont déjà la leur, et deux cloches sur
    //  un seul fait finissent par diverger (n°268/269). `id` déterministe
    //  par domaine ET par profil : dix clics sur la même matrice ne font
    //  pas dix cloches, seulement la dernière vérité. Aucun `typ` neuf,
    //  aucun code d'action neuf — la trace reste `schreibrechte_geaendert`.
    // ============================================================
    const alsListe=(s)=>String(s||"").split(",").map(x=>x.trim()).filter(Boolean);
    const vorRollen=alsListe(vorher),nachRollen=alsListe(nachher);
    const beruehrt=[...vorRollen.filter(r=>!nachRollen.includes(r)).map(r=>({rolle:r,dazu:false})),
      ...nachRollen.filter(r=>!vorRollen.includes(r)).map(r=>({rolle:r,dazu:true}))];
    beruehrt.filter(b=>b.rolle!=="master"&&b.rolle!=="chefin").forEach(({rolle,dazu})=>{
      notificationsRepository.sende({an:"dispo:"+rolle,typ:"recht_geaendert",prioritaet:"kritisch",
        id:`recht-geaendert:${bereich}:${rolle}`,
        titel:dazu?tt("Schreibrecht erhalten"):tt("Schreibrecht entzogen"),
        text:`${feld} — ${dazu?tt("Du darfst hier jetzt schreiben."):tt("Du darfst hier nicht mehr schreiben.")} · ${wer}`,
        ziel:{view:"konto"}}).catch(e=>console.warn("[stamm] Recht-Notif (betroffen)",e));});};
  const rechteSetzen=(bereich,liste)=>{
    const fehler=schreibRechteFehler(bereich,liste);
    // 03.09.2026 (soir) · K-1729 — le motif partait BRUT à l'écran : en fr,
    // « Mindestens eine Rolle wählen — … » alors que le catalogue traduit
    // déjà la tête de phrase. Le manque était le branchement, pas le mot.
    if(fehler){toast(tt(fehler),"warn");return;}      // dit AVANT d'enregistrer
    const vorher=schreibRollen(bereich,schreibRechte).join(", ");
    setStammdaten({...sd,schreibrechte:{...(sd.schreibrechte||{}),[bereich]:liste}});
    rechteSpur(bereich,vorher,schreibRollen(bereich,{[bereich]:liste}).join(", "));};
  const rechtUmschalten=(bereich,rolle,an)=>{
    const jetzt=schreibRollen(bereich,schreibRechte);
    rechteSetzen(bereich,an?[...jetzt,rolle]:jetzt.filter(r=>r!==rolle));};
  const rechteStandard=(bereich)=>{
    const rest={...(sd.schreibrechte||{})};
    const vorher=schreibRollen(bereich,schreibRechte).join(", ");
    delete rest[bereich];
    setStammdaten({...sd,schreibrechte:rest});
    rechteSpur(bereich,vorher,schreibRollen(bereich,null).join(", "));};
  // n°226 : la Pausenregel décide des NETTO-Stunden de toute la paie — même
  // trace que LohnSaetze (n°134) : sujet dans `ref`, a===b muet, jamais bloquant.
  // 03.09.2026 (14 h) — TOUS les codes émis ici passent au SOULIGNÉ ASCII
  // (`feiertag_entfernt`, `zuschlag_regel_geaendert`, `steuerklasse_geaendert`…).
  // Ils étaient les seuls du dépôt à porter un ESPACE : un code de journal est
  // une CLÉ, et `aktionRepli` (repli append-only de K-1676) déplie déjà `_` en
  // espace — les deux formes désignaient le même acte. Le libellé lisible est
  // dans AKTION_LABEL ; l'ancienne clé y reste, marquée « historique ».
  const pauseVorherRef=React.useRef({});
  const pauseJournal=(aktion,ref,vorher,nachher)=>{
    const a=vorher==null||vorher===""?"—":String(vorher);
    const b=nachher==null||nachher===""?"—":String(nachher);
    if(a===b)return;
    try{logEreignis({domaene:"lohn",aktion,ref,vorher:a,nachher:b});}catch{/* le journal ne bloque jamais une saisie */}};
  const pauseSpur=(k,aktion,ref)=>({
    onFocus:e=>{pauseVorherRef.current[k]=e.target.value;},
    onBlur:e=>{const v0=pauseVorherRef.current[k];
      if(v0!==undefined)pauseJournal(aktion,ref,v0,e.target.value);
      delete pauseVorherRef.current[k];}});
  const upd=(i,f,v)=>{const list=sd.mitarbeiter.slice();
    const alt=list[i]&&list[i][f];
    list[i]={...list[i],[f]:f==="tel"?normTel(v):v};
    setStammdaten({...sd,mitarbeiter:list});
    // U4.3 · UNE ADRESSE QUI CHANGE PERIME SES DISTANCES.
    // Tant que la matrice etait vide, ca ne se voyait pas. Maintenant qu'elle
    // se remplit, une adresse modifiee laisserait derriere elle des trajets
    // calcules depuis l'ANCIEN domicile — et l'assistant classerait la
    // personne d'apres l'endroit ou elle habitait AVANT.
    //
    // Le pire de ce defaut est qu'il ne ressemble pas a un defaut : le nombre
    // est la, il est precis, il porte meme `gemessen`. Il repond juste a une
    // question qu'on ne pose plus.
    //
    // `adresseAktualisieren` ne recalcule rien — il RETIRE. Une case absente
    // se redemande (`fehlendeStrecken` la remet dans la file) ; une case
    // fausse, non.
    if(f==="start"){
      distanzRepository.adresseGeaendert({alt,neu:v},"stammdaten")
        .then(n2=>{if(n2)toast(`${n2} ${tt("Strecken verworfen — Adresse geändert")}`,"warn");})
        .catch(e=>console.warn("[distanz] invalidierung",e));
    }
    // 02.09.2026, agents — « Modifier le nom, le téléphone ou l'adresse d'un
    // Mitarbeiter n'entre pas au journal » (n°158 : dix actes joués, cinq
    // entrées au journal). Le NOM est la clé de l'identité dans la moitié de
    // l'app (`namensSchluessel`, n°321/n°345) : plan, heures et Nachweise s'y
    // raccrochent. La forme canonique porte déjà `vorher`/`nachher`
    // (lib/verlauf.js:17-24) — c'est exactement la question pour laquelle un
    // Verlauf existe. a===b reste muet, comme `pauseJournal` trente lignes
    // plus haut ; le journal ne bloque jamais une saisie.
    {const a0=alt==null||alt===""?"—":String(alt);const b0=v==null||v===""?"—":String(list[i][f]);
      if(a0!==b0)logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_geaendert",
        ref:(list[i]&&list[i].id)||"",vorher:a0,nachher:b0,
        details:{feld:f,name:(list[i]&&list[i].name)||""}}).catch(()=>{});}};
  const add=()=>setStammdaten({...sd,mitarbeiter:[...sd.mitarbeiter,neuerMitarbeiterMitSpur()]});
  // 02.09.2026, agents — « Créer un Mitarbeiter n'entre pas au journal » :
  // A3 (« un homme : créé, complété, actif, retiré ») n'avait pas de première
  // borne. La fiche apparaît aussitôt dans le plan, la paie et l'Unterkunft ;
  // six mois plus tard, personne ne pouvait dire d'où elle venait.
  const neuerMitarbeiterMitSpur=()=>{
    const m={id:uid(),name:"Neuer Mitarbeiter",start:"",tel:"",email:""};
    logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_angelegt",ref:m.id,
      vorher:null,nachher:m.name,details:{id:m.id}}).catch(()=>{});
    return m;};
  // n°168 : le retrait EMPORTE les réglages propres à la personne (son taux
  // horaire, que plus aucun écran ne montrerait) et LAISSE les faits — plan,
  // Verlauf, Nachweise, paie déjà produite. La boîte le dit maintenant, au
  // lieu de ne parler que des Stammdaten.
  const del=async(i)=>{const m=sd.mitarbeiter[i];
    if(await frage({titel:tt("Mitarbeiter entfernen?"),text:m&&m.name,
      details:tt("Der Eintrag, sein Stundenlohn und seine Dokumente verschwinden (Dokumente werden archiviert, im Verlauf nachlesbar). Geleistete Schichten, Nachweise und der Verlauf bleiben.")
        // 04.09.2026, règle (1) : le taux horaire qui part ne revient pas.
        +"\n"+tt("Dieser Schritt ist unwiderruflich."),
      wort:tt("LÖSCHEN")})){
      setStammdaten(mitarbeiterEntfernen(sd,i));
      // 02.09.2026, agents — « Retirer un Mitarbeiter n'écrit aucune ligne au
      // Verlauf — et ce retrait supprime de l'ARGENT ». La seule trace
      // existante vient de verwaltungRepository.mitarbeiterEntfernt et parle
      // de DOCUMENTS (`dokument_archiviert`) — elle saute entièrement quand
      // l'homme n'en a aucun (`if (!betroffen.length) return …`). Le taux
      // horaire, lui, part toujours (n°168). C'est le n°158 sur l'acte le
      // plus lourd du territoire : on écrit le retrait DE LA PERSONNE,
      // indépendamment de ses papiers, avec le taux qui s'en va.
      logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_entfernt",ref:(m&&m.id)||"",
        vorher:(m&&m.name)||null,nachher:null,
        details:{id:(m&&m.id)||"",name:(m&&m.name)||"",
          // 04.09.2026, S34 — LE JOUR DU DÉPART EST DANS LA TRACE, pas
          // seulement dans l'horodatage de la ligne : c'est ce jour-là que le
          // Lohn-Monat porte désormais sous le nom de l'homme, et un journal
          // doit dire la MÊME date que l'écran. `mitarbeiterEntfernen` inscrit
          // ce même jour au registre `sd.austritte` (son repli quand aucune
          // date ne lui est donnée).
          austritt:heuteIso(),
          stundenlohn:(m&&m.id&&sd.loehne&&sd.loehne[m.id])?sd.loehne[m.id].std??null:null}}).catch(()=>{});
      // n°430 : ses Dokumente partent avec lui — archivés (deletedAt) et tracés,
      // jamais orphelins (l'alarme redescend, le Dokumenttyp redevient supprimable).
      // 03.09.2026 — WILFRID TRANCHE (renvoi (c) de la vague 3) : ON RELIT
      // `state:qualis` APRES L'ARCHIVAGE. `mitarbeiterEntfernt` archive AUSSI
      // les Nachweise (repository.js, `nachweiseArchivieren`) — il ecrit
      // `state:qualis` DIRECTEMENT sur le magasin. L'ecran, lui, tenait
      // toujours l'ancienne liste en memoire ; et le premier geste suivant
      // dans ZertPflege (`setQualis([...qualis, …])`, `filter`) reecrivait
      // cette liste perimee par-dessus le magasin — l'archivage etait DEFAIT
      // en silence, et les Nachweise de l'homme retire ressuscitaient avec un
      // `maId` qui ne designe plus personne. On relit la source apres elle.
      if(m&&m.id)verwaltungRepository.mitarbeiterEntfernt(m.id,verlaufAkteur())
        .then(()=>sGet("state:qualis",[]))
        .then((frisch)=>{if(Array.isArray(frisch)&&setQualis)setQualis(frisch);})
        .catch((e)=>console.warn("[verwaltung] Dokumente des entfernten Mitarbeiters:",e&&e.message));}};

  // ---- Gestion des comptes (Master/Chefin) via l'Edge Function "admin-accounts" ----
  const isAdmin=istAdmin(drole);
  const[konten,setKonten]=useState(null);   // liste des comptes ; null = pas encore chargé
  // S32 — le TROISIÈME état, celui qui manquait : `[]` disait « il n'y en a
  // aucun » aussi bien après un 200 vide qu'après un 401. Ici vit le fait
  // « la liste n'a PAS pu être lue », avec sa phrase (lib/kontenFehler.js).
  const[kontenFehler,setKontenFehler]=useState("");
  const[busyK,setBusyK]=useState("");        // action en cours
  const callAdmin=async(body)=>{
    if(demoOn)return demoAdmin(body,sd);
    const{data:d,error}=await supabase.functions.invoke("admin-accounts",{body});
    // S32 (04.09.2026, scenarios terrain) — LE STATUT ETAIT JETE ICI, exactement
    // comme au n°339. Le corps seul ne separe pas « je ne sais pas qui tu es »
    // (401) de « je sais, et non » (403) : lib/kontenFehler.js lit les deux, et
    // l'erreur levee porte desormais son `status` et le mot brut du serveur.
    if(error)throw await adminAntwortFehler(error);
    if(d&&d.error)throw new Error(d.error);return d;};
  // S32 — « échec ≠ absence » (même famille que les n°57 / n°165 / n°339).
  const loadKonten=async()=>{try{const d=await callAdmin({action:"list"});setKonten(d.profiles||[]);setKontenFehler("");}
    catch(e){setKonten([]);setKontenFehler((e&&e.message)||tt("Dieser Bereich konnte nicht geladen werden."));toast&&toast(e.message,"warn");}};
  useEffect(()=>{if(isAdmin)loadKonten(); },[]);
  const accOf=(m)=>(konten||[]).find(p=>p.mitarbeiter_id===m.id||(p.email&&m.email&&p.email.toLowerCase()===(m.email||"").toLowerCase()));
  const inviteMA=async(m)=>{if(!m.email)return toast&&toast("Zuerst E-Mail eintragen","warn");
    setBusyK(m.id);try{const result=await callAdmin({action:"invite",email:m.email.trim(),role:"mitarbeiter",mitarbeiter_id:m.id,redirectTo:location.origin});
      // n°169 — même acte, même trace : l'écran des Stammdaten invite aussi.
      await logEreignis({domaene:"zugaenge",aktion:"zugang_eingeladen",
        akteur:verlaufAkteur()?.name||"",rolle:verlaufAkteur()?.rolle||"",
        ref:{mitarbeiter:m.name||m.id},vorher:"kein Zugang",nachher:"mitarbeiter",
        details:{email:m.email.trim(),rollen:"mitarbeiter"}});
      toast&&toast(result?.delivery==="smtp_accepted"
        ? "Einladung an den E-Mail-Server übergeben: "+m.email+" · Bitte auch den Spam-Ordner prüfen."
        : "Einladung gesendet an "+m.email);
      await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const resetPw=async(acc)=>{if(!acc||!acc.id){toast&&toast("Noch kein Konto — zuerst einladen.","warn");return;}
    // 04.09.2026, règle (1) — A1-39. Le geste coupe IMMÉDIATEMENT l'accès de
    // quelqu'un : son ancien mot de passe ne vaut plus rien à la seconde même.
    // Il ne peut pas partir d'un doigt qui glisse.
    if(!await frage({titel:tt("Passwort zurücksetzen?"),text:acc.email||"",
      details:tt("Das bisherige Passwort gilt sofort nicht mehr. Die Person muss das neue Passwort erhalten."),
      gefahr:true,okLabel:tt("Ja, zurücksetzen")}))return;
    const temp="J"+Math.random().toString(36).slice(2,8)+Math.floor(10+Math.random()*89);
    setBusyK(acc.email);
    try{await callAdmin({action:"resetPassword",userId:acc.id,newPassword:temp});
      // On trace le GESTE, jamais le secret : le mot de passe temporaire
      // n'entre pas au Verlauf.
      await logEreignis({domaene:"zugaenge",aktion:"passwort_zurueckgesetzt",
        akteur:verlaufAkteur(),ref:{userId:acc.id},details:{email:acc.email||""}});
      await frage({titel:tt("Neues Passwort"),gefahr:false,text:acc.email,
        geheimnis:{label:"Neues Passwort — jetzt notieren oder kopieren",wert:temp},
        details:tt("Bitte der Person mitteilen. Sie kann es danach im Profil unter „Passwort ändern“ selbst ändern.")});}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  const deleteAcc=async(acc)=>{if(!acc||!acc.id)return;
    // 04.09.2026, règle (1) : son jumeau `deleteAcc` de la Disposition dit
    // « endgültig ». Deux écrans, une seule porte : la même phrase des deux côtés.
    if(!await frage({titel:tt("Login-Zugang dieser Person endgültig löschen?"),text:acc&&acc.email,
      details:tt("Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.")
        +"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    setBusyK(acc.email);try{await callAdmin({action:"delete",userId:acc.id});
      // n°169 — l'écran des Stammdaten supprime aussi des accès : la trace
      // ne peut pas dépendre de la porte par laquelle on est passé.
      await logEreignis({domaene:"zugaenge",aktion:"zugang_geloescht",
        akteur:verlaufAkteur()?.name||"",rolle:verlaufAkteur()?.rolle||"",
        ref:{userId:acc.id},vorher:acc.email||"",nachher:"kein Zugang",
        details:{email:acc.email||""}});
      toast&&toast(tt("Zugang gelöscht"));
      // Q21 — l'écran des Stammdaten supprime AUSSI un accès : la cloche ne
      // peut pas dépendre de la porte par laquelle on est passé (n°169).
      meldeZugangEntzug(acc.id,acc.name||acc.email||"",verlaufAkteur()?.name||"","geloescht");
      await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};

  return(<div>
    {isAdmin&&<Sec n="🎭" t="DEMO-MODUS" sub="Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.">
      <div className="rowbtns">
        {demoOn
          ? <button className="btn-prim" onClick={()=>setDemoMode&&setDemoMode(false)}>🎭 {tt("Demo-Modus beenden")}</button>
          : <button className="btn-ghost" onClick={async()=>{if(await frage({titel:tt("Demo-Modus starten?"),gefahr:false,
              text:tt("Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt."),okLabel:tt("Starten")}))setDemoMode&&setDemoMode(true);}}>🎭 {tt("Demo-Modus starten")}</button>}
      </div>
      {demoOn&&<div className="hint" style={{marginTop:8,color:C.prim,fontWeight:700}}>{tt("🎭 Demo-Modus ist aktiv.")}</div>}</Sec>}
    <Sec n="⇄" t="EXCEL · EXPORT / IMPORT · APP-WEITERGABE">
      <div className="rowbtns"><button className="btn-dark" onClick={onExport}>{I.excel}<span>{tt("Excel exportieren")}</span></button>
        <button className="btn-ghost" onClick={onImport}>{tt("Excel importieren")}</button>
        {importSharePoint&&<button className="btn-ghost" onClick={importSharePoint}>{tt("☁ SharePoint importieren")}</button>}
        {/* 04.09.2026, ronde ABC — LE GESTE LE PLUS DESTRUCTEUR DE LA MAISON
            N'AVAIT AUCUNE GARDE DE RÔLE. `clearWeeks` efface TOUTES les
            semaines et toute la cascade des chantiers (Material/QR, Rückgaben,
            Prüfungen, Verpflegung, Dateien, Benachrichtigungen). Il vivait dans
            les Stammdaten, que la Verwaltung ouvre — un profil qui n'a jamais
            eu le droit d'écrire une seule ligne du plan pouvait le vider en
            entier. Le mot à saisir (« LÖSCHEN ») rend le geste volontaire ; il
            ne dit pas s'il est PERMIS. La matrice le dit : domaine `plan`.
            Le bouton disparaît pour qui n'a pas le droit, et la phrase dit
            pourquoi — un vide muet se lit comme une panne. */}
        {data.weeks.length>0&&darfSchreiben("plan",drole,schreibRechte)&&<button className="btn-ghost" style={{color:C.red}} onClick={clearWeeks}>{tt("🗑 Einsatzplanung entfernen")}</button>}
        {data.weeks.length>0&&!darfSchreiben("plan",drole,schreibRechte)&&
          <span className="fns" style={{color:C.amber,alignSelf:"center"}}>· {tt("Einsatzplanung entfernen: nur mit Schreibrecht für die Einsatztabelle.")}</span>}
        {istAdmin(drole)&&<button className="btn-ghost" onClick={()=>exportSeedApp(data,hinweise,toast)}>{tt("📲 App-Datei mit Daten (für Mitarbeiter)")}</button>}</div>
      {(sd.imports||[]).length>0&&<div className="import-log">
        <div className="lbl" style={{marginBottom:6}}>📥 {tt("Importierte Dateien")} ({(sd.imports||[]).length}) — {data.weeks.length} {tt("Wochen")} {tt("insgesamt")}:</div>
        {sd.imports.slice().sort((a,b)=>String(a.ts).localeCompare(String(b.ts))).map((im,i)=>(
          <div key={i} className="import-log-item"><span>📄 <b>{im.name}</b></span>
            <span className="fns">{im.n} {tt("Wochen")} · {(()=>{try{return new Date(im.ts).toLocaleDateString(activeLocale())}catch{return"";}})()}</span></div>))}
      </div>}
      <div className="hint" style={{marginTop:10}}>{tt("Export enthält Stammdaten, alle Wochen (Marker-Struktur inkl. Treffpunkt & Ansprechpartner — re-importierbar) und eine flache Einsatzliste. „App-Datei mit Daten“: erzeugt eine HTML-Datei mit eingebettetem Plan — Mitarbeiter öffnen sie direkt und brauchen kein Excel; Rollen- und Master-PIN werden dabei entfernt.")}</div></Sec>
    <Sec n="€" t="PARAMETER"><div className="param-grid">
      <label className="lbl">{tt("Verbrauch l/100 km")}<input className="inp" type="number" value={sd.verbrauch}
        onChange={e=>setStammdaten({...sd,verbrauch:+e.target.value||8})}/></label>
      <label className="lbl">{tt("Verbrauch Bus l/100 km")}<input className="inp" type="number" step="0.1" value={sd.verbrauchBus??12}
        onChange={e=>setStammdaten({...sd,verbrauchBus:+e.target.value||12})}/></label>
      <label className="lbl">{tt("Kraftstoffpreis €/l")}<input className="inp" type="number" step="0.01" value={sd.preis}
        onChange={e=>setStammdaten({...sd,preis:+e.target.value||2})}/></label>
      <label className="lbl">{tt("Telefon Chefin (WhatsApp-Berichte)")}<input className="inp" value={sd.chefTel||""} placeholder="+49 …"
        onChange={e=>setStammdaten({...sd,chefTel:e.target.value})}/></label>
      <label className="lbl">{tt("Ziel-Stunden/Woche (Auslastung)")}<input className="inp" type="number" value={sd.zielStunden||40}
        onChange={e=>setStammdaten({...sd,zielStunden:+e.target.value||40})}/></label></div></Sec>
    <Sec n="📱" t="JOSAN — SOZIALE MEDIEN" sub="Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.">
      <div className="param-grid">
        <label className="lbl">Facebook<input className="inp" value={sd.social?.facebook||""} placeholder="https://facebook.com/…"
          onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),facebook:e.target.value}})}/></label>
        <label className="lbl">Instagram<input className="inp" value={sd.social?.instagram||""} placeholder="https://instagram.com/…"
          onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),instagram:e.target.value}})}/></label>
        <label className="lbl">TikTok<input className="inp" value={sd.social?.tiktok||""} placeholder="https://tiktok.com/@…"
          onChange={e=>setStammdaten({...sd,social:{...(sd.social||{}),tiktok:e.target.value}})}/></label></div></Sec>
    <Sec n="⏸" t="PAUSENREGEL — FREI WÄHLBAR" sub={'Eigene Stufen: „ab X Std Arbeit → Y Min Pause". Wirkt direkt auf die NETTO-Stunden (Brutto − Pause) in allen Bilanzen und der Lohnberechnung. Standard: ab 5h→30, ab 9h→45, ab 10h→60.'}>
      {/* 03.09 (16 h) : les deux `pauseSpur(…)` portaient « pausenregel
          geaendert » ; la clé souligné existait déjà (module Konditionen).
          Le balayage lit désormais `spur`/`pauseSpur`. */}
      {(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[{h:5,min:30},{h:9,min:45},{h:10,min:60}]).map((r,i,arr)=>(<div key={i} className="pause-row">
        <span className="pause-lbl">{tt("ab")}</span>
        <input className="inp pause-in" type="number" step="0.5" min="0" value={r.h} {...pauseSpur(`p|${i}|h`,"pausenregel_geaendert",{stufe:String(i+1),feld:"ab Std."})} onChange={e=>{const nr=arr.map((x,j)=>j===i?{...x,h:+e.target.value||0}:x);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}/>
        <span className="pause-lbl">{tt("Std →")}</span>
        <input className="inp pause-in" type="number" step="5" min="0" value={r.min} {...pauseSpur(`p|${i}|min`,"pausenregel_geaendert",{stufe:String(i+1),feld:"Pause (Min.)"})} onChange={e=>{const nr=arr.map((x,j)=>j===i?{...x,min:+e.target.value||0}:x);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}/>
        <span className="pause-lbl">{tt("Min")} {tt("Pause")}</span>
        <button className="edp-del" title={tt("Stufe entfernen")} onClick={()=>{pauseJournal("pausenregel_stufe_entfernt",{stufe:String(i+1)},`${r.h}h → ${r.min}min`,"—");const nr=arr.filter((_,j)=>j!==i);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>{tt("×")}</button></div>))}
      <div className="rowbtns" style={{marginTop:8}}>
        <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[{h:5,min:30},{h:9,min:45},{h:10,min:60}]);pauseJournal("pausenregel_stufe_hinzugefuegt",{stufe:String(cur.length+1)},"—","0h → 0min");const nr=[...cur,{h:0,min:0}];setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>＋ {tt("Stufe hinzufügen")}</button>
        <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[]);pauseJournal("pausenregel_standard",{},cur.map(p=>`${p.h}h→${p.min}`).join(" · ")||"—","5h→30 · 9h→45 · 10h→60");const nr=[{h:5,min:30},{h:9,min:45},{h:10,min:60}];setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>{tt("Standard")}</button></div>
      <div className="hint" style={{marginTop:6}}>{tt("Beispiel: Schicht 07:00–19:00 = 12h brutto → bei „ab 10h→60\" = 11:00 Netto. Änderungen wirken sofort.")}</div></Sec>
    {/* Décision 24.07 (Wortlaut) : « on doit pouvoir einstellen la regle par
        rapport au document .. dans les reglages ». Le régime strict bloque
        d'un coup tout dossier incomplet — c'est pourquoi il se choisit
        sciemment ici, et n'est jamais activé par défaut. */}
    {/* S35 (04.09.2026) — LE RÉGLAGE A SA PROPRE PORTE, ET ELLE DIT NON.
        Il était caché derrière `darfRegelnAendern` (le droit de régler la
        MATRICE DES DROITS), emprunté faute de garde à lui : la Verwaltung,
        dont c'est le métier, ne le voyait donc pas. Le droit s'appelle
        désormais `darfDokumentRegel`, et l'écran comme la porte le lisent au
        même endroit (`verwaltung/repository.js`). La bascule passe par
        `dokumentRegelSetzen` : question d'abord (elle peut bloquer tout un
        effectif), puis droit, écriture, cloches aux nouveaux bloqués, et une
        ligne au Verlauf — que le réglage n'a jamais laissée jusqu'ici. */}
    {darfDokRegel&&<Sec n="📋" t="NACHWEISE — SPERRREGEL FÜR DIE PLANUNG"
      sub="Wann darf jemand NICHT eingeplant werden? Nur bei abgelaufenem Nachweis (Standard), oder auch, wenn ein geforderter Nachweis gar nicht vorliegt.">
      {DOKUMENT_REGELN.map(r=>(
        <label key={r} className="lbl" style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:6}}>
          <input type="radio" name="dokregel" checked={dokumentRegel(sd)===r}
            onChange={()=>dokRegelWechseln(r)}/>
          <span><b>{tt(dokumentRegelLabel(r))}</b><br/>
            <span className="fns">{r==="auch_fehlend"
              ? tt("Streng: ohne hinterlegten Nachweis keine Planung. Sperrt sofort alle Mitarbeiter mit unvollständiger Akte.")
              : tt("Standard: eine unvollständige Akte hält den Betrieb nicht an; nur ein abgelaufener Nachweis sperrt.")}</span></span>
        </label>))}
      <div className="hint" style={{marginTop:6}}>{tt("Ein erneuerter Nachweis hebt die Sperre sofort auf — der alte, abgelaufene bleibt im Verlauf, bestraft aber nicht mehr.")}</div></Sec>}
    {/* 03.09.2026 — LA PORTE DE LA CLAUSE DU WORTLAUT (§14.2 ; voir
        `rechteSetzen` en tête de ce composant). Treize domaines, la même
        garde que les autres règles d'exploitation. Un haken remplace la liste
        standard du domaine ; l'Administrator n'est jamais décochable
        (garde-fou de `schreibRollen`, qui le remet toujours) ; « Standard »
        efface la surcharge et rend la règle du Wortlaut. */}
    {darfRegelnAendern&&<Sec n="🔑" t="SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN"
      sub={'Standard = Regel des Wortlauts. Ein Haken ersetzt die Standard-Liste dieses Bereichs; der Administrator bleibt immer dabei. Die letzte Rolle lässt sich nicht abwählen — eine leere Liste würde nichts ändern, der Standard bliebe stehen.'}>
      <div className="table-scroll"><table className="tbl">
        <thead><tr><th>{tt("Bereich")}</th><th>{tt("Rollen")}</th><th/></tr></thead>
        <tbody>{Object.keys(SCHREIB_BEREICHE).map(b=>{
          const eigen=Array.isArray((sd.schreibrechte||{})[b])&&(sd.schreibrechte||{})[b].length>0;
          const aktiv=schreibRollen(b,schreibRechte);
          return(<tr key={b}>
            {/* 04.09.2026, ronde ABC — les dix-sept domaines sortaient EN
                ALLEMAND BRUT (« Einsatztabelle », « Lohn-Abzüge »…) sur le
                seul écran qui distribue les droits d'écriture. Celui qui règle
                les droits est aussi celui qui peut ne pas lire l'allemand :
                sans tt(), il cochait des cases dont il ne savait pas le nom. */}
            <td><b>{tt(SCHREIB_BEREICHE[b].label)}</b></td>
            <td><div style={{display:"flex",flexWrap:"wrap",gap:8}}>{["master",...DROLE_ORDER].map(r=>(
              <label key={r} className="lbl" style={{display:"flex",gap:4,alignItems:"center",margin:0}}>
                {/* Q9 (03.09, Wilfrid) : les profils qui changent les droits gardent
                    le leur la ou le standard les porte — plus seulement l Administrator. */}
                <input type="checkbox" disabled={unentziehbar(b).includes(r)} checked={aktiv.includes(r)}
                  onChange={e=>rechtUmschalten(b,r,e.target.checked)}/>
                <span>{DROLE_LABEL[r]||r}</span></label>))}</div></td>
            <td>{eigen&&<button className="linkbtn" onClick={()=>rechteStandard(b)}>{tt("Standard")}</button>}</td></tr>);})}
        </tbody></table></div></Sec>}
    <Sec n="MA" t={`MITARBEITER (${sd.mitarbeiter.length})`}>
      {/* ============================================================
          04.09.2026 — RONDE RESPONSIVE · LE GRAND TABLEAU MITARBEITER.
          Wilfrid, 20 h 25 : « rends d'urgence toute l'application mobile
          responsive, c'est tres tres moche ». Cette table porte HUIT colonnes
          de champs de SAISIE. Dans `.table-scroll` elle ne debordait pas la
          page (loi L1 tenue) mais elle etait inutilisable au doigt : sur
          390 px on voyait un tiers de la colonne « Name » et il fallait
          pousser la table de cote pour atteindre la case e-mail de la MEME
          personne — on ne savait plus quelle ligne on remplissait.
          On ne duplique PAS le DOM (deux rendus divergent au premier ajout de
          colonne, et les bancs/sondes qui lisent `table.tbl tbody tr` en
          verraient deux fois trop). La ligne DEVIENT une carte sous 620 px
          par le CSS seul (`.tbl-karten`, pose par la session) : chaque `<td>`
          reprend l'en-tete de sa colonne dans `data-lbl` et l'affiche en
          etiquette au-dessus de son champ. Une personne = une carte, ses
          champs empiles, cibles a 44 px. Au-dessus de 620 px : la table
          d'origine, inchangee, colonne pour colonne.
          ============================================================ */}
      <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
        <thead><tr><th>{tt("Name")}</th><th>{tt("Startpunkt")}</th><th>{tt("Telefon")}</th><th>{tt("Geburtstag")}</th><th>E-Mail</th><th>{tt("Sprache / Language")}</th><th>{tt("Urlaub/J.")}</th>{isAdmin&&<th>{tt("Konto")}</th>}<th/></tr></thead>
        <tbody>{sd.mitarbeiter.map((m,i)=>(<tr key={m.id||i}>
          <td data-lbl={tt("Name")}><input className="inp cell" value={m.name} onChange={e=>upd(i,"name",e.target.value)}/></td>
          <td data-lbl={tt("Startpunkt")}><input className="inp cell" value={m.start||""} onChange={e=>upd(i,"start",e.target.value)}/></td>
          <td data-lbl={tt("Telefon")}><input className="inp cell" value={m.tel||""} onChange={e=>upd(i,"tel",e.target.value)}/></td>
          <td data-lbl={tt("Geburtstag")}><DatumFeld className="inp cell" value={m.geburtstag||""} onChange={e=>upd(i,"geburtstag",e.target.value)}/></td>
          <td data-lbl="E-Mail"><input className="inp cell" type="email" value={m.email||""} placeholder="—" onChange={e=>upd(i,"email",e.target.value)}/></td>
          {/* ============================================================
              05.09.2026 — S21 · LA LANGUE DE L'HOMME N'AVAIT PAS DE PORTE DU
              COTE DE LA MAISON.
              MESURE (S21) : `m.sprache` decide de la langue de SES ecrans et
              de SES cloches (`ttFor`, canal du Mitarbeiter) — et le seul
              endroit ou elle se reglait etait le selecteur en tete de l'app
              du Mitarbeiter LUI-MEME. Le nouvel embauche recevait donc sa
              premiere Schicht, sa premiere cloche et son premier ecran de
              Bestaetigung en allemand, quelle que soit la langue notee a
              l'embauche ; et l'« Ansicht als Mitarbeiter » de l'Administrator
              est LECTURE SEULE par doctrine (n°303) — elle ne pouvait pas
              servir non plus. S21 demande `ro` des la fiche, S22/S23 exigent
              la cloche « dans SA langue ». La voici, a l'endroit ou l'homme
              est cree, tracee comme les autres champs (`upd` ecrit
              `mitarbeiter_geaendert` au Verlauf).
              ============================================================ */}
          <td data-lbl={tt("Sprache / Language")}><select className="inp cell w-menge" title={tt("Sprache der App (Mitarbeiter-Ansicht)")} value={m.sprache||"de"} onChange={e=>upd(i,"sprache",e.target.value)}>
            {LANGS.map(([k])=><option key={k} value={k}>{k.toUpperCase()}</option>)}</select></td>
          {/* la largeur nommee `.w-menge` (6ch) remplace le 62 px en dur — elle
              retombe a 100 % sous 390 px par la regle de la maison (l.89). */}
          <td data-lbl={tt("Urlaub/J.")}><input className="inp cell w-menge" type="number" min="0" value={m.urlaubTage??""} placeholder={String(sd.urlaubTage||25)} title={tt("Urlaubsanspruch pro Jahr (leer = Standard)")} onChange={e=>upd(i,"urlaubTage",e.target.value===""?"":+e.target.value)}/></td>
          {isAdmin&&<td data-lbl={tt("Konto")}>{(()=>{const a=accOf(m);
            if(a)return(<span className="konto-st">{a.aktiv===false?"⛔":a.confirmed?tt("✓ Aktiv"):tt("⏳ Eingel.")}<button className="linkbtn" disabled={busyK===m.email} onClick={()=>resetPw(a)}>Reset</button><button className="linkbtn del" style={{color:C.red}} disabled={busyK===a.email} onClick={()=>deleteAcc(a)}>{tt("Löschen")}</button></span>);
            // S32 — LE MENSONGE MENAIT A UN ACTE. Liste des comptes non lue
            // (401 mesuré le 04.09) → `accOf` ne trouve personne → l'écran
            // proposait « Einladen » sur CHAQUE ligne, y compris pour des gens
            // qui ont déjà un accès. Tant qu'on ne sait pas, on ne propose
            // pas : le bouton reste en place, il est seulement inerte.
            return(<button className="btn-ghost sm" title={kontenFehler||undefined} disabled={!m.email||busyK===m.id||!!kontenFehler} onClick={()=>inviteMA(m)}>{busyK===m.id?"…":tt("Einladen")}</button>);})()}</td>}
          <td><button className="edp-del" onClick={()=>del(i)}>{tt("×")}</button></td></tr>))}</tbody></table></div>
      <button className="btn-addp" style={{marginTop:10}} onClick={add}>{tt("+ Mitarbeiter")}</button>
      {isAdmin&&<div className="hint" style={{marginTop:8}}>{tt("„Einladen“ sendet eine E-Mail; die Person legt selbst ihr Passwort fest. Ein Mitarbeiter-Konto ist strikt an diesen Namen gebunden.")}</div>}</Sec>
    {isAdmin&&<Sec n="🔐" t="DISPOSITION-ZUGÄNGE — TEAM-ROLLEN"
      sub="Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.">
      <div className="hint">{tt("👉 Die Verwaltung der Dispositions-Rollen (Einladen, Rolle zuweisen, Passwort zurücksetzen, aktivieren/deaktivieren) findest du jetzt im Menüpunkt")} <b>{tt("Mein Konto")}</b>.</div></Sec>}
    <Sec n="🎓" t="NACHWEISE & ZERTIFIKATE JE MITARBEITER"
      sub="Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.">
      <ZertPflege sd={sd} qualis={qualis} setQualis={setQualis} toast={toast}/></Sec>
    <LohnSaetze data={data} setStammdaten={setStammdaten}/>
    <Sec n="🦺" t="PSA & SICHERHEIT JE FUNKTION"
      sub="Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.">
      {FUNKTIONEN.map(f=>{const c=(sd.psa||{})[f]||{};
        const set=(key,txt)=>setStammdaten({...sd,psa:{...(sd.psa||{}),[f]:{...c,[key]:txt.split("\n").map(x=>x.trim()).filter(Boolean)}}});
        // n°352 — la liste PSA se rendait EN ALLEMAND sous ro (mesure du
        // 22.08, file v6 l.252) : le placeholder concatene les CONSTANTES
        // sans tt(), alors que le dictionnaire porte leurs six traductions.
        // Racine differente du n°337 : la valeur est juste, le site ne la
        // demandait pas. La defaultValue reste NUE : c'est la SAISIE de
        // l'utilisateur, pas une constante. Balayage de famille du 27.08 :
        // seuls ces deux sites concatenent des constantes sans tt (les
        // en-tetes FUNKTIONEN sont des Fachbegriffe, l'export DATEV est
        // allemand par contrat).
        return(<div key={f} className="psa-row"><div className="psa-fn">{f}{isSakraFn(f)?" ⭐":""}</div>
          <textarea className="inp ta" rows={3} placeholder={(PSA[f]||PSA_BASE).map(tt).join("\n")}
            defaultValue={(c.k||[]).join("\n")} onBlur={e=>set("k",e.target.value)}/>
          <textarea className="inp ta" rows={3} placeholder={(SAFE[f]||SAFE_BASE).slice(0,4).map(tt).join("\n")}
            defaultValue={(c.s||[]).join("\n")} onBlur={e=>set("s",e.target.value)}/>
        </div>);})}
    </Sec>
  </div>);
}

// ================================================================
// MITARBEITER — 5 Tabs: Plan · Stunden · Chat · Anträge · Profil
// (P3/cahier §23 : « Geld » ersetzt durch « Stunden » — Netto-
//  Arbeitsstunden + Verlauf Tag/Woche/Monat, KEIN Geld/Brutto)
// ================================================================
// ============================================================
//  n°110 — LE GROS WARNUNG du Mitarbeiters : tant que le LN d'une de SES
//  Schichten (Sakra/BÜP) n'est pas bearbeitet, et tant qu'un Tankbeleg
//  reste dû après une Auszahlung, ça CRIE en tête de son plan.
// ============================================================
function MaGrosseWarnung({data,name,me}){
  // Racine « kraftstoff » : ce warnung LIT state:fuelreq, donc il doit se
  // rafraîchir quand le Kraftstoff écrit. Sous sa propre racine « ma-warnung »,
  // aucune invalidation ne l'atteignait : le gros Warnung du n°110 (« elle ne
  // s'éteint que quand le LN est bearbeitet ») restait allumé jusqu'au
  // balayage des 15 s après le dépôt du Tankbeleg.
  const fq=useQuery({queryKey:["kraftstoff","ma-warnung"],queryFn:()=>sGet(FUELREQ_KEY,{})});
  const lnFehlt=useMemo(()=>lnFehltFuerMa({weeks:(data&&data.weeks)||[],name}),[data,name]);
  const belege=useMemo(()=>((fq.data&&fq.data.anfragen)||[])
    .filter(a=>((a.maId&&me&&a.maId===me.id)||clean(a.name||"")===clean(name||""))&&belegFehlt(a)),
    [fq.data,me,name]);
  if(!lnFehlt.length&&!belege.length)return null;
  return(<div className="warn-gross" role="alert">
    {lnFehlt.length>0&&<div>🚨 <b>{tt("LEISTUNGSNACHWEIS FEHLT")} ({lnFehlt.length})</b> — {lnFehlt.slice(0,3).map(f=>`${f.baustelle} · ${f.datum}`).join(" · ")}{lnFehlt.length>3?" …":""}
      <span className="warn-gross-sub">{tt("Bitte den LN in der App hochladen — die Warnung bleibt, bis er bearbeitet ist.")}</span></div>}
    {belege.length>0&&<div>⛽ <b>{tt("TANKBELEG FEHLT")} ({belege.length})</b> — {tt("Geld wurde ausgezahlt, der Beleg fehlt noch.")}
      <span className="warn-gross-sub">{tt("Beleg fotografieren und in der Tank-Anfrage einreichen.")}</span></div>}
  </div>);
}

function MA({data,name,wi,setWi,updateWeek,antraege,setAntraege,hinweise,conf,setConf,msgs,setMsgs,lohn,setStammdaten,toast,onHome,qualis,setQualis,lnState,setLnState,ist,setIst,psaq,setPsaq,anwesen,setAnwesen,verf,setVerf,ui,setUi,viewAs}){
  const[tab,setTab]=useState("plan");
  // n°303 · Wortlaut 162 — LA VUE EMPRUNTÉE REGARDE, ELLE N'AGIT PAS.
  // Une seule autorité : `roles.js#maAnsichtSchreibrecht`. Ce drapeau
  // descend dans TOUS les enfants qui écrivent ; l'affichage, lui, ne
  // change nulle part.
  const nurLesen=!maAnsichtSchreibrecht(viewAs).darfSchreiben;
  // Le mot qui dit pourquoi, quand un contrôle inerte est quand même
  // sollicité (clavier, lecteur d'écran, chemin détourné).
  const sperrHinweis=()=>toast(tt(MA_ANSICHT_SPERRWORT),"warn");
  const week=data.weeks[wi];
  // n°322 : la vue MITARBEITER compare déjà ses Einsätze par `gleicherName`
  // (l. 9004) ; son propre dossier, lui, se cherchait à l'octet près.
  const me=maByName(data.stammdaten,name);
  const abs=useMemo(()=>buildAbsences(antraege),[antraege]);
  const[modal,setModal]=useState(null);
  const[antrOeffne,setAntrOeffne]=useState(null); // signal ziel.bereich → ouvre le Fall dans Anträge (Wortlaut : la notif ouvre la partie concernée)
  const[schichtZiel,setSchichtZiel]=useState(null); // deep-link cloche → ouvre/agrandit le Schicht concerné (Wortlaut 18.07)
  // Deep-link QR matériel : ?mat=<id> scanné avec l'appareil photo → onglet Material.
  const[matDeepId,setMatDeepId]=useState(()=>{try{return new URLSearchParams(window.location.search).get("mat")||null;}catch{return null;}});
  const[matDeepUnit,setMatDeepUnit]=useState(()=>{try{const n=+new URLSearchParams(window.location.search).get("unit");return n>0?n:null;}catch{return null;}});
  useEffect(()=>{if(!matDeepId)return;setTab("material");
    try{const u=new URL(window.location.href);u.searchParams.delete("mat");u.searchParams.delete("unit");window.history.replaceState({},"",u.pathname+u.search+u.hash);}catch{/* noop */}
  },[]);
  // Deep-link QR FAHRZEUG (?fz=<id>, Wortlaut 23.07) : scan → protocole
  // Übernahme/Rückgabe self-service, même quand le Manager n'est pas là.
  const[fzDeepId,setFzDeepId]=useState(()=>{try{return new URLSearchParams(window.location.search).get("fz")||null;}catch{return null;}});
  useEffect(()=>{if(!fzDeepId)return;setTab("profil");
    try{const u=new URL(window.location.href);u.searchParams.delete("fz");window.history.replaceState({},"",u.pathname+u.search+u.hash);}catch{/* noop */}
  },[]);
  const dispoUnread=msgs.filter(m=>m.maId===me?.id&&m.from==="dispo"&&!m.rm).length;
  // Badge « Mein Material » : matériel encore chez ce MA (à rapporter).
  const maMat=useMaterial();
  const maMatOffen=useMemo(()=>meinMaterial(maMat.inventar,maMat.bewegungen,name).length,[maMat.inventar,maMat.bewegungen,name]);
  // Recherche globale du Mitarbeiter (🔎 + Ctrl/Cmd+K) : mes Schichten, le
  // matériel, mes Anträge — navigation deep-link (semaine + Schicht en grand).
  const[maSuche,setMaSuche]=useState(false);
  useEffect(()=>{const onKey=(e)=>{if((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k"){e.preventDefault();setMaSuche(true);}};
    window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[]);
  const submit=async(typ,payload)=>{
    // n°303 : un Antrag déposé ici s'écrivait `akteur:<le salarié>,
    // rolle:"mitarbeiter"` (l. 8459-8462 avant correctif) — deux des huit
    // portes touchent de l'argent (Vorschuss, Kraftstoff). La garde est ICI,
    // avant le fichier, le journal ET la notification : un dépôt à moitié
    // fait laisserait une trace sans demande.
    if(nurLesen)return sperrHinweis();
    try{
      if(payload.fileAtt){const fid=uid();await saveFile(fid,payload.fileAtt);
        payload.fileId=fid;payload.fname=payload.fileAtt.name;delete payload.fileAtt;}
      const antragId="a"+Date.now();
      setAntraege([...antraege,{id:antragId,typ,name,status:"eingereicht",
        erstellt:new Date().toISOString(),...payload}]);
      setModal(null);
      // Bloc 2 (mission 48) : la CRÉATION est tracée aussi (date+heure complètes,
      // utilisateur, rôle, entité, documents joints).
      logEreignis({domaene:"antraege",aktion:"antrag_eingereicht",
        akteur:name,rolle:"mitarbeiter",nachher:"eingereicht",
        ref:{antragId,typ,name,von:payload.von||null,bis:payload.bis||null},
        dateien:payload.fileId?[payload.fileId]:null}).catch(e=>console.warn("[antrag] Verlauf",e));
      // AUDIT 24.07 : un Antrag depose n'alertait PERSONNE — il attendait qu'un
      // profil ouvre l'ecran. Pour une KRANKMELDUNG c'est le cas le plus grave :
      // il faut remplacer quelqu'un le matin meme. La demande part donc chez
      // celui qui decide, avec une priorite a la hauteur de l'urgence.
      // n°96 (06.08) : « les demandes de urlaub doivent également être reçues
      // par la verwaltung … verwaltung et lohn » — l'Urlaubsantrag part vers
      // les DEUX profils (la Verwaltung tient le Konto, le Lohn paie — n°63).
      const ANTRAG_ZIELE={krank:["dispo:einsatzleiter"],
        urlaub:["dispo:verwaltung","dispo:lohn","dispo:teamleiter","dispo:chefin"],
        // n°114 : le Vorschuss retombe AUSSI chez le Lohn — il doit le considérer.
        vorschuss:["dispo:verwaltung","dispo:lohn","dispo:teamleiter","dispo:chefin"],
        tausch:["dispo:einsatzleiter"]};
      const ANTRAG_WORT={krank:"Krankmeldung",urlaub:"Urlaubsantrag",
        vorschuss:"Vorschuss-Antrag",tausch:"Schichttausch-Antrag"};
      for(const[i,an]of(ANTRAG_ZIELE[typ]||["dispo:verwaltung"]).entries())
        notificationsRepository.sende({
          an,
          typ:"antrag_neu",prioritaet:typ==="krank"?"kritisch":"wichtig",
          id:"antrag:"+antragId+(i?":"+an.split(":")[1]:""),
          titel:"Neu: "+(ANTRAG_WORT[typ]||"Antrag"),
          text:name+(payload.von?` · ab ${payload.von}`:"")+(payload.bis?` bis ${payload.bis}`:"")
            +(payload.grund?` — ${payload.grund}`:""),
          ziel:{view:"antr"}}).catch(e=>console.warn("[antrag] notification",e));
      toast(typ==="krank"?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet");
    }catch(err){toast(err.message,"err");}};
  const bd=(()=>{const g=me?.geburtstag;if(!g)return null;
    const b=new Date(g);if(isNaN(b))return null;const t=new Date();
    return(t.getDate()===b.getDate()&&t.getMonth()===b.getMonth())?{age:t.getFullYear()-b.getFullYear()}:null;})();
  // n°303 : le seul fait d'OUVRIR la vue empruntée un jour d'anniversaire
  // déposait un message dans sa boîte. Même famille que le n°302 : une visite
  // n'est pas un geste. Le vœu n'est pas perdu — il naîtra quand LUI ouvrira
  // son app (la garde `msgs.some(idb)` le rend idempotent).
  useEffect(()=>{if(!bd||!me||nurLesen)return;
    const idb="bday-"+me.id+"-"+new Date().getFullYear();
    if(msgs.some(m=>m.id===idb))return;
    setMsgs([...msgs,{id:idb,maId:me.id,name:me.name,from:"dispo",von:"Josan-Bahnbetrieb",topic:"allgemein",
      text:"🎂 "+tt("Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.")+" 🎉",
      ts:new Date().toISOString(),rd:false,rm:false}]);
  },[!!bd]);
  return(<div className="maapp">
    {bd&&<div className="bday-banner">🎂 {tt("Alles Gute zum Geburtstag")}, {(me?.name||"").split(" ")[0]}! 🎉</div>}
    <header className="mahead">
      <div className="mahead-l"><LogoChip h={24}/>
        <div><div className="ma-name">{name}</div><div className="ma-sub">Josan-Bahnbetrieb</div></div></div>
      <div className="mahead-r">
        <select className="lang-sel ma-lang" disabled={nurLesen}
          title={nurLesen?tt(MA_ANSICHT_SPERRWORT):tt("Sprache / Language")} value={me?.sprache||"de"}
          onChange={e=>{if(nurLesen)return sperrHinweis();const v=e.target.value;
            setStammdaten({...data.stammdaten,mitarbeiter:data.stammdaten.mitarbeiter.map(x=>x.id===me?.id?{...x,sprache:v}:x)});}}>
          {LANGS.map(([k])=><option key={k} value={k}>{{de:"🇩🇪",fr:"🇫🇷",en:"🇬🇧",tr:"🇹🇷",pl:"🇵🇱",ro:"🇷🇴"}[k]} {k.toUpperCase()}</option>)}</select>
        <button className="iconbtn" title={tt("Suchen")} onClick={()=>setMaSuche(true)}>🔎</button>
        <button className="iconbtn" title={tt("Hell / Dunkel")} onClick={()=>setUi({...ui,theme:ui.theme==="dunkel"?"hell":"dunkel"})}>{ui.theme==="dunkel"?"☀️":"🌙"}</button>
        {/* P2 : cloche unifiée du Mitarbeiter — le ziel ouvre l'onglet ET la partie concernée (Wortlaut 17.07) */}
        {/* n°302 : la cloche n'accuse une lecture que si c'est LUI qui lit
            (`roles.js#maAnsichtLesequittung`). Les actes de la cloche —
            Bestätigen/Ablehnen — ne sont PAS touchés : leur droit est une
            question ouverte, la quittance de lecture n'en est pas une. */}
        {me&&<NotificationBell who={{art:"ma",id:me.id}} toast={toast}
          quittiert={maAnsichtLesequittung(viewAs).quittiert}
          // Audit 23.07 : Bestätigen/Ablehnen dans la cloche écrit la VRAIE
          // Bestätigung (même chemin que le tri-état du Plan) — fini la notif
          // « répondue » pendant que l'Einsatzplanung voit encore offen.
          onEntscheidung={async(n,kind)=>{
            // n°303 : Bestätigen/Ablehnen de la cloche écrit la VRAIE
            // Bestätigung (`akteur:<le salarié>, quelle:"app"`). Wortlaut 162 :
            // « pas de Bestätigung/Ablehnen ». La procuration reste celle de la
            // l.167 — l'Einsatzplanner, depuis SON écran.
            if(nurLesen){sperrHinweis();return false;}
            try{
              const z=(n&&n.ziel)||{};
              // Notif générique (pas de Schicht précise, ex. seeds/anciennes) →
              // simple accusé de notification, comme avant.
              if(z.block==null||z.tag==null)return true;
              const idx=z.weekTag?data.weeks.findIndex(w=>w.tag===z.weekTag):(z.wi!=null?z.wi:-1);
              const w=idx>=0?data.weeks[idx]:null;
              const e=w?weekEinsaetze(w).find(x=>x.block===z.block&&x.tag===z.tag&&gleicherName(x.name,name)):null;
              if(!e){toast(tt("Diese Schicht steht nicht mehr im Plan."),"err");return false;}
              // AUDIT 06.08 (JOSAN-P1-023) — le Cahier §2 : « apres la fin de la
              // Schicht, le Mitarbeiter ne peut plus la confirmer lui-meme ;
              // seule l'Einsatzleitung peut faire une confirmation retroactive ».
              // La regle vit dans `selbstAntwortErlaubt` et n'etait appliquee QUE
              // dans le hook (bestaetigung/hooks.js:58). Cette cloche-ci appelle
              // le repository DIRECTEMENT : elle court-circuitait le verrou, et le
              // salarie pouvait confirmer trois jours apres coup une Schicht qu'il
              // n'avait peut-etre pas faite. Meme famille que le n°75.
              if(!selbstAntwortErlaubt(e,w.monday)){
                toast(tt("Die Schicht ist vorbei — nachtraeglich bestaetigt nur die Einsatzleitung."),"err");
                return false;}
              // Test final 09.08 §4 : un refus part DIRECTEMENT au niveau
              // « ersatz » — le motif est donc obligatoire. Le repository
              // refuserait de toute façon (ablehnungGrundFehler) ; on le dit
              // ici pour que le Mitarbeiter ne perde pas son geste.
              let grund=null;
              if(kind==="ablehnen"){
                // La boîte de la maison, pas la fenêtre du navigateur : sur un
                // téléphone de chantier, le prompt système est illisible et se
                // referme d'un geste. Ici le bouton reste FERMÉ tant que le
                // motif manque — le refus ne peut plus se perdre en route.
                const a=await frage({titel:tt("Schicht ablehnen?"),
                  text:`${e.baustelle||"—"}${e.uhrzeit?" · "+e.uhrzeit:""}`,
                  details:tt("Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen."),
                  eingabe:{label:"Grund der Ablehnung (Pflicht) — die Einsatzleitung muss Ersatz finden",pflicht:true,mehrzeilig:true},
                  okLabel:tt("Ablehnen")});
                if(!a.ok)return false;
                grund=a.text.trim();
              }
              await bestaetigungRepository.antwort({tag:w.tag,name:e.name,monday:w.monday,
                schichtKey:bstKey(e),status:kind==="ablehnen"?"abgelehnt":"bestaetigt",grund,
                snap:bstSchnappschuss(e,w.monday),alleSchichten:bstAlleSchichten(w,e.name),
                zuweisungId:e.zuweisungId||null,baustelle:e.baustelle,
                ziel:{weekTag:w.tag,bi:e.block,tag:e.tag}});
              queryClient.invalidateQueries({queryKey:["bestaetigung",w.tag]});
              toast("✓ "+(kind==="ablehnen"?tt("Abgelehnt — die Einsatzplanung wurde informiert"):tt("Schicht bestätigt")));
              return true;
            }catch(err){toast(tt(err.message),"err");return false;}
          }}
          onOpen={(n)=>{const z=n&&n.ziel;if(!z)return;if(z.tab)setTab(z.tab);
            // n°205 : une notification pouvait viser un `bereich` (un panneau)
            // mais JAMAIS un `modal` — or la moitie des demandes du
            // Mitarbeiter sont des modals. « Oeffnen » tombait donc dans le
            // vide, sans erreur, sur un onglet qui ne portait pas la reponse.
            if(z.bereich||z.modal)setAntrOeffne({bereich:z.bereich,modal:z.modal,t:Date.now()});
            // Notif dynamique : ouvrir la bonne semaine + agrandir le Schicht concerné (avec qui je suis eingeplant)
            const idx=z.weekTag?data.weeks.findIndex(w=>w.tag===z.weekTag):(z.wi!=null?z.wi:-1);
            if(idx>=0&&data.weeks[idx])setWi(idx);
            if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});}}/>}
        <Avatar id={me?.id} name={name} size={36}/>
        {/* n°297 : la SEULE sortie de cet ecran. En `viewAs` elle ne deconnecte
            personne — elle rend la main a la Disposition (App l. 1036). Elle lit
            donc le drapeau qui decide de son acte, et le dit : mot ET dessin. */}
        {(()=>{const a=maAnsichtAustritt(viewAs);
          return <button className="iconbtn" title={tt(a.titel)} onClick={onHome}>{I[a.ikone]}</button>;})()}
        </div></header>
    <nav className="tabbar">
      {[["plan",tt("Plan"),I.plan],["stunden",tt("Stunden"),I.clock],["chat",tt("Chat"),I.chat],["material",tt("Material"),I.box],["antr",tt("Anträge"),I.inbox],["profil",tt("Profil"),I.user]].map(([id,l,ic])=>(
        <button key={id} className={tab===id?"on":""} onClick={()=>setTab(id)}>{ic}<span>{l}</span>
          {id==="chat"&&dispoUnread>0&&<i className="tab-badge">{dispoUnread}</i>}
          {id==="material"&&maMatOffen>0&&<i className="tab-badge">{maMatOffen}</i>}</button>))}
    </nav>
    <div className="macontent">
      {/* n°303 · Wortlaut 162 — « masqués ou inertes, AVEC UN MOT QUI DIT
          POURQUOI ». Le mot est ici, une fois, en haut de l'écran : il nomme
          ce qui reste (tout l'affichage) et où l'on agit (son propre écran,
          sous son propre nom — l.167 et clause ②). */}
      {nurLesen&&<div className="ma-nurlesen no-print" role="status">
        <b>{tt("👁 Nur-Ansicht")}</b>
        <span>{tt("Du siehst diese App mit den Augen des Mitarbeiters. Alles bleibt sichtbar — gespeichert wird in seinem Namen nichts. Handeln kannst du von deinem eigenen Bildschirm aus, unter deinem Namen.")}</span>
      </div>}
      {/* n°110 : LE GROS WARNUNG du Mitarbeiters — LN et Tankbeleg. */}
      {tab==="plan"&&<MaGrosseWarnung data={data} name={name} me={me}/>}
      {tab==="plan"&&<MaPlan data={data} name={name} wi={wi} setWi={setWi} week={week} me={me}
        hinweise={hinweise} conf={conf} setConf={setConf} abs={abs} toast={toast} msgs={msgs} setMsgs={setMsgs}
        lnState={lnState} setLnState={setLnState} ist={ist} setIst={setIst} psaq={psaq} setPsaq={setPsaq}
        anwesen={anwesen} setAnwesen={setAnwesen} schichtZiel={schichtZiel} nurLesen={nurLesen}/>}
      {tab==="stunden"&&<MaStunden data={data} name={name}/>}
      {tab==="chat"&&<MaChat data={data} name={name} me={me} msgs={msgs} setMsgs={setMsgs} toast={toast} viewAs={viewAs} nurLesen={nurLesen}/>}
      {tab==="antr"&&<MaAntraege antraege={antraege} name={name} setModal={setModal} me={me} data={data} toast={toast} setLnState={setLnState} oeffne={antrOeffne} nurLesen={nurLesen}
        /* n°243 : « ramene a l'etape manquante » — le Plan, sur la bonne
           semaine, la Schicht depliee. Meme trajet que la notification. */
        zurSchicht={(z)=>{const idx=z&&z.weekTag?data.weeks.findIndex(w=>w.tag===z.weekTag):-1;
          if(idx>=0)setWi(idx);
          if(z&&z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});
          setTab("plan");}}/>}
      {tab==="material"&&<MaterialMaBereich maName={name} maId={me?.id} weeks={data.weeks} toast={toast}
        openId={matDeepId} openEinheit={matDeepUnit} onOpenConsumed={()=>{setMatDeepId(null);setMatDeepUnit(null);}} updateWeek={updateWeek} nurLesen={nurLesen}/>}
      {tab==="profil"&&<MaProfil me={me} data={data} lohn={lohn} setStammdaten={setStammdaten} toast={toast} qualis={qualis} setQualis={setQualis} verf={verf} setVerf={setVerf} antraege={antraege} viewAs={viewAs} nurLesen={nurLesen}/>}
      {/* Wortlaut 23.07 : Mein Fahrzeug (Übernahme/Rückgabe par QR + Panne melden).
          Rendu hors condition de tab pour que le SCAN ouvre le protocole partout. */}
      <MaFahrzeugPanel me={me} toast={toast} sichtbar={tab==="profil"}
        fzDeepId={fzDeepId} onFzConsumed={()=>setFzDeepId(null)} nurLesen={nurLesen}/>
      {/* Konzept 07.08 §10 : le Mitarbeiter voit SA Unterkunft — adresse,
          période, contact. JAMAIS les finances (loyers, contrats, Zahlungen). */}
      {tab==="profil"&&<MaUnterkunftPanel me={me} name={name} toast={toast} nurLesen={nurLesen}/>}
      {/* Konzept FG 07.08 §12 : le Mitarbeiter voit SA Fahrgemeinschaft —
          Treffpunkt, heure, conducteur/passagers. Jamais les coûts internes
          ni les adresses privées des autres. */}
      {tab==="profil"&&<MaFahrgemeinschaftPanel me={me} name={name} toast={toast} nurLesen={nurLesen}/>}
    </div>
    {maSuche&&<MaSearch data={data} name={name} antraege={antraege} onClose={()=>setMaSuche(false)}
      onNavigate={(zielTab,z)=>{if(zielTab)setTab(zielTab);
        if(zielTab==="plan"&&z){if(z.wi!=null&&data.weeks[z.wi])setWi(z.wi);
          if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});}
        // n°300 : côté salarié aussi — sa recherche résout l'unité, son écran
        // doit s'ouvrir dessus.
        if(zielTab==="material"&&z&&z.matId){setMatDeepId(z.matId);setMatDeepUnit(z.einheitNr||null);}}}/>}
    {modal&&<AntragModal typ={modal} maName={name} onClose={()=>setModal(null)} onSubmit={submit}
      shifts={nextShifts(data,name).slice(0,15)}/>}
    {/* n°303 : l'assistant de premier démarrage ÉCRIT ses Stammdaten (langue,
        contact d'urgence, `setupOk`). Sous des yeux étrangers il ne s'ouvre
        pas — sinon la visite consommerait son premier démarrage à sa place. */}
    {me&&!me.setupOk&&!nurLesen&&<FirstLogin me={me} sd={data.stammdaten} setStammdaten={setStammdaten} toast={toast}/>}
  </div>);
}

// ---------- MA · MEIN FAHRZEUG (Wortlaut 23.07) ----------
//  Section Profil + protocole self-service par QR (?fz=<id>) : Übernahme/
//  Rückgabe signés sur le téléphone quand le Manager n'est pas là, et
//  « Panne melden » (le Fuhrpark-Manager estime ensuite les frais).
// Konzept 07.08 §10 — MEINE UNTERKUNFT : où je dors, depuis quand, qui
// appeler, et un bouton « Problem melden » (chauffage, clés, place…) qui
// prévient Verwaltung + Einsatzleitung. AUCUN chiffre d'argent ici.
function MaUnterkunftPanel({me,name,toast,nurLesen=false}){
  const ukQ=useQuery({queryKey:UNTERKUNFT_QK,queryFn:()=>unterkunftRepository.liste()});
  const heute=isoDay(new Date());
  const uh=maUnterkunftAm(ukQ.data||[],me?.id||name,heute)
    ||maUnterkunftAm(ukQ.data||[],name,heute);
  // n°303 : le signalement part sous SON nom (`${name}: …`) chez la Verwaltung
  // et l'Einsatzleitung. L'adresse et le contact, eux, restent affichés.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const problemMelden=async()=>{
    if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
    const a=await frage({titel:tt("Problem in der Unterkunft melden"),gefahr:false,
      text:uh?uh.unterkunft.name:undefined,
      eingabe:{label:"Was ist das Problem? (Heizung, Schlüssel, Platz, Sauberkeit …)",pflicht:true,mehrzeilig:true},
      okLabel:tt("Melden")});
    if(!a.ok)return;
    const text=a.text;
    try{await unterkunftProblemMelden({unterkunftId:uh?uh.unterkunft.id:null,
      text:`${name}: ${text}`},name);
      // n°53 (suite) : la liste des destinataires a changé — le message doit
      // dire QUI a réellement été prévenu, sinon il ment au Mitarbeiter sur ce
      // qui vient de se passer. Il se lit désormais DANS la liste, pas à côté :
      // ajouter un destinataire sans toucher ce texte redeviendrait un
      // mensonge silencieux.
      toast&&toast("✓ "+tt("Gemeldet — informiert:")+" "
        +UNTERKUNFT_PROBLEM_EMPFAENGER.map(d=>tt(DROLE_LABEL[d]||d)).join(", "));}
    catch(e){toast&&toast(tt(e.message),"err");}};
  return(<Sec n="🏠" t={tt("MEINE UNTERKUNFT")}
    sub={tt("Wo du untergebracht bist — Zeitraum und Kontakt. Fragen zur Unterkunft: an die Verwaltung.")}>
    {uh?(()=>{const u=uh.unterkunft,b=uh.belegung||{};
      return(<div className="kf-item blau">
        <div className="kf-item-h"><b className="kf-item-t">🏠 {u.name}</b>
          <span className="grow"/><span className="kf-chip blau">{tt("aktuell")}</span></div>
        <div className="uk-fakten" style={{marginTop:6}}>
          {u.adresse&&<span>📍 {u.adresse}</span>}
          <span>📆 {b.von||"?"} → {b.bis||tt("offen")}</span>
          {u.baustelle&&<span>🏗 {u.baustelle}</span>}
          {u.kontakt&&<span>☎ {u.kontakt}</span>}
        </div>
        <div className="kf-lt-akt" style={{marginTop:8}}>
          <button className="btn-ghost sm" {...gesperrt} onClick={problemMelden}>⚠ {tt("Problem melden")}</button>
        </div>
      </div>);})()
      :<div>
        <div className="hint">{tt("Aktuell ist dir keine Unterkunft zugeordnet.")}</div>
        <div className="kf-lt-akt" style={{marginTop:8}}>
          <button className="btn-ghost sm" {...gesperrt} onClick={problemMelden}>⚠ {tt("Problem melden")}</button>
        </div>
      </div>}
  </Sec>);
}

// Konzept FG 07.08 §12 — MEINE FAHRGEMEINSCHAFT : avec qui, dans quel
// véhicule, à quelle heure, où (Treffpunkt — jamais les adresses privées
// des autres). Signaler ou refuser AVEC MOTIF (§13) ; le refus n'annule
// jamais la Schicht, seulement la Fahrgemeinschaft.
function MaFahrgemeinschaftPanel({me,name,toast,nurLesen=false}){
  // n°303 : « Ich komme », le signalement et le refus écrivent tous trois sous
  // SON nom. Le trajet, l'heure et le Treffpunkt restent affichés.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const fgQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn:()=>fahrgemeinschaftenRepository.liste()});
  const heuteIso=isoDay(new Date());
  const ich=(x)=>x&&((me?.id&&x.maId===me.id)||clean(x.name)===clean(name));
  const meine=(fgQ.data||[])
    .filter(f=>(f.status==="Bestätigt"||f.status==="Problem")&&f.datum>=heuteIso
      &&(ich(f.fahrer)||(f.mitfahrer||[]).some(ich)))
    .sort((a,b)=>String(a.datum).localeCompare(String(b.datum)))
    .slice(0,4);
  // Le paramètre s'appelait `frage` : il masquait la boîte de la maison dans
  // toute cette portée. Renommé — deux choses différentes ne portent pas le
  // même nom, surtout quand l'une est une question et l'autre son mécanisme.
  const melden=async(f,typ,fragetext)=>{
    if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
    const a=await frage({titel:tt("Problem melden"),gefahr:false,
      text:`${f.baustelle||"—"} · ${f.datum||""}`,
      eingabe:{label:fragetext,pflicht:true,mehrzeilig:true},okLabel:tt("Melden")});
    if(!a.ok)return;
    const text=a.text;
    try{
      await fgProblemRepository.melden({fgId:f.id,typ,
        text:`${name} (${f.baustelle} ${f.datum}): ${text}`},name);
      // n°53 (suite) — MÊME MENSONGE QUE CÔTÉ UNTERKUNFT, ET JE N'AVAIS
      // CORRIGÉ QU'UN DES DEUX. Ce texte ne nommait que l'Einsatzleitung alors
      // que la Fahrgemeinschaft est prévenue depuis le n°53. Il se lit
      // désormais DANS la liste : les deux messages ont maintenant la même
      // règle, et aucun ne peut vieillir seul.
      toast&&toast("✓ "+tt("Gemeldet — informiert:")+" "
        +FG_PROBLEM_EMPFAENGER.map(d=>tt(DROLE_LABEL[d]||d)).join(", "));
    }catch(e){toast&&toast(tt(e.message),"err");}};
  return(<Sec n="🚗" t={tt("MEINE FAHRGEMEINSCHAFT")}
    sub={tt("Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.")}>
    {meine.length?meine.map(f=>{const binFahrer=ich(f.fahrer);
      return(<div key={f.id} className="kf-item blau">
        <div className="kf-item-h"><b className="kf-item-t">🚗 {f.baustelle} · {f.datum}</b>
          <span className="grow"/>
          <span className={"kf-chip "+(f.status==="Problem"?"rot":"blau")}>
            {f.status==="Problem"?tt("Problem"):binFahrer?tt("du fährst"):tt("du fährst mit")}</span></div>
        <div className="uk-fakten" style={{marginTop:6}}>
          {(f.abfahrtZeit||f.uhrzeit)&&<span>🕓 {tt("Abfahrt")}: {f.abfahrtZeit||f.uhrzeit}</span>}
          {f.treffpunkt&&(()=>{const t=treffpunktTeile(f.treffpunkt);return(
            <span className="tp-zeile">📍 {tt("Treffpunkt")}: {t.text}
              {t.url&&<a className="tp-link" href={t.url} target="_blank" rel="noreferrer">🗺 {tt(treffpunktLinkLabel(t.host))}</a>}
            </span>);})()}
          {f.kennzeichen&&<span>🚙 {f.kennzeichen}</span>}
          {binFahrer
            ?<span>🧑‍🤝‍🧑 {tt("Mitfahrer")}: {(f.mitfahrer||[]).map(m=>m.name).join(", ")||"—"}</span>
            :<span>👤 {tt("Fahrer")}: {(f.fahrer||{}).name||"—"}</span>}
        </div>
        <div className="kf-lt-akt" style={{marginTop:8,flexWrap:"wrap",gap:6}}>
          {/* §22 : confirmer la réception — « je sais, je viens ». */}
          {!(f.empfangen||{})[me?.id||clean(name)]&&f.status==="Bestätigt"&&
            <button className="btn-ghost sm" {...gesperrt} onClick={async()=>{
              if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
              try{await fahrgemeinschaftenRepository.empfangBestaetigen(f.id,{maId:me?.id,name},name);
                toast&&toast("✓ "+tt("Bestätigt — gute Fahrt!"));}
              catch(e){toast&&toast(tt(e.message),"err");}}}>✓ {tt("Ich komme")}</button>}
          {/* ============================================================
              04.09.2026, ronde ABC — « ICH KOMME » ÉTAIT TERMINAL PAR PERSONNE.
              `empfangBestaetigen` écrit `empfangen[maId]` et RIEN dans tout le
              dépôt ne le lève : le bouton disparaissait, et avec lui toute
              possibilité de dire « finalement je ne peux pas ». L'homme qui
              s'était engagé la veille, et à qui un enfant tombe malade le
              matin, n'avait plus que le bouton « Problem melden » — qui met la
              Fahrgemeinschaft entière en « Problem » et accuse le trajet au
              lieu de dire un fait simple. Un engagement qui ne se reprend pas
              n'est pas un engagement, c'est un piège.
              LE MOTIF EST OBLIGATOIRE : le conducteur doit savoir s'il attend
              ou s'il part. La porte `empfangZurueckziehen` appartient au
              territoire `fahrgemeinschaft` ; tant qu'elle n'est pas posée, le
              bouton ne se monte pas (le `typeof` ci-dessous) — un bouton qui
              promet une écriture qui n'aura pas lieu est pire que pas de
              bouton. ============================================================ */}
          {!!(f.empfangen||{})[me?.id||clean(name)]&&f.status==="Bestätigt"&&
            typeof fahrgemeinschaftenRepository.empfangZurueckziehen==="function"&&
            <button className="btn-ghost sm" {...gesperrt} onClick={async()=>{
              if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
              const a=await frage({titel:tt("Zusage zurückziehen?"),gefahr:false,
                text:`${f.baustelle||"—"} · ${f.datum||""}`,
                details:tt("Der Fahrer erfährt sofort, dass er nicht mehr auf dich wartet. Deine Schicht bleibt davon unberührt."),
                eingabe:{label:tt("Warum kannst du doch nicht mitfahren? (Pflicht)"),pflicht:true,mehrzeilig:true},
                okLabel:tt("Zurückziehen")});
              if(!a||!a.ok)return;
              try{await fahrgemeinschaftenRepository.empfangZurueckziehen(f.id,{maId:me?.id,name},a.text,name);
                toast&&toast("✓ "+tt("Zusage zurückgezogen — der Fahrer ist informiert."));}
              catch(e){toast&&toast(tt(e&&e.message||"Fehler"),"err");}}}>↩ {tt("Doch nicht mitfahren")}</button>}
          <button className="btn-ghost sm" {...gesperrt} onClick={()=>melden(f,"sonstiges",
            tt("Was ist das Problem? (Verspätung, Treffpunkt, Fahrzeug …)"))}>⚠ {tt("Problem melden")}</button>
          {!binFahrer&&<button className="btn-ghost sm" {...gesperrt} onClick={async()=>{
            if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
            const a=await frage({titel:tt("Nicht mitfahren?"),
              text:`${f.baustelle||"—"} · ${f.datum||""}`,
              details:tt("Die Fahrgemeinschaft geht danach auf „Problem“ — die Schicht selbst bleibt bestehen."),
              eingabe:{label:"Warum kannst du nicht mitfahren? (Pflicht — die Planung organisiert neu)",pflicht:true,mehrzeilig:true},
              okLabel:tt("Absagen")});
            if(!a.ok)return;
            const text=a.text;
            try{
              await fgProblemRepository.melden({fgId:f.id,typ:"passagier_offen",
                text:`${name} (${f.baustelle} ${f.datum}): ${text}`},name);
              // §13 : le refus met la FG « à revoir » — la Schicht, elle, ne bouge pas.
              await fahrgemeinschaftenRepository.statusSetzen(f.id,"Problem",name,text);
              toast&&toast("✓ "+tt("Gemeldet — die Einsatzleitung organisiert neu"));
            }catch(e){toast&&toast(tt(e.message),"err");}}}>
            ✗ {tt("Kann nicht mitfahren")}</button>}
        </div>
      </div>);})
      :<div className="hint">{tt("Aktuell bist du in keiner bestätigten Fahrgemeinschaft.")}</div>}
  </Sec>);
}

function MaFahrzeugPanel({me,toast,sichtbar,fzDeepId,onFzConsumed,nurLesen=false}){
  const fp=useFuhrpark();
  const[sheetFz,setSheetFz]=useState(null);
  // n°303 : le protocole Übernahme/Rückgabe se SIGNE au nom du salarié, et la
  // panne comme la demande de véhicule partent de lui. Le véhicule qui lui est
  // attribué reste affiché.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  useEffect(()=>{
    if(!fzDeepId||fp.laedt||nurLesen)return;
    const f=(fp.fahrzeuge||[]).find(x=>x.id===fzDeepId);
    if(f)setSheetFz(f);
    else if(fp.fahrzeuge&&fp.fahrzeuge.length)toast&&toast(tt("Fahrzeug nicht gefunden"),"err");
    if(fp.fahrzeuge&&fp.fahrzeuge.length)onFzConsumed&&onFzConsumed();
  },[fzDeepId,fp.laedt,fp.fahrzeuge]);
  const meins=(fp.fahrzeuge||[]).find(f=>f.mitarbeiterId===me?.id)||null;
  const panneMelden=async(fz)=>{
    if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
    const a=await frage({titel:tt("Panne melden"),gefahr:false,
      text:`${fz.kennzeichen||""}${fz.modell?" · "+fz.modell:""}`.trim()||undefined,
      eingabe:{label:"Was ist kaputt / was ist passiert? (Pflicht — der Fuhrpark schätzt danach die Reparaturkosten)",pflicht:true,mehrzeilig:true},
      okLabel:tt("Melden")});
    if(!a.ok)return;
    const b=a.text;
    try{await fp.panneMelden({fahrzeugId:fz.id,maId:me?.id,maName:me?.name,beschreibung:b});
      toast&&toast("✓ "+tt("Panne gemeldet — der Fuhrpark wurde benachrichtigt"));}
    catch(e){toast&&toast(tt(e.message),"err");}};
  // Wortlaut 23.07 (10) : le MA peut DEMANDER un véhicule au Fuhrpark.
  const fahrzeugAnfragen=async()=>{
    if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");
    const a=await frage({titel:tt("Fahrzeug anfragen"),gefahr:false,
      eingabe:{label:"Wofür brauchst du ein Fahrzeug? (Zeitraum, Baustelle, Grund — Pflicht)",pflicht:true,mehrzeilig:true},
      okLabel:tt("Anfrage senden")});
    if(!a.ok)return;
    const g=a.text;
    try{await fp.fahrzeugAnfrageStellen({maId:me?.id,maName:me?.name,grund:g});
      toast&&toast("✓ "+tt("Fahrzeug-Anfrage gesendet — der Fuhrpark meldet sich"));}
    catch(e){toast&&toast(tt(e.message),"err");}};
  return(<>
    {sichtbar&&<Sec n="🚗" t={tt("MEIN FAHRZEUG")}
      sub={tt("Übernahme und Rückgabe finden im Betrieb statt — Protokoll in der App, Unterschrift auf dem Telefon. Ist der Fuhrpark-Manager nicht da: QR-Code am Fahrzeug scannen.")}>
      {meins?<div className="kf-item blau">
        <div className="kf-item-h"><b className="kf-item-t">🚗 {meins.kennzeichen}{meins.name?` · ${meins.name}`:""}</b>
          <span className="grow"/><span className="kf-chip blau">{tt("bei mir")}</span></div>
        <div className="kf-lt-akt" style={{flexWrap:"wrap",gap:6,marginTop:6}}>
          <button className="btn-ghost sm" {...gesperrt} onClick={()=>{if(nurLesen)return toast&&toast(tt(MA_ANSICHT_SPERRWORT),"warn");setSheetFz(meins);}}>📝 {tt("Rückgabe / Protokoll")}</button>
          <button className="btn-ghost sm" {...gesperrt} onClick={()=>panneMelden(meins)}>⚠ {tt("Panne melden")}</button>
          <button className="btn-ghost sm" {...gesperrt} onClick={fahrzeugAnfragen}>🙋 {tt("Fahrzeug anfragen")}</button>
        </div>
      </div>:<div>
        <div className="hint">{tt("Aktuell ist dir kein Fahrzeug zugeordnet — zum Übernehmen den QR-Code am Fahrzeug scannen.")}</div>
        <div className="kf-lt-akt" style={{marginTop:8}}>
          <button className="btn-prim" style={{width:"auto"}} {...gesperrt} onClick={fahrzeugAnfragen}>🙋 {tt("Fahrzeug anfragen")}</button>
        </div>
      </div>}
    </Sec>}
    {sheetFz&&<FahrzeugProtokollSheet fahrzeug={sheetFz} fp={fp} wer={me?.name||""}
      selbst maVorgabe={{id:me?.id,name:me?.name}} toast={toast} onClose={()=>setSheetFz(null)}/>}
  </>);
}

// ---------- MA · PLAN ----------
function MaPlan({data,name,wi,setWi,week,me,hinweise,conf,setConf,abs,toast,msgs,setMsgs,lnState,setLnState,ist,setIst,psaq,setPsaq,anwesen,setAnwesen,schichtZiel,nurLesen=false}){
  // n°303 · Wortlaut 162 — l'onglet Plan portait 17 boutons ARMÉS et aucun
  // `disabled` (recensement du 20.08). Ils deviennent inertes ; la semaine,
  // les Schichten, l'équipe, le Treffpunkt, la PSA, les statuts restent lus.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const sperrHinweis=()=>toast(tt(MA_ANSICHT_SPERRWORT),"warn");
  const lnFileRef=useRef();const[lnForm,setLnForm]=useState(null);
  // Deep-link cloche (Wortlaut 18.07) : ouvrir/agrandir le Schicht concerné et
  // montrer avec qui je suis eingeplant (l'équipe est déjà rendue en temps réel).
  useEffect(()=>{if(!schichtZiel||schichtZiel.block==null)return;
    const id=`mcard-${schichtZiel.block}-${schichtZiel.tag}`;
    setTimeout(()=>{const el=typeof document!=="undefined"&&document.getElementById(id);
      if(el){el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("mcard-flash");
        setTimeout(()=>el.classList.remove("mcard-flash"),1800);}},120);
  },[schichtZiel&&schichtZiel.t]);
  const[istOpen,setIstOpen]=useState({});
  const tol=+data.stammdaten.istToleranz||15;
  const upLn=async(ev)=>{const f=ev.target.files&&ev.target.files[0];ev.target.value="";
    if(nurLesen)return sperrHinweis();
    if(!f||!lnForm)return;
    const vo=lnForm.von<=lnForm.bis?lnForm.von:lnForm.bis,bi2=lnForm.von<=lnForm.bis?lnForm.bis:lnForm.von;
    // Tous les jours OÙ CE MA travaille sur cette Baustelle dans le Leistungszeitraum.
    const tage=[];for(let dd2=0;dd2<7;dd2++){const day=dayDate(week.monday,dd2);const iso=day?isoDay(day):null;
      if(!iso||iso<vo||iso>bi2)continue;
      if(eins.some(x=>x.block===lnForm.block&&x.tag===dd2))tage.push(dd2);}
    if(!tage.length)return toast(tt("Kein Einsatztag im Zeitraum"),"warn");
    try{const pf=await prepFile(f,1600);const fid=uid();await saveFile(fid,pf);
      const meta={st:"hochgeladen",fileId:fid,fname:pf.name,wer:name,quelle:"mitarbeiter",
        baustelle:lnForm.baustelle,anr:clean(lnForm.anr),von:vo,bis:bi2,tage,ts:new Date().toISOString()};
      const nn={...lnState};tage.forEach(dd2=>{nn[lnKey(week.tag,lnForm.block,dd2)]=meta;});setLnState(nn);
      toast(tt("LN hochgeladen — Danke!"));}catch(err){toast(err.message,"err");}
    setLnForm(null);};
  // ============================================================
  //  04.09.2026 — S20 · L'IST-ZEIT D'UN MOIS CLOS NE MENT PLUS.
  //
  //  MESURÉ (ronde 6) : `saveIst` écrivait `state:ist` sans jamais consulter
  //  `abschlussRepository.istGeschlossen`. Une correction arrivée le 3 octobre
  //  sur un jour de SEPTEMBRE modifiait un mois DÉJÀ PAYÉ — en silence, avec
  //  un toast qui disait « gespeichert » et un écran de paie qui ne bougeait
  //  plus. Deux mensonges d'un seul geste : l'homme croyait sa correction
  //  prise, et la paie ne la voyait jamais.
  //
  //  LE GESTE JUSTE N'EST PAS UN REFUS SEC. Le salarié a raison de corriger ;
  //  c'est le CHEMIN qui change. Le mois clos aiguille vers la Klärung de la
  //  paie — motif obligatoire, cas ouvert au nom du salarié, cloche chez
  //  `dispo:lohn`. La donnée métier de septembre reste intacte : c'est la
  //  paie qui tranchera, avec sa propre porte et son propre verrou.
  //
  //  La trace n°158 est celle de `lohnKlaerungRepository.anlegen`
  //  (`lohnklaerung_angelegt`, akteur = le salarié, grund = le motif saisi) :
  //  aucun code d'action neuf, aucune ligne écrite deux fois.
  // ============================================================
  const saveIst=async(e,dd,von,bis)=>{if(nurLesen)return sperrHinweis();
    if(!parseHM(von)||!parseHM(bis))return toast(tt("Zeiten im Format HH:MM"),"warn");
    const istN=netMinutes(von,bis);
    const st=Math.abs(istN-e.net)<=tol?"ok":"offen";
    const mon=dd?monthKey(dd):(e.date?monthKey(e.date):null);
    let zu=false;
    // On ne refuse jamais sur une ignorance : une lecture ratée laisse passer
    // la saisie ordinaire (le verrou du dépôt de paie reste derrière).
    try{zu=!!(mon&&await abschlussRepository.istGeschlossen(mon));}
    catch(err){console.warn("[ma] Abschluss-Stand",err);}
    if(zu){
      const a=await frage({titel:tt("Monat abgeschlossen — Korrektur anfragen?"),
        text:`${monthLabel(mon)} · ${e.baustelle||"—"} — ${von}–${bis}`,
        details:tt("Deine Ist-Zeit kann nach dem Monatsabschluss nicht mehr direkt geändert werden. Die Lohnabteilung prüft deine Korrektur."),
        eingabe:{label:tt("Grund (Pflicht)"),pflicht:true,mehrzeilig:true},
        okLabel:tt("Korrektur anfragen")});
      if(!a||!a.ok)return;
      try{
        await lohnKlaerungRepository.anlegen({name,monat:mon,schicht:e.id,
          grund:`${tt("Ist-Zeit-Korrektur nach Monatsabschluss")} · ${von}–${bis} (${tt("geplant")} ${fmtH(e.net)} h) — ${a.text}`},name);
        await notificationsRepository.sende({an:"dispo:lohn",typ:"lohn_klaerung",
          prioritaet:"wichtig",id:`ist-nach-abschluss:${e.id}`,
          titel:tt("Ist-Zeit nach Monatsabschluss"),
          text:`${name} · ${monthLabel(mon)} — ${a.text}`,ziel:{view:"lohn"}});
        toast(tt("Korrektur angefragt — die Lohnabteilung meldet sich."));
      }catch(err){toast(schreibFehlerText(err),"err");}
      return;
    }
    setIst({...ist,[e.id]:{von,bis,st,ts:new Date().toISOString(),plan:e.net}});
    toast(st==="ok"?tt("Ist-Zeit gespeichert (automatisch bestätigt)"):tt("Ist-Zeit gespeichert — Einsatzleitung prüft"));};
  const all=useMemo(()=>week?weekEinsaetze(week):[],[week]);
  // n°320 — LE SITE QUE L'ÉCRAN A DÉNONCÉ. `nextShifts` réparé, le bloc
  // « NÄCHSTE SCHICHT » revenait, et la SEMAINE restait vide : compteur
  // `0 Einsätze · 0:00 h`, aucune carte de jour, les sept jours déclarés
  // « Freie Tage » et « genieß die freie Zeit » écrit à un homme qui a trois
  // Schichten. Même asymétrie : `e.name` vient de la cellule (déjà `clean`),
  // `name` des Stammdaten (brut). Le banc n'aurait pas suffi — c'est le
  // rejeu à l'écran qui a montré que la famille n'était pas refermée.
  const eins=useMemo(()=>all.filter(e=>gleicherName(e.name,name)),[all,name]);
  // P2 : Bestätigung tri-état versionnée — remplace l'ancien bouton
  // « Wochenplan bestätigen » (state:conf reste la projection semaine :
  // l'entrée n'existe que si TOUTES les Schichten sont vertes).
  const best=useBestaetigung(week,name,{onLegacy:(alleGruen)=>{
    // n°303 : cette projection `state:conf` s'écrit au SEUL affichage de la
    // semaine — une visite ne doit rien déposer (même famille que le n°302).
    if(nurLesen)return;
    // n°323 : la MÊME clé de `state:conf` s'écrit ici avec le nom des
    // STAMMDATEN (session du salarié) et l. 4901 avec le nom de la CELLULE
    // (écran WhatsApp de la Disposition). Une espace de différence et ce
    // n'étaient plus la même entrée : la Disposition cochait « bestätigt » et
    // le salarié en déposait une SECONDE, fantôme, à côté.
    const k=wKey(week.tag,name);
    if(alleGruen&&!conf[k])setConf({...conf,[k]:new Date().toISOString()});
    else if(!alleGruen&&conf[k]){const n={...conf};delete n[k];setConf(n);}
  }});
  const[bstBusy,setBstBusy]=useState(false);
  // n°118 : le verrou SYNCHRONE des réponses en cours. `bstBusy` sert à
  // griser le bouton ; celui-ci empêche la rafale. Un `useRef` se met à jour
  // dans le tick même du clic — un `useState` attend le rendu suivant, et
  // c'est précisément l'intervalle où passaient les doublons.
  const bstLaufend=useRef(new Set());
  // ============================================================
  //  13.08 · DÉFAUT n°118 — UN GESTE, TROIS TRACES.
  //
  //  S-143 mesuré en production : trois clics rapides sur « ✓ Bestätigen »
  //  (FINALTEST-BAU-S143, samedi 15.08) ont produit TROIS écritures de
  //  `state:conf2`, `state:eventlog` et `state:notifv2`. Relevé après coup :
  //
  //      state:eventlog  → 3 lignes pour la même Schicht
  //      state:notifv2   → 4 notifications
  //
  //  La DÉCISION, elle, restait unique — l'écran affichait bien un seul
  //  « ✓ bestätigt ». Ce n'est donc pas la donnée qui est fausse : c'est le
  //  JOURNAL. L'Einsatzleitung recevait trois cloches pour une confirmation,
  //  et le Verlaufs — dont le seul métier est de dire qui a fait quoi —
  //  montrait trois actes là où il n'y en avait eu qu'un.
  //
  //  `disabled={busy}` existait déjà sur le bouton et ne suffisait pas :
  //  `setBstBusy(true)` est un état REACT, appliqué au rendu suivant. Les
  //  trois clics partent dans le même tick, tous avant ce rendu. Un verrou
  //  qui s'arme trop tard ne garde rien.
  //
  //  Le garde-fou doit donc être SYNCHRONE — posé à la première ligne du
  //  gestionnaire, avant le moindre `await`.
  // ============================================================
  const antworte=async(e2,status,grund)=>{
    if(nurLesen)return sperrHinweis();
    const schluessel=`${e2&&e2.tag}|${e2&&e2.block}|${e2&&e2.baustelle}|${status}`;
    if(bstLaufend.current.has(schluessel))return;   // même geste, déjà parti
    bstLaufend.current.add(schluessel);
    setBstBusy(true);
    try{await best.antworten(e2,status,grund);
      if(status==="abgelehnt"){const dd2=dayDate(week.monday,e2.tag);
        setMsgs([...msgs,{id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",
          text:`✕ ABGELEHNT · ${e2.baustelle} · ${tt(DAYS[e2.tag])}${dd2?" "+dateLabel(dd2):""}${grund?": "+grund:""}`,
          ts:new Date().toISOString(),rd:false,rm:true}]);}
      toast(status==="bestaetigt"?tt("Schicht bestätigt ✓")
        :status==="abgelehnt"?tt("Schicht abgelehnt — Einsatzleitung ist informiert")
        :tt("Als unsicher gespeichert"));}
    catch(err){toast(err.message,"err");}
    // On relâche la clé : un vrai second geste (changer d'avis, refuser après
    // avoir confirmé) doit rester possible. Ce verrou ferme la rafale, pas la
    // porte.
    finally{bstLaufend.current.delete(schluessel);setBstBusy(false);}};
  // n°118 : même rafale possible ici — « Ganze Woche bestätigen » touche
  // toutes les Schichten ouvertes d'un coup, donc trois clics feraient trois
  // fois le tour de la semaine.
  const wocheOk=async()=>{
    if(nurLesen)return sperrHinweis();
    if(bstLaufend.current.has("woche"))return;
    bstLaufend.current.add("woche");
    setBstBusy(true);
    try{const n=await best.wocheBestaetigen();
      if(n)toast(tt("Alle offenen Schichten bestätigt ✓"));}
    catch(err){toast(err.message,"err");}
    finally{bstLaufend.current.delete("woche");setBstBusy(false);}};
  const[open,setOpen]=useState({});
  const[prob,setProb]=useState(null);const[ptxt,setPtxt]=useState("");
  const sendProblem=()=>{if(nurLesen)return sperrHinweis();
    const t=clean(ptxt);if(!t||!me||!prob)return;
    const dd=prob.date?` ${dateLabel(prob.date)}`:"";
    setMsgs([...msgs,{id:uid(),maId:me.id,name,from:"ma",topic:"problem",
      text:`⚠ PROBLEM · ${prob.baustelle} · ${tt(DAYS[prob.tag])}${dd}: ${t}`,ts:new Date().toISOString(),rd:false,rm:true}]);
    setProb(null);setPtxt("");toast(tt("Problem gemeldet — Einsatzleitung & Cockpit sind informiert"));};
  const[notif,setNotif]=useState(typeof Notification!=="undefined"?Notification.permission:"unsupported");
  // n°323 : la sonde du banc a trouvé ce troisième fabricant de la même clé.
  // Il ne sert aujourd'hui qu'à préfixer un identifiant local (l. 9186), mais
  // une clé de personne ne se fabrique plus qu'à un seul endroit.
  const key=week?wKey(week.tag,name):"";
  const total=eins.filter(e=>e.wirk.zaehlt).reduce((s,e)=>s+e.net,0);
  const upcoming=useMemo(()=>nextShifts(data,name),[data,name]);
  const next=upcoming[0];const now=new Date();
  // n°303 : même famille que les DEUX gardes existantes (`🔔 BENACHRICHTIGUNGEN`
  // et `✱ Passwort ändern`, absentes sous `viewAs`) — la permission demandée
  // serait celle du navigateur du VISITEUR, pas celle du salarié.
  const askNotif=async()=>{if(nurLesen)return sperrHinweis();
    if(typeof Notification==="undefined")return;
    const p=await Notification.requestPermission();setNotif(p);
    if(p==="granted")toast(tt("Browser-Erinnerung aktiv"));};
  return(<>
    <div className="ma-week"><WeekPicker data={data} wi={wi} setWi={setWi}/>
      <span className="ma-hsum">{eins.length} {tt("Einsätze ·")} {fmtH(total)} h</span></div>
    {next&&(()=>{const diff=next.start-now;
      // ============================================================
      //  Test final 09.08 · S-077 (montage) — « IN 2 TAGEN » ET « In 3 Tagen »
      //  SUR LA MÊME CARTE, ET AUCUN DES DEUX N'ÉTAIT LE BON JOUR.
      //
      //  `Math.floor(diff/864e5)` mesure une DURÉE, pas une distance de jours.
      //  Mesuré sur l'écran de Daniel Hebinger, dimanche 23:55, pour une
      //  Schicht le mercredi 07:00 : la durée vaut 2 j 7 h, donc la carte
      //  titrait « IN 2 TAGEN » — c'est-à-dire mardi. Il est attendu mercredi.
      //
      //  Le cas dangereux est le voisin : une Schicht DEMAIN 06:00, regardée
      //  ce soir 23:00, ne laisse que 7 h — `dLeft` tombe à 0 et la carte
      //  annonce « HEUTE ». L'homme lit « aujourd'hui » la veille au soir.
      //
      //  La règle vit dans `lib/dates.js` (`tageBis`) — un seul endroit compte
      //  les jours, et il est testable sans React.
      // ============================================================
      const dLeft=tageBis(next.start,now);
      const u=dLeft<=0?"today":dLeft<=1?"d1":dLeft<=3?"d3":"far";
      return(<div className={"next-card "+u}>
        {/* Wilfrid, 09.08 : « ab heute c'est pas 3 jours ». Le nombre était juste
            — dimanche → mercredi FONT trois jours — mais la carte le posait à
            côté d'un décompte de durée (« in 2 Tagen 7 Std ») : deux nombres,
            deux règles, et au lecteur de deviner lequel désigne son jour de
            travail. À 23 h 57 le 3 devient 2 en trois minutes. Le hasard
            achevait la confusion : Mittwoch est AUSSI le 3ᵉ jour de la semaine,
            si bien que le compte paraissait partir du lundi.
            Au-delà de demain, la carte NOMME le jour. Un nom ne se recalcule
            pas à minuit et ne contredit aucun décompte. HEUTE et MORGEN
            restent : là, le mot est plus court que la date et tout aussi sûr. */}
        <div className="next-top"><span className="next-kick">{dLeft<=0?tt("HEUTE"):dLeft===1?tt("MORGEN"):`${tt(DAYS[(next.start.getDay()+6)%7])} ${dateLabel(next.start)}`} {tt("· NÄCHSTE SCHICHT")}</span>
          <span className="next-count">{fmtCountdown(diff)}</span></div>
        <div className="next-main"><b>{next.baustelle}</b><span>{next.uhrzeit} · {next.funktion}</span></div>
        {next.tp&&(()=>{const t=treffpunktTeile(next.tp);return(
          <div className="next-psa soft tp-zeile">📍 {t.text}
            {t.url&&<a className="tp-link" href={t.url} target="_blank" rel="noreferrer">🗺 {tt(treffpunktLinkLabel(t.host))}</a>}
          </div>);})()}
        {(u==="d1"||u==="today")&&<div className="next-psa">{tt("⚑ Bereitlegen:")} {psaFor(data.stammdaten,next.funktion).slice(0,3).map(tt).join(" · ")} …</div>}
        {/* Le seau « d3 » couvre 2 ET 3 jours : la phrase annonçait « In 3 Tagen »
            dans les deux cas — un nombre codé en dur, contredit par le titre de
            sa propre carte. Elle ne dit plus le nombre : il est déjà écrit deux
            fois au-dessus. Elle dit ce qu'il faut FAIRE. */}
        {u==="d3"&&<div className="next-psa soft">{tt("Einsatz rückt näher — Anfahrt & Ausrüstung prüfen.")}</div>}</div>);})()}
    <div className="wecker-row">
      <button className="btn-ics" onClick={()=>{downloadText(`Josan_Schichten_${slug(name)}.ics`,buildICS(name,data,hinweise),"text/calendar");toast(tt("Kalender geladen"));}}>
        {tt("⏰ Wecker laden (.ics)")}<small>{tt("3 Tage · 1 Tag · 2 Std vorher")}</small></button>
      <button className={"btn-notif "+(notif==="granted"?"on":"")} onClick={askNotif}
        title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} disabled={notif==="unsupported"||nurLesen}>
        {notif==="granted"?tt("🔔 Erinnerung aktiv"):tt("🔕 Browser-Erinnerung")}<small>{notif==="granted"?tt("solange App offen"):tt("antippen")}</small></button></div>
    {me?.start&&eins.some(e=>e.auto)&&<div className="autochip">{tt("🚗 Fahrzeug · Start:")} {me.start}</div>}
    {week&&(()=>{const freie=DAYS.map((day,d)=>({day,d,dd:dayDate(week.monday,d)}))
        .filter(x=>!eins.some(e=>e.tag===x.d)&&!isAbsent(abs,name,x.dd));
      return freie.length?(<div className="frei-strip">
        <span className="fs-l">🌿 {tt("Freie Tage:")}</span>
        {freie.map(x=>(<span key={x.d} className="fs-day">{tt(DAYS_S[x.d])} {x.dd?dateLabel(x.dd):""}</span>))}
      </div>):null;})()}
    {/* §3.4 : ce qui est arrive APRES « Ganze Woche bestaetigen » se nomme. */}
    {week&&(()=>{const ns=best.neueSeit();
      // n°222, BALAYAGE DE FAMILLE : ce bandeau comptait `offene` comme la
      // barre du bas — sur une semaine passée il annonçait « 2 Schichten
      // warten auf deine Antwort » et offrait un « ✓✓ Ganze Woche bestätigen »
      // que la commande refusait en silence. Il compte maintenant ce qui est
      // RÉELLEMENT dû ; les jours écartés sont nommés par la barre du bas.
      return <GanzeWocheLeiste anzahl={best.faellige.length} neue={ns.neue} gedecktAm={ns.am}
        busy={bstBusy||nurLesen} onAlle={wocheOk}/>;})()}
    <div className="mdays">
      {week?DAYS.map((day,d)=>{const list=eins.filter(e=>e.tag===d);
        const dd=dayDate(week.monday,d);const isToday=dd&&dd.toDateString()===now.toDateString();
        const a=isAbsent(abs,name,dd);
        if(!list.length&&!a)return null;
        return(<div key={d} className={"mday"+(isToday?" today":"")}>
          <div className="mday-h"><span className="mday-date"><b>{dd?String(dd.getDate()).padStart(2,"0"):"–"}</b><em>{tt(DAYS_S[d])}</em></span>
            <span className="mday-name">{tt(day)}{isToday&&<i className="today-dot">{tt("HEUTE")}</i>}</span>
            {a&&<span className="wchip blue">{a}</span>}</div>
          {list.map(e=>{const hw=hinweise[`${wi}_${e.block}`];const ok=key+"_"+e.id;
            // n°320, LE REVERS DE LA FAMILLE : l'exclusion de soi-même se
            // comparait aussi à l'octet près — mesuré à l'écran le 21.08,
            // « 👥 Mit: T4-MA-STORNO, T14-MA-B » : l'homme figurait dans la
            // liste de ses propres collègues.
            const kollegen=[...new Set(all.filter(x=>x.block===e.block&&x.tag===d&&!gleicherName(x.name,name)).map(x=>x.name))];
            const sak=sakraOf(week,e.block,d,data.stammdaten,all);
            const bst=best.statusVon(e);
            return(<div key={e.id} id={`mcard-${e.block}-${e.tag}`} className={"mcard"+(!e.wirk.zaehlt?" storno":"")+(e.wirk.zaehlt&&bst.st==="geaendert"?" bst-geaendert":e.wirk.zaehlt&&bst.st==="abgelehnt"?" bst-abgelehnt":"")}>
              <div className="mc-t"><b>{e.baustelle}</b><span className="mc-time">{e.uhrzeit}</span>
                {e.wirk.label&&<span className={"wchip "+(e.status==="Ausfallschicht bezahlt"?"amber":"red")}>{tt(e.wirk.label)}</span>}</div>
              <div className="mc-r"><span className="tagfn">{e.funktion}</span><span className="mc-k">{e.kunde}{e.anr?` · ${e.anr}`:""}</span></div>
              {e.tp&&(()=>{const t=treffpunktTeile(e.tp);return(
                <div className="mc-line tp-zeile">{tt("📍 Treffpunkt:")} {t.text&&<b>{t.text}</b>}
                  {t.url&&<a className="tp-link" href={t.url} target="_blank" rel="noreferrer">🗺 {tt(treffpunktLinkLabel(t.host))}</a>}
                </div>);})()}
              {e.ap&&<div className="mc-line">{tt("👤 Ansprechpartner:")} <b>{e.ap}</b></div>}
              {/* n°322 : sur un nom divergent, le Sakra se voyait annoncé comme
                  le Sakra de quelqu'un d'autre — avec son propre téléphone. */}
              {sak&&(gleicherName(sak.name,name)
                ?<div className="mc-sakra self">{tt("⭐ Du bist Sakra dieser Schicht (")}{sak.funktion})</div>
                :<div className="mc-sakra">{tt("⭐ Sakra:")} <b>{sak.name}</b>{sak.tel?` · +${sak.tel}`:""}</div>)}
              {kollegen.length>0&&<div className="mc-kollegen">{tt("👥 Mit:")} {kollegen.join(", ")}</div>}
              {hw&&<div className="mc-hinweis">⚑ {hw}</div>}
              {e.kritisch&&<div className="ma-warn">{tt("Einsatz als KRITISCH markiert — besondere Vorsicht.")}</div>}
              {/* n°303 : le tri-état (✓ Bestätigen · ? unsicher · ✕ Ablehnen)
                  écrit `akteur:<le salarié>, quelle:"app"`. Inerte sous des
                  yeux étrangers — le STATUT, lui, reste affiché. */}
              <SchichtBestaetigung e={e} status={bst} busy={bstBusy||nurLesen} onAntwort={antworte}/>
              {/* 04.09.2026 — n°160, LE CÔTÉ QUI MANQUAIT. La marque de
                  rectification n'était montée QUE dans la Dispo (mosaïque du
                  Wochenplan et Kasten). L'homme dont la valeur est démentie —
                  « war NICHT ausgefallen », « Storniert zurückgenommen » — ne
                  voyait JAMAIS la rectification : son écran continuait
                  d'afficher la valeur contestée, et lui d'en tirer sa paie.
                  C'est la dignité même du n°160 : celui qui subit l'écriture
                  doit apprendre qu'elle est contestée, avec le motif et
                  l'auteur. Rien à écrire ici — la marque LIT (verlauf.js:194
                  `richtigstellungenZu`), elle ne change rien, et elle porte
                  ses propres classes et ses propres mots. */}
              <RichtigstellungMarke bezug={{weekTag:week.tag,bi:e.block,tag:d}}/>
              <div className="mc-actions no-print">
                {treffpunktRoute(e.tp)&&<a className="linkbtn" href={treffpunktRoute(e.tp)} target="_blank" rel="noreferrer">{tt("🗺 Route")}</a>}
                {(()=>{const t=(e.ap||"").replace(/[^0-9+]/g,"");return t.length>=8?<a className="linkbtn" href={"tel:"+t}>{tt("📞 Ansprechpartner")}</a>:null;})()}
                {isToday&&(()=>{const a=anwesen[e.id];
                  return(<span className="anw-btns">
                    {[["unterwegs","🚗"],["vorort","🟢"],["feierabend","🏁"]].map(([s,ic])=>(
                      <button key={s} className={"anw"+(a&&a.st===s?" on":"")} {...gesperrt}
                        onClick={()=>{if(nurLesen)return sperrHinweis();setAnwesen({...anwesen,[e.id]:{st:s,ts:new Date().toISOString(),name}});}}>{ic} {s==="vorort"?tt("vor Ort"):tt(s)}</button>))}
                  </span>);})()}
              </div>
              {/* Bloc 7 (mission 48) : « Le SAKRA doit pouvoir signaler les
                  présences et les absences réelles » — de TOUTE son équipe,
                  à la fin de la Schicht. Écrit les mêmes clés anwesen que le
                  panneau de contrôle de l'Einsatzleitung. */}
              {/* n°322 : la ligne SUIVANTE posait déjà la question par
                  `gleicherName`. Celle-ci, sur la même paire, à l'octet. */}
              {isToday&&sak&&gleicherName(sak.name,name)&&(()=>{
                const team=all.filter(x=>x.block===e.block&&x.tag===d&&!gleicherName(x.name,name));
                if(!team.length)return null;
                return(<div className="mc-team-meldung no-print">
                  <div className="fns"><b>⭐ {tt("Team melden (Sakra):")}</b> {tt("wer war wirklich da?")}</div>
                  {team.map(k2=>{const a2=anwesen[k2.id];const st2=a2&&(typeof a2==="object"?a2.st:a2);
                    return(<div key={k2.id} className="mc-team-row">
                      <span>{k2.name} <em className="tagfn">{k2.funktion}</em></span>
                      <span className="anw-btns">
                        {[["anwesend","🟢"],["abwesend","🔴"]].map(([s,ic])=>(
                          <button key={s} className={"anw"+(st2===s?" on":"")} {...gesperrt}
                            onClick={()=>{if(nurLesen)return sperrHinweis();setAnwesen({...anwesen,[k2.id]:{st:s,ts:new Date().toISOString(),name,von:"sakra"}});}}>{ic} {tt(s)}</button>))}
                      </span></div>);})}
                </div>);})()}
              {(()=>{const sak=sakraOf(week,e.block,d,data.stammdaten,all);
                // n°322 : le Sakra PERDAIT son droit de déposer le LN sur une
                // espace. Le droit est RENDU à celui qui l'a, pas élargi.
                const darfLn=!sak||gleicherName(sak.name,name);
                const key=lnKey(week.tag,e.block,d);const rec=lnState[key];
                // ============================================================
                //  TEST 17 · DEFAUT n°184 — UNE SCHICHT ANNULEE GARDAIT SES
                //  ACTIONS DANS LA VUE DU MITARBEITER.
                //  Mesure du 16.08, vue MA de T4-MA-STORNO, KW 34 : la carte
                //  affichait « P-TEST17-STORNO 07:00-15:00 STORNIERT » ET
                //  « LN: fehlt · hochladen », plus « Kann nicht — Einsatzleitung
                //  informieren ». On reclamait un justificatif de prestation
                //  pour une journee qui n a pas eu lieu, et on proposait de se
                //  decommander d une Schicht deja annulee.
                //  Famille (ii) : le statut est LU par la pastille, pas par les
                //  actions. Le voisin immediat — le bloc « Ist » — portait deja
                //  sa garde, une ligne plus bas.
                // ============================================================
                if(!darfLn||!geplanteSchicht(e))return null;
                return(<div className="mc-ln no-print">
                  <span className="fns" style={{fontWeight:800}}>{tt("📄 LN:")}</span>
                  {rec?(rec.st==="geprueft"?<span className="wchip" style={{background:"#E9F3EA",color:C.green}}>{tt("✓ geprüft")}</span>
                    :rec.st==="abgelehnt"?<span className="wchip red">{tt("abgelehnt")}{rec.motiv?": "+rec.motiv:""}</span>
                    :rec.st==="digital"?<span className="wchip" style={{background:"#E7EEF6",color:C.blue}}>{tt("digital erfasst")}</span>
                    :<span className="wchip amber">{tt("hochgeladen ✓")}</span>):<span className="fns">{tt("fehlt")}</span>}
                  {/* 04.09.2026, règle (1) — A1-14. Ce justificatif SERT À LA PAIE
                      et partait sans un mot. Mot à saisir + phrase d'irréversibilité. */}
                  {rec&&(rec.st==="hochgeladen"||rec.st==="digital")&&<button className="linkbtn" style={{color:C.red}} {...gesperrt} onClick={async()=>{if(nurLesen)return sperrHinweis();
                    if(!await frage({titel:tt("Leistungsnachweis entfernen?"),
                      text:`${e.baustelle||""} · ${tt(DAYS[d])}`,
                      details:tt("Die Datei wird endgültig gelöscht und kann nur über ein Backup zurückgeholt werden."),
                      gefahr:true,wort:tt("LÖSCHEN"),okLabel:tt("Ja, löschen")}))return;
                    const nn={...lnState};if(rec.fileId)sSet("file:"+rec.fileId,null);delete nn[key];setLnState(nn);toast(tt("LN entfernt"));}}>{tt("entfernen")}</button>}
                  {(!rec||rec.st==="abgelehnt")&&<>
                    <button className="linkbtn" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();const anr=(week.blocks[e.block]&&week.blocks[e.block].days[d]&&week.blocks[e.block].days[d].anr)||"";const iso=dd?isoDay(dd):isoDay(new Date());setLnForm({block:e.block,baustelle:e.baustelle,anr,von:iso,bis:iso});}}>{tt("hochladen")}</button>
                    <button className="linkbtn" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setLnState({...lnState,[key]:{st:"digital",wer:name,ts:new Date().toISOString()}});}}>{tt("digital erfasst ✓")}</button></>}
                </div>);})()}
              {dd&&dd<=new Date()&&e.wirk.zaehlt&&(()=>{const rec=ist[e.id];
                // 05.09.2026, S04 — « L'écran doit afficher la DIFFÉRENCE :
                // +0:40 en clair, pas un chiffre nu ». La ligne montrait
                // « 13:00–23:40 · wird geprüft » et rien d'autre : l'homme qui
                // vient de finir sa Schicht sous la pluie devait soustraire de
                // tête son plan (13:00–23:00) pour savoir ce qu'il déclare.
                // C'est ce chiffre-là qui part au Lohn — il se lit, il ne se
                // calcule pas.
                const abwIst=rec?istAbweichung({plan:{von:e.von,bis:e.bis},ist:{von:rec.von,bis:rec.bis}}):null;
                return(<div className="mc-ln no-print">
                  <span className="fns" style={{fontWeight:800}}>{tt("🕒 Ist:")}</span>
                  {rec?<span className="fns">{rec.von}–{rec.bis} · {rec.st==="ok"?<span style={{color:C.green,fontWeight:800}}>{tt("bestätigt")}</span>:rec.st==="abgelehnt"?<span style={{color:C.red}}>{tt("abgelehnt")}</span>:tt("wird geprüft")}</span>
                    :<span className="fns">{tt("wie geplant")}</span>}
                  {abwIst&&<span className={"wchip "+(abwIst.art==="gleich"?"green":"amber")}
                    title={`${tt("Differenz")}: ${tt("Ist")} / ${tt("geplant")}`}>{tt("Differenz")} {abwIst.text}</span>}
                  {/* n°303 : la saisie des Ist-Zeiten est une DÉCLARATION de
                      ses heures (elle part au Lohn). L'entrée est inerte ;
                      l'heure déjà déclarée reste lue juste à gauche. */}
                  <button className="linkbtn" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setIstOpen({...istOpen,[e.id]:!istOpen[e.id]});}}>{istOpen[e.id]?tt("schließen"):tt("Zeiten erfassen")}</button>
                  {istOpen[e.id]&&(()=>{let v=(rec&&rec.von)||e.von||"";let b2=(rec&&rec.bis)||e.bis||"";
                    return(<span className="ist-form">
                      {/* 04.09.2026, règle (3) : ni <label> ni en-tête de colonne ici —
                          le placeholder était la SEULE étiquette, et il disparaît à
                          la frappe. `aria-label` la rend permanente. */}
                      <input className="inp cell w-zeit num" aria-label={tt("von")} defaultValue={v} placeholder={tt("von")} onChange={ev=>{v=ev.target.value;}}/>
                      <input className="inp cell w-zeit num" aria-label={tt("bis")} defaultValue={b2} placeholder={tt("bis")} onChange={ev=>{b2=ev.target.value;}}/>
                      <button className="linkbtn" onClick={()=>{Promise.resolve(saveIst(e,dd,v,b2)).catch(err=>console.warn("[ma] Ist-Zeit",err));setIstOpen({...istOpen,[e.id]:false});}}>{tt("speichern")}</button></span>);})()}
                </div>);})()}
              {geplanteSchicht(e)&&<button className="btn-problem" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setProb({baustelle:e.baustelle,tag:d,date:dd});setPtxt("");}}>{tt("⚠ Problem auf dieser Baustelle melden")}</button>}
              {geplanteSchicht(e)&&<button className="btn-problem" style={{background:"#FCF2E7",borderColor:"#EFD8BD",color:C.amber}} {...gesperrt}
                onClick={async()=>{if(nurLesen)return sperrHinweis();
                  const a=await frage({titel:tt("Kann nicht — Einsatzleitung informieren"),
                    text:`${e.baustelle} · ${tt(DAYS[d])}${dd?" "+dateLabel(dd):""}`,
                    eingabe:{label:"Warum kannst du nicht? (geht an die Einsatzleitung)",pflicht:true,mehrzeilig:true},
                    okLabel:tt("Absagen")});
                  if(!a.ok)return;const g=a.text;
                  setMsgs([...msgs,{id:uid(),maId:me?.id,name,from:"ma",topic:"allgemein",
                    text:`✋ ABSAGE · ${e.baustelle} · ${tt(DAYS[d])}${dd?" "+dateLabel(dd):""}: ${g}`,ts:new Date().toISOString(),rd:false,rm:true}]);
                  toast(tt("Absage gemeldet — die Einsatzleitung plant um"));}}>{tt("✋ Kann nicht — Einsatzleitung informieren")}</button>}
              <div className="mc-acc">
                <button className={"acc "+(open[ok+"p"]?"open":"")} onClick={()=>setOpen({...open,[ok+"p"]:!open[ok+"p"]})}>
                  {tt("🦺 PSA & Kleidung")} <i>{psaFor(data.stammdaten,e.funktion).length}</i><span className="chev">▾</span></button>
                {open[ok+"p"]&&<><ul className="acc-list">{psaFor(data.stammdaten,e.funktion).map((x,i)=><li key={i}>{tt(x)}</li>)}</ul>
                  <label className="chk" style={{padding:"4px 0 2px 6px"}} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined}><input type="checkbox" checked={!!psaq[e.id]} disabled={nurLesen}
                    onChange={ev=>{if(nurLesen)return sperrHinweis();setPsaq({...psaq,[e.id]:ev.target.checked?{ts:new Date().toISOString(),name}:undefined});}}/>
                    {tt("PSA vollständig — hiermit bestätigt")}  {psaq[e.id]&&"✓"}</label></>}
                <button className={"acc "+(open[ok+"s"]?"open":"")} onClick={()=>setOpen({...open,[ok+"s"]:!open[ok+"s"]})}>
                  {tt("🛡 Sicherheit")}<span className="chev">▾</span></button>
                {open[ok+"s"]&&<ul className="acc-list safe">{safeFor(data.stammdaten,e.funktion).map((x,i)=><li key={i}>{tt(x)}</li>)}</ul>}
              </div></div>);})}
        </div>);}):<Empty>{tt("Noch keine Wochen geplant.")}</Empty>}
      {week&&!eins.length&&!DAYS.some((_,d)=>isAbsent(abs,name,dayDate(week.monday,d)))&&<Empty>{tt("Diese Woche hast du keine Einsätze — genieß die freie Zeit. 🌿")}</Empty>}
    </div>
    <div className="cbar">{week&&(()=>{  /* P2 : barre récap du tri-état (l'action passe par le repository) */
      // Test final 09.08 · S-002 : une Schicht PAS ENCORE confirmée porte
      // `zaehlt:false` — c'est la porte de confirmation (woche.js:215), pas une
      // absence de Schicht. En ne testant que `zaehlt`, cette barre annonçait
      // « Diese Woche keine Einsätze » à un Mitarbeiter dont la mission était
      // affichée juste au-dessus, en attente de SA réponse — et elle escamotait
      // du même coup le bouton « Wochenplan bestätigen », précisément dans le
      // seul état où il sert. `SchichtBestaetigung.jsx:25` avait déjà été
      // corrigé pour ce piège ; la barre était restée en arrière.
      // TEST 27 (Wortlaut) : « les jours inconfirmables sont NOMMÉS ». Deux
      // silences vivaient ici. (1) Le compteur lisait `offene`, l'acte n'agit
      // que sur `faellige` : sur une semaine passée le bouton annonçait (2),
      // le clic ne faisait rien, aucun toast — `wocheOk` ne parle que si n>0.
      // (2) Quand plus rien ne compte (storniert / Ausfall / nicht
      // durchgeführt), la barre disait « Diese Woche keine Einsätze » avec
      // quatre journées affichées juste au-dessus. Dans les deux cas la donnée
      // existait — `selbstAntwortErlaubt` et `e.wirk` — et personne ne la
      // lisait. On la lit, et on nomme les jours.
      const nb=best.nichtBestaetigbar||[];
      const nomme=(l)=>l.map(x=>tt(DAYS[x.tag])).join(" · ");
      const nbV=nb.filter(x=>x.grund==="vorbei"),nbZ=nb.filter(x=>x.grund==="zaehlt_nicht");
      const genannt=<>
        {nbV.length>0&&<div className="cbar-hint">🚫 {tt("Vorbei — die Einsatzleitung bestätigt")}: {nomme(nbV)}</div>}
        {nbZ.length>0&&<div className="cbar-hint">🚫 {tt("Nicht bestätigbar")}: {nomme(nbZ)}</div>}</>;
      if(!eins.some(e=>e.wirk.zaehlt||e.unbestaetigt))
        return nb.length?genannt:<button className="cbtn" disabled>{tt("Diese Woche keine Einsätze")}</button>;
      if(best.alleGruen)return<>{nb.length>0&&genannt}<div className="cok">{tt("✓ Plan bestätigt · danke")}</div></>;
      if(best.faellige.length)return<>
        <button className="cbtn" disabled={bstBusy} onClick={wocheOk}>{tt("Wochenplan bestätigen")} ({best.faellige.length})</button>
        {nb.length>0&&genannt}</>;
      if(nb.length)return genannt;
      if(best.geaenderte.length)return<div className="cbar-hint">⚠ {tt("Geänderte Schichten bitte neu bestätigen")}</div>;
      return<div className="cbar-hint rot">✕ {best.abgelehnte.length} {tt("abgelehnt")} — {tt("Einsatzleitung ist informiert")}</div>;})()}
    </div>
    <div className="notfall no-print">
      <b>🚨 {tt("Notfall")}</b>
      <a href="tel:112" className="btn-wa" style={{background:C.red}}>112</a>
      {data.stammdaten.chefTel&&<a href={"tel:+"+normTel(data.stammdaten.chefTel)} className="btn-ghost sm">{tt("Geschäftsführung anrufen")}</a>}
      {/* n°303 : c'est la position du navigateur du VISITEUR qui partait à
          l'Einsatzleitung sous le nom du salarié — « 🚨 NOTFALL-STANDORT von
          <lui> ». Les numéros d'urgence, eux, restent composables. */}
      <button className="btn-ghost sm" {...gesperrt} onClick={()=>{
        if(nurLesen)return sperrHinweis();
        if(!navigator.geolocation)return toast(tt("Kein GPS verfügbar"),"warn");
        navigator.geolocation.getCurrentPosition(pos=>{
          const url=`https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
          setMsgs([...msgs,{id:uid(),maId:me?.id,name,from:"ma",topic:"problem",
            text:`🚨 NOTFALL-STANDORT von ${name}: ${url}`,ts:new Date().toISOString(),rd:false,rm:true}]);
          toast(tt("Standort an die Einsatzleitung gesendet"));},()=>toast(tt("Standort nicht verfügbar"),"warn"));}}>{tt("📍 Meinen Standort senden")}</button>
    </div>
    <input ref={lnFileRef} type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={upLn}/>
    {lnForm&&<div className="modal-bg" onClick={ev=>ev.target===ev.currentTarget&&setLnForm(null)}>
      <div className="modal"><div className="modal-h"><span className="antrag-ic" style={{background:C.green}}>📄</span>
        <b>{tt("Leistungsnachweis hochladen")}</b><button className="m-x" onClick={()=>setLnForm(null)}>{tt("×")}</button></div>
        <label className="lbl">{tt("Baustelle")}</label>
        <input className="inp" value={lnForm.baustelle||""} readOnly/>
        <label className="lbl">{tt("A-Nummer")}</label>
        <input className="inp" value={lnForm.anr||""} onChange={ev=>setLnForm({...lnForm,anr:ev.target.value})} placeholder={tt("A-Nr.")}/>
        <div className="row2"><div><label className="lbl">{tt("Leistungszeitraum von")}</label>
          <DatumFeld className="inp" value={lnForm.von} onChange={ev=>setLnForm({...lnForm,von:ev.target.value})}/></div>
          <div><label className="lbl">{tt("bis")}</label>
          <DatumFeld className="inp" value={lnForm.bis} onChange={ev=>setLnForm({...lnForm,bis:ev.target.value})}/></div></div>
        <div className="hint" style={{marginTop:8}}>{tt("Der LN gilt für alle deine Einsatztage auf dieser Baustelle im Zeitraum. Nach Prüfung durch das LN-Management wird er automatisch an der Baustelle und im Baustellen-Postfach eingetragen.")}</div>
        <div className="m-actions">
          <button className="btn-ghost" onClick={()=>setLnForm(null)}>{tt("Abbrechen")}</button>
          <button className="btn-prim" style={{width:"auto"}} onClick={()=>lnFileRef.current&&lnFileRef.current.click()}>📎 {tt("Datei wählen & hochladen")}</button></div>
      </div></div>}
    {prob&&<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&setProb(null)}>
      <div className="modal"><div className="modal-h"><span className="antrag-ic" style={{background:C.red}}>⚠</span>
        <b>{tt("Problem melden —")} {prob.baustelle} · {tt(DAYS[prob.tag])}{prob.date?" "+dateLabel(prob.date):""}</b>
        <button className="m-x" onClick={()=>setProb(null)}>{tt("×")}</button></div>
        <div style={{padding:"14px 18px 22px"}}>
          <label className="lbl">{tt("Was ist los? (geht sofort an die Einsatzleitung)")}</label>
          <textarea className="inp ta" rows={4} value={ptxt} onChange={e=>setPtxt(e.target.value)}
            placeholder={tt("z. B. Sicherungsmaterial defekt · Zufahrt blockiert · Kollege nicht erschienen …")}/>
          <div className="m-actions"><button className="btn-ghost" onClick={()=>setProb(null)}>{tt("Abbrechen")}</button>
            <button className="btn-prim" style={{width:"auto"}} onClick={sendProblem}>{tt("Jetzt melden")}</button></div>
        </div></div></div>}
  </>);
}

// ---------- MA · STUNDEN (Netto-Arbeitsstunden · Verlauf Tag/Woche/Monat — KEIN Geld, cahier §23) ----------
function MaStunden({data,name}){
  const sd=data.stammdaten;
  // n°73 : le suivi des congés est tenu par la Verwaltung — on le LIT, on ne
  // le recalcule pas (voir JOSAN-P1-040 plus bas).
  const vwMa=useVerwaltung();
  // n°235 : le Mitarbeiter lisait « Genommen 5 » quand le Nachweis du même mois
  // n'en reconnaissait que 2 — les trois autres, un Krank les avait repris.
  // Ce sont SES congés : il faut les mêmes sources que le Nachweis, ici aussi.
  const[antraegeU,setAntraegeU]=useState([]);
  const[bueroU,setBueroU]=useState([]);
  useEffect(()=>{let ok=true;
    sGet("state:antraege",[]).then(l=>{if(ok)setAntraegeU(Array.isArray(l)?l:[]);}).catch(()=>{});
    sGet("state:buero",[]).then(l=>{if(ok)setBueroU(Array.isArray(l)?l:[]);}).catch(()=>{});
    return()=>{ok=false;};},[vwMa.urlaubKonto]);
  const[seg,setSeg]=useState("woche");
  // n°320 — ses HEURES. Même famille, même asymétrie.
  const all=useMemo(()=>allEinsaetze(data).filter(e=>gleicherName(e.name,name))
    .map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt),[data,name]);
  const qNet=all.reduce((s,e)=>s+e.net,0);
  const mkNow=monthKey(new Date());
  const monat=all.filter(e=>monthKey(e.date)===mkNow);
  const mNet=monat.reduce((s,e)=>s+e.net,0);
  // Verlauf — réutilise l'agrégat computeWeek existant (perMA) + regroupements Tag/Monat
  // n°321 — MESURÉ À L'ÉCRAN LE 21.08 : `perMA` est indexé par un NOM. La clé
  // est posée avec celui de la cellule du plan, demandée ici avec celui des
  // Stammdaten. Une espace finale, et les ONZE semaines du Verlauf tombaient à
  // `0 Einsätze · 0:00 h` — pendant que l'en-tête du même écran, corrigé par
  // le n°320, continuait d'afficher `15:00 h · 2 Einsätze`.
  const proWoche=useMemo(()=>data.weeks.map(w=>{const p=computeWeek(w).perMA[namensSchluessel(name)];
    return{tag:w.tag,label:weekLabel(w),n:p?p.count:0,net:p?p.net:0};}),[data,name]);
  const proTag=useMemo(()=>{const m={};all.forEach(e=>{const k=isoDay(e.date);
    const o=m[k]=m[k]||{date:e.date,net:0,n:0,bst:new Set()};o.net+=e.net;o.n++;o.bst.add(e.baustelle);});
    return Object.values(m).sort((a,b)=>b.date-a.date).slice(0,21);},[all]);
  const proMonat=useMemo(()=>{const m={};all.forEach(e=>{const k=monthKey(e.date);
    const o=m[k]=m[k]||{mk:k,net:0,n:0};o.net+=e.net;o.n++;});
    return Object.values(m).sort((a,b)=>b.mk.localeCompare(a.mk));},[all]);
  return(<div>
    <div className="geld-hero">
      <div className="gh-l">{tt("NETTO-ARBEITSSTUNDEN")} · {monthLabel(mkNow)}</div>
      <div className="gh-v">{fmtH(mNet)} h</div>
      <div className="gh-m">{monat.length} {tt("Einsätze")} · {tt("Gesamt")} {fmtH(qNet)} h</div>
    </div>
    <div className="seg2 wide">
      {[["tag",tt("Tag")],["woche",tt("Woche")],["monat",tt("Monat")]].map(([id,l])=>(
        <button key={id} className={seg===id?"on":""} onClick={()=>setSeg(id)}>{l}</button>))}
    </div>
    <Sec n="⏱" t="VERLAUF" sub="Geleistete Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf pro Tag, Woche oder Monat. Storniert & unbezahlte Ausfälle zählen nicht.">
      {seg==="tag"&&(proTag.length?proTag.map(r=>(
        <div key={isoDay(r.date)} className="drow"><span className="b" style={{minWidth:62}}>{dateLabel(r.date)}</span>
          <span className="grow fns">{[...r.bst].join(" · ")}</span>
          <span className="b mono">{fmtH(r.net)} h</span></div>)):<Empty>{tt("Noch keine Einsätze.")}</Empty>)}
      {seg==="woche"&&(proWoche.length?proWoche.map(r=>(
        <div key={r.tag} className={"drow"+(r.n?"":" dim")}><span className="grow b">{r.label}</span>
          <span className="fns">{r.n} {tt("Einsätze")}</span>
          <span className="b mono">{fmtH(r.net)} h</span></div>)):<Empty>{tt("Noch keine Wochen geplant.")}</Empty>)}
      {seg==="monat"&&(proMonat.length?proMonat.map(r=>(
        <div key={r.mk} className="drow"><span className="grow b">{monthLabel(r.mk)}</span>
          <span className="fns">{r.n} {tt("Einsätze")}</span>
          <span className="b mono">{fmtH(r.net)} h</span></div>)):<Empty>{tt("Noch keine Einsätze.")}</Empty>)}
    </Sec>
    <Sec n="Q" t="NETTO-STUNDEN JE WOCHE" sub="Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt.">
      <div className="drow"><span className="grow b">{tt("Netto-Stunden")}</span><span className="b mono">{fmtH(qNet)} h</span></div>
      <Spark values={proWoche.map(r=>r.net)} color={C.prim} h={56}/>
      <div className="spark-legend"><span>{data.weeks[0]?.tag||""}</span><span>{data.weeks[data.weeks.length-1]?.tag||""}</span></div></Sec>
    <Sec n="U" t="URLAUB & STUNDENKONTO">
      {(()=>{const ma=maByName(sd,name);
        // AUDIT 06.08 (JOSAN-P1-040) — ce bloc REFAISAIT tout le calcul des
        // congés, et se trompait sur les quatre paramètres :
        //  · le droit venait de `ma.urlaubTage || sd.urlaubTage || 25`, un
        //    champ hérité — pas du contrat (Vollzeit 24 · Teilzeit 12, n°64.2)
        //    ni du compte tenu par la Verwaltung ;
        //  · les jours pris étaient comptés en jours CALENDAIRES (la boucle
        //    incrémentait aussi samedi et dimanche), là où l'app décompte des
        //    jours OUVRÉS (`urlaubstage`) ;
        //  · le report était inventé (`total − usedLast`) au lieu de lire
        //    `urlaubKonto.uebertrag` ;
        //  · le Verfall tombait au 31.03, le Cahier dit le 30.03.
        // Résultat : Anna lisait « 25 · 7 · 18 » là où sa Verwaltung disait
        // « 12 · 5 · 7 ». Deux écrans de la même app, deux droits — et c'est le
        // chiffre FAUX que voyait l'intéressée, sur ses propres congés.
        // Le n°73 tranche : « chaque mitarbeiter a un suivi de urlaub qui est
        // géré depuis le PROFIL ADMINISTRATIF, et C'EST CELA qui se met dans le
        // profil du Mitarbeiter. » On lit donc le compte de la Verwaltung.
        // ============================================================
        //  03.09.2026 (Q22, MOITIÉ ÉCRAN — CÔTÉ SALARIÉ) : LES QUATRE LIGNES
        //  DE CE BLOC LISENT LE MÊME COMPTE.
        //
        //  Le compte du magasin est passé ENTIER (`genommenJahre` compris) —
        //  c'est ce que `urlaubRestAnzeige` exige depuis ce matin pour replier
        //  la poche des jours de janvier. Mais le replier pour le SEUL « Rest »
        //  aurait fabriqué ici la contradiction que le tableau de la Verwaltung
        //  vient de perdre : « Genommen 4 » au-dessus d'un « Rest » calculé
        //  sur 6. Sur l'écran de l'intéressé, deux chiffres de son propre droit
        //  qui ne s'additionnent pas, c'est un litige.
        //  On replie donc UNE FOIS, EN LECTURE (aucune écriture, aucune trace —
        //  la reprise réelle reste à l'ouverture de la fiche côté Verwaltung),
        //  et tout le bloc lit ce même `konto`.
        //
        //  L'ANNÉE AFFICHÉE SUIT LE CHIFFRE. `urlaubKontoAnzeige` laisse
        //  volontairement `jahr` tel qu'il est ÉCRIT ; si la poche s'est
        //  repliée, le « Genommen » montré est celui de l'année COURANTE, et
        //  le titre doit le dire, sinon l'écran daterait de l'an dernier des
        //  jours pris cette année. Le report, lui, continue de mourir sur
        //  l'année écrite (`uebertragGueltig`, au plus prudent) — c'est aussi
        //  ce que `urlaubRest` fait à l'intérieur.
        // ============================================================
        const kontoRoh=(vwMa.urlaubKonto||{})[ma&&ma.id]||{};
        const now=new Date();
        const anzJ=urlaubKontoAnzeige(kontoRoh,now);
        const konto=anzJ.konto;
        const std=urlaubsAnspruchStandard(ma||{});
        const anz=urlaubAnspruchAnzeige(konto,std);
        const yr=anzJ.uebernommen?now.getFullYear():(kontoRoh.jahr||now.getFullYear());
        const total=anz.wert==null?0:anz.wert;
        // n°235 : ce qu'il a RÉELLEMENT pris — un jour repris par un Krank ou
        // par une journée de bureau n'est pas un congé pris. Même autorité que
        // le Nachweis, pour que les deux écrans disent le même nombre.
        const belegtU=belegteTageAusFakten({ma,antraege:antraegeU,buero:bueroU,
          schulungen:(vwMa.schulungen||[])});
        const genU=urlaubGenommenEffektiv(konto,belegtU);
        const usedThis=genU.effektiv;
        const uebertrag=uebertragGueltig(konto,now)?(+konto.uebertrag||0):0;
        // n°215 : le Mitarbeiter lisait « Resturlaub verfügbar : −5 Tage » sur
        // SON propre écran quand aucun droit ne se dérive de son contrat. Un
        // solde négatif inventé se croit — surtout quand il vous concerne.
        const restA=urlaubRestAnzeige(konto,now,std,belegtU);const rest=restA.wert;
        const ziel=+sd.zielStunden||40;
        const soll=data.weeks.length*ziel*60;const saldo=qNet-soll;
        return(<>
          <div className="drow"><span className="grow b">{tt("Urlaubsanspruch")} {yr}</span><span className="mono">{anz.wert==null?"—":total+" "+tt("Tage")}</span></div>
          <div className="drow"><span className="grow b">{tt("Genommen")} {yr}</span><span className="mono">{usedThis} {tt("Tage")}
            {genU.verdraengt>0&&<span className="wchip" style={{marginLeft:6}}
              title={genU.tage.map(t=>t.tag+" → "+t.statt).join(" · ")}>
              {tt("gebucht")} {genU.gebucht} · −{genU.verdraengt} {tt("verdrängt")}</span>}</span></div>
          {/* ============================================================
              14.08 · DÉFAUT n°132 — DEUX DATES POUR LE MÊME DROIT, SUR LE
              MÊME ÉCRAN.
              Cette ligne annonçait « verfällt 31.03 » ; la note quatre lignes
              plus bas dit « verfällt am 30.03 ». La logique, elle, ne connaît
              qu'une date :
                  uebertragGueltig → now < `${jahr}-03-30T00:00:00`
              Le report expire donc le 30 mars AU MATIN. Un Mitarbeiter qui lit
              « 31.03 » sur SON écran peut poser un jour le 30 en croyant son
              report encore valable, et découvrir qu'il a été décompté de son
              droit courant. Sur un solde de congés, un jour d'écart est un
              litige, pas une coquille.
              Le code le savait — le commentaire du §7165 note déjà : « le
              Verfall tombait au 31.03, le Cahier dit le 30.03 ». La logique a
              été corrigée, l'affichage du Mitarbeiter ne l'a pas suivi.
              ============================================================ */}
          {uebertrag>0&&<div className="drow"><span className="grow b">{tt("Übertrag aus")} {yr-1} <span className="fns">({tt("verfällt")} 30.03.{yr})</span></span><span className="mono" style={{color:C.amber}}>+{uebertrag} {tt("Tage")}</span></div>}
          <div className="drow"><span className="grow b">{tt("Resturlaub verfügbar")}</span><span className="b" title={restA.unbekannt?tt("Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen"):""} style={{color:restA.unbekannt?C.muted:rest<5?C.amber:C.green}}>{restA.unbekannt?"—":rest+" "+tt("Tage")}</span></div>
          <div className="drow" style={{marginTop:6,borderTop:"1px solid "+C.lineSoft,paddingTop:8}}>
            <span className="grow b">{tt("Stundenkonto —")} {data.weeks.length} {tt("Wochen ×")} {ziel} {tt("h Ziel")}</span>
            <span className="b" style={{color:saldo>=0?C.green:C.red}}>{saldo>=0?"+":"−"}{fmtH(Math.abs(saldo))} h</span></div>
          <div className="hint">{tt("Resturlaub aus dem Vorjahr verfällt am 30.03. — Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.")}</div>
        </>);})()}</Sec>
  </div>);
}

// ---------- MA · CHAT (Schicht-Team + Disposition) ----------
// CORRECTION 18.07 (Wortlaut §4/l.141) : le segment « Team » regroupe désormais
// par SCHICHT (module chat) — plus par Kalenderwoche. Le segment « Disposition »
// (fil MA↔Dispo, state:msgs) reste inchangé.
function MaChat({data,name,me,msgs,setMsgs,toast,viewAs,nurLesen=false}){
  // n°303 · Wortlaut 162 — « pas de message de chat en son nom, pas de
  // “gelesen & verstanden” ». Les fils, eux, restent LUS de bout en bout :
  // le n°302 avait déjà retiré la quittance, il restait la plume.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const sperrHinweis=()=>toast(tt(MA_ANSICHT_SPERRWORT),"warn");
  // n°302 : la quittance de lecture appartient à celui qui lit. Voir
  // `lib/roles.js#maAnsichtLesequittung` — mesuré : 15 messages passaient
  // en « lu » au seul changement de segment, sous des yeux étrangers.
  const quittiert=maAnsichtLesequittung(viewAs).quittiert;
  const[edD,setEdD]=useState(null);const[edT,setEdT]=useState("");
  const[seg,setSeg]=useState("team");
  const[dtopic,setDtopic]=useState("allgemein");
  const[txt,setTxt]=useState("");
  const endRef=useRef();
  useEffect(()=>{if(seg==="dispo")endRef.current?.scrollIntoView?.({block:"end"});},[seg,msgs.length]);
  useEffect(()=>{if(seg!=="dispo"||!me||!quittiert)return;
    if(msgs.some(m=>m.maId===me.id&&m.from==="dispo"&&!m.rm))
      setMsgs(msgs.map(m=>m.maId===me.id&&m.from==="dispo"?{...m,rm:true}:m));
  },[seg,msgs.length,quittiert]);
  const sendDispo=()=>{if(nurLesen)return sperrHinweis();
    const t=clean(txt);if(!t||!me)return;
    setMsgs([...msgs,{id:uid(),maId:me.id,name,from:"ma",topic:dtopic,text:t,ts:new Date().toISOString(),rd:false,rm:true}]);
    setTxt("");toast(`Gesendet (${TOPICS[dtopic]}) — die zuständige Stelle sieht es sofort`);};
  const thread=msgs.filter(m=>m.maId===me?.id).sort((a,b)=>a.ts.localeCompare(b.ts));
  return(<div className="chatwrap">
    <div className="seg2 wide">
      <button className={seg==="team"?"on":""} onClick={()=>setSeg("team")}>👥 {tt("Schichten")}</button>
      <button className={seg==="dispo"?"on":""} onClick={()=>setSeg("dispo")}>{tt("Disposition")}</button></div>
    {/* P6 : Schwarzes Brett refondé — annonces ciblées + accusés de lecture. */}
    {/* n°303 : le « gelesen & verstanden ✓ » est DÉJÀ désarmé ici — le n°302
        ne monte pas le bouton quand `quittiert` est faux, et `quittiert` est
        faux exactement sous `viewAs`. Rien à ajouter : la garde existante EST
        la bonne, et la redoubler ferait deux règles pour un seul fait. */}
    <MaAnschlaege me={me} istSakra={istSakra(data,name)} toast={toast} quittiert={quittiert}/>
    {seg==="team"?(
      <MaChatSchichten data={data} name={name} me={me} toast={toast} tt={tt} nurLesen={nurLesen}/>
    ):(<>
      <div className="bubbles">
        {thread.length?thread.map(m=>{const mine=m.from==="ma";
          const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;
          return(<div key={m.id} className={"bub"+(mine?" me":"")}>
          {edD===m.id
            ?<span className="ist-form ed"><textarea className="inp cell chat-ta-ed" rows={2} value={edT} onChange={e=>setEdT(e.target.value)}/>
              <button className="linkbtn" onClick={()=>{const t=clean(edT);if(!t)return;setMsgs(msgs.map(x=>x.id===m.id?{...x,text:t,edit:new Date().toISOString()}:x));setEdD(null);}}>OK</button>
              <button className="linkbtn" onClick={()=>setEdD(null)}>✕</button></span>
            :<div className="bub-t">{m.text}{m.edit&&<i className="fns" style={{fontSize:"var(--fs-3xs)"}}> ({tt("bearbeitet")})</i>}</div>}
          <div className="bub-m">{m.from==="dispo"?tt("Disposition ·"):""}<i className="topic-chip" style={{background:TOPIC_C[msgTopic(m)]}}>{TOPICS[msgTopic(m)]}</i>{new Date(m.ts).toLocaleString(activeLocale(),{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}
            {frisch&&edD!==m.id&&!nurLesen&&<span className="msg-editbar"><button className="linkbtn" style={{marginLeft:8,fontSize:"var(--fs-xxs)"}} onClick={()=>{setEdD(m.id);setEdT(m.text);}}>✎</button>
              <button className="linkbtn del" style={{fontSize:"var(--fs-xxs)"}} onClick={async()=>{if(await frage({titel:tt("Diese Nachricht löschen?"),text:String(m.text||"").slice(0,140)}))setMsgs(msgs.filter(x=>x.id!==m.id));}}>🗑</button></span>}</div>
        </div>);}):<Empty>{tt("Noch keine Mitteilungen mit der Disposition.")}</Empty>}
        <div ref={endRef}/></div>
      <div className="chat-input big">
        <textarea className="inp chat-ta" rows={3} readOnly={nurLesen} disabled={nurLesen}
          placeholder={nurLesen?tt(MA_ANSICHT_SPERRWORT):`Mitteilung (${TOPICS[dtopic]}) an die Disposition …`} value={txt}
          onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendDispo();}}}/>
        <div className="chat-send-row">
          {/* n°310 : le seul contrôle inerte de ce bloc sans son mot — le
              textarea le porte en placeholder, le bouton d'envoi par
              `gesperrt`, ce sélecteur par rien. */}
          <select className="inp tsel" value={dtopic} disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onChange={e=>setDtopic(e.target.value)}>
            {Object.keys(TOPICS).map(t=><option key={t} value={t}>{TOPICS[t]}</option>)}</select>
          <span className="grow"/>
          <button className="btn-prim sendbtn" {...gesperrt} onClick={sendDispo}>{I.send}</button></div></div>
      <div className="chat-note">✎ {tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>
      <div className="hint">{tt("Das Thema steuert, wer antwortet: Lohn → Lohnbüro · Kraftstoff → Kraftstoff-Verantwortlicher · Material → Materialverwaltung · Allgemein/Problem → Einsatzleitung.")}</div>
    </>)}
  </div>);
}

// ---------- MA · ANTRÄGE (+ entrée Kraftstoff v2 — module P3) ----------
function MaAntraege({antraege,name,setModal,me,data,toast,setLnState,oeffne,zurSchicht,nurLesen=false}){
  // n°303 · Wortlaut 162 — « pas d'Antrag (Vorschuss, Kraftstoff…) ». Les huit
  // entrées étaient ARMÉES, deux touchent de l'argent. La LISTE de ses demandes
  // et les réclamations de LN restent lues ; seules les portes de dépôt
  // deviennent inertes. Kraftstoff et LN gardent leur entrée : elles montrent
  // aussi son solde, ses Belege et ses réclamations — ② l'affichage reste.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const[bereich,setBereich]=useState(null); // null | "kraftstoff" | "ln" — monte le module v2
  // n°320 — ses ANTRÄGE : le nom porté par l'Antrag contre celui des
  // Stammdaten, deux saisies libres. Même clé que `buildAbsences`.
  const meine=antraege.filter(a=>gleicherName(a.name,name)).sort((a,b)=>b.erstellt.localeCompare(a.erstellt));
  // Wortlaut 24.07 : le Bereich LN s'ouvre à QUICONQUE répond d'un LN — le
  // Sakra, ou TOUTE L'ÉQUIPE quand la Schicht n'a pas de Sakra (avant :
  // istSakra seul → une équipe sans Sakra ne pouvait PAS déposer son LN).
  const sakra=istLnPflichtig(data,name);
  // Reclamations de LN ouvertes qui me concernent (Sakra, ou toute l'equipe).
  const[lnAnfragen,setLnAnfragen]=useState([]);
  useEffect(()=>{let ab=false;
    lnAnfrageRepository.fuerMitarbeiter(me&&me.id,name)
      .then(r=>{if(!ab)setLnAnfragen(r||[]);}).catch(()=>{});
    return()=>{ab=true;};},[me,name,bereich]);
  // Notification LN/Kraftstoff cliquée (ziel.bereich) → ouvre directement le Fall.
  useEffect(()=>{if(oeffne&&oeffne.bereich)setBereich(oeffne.bereich);
    if(oeffne&&oeffne.modal)setModal(oeffne.modal);},[oeffne]);
  // Resync de l'état React legacy après une écriture du module (clé state:ln partagée avec la vue v1).
  const lnSync=async()=>{if(setLnState)setLnState(await sGet("state:ln",{}));};
  if(bereich==="kraftstoff")
    return<KraftstoffBereich me={me} name={name} sd={data.stammdaten} toast={toast} nurLesen={nurLesen}
      onZurueck={()=>setBereich(null)}
      /* n°243 : le chemin vers l'etape manquante — meme mecanique que la
         cloche (setWi + setSchichtZiel), le Plan s'ouvre sur la semaine ET
         deplie la Schicht a confirmer. */
      onZuSchichten={zurSchicht?(ziel)=>{setBereich(null);zurSchicht(ziel);}:null}/>;
  if(bereich==="ln")
    return<SakraLnBereich data={data} name={name} me={me} toast={toast} onSync={lnSync} nurLesen={nurLesen}
      onZurueck={()=>setBereich(null)}/>;
  // P5 : trois dossiers distincts. Tausch et Vorschuss ne partagent plus le
  // même écran ; le Check-in reste une action autonome.
  if(["tausch","vorschuss","checkin"].includes(bereich)){const twi=weekIndexForDate(data,today0());
    return<MaSonstigeAntraege me={me} mitarbeiter={data.stammdaten.mitarbeiter} nurLesen={nurLesen}
      week={twi>=0?data.weeks[twi]:null} toast={toast} ansicht={bereich} onZurueck={()=>setBereich(null)}/>;}
  return(<div>
    <div className="antr-btns four antr-separated">
      <button className="kf-entry" onClick={()=>setBereich("kraftstoff")}>⛽<span>{tt("Kraftstoff")}</span></button>
      {sakra&&<button className="kf-entry" onClick={()=>setBereich("ln")}>⭐<span>{tt("Leistungsnachweise")}</span></button>}
      <button {...gesperrt} onClick={()=>setModal("urlaub")}>🏖<span>{tt("Urlaub")}</span></button>
      <button {...gesperrt} onClick={()=>setModal("krank")}>🤒<span>{tt("Krankmeldung")}</span></button>
      <button {...gesperrt} onClick={()=>setModal("gespraech")}>💬<span>{tt("Gespräch")}</span></button>
      <button className="kf-entry antr-tausch" onClick={()=>setBereich("tausch")}>🔄<span>{tt("Schicht-Tausch")}</span><small>{tt("Eigener Bereich")}</small></button>
      <button className="kf-entry antr-vorschuss" onClick={()=>setBereich("vorschuss")}>💶<span>{tt("Vorschuss")}</span><small>{tt("Eigener Bereich")}</small></button>
      <button className="kf-entry antr-checkin" onClick={()=>setBereich("checkin")}>📍<span>{tt("Check-in")}</span><small>{tt("Ich bin vor Ort")}</small></button></div>
    {/* Wortlaut 24.07 (16) : une reclamation de LN est une ANFRAGE — elle
        apparait ici, a cote des autres demandes, avec un acces direct au depot. */}
    {lnAnfragen.length>0&&<div className="antr-list">{lnAnfragen.map(a=>(
      <div key={a.id} className="antr-item" style={{cursor:"pointer"}} onClick={()=>setBereich("ln")}>
        <span className="antrag-ic sm" style={{background:C.amber}}>📄</span>
        <div className="grow"><b>{tt("Leistungsnachweis angefordert")}</b>
          <span className="antr-detail">{a.titel}{a.von?` · ${a.von}${a.bis&&a.bis!==a.von?`→${a.bis}`:""}`:""}
            {a.ganzesTeam?` · ${tt("ganzes Team zuständig")}`:""}
            {a.mahnungen?` · ${a.mahnungen}× ${tt("erinnert")}`:""}</span></div>
        <span className="st-chip eingereicht">{tt("offen")}</span></div>))}</div>}
    {meine.length?<div className="antr-list">{meine.map(a=>{const M=ANTRAG_META[a.typ]||ANTRAG_META.urlaub;
      return(<div key={a.id} className="antr-item">
        <span className="antrag-ic sm" style={{background:M.c}}>{M.ic}</span>
        <div className="grow"><b>{tt(M.label)}</b><span className="antr-detail">{a.detail}{a.betrag?` · ${euro(a.betrag)}`:""}{a.von?` · ${a.von}→${a.bis||a.von}`:""}{a.fileId?tt("· 📎 AU"):""}</span></div>
        <span className={"st-chip "+a.status}>{tt(a.status)}</span></div>);})}</div>
      :<Empty>{tt("Noch keine Anträge.")}</Empty>}
  </div>);
}

// ---------- MA · PROFIL (Foto · Lohnabrechnungen · PIN) ----------
function MaProfil({me,data,lohn,setStammdaten,toast,qualis,setQualis,verf,setVerf,antraege,viewAs,nurLesen=false}){
  // n°303 · Wortlaut 162 — « pas de photo ni suppression de photo, pas de
  // modification d'adresse, de téléphone, de langue, de disponibilités, de
  // contact d'urgence ». L'écran dit lui-même « Startpunkt/Adresse und Telefon
  // kannst du SELBST pflegen » — c'est ce « selbst » qui est en cause.
  // RESTENT : ses bulletins de paie (téléchargeables), ses Nachweise (ansehen),
  // « Meine Angaben », ses absences — tout l'affichage.
  const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const nurLesenFeld=nurLesen?{readOnly:true,disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};
  const sperrHinweis=()=>toast(tt(MA_ANSICHT_SPERRWORT),"warn");
  const updMe=(extra)=>{if(nurLesen)return sperrHinweis();
    setStammdaten({...data.stammdaten,mitarbeiter:data.stammdaten.mitarbeiter.map(m=>m.id===me.id?{...m,...extra}:m)});};
  const cycVerf=(iso)=>{if(nurLesen)return sperrHinweis();
    const my={...((verf||{})[me.id]||{})};
    const cur=my[iso];const nx=cur==="plus"?"nein":cur==="nein"?undefined:"plus";
    if(nx)my[iso]=nx;else delete my[iso];
    setVerf({...(verf||{}),[me.id]:my});};
  const[p1,setP1]=useState("");const[p2,setP2]=useState("");
  const[bump,setBump]=useState(0);
  const[qn,setQn]=useState("");const[qd,setQd]=useState("");const[qf,setQf]=useState(null);
  const[busyPw,setBusyPw]=useState(false);const[showP,setShowP]=useState(false);
  if(!me)return<Empty>{tt("Profil nicht gefunden.")}</Empty>;
  const meineQ=(qualis||[]).filter(q=>q.maId===me.id).sort((a,b)=>String(a.ablauf||"9999").localeCompare(String(b.ablauf||"9999")));
  const addQuali=async()=>{if(nurLesen)return sperrHinweis();
    const n=clean(qn);if(!n)return toast(tt("Bezeichnung angeben"),"warn");
    try{let fileId,fname;
      if(qf){const pf=await prepFile(qf,1400);fileId=uid();await saveFile(fileId,pf);fname=pf.name;}
      setQualis([...(qualis||[]),{id:uid(),maId:me.id,name:n,ablauf:qd||"",fileId,fname}]);
      setQn("");setQd("");setQf(null);toast(tt("Nachweis gespeichert"));}
    catch(err){toast(err.message,"err");}};
  const meine=lohn.filter(l=>l.maId===me.id).sort((a,b)=>(b.monat||"").localeCompare(a.monat||""));
  const upFoto=async(e)=>{const f=e.target.files?.[0];if(!f)return;
    if(nurLesen){e.target.value="";return sperrHinweis();}
    try{const d=await compressImage(f,256,0.85);
      await sSet("foto:"+me.id,d);FOTO[me.id]=d;setBump(b=>b+1);toast(tt("Profilfoto gespeichert"));}
    catch{toast(tt("Foto konnte nicht verarbeitet werden"),"err");}
    e.target.value="";};
  const down=async(l)=>{const f=await getFile(l.fileId);
    if(!f)return toast(tt("Datei nicht gefunden"),"err");
    downloadDataUrl(f.name||`Lohn_${l.monat}.pdf`,f.data);};
  const savePassword=async()=>{if(p1.length<6)return toast(tt("Passwort: mindestens 6 Zeichen"),"warn");
    if(p1!==p2)return toast(tt("Passwörter stimmen nicht überein"),"warn");
    setBusyPw(true);const{error}=await supabase.auth.updateUser({password:p1});setBusyPw(false);
    if(error)return toast(error.message,"warn");
    setP1("");setP2("");toast(tt("Passwort geändert"));};
  return(<div>
    <Sec n="☺" t="PROFILFOTO">
      <div className="prof-photo" key={bump}>
        <Avatar id={me.id} name={me.name} size={84}/>
        <label className={"btn-ghost filebtn"+(nurLesen?" is-gesperrt":"")} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined}>{I.camera}<span>{tt("Foto ändern")}</span>
          <input type="file" accept="image/*" style={{display:"none"}} disabled={nurLesen} onChange={upFoto}/></label>
        {/* 04.09.2026, règle (1) — A1-37, troisième porte du même geste. */}
        {FOTO[me.id]&&<button className="btn-ghost" style={{color:C.red}} {...gesperrt} onClick={async()=>{if(nurLesen)return sperrHinweis();
          if(!await frage({titel:tt("Profilfoto entfernen?"),text:me.name||"",
            details:tt("Das Bild wird endgültig gelöscht. Ein neues Foto kann jederzeit hochgeladen werden."),
            gefahr:true,okLabel:tt("Ja, entfernen")}))return;
          await sSet("foto:"+me.id,null);delete FOTO[me.id];setBump(b=>b+1);toast("Profilfoto entfernt");}}>{tt("🗑 Foto entfernen")}</button>}
      </div>
      <div className="hint">{tt("Dein Foto sehen deine Kolleginnen und Kollegen im Team-Chat sowie die Disposition.")}</div></Sec>
    {(()=>{const soc=data.stammdaten.social||{};
      if(!(soc.facebook||soc.instagram||soc.tiktok))return null;
      const href=u=>/^https?:\/\//i.test(u)?u:("https://"+u);
      return(<Sec n="📱" t={tt("JOSAN FOLGEN")} sub="Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.">
        <div className="soc-row">
          {soc.facebook&&<a className="soc soc-fb" href={href(soc.facebook)} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M13.5 21v-7.7h2.6l.4-3H13.5V8.4c0-.87.24-1.46 1.5-1.46h1.6V4.25c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.42-3.9 4.02v2.24H7.9v3h2.46V21h3.14z"/></svg><span>Facebook</span></a>}
          {soc.instagram&&<a className="soc soc-ig" href={href(soc.instagram)} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg><span>Instagram</span></a>}
          {soc.tiktok&&<a className="soc soc-tt" href={href(soc.tiktok)} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M16.6 3c.25 2.02 1.5 3.44 3.4 3.6v2.55c-1.1.11-2.06-.25-3.18-.93v5.62c0 3.05-2.28 5.16-5.03 5.16A5.1 5.1 0 0 1 6.7 14c0-2.94 2.4-5.1 5.34-4.9v2.66c-.28-.09-.6-.14-.92-.14-1.4 0-2.5 1.15-2.5 2.5s1.1 2.48 2.5 2.48c1.42 0 2.56-1.12 2.56-2.55V3h2.92z"/></svg><span>TikTok</span></a>}
        </div></Sec>);})()}
    <Sec n="≡" t="MEINE LOHNABRECHNUNGEN">
      {meine.length?meine.map(l=>(<div key={l.id} className="drow">
        <span className="b w150">{monthLabel(l.monat)}</span><span className="grow fns">{l.fname}</span>
        <button className="linkbtn" onClick={()=>down(l)}>{tt("Herunterladen")}</button></div>))
        :<Empty>{tt("Noch keine Lohnabrechnungen abgelegt — die Disposition stellt sie hier bereit.")}</Empty>}</Sec>
    <Sec n="☰" t="MEINE DATEN" sub="Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).">
      <div className="prof-row"><span>{tt("Name")}</span><b>{me.name}</b></div>
      {/* U1.5 — MEINE ANGABEN : SES FAITS, JAMAIS SON RANG (D3).
          Place ICI et pas dans un ecran neuf : c est deja l endroit ou il
          corrige son adresse et son telephone. Lui montrer ses trous a
          l endroit ou il peut les combler est tout l interet.
          Ni score, ni rang, ni note 0-100 — `meineAngaben` n en calcule
          aucun et ne recoit meme pas `noten`. noteSichtbar() reste intacte. */}
      {(()=>{
        // CORRECTION 14.08 — J AVAIS ECRIT ICI UNE « LIMITE ASSUMEE » FAUSSE.
        // Elle disait que `qualis` et `antraege` n etaient pas charges cote
        // Mitarbeiter, et j en avais fait une dette au journal ET dans la
        // capsule. Verification faite : `qualis` et `verf` sont des PROPS DE
        // CE COMPOSANT MEME, et `antraege` est en portee au site de rendu.
        // Il ne manquait que de les passer.
        //
        // La lecon, la meme que celle du defaut n154 : j ai declare une
        // contrainte sans l EXECUTER. Une lecture n est pas une execution —
        // y compris quand ce qu on lit est sa propre justification.
        //
        // Les heures sont LUES de leur source unique (`allEinsaetze` + net,
        // ce que `MaStunden` utilise) et non recalculees autrement : deux
        // calculs d une meme regle finissent toujours par diverger.
        // n°322 : le cumul d'heures du dossier — Einsatz contre Stammdaten,
        // les deux sources exactes que la campagne a vues diverger.
        const stdNet=allEinsaetze(data).filter(e=>gleicherName(e.name,me.name)&&e.wirk&&e.wirk.zaehlt)
          .reduce((acc,e)=>acc+(e.net||0),0);
        const a=meineAngaben(planungsKontext({stammdaten:data.stammdaten,
          qualis,antraege,verfuegbarkeit:verf,
          stunden:Math.round(stdNet/60*10)/10}),me,{heute:new Date()});
        return(<div style={{margin:"6px 0 10px"}}>
          <div className="fns" style={{fontWeight:700,color:a.unvollstaendig?C.amber:C.slate}}>
            {tt("Meine Angaben")}{a.unvollstaendig?` — ${a.unvollstaendig} ${tt("unvollständig")}`:""}
          </div>
          {a.luecken.map((l,i)=>(
            <div key={i} className="fns" style={{marginTop:2}}>
              <span className="wchip amber">{tt(l.text)}</span>
              <em className="fns" style={{fontStyle:"normal",color:C.slate,marginLeft:4}}>→ {tt(l.fix)}</em>
            </div>))}
          {a.scheine.map((sc,i)=>(
            <div key={"s"+i} className="fns" style={{marginTop:2,color:sc.abgelaufen?C.red:C.slate}}>
              🎓 {sc.name}{sc.ablauf?` · ${tt("gültig bis")} ${sc.ablauf}`:""}
            </div>))}
          {/* U1.5 · ses absences validees — les SIENNES, jamais celles d un autre. */}
          {a.abwesenheiten.map((ab,i)=>(
            <div key={"a"+i} className="fns" style={{marginTop:2,color:C.slate}}>
              🏖 {tt(ab.art)} · {ab.von}{ab.bis&&ab.bis!==ab.von?` – ${ab.bis}`:""}
            </div>))}
          {/* U1.5 · ses jours declares — le seul fait de cette liste qu il
              pilote lui-meme. On n en montre que les prochains. */}
          {a.verfuegbarTage.length>0&&(
            <div className="fns" style={{marginTop:2,color:C.slate}}>
              📅 {a.verfuegbarTage.filter(v=>v.wunsch).length} {tt("Tage möchte arbeiten")}
              {" · "}{a.verfuegbarTage.filter(v=>!v.wunsch).length} {tt("Tage nicht verfügbar")}
            </div>)}
          {/* U1.5 · ses heures. `unbekannt` si non cablees — JAMAIS 0, qui
              dirait « il n a pas travaille ». */}
          <div className="fns" style={{marginTop:2,color:C.slate}}>
            ⏱ {a.stunden.wert==null
              ? tt("Stunden unbekannt")
              : `${a.stunden.wert} ${tt("Stunden gesamt")}`}
          </div>
        </div>);
      })()}
      <label className="lbl">{tt("Startpunkt / Adresse")}
        <input className="inp" defaultValue={me.start||""} placeholder={tt("Straße Nr., PLZ Ort")} {...nurLesenFeld}
          onBlur={e=>{if(nurLesen)return;const v=clean(e.target.value);if(v!==(me.start||"")){updMe({start:v});toast(tt("Startpunkt aktualisiert — Stammdaten angepasst ✓"));}}}/></label>
      <label className="lbl">{tt("Telefon")}
        <input className="inp" inputMode="tel" defaultValue={me.tel?"+"+me.tel:""} placeholder={tt("+49 …")} {...nurLesenFeld}
          onBlur={e=>{if(nurLesen)return;const v=normTel(e.target.value);if(v!==(me.tel||"")){updMe({tel:v});toast(tt("Telefon aktualisiert — Stammdaten angepasst ✓"));}}}/></label></Sec>
    <Sec n="🎓" t="MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)"
      sub="Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.">
      {meineQ.length?meineQ.map(q=>{const dl=q.ablauf?Math.floor((revDate(q.ablauf)-today0())/86400000):null;
        return(<div key={q.id} className="drow"><span className="b w150">{q.name}</span>
          <span className="mono">{q.ablauf||tt("ohne Ablauf")}</span>
          {dl!=null&&dl<30&&<span className={"wchip "+(dl<0?"red":"amber")}>{dl<0?tt("abgelaufen"):`noch ${dl} Tage`}</span>}
          {q.fileId&&<button className="linkbtn" onClick={async()=>{const f=await getFile(q.fileId);
            if(!f)return toast(tt("Datei nicht gefunden"),"err");downloadDataUrl(f.name||q.name,f.data);}}>{tt("ansehen")}</button>}
          <button className="edp-del" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setQualis((qualis||[]).filter(x=>x.id!==q.id));}}>{tt("×")}</button></div>);})
        :<Empty>{tt("Noch keine Nachweise hinterlegt.")}</Empty>}
      <div className="fin-form" style={{marginTop:10}}>
        <input className="inp" placeholder={tt("Bezeichnung (z. B. Sehtest G25)")} value={qn} {...nurLesenFeld} onChange={e=>setQn(e.target.value)}/>
        <DatumFeld className="inp" title={nurLesen?tt(MA_ANSICHT_SPERRWORT):tt("Ablaufdatum")} value={qd} readOnly={nurLesen} disabled={nurLesen} onChange={e=>setQd(e.target.value)}/>
        <label className={"btn-ghost filebtn"+(nurLesen?" is-gesperrt":"")} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined}>{I.doc}<span>{qf?.name||tt("Datei (optional)")}</span>
          <input type="file" accept="image/*,application/pdf" style={{display:"none"}} disabled={nurLesen} onChange={e=>setQf(e.target.files?.[0]||null)}/></label>{qf&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>setQf(null)}>✕</button>}
        <button className="btn-prim" style={{width:"auto"}} {...gesperrt} onClick={addQuali}>{tt("Speichern")}</button></div></Sec>
    <Sec n="🌐" t="SPRACHE, GEBURTSTAG & NOTFALLKONTAKT">
      <label className="lbl">{tt("Sprache der App (Mitarbeiter-Ansicht)")}
        <select className="inp" value={me.sprache||"de"} disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onChange={e=>{if(nurLesen)return sperrHinweis();updMe({sprache:e.target.value});toast(tt("Sprache gespeichert"));}}>
          {LANGS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
      <label className="lbl">{tt("Geburtstag")} 🎂
        <DatumFeld className="inp" defaultValue={me.geburtstag||""} {...nurLesenFeld}
          onBlur={e=>{if(nurLesen)return;const v=e.target.value;if(v!==(me.geburtstag||"")){updMe({geburtstag:v});toast(tt("Geburtstag gespeichert — wir denken an dich!"));}}}/></label>
      <label className="lbl">{tt("Notfallkontakt — Name")}
        <input className="inp" defaultValue={me.notfallName||""} {...nurLesenFeld} onBlur={e=>{if(nurLesen)return;const v=clean(e.target.value);if(v!==(me.notfallName||"")){updMe({notfallName:v});toast(tt("Notfallkontakt gespeichert"));}}} placeholder={tt("z. B. Ehepartner, Eltern …")}/></label>
      <label className="lbl">{tt("Notfallkontakt — Telefon")}
        <input className="inp" inputMode="tel" defaultValue={me.notfallTel||""} {...nurLesenFeld} onBlur={e=>{if(nurLesen)return;const v=normTel(e.target.value);if(v!==(me.notfallTel||"")){updMe({notfallTel:v});toast(tt("Notfallkontakt gespeichert"));}}} placeholder={tt("+49 …")}/></label>
      <div className="hint">{tt("Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.")}</div></Sec>
    <Sec n="📅" t="MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN"
      sub="Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.">
      <div className="verf-grid">
        {Array.from({length:21},(_,i)=>{const d=new Date(today0().getTime()+i*86400000);
          const iso=isoDay(d);const v=((verf||{})[me.id]||{})[iso];
          return(<button key={iso} className={"verf-day"+(v==="nein"?" vx":v==="plus"?" vp":"")} {...gesperrt} onClick={()=>cycVerf(iso)}>
            <span className="vd-w">{["Mo","Di","Mi","Do","Fr","Sa","So"][(d.getDay()+6)%7]}</span>
            <span className="vd-d">{d.getDate()}.{d.getMonth()+1}.</span>
            <span className="vd-s">{v==="nein"?"✕":v==="plus"?"✚":"✓"}</span></button>);})}
      </div>
      <div className="hint" style={{marginTop:8}}>{tt("✓ frei · ✚ möchte gern zusätzlich arbeiten · ✕ nicht verfügbar. Kein Ersatz für einen Urlaubsantrag!")}</div></Sec>
    {!viewAs&&<Sec n="🔔" t={tt("BENACHRICHTIGUNGEN")}
      sub={tt("Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.")}>
      <PushOptIn toast={toast}/></Sec>}
    {!viewAs&&<Sec n="✱" t={tt("Passwort ändern")}>
      <label className="lbl">{tt("Neues Passwort")}<input className="inp" type={showP?"text":"password"} value={p1} onChange={e=>setP1(e.target.value)} autoComplete="new-password"/></label>
      <label className="lbl">{tt("Wiederholen")}<input className="inp" type={showP?"text":"password"} value={p2} onChange={e=>setP2(e.target.value)} autoComplete="new-password"/></label>
      <button type="button" className="linkbtn" onClick={()=>setShowP(s=>!s)}>{showP?"🙈 "+tt("verbergen"):"👁 "+tt("Passwort anzeigen")}</button>
      <button className="btn-prim" style={{marginTop:10}} disabled={busyPw} onClick={savePassword}>{busyPw?"…":tt("Passwort speichern")}</button>
      <div className="hint" style={{marginTop:8}}>{tt("Mindestens 6 Zeichen. Ändert dein Login-Passwort.")}</div></Sec>}
  </div>);
}


// ---------- V13: Erst-Login (Premium-Willkommen) ----------
function FirstLogin({me,sd,setStammdaten,toast}){
  const[step,setStep]=useState(0);
  const[lang,setLang]=useState(me.sprache||LANG||"de");
  const[nfName,setNfName]=useState(me.notfallName||"");
  const[nfTel,setNfTel]=useState(me.notfallTel||"");
  const[gb,setGb]=useState(me.geburtstag||"");
  const patch=(extra)=>setStammdaten({...sd,mitarbeiter:(sd.mitarbeiter||[]).map(m=>m.id===me.id?{...m,...extra,setupOk:true}:m)});
  // Change la langue en direct : met à jour la langue du Mitarbeiter → l'app se réaffiche aussitôt.
  const updLang=(k)=>{setLang(k);setStammdaten({...sd,mitarbeiter:(sd.mitarbeiter||[]).map(m=>m.id===me.id?{...m,sprache:k}:m)});};
  const save=()=>{
    patch({sprache:lang,notfallName:clean(nfName),notfallTel:normTel(nfTel),geburtstag:gb||""});
    toast(tt("Willkommen an Bord! Profil eingerichtet ✓"));};
  const vor=(me.name||"").split(" ")[0];
  return(<div className="modal-bg fl-bg"><div className="fl-card">
    <div className="fl-hero">
      <div className="fl-deco d1"/><div className="fl-deco d2"/>
      <LogoChip h={34}/>
      <div className="fl-ava"><Avatar id={me.id} name={me.name} size={72}/></div>
      <h2>{tt("Willkommen")}, {vor}! <span className="fl-wave">👋</span></h2>
      <p>{tt("Schön, dass du da bist. Zwei Minuten — dann ist deine App startklar.")}</p>
      <div className="fl-steps">{[0,1].map(i=><i key={i} className={"fl-dot"+(i===step?" on":i<step?" done":"")}/>)}</div>
    </div>
    <div className="fl-body">
      {step===0&&<>
        <div className="fl-h">{tt("Deine Sprache")} 🌍</div>
        <div className="fl-langs">
          {LANGS.map(([k,l])=>(<button key={k} className={"fl-lang"+(lang===k?" on":"")} onClick={()=>updLang(k)}>
            {{de:"🇩🇪",fr:"🇫🇷",en:"🇬🇧",tr:"🇹🇷",pl:"🇵🇱",ro:"🇷🇴"}[k]}<span>{l}</span></button>))}
        </div>
        <div className="fl-h" style={{marginTop:16}}>{tt("Dein Geburtstag")} 🎂</div>
        <DatumFeld className="inp" value={gb} onChange={e=>setGb(e.target.value)}/>
        <div className="hint">{tt("Damit das Team dir gratulieren kann — und für die Personalakte.")}</div>
      </>}
      {step===1&&<>
        <div className="fl-h">{tt("Notfallkontakt")} 🚨</div>
        <input className="inp" value={nfName} onChange={e=>setNfName(e.target.value)} placeholder={tt("Name (z. B. Ehepartner, Eltern …)")}/>
        <input className="inp" style={{marginTop:8}} inputMode="tel" value={nfTel} onChange={e=>setNfTel(e.target.value)} placeholder="+49 …"/>
        <div className="hint">{tt("Sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.")}</div>
      </>}
      <div className="fl-nav">
        {step>0?<button className="btn-ghost" onClick={()=>setStep(step-1)}>‹ {tt("Zurück")}</button>:<span/>}
        {step<1?<button className="fl-cta" onClick={()=>setStep(step+1)}>{tt("Weiter")} ›</button>
               :<button className="fl-cta" onClick={save}>🚀 {tt("Los geht's!")}</button>}
      </div>
      <button className="fl-skip" onClick={()=>patch({sprache:lang})}>{tt("Später einrichten — direkt zur App")}</button>
    </div>
  </div></div>);
}

// ---------- ANTRAG-MODAL (Urlaub · Krankmeldung+AU · Gespräch · Vorschuss) ----------
function AntragModal({typ,maName="",onClose,onSubmit,shifts}){
  const M=ANTRAG_META[typ];
  // Bloc 10 : la Vorlage officielle (state:verwaltung.urlaubVorlage) — lue
  // directement pour rester disponible même hors du profil Verwaltung.
  const[vorlage,setVorlage]=useState(null);
  useEffect(()=>{let ok=true;
    if(typ==="urlaub")sGet("state:verwaltung",{}).then(v=>{if(ok)setVorlage((v&&v.urlaubVorlage)||null);}).catch(()=>{});
    return()=>{ok=false;};},[typ]);
  const[von,setVon]=useState("");const[bis,setBis]=useState("");
  const[detail,setDetail]=useState("");const[betrag,setBetrag]=useState("");
  const[art,setArt]=useState("Urlaub");
  const fRef=useRef();const[fname,setFname]=useState("");const[busy,setBusy]=useState(false);
  // n°124 : ces trois refus passaient par `alert()` — invisible en WebView
  // native. Un Mitarbeiter sur son téléphone appuyait sur « Senden », rien ne
  // partait, et RIEN ne le lui disait. Le message vit maintenant DANS le
  // formulaire, à côté du bouton qui vient d'être refusé.
  const[fehler,setFehler]=useState("");
  const ok=async()=>{
    setFehler("");
    if((typ==="urlaub"||typ==="krank")&&!von)return setFehler(tt("Bitte Datum wählen."));
    if(typ==="vorschuss"&&!betrag)return setFehler(tt("Bitte Betrag angeben."));
    if(typ==="tausch"&&!von)return setFehler(tt("Bitte Schicht wählen."));
    let fileAtt;
    const f=fRef.current?.files?.[0];
    if((typ==="krank"||typ==="urlaub")&&f){setBusy(true);
      try{fileAtt=await prepFile(f,1400);}
      catch(err){setBusy(false);return setFehler(err.message);}}
    onSubmit(typ,{von:typ==="tausch"?undefined:(von||undefined),bis:typ==="tausch"?undefined:(bis||von||undefined),
      art:typ==="urlaub"?art:undefined,
      betrag:betrag?+betrag:undefined,fileAtt,
      detail:typ==="urlaub"?`${art}${detail?" – "+detail:""}`
        :typ==="krank"?`Krank ${von}${bis&&bis!==von?" – "+bis:""}${detail?" · "+detail:""}`
        :typ==="tausch"?`Tausch: ${von}${detail?" — "+detail:""}`
        :detail||M.label});};
  return(<div className="modal-bg" onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div className="modal">
      <div className="modal-h"><span className="antrag-ic" style={{background:M.c}}>{M.ic}</span>
        <b>{tt(M.label)}</b><button className="m-x" onClick={onClose}>{tt("×")}</button></div>
      {typ==="urlaub"&&<>
        {/* Bloc 10 (mission 48) : la VORLAGE officielle téléversée par la
            Verwaltung — le MA la télécharge (1), la remplit (2), la
            re-téléverse ci-dessous (3), envoie (4) et suit le statut (5). */}
        {vorlage&&<button type="button" className="linkbtn no-print" style={{marginBottom:6}}
          onClick={async()=>{const f=await getFile(vorlage.fileId);
            if(!f)return setFehler(tt("Datei nicht gefunden"));
            downloadDataUrl(vorlage.fname||"Urlaubsantrag-Vorlage",f.data);}}>
          📥 {tt("Offizielle Vorlage herunterladen")} ({vorlage.fname})</button>}
        {/* Cahier §12 (Bloc 4.5) : le MODÈLE téléchargeable — rempli des
            champs déjà saisis, imprimable, signable, redéposable en pièce. */}
        <button type="button" className="linkbtn no-print" style={{marginBottom:6}} onClick={()=>{
          const z=(x)=>String(x||"").replace(/</g,"&lt;");
          const html="<!doctype html><html><head><meta charset=\"utf-8\"><title>Urlaubsantrag</title>"
            +"<style>body{font-family:"+FONT_STACK+";max-width:640px;margin:40px auto;color:#1a2b4a}"
            +"h1{font-size:20px;border-bottom:2px solid #1a2b4a;padding-bottom:8px}"
            +"table{width:100%;border-collapse:collapse;margin-top:16px}td{border:1px solid #999;padding:10px;font-size:14px}"
            +".sig{margin-top:60px;display:flex;justify-content:space-between}.sig div{border-top:1px solid #333;width:40%;padding-top:6px;font-size:12px}</style>"
            +"</head><body><h1>Josan GmbH — Urlaubsantrag</h1><table>"
            +"<tr><td><b>Mitarbeiter</b></td><td>"+z(maName)+"</td></tr>"
            +"<tr><td><b>Art</b></td><td>"+z(art)+"</td></tr>"
            +"<tr><td><b>Von</b></td><td>"+z(von||"____________")+"</td></tr>"
            +"<tr><td><b>Bis</b></td><td>"+z(bis||von||"____________")+"</td></tr>"
            +"<tr><td><b>Anmerkung</b></td><td>"+z(detail)+"</td></tr>"
            +"<tr><td><b>Datum des Antrags</b></td><td>"+new Date().toLocaleDateString("de-DE")+"</td></tr></table>"
            +"<p style=\"font-size:12px;margin-top:16px\">Verlauf: eingereicht → in Prüfung → genehmigt / abgelehnt. "
            +"Das unterschriebene Formular kann als Foto/PDF dem Antrag beigefügt werden.</p>"
            +"<div class=\"sig\"><div>Unterschrift Mitarbeiter</div><div>Unterschrift Verwaltung</div></div>"
            +"<scr"+"ipt>window.print()</scr"+"ipt></body></html>";
          const w2=window.open("","_blank");if(w2){w2.document.write(html);w2.document.close();}
        }}>📄 {tt("Urlaubsantrag-Formular herunterladen / drucken")}</button>
        <label className="lbl">{tt("Art")}</label>
        <select className="inp" value={art} onChange={e=>setArt(e.target.value)}>
          {["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"].map(a=><option key={a} value={a}>{tt(a)}</option>)}</select>
        <div className="row2"><div><label className="lbl">{tt("Von")}</label><DatumFeld className="inp" value={von} onChange={e=>setVon(e.target.value)}/></div>
          <div><label className="lbl">{tt("Bis")}</label><DatumFeld className="inp" value={bis} onChange={e=>setBis(e.target.value)}/></div></div>
        <label className="lbl">{tt("Anmerkung (optional)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. Familienfeier")}/>
        <label className="lbl">{tt("Dokument (optional — z. B. Nachweis / Buchung)")}</label>
        <label className="btn-ghost filebtn full">{I.camera}<span>{fname||tt("Foto / PDF auswählen")}</span>
          <input ref={fRef} type="file" accept="image/*,application/pdf" style={{display:"none"}}
            onChange={e=>setFname(e.target.files?.[0]?.name||"")}/></label>
        {fname&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>{if(fRef.current)fRef.current.value="";setFname("");}}>✕ {tt("Datei entfernen")}</button>}</>}
      {typ==="krank"&&<>
        <div className="row2"><div><label className="lbl">{tt("Krank von")}</label><DatumFeld className="inp" value={von} onChange={e=>setVon(e.target.value)}/></div>
          <div><label className="lbl">{tt("Bis (voraussichtlich)")}</label><DatumFeld className="inp" value={bis} onChange={e=>setBis(e.target.value)}/></div></div>
        <label className="lbl">{tt("AU-Bescheinigung (Foto oder PDF)")}</label>
        <label className="btn-ghost filebtn full">{I.camera}<span>{fname||tt("Foto / PDF auswählen")}</span>
          <input ref={fRef} type="file" accept="image/*,application/pdf" style={{display:"none"}}
            onChange={e=>setFname(e.target.files?.[0]?.name||"")}/></label>
        {fname&&<button type="button" className="linkbtn" style={{color:C.red}} onClick={()=>{if(fRef.current)fRef.current.value="";setFname("");}}>{tt("✕ Datei entfernen")}</button>}
        <label className="lbl">{tt("Anmerkung (optional)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. Arzttermin Montag")}/>
        <div className="hint" style={{marginTop:8}}>{tt("Geht direkt an die Disposition. Nach Bestätigung wirst du im Plan automatisch als abwesend geführt. Die AU kannst du auch später nachreichen.")}</div></>}
      {typ==="gespraech"&&<>
        <label className="lbl">{tt("Thema / Wunschtermin")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. Gespräch über Einsatzgebiet, gern Di/Mi")}/></>}
      {typ==="vorschuss"&&<>
        <label className="lbl">{tt("Betrag (€)")}</label>
        <input className="inp" type="number" value={betrag} onChange={e=>setBetrag(e.target.value)} placeholder={tt("z. B. 300")}/>
        <label className="lbl">{tt("Anmerkung (optional)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("Optional …")}/></>}
      {typ==="tausch"&&<>
        <label className="lbl">{tt("Welche Schicht?")}</label>
        <select className="inp" value={von} onChange={e=>setVon(e.target.value)}>
          <option value="">{tt("— Schicht wählen —")}</option>
          {(shifts||[]).map((s,i)=>{const lbl=`${tt(DAYS_S[s.tag])} ${dateLabel(s.start)} · ${s.baustelle} (${s.funktion||"—"})`;
            return<option key={i} value={lbl}>{lbl}</option>;})}</select>
        <label className="lbl">{tt("Tausch-Wunsch (mit wem / warum)")}</label>
        <textarea className="inp ta" rows={3} value={detail} onChange={e=>setDetail(e.target.value)} placeholder={tt("z. B. mit Saad tauschen — Familientermin")}/>
        <div className="hint" style={{marginTop:8}}>{tt("Die Einsatzleitung entscheidet und trägt den Plan um — die Antwort siehst du hier unter „Anträge“.")}</div></>}
      {/* n°124 : le refus se lit LÀ, juste au-dessus du bouton qui vient
          d'être appuyé. L'`alert()` d'avant ne s'ouvrait pas en WebView
          native : le Mitarbeiter appuyait, rien ne partait, rien ne le
          disait. Un refus muet vaut une panne. */}
      {fehler&&<div className="hint" role="alert"
        style={{marginTop:10,color:C.red,fontWeight:800}}>⚠ {fehler}</div>}
      <div className="m-actions">
        <button className="btn-ghost" onClick={onClose} disabled={busy}>{tt("Abbrechen")}</button>
        <button className="btn-prim" style={{width:"auto"}} onClick={ok} disabled={busy}>{busy?tt("Wird gesendet …"):tt("Senden")}</button></div>
    </div></div>);
}



// --- Montage assure par src/main.jsx (App deja exporte plus haut) ---
