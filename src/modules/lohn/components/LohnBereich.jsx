/* eslint-disable react-refresh/only-export-components -- BUGS-947 (JOSAN-V2-F18, S165-2) : `verschiebe` et `vorMonat` sont les deux deplacements PURS de la barre de periode. Elles sont exportees pour que le banc les eprouve - un ancre au 31 du mois, une frontiere d'annee - sans monter l'ecran ni la file de requetes. Meme precedent, mot pour mot, que `stellungnahmeLoeschenMitFrage` en tete de notation/components/StellungnahmeBereich.jsx et `kraftstoffModusInfo` en tete de koordination/components/GfCockpit.jsx. */
// ============================================================
//  LohnBereich — écran du profil LOHN (P7, PLAN-V2 §7-P7,
//  docs/ANFORDERUNGEN-WORTLAUT.md §24/§11). Trois onglets :
//    · monat        — Lohn-Monat automatisch : Grundlohn (Netto-Std ×
//                     Stundensatz) + Zuschläge (Nacht/So/Feiertag),
//                     règle Ausfall bezahlt (heures comptées), Export
//                     CSV + DATEV pour le Steuerberater.
//    · verlauf      — Mitarbeiter-Verlauf Tag/Woche/Monat/Jahr (base
//                     d'export §24) + CSV.
//    · konditionen  — Konditionen einstellbar : Stundensätze je Funktion,
//                     Zuschlag-Sätze, Pausenregeln, Feiertage + réglages
//                     v2 (Ausfall bezahlt, nur bestätigt, Rundung, Ziel h).
//
//  Le calcul RÉUTILISE lib/lohn.js (mêmes chiffres que le Lohn-Monat v1
//  et que buildGeld) ; les conditions vivent dans stammdaten (édition via
//  setStammdaten) — app = source unique. N'altère pas le Lohn v1.
// ============================================================
import { leerSatz } from "../../../lib/planUngelesen.js"; import { klickZeile } from "../../gemeinsam/barrierefrei.js"; import { meldeLohnDivergenz } from "../../../lib/sentinelle.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { useWurzelMarke, stFormKette } from "../../gemeinsam/wurzelMarke.js"; import Verbandbuch from "../../arbeitsunfall/components/Verbandbuch.jsx"; import { ARBEITSUNFALL_SCHALTER } from "../../arbeitsunfall/logic.js"; import { schalterAn as t01SchalterAn } from "../../../data/backendFlag.js";   /* T01 (12.11) : Verbandbuch */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { dateiAusgeben } from "../../../lib/dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune — même Blob (mêmes octets), même nom ; seule la livraison change
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import "../rundeLohn1226.css"; import { NUR_SUIVI_ROLLEN } from "../rechte.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { useContext } from "react"; import { geltungFrisch, useDurchfuehrungStand } from "../lohnMonatQuelle.js"; import { nurNachtrag } from "../lohnAusgleich.js"; import { lohnMonatWunsch } from "../monatWunsch1223.js"; import MonatRuhig from "./MonatRuhig1223.jsx"; import { ausgleichPlatz, kategorienPlatz, monatPlatz } from "../lohnGeteilt1223.js"; import { MonatGeteiltKontext, monatGeteiltProps } from "./monatGeteilt.js"; import { lohnSegmentStart, lohnSegmentMerken } from "../lohnSegmentMerken.js";   // P28 (lohn:monat_geteilt) ; P32 (lohn:segment_merken)
import { useQuery, useQueryClient } from "@tanstack/react-query"; import LohnPostfach from "./LohnPostfach.jsx"; import { lohnPostfachAn } from "../lohnPostfach.js"; import { readFromKarte, schalterAn } from "../../../data/backendFlag.js"; import { FIX_GROS1, ausgabeGelungen, monatNachbarn, einmal, imFilet } from "../../../lib/fixGros1.js";   /* gros-1 (08.12) : read_from["stamm:fix_gros1_1208"], AUS = comme avant */ // M2.reste-non-fait 12.11 : Wortlaut 525 Lohn-Postfach, AUS postfach:lohn (collé)
import ZentraleKopf from "../../gemeinsam/ZentraleKopf.jsx"; import { tt } from "../../../i18n.js"; import RechnungsausgangImport from "./RechnungsausgangImport.jsx";   // G1 (Proprietaire 09.11.2026)
import { clean, euroTausend as euro, fmtH, rund2 } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
import { dateLabel, monthKey, monthLabel, dayDate, DAYS_S, heuteIso, berlinDatum } from "../../../lib/dates.js";
// 04.09.2026, scénario S34 — « die Waisenzeile, die ihren Namen behält ». La
// ligne d'un homme parti au milieu du mois survit ici comme au Lohn-Monat
// hérité : elle vient des Einsätze, pas des Stammdaten. Elle ne disait pas
// qu'elle était orpheline — ni le mot, ni le jour. `austrittsDatum` est la
// seule source qui puisse encore le dire, la fiche ayant disparu.
import { lohnZeileAustritt, lohnZeileVorab, lohnVerlaufOptionen, lohnVerlaufFreigabeId, lohnVerlaufSicht, lohnVerlaufTrifft } from "../lohnGruppeZeile.js"; import LohnUngeklaertSignal from "./LohnUngeklaertSignal.jsx";   // M3.w11 · lohn:gruppe_maid_1122 (ligne remplacée)
import { blockDays } from "../../../lib/woche.js";
import { setPausenregel, maByName, einsatzAnzeigeTotal, ZUSCHLAG_DEF, lohnartFuerRegel, mitFestenLohnarten, lohnartKollisionen, satzHerkunft, gueltigAbVon, regelGiltAm, vmaRegelAm, AUSFALL_OHNE_ZUSCHLAEGE_AB } from "../../../lib/lohn.js";
// 05.09.2026 · DÉCISION 3 — la date d'effet d'une règle de Zuschlag se saisit
// dans le champ de date de la maison, ici comme dans l'éditeur Stammdaten.
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
// Wortlaut 249 : le champ qui attend la fin du nombre au lieu de sauvegarder
// (et de toaster) à chaque touche, et la porte pure qu'il appelle au commit.
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx"; import { useKeinAnschnitt } from "../../../lib/feldPassung.js";
import { zahlUrteil, zahlWert } from "../../../lib/eingabeUrteil.js";
import { sGet } from "../../../lib/storage.js"; import { istLohnKollision, lohnKollisionText } from "../kollisionText.js"; import { datevOhnePnrListe, datevOhnePnrFragen } from "../datevOhnePnr.js"; import { istOhneNetz, FREIGABE_OHNE_NETZ_TEXT, freigabeKnopfText } from "../freigabeNetz.js"; import { useLohnAusgleich } from "../useLohnAusgleich.js";   // LOT K 2 : la collision se nomme
import { logEreignis, verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js"; import { abzugBearbeiter } from "../abzugBearbeiter.js"; import ZuschlagSaetze from "./ZuschlagSaetze.jsx"; import { darfZuschlaegeBearbeiten, ZS_NUR_LESEN, ZS_FS } from "../zuschlagSaetze.js";
// 05.09.2026 · DÉCISION 28 — LE DÉPÔT DES FICHIERS DE PAIE SORTIS. La porte
// vit chez le domaine `dateien` (celui de sa garde de rôle) ; cet écran la
// branche UNE SEULE FOIS, dans `exportSpur` — voir le bloc de cette fonction.
import { lohnExportAblegen, lohnExportMeldung } from "../../dateien/lohnexport.js";
import { kategorienAusDaten, kategorienVerlauf, nachweisReihe } from "../nachweis.js";
// 04.09 (R01 · A9) — l'encre des jetons ambre du Lohn ; le pourquoi est
// dans `../farben.js`, avec les quatre contrastes mesures par la sonde.
import { AMBER_LESBAR } from "../farben.js";
// n°71 : les jours Büro validés nourrissent aussi le PDF du Verlaufs (Bloc 29).
import { bueroRepository, bueroKetteStundenProTag } from "../buero.js"; import { konditionMonatAn, konfigImMonat } from "../bueroDatiert.js"; import { bueroEinsaetzeFuer } from "../../../lib/lohnSchalter1117b1e.js";
// 04.11.2026 · AUD-D16-G5-012 : CONF_KEY/CONF2_KEY se lisent dans ../lohnMonatQuelle.js (useLohnStatusMap).
// Cahier §12 (Bloc 4.5) : « document manquant, expiré, invalide ou non
// vérifié → ni planification, NI LIBÉRATION DU SALAIRE ».
import { verwaltungRepository } from "../../verwaltung/repository.js";
// 11.09.2026 — l'ecran et la porte lisent LA MEME regle du mois travaille
// (voir le bloc de `lohnSperren`). `nichtPlanbar` n'a plus de lecteur ici : il
// jugeait l'homme AUJOURD'HUI, la paie juge le mois qui a ete fait.
import { lohnSperrenImMonat } from "../lohnSperren1223.js"; import { medizinStand } from "../../verwaltung/medizinUrteil.js";
// 24.09.2026 (VT2609, BE|lohn|lohn-stundenloehne) : la table des
// Stundensätze (STUNDENSÄTZE JE MITARBEITER & FUNKTION) rendait les mêmes
// treize colonnes pour tout le monde, et la cellule du nom ne disait jamais
// lesquelles cet homme exerce : poser un Festsatz au hasard écraserait son
// Grundlohn sur une fonction qu'il ne tient peut-être jamais. `funktionenVon`
// porte déjà cette réponse (le même catalogue de codes, posé par Verwaltung,
// lu par `maPlanbar`/`nichtPlanbar`) ; il ne manquait qu'à l'écran de la lire.
import { funktionenVon } from "../../verwaltung/logic.js"; import StundensatzMatrix, { StundensatzAbweichungen } from "./StundensatzMatrix.jsx";   // Inhaber 30.10.2026 : die Matrix liest Stundenlöhne
import { tabelleMitGeldSpalten } from "../monatExportSpalten.js"; import { monateLueckenlos } from "../monatListe.js"; import { useLohnKonfig, useLohnVorschauQuellen, useLohnSonderfaelle, LOHN_KONFIG_Q } from "../hooks.js"; import { AZK_KORREKTUR_KEY } from "../azk.js"; import { AZK_EINSTELLUNGEN_KEY } from "../azkEinstellungenRegel.js"; import AzkEinstellungen from "./AzkEinstellungen.jsx"; import { aufstockungAn, aufstockungSumme, mitAufstockung } from "../aufstockungSpalte.js"; import { mindestJeTag } from "../logic.js"; import { geldLinie } from "../../../lib/lohn.js";   // AUD-D16-G5-003
// Wortlaut 25.07 (24) : les coupures carburant remontent dans la paie et se
// tranchent ici — la confirmation remet le compte du Mitarbeiter à zéro.
import LohnabzuegeTab from "./LohnabzuegeTab.jsx";
// Bloc 2.4 (Wortlaut 38) : le Vorlage-Nachweis rempli par l'app, par MA et par mois.
import NachweisTab from "./NachweisTab.jsx";
// Bloc 13 : les défauts ÜZ/NZ/SZ/FZ — placeholders de l'éditeur Konditionen.
import { NACHWEIS_SAETZE_STANDARD } from "../nachweis.js";
// n°104 : la grille Absenz × Vertragsart — quand l'absence est-elle payée ?
import { VERTRAGSARTEN as VERTRAGS_KATALOG, absenzBezahlt, upRegelAb, UP_REGEL_AB_STANDARD } from "../../../lib/vertrag.js"; import { urlaubsentgelt13Wochen } from "../urlaubsentgelt.js";
import { wochenZiel } from "../vertragsWochen.js";
import { ZEIT_KATEGORIEN } from "../../../lib/funktionen.js";
const ABSENZ_KATEGORIEN = ZEIT_KATEGORIEN.filter((z) => z.bezahlt);
// Bloc 2.3 : Baustelle et Büro — deux calculs jamais mélangés.
import BueroTab from "./BueroTab.jsx";
// Bloc 13 : la liste des cas à clarifier — le circuit à cinq statuts.
import KlaerungTab from "./KlaerungTab.jsx";
// n°236 : le mot « für Lohn freigegeben » doit se lire du côté de la paie.
import { lohnKlaerungRepository, LOHN_KLAERUNG_QK, offeneFaelleImMonat, offeneFaelleFuerPerson } from "../klaerung.js";
// 04.09.2026 — LA FREIGABE PAR SALARIÉ (S24/S40) : la porte et sa lecture pure.
import { lohnRepository, LOHN_FREIGABE_QK, istFreigegeben, freigabeSchluessel, lohnDokumentSperrText, lohnSperrGrundText } from "../repository.js"; import { ruecknahmeVorabSperre } from "../freigabeVorab.js"; import { vmaRechtText } from "../repository.js"; import { darfLohnsaetzePflegen, saetzeLesbar } from "../../../lib/lohnsaetze.js";   // M1.ba-03b : le refus de la porte dit AVANT le clic
// 04.09.2026 (décision C5) — les domaines de droit de la paie : `lohn` pour la
// Freigabe, `lohn_export` pour les quatre fichiers qui sortent d'ici.
import { darfLohn, rechtEntzogenText } from "../rechte.js"; import { abschlussRechnerFuer } from "../../statistik/lohnkosten.js"; import AbwesenheitHinweise from "./AbwesenheitHinweise.jsx";   // QCM B5
import { frage } from "../../../lib/frage.js"; import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js"; import { mitRegelFrage, regelFragen, RegelEntwurf } from "../../zwillingFolgen/regelFragen.jsx"; import { datevPnrPruefliste, datevPnrVerweigern } from "../../../lib/datevPersonalnr.js"; import SammelFreigabeKnopf from "./SammelFreigabeKnopf.jsx"; import SammelRuecknahmeKnopf from "./SammelRuecknahmeKnopf.jsx"; import { freigabeFehler } from "../sammelfreigabe.js";   // 15-H1 (W2-e) : Sammel-Freigabe
// §8.2 — le Prüfassistent : les dix anomalies, la simulation avant clôture.
import PruefassistentPanel from "./PruefassistentPanel.jsx"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx";   // PLAN SMART 12.11 · CH5 : « Verbunden » sur le mois (AUS smart.verbunden_alle)
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { useLohnabzuege, useVerbrauchsWochen } from "../../kraftstoff/hooks.js";
// Clause 419 ④ : la semaine payee au-dela du seuil sur son estimation entre au
// Pruefassistent, lue par la meme porte que le Leitstand du Kraftstoff.
import { verbrauchPruefPunkte, wochenTage } from "../../kraftstoff/verbrauchSchaetzung.js";
// P8 : la clôture vit là où les chiffres du mois se forment.
import MonatsAbschluss from "../../abschluss/components/MonatsAbschluss.jsx"; import { abschlussPruefung, abweichungZumSchnappschuss, KONSTAT_PFLICHT_SCHALTER } from "../../abschluss/logic.js"; import { istOffenImMonat, offenImMonat } from "../../abschluss/offen.js"; import { planenSmartAn } from "../../planenSmart/schalter.js"; import { belegeImMonat } from "../../planenSmart/pruefung/quellen1224.js"; import { useTankbelege } from "../../planenSmart/pruefung/useTankbelege1224.js"; import { abschlussRepository } from "../../abschluss/repository.js";
import {
  PERIODEN, periodeLabel, periodenKey, periodenTitel,
  berechneLohnMonat, maVerlauf, maMonatDetail, monateVerfuegbar,
  csvMonat, csvDatev, csvVerlauf, datevZeilen, stundenDez, stundenDezSumme,
  // 01.10.2026 · décision 42 : le troisième fichier, qui porte les deux.
  csvLohnGesamt,
  abzuegeJeMitarbeiter, mitAbzuegen, lohnZeitraum,
  // 05.09.2026 · DÉCISION 1 — le tri de la Freigabe vit à la porte ; l'écran
  // lui apporte la question et NOMME ce qui reste dehors avant de partir.
  freigabeAuswahl,
  // 05.09.2026 (16 h) · DÉCISION 27 — les quatre autres portes trient de même,
  // refont leur total sur les lignes retenues, et portent la mention.
  freigabeVermerk, verlaufFreigabeAuswahl,
  // BUGS-947 (S162-8/S166-1) : le MEME outil sert le pied du tableau quand une
  // recherche filtre son corps. « Refaite sur les seules lignes retenues, avec
  // l'arithmetique de berechneLohnMonat + mitAbzuegen » — deja ecrit, et c'est
  // ce qui garantit qu'aucun second arrondi n'entre.
  freigabeSumme,
  // 05.09.2026, confirmation KONF2 de S15 — l'identité qui porte la Freigabe
  // a REJOINT la porte qui la consomme : elle doit connaître, comme la paie,
  // celui qui vient de partir. Voir `logic.js#lohnFreigabeId`.
  // lohnFreigabeId : lu par lohnZeileFreigabeId (lohnGruppeMaId.js) depuis M3.w11c
} from "../logic.js"; import { konstatOffenImMonat, fremdeBestaetigungenJeWoche, bestaetigungsStandImMonat } from "../logic.js"; import { konstatJeZeile, konstatDerZeile, datevPrueflingeZeilen } from "../lohnBereichFiche.js"; import { konstatRueckfrage, konstatZaehlerText } from "../monatsende.js"; import { konstatOffenListe, konstatWochen, konstatMonatAn, startMonat } from "../konstatMonat1226.js"; import { useKonstatMonate } from "../useKonstatMonate1226.js"; import OhneZusage from "./OhneZusage.jsx"; import IstWarten from "./IstWarten.jsx"; import KonstatMonat from "./KonstatMonat.jsx"; import { abwesenheitsPruefer } from "../../abwesenheit/deckung.js"; import { gleicherName } from "../../../lib/format.js"; import { rechteDienst } from "../../../lib/dienste.js";   // 15-M6 (W2-e)
// §8.2 — le Prüfassistent alimente AUSSI le contrôle de clôture (08.08).
import { lohnZeilenAus, lohnAnomalien, lohnBlocker as lohnBlockerVon } from "../pruefassistent.js"; import { azkStandVergleich } from "../azkStandVergleich1224.js";
// Export premium (gabarit unique navy/or — PLAN-V2 §11)
import { neuesDokument, kpiBlock, tabelleBlock, textBlock } from "../../../lib/export/dokument.js";
import { erzeugePremiumPdf } from "../../../lib/export/pdf.js"; import SatzFehltHier from "./SatzFehltHier.jsx"; import { exportGesagt } from "../exportGesagt.js";
import { erzeugePremiumExcel } from "../../../lib/export/excel.js"; import BetragLive, { standGemalt } from "../betragLive.jsx"; import { bussgeldAbzugAn } from "../../fuhrpark/bussgeld.js"; import { abzugSperreVon, lohnSperreVon, planFrueherText, LOHN_QUELLEN } from "../abzugSperre.js"; import LohnSperreBand from "./LohnSperreBand.jsx"; import { darfPfaendung, pfaendungAn, pfaendungRepository, PFAENDUNG_QK } from "../pfaendung.js"; import { pfaendungNeutral, pfaendungProMonat } from "../pfaendungRegel.js"; import PfaendungLohnart from "./PfaendungLohnart.jsx"; import { motiveIn, motivStunden, tabelleMitMotiven } from "../ausfallMotiv1224.js"; import { useFreigabeWartet, FREIGABE_IN_SCHLANGE_TEXT, freigabeAbgelehntSatz, FREIGABE_KONFLIKT_TEXT, schonFreigegebenVon } from "../freigabeWartet.js"; import { betraegeGeaendert, freigabenGeaendert, geaendertText } from "../lohnStandGeaendert.js"; import { lohnStandMerken } from "../lohnStand.js"; import { leseFehlerListe } from "../../../lib/leseFehler.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { planZeitraumUngelesen, planUngeleseneKw } from "../../../lib/planUngelesen.js"; import { satzUngelesen, SATZ_QUELLEN, SATZ_UNGELESEN, NICHT_GELESEN, satzWort } from "../satzUngelesen.js"; import { planFrueherTor } from "../planTor.js"; import { fuhrparkAbzugRepository } from "../fuhrparkAbzug.js";   // T07
import { exEuro, exStundenDez, dateiName, lohnDateiname, csvMitBom } from "../../../lib/export/brand.js"; import LohnEinstellungen from "../einstellungen/LohnEinstellungen.jsx"; import { lohnEinstellungenAn } from "../einstellungen/repository.js";   // LOHN-EINSTELLUNGEN T1 (14.11.2026) : Reiter nur unter read_from["lohn:einstellungen"] = "ein"
import { mitarbeiterVerlaufDokument } from "../export.js"; import { nachtragSatz } from "../verlaufNachtrag1224.js"; import { useZuschlagMonatSchutz, regelSpurWartet } from "../zuschlagMonatSchutz.js"; import { useVerlaufTor } from "../verlaufTor.js"; import { LOHN_BRUTTO_HINWEIS, bruttoHinweisAn } from "../bruttoHinweis.js";   /* P24 (lohn:brutto_hinweis) */ import { ABGELEHNT, geprueftSchreiben } from "../stammdatenRueckleser.js"; import AzkAuszahlungFelder from "./AzkAuszahlungFelder.jsx"; import VmaAussendienstFeld from "./VmaAussendienstFeld.jsx"; import ArbeitgeberAnteilFeld from "./ArbeitgeberAnteilFeld.jsx"; import AzkModusJeMa from "./AzkModusJeMa.jsx"; import FeiertageListe from "./FeiertageListe.jsx"; import { StammdatenSchreiben } from "./nachweis/stammdatenSchreiben.js"; import AusfallVma from "./AusfallVma.jsx"; import AzkMonatsentscheid from "./AzkMonatsentscheid.jsx"; import { useAzkAuszahlung, AZK_EINSTELLUNGEN_QK, AZK_AUSZAHLUNG_KETTE_QK, azkAuszahlungKetteLesen, azkEinstellungenLesen } from "../useAzkAuszahlung.js"; import { lohnMonatZeileRechner, geldMonateVon } from "../lohnMonatRezept.js"; import { lohnAusgleichBauer } from "../lohnMonatQuelle.js"; import { kategorienJeMaBauer, lohnEinsaetzeAus, lohnMonatKonfig, lohnMonatArgumente, ausgleichArgument, useLohnStatusMap, lohnZaehltMarkiert } from "../lohnMonatQuelle.js"; import { h3SicherGelesen } from "../../verwaltung/sichereLesung.js"; import { lohnZeileSchluessel, lohnZeileFreigabeId, lohnZeileAnzeigeKey } from "../lohnGruppeMaId.js"; import { lnVorbereitetNurAufWunsch } from "../../../lib/lnPapier.js";   // EXT-15 · B-13 (K1E-17) · ZF-04 : istUnentschieden (l'import AVANT le commentaire, train 24) ; 12.11 abschluss-ln-box : lnVorbereitetNurAufWunsch (ligne neutre)

// Bloc 11 (mission 48) : le filtre de la recherche globale par Mitarbeiter.
const sucheTrifft = (suche, name) =>
  !suche || String(name || "").toLowerCase().includes(String(suche).toLowerCase());

const eur = (x) => euro(rund2(x));
// 05.09.2026 · DÉCISIONS 1 et 27 — L'IDENTITÉ QUI PORTE LA FREIGABE, UNE
// SEULE FOIS. La Freigabe se range sous l'IDENTIFIANT de l'homme, pas sous
// son nom affiché : deux « Müller » ne partagent pas une Freigabe. Deux
// onglets posent maintenant la question (le Lohn-Monat et le Verlauf du
// Mitarbeiter) ; la règle vit ici, au module, pour qu'ils ne puissent pas en
// avoir deux. À défaut d'un id au Stammdaten, la clé de nom sert — c'est déjà
// l'identité que le tableau du mois emploie pour les catégories.
//
// 05.09.2026, CONFIRMATION KONF2 DE S15 — ELLE NE CHERCHAIT QUE DANS
// `sd.mitarbeiter`. Un homme retiré pendant l'export perdait donc la Freigabe
// qu'on lui avait donnée la veille, et les cinq portes l'écartaient : CSV et
// DATEV du 2e tirage sans une seule ligne d'homme, « teilweise — 0 von 1
// freigegeben ». La règle a DÉMÉNAGÉ à côté du tri qui la consomme
// (`logic.js#lohnFreigabeId`) et passe par la porte unique de la paie
// (`lohnStamm`) ; l'écran ne garde ici que son nom local, pour que les quatre
// appels d'en dessous restent mot pour mot les mêmes.
// M3.w11c : `lohnMaId(sd, name)` n'est plus lu ; ses lecteurs passent par `lohnZeileFreigabeId` (AUS ou sans ligne = lui).
/** DÉCISION 43 — le mois d'APRÈS, « YYYY-MM » → « YYYY-MM ». Il se construit en
 *  heure LOCALE (`new Date(annee, mois, 1)`), jamais par une arithmétique sur
 *  la chaîne ni par la lecture ISO nue d'un moteur : celle-ci pose minuit UTC,
 *  et `monthKey`, qui lit l'heure locale (n°252), rendrait alors le mois d'AVANT
 *  à l'ouest de Greenwich. Une frontière de mois ne se franchit pas à cause d'un
 *  fuseau. Une clé illisible ne fabrique aucun mois : `null`. */
const folgeMonat = (mk) => {
  const m = /^(\d{4})-(\d{2})$/.exec(String(mk == null ? "" : mk).trim());
  return m ? monthKey(new Date(+m[1], +m[2], 1)) : null;
};
/** BUGS-947 (S165-2 / S165-5) — le mois d'AVANT, par le CALENDRIER. Meme
 *  construction en heure locale que `folgeMonat` ci-dessus, pour la meme
 *  raison : une frontiere de mois ne se franchit pas a cause d'un fuseau. */
export const vorMonat = (mk) => {
  const m = /^(\d{4})-(\d{2})$/.exec(String(mk == null ? "" : mk).trim());
  return m ? monthKey(new Date(+m[1], +m[2] - 2, 1)) : null;
};
/** n°113 — un seul signe moins dans une colonne de paie.
 *  `euro()` rend le trait d'union ASCII, et la retenue voisine portait le
 *  vrai signe « − » (U+2212) : deux caractères pour la même idée, côte à
 *  côte. On aligne tout sur le signe typographique, celui qu'attend un
 *  document allemand. */
const minus = (s) => String(s).replace("-", "−"); export const abzugWort = (v) => `${+v < 0 ? "+" : ""}${minus(eur(-(+v || 0)))}`;   // 24.12 : ce qui est rendu (« zu viel abgezogen ») porte un +, comme dans le PDF
function ladeCsv(name, text) {
  const blob = new Blob([csvMitBom(name, text)], { type: "text/csv;charset=utf-8" });
  // MOBIL-B (30.11.2026) : le MÊME Blob, livré par la porte de sortie commune
  // (lib/dateiAusgabe.js) — au bureau, le lien `download` d'hier, synchrone ;
  // au téléphone, la fenêtre de partage. Trois lignes de commentaire : aucune ligne ne se décale.
  return dateiAusgeben({ blob, name }).catch((e) => ({ fehler: e }));   // gros-1 n°6 : la promesse revient à l'appelant (AUS : ignorée, comme avant)
}

// ============================================================
//  28.08 · DEFAUT n°378 (R01 · A13, LA TRACE) — UN EXPORT NE LAISSAIT NI
//  QUI NI QUAND.
//
//  Le Wortlaut de A13 promet la meme chose aux deux gestes : « chaque
//  reglage de paie change avec temoin ; CHAQUE EXPORT LAISSE QUI ET
//  QUAND ». Le premier tenait depuis le n°226 (`spur()` / `journal()`,
//  plus bas) ; le second, jamais : les portes d'export de ce fichier
//  fabriquaient le fichier et s'arretaient la. Mesure en production
//  (K-0039) : apres un clic sur le CSV du Lohn-Monat, AUCUNE des 146
//  entrees du domaine « lohn » ne portait un export. Or c'est
//  precisement le geste qui fait SORTIR la paie de l'app — vers le
//  Steuerberater —, celui qu'un litige ou un audit interroge en premier.
//
//  UNE SEULE PORTE, comme `ladeCsv` juste au-dessus : les sept boutons
//  d'export du module passent par ici, donc aucun ne peut redevenir muet
//  en silence. Le temoin s'ecrit APRES la fabrication reussie du fichier
//  (un export qui echoue n'a rien fait sortir), et il ne peut jamais
//  retenir un fichier : le `catch` est vide, le journal n'est pas une
//  porte (meme doctrine que `journal()`, n°226).
//
//  `ref` et non `details` (lecon n°129/n°136 : `ref` est le seul champ
//  que l'afficheur rend) : le mois ou la periode, le fichier, et ce qui
//  est parti — sans quoi la ligne dirait « un export » sans dire lequel.
// ============================================================
// 03.09.2026 · R01/A13 — LE CODE D'ACTION PORTAIT UN ESPACE.
// `export ${art}` ecrivait « export pdf » dans le journal, la ou TOUT le
// depot separe par un souligne (`lohn_konfig_geaendert`,
// `lohnklaerung_freigegeben`, `einsatz_freigabe_…`). Consequence mesurable :
// `aktionRepli` (modules/verlauf/aktionen.js) ne sait defaire QUE le
// souligne — un code a espace ne peut ni se replier ni se relire comme les
// autres, et un filtre par code doit connaitre deux conventions au lieu
// d'une. On ecrit desormais `export_pdf`. La table des libelles garde son
// prefixe historique « export  » (le journal est append-only : les lignes
// deja ecrites ne changent pas) ; le prefixe `export_` lui manque encore —
// c'est chez R-verlauf, et c'est porte en `offen`.
// ============================================================
//  05.09.2026 · DÉCISION 28 — ET LE FICHIER LAISSE AUSSI SA PIÈCE.
//
//  « Aucun dépôt des fichiers de paie sortis → Construire le dépôt : chaque
//  export s'enregistre comme pièce (mois, type, auteur, horodatage, empreinte)
//  dans le Datencenter ; un second export du même mois remplace le premier et
//  le dit. » (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 28, sur S14.)
//
//  Le n°378 avait donné au geste son témoin ; un témoin est une bande qui
//  défile — il dit qu'un fichier est PARTI, jamais lesquels la maison TIENT
//  aujourd'hui pour septembre. Le dépôt répond à cette seconde question.
//
//  ICI, ET NULLE PART AILLEURS. Même raison que pour le témoin du n°378 : les
//  huit boutons d'export du module passent déjà par cette fonction, donc aucun
//  ne peut être oublié en silence, et aucun n'a à connaître le dépôt.
//  `inhalt` — le TEXTE du fichier — n'est apporté que par les portes qui l'ont
//  (les trois CSV) ; les autres se fabriquent dans la bibliothèque d'export et
//  la maison n'en voit pas un octet : l'empreinte porte alors sur la seule
//  description, et la pièce le DIT (`summeQuelle`, dateien/lohnexport.js).
//  QUI : `verlaufAkteur()` — la session, la même source que le journal ci-
//  dessus (n°128 : le NOM, jamais l'objet), et son profil, que la porte juge
//  par la matrice « dateien ».
//  ET LE DÉPÔT NE PEUT JAMAIS RETENIR UN FICHIER DÉJÀ PARTI : il est lancé
//  sans être attendu et ses ratés sont muets — même doctrine que le journal.
//  Ce qu'il rend, en revanche, se DIT à l'écran quand il a remplacé quelque
//  chose : c'est la seconde moitié de la décision.
// ============================================================
function exportSpur(art, ref, { inhalt = null, toast = null } = {}) {
  try { logEreignis({ domaene: "lohn", aktion: `export_${art}`, ref }); }
  catch { /* le journal ne retient jamais un fichier deja parti */ }
  try {
    const a = verlaufAkteur();
    lohnExportAblegen(art, ref, { inhalt, akteur: akteurPerson(a) || "", drole: (a && a.rolle) || "" })
      .then((r) => { const m = lohnExportMeldung(r); if (m && toast) toast(m[0], m[1]); })   // 12.11 FIX-LOHNEXPORT-TYP : un type refusé par la table se DIT aussi, avant le remplacement
      .catch(() => { /* le depot ne retient jamais un fichier deja parti */ });
  } catch { /* idem : la piece se depose, elle ne commande pas */ }
}

// PeriodSwitch commun (Tag/Woche/Monat/Jahr + navigation) — PLAN-V2 §1.6.
// BUGS-947 · JOSAN-V2-F18 — `setMonth` sur un ancre au 29/30/31 DEBORDE :
// depuis le 31.01, `setMonth(+1)` donne le 03.03 (fevrier n'a pas de 31),
// et la fleche « mois suivant » saute mars. Idem `setFullYear` depuis un
// 29.02 vers une annee non bissextile. On ramene donc le jour au 1er AVANT
// de bouger le mois ou l'annee : `periodenKey` ne lit que le mois (monthKey)
// ou l'annee (getFullYear) pour ces deux periodes, le jour n'y porte rien.
// Export nomme pour le banc BUGS-947/l12 : le deplacement est une fonction
// PURE, elle se mesure sans monter l'ecran.
export function verschiebe(anker, periode, richtung) {
  const d = new Date(anker);
  if (periode === "tag") d.setDate(d.getDate() + richtung);
  else if (periode === "woche") d.setDate(d.getDate() + 7 * richtung);
  else if (periode === "monat") { d.setDate(1); d.setMonth(d.getMonth() + richtung); }
  else { d.setDate(1); d.setFullYear(d.getFullYear() + richtung); }
  return d;
}
function PeriodSwitch({ periode, setPeriode, anker, setAnker }) {
  return (
    <div className="st-period">
      <div className="seg">
        {PERIODEN.map((p) => (
          <button key={p} className={periode === p ? "on" : ""} onClick={() => setPeriode(p)}>
            {tt(periodeLabel(p))}
          </button>
        ))}
      </div>
      <div className="st-nav">
        <button onClick={() => setAnker(verschiebe(anker, periode, -1))}>‹</button>
        <b className="tnum">{periodenTitel(periodenKey(anker, periode), periode)}</b>
        <button onClick={() => setAnker(verschiebe(anker, periode, 1))}>›</button>
        <button className="st-heute" onClick={() => setAnker(new Date())}>{tt("Heute")}</button>
      </div>
    </div>
  );
}

// ============================================================
//  1) LOHN-MONAT AUTOMATISCH
// ============================================================
// 27.10.2026 · R3.4 Lohn-Perf — LES LECTURES DU LOHN-MONAT, NOMMÉES UNE FOIS.
// MonatTab ne se monte qu'une fois la Lohn-Konfig lue (squelette avant) : ses
// lectures partaient donc APRÈS elle — une cascade de deux allers-retours. Le
// module les PRÉCHARGE dès l'ouverture, avec les MÊMES clés et les MÊMES
// lecteurs que MonatTab (cache partagé, staleTime 30 s : rien n'est lu deux fois).
const Q_VERWALTUNG = { queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() }; // W2 P12 : la clé canonique de useVerwaltung
const Q_ANTRAEGE = { queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) };
const Q_SONSTIGE = { queryKey: ["sonstige_antraege", "pruef"], queryFn: () => sonstigeAntraegeRepository.uebersicht() };
const Q_KLAERUNG = { queryKey: LOHN_KLAERUNG_QK, queryFn: () => lohnKlaerungRepository.liste() };
const Q_FREIGABEN = { queryKey: LOHN_FREIGABE_QK, queryFn: () => lohnRepository.freigaben() };
const MONAT_VORLADEN = [Q_VERWALTUNG, Q_ANTRAEGE, Q_SONSTIGE, Q_KLAERUNG, Q_FREIGABEN];
const KEINE_WOCHEN = Object.freeze([]);

// 27.10.2026 · R3.4 Lohn-Perf — LA CARTE DES CATÉGORIES, UNE FOIS PAR MOIS.
// Lohn-Monat la demande pour le mois, le mois d'avant et celui d'avant encore
// (Prüfassistent), et chaque lecture qui arrive (Anträge, Verwaltung,
// confirmations) relançait les trois : 120 MA × 3 mois × chaque rendu. Les
// sources fixées, un mois se calcule une fois ; les sources changent, tout se
// recalcule. Partagée par Lohn-Monat et par les Abzüge.
//
// n°321 : la carte est posée sous le nom des STAMMDATEN et demandée sous le
// nom de la ligne de paie, qui vient de la cellule du plan. Une espace de
// différence éteignait les puces `🤒 KRANK` et `🏖 URLAUB` — c'est-à-dire le
// signal visible d'absences PAYÉES.
// 04.11.2026 · AUD-D16-G5-012 : la fonction vit dans ../lohnMonatQuelle.js (la sous-vue
// de l'App la lit aussi) ; ré-exportée ici pour ses lecteurs.
export { kategorienJeMaBauer }; export { MonatTab, VerlaufTab };   // ZF-04 (train 24) : MonatTab exporté pour le banc qui le rend avec une Ist-Zeit du mois

