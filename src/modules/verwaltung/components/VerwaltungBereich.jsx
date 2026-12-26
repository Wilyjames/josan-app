/* eslint-disable react-refresh/only-export-components -- BUGS-947 (S203-1, S203-2, S202-1) : `zahl` est la LECTURE des montants de cet ecran - celle qui lisait 1,234 EUR dans « 1.234,50 » - et `kommendeAnzahl` le COMPTE des formations a venir, celui qui multipliait une Gruppenschulung par l'effectif. Les deux sont exportees pour que le banc les eprouve, graphie par graphie et piece par piece, sans monter l'ecran ni la file de requetes. Meme precedent, mot pour mot, que `stellungnahmeLoeschenMitFrage` en tete de notation/components/StellungnahmeBereich.jsx et `kraftstoffModusInfo` en tete de koordination/components/GfCockpit.jsx. */
// ============================================================
//  VerwaltungBereich — écran du profil VERWALTUNG (P5, PLAN-V2 §7-P5,
//  Wortlaut décision 18.07 : profil administratif RH + coûts véhicules).
//  Cinq menus DÉTAILLÉS, routés par la prop `view` (le sidebar de la
//  Dispo fournit les entrées ; chaque entrée rend son panneau ici) :
//    · dokumente    — Dokumente/Scheine, blocage planbar (J-30/J-7)
//    · schulungen   — Ausbildung/Schulungen (Ablauf + Kosten)
//    · urlaubverw   — Urlaub-Verwaltung (Übertrag verfällt 30.03)
//    · kosten       — Kfz-/PSA-/Verpflegungs-/Ausbildungs-/Leasing-Kosten
//    · medizinisch  — medizinische Unterlagen (Art. 9 DSGVO, accès loggé)
// ============================================================
import { Fragment } from "react"; import { oderLuecke, zahlOderStrich, QUELLE, wochenGelesen } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { hinMelden } from "../../stammdaten/StammFalten.jsx"; import GeleseneZahl, { LeereListeStattZahl } from "../../gemeinsam/GeleseneZahl.jsx"; import { UrlaubVoraus } from "./UrlaubVoraus.jsx"; import { bezug } from "../../gemeinsam/barrierefrei.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import Verbandbuch from "../../arbeitsunfall/components/Verbandbuch.jsx"; import { ARBEITSUNFALL_SCHALTER } from "../../arbeitsunfall/logic.js"; import { schalterAn as t01SchalterAn } from "../../../data/backendFlag.js";   /* T01 (12.11) : le Verbandbuch, derrière read_from["ma:arbeitsunfall"] */
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { allEinsaetze } from "../../../lib/woche.js"; import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import ZentraleKopf from "../../gemeinsam/ZentraleKopf.jsx"; import { tt } from "../../../i18n.js"; import { montageMelden } from "../montageMeldung.js"; import { sipoAutomatisch, SIPO_AUTO_TEXT } from "../sipo425.js";   // H3 : un abandon du montage se dit
import { frage } from "../../../lib/frage.js"; import { FolgenBueroTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js"; import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx"; import KostenOffenHier from "./KostenOffenHier.jsx"; import { loestAn } from "../../../components/loesen/schalter.js"; import ZahlTeile, { Zahl, ZahlTeileZeile } from "../../statistik/components/ZahlAuf.jsx"; import { useZahlAuf } from "../../statistik/zahlAuf1224.js"; import { SUMME } from "../../statistik/zahlTeile1224.js"; import { kostenTabTeile, schulungTeile } from "../kostenTeile1225.js"; import BearbeitetGerade from "../../dispoteam/components/BearbeitetGerade.jsx";   // 11.11 · Lot E
import { dateLabel, berlinZeit, isoDay, heuteIso } from "../../../lib/dates.js"; import { FS_TYP_ID } from "../../../lib/befaehigungen.js"; import { FuehrerscheinFelder, EingereichteNachweise } from "../BefaehigungFelder.jsx";
import { clean, euro, prozent } from "../../../lib/format.js"; import { urlaubZahlZelle } from "../urlaubZahlZelle.js";   // M9 (01.12) : hint-rot-latent ④, repli des trois cellules ZahlFeld de l'onglet Urlaub sous ui:fuenf_maengel_1201 (hier : la seule ligne d'import de format.js)
import { prepFile, saveFile, dateiEntfernen } from "../../../lib/files.js"; import BestellKette from "./BestellKette.jsx"; import { useSchmal } from "../useSchmal1226.js"; /* 23.10.2026 · Wortlaut : « visible etreouvrable..lorsquon clik dessus » — le geste d ouverture est celui de la maison, une fois */ import { useDateiAnsicht } from "../../../components/dateiAnsicht.js"; import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { sGetStand, ausstehendeSchreibungen } from "../../../lib/storage.js"; import { useIstFuerUrlaub } from "../../abwesenheit/useIstFuerUrlaub.js"; import { anspruchZumSpeichern, anspruchHinweis } from "../urlaubAnspruch.js"; import { urlaubSaisieFestAn, URLAUB_NICHT_ERFASST } from "../urlaubSaisieFest.js"; import { feiertageFuerKonto } from "../../abwesenheit/wirkung.js"; import { urlaubUnterMinimum, UNTER_MINIMUM_CHIP } from "../urlaubMinimum.js";   /* T45 : le Hinweis « sous le minimum legal », cle AUS — il DIT, il ne change rien */
import { useFuhrpark } from "../../fuhrpark/hooks.js"; import { kostenArchivAn, archivierteKostenZiele } from "../kostenArchiv.js"; import { istBaustelleArchiviert } from "../../../lib/baustellenArchiv.js";   // T09
import { useVerwaltung } from "../hooks.js"; import { useAbgelehnt } from "../../../lib/leseAbgelehnt.js"; import PersonalLeseFehler from "./PersonalLeseFehler.jsx"; import { medizinischZugriffMeldung } from "../meldungen.js"; import { werWort } from "../../datencenter/hausWorte.js"; import SchulungOrtFeld from "./SchulungOrtFeld.jsx"; import { SchulungGueltig } from "./SchulungOrtFeld.jsx"; import { avisWeg, AVIS_WEG_TEXT } from "../schulungAvis.js"; import { schulungKonfliktSatz, schulungKonfliktMelden } from "../schulungPose.js";
// 04.09.2026, ronde 7 — le bouton de retour (motif obligatoire) et la liste
// des rôles qui l'obtiennent, LUE à côté de la porte qu'elle garde plutôt que
// recopiée ici (modèle `EINSATZ_FREIGABE_ROLLEN` de la ronde 6).
import RueckwegKnopf from "./RueckwegKnopf.jsx"; import UrlaubJahreswechselKnopf from "./UrlaubJahreswechselKnopf.jsx"; import { zahl as tageDe } from "../urlaubVoraus1223.js"; import UrlaubProrataPruefen from "./UrlaubProrataPruefen.jsx"; import UrlaubZuViel from "./UrlaubZuViel.jsx"; import { uebertragHinweisAm, UEBERTRAG_HINWEIS_AB } from "../jahreswechsel.js"; /* P1 P37 (couloir LU) : le Jahreslauf pour tous et l'avertissement U2, sous urlaub:jahreswechsel_18h */ import PapierkorbAnsicht from "../../papierkorb/components/PapierkorbAnsicht.jsx";   // EXT-21 · 28.10.2026 (Hotfix 3.5.2) : le Papierkorb des Ausgangsdokumente, sous « Dokumente » — rien sans droit de lecture
import BestaetigungenTab from "./BestaetigungenTab.jsx"; import { istPflichtAusnahmeTyp, PFLICHT_AUSNAHME_TEXT } from "../pflichtAusnahme.js"; import PlansperreJeFunktion from "./PlansperreJeFunktion.jsx";   // HOTFIX PLANSPERRE 11.11.2026
import { VERWALTUNG_RUECKWEG_ROLLEN, VERWALTUNG_KEY, PERSONALAKTE_KEY, verwaltungRepository } from "../repository.js"; import { ablaufEingabeNeu, ablaufPasseSpielen } from "../ablaufBestand.js";
// S41 (KONF2) — ce que la maison DIT d'une saisie retenue, et à qui elle
// appartient : écrit une seule fois, ici seulement lu.
import { haltGrundSatz, ausstandStempel, neuZurueckgehalten } from "../../../lib/kollisionsText.js"; import { useDokumentAnfordernAuto } from "../autopilot/dokumentAnfordernAuto.js";
import { verlaufAkteur } from "../../../lib/verlauf.js"; import { useSchreibWache } from "./schreibWache.js"; import { zeigtSchulungsEuro, SCHULUNG_EURO_VERBORGEN } from "../schulungBetraege.js";
import { ortMelden } from "../../../lib/navigation/ort.js"; import { pflegeErlaubt } from "../oeffnenPflege.js"; import { VerwaltungKostenZwilling } from "../../zwillingRegler/verhalten/GeldZwilling.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { useKastenZeigen } from "../kastenZeigen.js"; import PersonalZwilling from "../../zwillingRegler/verhalten/PersonalZwilling.jsx"; import PersonalLage from "./PersonalLage.jsx"; import { nachweisSperrt, nachweisFarbe, ERINNERUNG_TEXT, HAUPT_AUS_TEXT } from "../nachweisSperrt1223.js"; import { plansperreHauptAn } from "../plansperreHaupt1223.js";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213, AUS = rien rendu ni lu */
// 04.09.2026 (14 h 30) — les props qui rendent un conteneur ouvrable au clic ET
// au clavier sont écrites UNE seule fois dans la maison (koordination/logic.js).
import { klickbar } from "../../koordination/logic.js"; import { uebertragJahrVon } from "../uebertragJahr.js";   // AD-2 : la date de Verfall d'un report se lit sur SON année
// 01.10.2026 · S2 — les MOTS de la Vorschau viennent de sa lecture pure, jamais
// d une phrase recopiee ici : `dossierText` et `erneuerungText` sont des cles de
// dictionnaire, `aktionLabel` compose la phrase et son compte.
import { ablaufVorschau, dossierText, erneuerungText, aktionLabel, ABLAUF_STAND, UNBEKANNT_GRUND_TEXT } from "../../../lib/vorschauAblauf.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";   // « nicht erfasst » (12.11) : AUS = urlaubsAnspruchStandard (prod) ; EIN = la saisie « Urlaub/J. » seule, jamais le contrat
// 01.10.2026 · S1 (Wortlaut 274, concept « entreprise vivante » v1 §5) — LA
// LECTURE DE COUVERTURE DES OBLIGATIONS. Elle entre ICI et nulle part ailleurs :
// la mission interdit un écran neuf, et c'est le dossier du Mitarbeiter qui
// porte déjà la complétude de ses papiers. Le CALCUL est pur et vit dans
// `lib/pflichten/` ; ce composant ne fait que le montrer.
import PflichtenDeckung from "../../pflichten/components/PflichtenDeckung.jsx";
import AufgabenKetteBlock from "../../ketten/components/AufgabenKetteBlock.jsx";
import { KETTE_AUFNAHME, aufnahmeLage } from "../../../lib/ketten/aufnahme.js"; import { angefragteSperrZeile } from "../angefragteSperren.js"; import { namenUngelesen } from "../nameUngelesen1223.js"; import { useLeseFehler, quelleNeuLaden } from "../../../lib/leseFehlerHook.js"; import { wartetInSchlange, WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // R29A-8
import { funktionsKuerzel, funktionsCode, FUNKTIONS_KATALOG, normFunktion } from "../../../lib/funktionen.js"; import { statusWort } from "../../gemeinsam/statusWort.js";   // T27 : LA table statut → mot allemand (collé à cette ligne : le fichier est gardé à 3114 lignes, t6p ⑥)
// clause 519 : la MEME garde du catalogue que la porte de la Zuordnung.
import { normCodes } from "../../../lib/funktionsliste.js"; import { medizinSicht, liestGesundheit, MEDIZIN_GESPERRT_TEXT, MEDIZIN_NOTIZ_MASKE_HINWEIS } from "../medizinSicht.js"; import { antragGehoertZu } from "../antragZuordnung.js"; import { antragGruende } from "../../abwesenheit/regeln.js";
import {
  DOKUMENT_KATEGORIEN, KOSTEN_KATEGORIEN, KOSTEN_VERTEILUNG,
  kategorieLabel, kostenKategorieLabel, verteilungLabel, statusInfo,
  dokumenteVon, nichtPlanbar, laeuftAbListe, funktionenVon,
  dokumentPruefung, PRUEF_LABEL, istVoraussetzung, dokumentRegel, sperrGruendeText, maPlanbar,
  // 11.09.2026 — le blocage est PRO FUNKTION : les fonctions qu'un type
  // conditionne, et la pastille du radar (qui NOMME ce qui est ferme).
  voraussetzungsFunktionen, sperrChipText, funktionsLage,
  schulungenAngereichert, schulungenKosten, kommendeSchulungen, ALLGEMEIN,
  urlaubAnspruchAnzeige, urlaubRestAnzeige, uebertragVerfaelltAm, uebertragGueltig, uebertragWirksam,
  belegteTageAusFakten, urlaubGenommenEffektiv, urlaubKontoAnzeige,
  kostenSumme, kostenNachKategorie, kostenLabel, istMedizinisch, verpflegungFehler,
  psaStatusInfo, psaUnterMindest, psaBestellungenSumme,
  // S22 (05.09.2026) — les paliers d'alerte d'un type se SAISISSENT enfin.
  warnungTageParsen, warnungTageText, dokumentStatus, tageBis, gebuchteTageImJahr,
} from "../logic.js"; import { kontoJahrWaehlen } from "../kontoJahrFormular.js"; import { vollesJahrOpt, uebertragMinus, ausDezemberZurueck } from "../urlaubJahresregeln.js"; import { medizinStand, medizinVerdeckt, nachweiseOffenText, nurGeurteilt } from "../medizinUrteil.js"; import { papierkorbZusatz } from "../papierkorbSpur.js"; import { psaZweiteLieferungAn } from "../psaZweiteLieferung.js";   /* VW-02 : AV-19 et AV-20, AUS par defaut */ import PsaAusgabeErfassen from "./PsaAusgabeErfassen.jsx";   /* M9 C41 (30.11) : remise PSA à signer, psa:ausgabe_signatur_1130 (AUS = rien) */
import ZahlFeld from "../../../components/ZahlFeld.jsx"; import WennZahl from "../../smart/components/WennZahl.jsx"; import Hinweis from "../../../components/Hinweis.jsx"; import { useNachweisEreignisse } from "../../zwillingZustand/n3Emittenten1213.js"; /* Z1 N3 A5 (n3:q2_reste_1213) : sur une ligne existante, l'écran garde son nombre de lignes */   /* MOBIL-B (30.11.2026) · P2-5 */ import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; /* PLAN SMART 12.11 · CH5 : « Verbunden » sur le document (AUS smart.verbunden_alle) */ import PersonalSuche from "./PersonalSuche.jsx"; /* SUCHE-MODULE L1 (09.11.2026) */ /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */ import { luAn, LU_SCHALTER } from "../../abwesenheit/luSchalter.js"; import { urlaubOpJeton } from "../urlaubOp.js"; import { urlaubMinNull, urlaubNichtNegativAn } from "../urlaubNichtNegativ.js";   /* P1 P38/P43 (couloir LU) ; M9 (01.12) : + urlaubMinNull (hier : sans) ; M9 (01.12) R2 : + urlaubNichtNegativAn (hier : sans) */ // n°75 : un type est PFLICHT ou non — plus de lien aux fonctions.
// 11.09.2026 : … OU il nomme les fonctions qu'il conditionne. Ce predicat-ci
// repond a la question large (« ce type peut-il bloquer quelqu'un ? ») ;
// `pflichtFuerAlle`, juste dessous, repond a celle de la colonne.
const liegtVorOffen = (g) => !!g.dokumentId && ["ungeprueft", "unklar"].includes(g.pruef) && folgenVorGesteAn() && loestAn(); const istVoraussetzungTyp = (t) => istVoraussetzung(t);
// ============================================================
//  11.09.2026 — DEUX QUESTIONS, DEUX PRÉDICATS.
//
//  `istVoraussetzungTyp` répond « ce type peut-il bloquer quelqu'un ? » : elle
//  sert au danger de la corbeille et à la pastille du dossier. Elle dit OUI
//  aussi bien du Bahnarzt (exigé de tous) que du Prüfungsschein 375 HIB (exigé
//  du seul Hilfsbediener).
//
//  La colonne, elle, s'appelle « Pflicht (sperrt alles) ». Y peindre le
//  premier prédicat afficherait « ⚠ Pflicht » enfoncé sur un Schein qui ne
//  ferme QU'UNE fonction — un écran qui promet un blocage que la règle ne fait
//  pas, et un bouton qui semble déjà enfoncé quand on le presse. La bascule
//  lit donc le drapeau, et lui seul.
// ============================================================
const pflichtFuerAlle = (t) => !!(t && t.pflicht); const pflichtAusnahmeHinweis = (t) => (istPflichtAusnahmeTyp(t) && !t.maskiert ? PFLICHT_AUSNAHME_TEXT : "");   // Hotfix Sperre 10.11.2026 : Bahnarzt / Psycho ne ferment pas Helfer, BAE, SAS — l'écran le dit
/** Les fonctions qu'un type conditionne, en sigles lisibles — « SI, HIB ». */
const typFunktionenText = (t) => voraussetzungsFunktionen(t)
  .map((c) => `${c} ${funktionsKuerzel(c)}`).join(" · ");

const tag = (iso) => (iso ? dateLabel(new Date(iso)) : "—");
// BUGS-947 · S203-1 / S203-2 — UN MILLIER PERDU PAR UN POINT. `String(s)
// .replace(",", ".")` sur « 1.234,50 » rend « 1.234.50 », et `parseFloat`
// s'arrête au deuxième point : 1,234 € au lieu de 1 234,50 €, sans une
// erreur. La graphie allemande des milliers est un POINT ; il tombe donc
// d'abord, et la virgule devient le séparateur décimal.
//
// MAIS SEULEMENT QUAND LA VIRGULE EST LÀ, et c'est la moitié qui compte : les
// six appelants de `zahl` lisent des `<input type="number">`, dont la valeur
// est TOUJOURS canonique (« 12.5 »), et l'édition d'une Schulung y pose le
// nombre du magasin (`setForm({ ...s, kosten: s.kosten })`, l. 1559), donc
// « 12.5 » encore. Dépouiller les points sans condition y lirait 125 — un
// facteur dix sur un coût de formation, c'est-à-dire la même famille de
// panne, dans l'autre sens. Sans virgule, le point reste le séparateur
// décimal.
export const zahl = (s) => {
  const t = clean(String(s));
  if (t === "") return null;
  return parseFloat(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
};
// BUGS-947 — LA CLEF D'ENVOI SE FRAPPE HORS DU RENDU. Les six `…Ruf()` de cet
// écran portaient cette même ligne DANS le corps d'un composant :
// `react-hooks/purity` le refusait à raison (`Math.random`, `Date.now`), et
// c'était l'un des rouges de lint de la base. Une seule écriture, au niveau du
// module, où la règle de pureté ne s'applique pas — et six copies de moins.
const neuerRuf = () => "r-" + Math.random().toString(36).slice(2, 12)
  + "-" + Date.now().toString(36);
// BUGS-947 · S202-1 — UNE FORMATION DE GROUPE SE COMPTAIT UNE FOIS PAR TETE.
// La pastille « N kommend » sommait les LONGUEURS de `kommendeSchulungen` sur
// l'équipe. Or cette lecture rend, pour un maId, la sienne ET celle qui ne
// nomme personne (décision 19, « alle ») : une seule Gruppenschulung de
// maison affichait donc « 10 kommend » devant dix salariés. On compte les
// FORMATIONS, pas les paires (formation, salarié). La règle de date et
// d'appartenance reste lue chez elle, dans `logic.js`, jamais recopiée ici ;
// ce qui change, c'est qu'une même pièce n'est comptée qu'une fois.
export function kommendeAnzahl(schulungen, mitarbeiter) {
  const gesehen = new Set();
  for (const m of (mitarbeiter || []))
    for (const sch of kommendeSchulungen(schulungen, m && m.id))
      if (sch) gesehen.add(sch.id || sch);
  return gesehen.size;
}
const AUSSTAND_KEYS = [VERWALTUNG_KEY, PERSONALAKTE_KEY]; const VW_PERSON_KEYS = [VERWALTUNG_KEY, "app:stammdaten"]; function VwLeer({ ic, text }) { const f = useLeseFehler(VW_PERSON_KEYS); return f ? <LeseFehlerHinweis quelle={VW_PERSON_KEYS} className="empty vw-leer" /> : <div className="empty vw-leer"><span className="empty-ic">{ic}</span>{tt(text)}</div>; }   // R29A-11 : lecture tombée ≠ liste vide
const stempelNehmen = () => ausstandStempel(ausstehendeSchreibungen(), AUSSTAND_KEYS); const offlineOderFile = () => (typeof navigator !== "undefined" && navigator.onLine === false) || wartetInSchlange(AUSSTAND_KEYS); const sagErfolg = (toast, erfolg) => toast && (offlineOderFile() ? toast("⚠ " + tt(WARTET_TEXT), "warn") : toast(erfolg)); const ehrlichMelden = (vorher, toast, erfolg) => { const wort = zurueckgehalten(vorher); if (wort) { toast && toast("⛔ " + wort, "err"); return false; } sagErfolg(toast, erfolg); return true; };   // R29A-7 : retenu → ⛔ ; resté sur l'appareil → ⚠ (P096-09) ; sinon le succès
const NICHT_GESENDET = "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus."; // 14.10.2026 : plus d'OK à donner
/** La phrase à montrer si CE geste a été retenu, sinon "". La session morte
 *  garde SA phrase — elle seule nomme le bandeau où « Prüfen & senden »
 *  attend (S41) ; les deux autres motifs prennent la leur, déjà écrite et
 *  déjà traduite : un refus du serveur n'est pas une session à rouvrir. */
const zurueckgehalten = (vorher) => {
  const e = neuZurueckgehalten(ausstehendeSchreibungen(), AUSSTAND_KEYS, vorher);
  if (!e) return "";
  return e.grund === "sitzung" ? tt(NICHT_GESENDET) : haltGrundSatz(e.grund);
};


// Chip statut d'un document/Schulung (gültig/läuft ab/abgelaufen/unbefristet).
function StatusChip({ status, tage, sperrt = null }) {
  const st = { ...statusInfo(status), farbe: nachweisFarbe(statusInfo(status).farbe, status, sperrt) };
  return (
    <span className={"kf-chip " + st.farbe}>
      {status === "laeuft_ab" && tage === 0 ? tt("läuft heute ab") : tt(st.label)}{status === "laeuft_ab" && tage != null && tage !== 0 ? ` · ${tage} ${tt(tage === 1 ? "Tag" : "Tage")}` : ""}
      {status === "abgelaufen" && tage != null ? ` · ${Math.abs(tage)} ${tt(Math.abs(tage) === 1 ? "Tag überfällig" : "Tage überfällig")}` : ""}
    </span>
  );
}

// ============================================================
//  12.10.2026 · n°483 (constat VT2609 n°12) — RÉCLAMER LA PIÈCE, DEPUIS LÀ OÙ
//  ON VOIT QU'ELLE MANQUE.
//
//  Le geste existait au Datencenter et nulle part ailleurs. La Verwaltung
//  lisait « Bahnarzt (fehlt) » sur son radar et devait changer d'écran — et
//  n'y arrivait pas du tout quand la pièce n'existe pas encore, parce que la
//  porte du centre exige un DOCUMENT.
//
//  LE BOUTON EST ÉCRIT ICI UNE FOIS, et les TROIS endroits l'emploient : le
//  radar des hommes bloqués, celui des échéances, et l'Unterlagenkasten. Un
//  geste copié trois fois, c'est trois gestes qui divergeront.
// ============================================================
function AnfordernKnopf({ vw, toast, maId, typId, typName, dokumentId = null, akteur = null,
  klein = false, gesperrt = null, mitName = false }) {   // K09.13 (Cockpit-Test 30.10) : `mitName` — le radar met le nom du type SUR le bouton (n°483 le promettait)
  const [laeuft, setLaeuft] = useState(false); const wache = useSchreibWache("verwaltung", "dokumentAnfordern");   // r33 E3 : QM etc. — la garde AVANT le dialogue
  if (!maId || !typId) return null;
  const zu = !!(gesperrt && gesperrt.disabled) || !!wache;
  return (
    <button className={"linkbtn no-print" + (klein ? " sm" : "")}
      data-anker="verwaltung.dokument-anfordern"
      disabled={laeuft || zu}
      title={laeuft ? tt("Anforderung senden") : (zu ? (gesperrt && gesperrt.title) || wache || "" : tt("Dokument beim Mitarbeiter anfordern?"))}
      onClick={async (e) => {
        // Les deux radars sont des conteneurs cliquables (ils ouvrent
        // l'Unterlagenkasten) : le clic du bouton ne doit pas les ouvrir.
        e.stopPropagation();
        const a = await frage({
          titel: tt("Dokument beim Mitarbeiter anfordern?"),
          text: clean(typName) || undefined,
          details: tt("Der Mitarbeiter erhält eine wichtige Meldung in SEINER Sprache mit dem Hinweis, das neue Dokument in seiner Personalakte hochzuladen. Die vorhandene Datei wird nicht verändert. Der Vorgang steht mit deinem Namen im Verlauf."),
          eingabe: { label: tt("Grund / Hinweis (optional)"), mehrzeilig: true },
          gefahr: false, okLabel: tt("Anforderung senden"),
        });
        if (!a || !a.ok) return;
        setLaeuft(true);
        try {
          const r = await vw.dokumentAnfordern({ mitarbeiterId: maId, typId, dokumentId,
            akteur: akteur || null, notiz: (a.text || "").trim() });
          // Une demande identique déjà posée ne s'annonce pas comme neuve :
          // l'homme n'a rien reçu de plus, et le dire serait faux.
          toast && toast("✓ " + tt(r && r.unveraendert
            ? "Diese Anforderung liegt bereits vor — unverändert."
            : "Anforderung gesendet — im Verlauf dokumentiert."));
        } catch (err) { toast && toast(tt((err && err.message) || "Fehler"), "err"); }
        finally { setLaeuft(false); }
      }}>📨 {tt("Dokument anfordern")}{mitName && clean(typName) ? `: ${clean(typName)}` : ""}</button>);
}

function DokumenteTab({ vw, mitarbeiter, toast, einstellungen, akteur, rolle = "", darfRueckweg = false,
  // n°471 (Wortlaut 260) : le NOM ENTIER de qui signe le contrôle d'un
  // document, bâti par l'hôte avec `unterzeichnerName`. `akteur` reste ce
  // qu'il a toujours été, le profil qui agit pour le journal.
  unterzeichner = "", suchPerson = null,
  // 01.10.2026 · S2 : les deux sources que cet écran n'a pas, et le geste
  // d'ouverture qui appartient à l'hôte. Voir la signature de
  // `VerwaltungBereich` pour le détail.
  weeks = null, qualis = null, onVorschauAktion = null }) {
  // ------------------------------------------------------------
  //  01.10.2026 · S2 (Wortlaut 274) — LA VORSCHAU SE CALCULE ICI, COMME LES
  //  DEUX AUTRES RADARS DE CET ÉCRAN.
  //
  //  `nichtPlanbar` et `laeuftAbListe` se calculent déjà dans ce composant, à
  //  partir de `vw` : la Vorschau suit la même route et appelle la MÊME lecture
  //  pure que le cockpit de la GF (`lib/vorschauAblauf.js`). Ce n'est pas un
  //  second calcul : c'est la même fonction, appelée là où les sources sont.
  //
  //  SANS LE PLAN, PAS DE SECTION. Une Vorschau sans `weeks` ne peut nommer
  //  aucune vacation : la section n'apparaît pas du tout, plutôt que de
  //  promettre un calcul qui n'a pas eu lieu (S38). Avec le plan et sans les
  //  titres, elle paraît et DIT que la source des titres n'a pas été lue.
  // ------------------------------------------------------------
  const vorschau = useMemo(() => (Array.isArray(weeks)
    ? ablaufVorschau({
      weeks, sd: einstellungen, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen,
      qualis: Array.isArray(qualis) ? qualis : null, jetzt: new Date(),
    })
    : null),
  [weeks, qualis, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, einstellungen]); useNachweisEreignisse(vorschau); useDokumentAnfordernAuto(vorschau, vw, useSchreibWache("verwaltung", "dokumentAnfordern"));   // Z1 N3 A5 (n3:q2_reste_1213) : chaque pièce de la Vorschau → nachweis_ablauf, une fois, référence hachée (AUS : rien)
  const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne se range seul (lib/automatikTor.js) — Les quatre types standard sont semés une seule fois. Le marqueur persistant
  // empêche qu'un type renommé ou supprimé revienne au prochain F5.
  // 10.09.2026 : puis, une fois, les doublons du catalogue se fondent (décision
  // de Proprietaire — voir repository.dokumentTypenDublettenZusammenfuehren).
  useEffect(() => {
    if (!automatik || !vw.standardTypenSicherstellen || !pflegeErlaubt(rolle)) return;   // EXT-03 (28.10.2026) : ranger est écrire — seulement pour qui tient `verwaltung` (oeffnenPflege.js)
    vw.standardTypenSicherstellen().then(montageMelden(toast, tt), () => {})   // H3 : l'abandon (lecture pas sûre) se dit, une fois (montageMeldung.js)
      .then(() => vw.dokumentTypenDublettenZusammenfuehren && vw.dokumentTypenDublettenZusammenfuehren())
      .then(montageMelden(toast, tt), () => {});
  }, [automatik]); // eslint-disable-line react-hooks/exhaustive-deps
  // n°403 : ce que state:verwaltung porte encore de sensible part dans la
  // Personalakte — idempotent, joué par les rôles qui ouvrent cet écran.
  useEffect(() => { if (!automatik || !pflegeErlaubt(rolle)) return; vw.personalakteTrennen && vw.personalakteTrennen().then(montageMelden(toast, tt), () => {}); }, [automatik]); // eslint-disable-line react-hooks/exhaustive-deps -- EXT-03 : le QM et les autres lecteurs ouvrent sans écrire
  // Bloc 9 : « Ajoute des alertes avant expiration » — cloche dédupliquée
  // (id déterministe par document + échéance + palier) vers le canal
  // Verwaltung dès qu'un document franchit un palier de `warnungTage`.
  //
  // 03.09.2026 — L'ÉMISSION N'EST PLUS ICI. Elle vivait dans ce `useEffect`,
  // c'est-à-dire dans le rendu d'UN onglet : si personne n'ouvrait
  // « Dokumente & Scheine », aucune alerte d'échéance ne partait jamais
  // (mesure R07, « ce qui reste » ⑤). Elle est descendue au magasin —
  // `verwaltungRepository.dokumentAblaufMelden`, idempotente par jour — et
  // elle est appelée au chargement de la Verwaltung (`VerwaltungBereich`,
  // les six écrans). Le rendu d'un tableau n'est plus un déclencheur.
  const now = new Date();
  // ============================================================
  //  05.09.2026 — S21 · LE TIROIR D'UN HOMME REEL ETAIT OUVERT AVANT
  //  QUE QUICONQUE L'AIT CHOISI.
  //
  //  MESURE (S21, remesure du 05.09, incident) : cet ecran s'ouvrait avec
  //  `mitarbeiter[0]` deja selectionne — le premier nom de la liste, une
  //  personne REELLE. Le formulaire de depot juste dessous ecrit
  //  `{...form, mitarbeiterId: maId}` : deux documents ont ete enregistres
  //  sur la Personalakte d'un salarie que PERSONNE n'avait designe,
  //  uniquement parce qu'il etait premier par ordre alphabetique.
  //  L'operateur — ici une sonde, demain une main pressee — croyait
  //  deposer sur le dossier qu'il venait de chercher.
  //
  //  Un tiroir de Personalakte n'a pas de valeur par defaut : le choix est
  //  UN clic (la ligne de l'Uebersicht le fait deja, `setMaId(ma.id)`), et
  //  tant qu'il n'est pas fait, il n'y a personne a ecrire. Rien n'est
  //  retire — seulement la preselection silencieuse.
  // ============================================================
  const [eben, setEben] = useState(null), pruefStueck = (o) => <ZwillingHier key={o.dok} ursache="nachweis" dinge={[{ id: `dokument:${o.dok}`, name: `${o.typ} · ${o.name}`, leute: [o.id], namen: [o.name], grund: "liegt vor, noch nicht geprüft" }]} satz={o.weg ? "" : "Das Papier liegt vor. Sieh es an und bestätige es."} titel="Nachweis prüfen" ort={o.name} onErledigt={(e) => setEben(e && !e.zurueckgenommen && (e.getan || []).length ? o : null)} />;   /* A6 25.12 : die Zeile geht nach dem Druck, Ergebnis und « Rückgängig » bleiben stehen */ const [maId, setMaId] = useState(""); const kastenOeffnen = useKastenZeigen(setMaId, suchPerson); const [suchT, setSuchT] = useState(null); if (suchPerson && suchPerson.t !== suchT) { setSuchT(suchPerson.t); if (mitarbeiter.some((m) => m && m.id === suchPerson.id)) setMaId(suchPerson.id); }   // SUCHE-MODULE L1 : un résultat de recherche nomme UNE personne (clic explicite, comme la ligne de l'Übersicht) ; ajusté pendant le rendu, au changement de `t`
  usePlanUngelesen(); const alleSperren = nichtPlanbar(mitarbeiter, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, now, einstellungen), { liste: gesperrt, offen: ohneAntwort } = nurGeurteilt(alleSperren), vorschauOffen = !!vorschau && (!Array.isArray(vorschau.dossiers) || (Array.isArray(weeks) && !wochenGelesen(weeks, 180)));   // C4 23.12 : eine Woche der Vorschau (höchstens 180 Tage) nicht gelesen → « Nicht gelesen », nie (0)
  const baldAb = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter, now), sperrt = nachweisSperrt(alleSperren);   // A3 23.12 : ohne Sperre nur eine Erinnerung (orange)

  return (
    <div className="kf-lt">
      {/* --- Deux radars : non planbar / läuft demnächst ab --- */}
      {/* 14.10.2026, ANC3 — `verwaltung-radare-dokumente` (27 citations) nomme
          « LE RADAR nicht planbar ET LE RADAR laeuft demnaechst ab, chacun avec
          sa ligne de personne » : les DEUX à la fois. C'est donc la grille qui
          les tient qui porte le nom — un seul porteur, comme l'exige le banc
          n°467 ④ (une ancre nomme UN élément) — et chaque ligne de personne se
          lit en descendant. */}
      <div className="vw-grid2" data-anker="verwaltung-radare-dokumente">
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🚫")}</span>
            <span className="sec-t">{tt("WER IST NICHT PLANBAR")} (<GeleseneZahl n={zahlOderStrich(gesperrt.length, QUELLE.personal)} quelle={VW_PERSON_KEYS} />)</span></div>
          <div className="sec-b">{gesperrt.length > 0 && <WennZahl view="dokumente" zahl="WER IST NICHT PLANBAR" />}
            {/* 05.09.2026, premium — UN ETAT VIDE EST UNE FORME, PAS UNE PHRASE
                PERDUE. Le mot ne change pas (meme clef tt) : il prend le cadre
                pointille de la maison et son icone, pour qu on VOIE au premier
                regard qu il n y a rien a lire ici. */}
            {eben && !gesperrt.some((m) => (m.gruende || []).some((g) => g && g.dokumentId === eben.dok)) && pruefStueck({ ...eben, weg: true })}{ohneAntwort > 0 && <p className="hint" role="status" data-anker="verwaltung.nachweise-offen">{tt(nachweiseOffenText())}</p>}{!gesperrt.length && !ohneAntwort && <VwLeer ic="✅" text="Alle Mitarbeiter sind planbar: Keine eingeschaltete Sperre greift." />}
            <div className="kf-liste">
              {/* 04.09.2026, ronde des audits · C-13 — LE GESTE EXISTAIT DÉJÀ
                  100 LIGNES PLUS BAS, DANS LE MÊME ÉCRAN. La table ÜBERSICHT
                  ouvre l'Unterlagenkasten d'un clic sur la ligne
                  (`onClick={() => setMaId(ma.id)}`) ; les deux radars, qui sont
                  justement les lignes sur lesquelles on veut agir, étaient
                  inertes. Rien à concevoir : on recopie, avec le clavier
                  (`klickbar` : role=button, tabIndex, Enter/Espace). */}
              {gesperrt.map((m) => (
                <div key={m.id} className="kf-item rot klickbar" title={tt("Unterlagenkasten öffnen")}
                  {...klickbar(() => kastenOeffnen(m.id))}>
                  {/* 11.09.2026 — LA PASTILLE NOMME CE QUI EST FERMÉ. Un
                      « gesperrt » nu faisait croire la journée perdue pour un
                      homme dont le seul Prüfungsschein HIB avait expiré, alors
                      qu'il tient sa Schicht comme Sipo. La phrase se fabrique
                      chez la règle (`sperrChipText`), jamais ici — S24. Elle
                      reste MUETTE sur les fonctions encore ouvertes : les
                      congés et les formations se jugent à la porte, pas au
                      radar, et un radar ne promet pas ce qu'il ne vérifie pas. */}
                  <div className="kf-item-h"><b className="kf-item-t">👤 {m.name}</b>
                    <span className="kf-chip rot">{sperrChipText(m)}</span></div>
                  {/* ============================================================
                      05.09.2026 · S24 (CONFIRMATION KONF2) — CE RADAR DISAIT LE
                      TYPE, JAMAIS DEPUIS QUAND.

                      La mesure terrain du 05.09 a LU ici, mot pour mot :
                      « 🔒 Ausbildungs- & FIT-Zertifikate (abgelaufen) ·
                      Bahnarzt-Untersuchung (fehlt) · … » (24.json, acte 2). Le
                      type y est — la DATE, non. Doctrine S35 : « le motif dit
                      le type ET DEPUIS QUAND » ; sans elle, « abgelaufen » ne
                      distingue pas un retard d'un jour d'un papier mort depuis
                      deux ans, et la Verwaltung ne sait pas par où commencer.
                      L'`ablaufAm` voyage pourtant dans `gruende` depuis le
                      04.09 : c'est cette phrase-ci qui le jetait.

                      Une phrase recopiée est une phrase qui divergera : elle
                      vient désormais de `sperrGrundText`, chez `maPlanbar` —
                      la MÊME que le refus de la porte de la paie et que le
                      bandeau du Lohn-Monat.
                      ============================================================ */}
                  <div className="kf-item-g">🔒 {sperrGruendeText(m.gruende)}</div>
                  {/* n°483 : la pièce se réclame ICI, sur la ligne qui dit
                      qu'elle manque. Un bouton par motif qui nomme un type —
                      un homme bloqué par trois papiers en réclame trois, et
                      chacun porte le nom du sien. */}
                  <div className="kf-item-z no-print" style={{ flexWrap: "wrap", gap: 6 }}>
                    {(m.gruende || []).filter((g) => g && g.typId).map((g) => (liegtVorOffen(g) ? pruefStueck({ dok: g.dokumentId, typ: g.typName, id: m.id, name: m.name }) :
                      <AnfordernKnopf key={g.typId} vw={vw} toast={toast} maId={m.id}
                        typId={g.typId} typName={g.typName} dokumentId={g.dokumentId || null}
                        akteur={akteur} klein gesperrt={null} mitName />))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" data-anker="dokumente.bald">
          <div className="sec-h"><span className="sec-n">{secIkone("⏳")}</span>
            <span className="sec-t">{tt(baldAb.some((d) => d.status === "abgelaufen") ? "ABGELAUFEN ODER BALD ABLAUFEND" : "LÄUFT DEMNÄCHST AB")} (<GeleseneZahl n={zahlOderStrich(baldAb.length, QUELLE.personal)} quelle={VW_PERSON_KEYS} />)</span></div>
          <div className="sec-b">
            {!baldAb.length && <VwLeer ic="⏳" text="Kein Dokument in der Warnfenster-Zone (J-30/J-7)." />}
            <div className="kf-liste">
              {/* C-13, deuxième radar : le document qui expire mène au dossier
                  de SA personne. `maFehlt` = le Mitarbeiter n'existe plus —
                  ouvrir un Unterlagenkasten vide serait une porte menteuse : la
                  ligne reste alors ce qu'elle est, une alerte à lire. */}
              {baldAb.map((d) => (
                <div key={d.id} className={"kf-item " + nachweisFarbe(statusInfo(d.status).farbe, d.status, sperrt(d))
                  + (d.mitarbeiterId && !d.maFehlt ? " klickbar" : "")}
                  title={d.mitarbeiterId && !d.maFehlt ? tt("Unterlagenkasten öffnen") : undefined}
                  {...(d.mitarbeiterId && !d.maFehlt ? klickbar(() => kastenOeffnen(d.mitarbeiterId)) : {})}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">{istMedizinisch(d.kategorie) ? "🔒 " : "📄 "}{d.typName}</b>
                    <StatusChip status={d.status} tage={d.tage} sperrt={sperrt(d)} />
                  </div>{d.status === "abgelaufen" && sperrt(d) === false && <div className="kf-item-g">{tt(ERINNERUNG_TEXT)}</div>}
                  <div className="kf-item-z"><span>👤 {d.maFehlt && namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : <>{d.maName}{d.maFehlt ? " · " + tt("nicht mehr vorhanden") : ""}</>}</span><span>📅 {tt("bis")} {tag(d.ablaufAm)}</span></div>
                  {/* n°483 : le renouvellement se demande à l'homme depuis la
                      ligne de l'échéance. Un Mitarbeiter qui n'existe plus ne
                      reçoit rien : le bouton ne se monte pas (`maFehlt`). */}
                  {!d.maFehlt &&
                    <div className="kf-item-z no-print">
                      <AnfordernKnopf vw={vw} toast={toast} maId={d.mitarbeiterId}
                        typId={d.typId} typName={d.typName} dokumentId={d.id}
                        akteur={akteur} klein />
                    </div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ============================================================
          01.10.2026 · S2 (Wortlaut 274) — LA VORSCHAU : L ECHEANCE, ET CE
          QU ELLE TOUCHE.

          Les deux radars au-dessus disent QUE la piece expire. Le concept
          concret §2 veut la CONSEQUENCE, au meme endroit : « Dans Verwaltung,
          on voit l echeance. Avec Vorschau, Josan en montre immediatement la
          consequence … Cinq vacations SA en KW 42 sont concernees. »

          La section n existe QUE si l hote a mesure la prevision (`vorschau`
          non nul) : sans le plan et sans les titres, cet ecran ne peut rien
          dire des vacations, et une section vide promettrait un calcul qui n a
          pas eu lieu (S38). Les trois actions ne paraissent que si l hote
          offre leur geste, pour la meme raison.
          ============================================================ */}
      {vorschau ? (
        <section className="sec" data-anker="vorschau.verwaltung">
          <div className="sec-h"><span className="sec-n">{secIkone("📅")}</span>
            <span className="sec-t">
              {tt("Nachweise, die vor einer geplanten Schicht ablaufen")}
              {!vorschauOffen ? ` (${vorschau.dossiers.length})` : ""}
            </span></div>
          <div className="sec-b">
            {vorschauOffen
              ? (
                <div className="empty vw-leer" data-anker="vorschau.verwaltung.ungelesen">
                  <span className="empty-ic">❓</span>
                  {tt("Nicht gelesen — diese Vorschau hat ihre Quellen nicht gelesen.")}
                </div>
              )
              : !vorschau.dossiers.length
                ? (
                  <div className="empty vw-leer" data-anker="vorschau.verwaltung.leer">
                    <span className="empty-ic">✅</span>{tt("Nichts läuft in diesem Horizont ab.")}
                  </div>
                )
                : (
                  <div className="kf-liste ganz">
                    {vorschau.dossiers.map((d) => (
                      <div key={d.id} className={"kf-item "
                        + (d.stueck.stand === ABLAUF_STAND.UNBEKANNT ? "grau" : "orange")
                        + (d.person.maId ? " klickbar" : "")}
                        data-anker={`vorschau.verwaltung.dossier.${d.id}`}
                        title={d.person.maId ? tt("Unterlagenkasten öffnen") : undefined}
                        {...(d.person.maId ? klickbar(() => kastenOeffnen(d.person.maId)) : {})}>
                        <div className="kf-item-h">
                          {/* UNE SOURCE MUETTE N'A PAS DE NOM DE PIECE : son
                              titre est son MOTIF, qui est une phrase du
                              dictionnaire. « zu ergänzen » ne reste que pour un
                              cas qu on n a pas prevu, et il se verrait. */}
                          <b className="kf-item-t">📅 {d.stueck.name
                            || tt(UNBEKANNT_GRUND_TEXT[d.stueck.grund] || "zu ergänzen")}</b>
                          {/* LE STATUT VIT DANS SA PASTILLE, jamais dans la
                              couleur d un bouton : une validite INCONNUE n est
                              pas une echeance constatee. */}
                          <span className={"kf-chip " + (d.stueck.stand === ABLAUF_STAND.UNBEKANNT ? "grau" : "orange")}>
                            {tt(dossierText(d))}
                          </span>
                        </div>
                        <div className="kf-item-z">
                          <span>👤 {d.person.name}</span>
                          <span>📅 {d.stueck.gueltigBis ? `${tt("bis")} ${tag(d.stueck.gueltigBis)}` : tt("zu ergänzen")}</span>
                          <span>🗓 {d.anzahl} · {tt("Betroffene Schichten")}</span>
                        </div>
                        <div className="kf-item-g">
                          {tt(erneuerungText(d))} · {tt("Verantwortlich: Verwaltung")}
                        </div>
                        <div className="kf-item-g">{tt(d.folge)}</div>
                        {/* LES VACATIONS, NOMMEES : qui, quand, quel chantier,
                            quelle fonction. Un compte sans ses noms est un
                            compte muet. Cinq lignes, puis le reste COMPTE. */}
                        <div className="kf-item-g" data-anker={`vorschau.verwaltung.schichten.${d.id}`}>
                          {d.schichten.slice(0, VORSCHAU_SCHICHT_FENSTER).map((s) => (
                            <span key={`${s.einsatzId}|${s.tag}`} className="kf-chip grau">{/* audit 09.11 (B) : une Schicht de la Vorschau n a pas d `id` (lib/vorschauAblauf.js planSchichten) — la cle est l Einsatz et son jour */}
                              {tag(s.tag)} · {s.baustelle} · {s.funktion}
                            </span>
                          ))}
                          {d.schichten.length > VORSCHAU_SCHICHT_FENSTER
                            ? (
                              <span className="kf-chip grau">
                                {d.schichten.length - VORSCHAU_SCHICHT_FENSTER} {tt("weitere betroffen")}
                              </span>
                            )
                            : null}
                        </div>
                        {typeof onVorschauAktion === "function" ? (
                          <div className="aktionen-unten">
                            {d.aktionen.map((a) => (
                              <button key={a.code} type="button" className="btn-ghost"
                                data-anker={`vorschau.verwaltung.aktion.${a.code}.${d.id}`}
                                onClick={(ev) => { ev.stopPropagation(); if (a.kontext && a.kontext.maId) kastenOeffnen(a.kontext.maId); onVorschauAktion(a, d); }}>
                                {tt(aktionLabel(a))}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
          </div>
        </section>
      ) : null}

      {/* --- n°70 : ÜBERSICHT — tous les Mitarbeiter × tous les types.
           Un clic sur la ligne ouvre l'Unterlagenkasten du MA. --- */}
      <MaDokUebersicht vw={vw} mitarbeiter={mitarbeiter} gesperrt={gesperrt}
        maId={maId} setMaId={kastenOeffnen} einstellungen={einstellungen} />

      {/* --- Dokumenttypen : registre par fonction (Scheine requis) --- */}
      <DokumentTypen vw={vw} toast={toast} einstellungen={einstellungen}
        akteur={akteur} rolle={rolle} darfRueckweg={darfRueckweg} /> <PlansperreJeFunktion vw={vw} mitarbeiter={mitarbeiter} toast={toast} einstellungen={einstellungen} akteur={akteur} rolle={rolle} />{/* HOTFIX PLANSPERRE 11.11.2026 : le réglage de la Sperre Funktion par Funktion */}

      {/* --- n°70 : l'UNTERLAGENKASTEN du Mitarbeiter choisi — tout est
           rangé, documenté, avec l'Ablaufdatum. --- */}
      <section className="sec" data-anker="verwaltung.unterlagenkasten">
        <div className="sec-h"><span className="sec-n">{secIkone("🗄️")}</span>
          <span className="sec-t">{tt("UNTERLAGENKASTEN — JE MITARBEITER")}</span>
          <span className="grow" />
          {/* ronde RESPONSIVE : `.sec-act kf-lt-akt` replie le choix du
              Mitarbeiter sous le titre au lieu de le serrer a cote de lui. */}
          <div className="sec-act kf-lt-akt">
            {/* S21 (05.09) : la premiere entree n'est PLUS un homme — un
                tiroir de Personalakte se choisit, il ne s'herite pas de
                l'ordre alphabetique. */}
            <JosanWahl className="inp w-text" data-anker="verwaltung.ma-wahl" value={maId} onChange={(e) => setMaId(e.target.value)}>
              <option value="">{tt("— Mitarbeiter wählen —")}</option>
              {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </JosanWahl>
          </div>
        </div>
        <div className="sec-b">
          {!maId && <div className="hint">{tt("Erst einen Mitarbeiter wählen.")}</div>}
          {/* 11.09.2026 — `einstellungen` descend jusqu'ici : l'état par
              fonction se juge sous le MÊME régime de blocage que la porte
              (strict ou non). Sans lui, le dossier jugerait au défaut de la
              maison et pourrait contredire le Wochenplan. */}
          {maId && <MaDokumente vw={vw} maId={maId} mitarbeiter={mitarbeiter} toast={toast}
            akteur={akteur} unterzeichner={unterzeichner} rolle={rolle} darfRueckweg={darfRueckweg}
            einstellungen={einstellungen} qualis={qualis} />}
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  n°70 : « un übersicht pour tout les mitarbeiter » — la matrice
//  MA × Dokumenttyp. Chaque cellule dit l'état du document : gültig
//  (avec date), läuft ab (jours restants), abgelaufen, fehlt.
// ============================================================
function MaDokUebersicht({ vw, mitarbeiter, gesperrt, maId, setMaId, einstellungen = null }) {
  const now = new Date();
  // BUGS-947 · S202-5 — LA MATRICE GELAIT SES STATUTS. Le `useMemo` ci-dessous
  // lit `now` pour juger « gültig / läuft ab / abgelaufen », mais `now` n'était
  // dans AUCUNE de ses dépendances (et la règle eslint est tue sur cette
  // ligne) : un écran laissé ouvert par-dessus minuit continuait d'annoncer
  // « läuft ab · bis 15.10 » pour un document périmé la veille, jusqu'à ce
  // qu'une donnée bouge. On ajoute une valeur qui change UNE FOIS PAR JOUR :
  // le même jour, rien ne se recalcule ; au passage de minuit, tout se relit.
  const heuteTag = heuteIso();
  // 11.09.2026 — LA MATRICE AUSSI NOMME CE QUI EST FERMÉ. Elle portait un
  // `Set` d'identifiants, donc une pastille « gesperrt » nue : le même défaut
  // que le radar juste au-dessus. Une `Map` garde l'entrée complète et
  // `sperrChipText` en fait la phrase — la même que le radar, mot pour mot.
  const gesperrtJeMa = useMemo(() => new Map((gesperrt || []).map((m) => [m.id, m])), [gesperrt]), sperrt = useMemo(() => nachweisSperrt(gesperrt), [gesperrt]);
  const zeilen = useMemo(() => mitarbeiter.map((m) => {
    const docs = dokumenteVon(vw.maDokumente, vw.dokumentTypen, m.id, now);
    const jeTyp = new Map();
    // AUDIT 06.08 (JOSAN-P1-039) — le commentaire disait « le plus récent »,
    // le code prenait le PREMIER de `docs`… qui est trié par GRAVITÉ
    // (abgelaufen d'abord). La matrice montrait donc le PIRE exemplaire d'un
    // type, jamais le plus récent.
    // C'est exactement le défaut que l'audit du 24.07 avait corrigé dans
    // `maPlanbar` : « un renouvellement ne débloquait pas — l'ancien exemplaire
    // périmé restait au dossier et continuait de bloquer ». Corrigé là-bas,
    // laissé ici : la Verwaltung renouvelait le BÜP de Bertil, l'app le
    // considérait planifiable, et sa vue d'ensemble continuait d'afficher
    // « ✗ abgelaufen ». L'écran alarmait sur un problème résolu.
    // On choisit donc comme `maPlanbar` : un exemplaire ENCORE VALABLE
    // l'emporte, et parmi eux celui qui expire le plus tard.
    const rang = (d) => (d.status === "abgelaufen" ? 0 : dokumentPruefung(d) === "geprueft" ? 2 : 1);   // A3 23.12 : wie maPlanbar — gültig UND kontrolliert zuerst
    for (const d of docs) {
      const alt = jeTyp.get(d.typId);
      if (!alt) { jeTyp.set(d.typId, d); continue; }
      if (rang(d) > rang(alt)
        || (rang(d) === rang(alt) && String(d.ablaufAm || "9999") > String(alt.ablaufAm || "9999")))
        jeTyp.set(d.typId, d);
    }
    return { ma: m, jeTyp, angefragt: angefragteSperrZeile(vw, m.id, now, einstellungen) };   // EXT-10 : ce que la porte du PLAN fermerait, fonction demandée par fonction demandée
  }), [mitarbeiter, vw.maDokumente, vw.dokumentTypen, heuteTag, einstellungen]); // eslint-disable-line react-hooks/exhaustive-deps

  const zelle = (d) => {
    if (!d) return <span className="fns" title={tt("fehlt")}>—</span>;
    const pruef = dokumentPruefung(d); const offen = pruef !== "geprueft" && d.status !== "abgelaufen"; const st = offen ? { farbe: pruef === "ungueltig" ? "rot" : "orange", label: PRUEF_LABEL[pruef] } : { ...statusInfo(d.status), farbe: nachweisFarbe(statusInfo(d.status).farbe, d.status, sperrt(d)) };
    const sym = d.status === "abgelaufen" || pruef === "ungueltig" ? "✗" : offen ? "?" : d.status === "laeuft_ab" ? "⚠" : "✓";
    return (
      <span className={"kf-chip " + st.farbe}
        title={`${tt(st.label)}${d.ablaufAm ? " · " + tt("bis") + " " + tag(d.ablaufAm) : ""}${d.status === "abgelaufen" && sperrt(d) === false ? " · " + tt(ERINNERUNG_TEXT) : ""}`}>
        {sym}{d.ablaufAm ? ` ${tag(d.ablaufAm)}` : ""}
      </span>);
  };

  return (
    <section className="sec" data-anker="verwaltung.uebersicht">
      <div className="sec-h"><span className="sec-n">{secIkone("📊")}</span>
        <span className="sec-t">{tt("ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Eine Zeile je Mitarbeiter, eine Spalte je Dokumenttyp. Klick auf die Zeile öffnet seinen Unterlagenkasten.")}</div>
        <div className="table-scroll" style={{ marginTop: 8 }}>
          <table className="tbl"><thead><tr>
            <th>{tt("Mitarbeiter")}</th>
            {vw.dokumentTypen.map((t) => <th key={t.id} title={t.name}>{istMedizinisch(t.kategorie) ? "🔒 " : ""}{t.name}</th>)}
          </tr></thead><tbody>
            {/* 05.09.2026, premium — LA LIGNE CHOISIE SE PEIGNAIT AVEC UN BLEU
                ÉTRANGER (`rgba(49,89,138,.08)`, écrit en dur dans le JSX) : un
                gris-bleu froid sur l'ivoire de la maison se voit comme une
                tache. Même intention, même geste, une teinte de la palette —
                la règle vit dans styles.js (`.vw-ma-zeile.on`), et la cellule
                collante du nom la suit.
                05.09.2026, ronde PREMIUM — ET LA LIGNE N'ÉTAIT ATTEIGNABLE QU'À
                LA SOURIS. Elle ouvre le dossier d'un homme : c'est un bouton, et
                un bouton se déclenche aussi au clavier. Même geste, trois
                entrées (clic, Entrée, Espace) ; l'Espace ne fait plus défiler la
                page quand la ligne a le focus. */}
            {zeilen.map(({ ma, jeTyp, angefragt }) => (
              <tr key={ma.id} data-such-key={"mitarbeiter:" + ma.id} data-anker="verwaltung.uebersicht.zeile" className={"vw-ma-zeile" + (ma.id === maId ? " on" : "")}
                role="button" tabIndex={0}
                onClick={() => setMaId(ma.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setMaId(ma.id); }
                }}
                title={tt("Unterlagenkasten öffnen")}>
                {/* 04.09 (22 h 40), Proprietaire : « gesperrt n est pas bien ecrit » — le jeton collait au nom ; nom et jeton
                    vivent dans une rangee flex (.ma-dok-name), le jeton garde sa forme de chip. */}
                <td className="b"><span className="ma-dok-name"><span>👤 {ma.name}</span>
                  {gesperrtJeMa.has(ma.id)
                    && <span className="kf-chip rot" data-anker="verwaltung.uebersicht.gesperrt">{sperrChipText(gesperrtJeMa.get(ma.id))}</span>}</span>{angefragt && <div className="kf-item-g" data-testid="uebersicht-angefragt-gesperrt">🔒 {angefragt}</div>}<div className="kf-item-g" data-testid="uebersicht-vorhanden">{vw.dokumentTypen.filter((t) => jeTyp.has(t.id)).length} {tt("von")} {vw.dokumentTypen.length} {tt("Dokumenten vorhanden")}</div></td>
                {vw.dokumentTypen.map((t) => <td key={t.id}>{zelle(jeTyp.get(t.id))}</td>)}
              </tr>))}
            {!zeilen.length && <tr><td colSpan={1 + vw.dokumentTypen.length} className="fns"><LeereListeStattZahl quelle="app:stammdaten" leer>{tt("Keine Mitarbeiter.")}</LeereListeStattZahl></td></tr>}
          </tbody></table>
        </div>
      </div>
    </section>
  );
}

// ============================================================
//  n°70/75 : le registre est FREI programmierbar — ajouter, éditer,
//  LÖSCHEN. Un type n'est PAS lié à des fonctions (n°75) : il est
//  PFLICHT ou il ne l'est pas — un Pflicht-Dokument manquant/abgelaufen
//  bloque le Mitarbeiter pour TOUTES les fonctions.
// ============================================================
// ============================================================
//  TEST 16 · DÉFAUT n°181 — LE TEXTE D'AIDE DÉCRIVAIT UN RÉGIME QUI
//  N'ÉTAIT PAS EN VIGUEUR.
//
//  Il affirmait : « PFLICHT = Voraussetzung: FEHLT das Dokument oder ist es
//  abgelaufen/ungeprüft, ist der Mitarbeiter für ALLE Funktionen gesperrt ».
//
//  Mesuré le 16.08 : un type créé avec `pflicht: true`, que PERSONNE ne
//  possède, laisse « WER IST NICHT PLANBAR » à (0) — et l'app a raison. Le
//  blocage sur document MANQUANT n'existe que sous le régime `auch_fehlend`
//  (réglable, décision du 24.07), et le régime par défaut est
//  `nur_abgelaufen` : seul un document PRÉSENT et périmé bloque.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Le régime est une
//  donnée, le texte était figé en dur et ne la lisait pas. Qui coche
//  « Pflicht » en lisant cette phrase croit poser une condition d'entrée ;
//  l'absence du document ne bloquera personne, et rien ne le dira.
//
//  Le texte dit désormais le régime EN VIGUEUR, et dit qu'il se règle.
// ============================================================
export function DokumentTypen({ vw, toast, einstellungen = null, akteur, rolle = "", darfRueckweg = false }) {
  const regel = dokumentRegel(einstellungen), wacheFehler = useSchreibWache("verwaltung", "dokumentTypSpeichern");
  const [form, setForm] = useState(null); const typLaeuft = useRef(false); // null | {id?,name,kategorie,pflicht}
  const korb = vw.dokumentTypenPapierkorb || [];

  const speichern = async () => { if (typLaeuft.current) return; typLaeuft.current = true;   // R29A-12 : le second tap ne repart pas (« bereits vorhanden » après « ✓ »)
    const vorher = stempelNehmen(); try {
      await vw.dokumentTypSpeichern(form);
      if (!ehrlichMelden(vorher, toast, "✓ " + tt("Dokumenttyp gespeichert"))) return;
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); } finally { typLaeuft.current = false; }
  };

  // n°402 (K-0151) : deux clics coup sur coup lisaient le même `t` capturé
  // par la closure et écrivaient la même valeur. La cible se calcule désormais
  // sur l'état écrit, dans le repository (sérialisé par clé).
  // 11.09.2026 — cocher/decocher une fonction du type en cours d'edition.
  // La liste est ecrite en CODES (« 375 ») : c'est l'ecriture officielle du
  // catalogue, et `funktionsCode` reconnait les anciennes quand un type en
  // porte encore.
  const funktionUmschalten = (code) => setForm((f) => {
    const liste = Array.isArray(f && f.voraussetzungFuerFunktionen) ? f.voraussetzungFuerFunktionen : [];
    return { ...f, voraussetzungFuerFunktionen: liste.some((x) => funktionsCode(x) === code)
      ? liste.filter((x) => funktionsCode(x) !== code)
      : [...liste, code] };
  });

  const pflichtUmschalten = async (t) => {
    // BUGS-947 · S202-6 — L'AUTEUR N'ÉTAIT PAS DE LA MÊME ESPÈCE QUE CHEZ LA
    // VOISINE. Cette porte passait `verlaufAkteur()`, l'OBJET de session
    // (`{ name, rolle, drole }`), que le dépôt écrit tel quel dans
    // `spure({ akteur: typ.akteur })` ; `loeschen`, trois lignes plus bas,
    // passe la chaîne `akteur`. Le journal portait donc, pour deux gestes du
    // même écran sur la même pièce, deux formes d'auteur — et une bascule
    // « Pflicht » lève ou pose la règle qui bloque un homme pour TOUTES ses
    // fonctions : c'est le genre de ligne qu'on relit. Un auteur se dérive du
    // compte, et il s'écrit comme le nomme la maison, en une seule forme.
    if (folgenVorGesteAn()) { const wird = !pflichtFuerAlle(t), ja = await frage({ titel: `${t.name} — ${tt(wird ? "für alle Pflicht machen?" : "nicht mehr für alle Pflicht?")}`, details: <FolgenBueroTor geste="typ" daten={{ typId: t.id, nachher: { ...t, pflicht: wird } }} />, okLabel: tt(wird ? "Pflicht machen" : "Pflicht aufheben"), gefahr: false }); if (!ja) return; } try { await vw.dokumentTypPflichtUmschalten(t.id, akteur || tt("Verwaltung"), !pflichtFuerAlle(t)); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // 04.09.2026, ronde ABC — LA QUESTION DEMANDE UN MOTIF, ET LA PIÈCE VA À LA
  // CORBEILLE. Un Dokumenttyp `Pflicht` est la règle qui bloque un homme pour
  // TOUTES ses fonctions quand son Schein a expiré (n°75) : le retirer lève ce
  // blocage pour toute la maison, et la question ne demandait rien.
  const loeschen = async (t) => {
    // 04.09.2026 (22 h 50), Proprietaire : « on me demande le Grund, puis "In den Papierkorb", puis on me dit
    // "erst entfernen" — je ne comprends pas ». Le refus du magasin (n°70 : un type encore porte par des
    // Dokumente ne part pas) arrivait APRES la question et son motif. Il se dit AVANT, en clair, avec le
    // nombre et le chemin — et aucun motif n'est demande pour rien.
    const traeger = (vw.maDokumente || []).filter((d) => d && d.typId === t.id && !d.deletedAt).length;
    if (traeger > 0) {
      await frage({ titel: tt("Dokumenttyp noch in Gebrauch"),
        text: `${t.name} · ${traeger} ${tt("Dokument(e)")}`,
        details: tt("Dieser Typ wird noch von Dokumenten getragen. Entferne zuerst diese Dokumente im Unterlagenkasten der betroffenen Mitarbeiter — danach kann der Typ in den Papierkorb."),
        gefahr: false, okLabel: tt("Verstanden") });
      return;
    }
    const a = await frage({ titel: tt("Dokumenttyp löschen — warum? (Pflicht)"),
      text: [t.name, tt(kategorieLabel(t.kategorie)), istVoraussetzungTyp(t) ? tt("Pflicht") : ""]
        .filter(Boolean).join(" · "),
      gefahr: istVoraussetzungTyp(t),
      details: <>{tt("Der Typ wandert in den Papierkorb — er behält seine Kennung, kann mit Grund zurückgeholt werden, und die bereits erfassten Dokumente finden ihn dann wieder.")}<FolgenBueroTor geste="typ" daten={{ typId: t.id, nachher: null }} /></>,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("In den Papierkorb") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    const vorher = stempelNehmen(); try {
      await vw.dokumentTypLoeschen(t.id, akteur || tt("Verwaltung"), String(a.text).trim());
      ehrlichMelden(vorher, toast, "🗑 " + tt("Dokumenttyp entfernt — im Papierkorb"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <section className="sec" data-anker="verwaltung.dokumenttypen">
      <div className="sec-h"><span className="sec-n">{secIkone("🗂️")}</span>
        <span className="sec-t">{tt("DOKUMENTTYPEN — REGISTER")} (<GeleseneZahl n={zahlOderStrich(vw.dokumentTypen.length, QUELLE.personal)} quelle={VERWALTUNG_KEY} />)</span>
        <span className="grow" />
        {!form && !wacheFehler && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={(e) => { hinMelden(e.currentTarget); setForm({ name: "", kategorie: "schein", pflicht: false,
            voraussetzungFuerFunktionen: [],
            warnungTage: warnungTageText(null) }); }}>＋ {tt("Typ")}</button>}
      </div>
      <div className="sec-b">{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-schreibwache-refus">🔒 {wacheFehler}</div>}
        <div className="hint">{tt("Frei programmierbar: Typ anlegen, umbenennen, löschen — jede Spalte der Übersicht kommt von hier.")}{" "}
          {regel === "auch_fehlend"
            ? tt("PFLICHT = Voraussetzung: fehlt das Dokument oder ist es abgelaufen/ungeprüft, ist der Mitarbeiter für ALLE Funktionen gesperrt (J-30/J-7 Warnung).")
            : tt("PFLICHT = Voraussetzung: ist das Dokument abgelaufen oder ungeprüft, ist der Mitarbeiter für ALLE Funktionen gesperrt (J-30/J-7 Warnung). Ein FEHLENDES Dokument sperrt derzeit NICHT — das ist einstellbar.")}{!plansperreHauptAn() && <b> {tt(HAUPT_AUS_TEXT)}</b>}</div>
        {form && (
          <div className="kf-item blau" style={{ marginTop: 10 }}>
            <div className="fp-form">
              <label className="lbl">{tt("Name")} *
                <input className="inp" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="lbl">{tt("Kategorie")}
                <JosanWahl className="inp" value={form.kategorie} disabled={!!form.id && medizinVerdeckt()} title={form.id && medizinVerdeckt() ? tt("Die Kategorie eines bestehenden Dokumenttyps ändert nur, wer medizinische Dokumente lesen darf") : undefined} onChange={(e) => setForm({ ...form, kategorie: e.target.value })}>
                  {DOKUMENT_KATEGORIEN.map((k) => <option key={k} value={k}>{tt(kategorieLabel(k))}</option>)}
                </JosanWahl></label>
              {/* 05.09.2026 — S22 « Die Ablauf-Treppe ». Le magasin porte
                  `warnungTage` par type depuis toujours et `warnStufe` sait
                  franchir N marches ; aucun écran ne l'écrivait, donc tout
                  type restait à 30/7 pour l'éternité. Voici la main. */}
              <label className="lbl">{tt("Warnung (Tage vor Ablauf)")}
                <input className="inp" data-testid="dokumenttyp-warnstufen"
                  value={form.warnungTage != null ? form.warnungTage : warnungTageText(null)}
                  placeholder="60, 30, 7"
                  onChange={(e) => setForm({ ...form, warnungTage: e.target.value })} /></label>
              {/* BUGS-947 · S202-7 — LE LIBELLÉ PROMETTAIT UN BLOCAGE QUI
                  N'EXISTE PAS SOUS LE RÉGIME EN COURS. Il disait toujours
                  « fehlt/abgelaufen sperrt ALLE Funktionen », alors que
                  l'indication juste au-dessus, elle, bascule sur `regel` :
                  sous `nur_abgelaufen`, un document MANQUANT ne bloque
                  personne. La case se lit maintenant comme le régime.
                  LIMITE NOMMÉE : la phrase exacte (« abgelaufen/ungeprüft
                  sperrt ALLE Funktionen ») serait une clé NEUVE, et les
                  clés d'interface vivent dans `src/i18n.js` — hors de ce
                  lot. On compose donc avec trois clés qui existent déjà dans
                  les cinq langues ; le « ungeprüft », lui, reste dit en
                  entier par l'indication du dessus, qui le porte déjà. */}
              <label className="chk" style={{ alignSelf: "end" }}>
                <input type="checkbox" checked={!!form.pflicht}
                  onChange={(e) => setForm({ ...form, pflicht: e.target.checked })} />
                {regel === "auch_fehlend"
                  ? tt("Pflicht — fehlt/abgelaufen sperrt ALLE Funktionen")
                  : `${tt("Pflicht")} — ${tt("abgelaufen")} → ${tt("nicht planbar")}`}</label>
            </div>
            {/* ============================================================
                11.09.2026 — LA MAIN QUI MANQUAIT SOUS LA RÈGLE.
                `voraussetzungFuerFunktionen` existe au magasin depuis la
                migration P5 et c'est LUI que la règle lit depuis l'ordre du
                CEO ; aucun écran ne l'écrivait. La Verwaltung pouvait donc
                lire treize Prüfungsscheine de fonction sans jamais pouvoir en
                créer un quatorzième, ni corriger la fonction d'un type.
                ============================================================ */}
            {!form.pflicht && (
              <div className="kf-item-g" style={{ marginTop: 8 }}>
                <div className="fns" style={{ marginBottom: 4 }}>
                  ⚙ {tt("Voraussetzung für Funktionen")} — {tt("Ohne Pflicht sperrt dieses Dokument nur die angekreuzten Funktionen.")}</div>
                <div className="reihe" style={{ flexWrap: "wrap", gap: 8 }}>
                  {FUNKTIONS_KATALOG.map((f) => (
                    <label className="chk" key={f.code}>
                      <input type="checkbox" data-testid={"dokumenttyp-funktion-" + f.code}
                        checked={(form.voraussetzungFuerFunktionen || []).some((x) => funktionsCode(x) === f.code)}
                        onChange={() => funktionUmschalten(f.code)} />
                      {f.code} {f.kuerzel}</label>))}
                </div>
                {/* 11.09.2026 — LE TYPE QUI NE FERME RIEN LE DIT LUI-MÊME.
                    Ni Pflicht, ni fonction cochée : ce papier se suit, il
                    s'archive, il alarme à l'échéance… et il ne bloque
                    personne. C'est un réglage légitime (le Führerschein vit
                    ainsi), mais il doit se VOIR au moment où on l'écrit —
                    sinon la Verwaltung croit avoir posé une condition, et le
                    manque reste caché derrière un écran d'accord. */}
                {!(form.voraussetzungFuerFunktionen || []).length && (
                  <div className="hint" style={{ marginTop: 6 }}>
                    {tt("Keine Funktion angekreuzt: dieses Dokument sperrt niemanden.")}</div>
                )}
              </div>
            )}
            <div className="hint" style={{ marginTop: 6 }}>
              {tt("Eine Stufe = eine Meldung, einmalig. Mehrere Tage mit Komma trennen — z. B. 60, 30, 7 warnt zwei Monate, einen Monat und eine Woche vor Ablauf. Leer = 30, 7.")}
              {" "}<b>{tt("Vorschau")}:</b>{" "}
              {warnungTageParsen(form.warnungTage).length
                ? warnungTageParsen(form.warnungTage).map((n) => "J-" + n).join(" · ")
                : tt("J-30 · J-7")}
            </div>{form.id && <FolgenBueroTor geste="typ" daten={{ typId: form.id, nachher: { ...((vw.dokumentTypen || []).find((t) => t.id === form.id) || {}), ...form } }} />}
            <div className="kf-lt-akt" style={{ marginTop: 10 }}>
              {!wacheFehler && <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>}
              <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        <div className="table-scroll ts-karten" style={{ marginTop: 10 }}>
          {/* 04.09.2026, ronde RESPONSIVE — le registre des Dokumenttypen se
              lit en CARTES sous 620 px (`tbl-karten` + `data-lbl`) : le nom du type
              en titre, la categorie et la Pflicht sur leur ligne. La MATRICE
              Mitarbeiter × Dokumenttypen juste au-dessus, elle, garde son
              defilement horizontal — la sonde a9-r07 la mesure ainsi (ses
              colonnes sont nombreuses et variables, une carte n'y peut rien). */}
          <table className={"tbl" + karten(vw.dokumentTypen.length) + " vw-tbl"}><thead><tr>
            <th>{tt("Dokumenttyp")}</th><th>{tt("Kategorie")}</th>
            <th>{tt("Warnung (Tage vor Ablauf)")}</th>
            <th>{tt("Pflicht (sperrt alles)")}</th><th className="no-print" />
          </tr></thead><tbody>
            {vw.dokumentTypen.map((t) => (
              <tr key={t.id} data-verwaltung-key={t.id}>
                <td className="b" style={{ overflowWrap: "anywhere" }} data-lbl={tt("Dokumenttyp")}>{istMedizinisch(t.kategorie) ? "🔒 " : "📄 "}{t.name}
                  {/* 11.09.2026 — LE TYPE DIT POUR QUELLES FONCTIONS IL VAUT.
                      Sans cette ligne, treize Prüfungsscheine se ressemblent au
                      catalogue et rien ne dit lequel ferme quoi.

                      …MAIS PAS QUAND IL EST PFLICHT. Un type coché Pflicht ferme
                      TOUTES les fonctions et n'en nomme aucune (`betroffene
                      Funktionen` rend [] pour lui) : une liste laissée là par un
                      réglage antérieur promettrait « condition pour 375 HIB » sur
                      la ligne même où « ⚠ Pflicht » dit l'inverse. On ne montre
                      donc que ce que la règle applique vraiment. La liste n'est
                      pas effacée pour autant : décocher Pflicht la rend telle
                      quelle, et aucun réglage ne se perd en chemin. */}
                  {!pflichtFuerAlle(t) && !!typFunktionenText(t)
                    && <div className="fns" data-testid={"dokumenttyp-funktionen-" + t.id}>
                      ⚙ {tt("Voraussetzung für")} {typFunktionenText(t)}</div>}</td>
                <td data-lbl={tt("Kategorie")}><span className="kf-chip grau">{tt(kategorieLabel(t.kategorie))}</span></td>
                {/* S22 — l'escalier se LIT au registre : autant de marches que
                    le type en porte, du plus large au plus serré. */}
                <td data-lbl={tt("Warnung (Tage vor Ablauf)")} data-testid={"dokumenttyp-stufen-" + t.id}>
                  {warnungTageParsen(t.warnungTage).length
                    ? warnungTageParsen(t.warnungTage).map((n) => (
                      <span key={n} className="kf-chip blau" style={{ marginRight: 4 }}>{"J-" + n}</span>))
                    : <><span className="kf-chip blau" style={{ marginRight: 4 }}>{tt("J-30")}</span>
                      <span className="kf-chip blau">{tt("J-7")}</span></>}
                </td>
                <td data-lbl={tt("Pflicht (sperrt alles)")}>
                  {/* 05.09.2026, premium — la bascule DIT enfin qu'elle est
                      enfoncée : `.fp-typ-on` n'était peint que sous un parent
                      `.fp-typ`, que cette cellule n'a pas. La règle est posée
                      pour `.tbl.vw-tbl` (bloc « verwaltung & documents » de
                      styles.js) et `aria-pressed` porte le même fait au
                      lecteur d'écran. La classe, elle, ne bouge pas — le banc
                      a9-ronde8 la lit mot pour mot. */}
                  {wacheFehler ? <span className={pflichtFuerAlle(t) ? "kf-chip orange no-print" : "no-print"} data-anker="verwaltung.dokument-typ-pflicht-lesen">{pflichtFuerAlle(t) ? "⚠ " + tt("Pflicht") : "·"}</span> : <button className={"btn-ghost sm no-print" + (pflichtFuerAlle(t) ? " fp-typ-on" : "")}
                    aria-pressed={!!pflichtFuerAlle(t)} aria-label={tt("Pflicht für alle")}
                    title={pflichtFuerAlle(t) ? tt("Pflicht — Klick hebt auf") : tt("Klick macht dieses Dokument zur Pflicht")}
                    onClick={() => pflichtUmschalten(t)} data-anker="verwaltung.verwaltung.dokument-typ-pflicht-umschalten">{pflichtFuerAlle(t) ? "⚠ " + tt("Pflicht") : "·"}</button>}
                  <span className="print-only">{pflichtFuerAlle(t) ? "⚠" : ""}</span>{!!pflichtAusnahmeHinweis(t) && <div className="fns" data-testid={"dokumenttyp-pflicht-ausnahme-" + t.id}>{tt(pflichtAusnahmeHinweis(t))}</div>}
                </td>
                <td className="no-print" style={{ whiteSpace: "nowrap" }}>{!wacheFehler && <>
                  <button className="linkbtn" aria-label={tt("Dokumenttyp bearbeiten")} title={tt("Dokumenttyp bearbeiten")} onClick={() => setForm({ ...t, pflicht: pflichtFuerAlle(t),
                    warnungTage: warnungTageText(t.warnungTage) })}>✎</button>
                  <button className="linkbtn del" title={tt("Dokumenttyp löschen")} aria-label={tt("Dokumenttyp löschen")} onClick={() => loeschen(t)} data-anker="verwaltung.verwaltung.dokument-typ-loeschen">🗑</button>
                </>}</td>
              </tr>))}
            {!vw.dokumentTypen.length && <tr><td colSpan={5} className="fns">{tt(oderLuecke("Noch kein Dokumenttyp — mit ＋ Typ anlegen.", VERWALTUNG_KEY))}</td></tr>}
          </tbody></table>
        </div>
        {/* 04.09.2026, ronde ABC — LA CORBEILLE SE VOIT. Une pièce en corbeille
            qu'aucun écran ne liste est une perte avec une cérémonie en plus
            (modèle des Schulungen et des Kostenpositionen, ronde 7). */}
        {!!korb.length && (
          <details className="vw-korb" style={{ marginTop: 12 }}>
            <summary>🗑 {tt("Papierkorb — entfernte Dokumenttypen")} ({korb.length})</summary>
            {/* 05.09.2026, premium — la corbeille se lit en CARTES sous 620 px
                (`ts-karten` + `tbl-karten` + `data-lbl`) : quatre colonnes ne
                tiennent pas dans 360 px, et une date sans son etiquette n est
                plus une date. Au poste, le tableau reste un tableau. */}
            <div className="table-scroll ts-karten" style={{ marginTop: 8 }}>
              <table className={"tbl" + karten(korb.length) + " vw-tbl"}><thead><tr>
                <th>{tt("Dokumenttyp")}</th><th>{tt("Kategorie")}</th>
                <th>{tt("entfernt")}</th><th>{tt("Grund")}</th><th className="no-print" />
              </tr></thead><tbody>
                {korb.map((t) => (
                  <tr key={t.id}>
                    <td className="b" style={{ overflowWrap: "anywhere" }} data-lbl={tt("Dokumenttyp")}>📄 {t.name}{t.pflicht ? " ⚠" : ""}</td>
                    <td data-lbl={tt("Kategorie")}><span className="kf-chip grau">{tt(kategorieLabel(t.kategorie))}</span></td>
                    <td data-lbl={tt("entfernt")}>{tag(t.deletedAt)}{t.geloeschtVon ? ` · ${t.geloeschtVon}` : ""}</td>
                    <td data-lbl={tt("Grund")}>{t.geloeschtGrund || "—"}</td>
                    <td className="no-print">
                      <RueckwegKnopf darf={darfRueckweg} testId={"dokumenttyp-zurueck-" + t.id} anker="verwaltung-dokumenttyp-loeschen-retour" datenId={t.id}
                        label="↩ Wiederherstellen"
                        titel="Dokumenttyp wiederherstellen — Grund ist Pflicht"
                        text={t.name}
                        details="Der Typ kehrt mit seiner Kennung zurück: bereits erfasste Dokumente finden ihn wieder, und eine Pflicht-Regel sperrt wieder wie zuvor."
                        okLabel="Wiederherstellen"
                        erfolg="Dokumenttyp wiederhergestellt — im Verlauf dokumentiert"
                        toast={toast}
                        onGrund={(g) => vw.dokumentTypWiederherstellen({ id: t.id, grund: g, akteur, drole: rolle })} />
                      <RueckwegKnopf darf={darfRueckweg} testId={"dokumenttyp-endgueltig-" + t.id}
                        label="🗑 Endgültig löschen" gefahr className="linkbtn del"
                        titel="Dokumenttyp endgültig löschen — Grund ist Pflicht"
                        text={t.name}
                        details="Der Dokumenttyp verschwindet endgültig und kann nicht wiederhergestellt werden. Dokumente dieses Typs müssen vorher ebenfalls endgültig gelöscht sein."
                        okLabel="Endgültig löschen"
                        erfolg="Dokumenttyp endgültig gelöscht — im Verlauf dokumentiert"
                        toast={toast}
                        onGrund={(g) => vw.dokumentTypEndgueltigLoeschen({ id: t.id, grund: g, akteur, drole: rolle })} />
                    </td>
                  </tr>))}
              </tbody></table>
            </div>
          </details>)}
      </div>
    </section>
  );
}

export function MaDokumente({ vw, maId, mitarbeiter, toast, akteur, unterzeichner = "", rolle = "", darfRueckweg = false, qualis = null,
  einstellungen = null }) {
  //  Le repli `|| {}` fabriquait un objet NEUF a chaque rendu, ce qui faisait
  //  changer la dependance ci-dessous a chaque fois : la memorisation ne
  //  memorisait rien. Elle tient dans son propre memo.
  const ma = useMemo(() => mitarbeiter.find((m) => m.id === maId) || {}, [mitarbeiter, maId]), wacheFehler = useSchreibWache("verwaltung", "dokumentSpeichern");
  // 24.09.2026 — CETTE LISTE EST UNE COPIE, ET C'EST DOUBLEMENT UTILE.
  //  `funktionenVon` rend la liste DU MAGASIN telle quelle, sans copie : le
  //  composant tenait donc une reference vivante sur l'etat, que n'importe
  //  quel appelant pourrait modifier sous lui. Le compilateur React le voyait
  //  et refusait d'optimiser tout le composant, en nommant precisement cette
  //  dependance (« may be modified later ») pour le memo de `lage` en dessous.
  //  Une copie memorisee ferme les deux : la valeur devient suivie, et l'ecran
  //  ne partage plus son tableau avec le magasin.
  const fn = useMemo(() => [...funktionenVon(ma, vw.maFunktionen)], [ma, vw.maFunktionen]); const fnAuto = useMemo(() => new Set(sipoAutomatisch(fn).map((c) => funktionsCode(c))), [fn]); const fnLage = useMemo(() => [...fn, ...sipoAutomatisch(fn)], [fn]); const dokGelesen = !useLeseFehler("state:verwaltung") && Array.isArray(vw.maDokumente);   // V1 (11.11.2026) : non lu (null) ou lecture tombée (repli []) ≠ dossier vide
  const docs = useMemo(() => dokumenteVon(vw.maDokumente, vw.dokumentTypen, maId, new Date()),
    [vw.maDokumente, vw.dokumentTypen, maId]); const verbundenWelt = useMemo(() => (dokGelesen ? { jetzt: new Date().toISOString(), maDokumente: (vw.maDokumente || []).map((x) => (x && x.mitarbeiterId === maId && !x.maName ? { ...x, maName: ma.name || "" } : x)), dokumentTypen: vw.dokumentTypen || null } : { jetzt: new Date().toISOString() }), [dokGelesen, vw.maDokumente, vw.dokumentTypen, maId, ma.name]);   // PLAN SMART 12.11 · CH5 : les fiches que l'écran a lues, nommées par la personne ouverte ; non lues = clé absente
  // 04.09.2026, ronde 7 — LES ARCHIVÉS SE VOIENT ENFIN. `dokumentLoeschen`
  // pose un `deletedAt` depuis toujours : la pièce n'était PAS détruite, elle
  // était devenue invisible — et l'homme restait « nicht planbar » sans que
  // personne puisse voir pourquoi ni revenir dessus. La liste ci-dessous ne
  // fabrique rien : elle montre ce que le magasin gardait déjà.
  const archiviert = useMemo(() => (vw.maDokumente || [])
    .filter((d) => d && d.mitarbeiterId === maId && d.deletedAt)
    .map((d) => ({ ...d, typName: ((vw.dokumentTypen || []).find((t) => t.id === d.typId) || {}).name || d.typId || "—" }))
    .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt))),
  [vw.maDokumente, vw.dokumentTypen, maId]);
  // 11.09.2026 — l'état de CHAQUE fonction de cet homme, à la date du jour.
  // La liste suit son registre : la vider revient à n'avoir aucune fonction,
  // et le bloc disparaît alors de lui-même (LOT I, 11.11.2026 : pas de ligne « Helfer » présumée).
  const medTaktL = medizinStand(); const lage = useMemo(() => { void medTaktL; if (!dokGelesen) return []; return funktionsLage(   // V1 : source muette → aucun « gesperrt » affirmé   // B2 : la réponse du serveur refait le calcul
    (vw.maDokumente || []).filter((d) => d && d.mitarbeiterId === maId && !d.deletedAt),
    vw.dokumentTypen, fnLage, new Date(), einstellungen, { maId }); },   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur · Sipo⇒425 : fnLage = + 425 dérivé (affichage)
  [vw.maDokumente, vw.dokumentTypen, maId, fnLage, einstellungen, medTaktL, dokGelesen]);
  // 07.10.2026 · clause 385, chaîne « Aufnahme » — la MÊME question que la
  // porte de planification, posée pour toutes ses fonctions à la fois
  // (`maPlanbar`). La chaîne ne s'offre qu'à une personne qui n'est pas
  // planifiable : c'est là qu'une entrée reste à mener. Les motifs se disent
  // par `sperrGruendeText`, la phrase de la cellule du Wochenplan.
  const medTakt = medizinStand(); const aufnahme = useMemo(() => { void medTakt;   // B2 : medTakt — la réponse du serveur (planbar_medizinisch) refait le calcul
    if (!dokGelesen || !Array.isArray(vw.dokumentTypen)) return aufnahmeLage({});
    const p = maPlanbar(vw.maDokumente.filter((d) => d && d.mitarbeiterId === maId && !d.deletedAt),
      vw.dokumentTypen, fn, new Date(), einstellungen, { maId });   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur (QM)
    return { ...aufnahmeLage({ planbar: p }), gruendeText: p.gruende.length ? sperrGruendeText(p.gruende) : "" };
  }, [vw.maDokumente, vw.dokumentTypen, maId, fn, einstellungen, medTakt, dokGelesen]);
  // ============================================================
  //  01.10.2026 · S1 (Wortlaut 274) — LES SOURCES DE LA LECTURE DE COUVERTURE.
  //
  //  RIEN N'EST RECALCULÉ ICI. Le registre (`lib/pflichten/registre.js`) lit les
  //  MÊMES règles que `funktionsLage` juste au-dessus — `istVoraussetzung`,
  //  `dokumentRegel`, `dokumentPruefung` — et pose une AUTRE question : non pas
  //  « puis-je le planifier maintenant », mais « qu'est-ce qu'il faut établir,
  //  pour cette période, et qui le valide ». Les deux lignes se complètent sans
  //  se contredire ; c'est pour cela qu'elles se touchent à l'écran.
  //
  //  UNE CLÉ ABSENTE EST MUETTE, ET LA LECTURE LE DIT. `state:qualis` et les
  //  Unterweisungen ne sont PAS chargés dans cet écran : on ne les passe donc
  //  pas, et la lecture ne les réclame pas (une famille sans source n'est pas
  //  interrogée). Les passer à `null` aurait affiché une limite pour une
  //  question que personne n'a posée.
  // ============================================================
  const pflichtQuellen = useMemo(() => ({
    dokumentTypen: vw.dokumentTypen,
    maDokumente: dokGelesen ? vw.maDokumente.filter((d) => d && d.mitarbeiterId === maId) : null,   // V1 : null = « nicht gelesen » (lib/pflichten/registre.js LISTE), jamais []
    funktionen: fn,
    einstellungen,
  }), [vw.dokumentTypen, vw.maDokumente, maId, fn, einstellungen, dokGelesen]);
  const pflichtObjekt = useMemo(() => ({ art: "person", id: maId, name: ma.name || maId }),
    [maId, ma.name]);
  /** LA RECHERCHE AUTORISÉE, par obligation. Elle rend `null` quand le magasin
   *  des documents n'a pas répondu : la ligne dira « nicht bewertet », jamais
   *  « fehlt » — une source inaccessible n'établit pas un manque (§5). */
  const nachweiseFuer = useMemo(() => (p) => {
    if (!dokGelesen) return null;
    if (!p || !p.nachweisVerlangt || !p.nachweisVerlangt.typId) return []; if (medizinVerdeckt() && (vw.dokumentTypen || []).some((t) => t && t.id === p.nachweisVerlangt.typId && (t.maskiert || istMedizinisch(t.kategorie) || !String(t.kategorie == null ? "" : t.kategorie).trim()))) return null;   // P076-F2 : une pièce médicale masquée à ce profil n'est pas une pièce manquante
    return vw.maDokumente
      .filter((d) => d && d.mitarbeiterId === maId && !d.deletedAt
        && d.typId === p.nachweisVerlangt.typId)
      .map((d) => ({ id: d.id, typId: d.typId,
        gueltigVon: d.ausgestelltAm || null, gueltigBis: d.ablaufAm || null,
        pruefung: dokumentPruefung(d) }));
  }, [vw.maDokumente, vw.dokumentTypen, maId, dokGelesen]);
  const [fnEdit, setFnEdit] = useState(false);
  const [fnText, setFnText] = useState(fn.join(", "));
  const [form, setForm] = useState(null); const [dossierVon, setDossierVon] = useState(maId); if (dossierVon !== maId) { setDossierVon(maId); setForm(null); setFnEdit(false); setFnText(fn.join(", ")); }   // M10-B4 (04.12) : UN DOSSIER PAR PERSONNE — monté sans clé, le formulaire ✎ et l'éditeur des Funktionen survivaient au changement de personne et « Speichern » écrivait chez la suivante ; ils se ferment (état ajusté au rendu). Banc b4-madokumente-personwechsel-browser ; ligne repliée : l'écran ne gagne aucune ligne (1:1)

  // n°410-suite (K-0199) : pendant un vrai 401, le formulaire se fermait et le
  // toast disait « gespeichert » — la file avait RETENU l'écriture (n°404). Le
  // storage ne jette pas (rien n'est perdu) ; l'écran, lui, doit le savoir.
  //
  // 06.09.2026 · S41 (confirmation KONF2) — TROIS CHOSES CHANGENT ICI.
  //  ① LE GARDE S'APPLIQUE AUX QUATRE GESTES, plus seulement à deux. Mesuré au
  //    banc : `funktionenSetzen` et `dokumentLoeschen` n'écrivent QUE
  //    `state:verwaltung`, `sSet` ne jette PAS sur une session morte — l'écran
  //    disait donc « ✓ Funktionen gespeichert » et « Dokument entfernt » pour
  //    des écritures restées en file. Or les Funktionen PILOTENT `planbar` :
  //    retirer « 150 SA » à un homme le sort de ses Schichten. Le retrait, lui,
  //    envoyait en plus sa cloche au porteur du document (`melde`).
  //  ② IL NE PARLE QUE DE *SON* GESTE. Une saisie garée AVANT — une
  //    Personalakte retenue par la session morte de tout à l'heure, qui par le
  //    n°404 n'en repartira pas seule — répondait « oui » à la question posée
  //    à l'ÉTAT de la file, et faisait crier ⛔ sur un enregistrement RÉUSSI,
  //    dont le `return` sautait alors `setFnEdit(false)` / `setForm(null)`.
  //  ③ IL NOMME LA CAUSE QU'IL A LUE. `wartetAufBestaetigung` vaut vrai pour
  //    les trois motifs de `HALTEGRUENDE` ; la phrase n'en nommait qu'un.
  // La règle est écrite une seule fois dans la maison (`kollisionsText.js`,
  // ②bis) ; ici on la lit.
  // BUGS-947 · S202-2 : ces trois lectures vivent désormais au niveau du
  // MODULE (juste sous `neuerRuf`), parce que l'onglet Schulungen en avait
  // besoin lui aussi — une règle recopiée dans un second onglet s'oublie au
  // troisième. Rien ne change ici : `AUSSTAND_KEYS`, `stempelNehmen` et
  // `zurueckgehalten` ne lisent que des imports et la file du magasin.

  //  08.10.2026 · CLAUSE 519 — « PAS DE FONCTION SANS CODE », ICI AUSSI.
  //
  //  Ce champ écrit la MÊME donnée que la Zuordnung (clause 519 : plusieurs
  //  fonctions à la fois, modifiables à tout moment), mais il l'écrivait en
  //  texte libre et SANS la garde du catalogue. La porte de la Zuordnung,
  //  elle, refuse depuis toujours, et sa raison est écrite chez elle :
  //  « `normCodes` efface ce qui ne désigne aucune fonction du catalogue, et
  //  refuser ici vaut mieux que d'écrire une liste raccourcie en silence. »
  //  Sans cette garde, « 100 SL » au lieu de « 100 SI » s'enregistrait, puis
  //  tombait au premier `normCodes` d'un lecteur : la personne croyait avoir
  //  classé un homme, et rien n'avait été classé.
  //
  //  ON REFUSE, ON NE RACCOURCIT PAS, et le refus NOMME ce qu'il refuse :
  //  une liste silencieusement écourtée est pire qu'une erreur, parce qu'elle
  //  a l'air d'avoir marché.
  const speichernFn = async () => {
    const arr = fnText.split(",").map((s) => clean(s)).filter(Boolean);
    const gueltig = normCodes(arr);
    const abgelehnt = arr.filter((x) => !normFunktion(x));
    if (abgelehnt.length) {
      toast && toast("⛔ " + tt("Keine dieser Funktionen steht im Katalog")
        + " : " + abgelehnt.join(", "), "err");
      return;
    }
    const vorher = stempelNehmen();
    // BUGS-947 · S201-5 — CET `await` N'AVAIT PAS DE FILET. `funktionenSetzen`
    // LEVE (maId manquant, code hors catalogue, refus de la garde de rôle) :
    // le rejet partait non capture, l'utilisateur ne voyait AUCUN message, le
    // formulaire restait ouvert sur une liste qu'il croyait enregistree. Meme
    // filet que `speichernDok` juste dessous, et le meme mot.
    try { await vw.funktionenSetzen(maId, gueltig); }
    catch (e) { toast && toast(tt(e.message), "err"); return; }
    const wort = zurueckgehalten(vorher);
    if (wort) { toast && toast("⛔ " + wort, "err"); return; }
    sagErfolg(toast, "✓ " + tt("Funktionen gespeichert"));   // R29A-7
    setFnEdit(false);
  };
  // n°401 (K-0151, mesuré en production) : deux clics « Speichern » coup sur
  // coup créaient DEUX documents — rien n'empêchait le second appel pendant
  // que le premier était en vol. Une garde `dokBusy` : le bouton se
  // désactive à l'envoi et ne revient qu'après la réponse.
  const [dokBusy, setDokBusy] = useState(false);
  // n°420 a montré la limite d'une garde par état : deux clics dans le même
  // tour de pile la traversent. La garde est un ref, synchrone ; l'état ne
  // sert qu'au rendu du bouton.
  const dokLaeuft = useRef(false);
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. `dokLaeuft`
  // est un verrou d'ECRAN : il protege ce composant monte, pas le magasin — un
  // F5 ou un rejeu de la file hors-ligne le contourne. La clef, elle, voyage
  // avec l'envoi et la porte la relit.
  const dokRufRef = useRef(null);
  const dokRuf = () => (dokRufRef.current = dokRufRef.current
    || neuerRuf());
  // BUGS-947 · S201-6 — LA CLEF D'ENVOI SURVIVAIT AU FORMULAIRE. Elle n'etait
  // remise a null QU'APRES un succes. Si l'ecriture est RETENUE (file hors
  // ligne : elle part plus tard, avec la clef K) et que l'operateur fait
  // « Abbrechen » puis ouvre un document NEUF, ce document part avec la MEME
  // clef K. La garde d'idempotence du magasin
  // (`dokumentSpeichern`/`clientRequestId`) reconnait alors la clef deja vue et
  // rend l'ECRITURE D'AVANT : le document neuf est avale en silence, sans
  // erreur et sans ligne au Verlauf. Un formulaire qu'on ouvre ou qu'on
  // abandonne est un envoi QUI N'A PAS EU LIEU : sa clef meurt avec lui.
  const formSetzen = (f) => { dokRufRef.current = null; setForm(f); };
  const speichernDok = async () => {
    // 05.09.2026, S21 — la porte refuse AVANT d'ecrire quand le type n'a pas
    // ete choisi : un document sans type nomme est un document range au
    // hasard du catalogue, et c'est ce hasard qui a produit l'incident.
    if (!form || !form.typId) {
      toast && toast(`${tt("Bitte das Pflichtfeld ausfüllen")}: ${tt("Dokumenttyp")}`, "warn");
      return;
    }
    if (dokLaeuft.current) return;
    dokLaeuft.current = true;
    setDokBusy(true);
    const vorher = stempelNehmen();
    try {
      await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId, clientRequestId: dokRuf() });
      const wort = zurueckgehalten(vorher);
      if (wort) { toast && toast("⛔ " + wort, "err"); return; }
      toast && ((typeof navigator !== "undefined" && navigator.onLine === false) || wartetInSchlange(AUSSTAND_KEYS) ? toast("⚠ " + tt(WARTET_TEXT), "warn") : toast("✓ " + tt("Dokument gespeichert")));   // P096-09 : déposé dans la file hors ligne n'est pas « gespeichert »
      dokRufRef.current = null;
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
    finally { dokLaeuft.current = false; setDokBusy(false); }
  };
  const loeschen = async (id) => {
    // n°360 (famille n°328/n°326, file v6 l.246) : la question DIT sur quoi
    // elle porte — type, porteur, échéance — au lieu d'un retrait aveugle.
    const d = docs.find((x) => x.id === id) || {};
    // 17.09.2026 (Gate Sweep ⑤) — LE MOTIF PART AVEC LA PIECE. La boite le
    // capture (`eingabe`) et rend alors `{ ok, text }` : un objet est toujours
    // vrai, on lit donc `ok` et jamais la reponse comme un booleen.
    const antwortDok = await frage({ titel: tt("Dokument wirklich entfernen?"),
      text: [d.typName, ma.name, d.ablaufAm ? `${tt("bis")} ${tag(d.ablaufAm)}` : ""]
        .filter(Boolean).join(" · "), details: <FolgenBueroTor geste="dokument" daten={{ was: "weg", maId, dokument: { id, typId: d.typId } }} />,
      eingabe: { label: tt("Grund"), pflicht: true } });
    if (!antwortDok || !antwortDok.ok) return;
    // 05.09.2026, S39 — l'écran NOMME qui retire. Le nom était là, dans les
    // props, et il ne partait pas : la ligne de Verlauf du retrait restait
    // anonyme là où le retour, lui, était signé depuis le 04.09.
    const vorher = stempelNehmen();
    // BUGS-947 · S201-5 — idem ici, et le magasin leve pour de bon : « Grund
    // ist Pflicht », « Dokument nicht gefunden », le verrou du mois clos, le
    // refus de la garde. Sans ce filet le rejet restait non capture : pas de
    // toast, et un retrait qui n'a pas eu lieu sans un mot.
    try { await vw.dokumentLoeschen(id, { akteur, grund: String(antwortDok.text || "").trim() }); }
    catch (e) { toast && toast(tt(e.message), "err"); return; }
    // S41 : un retrait resté en file n'a rien retiré — et il a pourtant fait
    // partir la cloche au porteur de la pièce. L'écran ne dit plus « entfernt »
    // pour une écriture que la session morte a gardée.
    const wort = zurueckgehalten(vorher);
    if (wort) { toast && toast("⛔ " + wort, "err"); return; }
    sagErfolg(toast, tt("Dokument entfernt"));   // R29A-7
  };

  // Bloc 9 : le CONTRÔLE — « personne ayant vérifié ; date de vérification ».
  // unklar/ungültig exigent un motif ; un document non contrôlé BLOQUE la
  // planification (verrou dans PlanEdit) et la libération du salaire.
  const pruefen = async (d, status) => {
    try {
      // Un document déclaré douteux ou invalide BLOQUE la planification et la
      // paie : le motif est obligatoire, et la boîte le tient — le bouton reste
      // fermé tant qu'il manque, au lieu de laisser filer un prompt vide.
      let notiz = "";
      if (status !== "geprueft") {
        const a = await frage({
          titel: status === "unklar" ? tt("Dokument als unklar markieren?") : tt("Dokument als ungültig markieren?"),
          text: [d.typName, d.maName].filter(Boolean).join(" · ") || undefined,
          details: <>{tt("Ein nicht kontrolliertes Dokument blockiert Planung und Lohnfreigabe.")}<FolgenBueroTor geste="dokument" daten={{ was: "zweifel", maId, dokument: { id: d.id, typId: d.typId } }} /></>,
          eingabe: { label: "Motiv (Pflicht)", pflicht: true, mehrzeilig: true },
          // n°145 : marquer n'est pas supprimer — le document reste.
          gefahr: false, okLabel: tt("Markieren"),
        });
        if (!a.ok) return;
        notiz = a.text;
      }
      const vorher = stempelNehmen();
      // n°471 (Wortlaut 260) : « une signature nomme une personne ou rien ».
      // Le nom ENTIER du profil Dispo, sinon l'adresse du compte, sinon RIEN :
      // le prénom seul du Verlauf ne distinguait pas deux homonymes, et le
      // repli « Verwaltung » écrivait un RÔLE là où un homme doit être nommé.
      // Vide, le journal garde l'acteur de session (logEreignis le reprend) et
      // l'écran dit que le contrôle n'est pas signé.
      await vw.dokumentPruefen({ id: d.id, status, akteur: clean(unterzeichner) || null, notiz, maName: (ma && ma.name) || null });   // AV-22 : la cloche nomme l'homme, jamais le type
      const wort = zurueckgehalten(vorher);
      if (wort) { toast && toast("⛔ " + wort, "err"); return; }
      sagErfolg(toast, "✓ " + tt("Kontrolle gespeichert — im Verlauf dokumentiert"));   // R29A-7
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div>{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-ma-dokumente-schreibwache-refus">🔒 {wacheFehler}</div>}
      {/* 14.10.2026, ANC3 — `verwaltung-funktionen` nomme « le bouton bearbeiten
          des Funktionen ET le Speichern du panneau » : les deux, et un seul
          porteur (banc n°467 ④). L'enveloppe tient la ligne des Funktionen avec
          son bouton et le panneau qu'il ouvre ; `display:contents`, donc aucune
          boîte produite. Le formulaire de TYPE a déjà son ancre par fonction ;
          celui du KASTEN n'en avait aucune. */}
      <div className="jt-tor" data-anker="verwaltung-funktionen">
      <div className="kf-item-z" style={{ marginBottom: 8 }}>
        <span>🧩 {tt("Funktionen")}: {fn.length ? fn.join(" · ") : tt("keine")}</span>
        {!fnEdit && !wacheFehler && <button className="linkbtn no-print" onClick={() => { setFnText(fn.join(", ")); setFnEdit(true); }}>✎ {tt("bearbeiten")}</button>}{/* AV-10 : sous la garde, comme les autres boutons de la Personalakte */}
      </div>
      {fnEdit && (
        <div className="kf-lt-form no-print" style={{ marginBottom: 10 }}>
          <label className="lbl" {...bezug("vw-1").lbl}>{tt("Funktionen (Komma-getrennt, z. B. 100 SI, 325 BÜP)")}</label>
          <input {...bezug("vw-1").feld} className="inp" value={fnText} onChange={(e) => setFnText(e.target.value)} /><FolgenBueroTor geste="funktion" daten={{ maId, vorher: fn, nachher: fnText.split(",").map((s) => clean(s)).filter(Boolean) }} onBesser={(s) => setFnText([...fnText.split(",").map((x) => clean(x)).filter(Boolean), ...fn.filter((f) => s.behalten.includes(funktionsCode(f) || f))].join(", "))} />
          <div className="kf-lt-akt">
            {!wacheFehler && <button className="btn-prim fp-einst-btn" onClick={speichernFn}>{tt("Speichern")}</button>}
            <button className="btn-ghost sm" onClick={() => setFnEdit(false)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      )}
      </div>

      {/* ============================================================
          11.09.2026 — L'ÉTAT, FONCTION PAR FONCTION.

          Le dossier montrait deux listes qui ne se parlaient pas : ses
          fonctions (sans état) et ses papiers (sans dire quelle fonction
          chacun ouvre). Depuis l'ordre du CEO, un homme peut être ouvert
          comme Sicherungsposten et fermé comme Hilfsbediener LE MÊME JOUR :
          c'est cette phrase-là que la Verwaltung doit lire avant de décrocher
          son téléphone, et non la déduire de deux listes.

          La règle n'est pas recopiée ici (S24) : `funktionsLage` pose à
          `maPlanbar` la même question que la porte de planification, une fois
          par fonction, et le motif est la phrase de `sperrGruendeText` — la
          même mot pour mot que la cellule du Wochenplan.
          ============================================================ */}
      {!!lage.length && (
        <div className="kf-liste" data-testid="funktions-lage" style={{ marginBottom: 10 }}>
          {lage.map((f) => (
            <div key={f.funktion} className={"kf-item " + (f.planbar ? "gruen" : "rot")}>
              <div className="kf-item-h">
                <b className="kf-item-t">🧩 {f.label}{fnAuto.has(f.funktion) && <small data-testid={"funktions-lage-auto-" + f.funktion}> · {tt(SIPO_AUTO_TEXT)}</small>}</b>
                <span className={"kf-chip " + (f.planbar ? "gruen" : "rot")}>
                  {f.planbar ? tt("einsatzbereit") : tt("gesperrt")}</span>
              </div>
              {!f.planbar && <div className="kf-item-g">🔒 {sperrGruendeText(f.gruende)}</div>}
            </div>))}
        </div>
      )}

      {/* 07.10.2026 · clause 385 — LA CHAÎNE D'ENTRÉE. Le bouton n'écrit rien :
          il montre ce qui bloque, puis les étapes, chacune avec SON oui. */}
      {aufnahme.gelesen && !aufnahme.planbar && !!maId && (
        <div data-anker="verwaltung.aufnahme-schirm" style={{ marginBottom: 10 }}>
          <AufgabenKetteBlock code={KETTE_AUFNAHME} kontext={{ maId, name: clean(ma.name) }}
            lage={aufnahme} drole={rolle || null} toast={toast} />
        </div>
      )}

      {/* ============================================================
          01.10.2026 · S1 — LA LECTURE « DECKUNG » (Wortlaut 274, §5).

          Elle répond à la question que la Funktions-Lage ne pose pas : pour
          cette personne et cette période, que faut-il établir, avant quand, et
          qui peut le valider. Les trois états s'y voient, et une source non
          lue y produit une limite lisible, jamais un faux zéro (§15 critère 6).

          LE GESTE A UN EFFET MESURABLE (S38) : il ouvre le formulaire de dépôt
          sur LE type que la ligne nomme. Ce n'est pas le défaut S21 — là, le
          formulaire s'ouvrait sur le premier type du catalogue sans que
          personne l'ait choisi ; ici le type vient de la ligne que l'opérateur
          a sous les yeux et sur laquelle il a cliqué.
          ============================================================ */}
      {/* L'ANCRE DE LA PORTE EST POSÉE PAR L'HÔTE, pas par la lecture : le juge
          du registre interdit qu'une même ancre serve d'ancre d'écran ET
          d'ancre de porte, et il a raison — sinon une recette ne saurait plus
          si elle a ouvert l'écran ou si elle l'a lu. */}
      <div data-anker="pflichten.wirt">
      <PflichtenDeckung
        objekt={pflichtObjekt}
        taetigkeit={fn}
        quellen={pflichtQuellen}
        nachweiseFuer={nachweiseFuer}
        onNachweisAnlegen={(p) => formSetzen({
          typId: (p && p.nachweisVerlangt && p.nachweisVerlangt.typId) || "",
          ausgestelltAm: "", ablaufAm: "", notiz: "",
        })}
      {...(wacheFehler ? { onNachweisAnlegen: null } : {})} />
      </div>

      <div className="kf-lt-akt no-print" style={{ marginBottom: 8 }}>
        {/* 05.09.2026, S21 — le TYPE non plus ne se choisit pas tout seul.
            L'incident du 05.09 a enregistre deux « Bahnarzt-Untersuchung »
            (le PREMIER type du catalogue) parce que le formulaire s'ouvrait
            deja rempli et que le type vise n'existait pas dans la liste :
            l'operateur croyait poser un Sicherungsposten-Schein. Un type qui
            vient de l'ordre du catalogue n'est pas un type choisi. */}
        {!form && !wacheFehler && <button className="btn-ghost sm" data-anker="verwaltung.dokument-neu" onClick={() => formSetzen({ typId: "", ausgestelltAm: "", ablaufAm: "", notiz: "" })}>＋ {tt("Dokument hinzufügen")}</button>}
      </div>

      {form && (
        <div className="kf-item blau" data-anker="verwaltung.dokument-form" style={{ marginBottom: 10 }}>
          <div className="fp-form">
            <label className="lbl">{tt("Dokumenttyp")} *
              <JosanWahl className="inp" value={form.typId} onChange={(e) => setForm({ ...form, typId: e.target.value })}>
                <option value="">{tt("— wählen —")}</option>
                {vw.dokumentTypen.map((t) => <option key={t.id} value={t.id}>{t.name}{istMedizinisch(t.kategorie) ? " 🔒" : ""}</option>)}
              </JosanWahl></label>
            <label className="lbl">{tt("Ausgestellt am")}
              <DatumFeld className="inp" value={form.ausgestelltAm || ""} onChange={(e) => setForm({ ...form, ausgestelltAm: e.target.value })} /></label>
            {form.typId === FS_TYP_ID && <FuehrerscheinFelder form={form} setForm={setForm} />}<label className="lbl">{tt("Ablaufdatum (leer = unbefristet)")}
              <DatumFeld className="inp" value={form.ablaufAm || ""} onChange={(e) => setForm({ ...form, ablaufAm: e.target.value })} /></label>
            {/* 04.09.2026, audit des champs — partout ailleurs dans la maison
                une Notiz est une textarea : ce qu'on note sur un document ne
                tient pas sur une ligne, et le champ doit le montrer AVANT
                qu'on écrive. */}
            <label className="lbl">{tt("Notiz")}
              <textarea className="inp ta" rows={3} value={form.notiz || ""} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
          </div>{form.typId && form.ablaufAm && <FolgenBueroTor geste="dokument" daten={{ was: "neu", maId, dokument: { typId: form.typId, ablaufAm: form.ablaufAm } }} />}
          <div className="kf-lt-akt" style={{ marginTop: 8 }}>
            {/* 05.09.2026, S21 — l'attribut `disabled` reste EXACTEMENT
                `{dokBusy}` : le banc n°401/n°420
                (n415-n419-n401-n402-die-stumme-verwaltung) garde ce mot pour
                mot, et la garde du double-clic ne se dilue pas dans une
                seconde condition. Le refus du type manquant vit dans
                `speichernDok`, avant l'ecriture — c'est la qu'il compte. */}
            {!wacheFehler && <button className="btn-prim fp-einst-btn" data-anker="verwaltung.dokument-speichern" onClick={speichernDok} disabled={dokBusy}>{tt(dokBusy ? "Wird gespeichert …" : "Speichern")}</button>}
            <button className="btn-ghost sm" onClick={() => formSetzen(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      )}

      <EingereichteNachweise qualis={qualis} maId={maId} toast={toast} gesperrt={!!wacheFehler} />{!docs.length && (dokGelesen ? <div className="empty vw-leer"><span className="empty-ic">📄</span>{tt("Noch keine Dokumente für diesen Mitarbeiter.")}</div> : <LeseFehlerHinweis quelle="state:verwaltung" fehler className="empty vw-leer" />)}
      <div className="kf-liste">
        {docs.map((d) => (
          <div key={d.id} data-such-key={"dokument:" + d.id} data-anker="verwaltung.dokument" className={"kf-item " + statusInfo(d.status).farbe}>
            <div className="kf-item-h">
              <b className="kf-item-t">{istMedizinisch(d.kategorie) ? "🔒 " : "📄 "}{d.typName}{d.fuehrerschein && d.fuehrerschein.nummer ? ` · ${tt("Klasse")} ${d.fuehrerschein.klasse || "B"} · ${d.fuehrerschein.nummer}` : ""}</b>
              {/* 11.09.2026 — LA PASTILLE DIT POUR QUOI. Un homme peut porter
                  plusieurs Prüfungsscheine ; « ⚠ Voraussetzung » sur chacun ne
                  distinguait pas celui qui ferme sa Schicht de Sipo de celui
                  qui ferme sa Schicht de Hilfsbediener. Un Pflicht se tait sur
                  les fonctions : il les ferme toutes, et c'est ce que dit
                  l'infobulle restée en place. */}
              {d.istVoraussetzung && <span className="kf-chip orange"
                title={d.pflichtFuerAlle ? tt("Voraussetzung — sperrt bei Ablauf") + (pflichtAusnahmeHinweis({ pflicht: true, name: d.typName }) ? " — " + tt(PFLICHT_AUSNAHME_TEXT) : "")
                  : `${tt("Voraussetzung für")} ${(d.fuerFunktionen || []).map((c) => `${c} ${funktionsKuerzel(c)}`).join(" · ")}`}>
                ⚠ {tt("Voraussetzung")}
                {!d.pflichtFuerAlle && (d.fuerFunktionen || []).length
                  ? " · " + d.fuerFunktionen.map(funktionsKuerzel).join(", ") : ""}</span>}
              <span data-anker="verwaltung.dokument.status"><StatusChip status={d.status} tage={d.tage} /></span>
              <span className="grow" />
              {!wacheFehler && !istMedizinisch(d.kategorie) && <button aria-label={tt("Bearbeiten")} className="linkbtn no-print" onClick={() => formSetzen({ ...d, pruefung: undefined })}>✎</button>}
              {!wacheFehler && <button aria-label={tt("Löschen")} className="linkbtn no-print" onClick={() => loeschen(d.id)} data-anker="verwaltung.verwaltung.dokument-loeschen" data-verwaltung-key={d.id}>🗑</button>}
            </div>
            <div className="kf-item-z">
              <span>📅 {tt("ausgestellt")}: {tag(d.ausgestelltAm)}</span>
              <span>⏳ {tt("bis")}: {tag(d.ablaufAm)}</span>
            </div><VerbundenKnopf objekt={{ art: "dokument", id: d.id }} welt={verbundenWelt} profil={rolle} />
            {/* Bloc 9 (mission 48) : « personne ayant vérifié ; date de
                vérification » — et le contrôle en un clic. Un document non
                contrôlé/unklar/ungültig bloque planification ET salaire. */}
            {(() => { const pr = dokumentPruefung(d);
              return (<div className="kf-item-z" data-anker="verwaltung-dokument-pruefen" data-id={d.id}>
                <span className={"kf-chip " + (pr === "geprueft" ? "gruen" : pr === "ungeprueft" ? "orange" : "rot")}>
                  {pr === "geprueft" ? "✓ " : "⚠ "}{tt(PRUEF_LABEL[pr] || pr)}
                  {/* n°471 : « personne ayant vérifié ; DATE de vérification ».
                      Sans nom, la date partait avec lui et le contrôle n'avait
                      plus d'heure du tout. Elle reste, et l'absence de nom se
                      lit au lieu de se deviner. */}
                  {d.pruefung && d.pruefung.am
                    ? ` · ${d.pruefung.werMaskiert && !d.pruefung.wer ? tt("verdeckt") : `${d.pruefung.wer || tt("ohne Namen")}`} · ${berlinZeit(d.pruefung.am)}` : ""}</span>
                <span className="grow" />
                <span className="no-print" style={{ display: "inline-flex", flexWrap: "wrap", gap: 10 }}>
                  {!wacheFehler && pr !== "geprueft" && <button className="linkbtn" data-anker="verwaltung.dokument-geprueft" onClick={() => pruefen(d, "geprueft")}>✓ {tt("geprüft")}</button>}
                  {!wacheFehler && pr !== "unklar" && <button className="linkbtn" data-anker="verwaltung.dokument-unklar" onClick={() => pruefen(d, "unklar")}>? {tt("unklar")}</button>}
                  {!wacheFehler && pr !== "ungueltig" && <button className="linkbtn warn" onClick={() => pruefen(d, "ungueltig")}>✕ {tt("ungültig")}</button>}
                  {/* n°483 : et la pièce se réclame là où on la contrôle. Le
                      geste n'écrit NI le document ni le type : il sonne chez
                      son porteur et il trace. */}
                  <AnfordernKnopf vw={vw} toast={toast} maId={maId} typId={d.typId}
                    typName={d.typName} dokumentId={d.id} akteur={akteur} />
                </span>{!wacheFehler && pr !== "geprueft" && <FolgenBueroTor nurWenn geste="dokument" daten={{ was: "geprueft", maId, dokument: { id: d.id, typId: d.typId } }} />}
              </div>); })()}
            {d.pruefung && d.pruefung.notiz && <div className="kf-item-g">🔎 {d.pruefung.notiz}</div>}{d.pruefung && d.pruefung.notizMaskiert && <div className="kf-item-g">🔒 {tt(MEDIZIN_NOTIZ_MASKE_HINWEIS)}</div>}   {/* VW-04 · K09.15b (AN personal:medizin_dokument_maske) */}
            {istMedizinisch(d.kategorie) && <div className="kf-item-g">🔒 {tt("Medizinisch — Inhalt nur im Menü „Medizinische Unterlagen“ (protokolliert).")}</div>}
            {d.notiz && !istMedizinisch(d.kategorie) && <div className="kf-item-g" style={{ overflowWrap: "anywhere" }}>📝 {d.notiz}</div>}
          </div>
        ))}
      </div>

      {/* ------------------------------------------------------------
          04.09.2026, ronde 7 — ARCHIVIERTE DOKUMENTE (la corbeille du dossier).
          Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG : « document soft-supprimé, aucun
          retour ». Le 🗑 posait `deletedAt` et l'écran cessait simplement d'en
          parler : un Bahnarzt retiré par erreur laissait l'homme non
          planifiable — donc non envoyé, donc non payé — sans qu'aucun écran
          n'en dise un mot. La pièce se relit, avec la date de son retrait, et
          revient sur un MOTIF (la porte l'exige, et refuse sur un mois clos).
          ------------------------------------------------------------ */}
      {!!archiviert.length && (
        <details className="vw-archiv" style={{ marginTop: 10 }}>
          <summary>🗃 {tt("Archivierte Dokumente")} ({archiviert.length})</summary>
          <div className="hint">{tt("Entfernte Dokumente werden nicht gelöscht — sie liegen hier und können mit Grund zurückgeholt werden.")}</div>
          <div className="kf-liste">
            {archiviert.map((d) => (
              <div key={d.id} className="kf-item grau" data-archiv={d.id}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🗃 {d.typName}</b>
                  <span className="kf-chip grau">{tt("entfernt")} · {berlinZeit(d.deletedAt)}{papierkorbZusatz(d, tt("durch"))}</span>
                  <span className="grow" />
                  <RueckwegKnopf darf={darfRueckweg} testId={"dok-zurueck-" + d.id} anker="verwaltung-dokument-entfernen-retour" datenId={d.id}
                    label="↩ Wiederherstellen"
                    titel="Dokument wiederherstellen — Grund ist Pflicht"
                    text={[d.typName, ma.name].filter(Boolean).join(" · ")}
                    details="Das Dokument zählt wieder für die Planbarkeit des Mitarbeiters. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf, und die Verwaltung wird benachrichtigt."
                    okLabel="Wiederherstellen"
                    erfolg="Dokument wiederhergestellt — im Verlauf dokumentiert"
                    toast={toast}
                    onGrund={(g) => vw.dokumentWiederherstellen({ id: d.id, grund: g, akteur, drole: rolle })} />
                  {/* ------------------------------------------------------
                      05.09.2026, S39 — LA PURGE, SECONDE DÉCISION.
                      La corbeille garde tout, et c'est la règle (n°430). Mais
                      un salarié qui demande le retrait de sa pièce MÉDICALE
                      exerce un droit que l'archive ne satisfait pas : le nom
                      du fichier restait indexé. Le bouton n'apparaît QUE dans
                      la liste des archivés — donc jamais sans un premier
                      geste, jamais d'un seul clic — et il exige son motif.
                      ------------------------------------------------------ */}
                  <RueckwegKnopf darf={darfRueckweg} testId={"dok-endgueltig-" + d.id}
                    label="🗑 Endgültig löschen" gefahr
                    className="linkbtn del"
                    titel="Dokument endgültig löschen — Grund ist Pflicht"
                    text={[d.typName, ma.name].filter(Boolean).join(" · ")}
                    details="Die Datei und ihr Name verlassen die Personalakte für immer. Im Verlauf bleibt stehen, DASS ein Dokument dieser Art gelöscht wurde, durch wen und warum — der Inhalt nie. Der Mitarbeiter wird benachrichtigt."
                    okLabel="Endgültig löschen"
                    erfolg="Dokument endgültig gelöscht — im Verlauf dokumentiert"
                    toast={toast}
                    onGrund={(g) => vw.dokumentEndgueltigLoeschen({ id: d.id, grund: g, akteur, drole: rolle })} />
                </div>
                <div className="kf-item-z">
                  <span>⏳ {tt("bis")}: {tag(d.ablaufAm)}</span>
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

// ============================================================
//  2) SCHULUNGEN
// ============================================================
export function SchulungenTab({ vw, mitarbeiter, toast, akteur, baustellen = [], rolle = "", darfRueckweg = false, goto = null }) {
  const [form, setForm] = useState(null); const wacheFehler = useSchreibWache("verwaltung", "schulungSpeichern"); const euroSicht = zeigtSchulungsEuro(rolle, wacheFehler);
  const korb = vw.schulungenPapierkorb || [];
  const list = useMemo(() => schulungenAngereichert(vw.schulungen, mitarbeiter, new Date()),
    [vw.schulungen, mitarbeiter]);
  const summe = schulungenKosten(vw.schulungen);
  // 05.09.2026 · S23 — LA CELLULE « 1 240,00 € EN COÛT GÉNÉRAL, 0,00 € SUR
  // B-A2-03 » SE LIT ENFIN. Le total seul ne disait pas OÙ l'argent tombe :
  // une formation payée POUR un chantier et une Gruppenschulung de maison
  // s'additionnaient dans le même chiffre. Les deux parts se somment au total,
  // toujours — c'est ce que le banc de S23 mesure.
  const allgemein = schulungenKosten(vw.schulungen, ALLGEMEIN); const za = useZahlAuf();
  const jeBaustelle = summe - allgemein;
  // §72 — combien de formations restent DEVANT nous. kommendeSchulungen()
  // existait, testee, et n etait appelee par personne (inventaire 08.08) :
  // l ecran montrait tout le passe et l avenir melanges, sans jamais dire
  // ce qui arrive. Elle filtre par Mitarbeiter, on la somme sur l equipe.
  const kommend = kommendeAnzahl(vw.schulungen, mitarbeiter);

  // 15.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappée au
  // premier clic, gardée tant que la formation n'a pas été écrite : un double
  // clic, un F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec
  // la MÊME clef, et la porte rend la formation déjà écrite. Elle retombe au
  // SUCCÈS, là où le formulaire se vide — le recyclage de l'an prochain est
  // donc un envoi neuf, et reste une formation de plus.
  const schulRufRef = useRef(null);
  const schulRuf = () => (schulRufRef.current = schulRufRef.current
    || neuerRuf());
  // BUGS-947 · S202-2 — MÊME PANNE QUE S201-6, SUR LA FORMATION. La clef
  // n'était rendue qu'au SUCCÈS : après une erreur puis « Abbrechen », la
  // formation SUIVANTE repartait avec la clef de la précédente, et si le
  // premier envoi avait fini par atteindre le magasin, la porte rendait
  // l'écriture déjà faite : la formation neuve était avalee en silence. Un
  // formulaire qu'on ouvre ou qu'on abandonne est un envoi qui n'a pas eu lieu.
  // NOTE DE FORME : l'ouverture du formulaire NEUF garde son `setForm({
  // mitarbeiterId: "", thema: "", … })` écrit en clair, avec la remise à zéro
  // juste devant. Le banc `n469-die-schulung-war-eine-dauer-ohne-stunden`
  // cite cette forme-là pour prouver que le formulaire neuf porte
  // `stundenProTag` dès sa naissance ; il vit hors de ce lot, et une mesure
  // d'écran ne se déplace pas pour la commodité d'un renommage.
  const formSetzen = (f) => { schulRufRef.current = null; setForm(f); };
  const speichern = async () => {
    const vorher = stempelNehmen();
    try {
      const gespeichert = await vw.schulungSpeichern({ ...form, kosten: zahl(form.kosten), clientRequestId: schulRuf() });
      // …ET LA SAISIE RETENUE NE DIT PLUS « gespeichert » (S41). Une écriture
      // restée dans la file n'a rien écrit : elle partira, et l'écran le dit au
      // lieu de promettre un coût déjà compté. Même mot que `speichernDok`.
      const wort = zurueckgehalten(vorher);
      if (wort) { toast && toast("⛔ " + wort, "err"); return; }
      schulRufRef.current = null;
      const weg = avisWeg(gespeichert); if (offlineOderFile()) toast && toast("⚠ " + tt(WARTET_TEXT), "warn"); else toast && toast(weg ? "⚠ " + tt("Schulung gespeichert") + " — " + tt(AVIS_WEG_TEXT) : "✓ " + tt("Schulung gespeichert"), weg ? "warn" : ""); const konfliktSatz = schulungKonfliktSatz(gespeichert && gespeichert.konflikte); if (konfliktSatz) toast && toast("⚠ " + konfliktSatz, "warn"); // T5 #8 : une Schicht DEJA planifiee sur la periode est NOMMEE a qui pose (jour, Schicht, chantier), APRES le mot de succes — la Schulung EST ecrite, rien n'est bloque. 23.10 : l'avis au MA est un SECOND effet — ecrit mais pas previenu, l'ecran le dit ; `warn` et non `err` : la Schulung EST ecrite. Pas d'avis rendu (rappel idempotent) = rien a dire. Le mot vient de `avisWeg`/`AVIS_WEG_TEXT` (lot C ①) : quatre endroits, une seule question.
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const loeschen = async (id) => {
    // n°360 : la cible est nommée (thème · qui) — jamais un retrait muet.
    // `list` (enrichie) et non vw.schulungen : `maName` naît à l'enrichissement.
    const sch = (list || []).find((x) => x.id === id) || {};
    // 04.09.2026, ronde 7 — LA QUESTION DEMANDE UN MOTIF, ET DIT OÙ LA PIÈCE VA.
    // Le geste emporte un COÛT déjà compté (`kosten`) : la maison ne détruit
    // pas une pièce qui porte de l'argent, elle la range — et l'écran le dit,
    // au lieu de laisser croire à une destruction.
    const a = await frage({ titel: tt("Schulung wirklich entfernen?"),
      text: [sch.thema, sch.maName || tt("alle")].filter(Boolean).join(" · "),
      details: <>{tt("Die Schulung wandert in den Papierkorb — Kosten und Zeitraum bleiben lesbar und können mit Grund zurückgeholt werden.")}<FolgenBueroTor geste="schulung_weg" daten={{ schulung: { id, mitarbeiterId: sch.mitarbeiterId || "", von: sch.von || sch.datum || "", bis: sch.bis || "", kosten: sch.kosten || 0 } }} /></>,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Entfernen") });
    if (!a || !a.ok) return;
    // BUGS-947 · S202-3 — CET `await` N'AVAIT NI FILET NI VÉRIFICATION.
    // `schulungLoeschen` lève (« Grund ist Pflicht », le verrou du mois clos,
    // la garde de rôle) : le rejet partait non capturé, sans un mot à
    // l'utilisateur. Et une écriture RETENUE affichait « entfernt » pour une
    // formation toujours là, avec son coût toujours compté.
    const vorher = stempelNehmen();
    let weg; try { weg = avisWeg(await vw.schulungLoeschen(id, { grund: (a.text || "").trim(), akteur })); } // 23.10 (lot C ①) : le retour de la porte etait JETE. Une formation annulee dont l'avis est tombe laissait l'homme croire qu'il est prevenu.
    catch (e) { toast && toast(tt(e.message), "err"); return; }
    const wort = zurueckgehalten(vorher);
    if (wort) { toast && toast("⛔ " + wort, "err"); return; }
    sagErfolg(toast, tt("Schulung entfernt — im Papierkorb")); if (weg) toast && toast("⚠ " + tt(AVIS_WEG_TEXT), "warn"); // 23.10 (lot C ①) : apres le mot de succes, pas a sa place — le retrait A EU LIEU, seule la cloche est tombee. Les toasts s'empilent (App.jsx:1210), donc l'avertissement ne masque rien et n'est pas masque.
  };

  return (
    <section data-anker="schulungen" className="sec rf-personal-root rf-personal-schulungen">
      <div className="sec-h"><span className="sec-n">{secIkone("🎓")}</span>
        <span className="sec-t">{tt("AUSBILDUNG & SCHULUNGEN")} ({zahlOderStrich(list.length, QUELLE.personal)})</span>
        {/* §72 — ce qui reste DEVANT : la liste mélangeait passé et avenir. */}
        {kommend > 0 && <span className="kf-chip blau" style={{ marginLeft: 8 }}>
          {kommend} {tt("kommend")}</span>}
        <span className="grow" />
        {!form && !wacheFehler && <button className="btn-ghost sm no-print" data-anker="schulung.neu" style={{ margin: "0 12px" }}
          onClick={() => { schulRufRef.current = null; setForm({ mitarbeiterId: "", thema: "", von: "", bis: "", stundenProTag: "", kosten: "", baustelle: "", bezahlt: "offen", notiz: "" }); }}>＋ {tt("Schulung")}</button>}
      </div>
      <div className="sec-b">{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-schulungen-schreibwache-refus">🔒 {wacheFehler}</div>}
        {/* n°72 : une Schulung est une PÉRIODE von–bis (pas une Bescheinigung
             à Ablaufdatum) — pendant, le MA n'est pas programmable ; ses
             Kosten portent un statut de paiement et vont au Statistiker. */}
        {euroSicht && <div className="conf-pill" style={{ display: "inline-block", marginBottom: 10, marginRight: 8 }}>
          {tt("Kosten gesamt")}: <Zahl za={za} k="gesamt" s="kosten" z="oben" leer={!summe}>{euro(summe)}</Zahl> · {tt("fließt in die Statistik (Statistiker, Gewinn je Baustelle)")}
        </div>}
        {/* S23 — l'imputation, à côté du total : une Gruppenschulung de maison
            ne charge aucun chantier, et cela se LIT au lieu de se supposer. */}
        {euroSicht && <div className="conf-pill" data-testid="schulung-kosten-verteilung"
          style={{ display: "inline-block", marginBottom: 10 }}>
          {tt("davon allgemein")}: <Zahl za={za} k="allgemein" s="kosten" z="oben" leer={!allgemein}>{euro(allgemein)}</Zahl> · {tt("davon Baustellen")}: <Zahl za={za} k="baustellen" s="kosten" z="oben" leer={!jeBaustelle}>{euro(jeBaustelle)}</Zahl>
        </div>}{euroSicht ? <ZahlTeile key={za.auf ? za.auf.k : "zu"} za={za} k="gesamt" z="oben" fest drole={rolle} goto={goto} rechne={(a, darf) => schulungTeile(a, darf, list)} /> : null}
        {/* 24.12.2026 : l'explication suit le contenu, en bas (ordre du Chef, 23.12.) */}
        {form && (
          <div className="kf-item blau" style={{ marginBottom: 10, marginTop: 10 }}>
            <div className="fp-form">
              <label className="lbl">{tt("Thema")} *
                <input className="inp" value={form.thema} onChange={(e) => setForm({ ...form, thema: e.target.value })} /></label>
              <label className="lbl">{tt("Mitarbeiter (leer = alle)")}
                <JosanWahl className="inp" value={form.mitarbeiterId || ""} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                  <option value="">{tt("— alle / Gruppenschulung —")}</option>
                  {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Von")} *
                <DatumFeld className="inp" value={form.von || form.datum || ""} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
              <label className="lbl">{tt("Bis")}
                <DatumFeld className="inp" value={form.bis || ""} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label><SchulungOrtFeld form={form} setForm={setForm} />
              {/* 12.10.2026 · n°469 — LES HEURES D'UNE JOURNÉE DE FORMATION.
                  Une Schulung était une période sans durée : le Nachweis
                  lisait un `stundenProTag` que rien n'écrivait, et payait
                  donc huit heures par jour à toute formation, qu'elle dure
                  une matinée ou la journée. Vide = la durée du contrat,
                  comme avant ; saisi = ce que la formation dure vraiment. */}
              <label className="lbl">{tt("Stunden/Tag")}
                <ZahlFeld className="inp w-menge" min="0" max="24"
                  placeholder={tt("aus dem Vertrag")}
                  value={form.stundenProTag ?? ""}
                  onChange={(e) => setForm({ ...form, stundenProTag: e.target.value })} /></label>
              <label className="lbl">{tt("Kosten (€)")}
                <ZahlFeld className="inp" geld min="0" value={form.kosten} onChange={(e) => setForm({ ...form, kosten: e.target.value })} /></label>
              {/* S23 — QUI PAIE LA FORMATION. Vide = coût général (le cas de
                  la Gruppenschulung du scénario) ; nommé = ce chantier porte
                  les euros. Un chantier disparu se dit, il ne se maquille pas
                  (n°218, même geste qu'au tableau des Kosten). */}
              <label className="lbl">{tt("Baustelle (leer = allgemeine Kosten)")}
                <JosanWahl className="inp" data-testid="schulung-baustelle" value={form.baustelle || ""}
                  onChange={(e) => setForm({ ...form, baustelle: e.target.value })}>
                  <option value="">{tt("— allgemeine Kosten —")}</option>
                  {form.baustelle && !baustellen.includes(form.baustelle) &&
                    <option value={form.baustelle}>{form.baustelle} · {tt("nicht mehr vorhanden")}</option>}
                  {baustellen.map((b) => <option key={b} value={b}>{b}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Bezahlt?")}
                <JosanWahl className="inp" value={form.bezahlt || "offen"} onChange={(e) => setForm({ ...form, bezahlt: e.target.value })}>
                  <option value="offen">{tt("offen — noch nicht bezahlt")}</option>
                  <option value="bezahlt">{tt("bezahlt")}</option>
                </JosanWahl></label>
              {/* 04.09.2026, audit des champs — même geste qu'au dossier du
                  Mitarbeiter : une Notiz de formation est une textarea. */}
              <label className="lbl">{tt("Notiz")}
                <textarea className="inp ta" rows={3} value={form.notiz || ""} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
            </div><FolgenBueroTor geste="schulung" daten={{ schulung: { id: form.id || "", mitarbeiterId: form.mitarbeiterId || "", von: form.von || form.datum || "", bis: form.bis || "" } }} onBesser={(s) => setForm({ ...form, von: s.neu.von, bis: s.neu.bis })} />
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              {!wacheFehler && <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>}
              <button className="btn-ghost sm" onClick={() => formSetzen(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        {/* 15.10.2026, ANC3 — ICI SE LIT `hoch474-schulungen` (4 cit.), dont la
            décision dit « l'état vide de la liste » de CET onglet. RIEN N'EST POSÉ
            SOUS CE NOM : `leser-anker-poser.test.js` ⑲ (K7, 15.10) interdit tout
            `data-anker`/`data-testid` littéral contenant `hoch474` — c'est l'id
            d'une RECETTE d'écran, pas un nom d'ancre. Et le libellé que sa décision
            cite, « keine Unterweisung », n'est pas ici : il vit à `App.jsx:21665`
            (`data-uw-stand="keine"`), une AUTRE liste, sur un AUTRE écran — cet
            onglet-ci dit « Noch keine Schulungen erfasst. », et ses Unterweisungen
            ne sont pas chargées (voir le commentaire de la l. 927). Question ⑥ de
            TABLEAU/ANC3.md : à K7 de trancher ce que ce nom doit lire. */}
        {!list.length && <VwLeer ic="🎓" text="Noch keine Schulungen erfasst." />}
        {/* 05.09.2026, premium — SEPT COLONNES NE TIENNENT PAS DANS 360 px.
            Sous 620 px chaque formation devient une carte nommee (`tbl-karten`
            + `data-lbl` par cellule) ; au poste de travail, rien ne bouge. */}
        <div className="table-scroll ts-karten">
          <table className={"tbl" + karten(list.length) + " vw-tbl"}>
            <thead><tr><th>{tt("Thema")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Zeitraum (von – bis)")}</th><th>{tt("Status")}</th><th className="r">{tt("Kosten")}</th><th>{tt("Bezahlt")}</th><th /></tr></thead>
            <tbody>
              {list.map((s) => {
                // 02.09.2026, agents (R07) — l'écran doit lire la MÊME fin que le
                // verrou du planning (`bisDatum`) : il annonçait « vorbei »
                // pendant que `schulungsSperren` refusait encore l'homme.
                const von = s.von || s.datum, bis = s.bis || s.bisDatum || s.von || s.datum;
                const heute = isoDay(new Date());
                const phase = !von ? "—"
                  : heute < String(von).slice(0, 10) ? tt("geplant")
                  : heute > String(bis).slice(0, 10) ? tt("vorbei")
                  : tt("läuft — MA nicht planbar");
                return (
                <tr key={s.id} data-such-key={"schulung:" + s.id} data-anker="verwaltung-schulung-anlegen" data-id={s.id}>
                  <td className="b" data-lbl={tt("Thema")}>🎓 {s.thema}{s.notiz ? <span className="kf-item-g"> · {s.notiz}</span> : ""}</td>
                  {/* n°218 : un id sans nom se dit — comme la Baustelle disparue. */}
                  <td data-lbl={tt("Mitarbeiter")}>{s.maName ? s.maFehlt && namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : s.maName + (s.maFehlt ? " · " + tt("nicht mehr vorhanden") : "") : tt("alle")}</td>
                  <td className="kos-datum" data-lbl={tt("Zeitraum (von – bis)")}>{tag(von)} – {tag(bis)}{s.ort ? <span className="kf-item-g"> · 📍 {s.ort}</span> : ""}<SchulungGueltig s={s} tag={tag} /></td>{/* 23.10 (lot C ④) : le lieu se lit DANS la cellule de la date — « la date, le lieu et l'intitule » voyagent ensemble dans l'avis, ils se lisent ensemble ici. Pas de huitieme colonne : la maison l'a deja tranche a la ligne du dessous. */}
                  <td data-lbl={tt("Status")}><span className={"kf-chip " + (phase === tt("läuft — MA nicht planbar") ? "orange" : "grau")}>{phase}</span></td>
                  {/* S23 — l'imputation se lit DANS la cellule d'argent : une
                      huitième colonne ne tiendrait pas dans 360 px. */}
                  <td className="r tnum" data-lbl={tt("Kosten")}>{euroSicht ? euro(s.kosten) : <span title={tt(SCHULUNG_EURO_VERBORGEN)}>—</span>}
                    <span className="kf-item-g"> · {s.baustelle
                      ? "🏗 " + s.baustelle : tt("allgemein")}</span></td>
                  <td data-lbl={tt("Bezahlt")}>{s.bezahlt === "bezahlt"
                    ? <span className="kf-chip gruen">✓ {tt("bezahlt")}</span> : wacheFehler ? <span className="kf-chip" title={wacheFehler}>⏳ {tt("offen")}</span>
                    : <button className="btn-ghost sm no-print" title={tt("Als bezahlt markieren")}
                        onClick={async () => { const vorher = stempelNehmen(); try { const r = await vw.schulungSpeichern({ ...s, bezahlt: "bezahlt" }); if (!ehrlichMelden(vorher, toast, tt("Schulung als bezahlt markiert ✓"))) return; if (avisWeg(r)) toast && toast("⚠ " + tt(AVIS_WEG_TEXT), "warn"); } catch (e) { toast && toast(tt(e.message), "err"); } }}>
                        ⏳ {tt("offen — bezahlt?")}</button>}</td>
                  <td className="no-print">{!wacheFehler && <><button aria-label={tt("Bearbeiten")} className="linkbtn" data-anker="verwaltung.schulung-bearbeiten" data-id={s.id} onClick={() => formSetzen({ ...s, kosten: s.kosten })}>✎</button> <button aria-label={tt("Löschen")} className="linkbtn" data-anker="verwaltung.schulung-loeschen" data-id={s.id} onClick={() => loeschen(s.id)}>🗑</button></>}</td>
                </tr>);
              })}
            </tbody>
          </table>
        </div>

        {/* ------------------------------------------------------------
            04.09.2026, ronde 7 — PAPIERKORB DER SCHULUNGEN.
            MESURÉ : `schulungLoeschen` était un `filter` sec — la ligne ET son
            `kosten` (déjà comptés dans « Summe ») quittaient le magasin pour de
            bon, sur une question sans motif. C'est de l'argent : la maison
            range, elle ne détruit pas. La corbeille se voit, elle se relit, et
            elle rend — avec un motif, un rôle habilité, et le refus si le mois
            de la formation est clos.
            ------------------------------------------------------------ */}
        {!!korb.length && (
          <details className="vw-archiv" style={{ marginTop: 10 }}>
            <summary>🗑 {tt("Papierkorb — entfernte Schulungen")} ({korb.length})</summary>
            <div className="hint">{tt("Nichts ist gelöscht: Thema, Zeitraum und Kosten bleiben lesbar und kommen mit Grund zurück.")}</div>
            <div className="kf-liste">
              {korb.map((s) => (
                <div key={s.id} className="kf-item grau" data-papierkorb={s.id}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">🎓 {s.thema}</b>
                    {euroSicht && <span className="kf-chip grau">{euro(s.kosten)}</span>}
                    <span className="kf-chip grau">{tt("entfernt")} · {berlinZeit(s.deletedAt)}</span>
                    <span className="grow" />
                    <RueckwegKnopf darf={darfRueckweg} testId={"schulung-zurueck-" + s.id} anker="verwaltung-schulung-loeschen-retour" datenId={s.id}
                      label="↩ Wiederherstellen"
                      titel="Schulung wiederherstellen — Grund ist Pflicht"
                      text={[s.thema, tag(s.von)].filter(Boolean).join(" · ")}
                      details="Die Schulung zählt wieder — mit ihren Kosten und mit der Sperre für die Planung im Zeitraum. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."
                      okLabel="Wiederherstellen"
                      erfolg="Schulung wiederhergestellt — im Verlauf dokumentiert"
                      toast={toast}
                      onGrund={async (g) => { const zurueck = await vw.schulungWiederherstellen({ id: s.id, grund: g, akteur, drole: rolle }); return () => { if (avisWeg(zurueck)) toast && toast("⚠ " + tt(AVIS_WEG_TEXT), "warn"); schulungKonfliktMelden(zurueck, toast); }; }} /> {/* 22.11.2026 · M8 : l'avis tombé et les conflits sont dits APRÈS « Schulung wiederhergestellt » (RueckwegKnopf appelle la fonction rendue après le toast de succès) — avant, l'avertissement passait d'abord et le retour se lisait comme un échec */} {/* T6-P (23.10) : le retour re-pose la periode, et la porte en rend les conflits (`konflikte`) — ils etaient JETES. Ils se disent maintenant avec la phrase de la pose (jour, horaire, fonction, chantier, a qui), en `warn` : la Schulung EST revenue, rien n'est bloque ; un plan illisible se dit aussi. 23.10 (lot C ①) : `RueckwegKnopf` n'est PAS touche — il est cite 18 fois par ligne et son contrat reste le sien. C'est l'appelant qui dit l'avis tombe ; le composant garde son toast de succes, et les deux s'empilent. */}
                  </div>
                  <div className="kf-item-z">
                    <span>{tag(s.von)} – {tag(s.bis || s.von)}</span>
                    {s.geloeschtGrund && <span>📝 {s.geloeschtGrund}</span>}
                  </div>
                </div>
              ))}
            </div>
          </details>
        )}
      <div className="hint" style={{ marginTop: "var(--sp-3)" }}>{tt("Während der Schulung (von–bis) ist der Mitarbeiter NICHT planbar — die Planung verweigert die Zuweisung mit Grund und Daten. Die Tage zählen als UP im Nachweis.")}</div></div>
    </section>
  );
}

// ============================================================
//  3) URLAUB-VERWALTUNG — Übertrag verfällt 30.03 (n°132 : ce commentaire
//     disait 31.03 ; `uebertragGueltig` a toujours tranché au 30.03)
// ============================================================
export function UrlaubTab({ vw, mitarbeiter, toast, akteur, rolle = "", darfRueckweg = false, weeks = null }) {   // audit 10.11 Urlaub B1 : `weeks` — le plan, pour rendre au compte les jours travaillés
  const now = new Date(); const vorlageWache = useSchreibWache("verwaltung", "urlaubVorlageSetzen"); const wacheFehler = useSchreibWache("urlaubkonto", "urlaubSpeichern");   // QCM B7 b (30.10.2026) : la même garde que la porte (carte `je`, domaine urlaubkonto)
  const [edit, setEdit] = useState(null); // maId | null
  const [entwurf, setEntwurf] = useState({});
  // n°73 : le DOSSIER par Mitarbeiter d'abord — son Anfrage, son
  // formulaire, la documentation accepté/refusé.
  const [dossierMa, setDossierMa] = useState((mitarbeiter[0] && mitarbeiter[0].id) || "");
  const [antraege, setAntraege] = useState([]); const [urlaubQuelleFehlt, setUrlaubQuelleFehlt] = useState({}); const [urlaubTakt, setUrlaubTakt] = useState(0); const leseAntraege = useLeseFehler("state:antraege"); const leseBuero = useLeseFehler("state:buero"); const urlaubQuelleOffen = !!(urlaubQuelleFehlt.a || urlaubQuelleFehlt.b) || !!leseAntraege || !!leseBuero; useAbgelehnt("state:antraege", !antraege.length);   // R29A-9 : Anträge/Bürotage non lus → aucun Rest affirmé
  // n°235 : les jours Büro VALIDÉS passent avant l'Urlaub, comme au Nachweis —
  // sans eux le solde ignorerait un homme venu travailler au bureau pendant
  // son congé.
  const [bueroTage, setBueroTage] = useState([]); const [sdU, setSdU] = useState(null); const [faktenDa, setFaktenDa] = useState(false); const [faktenFehler, setFaktenFehler] = useState(false);   /* P1 P37 (AN) · 18-H1 : aucun report n'est ÉCRIT avant que les trois faits (Anträge, Bürotage, Stammdaten) soient lus ; une lecture échouée se dit */   // 27.10.2026 (R3.2) : les fériés de la maison
  useEffect(() => {
    let ok = true; const fehlt = (k, v) => { if (ok) setUrlaubQuelleFehlt((f) => ({ ...f, [k]: v })); }; let gelesen = 0; const da = () => { if (ok && ++gelesen === 3) { setFaktenDa(true); setFaktenFehler(false); } }; const nichtDa = () => { if (ok) { setFaktenDa(false); setFaktenFehler(true); } };   // P1 P37 : les faits lus (état lu clé AN seulement)
    sGetStand("state:antraege", []).then(({ wert: l, gefallen }) => { if (gefallen) throw new Error("nicht gelesen"); if (ok) setAntraege(Array.isArray(l) ? l : []); fehlt("a", false); da(); }).catch(() => { fehlt("a", true); nichtDa(); });
    sGetStand("state:buero", []).then(({ wert: l, gefallen }) => { if (gefallen) throw new Error("nicht gelesen"); if (ok) setBueroTage(Array.isArray(l) ? l : []); fehlt("b", false); da(); }).catch(() => { fehlt("b", true); nichtDa(); }); sGetStand("app:stammdaten", null).then(({ wert: v, gefallen }) => { if (gefallen) throw new Error("nicht gelesen"); if (ok) setSdU(v); da(); }).catch(() => nichtDa());
    return () => { ok = false; };
  }, [vw.urlaubKonto, urlaubTakt]);
  // n°235 — pour CHAQUE Mitarbeiter : qu'est devenu chacun de ses jours ?
  // Construit une fois, avec les mêmes sources et le même barème que le
  // Nachweis, puis lu par la ligne du tableau et par la fiche individuelle.
  const istU = useIstFuerUrlaub(); const belegtParMa = useMemo(() => {
    const out = {}; const einsaetze = Array.isArray(weeks) ? allEinsaetze({ weeks }) : null;   // audit 10.11 Urlaub B1 (décision A) : un jour avec une Schicht payée n'est pas un jour de congé pris
    for (const m of mitarbeiter) {
      out[m.id] = belegteTageAusFakten({ ma: m, konto: (vw.urlaubKonto || {})[m.id], antraege, buero: bueroTage,
        schulungen: vw.schulungen || [], feiertage: feiertageFuerKonto(sdU, (vw.urlaubKonto || {})[m.id]), einsaetze, ist: istU });
    }
    return out;
  }, [mitarbeiter, antraege, bueroTage, vw.schulungen, vw.urlaubKonto, sdU, weeks, istU]); const kontoOpts = (maId) => { if (!luAn(LU_SCHALTER.JAHRESWECHSEL)) return {}; const m = mitarbeiter.find((x) => x.id === maId); return { standard: m ? urlaubAnspruchStandardFest(m, ((vw.urlaubKonto || {})[maId] || {}).jahr) : null, belegtDurch: belegtParMa[maId] || {}, ...vollesJahrOpt(m, ((vw.urlaubKonto || {})[maId] || {}).jahr, urlaubAnspruchStandardFest) }; };   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */   // P1 P37 (AN) · 18-H1/H4 : le passage d'année (lu ou écrit) prend le droit du contrat et les jours réellement pris ; AUS = {}
  const ansicht = useDateiAnsicht({ toast }); //  23.10.2026 — LE FORMULAIRE DEPOSE PAR L HOMME SE LIT : la Verwaltung decide sur lui, et il tombait dans le dossier des telechargements.
  const formularOeffnen = async (a) => {
    if (!a.fileId) return toast && toast(tt("Kein Formular beigefügt"), "err");
    await ansicht.oeffnen(a.fileId, a.fname || tt("Urlaubsantrag"));
  };

  // Bloc 10 (mission 48) : la VORLAGE officielle de l'Urlaubsantrag —
  // téléversée ICI par la Verwaltung ; chaque Mitarbeiter la télécharge,
  // la remplit et la re-téléverse avec sa demande.
  const vorlageRef = useRef(null);
  const vorlageWaehlen = async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f) return; if (vorlageWache) { toast && toast(vorlageWache, "err"); return; }   // 075-1 : la garde AVANT le fichier — rien ne part au serveur sans le droit
    try {
      const pf = await prepFile(f, 1600);
      const fileId = "urlaubvorlage-" + Date.now();
      await saveFile(fileId, pf);
      await vw.urlaubVorlageSetzen({ fileId, fname: pf.name,
        akteur: (verlaufAkteur() && verlaufAkteur().name) || "Verwaltung" });
      toast && toast("✓ " + tt("Urlaubsantrag-Vorlage hochgeladen"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const vorlageOeffnen = async () => { //  La Vorlage officielle se regarde aussi : c est le papier que l homme remplira, et il le choisissait sans avoir pu le voir.
    const v = vw.urlaubVorlage; if (!v) return;
    await ansicht.oeffnen(v.fileId, v.fname || tt("Urlaubsantrag-Vorlage"));
  };

  // 17.09.2026 — LE RETOUR SE FAISAIT DÉFAIRE PAR L'ÉCRAN QUI L'OFFRE.
  // `uebertragVerfallAufheben` retire la marque PUIS invalide la requête
  // « verwaltung » : `vw.urlaubKonto` revient en objet NEUF, l'effet
  // ci-dessous repart sur cette nouvelle référence et rebooke la marque dans
  // la seconde — le bandeau réapparaissait avec un horodatage neuf, et le
  // geste qui dément une péremption bookée sur la mauvaise année ne tenait
  // que le temps d'un aller-retour réseau. L'année qu'un humain vient de
  // démentir ne se rebooke donc plus tant que cet écran vit ; le 30.03
  // suivant — ou un rechargement, si la déchéance est vraiment due — la
  // repose par le chemin normal.
  const verfallAufgehoben = useRef(new Set());

  // Bloc 10 : « remis à zéro le 30 mars … tracée et ne doit pas être
  // exécutée deux fois » — le verfall lui-même est DÉRIVÉ à la lecture
  // (urlaubRest : idempotent par construction, rien ne s'exécute deux
  // fois) ; ICI on le DOCUMENTE au Verlauf, UNE seule fois par année
  // (marque anti-double dans le magasin).
  useEffect(() => {
    const jahr = now.getFullYear();
    // 03.09.2026 — LE DÉCLENCHEUR SAUTAIT LE 30.03 LUI-MÊME (mesure R04/A4 ②).
    // Le garde était `<= "<jahr>-03-30"` : le 30.03 à 00:00 le report est DÉJÀ
    // mort (`uebertragGueltig` compare `now < <jahr>-03-30T00:00:00`), le solde
    // affiché a déjà perdu ses jours — et rien ne l'écrivait. La ligne
    // `urlaub_uebertrag_verfallen` n'arrivait qu'à partir du 31 : un jour entier
    // où l'app retirait des jours de congé sans dire pourquoi. Le fait et sa
    // trace se produisent désormais le MÊME jour (marque anti-double : une
    // seule ligne par année, `uebertragVerfallBuchen`).
    if (isoDay(now) < uebertragVerfaelltAm(jahr)) return;   // 27.10.2026 (F3) : la même date que la règle — le 01.04
    if (verfallAufgehoben.current.has(jahr)) return;
    const betroffene = mitarbeiter
      .filter((m) => { const k = vw.urlaubKonto[m.id]; return k && +k.uebertrag > 0 && !uebertragGueltig(k, now) && +k.uebertrag - uebertragWirksam(k, now) > 0; })   // audit2 restes R5 : seule la part NON consommée du report tombe — qui a tout pris avant le 01.04 ne perd rien
      .map((m) => `${m.name} (${+vw.urlaubKonto[m.id].uebertrag - uebertragWirksam(vw.urlaubKonto[m.id], now)})`);
    vw.uebertragVerfallBuchen && vw.uebertragVerfallBuchen({ jahr, betroffene,
      akteur: (verlaufAkteur() && verlaufAkteur().name) || "System" }).catch((e) => montageMelden(toast, tt)(e && e.verwaltungUnlesbar ? { abgebrochen: true } : null));   // H3 · tour 4 : le refus de fond se dit (montageMeldung.js)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vw.urlaubKonto]);

  // 03.09.2026, Q22 (moitié ÉCRAN) — LA PREMIÈRE LECTURE D'UNE FICHE OUVRE LA
  // POCHE. La coupe au 31.12 (Q13) range les jours de l'autre année dans
  // `konto.genommenJahre`, « prêts à être repris quand le compte passera à
  // cette année-là ». Le formulaire (`urlaubSpeichern`) faisait ce passage ;
  // une fiche qu'on OUVRE sans rien saisir, elle, restait sur l'année d'avant
  // et affichait un solde trop GÉNÉREUX — six jours de congé pris invisibles,
  // donc de l'argent. On appelle donc la porte de première lecture AVANT
  // d'afficher le solde, UNE seule fois par fiche et par année (marque en
  // mémoire) ; le repository est idempotent (il n'écrit — et ne trace — rien
  // quand il n'y a pas de poche pour l'année visée), la marque évite en plus
  // l'aller-retour réseau à chaque rafraîchissement.
  const uebernahmeGemacht = useRef(new Set());
  // La reprise a-t-elle ÉCHOUÉ pour cette fiche ? Alors on cesse d'annoncer un
  // solde qui arrive : on remontre les chiffres tels quels (l'état d'avant),
  // plutôt que trois points qui ne finiraient jamais.
  const [uebernahmeFehler, setUebernahmeFehler] = useState({});
  // 12.10.2026 · LOT K8 — LE PASSAGE D'ANNEE EST UNE PORTE QUE PERSONNE NE
  //  POUVAIT APPELER. Il ne vivait qu'au dedans de l'effet : une panne ne se
  //  rejouait donc jamais (l'effet ne depend pas de `uebernahmeFehler`), et
  //  l'ecran remontrait les chiffres de l'annee d'avant en silence. L'appel
  //  sort ici : l'effet le fait au premier regard, et le bouton de la panne
  //  le refait. Un seul chemin, un seul acteur, une seule marque.
  const uebernehmen = (maId, { nochmal = false } = {}) => {
    const jahr = now.getFullYear();
    const k = maId ? vw.urlaubKonto[maId] : null;
    if (!k || !(+k.jahr > 0) || +k.jahr >= jahr) return; if (luAn(LU_SCHALTER.JAHRESWECHSEL) && !faktenDa) return;   // P1 P37 (AN) · 18-H1 : pas de report écrit avant les faits
    const marke = `${maId}:${jahr}`;
    if (nochmal) uebernahmeGemacht.current.delete(marke);
    else if (uebernahmeGemacht.current.has(marke)) return;
    if (!vw.urlaubJahrUebernehmen) return;
    uebernahmeGemacht.current.add(marke);
    (luAn(LU_SCHALTER.JAHRESWECHSEL) ? verwaltungRepository.urlaubJahrUebernehmen(maId, jahr, (verlaufAkteur() && verlaufAkteur().name) || "System", kontoOpts(maId)) : vw.urlaubJahrUebernehmen(maId, jahr, (verlaufAkteur() && verlaufAkteur().name) || "System"))
      .catch(() => setUebernahmeFehler((s) => ({ ...s, [maId]: true })));
  };
  useEffect(() => {
    uebernehmen(dossierMa);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dossierMa, vw.urlaubKonto, faktenDa]);

  const start = (m) => {
    const k = vw.urlaubKonto[m.id] || { anspruch: "", genommen: "", uebertrag: "", jahr: now.getFullYear() };
    // n°64 (04.08) : droit dérivé du contrat — Vollzeit 24 / Teilzeit 12 —
    // prérempli quand aucun Anspruch n'a été saisi ; la main garde le dernier mot.
    const std = urlaubAnspruchStandardFest(m, k.jahr);   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */
    setEntwurf({ anspruch: (k.anspruch ?? "") === "" && std != null && !urlaubSaisieFestAn() ? std : (k.anspruch ?? ""),   /* fix congés ① (EIN) : le défaut se montre en gris (placeholder), il ne se pré-remplit plus — un « Speichern » sans saisie n'invente aucun nombre */
      genommen: k.genommen ?? "", uebertrag: k.uebertrag ?? "", jahr: k.jahr || now.getFullYear(), std, hinweis: anspruchHinweis(m, k.jahr), uebertragHinweisAm: uebertragHinweisAm(k) || "",   // 30.10.2026 · W1-e (19-H2) : gleich dem Standard → "" gespeichert
      // 03.09.2026 — CE QUE L'ÉCRAN AVAIT SOUS LES YEUX EN OUVRANT LA FICHE.
      // Le formulaire envoyait ses quatre chiffres tels quels : une approbation
      // de congé passée pendant la saisie était écrasée par le `genommen` lu à
      // l'OUVERTURE. On envoie désormais aussi la base — le repository écrit la
      // DIFFÉRENCE, si bien qu'un champ auquel personne n'a touché n'écrase
      // rien (voir `urlaubSpeichern`).
      basis: { anspruch: k.anspruch ?? "", genommen: k.genommen ?? "", uebertrag: k.uebertrag ?? "", uebertragHinweisAm: uebertragHinweisAm(k) || "", ...(luAn(LU_SCHALTER.OP_GEDAECHTNIS) ? { opsNr: +k.urlaubOpsNr || 0 } : {}) } });   // P1 P37 · QCM U2 : l'avertissement du compte pour son année
    setEdit(m.id);
  };
  // 02.09.2026, agents (R04) — n°227 : le compte ne bouge jamais sans un humain.
  // Cet appel envoyait quatre chiffres et pas un nom, alors que l'écran lit déjà
  // `verlaufAkteur()` quelques lignes plus haut pour le Verfall.
  const speichern = async (maId) => {
    const akteur = (verlaufAkteur() && verlaufAkteur().name) || null;
    const vorher = stempelNehmen(); try {
      const erg = await vw.urlaubSpeichern(maId, {
        anspruch: anspruchZumSpeichern(entwurf.anspruch, entwurf.std), genommen: zahl(entwurf.genommen) ?? 0,
        uebertrag: zahl(entwurf.uebertrag) ?? 0, jahr: +entwurf.jahr || now.getFullYear(), ...(luAn(LU_SCHALTER.JAHRESWECHSEL) && (entwurf.uebertragHinweisAm ?? "") !== ((entwurf.basis || {}).uebertragHinweisAm ?? "") ? { uebertragHinweisAm: entwurf.uebertragHinweisAm || "" } : {}),   // P1 P37 (AN) · QCM U2 : l'avertissement ne part que s'il a été touché
        // ce que la fiche affichait à l'ouverture — le repository en tire la
        // différence, et n'écrase donc pas ce qui a bougé entre-temps.
        basis: entwurf.basis || null, ...kontoOpts(maId), ...(luAn(LU_SCHALTER.OP_ID_EINMAL) ? { opId: urlaubOpJeton() } : {}),   // P1 P37 (AN) · 18-H1 : un passage par le formulaire calcule le report avec le MÊME droit et les MÊMES faits que la liste
      }, akteur);
      if (erg && erg.schonGetan) { toast && toast(tt("Bereits gebucht — nichts geändert"), "warn"); setEdit(null); return; } if (!ehrlichMelden(vorher, toast, "✓ " + tt("Urlaubskonto gespeichert"))) return;   // P1 P43 v2 (AN) : la garde se dit
      setEdit(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🏖")}</span>
        <span className="sec-t">{tt("URLAUB-VERWALTUNG")}</span></div>
      <div className="sec-b">{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-urlaub-schreibwache-refus">🔒 {wacheFehler}</div>}
        {/* Bloc 10 : la Vorlage officielle — téléverser / consulter.
            24.09.2026 — et RETIRER (RueckwegKnopf, motif obligatoire). La
            ligne porte `data-rueckweg` quand le profil a ce retour : un
            témoin qu'on lit AVANT de poser, sans rien écrire (règle du bloc
            BE « la porte de retour se mesure avant de poser »). */}
        <div className="kf-item-z no-print" style={{ marginBottom: 8, flexWrap: "wrap" }}
          data-rueckweg={darfRueckweg ? "urlaubvorlage-entfernen" : undefined}>
          <b>📄 {tt("Urlaubsantrag-Vorlage")}:</b>
          {vw.urlaubVorlage
            ? <><button className="linkbtn" onClick={vorlageOeffnen}>📎 {vw.urlaubVorlage.fname}</button>
                <span className="fns">· {vw.urlaubVorlage.wer || "—"} · {berlinZeit(vw.urlaubVorlage.ts)}</span>
                <RueckwegKnopf darf={darfRueckweg} testId="urlaubvorlage-entfernen"
                  label="🗑 Vorlage entfernen" gefahr className="linkbtn del"
                  titel="Urlaubsantrag-Vorlage entfernen — Grund ist Pflicht"
                  text={vw.urlaubVorlage.fname}
                  details="Die Mitarbeiter finden danach keine Vorlage mehr beim Urlaubsantrag, bis eine neue hochgeladen wird. Die Datei wird gelöscht; im Verlauf bleibt stehen, welche Vorlage entfernt wurde, durch wen und warum."
                  okLabel="Vorlage entfernen"
                  erfolg="Urlaubsantrag-Vorlage entfernt — im Verlauf dokumentiert"
                  toast={toast}
                  onGrund={(g) => vw.urlaubVorlageEntfernen({ grund: g, akteur, drole: rolle })} /></>
            : <span className="fns">{tt("noch keine — bitte hochladen; die Mitarbeiter laden sie herunter, füllen sie aus und reichen sie mit dem Antrag ein.")}</span>}
          {!vorlageWache && <button data-anker="verwaltung-urlaub-vorlage" className="btn-ghost sm" onClick={() => vorlageRef.current && vorlageRef.current.click()}>📤 {tt("Vorlage hochladen")}</button>}
          <input ref={vorlageRef} type="file" accept="application/pdf,image/*" style={{ display: "none" }} onChange={vorlageWaehlen}/>
        </div>
        {/* 24.12.2026 : l'explication suit le contenu, en bas (ordre du Chef, 23.12.) */}

        {/* ---------- n°73 : LE DOSSIER PRO MITARBEITER — d'abord ---------- */}<LeereListeStattZahl quelle="app:stammdaten" leer={!mitarbeiter.length} />
        <div className="ln-panel" style={{ marginTop: 10 }}>
          {/* ronde RESPONSIVE : le titre du dossier et le choix du Mitarbeiter
              se replient l'un sous l'autre sous 390 px (`.kf-lt-akt`). */}
          <div className="ln-panel-t kf-lt-akt">
            {tt("Urlaubs-Dossier je Mitarbeiter — Antrag, Formular, Entscheidung")}
            <JosanWahl className="inp w-text no-print" data-anker="verwaltung-urlaub-dossier-wahl"
              value={dossierMa} onChange={(e) => setDossierMa(e.target.value)}>
              {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </JosanWahl>
          </div>
          {(() => {
            const m = mitarbeiter.find((x) => x.id === dossierMa);
            if (!m) return <div className="hint">{tt("Bitte einen Mitarbeiter wählen.")}</div>;
            const k = vw.urlaubKonto[m.id] || {};
            const std = urlaubAnspruchStandardFest(m, k.jahr);          // n°64 : Vollzeit 24 · Teilzeit 12   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */
            const anz = urlaubAnspruchAnzeige(k, std);
            const belegt = belegtParMa[m.id] || {};          // n°235
            const gen = urlaubGenommenEffektiv(k, belegt);
            const meine = antraege
              .filter((a) => a.typ === "urlaub" && antragGehoertZu(a, m))
              .sort((a, b) => String(b.erstellt || "").localeCompare(String(a.erstellt || "")));
            const chip = (st) => st === "genehmigt" ? "gruen" : st === "abgelehnt" ? "rot"
              : st === "storniert" ? "grau" : "orange";
            // 03.09.2026, Q22 — tant que la reprise d'année court, le compte
            // porte ENCORE les chiffres de l'année d'avant : on ne montre pas
            // un solde qu'on sait faux, on dit qu'il arrive. La condition se
            // DÉRIVE du compte lui-même (pas d'un drapeau qu'un effet poserait
            // après coup) : elle est donc vraie DÈS le premier rendu, avant
            // même que la porte de première lecture ait répondu.
            const wartet = +k.jahr > 0 && +k.jahr < now.getFullYear()
              && !!vw.urlaubJahrUebernehmen && !uebernahmeFehler[m.id];
            return (<>
              {/* n°64 : le droit vient du CONTRAT tant que personne n'a saisi
                  d'Anspruch à la main — et il compte dans le solde, pas
                  seulement dans le formulaire d'édition. */}
              <div className="fns" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 6 }}>
                <span>{tt("Anspruch")}: <b>{anz.wert == null ? (urlaubSaisieFestAn() ? tt(URLAUB_NICHT_ERFASST) : "—") : anz.wert}</b>
                  {anz.ausVertrag && <i className="hint" style={{ marginLeft: 4 }}>({tt("aus Vertrag")})</i>}</span>
                {/* n°235 : la fiche disait le nombre RÉSERVÉ pendant que le
                    Nachweis du même homme comptait moins de jours. Deux écrans,
                    deux vérités sur un droit du salarié — le tableau et la
                    fiche lisent maintenant le même effectif. */}
                <span>{tt("Genommen")}: <b>{wartet ? "…" : urlaubQuelleOffen ? "—" : tageDe(gen.effektiv)}</b><UrlaubVoraus konto={k} />
                  {!wartet && !urlaubQuelleOffen && gen.verdraengt > 0 && <span className="kf-chip" style={{ marginLeft: 6 }}
                    title={gen.tage.map((t) => t.tag + " → " + t.statt).join(" · ")}>
                    {tt("gebucht")} {gen.gebucht} · −{gen.verdraengt} {tt("verdrängt")}</span>}</span>
                <span>{tt("Übertrag")}: <b>{wartet && luAn(LU_SCHALTER.JAHRESWECHSEL) ? "…" : k.uebertrag == null ? "—" : tageDe(uebertragWirksam(k, now, belegt))}</b>{uebertragMinus(k) < 0 && <> ({tt("im Voraus genommen")})</>}{!wartet && +k.uebertrag > uebertragWirksam(k, now, belegt) && <> ({tt("verfallen")}: {+k.uebertrag - uebertragWirksam(k, now, belegt)})</>}{!wartet && ausDezemberZurueck(k, uebertragWirksam(k, now, belegt)) > 0 && <> ({tt("davon aus Dezember zurück")}: {ausDezemberZurueck(k, uebertragWirksam(k, now, belegt))})</>}</span>
                {/* n°215 : même règle qu'au tableau — un solde sans droit
                    connu se dit « — », il ne s'invente pas en négatif. */}
                <span>{tt("Rest")}: <b>{wartet ? "…" : urlaubQuelleOffen ? "—" : (() => { const r = urlaubRestAnzeige(k, now, std, belegt);
                  return r.unbekannt ? "—" : tageDe(r.wert); })()}</b></span>
              </div>
              {/* 03.09.2026, Q22 — le passage d'année est un FAIT, pas un
                  chargement muet : l'écran le nomme le temps qu'il dure. */}
              {wartet && <div className="hint" style={{ marginTop: 4 }}>
                {tt("Jahreswechsel wird übernommen — der Saldo erscheint gleich.")}</div>}
              {/* 12.10.2026 · LOT K8 — LA REPRISE D'ANNEE QUI ECHOUE SE TAISAIT.
                  `uebernahmeFehler` rendait `wartet` faux, et l'ecran remontrait
                  alors les chiffres de l'ANNEE PRECEDENTE comme s'ils etaient
                  ceux de l'annee en cours : un solde de conges faux, sans un mot.
                  Desormais la panne est nommee, l'annee du compte est dite, et
                  le geste se rejoue par un bouton — la seule porte d'ecriture de
                  ce passage d'annee qu'un humain puisse appeler. */}
              {!!uebernahmeFehler[m.id] && +k.jahr > 0 && +k.jahr < now.getFullYear()
                && <div className="kf-chip rot" data-anker="verwaltung-urlaub-jahreswechsel-fehler"
                  style={{ marginTop: 4, display: "block" }}>
                  ⚠ {tt("Jahreswechsel nicht übernommen: die Zahlen unten sind die von")} {k.jahr}
                  {". "}
                  {!wacheFehler && <button className="linkbtn" data-anker="verwaltung-urlaub-jahreswechsel-wieder"
                    onClick={() => {
                      setUebernahmeFehler((st) => { const n = { ...st }; delete n[m.id]; return n; });
                      uebernehmen(m.id, { nochmal: true });
                    }}>
                    ↻ {tt("erneut übernehmen")}</button>}
                </div>}
              {!meine.length && <div className="hint" style={{ marginTop: 6 }}>{tt(oderLuecke("Noch kein Urlaubsantrag dieses Mitarbeiters.", QUELLE.abwesend))}</div>}
              {meine.map((a) => (
                <div key={a.id} className="kf-item" style={{ marginTop: 6 }}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">🏖 {tag(a.von)} – {tag(a.bis || a.von)}</b>
                    <span className={"kf-chip " + chip(a.status)}>{statusWort(a.status)}</span>{/* T27 : `tt()` est l'identité — c'est LA table qui nomme l'état, sinon l'homme lit « in_pruefung » sur sa demande */}
                    {a.fileId
                      ? <button className="linkbtn" onClick={() => formularOeffnen(a)}>📎 {tt("Formular")}</button>
                      : <span className="fns">({tt("kein Formular beigefügt")})</span>}
                    <span className="grow" />
                    <span className="fns">{tt("eingereicht")}: {a.erstellt ? berlinZeit(a.erstellt) : "—"}</span>
                  </div>
                  {(({ grund: g, rueckzug: rz }) => <>{g && <div className="kf-item-g">💬 {g}</div>}{rz && <div className="kf-item-g">↩ {tt("vom Mitarbeiter zurückgezogen")}: {rz}</div>}</>)(antragGruende(a)) /* Lot 12 : le motif du retrait a son champ (`zurueckGrund`) */}
                  {/* La DOCUMENTATION de la décision : quand — le qui/pourquoi
                       complet vit au Verlauf (antrag_genehmigt/abgelehnt). */}
                  {a.entschieden &&
                    <div className="kf-item-g">{a.status === "genehmigt" ? "✅" : a.status === "abgelehnt" ? "❌" : "ℹ"} {tt("entschieden am")} {berlinZeit(a.entschieden)} — {tt("Details stehen im Verlauf")}</div>}
                </div>))}
            </>);
          })()}
        </div>

        {/* 05.09.2026, premium — le compte de conges se lit en CARTES sous
            620 px : sept colonnes de chiffres, chacune nommee par son
            `data-lbl`. Un solde sans son etiquette n est pas un solde. */}
        {urlaubQuelleOffen && <LeseFehlerHinweis fehler className="hint" onErneut={async () => { await quelleNeuLaden(["state:antraege", "state:buero"]); setUrlaubTakt((t) => t + 1); }} text={tt("Anträge oder Bürotage nicht gelesen — Genommen und Rest sind nicht berechnet.")} />}{luAn(LU_SCHALTER.JAHRESWECHSEL) && <UrlaubJahreswechselKnopf vw={vw} mitarbeiter={mitarbeiter} now={now} kontoOpts={kontoOpts} faktenDa={faktenDa} faktenFehler={faktenFehler} wacheFehler={wacheFehler} toast={toast} akteur={akteur} />}<UrlaubZuViel vw={vw} mitarbeiter={mitarbeiter} now={now} kontoOpts={kontoOpts} faktenDa={faktenDa} wacheFehler={wacheFehler} toast={toast} akteur={akteur} /><UrlaubProrataPruefen mitarbeiter={mitarbeiter} urlaubKonto={vw.urlaubKonto} onOeffnen={(m) => { if (!wacheFehler) start(m); const z = document.querySelector(`[data-such-key="urlaub:${m.id}"]`); if (z) z.scrollIntoView({ block: "center" }); }} /><div data-anker="urlaub.konten" className="table-scroll ts-karten" style={{ marginTop: 10 }}>
          <table className={"tbl" + karten(mitarbeiter.length) + " vw-tbl"}>
            <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Anspruch")}</th><th className="r">{tt("Genommen")}</th>
              <th className="r">{tt("Übertrag")}</th><th className="r">{tt("Rest")}</th><th>{tt("Übertrag verfällt")}</th><th /></tr></thead>
            <tbody>
              {mitarbeiter.map((m) => {
                const jwAnz = luAn(LU_SCHALTER.JAHRESWECHSEL) ? urlaubKontoAnzeige(vw.urlaubKonto[m.id] || {}, now, kontoOpts(m.id)) : null; const kRoh = jwAnz ? jwAnz.konto : (vw.urlaubKonto[m.id] || {});   // P1 P37 (AN) · 18-H1/H4 : le compte lu comme le passage l'écrira (droit du contrat + jours réellement pris) ; AUS = le compte brut
                // 03.09.2026, Q22 (moitié AFFICHAGE) — LE TABLEAU GÉNÉRAL NE
                // MENT PLUS EN ATTENDANT LA REPRISE. Les deux portes qui
                // reprennent la poche `genommenJahre` (le formulaire et la
                // première lecture d'une FICHE) écrivent, et passent par le
                // dossier d'UN Mitarbeiter. Cette table-ci liste TOUT LE MONDE
                // sans ouvrir aucune fiche : elle affichait `Rest 20` là où six
                // jours de janvier étaient déjà pris (24 − 4 au lieu de 24 − 6).
                // `urlaubKontoAnzeige` replie la poche EN LECTURE — aucune
                // écriture, aucune trace : la reprise réelle reste à
                // l'ouverture de la fiche, l'écran cesse seulement de mentir en
                // l'attendant. Le compte BRUT (`kRoh`) reste celui que le
                // formulaire d'édition ouvre — `start(m)` le lit au magasin.
                const anzJahr = urlaubKontoAnzeige(kRoh, now);
                const k = anzJahr.konto;
                // AUDIT 06.08 (JOSAN-P1-036) — `urlaubRest` sans son 3e argument
                // suppose un Anspruch de ZÉRO. Or le n°64.2 dit que le droit se
                // DÉRIVE du contrat (Vollzeit 24 · Teilzeit 12) tant que personne
                // n'a saisi de valeur à la main. Résultat : pour un salarié dont
                // le compte n'a jamais été ouvert, le tableau général affichait un
                // reste NÉGATIF — « −5 » pour cinq jours approuvés — pendant que
                // la fiche individuelle, elle, passait bien le standard et disait
                // « 19 ». Deux écrans, deux vérités, sur un droit du salarié.
                // Résidu du n°64 : un site d'appel avait été corrigé, pas l'autre.
                // n°215 : le RESTE dérivait bien du contrat — la colonne
                // ANSPRUCH, elle, affichait la valeur BRUTE (`0` quand rien
                // n'est saisi). Même ligne, quatre nombres qui ne se
                // réconcilient pas : `0 + 0 − 0` affichait `12`. Et quand le
                // contrat ne dérive AUCUN droit, le reste tombait en négatif.
                // Les deux cellules lisent désormais les helpers d'affichage,
                // ceux que la fiche individuelle utilise 70 lignes plus haut.
                const std = urlaubAnspruchStandardFest(m, k.jahr);   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */
                const anspr = urlaubAnspruchAnzeige(k, std); const unterMin = urlaubUnterMinimum(m, k, k.jahr);   /* T45 : lecture seule, et `null` des que la cle dort */
                // n°235 : le solde se calcule sur ce qui a été RÉELLEMENT pris.
                const belegt = belegtParMa[m.id] || {};
                const gen = urlaubGenommenEffektiv(k, belegt);
                const restA = urlaubQuelleOffen ? { wert: null, unbekannt: true } : urlaubRestAnzeige(k, now, std, belegt);   // R29A-9
                const uebGueltig = uebertragGueltig(k, now); const uebWirk = uebertragWirksam(k, now, belegt); const uebTot = +k.uebertrag > 0 ? +k.uebertrag - uebWirk : 0;   // audit2 restes R5 : le report qui compte au Rest (la part prise avant le 01.04 reste acquise) et la part tombée
                const inEdit = edit === m.id; const restDanach = !inEdit || urlaubQuelleOffen || String(entwurf.jahr) !== String(k.jahr || now.getFullYear()) ? null : (() => { const a = anspruchZumSpeichern(entwurf.anspruch, entwurf.std), r = urlaubRestAnzeige({ ...k, anspruch: a == null ? "" : a, genommen: zahl(entwurf.genommen) ?? 0, uebertrag: zahl(entwurf.uebertrag) ?? 0 }, now, std, belegt); return r && !r.unbekannt ? r : null; })();   // 25.12 (A6) : der Rest, bevor man speichert
                return (
                  <tr key={m.id} data-such-key={"urlaub:" + m.id}>
                    <td className="b" data-lbl={tt("Mitarbeiter")}>🏖 {m.name} <BearbeitetGerade art="urlaubskonto" id={m.id} ich={inEdit} /></td>
                    {inEdit ? <>
                      {/* 04.09.2026, audit des champs (R8) — quatre largeurs
                          en px réinventées ici (60, 60, 60, 76) pour le même
                          besoin : un nombre de 1 à 3 chiffres. `w-menge` est
                          la largeur nommée de la maison (6ch) et elle se replie
                          d'elle-même sous 390 px. Le `<td className="r">` des
                          trois premiers alignait déjà juste ; le quatrième est
                          dans un `<td>` nu et c'est R1 qui l'aligne enfin. MOBIL-B (30.11.2026) · P2-7 : Anspruch, Genommen, Übertrag en `ZahlFeld` (la virgule d'un iPhone) ; `punktIstDezimal` et six décimales rendent EXACTEMENT la chaîne d'un champ numérique (« 12.5 », « 1.5 », "") : la valeur posée ne change pas (banc mobil-b/zahlfeld-urlaub). */}
                      <td className="r" data-lbl={tt("Anspruch")} style={urlaubZahlZelle()}><ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} min={urlaubMinNull((entwurf.basis || {}).anspruch)} value={entwurf.anspruch} vorherExakt={urlaubNichtNegativAn() || undefined} placeholder={entwurf.std == null ? (urlaubSaisieFestAn() ? tt(URLAUB_NICHT_ERFASST) : "") : String(entwurf.std)} title={tt(entwurf.hinweis || "")} onChange={(e) => setEntwurf({ ...entwurf, anspruch: e.target.value })} /><div className="fns" data-testid="urlaub-anspruch-quelle">{tt(entwurf.hinweis || "")}</div></td>
                      <td className="r" data-lbl={tt("Genommen")} style={urlaubZahlZelle()}><ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} min={urlaubMinNull((entwurf.basis || {}).genommen)} value={entwurf.genommen} vorherExakt={urlaubNichtNegativAn() || undefined} onChange={(e) => setEntwurf({ ...entwurf, genommen: e.target.value })} />{luAn(LU_SCHALTER.KONTOJAHR_ANZEIGE) && (() => { const reg = gebuchteTageImJahr(vw.urlaubKonto[m.id], entwurf.jahr); return <span className={"hint" + (String(reg) !== String(entwurf.genommen) ? " orange" : "")} title={tt("Aus genehmigten Urlaubsanträgen gebuchte Tage dieses Kontojahres")}> {tt("laut Register")}: {reg}</span>; })()}</td>{/* Audit 18-M5 (P1 P38, sous urlaub:kontojahr_anzeige) : la saisie libre reste (soldes de reprise), mais l'écart au registre se voit. */}
                      <td className="r" data-lbl={tt("Übertrag")} style={urlaubZahlZelle()}><ZahlFeld className="inp cell w-menge" punktIstDezimal nachkomma={6} value={entwurf.uebertrag} onChange={(e) => setEntwurf({ ...entwurf, uebertrag: e.target.value })} />{String(entwurf.jahr) === String((vw.urlaubKonto[m.id] || {}).jahr) && ausDezemberZurueck(vw.urlaubKonto[m.id], k.uebertrag) > 0 && <div className="fns" data-testid="urlaub-uebertrag-dezember-feld">{tt("kommt dazu, aus Dezember zurück")}: {ausDezemberZurueck(vw.urlaubKonto[m.id], k.uebertrag)}</div>}</td>
                      <td className="r" data-lbl={tt("Rest")}>{folgenVorGesteAn() && restDanach ? <span data-anker="verwaltung.urlaub.rest-danach" className={restDanach.wert < 0 ? "rot b" : "b"} title={tt("Rest nach dem Speichern")}>{tageDe(restDanach.wert)}{!restA.unbekannt && restA.wert !== restDanach.wert && <span className="fns" style={{ display: "block", fontWeight: 400 }}>{tt("heute")} {tageDe(restA.wert)}</span>}</span> : "—"}</td>
                      {luAn(LU_SCHALTER.KONTOJAHR_ANZEIGE) ? <td data-lbl={tt("Kontojahr")}><input className="inp cell w-menge" type="number" aria-label={tt("Kontojahr")} title={tt("Kontojahr")} value={entwurf.jahr} onChange={(e) => setEntwurf(kontoJahrWaehlen(entwurf, vw.urlaubKonto[m.id], e.target.value, kontoOpts(m.id)))} />{/^\d{4}$/.test(String(entwurf.jahr)) && <span className="hint"> {tt("Übertrag verfällt")} {uebertragVerfaelltAm(entwurf.jahr).split("-").reverse().join(".")}</span>}{luAn(LU_SCHALTER.JAHRESWECHSEL) && <> <DatumFeld className="inp cell" data-testid="verwaltung-urlaub-hinweis" aria-label={tt("Hinweis auf den Verfall gegeben am")} title={tt("Hinweis auf den Verfall gegeben am")} value={entwurf.uebertragHinweisAm || ""} onChange={(e) => setEntwurf({ ...entwurf, uebertragHinweisAm: e.target.value })} /></>}</td> : <td data-lbl={tt("Übertrag verfällt")}><input className="inp cell w-menge" type="number" value={entwurf.jahr} onChange={(e) => setEntwurf(kontoJahrWaehlen(entwurf, vw.urlaubKonto[m.id], e.target.value, kontoOpts(m.id)))} />{luAn(LU_SCHALTER.JAHRESWECHSEL) && <> <DatumFeld className="inp cell" data-testid="verwaltung-urlaub-hinweis" aria-label={tt("Hinweis auf den Verfall gegeben am")} title={tt("Hinweis auf den Verfall gegeben am")} value={entwurf.uebertragHinweisAm || ""} onChange={(e) => setEntwurf({ ...entwurf, uebertragHinweisAm: e.target.value })} /></>}</td>}{/* Audit 18-K1 (P1 P38, sous urlaub:kontojahr_anzeige ; AUS = la cellule d'aujourd'hui) : ce champ est l'ANNÉE du compte, il le dit ; la date de déchéance suit à côté. */}
                      <td className="no-print">{!wacheFehler && <button className="linkbtn" onClick={() => speichern(m.id)}>✓ {tt("Speichern")}</button>} <button className="linkbtn" aria-label={tt("Abbrechen")} onClick={() => setEdit(null)}>✕</button></td>
                    </> : <>
                      <td className="r" data-lbl={tt("Anspruch")} data-anker="urlaub-anspruch" title={anspr.ausVertrag ? tt(anspruchHinweis(m, k.jahr)) : anspr.wert == null ? "" : tt("abweichend vom Standard gespeichert")}>{anspr.wert == null ? (urlaubSaisieFestAn() ? <span data-testid="urlaub-anspruch-nicht-erfasst">{tt(URLAUB_NICHT_ERFASST)}</span> : <>—<div className="fns orange" data-testid="urlaub-anspruch-fehlt">{tt("Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen")}</div></>) : <Hinweis text={anspr.ausVertrag ? tt(anspruchHinweis(m, k.jahr)) : tt("abweichend vom Standard gespeichert")}>{tageDe(anspr.wert)}</Hinweis>}{unterMin && <span className="kf-chip orange" style={{ marginLeft: 6 }} data-anker="urlaub-unter-minimum" data-testid="urlaub-unter-minimum" title={unterMin.satz}> ⚠ {tt(UNTER_MINIMUM_CHIP)}</span>}</td>{/* AUD-D03-G1-002 (04.11.2026) : 37 lignes « — » sans raison VISIBLE (le motif n'était qu'au survol du Rest) — il s'écrit sous le tiret */}
                      {/* n°235 : le nombre RÉSERVÉ reste visible — c'est le
                          procès-verbal — mais celui qui compte est l'effectif,
                          et l'écart est NOMMÉ jour par jour. */}
                      <td className="r" data-lbl={tt("Genommen")}>{urlaubQuelleOffen ? "—" : tageDe(gen.effektiv)}<UrlaubVoraus konto={k} />
                        {/* 03.09.2026, Q22 — le chiffre replié n'est pas encore
                            ÉCRIT : la ligne le dit, elle ne le cache pas. */}
                        {anzJahr.uebernommen > 0 && <span className="kf-chip" style={{ marginLeft: 6 }}
                          title={tt("Aus dem Vorjahr zurückgelegte Tage — bereits genommen. Der Jahreswechsel wird beim Öffnen der Akte gebucht.")}>
                          ↻ {anzJahr.vonJahr} → {now.getFullYear()}</span>}
                        {gen.verdraengt > 0 && <span className="kf-chip" style={{ marginLeft: 6 }}
                          title={tt("Gebucht") + ": " + gen.gebucht + " · "
                            + gen.tage.map((t) => t.tag + " → " + t.statt).join(" · ")}>
                          −{gen.verdraengt} {tt("verdrängt")}</span>}</td>
                      <td className="r" data-lbl={tt("Übertrag")} data-anker="urlaub-uebertrag">{tageDe((+k.uebertrag > 0 && !uebGueltig) ? uebWirk : (+k.uebertrag || 0))}{uebertragMinus(k) < 0 && <span className="kf-chip rot" style={{ marginLeft: 6 }} data-testid="urlaub-uebertrag-minus" title={tt("Im Vorjahr mehr Urlaub genommen als vorhanden. Diese Tage fehlen im neuen Jahr.")}>{tt("im Voraus genommen")}</span>}{(+k.uebertrag > 0) && <span className={"kf-chip " + (uebGueltig || !uebTot ? "gruen" : "rot")} style={{ marginLeft: 6 }}>{uebGueltig ? tt("gültig") : uebTot ? tt("verfallen") : tt("verbraucht")}</span>}{(uebTot > 0 && !uebGueltig) && <div className="fns" data-testid="urlaub-uebertrag-verfallen">{tt("verfallen am")} {uebertragVerfaelltAm(uebertragJahrVon(k) || now.getFullYear()).split("-").reverse().join(".")}: {uebTot} {tt(uebTot === 1 ? "Tag" : "Tage")}{uebWirk > 0 ? ` · ${uebWirk} ${tt("vor dem Stichtag genommen")}` : ""}</div>}{!(jwAnz && jwAnz.gewechselt) && ausDezemberZurueck(vw.urlaubKonto[m.id], k.uebertrag) > 0 && <div className="fns" data-testid="urlaub-uebertrag-dezember">{tt("davon aus Dezember zurück")}: {ausDezemberZurueck(vw.urlaubKonto[m.id], k.uebertrag)}</div>}{jwAnz && jwAnz.gewechselt && <span className="kf-chip" style={{ marginLeft: 6 }} data-testid="verwaltung-urlaub-wechsel-offen" title={tt("Rest des Vorjahres — wird mit dem Jahreswechsel gebucht.")}>↻ {jwAnz.vonJahr} → {now.getFullYear()}</span>}</td>{/* AUD-D03-G1-001 (04.11.2026) : la colonne montrait le report BRUT (1) quand Rest comptait le report APRÈS Verfall (0) : Anspruch + Übertrag − Genommen ≠ Rest sur la même ligne. La colonne dit le report EFFECTIF, et nomme ce qui est tombé et quand. */}
                      {/* ronde RESPONSIVE : l'encre du reste negatif vient de
                          `.tbl td.rot` (jeton du theme), plus d'un #A2332F. */}
                      <td title={restA.unbekannt ? (urlaubSaisieFestAn() ? tt("Urlaubsanspruch") + " " + tt(URLAUB_NICHT_ERFASST) : tt("Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen")) : ""}
                        data-lbl={tt("Rest")}
                        className={"r b " + (!restA.unbekannt && restA.wert < 0 ? "rot" : "")}>
                        {restA.unbekannt ? "—" : tageDe(restA.wert)}</td>
                      <td className="kos-datum" data-lbl={tt("Übertrag verfällt")}>{uebertragVerfaelltAm(uebertragJahrVon(k) || now.getFullYear()).split("-").reverse().join(".")}{luAn(LU_SCHALTER.JAHRESWECHSEL) && (+k.uebertrag > 0) && (uebertragJahrVon(k) || now.getFullYear()) >= UEBERTRAG_HINWEIS_AB && <span className="kf-chip" style={{ marginLeft: 6 }} data-testid="verwaltung-urlaub-hinweis-stand" title={tt("Der Übertrag verfällt nur nach einem Hinweis an den Mitarbeiter (vor dem 01.04.).")}>{uebertragHinweisAm(k, uebertragJahrVon(k)) ? tt("Hinweis") + " " + uebertragHinweisAm(k, uebertragJahrVon(k)).split("-").reverse().join(".") : tt("ohne Hinweis: kein Verfall")}</span>}</td>
                      <td className="no-print">{!wacheFehler && <button className="linkbtn" data-anker="verwaltung-urlaubskonto-bearbeiten"
                        onClick={() => start(m)}>✎ {tt("bearbeiten")}</button>}</td>
                    </>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ------------------------------------------------------------
            04.09.2026, ronde 7 — LE VERFALL SE DÉMENT.
            MESURÉ : `uebertragVerfallBuchen` pose `uebertragVerfallGebucht[jahr]`
            et sort au premier `if (marken[j]) return` — la marque est
            DÉFINITIVE. Posée sur la mauvaise année, elle dit à toute la maison
            que le reliquat de l'an passé est perdu : ce sont des JOURS DE
            CONGÉ, sur tous les comptes à la fois, et rien ne pouvait la
            démentir. Le bouton ne bouge aucun solde — il retire la marque, avec
            un motif et un rôle habilité, et la trace garde les deux gestes.
            ------------------------------------------------------------ */}
        {!!(vw.uebertragVerfallGebucht || {})[now.getFullYear()] && (
          <div className="hint" style={{ marginTop: 8 }}>
            ⚠ {tt("Der Verfall des Vorjahres-Übertrags ist für dieses Jahr gebucht")}
            {" · "}{berlinZeit((vw.uebertragVerfallGebucht || {})[now.getFullYear()])}{" "}
            <RueckwegKnopf darf={darfRueckweg} testId={"verfall-zurueck-" + now.getFullYear()} anker="verwaltung-verfall-aufheben" datenId={now.getFullYear()}
              label="↩ Verfall aufheben"
              titel="Verfall des Übertrags aufheben — Grund ist Pflicht"
              text={String(now.getFullYear())}
              details="Die Marke „verfallen“ wird entfernt. Sie betrifft ALLE Urlaubskonten: nimm sie nur zurück, wenn sie falsch gebucht wurde. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."
              okLabel="Aufheben"
              erfolg="Verfall aufgehoben — im Verlauf dokumentiert"
              toast={toast}
              onGrund={async (g) => {
                const jahr = now.getFullYear();
                // La marque se pose AVANT l'appel : le rafraîchissement que la
                // porte déclenche peut revenir avant nous, et l'effet du
                // Verfall repartirait alors sans savoir qu'on vient de le
                // démentir. Un refus de la porte (rôle, mois clos) la retire.
                verfallAufgehoben.current.add(jahr);
                try {
                  return await vw.uebertragVerfallAufheben({ jahr, grund: g, akteur, drole: rolle });
                } catch (e) { verfallAufgehoben.current.delete(jahr); throw e; }
              }} />
          </div>
        )}
      <div className="hint" style={{ marginTop: "var(--sp-3)" }}>{urlaubSaisieFestAn() ? tt("Wird beim Mitarbeiter angezeigt. Anspruch: nur der erfasste Wert (Urlaubskonto oder „Urlaub/J.“) — ohne Eintrag „nicht erfasst“, kein Wert aus dem Vertrag. Übertrag aus dem Vorjahr gilt bis 31.03 — am 01.04 verfällt er automatisch, einmal dokumentiert.") : tt("Wird beim Mitarbeiter angezeigt. Anspruch-Standard: Vollzeit 24 · Teilzeit 12 Tage (aus dem Vertrag, von Hand änderbar). Übertrag aus dem Vorjahr gilt bis 31.03 — am 01.04 verfällt er automatisch, einmal dokumentiert.")}</div></div>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </section>
  );
}

// ============================================================
//  4) KOSTEN — remontent au Statistiker (P7)
// ============================================================
export function KostenTab({ vw, mitarbeiter, toast, baustellen = [], einstellungen = null, akteur, rolle = "", darfRueckweg = false, goto = null }) {
  const fp = useFuhrpark(); const za = useZahlAuf(), auf = { za, fest: true, drole: rolle, goto, rechne: (a, darf) => kostenTabTeile(a, darf, vw.kostenPositionen) }; /* Z2 25.12. : jede Summe öffnet sich */ const wacheFehler = useSchreibWache("verwaltung", "kostenSpeichern");
  const [form, setForm] = useState(null); const belegRef = useRef(null); const [belegLaeuft, setBelegLaeuft] = useState(false); const belegAnsicht = useDateiAnsicht({ toast }); const belegWaehlen = () => belegRef.current && belegRef.current.click(); const onBeleg = async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f || !form) return; setBelegLaeuft(true); try { const prep = await prepFile(f); const dateiId = "file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8); await saveFile(dateiId, prep); setForm((f0) => (f0 ? { ...f0, dateiId, fname: prep.name } : f0)); toast && toast("\u2713 " + tt("Datei angeh\u00e4ngt") + ": " + prep.name); } catch (err) { toast && toast(tt(err.message), "err"); } setBelegLaeuft(false); }; const belegOeffnen = async (p0) => { if (p0 && p0.dateiId) await belegAnsicht.oeffnen(p0.dateiId, p0.fname || tt("Beleg")); }; /* 30.10.2026 · FEHLER 29 (QCM K19.8b = a) — LE JUSTIFICATIF D'UNE DEPENSE AJOUTEE A LA MAIN : POSSIBLE, PAS OBLIGATOIRE. Mesure au navigateur (Cockpit K19, staging r363, 1440 px) : ce formulaire n'avait ni champ de piece ni champ de fichier, donc un justificatif n'etait pas facultatif, il etait IMPOSSIBLE. Le geste est celui de la maison, pas un neuf : `prepFile` + `saveFile` comme la piece medicale (section 5) et le formulaire d'Urlaub (section 2), la lecture par `useDateiAnsicht`, qui MONTRE le fichier au lieu de le laisser tomber dans les telechargements. La mise a jour part de l'etat COURANT (lecon S39, section 5) : entre le clic et la fin de `saveFile`, l'homme continue de saisir, et recopier le formulaire d'avant effacerait ce qu'il vient d'ecrire. TOUT TIENT SUR DES LIGNES EXISTANTES, et c'est voulu : TROIS bancs voisins epinglent le compte de lignes de ce fichier (t6p clause 6, sim5-schulung-avis, sim5-schulung-trois-portes) ; le correctif ne le fait pas bouger d'une ligne, et aucune epingle n'est recalee. */ /* T09 (12.11, M1.ba-02) : sous read_from["verwaltung:kosten_archiviert"], le coût vise AUSSI une Baustelle archivée, sans la désarchiver. */ const [auchArchiv, setAuchArchiv] = useState(false); const [archivSuche, setArchivSuche] = useState(""); const archivAn = kostenArchivAn(); const archivZiele = archivAn && auchArchiv ? archivierteKostenZiele(einstellungen, baustellen, archivSuche) : [];
  const [vpf, setVpf] = useState({}); const [vpfDatum, setVpfDatum] = useState(""); // Verpflegung je Baustelle : { baustelle: betrag } — et le JOUR de la prestation (04.11.2026 · AUD-D17-002 : plus `heuteIso()`)
  // Verpflegung déjà saisie par chantier (kategorie verpflegung, direkt).
  const vpfSumme = useMemo(() => {
    const m = {};
    for (const k of (vw.kostenPositionen || []))
      if (k.kategorie === "verpflegung" && k.baustelle) m[k.baustelle] = (m[k.baustelle] || 0) + (+k.betrag || 0);
    return m;
  }, [vw.kostenPositionen]);
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que l'envoi n'a pas reussi : un double clic, un
  // F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec la MEME
  // clef, et la porte rend l'ecriture deja faite. Apres un succes elle retombe.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || neuerRuf());
  // ET LA VERPFLEGUNG A UNE CLEF PAR BAUSTELLE : chaque bouton est un envoi a
  // lui, donc une clef a lui. Une clef unique pour tous les chantiers ferait
  // passer le second chantier pour un doublon du premier.
  const vpfRufRef = useRef({});
  const vpfRuf = (b) => (vpfRufRef.current[b] = vpfRufRef.current[b]
    || neuerRuf());
  const vpfSpeichern = async (b) => {
    const betrag = zahl(vpf[b]);
    const vpfFehler = verpflegungFehler({ betrag, datum: vpfDatum }); if (vpfFehler) { toast && toast(tt(vpfFehler), "err"); return; }   // AUD-D17-002 : 0 € refusé, jour de la prestation obligatoire
    const vorher = stempelNehmen(); try {
      await vw.kostenSpeichern({ kategorie: "verpflegung", kategorieFrei: "", bezeichnung: "Verpflegung " + b,
        betrag, datum: vpfDatum, baustelle: b, fahrzeugId: "", mitarbeiterId: "",
        verteilungsregel: "direkt", clientRequestId: vpfRuf(b) });
      delete vpfRufRef.current[b];
      setVpf((x) => ({ ...x, [b]: "" }));
      ehrlichMelden(vorher, toast, "✓ " + tt("Verpflegung gespeichert"));   // R29A-7
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const summe = kostenSumme(vw.kostenPositionen);
  const nachKat = useMemo(() => kostenNachKategorie(vw.kostenPositionen), [vw.kostenPositionen]);
  const fahrzeugName = (id) => {
    const f = (fp.fahrzeuge || []).find((x) => x.id === id);
    return f ? (f.kennzeichen + (f.name ? " · " + f.name : "")) : (id || null);
  };

  const speichern = async () => {
    const vorher = stempelNehmen(); try {
      await vw.kostenSpeichern({ ...form, betrag: zahl(form.betrag), clientRequestId: ruf() });
      if (!ehrlichMelden(vorher, toast, "✓ " + tt("Kostenposition gespeichert"))) return;   // R29A-7
      rufRef.current = null;
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const loeschen = async (id) => {
    // n°360 : la cible est nommée (désignation · montant · date).
    const kp = (vw.kostenPositionen || []).find((x) => x.id === id) || {};
    // 04.09.2026, ronde 7 — un MONTANT qui quitte la rentabilité NOMME pourquoi,
    // et il va à la corbeille : la Zuordnung du Statistiker part avec lui, et
    // revient avec lui.
    const a = await frage({ titel: tt("Kostenposition wirklich entfernen?"),
      text: [kp.bezeichnung, kp.betrag != null ? euro(kp.betrag) : "", tag(kp.datum)]
        .filter(Boolean).join(" · "),
      details: <>{tt("Die Position wandert in den Papierkorb — Betrag und Zuordnung bleiben lesbar und können mit Grund zurückgeholt werden.")}<FolgenBueroTor geste="kosten" daten={{ betrag: kp.betrag, datum: kp.datum }} /></>,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Entfernen") });
    if (!a || !a.ok) return;
    // BUGS-947 · S202-4 — CET `await` N'AVAIT PAS DE FILET. `kostenLoeschen`
    // lève (« Grund ist Pflicht », le verrou du mois clos que la Statistik a
    // déjà compté) : le rejet partait non capturé et AUCUN message n'arrivait,
    // alors que la ligne — et son montant — étaient toujours là. Même filet
    // et même mot que les trois portes voisines.
    const vorher = stempelNehmen();
    try { await vw.kostenLoeschen(id, { grund: (a.text || "").trim(), akteur }); }
    catch (e) { toast && toast(tt(e.message), "err"); return; }
    const wort = zurueckgehalten(vorher);
    if (wort) { toast && toast("⛔ " + wort, "err"); return; }
    sagErfolg(toast, tt("Kostenposition entfernt"));   // R29A-7
  };

  const rows = [...vw.kostenPositionen].sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));

  return (
    <section className="sec kos-bereich">
      <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span>
        <span className="sec-t">{tt("KOSTEN")} ({zahlOderStrich(vw.kostenPositionen.length, QUELLE.personal)})</span>
        <span className="grow" />
        {!form && !wacheFehler && <button className="btn-ghost sm no-print kos-akt"
          onClick={() => setForm({ kategorie: "steuern", kategorieFrei: "", bezeichnung: "", betrag: "", datum: "", baustelle: "", fahrzeugId: "", mitarbeiterId: "", verteilungsregel: "pro_kopf_tag", dateiId: null, fname: null })}>＋ {tt("Kostenposition")}</button>}
      </div>
      {/* 04.09.2026, ronde du formatage — le corps de KOSTEN empilait ses blocs
          à coups de `style={{margin:…}}` en px. Il coule maintenant dans un
          `.kf-liste` (colonne + gouttière de la maison) : aucune mesure en dur
          dans le JSX, un seul rythme vertical pour les quatre blocs. */}
      <div className="sec-b">{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-kosten-schreibwache-refus">🔒 {wacheFehler}</div>}
       <div className="kf-liste">
        {/* 24.12.2026 : l'explication suit le contenu, en bas (ordre du Chef, 23.12.) */}

        {/* Récap : le grand chiffre sur SA ligne, son étiquette au-dessus en
            petites capitales (.lbl), sa sous-ligne EN DESSOUS en .fns grise —
            la part de chaque catégorie dans le total, en virgule allemande. */}
        <div className="kf-lt-betraege kos-summen">
          <div className="kf-lt-b frei">
            <span className="lbl">{tt("Gesamt")}</span>
            <b className="tnum"><Zahl za={za} k={SUMME} s="kosten" z="oben" leer={!summe}>{zahlOderStrich(euro(summe), QUELLE.kosten)}</Zahl></b>
            <span className="fns">{zahlOderStrich(rows.length, QUELLE.kosten)} {tt("Einträge")}</span>
          </div>
          {Object.entries(nachKat).map(([k, v]) => (
            <div key={k} className="kf-lt-b">
              <span className="lbl">{k.startsWith("frei:") ? k.slice(5) : tt(kostenKategorieLabel(k))}</span>
              <b className="tnum"><Zahl za={za} k={`kat:${k}`} s="kosten" z="oben" leer={!v}>{euro(v)}</Zahl></b>
              <span className="fns">{summe ? prozent((v / summe) * 100) : "—"} {tt("vom Gesamt")}</span>
            </div>
          ))}
        </div><ZahlTeile {...auf} key={za.auf ? za.auf.k : "zu"} k={SUMME} z="oben" />

        {baustellen.length > 0 && (
          <div className="kf-item">
            <div className="kf-item-h"><b className="kf-item-t">🍽 {tt("VERPFLEGUNG JE BAUSTELLE")}</b>
              <span className="grow" /><label className="fns">{tt("Datum der Leistung")} <DatumFeld className="inp" aria-label={tt("Datum der Verpflegung")} value={vpfDatum} onChange={(e) => setVpfDatum(e.target.value)} /></label><span className="fns">{tt("direkt der Baustelle zugeordnet")}</span></div>
            <div className="kf-liste kos-vpf-liste">
              {baustellen.map((b) => (
                <div key={b} className="kos-vpf-z">
                  {/* 04.09.2026, audit des cadres — le nom de Baustelle est
                      déjà tronqué proprement ; ce qui manquait, c'est le texte
                      entier au survol (modèle DateiVorschau.jsx:51). */}
                  <b title={b} className="kos-vpf-n">{b}</b>
                  {vpfSumme[b] > 0 && <span className="kf-chip gruen tnum"><Zahl za={za} k={`vpf:${b}`} s="kosten" z="vpf">{euro(vpfSumme[b])}</Zahl></span>}
                  {/* audit des champs (R1 + R8) : un montant € s'aligne à droite
                      en chiffres tabulaires et porte la largeur nommée. */}
                  <ZahlFeld className="inp w-betrag" geld min="0"
                    aria-label={tt("Betrag (€)")} title={tt("Betrag (€)")}
                    value={vpf[b] || ""} placeholder="€" onChange={(e) => setVpf((x) => ({ ...x, [b]: e.target.value }))} />
                  {!wacheFehler && <button className="btn-ghost sm" title={tt("Speichern")} onClick={() => vpfSpeichern(b)}>＋</button>}
                </div>
              ))}
            </div><ZahlTeile {...auf} key={za.auf ? `v:${za.auf.k}` : "zu-v"} k={SUMME} z="vpf" />
            <div className="hint">{tt("Diese Verpflegungskosten sind der Baustelle DIREKT zugeordnet (nicht geteilt) und fließen beim Statistiker in deren Rentabilität.")}</div>
          </div>
        )}

        {form && (
          <div className="kf-item blau" data-anker="verwaltung-kosten-erfassen">
            <div className="kf-item-h"><b className="kf-item-t">💶 {tt("Kostenposition")}</b>
              <span className="grow" /><span className="fns">* {tt("Pflicht")}</span></div>
            <div className="fp-form">
              <label className="lbl">{tt("Kategorie")} *
                <JosanWahl className="inp" value={form.kategorie} onChange={(e) => setForm({ ...form, kategorie: e.target.value })}>
                  {KOSTEN_KATEGORIEN.map((k) => <option key={k} value={k}>{tt(kostenKategorieLabel(k))}</option>)}
                </JosanWahl></label>
              {form.kategorie === "frei" && <label className="lbl">{tt("Freie Kategorie")} *
                <input className="inp" value={form.kategorieFrei} onChange={(e) => setForm({ ...form, kategorieFrei: e.target.value })} /></label>}
              <label className="lbl">{tt("Bezeichnung")}
                <input className="inp" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })} /></label>
              <label className="lbl">{tt("Betrag (€)")} *
                <ZahlFeld className="inp w-betrag kos-betrag" geld min="0" value={form.betrag} onChange={(e) => setForm({ ...form, betrag: e.target.value })} /></label>
              <label className="lbl">{tt("Datum")}
                <DatumFeld className="inp" value={form.datum || ""} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
              <label className="lbl">{tt("Verteilung")}
                <JosanWahl className="inp" value={form.verteilungsregel} onChange={(e) => setForm({ ...form, verteilungsregel: e.target.value })}>
                  {KOSTEN_VERTEILUNG.map((v) => <option key={v} value={v}>{tt(verteilungLabel(v))}</option>)}
                </JosanWahl></label>
              {archivAn && <span className="fns kos-archiv"><label><input type="checkbox" checked={auchArchiv} onChange={(e) => setAuchArchiv(e.target.checked)} data-anker="kosten.auch-archivierte" /> {tt("auch archivierte")}</label>{auchArchiv && <input className="inp" type="search" aria-label={tt("Archivierte Baustelle suchen")} placeholder={tt("Suche")} value={archivSuche} onChange={(e) => setArchivSuche(e.target.value)} />}</span>}<label className="lbl">{tt("Baustelle (optional, für direkte Zuordnung)")}
                <JosanWahl className="inp" value={form.baustelle || ""} onChange={(e) => setForm({ ...form, baustelle: e.target.value })}>
                  <option value="">{tt("— keine Baustelle —")}</option>
                  {form.baustelle && !baustellen.includes(form.baustelle) && !archivZiele.includes(form.baustelle) && <option value={form.baustelle}>{form.baustelle} · {tt(archivAn && istBaustelleArchiviert(einstellungen, form.baustelle) ? "archiviert" : "nicht mehr vorhanden")}</option>}
                  {baustellen.map((b)=><option key={b} value={b}>{b}</option>)}{archivZiele.map((b) => <option key={"archiv:" + b} value={b}>{b} · {tt("archiviert")}</option>)}
                </JosanWahl>{archivAn && form.baustelle && istBaustelleArchiviert(einstellungen, form.baustelle) && <span className="badge" data-anker="kosten.archiviert-badge">{tt("archiviert")}</span>}</label>
              <label className="lbl">{tt("Fahrzeug (Leasing/Versicherung — aus Fuhrpark)")}
                <JosanWahl className="inp" value={form.fahrzeugId || ""} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                  <option value="">{tt("— kein Fahrzeug —")}</option>
                  {(fp.fahrzeuge || []).map((f) => <option key={f.id} value={f.id}>{f.kennzeichen}{f.name ? " · " + f.name : ""}</option>)}
                </JosanWahl></label>
              {/* 17.09.2026 — LE RAMEAU MA SE LISAIT SANS POUVOIR S'ÉCRIRE.
                  La colonne « Zuordnung » affiche « 👤 <nom> » et la porte
                  garde `mitarbeiterId` depuis toujours ; aucun écran de la
                  Verwaltung ne l'offrait à la saisie. L'option de repli suit
                  le modèle de la Baustelle : rouvrir une ligne dont l'homme a
                  quitté la maison ne doit pas effacer son rattachement en
                  silence. */}
              <label className="lbl">{tt("Mitarbeiter (optional)")}
                <JosanWahl className="inp" value={form.mitarbeiterId || ""} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                  {/* Le repli du Fahrzeug a sa clef à lui ; celui du
                      Mitarbeiter n'en a pas, alors il emprunte « kein
                      Mitarbeiter genannt », déjà traduit dans les cinq
                      langues, plutôt que de naître en allemand seul. */}
                  <option value="">{`— ${tt("kein Mitarbeiter genannt")} —`}</option>
                  {form.mitarbeiterId && !mitarbeiter.some((m) => m.id === form.mitarbeiterId)
                    && <option value={form.mitarbeiterId}>{namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : <>{form.mitarbeiterId} · {tt("nicht mehr vorhanden")}</>}</option>}
                  {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </JosanWahl></label>{/* FEHLER 29 — LE JUSTIFICATIF EST UN CHAMP, PAS UNE ACTION : il porte donc son etiquette comme les huit autres, et il reste HORS de la rangee d'actions, dont la loi (banc de formatage, clause « .kf-lt-akt ») veut que le bouton PRIMAIRE vienne en tete. L'etiquette elle-meme dit « optional », pas seulement l'infobulle. Attache, le nom du fichier remplace le libelle ; la croix le detache sans toucher au reste de la saisie. */}<label className="lbl">{tt("Beleg (optional)")}<span><button type="button" className="btn-ghost sm" disabled={belegLaeuft} onClick={belegWaehlen} data-anker="verwaltung.kosten-beleg-anhaengen" title={tt("Datei anhängen")}>📎 {form.fname ? form.fname : tt("Beleg (optional)")}</button>{form.fname && <button type="button" className="btn-ghost sm" disabled={belegLaeuft} data-anker="verwaltung.kosten-beleg-entfernen" title={tt("Beleg entfernen")} onClick={() => setForm((f0) => (f0 ? { ...f0, dateiId: null, fname: null } : f0))}>✕</button>}</span></label>
            </div>
            <div className="kf-lt-akt">
              {!wacheFehler && <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>}
              <button className="btn-ghost sm" onClick={() => { rufRef.current = null; setForm(null); }}>{tt("Abbrechen")}</button>
            </div><input ref={belegRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={onBeleg} />
          </div>
        )}

        {belegAnsicht.datei && <DateiVorschau file={belegAnsicht.datei} name={belegAnsicht.datei.name} onClose={belegAnsicht.schliessen} />}<KostenOffenHier rows={rows} />{!rows.length && <VwLeer ic="💶" text="Noch keine Kostenpositionen." />}
        {!!rows.length && (
        /* 05.09.2026, premium — SEPT COLONNES, DONT DEUX MONTANTS, NE TIENNENT
           PAS SOUS 620 px. La table garde son cadre a defilement au poste de
           travail (loi L1, banc de formatage) et devient des cartes nommees au
           telephone : chaque cellule porte son etiquette en `data-lbl`, le pied
           « Gesamt » devient la derniere carte de la pile. */
        <div className="table-scroll ts-karten">
          <table className={"tbl" + karten(rows.length) + " vw-tbl"}>
            <thead><tr><th>{tt("Kategorie")}</th><th>{tt("Bezeichnung")}</th><th>{tt("Zuordnung")}</th><th>{tt("Verteilung")}</th><th>{tt("Datum")}</th><th className="r">{tt("Betrag")}</th><th className="no-print" /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td data-lbl={tt("Kategorie")}><span className="kf-chip grau">{tt(kostenLabel(p))}</span></td>
                  {/* 06.09.2026 — UN SEUL GRAS PAR LIGNE, ET C'EST L'ARGENT.
                      La Bezeichnung portait `.b` (800) à côté du montant, lui
                      aussi en 800 : deux poids identiques pour deux rangs qui
                      ne le sont pas. L'intitulé revient au corps de texte ;
                      la colonne du montant garde son gras. */}
                  <td data-lbl={tt("Bezeichnung")}>{p.bezeichnung || "—"}</td>
                  {/* n°218 : le rameau MA suit la même règle que le rameau Baustelle. */}
                  <td className="kos-zuord" data-such-key={"kosten:" + p.id} data-lbl={tt("Zuordnung")}>{p.fahrzeugId ? "🚗 " + fahrzeugName(p.fahrzeugId) : p.baustelle ? <span className={!baustellen.includes(p.baustelle)&&!istBaustelleArchiviert(einstellungen, p.baustelle)?"neg":""}>🏗 {p.baustelle}{!baustellen.includes(p.baustelle)?" · "+tt(istBaustelleArchiviert(einstellungen, p.baustelle)?"archiviert":"nicht mehr vorhanden"):""}</span> : p.mitarbeiterId ? "👤 " + (((mitarbeiter.find((m) => m.id === p.mitarbeiterId) || {}).name) || (namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : p.mitarbeiterId + " · " + tt("nicht mehr vorhanden"))) : tt("global")}</td>
                  <td className="fns" data-lbl={tt("Verteilung")}>{tt(verteilungLabel(p.verteilungsregel))}</td>
                  <td className="kos-datum" data-lbl={tt("Datum")}>{tag(p.datum)}</td>
                  <td className="r b tnum" data-lbl={tt("Betrag")}>{euro(p.betrag)}</td>
                  <td className="no-print"><span className="kos-tab-akt">
                    {/* FEHLER 29 — une piece jointe se VOIT et s'ouvre d'un clic ; sans piece, rien ne s'affiche et rien ne s'invente (n°450 : absent n'est pas vide). */}{p.dateiId && <button className="linkbtn" data-anker="verwaltung.kosten-beleg-oeffnen" title={p.fname || tt("Beleg")} onClick={() => belegOeffnen(p)}>📎 {p.fname || tt("Beleg")}</button>}{!wacheFehler && <button className="linkbtn" title={tt("Bearbeiten")} aria-label={tt("Bearbeiten")} onClick={() => setForm({ ...p, betrag: p.betrag })}>✎</button>}
                    {!wacheFehler && <button className="linkbtn" title={tt("Entfernen")} aria-label={tt("Entfernen")} onClick={() => loeschen(p.id)} data-anker="verwaltung.verwaltung.kosten-loeschen" data-verwaltung-key={p.id}>🗑</button>}{/* AV-09 : ✎ et 🗑 sous la garde, comme le ＋ et le Speichern du même onglet */}
                  </span></td>
                </tr>
              ))}
            </tbody>
            {/* Le pied porte le total — modèle `st-sum` du Statistiker : la
                colonne des montants s'additionne sous les yeux du lecteur.
                06.09.2026 (ordre de Proprietaire, 03 h 35) — LE PIED S'ALIGNE
                COLONNE PAR COLONNE. Le compte des lignes tombait dans la
                cinquième cellule, c'est-à-dire sous « Datum » : un nombre
                d'écritures annoncé sous une date. Il passe sous
                « Bezeichnung », qui est bien ce qu'il fait — il décrit le
                total. Les trois cellules muettes restent muettes. */}
            <tfoot><tr className="kos-sum">
              <td className="b">{tt("Gesamt")}</td>
              <td className="fns">{zahlOderStrich(rows.length, QUELLE.kosten)} {tt("Einträge")}</td>
              <td /><td /><td />
              <td className="r b tnum"><Zahl za={za} k={SUMME} s="kosten" z="unten" leer={!summe}>{zahlOderStrich(euro(summe), QUELLE.kosten)}</Zahl></td>
              <td className="no-print" />
            </tr><ZahlTeileZeile {...auf} k={SUMME} z="unten" spalten={7} /></tfoot>
          </table>
        </div>)}

        {/* ------------------------------------------------------------
            04.09.2026, ronde 7 — PAPIERKORB DER KOSTENPOSITIONEN.
            MESURÉ : `kostenLoeschen` faisait DEUX écritures irréversibles pour
            un clic — le `filter` sur la position ET la purge de sa Zuordnung
            chez le Statistiker (`state:statistik.zuordnungen[id]`). L'argent
            quittait la rentabilité d'un chantier, avec la décision qui le
            classait, sans retour ni motif. La corbeille garde les deux, et le
            retour rend les deux.
            ------------------------------------------------------------ */}
        {!!(vw.kostenPapierkorb || []).length && (
          <details className="vw-archiv">
            <summary>🗑 {tt("Papierkorb — entfernte Kostenpositionen")} ({(vw.kostenPapierkorb || []).length})</summary>
            <div className="hint">{tt("Nichts ist gelöscht: Betrag, Datum und Zuordnung bleiben lesbar und kommen mit Grund zurück.")}</div>
            <div className="kf-liste">
              {(vw.kostenPapierkorb || []).map((p) => (
                <div key={p.id} className="kf-item grau" data-papierkorb={p.id}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">{p.bezeichnung || tt("Kostenposition")}</b>
                    <span className="kf-chip grau tnum">{euro(p.betrag)}</span>
                    <span className="kf-chip grau">{tt("entfernt")} · {berlinZeit(p.deletedAt)}</span>
                    <span className="grow" />
                    <RueckwegKnopf darf={darfRueckweg} testId={"kosten-zurueck-" + p.id} anker="verwaltung-kosten-loeschen-retour" datenId={p.id}
                      label="↩ Wiederherstellen"
                      titel="Kostenposition wiederherstellen — Grund ist Pflicht"
                      text={[p.bezeichnung, euro(p.betrag), tag(p.datum)].filter(Boolean).join(" · ")}
                      details="Der Betrag zählt wieder in der Rentabilität, mit seiner Zuordnung. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."
                      okLabel="Wiederherstellen"
                      erfolg="Kostenposition wiederhergestellt — im Verlauf dokumentiert"
                      toast={toast}
                      onGrund={(g) => vw.kostenWiederherstellen({ id: p.id, grund: g, akteur, drole: rolle })} />
                  </div>
                  <div className="kf-item-z">
                    <span>{tag(p.datum)}</span>
                    {p.geloeschtGrund && <span>📝 {p.geloeschtGrund}</span>}
                  </div>
                </div>
              ))}
            </div>
          </details>
        )}
       <div className="hint">{tt("Diese Kosten fließen automatisch in die Statistik (Statistiker) — pro Baustelle oder pauschal verteilt. Leasing-Fahrzeuge kommen aus dem Fuhrpark.")}</div></div>
      </div>
    </section>
  );
}

// ============================================================
//  5) MEDIZINISCHE UNTERLAGEN — Art. 9 DSGVO, accès LOGGÉ
// ============================================================
export function MedizinischTab({ vw, mitarbeiter, toast, akteur }) {
  const fileRef = useRef(null); const wacheFehler = useSchreibWache("verwaltung", "dokumentSpeichern");
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que l'envoi n'a pas reussi : un double clic, un
  // F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec la MEME
  // clef, et la porte rend la piece deja versee. Apres un succes elle retombe.
  const medRufRef = useRef(null);
  const medRuf = () => (medRufRef.current = medRufRef.current
    || neuerRuf());
  const medTypen = vw.dokumentTypen.filter((t) => istMedizinisch(t.kategorie));
  const medById = useMemo(() => new Map(mitarbeiter.map((m) => [m.id, m.name])), [mitarbeiter]);
  const docs = useMemo(() => {
    const typById = new Map(vw.dokumentTypen.map((t) => [t.id, t]));
    return vw.maDokumente
      .filter((d) => !d.deletedAt && istMedizinisch((typById.get(d.typId) || {}).kategorie))
      .map((d) => ({ ...d, typName: (typById.get(d.typId) || {}).name || "?", status: dokumentStatus(d.ablaufAm, (typById.get(d.typId) || {}).warnungTage),
        maName: medById.get(d.mitarbeiterId) || d.mitarbeiterId,
        maFehlt: !!d.mitarbeiterId && !medById.has(d.mitarbeiterId) }));
  }, [vw.maDokumente, vw.dokumentTypen, medById]);

  const ansicht = useDateiAnsicht({ toast }); //  23.10.2026 — « 🔓 Öffnen (protokolliert) » JOURNALISAIT UNE OUVERTURE QUI N AVAIT PAS LIEU : le document medical partait en telechargement, et l ecran ne montrait rien. La trace et le message d acces restent ; ce qui s ajoute est la vue.
  const oeffnen = async (d) => {
    try {
      const r = await vw.medizinischOeffnen({ dokumentId: d.id, akteur });
      let dateiDa = false;
      if (r.dateiId) dateiDa = !!(await ansicht.oeffnen(r.dateiId, r.fname || tt("Dokument")));
      const m = medizinischZugriffMeldung({ dateiId: r.dateiId, dateiDa });
      toast && toast(m.text, m.ton);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const filePick = () => fileRef.current && fileRef.current.click();
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || !form) return;
    setBusy(true);
    try {
      const prep = await prepFile(f);
      const dateiId = "file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      await saveFile(dateiId, prep);
      // 05.09.2026, S39 (confirmation KONF2) — LA PIÈCE JOINTE EFFAÇAIT LE
      // CHOIX. `setForm({ ...form, … })` recopiait le formulaire tel qu'il
      // était AU MOMENT DU CLIC 📎 : entre-temps `prepFile` compresse et
      // `saveFile` écrit (une photo de certificat, c'est long), et le
      // Mitarbeiter ou le Dokumenttyp choisi PENDANT ce temps repartait à
      // vide — sans un mot, le bouton « Speichern » se refermant tout seul
      // (S21). Sur l'écran Art. 9, c'est le choix du destinataire qu'on
      // perdait. La mise à jour part de l'état COURANT.
      setForm((f0) => (f0 ? { ...f0, dateiId, fname: prep.name } : f0));
      toast && toast("✓ " + tt("Datei angehängt") + ": " + prep.name);
    } catch (err) { toast && toast(tt(err.message), "err"); }
    setBusy(false);
  };
  // ============================================================
  //  05.09.2026 — S21 · UN DOCUMENT MEDICAL NE S'ADRESSE PAS TOUT SEUL.
  //
  //  MESURE (S21, incident du 05.09) : le formulaire s'ouvrait deja rempli
  //  — `mitarbeiter[0]` et `medTypen[0]` — et « Speichern » etait actif
  //  d'emblee. Deux « Bahnarzt-Untersuchung » (Art. 9 DSGVO, categorie
  //  particuliere) ont ete enregistrees sur le dossier d'un salarie REEL
  //  que personne n'avait choisi : le premier de la liste, avec le premier
  //  type de la liste. Le geste le plus protege de la maison etait le seul
  //  ou l'on pouvait tout enregistrer sans rien designer.
  //
  //  Le formulaire s'ouvre maintenant VIDE sur ces deux champs, et la
  //  porte refuse AVANT d'ecrire, en nommant ce qui manque.
  // ============================================================
  const speichern = async () => {
    if (!form || !form.mitarbeiterId || !form.typId) {
      // Le refus se dit avec des mots que la maison possede deja dans les six
      // langues — un document Art. 9 refuse ne peut pas parler allemand a un
      // lecteur roumain.
      toast && toast(`${tt("Bitte das Pflichtfeld ausfüllen")}: ${tt("Mitarbeiter")} · ${tt("Dokumenttyp")}`, "warn");
      return;
    }
    const vorher = stempelNehmen(); try {
      await vw.dokumentSpeichern({ ...form, clientRequestId: medRuf() });
      if (!ehrlichMelden(vorher, toast, "✓ " + tt("Medizinisches Dokument gespeichert"))) return;   // R29A-7
      medRufRef.current = null;
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🔒")}</span>
          <span className="sec-t">{tt("MEDIZINISCHE UNTERLAGEN")} ({zahlOderStrich(docs.length, QUELLE.personal)})</span>
          <span className="grow" />
          {!form && !wacheFehler && medTypen.length > 0 && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} data-anker="verwaltung-medizinisch-hochladen"
            onClick={() => setForm({ mitarbeiterId: "", typId: "", ausgestelltAm: "", ablaufAm: "", dateiId: null, fname: null, notiz: "" })}>＋ {tt("Hochladen")}</button>}
        </div>
        <div className="sec-b">{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-medizinisch-schreibwache-refus">🔒 {wacheFehler}</div>}
          <div className="hint">{tt("Art. 9 DSGVO — besondere Kategorie. Jeder Zugriff auf den Inhalt wird protokolliert. Der Inhalt erscheint nirgendwo sonst in der App.")}</div>
          {medTypen.length === 0 && <div className="hint" style={{ marginTop: 8 }}>{tt(oderLuecke("Kein medizinischer Dokumenttyp angelegt — im Menü „Dokumente & Scheine“ einen Typ der Kategorie „Medizinisch“ anlegen.", VERWALTUNG_KEY))}</div>}

          {form && (
            <div className="kf-item blau" style={{ margin: "10px 0" }}>
              <div className="fp-form">
                <label className="lbl">{tt("Mitarbeiter")} *
                  <JosanWahl className="inp" value={form.mitarbeiterId} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                    <option value="">{tt("— Mitarbeiter wählen —")}</option>
                    {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </JosanWahl></label>
                <label className="lbl">{tt("Dokumenttyp (medizinisch)")} *
                  <JosanWahl className="inp" value={form.typId} onChange={(e) => setForm({ ...form, typId: e.target.value })}>
                    <option value="">{tt("— wählen —")}</option>
                    {medTypen.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </JosanWahl></label>
                <label className="lbl">{tt("Ausgestellt am")}
                  <DatumFeld className="inp" value={form.ausgestelltAm || ""} onChange={(e) => setForm({ ...form, ausgestelltAm: e.target.value })} /></label>
                <label className="lbl">{tt("Ablaufdatum")}
                  <DatumFeld className="inp" value={form.ablaufAm || ""} onChange={(e) => setForm({ ...form, ablaufAm: e.target.value })} /></label>
              </div>
              <div className="kf-lt-akt" style={{ marginTop: 8 }}>
                <button className="btn-ghost sm" disabled={busy} onClick={filePick}>📎 {form.fname ? form.fname : tt("Datei anhängen")}</button>
                {/* S21 (05.09) : le bouton ne peut plus enregistrer un document
                    medical sur un dossier que personne n'a designe. */}
                {/* S38 (11.09.2026) — la porte S21 refusait bien, mais en
                    silence : deux choix manquants sous un seul gris. Chacun
                    se nomme, dans l'ordre où l'écran les demande. */}
                {!wacheFehler && <button className="btn-prim fp-einst-btn" disabled={busy || !form.mitarbeiterId || !form.typId}
                  title={!form.mitarbeiterId ? tt("Zuerst den Mitarbeiter wählen")
                    : (!form.typId ? tt("Zuerst den Dokumenttyp wählen") : "")}
                  onClick={speichern}>{tt("Speichern")}</button>}
                <button className="btn-ghost sm" disabled={busy} onClick={() => { medRufRef.current = null; setForm(null); }}>{tt("Abbrechen")}</button>
              </div>
              <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={onFile} />
            </div>
          )}

          {!docs.length && <VwLeer ic="🔒" text="Keine medizinischen Dokumente." />}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {docs.map((d) => {
              return (
                /* 17.09.2026 — UNE PIÈCE MÉDICALE SE DÉSIGNE. Les corbeilles
                   voisines portent `data-archiv` / `data-papierkorb` ; ces
                   cartes-ci ne portaient rien. Deux pièces du même type, sur
                   le même homme, avec la même échéance étaient indiscernables
                   — et c'est sur elles qu'on clique « löschen ». */
                /* 14.10.2026, ANC3 — `master-personalakte-trennen` : l'état de
                   la pièce médicale APRÈS une séparation de Personalakte se lit
                   ici, sur la carte (`nicht mehr vorhanden` à côté du nom).
                   ⚠ Ce nom est l'un des DEUX à deux verdicts du §« À trancher
                   d'abord » de l'extraction : KONTROLLE le dit `ohne-schirm`
                   (7 cit.), V3 `ancre-a-poser` (1 cit.). Je pose pour la
                   citation V3, qui a bien un écran ; le verdict KONTROLLE ne
                   dépend pas de cette pose et reste à trancher. */
                <div key={d.id} className={"kf-item"} data-dokument={d.id} data-anker="master-personalakte-trennen" data-id={d.id}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">🔒 {d.typName}</b>
                    <span className="kf-chip grau">👤 {d.maFehlt && namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : <>{d.maName}{d.maFehlt ? " · " + tt("nicht mehr vorhanden") : ""}</>}</span>
                    {d.ablaufAm && <span className="kf-chip blau">⏳ {tt("bis")} {tag(d.ablaufAm)}</span>}{d.ablaufAm && d.status !== "gueltig" && <StatusChip status={d.status} tage={tageBis(d.ablaufAm)} />}
                    <span className="grow" />
                    <button className="btn-ghost sm no-print" data-anker="verwaltung-medizinisch-oeffnen" data-id={d.id} onClick={() => oeffnen(d)}>🔓 {tt("Öffnen (protokolliert)")}</button>
                    {/* n°74 : « meme dans medezinische unterlagen tout doit
                         pouvoir etre löschbar » — suppression confirmée, tracée. */}
                    {!wacheFehler && <button className="linkbtn del no-print" title={tt("Dokument löschen")}
                      onClick={async () => {
                        // n°360 : la question DIT sur quoi elle porte. Le type
                        // et le nom ne suffisent pas — un homme peut porter
                        // deux pièces du même type, et c'est l'échéance qui
                        // les sépare (le dossier du personnel la nomme déjà).
                        // 17.09.2026 (Gate Sweep ⑤) — et le motif avec.
                        const antwortMed = await frage({ titel: tt("Medizinisches Dokument löschen?"),
                          text: [d.typName, d.maName, d.ablaufAm ? `${tt("bis")} ${tag(d.ablaufAm)}` : ""]
                            .filter(Boolean).join(" · "), wort: tt("LÖSCHEN"), details: <FolgenBueroTor geste="dokument" daten={{ was: "weg", maId: d.mitarbeiterId, dokument: { id: d.id, typId: d.typId } }} />,
                          eingabe: { label: tt("Grund"), pflicht: true } });
                        if (!antwortMed || !antwortMed.ok) return;
                        // 05.09.2026, S39 — le retrait d'une pièce MÉDICALE est
                        // le retrait qui doit le plus être signé : `akteur`
                        // part avec lui, et l'homme reçoit sa cloche.
                        const vorher = stempelNehmen(); try { await vw.dokumentLoeschen(d.id, { akteur, grund: String(antwortMed.text || "").trim() }); ehrlichMelden(vorher, toast, "🗑 " + tt("Dokument gelöscht")); }
                        catch (e) { toast && toast(tt(e.message), "err"); }
                      }}>🗑</button>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Zugriffsprotokoll (DSGVO) */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
          <span className="sec-t">{tt("ZUGRIFFSPROTOKOLL")} ({zahlOderStrich(vw.medizinischZugriffe.length, QUELLE.personal)})</span></div>
        <div className="sec-b">
          {!vw.medizinischZugriffe.length && <VwLeer ic="📋" text="Noch kein protokollierter Zugriff." />}
          <div className="table-scroll ts-karten">
            {/* ronde RESPONSIVE : le protocole DSGVO est une liste de lecture
                pure — en cartes sous 620 px, un acces = une carte datee. */}
            <table className={"tbl" + karten(vw.medizinischZugriffe.length) + " vw-tbl"}>
              <thead><tr><th>{tt("Zeitpunkt")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Zugriff durch")}</th></tr></thead>
              <tbody>
                {vw.medizinischZugriffe.map((z) => (
                  <tr key={z.id}>
                    <td data-lbl={tt("Zeitpunkt")}>{berlinZeit(z.ts)}</td>{/* R29A-13 : l'heure de la maison (Berlin), pas celle de l'appareil */}
                    <td data-lbl={tt("Mitarbeiter")}>{medById.get(z.mitarbeiterId) || (namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : (z.mitarbeiterId + " · " + tt("nicht mehr vorhanden")))}</td>
                    <td data-lbl={tt("Zugriff durch")}>{werWort(z.akteur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}

// ============================================================
//  6) PSA & KLEIDUNG — Bestellung + stock EPI ; coûts → psa_kleidung
//     (correction 18.07 : la Bestellung/gestion des PSA/Kleidung/Warnwesten
//     relève de la Verwaltung, plus de la Materialwirtschaft).
// ============================================================
export function PsaKleidungTab({ vw, toast, akteur, rolle = "", darfRueckweg = false }) {
  const [artForm, setArtForm] = useState(null); const wacheFehler = useSchreibWache("verwaltung", "psaArtikelSpeichern");
  const [bestForm, setBestForm] = useState(null); const wacheBestellung = useSchreibWache("verwaltung", "psaBestellungSpeichern");
  const artikel = useMemo(() => vw.psaArtikel || [], [vw.psaArtikel]);
  const bestellungen = vw.psaBestellungen || [];
  const unterMindest = useMemo(() => psaUnterMindest(artikel), [artikel]);
  const artById = useMemo(() => new Map(artikel.map((a) => [a.id, a])), [artikel]);
  const offenSumme = psaBestellungenSumme(bestellungen.filter((b) => b.status !== "geliefert"));
  const geliefertSumme = psaBestellungenSumme(bestellungen, { nur: "geliefert" });

  // 15.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI, et elle
  // protège un STOCK : deux fiches pour un article, c'est un `bestand` compté
  // deux fois et une alerte `mindest` qui ne part jamais. Frappée au premier
  // clic, gardée tant que la fiche n'a pas été écrite, retombée au SUCCÈS —
  // le même casque dans une autre taille est donc un envoi neuf.
  const psaRufRef = useRef(null);
  const psaRuf = () => (psaRufRef.current = psaRufRef.current
    || neuerRuf());
  const artSpeichern = async () => {
    const vorher = stempelNehmen(); try { await vw.psaArtikelSpeichern({ ...artForm, clientRequestId: psaRuf() });
      psaRufRef.current = null;
      if (ehrlichMelden(vorher, toast, "✓ " + tt("PSA-Artikel gespeichert"))) setArtForm(null); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  }; const psaVon = (id) => { const x = id && (artikel || []).find((y) => y.id === id); return x ? { name: x.name, bestand: x.bestand, mindest: x.mindest === "" ? null : x.mindest } : null; };   // 25.12 (A6) : was die Rückfrage über den Bestand sagt
  const artLoeschen = async (id) => {
    // n°360 : la cible est nommée (article · taille · stock restant).
    // 04.09.2026, ronde ABC : le motif est Pflicht et l'article part à la
    // corbeille — il emporte sinon son stock ET son seuil de réappro.
    const art = (artikel || []).find((x) => x.id === id) || {};
    const a = await frage({ titel: tt("PSA-Artikel entfernen — warum? (Pflicht)"),
      text: [art.name, art.groesse, art.bestand != null ? `${art.bestand} ${art.einheit || ""}`.trim() : ""]
        .filter(Boolean).join(" · "),
      details: <>{tt("Der Artikel wandert in den Papierkorb — Bestand und Mindestbestand bleiben lesbar und kommen beim Wiederherstellen zurück.")}<FolgenBueroTor geste="psa" daten={{ weg: true, name: art.name, bestand: art.bestand, offen: (bestellungen || []).filter((b) => b.artikelId === id && b.status !== "geliefert").reduce((s, b) => s + (+b.menge || 0), 0) }} /></>,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("In den Papierkorb") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    const vorher = stempelNehmen(); try {
      await vw.psaArtikelLoeschen(id, { grund: String(a.text).trim(), akteur });
      ehrlichMelden(vorher, toast, tt("PSA-Artikel entfernt — im Papierkorb"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const bestRufRef = useRef(null); const bestSpeichern = async () => {   // 29.10.2026 · K4-PLUS — la clef de cet envoi (D-IDEM, forme (a), comme `psaRuf`) : frappée au premier clic, gardée jusqu'au succès ; un double clic ou un nouvel essai repart avec la MÊME clef
    const vorher = stempelNehmen(); try { await vw.psaBestellungSpeichern({ ...bestForm, betrag: zahl(bestForm.betrag), clientRequestId: bestForm.id ? null : (bestRufRef.current = bestRufRef.current || neuerRuf()) }); bestRufRef.current = null; if (ehrlichMelden(vorher, toast, "✓ " + tt("Bestellung gespeichert"))) setBestForm(null); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const bestLiefern = async (b) => {
    if (!await frage({ titel: tt("Bestellung als geliefert buchen?"), gefahr: false,
      details: <>{tt("Bestand wird erhöht und die Kosten fließen in die Statistik (PSA & Kleidung).")}{psaVon(b.artikelId) && <FolgenBueroTor geste="psa" daten={{ ...psaVon(b.artikelId), menge: Math.max(0, (+b.menge || 0) - (+b.stornoFehlbestand || 0)) }} />}</>,
      okLabel: tt("Buchen") })) return;
    const vorher = stempelNehmen(); try { const r = await vw.psaBestellungLiefern(b.id); if (psaZweiteLieferungAn() && r && r.schonGeliefert) { toast && toast(tt("Schon geliefert — nichts erneut gebucht")); } else ehrlichMelden(vorher, toast, "✓ " + tt("Geliefert — Bestand & Kosten gebucht")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const schmal = useSchmal(), papierSicht = useDateiAnsicht({ toast });   // Z1 26.12 (bestellKette1226.js) : Lieferschein und Rechnung an der Bestellung
  const papierDazu = async (b, art, datei) => { const vorher = stempelNehmen(), dateiId = "psa-papier-" + neuerRuf(); try { const f = await prepFile(datei, 1600); await saveFile(dateiId, f); try { await vw.psaBestellungPapier({ id: b.id, art, dateiId, name: f.name || datei.name, akteur }); } catch (e) { await dateiEntfernen(dateiId).catch(() => {}); throw e; } ehrlichMelden(vorher, toast, "✓ " + tt(art === "rechnung" ? "Rechnung abgelegt" : "Lieferschein abgelegt")); } catch (e) { toast && toast(tt(e.message), "err"); } };
  const bestelltSetzen = async (b) => { const vorher = stempelNehmen(); try { await vw.psaBestellungStand({ id: b.id, status: "bestellt" }); ehrlichMelden(vorher, toast, "✓ " + tt("Als bestellt eingetragen")); } catch (e) { toast && toast(tt(e.message), "err"); } };
  const papierWeg = async (b, p, grund) => { const vorher = stempelNehmen(); try { await vw.psaBestellungPapier({ id: b.id, art: p.art, dateiId: p.dateiId, weg: true, grund, akteur }); ehrlichMelden(vorher, toast, tt("Papier entfernt, der Grund steht im Verlauf")); } catch (e) { toast && toast(tt(e.message), "err"); } };
  const bestLoeschen = async (id) => {
    // n°360 : la cible est nommée (article · quantité · fournisseur).
    // 04.09.2026, ronde ABC : une commande porte un montant et une date — une
    // pièce comptable. Motif Pflicht, corbeille, retour possible.
    const bst = (bestellungen || []).find((x) => x.id === id) || {};
    const a = await frage({ titel: tt("Bestellung entfernen — warum? (Pflicht)"),
      text: [bst.artikelName, bst.menge ? "×" + bst.menge : "", bst.lieferant, euro(+bst.betrag || 0)]
        .filter(Boolean).join(" · "),
      gefahr: bst.status === "geliefert",
      details: <>{tt("Die Bestellung wandert in den Papierkorb. War sie geliefert, gehen Bestand und Kostenposition zurück — beim Wiederherstellen kommen beide genau so zurück.")}{psaVon(bst.artikelId) && <FolgenBueroTor geste="psa" daten={{ ...psaVon(bst.artikelId), storno: true, menge: bst.status === "geliefert" ? -(+bst.menge || 0) : 0 }} />}</>,
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("In den Papierkorb") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    const vorher = stempelNehmen(); try {
      await vw.psaBestellungLoeschen(id, { grund: String(a.text).trim(), akteur });
      ehrlichMelden(vorher, toast, tt("Bestellung entfernt — im Papierkorb"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const bestRows = [...bestellungen].sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));

  return (
    <div className="kf-lt">
      {/* --- Radar Unterbestand --- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span>
          <span className="sec-t">{tt("PSA UNTER MINDESTBESTAND")} ({zahlOderStrich(unterMindest.length, QUELLE.personal)})</span></div>
        <div className="sec-b">
          {!unterMindest.length && <VwLeer ic="✓" text={artikel.length ? "Alle PSA-Artikel über dem Mindestbestand." : "Noch kein PSA-Artikel erfasst — kein Bestand zu prüfen."} />}
          <div className="kf-liste">
            {unterMindest.map((a) => (
              <div key={a.id} className="kf-item orange">
                <div className="kf-item-h"><b className="kf-item-t">🦺 {a.name}</b>
                  <span className="kf-chip orange">{tt("Bestand")} {a.bestand} &lt; {tt("Mindest")} {a.mindest}</span></div>{!wacheFehler && <ZwillingHier ursache="bestand" dinge={[{ id: `psa:${a.id}`, name: a.name, grund: "Bestand unter Mindestbestand" }]} titel="Schutzkleidung nachbestellen" ort={a.name} />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- Stock EPI --- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🦺")}</span>
          <span className="sec-t">{tt("PSA-BESTAND (SCHUTZAUSRÜSTUNG & KLEIDUNG)")} ({zahlOderStrich(artikel.length, QUELLE.personal)})</span>
          <span className="grow" />
          {!artForm && !wacheFehler && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
            onClick={() => setArtForm({ name: "", groesse: "", einheit: "Stück", bestand: "", mindest: "" })}>＋ {tt("PSA-Artikel")}</button>}
        </div>
        <div className="sec-b">{wacheFehler && <div className="hint orange" role="status" data-testid="verwaltung-psa-artikel-schreibwache-refus">🔒 {wacheFehler}</div>}
          {/* 24.12.2026 : l'explication suit le contenu, en bas (ordre du Chef, 23.12.) */}
          {artForm && (
            <div className="kf-item blau" style={{ margin: "10px 0" }}>
              <div className="fp-form">
                <label className="lbl">{tt("Bezeichnung")} *
                  <input className="inp" value={artForm.name} onChange={(e) => setArtForm({ ...artForm, name: e.target.value })} /></label>
                <label className="lbl">{tt("Größe")}
                  <input className="inp" value={artForm.groesse || ""} onChange={(e) => setArtForm({ ...artForm, groesse: e.target.value })} /></label>
                <label className="lbl">{tt("Einheit")}
                  <input className="inp" value={artForm.einheit} onChange={(e) => setArtForm({ ...artForm, einheit: e.target.value })} placeholder="Stück" /></label>
                <label className="lbl">{tt("Bestand")}
                  <ZahlFeld className="inp" min="0" value={artForm.bestand} onChange={(e) => setArtForm({ ...artForm, bestand: e.target.value })} /></label>
                <label className="lbl">{tt("Mindestbestand")}
                  <ZahlFeld className="inp" min="0" value={artForm.mindest} onChange={(e) => setArtForm({ ...artForm, mindest: e.target.value })} /></label>
              </div>
              <div className="kf-lt-akt" style={{ marginTop: 8 }}>
                {!wacheFehler && <button className="btn-prim fp-einst-btn" onClick={artSpeichern}>{tt("Speichern")}</button>}
                <button className="btn-ghost sm" onClick={() => { psaRufRef.current = null; setArtForm(null); }}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}
          {!artikel.length && <VwLeer ic="🦺" text="Noch kein PSA-Artikel erfasst." />}
          {/* 05.09.2026, premium — le stock EPI se lit en cartes nommees sous
              620 px ; les deux chiffres comparables (Bestand, Mindest) gardent
              leur chasse fixe et leur alignement a droite. */}
          <div className="table-scroll ts-karten" style={{ marginTop: 10 }}>
            <table className={"tbl" + karten(artikel.length) + " vw-tbl"}>
              <thead><tr><th>{tt("Artikel")}</th><th>{tt("Größe")}</th><th className="r">{tt("Bestand")}</th><th className="r">{tt("Mindest")}</th><th className="no-print" /></tr></thead>
              <tbody>
                {[...artikel].sort((a, b) => String(a.name).localeCompare(String(b.name), "de")).map((a) => {
                  const m = a.mindest == null || a.mindest === "" ? null : +a.mindest;
                  const unter = m != null && (+a.bestand || 0) < m;
                  return (
                    <tr key={a.id} data-verwaltung-key={a.id} data-such-key={"psa:" + a.id}>
                      <td className="b" data-lbl={tt("Artikel")}>🦺 {a.name}{unter && <span className="kf-chip orange" style={{ marginLeft: 6 }}>{tt("nachbestellen")}</span>}</td>
                      <td className="fns" data-lbl={tt("Größe")}>{a.groesse || "—"}</td>
                      <td data-lbl={tt("Bestand")} className={"r mono b " + (unter ? "rot" : "")}>{a.bestand} {a.einheit}</td>
                      <td className="r mono" data-lbl={tt("Mindest")}>{a.mindest ?? "—"}</td>
                      <td className="no-print">{!wacheFehler && <><button aria-label={tt("Bearbeiten")} className="linkbtn" onClick={() => setArtForm({ ...a, bestand: a.bestand, mindest: a.mindest ?? "" })}>✎</button> <button aria-label={tt("Löschen")} className="linkbtn" onClick={() => artLoeschen(a.id)} data-anker="verwaltung.verwaltung.psa-artikel-loeschen">🗑</button></>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        <div className="hint" style={{ marginTop: "var(--sp-3)" }}>{tt("Ausgabe & Bestellung von PSA, Warnkleidung und Warnwesten laufen über die Verwaltung. Die Kosten einer Lieferung fließen als „PSA & Kleidung“ in die Statistik.")}</div></div>
      </section>

      {/* --- Bestellungen --- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🛒")}</span>
          <span className="sec-t" data-anker="psa.bestellungen">{tt("BESTELLUNGEN")} ({zahlOderStrich(bestellungen.length, QUELLE.personal)})</span>
          <span className="grow" />
          {/* 17.09.2026 — L'ARTICLE NON PLUS NE SE CHOISIT PAS TOUT SEUL.
              Même leçon que le S21 du 05.09, deux écrans plus haut : le
              formulaire s'ouvrait sur le PREMIER article du stock, et la
              livraison crédite CE stock puis crée sa Kostenposition. Un
              article qui vient de l'ordre du catalogue n'est pas un article
              choisi. Ouvert à vide, la porte refuse en nommant ce qui manque
              (« Artikel wählen oder benennen »). */}
          {!bestForm && !wacheBestellung && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} data-anker="verwaltung-psa-bestellung-anlegen"
            onClick={() => setBestForm({ artikelId: "", menge: "", lieferant: "", betrag: "", datum: "", status: "offen", notiz: "" })}>＋ {tt("Bestellung")}</button>}
        </div>
        <div className="sec-b">{wacheBestellung && <div className="hint orange" role="status" data-testid="verwaltung-psa-bestellung-schreibwache-refus">🔒 {wacheBestellung}</div>}
          {/* 05.09.2026, premium — les deux tuiles de montants prennent la
              MEME forme que le recap des Kosten (`kos-summen`) : etiquette en
              petites capitales larges, chiffre serre a chasse fixe. Les deux
              `margin:0` en dur sont devenus inutiles — la classe les porte. */}
          <div className="kf-lt-betraege kos-summen">
            <div className="kf-lt-b"><span className="lbl">{tt("Offen/bestellt")}</span><b>{euro(offenSumme)}</b></div>
            <div className="kf-lt-b frei"><span className="lbl">{tt("Geliefert (in Statistik)")}</span><b>{euro(geliefertSumme)}</b></div>
          </div>
          {bestForm && (
            <div className="kf-item blau" style={{ margin: "10px 0" }}>
              <div className="fp-form">
                <label className="lbl">{tt("Artikel")}
                  <JosanWahl className="inp" value={bestForm.artikelId || ""} onChange={(e) => setBestForm({ ...bestForm, artikelId: e.target.value })}>
                    <option value="">{tt("— frei (ohne Bestandsbuchung) —")}</option>
                    {artikel.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </JosanWahl></label>
                {!bestForm.artikelId && <label className="lbl">{tt("Bezeichnung (frei)")}
                  <input className="inp" value={bestForm.artikelName || ""} onChange={(e) => setBestForm({ ...bestForm, artikelName: e.target.value })} /></label>}
                <label className="lbl">{tt("Menge")} *
                  <ZahlFeld className="inp" min="0" value={bestForm.menge} onChange={(e) => setBestForm({ ...bestForm, menge: e.target.value })} /></label>
                <label className="lbl">{tt("Lieferant")}
                  <input className="inp" value={bestForm.lieferant || ""} onChange={(e) => setBestForm({ ...bestForm, lieferant: e.target.value })} /></label>
                <label className="lbl">{tt("Betrag (€)")}
                  <ZahlFeld className="inp" geld min="0" value={bestForm.betrag} onChange={(e) => setBestForm({ ...bestForm, betrag: e.target.value })} /></label>
                <label className="lbl">{tt("Datum")}
                  <DatumFeld className="inp" value={bestForm.datum || ""} onChange={(e) => setBestForm({ ...bestForm, datum: e.target.value })} /></label>
                <label className="lbl">{tt("Status")}
                  <JosanWahl className="inp" value={bestForm.status} onChange={(e) => setBestForm({ ...bestForm, status: e.target.value })}>
                    <option value="offen">{tt("offen")}</option>
                    <option value="bestellt">{tt("bestellt")}</option>
                  </JosanWahl></label>
              </div>
              <div className="kf-lt-akt" style={{ marginTop: 8 }}>
                {!wacheBestellung && <button className="btn-prim fp-einst-btn" onClick={bestSpeichern}>{tt("Speichern")}</button>}
                <button className="btn-ghost sm" onClick={() => { bestRufRef.current = null; setBestForm(null); }}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}
          {!bestRows.length && <VwLeer ic="🛒" text="Noch keine Bestellung." />}{papierSicht.datei && <DateiVorschau file={papierSicht.datei} name={papierSicht.datei.name} onClose={papierSicht.schliessen} />}
          {/* 05.09.2026, premium — sept colonnes, dont un montant et une date :
              en cartes nommees sous 620 px, le montant garde sa chasse fixe. */}
          <div className="table-scroll ts-karten" style={{ marginTop: 10 }}>
            <table className={"tbl" + karten(bestRows.length) + " vw-tbl"}>
              <thead><tr><th>{tt("Artikel")}</th><th className="r">{tt("Menge")}</th><th>{tt("Lieferant")}</th><th>{tt("Datum")}</th><th className="r">{tt("Betrag")}</th><th>{tt("Status")}</th><th className="no-print" /></tr></thead>
              <tbody>
                {bestRows.map((b) => {
                  const st = psaStatusInfo(b.status);
                  const name = b.artikelName || (artById.get(b.artikelId) || {}).name || "—";
                  const kette = <BestellKette b={b} name={name} darf={!wacheBestellung} onOeffnen={(p) => papierSicht.oeffnen(p.dateiId, p.name)} onDazu={papierDazu} onWeg={papierWeg} onBestellt={bestelltSetzen} />;
                  return (
                    <Fragment key={b.id}><tr data-verwaltung-key={b.id} data-such-key={"psa:" + b.id}>
                      <td className="b" data-lbl={tt("Artikel")}>🛒 {name}{schmal && kette}</td>
                      <td className="r mono" data-lbl={tt("Menge")}>{b.menge}</td>
                      <td data-lbl={tt("Lieferant")}>{b.lieferant || "—"}</td>
                      <td className="kos-datum" data-lbl={tt("Datum")}>{tag(b.datum)}</td>
                      <td className="r b tnum" data-lbl={tt("Betrag")}>{euro(b.betrag)}</td>
                      <td data-lbl={tt("Status")}><span className={"kf-chip " + st.farbe}>{tt(st.label)}</span></td>
                      <td className="no-print">
                        {b.status !== "geliefert" && !wacheBestellung && <button className="btn-ghost sm" onClick={() => bestLiefern(b)} data-anker="verwaltung.verwaltung.psa-bestellung-liefern">📦 {tt("geliefert")}</button>}
                        {b.status !== "geliefert" && !wacheBestellung && <button aria-label={tt("Bearbeiten")} className="linkbtn" onClick={() => setBestForm({ ...b, betrag: b.betrag })}>✎</button>}
                        {/* 04.09.2026, ronde 7 — « geliefert » n'était plus qu'un
                            texte : le seul recours contre une case cochée par
                            erreur était d'EFFACER la commande (fournisseur,
                            montant, date compris). Ce bouton défait EXACTEMENT
                            les deux gestes de la livraison — le stock et la
                            Kostenposition — et laisse la commande vivante. */}
                        {b.status === "geliefert" && (
                          <RueckwegKnopf darf={darfRueckweg} testId={"psa-lieferung-zurueck-" + b.id} anker="verwaltung-psa-livraison" datenId={b.id}
                            label="↩ Lieferung zurücknehmen"
                            titel="Lieferung zurücknehmen — Grund ist Pflicht"
                            text={[name, b.menge ? "×" + b.menge : "", euro(b.betrag)].filter(Boolean).join(" · ")}
                            details="Der Bestand geht um die gelieferte Menge zurück und die Kostenposition verlässt die Statistik. Die Bestellung bleibt bestehen und steht wieder auf „bestellt“."
                            okLabel="Zurücknehmen"
                            erfolg="Lieferung zurückgenommen — im Verlauf dokumentiert"
                            toast={toast}
                            onGrund={(g) => vw.psaLieferungStornieren({ id: b.id, grund: g, akteur, drole: rolle })} />
                        )}{" "}
                        {!wacheBestellung && <button aria-label={tt("Löschen")} className="linkbtn" onClick={() => bestLoeschen(b.id)} data-anker="verwaltung.verwaltung.psa-bestellung-loeschen">🗑</button>}
                      </td>
                    </tr>{!schmal && <tr className="bkette-r"><td colSpan={7}>{kette}</td></tr>}</Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* 04.09.2026, ronde ABC — LES DEUX CORBEILLES DU VOLET PSA. */}
          {!!(vw.psaArtikelPapierkorb || []).length && (
            <details className="vw-korb" style={{ marginTop: 12 }}>
              <summary>🗑 {tt("Papierkorb — entfernte PSA-Artikel")} ({(vw.psaArtikelPapierkorb || []).length})</summary>
              <div className="kf-liste" style={{ marginTop: 8 }}>
                {(vw.psaArtikelPapierkorb || []).map((a) => (
                  <div key={a.id} className="kf-item">
                    <div className="kf-item-h"><b className="kf-item-t">🦺 {a.name}</b>
                      <span className="kf-chip grau">{tt("Bestand")} {a.bestand ?? 0}</span>
                      <span className="grow" />
                      <RueckwegKnopf darf={darfRueckweg} testId={"psa-artikel-zurueck-" + a.id} anker="verwaltung-psa-artikel" datenId={a.id}
                        label="↩ Wiederherstellen"
                        titel="PSA-Artikel wiederherstellen — Grund ist Pflicht"
                        text={[a.name, a.groesse].filter(Boolean).join(" · ")}
                        details="Der Artikel kehrt mit seiner Kennung und seinem Bestand zurück; die Bestellungen, die ihn nennen, finden ihn wieder."
                        okLabel="Wiederherstellen"
                        erfolg="PSA-Artikel wiederhergestellt — im Verlauf dokumentiert"
                        toast={toast}
                        onGrund={(g) => vw.psaArtikelWiederherstellen({ id: a.id, grund: g, akteur, drole: rolle })} />
                    </div>
                    <div className="hint">{tag(a.deletedAt)}{a.geloeschtVon ? ` · ${a.geloeschtVon}` : ""}
                      {a.geloeschtGrund ? ` · „${a.geloeschtGrund}“` : ""}</div>
                  </div>))}
              </div>
            </details>)}
          {!!(vw.psaBestellungenPapierkorb || []).length && (
            <details className="vw-korb" style={{ marginTop: 12 }}>
              <summary>🗑 {tt("Papierkorb — entfernte Bestellungen")} ({(vw.psaBestellungenPapierkorb || []).length})</summary>
              <div className="kf-liste" style={{ marginTop: 8 }}>
                {(vw.psaBestellungenPapierkorb || []).map((b) => (
                  <div key={b.id} className="kf-item">
                    <div className="kf-item-h"><b className="kf-item-t">🛒 {b.artikelName || "—"}</b>
                      <span className="kf-chip grau">{b.menge ? "×" + b.menge : ""} {euro(+b.betrag || 0)}</span>
                      <span className="grow" />
                      <RueckwegKnopf darf={darfRueckweg} testId={"psa-bestellung-zurueck-" + b.id} anker="verwaltung-psa-bestellung-loeschen-retour" datenId={b.id}
                        label="↩ Wiederherstellen"
                        titel="Bestellung wiederherstellen — Grund ist Pflicht"
                        text={[b.artikelName, b.lieferant, euro(+b.betrag || 0)].filter(Boolean).join(" · ")}
                        details="Die Bestellung kehrt mit Lieferant, Betrag und Datum zurück. War sie geliefert, kommen Bestand und Kostenposition genauso zurück — auf einem abgeschlossenen Monat verweigert die Tür."
                        okLabel="Wiederherstellen"
                        erfolg="Bestellung wiederhergestellt — im Verlauf dokumentiert"
                        toast={toast}
                        onGrund={(g) => vw.psaBestellungWiederherstellen({ id: b.id, grund: g, akteur, drole: rolle })} />
                    </div>
                    <div className="hint">{tag(b.deletedAt)}{b.geloeschtVon ? ` · ${b.geloeschtVon}` : ""}
                      {b.geloeschtGrund ? ` · „${b.geloeschtGrund}“` : ""}</div>
                  </div>))}
              </div>
            </details>)}
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  Écran — routage par la prop `view`
// ============================================================
/** 01.10.2026 · S2 — la fenetre des vacations nommees sur une carte de radar.
 *  Cinq tiennent sur la largeur d un telephone ; au-dela on COMPTE, on ne cache
 *  pas (meme regle que la fenetre des bloques de l assistant). */
const VORSCHAU_SCHICHT_FENSTER = 5;

export default function VerwaltungBereich({ view, mitarbeiter, toast, akteur, baustellen = [], einstellungen = null, drole = "",
  // n°471 (Wortlaut 260) : `unterzeichner` est le NOM ENTIER de qui signe —
  // le profil Dispo, sinon l'adresse du compte, jamais un libellé de rôle.
  // L'hôte le bâtit avec `unterzeichnerName`, comme pour PhaseCTor. Absent,
  // le contrôle d'un document reste non signé et l'écran le dit : il ne se
  // replie pas sur `akteur`, qui est un rôle.
  unterzeichner = "",
  // ------------------------------------------------------------
  //  01.10.2026 · S2 (Wortlaut 274) — LES DEUX SOURCES QUE CET ECRAN N A PAS.
  //
  //  Il porte DEJA les pieces (`useVerwaltung` : `maDokumente`,
  //  `dokumentTypen`) et le reglage (`einstellungen`), et il calcule DEJA ses
  //  deux radars lui-meme (`nichtPlanbar`, `laeuftAbListe`). Ce qu il n a pas,
  //  c est le PLAN (`state:weeks`) et les TITRES (`state:qualis`), qui vivent
  //  dans l hote. Il les recoit donc, et il appelle la MEME lecture pure que le
  //  cockpit de la GF : une fonction, deux appelants, jamais deux verites.
  //
  //  `weeks` absent = la section n apparait pas, parce que sans plan aucune
  //  vacation ne peut etre nommee et qu une section vide promettrait un calcul
  //  qui n a pas eu lieu (S38). `qualis` absent = la Vorschau le DIT.
  //  `onVorschauAktion(aktion, dossier)` = le geste d ouverture d ecran, qui
  //  appartient a l hote (`goto`) : sans lui, aucun bouton ne s affiche, pour
  //  la meme raison.
  // ------------------------------------------------------------
  weeks = null, qualis = null, onVorschauAktion = null, goto = null,
  // 07.10.2026 · clause 407, lot N3 : la loupe et l'adresse ouvrent la
  // Personalakte d'UN homme (`{ id, t }`) ; `t` relance le même homme.
  personZiel = null }) {
  const vw = useVerwaltung({ buero: true });
  const ma = mitarbeiter || []; useAbgelehnt("app:stammdaten", !ma.length);   // MA-1 24.12 : leer, weil abgelehnt ≠ « Keine Mitarbeiter »
  // 04.09.2026, ronde 7 — LE RÔLE, SANS TOUCHER À App.jsx. Ce composant reçoit
  // `akteur` (un LIBELLÉ : « Verwaltung »), jamais le profil. Le profil de la
  // session est pourtant déjà connu de la maison : `setVerlaufAkteur` l'y pose
  // au login et à chaque changement de profil, et c'est LUI que `logEreignis`
  // signe. On le lit donc à la source plutôt que d'attendre une prop qu'un
  // autre chantier doit poser (App.jsx n'est pas de cette main) ; la prop
  // `drole` reste acceptée et prioritaire, pour le jour où elle arrivera et
  // pour les bancs de rendu.
  const rolle = clean(drole) || clean((verlaufAkteur() || {}).rolle) || "";
  const darfRueckweg = rechtOderStandard("sonder.verwaltung_rueckweg", rolle, VERWALTUNG_RUECKWEG_ROLLEN);   // K3-FIX-BEISEITE 29.10 : dasselbe Recht wie die Tür (verwaltung/repository.js:281)
  // 04.09.2026 — le Mitarbeiter ouvert de l'onglet « Bestätigungen ».
  const [akteMaId, setAkteMaId] = useState(""); const [suchPerson, setSuchPerson] = useState(null);   /* SUCHE-MODULE L1 : la personne dont un résultat ouvre le tiroir */
  // N3 : la cible vient de la coque (loupe, adresse, Retour). Un id vide
  // referme le tiroir ; un id inconnu ne choisit personne à la place. Ajusté
  // PENDANT le rendu, au changement de `t` (et non dans un effet, qui
  // rendrait l'écran deux fois).
  const [zielT, setZielT] = useState(null);
  if (personZiel && personZiel.t !== zielT) {
    setZielT(personZiel.t);
    const id = clean(personZiel.id);
    setAkteMaId(id && ma.some((m) => m && clean(m.id) === id) ? id : "");
  }
  // La Personalakte ouverte entre dans l'adresse (`/bestaetigungen/person-<id>`).
  useEffect(() => { ortMelden("person", view === "bestaetigungen" && akteMaId ? akteMaId : null); }, [view, akteMaId]);
  useEffect(() => () => ortMelden("person", null), []);
  const automatik = useAutomatikDarf();   // 03.09.2026 — LE DÉCLENCHEUR D'ÉCHÉANCE AU CHARGEMENT DE LA VERWALTUNG (23.12 : pas avant que les réglages soient lus).
  // Il ne dépend plus de l'ouverture de l'onglet « Dokumente & Scheine » :
  // les six écrans de la Verwaltung le déclenchent, et la porte du magasin
  // n'émet qu'UNE fois par cloche et par jour (marque `dokumentAblaufGemeldet`)
  // — pas une par rendu. OFFEN : le vrai déclencheur est au boot (App.jsx).
  useEffect(() => {
    if (!automatik || vw.laedt || vw.leseOhneDaten || !vw.dokumentAblaufMelden || !ablaufEingabeNeu(vw.maDokumente, vw.dokumentTypen, ma)) return; // 26.10.2026 perf WP1 : contenu changé seulement, pas chaque nouvelle identité de tableau
    ablaufPasseSpielen(() => vw.dokumentAblaufMelden({ mitarbeiter: ma, now: new Date() }), vw.maDokumente, vw.dokumentTypen, ma);   // R29A-1 : une passe trébuchée se rejoue (plus de `.catch` muet)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vw.laedt, vw.maDokumente, vw.dokumentTypen, automatik]);
  // 05.09.2026, premium — LE CHARGEMENT DIT LA FORME DE CE QUI ARRIVE. Un
  // contenu de forme connue (des sections, des listes) charge en SQUELETTE,
  // jamais en une phrase posée seule sur l'ivoire : l'œil sait déjà où
  // regarder quand les données arrivent. Le mot reste — il part au lecteur
  // d'écran par `aria-label`, avec la même clef qu'avant.
  if (vw.laedt) return (
    <div className="vw-skel" aria-busy="true" aria-label={tt("Wird geladen …")}>
      <div className="skel-karte">
        <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
      </div>
      <div className="skel-karte">
        <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
      </div>
    </div>
  );

  // 14.10.2026, ANC3 — LES SIX RACINES D'ÉCRAN DE LA VERWALTUNG, au DISPATCH.
  //  Chaque écran porte le nom de la vue lui-même (décision ④, forme K16), comme
  //  `BilanzSchirm.jsx:39`. Elles se posent ici et non dans chaque onglet pour
  //  une raison mesurée : quatre des six onglets ont pour racine un
  //  `<section className="sec">`, la balise la plus banale du fichier (35
  //  occurrences) — une pose là-bas serait illisible et se déplacerait au
  //  premier remaniement ; et `bestaetigungen` rend `BestaetigungenTab`, un
  //  fichier d'un AUTRE paquet, où je n'écris pas. Le `switch` est le seul
  //  endroit qui sait quel écran est à l'écran. `display:contents`
  //  (la classe `.jt-tor` de la maison, `styles.js:20207`, comme
  //  `App.jsx:6174` le fait déjà) : aucune boîte produite, aucun pixel
  //  déplacé, et aucun style en ligne — la maison nomme ses graphies en CSS.
  const suchKopf = <PersonalSuche vw={medizinSicht(vw, rolle)} mitarbeiter={ma} view={view} rolle={rolle} beimZiel={(z) => { const pid = z && z.extra && z.extra.personId; if (pid) { setSuchPerson({ id: pid, t: Date.now() }); setAkteMaId(pid); } }} />;const schirm = vw.leseOhneDaten === true ? <PersonalLeseFehler onErneut={vw.refresh} /> /* n°145 : personal:lese_reprise_1122 AN seulement (le champ n'existe pas sous AUS) */ : (() => { switch (view) {
    case "schulungen":   return <SchulungenTab vw={vw} mitarbeiter={ma} toast={toast} akteur={akteur} baustellen={baustellen} rolle={rolle} darfRueckweg={darfRueckweg} goto={goto} />;
    case "urlaubverw":   return <div className="jt-tor rf-personal-root rf-personal-urlaub" data-anker="urlaubverw"><UrlaubTab vw={vw} mitarbeiter={ma} toast={toast} akteur={akteur} rolle={rolle} darfRueckweg={darfRueckweg} weeks={weeks} /></div>;
    case "kosten":       return <><VerwaltungKostenZwilling vw={vw} weeks={weeks} drole={rolle} goto={goto} /><div className="jt-tor rf-personal-root rf-personal-kosten" data-anker="kosten"><KostenTab vw={vw} mitarbeiter={ma} toast={toast} baustellen={baustellen} einstellungen={einstellungen} akteur={akteur} rolle={rolle} darfRueckweg={darfRueckweg} goto={goto} /></div></>;
    case "psakleidung":  return <div className="jt-tor rf-personal-root rf-personal-psa" data-anker="psakleidung"><PsaKleidungTab vw={vw} toast={toast} akteur={akteur} rolle={rolle} darfRueckweg={darfRueckweg} /><PsaAusgabeErfassen mitarbeiter={ma} artikel={vw.psaArtikel} toast={toast} /></div>;   // M9 C41 (30.11) : la remise PSA à un Mitarbeiter (AUS : rien rendu, rien lu)
    case "medizinisch":  return liestGesundheit(rolle) ? <div className="jt-tor rf-personal-root rf-personal-med" data-anker="medizinisch"><MedizinischTab vw={vw} mitarbeiter={ma} toast={toast} akteur={akteur} />{t01SchalterAn(ARBEITSUNFALL_SCHALTER) && <Verbandbuch toast={toast} />}</div> : <div className="hint orange" role="status" data-testid="medizinisch-ohne-recht">🔒 {tt(MEDIZIN_GESPERRT_TEXT)}</div>;
    // 04.09.2026, ronde ABC (liste A n°4) — la confirmation par procuration
    // dans la Personalakte. Lecture seule : aucune porte, donc aucune garde
    // ici ; c'est le menu qui décide qui atteint la Personalakte.
    case "bestaetigungen": return <div className="jt-tor rf-personal-root rf-personal-best" data-anker="bestaetigungen"><BestaetigungenTab mitarbeiter={ma} maId={akteMaId} setMaId={setAkteMaId} weeks={weeks} /></div>;
    case "dokumente":
    default:             return <div className="jt-tor rf-personal-root rf-personal-dok" data-anker="dokumente"><DokumenteTab vw={medizinSicht(vw, rolle)} suchPerson={suchPerson} mitarbeiter={ma} toast={toast} einstellungen={einstellungen} akteur={akteur} rolle={rolle} darfRueckweg={darfRueckweg}
      unterzeichner={unterzeichner} weeks={weeks} qualis={qualis} onVorschauAktion={onVorschauAktion} /><PapierkorbAnsicht drole={rolle} toast={toast} /></div>;
  } })(); return <><ZentraleKopf anker="personal-zentrale" titel="Personal" />{suchKopf}<PersonalLage key={view} view={view} vw={medizinSicht(vw, rolle)} med={liestGesundheit(rolle)} mitarbeiter={ma} weeks={weeks} einstellungen={einstellungen} drole={rolle} Anfordern={AnfordernKnopf} toast={toast} akteur={akteur} person={setSuchPerson} /><PersonalZwilling view={view} vw={vw} mitarbeiter={ma} weeks={weeks} einstellungen={einstellungen} med={liestGesundheit(rolle)} akte={setAkteMaId} person={setSuchPerson} />{schirm}</>;
}