function MonatTab({ einsaetze, sd, konfig, ist, statusMap, toast, drole, suche, goto, onZiel, lnState = {}, fremdJeWoche = [], monatZiel = null, sonderfaelle = undefined, wer = null, kontoId = null, lohnkostenRechnen = null, bestaetigungGelesen = true,
  // S06 (KONF2) : les jours de chantier actifs avec leur clé de LN et leur
  // date. Ils arrivent tout faits de `LohnBereich` — le banc voisin
  // `agenten-r01-monatstab-freier-bezeichner` ② interdit le mot `data` nu
  // dans ce corps, et c'est bien : ce composant n'a pas à relire le plan.
  nachweisTage = [],
  // I1 · update 16 (Wortlaut 222) : la carte des Befunds, avec le DECOMPTE du
  // Lohn-Manager. `null` = l'hote ne l'a pas passee ; `berechneLohnMonat`
  // retombe alors sur `karteOder(befund,{ist})`, le comportement d'hier.
  befund = null,
  // 07.10.2026 · SMART v2, lot J — la Vorschau du mois remonte vers la file
  // unique par cette prop ; voir plus bas, après la clôture lue.
  onVorschau = null,
  // Clause 419 ④ : les semaines estimees du Kraftstoff (`null` tant que non lues).
  alleWochen = null }) {
  // 02.09.2026 (décision de Proprietaire, K-1417) — LE MOIS OÙ L'ON VIT S'OUVRE
  // TOUJOURS, même vide : on doit pouvoir y lire le zéro, qui est la réponse
  // juste. `monateVerfuegbar` reste PURE (ses bancs ne dépendent d'aucune
  // horloge) ; c'est ici que l'horloge entre, à un seul endroit.
  const monateMitDaten = useMemo(() => monateVerfuegbar(einsaetze), [einsaetze]); const personenRef = useKeinAnschnitt(); // r363.6 (O6) : die Kante der Personenliste schneidet keinen Knopf
  const monatJetzt = monthKey(new Date());
  const monateMitJetzt = useMemo(
    () => (monateMitDaten.includes(monatJetzt) ? monateMitDaten : [...monateMitDaten, monatJetzt].sort()),
    [monateMitDaten, monatJetzt],
  );
  // ============================================================
  //  06.09.2026 · DÉCISION 43 — LE MOIS SUIVANT EST TOUJOURS OFFERT.
  //
  //  « Barre des mois du Lohn (S20) : le mois suivant est toujours offert, vide
  //  s'il n'a pas d'Einsatz — lecture seule tant qu'il est vide. »
  //  (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 43.)
  //
  //  CE QUI ÉTAIT MESURÉ (S20, la nuit du 30.09 → 01.10). La barre ne listait
  //  que les mois PORTANT une Schicht, plus celui d'aujourd'hui (K-1417). Le
  //  01.10 à 09:00, Irina doit lire « Lohn-Monat 2026-10 » : tant qu'octobre ne
  //  portait aucun Einsatz, la flèche droite était ÉTEINTE et le mois d'après
  //  injoignable — donc inexportable, puisque DATEV et CSV portent sur le mois
  //  AFFICHÉ (n°188). On ne pouvait pas non plus VÉRIFIER qu'un mois est vide,
  //  ce qui est la question même que S20 pose (« la nuit ne compte pas deux
  //  fois »).
  //
  //  UN SEUL MOIS DE PLUS, LE SUIVANT — et la barre ne comble toujours aucun
  //  trou du passé : elle dit ce qui a eu lieu, plus aujourd'hui (K-1417), plus
  //  le pas suivant. La flèche droite a donc TOUJOURS un nom, sauf sur ce
  //  dernier mois offert : c'est la fin de la barre, et elle se voit.
  //
  //  LECTURE SEULE tant qu'il est vide : un mois du FUTUR sans le moindre
  //  Einsatz ne se clôture pas et n'exporte pas — il n'y a rien à photographier
  //  ni à envoyer au Steuerberater. Le mois COURANT, lui, reste écrivable même
  //  vide : c'est la décision K-1417, et le zéro y est une réponse, pas un
  //  brouillon.
  // ============================================================
  const monate = useMemo(() => {
    const letzter = monateMitJetzt[monateMitJetzt.length - 1] || monatJetzt;
    const folge = folgeMonat(letzter);
    return monateLueckenlos(!folge || monateMitJetzt.includes(folge) ? monateMitJetzt : [...monateMitJetzt, folge]);   // 18.11.2026 (Inhaber) : unter lohn:monat_liste_lueckenlos_1118 auch der leere Monat ZWISCHEN zwei Monaten
  }, [monateMitJetzt, monatJetzt]);
  // L'atterrissage ne bouge pas : le mois courant s'il porte des données,
  // sinon le DERNIER mois qui en porte — jamais un écran vide à l'ouverture.
  // BUGS-947 (S165-1) : derive, pas un effet — le POURQUOI juste apres.
  const { gemeinsamerMonat = null, onMonat = null } = useContext(MonatGeteiltKontext) || {}; const [mkGewaehlt, setMk] = useState(gemeinsamerMonat || null); useEffect(() => { if (mkGewaehlt && onMonat) onMonat(mkGewaehlt); }, [mkGewaehlt, onMonat]); /* P28 (16-M1) : le mois commun (contexte de LohnBereich) ; AUS = {} → useState(null) d'avant */ const [zielT, setZielT] = useState(null); if (monatZiel && monatZiel.monat && monatZiel.t !== zielT) { setZielT(monatZiel.t); setMk(monatZiel.monat); }   // 27.10.2026 (liste n°5) : un lien qui nomme le mois l'ouvre (« Monat abschließen », la tuile « Lohnsumme ») — ajusté au rendu, pas dans un effet
  const konstatMonateListe = useKonstatMonate({ einsaetze, konfig, ist, befund, statusMap, bereit: bestaetigungGelesen }), [startSteht, setStartSteht] = useState(false); if (!startSteht && konstatMonateListe) { setStartSteht(true); const m = startMonat(konstatMonateListe, monatJetzt); if (m && !mkGewaehlt) setMk(m); } const mk = mkGewaehlt
    || (monateMitDaten.includes(monatJetzt)
      ? monatJetzt
      : (monateMitDaten[monateMitDaten.length - 1] || monatJetzt));
  // ============================================================
  //  16.10.2026 · BUGS-947 (S165-1) — L'ATTERRISSAGE SE RATTRAPE QUAND LES
  //  DONNEES ARRIVENT.  (Ecrit SOUS la derivation, et non au-dessus : le banc
  //  `src/__tests__/der-monat-in-dem-man-lebt-laesst-sich-oeffnen.test.js` ③
  //  lit `MonatTab` dans une fenetre de 4000 caracteres a partir du nom de la
  //  fonction, et y exige de voir cet atterrissage. Un commentaire pose plus
  //  haut l'en chasse — la prose se range donc apres la mesure, jamais devant.)
  //
  //  L'atterrissage vivait dans l'initialiseur d'un `useState`, qui ne tourne
  //  QU'UNE FOIS, au montage. Or `einsaetze` descend d'une `useQuery` du
  //  parent : au premier rendu la liste est VIDE, le choix tombe donc sur le
  //  mois courant, et il n'y revient JAMAIS. La Lohnbuchhaltung ouvrait un
  //  mois vide alors que le dernier mois travaille etait juste a cote dans
  //  la barre : elle lisait un zero qui n'etait pas le sien.
  //
  //  PAS D'EFFET, UNE DERIVATION. Un `useEffect` qui appelle `setMk` est ce
  //  que l'audit proposait, et c'est ce que l'eslint de la maison refuse
  //  (`react-hooks/set-state-in-effect`) — a raison : il rendrait deux fois
  //  et laisserait un rendu intermediaire sur le mauvais mois. L'etat ne
  //  porte donc plus LE MOIS AFFICHE mais LE MOIS CHOISI A LA MAIN, `null`
  //  tant que personne n'a clique. Le mois affiche est derive a chaque rendu,
  //  donc il suit les donnees qui arrivent, sans un rendu de trop.
  //
  //  LA MAIN GARDE LA MAIN : des qu'un clic pose un mois, la derivation se
  //  tait pour de bon. Un mois VIDE choisi reste donc affiche — K-1417 (« le
  //  zero est la reponse juste ») et la decision 43 (le mois suivant est
  //  offert, vide) tiennent inchangees. `setMk` garde son nom : les deux
  //  fleches de la barre ne changent pas d'une ligne.
  // ============================================================
  const [open, setOpen] = useState({});
  const mi = monate.indexOf(mk);
  /** DÉCISION 43 — ce mois-ci est-il le mois OFFERT, encore vide ? Un mois du
   *  FUTUR sans le moindre Einsatz : rien à clôturer, rien à envoyer. Le mois
   *  COURANT vide reste écrivable — K-1417, « le zéro est la réponse juste ».
   *  Les clés « YYYY-MM » se comparent comme des chaînes : l'ordre du texte est
   *  l'ordre du calendrier, c'est déjà ce que fait `.sort()` de la barre. */
  const nurLesen = !monateMitDaten.includes(mk) && mk > monatJetzt;

  // n°63 (jours) + n°224 (argent) : les catégories du mois par Mitarbeiter —
  // MÊME source que le Nachweis (kategorienAusDaten), construites UNE fois.
  // Les puces comptent les jours, le moteur paie les heures : un seul pont.
  // n°223 : la liste 🎌 (sd.zuschlaege.feiertage) et les Einsätze du mois
  // voyagent avec — un férié chômé devient une journée, un férié travaillé non.
  const vwQ = useQuery(Q_VERWALTUNG); // W2 P12 : la clé canonique de useVerwaltung
  const antraegeQ = useQuery(Q_ANTRAEGE);
  // BUGS-947 · S165-3 — LA CARTE DES CATEGORIES SE CONSTRUIT POUR UN MOIS
  // QUELCONQUE, plus seulement pour celui qu'on regarde. Le brut du mois
  // PRECEDENT se calculait sans elle : `berechneLohnMonat` ne voyait alors
  // aucune absence PAYEE (Urlaub, Krank, Schulung, férié chômé), donc pas de
  // `katBetrag` (logic.js) — le mois d'avant paraissait TROP BAS et l'écart
  // affiché au Prüfassistent annonçait un saut de masse salariale qui
  // n'existait pas. Un faux chiffre plausible, dans la seule colonne qui
  // prétend dire ce qui a été versé.
  const kategorienJeMaFuer = useMemo(() => kategorienPlatz([antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund], () => kategorienJeMaBauer({ antraege: antraegeQ.data, verwaltung: vwQ.data, sd, einsaetze, ist, befund })),
    [antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund]);
  const kategorienJeMa = useMemo(() => kategorienJeMaFuer(mk), [kategorienJeMaFuer, mk]); const { fuer: azkAuszahlungFuer, sperre: azkSperre } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund }); const abschluesseQ = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() }); const altQuellen = useMemo(() => ({ antraege: antraegeQ.data, verwaltung: vwQ.data, ...((azkAuszahlungFuer && azkAuszahlungFuer.quellen) || {}) }), [antraegeQ.data, vwQ.data, azkAuszahlungFuer]); const ausgleichFuer = useMemo(() => ausgleichPlatz([abschluesseQ.data, antraegeQ.data, vwQ.data, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer], () => lohnAusgleichBauer({ abschluesse: abschluesseQ.data || null, altQuellen, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer })), [abschluesseQ.data, altQuellen, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer]); const ausgleichMonat = ausgleichFuer(mk); const ausgleichEigen = ausgleichFuer.eigen(mk);   /* LN-ABGLEICH (prod ohne Abschluss) : ein Monat « nach der alten Regel ausgezahlt » (lib/lnAbgleich.js#bereitsAusgezahltAltMonate) — bereits ausgezahlt = alte Regel ; sein Ausgleich kommt im ersten nicht ausgezahlten Monat an */   /* LN-ABGLEICH 04.11.2026 (Inhaber « B ») : ein wieder geöffneter Vormonat — bereits ausgezahlt (Photo) gegen neu ; der Ausgleich steht in DIESEM Monat (lohnAusgleich.js) */   // 31.10.2026 · B-13 (K1E-17) : das AZK-Geld je Mitarbeiter (Abbau bezahlt aus bezahlbarem Guthaben, zum Grundlohn, mit der echten Kette : Vormonat, Hand-Vormonat, Korrekturen) — gerechnet vom Nachweis, nur wenn der Lohn-Manager den Abbau bezahlen lässt und ab dem Stichtag ; sonst eine leere Karte · Folge r363.6 : die Abfragen und der Bauer leben in ../useAzkAuszahlung.js (Lohn › Büro liest denselben Hook)

  const res = useMemo(
    () => monatPlatz([mk, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer], () => berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig, ist, monat: mk, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer }))),   // AUD-D16-G5-012 : les arguments de la sous-vue de l'App, mot pour mot · LN-ABGLEICH : + der Ausgleich des wieder geöffneten Vormonats
    [einsaetze, sd, konfig, ist, mk, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer]
  ); const konstatOffenAnzahl = useMemo(() => konstatOffenImMonat({ einsaetze, konfig, ist, befund, monat: mk, statusMap }), [einsaetze, konfig, ist, befund, mk, statusMap]); const konstatListe = useMemo(() => konstatOffenListe({ einsaetze, konfig, ist, befund, monat: mk, statusMap }), [einsaetze, konfig, ist, befund, mk, statusMap]); const konstatJeName = useMemo(() => konstatJeZeile({ einsaetze, konfig, ist, befund, monat: mk, statusMap, sd }), [einsaetze, konfig, ist, befund, mk, statusMap, sd]); /* 15-M6 : la même porte, par homme · lohn:gruppe_maid_1122 (M3.w10) : AN, par fiche de la ligne */ const bstStand = useMemo(() => bestaetigungsStandImMonat({ einsaetze, monat: mk, fremdJeWoche, konfig, statusMap }), [einsaetze, mk, fremdJeWoche, konfig, statusMap]);   // 27.10.2026 : D2, ce que la paie retient, dit au Prüfassistent ; Smoke R3 : et pourquoi 0 Einsätze

  // P8 : l'état du mois — ce qui reste ouvert avant de pouvoir le fermer.
  // CORRECTION 08.08 : `offeneIstZeiten` n'était alimenté PAR PERSONNE. Le
  // point « Ist-Zeiten entschieden » affichait donc toujours ✓ — un feu
  // vert qui ne regardait rien. Une Ist-Zeit non tranchée porte `st:"offen"` ;
  // on ne compte que celles du mois affiché.
  const offeneIstZeiten = useMemo(() => {   // 06.11.2026 · ZF-04 : UNE règle pour les deux clôtures, `istUnentschieden` (zeitbefund/logic.js) — « offen », ou des heures sans « ok » ≠ plan (Präsenz-Kontrolle, anciennes cases) ; `st === "offen"` seul les laissait hors du point
    // A6 (23.12) : le compte est la longueur de la liste NOMMÉE (abschluss/offen.js), celle que lit le Prüfassistent.
    // Même règle qu'avant (`istUnentschieden`, le mois affiché) : un nombre ne peut plus dire autre chose que ses noms.
    return (istOffenImMonat({ einsaetze, ist: ist || {}, monat: mk }) || []).length;
    // Les trois listes d'un mois (`offenIm`, plus bas) disent « nicht gelesen » quand leur source manque.
  }, [ist, einsaetze, mk]);
  // CORRECTION 08.08 (S001) : `lnState` n'était PAS transmis. Il valait donc
  // `{}` et aucun Leistungsnachweis n'était jamais retrouvé : le point
  // « Leistungsnachweise vollständig » restait rouge quoi qu'il arrive, même
  // tous les LN déposés et acceptés. Un contrôle toujours rouge ne se lit
  // plus — il est pire qu'absent, parce qu'on croit qu'il regarde.
  // CORRECTION 08.08 : le Prüfassistent voyait déjà les vacations payées ZÉRO
  // euro et les journées à quinze heures — mais il ne parlait qu'à son propre
  // panneau. La clôture ne l'entendait pas, et un mois se déclarait « prêt »
  // avec quelqu'un qui avait travaillé sans être payé. Il entre ici.
  // (le calcul est plus bas — il a besoin des Vorschüsse et des retenues.)

  // §8.2 — ce que le Prüfassistent doit savoir en plus du calcul : les
  // Vorschüsse approuvés et pas encore coupés, les retenues carburant
  // encore ouvertes, et le brut du mois PRÉCÉDENT pour l'écart.
  const vorQ = useQuery({ queryKey: ["sonstige_antraege", "pruef"],
    queryFn: () => sonstigeAntraegeRepository.uebersicht() });   // = Q_SONSTIGE (préchargé) ; écrit en clair pour la carte Echtzeit (scripts/echtzeit-karte.mjs)
  const vorschuesseOffen = useMemo(() => (((vorQ.data || {}).antraege) || [])
    .filter((a) => a.typ === "vorschuss" && a.status === "genehmigt"), [vorQ.data]);
  // Les retenues carburant passent par leur propre hook — même source que
  // l'onglet Abzüge, jamais un second calcul.
  const az = useLohnabzuege({ monat: mk, bearbeiter: abzugBearbeiter(wer) });   // P053-5 : le nom du compte, le mot en repli seulement
  const kraftstoffOffen = useMemo(() => (az.offen || []), [az.offen]); const verbundenWelt = useMemo(() => { const w = { jetzt: new Date().toISOString(), lohnRes: res || null, stammdaten: sd || null, vorschuesse: vorschuesseOffen, statusMap: statusMap || null }; if (!az.laedt) w.lohnabzuege = az.offen || []; return w; }, [res, sd, vorschuesseOffen, statusMap, az.laedt, az.offen]);   // PLAN SMART 12.11 · CH5 : le monde du mois tel que l'onglet l'a lu ; les retenues restent ABSENTES tant qu'elles se lisent (« nicht gelesen », jamais 0)
  // Clause 419 ④ : les semaines estimees, lues seulement sur l onglet du mois.
  // R3.4 Lohn-Perf : et seulement CELLES DU MOIS — `verbrauchPruefPunkte` ne
  // garde que les semaines dont le lundi (wochenTage[0]) tombe dans `mk`, et
  // chaque semaine s'estime seule : le même filtre AVANT l'estimation rend les
  // mêmes points, sans estimer les 26 semaines du plan (270 ms à CPU×4).
  const wochenDesMonats = useMemo(() => (alleWochen || []).filter((w) => w && String(wochenTage(w)[0] || "").slice(0, 7) === mk), [alleWochen, mk]);
  const verbrauch = useVerbrauchsWochen({ weeks: wochenDesMonats, mitarbeiter: (sd && sd.mitarbeiter) || [],
    preisEurL: +((sd && sd.preis) || 0) || null, enabled: true });
  const verbrauchWochen = verbrauch.wochen;
  const kraftstoffVerbrauch = useMemo(() => verbrauchPruefPunkte(verbrauchWochen || [], mk),
    [verbrauchWochen, mk]);

  // n°113 — ce qui a DÉJÀ été coupé sur ce mois entre ici, une seule fois.
  // `res` en ressort avec `abzuege` et `auszahlung` sur chaque ligne : le
  // tableau, le PDF, l'Excel, le CSV et le DATEV lisent tous celui-là. Le
  // Prüfassistent, lui, garde `res` brut — il simule ce qui reste OUVERT
  // avant clôture, ce qui n'est pas la même question.
  const fpAbzugAn = bussgeldAbzugAn(); const fpAbzQ = useQuery({ queryKey: ["lohn", "fuhrpark_abzug", "bestaetigt"], queryFn: () => fuhrparkAbzugRepository.bestaetigte(), enabled: fpAbzugAn }); const fpAbzListe = fpAbzugAn ? fpAbzQ.data : undefined; const pfAn = pfaendungAn(), pfQ = useQuery({ queryKey: PFAENDUNG_QK, queryFn: () => pfaendungRepository.stand(), enabled: pfAn }), pfStand = pfAn ? pfQ.data || null : null; const resA = useMemo(   // T07 : les retenues Fuhrpark CONFIRMÉES par le Lohn — interrupteur fuhrpark:bussgeld_abzug ; AUS : pas de requête, liste vide, calcul inchangé
    () => pfaendungNeutral(mitAbzuegen(res, abzuegeJeMitarbeiter({
      antraege: ((vorQ.data || {}).antraege) || [], kraftstoff: az.liste || [], monat: mk, fuhrpark: fpAbzListe || [], sd, pfaendungen: pfStand })), darfPfaendung(drole)),   // lohn:gruppe_maid_1122 (M3.w12b) : `sd` — sous AN, les retenues d'un nom partagé suivent la fiche ; AUS : sans effet
    [res, vorQ.data, az.liste, mk, fpAbzListe, sd, pfStand, drole]
  ); const quelleGefallen = useLeseFehler(LOHN_QUELLEN); const satzWeg = !!useLeseFehler(SATZ_QUELLEN) || satzUngelesen(sd); usePlanUngelesen(); const mAb = new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 1, 1, 12), mBis = new Date(+mk.slice(0, 4), +mk.slice(5, 7), 0, 12), davor = new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 1, 0, 12), anfang = new Date(2000, 0, 1, 12); const planFehlt = planZeitraumUngelesen(alleWochen, mAb, mBis); const planFrueher = planZeitraumUngelesen(alleWochen, anfang, davor), kwFrueher = planFrueher ? planUngeleseneKw(alleWochen, anfang, davor) : ""; const planUnvoll = planFehlt || planZeitraumUngelesen(alleWochen, new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 2, 1, 12), davor); const planTor = (geste) => planFrueherTor({ fehlt: planFrueher, kw: kwFrueher, monat: mk, geste: tt(geste) }); const grundlageLaedt = antraegeQ.isLoading || vwQ.isLoading;   // B5.4 (24.12) : tant que les absences se lisent, la ligne montre un montant sans elles (128 € au lieu de 640 €)
  const abzugSperre = lohnSperreVon({ laedt: grundlageLaedt, abzug: abzugSperreVon([vorQ, { isError: !!az.fehler, error: az.fehler, isLoading: !!az.laedt }, fpAbzugAn ? fpAbzQ : null, pfAn ? pfQ : null]), leseFehler: quelleGefallen, gefallen: quelleGefallen ? leseFehlerListe().map((f) => f.key).filter((k) => LOHN_QUELLEN.includes(k)) : null, azk: azkSperre, planFehlt, planKw: planFehlt ? planUngeleseneKw(alleWochen, mAb, mBis) : "" }); const abzugGesperrt = () => { if (!abzugSperre) return false; toast && toast(tt(abzugSperre.text) + (abzugSperre.detail && !abzugSperre.benannt ? ` (${abzugSperre.detail})` : ""), abzugSperre.art === "fehler" ? "err" : undefined); return true; }; const allesGelesen = !abzugSperre, standAm = Math.min(...[antraegeQ, vwQ, vorQ].map((q) => q.dataUpdatedAt || 0)); useEffect(() => { if (allesGelesen) lohnStandMerken([standAm]); }, [allesGelesen, standAm]);   // M3 08.12 (audit Lohn n°10/11) : une lecture de retenues qui court ou est tombée → `resA` sans retenues : ni export ni clôture (modèle azkSperre ; rien n'est calculé ici)
  // Les anomalies GRAVES + les vacations payées zéro euro : c'est cela qui
  // doit empêcher de fermer un mois. Mêmes lignes que le panneau §8.2.
  // Le 3ᵉ argument est la date du jour : c'est ici qu'on connaît le calendrier,
  // pas dans la logique pure. Sans lui, la règle ⓪ (« une Schicht à venir
  // compte déjà des heures ») ne s'exécute pas — et le mois se déclarait
  // clôturable en comptant des Schichten qui n'avaient pas eu lieu.
  // 16.10.2026 · BUGS-947 (S165-4) — LA DATE DU JOUR EST UNE ENTRÉE, DONC
  // UNE DÉPENDANCE. `heuteIso()` était lu DANS le mémo sans y figurer : le
  // verdict « ce mois est-il clôturable ? » restait celui d'hier tant que
  // `res`, `sd` ou les deux listes ne bougeaient pas. Un écran laissé ouvert
  // la nuit — l'usage normal d'un poste de Lohnbuchhaltung — continuait donc
  // de compter comme « à venir » (règle ⓪) des Schichten qui avaient eu
  // lieu depuis, et le mois se déclarait clôturable sur un calendrier périmé.
  // La valeur est sortie du mémo et nommée : elle change une fois par jour,
  // et le mémo avec elle.
  // S162-8 / S166-1 / S163-2 — les lignes MONTRÉES, et leur total. Voir la
  // note au pied du tableau : une seule fabrication (`freigabeSumme`, l'outil
  // de la décision 27) pour les deux, jamais une somme à la main.
  const gezeigteZeilen = useMemo(
    () => (resA.rows || []).filter((A) => sucheTrifft(suche, A.name)), [resA.rows, suche]);
  const summeGezeigt = useMemo(
    () => (suche ? freigabeSumme(gezeigteZeilen, resA) : resA.summe),
    [suche, gezeigteZeilen, resA]);
  const summeBlind = satzWeg && gezeigteZeilen.some((A) => A.ohneSatz > 0);
  const heuteTag = heuteIso();
  const azkStand = useMemo(() => (azkSperre || !azkAuszahlungFuer ? null : azkStandVergleich({ monat: mk, sd, einsaetze, kategorienJeMaFuer, ist, befund, ...(azkAuszahlungFuer.quellen || {}) })), [azkSperre, azkAuszahlungFuer, mk, sd, einsaetze, kategorienJeMaFuer, ist, befund]); const lohnBlocker = useMemo(() => lohnBlockerVon(res, lohnAnomalien(
    lohnZeilenAus({ res, vorschuesse: vorschuesseOffen,
      kraftstoff: kraftstoffOffen, statusMap, sd, azkStand }),
    null, heuteTag)),
  [res, vorschuesseOffen, kraftstoffOffen, statusMap, sd, azkStand, heuteTag]);

  // n°236 : les cas de Klärung encore ouverts sur CE mois. MÊME queryKey que
  // l'onglet Klärung — un seul enregistrement lu, une seule vérité ; le
  // filtrage vient de `offeneFaelleImMonat`, jamais d'un second tri ici.
  const klaerQ = useQuery(Q_KLAERUNG);
  const offeneKlaerungen = useMemo(
    () => offeneFaelleImMonat(klaerQ.data || [], mk), [klaerQ.data, mk]); const [smartPruef] = useState(planenSmartAn), belege = useTankbelege(mk, smartPruef);   // Z2 24.12 : les Tankbelege manquants, par la règle du Kraftstoff ; pas lus = null
  const gruende = useMemo(() => (smartPruef && befund && h3SicherGelesen("state:ist") && h3SicherGelesen("state:zeitbefunde") ? befund.fuerEinsatz : null), [smartPruef, befund]), nachweise = useMemo(() => { const nw = () => import("../nachweiseVorbereiten1224.js"); return { vorbereiten: async (maIds) => (await nw()).nachweiseVorbereiten({ monat: mk, sd, einsaetze, ist, befund, sonderfaelle, regeln: { konfig, statusMap }, rows: res.rows, maIds }), erzeugen: async (blaetter, auswahl) => (await nw()).nachweiseErzeugen({ monat: mk, blaetter, auswahl }) }; }, [mk, sd, einsaetze, ist, befund, sonderfaelle, konfig, statusMap, res]);

  const pruefung = useMemo(() => abschlussPruefung({ einsaetze, statusMap, monat: mk,
    offeneIstZeiten, lnState, lohnBlocker: lohnBlocker.gesamt, lohnUngelesen: satzWeg && lohnBlocker.ohneSatz > 0,
    offeneBelege: belegeImMonat(belege), offeneKlaerungen: offeneKlaerungen.length, nachweisTage, nurBestaetigt: !!(konfig && konfig.nurBestaetigt), wochen: lnVorbereitetNurAufWunsch() ? alleWochen : null, offeneKonstate: konstatOffenAnzahl, konstatPflicht: (() => { try { return schalterAn(KONSTAT_PFLICHT_SCHALTER); } catch { return false; } })() }),   // 12.11 abschluss-ln-box : la box entière, comme l'écran 07 (AUS : c502)   // + FAUTE-A2-partiels-21 : constats ouverts (AUS abschluss.durchfuehrung_pflicht)
  [einsaetze, statusMap, mk, offeneIstZeiten, lnState, lohnBlocker, offeneKlaerungen, belege, nachweisTage, konfig, alleWochen, konstatOffenAnzahl, satzWeg]); const verbundenMonat = useMemo(() => ({ ...verbundenWelt, pruefung }), [verbundenWelt, pruefung]); const offenIm = useCallback((m) => offenImMonat({ einsaetze, monat: m, statusMap: bestaetigungGelesen ? statusMap : null, ist: h3SicherGelesen("state:ist") ? ist || {} : null, befund: h3SicherGelesen("state:ist") ? befund : null, jetztMs: Date.now() }), [einsaetze, statusMap, bestaetigungGelesen, ist, befund]);   // S4-VERBUNDEN 23.12 : ce qui sperre, tel que l'écran le compte

  // BUGS-947 · S165-2 / S165-5 — LE MOIS D'AVANT EST CELUI DU CALENDRIER,
  // pas « la case précédente de la barre ». `monate` ne liste que les mois
  // qui PORTENT des données (plus aujourd'hui, plus le mois offert) : dès
  // qu'un mois est vide au milieu de la série, `monate[mi-1]` désigneait un
  // mois DEUX OU TROIS mois en arrière, et l'écart annoncé comparait deux
  // périodes qui ne se suivent pas. On décale la CLE du mois, et l'on borne
  // la série au premier mois tenu dans l'app : avant lui il n'y a pas « zéro
  // euro », il n'y a rien à comparer.
  const erstesDatenmonat = monateMitDaten[0] || null;
  const imFenster = useCallback((m) => !!m && (!erstesDatenmonat || m >= erstesDatenmonat),
    [erstesDatenmonat]);
  const vormonat = useMemo(() => {
    const v = vorMonat(mk);
    return imFenster(v) ? v : null;
  }, [mk, imFenster]);
  const vormonatRes = useMemo(() => (vormonat   // E, 26.10.2026 : le mois précédent se calcule UNE fois — le Brutto de la comparaison et la mémoire du Prüfassistent lisent le même objet
    ? monatPlatz([vormonat, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer], () => berechneLohnMonat({ einsaetze, sd, konfig, ist, monat: vormonat, statusMap, ...ausgleichArgument(ausgleichFuer, vormonat),   // LOT K 5 : le mois précédent tel que le Lohn-Monat le paie, Ausgleich compris
      kategorienJeMa: kategorienJeMaFuer(vormonat), befund, sonderfaelle, azkAuszahlungJeMa: azkAuszahlungFuer(vormonat) }))
    : null), [vormonat, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer]); const vormonatBrutto = vormonatRes ? vormonatRes.summe.brutto : null;
  // 07.10.2026 · SMART v2 §7.5.6 — LA MÉMOIRE DU PRÜFASSISTENT : les deux mois
  // d'avant, calculés par la MÊME fonction que le mois courant. Sans mois
  // précédent (premier mois de la liste), la liste est vide et la mémoire
  // le dit.
  const vormonate = useMemo(() => {
    const eins = vorMonat(mk);
    return [eins, vorMonat(eins)].filter(imFenster).map((m) => ({
      monat: m,
      res: m === vormonat && vormonatRes ? vormonatRes : monatPlatz([m, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer], () => berechneLohnMonat({ einsaetze, sd, konfig, ist, monat: m, statusMap, ...ausgleichArgument(ausgleichFuer, m),
        kategorienJeMa: kategorienJeMaFuer(m), befund, sonderfaelle, azkAuszahlungJeMa: azkAuszahlungFuer(m) })),
    }));
  }, [mk, imFenster, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, vormonat, vormonatRes, sonderfaelle, azkAuszahlungFuer, ausgleichFuer]);

  // Cahier §12 (Bloc 4.5) : un document bloquant gèle AUSSI la libération du
  // salaire — la ligne du MA le dit en rouge, avec le nom du document.
  // (vwQ est déclaré plus haut : il nourrit aussi les catégories du mois.)
  // Les puces (jours par statut, n°63) dérivent du MÊME pont que l'argent.
  const katsJeMa = useMemo(() => {
    const map = new Map();
    for (const [name, kats] of kategorienJeMa) {
      const z = { Krank: 0, Urlaub: 0, UP: 0, Feiertag: 0 };
      for (const k of kats) if (z[k.kuerzel] != null) z[k.kuerzel] += 1;
      if (z.Krank || z.Urlaub || z.UP || z.Feiertag) map.set(name, z);
    }
    return map;
  }, [kategorienJeMa]);
  // ============================================================
  //  05.09.2026 · S24 (CONFIRMATION KONF2) — SUR LA MÊME LIGNE, LA FREIGABE
  //  RECONNAISSAIT L'HOMME ET LE CADENAS RECONNAISSAIT SON NOM.
  //
  //  Le prop `frei` de la ligne demande `istFreigegeben(…, maIdVon(…))` —
  //  l'IDENTITÉ, parce que « deux "Müller" ne partagent pas une Freigabe »
  //  (décision 27, `lohnFreigabeId`). Le prop `dokSperre`, posé le lendemain,
  //  interrogeait la MÊME ligne sous le NOM BRUT : carte indexée `x.name`.
  //
  //  DEUX CONSÉQUENCES, toutes deux sur de l'argent :
  //   (a) COLLISION. Deux hommes du même nom n'ont qu'UNE entrée dans la
  //       carte — la seconde écrase la première. Celui dont le dossier est
  //       propre porte alors le 🔒 de l'autre, et son clic « Lohn freigeben »
  //       est refusé À L'ÉCRAN, avec des documents qui ne sont pas les siens,
  //       alors que la porte (`dokumentSperre`, qui juge sur l'ID) l'aurait
  //       laissé passer. Un refus qui nomme le mauvais dossier est pire qu'un
  //       silence : il envoie la Lohnbuchhaltung chercher un papier qui
  //       n'existe pas.
  //   (b) n°321. Le voisin immédiat de la même ligne JSX
  //       (`katsJeMa.get(namensSchluessel(A.name))`) passe par l'autorité du
  //       nom depuis n°321 ; celui-ci ne passait par rien. Rien ne garantit
  //       à long terme que la ligne de paie et les Stammdaten écrivent la
  //       même graphie — c'est précisément ce que n°319/n°321 ont payé.
  //
  //  La carte est donc indexée par l'IDENTITÉ, la MÊME que la Freigabe
  //  (`nichtPlanbar` rend déjà `x.id`), et relue par `maIdVon` — dont le
  //  repli, pour un homme hors registre, est déjà `namensSchluessel`. Une
  //  seule notion de « qui est cet homme » sur toute la ligne.
  // ============================================================
  // ============================================================
  //  06.09.2026 · DÉCISION 40 — LE BANDEAU NE NOMME QUE LES HOMMES QUI ONT
  //  UNE PAIE DANS LE MOIS AFFICHÉ.
  //
  //  « Bandeau "Lohn-Freigabe gesperrt" (S24) : ne nomme que les hommes qui ont
  //  une paie dans le mois affiché ; les autres bloqués restent sur le radar
  //  "nicht planbar", pas sur la paie. » (ENTSCHEIDUNGEN-26-2026-09-05.md,
  //  décision 40.)
  //
  //  CE QUI ÉTAIT MESURÉ (KONF2 du 05.09, S24). `nichtPlanbar` juge le REGISTRE
  //  ENTIER — soixante-six fiches, tous les hommes dont un papier manque, expire
  //  ou n'a pas été contrôlé, qu'ils aient travaillé ce mois-là ou pas. Le
  //  bandeau du Lohn-Monat les listait tous, sur un mois qui n'avait qu'UNE
  //  ligne de paie. Un verrou qui nomme cinquante hommes dont quarante-neuf
  //  n'ont pas un euro dans ce mois ne se lit plus : il devient un mur de texte
  //  rouge permanent, et la Lohnbuchhaltung apprend à passer par-dessus — ce qui
  //  éteint le seul avertissement qui comptait.
  //
  //  CE QUE LA DÉCISION NE FAIT PAS. Elle ne lève AUCUN verrou : la porte
  //  (`lohnRepository.dokumentSperre`) juge toujours sur l'identité seule, et un
  //  homme sans ligne ce mois-ci n'a de toute façon pas de Freigabe à donner.
  //  Elle ne retire pas non plus l'homme du radar « nicht planbar » de la
  //  Verwaltung, qui reste la surface de son dossier. Elle choisit à QUI le
  //  bandeau de la PAIE parle : à ceux dont la paie du mois est en jeu.
  //
  //  LA CARTE ELLE-MÊME FILTRE, et pas seulement l'affichage : `sperrGruende`
  //  (le pré-contrôle du clic et le jeton 🔒 de la ligne) la relit sous
  //  `maIdVon(name)`, et un nom qui n'a pas de ligne dans le mois n'a ni bouton
  //  ni jeton. Une seule carte, une seule vérité pour les trois lecteurs.
  // ============================================================
  // ============================================================
  //  11.09.2026 — LE BANDEAU JUGE LE MOIS TRAVAILLÉ, COMME LA PORTE.
  //
  //  Il appelait `nichtPlanbar`, qui juge l'homme AUJOURD'HUI sur les fonctions
  //  INSCRITES à son registre, puis filtrait sur « a-t-il une ligne ce mois-ci »
  //  (décision 40). Depuis l'ordre du CEO du 11.09, la porte de la paie
  //  (`lohnRepository.dokumentSperre`) ne juge plus ainsi : elle lit les
  //  fonctions RÉELLEMENT exercées et juge chaque journée À SA DATE. Deux
  //  lectures différentes de la même question, c'est la divergence que S24
  //  nomme — l'écran finirait par montrer un 🔒 que le clic ne rencontre pas.
  //
  //  La MÊME règle sert donc ici : `maPlanbarFuerEinsaetze`, alimentée par les
  //  Einsätze du mois de cet homme (`gearbeiteteFunktionen`, l'autorité de la
  //  porte). Le filtre « seulement ceux qui ont une ligne ce mois » reste :
  //  c'est `imMonat` qui le porte, et il n'a pas bougé.
  // ============================================================
  const medTakt = medizinStand(); const lohnSperren = useMemo(() => { void medTakt;   // DROITS-FUITES B2 : la réponse du serveur (planbar_medizinisch) refait la carte
    // 23.12.2026 : le calcul vit dans ../lohnSperren1223.js, sans un mot changé ;
    // la chaîne du mois (kette1223/lesen.js) l'appelle aussi. Deux écrans, un jugement.
    return lohnSperrenImMonat({ verwaltung: vwQ.data, sd, res });
  }, [vwQ.data, sd, res, medTakt]);

  // n°231 : la clôture du mois voyage avec les exports. MÊME queryKey que le
  // bloc Monatsabschluss plus bas — un seul enregistrement lu, une seule
  // vérité ; l'écran et le fichier ne peuvent pas se contredire.
  const abschlussQ = useQuery({
    queryKey: ["abschluss", mk],
    queryFn: () => abschlussRepository.fuerMonat(mk),
  });
  const abschlussSatz = abschlussQ.data || null;
  // 04.11.2026 · AUD-D16-G5-001 — staging : octobre « geschlossen am 08.10.2026 (erzwungen) », photo 9.897,60 €, tableau 35.203,92 € ; l'écart ne se disait que sous le tableau. Règle tenue (UEBERGABE §7 (1) : après un Nachtrag, le chiffre nouveau ET « ⚠ Der Monat hat sich seit dem Abschluss verändert ») : le tableau reste vivant (décision 40, le Nachtrag s'y voit), la PHOTO est nommée comme référence au-dessus, et un export de ce mois demande d'abord (le fichier porte déjà photo et écart, VERMERK_SPALTEN).
  const abwZu = (!planFehlt && abschlussSatz && abschlussSatz.status === "geschlossen" && abschlussSatz.schnappschuss) ? abweichungZumSchnappschuss(abschlussSatz.schnappschuss, resA) : null;
  const abwZuSichtbar = !!(abwZu && ((abwZu.damals != null && Math.abs(abwZu.differenz) >= 1) || (abwZu.auszahlungDifferenz != null && Math.abs(abwZu.auszahlungDifferenz) >= 1)));
  const abweichungFreigeben = async () => !abwZuSichtbar || !!(await frage({ titel: tt("Der Monat hat sich seit dem Abschluss verändert"), text: `${tt("Abschluss-Stand")}: ${euro(abwZu.damals)} · ${tt("aktuell")}: ${euro(abwZu.jetzt)} (${abwZu.differenz > 0 ? "+" : ""}${euro(abwZu.differenz)})`, details: tt("Die Datei zeigt den aktuellen Stand; Abschluss-Brutto und Abweichung stehen in den letzten Spalten."), okLabel: tt("Datei jetzt erstellen"), gefahr: false }));

  // ============================================================
  //  07.10.2026 · SMART v2, LOT J (§7.5.6) — LA VORSCHAU DU MOIS VERS LA FILE.
  //
  //  La Prüfung n'existe qu'ici : ses entrées (anomalies, Abzüge, Klärung,
  //  Rückläufe) sont lues par cet écran. La coque ne la recalcule donc pas :
  //  elle reçoit la source toute faite par `onVorschau(quellen)`, avec
  //  `quellen = { monatNichtAbschliessbar }` (forme de `monatAbschlussQuelle`).
  //  ON NE REMONTE QUE CE QUI A ÉTÉ LU, ET POUR LE MOIS OÙ L'ON VIT :
  //   · un mois passé ou futur n'est pas celui que la règle surveille ;
  //   · une clôture ou une Klärung non lue ferait dire « rien d'ouvert » ou
  //     « clos » sans le savoir.
  //  Sans remontée, la clé reste absente dans la file, qui dit « nicht
  //  gelesen » : jamais un faux zéro.
  // ============================================================
  const vorschauQuellen = useLohnVorschauQuellen(mk, pruefung,
    { geschlossen: !!(abschlussSatz && abschlussSatz.status === "geschlossen") });
  const vorschauGelesen = mk === monatJetzt && abschlussQ.isSuccess && klaerQ.isSuccess;
  useEffect(() => {
    if (vorschauGelesen && typeof onVorschau === "function") onVorschau(vorschauQuellen);
  }, [vorschauGelesen, vorschauQuellen, onVorschau]);

  // n°102 : sd voyage avec — la Steuerklasse sort dans le CSV du mois.
  // n°241 : la porte est nommée (`monat` = ce module, celui qui porte les
  // Abzüge et l'AUSZAHLUNG). Le nom produit est celui d'avant — c'est le
  // fichier de référence du Steuerberater ; c'est l'écran du BRUT qui a pris
  // un nom à lui, pas celui-ci.
  // ============================================================
  //  04.09.2026 — LA FREIGABE PAR SALARIÉ, LIGNE PAR LIGNE (S24, S40).
  //
  //  L'écran du mois est le seul endroit où l'on VOIT ce qu'un homme touche :
  //  c'est donc là que la paie s'arrête pour lui, une ligne à la fois. Le
  //  bouton n'apparaît que pour les profils du domaine « lohn » ; la reprise
  //  passe par `frage()` avec motif obligatoire (jamais un `window.prompt`),
  //  et la porte refuse toute seule si le mois est clos — l'écran le montre
  //  par `toast`, il ne double pas la garde.
  // ============================================================
  const schreibRechte = (sd && sd.schreibrechte) || null;
  const darfFreigeben = darfLohn("lohn", drole || "", schreibRechte); const relaisLohn = useMemo(() => ({ profil: drole || null, kontoId, akteur: wer ? { name: wer, rolle: drole || null } : null }), [drole, kontoId, wer]);   // S6-PLANEN : « Schick das an … » du Prüfassistent
  const darfExport = darfLohn("lohn_export", drole || "", schreibRechte);
  const freigabenQ = useQuery(Q_FREIGABEN);
  const freigaben = freigabenQ.data || {}; const freigabeInSchlange = useFreigabeWartet();
  // L'IDENTITÉ de l'homme, pas son nom affiché : deux « Müller » ne partagent
  // pas une Freigabe. La règle vit au module (`lohnMaId`) depuis que le
  // Verlauf du Mitarbeiter pose la même question (décision 27) — une seule
  // autorité pour une identité qui décide de l'argent.
  const maIdVon = (name, A = null) => lohnZeileFreigabeId(sd, name, A);   // lohn:gruppe_maid_1122 : AUS ou sans ligne = lohnMaId(sd, name) ; AN = la fiche de la ligne A
  /** Les motifs du verrou documentaire pour CET homme — une seule autorité de
   *  lecture pour les trois lecteurs (le pré-contrôle du clic, le bandeau du
   *  haut, le jeton 🔒 de la ligne), et la MÊME identité que la Freigabe. */
  const sperrGruende = (name, A = null) => {
    const s = lohnSperren.get(maIdVon(name, A));
    return s && s.gruende && s.gruende.length ? s.gruende : null;
  };
  // ============================================================
  //  04.09.2026 — RÈGLE (1) DE PROPRIETAIRE : LA FREIGABE SE DEMANDE (audit A1-1).
  //
  //  « Lohn freigeben » partait au premier clic : c'est le geste par lequel
  //  l'argent d'un homme s'arrête et part en Lohnbuchhaltung. On nomme donc
  //  l'homme, le mois et le montant AVANT de le faire.
  //
  //  PAS de mot d'irréversibilité, et c'est délibéré : `freigabeZuruecknehmen`
  //  existe juste en dessous (motif obligatoire). La doctrine du 04.09 réserve
  //  « unwiderruflich » à ce qui ne revient pas — le dire ici serait faux, et
  //  un avertissement faux use celui qui est vrai ailleurs.
  // ============================================================
  // 17.09.2026 · n°159 — LA PERSONNE D'ABORD, LE SERVICE EN DERNIER RECOURS.
  // Le domaine `lohn` est ouvert à master, chefin ET lohn : la Geschäftsführung
  // qui libère un salaire s'inscrivait au Verlauf — et sonnait chez le
  // Mitarbeiter — sous le nom de la Lohnbuchhaltung, pendant que la question de
  // la reprise promet juste au-dessus « mit deinem Namen ». Un texte non vide
  // gagnait avant que la porte n'ait pu regarder la session, exactement le
  // court-circuit réparé le 03.09 dans `konfigSetzen`. Même geste qu'au
  // Nachweis (`NachweisTab`) : le nom de session passe devant, et le nom du
  // service reste le dernier recours quand aucune personne n'est nommée.
  const freigabeAkteur = () => akteurPerson(verlaufAkteur()) || tt("Lohnbuchhaltung");
  const [freigabeWartet, setFreigabeWartet] = useState({}); const [gesteZustand] = useState(() => ({})); const wartKey = (name, A = null) => (schalterAn(FIX_GROS1) ? maIdVon(name, A) : name);   /* gros-1 n°16/18 */ const freigeben = async (name, auszahlung = null, A = null) => {
    { const g = einmal(gesteZustand, schalterAn(FIX_GROS1), "freigeben", () => freigeben(name, auszahlung, A)); if (g) return g; } if (abzugGesperrt()) return; if (!(await planTor("Lohn-Freigabe"))) return;   // gros-1 n°18 : un geste à la fois
    // 05.09.2026 · S24 — LE CADENAS PARLE AVANT LA QUESTION. La porte refuse
    // de toute façon (`lohnRepository.dokumentSperre`, seule autorité) ; on ne
    // pose pas une question dont la réponse « oui » ne peut que se cogner.
    // C'est l'écran qui s'épargne un pas, pas une seconde garde : le message
    // affiché EST celui de la porte, mot pour mot.
    const gesperrt = sperrGruende(name, A);
    if (gesperrt) {
      toast && toast(lohnDokumentSperrText(name, gesperrt), "err");
      return;
    }
    const ja = await frage({
      titel: `${tt("Lohn für")} ${name} ${tt("freigeben?")}`,
      text: `${monthLabel(mk)}${auszahlung == null ? "" : " · " + eur(auszahlung)}`,
      details: <>{A ? <BetragLive frisch={monatFrisch} satz={() => betragAnders([A])} /> : null}{tt("Die Freigabe gilt genau für diesen Betrag. Ändern sich danach Stunden oder Sätze, gilt sie nicht mehr, und du gibst neu frei. Nur Büro-Stunden sind gesperrt, bis du die Freigabe zurücknimmst. Mit der Freigabe geht das Geld in die Lohnbuchhaltung.")}<FolgenLohnTor geste="freigabe" daten={{ monat: mk, ...freiZahl() }} /></>,
      gefahr: true,
      okLabel: tt("Lohn freigeben"),
    });
    if (!ja) return; { const kf = konstatRueckfrage(name, A ? konstatDerZeile(konstatJeName, sd, A) : konstatDerZeile(konstatJeName, null, { name })); if (kf && !(await frage(kf))) return; } { const anders = A ? betragAnders([A]) : null; if (anders) { toast && toast(anders, "err"); return; } }   // 15-M6 (W2-e) : zweite Rückfrage, solange Schichten auf ihr Konstat warten
    try {
      // 06.09.2026 — LE MOIS CALCULÉ VOYAGE AVEC LE GESTE. La cinquième garde
      // de la porte (`ohneSatzSperre`) demande le bloqueur `ohneSatz` du
      // Prüfassistent, et celui-ci se lit sur les LIGNES du mois : l'écran les a
      // déjà (`res`, celui-là même que `lohnBlockerVon` lit pour la clôture),
      // la porte ne les recalcule pas. `res` et non `resA` : les Abzüge
      // n'entrent pas dans la question « cette ligne dit-elle un euro vrai ».
      if (istOhneNetz()) { setFreigabeWartet((w) => ({ ...w, [wartKey(name, A)]: true })); toast && toast(tt(FREIGABE_OHNE_NETZ_TEXT), "warn"); } const frei = await lohnRepository.freigeben({ monat: mk, mitarbeiterId: maIdVon(name, A), name,   // P058-5 : hors ligne, le geste est DIT avant l'attente, et la ligne montre « ⏳ wird gesendet »
        akteur: freigabeAkteur(), drole, schreibRechte, stammdaten: sd, lohnRes: res });
      setFreigabeWartet((w) => (w[wartKey(name, A)] ? { ...w, [wartKey(name, A)]: false } : w)); toast && (frei && frei.wartet ? toast(tt(FREIGABE_IN_SCHLANGE_TEXT), "warn") : toast(tt("Lohn freigegeben")));
    } catch (e) { setFreigabeWartet((w) => (w[wartKey(name, A)] ? { ...w, [wartKey(name, A)]: false } : w)); freigabeFehler(e); toast && toast((e && e.message) || tt("Freigabe fehlgeschlagen"), "err"); }   // 15-M1 : nach Kollision neu laden
  };
  const nichtFrei = () => resA.rows.filter((A) => !istFreiFuerExport(A.name, A)).map((A) => ({ name: A.name, maId: maIdVon(A.name, A) }));
  const freiZahl = () => ({ frei: resA.rows.filter((A) => istFreiFuerExport(A.name, A)).length, alle: resA.rows.length });   // 25.12 (A6) : was die Rückfrage über den Monat sagt
  const freigabeZurueck = async (name, A = null) => {
    const a = await frage({ titel: tt("Lohn-Freigabe zurücknehmen"), text: name,
      details: <>{tt("Die Stunden und Sätze dieses Monats werden wieder änderbar. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf, und der Mitarbeiter wird benachrichtigt.")}<FolgenLohnTor geste="ruecknahme" daten={{ monat: mk, namen: [name], ...freiZahl() }} /></>,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Zurücknehmen") });
    if (!a || !a.ok) return;
    try {
      await lohnRepository.freigabeZuruecknehmen({ monat: mk, mitarbeiterId: maIdVon(name, A),
        grund: (a.text || "").trim(), akteur: freigabeAkteur(), drole, schreibRechte });
      toast && toast(tt("Lohn-Freigabe zurückgenommen"));
    } catch (e) { freigabeFehler(e); toast && toast((e && e.message) || tt("Freigabe fehlgeschlagen"), "err"); }   // 15-M1 : nach Kollision neu laden
  };

  // ============================================================
  //  05.09.2026 · DÉCISIONS 1 puis 27 — LA MÊME QUESTION AUX CINQ PORTES.
  //
  //  La QUESTION que l'écran apporte aux portes (`logic.js#freigabeAuswahl`) :
  //  `state:lohnfreigabe` est la seule autorité, et c'est ici qu'on la lit
  //  déjà (`freigabenQ`, la même que la colonne « frei » du tableau). Le
  //  DATEV la pose depuis le matin (décision 1) ; le CSV du mois, le PDF et
  //  l'Excel la posent depuis 16 h (décision 27), et chacun refait sa ligne
  //  « Summe » sur les seules lignes qu'il emporte.
  // ============================================================
  // 24.12 (A5) — ZWEI PERSONEN AM SELBEN MONAT. `standJetzt` : was der Schirm JETZT zeigt, nicht was er beim Klick zeigte.
  const [standJetzt] = useState(() => ({})); useEffect(() => { Object.assign(standJetzt, { mk, resA, sperre: abzugSperre }); standGemalt(); });
  const zeileId = (A) => maIdVon(A.name, A), monatFrisch = (alles = false) => Promise.all([antraegeQ.refetch(), vwQ.refetch(), vorQ.refetch(), ...(pfAn ? [pfQ.refetch()] : []), ...(alles ? geltungFrisch() : [])]);   // solange die Frage offen ist (BetragLive) ; `alles` beim Öffnen : auch was bestätigt und abgerechnet ist
  /** D2 (24.12) — vor dem Abschluss alles neu gelesen und neu gerechnet : `{ res, sperre, anders }`, `anders` = der Satz, wenn der Schirm beim Klick etwas anderes zeigte. */
  const standFrisch = async () => { await monatFrisch(true); await new Promise((f) => setTimeout(f, 60)); return { res: standJetzt.resA, sperre: standJetzt.sperre, anders: betragAnders(resA.rows) }; };
  /** Während einer Rückfrage geändert ? Der Satz, oder `null`. `ids` : nur diese Personen. */
  const betragAnders = (zeilen) => { if (standJetzt.mk !== mk || !standJetzt.resA) return null; if (standJetzt.sperre && standJetzt.sperre.art === "fehler") return tt(standJetzt.sperre.text);
    const l = betraegeGeaendert(zeilen, standJetzt.resA.rows, zeileId); return l.length ? `${tt("Inzwischen geändert")}: ${geaendertText(l, eur, tt)}. ${tt("Bitte neu prüfen.")}` : null; };
  /** Vor jeder Datei : Freigaben und Abschluss frisch gelesen, Beträge gegen den Schirm. Anders als beim Klick → keine Datei, und es wird gesagt. */
  const standNochGleich = async () => {
    const gef = { gefallen: null }, frisch = await lohnRepository.freigaben(gef), zu = await abschlussRepository.fuerMonat(mk); const neuLesen = () => { freigabenQ.refetch(); abschlussQ.refetch(); };
    const nein = (text) => { neuLesen(); toast && toast(text, "err"); return false; };
    if (gef.gefallen) return nein(tt("Freigaben nicht lesbar — keine Datei. Bitte noch einmal versuchen."));
    const wer = freigabenGeaendert(resA.rows, (A) => istFreigegeben(freigaben, mk, zeileId(A), A), (A) => istFreigegeben(frisch, mk, zeileId(A), A));
    if (wer.length) return nein(`${tt("Freigaben inzwischen geändert")}: ${wer.slice(0, 5).join(", ")}${wer.length > 5 ? ` +${wer.length - 5}` : ""}. ${tt("Bitte noch einmal exportieren.")}`);
    if (((zu && zu.status) || "offen") !== ((abschlussSatz && abschlussSatz.status) || "offen")) return nein(`${tt(zu && zu.status === "geschlossen" ? "Der Monat wurde inzwischen geschlossen." : "Der Monat wurde inzwischen wieder geöffnet.")} ${tt("Bitte noch einmal exportieren.")}`);
    const anders = betragAnders(resA.rows); if (anders) return nein(anders);
    return true;
  };
  const istFreiFuerExport = (name, A = null) => !freigabeInSchlange(freigabeSchluessel(mk, maIdVon(name, A))) && istFreigegeben(freigaben, mk, maIdVon(name, A), A);   // L-M8 : une Freigabe périmée (Brutto changé) ne sort pas « freigegeben »

  // ============================================================
  //  16.10.2026 · BUGS-947 (S165-6) — LES TROIS PORTES CSV PORTENT LE MÊME
  //  FILET QUE LE PDF ET L'EXCEL.
  //
  //  `pdf` et `xlsx` enveloppent déjà leur fabrication dans un try/catch avec
  //  son toast. `csv`, `datev` et `gesamt` ne l'avaient pas : une ligne mal
  //  formée dans `csvMonat`/`csvDatev`/`csvLohnGesamt` — un nom nul, un
  //  montant non numérique — levait dans un gestionnaire de clic, sans toast
  //  et sans ligne de journal. Le clic ne faisait RIEN, et la Lohnbuchhaltung
  //  n'avait aucun moyen de savoir si le fichier était parti.
  //
  //  Le mot du refus est celui que le module emploie déjà pour ce manque
  //  précis — pas une phrase allemande de plus à traduire.
  // ============================================================
  const exportFehler = (e) => {
    console.warn("[lohn] Export", e);
    toast && toast(tt("Export fehlgeschlagen"), "err");
  };
  const csv = async () => { { const g = einmal(gesteZustand, schalterAn(FIX_GROS1), "csv", () => csv()); if (g) return g; }   /* gros-1 n°18 */ if (abzugGesperrt()) return; if (!(await planTor("CSV-Export"))) return; if (!(await abweichungFreigeben())) return;   // AUD-D16-G5-001 · M3 08.12 n°10
   try {
    const datei = lohnDateiname("Lohn", "monat", mk);
    // Décision 27 : le tri, le total refait et la mention — CHAQUE porte pose
    // la question elle-même, en toutes lettres, comme le DATEV depuis le matin.
    if (!(await standNochGleich())) return;
    const auswahl = freigabeAuswahl(resA, istFreiFuerExport);
    // Décision 28 : le texte est fabriqué UNE fois — il part dans le fichier et
    // sert d'empreinte à la pièce. Deux fabrications donneraient deux vérités.
    const inhalt = csvMonat(resA, sd, abschlussSatz, { istFrei: istFreiFuerExport });
    const ausg = ladeCsv(datei, inhalt); if (schalterAn(FIX_GROS1) && !(await ausgabeGelungen(ausg, exportFehler))) return;   // gros-1 n°6 : AN = la trace après la sortie
    exportSpur("csv", { modul: "Lohn-Monat", monat: mk, datei,
      mitarbeiter: auswahl.rows.length, ohneFreigabe: auswahl.ohneFreigabe.length }, { inhalt, toast });
    exportGesagt(toast, tt("Lohn-CSV exportiert"), auswahl);
   } catch (e) { exportFehler(e); }
  };
  // ============================================================
  //  05.09.2026 · DÉCISION 1 — LE DATEV NE SORT QUE CE QUI EST FREIGEGEBEN.
  //
  //  ET ON NE LAISSE PERSONNE PARTIR SANS LE SAVOIR. Aucun homme n'a encore
  //  de ligne de Freigabe (la porte est née le 04.09) : le premier clic
  //  produirait donc un fichier à en-tête seul. C'est ce que la décision
  //  demande — « 0 ligne tant que le cadenas tient » — mais un fichier vide
  //  qui part en silence est la faute que le n°231 a corrigée dans l'autre
  //  sens. On NOMME le compte avant, et on laisse trancher.
  // ============================================================
  const datev = async () => { if (azkSperre) { toast && toast(tt(azkSperre.text) + (azkSperre.detail ? ` (${azkSperre.detail})` : ""), azkSperre.art === "fehler" ? "err" : undefined); return; } if (abzugGesperrt()) return; if (!(await planTor("DATEV-Export"))) return;   // B-13 A5 (R6) + Folge r363.6 : die Zeile 1007 braucht die geladene AZK-Kette ; lädt sie noch ODER ist das Laden fehlgeschlagen → kein Export, mit Grund (azkAuszahlungRegel.js#azkDatevSperre)
   { const g = einmal(gesteZustand, schalterAn(FIX_GROS1), "datev", () => datev()); if (g) return g; }   // gros-1 n°18
   if (!(await abweichungFreigeben())) return;   // AUD-D16-G5-001
   try {
    const auswahl = freigabeAuswahl(resA, istFreiFuerExport); const pnrFehler = datevPnrPruefliste(datevPrueflingeZeilen(sd, auswahl.rows), sd); if (pnrFehler.length) return datevPnrVerweigern(pnrFehler, { frage, oeffne: onZiel, toast }); if (!(await datevOhnePnrFragen(datevOhnePnrListe(resA, sd, { istFrei: istFreiFuerExport }), { frage, toast }))) return;   // EXT-06b : Prüfliste DATEV-Personalnummer — keine Datei · LOT K 3 : und jede Zeile, die trotzdem ohne Nummer hinausginge, wird vorher genannt (datevOhnePnr.js)
    if (auswahl.ohneFreigabe.length) {
      const ja = await frage({
        titel: tt("DATEV-Export"),
        text: tt("Zeilen ohne Lohn-Freigabe bleiben draußen. Die Datei nennt ihre Zahl."),
        details: folgenVorGesteAn() ? <FolgenLohnTor geste="datev" daten={{ monat: mk, alle: resA.rows.length, ohne: nichtFrei() }} /> : `${auswahl.ohneFreigabe.length} / ${resA.rows.length} — ${auswahl.ohneFreigabe.join(", ")}`,
        okLabel: tt("Datei jetzt erstellen"), gefahr: false,
      });
      if (!ja) return;
    }
    if (!(await standNochGleich())) return;   // 24.12 : après la question, avant le fichier
    // V10 · SENTINELLE S3 (concept 6.3) — la paie au centime, en vivant :
    // au moment où le fichier du Steuerberater se fabrique, la somme des
    // lignes de chaque homme est confrontée à son Brutto (doctrine du
    // n°230 / TEST 48). Divergence → constat au journal ; l'export part
    // quand même (le témoin n'est pas une porte).
    try {
      // 03.09.2026 (Q6) — on remet à la sentinelle les LIGNES de l'homme, plus
      // leur total : elle seule sait laisser dehors 2000 (Abzüge) et 2001
      // (Rundung). Sommer ici comptait les retenues, donc un constat
      // `lohn_cent` à chaque export pour chaque homme qui a une avance.
      const jeMann = {};
      for (const z of datevZeilen(resA, sd, { istFrei: istFreiFuerExport })) (jeMann[z.name] = jeMann[z.name] || []).push(z);
      // Décision 1 : la sentinelle juge le fichier QUI PART. Un homme resté
      // dehors n'a pas de lignes — le confronter à son Brutto ferait crier
      // « lohn_cent » à chaque export, pour un écart qui est la règle même.
      for (const A of auswahl.rows)
        meldeLohnDivergenz({ name: A.name, monat: mk, brutto: A.brutto,
          zeilen: (schalterAn(FIX_GROS1) ? datevZeilen({ ...resA, rows: [A] }, sd, { istFrei: istFreiFuerExport }) : jeMann[A.name]) || [], quelle: "csvDatev" });   // gros-1 n°15 : AN = les lignes de CETTE ligne, pas celles de l'homonyme
    } catch { /* témoin */ }
    const datei = lohnDateiname("DATEV_Lohn", "monat", mk);
    // Décision 28 : une seule fabrication — le fichier et son empreinte.
    const inhalt = csvDatev(resA, sd, abschlussSatz, { istFrei: istFreiFuerExport });
    const ausg = ladeCsv(datei, inhalt); if (schalterAn(FIX_GROS1) && !(await ausgabeGelungen(ausg, exportFehler))) return;   // gros-1 n°6 : AN = la trace après la sortie
    exportSpur("datev", { modul: "Lohn-Monat", monat: mk, datei,
      mitarbeiter: auswahl.rows.length, ohneFreigabe: auswahl.ohneFreigabe.length }, { inhalt, toast });
    exportGesagt(toast, tt("DATEV-Export erstellt"), auswahl);
   } catch (e) { exportFehler(e); }
  };

  // ============================================================
  //  01.10.2026 · DÉCISION 42 — LE TROISIÈME FICHIER, NOMMÉ ET DATÉ.
  //
  //  Ni le CSV (retenues, arrondi, versé) ni le fichier LOHN-GRUNDLAGE (la
  //  case « Abgerechnet ») ne changent. Celui-ci porte les deux : les lignes
  //  de `csvMonat`, sous la même Freigabe, plus la case qui libère le
  //  salaire, lue au moment du clic dans `state:lohnabschluss` — la table
  //  que l'écran LOHN-GRUNDLAGE coche, une seule autorité. Une lecture qui
  //  échoue laisse la carte à `null`, et le fichier écrit « unbekannt »
  //  plutôt qu'un « nein » qui retiendrait un salaire en silence.
  // ============================================================
  const gesamt = async () => { { const g = einmal(gesteZustand, schalterAn(FIX_GROS1), "gesamt", () => gesamt()); if (g) return g; }   /* gros-1 n°18 */ if (abzugGesperrt()) return; if (!(await planTor("Gesamt-Export"))) return; if (!(await abweichungFreigeben())) return;   // AUD-D16-G5-001 · M3 08.12 n°10
   try {
    let abgerechnet = null;
    try {
      // Une table jamais écrite est LUE et vide (personne n'a rien coché :
      // « nein » est alors un fait) ; une lecture qui lève reste `null`.
      const S = await sGet("state:lohnabschluss", {});
      if (S && typeof S === "object") abgerechnet = (S[mk] && typeof S[mk] === "object") ? S[mk] : {};
    } catch { abgerechnet = null; }
    const erstellt = heuteIso();
    const datei = lohnDateiname("Lohn", "gesamt", mk, erstellt); if (!(await standNochGleich())) return;
    const auswahl = freigabeAuswahl(resA, istFreiFuerExport);
    const inhalt = csvLohnGesamt(resA, sd, abschlussSatz, { istFrei: istFreiFuerExport, abgerechnet });
    const ausg = ladeCsv(datei, inhalt); if (schalterAn(FIX_GROS1) && !(await ausgabeGelungen(ausg, exportFehler))) return;   // gros-1 n°6 : AN = la trace après la sortie
    exportSpur("gesamt", { modul: "Lohn-Monat", monat: mk, datei, erstellt,
      mitarbeiter: auswahl.rows.length, ohneFreigabe: auswahl.ohneFreigabe.length }, { inhalt, toast });
    exportGesagt(toast, tt("Gesamt-Datei exportiert (Lohn und Abgerechnet)"), auswahl);
   } catch (e) { exportFehler(e); }
  };

  // --- Modèle commun PDF + Excel premium (gabarit navy/or, §11/§24) ---
  // n°113 : le gabarit porte les deux montants. Il est commun au PDF et à
  // l'Excel — les deux gagnent la colonne du même geste.
  // n°224 : la colonne « Abw. bez. » (catégories payées, Grundlohn nu) —
  // sans elle, Grundlohn + Zuschläge n'expliquait plus le Brutto exporté.
  const lohnKopf = [tt("Mitarbeiter"), tt("Einsätze"), tt("Netto-Std"), tt("Grundlohn"), tt("Zuschläge"),
    tt("Abw. bez."), tt("Brutto"), tt("Abzüge"), tt("Auszahlung €")], geldKopf = [tt("AZK-Geld"), tt("Ausgleich"), tt("VMA")];   // D5 (17.11.2026) : colonnes sous clé, voir ../monatExportSpalten.js
  const brutto = (A) => (A.bruttoGerundet != null ? A.bruttoGerundet : A.brutto);
  const pdf = async () => { { const g = einmal(gesteZustand, schalterAn(FIX_GROS1), "pdf", () => pdf()); if (g) return g; } if (abzugGesperrt()) return; if (!(await planTor("PDF-Export"))) return;   // gros-1 n°18 · M3 08.12 n°10
    if (schalterAn(FIX_GROS1) && !(await abweichungFreigeben())) return;   // gros-1 n°3 : AN = AUD-D16-G5-001 aussi au PDF
    try {
      // Décision 27 : le document imprimé ne dit pas sept personnes au-dessus
      // d'un tableau qui en porte trois. Les KPI, la table ET le pied lisent
      // la MÊME sélection ; le document porte la mention quand il est amputé.
      // Et il la porte TRADUITE — un PDF se lit, il n'entre pas dans un
      // logiciel comptable (R01/A8 : c'est le CSV qui reste en allemand).
      if (!(await standNochGleich())) return;
      const A0 = freigabeAuswahl(resA, istFreiFuerExport);
      const S = A0.summe; const miAn = aufstockungAn(A0.rows);   // R3.3 : la colonne du plancher de 8 h, seulement quand il existe
      const vmk = freigabeVermerk(A0, tt);
      const dok = neuesDokument({
        titel: tt("Lohn-Monat"), untertitel: monthLabel(mk),
        meta: [[tt("Monat"), monthLabel(mk)], [tt("Mitarbeiter"), String(S.mitarbeiter || A0.rows.length)], ...(bruttoHinweisAn() ? [[tt("Hinweis"), tt(LOHN_BRUTTO_HINWEIS)]] : [])],   // P24 (K18.25) : AUS = les deux lignes d'avant
        dateiname: dateiName("Lohn", "pdf", mk), querformat: true,   // 24.12 (B5.4) : neun bis dreizehn Spalten ; hochkant brachen « Einsätz-e », « Aufstockun-g » und die Namen mitten im Wort
        bloecke: [
          kpiBlock([
            { label: tt("Mitarbeiter"), wert: String(S.mitarbeiter || A0.rows.length) },
            { label: tt("Netto-Stunden"), wert: exStundenDez(stundenDezSumme(A0.rows) * 60) },
            { label: tt("Brutto-Summe"), wert: exEuro(S.bruttoGerundet != null ? S.bruttoGerundet : S.brutto) },
          ]),
          tabelleBlock(tabelleMitMotiven(tabelleMitGeldSpalten({
            titel: tt("LOHN-MONAT — AUTOMATISCH"),
            kopf: mitAufstockung(lohnKopf, miAn, tt("Aufstockung 8 h")), ausrichtung: mitAufstockung(["l", "r", "r", "r", "r", "r", "r", "r", "r"], miAn, "r"),
            zeilen: A0.rows.map((A) => mitAufstockung([A.name, A.count, exStundenDez(stundenDez(A) * 60),
              exEuro(A.grund), exEuro(A.zuschlagSum), exEuro(A.katBetrag || 0), exEuro(brutto(A)),
              A.abzuege ? (A.abzuege < 0 ? "+" : "−") + exEuro(Math.abs(A.abzuege)) : "–", exEuro(A.auszahlung)], miAn, exEuro(A.mindest || 0))),
            summe: mitAufstockung([tt("Summe"), S.count, exStundenDez(stundenDezSumme(A0.rows) * 60),
              exEuro(S.grund), exEuro(S.zuschlagSum),
              exEuro(S.katBetrag || 0),
              exEuro(S.bruttoGerundet != null ? S.bruttoGerundet : S.brutto),
              S.abzuege ? (S.abzuege < 0 ? "+" : "−") + exEuro(Math.abs(S.abzuege)) : "–",
              exEuro(S.auszahlung)], miAn, exEuro(aufstockungSumme(A0.rows))),
          }, A0.rows, { kopf: geldKopf, fmt: exEuro, meta: { ausrichtung: "r" } }), A0.rows, { tt, fmt: (h) => exStundenDez(h * 60), meta: { ausrichtung: "r" } })),
          textBlock(tt("Grundlohn = Netto-Stunden × Stundensatz je Funktion · Zuschläge nach den Regeln. Storniert & unbezahlter Ausfall zählen nicht.") +
            (konfig.nurBestaetigt ? " " + tt("Es zählen nur bestätigte Stunden (grün).") : ""), "hinweis"),
          // La mention ne paraît QUE sur un fichier amputé — « rien quand ils
          // le sont tous » (décision 27).
          ...(vmk ? [textBlock(vmk, "hinweis")] : []),
        ],
      });
      await erzeugePremiumPdf(dok);
      exportSpur("pdf", { modul: "Lohn-Monat", monat: mk, datei: dateiName("Lohn", "pdf", mk),
        mitarbeiter: A0.rows.length, ohneFreigabe: A0.ohneFreigabe.length }, { toast });
      exportGesagt(toast, tt("PDF exportiert"), A0);
    } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); }
  };
  const excel = async () => { { const g = einmal(gesteZustand, schalterAn(FIX_GROS1), "excel", () => excel()); if (g) return g; } if (abzugGesperrt()) return; if (!(await planTor("Excel-Export"))) return;   // gros-1 n°18 · M3 08.12 n°10
    if (schalterAn(FIX_GROS1) && !(await abweichungFreigeben())) return;   // gros-1 n°3 : AN = AUD-D16-G5-001 aussi à l'Excel
    try {
      // Décision 27 : mêmes lignes, même total refait, même mention que le PDF
      // — les deux documents premium sortent du même geste, et se lisent.
      if (!(await standNochGleich())) return;
      const A0 = freigabeAuswahl(resA, istFreiFuerExport);
      const S = A0.summe; const miAn = aufstockungAn(A0.rows);   // R3.3 : même colonne que le PDF
      const vmk = freigabeVermerk(A0, tt);
      const untertitel = monthLabel(mk) + (vmk ? " · " + vmk : "") + (bruttoHinweisAn() ? " · " + tt(LOHN_BRUTTO_HINWEIS) : "");   // P24 (K18.25) : dans l'en-tête de l'Excel ; AUS = l'en-tête d'avant
      await erzeugePremiumExcel({
        titel: tt("Lohn-Monat"), untertitel, dateiname: dateiName("Lohn", "xlsx", mk),
        blaetter: [tabelleMitMotiven(tabelleMitGeldSpalten({
          name: tt("Lohn"), titel: tt("Lohn-Monat"), untertitel,
          kopf: mitAufstockung(lohnKopf, miAn, tt("Aufstockung 8 h")), format: mitAufstockung(["text", "int", "num2", "euro", "euro", "euro", "euro", "euro", "euro"], miAn, "euro"),
          breiten: mitAufstockung([28, 10, 12, 14, 14, 14, 14, 14, 16], miAn, 14),
          zeilen: A0.rows.map((A) => mitAufstockung([A.name, A.count, stundenDez(A), A.grund, A.zuschlagSum,
            A.katBetrag || 0, brutto(A), -A.abzuege, A.auszahlung], miAn, A.mindest || 0)),
          summe: mitAufstockung([tt("Summe"), S.count, stundenDezSumme(A0.rows),
            S.grund, S.zuschlagSum, S.katBetrag || 0,
            S.bruttoGerundet != null ? S.bruttoGerundet : S.brutto,
            -S.abzuege, S.auszahlung], miAn, aufstockungSumme(A0.rows)),
        }, A0.rows, { kopf: geldKopf, meta: { format: "euro", breiten: 14 } }), A0.rows, { tt, meta: { format: "num2", breiten: 14 } })],
      });
      exportSpur("excel", { modul: "Lohn-Monat", monat: mk, datei: dateiName("Lohn", "xlsx", mk),
        mitarbeiter: A0.rows.length, ohneFreigabe: A0.ohneFreigabe.length }, { toast });
      exportGesagt(toast, tt("Excel exportiert"), A0);
    } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); }
  };

  return (
    <div className="kf-lt stk rf-lohn-monat">
      {/* §8.2 — LE PRÜFASSISTENT, EN TÊTE. On regarde d'abord ce qui cloche,
          on déroule le tableau ensuite. C'est l'ordre du travail réel. */}
      <PruefassistentPanel res={res} monat={mk} satzWeg={satzWeg} sd={sd} statusMap={statusMap}
        vorschuesse={vorschuesseOffen} kraftstoff={kraftstoffOffen} azkStand={azkStand}
        vormonatBrutto={planUnvoll ? null : vormonatBrutto} auszahlungBisher={resA.summe.auszahlung} onZiel={onZiel} drole={drole} vormonate={planUnvoll ? null : vormonate}
        kraftstoffVerbrauch={kraftstoffVerbrauch} konstatMonat={konstatMonatAn() ? <><KonstatMonat key={mk} monat={mk} wochen={konstatWochen(konstatListe, abwesenheitsPruefer({ antraege: antraegeQ.data || [] }))} darf={rechteDienst.darf("durchfuehrung", drole, (sd && sd.schreibrechte) || null)} wer={akteurPerson(verlaufAkteur()) || wer || tt("Lohnbuchhaltung")} maIdVon={(n) => (maByName(sd, n) || {}).id || null} toast={toast} onWoche={onZiel ? (weekTag) => onZiel({ view: "durchfuehrung", weekTag }) : null} monate={konstatMonateListe || []} onMonat={setMk} />{bestaetigungGelesen && <OhneZusage key={`oz-${mk}`} monat={mk} einsaetze={einsaetze} statusMap={statusMap} wochenPlan={alleWochen} mitarbeiter={sd && sd.mitarbeiter} drole={drole} darf={rechteDienst.darf("bestaetigung", drole, (sd && sd.schreibrechte) || null)} schreibRechte={(sd && sd.schreibrechte) || null} wer={akteurPerson(verlaufAkteur()) || wer || ""} toast={toast} onWoche={onZiel ? (weekTag) => onZiel({ view: "unbest", weekTag }) : null} />}<IstWarten key={`ist-${mk}`} monat={mk} anzahl={offeneIstZeiten} drole={drole} wer={akteurPerson(verlaufAkteur()) || wer || tt("Lohnbuchhaltung")} toast={toast} /></> : null} konstatOffen={konstatOffenAnzahl} bstStand={bstStand} pruefung={pruefung} offenIm={offenIm} belege={belege} gruende={gruende} nachweise={abzugSperre || satzWeg ? null : nachweise} abschluss={abschlussSatz} profil={drole || ""} darf={darfFreigeben} relais={relaisLohn} sperre={abzugSperre || (planFrueher ? { art: "frage", text: planFrueherText(kwFrueher) } : null)} /><VerbundenKnopf objekt={{ art: "monat", monat: mk }} welt={verbundenMonat} profil={drole} onGehZu={onZiel || null} />
      <section className="sec">
        <div className="sec-h"><span className="sec-n">€</span>
          <span className="sec-t" data-anker="lohn-monat-ouvrir">{tt("LOHN-MONAT — AUTOMATISCH")}</span><span className="wchip" data-testid="abrechnung-baustelle-chip" style={{ marginLeft: 8 }} title={tt("Abrechnung Baustelle: Grundlohn + Funktionszusatz je Code, Zuschläge ÜZ/NZ/SZ/FZ auf den Grundlohn, VMA, AZK (Aufbau einbehalten, auf dem AZK-Konto). Das Büro rechnet getrennt unter Lohn › Büro.")}>🛠 {tt("Abrechnung Baustelle")}</span>
          <span className="grow" />
          {/* 04.09.2026, ronde RESPONSIVE — LA BARRE DU LOHN-MONAT (choix du
              mois + PDF/Excel/CSV/DATEV) etait un `display:flex` pose a la
              main, SANS repli : a 390 px les quatre exports poussaient le
              selecteur de mois hors du cadre. `.sec-act kf-lt-akt` la replie et
              tient les cibles a 44 px — l'ecran que la sonde a9-r01 mesure. */}
          <div className="sec-act kf-lt-akt">
            {/* 05.09.2026 — S20 (la Schicht sur le bord du mois). LES DEUX
                FLÈCHES DU MOIS N'AVAIENT PAS DE NOM. Leur seul contenu était
                « ‹ » et « › » : un lecteur d'écran annonçait deux boutons
                anonymes, et la remesure S20 — qui cherchait le mois choisi
                parmi les commandes de l'écran — a rendu ROUGE sur « aucun
                élément nommant un mois dans la barre du Lohn-Monat ». Le mois
                courant, lui, vivait bien dans le `span.mp-l` (l'écran ne
                mentait pas : la sonde lisait au mauvais endroit). Les flèches
                portent désormais le mois OÙ ELLES MÈNENT — une VALEUR, pas une
                phrase : rien à traduire, et la barre se nomme d'elle-même pour
                l'homme comme pour la mesure. Le libellé courant porte en
                `title` sa CLÉ (`2026-09` — celle des exports et des noms de
                fichiers), jamais la seule graphie de la langue affichée : la
                valeur qu'une mesure doit lire. Pas d'attribut `data-…` ici —
                le banc voisin `agenten-r01-monatstab-freier-bezeichner` ②
                interdit le mot `data` nu dans tout le corps de `MonatTab`
                (une ligne y avait emprunté le prop du composant voisin, et
                l'écran de la paie tombait au rendu). On ne l'affaiblit pas.

                05.09.2026, CONFIRMATION KONF2 — CETTE BARRE-CI N'A PAS BOUGÉ,
                ET C'EST LE VERDICT. Le mesureur a lu `title`/`aria-label` NULS
                et rendu S20 ROUGE : il n'était pas ici. Le menu VERWALTUNG
                porte DEUX entrées — « Lohn (automatisch) » (cet écran) et
                « Lohn-Monat » (App.jsx#LohnMonatView) — et un `klickText`
                sur « Lohn-Monat » attrape l'entrée de MENU avant l'onglet.
                La barre jumelle, elle, n'était nommée nulle part : c'est ELLE
                qui est réparée (App.jsx, deux barres), à l'identique de
                celle-ci. La flèche qui ne mène nulle part reste sans nom : lui
                en donner un exige deux clés neuves au dictionnaire, et
                `i18n.auto.js` ne s'écrit pas depuis une vague de correction
                (dette nommée dans S20.fix.json, six langues). */}
            {schalterAn(FIX_GROS1) && mi < 0 ? (() => { const nb = monatNachbarn(monate, mk); return (   /* gros-1 n°10 : AN = un mois hors de la barre (lien) garde ses deux flèches, vers le mois offert le plus proche */
            <div className="mp">
              <button title={nb.vor ? monthLabel(nb.vor) : undefined} aria-label={nb.vor ? monthLabel(nb.vor) : undefined}
                onClick={() => nb.vor && setMk(nb.vor)} disabled={!nb.vor}>‹</button>
              <span className="mp-l" title={mk}>{monthLabel(mk)}</span>
              <button title={nb.nach ? monthLabel(nb.nach) : undefined} aria-label={nb.nach ? monthLabel(nb.nach) : undefined}
                onClick={() => nb.nach && setMk(nb.nach)} disabled={!nb.nach}>›</button>
            </div>); })() : <>
            <div className="mp">
              <button title={mi > 0 ? monthLabel(monate[mi - 1]) : undefined}
                aria-label={mi > 0 ? monthLabel(monate[mi - 1]) : undefined}
                onClick={() => setMk(monate[Math.max(0, mi - 1)])} disabled={mi <= 0}>‹</button>
              <span className="mp-l" title={mk}>{monthLabel(mk)}</span>
              <button title={mi >= 0 && mi < monate.length - 1 ? monthLabel(monate[mi + 1]) : undefined}
                aria-label={mi >= 0 && mi < monate.length - 1 ? monthLabel(monate[mi + 1]) : undefined}
                onClick={() => setMk(monate[Math.min(monate.length - 1, mi + 1)])} disabled={mi < 0 || mi >= monate.length - 1}>›</button>
            </div></>}
            {/* 04.09.2026 (décision C5) — QUATRE FICHIERS QUI SORTENT DE LA
                MAISON. Un export de paie nomme chaque homme, son Brutto, sa
                Steuerklasse et son IBAN de fait : il appartient au domaine
                « lohn_export », pas à quiconque atteint l'écran. Le refus se
                LIT (le bouton dit pourquoi il est absent), il ne se devine
                pas — même règle que la sonde a9-r04. */}
            {/* DÉCISION 43 — `nurLesen` : le mois OFFERT, encore vide, n'a rien
                à envoyer au Steuerberater. Les quatre boutons restent VISIBLES
                et éteints, jamais retirés : un bouton qui disparaît laisse
                croire au droit manquant, un bouton éteint dit qu'il n'y a rien. */}
            {darfExport ? <>
              {/* S38 (11.09.2026) — l'infobulle d'un bouton ÉTEINT doit dire le
                  REFUS, pas décrire la pièce qu'il ne produira pas. Les trois
                  descriptions restent, mais seulement tant que le bouton
                  marche ; sinon c'est la phrase du mois vide qui parle, la
                  même que le bandeau 🔒 affiche déjà en dessous. */}
              <button className="btn" onClick={pdf} disabled={nurLesen} title={nurLesen ? tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.") : tt("Premium-PDF (Navy/Gold, Kopf & Logo)")}>{tt("PDF")}</button>
              <button className="btn" onClick={excel} disabled={nurLesen} title={nurLesen ? tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.") : tt("Premium-Excel mit Summenformeln")}>{tt("Excel")}</button>
              <button className="btn" onClick={csv} disabled={nurLesen} title={nurLesen ? tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.") : ""}>{tt("CSV")}</button>
              <button className="btn" onClick={datev} disabled={nurLesen} data-anker="lohn-export-datev" title={nurLesen ? tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.") : azkSperre ? tt(azkSperre.text) : tt("Eine Zeile je Mitarbeiter und Lohnart — für DATEV/Steuerberater")}>{tt("DATEV")}</button>{azkSperre && azkSperre.art === "fehler" && <span className="wchip red" data-testid="lohn-azk-datev-sperre" style={{ marginLeft: 6 }}>{tt("DATEV gesperrt: AZK-Kette nicht geladen")}</span>}{abzugSperre && abzugSperre.art === "fehler" && <span className="wchip red" data-testid="lohn-abzug-export-sperre" title={tt(abzugSperre.text)} style={{ marginLeft: 6 }}>{tt(planFehlt ? "Export gesperrt: Wochenplan nicht geladen" : abzugSperre.benannt ? "Export gesperrt: nicht alles gelesen" : "Export gesperrt: Abzüge nicht geladen")}</span>}{/* M3 08.12 n°10 */}{/* B-13 Folge r363.6 */}
              {/* Décision 42 : le troisième fichier, à côté des deux autres,
                  jamais à leur place. */}
              <button className="btn" onClick={gesamt} disabled={nurLesen} data-anker="lohn.export-gesamt" title={nurLesen ? tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.") : tt("Lohn-CSV und die Spalte Abgerechnet in einer Datei, mit Erstellungsdatum im Namen — ersetzt keine der beiden anderen Dateien")}>{tt("Gesamt")}</button>
            </> : <span className="hint">{tt("Export nur für die Lohnbuchhaltung")}</span>}
          </div>
        </div>
        <div className="sec-b">
          <LohnSperreBand sperre={abzugSperre} toast={toast} />
          {/* DÉCISION 43 — le mois offert le DIT. Une barre qui ouvre un mois
              sans expliquer pourquoi il est vide et pourquoi rien ne s'y ferme
              serait un écran qui se tait ; le refus se LIT. */}
          {nurLesen &&
            <div className="hint">🔒 {tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.")}</div>}
          <div className="hint">
            {tt("Grundlohn = Netto-Stunden × Stundensatz je Funktion · Zuschläge nach den Regeln (Reiter Konditionen). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn")}
            {" "}{konfig.ausfallBezahltZuschlaege && mk && mk + "-01" < AUSFALL_OHNE_ZUSCHLAEGE_AB ? tt("inkl. Zuschläge.") : tt("ohne Zuschläge.")}{/* D1 : la case ne parle plus que pour un mois payé (avant le 01.10.2026) */}
            {konfig.nurBestaetigt ? " " + tt("Es zählen nur bestätigte Stunden (grün).") : ""}
            {/* n°224 : le Brutto porte aussi les absences payées — l'écran le dit. */}
            {" "}{tt("Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.")}
          </div>
          {/* ============================================================
              03.09.2026 — PROPRIETAIRE TRANCHE (Q4). LE CHIFFRE NE SE VÉRIFIE PAS
              À LA CALCULETTE, ET IL DOIT LE DIRE.

              MESURE (R02, ce matin, modules/lohn/nachweis.js l.313) :
              06:45–15:20 moins 30 min de pause = 485 min nettes, 18,00 €/h.
                heures IMPRIMÉES   R2(485/60) = 8,08 h × 18,00 € = 145,44 €
                euro de la PAIE    485/60 × 18,00 €              = 145,50 €
              Six centimes, et invisibles : les deux surfaces impriment
              « 8,08 » dans la colonne des heures, et le PDF/Excel de CE
              panneau sort les heures en décimal (`exStundenDez`, l.351/357 ;
              `toFixed(2)`, l.385) juste à côté des euros. Qui multiplie ce
              qu'il lit trouve six centimes de moins et croit à une erreur.

              LE CHIFFRE NE BOUGE PAS — c'est le bon, il vient de la vraie
              durée (n°65 : « l'arrondi n'a rien à faire dans la donnée : il
              appartient à l'AFFICHAGE … l'argent se calcule une seule fois,
              sur la vraie durée »). Seule la raison de l'écart devient
              visible, au lieu de laisser croire à une paie fausse.
              ============================================================ */}
          <div className="hint">ℹ {tt("Stunden gerundet angezeigt — der Lohn rechnet mit der exakten Dauer.")}</div>
          {lohnSperren.size > 0 &&
            <div className="hint rot">
              🔒 {tt("Lohn-Freigabe gesperrt (Dokumente fehlen/abgelaufen/nicht kontrolliert):")}{" "}
              {/* ============================================================
                  05.09.2026 · S24 (CONFIRMATION KONF2) — LE BANDEAU ÉCRIVAIT
                  SA PROPRE PHRASE, ET ELLE DISAIT MOINS QUE LA PORTE.

                  DEUX TEXTES POUR UNE SEULE RÈGLE. La porte a reçu hier
                  `lohnSperrGrundText` — le type, l'état, ET LA DATE quand
                  l'exemplaire est périmé (doctrine S35 : « le motif dit le
                  type ET depuis quand »), le code `ungueltig` rendu par
                  `PRUEF_LABEL` en « ungültig ». Ce bandeau-ci, lui, gardait
                  sa formule à la main : `x.typName + " abgelaufen"` SANS
                  DATE, et `" " + x.pruef` — le CODE TECHNIQUE nu, non
                  traduit, pour tout état autre que `ungeprueft`.

                  CE QUE ÇA COÛTAIT À L'ÉCRAN. Le bandeau est la SEULE surface
                  du Lohn-Monat qui parle d'un homme bloqué SANS ligne de paie
                  (une ligne n'existe que pour un Einsatz réel du mois : la
                  confirmation KONF2 du 05.09 n'a trouvé qu'UNE ligne au mois
                  entier). Toute la chaîne du cadenas — le refus, le motif —
                  n'était donc lisible, avec sa date, qu'après un clic sur un
                  bouton qui n'existait pour personne. Le bandeau parlait, mais
                  il ne disait pas DEPUIS QUAND : « Bahnarzt-Untersuchung
                  abgelaufen » ne se distingue pas d'un retard d'un jour.

                  La phrase du refus et la phrase du bandeau sont désormais LA
                  MÊME, produite au même endroit. On ne recopie plus la règle
                  documentaire à l'écran : elle vient de la porte.
                  ============================================================ */}
              {[...lohnSperren.values()].map(({ name, gruende }) =>
                `${name} (${(gruende || []).map(lohnSperrGrundText).join(", ")})`).join(" · ")}
              {" — "}{tt("erst wenn die Verwaltung das Dossier schließt, wird der Lohn freigegeben.")}
            </div>}
          {/* n°236 : la MÊME phrase pour l'autre motif d'attente. Le circuit du
              Bloc 13 finit sur « für Lohn freigegeben » ; tant qu'un cas du mois
              n'y est pas, la ligne le dit au lieu de laisser payer en silence. */}
          {offeneKlaerungen.length > 0 &&
            <div className="hint rot">
              ⚖ {tt("Lohn-Freigabe wartet auf Klärung:")}{" "}
              {offeneKlaerungen.map((f) => `${f.name} (${tt(f.status)})`).join(" · ")}
              {" — "}{tt("erst wenn der Fall für Lohn freigegeben ist, ist dieser Punkt bezahlbar.")}
            </div>}
          {ausgleichMonat && ausgleichMonat.summe.personen > 0 && <div className="hint" data-testid="lohn-ausgleich-vormonat" data-anker="lohn-ausgleich-vormonat" style={{ fontWeight: 700 }}>↺ {ausgleichMonat.alteRegel ? tt("Ausgleich aus dem nach der alten Regel ausgezahlten Monat") : ausgleichMonat.nachtrag ? tt("Nachtrag nach dem Abschluss von") : tt("Ausgleich aus dem wieder geöffneten Monat")} {monthLabel(ausgleichMonat.monat)}: {ausgleichMonat.alteRegel ? tt("bereits ausgezahlt (alte Regel)") : tt("bereits ausgezahlt")} {euro(ausgleichMonat.summe.bereitsAusgezahlt)} · {tt("neu")} {euro(ausgleichMonat.summe.neu)} → {tt("Ausgleich")} {ausgleichMonat.summe.ausgleich > 0 ? "+" : ""}{euro(ausgleichMonat.summe.ausgleich)}{ausgleichMonat.summe.azkBereitsAusgezahltEuro > 0 ? ` (${tt("davon AZK-Aufbau bereits ausgezahlt")} ${String(ausgleichMonat.summe.azkBereitsAusgezahltStunden).replace(".", ",")} h · −${euro(ausgleichMonat.summe.azkBereitsAusgezahltEuro)}, ${tt("Lohnart")} 1012)` : ""}. {ausgleichMonat.summe.vma ? `${tt("VMA")} ${ausgleichMonat.summe.vma > 0 ? "+" : ""}${euro(ausgleichMonat.summe.vma)} (${tt("Lohnart")} 1005). ` : ""}{tt("Jede Zeile trägt ihren Teil (Lohnart 1012 / 1013, auch im DATEV).")}{ausgleichMonat.stand.vorMonatsende ? ` ⚠ ${tt("Der Abschluss-Stand wurde vor dem Monatsende festgehalten — bitte prüfen, ob er der Auszahlung entspricht.")}` : ""}{(res.rows || []).some((A) => +A.ausgleichOffen > 0) ? <span data-testid="lohn-ausgleich-offen"> ⚠ {tt("Ausgleich offen (nicht verrechenbar, Brutto ≥ 0)")}: {(res.rows || []).filter((A) => +A.ausgleichOffen > 0).map((A) => `${A.name} −${euro(A.ausgleichOffen)}`).join(" · ")}</span> : null}</div>}{ausgleichEigen && ausgleichEigen.gesamt && <div className="hint" data-testid="lohn-bereits-ausgezahlt" data-anker="lohn-bereits-ausgezahlt" style={{ fontWeight: 700 }}>💶 {monthLabel(mk)}: {ausgleichEigen.alteRegel ? tt("bereits ausgezahlt (alte Regel)") : tt("bereits ausgezahlt")} {euro(ausgleichEigen.gesamt.bereitsAusgezahlt)} · {tt("neu")} {euro(ausgleichEigen.gesamt.neu)} → {tt("Ausgleich im ersten nicht ausgezahlten Folgemonat")} {ausgleichEigen.summe.ausgleich > 0 ? "+" : ""}{euro(ausgleichEigen.summe.ausgleich)}{ausgleichEigen.summe.vma ? ` · ${tt("VMA")} ${ausgleichEigen.summe.vma > 0 ? "+" : ""}${euro(ausgleichEigen.summe.vma)}` : ""}. {ausgleichEigen.alteRegel ? tt("Dieser Monat ist schon nach der alten Regel ausgezahlt: hier nicht noch einmal auszahlen oder exportieren.") : ""}</div>}{abwZuSichtbar && <div className="hint" role="alert" data-anker="lohn-monat-abschluss-abweichung" style={{ color: "var(--st-gefahr)", fontWeight: 700 }}>
            ⚠ {tt("Der Monat hat sich seit dem Abschluss verändert")}: {tt("Abschluss-Stand")} {euro(abwZu.damals)} → {tt("aktuell")} {euro(abwZu.jetzt)} ({abwZu.differenz > 0 ? "+" : ""}{euro(abwZu.differenz)}). {tt(nurNachtrag(abschlussSatz) ? "Maßgeblich bleibt der Abschluss; der Folgemonat gleicht den Unterschied aus." : "Maßgeblich bleibt der Abschluss; Änderungen nur per Nachtrag. Bitte erklären oder Monat neu abschließen.")}
          </div>}
          {!res.rows.length && <div className="hint lohn-leer">{tt(leerSatz("Keine Einsätze in diesem Monat."))}</div>}{!!res.rows.length && <SammelFreigabeKnopf vorher={async () => !abzugGesperrt() && planTor("Lohn-Freigabe für alle")} monat={mk} zeilen={gezeigteZeilen} sd={sd} lohnRes={res} freigaben={freigaben} darf={darfFreigeben} drole={drole} schreibRechte={schreibRechte} maIdVon={maIdVon} toast={toast}
            gesperrt={(A) => !!sperrGruende(A.name, A) || offeneFaelleFuerPerson(offeneKlaerungen, mk, A.name, A.maId || lohnZeileFreigabeId(sd, A.name, A)).length > 0 || +A.ohneSatz > 0} monatZu={!!(abschlussSatz && abschlussSatz.status === "geschlossen")} zu={abzugSperre && abzugSperre.art === "fehler" ? tt(abzugSperre.text) : ""} frisch={monatFrisch} geaendert={(ids) => betragAnders(resA.rows.filter((A) => ids.includes(zeileId(A))))} />}{!!res.rows.length && <SammelRuecknahmeKnopf monat={mk} zeilen={gezeigteZeilen} freigaben={freigaben} darf={darfFreigeben} drole={drole} schreibRechte={schreibRechte} maIdVon={maIdVon} toast={toast} monatZu={!!(abschlussSatz && abschlussSatz.status === "geschlossen")} />}{/* AUD-D16-G5-009 (04.11.2026) : le compte dit les prüfbaren — une Klärung ouverte du mois bloque tout le mois (sammelfreigabe.js#klaerungFuer) */}
          {!!res.rows.length && (
            /* 05.09.2026 — PREMIUM §9.2 : sous 620 px le mois devient des CARTES
               nommées (`tbl-karten` + `data-lbl` sur chaque cellule). Rien n'est
               renommé : `.tbl`, `.tbl-wrap`, `tr.lm-row`, `tr.st-sum` restent en
               place — les sondes lisent le même DOM, et le téléphone lit enfin
               les montants entiers au lieu de les faire défiler colonne à colonne. */
            <div className="tbl-wrap ts-karten" ref={personenRef}>
              <table className={"tbl" + karten(gezeigteZeilen.length) + " lohn-tbl"}>
                <thead><tr>
                  <th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th>
                  <th className="r">{tt("Netto h")}</th><th className="r">{tt("Grundlohn")}</th>
                  <th className="r">{tt("Zuschläge")}</th><th className="r">{tt("Brutto €")}</th>
                  {/* n°113 — Proprietaire, 11.08 : « le montant SANS Abzüge, après
                      le montant AVEC Abzüge », et « ça doit être dans Lohn ».
                      Le Verlauf l'avait ; ce tableau-ci, celui de tout le
                      mois, s'arrêtait au Brutto. */}
                  <th className="r">{tt("Abzüge")}</th><th className="r">{tt("Auszahlung €")}</th><th />
                </tr></thead>
                <tbody>
                  {gezeigteZeilen.map((A) => (
                    <FragmentRow satzWeg={satzWeg} key={lohnZeileAnzeigeKey(sd, A)} A={A} offen={!!open[lohnZeileAnzeigeKey(sd, A)]} kats={katsJeMa.get(lohnZeileSchluessel(sd, A))}
                      sd={sd} konstatOffen={konstatDerZeile(konstatJeName, sd, A)} onKonstat={onZiel ? () => onZiel({ view: "durchfuehrung", weekTag: (konstatListe.find((e) => gleicherName(e.name, A.name)) || {}).weekTag }) : null}
                      austritt={lohnZeileAustritt(sd, A)}
                      frei={istFreigegeben(freigaben, mk, maIdVon(A.name, A), A)} schlange={freigabeInSchlange(freigabeSchluessel(mk, maIdVon(A.name, A)))} schonVon={schonFreigegebenVon(freigabeSchluessel(mk, maIdVon(A.name, A)))}
                      dokSperre={sperrGruende(A.name, A)}
                      darfFreigeben={darfFreigeben}
                      onFreigeben={() => freigeben(A.name, A.auszahlung, A)} wartet={!!freigabeWartet[wartKey(A.name, A)]}
                      onFreigabeZurueck={() => freigabeZurueck(A.name, A)} lesung={abzugSperre && abzugSperre.art === "fehler" ? tt(abzugSperre.text) : ""} vorab={lohnZeileVorab(sd, A, { monat: mk, monatZu: !!(abschlussSatz && abschlussSatz.status === "geschlossen"), faelle: klaerQ.data || [], ohneSatz: A.ohneSatz })} vorabZurueck={ruecknahmeVorabSperre({ monat: mk, monatZu: !!(abschlussSatz && abschlussSatz.status === "geschlossen") })}
                      onToggle={() => setOpen({ ...open, [lohnZeileAnzeigeKey(sd, A)]: !open[lohnZeileAnzeigeKey(sd, A)] })} />
                  ))}
                  {/* ============================================================
                      16.10.2026 · BUGS-947 (S162-8, S166-1 et S163-2) — LE PIED
                      DU TABLEAU DIT LE TOTAL DES LIGNES QU'IL PORTE.

                      Deux défauts, un seul endroit.

                      (a) S162-8 / S166-1 — le corps du tableau est filtré par
                      `sucheTrifft` depuis le Bloc 11, et cette ligne-ci lisait
                      `res.summe` / `resA.summe` : les totaux de TOUT LE MONDE.
                      Une recherche sur « Müll » montrait deux hommes et un pied
                      de 7 300,30 € pour soixante-six. Un tableau d'argent dont
                      la colonne ne s'additionne pas à son pied, on ne sait plus
                      lequel des deux chiffres croire — et l'un des deux est
                      faux.

                      La somme est refaite par `freigabeSumme`, qui EXISTE pour
                      cela depuis la décision 27 : « refaite sur les seules
                      lignes retenues, avec l'arithmétique de
                      `berechneLohnMonat` + `mitAbzuegen` ». On ne fabrique
                      aucune seconde autorité à la main, et surtout aucun second
                      arrondi — c'est exactement la panne que S167-3 vient de
                      corriger dans le moteur.

                      ET LE PIED DIT LEQUEL IL EST : sous recherche, l'étiquette
                      devient « Summe (Auswahl) ». `tt` traduit le titre et
                      garde la parenthèse (i18n.js : « TITEL (3) »), donc pas une
                      phrase allemande de plus à traduire.

                      (b) S163-2 — l'écran montrait `summe.brutto` pendant que le
                      PDF et l'Excel montrent `bruttoGerundet` (`brutto(A)`,
                      plus haut, et le KPI « Brutto-Summe »). Avec l'arrondi
                      réglé sur autre chose que « none », l'écran et le document
                      imprimé du MÊME mois affichaient deux totaux à quelques
                      centimes l'un de l'autre. Même repli que les portes
                      d'export : le gerundet s'il existe, le brut sinon.
                      ============================================================ */}
                  <tr className="st-sum">
                    <td><b>{suche ? `${tt("Summe")} (${tt("Auswahl")})` : tt("Summe")}</b>{+summeGezeigt.mindest > 0 && <span className="wchip" data-testid="lohn-aufstockung-summe" style={{ marginLeft: 6 }}>{tt("Aufstockung 8 h")} {eur(summeGezeigt.mindest)}</span>}</td>
                    <td className="r tnum" data-lbl={tt("Einsätze")}><b>{summeGezeigt.count}</b></td>
                    <td className="r tnum" data-lbl={tt("Netto h")}><b>{fmtH(summeGezeigt.netMin)}</b></td>
                    <td className="r tnum" data-lbl={tt("Grundlohn")}><b>{summeBlind ? tt(satzWort()) : eur(summeGezeigt.grund)}</b></td>
                    <td className="r tnum" data-lbl={tt("Zuschläge")}><b>{summeGezeigt.zuschlagSum ? eur(summeGezeigt.zuschlagSum) : "–"}</b></td>
                    <td className="r tnum" data-lbl={tt("Brutto €")}><b>{summeBlind ? tt(satzWort()) : eur(summeGezeigt.bruttoGerundet != null ? summeGezeigt.bruttoGerundet : summeGezeigt.brutto)}</b></td>
                    <td className="r tnum" data-lbl={tt("Abzüge")}><b>{summeGezeigt.abzuege ? abzugWort(summeGezeigt.abzuege) : "–"}</b></td>
                    <td className={"r tnum" + (summeGezeigt.auszahlung < 0 ? " red" : "")} data-lbl={tt("Auszahlung €")}>
                      <b>{summeBlind ? tt(satzWort()) : minus(eur(summeGezeigt.auszahlung))}</b></td><td />
                  </tr>{bruttoHinweisAn() && <tr><td colSpan={20} className="hint" data-testid="lohn-brutto-hinweis">{tt(LOHN_BRUTTO_HINWEIS)}</td></tr>}{/* P24 (K18.25) : ligne fixe sous la somme, AUS = rien */}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      {/* P8 : fermer le mois — et garder la photo de ce qu'on a arrêté.
          n°240 : `resA`, pas `res`. La photo doit figer ce que les hommes
          TOUCHENT, pas seulement ce que les Schichten produisent ; `res` nu
          n'a ni `abzuege` ni `auszahlung`, et la clôture était le seul lecteur
          de cet écran à ne pas les voir.
          03.09 : cette ligne lisait `data.stammdaten` — et `data` n'existe
          PAS ici. C'est un prop de LohnBereich (l.1184), pas de MonatTab, qui
          reçoit la même chose sous le nom `sd` (l.1185, `const sd =
          data.stammdaten`). Un identifiant libre ne rend pas `undefined` en
          JS : il JETTE, et le rendu de tout l'écran Lohn tombait avec lui. Le
          `&&` de gauche ne protégeait rien — il faut que le nom existe pour
          qu'on puisse le tester. */}
      {/* DÉCISION 43 — un mois du FUTUR encore vide ne se photographie pas : il
          n'y a rien à figer, et une clôture posée d'avance rendrait ensuite
          chaque Einsatz de ce mois-là refusé par `monatsWache`. La phrase
          remplace le bloc : le refus se LIT, il ne se devine pas. */}
      <LohnUngeklaertSignal sd={sd} monat={mk} antraege={antraegeQ.data} einsaetze={einsaetze} res={resA} konfig={konfig} statusMap={statusMap} />{/* M3.w11d · lohn:gruppe_maid_1122 : AN seulement, ce qui n'est à personne ; AUS : rien */}<AbwesenheitHinweise antraege={antraegeQ.data} sd={sd} monat={mk} drole={drole} toast={toast} urlaubKonto={(vwQ.data && vwQ.data.urlaubKonto) || null} />{/* QCM B5 · 12.11 : le compte Urlaub de la Verwaltung (vwQ, l.439, même clé que useVerwaltung — aucune requête de plus) */}<AusfallVma rows={resA.rows} monat={mk} monatZu={!!(abschlussSatz && abschlussSatz.status === "geschlossen")} onZiel={onZiel} /><AzkMonatsentscheid monat={mk} sd={sd} einsaetze={einsaetze} kategorienJeMaFuer={kategorienJeMaFuer} ist={ist} befund={befund} darf={darfFreigeben} monatZu={!!(abschlussSatz && abschlussSatz.status === "geschlossen")} toast={toast} />{/* 05.11.2026 · AZK-Monatsentscheid des Lohnmanagers (Recht « lohn ») */}{nurLesen
        ? <div className="hint">🔒 {tt("Noch keine Einsätze in diesem Monat — Vorschau, schreibgeschützt.")}</div>
        : <MonatsAbschluss monat={mk} monatLabel={monthLabel(mk)} pruefung={pruefung} standFrisch={standFrisch} frageLive={<><BetragLive frisch={monatFrisch} satz={() => betragAnders(resA.rows)} />{folgenVorGesteAn() && <FolgenLohnTor geste="abschluss" daten={{ monat: mk, alle: resA.rows.length, ohne: nichtFrei() }} />}</>}
          lohnRes={resA} abzugSperre={abzugSperre} planTor={planTor} planHinweis={planFrueher ? planFrueherText(kwFrueher) : ""} drole={drole} toast={toast} goto={goto} lohnkostenRechnen={lohnkostenRechnen} ausgleichEigen={ausgleichEigen} bezahltAlt={ausgleichFuer.bezahltAlt}
          schreibRechte={(sd && sd.schreibrechte) || null} />}
    </div>
  );
}

function FragmentRow({ A, offen, onToggle, kats, sd = null, austritt = null, frei = false, darfFreigeben = false,
  dokSperre = null, onFreigeben = null, onFreigabeZurueck = null, konstatOffen = 0, onKonstat = null, wartet = false, vorab: vorabRoh = "", vorabZurueck = "", lesung = "", satzWeg = false, schlange = "", schonVon = "" }) { const blind = satzWeg && A.ohneSatz > 0, vorabZeile = blind && vorabRoh ? tt(SATZ_UNGELESEN) : vorabRoh; const vorab = lesung || vorabZeile; const geld = (v, zahl) => (blind ? tt(satzWort()) : +A.ohneSatz > 0 && !(+zahl) && !(+A.grund) ? tt("kein Satz") : v);   // 24.12 : une lecture tombée ferme la ligne avant ses propres raisons ; Z4 : Personal oder Sätze nicht gelesen → kein « ohne Satz », kein 0,00 €
  return (
    <>
      <tr className="lm-row" data-anker="lohn.monat-zeile" data-id={lohnZeileFreigabeId(sd, A.name, A)} style={{ cursor: "pointer" }} onClick={onToggle} {...klickZeile(onToggle)}>
        <td className="b">{A.name}{konstatZaehlerText(konstatOffen) && <button type="button" className="wchip amber linkbtn" data-testid="lohn-monat-konstat-offen" style={{ marginLeft: 6 }} title={tt("Zur Durchführung")} onClick={(e) => { e.stopPropagation(); if (onKonstat) onKonstat(); }}>{konstatZaehlerText(konstatOffen)}</button>}
          {/* 04.09.2026, S34 — le marqueur est DISCRET, pas une alarme : la
              ligne se lit, s'exporte et se paie une dernière fois. Ce qu'il
              change, c'est qu'on ne rehausse plus le taux d'un homme parti. */}
          {austritt && <span className="wchip" style={{ marginLeft: 6 }}
            title={tt("Der Vertrag ist beendet: die Zeile wird gelesen, exportiert und ein letztes Mal bezahlt — der Stundensatz wird nicht mehr geändert.")}>
            {tt("ausgeschieden")} {berlinDatum(austritt)}</span>}
          {A.ohneSatz > 0 && <span className="wchip amber" style={{ marginLeft: 8, color: AMBER_LESBAR }}>{blind ? `${tt("Satz")} ${tt(satzWort())}` : <>{A.ohneSatz}{tt("×")} {tt("ohne Satz")}</>}</span>}
          {A.ausfallMin > 0 && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>{tt("Ausfall bez.")} {fmtH(A.ausfallMin)}</span>}
          {/* n°63 : les statuts remontent dans le Lohn — jours du mois. */}
          {kats && kats.Krank > 0 && <span className="wchip red" style={{ marginLeft: 6 }}>🤒 {kats.Krank} {tt("Krank")}</span>}
          {kats && kats.Urlaub > 0 && <span className="wchip blue" style={{ marginLeft: 6 }}>🏖 {kats.Urlaub} {tt("Urlaub")}</span>}
          {motiveIn([A]).map((m) => <span key={m.id} className="wchip" data-testid={`lohn-motiv-${m.id}`} style={{ marginLeft: 6 }} title={tt("Zahlt die Firma nicht, das Steuerbüro rechnet es ab")}>{tt(m.name)} {fmtH(motivStunden(A, m.id) * 60)}</span>)}{kats && kats.UP > 0 && <span className="wchip" style={{ marginLeft: 6 }}>🎓 {kats.UP} {tt("UP")}</span>}
          {/* n°223 : le férié chômé est enfin une journée — il se montre ici. */}
          {kats && kats.Feiertag > 0 && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>🎌 {kats.Feiertag} {tt("Feiertag")}</span>}
          {/* n°224 : l'argent des catégories payées, nommé à côté des jours —
              c'est lui qui explique l'écart entre Grundlohn et Brutto. */}
          {(A.ausgleich || A.ausgleichAzkEuro) ? <span className="wchip" data-testid="lohn-ausgleich-chip" style={{ marginLeft: 6 }} title={`${tt("Ausgleich")} ${A.ausgleichMonat || ""}: ${tt("bereits ausgezahlt")} ${eur(A.ausgleichBereitsAusgezahlt || 0)} · ${tt("neu")} ${eur(A.ausgleichNeu || 0)}${A.ausgleichAzkEuro ? ` · ${tt("AZK-Aufbau bereits ausgezahlt")} ${A.ausgleichAzkStunden} h −${eur(A.ausgleichAzkEuro)} (1012)` : ""}${A.ausgleichOffen ? ` · ${tt("offen (nicht verrechnet, Brutto nie < 0)")} −${eur(A.ausgleichOffen)}` : ""}`}>{tt("Ausgleich Vormonat")} {A.ausgleich > 0 ? "+" : ""}{eur(A.ausgleich || 0)}{A.ausgleichOffen ? ` · ${tt("offen")} −${eur(A.ausgleichOffen)}` : ""}</span> : null}{+A.azkAufbauEuro > 0 && <span className="wchip" data-testid="lohn-azk-einbehalten-chip" style={{ marginLeft: 6 }} title={tt("AZK-Aufbau: im Monat einbehalten, auf dem AZK-Konto (Lohnart 1009)")}>{tt("AZK einbehalten")} −{eur(A.azkAufbauEuro)}</span>}{+A.azkVormonatEuro > 0 && <span className="wchip" data-testid="lohn-azk-vormonat-chip" style={{ marginLeft: 6 }} title={tt("AZK-Aufbau des Vormonats, jetzt ausgezahlt (Lohnart 1008)")}>{tt("AZK Vormonat")} {eur(A.azkVormonatEuro)}</span>}{+A.azkAbbauEuro > 0 && <span className="wchip" data-testid="lohn-azk-abbau-chip" style={{ marginLeft: 6 }} title={tt("AZK-Abbau aus dem Saldo bezahlt (Lohnart 1007)")}>{tt("AZK Abbau")} {eur(A.azkAbbauEuro)}</span>}{A.katBetrag > 0 && <span className="wchip" style={{ marginLeft: 6 }}>{tt("Abw. bez.")} {eur(A.katBetrag)}</span>}{+A.mindest > 0 && <span className="wchip" data-testid="lohn-aufstockung-chip" style={{ marginLeft: 6 }} title={tt("Mindestvergütung 8 h (Aufstockung)")}>{tt("Aufstockung 8 h")} {eur(A.mindest)}</span>}{Object.values(A.katJe || {}).some((k) => k && k.bezahlt === false && +k.stunden > 0) && sd && !String((((schalterAn(FIX_GROS1) && A.maId && (sd.mitarbeiter || []).find((m) => m && m.id === A.maId)) || maByName(sd, A.name) || {}).vertrag) || "").trim()
            && <span className="wchip amber" data-testid="lohn-vertrag-fehlt-chip" style={{ marginLeft: 6, color: AMBER_LESBAR }} title={tt("Ohne Vertragsart werden Krank/UP nicht bezahlt — Vertragsart in den Stundenlöhnen hinterlegen.")}>
              ⚠ {Object.values(A.katJe || {}).filter((k) => k && !k.motiv && k.bezahlt === false && +k.stunden > 0).map((k) => tt(k.kuerzel || "")).join(", ")} {tt("unbezahlt (kein Vertrag)")}</span>}{/* AUD-D16-G5-015 (04.11.2026) : le 0,00 € d'un Krank sans contrat se DIT ; aucun montant ne change */}{/* 04.11.2026 · AUD-D16-G5-003 : Grundlohn + Zuschläge + Abw. bez. + Aufstockung = Brutto — la part du plancher se voit à l'écran comme au PDF/Excel/DATEV (aufstockungSpalte.js) */}{A.azkAuszahlung > 0 && <span className="wchip" data-testid="lohn-azk-bezahlt-chip" style={{ marginLeft: 6 }}>{tt("AZK bez.")} {eur(A.azkAuszahlung)}</span>}{/* B-13 (K1E-17) */}
        </td>
        <td className="r tnum" data-lbl={tt("Einsätze")}>{A.count}</td>
        <td className="r tnum" data-lbl={tt("Netto h")}>{fmtH(A.netMin)}</td>
        <td className="r tnum" data-lbl={tt("Grundlohn")}>{geld(eur(A.grund), A.grund)}</td>
        <td className="r tnum" data-lbl={tt("Zuschläge")}>{A.zuschlagSum ? eur(A.zuschlagSum) : blind ? tt(satzWort()) : "–"}</td>
        <td className="r tnum b" data-lbl={tt("Brutto €")}>{geld(eur(A.brutto), A.brutto)}</td>
        {/* n°113 : ce qui a été coupé sur CE mois, et ce qu'il reste à virer.
            Un versement négatif veut dire qu'on a retenu plus que le mois ne
            produit — il se montre en rouge au lieu d'être arrondi à zéro. */}
        <td className="r tnum" data-lbl={tt("Abzüge")}>{A.abzuege ? abzugWort(A.abzuege) : "–"}
          {/* 05.09.2026 · S52 — DEUX RETENUES SE LISENT COMME DEUX RETENUES.
              « −12,57 € et −15,80 €, jamais −28,37 € en une » : le total reste
              en tête (c'est lui qui descend l'Auszahlung), et chaque décision
              se nomme dessous avec le motif signé à sa porte. Une seule coupe
              n'affiche rien de plus — on n'ajoute pas de bruit sous un chiffre
              qui se suffit. */}
          {Array.isArray(A.abzugPositionen) && (A.abzugPositionen.length > 1 || A.pfaendung > 0)
            && <div className="hint" style={{ fontWeight: 400, marginTop: 2 }}>
              {A.abzugPositionen.map((p, i) => (
                <div key={i} title={p.bezeichnung || ""}>
                  {abzugWort(p.betrag)} · {p.bezeichnung || tt("Abzug")}
                </div>))}
            </div>}{(A.pfaendungen || []).map((p) => (!p.neutral && (p.fehlt || p.betrag < p.vorgesehen) ? <div key={p.id} className="hint" data-testid="lohn-pfaendung-hinweis" style={{ fontWeight: 400, marginTop: 2 }}>{p.fehlt ? tt("Pfändung: Betrag für diesen Monat fehlt") : `${tt("Pfändung")}: ${eur(p.betrag)} ${tt("von")} ${eur(p.vorgesehen)}`}</div> : null))}
        </td>
        <td className={"r tnum b" + (A.auszahlung < 0 ? " red" : "")} data-lbl={tt("Auszahlung €")}
          title={A.auszahlung < 0 ? tt("Die Abzüge übersteigen den Lohn dieses Monats") : ""}>
          {geld(minus(eur(A.auszahlung)), A.auszahlung)}{(+A.vma > 0 || A.ausgleichVma) && <div className="hint" data-testid="lohn-vma-zeile" style={{ fontWeight: 400 }} title={tt("Verpflegungsmehraufwand — steuerfrei, nicht im Brutto, wird mit ausgezahlt")}>{tt("davon")} {tt("VMA")} {eur(A.vma)} ({A.vmaTage || !A.ausgleichVma ? `${A.vmaTage} ${tt(A.vmaTage === 1 ? "Tag" : "Tage")}` : tt("Vormonat")}){A.ausgleichVma && A.vmaTage ? <span style={{ display: "block" }}>{tt("Vormonat")} {A.ausgleichVma > 0 ? "+" : ""}{eur(A.ausgleichVma)}</span> : null}</div>}</td>{/* audit 10.11 Lohn m4 : Auszahlung = Brutto + VMA − Abzüge (logic.js) — le VMA se nomme sous l'Auszahlung, sinon elle dépassait le Brutto sans raison visible */}
        {/* 04.09.2026 — LA FREIGABE DE CET HOMME, SUR CE MOIS (S24/S40).
            Le clic ne doit pas replier la ligne : `stopPropagation` — la
            rangée entière est un bouton d'ouverture. */}
        <td className="r no-print lohn-zeile-akt" onClick={(e) => e.stopPropagation()}>
          {frei && !schlange && <span className="wchip green" title={tt("Der Lohn ist freigegeben")}>🔒 {schonVon ? `${tt("schon freigegeben von")} ${schonVon}` : tt("freigegeben")}</span>}{frei && schlange && <span className="wchip amber" style={{ color: AMBER_LESBAR }} data-testid="lohn-freigabe-schlange" title={schlange === "abgelehnt" ? freigabeAbgelehntSatz(tt) : tt(schlange === "konflikt" ? FREIGABE_KONFLIKT_TEXT : FREIGABE_IN_SCHLANGE_TEXT)}>{schlange === "abgelehnt" ? "⚠ " + tt("nicht angenommen") : schlange === "konflikt" ? "⚠ " + tt("Entscheidung nötig") : "⏳ " + tt("wird gesendet")}</span>}
          {/* 05.09.2026 · S24 — LE CADENAS SE LIT SUR LA LIGNE DE L'HOMME.
              Le bandeau du haut nommait déjà les bloqués ; sur un mois à
              soixante-six lignes, il faut alors relire une liste pour savoir
              si CETTE ligne est payable. Le motif voyage dans le `title` —
              le type et sa date, la même phrase que le refus de la porte. */}
          {!frei && dokSperre && dokSperre.length > 0 &&
            <span className="wchip red" style={{ marginRight: 6 }}
              title={lohnDokumentSperrText(A.name, dokSperre)}>
              🔒 {dokSperre[0].typName || tt("Dokument")}
              {dokSperre.length > 1 ? ` +${dokSperre.length - 1}` : ""}</span>}
          {/* n°472 (12.10.2026, constat VT2609 n°66) — LE BOUTON SE TAIT QUAND
              LE CADENAS PARLE. Le jeton 🔒 juste au-dessus et ce bouton lisent
              la MÊME autorité (`sperrGruende`, descendue en `dokSperre`), et
              elle est aussi celle du pré-contrôle du clic : un bouton rendu
              actif à côté du cadenas ne pouvait donc que se cogner au refus.
              Il reste visible, et il dit pourquoi il ne part pas, avec la
              phrase de la porte, mot pour mot (n°54). 12.11 (M1.ba-03b) : les
              autres verrous de la porte (mois clos, Klärung, ohneSatz) se lisent
              aussi ici, avant le clic (freigabeVorab.js). */}
          {darfFreigeben && !frei && (() => {
            const gesperrt = !!(dokSperre && dokSperre.length > 0) || !!vorab;   // M1.ba-03b : mois clos, Klärung, ohne Satz — la phrase de la porte, avant le clic
            return (
              <button className="btn-prim sm no-print lohn-zeile-freigeben" data-anker="lohn-freigeben"
                onClick={onFreigeben} data-id={lohnZeileFreigabeId(sd, A.name, A)}
                disabled={gesperrt || wartet} aria-disabled={gesperrt || wartet || undefined}
                title={dokSperre && dokSperre.length > 0 ? lohnDokumentSperrText(A.name, dokSperre) : (vorab || "")}>
                {freigabeKnopfText(wartet, tt)}</button>);
          })()}
          {/* 14.10.2026, ANC3 — `chefin-lohn-freigabe-zurueck` (1 cit., V3) nomme
              CE geste, qui porte déjà `lohn-freigabe-zurueck` — une ancre que le
              banc n°467 exige ici, une seule fois, et que l'on ne renomme donc
              pas. Le second nom va en `data-testid`, que `code-anker.mjs` relève
              aussi comme ancre du code. */}
          {darfFreigeben && frei &&
            <button className="btn-ghost sm no-print" data-anker="lohn-freigabe-zurueck" data-testid="chefin-lohn-freigabe-zurueck" data-id={lohnZeileFreigabeId(sd, A.name, A)} onClick={onFreigabeZurueck} disabled={!!vorabZurueck} title={vorabZurueck || undefined}>
              ↩ {tt("Freigabe zurücknehmen")}</button>}
          {" "}{offen ? "▴" : "▾"}
        </td>
      </tr>
      {offen && darfFreigeben && <SatzFehltHier A={A} fehlt={!satzWeg && +A.ohneSatz > 0} />}{offen && A.rows.map((r, i) => (
        <tr key={i} className="lm-det">
          {/* 05.09.2026 — l'indentation de 22 px devient `.lm-det-t` : sur
              l'échelle (24 px) au poste, remise à plat au téléphone où la
              ligne détaillée est déjà une carte à part entière. */}
          <td className="fns lm-det-t" data-lbl={tt("Datum · Baustelle")}>
            {tt(DAYS_S[r.tag])} {dateLabel(r.date)} · {r.baustelle}
            {r.wirk && r.wirk.label ? ` · ${tt(r.wirk.label)}` : ""}
          </td>
          <td className="r fns" data-lbl={tt("Funktion")}>{r.funktion || "—"}</td>
          {/* n°275 : la plage et la durée viennent du MÊME endroit — sinon la
              cellule affiche « 07:00-15:00 · 4:00 », deux faits qui se nient. */}
          <td className="r fns tnum" data-lbl={tt("Uhrzeit · Netto")}>{lohnZeitraum(r, r.L) || "—"} · {fmtH(r.L.netMin)}</td>
          {/* 05.09.2026 · S08 — LE MONTANT DIT ENFIN D'OU VIENT SON TAUX.
              Signature d'echec du scenario : « la provenance geerbt/eigen
              absente » — et, juste apres, « le Funktionszusatz de Marek
              apparait chez Ali ». La cellule n'affichait que des euros : un
              16,50 compose (15,00 herite du Grundlohn + 1,50 pose sur CET
              homme pour le code 325) ressemblait trait pour trait a un 16,50
              saisi en dur, et rien a l'ecran ne permettait de verifier que le
              +1,50 n'avait pas ete pose sur la CATEGORIE. `satzHerkunft`
              (lib/lohn.js) relit la meme composition que `rateFor` — une
              seule autorite pour le nombre et pour sa provenance. */}
          <td className="r fns tnum" data-lbl={tt("Grundlohn")}>{satzWeg && !r.L.rate ? tt(satzWort()) : <>{r.L.rate ? eur(r.L.grund) : tt("kein Satz")}</>}
            {(() => {
              const h = satzHerkunft(sd || {}, A.maId, r.funktion, r.date);   // Inhaber 30.10.2026 : der Satz DES TAGES (Stundenlöhne, gültig ab), wie der Betrag daneben — nicht die alte Matrix
              if (h.art === "kein_satz") return null;
              return (<div className="fns" style={{ opacity: .75 }}>
                {eur(h.satz)}{tt("/h")}
                {h.art === "fest"
                  ? <> · {tt("fest")}</>
                  : <> · {eur(h.grund)} {tt("geerbt")}
                    {h.zusatz ? <> {h.zusatz < 0 ? "−" : "+"} {eur(Math.abs(h.zusatz))}{" "}
                      {tt(h.zusatzQuelle === "eigen" ? "eigen" : "Ausgangswert")}</> : null}</>}
              </div>);
            })()}</td>
          <td className="r fns" data-lbl={tt("Zuschläge")}>{(r.L.zuschlaege.list || []).map((z) => `${z.name.split(" ")[0]} ${eur(z.eur)}`).join(" · ") || "–"}</td>
          {/* n°113 : une retenue porte un MOIS de paie, pas une vacation. Elle
              reste donc à la ligne du Mitarbeiter et ne s'éclate pas ici — deux
              cases vides valent mieux qu'un montant réparti au hasard. */}
          {/* n°230 : le total d'une ligne EST la somme de ce que la ligne
              affiche — Grundlohn et Zuschläge déjà arrondis au centime. */}
          <td className="r fns tnum" data-lbl={tt("Gesamt")}>{!r.L.rate && !(+einsatzAnzeigeTotal(r.L)) ? "–" : eur(einsatzAnzeigeTotal(r.L))}</td><td /><td /><td />
        </tr>
      ))}
      {/* n°282 : la ligne « Überzeit (Monat) » du n°229 est retirée avec le
          régime qui la produisait (Wortlaut 154). Plus aucun excédent n'entre
          dans la colonne Zuschläge du parent : il part au compte AZK, où le
          Stundenzettel le montre en Aufbau et le mois suivant le reprend. */}
    </>
  );
}

// ============================================================
//  2) MITARBEITER-VERLAUF (base d'export §24)
// ============================================================
const verlaufCsvFilet = { an: false };   // gros-1 n°5 : la marque du rappel intérieur (synchrone)
function VerlaufTab({ einsaetze, sd, konfig, ist, statusMap, toast, suche, befund = null, sonderfaelle = undefined, drole = null, alleWochen = null }) {
  // Bloc 11 : la recherche globale filtre le sélecteur du Verlauf. Le nom
  // EFFECTIF est dérivé au rendu (pas de setState dans un effet) : si la
  // recherche exclut le nom choisi, le premier de la liste filtrée prend.
  const verlaufOptionen = lohnVerlaufOptionen(sd, sd.mitarbeiter.filter((m) => m && sucheTrifft(suche, m.name))); const namen = verlaufOptionen.map((o) => o.wert);   // M3.w11 : AUS, la valeur EST le nom ; AN, « #id » pour un homonyme
  const namenKey = namen.join("|");
  const [gewaehlt, setName] = useState(namen[0] || "");
  const verlaufWahl = useMemo(() => verlaufOptionen.find((o) => o.wert === (namen.includes(gewaehlt) ? gewaehlt : (namen[0] || ""))) || null,
    [namenKey, gewaehlt]); const name = useMemo(() => (verlaufWahl ? verlaufWahl.name : ""), [verlaufWahl]); const verlaufWert = verlaufWahl ? verlaufWahl.wert : ""; const verlaufSicht = useMemo(() => lohnVerlaufSicht({ sd, einsaetze, wahl: verlaufWahl }), [sd, einsaetze, verlaufWahl]);   /* M3.w11b : AUS = sd, einsaetze, maByName */ // eslint-disable-line react-hooks/exhaustive-deps
  // 24.12.2026 (ABNAHME-2) : ohne Satz ist 0,00 € keine Zahl. Nicht gelesen : das Wort steht da. Liest dieses Profil keine Sätze : ein Strich, und der Satz oben (LohnBetragHinweis) sagt warum.
  const satzFehler = useLeseFehler(SATZ_QUELLEN), satzZu = !!drole && !saetzeLesbar(drole), satzWeg = satzZu || !!satzFehler || satzUngelesen(sd), geldWort = satzZu ? "–" : tt(NICHT_GELESEN);
  const [periode, setPeriode] = useState("monat");
  const [anker, setAnker] = useState(() => new Date());

  // 11.08 — LES ABZÜGE DE CETTE PERSONNE, PÉRIODE PAR PÉRIODE.
  //
  // Proprietaire : « ça doit être dans Lohn », et « qu'on voie le montant SANS
  // Abzüge, après le montant AVEC Abzüge ». Les deux sources sont celles qui
  // les DÉTIENNENT — les Vorschüsse coupés (module Anträge) et les coupures
  // carburant confirmées (module Kraftstoff) — et non un compteur recopié
  // ici : deux calculs pour un même chiffre finissent toujours par diverger.
  //
  // Chaque coupe porte son mois de paie (`monat` / `abzugMonat`). On ne la
  // rattache donc qu'aux périodes qui contiennent ce mois : sur un Verlauf
  // par jour ou par semaine, une retenue mensuelle n'a pas de place — elle
  // s'affichera au mois et à l'année, jamais éclatée au hasard.
  const vq = useQuery({ queryKey: ["sonstige_antraege", "verlauf"],
    queryFn: () => sonstigeAntraegeRepository.uebersicht() });
  const kfz = useLohnabzuege({ monat: null, bearbeiter: null }); const fpAbzQ = useQuery({ queryKey: ["lohn", "fuhrpark_abzug", "bestaetigt"], queryFn: () => fuhrparkAbzugRepository.bestaetigte(), enabled: bussgeldAbzugAn() }), pfQ = useQuery({ queryKey: PFAENDUNG_QK, queryFn: () => pfaendungRepository.stand(), enabled: pfaendungAn() });   // 23.12 : la troisième retenue (Fuhrpark), même requête que le Lohn-Monat
  // « La retenue d'un mois sans travail n'a pas de ligne où se poser »
  // (03.09.2026, agents lohnkern). La carte des mois coupés SORT de la porte :
  // le Verlauf a besoin des deux moitiés — le montant, que la porte seule sait
  // dire, et l'ENDROIT (`abzugMonate`), sans lequel un mois qui ne porte QUE
  // de la retenue n'avait aucune ligne où se poser. Mesuré sur un homme absent
  // tout septembre pendant qu'une tranche de Vorschuss se coupait : 0,00 €
  // retenu au MOIS contre 300,00 € à l'ANNÉE, le même écran répondant deux
  // fois, différemment.
  const abzugProMonat = useMemo(() => {
    const proMonat = new Map();
    const zu = (monat, betrag) => {
      const m = String(monat || "").slice(0, 7);
      if (!m || !(+betrag)) return;
      proMonat.set(m, (proMonat.get(m) || 0) + (+betrag || 0));
    };
    for (const a of ((vq.data || {}).antraege) || []) {
      // n°321 : le nom de l'Antrag est SAISI, celui du Verlauf vient des
      // Stammdaten. Une avance qu'on ne retrouve pas est une avance qu'on ne
      // retient pas — l'invariant MONEY, dans le sens qui profite au salarié.
      if (!a || a.typ !== "vorschuss" || !lohnVerlaufTrifft(verlaufSicht, a, "name")) continue;
      const liste = Array.isArray(a.abzuege) && a.abzuege.length
        ? a.abzuege
        : (a.status === "abgezogen"
          ? [{ monat: a.abzugMonat, betrag: a.abzugBetrag != null ? a.abzugBetrag : a.betrag }] : []);
      for (const z of liste) zu(z.monat, z.betrag);
    }
    for (const l of (kfz.liste || [])) {
      if (!l || l.status !== "bestaetigt") continue;
      // « La coupe carburant du Verlauf demande le nom BRUT, l'avance demande
      // l'autorité » (02.09.2026, agents). Quinze lignes plus haut, la porte
      // du Vorschuss applique déjà la loi du n°321/n°345 — `gleicherName` —
      // pendant que celle-ci comparait deux chaînes brutes. Décision de
      // Proprietaire du 26.08 (Wortlaut 169) : « Hans Müller » et « hans müller »
      // sont le MÊME homme, PARTOUT. Les deux moitiés d'un seul montant
      // posaient deux questions différentes : la coupe n'entrait jamais dans
      // le Verlauf, et l'écran affichait une Auszahlung trop haute.
      if (!lohnVerlaufTrifft(verlaufSicht, l, "maName")) continue;
      zu(l.monat, l.betrag);
    } for (const l of fpAbzQ.data || []) if (l && l.status === "bestaetigt" && lohnVerlaufTrifft(verlaufSicht, l, "maName")) zu(l.monat, l.betrag);
    return proMonat;
  }, [vq.data, kfz.liste, fpAbzQ.data, verlaufSicht]);

  // n°225 : les catégories du Mitarbeiter — MÊMES sources que le Lohn-Monat
  // (kategorienAusDaten, via kategorienVerlauf qui découvre les mois), Büro
  // exclu (n°143 : paie séparée). Mêmes queryKeys que MonatTab → un seul
  // fetch, un seul cache. Sans elles, cet onglet disait 135,00 € quand le
  // Lohn-Monat du même mois payait 1143,00 €.
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() }); // W2 P12 : la clé canonique de useVerwaltung
  const antraegeQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) });
  const kategorien = useMemo(() => {
    const ma = verlaufSicht.ma;
    if (!ma) return [];
    return kategorienVerlauf({ ma, antraege: antraegeQ.data || [],
      schulungen: (vwQ.data && vwQ.data.schulungen) || [],
      feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze, sd, ist, befund });
  }, [antraegeQ.data, vwQ.data, sd, verlaufSicht, einsaetze, ist, befund]); const azkEinstQ = useQuery({ queryKey: AZK_EINSTELLUNGEN_QK, queryFn: azkEinstellungenLesen }); const azkKetteQ = useQuery({ queryKey: AZK_AUSZAHLUNG_KETTE_QK, queryFn: azkAuszahlungKetteLesen }); const katHaus = useMemo(() => kategorienJeMaBauer({ antraege: antraegeQ.data, verwaltung: vwQ.data, sd, einsaetze, ist, befund }), [antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund]); const { fuer: azkHaus } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer: katHaus, ist, befund }); const ausgleichHaus = useLohnAusgleich({ sd, einsaetze, konfig, ist, statusMap, kategorienJeMaFuer: katHaus, befund, sonderfaelle, azkAuszahlungFuer: azkHaus });   /* LOT K 5 (11.11.2026) : l'Ausgleich d'un mois rouvert, du bâtisseur du Lohn-Monat (mêmes clés de cache) — le Verlauf lit la ligne de l'homme */ const monatsZeile = useMemo(() => lohnMonatZeileRechner({ ma: verlaufSicht.ma, einsaetze, sd, konfig, statusMap, ist, befund, sonderfaelle, antraege: antraegeQ.data || [], verwaltung: vwQ.data || null, azkEinstellungen: azkEinstQ.data || [], merk: (azkKetteQ.data && azkKetteQ.data.merk) || {}, azkKorrekturen: (azkKetteQ.data && azkKetteQ.data.azkKorrekturen) || [], ausgleichFuer: ausgleichHaus }), [sd, verlaufSicht, einsaetze, konfig, statusMap, ist, befund, sonderfaelle, antraegeQ.data, vwQ.data, azkEinstQ.data, azkKetteQ.data, ausgleichHaus]); const geldMonate = useMemo(() => geldMonateVon({ einsaetze: verlaufSicht.einsaetze, kategorien, name, bis: heuteIso().slice(0, 7) }), [verlaufSicht, kategorien, name]);   // paie A4 : le AZK-Geld et le VMA du mois, lus sur la ligne du Lohn-Monat (mêmes clés de cache que useAzkAuszahlung)

  const abzugMitPf = useMemo(() => pfaendungProMonat(pfQ.data, verlaufSicht.ma, abzugProMonat, monatsZeile, heuteIso().slice(0, 7)), [pfQ.data, verlaufSicht, abzugProMonat, monatsZeile]);   // 24.12 : la Pfändung, plafonnée par la ligne du mois
  // `key` est la clé de période : "2026-08" au mois, "2026" à l'année,
  // "2026-08-11" au jour, "2026-W33" à la semaine.
  const abzuegeJeKey = useMemo(() => {
    const proMonat = abzugMitPf;
    return (key) => {
      const k = String(key || "");
      if (/^\d{4}-\d{2}$/.test(k)) return proMonat.get(k) || 0;
      if (/^\d{4}$/.test(k)) {
        let s = 0;
        for (const [m, b] of proMonat) if (m.startsWith(k + "-")) s += b;
        return s;
      }
      return 0; // jour / semaine : une retenue mensuelle ne s'y découpe pas
    };
  }, [abzugMitPf]);

  // Les mois où de l'argent a été coupé à cet homme — l'endroit, jamais le
  // montant : le Verlauf y ouvre une ligne même quand le mois n'a pas une
  // seule Schicht, et redemande la somme à la porte ci-dessus.
  const abzugMonate = useMemo(() => [...abzugMitPf.keys()], [abzugMitPf]);

  const verlauf = useMemo(
    () => maVerlauf({ einsaetze: verlaufSicht.einsaetze, sd: verlaufSicht.sd, konfig, ist, name, periode, statusMap, abzuegeJeKey, kategorien, abzugMonate, befund, sonderfaelle, monatsZeile, geldMonate }),
    [verlaufSicht, konfig, ist, name, periode, statusMap, abzuegeJeKey, kategorien, abzugMonate, befund, sonderfaelle, monatsZeile, geldMonate]
  );
  const detail = useMemo(
    () => maMonatDetail({ einsaetze: verlaufSicht.einsaetze, sd: verlaufSicht.sd, konfig, ist, name, monat: monthKey(anker), statusMap, befund }),
    [verlaufSicht, konfig, ist, name, anker, statusMap, befund]
  );
  // 04.11.2026 · AUD-D16-G5-003 : la part « Aufstockung 8 h » se montre (Verlauf : une colonne quand elle paie ; Monats-Detail : une ligne).
  const miVerlauf = aufstockungAn(verlauf.rows); const azkVerlauf = verlauf.rows.some((g) => g && +g.azkAuszahlung), vmaVerlauf = verlauf.rows.some((g) => g && +g.vma), agVerlauf = verlauf.rows.some((g) => g && +g.ausgleich);   // paie A4
  const detailMindest = useMemo(() => { const mi = mindestJeTag(detail, { name, sonderfaelle, sd: verlaufSicht.sd }); return (mi.tage.length && +mi.eur > 0) ? mi : null; }, [detail, name, sonderfaelle, verlaufSicht]);   // audit 10.11 Lohn B1 : les lignes ENTIÈRES ({ ...e, L }) et `sd`, comme le Lohn-Monat
  const alleDetails = useMemo(
    () => maMonatDetail({ einsaetze: verlaufSicht.einsaetze, sd: verlaufSicht.sd, konfig, ist, name, monat: null, statusMap, befund }),
    [verlaufSicht, konfig, ist, name, statusMap, befund]
  );

  // ============================================================
  //  05.09.2026 (16 h) · DÉCISION 27 — LA QUATRIÈME PORTE POSE LA MÊME
  //  QUESTION QUE LES TROIS AUTRES.
  //
  //  Ici l'homme est UN, et ce sont ses MOIS qui se trient. MÊME queryKey que
  //  le Lohn-Monat (`LOHN_FREIGABE_QK`) : un seul enregistrement lu, une seule
  //  vérité — la colonne « frei » de l'autre onglet et ce tri ne peuvent pas
  //  se contredire. Et MÊME identité (`lohnMaId`) : la Freigabe se range sous
  //  l'identifiant, jamais sous le nom affiché.
  // ============================================================
  const freigabenQ = useQuery({ queryKey: LOHN_FREIGABE_QK,
    queryFn: () => lohnRepository.freigaben() });
  const istFreiMonat = (monat) => istFreigegeben(freigabenQ.data || {}, monat, lohnVerlaufFreigabeId(sd, verlaufWahl), monatsZeile(monat) || null);   // 23.12 : avec la ligne du mois, comme les trois autres portes — une Freigabe dont le Brutto a changé ne sort plus « freigegeben »
  const tor = useVerlaufTor({ abzuege: [vq, { isError: !!kfz.fehler, error: kfz.fehler, isLoading: !!kfz.laedt }, bussgeldAbzugAn() ? fpAbzQ : null], grundlagen: [antraegeQ, vwQ, azkEinstQ, azkKetteQ], wochen: alleWochen, name, toast });   // 24.12 : le verrou du Lohn-Monat, ici aussi
  const csv = () => {
    if (imFilet(verlaufCsvFilet, schalterAn(FIX_GROS1), () => csv(), verlaufExportFehler)) return;   // gros-1 n°5 : AN = le filet de S165-6 aussi ici
    // « Deux mois du même homme sortent sous un seul nom de fichier »
    // (02.09.2026, agents). Le nom se fabriquait à la main — hors de la porte
    // des noms du n°241 — et portait `periode`, le MODE d'affichage
    // (tag|woche|monat|jahr), jamais la période elle-même : août et septembre
    // sortaient tous deux sous le MÊME nom de fichier, et le second arrivait
    // chez le Steuerberater en « (1).csv ». La valeur juste était à
    // deux lignes de là (le témoin voisin écrit déjà periodenKey). Et le nom
    // n'était pas nettoyé : un « / » ou un « ; » entrait tel quel dans
    // l'attribut download — lohnDateiname s'en charge aussi.
    // Décision 27 : les rangées dont TOUS les mois sont freigegeben, et une
    // ligne « Summe » qui ne compte qu'elles.
    const auswahl = verlaufFreigabeAuswahl(verlauf, istFreiMonat);
    // ============================================================
    //  16.10.2026 · BUGS-947 (S163-4) — LE NOM DU FICHIER DIT LA PÉRIODE
    //  QU'IL CONTIENT.
    //
    //  Il portait `periodenKey(anker, periode)` : la période ANCRÉE, celle que
    //  la barre affiche. Or `csvVerlauf` écrit TOUTE LA SÉRIE — une ligne par
    //  période de `verlauf.rows`, qui en porte douze au mois et cinquante-deux
    //  à la semaine. Un fichier nommé « Verlauf_Anna_2026-10.csv » contenant
    //  de janvier à décembre : chez le Steuerberater, deux exports pris à deux
    //  ancres différentes portent deux noms différents pour le MÊME contenu,
    //  et aucun des deux ne dit ce qu'il y a dedans. C'est la panne jumelle de
    //  celle que le 02.09 a payée dans l'autre sens (« deux mois du même homme
    //  sortent sous un seul nom de fichier »), et le `zeitraum` du journal
    //  mentait de la même façon — c'est lui qu'on relit pour savoir ce qui est
    //  parti.
    //
    //  LA BORNE EST CELLE DES LIGNES QUI PARTENT, pas celle de la série : la
    //  Freigabe peut en laisser dehors (décision 27), et le nom décrit le
    //  fichier, pas l'intention. Les rangées sont déjà triées par leur clef de
    //  période (`maVerlauf`), donc la première et la dernière SONT les bornes.
    //  Une seule période retenue garde exactement le nom d'avant.
    // ============================================================
    const keys = (auswahl.rows || []).map((g) => g.key).filter(Boolean);
    const spanne = keys.length
      ? (keys.length === 1 ? keys[0] : `${keys[0]}_${keys[keys.length - 1]}`)
      : periodenKey(anker, periode);
    const datei = lohnDateiname(`Verlauf_${name}`, "monat", spanne);
    // Décision 28 : une seule fabrication — le fichier et son empreinte.
    const inhalt = csvVerlauf(verlauf, { istFreiMonat });
    const ausg = ladeCsv(datei, inhalt); const verlaufSpur = () => {   // gros-1 n°6 : AN = la trace après la sortie
    // n°378 : le meme temoin qu'au Lohn-Monat. Ce fichier-ci nomme UN homme :
    // `ref` le porte, sinon la ligne ne dirait pas de qui la paie est sortie.
    exportSpur("csv", { modul: "Mitarbeiter-Verlauf", mitarbeiter: name, zeitraum: spanne,
      datei, zeilen: auswahl.rows.length, ohneFreigabe: auswahl.ohneFreigabe.length }, { inhalt, toast });
    exportGesagt(toast, tt("Verlauf-CSV exportiert"), auswahl);
    }; if (schalterAn(FIX_GROS1)) { ausgabeGelungen(ausg, verlaufExportFehler).then((ok) => { if (ok) verlaufSpur(); }); return; } verlaufSpur();
  };
  function verlaufExportFehler(e) { console.warn("[lohn] Verlauf-Export", e); toast && toast(tt("Export fehlgeschlagen"), "err"); }
  // Bloc 29 (Wortlaut 50) : « ce PDF doit utiliser CE template » — le
  // téléchargement du Lohn d'un Mitarbeiter rend la Vorlage stricte
  // (Vorlage_Nachweis_leer.pdf), UNE page par mois tenu, chaîne AZK incluse.
  const pdf = async () => {
    try {
      const ma = verlaufSicht.ma;   // M3.w11c · lohn:gruppe_maid_1122 : AUS = maByName(sd, name) ; AN, la fiche choisie
      // 17.09.2026 — « un refus exige son motif » (09.08). Ici l'homme n'a pas
      // de Stammsatz : envoyer chercher des Einsätze absents fait chercher au
      // mauvais endroit, et le vrai manque est nommable.
      // La phrase est celle que le Büro pose déjà sur un homme dont le
      // Stammsatz a disparu (BueroTab.jsx l.530 et l.829) : même module,
      // même fait, et elle vit dans les cinq langues.
      if (!ma) { toast && toast(tt("Nicht mehr in den Stammdaten — die erfassten Stunden bleiben, der Name fehlt.")); return; }
      const [antraege, verwaltung, merk, buero, bkonfig, azkAlle] = await Promise.all([   // R3.3 : + les corrections AZK, comme l écran du Nachweis
        sGet("state:antraege", []), sGet("state:verwaltung", {}),
        sGet("state:nachweis", {}), bueroRepository.liste(),
        // n°143 : le Soll du document Büro vient de SES Konditionen — sans lui,
        // la série jugerait les heures de bureau contre le contrat de chantier.
        bueroRepository.konfigListe(), sGet(AZK_KORREKTUR_KEY, []),
      ]);
      // n°277 : les mois de la série sont ceux des Einsätze ET ceux des jours
      // Büro validés. Un mois où le Mitarbeiter n'a fait QUE du bureau a bel et
      // bien un Nachweis — le compter par les seuls Einsätze le faisait
      // disparaître du document officiel.
      const bueroMonate = (buero || [])
        .filter((b) => b && b.maId === ma.id && b.geprueft && b.datum)
        .map((b) => String(b.datum).slice(0, 7));
      // ============================================================
      //  16.10.2026 · BUGS-947 (S163-5) — UN MOIS QUI NE PORTE QUE DE LA
      //  RETENUE A SA PAGE DE NACHWEIS.
      //
      //  C'est exactement la panne que le Verlauf À L'ÉCRAN a déjà payée le
      //  03.09 (voir `abzugMonate`, plus haut : « un mois qui ne porte QUE de
      //  la retenue n'avait aucune ligne où se poser », 0,00 € au mois contre
      //  300,00 € à l'année). La série PDF, elle, ne l'avait pas reçue : elle
      //  composait ses mois des seuls Einsätze et des jours Büro validés
      //  (n°277). Un homme absent tout septembre pendant qu'une tranche de
      //  Vorschuss se coupait n'avait donc AUCUNE page pour ce mois-là — et
      //  c'est le document officiel, celui qu'on lui remet et qu'on archive.
      //
      //  `abzugMonate` est déjà sous la main (même composant, même homme), et
      //  elle porte L'ENDROIT sans le montant : la page redemande la somme à
      //  la porte, comme l'écran. Une seule autorité pour les deux lecteurs.
      // ============================================================
      const alleMonate = [...new Set([...alleDetails.map((e) => monthKey(e.date)),
        ...bueroMonate, ...abzugMonate])].sort();
      // ============================================================
      //  05.09.2026 (16 h) · DÉCISION 27 — LA SECONDE PORTE DU VERLAUF-MA.
      //
      //  Le document est fait d'UNE PAGE PAR MOIS (Bloc 29 / Wortlaut 50) : le
      //  tri de la Freigabe se pose donc naturellement sur la liste des mois,
      //  et le total de chaque page reste le total de sa propre page — il n'y
      //  a aucune ligne « Summe » commune à recalculer ici.
      //
      //  LA MENTION N'ENTRE PAS DANS LE GABARIT. « ce PDF doit utiliser CE
      //  template » : la Vorlage est un formulaire réglé au millimètre, et
      //  aucune de ses cases n'est libre. Le compte est donc nommé LÀ OÙ il
      //  peut l'être sans toucher au document — au journal (n°378), avec les
      //  mois tenus et les mois restés dehors.
      // ============================================================
      const monate = alleMonate.filter((m) => istFreiMonat(m));
      const ohneFreigabe = alleMonate.filter((m) => !istFreiMonat(m));
      // 17.09.2026 — LE REFUS NOMMAIT LA MAUVAISE CAUSE. La même phrase
      // « Keine Einsätze » sortait ici, où l'homme peut avoir des mois entiers
      // d'Einsätze : ce qui manque alors n'est pas la donnée, c'est la
      // Freigabe. Les deux cas se distinguent par `alleMonate`, que la
      // fonction a déjà sous la main, et le compte des mois restés dehors est
      // dit avec le motif — même correctif qu'au `NachweisTab` (R02/A13).
      if (!monate.length) {
        toast && toast(alleMonate.length
          // « Lohn-Freigabe fehlt » est la clef que le module emploie déjà
          // pour ce manque précis, et elle est traduite partout : le motif
          // change bien de nom sans inventer une phrase allemande de plus.
          ? `${tt("Lohn-Freigabe fehlt")}: ${ohneFreigabe.length} — ${ohneFreigabe.join(", ")}`
          : tt("Keine Einsätze für diesen Mitarbeiter."));
        return;
      }
      // n°223 : la Vorlage-Serie voit aussi les fériés — mêmes sources que l'écran.
      const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma, antraege,
        schulungen: (verwaltung && verwaltung.schulungen) || [], buero,
        feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze, sd, ist, befund, stundenProTag: bueroKetteStundenProTag(ma, bkonfig, m) });
      const sollAus = (bk) => (bk && +bk.stundenMonat > 0 ? +bk.stundenMonat : null);
      const bueroSoll = konditionMonatAn() ? (m) => sollAus(konfigImMonat(bkonfig, m)[ma.id]) : sollAus((bkonfig || {})[ma.id]);   // lohn:buero_kondition_monat_1223 : le Soll du mois de chaque page
      // n°275 : le PDF remis au Mitarbeiter est le MÊME document que l'écran —
      // il compte donc les heures réellement constatées, jamais le plan.
      // n°277 : …et c'est bien « le MÊME » : deux documents par mois quand le
      // Mitarbeiter a fait les deux, jamais un total commun.
      const ns = nachweisReihe({ name, sd: verlaufSicht.sd, einsaetze: verlaufSicht.einsaetze, kategorienVon, merk, maId: ma.id, monate, ist, bueroSoll, befund, azkKorrekturen: (Array.isArray(azkAlle) ? azkAlle : []).filter((k) => k && String(k.maId) === String(ma.id)), azkEinstellungen: (await sGet(AZK_EINSTELLUNGEN_KEY, [])) ?? [] });   // K1-AZK : la série PDF lit les réglages de l'AZK, comme l'écran du Nachweis   // R3.3 : le MÊME document que l écran — décompte (befund) et corrections AZK compris
      const { nachweisVerlaufPdfErzeugen } = await import("../nachweisPdf.js"); const { nachweisBueroEuroAn, bueroNachweisEuro } = await import("../bueroNachweisEuro.js");
      const abschluesse = nachweisBueroEuroAn() ? await bueroRepository.abschluesse() : {};   // P7-LOHN : la page Büro porte l'euro de la paie Büro (AUS : la page d'hier)
      await nachweisVerlaufPdfErzeugen(ns.map((n) => (n.bereich !== "buero" ? n : bueroNachweisEuro(n, { ma, sd, monat: n.kopf.monat, eintraege: buero, bkonfig, antraege, schulungen: (verwaltung && verwaltung.schulungen) || [], einsaetze: bueroEinsaetzeFuer(einsaetze), ist, befund, abschluesse }))));
      // n°378 : le document officiel remis a l'homme — il laisse QUI l'a
      // edite, QUAND, pour QUI, et sur QUELS mois il porte.
      exportSpur("pdf", { modul: "Nachweis-Vorlage", mitarbeiter: name,
        monate: monate.join(", "), seiten: ns.length,
        ohneFreigabe: ohneFreigabe.length }, { toast });
      toast && toast(tt("PDF (Vorlage) exportiert"));
    } catch (e) { toast && toast(tt((e && e.message) || "Export fehlgeschlagen"), "err"); }
  };
  // L'ancien rendu premium reste disponible comme Übersicht (KPI + tableaux).
  const pdfUebersicht = async () => {
    try {
      // Décision 27 : c'est la MÊME paie qui sort par cette porte-là — elle
      // trie donc comme les deux autres, et elle trie SES DEUX TABLEAUX du
      // même geste : filtrer les périodes sans filtrer les Schichten ferait
      // un document qui se contredit d'un bloc à l'autre.
      const auswahl = verlaufFreigabeAuswahl(verlauf, istFreiMonat);
      const schichten = alleDetails.filter((e) => e && e.date && istFreiMonat(monthKey(e.date)));
      const dok = mitarbeiterVerlaufDokument({ name, periode, konfig,
        verlauf: { ...verlauf, rows: auswahl.rows, summe: auswahl.summe },
        detail: schichten, vermerk: [freigabeVermerk(auswahl, tt), nachtragSatz(verlauf.nachtragMonate, tt)].filter(Boolean).join(" ") });
      await erzeugePremiumPdf(dok);
      exportSpur("pdf", { modul: "Mitarbeiter-Verlauf (Uebersicht)", mitarbeiter: name,
        zeitraum: periodenKey(anker, periode),
        zeilen: auswahl.rows.length, ohneFreigabe: auswahl.ohneFreigabe.length }, { toast });
      exportGesagt(toast, tt("PDF exportiert"), auswahl);
    } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); }
  };
  // 27.10.2026 (Inhaber, via Koordinator) — UNE RÈGLE PARTOUT : le Ziel d'une
  // semaine est celui du CONTRAT de ce Mitarbeiter, valable ce lundi-là
  // (vertragsWochen.js, la même que le Stundenkonto du MA). La valeur de la
  // maison (`zielStundenWoche`) ne sert plus que quand aucun contrat n'est connu.
  const zielMa = verlaufSicht.ma;   // M3.w11b : AUS = maByName(sd, name)
  const zielFuer = (key) => wochenZiel(sd, zielMa, key, verlauf.zielStundenWoche);

  const geldBlind = (g) => (satzWeg && (+g.ohneSatz > 0 || (+g.katStunden > 0 && !(+g.katBetrag)))) || (+g.ohneSatz > 0 && !(+g.grund)), summeBlind = (satzWeg && verlauf.rows.some(geldBlind)) || (verlauf.rows.some((g) => +g.ohneSatz > 0) && !(+verlauf.summe.grund)), blindWort = satzWeg ? geldWort : tt("kein Satz"), geldZu = (g, wert) => (geldBlind(g) ? blindWort : wert), summeZu = (wert) => (summeBlind ? blindWort : wert), katBlind = summeBlind && verlauf.rows.some((g) => +g.katStunden > 0 && !(+g.katBetrag));
  return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📈")}</span>
          <span className="sec-t">{tt("MITARBEITER-VERLAUF")}</span>
          <span className="grow" />
          {/* 04.09.2026, ronde RESPONSIVE — la barre du Mitarbeiter-Verlauf
              (choix du salarie + exports) etait un flex pose a la main : sous
              390 px elle ecrasait le titre. `.sec-act kf-lt-akt` la replie
              proprement, avec des cibles de 44 px. */}
          <div className="sec-act kf-lt-akt">
            <JosanWahl className="inp w-text" value={verlaufWert} onChange={(e) => setName(e.target.value)}>
              {verlaufOptionen.map((o) => <option key={o.wert} value={o.wert}>{o.name}</option>)}
            </JosanWahl>
            {schalterAn(FIX_GROS1) && !darfLohn("lohn_export", drole || "", (sd && sd.schreibrechte) || null) ? <span className="hint">{tt("Export nur für die Lohnbuchhaltung")}</span> : <>{/* gros-1 n°4 : AN = la même garde lohn_export qu'au Lohn-Monat */}
            <button className="btn" onClick={() => tor("PDF-Export", pdf)} title={tt("Bloc 29: das Lohn-PDF auf DER Vorlage — eine Seite je Monat")}>{tt("PDF (Vorlage)")}</button>
            <button className="btn-ghost" onClick={() => tor("PDF-Export", pdfUebersicht)} title={tt("Premium-PDF (Navy/Gold, Kopf & Logo)")}>{tt("Übersicht")}</button>
            <button className="btn" onClick={() => tor("CSV-Export", csv)}>{tt("CSV")}</button></>}
          </div>
        </div>
        <div className="sec-b">
          <PeriodSwitch periode={periode} setPeriode={setPeriode} anker={anker} setAnker={setAnker} />
          <div className="hint">{tt("Basis für den Export (Tag / Woche / Monat) — aufbereitet für den Steuerberater.")}</div>
          {/* n°225 : la règle de la colonne, dite avec la clé du n°224. */}
          <div className="hint">{tt("Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.")}</div>
          {satzWeg && summeBlind && !satzZu && <div className="hint" role="note" data-testid="lohn-verlauf-ungelesen">{tt(SATZ_UNGELESEN)}</div>}
          {!verlauf.rows.length && <div className="hint lohn-leer">{tt("Keine Einsätze für diesen Mitarbeiter.")}</div>}
          {!!verlauf.rows.length && (
            <div className="tbl-wrap ts-karten">
              <table className={"tbl" + karten(verlauf.rows.length) + " lohn-tbl" + (agVerlauf ? " verlauf-eng" : "")}>
                <thead><tr>
                  <th>{tt("Zeitraum")}</th><th className="r">{tt("Einsätze")}</th>
                  <th className="r">{tt("Netto h")}</th><th className="r">{tt("Grundlohn")}</th>
                  {/* n°225 : l'argent des absences payées est nommé — il
                      explique l'écart entre Grundlohn+Zuschläge et Brutto de
                      la même ligne (même colonne que le CSV, n°224). */}
                  <th className="r">{tt("Zuschläge")}</th><th className="r">{tt("Abw. bez.")}</th>
                  {miVerlauf && <th className="r">{tt("Aufstockung 8 h")}</th>}{/* AUD-D16-G5-003 (04.11.2026) : la colonne n'existe que si le plancher paie quelque chose, comme aux exports */}
                  {azkVerlauf && <th className="r">{tt("AZK-Geld")}</th>}{agVerlauf && <th className="r verlauf-um">{tt("Ausgleich Vormonat")}</th>}<th className="r">{tt("Brutto €")}</th>{vmaVerlauf && <th className="r">{tt("VMA")}</th>}
                  {/* 11.08 (Proprietaire) : « on doit voir le montant SANS Abzüge,
                      après le montant AVEC Abzüge » — et « ça doit être dans
                      Lohn », pas au Protokoll global. Ici, à côté des heures
                      qui produisent le Brutto. */}
                  <th className="r">{tt("Abzüge")}</th><th className="r">{tt("Auszahlung €")}</th>
                  {periode === "woche" && <th className="r">{tt("Ziel")}</th>}
                </tr></thead>
                <tbody>
                  {verlauf.rows.map((g) => (
                    <tr key={g.key}>
                      <td className="b" data-lbl={tt("Zeitraum")}>{g.titel}{+g.ohneSatz > 0 && !satzWeg && <span className="wchip amber" style={{ marginLeft: 8, color: AMBER_LESBAR }}>{g.ohneSatz}{tt("×")} {tt("ohne Satz")}</span>}</td>
                      <td className="r tnum" data-lbl={tt("Einsätze")}>{g.n}</td>
                      <td className="r tnum" data-lbl={tt("Netto h")}>{fmtH(g.netMin)}</td>
                      <td className="r tnum" data-lbl={tt("Grundlohn")}>{geldZu(g, eur(g.grund))}</td>
                      <td className="r tnum" data-lbl={tt("Zuschläge")}>{g.zuschlagSum ? eur(g.zuschlagSum) : geldZu(g, "–")}</td>
                      <td className="r tnum" data-lbl={tt("Abw. bez.")}>{g.katBetrag ? eur(g.katBetrag) : geldBlind(g) && +g.katStunden > 0 ? blindWort : "–"}</td>
                      {miVerlauf && <td className="r tnum" data-lbl={tt("Aufstockung 8 h")}>{+g.mindest > 0 ? eur(g.mindest) : "–"}</td>}
                      {azkVerlauf && <td className="r tnum" data-lbl={tt("AZK-Geld")}>{+g.azkAuszahlung ? minus(eur(g.azkAuszahlung)) : "–"}</td>}{agVerlauf && <td className="r tnum" data-testid="lohn-verlauf-ausgleich" data-lbl={tt("Ausgleich Vormonat")}>{+g.ausgleich ? minus(eur(g.ausgleich)) : "–"}</td>}<td className="r tnum b" data-lbl={tt("Brutto €")}>{geldZu(g, eur(g.brutto))}</td>{vmaVerlauf && <td className="r tnum" data-lbl={tt("VMA")}>{+g.vma ? eur(g.vma) : "–"}</td>}
                      <td className="r tnum" data-lbl={tt("Abzüge")}>{g.abzuege ? abzugWort(g.abzuege) : "–"}</td>
                      {/* Un versement NÉGATIF est arithmétiquement juste et
                          pratiquement impossible : on a retenu plus que le
                          mois ne produit. Il ne se présente donc pas comme un
                          nombre ordinaire — le reste à devoir se voit. */}
                      <td className={"r tnum b" + (g.auszahlung < 0 && !geldBlind(g) ? " red" : "")} data-lbl={tt("Auszahlung €")}
                        title={g.auszahlung < 0 && !geldBlind(g) ? tt("Die Abzüge übersteigen den Lohn dieses Monats") : ""}>
                        {geldZu(g, minus(eur(g.auszahlung)))}</td>
                      {periode === "woche" && (
                        (() => { const z = zielFuer(g.key); return (
                        <td className={"r tnum " + (g.netMin >= z.min ? "st-gruen" : "muted")} data-lbl={tt("Ziel")} data-ziel-quelle={z.quelle}
                          title={`${String(z.stunden).replace(".", ",")} ${tt("h/Woche")} · ${z.fehlt ? tt("Vertragsstunden fehlen") : z.quelle === "eigen" ? tt("Vertrag (eingetragen)") : tt("aus Vertragsart")}`}>
                          {g.netMin >= z.min ? "+" : ""}{fmtH(Math.abs(g.netMin - z.min))}
                        </td>); })()
                      )}
                    </tr>
                  ))}
                  <tr className="st-sum">
                    <td><b>{tt("Summe")}</b></td>
                    <td className="r tnum" data-lbl={tt("Einsätze")}><b>{verlauf.summe.n}</b></td>
                    <td className="r tnum" data-lbl={tt("Netto h")}><b>{fmtH(verlauf.summe.netMin)}</b></td>
                    <td className="r tnum" data-lbl={tt("Grundlohn")}><b>{summeZu(eur(verlauf.summe.grund))}</b></td>
                    <td className="r tnum" data-lbl={tt("Zuschläge")}><b>{verlauf.summe.zuschlagSum && !summeBlind ? eur(verlauf.summe.zuschlagSum) : summeZu("–")}</b></td>
                    <td className="r tnum" data-lbl={tt("Abw. bez.")}><b>{verlauf.summe.katBetrag && !katBlind ? eur(verlauf.summe.katBetrag) : katBlind ? blindWort : "–"}</b></td>
                    {miVerlauf && <td className="r tnum" data-lbl={tt("Aufstockung 8 h")}><b>{eur(verlauf.summe.mindest || 0)}</b></td>}
                    {azkVerlauf && <td className="r tnum" data-lbl={tt("AZK-Geld")}><b>{minus(eur(verlauf.summe.azkAuszahlung || 0))}</b></td>}{agVerlauf && <td className="r tnum" data-lbl={tt("Ausgleich Vormonat")}><b>{minus(eur(verlauf.summe.ausgleich || 0))}</b></td>}<td className="r tnum" data-lbl={tt("Brutto €")}><b>{summeZu(eur(verlauf.summe.brutto))}</b></td>{vmaVerlauf && <td className="r tnum" data-lbl={tt("VMA")}><b>{eur(verlauf.summe.vma || 0)}</b></td>}
                    <td className="r tnum" data-lbl={tt("Abzüge")}><b>{verlauf.summe.abzuege ? abzugWort(verlauf.summe.abzuege) : "–"}</b></td>
                    <td className={"r tnum" + (verlauf.summe.auszahlung < 0 && !summeBlind ? " red" : "")} data-lbl={tt("Auszahlung €")}>
                      <b>{summeZu(minus(eur(verlauf.summe.auszahlung)))}</b></td>
                    {periode === "woche" && <td />}
                  </tr>
                </tbody>
              </table>
            </div>
          )}{verlauf.nachtragMonate && <div className="hint" role="note" data-testid="lohn-verlauf-nachtrag">{nachtragSatz(verlauf.nachtragMonate, tt)}</div>}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">M</span>
          <span className="sec-t">{tt("MONATS-DETAIL")} · {monthLabel(monthKey(anker))} — {name}</span></div>
        <div className="sec-b">
          {!detail.length && <div className="hint lohn-leer">{tt("In diesem Monat keine Einsätze.")}</div>}
          {!!detail.length && (
            <div className="tbl-wrap ts-karten">
              <table className={"tbl" + karten(detail.length) + " lohn-tbl"}>
                <thead><tr>
                  <th>{tt("Datum · Baustelle")}</th><th>{tt("Funktion")}</th>
                  <th className="r">{tt("Uhrzeit · Netto")}</th><th className="r">{tt("Satz")}</th>
                  <th className="r">{tt("Grund")}</th><th className="r">{tt("Zuschläge")}</th>
                  <th className="r">{tt("Gesamt")}</th>
                </tr></thead>
                <tbody>
                  {detail.map((e, i) => (
                    <tr key={i}>
                      <td className="b" data-lbl={tt("Datum · Baustelle")}>{tt(DAYS_S[e.tag])} {dateLabel(e.date)} · <span className="fns">{e.baustelle}</span>
                        {e.wirk && e.wirk.label && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>{tt(e.wirk.label)}</span>}</td>
                      <td data-lbl={tt("Funktion")}>{e.funktion || "—"}</td>
                      {/* n°275 : même règle qu'au Lohn-Monat — la plage suit l'euro. */}
                      <td className="r mono" data-lbl={tt("Uhrzeit · Netto")}>{lohnZeitraum(e, e.L) || "—"} · {fmtH(e.L.netMin)}</td>
                      <td className="r tnum" data-lbl={tt("Satz")}>{e.L.rate ? eur(e.L.rate) : satzWeg ? geldWort : tt("kein Satz")}</td>
                      <td className="r tnum" data-lbl={tt("Grund")}>{e.L.rate ? eur(e.L.grund) : satzWeg ? geldWort : tt("kein Satz")}</td>
                      <td className="r fns" data-lbl={tt("Zuschläge")}>{(e.L.zuschlaege.list || []).map((z) => `${z.name.split(" ")[0]} ${eur(z.eur)}`).join(" · ") || "–"}</td>
                      <td className="r tnum b" data-lbl={tt("Gesamt")}>{!e.L.rate && !(+einsatzAnzeigeTotal(e.L)) ? blindWort : eur(einsatzAnzeigeTotal(e.L))}</td>
                    </tr>
                  ))}
                  {/* 04.11.2026 · AUD-D16-G5-003 — le plancher de 8 h du mois, sur sa propre ligne : sans elle, « Gesamt » des Einsätze (348,00 €) ne disait pas le Brutto (371,20 €). Même moteur que la paie (`mindestJeTag`). */}
                  {detailMindest && <tr className="st-sum" data-testid="lohn-detail-aufstockung">
                    <td colSpan={6}><b>{tt("Mindestvergütung 8 h (Aufstockung)")}</b> · {fmtH(detailMindest.minuten)}</td>
                    <td className="r tnum b" data-lbl={tt("Aufstockung 8 h")}>{eur(geldLinie(detailMindest.eur))}</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  3) KONDITIONEN EINSTELLBAR
// ============================================================
// n°226 : la valeur d'avant de chaque champ à frappe libre, prise au focus,
// comparée au blur — hors composant pour rester hors du rendu React.
const spurVorher = {};
// Un taux en lecture : « 16,50 » (virgule allemande), ou le signe du vide.
// Inhaber 30.10.2026 : dit désormais `matrixZelle` (stundensatz.js) — le taux DU JOUR, « 15 (Std.) » hérité, « 0 € » marqué.

/** gros-1 n°14 (08.12) : AUS → les enfants tels quels (même HTML) ; AN → le fieldset de lecture des Zuschlag-Sätze. */
function KondGarde({ an, darf, text, children }) {
  if (!an) return children;
  return <fieldset className="zs-lesend" disabled={!darf} style={ZS_FS}>{!darf && <div className="hint">{text}</div>}{children}</fieldset>;
}
function KonditionenTab({ sd, setStammdaten, kf, toast, drole = null, goto = null }) { const formMarke = useWurzelMarke("data-rf-form", stFormKette); /* M3 11.11 PR-verw-l-06 */ const darfZ = darfZuschlaegeBearbeiten(drole);   // K3-ZUSCHLAG-SAETZE : lohn.zuschlaege_bearbeiten — ohne Recht LESEND (Rechte-Regel 6491613069 ②, K3-PRÜFER-G 6522716428)
  const konfig = kf.konfig;
  // 24.09.2026 (VT2609, BE|lohn|lohn-stundenloehne) — les fonctions que
  // chaque homme exerce, pour les nommer sous son nom au tableau des
  // Stundensätze. Même clé de cache que `VerlaufTab` plus haut dans ce
  // fichier (`["verwaltung", "uebersicht"]`, W2 P12) : les onglets partagent
  // la même lecture, jamais un second aller réseau si l'un des deux est
  // déjà monté.
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() }); // W2 P12 : la clé canonique de useVerwaltung
  // n°226 (TEST 46, famille du n°134) : CE panneau décide de la paie de tous —
  // grille n°104, %-Sätze, Pausen, Regeln, Konfig. Mesuré en production : sept
  // Vertragsarten portaient « urlaub:false » sans auteur, sans date, sans
  // motif — l'écran écrivait l'état, jamais le journal, pendant que le même
  // geste legacy (Stundenlöhne) trace depuis le n°134. Même machine ici :
  // `ref` porte le sujet (leçon n°129 — c'est le seul champ que l'afficheur
  // rend), a===b n'écrit rien, un champ vide se lit « — », et le journal ne
  // bloque jamais une saisie. Les champs à frappe libre passent par `spur`
  // (focus→blur) : une entrée par changement réel, jamais une par caractère.
  // (Porteur module-scope, pas un useRef : la règle react-hooks/refs interdit
  // de toucher `current` dans une fonction née au rendu — la sémantique reste
  // celle du n°134 : clé unique par case, effacée après usage.)
  const journal = (aktion, ref, vorher, nachher) => {
    const a = vorher == null || vorher === "" ? "—" : String(vorher);
    const b = nachher == null || nachher === "" ? "—" : String(nachher);
    if (a === b) return; if (regelSpurWartet(aktion, () => journal(aktion, ref, vorher, nachher))) return;
    try { logEreignis({ domaene: "lohn", aktion, ref, vorher: a, nachher: b }); } catch { /* le journal ne bloque jamais une saisie */ }
  };
  // 25.12 (A6) : Zuschläge und Pausen sind unter dem Schlüssel zuerst ein Entwurf. Darunter steht, was er mit dem Lohn macht ; gespeichert (und im Verlauf genannt) wird erst mit « Regel speichern ».
  const folgenAn = folgenVorGesteAn(), [entwurf, setEntwurf] = useState(null), [entwurfLaeuft, setEntwurfLaeuft] = useState(false), sdJetzt = useRef(sd); useEffect(() => { sdJetzt.current = sd; }, [sd]);
  const setStammdatenF = (titel) => mitRegelFrage({ sd, jetzt: () => sdJetzt.current, setStammdaten, titel, drole });
  const spur = (k, aktion, ref) => (folgenAn ? {} : {
    onFocus: (e) => { spurVorher[k] = e.target.value; },
    onBlur: (e) => {
      const v0 = spurVorher[k];
      if (v0 !== undefined) journal(aktion, ref, v0, e.target.value);
      delete spurVorher[k];
    },
  });
  // W3f · 27.10.2026 — « UN SEUL ÉDITEUR » DES STUNDENSÄTZE. Cet onglet
  // écrivait `sd.loehne` par `setStammdaten`, SANS date d'effet : un taux
  // changé le 3 changeait aussi le mois d'avant pour qui le rejouait. Le
  // Schreibpfad est retiré ; les taux se changent sous « Stundenlöhne »
  // (vue `loehne`), avec « gültig ab » (KonditionenGueltigAb). Ici : lecture.
  const regelnRoh = (sd.zuschlaege && sd.zuschlaege.regeln) || [], regeln = (entwurf && entwurf.regeln) || regelnRoh; const regelSchutz = useZuschlagMonatSchutz({ sd, setStammdaten, toast });   // 24.12 : une règle ne change pas un mois clos
  const fixK = schalterAn(FIX_GROS1) || folgenVorGesteAn(); const darfK = darfLohn("lohn", drole || "", (sd && sd.schreibrechte) || null); const kondText = rechtEntzogenText("lohn", (sd && sd.schreibrechte) || null); const regelVon = (f, r, i) => { const L = ((f && f.zuschlaege) || {}).regeln || []; return (r && r.id ? L.find((x) => x && x.id === r.id) : L[i]) || {}; };   // gros-1 n°7 : le témoin APRÈS l'écriture relue (geprueftSchreiben), sous AN
  // n°292 (Wortlaut 159 ④) : toute écriture de la liste GÈLE d'abord les
  // numéros de Lohnart. Après ce passage, chaque règle porte le sien —
  // désactiver, supprimer ou réordonner ne déplace plus personne.
  const setRegel = (i, patch) => {
    const arr = mitFestenLohnarten(regeln).map((r, j) => (j === i ? { ...r, ...patch } : r));
    if (folgenAn) { setEntwurf((x) => ({ ...(x || {}), regeln: arr })); return ABGELEHNT; }
    return regelSchutz.schreiben({ ...sd, zuschlaege: { ...(sd.zuschlaege || {}), regeln: arr } });   // gros-1 n°7
  };
  const FELD_WORT = { aktiv: "aktiv", name: "name", proz: "prozent", von: "von", bis: "bis", gueltigAb: "gültig ab", lohnart: "DATEV-Lohnart" }, wortVon = (v) => (v === true ? "an" : v === false ? "aus" : v == null || v === "" ? "—" : String(v));
  const regelnSpeichern = async () => {
    const neu = entwurf.regeln, alt = mitFestenLohnarten(regelnRoh); setEntwurfLaeuft(true);
    const st = await geprueftSchreiben(regelSchutz.schreiben({ ...sdJetzt.current, zuschlaege: { ...(sdJetzt.current.zuschlaege || {}), regeln: neu } }), (f) => { const da = ((f.zuschlaege || {}).regeln) || []; return da.length === neu.length && neu.every((r, i) => Object.keys(FELD_WORT).every((k) => wortVon(r[k]) === wortVon(da[i][k]))); }, { toast, was: tt("Zuschläge"),
      ok: () => { neu.forEach((r, i) => { for (const k of Object.keys(FELD_WORT)) if (wortVon(r[k]) !== wortVon((alt[i] || {})[k])) journal("zuschlag_regel_geaendert", { regel: r.name || "—", feld: FELD_WORT[k] }, wortVon((alt[i] || {})[k]), wortVon(r[k])); }); toast && toast(tt("Regel gespeichert")); } });
    setEntwurfLaeuft(false); if (st !== "verloren" && st !== "abgelehnt") setEntwurf((x) => (x && x.pausen ? { pausen: x.pausen } : null));
  };
  const pausenSpeichern = async () => {
    const neu = entwurf.pausen, wort = (l) => (l || []).map((p) => `${p.h}h → ${p.min}min`).join(", ") || "—", alt = pausenRoh; setEntwurfLaeuft(true); const zusage = setStammdaten({ ...sdJetzt.current, pausenregel: neu }); setPausenregel(neu);
    const st = await geprueftSchreiben(zusage, (f) => { const da = f.pausenregel || []; return da.length === neu.length && neu.every((p, i) => +p.h === +da[i].h && +p.min === +da[i].min); }, { toast, was: tt("PAUSENREGELN"), ok: () => { journal("pausenregel_geaendert", { feld: "Stufen" }, wort(alt), wort(neu)); toast && toast(tt("Regel gespeichert")); } });
    if (st === "verloren") setPausenregel(sdJetzt.current.pausenregel); setEntwurfLaeuft(false); if (st !== "verloren") setEntwurf((x) => (x && x.regeln ? { regeln: x.regeln } : null));
  };
  const kollisionen = lohnartKollisionen(regeln);
  // Décision 30 (05.09) : le jeton se pose sur les RÈGLES en litige, pas sur
  // toutes celles qui portent le numéro. Deux versions datées d'une même règle
  // (décision 3) partagent volontairement leur numéro de Lohnart — elles se
  // relaient, jamais en vigueur le même jour, et le fichier du Steuerberater
  // veut une seule colonne pour ce Zuschlag-là.
  const kollidiert = (r, i) => kollisionen.some((k) => k.indizes.includes(i));
  const pausenRoh = Array.isArray(sd.pausenregel) && sd.pausenregel.length ? sd.pausenregel : [{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }], pausen = (entwurf && entwurf.pausen) || pausenRoh;
  // setPausenregel : la globale PAUSENREGEL (netMinutes) doit suivre IMMÉDIATEMENT,
  // comme le fait l'éditeur Stammdaten legacy — sinon Lohn-Monat/exports calculent
  // les Netto-Stunden avec l'ancienne règle jusqu'au prochain rechargement.
  const pauseSchreiben = (arr) => { if (folgenAn) { setEntwurf((x) => ({ ...(x || {}), pausen: arr })); return ABGELEHNT; } const zusage = setStammdaten({ ...sd, pausenregel: arr }); setPausenregel(arr); return zusage; };   // gros-1 n°7 : la promesse revient (AUS : ignorée)
  const setPause = (i, key, v) => {
    const arr = pausen.map((p, j) => (j === i ? { ...p, [key]: v === "" ? "" : +v } : p));
    pauseSchreiben(arr);
  };
  const addPause = () => pauseSchreiben([...pausen, { h: 0, min: 0 }]);
  const delPause = (i) => pauseSchreiben(pausen.filter((_, j) => j !== i));

  // n°226 : chaque interrupteur du Lohn automatique dit qui l'a tourné.
  //
  //  16.10.2026 · BUGS-947 (S164-6) — ET LES ZIEL-WOCHENSTUNDEN AUSSI, MAIS
  //  APRÈS L'ÉCRITURE.
  //
  //  Le champ portait son propre `spur(...)`, posé à l'époque où il tapait à
  //  chaque frappe. Depuis, c'est un `GeduldigesFeld` : il n'écrit qu'une
  //  fois, à la sortie. Mais `spur` journalise sur l'événement de SORTIE,
  //  pendant que `onCommit` LANCE une écriture asynchrone — les deux partent
  //  au même instant, et le Verlauf affirmait « 40 → 42 » même quand
  //  `konfigSetzen` finissait par refuser (hors ligne, 401 au miroir
  //  app_config). C'est exactement la leçon déjà écrite dix lignes plus bas
  //  pour les trois autres réglages : « un témoin ne précède pas le fait ».
  //
  //  Le champ perd donc son `spur`, et la clef entre dans ce catalogue : la
  //  même boucle qu'eux écrit son entrée, APRÈS un `konfigSetzen` qui a tenu.
  const KONFIG_LABEL = {
    ausfallBezahltZuschlaege: "Ausfall (bezahlt): Zuschläge einrechnen",
    nurBestaetigt: "Nur bestätigte Stunden zählen",
    rundung: "Brutto-Rundung",
    zielStundenWoche: "Ziel-Wochenstunden",
  };
  const konfigWert = (v) => (v === true ? "an" : v === false ? "aus" : v);
  // « Le témoin de la règle de paie part avant le fait, et ne dépend pas de
  // lui » (02.09.2026, agents). La trace s'écrivait AVANT `konfigSetzen`, sans
  // try/catch et sans rien pour la retirer : hors ligne, quota plein ou 401 au
  // miroir app_config, le Verlauf affirmait « aus → an » pendant que la règle
  // de paie n'avait pas bougé — et la case déplace des euros (n°233 : 63,29 €
  // mesurés sur une Schicht). Un témoin ne précède pas le fait : on écrit
  // D'ABORD, on témoigne ENSUITE, et si l'écriture échoue, personne ne parle.
  const [zielEntwurf, setZielEntwurf] = useState(null); const setKonfig = async (patch, roh = null) => {
    try {
      await kf.konfigSetzen(patch);
    } catch (e) {
      console.warn("[lohn] Konditionen", e);
      // BUGS-947 (S163-7, S164-2) — LE REJET NE REPART PLUS NU. Les quatre
      // appelants sont des `onChange`/`onCommit` SANS catch (les deux cases, le
      // choix d'arrondi, les Ziel-Wochenstunden) : la relance devenait une
      // « unhandled rejection » dans la console du navigateur, pour un échec
      // que l'utilisateur venait de lire au toast. Deux fois le même événement,
      // dont une sous une forme qui ressemble à un plantage. Le refus est DIT,
      // la fonction REND « faux » — un appelant qui voudra décider le pourra,
      // et aucun n'est obligé de l'attraper.
      // AUCUNE CLEF NEUVE : `Kondition nicht gespeichert` existe deja et est
      // traduite dans les cinq langues. J'avais d'abord ecrit une phrase a moi
      // (« Konditionen nicht gespeichert — die Regel bleibt, wie sie war. ») :
      // elle etait plus bavarde et NON traduite, donc un allemand nu pour les
      // cinq autres langues, et `i18n.coverage` le disait. Le singulier est
      // d'ailleurs plus juste ici : `setKonfig` enregistre UN champ a la fois
      // (une case, le choix d'arrondi, les Ziel-Wochenstunden). Que la regle
      // d'avant reste intacte n'a pas besoin d'etre dit : rien n'a ete ecrit.
      if (istLohnKollision(e)) { const k = Object.keys(patch || {})[0]; if (k === "zielStundenWoche") setZielEntwurf((z) => ({ text: String(roh ?? patch[k] ?? ""), nr: ((z && z.nr) || 0) + 1 })); kf.refresh(); toast && toast(tt(lohnKollisionText(tt(KONFIG_LABEL[k] || "Die Einstellung"))), "err"); return false; }   /* LOT K 2 (11.11.2026) : un autre poste vient d'écrire la Lohn-Konfig — le refus le DIT, la valeur du serveur est relue (`refresh`), et la saisie reste dans le champ (`zielEntwurf`) */ toast && toast(tt("Kondition nicht gespeichert"), "err");
      return false;
    }
    for (const [k, v] of Object.entries(patch || {}))
      if (KONFIG_LABEL[k]) journal("lohn_regel_geaendert", { regel: KONFIG_LABEL[k] }, konfigWert(konfig[k]), konfigWert(v));
    setZielEntwurf((z) => (z && z.text != null && "zielStundenWoche" in (patch || {}) ? { text: null, nr: z.nr } : z)); toast && toast(tt("Konditionen gespeichert"));
    return true;
  };

  // n°104 : une case réglée = déviation CONSCIENTE du standard (n°64) ;
  // « Standard » efface la ligne et rend la règle de la maison.
  const konfigGefragt = async (patch) => { if (await regelFragen({ titel: `${tt(KONFIG_LABEL[Object.keys(patch)[0]])}?`, drole, daten: { konfig: patch } })) return setKonfig(patch); return false; };   // 25.12 (A6)
  const setAbsenzRegel = (vertragId, katId, bezahlt) => {
    const A = { ...(sd.absenzRegeln || {}) };
    A[vertragId] = { ...(A[vertragId] || {}), [katId]: bezahlt };
    return setStammdatenF(tt("Regel für Abwesenheit ändern?"))({ ...sd, absenzRegeln: A });   // gros-1 n°7 : la promesse revient (AUS : ignorée)
  };
  // 27.10.2026 · R3.2 F1 : l'option « Urlaubsentgelt 13 Wochen » — la règle
  // d'abord, le témoin ensuite (S164-5).
  const urlaubsentgeltSetzen = (an) => {
    if (an === urlaubsentgelt13Wochen(sd)) return;
    const neu = { ...sd }; if (an) neu.urlaubsentgelt = "13wochen"; else delete neu.urlaubsentgelt;
    geprueftSchreiben(setStammdatenF(tt("Urlaubsentgelt ändern?"))(neu), (f) => urlaubsentgelt13Wochen(f) === !!an, { toast, was: tt("Urlaubsentgelt"), ok: () => journal("urlaubsentgelt_geaendert", { regel: "Urlaubsentgelt" },   // L21 (M1.ba-03b) : le journal après relecture
      an ? "8 Std. × Grundlohn" : "13-Wochen-Durchschnitt", an ? "13-Wochen-Durchschnitt" : "8 Std. × Grundlohn") });
    // (L21 : `setStammdaten` ne rejette jamais — la relecture dit si le réglage est vraiment posé)
  };
  const absenzStandard = (vertragId) => {
    const A = { ...(sd.absenzRegeln || {}) };
    delete A[vertragId];
    return setStammdatenF(tt("Abwesenheit wieder auf Standard?"))({ ...sd, absenzRegeln: A });   // gros-1 n°7
  };

  // DÉCISION PROPRIETAIRE 07.08 (JOSAN-P0-005) : « je dois pouvoir einstellen cela
  // dans l'app » — UNE source. NZ/SZ/FZ écrivent directement la RÈGLE de
  // Zuschlag correspondante (celle que la paie applique) ; le Nachweis en
  // dérive ses taux. ÜZ n'est pas une règle horaire : il reste à part.
  const REGEL_JE_SATZ = { nz: { typ: "nacht" }, sz: { typ: "tag", tag: 6 }, fz: { typ: "feiertag" } };
  const regelFuer = (k) => {
    const ziel = REGEL_JE_SATZ[k]; if (!ziel) return null;
    return (((sd.zuschlaege || ZUSCHLAG_DEF).regeln) || []).find((r) => r && r.aktiv !== false
      && r.typ === ziel.typ && (ziel.tag == null || (Array.isArray(r.tage) && r.tage.includes(ziel.tag)))) || null;
  };
  const setNachweisSatz = (k, v) => {
    if (k === "uez") {
      const S = { ...(sd.nachweisSaetze || {}) };
      if (v === "") delete S.uez; else S.uez = +v;
      setStammdaten({ ...sd, nachweisSaetze: S });
      return;
    }
    const Z = sd.zuschlaege || JSON.parse(JSON.stringify(ZUSCHLAG_DEF));
    const ziel = regelFuer(k);
    // ============================================================
    //  16.10.2026 · BUGS-947 (S164-1) — UN TAUX SANS RÈGLE ACTIVE LE DIT,
    //  AU LIEU DE NE RIEN FAIRE.
    //
    //  NZ, SZ et FZ ne sont pas des valeurs à part : ce SONT les règles de
    //  Zuschlag elles-mêmes (« EINE Quelle », le hint de la section). Quand
    //  la règle correspondante est désactivée — la case « Aktiv » décochée
    //  dans ZUSCHLAG-SÄTZE — `regelFuer` rend `null`, le `.map` ci-dessous ne
    //  trouve aucun `r.id` à toucher, et l'écriture est un NO-OP parfait :
    //  `setStammdaten` reçoit les mêmes règles, le champ contrôlé revient à
    //  sa valeur d'avant, et rien ne dit pourquoi. On tape 30, on relâche, le
    //  champ affiche 25. C'est la panne qui apprend à taper trois fois.
    //
    //  ET LE REFUS NE SE CRIE PAS À CHAQUE LETTRE. Ma première forme posait
    //  un `toast` ICI, dans un gestionnaire qui part À LA FRAPPE : taper
    //  « 30 » aurait fait deux bulles, une par chiffre. C'est la loi du
    //  Wortlaut 249 (« aucune saisie ne crie lettre par lettre »), que le
    //  banc `wortlaut-249` tient et qui m'a repris. La porte se contente donc
    //  de NE PAS ÉCRIRE, et la raison se lit à côté du champ, en permanence :
    //  un jeton ambre, posé par le même geste que celui de S164-7 vingt
    //  lignes plus bas. Elle se lit AVANT la frappe, pas après chaque lettre
    //  — ce qui est mieux que le toast, et pas seulement plus discret.
    // ============================================================
    if (!ziel) return;
    const standard = { nz: 25, sz: 50, fz: 125 }[k];
    const regeln = (Z.regeln || []).map((r) => (ziel && r.id === ziel.id
      ? { ...r, proz: v === "" ? standard : +v } : r));
    regelSchutz.schreiben({ ...sd, zuschlaege: { ...Z, regeln } });
  };
  const satzWert = (k) => {
    if (k === "uez") return (sd.nachweisSaetze || {}).uez ?? "";
    const r = regelFuer(k);
    return r && r.proz != null ? r.proz : "";
  };

  // ============================================================
  //  05.09.2026 · BEFUND LNS-005 — LE CHOIX A OU B, ICI, EN DEUX OPTIONS.
  //
  //  ORDRE DE PROPRIETAIRE (05.09, 23 h 15) : « programme de telle sorte qu'on
  //  puisse choisir soit A soit B ». Le VMA — 14,00 € par jour dès 8 h nettes
  //  en déplacement, exonéré d'impôt et de charges — était CALCULÉ et IMPRIMÉ
  //  dans « Lohnkosten-Gesamt » du Stundenzettel, et ne sortait par AUCUNE
  //  porte de la paie : 910,00 € annoncés sur six documents du monde VT-LNS et
  //  versés par personne. Les deux lectures sont légitimes ; la maison choisit.
  //
  //  LE DÉFAUT EST « nur Hinweis » — l'argent d'AUJOURD'HUI. Ouvrir un
  //  versement est un geste humain, jamais un effet de bord d'un déploiement.
  //  Le champ « gültig ab » est celui des règles de Zuschlag (décision 3), et
  //  il répond à la même question : une Schicht est jugée par le régime en
  //  vigueur À SA DATE, donc un mois clos garde le sien.
  //
  //  LA CONFIRMATION NOMME LA CONSÉQUENCE (n°287 : un écart se voit, il ne se
  //  devine pas). « Ab <date> wird der VMA als Lohnart <nr> ausgezahlt » /
  //  « … nur noch als Hinweis gedruckt » : personne ne doit apprendre par le
  //  fichier du Steuerberater qu'un versement vient de s'ouvrir.
  // ============================================================
  const vmaJetzt = vmaRegelAm(sd, null);
  const [vmaEntwurf, setVmaEntwurf] = useState(null);
  const vmaFeld = (k) => (vmaEntwurf && vmaEntwurf[k] != null ? vmaEntwurf[k] : vmaJetzt[k]);
  const vmaSetzen = (patch) => setVmaEntwurf({ ...(vmaEntwurf || {}), ...patch });
  // La conséquence est une PHRASE ENTIÈRE, avec ses trous — jamais un collage
  // de morceaux traduits (n°163 : l'ordre des mots n'est pas le même en
  // polonais qu'en allemand, et un fragment ne se traduit pas). Même forme que
  // `FREIGABE_VERMERK_MUSTER` : le motif passe par tt(), les valeurs entrent
  // après.
  // Les quatre motifs sont écrits en toutes lettres DANS tt() : le balayage
  // i18n ne voit que les littéraux, et une clef qu'il ne voit pas ne sera
  // jamais traduite (K-1676).
  const vmaFolge = (modus, gueltigAb, lohnart) => {
    const ab = clean(gueltigAb);
    const muster = modus === "auszahlung"
      ? (ab ? tt("Ab {datum} wird der VMA als Lohnart {nr} ausgezahlt")
        : tt("Der VMA wird als Lohnart {nr} ausgezahlt"))
      : (ab ? tt("Ab {datum} wird der VMA nur noch als Hinweis gedruckt")
        : tt("Der VMA wird nur noch als Hinweis gedruckt"));
    return String(muster).replace("{datum}", ab ? berlinDatum(ab) : "")
      .replace("{nr}", String(lohnart || ""));
  };
  const vmaSpeichern = async () => {
    const regel = { modus: vmaFeld("modus"), satz: +vmaFeld("satz"),
      schwelle: +vmaFeld("schwelle"), gueltigAb: vmaFeld("gueltigAb") || "" };
    // ============================================================
    //  16.10.2026 · BUGS-947 (S164-4) — UN VMA À ZÉRO EURO NE SE POSE PAS
    //  PAR DISTRACTION.
    //
    //  Un champ vidé devient `+"" === 0`, et `normVmaRegel` accepte 0 : elle
    //  ne demande que `satz >= 0`. La boîte de confirmation annonç e alors
    //  « 0,00 €/Tag ab 8 h » — lisible, certes, mais c'est une phrase qu'on
    //  valide en lisant « ab 8 h », pas le montant. Le VMA est le seul poste
    //  EXONÉRÉ de la fiche (14,00 €/jour, ni impôt ni charges) : une règle
    //  posée à 0 € ne jette pas une erreur, elle arrête simplement de payer,
    //  et personne ne cherche la cause d'un montant qui a DISPARU. Précédent
    //  mesuré : les 910,00 € « annoncés sur six documents et versés par
    //  personne », que le BEFUND LNS-005 a payés.
    //
    //  Le mot est une clef QUI EXISTE déjà et qui porte ses cinq traductions :
    //  pas une phrase allemande de plus. Les bornes d'avant (schwelle, modus,
    //  date d'effet) ne bougent pas — elles sont tenues par `normVmaRegel`.
    // ============================================================
    if (vmaFeld("satz") === "" || !(regel.satz > 0)) {
      toast && toast(tt("Bitte Betrag angeben."), "err");
      return;
    }
    const ja = await frage({
      titel: tt("VMA-Regel ändern"),
      text: vmaFolge(regel.modus, regel.gueltigAb, vmaJetzt.lohnart),
      details: <>{tt("{satz}/Tag ab {stunden} h")
        .replace("{satz}", euro(regel.satz)).replace("{stunden}", String(regel.schwelle))}<FolgenLohnTor geste="satz" drole={drole} daten={{ ab: regel.gueltigAb, regel: { vma: { ...(sd.vma || {}), ...regel } } }} /></>,
      okLabel: vmaFolge(regel.modus, regel.gueltigAb, vmaJetzt.lohnart),
    });
    if (!ja) return;
    try {
      // La PORTE fait le droit, le mois clos, la trace et les cloches ; elle
      // écrit `state:lohnsaetze`. `schreiben` tient l'écran à jour dans le même
      // souffle — sinon la page afficherait l'ancien régime jusqu'au prochain
      // rechargement, exactement le n°431.
      await lohnRepository.vmaRegelSetzen({ regel, drole,
        schreiben: (neu) => setStammdaten({ ...sd, vma: neu }) });
      setVmaEntwurf(null);
      toast && toast(tt("VMA-Regel gespeichert"));
    } catch (e) {
      toast && toast(String((e && e.message) || e), "err");
    }
  };

  /* 14.10.2026, ANC3 — `lohn-konfig-auto` (7 cit.) : LE BLOC DE RÉGLAGE DU LOHN
     AUTOMATIQUE (v2) tout entier — les Zuschläge, la Lohnart et les paliers de
     pause, « tous nus » selon la fiche ; seule la règle VMA au milieu était
     ancrée (`lohn.vma.*`). C'est la racine de l'onglet qui les tient tous qui
     porte le nom ; les sous-blocs se visent en descendant, et la table des
     Zuschläge porte en plus son propre nom (`lohn-zuschlag-saetze`). */
  return (
    <div className="kf-lt stk" data-anker="lohn-konfig-auto">
      {/* Bloc 13 : les quatre Zuschläge du template, réglables */}<ZuschlagSaetze sd={sd} setStammdaten={setStammdaten} drole={drole} toast={toast} journal={journal} /><FeiertageListe sd={sd} setStammdaten={setStammdatenF(tt("Feiertag ändern?"))} darf={darfZ} toast={toast} journal={journal} />{/* K3-ZUSCHLAG-SAETZE (30.10.2026) : ohne lohn.zuschlaege_bearbeiten kein Schirm für die Sätze — der Server verweigert ohnehin. */}
      <fieldset data-anker="lohn-nachweis-saetze" className="zs-lesend" disabled={!darfZ} style={ZS_FS}>{!darfZ && <div className="hint">{tt(ZS_NUR_LESEN)}</div>}<section className="sec">
        <div className="sec-h"><span className="sec-n">%</span>
          <span className="sec-t">{tt("ZUSCHLÄGE ÜZ · NZ · SZ · FZ (% DES GRUNDLOHNS)")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("EINE Quelle: NZ, SZ und FZ sind die Zuschlag-Regeln selbst — sie gelten für den LOHN und den NACHWEIS zugleich. ÜZ gilt nur für den Nachweis (Überzeit folgt dem AZK-Regime). Leeres Feld = Standard der Regel.")}</div>
          <div className="st-form" style={{ marginTop: 6 }}>
            {[["uez", "ÜZ (Überzeit)"], ["nz", "NZ (Nacht)"], ["sz", "SZ (Sonntag)"], ["fz", "FZ (Feiertag)"]].map(([k, l]) => {
              /* BUGS-947 (S164-1) : NZ, SZ et FZ SONT les règles de Zuschlag.
                 La règle désactivée, il n'y a rien à écrire — et c'est le jeton
                 qui le dit, en permanence, au lieu d'un toast par lettre. */
              const ohneRegel = k !== "uez" && !regelFuer(k);
              return (
              <label key={k}>{tt(l)}
                {ohneRegel && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}
                  title={tt("ZUSCHLAG-SÄTZE")}>{tt("Regel fehlt")}</span>}
                <span className="inp-einheit"><ZahlFeld className="inp" punktIstDezimal
                  value={satzWert(k)} placeholder={String(k === "fz" ? 125 : NACHWEIS_SAETZE_STANDARD[k])}
                  title={ohneRegel ? tt("ZUSCHLAG-SÄTZE") : undefined}
                  {...spur(`ns|${k}`, "nachweis_satz_geaendert", { satz: l, einheit: "%" })}
                  onChange={(e) => setNachweisSatz(k, e.target.value)} /> <span className="inp-einheit-z">%</span></span>
              </label>);
            })}
          </div>
        </div>
      </section></fieldset>

      {/* n°104 : l'interaction Absenz × Lohn, réglable par Vertragsart */}
      {/* 14.10.2026, ANC3 — `lohn-absenzen-lohn` (15 cit.) : « la ligne d'une
          absence avec son traitement (payé / non payé) selon la Vertragsart ».
          Chaque rangée porte le nom avec sa Vertragsart à côté ; la case d'une
          absence donnée se vise par son `data-lbl`. */}
      <KondGarde an={fixK} darf={darfK} text={kondText}>{/* gros-1 n°14 : AN = Absenzen et Regeln en lecture sans le droit « lohn » */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🏖")}</span>
          <span className="sec-t">{tt("ABSENZEN & LOHN — WANN WIRD BEZAHLT? (JE VERTRAGSART)")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Standard = die vereinbarte Regel: Krank und UP (Schulung) werden NUR bei Vollzeit bezahlt; Urlaub, Feiertag und Büro immer. Jede Zelle bleibt flexibel einstellbar — Nachweis und Lohn folgen sofort. Unbezahlt bleibt trotzdem dokumentiert (Zeilen, Damier, AZK-Ist).")}</div>
          <div className="table-scroll ts-karten" style={{ marginTop: 8 }}>
            <table className="tbl absenz-tbl tbl-karten lohn-tbl">
              <thead><tr><th>{tt("Vertragsart")}</th>
                {ABSENZ_KATEGORIEN.map((z) => <th key={z.id} className="c" title={tt(z.name)}>{tt(z.kuerzel)}</th>)}
                <th className="no-print" /></tr></thead>
              <tbody>{VERTRAGS_KATALOG.map((v) => {
                const regel = (sd.absenzRegeln || {})[v.id] || {};
                const abweichend = Object.keys(regel).length > 0;
                return (<tr key={v.id} data-anker="lohn-absenzen-lohn" data-id={v.id}>
                  <td className="b">{v.label}
                    {abweichend && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>{tt("abweichend")}</span>}</td>
                  {ABSENZ_KATEGORIEN.map((z) => (
                    <td key={z.id} className="c" data-lbl={tt(z.name)}>
                      <input type="checkbox" checked={absenzBezahlt(sd, { vertrag: v.id }, z.id)}
                        title={`${v.label} · ${tt(z.name)}`}
                        onChange={(e) => {
                          // n°226 : la case qui décide si l'Urlaub d'un contrat
                          // est payé dit qui l'a tournée.
                          //
                          //  16.10.2026 · BUGS-947 (S164-5) — MAIS APRÈS LA
                          //  RÈGLE, PAS AVANT. Le témoin partait d'abord et ne
                          //  dépendait de rien : une écriture qui échoue —
                          //  `setStammdaten` est la porte des Stammdaten, elle
                          //  passe par le réseau — laissait dans le Verlauf un
                          //  « unbezahlt → bezahlt » que la règle de paie
                          //  n'avait pas suivi. C'est la leçon déjà écrite pour
                          //  `setKonfig` : « un témoin ne précède pas le fait »,
                          //  et cette case-ci décide si l'Urlaub d'un contrat
                          //  est PAYÉ — des euros, pas un affichage.
                          const vorher = absenzBezahlt(sd, { vertrag: v.id }, z.id)
                            ? "bezahlt" : "unbezahlt";
                          if (fixK) { const an = e.target.checked; geprueftSchreiben(setAbsenzRegel(v.id, z.id, an), (f) => ((f.absenzRegeln || {})[v.id] || {})[z.id] === an, { toast, was: tt("Absenzen"), ok: () => journal("absenz_regel_geaendert", { vertragsart: v.label, kategorie: z.name }, vorher, an ? "bezahlt" : "unbezahlt") }); return; }   // gros-1 n°7
                          setAbsenzRegel(v.id, z.id, e.target.checked);
                          journal("absenz_regel_geaendert", { vertragsart: v.label, kategorie: z.name },
                            vorher, e.target.checked ? "bezahlt" : "unbezahlt");
                        }} />
                    </td>))}
                  <td className="no-print">{abweichend &&
                    <button className="linkbtn" onClick={() => {
                      // S164-5, même geste : la règle d'abord, le témoin ensuite.
                      if (fixK) { geprueftSchreiben(absenzStandard(v.id), (f) => !(f.absenzRegeln || {})[v.id], { toast, was: tt("Standard"), ok: () => journal("absenz_regeln_standard", { vertragsart: v.label }, "abweichend", "Standard") }); return; }   // gros-1 n°7
                      absenzStandard(v.id);
                      journal("absenz_regeln_standard", { vertragsart: v.label }, "abweichend", "Standard");
                    }}>{tt("Standard")}</button>}</td>
                </tr>);
              })}</tbody>
            </table>
          </div>
          {/* B-05 (K1E-16) : à partir de quand la règle UP (Schulung NUR bei Vollzeit
              bezahlt, unbezahlte UP nicht im AZK-Ist) vaut. Un mois d'avant garde
              l'ancienne règle, même recalculé. */}
          <div className="st-form" data-testid="lohn-up-regel-ab-block" style={{ marginTop: 12 }}>
            <label>{tt("UP-Regel (Schulung) gilt ab")}
              <GeduldigesFeld className="inp" type="date" data-testid="lohn-up-regel-ab"
                value={upRegelAb(sd)}
                pruefen={(v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "").trim()) ? "" : "Bitte ein Datum eingeben")}
                onCommit={(v) => upRegelAbSetzen(sd, setStammdatenF(tt("UP-Regel ab diesem Tag?")), journal, v, toast)} />
            </label>
          </div>
          <div className="hint" style={{ marginTop: 4 }}>{tt("Die Regel „UP nur bei Vollzeit bezahlt, unbezahlte UP nicht im AZK-Ist“ gilt für Monate, die am oder nach diesem Tag beginnen. Frühere Monate rechnen weiter mit der alten Regel (UP für alle bezahlt und im AZK-Ist), auch wenn sie neu gerechnet werden. Standard: 01.11.2026.")}</div>
          {/* 27.10.2026 · R3.2 F1 — décision du propriétaire : une ALTERNATIVE que la
              Lohnbuchhaltung active ou non ; le standard reste 8 h × Grundlohn. */}
          <div className="urlaubsentgelt-wahl" data-anker="lohn-urlaubsentgelt" style={{ marginTop: 12 }}>
            <b>{tt("Urlaubsentgelt — womit wird ein Urlaubstag bezahlt?")}</b>
            {/* 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber, Foto 5) : deux options en texte courant → deux cartes de choix (kf-item, la choisie liserée bleu). */}
            <div className="kf-liste ganz" style={{ marginTop: 8 }}>
              <label className={"kf-item" + (!urlaubsentgelt13Wochen(sd) ? " blau" : "")} style={{ flexDirection: "row", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                <input type="radio" name="urlaubsentgelt" checked={!urlaubsentgelt13Wochen(sd)}
                  onChange={() => urlaubsentgeltSetzen(false)} />
                <span className="kf-item-t"><b>{tt("Standard: 8 Std. × Grundlohn")}</b><br /><span className="fns">{tt("ein Urlaubstag wird wie ein normaler Arbeitstag ohne Zuschläge bezahlt (Grundlohn am Urlaubstag).")}</span></span>
              </label>
              <label className={"kf-item" + (urlaubsentgelt13Wochen(sd) ? " blau" : "")} style={{ flexDirection: "row", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                <input type="radio" name="urlaubsentgelt" checked={urlaubsentgelt13Wochen(sd)} onChange={() => urlaubsentgeltSetzen(true)} />
                <span className="kf-item-t"><b>{tt("Durchschnitt der letzten 13 Wochen (§ 11 BUrlG)")}</b><br /><span className="fns">{tt("der Stundensatz eines Urlaubstags ist der durchschnittliche Verdienst pro bezahlter Stunde in den 13 Wochen vor Urlaubsbeginn: Grundlohn plus regelmäßige Zuschläge (Nacht, Sonntag, Feiertag), ohne Überstunden. Bezahlt werden weiter 8 Std. pro Urlaubstag. Nie weniger als der Grundlohn; ohne Einsätze in den 13 Wochen gilt der Grundlohn.")}</span></span>
              </label>
            </div>
            <div className="hint" style={{ marginTop: 4 }}>{tt("Beispiel: Grundlohn 18 €/Std., in den 13 Wochen davor viele Nachtschichten — Durchschnitt 21 €/Std. Standard: 8 × 18 € = 144 € pro Urlaubstag. Durchschnitt: 8 × 21 € = 168 € pro Urlaubstag. Die Zahl der Urlaubstage auf dem Urlaubskonto ändert sich dadurch nicht.")}</div>
          </div><AzkAuszahlungFelder sd={sd} setStammdaten={setStammdatenF(tt("AZK-Regel ändern?"))} journal={journal} /><VmaAussendienstFeld sd={sd} setStammdaten={setStammdatenF(tt("VMA Außendienst ändern?"))} journal={journal} toast={toast} /><ArbeitgeberAnteilFeld sd={sd} setStammdaten={setStammdaten} journal={journal} toast={toast} />{/* 31.10.2026 · B-13 (K1E-17) : AZK-Abbau bezahlt / auch ohne Guthaben / Aufbau ausgezahlt (alle Std AUS) / gilt ab (Std 01.11.2026) — der Lohn-Manager entscheidet */}
        </div>
      </section>

      {/* Réglages automatiques v2 */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚙")}</span>
          <span className="sec-t">{tt("AUTOMATISCHER LOHN — REGELN")}</span></div>
        <div className="sec-b">
          <div className="st-form" ref={formMarke}>
            {/* D1, 26.10.2026 — décision de Proprietaire : « jamais de Zuschläge » sur un Ausfall bezahlt. La case
                « Ausfall (bezahlt): Zuschläge einrechnen » est RETIRÉE : à partir du 01.10.2026 le moteur ne l'écoute
                plus (lib/lohn.js#ausfallZuschlagAltRecht) ; la valeur rangée ne vaut que pour les mois déjà payés. */}
            <label className="chk"><input type="checkbox" data-anker="lohn.konfig.nurBestaetigt" checked={!!konfig.nurBestaetigt}
              onChange={(e) => konfigGefragt({ nurBestaetigt: e.target.checked })} />
              {tt("Nur bestätigte Stunden zählen (grün)")}</label>
            <label>{tt("Brutto-Rundung")}
              <JosanWahl className="inp" data-anker="lohn.konfig.rundung" value={konfig.rundung} onChange={(e) => konfigGefragt({ rundung: e.target.value })}>
                <option value="none">{tt("keine")}</option>
                <option value="cent">{tt("auf Cent")}</option>
                <option value="euro">{tt("auf Euro")}</option>
              </JosanWahl>
            </label>
            {/* ============================================================
                WORTLAUT 249 (29.09.2026) — CE CHAMP CRIAIT À CHAQUE TOUCHE.
                `onChange` appelait `setKonfig` : une écriture au serveur ET
                un « Konditionen gespeichert » PAR LETTRE (trois bulles pour
                « 40 »), et un « Konditionen nicht gespeichert » par lettre
                hors ligne. Pire : `+e.target.value` rendait 0 pour un champ
                vidé — un zéro que personne n'a tapé, posé sur la règle qui
                décide des heures cibles de la maison.
                Le champ attend maintenant la fin du nombre : il garde le
                texte, juge à la sortie (ou sur Entrée) et n'écrit qu'une
                fois. Vidé, il reste vide (`zahlWert` rend "", jamais 0).
                LA PORTE N'A PAS FAIBLI : un nombre négatif ou au-delà de 168
                heures est refusé comme avant — une fois, avec son motif.
                ============================================================ */}
            <label>{tt("Ziel-Wochenstunden")}
              <GeduldigesFeld className="inp" type="text" inputMode="decimal" key={`ziel-${(zielEntwurf && zielEntwurf.nr) || 0}`} entwurf={zielEntwurf ? zielEntwurf.text : null}
                ankerName="lohn-ziel-wochenstunden"
                value={konfig.zielStundenWoche ?? ""}
                pruefen={(v) => zahlUrteil(v, { min: 0, max: 168, motiv: "Bitte eine Zahl eingeben — Stunden pro Woche" })}
                /* BUGS-947 (S164-6) : plus de `spur` ici — la trace est écrite
                   par `setKonfig`, donc seulement si l'écriture a tenu. */
                onCommit={(v) => setKonfig({ zielStundenWoche: zahlWert(v) }, v)} />
            </label>
          </div>
          <div className="hint">{tt("Ausfall (bezahlt) zählt die geplanten Stunden; storniert und Ausfall (unbezahlt/offen) zählen nicht.")}</div>
        </div>
      </section>
      </KondGarde>

      {/* Stundensätze je Funktion */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">€/h</span>
          <span className="sec-t">{tt("STUNDENSÄTZE (BRUTTO €/H) — JE MITARBEITER & FUNKTION")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage des automatischen Lohns.")}</div>
          <div className="hint" role="note" data-testid="kond-saetze-nur-lesen">🔒 {tt("Nur lesen — Stundensätze werden unter „Stundenlöhne“ geändert, mit „gültig ab“.")}
            {goto && <button type="button" className="btn-ghost sm" style={{ marginLeft: 8 }} data-testid="kond-saetze-zum-editor"
              onClick={() => goto("loehne")}>{tt("Zu den Stundenlöhnen")}</button>}</div>
          <StundensatzAbweichungen sd={sd} />
          {/* INHABER 30.10.2026 — die Matrix liest „Stundenlöhne“ (gültig ab) über `matrixZelle`
              und denselben Store LOHN_KONDITIONEN_QK : nach dem Speichern ohne Neuladen.
              24.09.2026 (VT2609, BE|lohn|lohn-stundenloehne) : unter dem Namen die Funktionen,
              die DIESER Mitarbeiter ausübt (Verwaltung › Unterlagenkasten). */}
            {/* 03.09.2026 (17 h) — LE MÊME ACTE SOUS DEUX CLÉS, C'EST FINI.
                `legacy/App.jsx` (l.6506 / l.6522, l'écran jumeau des Stammdaten)
                écrit `grundlohn_geaendert` / `fester_stundensatz_geaendert` depuis
                16 h ; cet onglet-ci gardait l'orthographe à ESPACE du 17.08. Un
                code de journal est une CLÉ (filtre d'écran, export, `aktionRepli`
                qui déplie `_` en espace), pas une phrase : deux clés pour un acte
                coupaient le filtre du Verlauf en deux. Les formes à espace
                rejoignent AKTION_HISTORISCH (verlauf/aktionen.js) — le journal de
                production en porte, elles restent lisibles pour toujours. */}
          <StundensatzMatrix sd={sd} funktionenVonMa={(m) => funktionenVon(m, vwQ.data && vwQ.data.maFunktionen)} />
          {/* ============================================================
              INHABER 30.10.2026 (K1-LOHN-STUNDENLOHN) — CE QUE LA MATRICE LIT.
              Avant : `sd.loehne` brut (la vieille matrice), « · » pour un taux
              hérité, aucune version datée, aucun abonnement à
              LOHN_KONDITIONEN_QK — l'écran ne bougeait pas après un
              enregistrement sous « Stundenlöhne ». La paie, elle, lisait déjà
              le taux du jour (`sdZumTag` → `loehneAm`), case par case.
              Maintenant : chaque case vient de `matrixZelle` (stundensatz.js),
              la même lecture que la paie — « 15 (Std.) » gris quand le taux
              est hérité, « 0 € » marqué quand un vrai zéro est saisi, « · »
              seulement sans aucun taux. Rien n'est écrit d'ici ; les écarts
              entre vieille matrice et « Stundenlöhne » sont listés au-dessus,
              en lecture seule (`StundensatzAbweichungen`).
              ============================================================ */}
        </div>
      </section>

      {/* Zuschlag-Sätze */}
      {/* 14.10.2026, ANC3 — `lohn-zuschlag-saetze` (1 cit.) : les taux de Zuschlag
          (Bezeichnung, Prozent, Typ, Nacht, Feiertage) et la Lohnart DATEV, tous
          nus. */}
      <fieldset className="zs-lesend" disabled={!darfZ} style={ZS_FS}>{!darfZ && <div className="hint">{tt(ZS_NUR_LESEN)}</div>}<section className="sec" data-anker="lohn-zuschlag-saetze">
        <div className="sec-h"><span className="sec-n">%</span>
          <span className="sec-t">{tt("ZUSCHLAG-SÄTZE")}</span></div>
        <div className="sec-b">
          <div className="tbl-wrap ts-karten"><table className="tbl tbl-karten lohn-tbl">
            <thead><tr>
              <th>{tt("Aktiv")}</th><th>{tt("Bezeichnung")}</th><th className="r">{tt("Prozent")}</th>
              <th>{tt("Typ")}</th><th className="r">{tt("von")}</th><th className="r">{tt("bis")}</th>
              <th>{tt("gültig ab")}</th>
              <th className="r">{tt("Lohnart")}</th>
            </tr></thead>
            <tbody>{regeln.map((r, i) => (
              <tr key={r.id || i}>
                <td data-lbl={tt("Aktiv")}><input type="checkbox" checked={!!r.aktiv} onChange={(e) => {
                  if (fixK) { const an = e.target.checked; geprueftSchreiben(setRegel(i, { aktiv: an }), (f) => !!regelVon(f, r, i).aktiv === an, { toast, was: tt("Aktiv"), ok: () => journal("zuschlag_regel_geaendert", { regel: r.name || "—", feld: "aktiv" }, r.aktiv ? "an" : "aus", an ? "an" : "aus") }); return; }   // gros-1 n°7
                  journal("zuschlag_regel_geaendert", { regel: r.name || "—", feld: "aktiv" },
                    r.aktiv ? "an" : "aus", e.target.checked ? "an" : "aus");
                  setRegel(i, { aktiv: e.target.checked });
                }} /></td>
                {/* 04.09.2026 — RÈGLE (3) / audit-felder R8 : les largeurs de la
                    maison, en `ch`, à la place de sept nombres en px tous
                    différents. Sous 390 px la règle `.inp[class*="w-"]` les
                    ramène à 100 % : plus rien ne déborde de sa cellule. */}
                <td data-lbl={tt("Bezeichnung")}><input className="inp cell w-kurz" value={r.name || ""}
                  {...spur(`zr|${r.id || i}|name`, "zuschlag_regel_geaendert", { regel: r.name || "—", feld: "name" })}
                  onChange={(e) => setRegel(i, { name: e.target.value })} /></td>
                {/* ============================================================
                    16.10.2026 · BUGS-947 (S164-7) — UN CHAMP VIDÉ N'EST PAS
                    « ZÉRO POUR CENT ».
                    `+""` vaut 0, et le magasin enregistrait donc une DÉCISION
                    (« cette règle paie 0 % ») là où l'utilisateur effaçait
                    simplement un chiffre pour en taper un autre. Le voisin
                    immédiat de cet écran — `setNachweisSatz`, trente lignes
                    plus haut — répond déjà à cette question : « leeres Feld =
                    Standard der Regel ». Ici, le vide reste le VIDE : c'est la
                    seule écriture qui ne prête pas à l'homme une intention
                    qu'il n'a pas eue, et le champ peut encore être effacé pour
                    être retapé.
                    ET LE ZÉRO SILENCIEUX CESSE DE L'ÊTRE : une règle ACTIVE dont
                    le pourcentage est vide ou nul ne paie rien (`lib/lohn.js`
                    l.544 : `if(!r.aktiv||!(+r.proz))continue`), et le jeton
                    ambre le dit à côté du champ. Sans lui, une nuit de
                    dimanche sortait à 0,00 € de Zuschlag avec une règle
                    cochée « Aktiv » en face — le contraire de ce que l'écran
                    montrait.
                    ============================================================ */}
                <td className="r" data-lbl={tt("Prozent")}><ZahlFeld className="inp cell w-menge" punktIstDezimal value={r.proz ?? ""}
                  {...spur(`zr|${r.id || i}|proz`, "zuschlag_regel_geaendert", { regel: r.name || "—", feld: "prozent" })}
                  onChange={(e) => setRegel(i, { proz: e.target.value === "" ? "" : +e.target.value })} /> %
                  {!!r.aktiv && !(+r.proz) && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}
                    title={tt("Aktiv")}>0 %</span>}</td>
                <td data-lbl={tt("Typ")}>{r.typ === "nacht" ? tt("Nacht (Zeitfenster)") : r.typ === "feiertag" ? tt("Feiertage") : r.typ === "tag" ? tt("Wochentag(e)") : tt("Immer")}</td>
                <td className="r" data-lbl={tt("von")}>{r.typ === "nacht" ? <input className="inp cell w-zeit num" value={r.von || ""}
                  {...spur(`zr|${r.id || i}|von`, "zuschlag_regel_geaendert", { regel: r.name || "—", feld: "von" })}
                  onChange={(e) => setRegel(i, { von: e.target.value })} /> : "—"}</td>
                <td className="r" data-lbl={tt("bis")}>{r.typ === "nacht" ? <input className="inp cell w-zeit num" value={r.bis || ""}
                  {...spur(`zr|${r.id || i}|bis`, "zuschlag_regel_geaendert", { regel: r.name || "—", feld: "bis" })}
                  onChange={(e) => setRegel(i, { bis: e.target.value })} /> : "—"}</td>
                {/* 05.09.2026 · DÉCISION 3 — LA DATE D'EFFET DE LA RÈGLE.
                    « Champ « gültig ab » par règle ; un mois clos garde ses
                    valeurs. » Le champ existe des DEUX côtés : l'éditeur
                    Stammdaten (legacy) et celui-ci écrivent la MÊME règle, et
                    une date posée d'un côté qui resterait invisible de l'autre
                    serait pire que pas de date du tout — on la modifierait
                    sans la voir. Vide = depuis toujours : aucune règle
                    existante n'en reçoit une, aucun euro déjà payé ne bouge.
                    Le jugement est à la date de la SCHICHT (lib/lohn.js#
                    regelGiltAm), pas à celle du jour où l'on ouvre l'écran. */}
                <td data-lbl={tt("gültig ab")}><DatumFeld className="inp cell" value={gueltigAbVon(r)}
                  aria-label={tt("gültig ab")}
                  title={tt("Leer = seit jeher. Eine Schicht wird nach der Regel bewertet, die an ihrem Tag gilt.")}
                  onChange={(e) => {
                    if (fixK) { const w = e.target.value; const vorher = gueltigAbVon(r); geprueftSchreiben(setRegel(i, { gueltigAb: w }), (f) => (regelVon(f, r, i).gueltigAb || "") === (w || ""), { toast, was: tt("gültig ab"), ok: () => journal("zuschlag_regel_geaendert", { regel: r.name || "—", feld: "gültig ab" }, vorher, w) }); return; }   // gros-1 n°7
                    journal("zuschlag_regel_geaendert", { regel: r.name || "—", feld: "gültig ab" },
                      gueltigAbVon(r), e.target.value);
                    setRegel(i, { gueltigAb: e.target.value });
                  }} />
                  {gueltigAbVon(r) && !regelGiltAm(r, new Date())
                    && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>{tt("noch nicht in Kraft")}</span>}</td>
                {/* Wortlaut 159 ③ : SAISISSABLE — le Steuerberater posera ses
                    propres numéros. La saisie n'est jamais refusée ; si deux
                    règles portent le même numéro, l'écran le NOMME (n°287). */}
                <td className="r" data-lbl={tt("Lohnart")}><input className="inp cell w-menge" type="number" step="1"
                  value={lohnartFuerRegel(r, i)}
                  {...spur(`zr|${r.id || i}|lohnart`, "zuschlag_regel_geaendert", { regel: r.name || "—", feld: "DATEV-Lohnart" })}
                  onChange={(e) => setRegel(i, { lohnart: e.target.value === "" ? "" : +e.target.value })} />
                  {kollidiert(r, i) && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>{tt("Nummer doppelt vergeben")}</span>}</td>
              </tr>
            ))}</tbody></table></div>
          {entwurf && entwurf.regeln && <RegelEntwurf regel={{ zuschlaege: { ...(sd.zuschlaege || {}), regeln: entwurf.regeln } }} drole={drole} laeuft={entwurfLaeuft} onSpeichern={regelnSpeichern} onVerwerfen={() => setEntwurf((x) => (x && x.pausen ? { pausen: x.pausen } : null))} />}
          <div className="hint">{tt("Nacht = Zeitfenster (z. B. 22:00–06:00) · Sonntag/Samstag/Feiertag nach Wochentag bzw. Feiertagsliste.")}</div>
          <div className="hint">{tt("Lohnart = die DATEV-Nummer dieses Zuschlags. Voreinstellung bei der Anlage: 8100 + Rang der Regel. Einmal gesetzt, ändert sie sich nie mehr von selbst — weder wenn eine andere Regel deaktiviert oder gelöscht wird, noch wenn sich die Reihenfolge ändert. Der Steuerberater kann seine eigenen Nummern eintragen.")}</div>
        </div>
      </section></fieldset>

      {/* BEFUND LNS-005 : le VMA — versé, ou seulement imprimé. */}
      <fieldset className="zs-lesend" disabled={!darfZ} style={ZS_FS}>{!darfZ && <div className="hint">{tt(ZS_NUR_LESEN)}</div>}<section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🍽")}</span>
          <span className="sec-t">{tt("VERPFLEGUNGSMEHRAUFWAND (VMA)")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Der VMA wird pro Tag ab der eingestellten Schwelle NETTO-Stunden fällig. Zwei Möglichkeiten, und das Haus entscheidet: als eigene Lohnart auszahlen (steuerfrei, ohne Zuschlag, ohne AZK — er erscheint in Auszahlung, DATEV, CSV und in den Lohnkosten der Baustelle), oder nur als Hinweis auf dem Nachweis drucken (dann zählt er NICHT in Lohnkosten-Gesamt). Voreinstellung: nur Hinweis — kein Euro bewegt sich ohne diese Entscheidung.")}</div>
          <div className="st-form" style={{ marginTop: 6 }}>
            <label>{tt("Regelung")}
              <JosanWahl className="inp" data-anker="lohn.vma.modus" value={vmaFeld("modus")}
                onChange={(e) => vmaSetzen({ modus: e.target.value })}>
                <option value="auszahlung">{tt("als Lohnart auszahlen")}</option>
                <option value="hinweis">{tt("nur als Hinweis auf dem Nachweis")}</option>
              </JosanWahl>
            </label>
            <label>{tt("Satz")}
              <ZahlFeld className="inp" punktIstDezimal data-anker="lohn.vma.satz" value={vmaFeld("satz")}
                onChange={(e) => vmaSetzen({ satz: e.target.value })} /> €
            </label>
            <label>{tt("Schwelle")}
              <ZahlFeld className="inp" punktIstDezimal data-anker="lohn.vma.schwelle" value={vmaFeld("schwelle")}
                onChange={(e) => vmaSetzen({ schwelle: e.target.value })} /> h
            </label>
            <label>{tt("gültig ab")}
              <DatumFeld className="inp" value={vmaFeld("gueltigAb") || ""}
                aria-label={tt("gültig ab")}
                title={tt("Leer = seit jeher. Eine Schicht wird nach der Regel bewertet, die an ihrem Tag gilt.")}
                onChange={(e) => vmaSetzen({ gueltigAb: e.target.value })} data-anker="lohn.vma.gueltigAb" />
            </label>
          </div>
          <div className="hint" style={{ marginTop: 6 }}>
            {vmaFolge(vmaFeld("modus"), vmaFeld("gueltigAb"), vmaJetzt.lohnart)}
            {vmaJetzt.gueltigAb && !vmaJetzt.inKraft
              && <span className="wchip amber" style={{ marginLeft: 6, color: AMBER_LESBAR }}>{tt("noch nicht in Kraft")}</span>}
          </div>
          {/* S38 (11.09.2026) — le bouton gris ne disait pas s'il manquait un
              droit ou une modification. Il n'en manque aucun : il n'y a
              simplement rien de changé à enregistrer. */}
          <button className="btn" data-anker="lohn.vma.speichern" style={{ marginTop: 8 }} disabled={!vmaEntwurf || !darfLohnsaetzePflegen(drole)}
            title={!darfLohnsaetzePflegen(drole) ? vmaRechtText() : vmaEntwurf ? "" : tt("Keine Änderung zu speichern")}
            onClick={vmaSpeichern}>{tt("VMA-Regel speichern")}</button>
        </div>
      </section></fieldset>

      {/* Pausenregeln */}
      <PfaendungLohnart sd={sd} drole={drole} toast={toast} /><KondGarde an={fixK} darf={darfK} text={kondText}>{/* gros-1 n°14 */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⏸")}</span>
          <span className="sec-t">{tt("PAUSENREGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Ab X Stunden Arbeit → Y Minuten Pause (wird von den Netto-Stunden abgezogen).")}</div>
          {/* ronde RESPONSIVE : `.tbl.schmal` remplace le maxWidth de 420 px —
              une largeur nommee qui retombe a 100 % sous 620 px. */}
          <div className="tbl-wrap ts-karten"><table className="tbl schmal tbl-karten lohn-tbl">
            <thead><tr><th className="r">{tt("ab Std.")}</th><th className="r">{tt("Pause (Min.)")}</th><th /></tr></thead>
            <tbody>{pausen.map((p, i) => (
              <tr key={i}>
                <td className="r" data-lbl={tt("ab Std.")}><ZahlFeld className="inp cell w-menge" punktIstDezimal value={p.h ?? ""}
                  {...spur(`p|${i}|h`, "pausenregel_geaendert", { stufe: String(i + 1), feld: "ab Std." })}
                  onChange={(e) => setPause(i, "h", e.target.value)} /></td>
                <td className="r" data-lbl={tt("Pause (Min.)")}><ZahlFeld className="inp cell w-menge" nachkomma={0} min="0" value={p.min ?? ""}
                  {...spur(`p|${i}|min`, "pausenregel_geaendert", { stufe: String(i + 1), feld: "Pause (Min.)" })}
                  onChange={(e) => setPause(i, "min", e.target.value)} /></td>
                <td className="r"><button className="btn ghost sm" onClick={() => {
                  if (fixK) { const arr = pausen.filter((_, j) => j !== i); geprueftSchreiben(delPause(i), (f) => JSON.stringify(f.pausenregel || null) === JSON.stringify(arr), { toast, was: tt("PAUSENREGELN"), ok: () => journal("pausenregel_stufe_entfernt", { stufe: String(i + 1) }, `${p.h}h → ${p.min}min`, "—") }); return; }   // gros-1 n°7
                  journal("pausenregel_stufe_entfernt", { stufe: String(i + 1) }, `${p.h}h → ${p.min}min`, "—");
                  delPause(i);
                }}>✕</button></td>
              </tr>
            ))}</tbody></table></div>
          {entwurf && entwurf.pausen && <RegelEntwurf regel={{ pausenregel: entwurf.pausen }} drole={drole} laeuft={entwurfLaeuft} onSpeichern={pausenSpeichern} onVerwerfen={() => setEntwurf((x) => (x && x.regeln ? { regeln: x.regeln } : null))} />}
          <button className="btn" onClick={() => {
            if (fixK) { const arr = [...pausen, { h: 0, min: 0 }]; geprueftSchreiben(addPause(), (f) => JSON.stringify(f.pausenregel || null) === JSON.stringify(arr), { toast, was: tt("PAUSENREGELN"), ok: () => journal("pausenregel_stufe_hinzugefuegt", { stufe: String(pausen.length + 1) }, "—", "0h → 0min") }); return; }   // gros-1 n°7
            journal("pausenregel_stufe_hinzugefuegt", { stufe: String(pausen.length + 1) }, "—", "0h → 0min");
            addPause();
          }}>{tt("+ Stufe hinzufügen")}</button>
        </div>
      </section>
      </KondGarde>
    </div>
  );
}

// B-05 (K1E-16, K1-Entscheide 31.10.2026) : le Stichtag de la règle UP
// (QCM B3/W1I.5) — réglé dans Konditionen par le Lohn-Manager ; la règle
// d'abord, le témoin ensuite (S164-5). Le standard (01.11.2026) n'est pas rangé.
function upRegelAbSetzen(sd, setStammdaten, journal, wert, toast = null) {
  const neuWert = String(wert || "").trim(); const vorher = upRegelAb(sd);
  if (!neuWert || neuWert === vorher) return;
  const neu = { ...sd }; if (neuWert === UP_REGEL_AB_STANDARD) delete neu.upRegelAb; else neu.upRegelAb = neuWert;
  geprueftSchreiben(setStammdaten(neu), (f) => upRegelAb(f) === neuWert, { toast, was: tt("UP-Regel (Schulung) gilt ab"), ok: () => journal("up_regel_ab_geaendert", { regel: "UP-Regel (Schulung) gilt ab" }, vorher, neuWert) });   // L21 (M1.ba-03b)
  // (L21 : sans relecture, le journal disait « geändert » même quand le serveur n'avait rien écrit)
}

// ============================================================
//  Écran — onglets internes
// ============================================================
export default function LohnBereich({ data, ist = {}, setStammdaten, mutiereStammdaten = null, toast, drole, goto, onZiel, lnState = {}, rechnreg = null, setRechnreg = null, kontoId = null,   // G1 (Proprietaire 09.11.2026) : le Rechnungsausgang, importé par Lohn chaque mois (onglet Büro)
  // 07.10.2026 · SMART v2, lot J : `onVorschau(quellen)` — voir MonatTab.
  onVorschau = null,
  // I1 · update 16 : la carte des Befunds descend de App.jsx avec le sidecar
  // (`state:zeitbefunde`). Sans elle, cet ecran paie la PROPOSITION du systeme
  // pendant que la Zeiterfassung montre le DECOMPTE — deux verites pour un
  // mois de paie (rapport E4, « ce qui reste ouvert » n°1).
  befund = null,
  // W3f · 27.10.2026 — n°60 « Raccourcis » : une cible d'onglet venue de
  // l'hôte (`{ tab, t }`, voir lib/navigation/kurzwege.js). Le lien
  // « In Konditionen bearbeiten » des écrans en lecture seule y mène.
  tabZiel = null, wer = null }) {
  const sd = data.stammdaten;
  // R3.4 Lohn-Perf : la Lohn-Konfig part la PREMIÈRE. Elle garde le squelette ;
  // mesurée, elle partait 7e, derrière les lectures du mois, et attendait une
  // connexion libre (6 par hôte) : 250 ms de squelette en plus.
  const qcKonfig = useQueryClient(); useEffect(() => { qcKonfig.prefetchQuery(LOHN_KONFIG_Q); }, [qcKonfig]);
  const kf = useLohnKonfig(); const sfall = useLohnSonderfaelle(); const sonderfaelle = sfall.karte ?? undefined;   // R3.3 : la carte des Sonderfaelle du plancher de 8 h, lue ICI aussi — sans elle, Lohn-Monat, Verlauf, Nachweis et DATEV du module payaient le plancher les jours Sonderfall tant que l écran legacy n avait pas été ouvert
  // Bloc 15 : l'Einsatzleitung accède au SUIVI Büro/Baustelle — et à rien
  // d'autre du module Lohn (pas de Nachweis, Abzüge, Klärung, Konditionen).
  //
  // 01.10.2026 · LE QUALITÄTSMANAGEMENT Y ENTRE, et la raison est mesurée.
  // Proprietaire lui a ouvert la paie en LECTURE (clause 309 : « nn il doit lire
  // ca..pour pouvoir signaler quand linfo est manquante »), donc il voit cet
  // écran. Mais le Prüfassistent complet envoie vers la Durchführung, les
  // Bestätigungen et le carburant, trois écrans que des cloisonnements décidés
  // lui ferment : son panneau promettrait des clics qui ne font rien, et le
  // banc `pruefassistent.erreichbar` l'a mesuré avant moi. Le suivi, lui, est
  // exactement ce qu'il lui faut : c'est là qu'un taux manquant s'affiche.
  //
  // LA LISTE EST NOMMÉE ICI ET LUE À CETTE SOURCE par le banc : une liste
  // recopiée dans un test cesse d'être vraie au premier changement.
  const nurSuivi = NUR_SUIVI_ROLLEN.includes(drole);
  const [seg, setSeg] = useState(nurSuivi ? "buero" : "monat"); const [segStart] = useState(() => lohnSegmentStart(nurSuivi)); const [segGeladen, setSegGeladen] = useState(false); if (!segGeladen) { setSegGeladen(true); if (segStart !== seg) setSeg(segStart); } useEffect(() => { if (!nurSuivi) lohnSegmentMerken(seg); }, [seg, nurSuivi]); /* P32 (16-K4) : le dernier segment, par appareil — AUS lohn:segment_merken = le défaut d'avant, rien écrit */ const [lohnMonat, setLohnMonat] = useState(() => lohnMonatWunsch()); const mGeteilt = monatGeteiltProps(lohnMonat, setLohnMonat);   // P28 (16-M1) : UN mois pour Monat, Nachweis, Büro, Klärung (contexte) — AUS : {}
  const [zielT, setZielT] = useState(() => Symbol("ungesehen")); const zielJetzt = tabZiel && tabZiel.t; if (zielJetzt !== zielT) { setZielT(zielJetzt); if (tabZiel && tabZiel.tab && !nurSuivi) setSeg(tabZiel.tab); }   // R355 (5) : derselbe Auslöser wie der frühere Effect (`tabZiel.t`), aber beim Rendern angeglichen — kein synchrones setState im Effect (react-hooks/set-state-in-effect)
  // Bloc 11 (mission 48) : « Ajoute une recherche globale par Mitarbeiter
  // dans tout le module Lohn » — UN champ, valable pour TOUS les onglets
  // (Lohn-Monat, Verlauf, Nachweis/AZK, Büro, Abzüge/corrections).
  const [suche, setSuche] = useState("");

  // 04.11.2026 · AUD-D16-G5-012/-013 : les Einsätze de la paie viennent de
  // `lohnEinsaetzeAus` — la même fonction que la sous-vue de l'App ; elle écarte
  // aussi « Kein Bestellung », remarque de la Dispo écrite comme un nom.
  const durchStand = useDurchfuehrungStand(); const einsaetzeRoh = useMemo(() => lohnEinsaetzeAus(data, durchStand), [data, durchStand]);

  // ============================================================
  //  05.09.2026 · KONF2 · S06 — LES JOURNÉES DE CHANTIER, PAS LES NOMS.
  //
  //  `einsaetze` (au-dessus) ne connaît que les postes PORTÉS PAR UN NOM :
  //  `weekEinsaetze` écarte en silence tout poste vide. La clôture du mois
  //  s'en servait comme SEUL annuaire des Leistungsnachweise — et ne voyait
  //  donc jamais un Nachweis posé sur une journée que plus personne ne porte
  //  au plan. Voici la seconde liste, celle des JOURNÉES : `blockDays` est la
  //  définition maison du « jour de chantier actif » (uhrzeit | kunde | anr),
  //  la même que celle du dépôt (`zielBefund`) et de la table des LN.
  //
  //  Les jours `Storniert` restent dehors — n°116, un jour annulé ne doit
  //  plus rien, et l'inclure interdirait pour toujours de fermer le mois.
  // ============================================================
  const nachweisTage = useMemo(
    () => (data.weeks || []).flatMap((w) => blockDays(w)
      .filter((x) => clean(x.status) !== "Storniert")
      .map((x) => ({ key: `${w.tag}|${x.block}|${x.tag}`, date: dayDate(w.monday, x.tag) }))
      .filter((x) => x.date)),
    [data]
  );

  // ============================================================
  //  SCÉNARIO S011 (campagne 150, 08.08) — LE VERROU S'OUVRAIT AU LIEU DE
  //  SE FERMER, ET IL PAYAIT.
  //
  //  Deux défauts qui se cachaient l'un l'autre.
  //
  //  ① La case affichée et la règle appliquée ne lisaient pas la même
  //     chose. `normLohnKonfig` pose le défaut à VRAI (`x.nurBestaetigt
  //     !== false`) ; ces deux lignes lisaient `kf.konfig` BRUT. Sur une
  //     configuration vide — le cas d'une entreprise qui n'a rien réglé —
  //     la valeur est `undefined` : la requête n'était jamais activée.
  //
  //  ② Et `zaehltMit` (logic.js) écrit `if (K.nurBestaetigt && statusMap
  //     && …)`. Sans carte, la condition entière tombe : la porte de
  //     confirmation ne s'applique plus et TOUT est payé. Le garde-fou
  //     échouait EN S'OUVRANT — sur de l'argent.
  //
  //  Mesuré sur le staging : Carla Offen n'avait rien confirmé. Le
  //  Wochenplan l'excluait (51:45 h sur 60:00), le Cockpit la comptait
  //  comme non confirmée — et la paie lui versait 115,50 €.
  //
  //  On normalise une fois, et la carte existe TOUJOURS quand l'option est
  //  active : tant que les confirmations ne sont pas chargées, chacun vaut
  //  « offen » et rien n'est payé. Un verrou sur de l'argent doit échouer
  //  fermé — mieux vaut un instant à zéro qu'un euro versé sans preuve.
  // ============================================================
  // R3.4 Lohn-Perf : l'estimation carburant se fait dans MonatTab, pour les
  // seules semaines du mois ; ICI on n'en lit que les SOURCES (mêmes clés), pour
  // qu'elles partent avec la Lohn-Konfig et non après le montage de l'onglet.
  useVerbrauchsWochen({ weeks: KEINE_WOCHEN, mitarbeiter: KEINE_WOCHEN, enabled: seg === "monat" });
  const heuteBerlin = heuteIso(); const kfg = useMemo(() => lohnMonatKonfig(kf.konfig, heuteBerlin), [kf.konfig, heuteBerlin]);   // AUD-D16-G5-010 : bornée au jour de Berlin — une Schicht future ne compte pas
  // R3.4 : les Abzüge recevaient `kategorienJeMaFuer`, qui n'existait qu'à
  // l'intérieur de MonatTab (ReferenceError, onglet planté : « Dieser Bereich
  // konnte nicht geladen werden »). Même bâtisseur, mêmes lectures (clés
  // partagées avec Lohn-Monat : une seule requête en cache).
  const abzVwQ = useQuery({ ...Q_VERWALTUNG, enabled: seg === "abzuege" });
  const abzAntraegeQ = useQuery({ ...Q_ANTRAEGE, enabled: seg === "abzuege" });
  const qc = useQueryClient();
  // … dès que la Lohn-Konfig est LUE (pas après le rendu qu'elle déclenche) :
  // parties avec elle, elle attendait une connexion libre (6 par hôte) ; parties
  // après le premier rendu de MonatTab, elles faisaient une vague de plus.
  useEffect(() => { if (seg === "monat") qc.prefetchQuery(LOHN_KONFIG_Q).then(() => { for (const q of MONAT_VORLADEN) qc.prefetchQuery(q); }); }, [qc, seg]);
  const { statusMap, confQ } = useLohnStatusMap(data, kfg);   /* AUD-D16-G5-012 : la même carte que la sous-vue de l'App (../lohnMonatQuelle.js) */ const einsaetze = useMemo(() => (kf.laedt ? einsaetzeRoh : lohnZaehltMarkiert(einsaetzeRoh, kfg, statusMap)), [einsaetzeRoh, kf.laedt, kfg, statusMap]);   // audit 10.11.2026 · Lohn M1 : Nachweis, AZK et Lohn-Monat lisent la MÊME porte (« nicht bestätigt: erscheint hier nie ») — l'Einsatz que le Lohn-Monat ne paie pas porte `lohnZaehltNicht` (lohnMonatQuelle.js#lohnZaehltMarkiert)
  const kategorienJeMaFuer = useMemo(() => kategorienJeMaBauer({ antraege: abzAntraegeQ.data, verwaltung: abzVwQ.data, sd, einsaetze, ist, befund }),
    [abzAntraegeQ.data, abzVwQ.data, sd, einsaetze, ist, befund]);
  const fremdJeWoche = useMemo(() => fremdeBestaetigungenJeWoche(data.weeks || [], einsaetze, (confQ.data || {}).conf || {}, (confQ.data || {}).conf2 || {}), [data, einsaetze, confQ.data]);   // 27.10.2026 · Smoke R3

  // 05.09.2026 — PREMIUM §7 : un contenu de FORME CONNUE charge en squelette.
  // Trois barres disent déjà où le tableau du mois se posera ; le mot « Lädt … »
  // ne disait rien de plus qu'un rectangle, et il faisait sauter l'écran d'un
  // état à l'autre. Le balayage s'arrête sous prefers-reduced-motion (garde
  // globale de styles.js). `aria-busy` porte l'information au lecteur d'écran.
  if (kf.laedt) return <div className="kf-lt stk"><section className="sec"><div className="sec-b" aria-busy="true">
    <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
  </div></section></div>;

  // `kfg` et non `kf.konfig` : la case à cocher des Konditionen et la règle
  // appliquée au calcul doivent lire LA MÊME valeur. C'est leur divergence
  // qui a fait payer une vacation non confirmée.
  // 11.08 — « les cas qui remontent dans le Prüfassistent doivent pouvoir être
  // cliquables afin d'arriver à l'endroit où le problème se trouve. »
  //
  // Deux formes de destination, et chacune est traitée par celui qui en a le
  // pouvoir :
  //   { lohnSeg, name } → un onglet de CE module. On bascule, et on amène la
  //                       PERSONNE via la recherche globale du Bloc 11 : le
  //                       Nachweis d'un mois de soixante lignes ne sert à rien
  //                       si on doit encore y chercher son nom.
  //   { view, … }       → une autre vue de l'app. On délègue à l'hôte, seul à
  //                       connaître les semaines et à filtrer sur les droits
  //                       (`go` refuse une vue hors du profil).
  const zielOeffnen = (z) => {
    if (!z) return;
    if (z.lohnSeg) {
      setSeg(z.lohnSeg);
      if (z.name) setSuche(z.name);
      return;
    }
    if (onZiel) onZiel(z);
  };
  const lohnkostenRechnen = abschlussRechnerFuer({ data, rechnreg, ist, befund, konfig: kfg, statusMap });   // T41 ST-03 (relecture paie) : la clôture dépose ce que la rentabilité dépose (lohnkosten.js)
  const gemein = { einsaetze, sd, konfig: kfg, ist, statusMap, lohnkostenRechnen, toast, drole, suche,
    goto, onZiel: zielOeffnen, lnState, nachweisTage, befund, sonderfaelle, alleWochen: data.weeks, kontoId, onVorschau, wer };
  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue : `lohnauto`
     (7 cit., KONTROLLE) et `hoch474-lohnauto` (4 cit., V3) demandent la MÊME
     valeur, comme `BilanzSchirm.jsx:39`. Une seule pose. */
  return (
    <div className="rf-lohn-auto" data-anker="lohnauto"><ZentraleKopf anker="lohn-zentrale" titel="Lohn & Gehalt" />
      {/* 05.09.2026 — `lohn-bar` n'ajoute qu'un ancrage : la barre garde
          `plan-toolbar` et `seg2` (les sondes les lisent). La règle de
          territoire donne au pouce ses 44 px et fait passer la recherche
          pleine largeur sous 640 px, sans toucher les autres modules. */}
      <div className="plan-toolbar no-print lohn-bar">
        <div className="seg2">
          {!nurSuivi && <>
            <button className={seg === "monat" ? "on" : ""} onClick={() => setSeg("monat")}>{tt("Lohn-Monat")}</button>
            <button className={seg === "verlauf" ? "on" : ""} onClick={() => setSeg("verlauf")}>{tt("Mitarbeiter-Verlauf")}</button>
            <button className={seg === "nachweis" ? "on" : ""} onClick={() => setSeg("nachweis")}>{tt("Nachweis")}</button>
          </>}
          <button className={seg === "buero" ? "on" : ""} onClick={() => setSeg("buero")}>{tt("Büro")}</button>
          {!nurSuivi && <>
            {lohnPostfachAn(readFromKarte()) && <button className={seg === "postfach" ? "on" : ""} data-anker="lohn.reiter-postfach" onClick={() => setSeg("postfach")}>📥 {tt("Postfach")}</button>}<button className={seg === "abzuege" ? "on" : ""} onClick={() => setSeg("abzuege")}>{tt("Abzüge")}</button>
            <button className={seg === "klaerung" ? "on" : ""} onClick={() => setSeg("klaerung")}>{tt("Klärung")}</button>
            <button className={seg === "konditionen" ? "on" : ""} onClick={() => setSeg("konditionen")}>{tt("Konditionen")}</button> {lohnEinstellungenAn(readFromKarte()) && <button className={seg === "einstellungen" ? "on" : ""} data-anker="lohn.reiter-einstellungen" onClick={() => setSeg("einstellungen")}>{tt("Einstellungen")}</button>} <button className={seg === "azk" ? "on" : ""} onClick={() => setSeg("azk")} data-testid="lohn-azk-einstellungen-tab">{tt("AZK-Einstellungen")}</button>
          </>}
        </div>
        <input data-anker="lohn-suche-globale" className="inp search w-text" value={suche}
          placeholder={tt("Mitarbeiter suchen …")} onChange={(e) => setSuche(e.target.value)}
          title={tt("Gilt in allen Lohn-Bereichen: Monat, Verlauf, Nachweis/AZK, Büro, Abzüge")}/>
      </div>
      <MonatGeteiltKontext.Provider value={mGeteilt}>{seg === "monat" && <MonatRuhig qVerwaltung={Q_VERWALTUNG} qAntraege={Q_ANTRAEGE} statusBereit={!confQ.isLoading} monat={(tabZiel && tabZiel.monat) || (mGeteilt && mGeteilt.gemeinsamerMonat) || null} {...{ einsaetze, sd, konfig: kfg, ist, statusMap, befund, sonderfaelle }}><MonatTab {...gemein} fremdJeWoche={fremdJeWoche} bestaetigungGelesen={!!confQ.data && !confQ.isError} monatZiel={tabZiel && tabZiel.monat ? tabZiel : null} /></MonatRuhig>}
      {seg === "verlauf" && <VerlaufTab {...gemein} />}
      {/* n°275 : le Stundenzettel reçoit le constat de Durchführung, comme la
          porte de paie. Sans lui il imprimait le PLAN à côté d'un euro calculé
          sur le RÉEL — 7,5 h · 165,00 € contre 4 h · 88,00 € le 19.08. */}
      {seg === "nachweis" && <StammdatenSchreiben.Provider value={setStammdaten}><NachweisTab einsaetze={einsaetze} sd={sd} ist={ist} toast={toast} suche={suche} befund={befund} sonderfaelle={sonderfaelle} lohnRegeln={{ konfig: kfg, statusMap }} /></StammdatenSchreiben.Provider>}
      {seg === "buero" && t01SchalterAn(ARBEITSUNFALL_SCHALTER) && <Verbandbuch toast={toast} />}{seg === "buero" && <RechnungsausgangImport drole={drole} rechnreg={rechnreg} setRechnreg={setRechnreg} data={data} toast={toast} />}{seg === "buero" && <BueroTab {...gemein} mutiereStammdaten={mutiereStammdaten} />}
      {/* 11.08 — « refuse la coupe qui dépasse, reporte le reste au mois
          suivant ». Pour connaître le plafond, celui qui coupe doit connaître
          la paie du mois : il reçoit les mêmes entrées que Lohn-Monat et
          appelle la MÊME fonction — deux calculs pour un même chiffre
          finissent toujours par ne plus dire pareil. */}
      {seg === "abzuege" && <LohnabzuegeTab bearbeiter={abzugBearbeiter(wer)} toast={toast} suche={suche}
        einsaetze={einsaetze} sd={sd} konfig={kfg} ist={ist} statusMap={statusMap} drole={drole} befund={befund} kategorienJeMaFuer={kategorienJeMaFuer} grundlagenLaden={abzVwQ.isLoading || abzAntraegeQ.isLoading} sonderfaelle={sonderfaelle} />}
      {seg === "postfach" && !nurSuivi && lohnPostfachAn(readFromKarte()) && <LohnPostfach onSeg={(s, m) => { if (m) setLohnMonat(m); setSeg(s); }} />}{seg === "klaerung" && <KlaerungTab einsaetze={einsaetze} sd={sd} toast={toast} suche={suche} drole={drole} />}
      {/* BEFUND LNS-005 : le régime VMA passe par une PORTE gardée — l'onglet
          lui donne donc le profil de la session, comme les boutons d'export. */}
      {seg === "konditionen" && <KonditionenTab sd={sd} setStammdaten={setStammdaten} kf={kf} toast={toast} drole={drole} goto={goto} />}{seg === "einstellungen" && lohnEinstellungenAn(readFromKarte()) && <LohnEinstellungen {...gemein} onSeg={setSeg} />}{seg === "azk" && <AzkEinstellungen sd={sd} toast={toast} drole={drole} />}{seg === "azk" && <AzkModusJeMa sd={sd} setStammdaten={setStammdaten} toast={toast} drole={drole} />}{/* 30.10.2026 · K1-AZK : les réglages de l'AZK, « gültig ab », par le Lohnmanager (porte : lohn/azkEinstellungen.js). */}</MonatGeteiltKontext.Provider>{/* P28 : fin du contexte du mois commun */}
    </div>
  );
}
