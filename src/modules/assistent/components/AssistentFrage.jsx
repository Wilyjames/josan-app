// ============================================================
//  S8 · 01.10.2026 — LE CHAMP DE QUESTION DU JOSAN-ASSISTENT.
//  S10 · 01.10.2026 — LA RÉPONSE CONFORTABLE, ÉCRITE ET VOCALE
//  (Wortlaut 319, 320, 324 et 325 ; concept version 4, sections 2 à 4).
//
//  CE QU'IL FAIT : il prend la question (tapée ou dictée), la passe au
//  Faktenraum (`lib/assistent/faktenraum.js`), rend la réponse en phrases
//  (`lib/assistent/formulierung.js`), la RANGE pour l'œil et la compose pour
//  l'oreille (`lib/assistent/lesart.js`), et offre les gestes. Un geste ne
//  part qu'au clic, et par la porte que l'hôte lui donne
//  (`lib/assistent/geste.js`) : ce composant n'écrit rien lui-même.
//
//  L'ANATOMIE D'UNE RÉPONSE, toujours la même : la phrase de tête en grand,
//  les faits en blocs titrés (les personnes en cartes), les réserves à part
//  (« Hinweise »), les sources en petit sous leur bloc, puis les précisions
//  à cliquer et les gestes.
//
//  DEUX TAILLES, UN COMPOSANT. `gross` : l'écran « Josan-Assistent », avec
//  l'en-tête (le métier de l'assistant, la salutation), le fil de la
//  conversation, les favoris et l'historique. Sans `gross` : le champ posé
//  dans un écran hôte (Wochenplan, onglet Heute), une réponse à la fois.
//
//  CE QU'IL NE FAIT PAS : il ne calcule rien au rendu. Les sources (`welt`)
//  peuvent arriver sous forme de FONCTION ; elle n'est appelée qu'au moment
//  où la question part. La mémoire (historique, favoris) et l'accord de la
//  voix vivent sur l'appareil (`gedaechtnis.js`, `stimme.js`), jamais envoyés.
// ============================================================
import { fest, gebrochen } from "../fest1225.js"; import { zielWuenschen } from "../../../lib/navigation/zielWunsch1226.js"; import { ganzerAmtSatz } from "../voll1224/auftragAmt1225.js";   // K7 25.12 : ein ganzer neuer Auftrag erbt nicht die Person von davor
import { nummerKlar } from "../voll1224/selbstKorrektur.js";   // Z1 26.12 : « Kombi 3, nee 4 » meint Kombi 4, vor allen Lesern
import { useEffect, useInsertionEffect, useRef, useState } from "react"; import { zieleStilEinsetzen } from "../../smart/zieleStil.js";   /* 12.11 : cibles ≥ 44 px en tactile (smart.ziele_44, AUS : rien) */ import { usePasstPlatzhalter } from "../../../lib/feldPassung.js"; import { useWissenQuellen } from "../wissen/useWissenQuellen.js"; import { wissenAn } from "../../../lib/assistent/wissen/vertrag.js";   // JOSAN VOLL (Z1, 13.12.2026)
import { gelerntFragt, gelerntAntwort, GELERNT_WARTET } from "../../gedaechtnisEins1224/wily.js"; import { GelerntHost } from "../../gedaechtnisEins1224/GelerntHost.jsx"; import { useWilyLernt } from "../lernt1224/useWilyLernt.js"; import { lerntSatz, lerntFaden, trainierenAn } from "../lernt1224/speicher.js"; import LerntFrage from "../lernt1224/LerntFrage.jsx"; import Falsch from "../lernt1224/Falsch1225.jsx"; import { mitGesagt, schirmMerken, schirmHolen } from "../lernt1224/lernWorte1225.js";   // ZWILLING-SMART-4 24.12 : « Das habe ich gelernt » sous les réponses (clé zwilling:ein_gedaechtnis_1224)
import { bueroBefehl, katalogBefehl, bueroLesen, mitBueroTueren, planFrage, quellenEinmal } from "../handelnBuero.js"; import { ressourcenWort } from "../voll1224/ressourcenWort1225.js"; import { fehltKnoepfe, istAngabe, istWert, neueBitteMa, wertAufKarte } from "../fehltKnopf1225.js"; import { relaisStellen, josanRelaisAn, josanRelaisStellen } from "../../smart/relaisRepository.js"; import { mitKontoTueren, dauerBefehl, dauerFrage, wacheBefehl, dauerKonto, laufNehmen, laufMelden, mussEinmal, kontoHandelnAn, istEntwurfZeile, gegenAuftrag, willZurueck, laufIdNeu, NICHTS_ZURUECK } from "../handelnKonto.js"; import { empfaengerBefehl, satzDeutsch, empfaengerLesen, mitEmpfaengerTueren } from "../handelnEmpfaenger.js"; import { KONTO_EREIGNIS } from "../../smart/auftragRepository.js"; import { verwaisteLaeufeSchliessen } from "../../../lib/assistent/auftragLauf.js";   /* JOSAN HANDELN (josan:zwilling_eins_1223 ; AUS : l écran d hier) */ import KiSchalter from "../../smart/components/KiSchalter.jsx";   // SMART CH4 (12.11) ; KiSchalter : SMART bouton « Assistent KI » (train 37, même ligne : ce fichier est cité par numéro, liens ⑦) — smart.ki_knopf + sonder.josan_ki ; AUS : rien
import { tt, ttFor, activeLocale } from "../../../i18n.js"; import { anzeigeTag } from "../../../lib/dates.js";   // AUD-D19-G1-008 (04.11.2026)
import { lauf, merk } from "../../../lib/assistent/lauf1226.js"; import { frageStellen, frageSchluessel, FRAGEN, ansichtFuerFrage, woerterDerWelt } from "../../../lib/assistent/faktenraum.js"; import { schriftlich } from "../../../lib/assistent/gesprochen.js"; import { nurFrage as reineFrage } from "../../../lib/assistent/wissen/planbar1224.js"; import { alsBefehl } from "../../../lib/assistent/hoeflich1224.js"; import { katalogOrdre, katalogSchirm, schirmAuf, schirmRichtig } from "../../../lib/assistent/katalogOrdre1224.js"; import { platzhalterFrageId, beispielSatz } from "../platzhalter.js";   // BA-07 F2 (ligne existante)
// Wortlaut 456 ④ et Wortlaut 455 lot C (08.10.2026) — les ordres appelés
// depuis l'écran, leur retour en arrière, et l'onglet « Heute ».
import { lernenAn, lernenLesen, lernenMerken, lernenZuruecksetzen, beispieleOrdnen, weniger as lernenWeniger, LERNEN_SCHWELLE } from "../lernenRepository.js";   // SMART JA8 (12.11) : Josan apprend des refus (josan.lernen ; AUS : rien)
import { auftragAusSatz } from "../../../lib/assistent/auftragAusSatz.js"; import { gesteVoll, mitVollTueren, szenarioNachrechnen } from "../vollHandelnTueren.js"; import { useFragen } from "../wissen/useFragen.js"; import { mitAuftragGesten, vollBefehl, auftragVorWissen } from "../../../lib/assistent/wissen/vollHandeln.js"; /* Z1 josan:voll_handeln_1213 (AUS : chaque appel rend son entrée) */ import { kiBereitFuer, kiVerstanden, handbuchAntwort, kiNachdenken, kiOffen, nachbarnZeigen, kiZuerst, fehltAntwort, handbuchNebenBefehl, befehlEintrag, auswahlAntwort } from "../kiFluss.js"; import { oderNeu, trainiertAn, trainiertLaden, trainiertLesen, gegenprobe, regelKarteVon, andereKarte, regelKlar, regelSpricht, bleibtGanz, geputztLesen, namenlos, sagbar, liestNeu, lesarten, gleichLesen } from "../trainiert1225.js"; import { vorrangAn } from "../vorrang1226.js"; import { maVorn, maDarunter, maGanz, keinRecht } from "../voll1224/maLeser1226.js";
import { anSeinenPlatz } from "../kiFluss.js";   // 26.12 : eine späte Antwort bleibt an ihrem Platz
import { heuteLage } from "../../../lib/assistent/heute.js"; import { leichterEintrag, leichtErbt } from "../../../lib/assistent/leicht1224.js"; import { maWorteAn } from "../../../lib/maWorte1225.js"; import { briefKopf, mitWorten, lesartSatz, korrigierteFrage, zeigtRueckmeldung, relaisErgebnis } from "../fadenRegeln.js"; import { useWirt } from "../wirt1224.js";   // audit 11.11.2026
import {
  dauerauftraegeLesen, dauerauftragNeu, dauerauftragMerken, dauerauftragSetzen, dauerauftragGetan,
} from "../../../lib/assistent/dauerauftraege.js";
import AuftragKarte from "./AuftragKarte.jsx"; import WilyWeiter from "./WilyWeiter.jsx"; import WilyFuehrtWeiter from "./WilyFuehrtWeiter.jsx"; import Ankunft from "../../../components/vierApps/Ankunft.jsx"; import { weiterAuf } from "../voll1224/vierAuf1226.js"; import { weiterSatz } from "../voll1224/vierWeiter1226.js"; import { vierAppsAn } from "../../../lib/vierApps/schalter.js"; import { quittung, wartetAufWort } from "../voll1224/quittung1226.js"; import { halterFuer } from "../../wilyTeam1224/buero/gespraech.js"; import { denktAn, folgenLesen } from "../denktWeiter1225.js"; import { jaBehalten, JA_DA } from "../jaWarten1224.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   /* M13 05.12 V8 : icônes au trait au lieu de 🔊 🎤 ■ */
import { frageLesbarEinsetzen } from "../frageLesbarStil.js"; import { bueroAuftraegeAn, BUERO_ZUSATZ, kartenZusatz } from "../../../lib/assistent/auftragKatalog.js"; import { handelnAn, handelnBefehl, entwurfMerken, entwurfSchliessen, antragArtenAn, entwurfNachLauf } from "../handeln.js";   // SMART JA5 (12.11) : agir avec oui — brouillon, contrôles, « wartet auf Ja » (josan.handeln ; AUS : rien)
import HeuteReiter from "./HeuteReiter.jsx"; import { useAuftragPost } from "../auftragPost.js";
// SMART §7.3 (07.10.2026) — le relais entre profils, et le livre qui l'envoie.
import { relaisVorschlagen, relaisAlsAuftrag, istRelaisAntwort } from "../../../lib/assistent/staffelstab.js";
import { mitZustaendig, zustaendigZeile } from "../zustaendig.js";   // JA6 (12.11) : la personne responsable selon la matrice, interrupteur josan.zustaendig (AUS = comme avant)
import { auftragAusfuehren, rueckgaengigAusfuehren, gefallenerSchritt, laufOffen } from "../../../lib/assistent/auftragLauf.js"; import { vorJaNeuLesen } from "../handelnFrisch.js"; import { eilig } from "../../../data/leseSammler.js"; import { pannenUrteil } from "../../../lib/assistent/antwortFehlt.js"; import { ausstehendeSchreibungen } from "../../../lib/storage.js";
// Wortlaut 455, lot F (concept Planungsassistent §9) : « Plane Hanau am Montag … »
// ouvre le brouillon du Planungsassistent, une seule vérité, deux entrées.
import { planSatz } from "../../../lib/planung/planSatz.js";
import { satzAblegen } from "../../../lib/planung/satzPost.js";
import { mitWoher } from "../woher.js"; import { auftragWeiter, mitWeg } from "../auftragWeiter1225.js"; import { mitNaechstem } from "../voll1224/wochentagHeute1225.js"; import Herkunft from "../../smart/components/Herkunft.jsx";   // JA3 (12.11) : « Woher? » sur chaque chiffre, interrupteur josan.woher (AUS = comme avant)
import { formulieren } from "../../../lib/assistent/formulierung.js"; import { namenDavor, namenDerWelt, hausNamen } from "../namenDavor.js"; import { ohneAnrede, rufNamen } from "../../../lib/assistent/anrede1224.js"; import { gehoertRichten } from "../../../lib/assistent/gehoert1225.js"; import { pfaelzisch } from "../../../lib/assistent/pfaelzisch1225.js";
import { gesteAusfuehren } from "../../../lib/assistent/geste.js";
// SMART-JA09 (12.11.2026, josan.ma_heute, AUS = prod) — l'onglet Heute du Mitarbeiter : Josan parle le premier, quatre exemples, le vers du jour.
import { dimensionenAn, wasKommtFrage, wasKommtAntwort } from "../dimensionen.js"; import AntwortDimensionen from "./AntwortDimensionen.jsx";   // G5–G7 (12.11) : Vorschau, Erfahrung, Verbunden, interrupteur josan.dimensionen (AUS = comme avant)
import { maHeuteAn, istMaHeute, MA_BEISPIELE, MA_BRIEFING, maFrageArt, maAntwort, maVersHeute } from "../maHeute.js";
// LOT F et LOT M (02.10.2026, clause 340) — la liste des travaux et le retour
// sous une reponse. Les deux modules sont PURS : le stockage leur est passe.
import {
  auftraegeLesen, auftragSetzen, auftraegeLage, STAND,
} from "../../../lib/assistent/auftraege.js";
import {
  rueckmeldungenLesen, rueckmeldungMerken, rueckmeldungNeu, rueckmeldungKennzahl,
  urteilFuer,
} from "../../../lib/assistent/rueckmeldung.js";
import AuftraegeListe from "./AuftraegeListe.jsx";
import RueckmeldungLeiste from "./RueckmeldungLeiste.jsx"; import AntwortRuhig from "../antwortRuhig/AntwortRuhig.jsx"; import { ruhigFuer } from "../antwortRuhig/schalter.js"; import { useFeldUnten } from "../antwortRuhig/feldUnten.js";   /* 25.12 (josan:antwort_ruhig_1225, AUS : la réponse d hier) */ import JosanHoert, { ladeWort } from "./JosanHoert.jsx"; import OhrSprache from "./OhrSprache.jsx"; import { useOhr } from "../ohrSprache.js";
import { geraeteSpeicher } from "../../smart/speicher.js";   // SMART CH3 (12.11) : un seul stockage pour la coque et l'assistant
import Loesungen from "../../../components/loesen/Loesungen.jsx"; import { loestAn } from "../../../components/loesen/schalter.js"; import { dossierAn } from "../dossierGespraech1225.js";
import { neuerAuftragHaus } from "../voll1224/neuerAuftragHaus1225.js"; import { xAntwort, antwortForm } from "../voll1224/xKlassen1226.js"; import { aufGezeigte, nurGezeigt } from "../sofort1224.js"; import { mitRest, restHinweis } from "../restGesagt1225.js"; import { schirmVonSelbst } from "../../../lib/assistent/antwortZuerst1225.js"; import { tagesFrage } from "../../../lib/assistent/tagesFrage1225.js"; import { genauOeffnen } from "../genauOeffnen1224.js"; import { teileOrdre, teileOrdnen } from "../korrektur1224.js"; import { zusammenGesagt } from "../kurzAuftrag1225.js"; import { zweiBitten } from "../voll1224/zweiAuftraege1225.js"; import { zusammenBefehl, zusammenLesen } from "../zusammen1224.js"; import { gewacht } from "../voll1224/kartenWache.js"; import { fadenGewacht } from "../voll1224/antwortTraegt1225.js"; import { planFrei } from "../voll1224/planFrei.js"; import { mitTelefon } from "../telefonLink.jsx"; import { mitDatei } from "../antwortDatei1224.js"; import { offeneAntwort, vorFolge } from "../alltag1224.js"; import { anzeigeSetzen } from "../anzeige1224.js"; import { fuersOhr, gliedern, sprechtext, berufFuer, grussFuer, vorname, BLOCK_SICHTBAR } from "../../../lib/assistent/lesart.js"; import AntwortPremium from "../antwortPremium/AntwortPremium.jsx"; import { gefahrSatz, tlSatz, eigenerSatz, mitwachsen, unterwegs, ganzerKurzAuftrag, nichtsBereit, orteAnTagen, kurzGesagt, fragtZurueck, ergebnisGesagt, fertigGelesen, mundFrueh, UNFALL_AKTE, nurAufGezeigtes } from "../unterwegs.js"; import { notfallStufe } from "../notfall1225.js"; import { weltMitPlan, hatEineRechnung, zwillingFragt, warumSache, motorSagt, zwillingWaermen, zwillingAntwort, zwillingOeffnen, WARTET } from "../../planspielFassung/josan/kopf.js"; /* EIN KOPF (S7-EINS, josan:zwilling_eins_1223 ; AUS : null, rien) */ import { reiterUmbruch } from "../antwortPremium/AntwortBreit.jsx";   // D16 (Z1, 13.12.2026) : la réponse en carte à chiffres, josan:antwort_premium_1213 (AUS = Antwort tel quel)
import { verlaufLesen, verlaufMerken, verlaufLeeren, verlaufEintrag,
  favoritenLesen, favoritUmschalten, istFavorit } from "../../../lib/assistent/gedaechtnis.js";
import { dikatErlaubt, dikatErlauben,
  vorlesenVerfuegbar, vorlesen, vorlesenStoppen, vorlesenVorbereiten, wilyStimmeLaden, STIMME_GRUND, diktatGrund, diktatCode, plattformVon } from "../stimme.js";
import { diktierenWahl, dikatVerfuegbarWahl, aufGeraet, zweitLaden } from "../stimmeGeraet.js"; import { OHR_LESEN_MS, ohrBereit, ohrEntscheiden, ohrFrageOffen } from "../ohrServer.js"; import { hoertUnsicher } from "../voll1224/stimmtDas1226.js"; export { diktierenGeraet } from "../stimmeGeraet.js"; export { namenDerWelt, gehoertLesbar } from "../namenDavor.js";   /* auch für das Diktat im Tagesbericht : derselbe Motor, kein eigenes Stück */ // eslint-disable-line react-refresh/only-export-components


// Clause 458 : une phrase par raison. La voix qui se tait dit laquelle,
// et chaque phrase est une CONSTATATION, pas un reproche a la personne.
const STIMME_TEXT = Object.freeze({
  [STIMME_GRUND.NICHT_UNTERSTUETZT]: "Dieses Gerät kann nicht vorlesen.",
  [STIMME_GRUND.KEINE_STIMME]: "Für diese Sprache ist auf dem Gerät keine Stimme installiert.",
  [STIMME_GRUND.FEHLER]: "Der Browser hat das Vorlesen abgebrochen.",
  stimme_frau: "Auf diesem Gerät gibt es keine Männerstimme. Wily liest mit der Stimme des Geräts.",   // 24.12. : nie eine Frauenstimme im Stillen (josan:wily_stimme_1224)
  // 09.10.2026 : la DICTÉE se taisait aussi, `onEnde` jetait son motif.
  // 10.10.2026, clause 536 : le chemin vers le réglage du micro suit
  // l'appareil. « App → Berechtigungen » était faux pour l'APK (une TWA :
  // le micro se règle dans les réglages de site de Chrome) et pour un
  // ordinateur (à gauche de la barre d'adresse).
  diktat_verweigert: "Das Mikrofon ist für diese Seite blockiert. Freigeben: links in der Adressleiste auf das Symbol vor der Adresse klicken, Mikrofon auf Zulassen stellen und die Seite neu laden.",
  diktat_verweigert_android: "Das Mikrofon ist für josan-cockpit.de blockiert. Freigeben: Chrome öffnen, ⋮ → Einstellungen → Website-Einstellungen → Mikrofon → josan-cockpit.de → Zulassen. Hat Chrome selbst keinen Zugriff: Android-Einstellungen → Apps → Chrome → Berechtigungen → Mikrofon.",
  diktat_verweigert_ios: "Das Mikrofon ist blockiert. Freigeben: iPhone-Einstellungen → Safari → Mikrofon → Erlauben, dann die App neu öffnen.",
  diktat_kein_mikro: "Kein Mikrofon gefunden oder es wird gerade von einer anderen App benutzt.",
  diktat_netz: "Die Spracherkennung braucht eine Internetverbindung.",
  diktat_fehler: "Die Spracherkennung wurde abgebrochen.",
  diktat_nicht_verfuegbar: "Dieses Gerät kann keine Sprache erkennen.",
  diktat_nichts_gehoert: "Ich habe nichts gehört. Bitte auf das Mikrofon tippen und gleich danach sprechen.", diktat_unklar: "Ich habe dich nicht gut verstanden. Bitte sag es noch einmal.", kein_mann: "Wilys Stimme kommt noch auf dieses Gerät. Die Antwort steht hier.",
  diktat_dienst_fehlt: "Dieser Browser bietet hier keine Spracherkennung an. Bitte Chrome oder Edge verwenden, oder mit Windows-Taste + H in das Feld diktieren.",
  diktat_dienst_fehlt_mobil: "Dieser Browser bietet hier keine Spracherkennung an. Bitte in das Feld tippen und die Mikrofon-Taste der Tastatur benutzen.",
  diktat_sprache: "Die Spracherkennung dieses Browsers kennt die eingestellte Sprache nicht.",  diktat_speicher: "Die Erlaubnis lässt sich auf diesem Gerät nicht speichern (Speicher voll oder privates Fenster). Ohne gespeicherte Erlaubnis bleibt das Mikrofon aus.",   // TRANCHÉ 11.11 (D1)
});

/** La question que l'assistant se pose à lui-même à l'ouverture, par profil.
 *  En allemand : la reconnaissance la lit dans les six langues, et le jour
 *  relatif (« heute ») se résout à l'heure de l'appareil. */
const BRIEFING_FRAGE = Object.freeze({ tageslage: "Wer arbeitet heute?", was_fehlt: "Was fehlt für meine Schicht?" });

/** Le stockage de l'appareil, ou `null` (banc, navigation privée). SMART CH3
 *  (12.11) : le même que la coque (`smart/speicher.js`) — interrupteur
 *  `smart.auftragsbuch_server` AUS = le localStorage, comme avant ; EIN =
 *  l'Auftragsbuch voyage avec le compte. */

const zeitText = (iso) => {   // revue 11.11 : l heure se lit en de-DE (activeLocale), pas dans la langue du profil
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  try { return d.toLocaleTimeString(activeLocale(), { hour: "2-digit", minute: "2-digit" }); } catch { return ""; }
};

/** Un bloc de faits : son titre et son compteur, ses cartes, ses noms en
 *  pastilles, ses phrases, et ses sources en petit dessous. */
/** « Fuhrpark: 1 Fahrzeug … » : le mot avant les deux-points en gris (teil-ruhe1224.js) ; le texte reste le même. */ const satzTeile = (t) => { const m = /^([^:.!?„“]{2,30}:) (.+)$/s.exec(String(t == null ? "" : t)); return m ? <><span className="ja-satz-w">{m[1]}</span> {mitTelefon(m[2])}</> : mitTelefon(t); };
/** La liste des remplaçants : une ligne par personne, son nom d'abord, le reste en petit (CSS-BUERO, 24.12.). Le texte est celui de la carte, mot pour mot. */
function personenZeilen(text) {
  const l = String(text).split("\n"); if (!l.some((t) => /^\d+\. /.test(t))) return text;
  return l.map((t, i) => { const m = /^(\d+\. [^:]+)(?:: (.*))?$/u.exec(t); return m ? <span key={i} className="ja-ers"><b>{m[1]}</b>{m[2] ? <span className="ja-ers-k">{m[2]}</span> : null}</span> : <span key={i} className="ja-ers-k">{t}</span>; });
}
const BLATT = Object.freeze({ whiteSpace: "pre-line" });   // ein Schreiben ist ein Blatt, keine Liste
function Block({ b, onTun = null, allein = false }) {
  const [offen, setOffen] = useState(false);
  const karten = offen ? b.karten : b.karten.slice(0, BLOCK_SICHTBAR);
  const liste = offen ? b.liste : b.liste.slice(0, BLOCK_SICHTBAR * 2);
  const rest = (b.karten.length - karten.length) + (b.liste.length - liste.length);
  return (
    <section className="ja-block" data-anker="assistent.block" data-block={b.id}>
      {b.titel && !(allein && b.id === "fakten") ? <h4 className="ja-block-t">
        <span>{tt(b.titel)}</span>
        {b.zahl ? <span className="ja-zahl">{b.zahl}</span> : null}
      </h4> : null}
      {karten.length ? (
        <ul className="ja-karten">
          {karten.map((k, i) => (
            <li key={i} className="ja-karte" data-anker="assistent.satz">
              <span className="ja-karte-kopf">
                <b className="ja-name">{k.name}</b>
                {k.pastille ? <span className="ja-pille">{k.pastille}</span> : null}
              </span>
              {k.zeile ? <span className="ja-karte-z">{b.id === "zwilling_ersatz" ? personenZeilen(k.zeile) : k.zeile}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {liste.length ? (
        <ul className="ja-namen" data-anker="assistent.satz">
          {liste.map((n, i) => <li key={i} className="ja-nam">{n}</li>)}
        </ul>
      ) : null}
      {b.saetze.map((s, i) => (s.tun && onTun ? <p key={i} className="ja-satz ja-satz-tun"><span data-anker="assistent.satz">{satzTeile(s.text)}</span><button type="button" className="ja-tun" data-anker="assistent.zeile-tun" onClick={() => onTun(s.tun)}>{tt(s.tun.text)}</button></p> : b.id === "schreiben" ? <p key={i} className="ja-satz" data-anker="assistent.schreiben" style={BLATT}>{s.text}</p> : <p key={i} className="ja-satz" data-anker="assistent.satz">{satzTeile(s.text)}</p>))}
      {rest > 0 || offen ? (
        <button type="button" className="ja-mehr" data-anker="assistent.mehr" onClick={() => setOffen(!offen)}>
          {offen ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (+${rest})`}
        </button>
      ) : null}
      {b.quellen.length ? (
        <p className="ja-quelle" data-anker="assistent.quelle">{tt("Quelle")}: {b.quellen.join(" · ")}</p>
      ) : null}
    </section>
  );
}

/** Le nom de chaque case, pour la ligne « Verstanden ». */
const FELD_WORT = Object.freeze({
  verb: "Gemeint", objekt: "Thema", zeit: "Zeit", ort: "Baustelle",
  kunde: "Kunde", person: "Person", funktion: "Funktion", bedingung: "Einschränkung", fahrzeug: "Fahrzeug", artikel: "Material", haus: "Unterkunft", auftrag: "Auftrag", kostenart: "Kostenart",
});

/**
 *  LA LIGNE « VERSTANDEN » — ce que Josan a compris, et comment le corriger.
 *
 *  07.10.2026, concept V2 §3 (SMART lot C). Une réponse fausse vient presque
 *  toujours d'une lecture fausse, et cette lecture était invisible : on voyait
 *  la réponse, jamais la compréhension. Chaque case comprise devient une
 *  pastille qui porte le MORCEAU DE PHRASE qui l'a donnée ; un clic l'ouvre,
 *  on corrige le morceau, et la question repart avec la correction à sa place.
 *  Rien n'est réécrit dans le dos de la personne : la question corrigée est
 *  posée comme si elle l'avait tapée.
 */
function VerstandenLeiste({ eintrag, onKorrektur }) {
  const [offen, setOffen] = useState(null);
  const [wert, setWert] = useState("");
  const liste = (eintrag && eintrag.e && Array.isArray(eintrag.e.verstanden)) ? eintrag.e.verstanden.filter((x) => !(eintrag.e.antwort && eintrag.e.antwort.art === "wissen" && ["verb", "objekt", "bedingung"].includes(x.feld))) : [];   // JOSAN VOLL (Z1, 13.12.2026) : une réponse de domaine ne montre pas « Gemeint: wo » ni « Thema: ln » (le domaine ne les lit pas) ; la date, la personne, le lieu restent
  if (!liste.length) return null;

  const korrigieren = (fall) => {
    const neu = String(wert || "").trim();
    const alt = String(fall.text || "");
    setOffen(null);
    if (!neu || neu === alt || typeof onKorrektur !== "function") return;
    //  Audit 11.11.2026 : la correction se pose sur la phrase que le moteur a
    //  LUE (celle de l'IA quand elle a reformulé), et « İ » ne décale plus rien.
    onKorrektur(korrigierteFrage(lesartSatz(eintrag), alt, neu));
  };

  return (
    <div className="ja-verstanden" data-anker="assistent.verstanden">
      <span className="ja-quelle">{tt("Verstanden")}</span>
      <div className="ja-chips">
        {liste.map((x, i) => (
          <span key={`${x.feld}-${i}`} className="ja-vst">
            {offen === i ? (
              <span className="ja-vst-edit">
                <input className="ja-vst-feld" value={wert} autoFocus
                  aria-label={tt(FELD_WORT[x.feld] || x.feld)}
                  onChange={(ev) => setWert(ev.target.value)}
                  onKeyDown={(ev) => {
                    if (ev.key === "Enter") korrigieren(x);
                    if (ev.key === "Escape") setOffen(null);
                  }} />
                <button type="button" className="ja-chip" data-anker="assistent.verstanden-ok"
                  onClick={() => korrigieren(x)}>{tt("Übernehmen")}</button>
              </span>
            ) : (
              <button type="button" className="ja-chip ja-vst-chip"
                data-anker={`assistent.verstanden-${x.feld}`}
                title={tt("Falsch verstanden? Hier ändern.")}
                onClick={() => { setOffen(i); setWert(String(x.anzeige || x.text || "")); }}>
                <span className="ja-vst-wort">{tt(FELD_WORT[x.feld] || x.feld)}</span>
                {": "}{x.feld === "zeit" ? anzeigeTag(String(x.text || "")) : String(x.anzeige || (["person", "ort", "haus", "kunde"].includes(x.feld) && typeof x.wert === "string" && x.wert) || x.text || "")}
              </button>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/** SMART-JA09 — le vers du jour dans l'onglet Heute du Mitarbeiter : petit, discret, jamais dans le chemin. */
function MaVers({ jetzt }) {
  const v = maVersHeute(jetzt || new Date());
  return (
    <p className="ja-quelle" data-anker="assistent.vers">
      <span>„{v.text}“</span> <span>{v.stelle}</span>
      {v.feierabend ? <span data-anker="assistent.feierabend"> · {v.feierabend}</span> : null}
    </p>
  );
}

/** Une réponse entière, à l'anatomie du concept. */
function Antwort({ eintrag, laeuft, spricht, kannLesen, onLesen, onVorschlag, onGeste, onKorrektur,
  relais = null, onRelais = null, gehZu = null }) {
  const { f } = eintrag;
  const g = gliedern(f), rest = kontoHandelnAn() ? restHinweis(f, eintrag.text) : null;
  const gesten = (f.gesten || []).filter((x) => !(f.loesen && loestAn() && x.art === "auftrag"));   // le registre a déjà ce rappel : pas un deuxième bouton pour le même geste
  const anker = f.art === "refus" ? "assistent.refus" : f.art === "praezisierung" ? "assistent.praezisierung" : "assistent.antwort";
  return (
    <article className={"ja-antwort ja-art-" + f.art + (f.vorschlaege && f.vorschlaege.length && g.bloecke.some((b) => b.id === "loesung") ? " ja-hat-loesung" : "")} data-anker={anker}>
      <header className="ja-antwort-kopf">
        <span className="ja-marke" aria-hidden="true">{tt("W")}</span>
        <span className="ja-wer">Wily</span>
        <span className="ja-zeit">{zeitText(eintrag.zeit)}</span>
        {kannLesen ? (
          <button type="button" className={"ja-ic" + (spricht ? " ja-ic-an" : "")} data-anker="assistent.vorlesen"
            aria-pressed={spricht} title={tt(spricht ? "Vorlesen stoppen" : "Antwort vorlesen")}
            aria-label={tt(spricht ? "Vorlesen stoppen" : "Antwort vorlesen")} onClick={onLesen}>
            <span aria-hidden="true"><LinienIcon name={spricht ? "stopp" : "lautsprecher"} size={18} /></span>
          </button>
        ) : null}
      </header>
      <VerstandenLeiste eintrag={eintrag} onKorrektur={onKorrektur} />
      {g.kopf ? (
        <p className="ja-kopf" data-anker={g.kopf.grenze ? "assistent.grenze" : "assistent.satz"}>{g.kopf.text}</p>
      ) : null}
      {g.kopf && !g.bloecke.length && g.kopf.quelleText && f.art === "antwort" && !f.nachfrage ? (
        <p className="ja-quelle" data-anker="assistent.quelle">{tt("Quelle")}: {g.kopf.quelleText}</p>
      ) : null}
      {g.bloecke.length ? <div className="ja-bloecke">{g.bloecke.map((b) => <Block key={b.id} b={b} allein={g.bloecke.length === 1} onTun={(t) => (t.ziel ? typeof gehZu === "function" && gehZu(zielWuenschen(t.ziel)) : onVorschlag(eintrag, { text: t.text, frage: t.frage, ...(t.sofort ? { sofort: true } : {}) }))} />)}</div> : null}
      {f.herkunft ? (
        <div className="ja-quelle ja-woher" data-anker="assistent.woher">
          <Herkunft herkunft={f.herkunft} titel="Woher kommt diese Antwort?" />
          {f.herkunft.ansicht && typeof gehZu === "function" ? (
            <button type="button" className="ja-chip" data-anker="assistent.woher-quelle"
              onClick={() => gehZu(zielWuenschen(f.herkunft.ziel || { view: f.herkunft.ansicht }))}>{tt("Zur Quelle")}</button>
          ) : null}
        </div>
      ) : null}
      {g.hinweise.length || rest ? (
        <aside className="ja-hinweise" data-anker="assistent.hinweise">
          <h4 className="ja-hinweise-t">{tt("Zu beachten")}</h4>
          {g.hinweise.map((s, i) => <p key={i} className="ja-hinweis" data-anker="assistent.grenze">{s.text}</p>)}
          {rest ? <p className="ja-hinweis" data-anker="assistent.grenze">{rest}</p> : null}
        </aside>
      ) : null}
      {g.rueckfrage ? (
        <div className="ja-rueck" data-anker="assistent.rueckfrage">
          <p className="ja-rueck-t">{g.rueckfrage.text}</p>
          {f.vorschlaege && f.vorschlaege.length ? (
            <div className="ja-chips">
              {f.vorschlaege.map((v, i) => (
                <button key={i} type="button" className="ja-chip" data-anker="assistent.vorschlag"
                  onClick={() => onVorschlag(eintrag, v)}>{v.text}</button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {!g.rueckfrage && f.loesen && loestAn() ? <div className="ja-rueck" data-anker="assistent.loesen"><Loesungen ursache={f.loesen.ursache} dinge={f.loesen.dinge} zuerst={(f.loesen.haupt && f.loesen.haupt.id) || undefined} druecken={eintrag.loesenJa || undefined} /></div> : !g.rueckfrage && f.vorschlaege && f.vorschlaege.length ? (
        <div className="ja-rueck" data-anker="assistent.verfeinern">
          {f.nachfrage || f.ohneWort ? null : <p className="ja-quelle">{tt(f.vorschlagTitel || "Verfeinern")}</p>}
          <div className="ja-chips">
            {f.vorschlaege.map((v, i) => (
              <button key={i} type="button" className={f.nachfrage ? "ja-btn ja-btn-stark" : "ja-chip"} data-anker="assistent.vorschlag"
                onClick={() => onVorschlag(eintrag, v)}>{v.text}</button>
            ))}
          </div>
        </div>
      ) : null}
      {/* SMART §7.3 — LE RELAIS. Un refus de droit nomme qui peut, et offre de
          lui passer la question. Sans porteur, aucun bouton : on dit que
          personne ne peut, au lieu d'envoyer dans le vide. */}
      {relais ? (
        <div className="ja-relais" data-anker="assistent.relais">
          <p className="ja-relais-t">{tt(relais.text)}</p>
          {relais.zustaendig ? (
            <p className={"ja-quelle" + (relais.zustaendig.niemand ? " ja-luecke" : "")}
              data-anker={relais.zustaendig.niemand ? "assistent.niemand-zustaendig" : "assistent.zustaendig-person"}>
              {zustaendigZeile(relais.zustaendig, tt)}
            </p>
          ) : null}
          {relais.an.length ? (
            <>
              <p className="ja-quelle" data-anker="assistent.relais-an">
                {tt("Zuständig")}: {relais.anLabel.join(", ")}
              </p>
              {typeof onRelais === "function" ? (
                <button type="button" className="ja-btn" data-anker="assistent.relais-ja"
                  disabled={laeuft || !!eintrag.relaisGesendet} title={eintrag.relaisGesendet ? tt("Die Anfrage ist schon gesendet.") : ""} onClick={() => onRelais(eintrag, relais)}>
                  {tt("Ja, fragen")}
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
      {gesten.length ? (
        <div className="ja-gesten" data-anker="assistent.gesten">
          {gesten.map((x, i) => x.art === "link" ? <a key={`${x.id}-${i}`} className="ja-btn" data-anker={"assistent.geste-" + x.id} href={x.href} {...(/^https:/.test(x.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{x.text}</a> : (
            <button key={`${x.id}-${i}`} type="button" className="ja-btn"
              data-anker={"assistent.geste-" + x.id}
              disabled={laeuft || !!x.refus}
              title={x.refus ? tt(x.refus.text) : (x.titelDossier || "")}
              onClick={() => onGeste(eintrag, x)}>
              {x.text}{x.titelDossier ? ` · ${x.titelDossier}` : ""}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export default function AssistentFrage({
  kontext = null, welt = null, sprache = "de", tueren = null, ki = null,   // 27.10.2026 : `ki` = kiUmschreiben (modules/assistent/ki.js), posé par l'hôte ; sans lui, l'assistant reste local
  // Les questions que CET hôte propose en exemple : la Disposition n'a pas
  // à lire celle de la Mappe, et l'inverse.
  beispiele = null, startText = "",
  // L'écran entier (« Josan-Assistent ») : en-tête, fil, favoris, historique.
  gross = false,
  // SMART §7.3 — les notifications de l'hôte. Josan n'en lit AUCUNE de
  // lui-même : il affiche celles que l'hôte lui donne, et seulement les
  // réponses d'un relais qu'il reconnaît par leur type et leur référence.
  meldungen = null,
  // Wortlaut 455 lot C — le monde de la file (celui de la coque) et les
  // reports du Kompass, pour l'onglet « Heute ». Absents : « nicht gemessen ».
  fileWelt = null, aufschuebe = null,
  // JA6 (12.11) — la matrice des responsabilités telle que l'hôte l'a lue
  // (`zustaendigkeitLesen` la met en forme). Absente : « niemand zuständig ».
  zustaendigkeit = null,
  // Pour le banc : un stockage et une heure injectés.
  speicher = undefined, jetzt = undefined,
  // SMART-JA09 — le plan que l'hôte du Mitarbeiter tient déjà (`data.weeks`), lu seulement sous `josan.ma_heute`.
  maWochen = null,
  // G6 (12.11) — banc seulement : la liste brute des leçons ; absente, la requête de la Lage.
  lehren = undefined, ohneKopf = false, ohneReiter = false, ohneBriefing = false, startFrage = null, onAntwort = null, reiter: reiterWirt = null, onReiter = null, ohneKi: ohneKiKnopf = false, ganzerFaden = false, mitReitern = false /* 26.12 : die Reiter der großen Fassung (Heute, Verlauf, Favoriten, der Stern), im Kleid des Wirts ; « Frag Wily » im Team des Büros */, klassen = null, diktatAus = null, fadenHalter: halterWirt = null,   // `fadenHalter` { faden(), setze(tu), hoere(f) → ab } : das Gespräch gehört dem Wirt und bleibt beim Schirmwechsel stehen (MAQUETTE, 24.12.) ; `ganzerFaden` : ohne `gross` bleibt jede Frage und Antwort des Besuchs stehen (« Frag Wily » in Team › Chats) ; `klassen` { faden, eingabe } : Klassen des Wirts // S5 24.12 (Bildschirm « Wily », MAQUETTE) : der Rahmen gehört dem Wirt ; `startFrage` { text, t } geht von selbst weg, `onAntwort` sagt ihm jede Antwort
}) {
  useInsertionEffect(() => { zieleStilEinsetzen(); }, []); useInsertionEffect(() => { frageLesbarEinsetzen(); });   // 12.11 : posée une fois, avant la mise en page (smart.ziele_44)
  const sp = speicher === undefined ? geraeteSpeicher() : speicher; const ohrWahl = useOhr(sprache, kontext, sp), ohr = ohrWahl.ohr;   // josan:stimme_sprachen_1224 : dans quelle langue le Mitarbeiter parle
  const zeigen = (x) => leichterEintrag(x, !(kontext && kontext.drole)), viel = gross || ganzerFaden, voll = gross || mitReitern, klasse = (k) => (klassen && klassen[k] ? ` ${klassen[k]}` : ""), maModus = maHeuteAn() && istMaHeute({ gross, kontext }), ruhig = ruhigFuer(kontext, maModus);   // SMART-JA09 : AUS → false, l'écran d'hier
  const fadenHalter = halterWirt || (gross && vierAppsAn() && kontext && kontext.kontoId ? halterFuer(kontext.kontoId) : null);   // MA-3 26.12 (zwilling:vier_apps_1226) : wer nach Smart oder in die Stadt geht und zurückkommt, findet das Gespräch wieder ; dasselbe wie « Frag Wily » in Team
  const [text, setText] = useState(startText);
  // Les sources de l'hôte, lues AU MOMENT où la question part. Une heure
  // injectée (`jetzt`, pour le banc) y entre : « heute » et « morgen » se
  // résolvent alors à cette heure-là, et non à celle de la machine.
  const wissenQ = useWissenQuellen(kontext); const fragen = useFragen(kontext); const weltJetzt = () => merk("welt", [fragen, weltBasis], () => fragen.welt(weltBasis())); const weltBasis = () => {   // JOSAN VOLL (Z1, 13.12.2026, josan:wissen_voll_1213) : AUS → {} sans appel, le monde d'hier
    const w0 = typeof welt === "function" ? welt() : welt; const w = jetzt && w0 && !w0.jetzt ? { ...w0, jetzt } : w0; if (!wissenAn()) return w; const file = typeof fileWelt === "function" ? fileWelt() : fileWelt;
    return { ...(w || {}), file: file || (w && w.file) || null, ...(maWochen && !(w && w.maWochen) ? { maWochen } : {}), wissen: { ...((w && w.wissen) || {}), ...wissenQ } };   // JOSAN VOLL : + le monde de la file et ce que l'hôte a lu pour Josan
  }; useEffect(() => { trainiertLaden(); }, []); const kiWissen = useRef(null); useEffect(() => { if (ki && kiBereitFuer(ki)) import("../../../lib/ki/beispiele1224.js").then((m) => { kiWissen.current = m; }, () => {}); }, [ki]); const textStets = useRef(""); useEffect(() => { textStets.current = text; }); const weltStets = useRef(weltBasis); useEffect(() => { weltStets.current = weltBasis; });   /* le monde du dernier rendu : une réponse qui attend une lecture la voit arriver (EIN KOPF) */
  // 01.10.2026 · Wortlaut 324 et 331 (concept version 4, section 5 ①) — IL PARLE
  // LE PREMIER. À l'ouverture de son écran, l'assistant a déjà lu ce qui
  // concerne la personne : la journée pour qui lit le plan, sa Schicht pour le
  // Mitarbeiter. Une seule fois (l'état de départ), par la MÊME porte qu'une
  // question, donc avec le même droit ; rien si le profil n'a aucune question.
  // Le briefing n'entre pas dans l'historique : ce n'est pas une question de
  // la personne.
  const worte = useRef(new Map()), [oderLeser, setOderLeser] = useState(() => new Map()), rohSatz = useRef(""), satzDa = useRef(new Map()), setFaden = (f) => (fadenHalter ? fadenHalter.setze : setFadenRoh)((alt) => mitGesagt(leichtErbt(sprache === "de" && kontoHandelnAn() ? fadenGewacht(mitWorten(typeof f === "function" ? f(alt) : f, alt, worte.current), wachWelt) : mitWorten(typeof f === "function" ? f(alt) : f, alt, worte.current), alt), alt, satzDa.current.get("s"))), wachWelt = () => { let w = null; try { w = weltStets.current(); } catch { w = null; } return { welt: w, kontext, jetzt: jetzt || new Date(), leute: w && w.ma && Array.isArray(w.ma.stamm) ? w.ma.stamm : null }; }; const [faden, setFadenRoh] = useState(() => {
    const steht = fadenHalter ? fadenHalter.faden() : null; if (steht && steht.length) return steht;
    if (ohneBriefing || (!gross && !maModus)) return [];
    const darf = (id) => FRAGEN[id] && !FRAGEN[id].darf(kontext);
    const q = maModus ? (darf("was_fehlt") ? MA_BRIEFING : null)
      : darf("tageslage") ? BRIEFING_FRAGE.tageslage : darf("was_fehlt") ? BRIEFING_FRAGE.was_fehlt : null;
    if (!q) return [];
    const w1 = weltJetzt(), w0 = fragen.an() ? { ...w1, ohneFragen: true } : w1; const e = frageStellen(q, kontext, w0);   // S1-FRAGEN : le mot d'ouverture reste celui d'hier. JA3 (12.11) : le même monde pour la réponse et sa provenance
    const zeit0 = (jetzt || new Date()).toISOString();
    return [{ id: "a0", text: q, e, f: mitWoher(e, formulieren(e, sprache), { welt: w0, kontext, zeit: zeit0 }), zeit: zeit0, briefing: true }, ...schirmHolen(kontext, trainierenAn())];
  });
  useEffect(() => (fadenHalter ? fadenHalter.hoere(setFadenRoh) : undefined), [fadenHalter]);
  // S5 25.12.2026 (V8, zwilling:dossier_1225) — WILY COMMENCE : la conversation s'ouvre sur les dossiers prêts, une fois ; la Lage peut arriver un peu après l'écran. À la place du tableau du jour, qui reste à un appui : dessous, personne ne le voyait.
  const drBeginnt = viel && !maModus && kontext && kontext.drole && dossierAn() && loestAn() && !faden.some((x) => !x.briefing || x.beginnt) ? kontext.drole : null;
  useEffect(() => {
    if (!drBeginnt) return undefined; let lebt = true, uhr = 0; const los = (rest) => import("../wilyBeginnt1225.js").then((m) => m.beginnt(drBeginnt, { jetzt: jetzt || new Date() })).then((b) => { if (!lebt) return; if (b && b.warten) { if (rest.length) uhr = setTimeout(() => los(rest.slice(1)), rest[0]); return; }
      if (b && b.f) setFaden((l) => (l.some((x) => !x.briefing || x.beginnt) ? l : [{ id: "b0", text: "", e: { erkannt: true, frage: null, verstanden: [] }, f: b.f, zeit: (jetzt || new Date()).toISOString(), briefing: true, beginnt: true }, ...l.filter((x) => x.oeffnung)])); }, () => {});
    los([1500, 3000, 5000, 10000, 20000, 40000]); return () => { lebt = false; clearTimeout(uhr); };
  }, [drBeginnt]);   // eslint-disable-line react-hooks/exhaustive-deps
  // S1 25.12 (josan:wily_denkt_weiter_1225) : was die Person gleich gefragt hätte (läuft ab, neu seit gestern, von selbst gelaufen), einmal, nach der Öffnung und solange niemand etwas gefragt hat.
  const drOeffnung = viel && !maModus && kontext && kontext.drole && sprache === "de" && fragen.an() && denktAn() && !faden.some((x) => !x.briefing || x.oeffnung) ? kontext.drole : null;
  useEffect(() => {
    if (!drOeffnung) return undefined; let lebt = true; const uhr = setTimeout(() => import("../oeffnung1225.js").then((m) => m.oeffnung({ kontext, welt: weltBasis, sprache, tag: (faden.find((x) => x.id === "a0") || {}).text || null })).then((b) => { if (lebt && b) setFaden((l) => (l.some((x) => !x.briefing || x.oeffnung) ? l : [...l.filter((x) => x.beginnt), { id: "b1", text: "", e: { erkannt: true, frage: null, verstanden: [] }, f: b.f, zeit: (jetzt || new Date()).toISOString(), briefing: true, oeffnung: true }])); }, () => {}), 2500);
    return () => { lebt = false; clearTimeout(uhr); };
  }, [drOeffnung]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [ergebnis, setErgebnis] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [spricht, setSpricht] = useState(null);
  const [hoert, setHoert] = useState(false), [laedt, setLaedt] = useState(null), [ladeMb, setLadeMb] = useState(0);   // `laedt` : 0..1, solange die Sprache beim ersten Mal geladen wird (nie im Feld : dort wäre es eine Frage)
  const [zustimmung, setZustimmung] = useState(false);
  // Clause 458 : la raison nommee du silence de la voix, ou null.
  const [stimmFehler, setStimmFehler] = useState(null);
  const [stimmeLaden, setStimmeLaden] = useState(null);   // 24.12. : { mb, anteil } — die Stimme von Wily wird ANGEBOTEN (nicht im WLAN), nie still geladen
  const gleichWeg = useRef(null), nichtGleich = () => { if (gleichWeg.current) { clearTimeout(gleichWeg.current); gleichWeg.current = null; } }; const [genauer, setGenauer] = useState(false);   // 24.12. : der zweite Hörer hört einen langen Satz nach (josan:stimme_zweit_1224)
  const [zweitFehlt, setZweitFehlt] = useState(null);   // { mb, anteil } — das genaue Hören wird ANGEBOTEN, nie still geladen
  const zweitHolen = () => { setZweitFehlt((x) => (x ? { ...x, anteil: 0, fehler: false } : x)); zweitLaden({ onFortschritt: (a) => setZweitFehlt((x) => (x ? { ...x, anteil: Number(a) || 0 } : x)) }).then((ok) => setZweitFehlt(ok ? null : (x) => (x ? { mb: x.mb, anteil: null, fehler: true } : x))); };
  const stimmeHolen = () => { setStimmeLaden((x) => (x ? { ...x, anteil: 0 } : x)); wilyStimmeLaden({ onFortschritt: (a) => setStimmeLaden((x) => (x ? { ...x, anteil: Number(a) || 0 } : x)) }).then((ok) => setStimmeLaden(ok ? null : (x) => (x ? { mb: x.mb, anteil: null, fehler: true } : x))); };
  // Clause 536 : le code brut du navigateur, à côté de la phrase.
  const [stimmCode, setStimmCode] = useState(null);
  const [reiterEigen, setReiterEigen] = useState("gespraech"), reiter = reiterWirt == null ? reiterEigen : reiterWirt, setReiter = (id) => { setReiterEigen(id); if (typeof onReiter === "function") onReiter(id); };   // ein Reiter des Wirts, den es hier nicht gibt (« start ») : nur das Feld
  const [verlauf, setVerlauf] = useState(() => (voll ? verlaufLesen(sp) : null));
  const [favoriten, setFavoriten] = useState(() => favoritenLesen(sp));
  // LOT F et M — LUS UNE FOIS, AU MONTAGE, ET PARESSEUSEMENT. Un `setState`
  // dans un effet relirait le stockage a chaque rendu et ferait clignoter la
  // liste ; `null` veut dire « non lu », et les deux panneaux ecrivent alors
  // « nicht gemessen » au lieu de « rien ».
  const [auftraege, setAuftraege] = useState(() => (voll ? auftraegeLesen(sp) : null));
  const [rueckmeldungen, setRueckmeldungen] = useState(() => rueckmeldungenLesen(sp));
  // SMART JA8 (12.11) : ce que le COMPTE a appris des refus (josan.lernen). AUS : `undefined`, rien ne bouge.
  const lernProfil = kontext && kontext.drole ? kontext.drole : (kontext && kontext.person && kontext.person.maId ? "mitarbeiter" : null);
  const [lernStand, setLernStand] = useState(undefined);
  useEffect(() => {
    if (!lernProfil || !lernenAn()) return undefined;
    let lebt = true;
    lernenLesen(lernProfil).then((r) => { if (lebt && r !== undefined) setLernStand(r); }, () => {});
    return () => { lebt = false; };
  }, [lernProfil]);
  // Wortlaut 455 lot C — les ordres permanents de l'appareil (`null` = non lus).
  const [dauer, setDauer] = useState(() => (voll ? dauerauftraegeLesen(sp) : null));
  const diktat = useRef(null);
  const ende = useRef(null); useFeldUnten(ende, ruhig && gross, faden.length);
  const jetztDa = useRef({ ergebnis: null, reiter: null }); useEffect(() => { jetztDa.current = { ergebnis, reiter }; });   // was der Mensch gerade sieht, für eine späte Antwort
  const zaehler = useRef(fadenHalter ? Math.max(0, ...(fadenHalter.faden() || []).map((x) => Number(/^a(\d+)$/.exec(x.id)?.[1]) || 0)) : 0); const jaRef = useRef(false); const sprichDann = useRef(null);
  // JOSAN HANDELN 3 : le livre des ordres change aussi quand un AUTRE appareil écrit ; les ordres qu une app fermée a laissés « offen » se soldent.
  useEffect(() => {
    if (!voll || !kontoHandelnAn()) return undefined;
    const neu = () => { verwaisteLaeufeSchliessen(sp); setAuftraege(auftraegeLesen(sp)); };
    window.addEventListener(KONTO_EREIGNIS, neu); const t = setTimeout(neu, 0);
    return () => { window.removeEventListener(KONTO_EREIGNIS, neu); clearTimeout(t); };
  }, [voll, sp]);

  // La voix s'arrête avec l'écran : un assistant qui parle encore après
  // qu'on a quitté sa page est un défaut, pas un confort.
  useEffect(() => () => { vorlesenStoppen(); clearTimeout(gleichWeg.current); if (diktat.current) (diktat.current.verwerfen || diktat.current.stop)(); }, []);   // audit 11.11 : en quittant l'écran, ce qui a été entendu ne se pose plus comme question
  useEffect(() => {
    if (viel && faden.length && fragen.an()) { fragen.zeigen(); return ende.current ? mitwachsen(ende.current) : undefined; } /* un seul saut, après le dessin : deux sauts bloquaient l'écran (S1-FRAGEN) */ else if (viel && faden.length && ende.current && typeof ende.current.scrollIntoView === "function") {
      ende.current.scrollIntoView({ block: "nearest", behavior: "instant" });
    } return undefined;
  }, [faden.length, viel, fragen]); const letzter = !viel && faden.length ? faden[faden.length - 1] : null, neuerBefehl = letzter && (letzter.befehl || (letzter.f && letzter.f.kurz)) ? letzter.id : null; /* MA-1 : une réponse courte aussi */ useEffect(() => { if (neuerBefehl && fragen.an()) fragen.zeigen(); }, [neuerBefehl, fragen]);   // MA-3 24.12 : am Telefon des Mitarbeiters stand nur « Ja, ausführen » da, der Auftrag selbst lag über dem Schirm

  const lernt = useWilyLernt({ faden, woerter: () => woerterDerWelt(weltBasis()), regelt: ["chefin", "master"].includes(kontext && kontext.drole) });   // A5 24.12 (josan:wily_lernt_1224) : was nicht verstanden wurde, zählt ; ein zweiter Versuch, der klappt, wird zum Vorschlag
  const zuletztF = () => { const x = faden[faden.length - 1]; return (x && x.f) || null; }; const kannLesen = vorlesenVerfuegbar() === true;
  const kannDiktieren = dikatVerfuegbarWahl() === true;

  const offeneKarte = useRef(null);   // die letzte Karte, der noch etwas fehlt
  /** Die Worte der Person : nie der Satz, den die App daraus gemacht hat (antwortZuerst1225.js). */
  const gesagtHier = (q, zeigt = null) => zeigt || worte.current.get(q) || q;
  const nurFrageHier = (x) => reineFrage(x, (kontext && kontext.drole) || null) && !planFrage(x, kontext) && !dauerFrage(x);
  /** App des Mitarbeiters : was löst ein Satz aus ? Die Karte (ihr Titel) oder die Frage (ihre Nummer) ; so vergleicht die Gegenprobe zwei Sätze. */
  const gibtAntwort = (s, w0) => { const y = frageStellen(s, kontext, w0); return !!y.erkannt && !kiOffen(y) && !y.refus && !namenlos(y) && !auftragVorWissen(y, s); };   // Wily hat eine Antwort : dann ist der Satz für ihn kein Auftrag, auch wenn man ihn so weitergeben könnte
  const maZeichen = (w0, istOrdre, id = false) => (s0) => { let s = s0; const o = { welt: w0, kontext, jetzt: jetzt || new Date(), ...(istOrdre ? { ordre: istOrdre } : {}) }, wieDort = { karte: (x) => ((bueroBefehl(x, o) || {}).buero || {}).id || null, kennt: (x) => { const y = frageStellen(x, kontext, w0); return !!y.erkannt && !y.refus && !y.praezisierung && ((y.frageStand && y.frageStand.id) || true); } }; for (let i = 0; i < 3; i++) { const u = unterwegs(s, { ...o, ...wieDort, faden: [] }, i > 0); if (u && !u.satz && u.f) return "unterwegs"; if (!u || !u.satz) break; s = u.satz; } const b = bueroBefehl(s, o); if (b) return `g:${(id && b.buero && b.buero.id) || b.titel || (b.buero && b.buero.id)}`; if (id && istOrdre && istOrdre(s) && !gibtAntwort(s, w0)) return "auftrag"; const y = frageStellen(s, kontext, w0); return kiOffen(y) ? "offen" : (y.frageStand && y.frageStand.id) || y.frage || "offen"; };
  const leserTuer = (w0, istOrdre) => (s) => { if (/^⇢g:/u.test(s)) return istOrdre(s) ? "ja" : null; if (/^⇢va:/u.test(s)) return vierAppsAn() && weiterSatz(s, { faden, welt: w0, drole: (kontext && kontext.drole) || "" }) ? "ja" : null; if (/^⇢x:/u.test(s)) { const x = xAntwort(s, { welt: w0, kontext, jetzt: jetzt || new Date() }); return !x ? null : typeof x === "string" ? leserTuer(w0, istOrdre)(x) : "ja"; } const y = frageStellen(s, kontext, w0); if (y.refus && y.refus.code === "kein_recht") return "recht"; return (!kiOffen(y) && !y.refus && !namenlos(y)) || istOrdre(s) || (maModus && !!unterwegs(s, { welt: w0, kontext, faden: [], ordre: istOrdre, jetzt: jetzt || new Date() })) ? "ja" : null; };   // S1 : was der trainierte Leser vorschlägt, geht durch dieselben Türen wie ein getippter Satz
  /** Ein Satz, gelesen wie ein getippter, bis zur Karte ; nichts wird geschrieben (Knöpfe und Antworten auf eine Karte, fehltKnopf1225.js). */
  const karteLesen = (w0) => { const o = { welt: w0, kontext, tueren, jetzt: jetzt || new Date(), lesen: quellenEinmal() }; return { o, lies: async (s) => { const b = (/^erinnere\s+mich\b/iu.test(s) && kontoHandelnAn() ? wacheBefehl(s, { baustellen: woerterDerWelt(w0).baustellen, stammdaten: w0 && w0.data && w0.data.stammdaten, jetzt: o.jetzt }) : null) || bueroBefehl(s, o) || vollBefehl(empfaengerBefehl(auftragAusSatz(satzDeutsch(s, w0), { tueren, woerter: woerterDerWelt(w0), jetzt: o.jetzt.toISOString() }), satzDeutsch(s, w0), o), { welt: w0 }); return !b ? null : b.buero ? bueroLesen(b, o) : b.gruppe ? empfaengerLesen(b, o) : (await handelnBefehl(b, { tueren })) || b; } }; };
  /** Z1 25.12 (COORD) : bricht etwas auf dem Weg, bleibt Wily nicht stumm. Er liest den Satz noch als Frage ; geht auch das nicht, sagt er es. Der Bruch steht im Fehlerjournal (fest1225.js). */
  const stellen = (frage, o = {}) => { if (ohneBriefing && reiterWirt != null && reiter !== "gespraech" && faden.length && !o.entwurfId && !o.dauerId && !o.tiefe && nurAufGezeigtes(frage == null ? text : frage)) { setText(""); setReiter("gespraech"); return undefined; } /* 26.12 : « ja » auf der Übersicht in Team führte eine vorbereitete Sache aus, die niemand sah */ try { return lauf(() => stellenGanz(frage, o)); /* Z2 26.12 : ein Satz, ein Lauf (lauf1226.js) */ } catch (fehler) { gebrochen("stellen", fehler); const q = String((o && o.zeigt) || (frage == null ? text : frage)).trim(); if (!q) return undefined;
    let e = { erkannt: true, frage: null, verstanden: [] }, f = null; try { const y = frageStellen(q, kontext, weltJetzt()); if (y && y.erkannt && !y.refus) { const g = formulieren(y, sprache); if (g) { e = y; f = g; } } } catch (z) { gebrochen("frageStellen", z); }
    zaehler.current += 1; const x = { id: `a${zaehler.current}`, text: q, e, f: f || { sprache: "de", art: "antwort", kurz: true, saetze: [{ text: "Das konnte ich gerade nicht lesen. Es ist nichts passiert.", kopf: true }, { text: "Sag es bitte noch einmal mit anderen Worten." }], gesten: [] }, zeit: (jetzt || new Date()).toISOString() };
    setErgebnis(null); setFaden((l) => (viel ? [...l, x] : [x])); setText(""); setReiter("gespraech"); return undefined; } };
  const stellenGanz = (frage, { dauerId = null, ohneKi = false, kiSatz = null, ersetzt = null, befehlStatt = null, vorbereitung = null, entwurfId = null, wortlaut = false, taste = false, gesprochen = false, tiefe = 0, paket = null, statt = null, bleib = false, zeigt = null, sofort = false, auchFolge = false, gleich = null, bekannt = false, gesagt = null, vomLeser = false, frei = false, geputzt = false, keineAngabe = false, ruf = null } = {}) => { vorlesenVorbereiten(sprache); if (gesprochen) sprichDann.current = { vor: zaehler.current }; else if (!ersetzt && !tiefe) sprichDann.current = null;   // Z1 josan:voll_handeln_1213 : `befehlStatt` = le befehl d'un geste de Josan voll, posé tel quel (attend « Ja »)
    const qR = nummerKlar(ohneAnrede(String(frage == null ? text : frage).trim(), rufNamen(weltJetzt()))), roh = ersetzt || befehlStatt || kiSatz ? null : tiefe || (wortlaut && !taste) ? rohSatz.current : (rohSatz.current = pfaelzisch(qR, hausNamen(weltJetzt()))), q0 = ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || wortlaut ? qR : gehoertRichten(qR, { draussen: !(kontext && kontext.drole) || kontext.drole === "teamleiter", bezug: faden.some((x) => x && x.e && x.e.parameter && x.e.parameter.person), namen: hausNamen(weltJetzt()) }), nam = notfallStufe(q0) || ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || (tiefe && zeigt) ? null : namenDavor(q0, { welt: weltJetzt(), kontext, gleich }), q = (nam && nam.q) || q0;   // josan:namen_1224 : le nom exact de la maison, avant tous les lecteurs (AUS : la phrase telle quelle)
    const qB = befehlStatt || wortlaut ? null : alsBefehl(q), qs = qB || q; if (!q) return; if (!tiefe && !ersetzt && !befehlStatt && !kiSatz && !wortlaut) { satzDa.current.set("s", zeigt || q); schirmMerken(null); } if (!tiefe && !zeigt && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut && !notfallStufe(q)) { const vA = !paket && !dauerId && vierAppsAn() ? ((o) => weiterSatz(qR, o) || weiterSatz(q, o))({ faden, welt: weltJetzt(), drole: (kontext && kontext.drole) || "" }) : null; if (vA) return weiterTun(vA, q, gesprochen); const xV = faden[faden.length - 1], qu = !paket && !dauerId && kontext && kontext.drole && !(xV && wartetAufWort(xV)) ? quittung(qR) : null; if (qu) return weiterTun({ f: qu }, q, gesprochen); const wL = woerterDerWelt(weltBasis()), fL = lerntFaden(q, wL); if (fL) { zaehler.current += 1; const xL = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: fL, zeit: (jetzt || new Date()).toISOString() }; setErgebnis(null); setFaden((l) => (viel ? [...l, xL] : [xL])); setText(""); setReiter("gespraech"); merken(q, fL, xL.zeit); return; } const lt = lerntSatz(q, wL); if (lt) return stellen(lt, { dauerId, ohneKi, gesprochen, tiefe: 1, zeigt: q }); } if (!ersetzt && diktat.current && diktat.current.verwerfen) diktat.current.verwerfen();   // audit 11.11 : une question partie à la main ne repart pas une 2e fois par la dictée encore ouverte
    const fadenP = !paket ? setFaden : (tun) => setFaden((alt) => { const l = alt.filter((x) => x.paket === paket); return (typeof tun === "function" ? tun(l) : tun).map((x) => (x.paket ? x : { ...x, paket })); });   // S5 25.12 : die zweite Bitte löscht die erste Karte nicht
    const w0 = weltJetzt(); const istOrdre = (s) => !!((kontext && kontext.drole && katalogOrdre(s)) || bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }) || (kontext && kontext.drole && !reineFrage(s) && empfaengerBefehl(auftragAusSatz(satzDeutsch(s, w0), { erkannt: false, tueren, woerter: woerterDerWelt(w0), jetzt: (jetzt || new Date()).toISOString() }), satzDeutsch(s, w0), { welt: w0, jetzt: jetzt || new Date() })));
    istOrdre.karte = (s, frage) => !!(kontext && kontext.drole && !frage(s) && empfaengerBefehl(auftragAusSatz(satzDeutsch(s, w0), { erkannt: false, zusatz: kartenZusatz(antragArtenAn()), tueren, woerter: woerterDerWelt(w0), jetzt: (jetzt || new Date()).toISOString() }), satzDeutsch(s, w0), { welt: w0, jetzt: jetzt || new Date() }));   // die Karte, die gleich auf dem Schirm steht (« richtigstellen: Alba war krank ») : auch sie wird nie ersetzt
    // MA-1 25.12 : die Karte, die der trainierte Leser nennt (« ⇢g:<Karte> gesagter Satz »), öffnet sich so, wie er sie nennt ; keine Regel der Unterhaltung liest den Satz noch einmal
    if (/^⇢g:/u.test(q) && !befehlStatt) { const bR = bueroBefehl(q, { welt: w0, kontext, jetzt: jetzt || new Date() }), satzR = q.replace(/^⇢\S+\s+/u, ""); return stellen(satzR, { dauerId, ohneKi: true, kiSatz, ersetzt, gesprochen, tiefe, paket, statt, zeigt: zeigt && sagbar(zeigt), sofort, gesagt, vomLeser: true, frei, ...(bR ? { befehlStatt: bR, ruf: q } : {}) }); }
    if (/^⇢va:/u.test(q) && !befehlStatt) { const gesagtV = (kiSatz && kiSatz.frage) || (zeigt && sagbar(zeigt)) || q.replace(/^⇢\S+\s+/u, ""), vA = vierAppsAn() ? weiterSatz(q, { faden: faden.filter((x) => x.id !== ersetzt), welt: w0, drole: (kontext && kontext.drole) || "" }) : null; if (!vA) return stellen(gesagtV, { dauerId, ohneKi: true, ersetzt, gesprochen, tiefe: tiefe + 1, paket, vomLeser: true, frei }); if (ersetzt) setFaden((l) => l.filter((x) => x.id !== ersetzt)); return weiterTun(vA, gesagtV, gesprochen); }
    if (/^⇢x:/u.test(q) && !befehlStatt) { const x = xAntwort(q, { welt: w0, kontext, jetzt: jetzt || new Date() }), gesagtX = (kiSatz && kiSatz.frage) || zeigt || q.replace(/^⇢\S+\s+/u, ""); if (!x) return stellen(gesagtX, { dauerId, ohneKi: true, ersetzt, gesprochen, tiefe: tiefe + 1, paket, vomLeser: true, frei }); if (typeof x === "string") return stellen(x, { dauerId, ohneKi: true, kiSatz, ersetzt, gesprochen, tiefe, paket, statt, zeigt: gesagtX, vomLeser: true, frei }); const zeitX = (jetzt || new Date()).toISOString(), fX = antwortForm(x); if (ersetzt) fadenSetzen(ersetzt, { denkt: false, text: gesagtX, e: { erkannt: true, frage: null, verstanden: [] }, f: fX, zeit: zeitX }); else { zaehler.current += 1; const y = { id: `a${zaehler.current}`, text: gesagtX, e: { erkannt: true, frage: null, verstanden: [] }, f: fX, zeit: zeitX }; setErgebnis(null); fadenP((l) => (viel || paket ? [...l, y] : [y])); setText(""); setReiter("gespraech"); vorlesenStoppen(); setSpricht(null); } if (dauerId) dauerGetan(dauerId); merken(gesagtX, fX, zeitX); return; }   // A4 26.12 : Angebot schreiben, Diagramm der Stunden, Gerät abmelden (voll1224/xKlassen1226.js)
    const ge = tiefe || zeigt || paket || ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || wortlaut || dauerId || statt || bekannt || keineAngabe || !faden.length || sprache !== "de" || !kontoHandelnAn() || notfallStufe(q) ? null : fest("gespraech", () => fragen.gespraech(q, { faden, welt: w0, kontext, jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), ordre: istOrdre, folgt: (s) => !!folge(s, w0), karte: (s) => { const b = bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }); return (b && b.buero && !b.buero.fremd && b.buero.id) || null; }, antworte: (s) => { let y = frageStellen(s, kontext, w0); if (!y.erkannt || y.praezisierung) { const u = unterwegs(s, { welt: w0, kontext, faden: [], ordre: istOrdre, jetzt: jetzt || new Date() }); y = u && u.satz ? frageStellen(u.satz, kontext, w0) : {}; } const a = !y.refus && y.antwort; return a && a.gemessen !== false && !a.rueckfrage ? { kopf: a.kopf, zeilen: (a.zeilen || []).map((r) => r && r.text) } : null; }, kennt: (s) => { const y = frageStellen(s, kontext, w0); if (y.erkannt && !y.praezisierung) return (y.frageStand && y.frageStand.id) || true; const u = unterwegs(s, { welt: w0, kontext, faden: [], ordre: istOrdre, jetzt: jetzt || new Date() }); return !!(u && (u.satz || u.f)); } }))(); const gm = ge && ge.satz && !maModus && (ge.roh || !istOrdre(ge.satz)) && !/^Mach das rückgängig$/u.test(ge.satz) ? mundFrueh([ge.satz, ge.satz], { welt: w0, kontext, faden: [], jetzt: jetzt || new Date() }) : null, gs = gm && gm.satz ? gm.satz : ge && ge.satz; if (ge && (ge.satz || ge.nein || ge.f) && unterwegsTun(gm && gm.f && !ge.statt ? { f: gm.f } : ge.satz ? { ...ge, satz: gs, klar: true, zeigt: q, gesagt: gs } : ge, q, dauerId, gesprochen, tiefe)) return;   // S1 26.12 : « gib ihn Silas », « nein, 150 », « wer genau? » : zuerst das Gespräch (gespraech1226.js)
    const xL = faden.at(-1), neu = (offenId) => !tiefe && !ersetzt && !befehlStatt && !kiSatz && !bekannt && !!xL && liestNeu(q, { drole: (kontext && kontext.drole) || null, woerter: woerterDerWelt(w0), offen: offenId }), neueSache = neu((xL && xL.befehl && xL.befehl.buero && xL.befehl.buero.id) || null), fuerSich = neueSache || (q.split(/\s+/u).length >= 5 && neu(null));   // der Leser erkennt eine neue Bitte : sie füllt nicht die offene Karte und sagt auch nicht « nein » zu ihr
    const neuHaus = (s, b) => neuerAuftragHaus(s, { welt: w0, kontext, jetzt: jetzt || new Date(), ordre: istOrdre, offen: b }), istNeu = (s, b) => istOrdre(s) || neuHaus(s, b) || !!gefahrSatz(s, { welt: w0, kontext, jetzt: jetzt || new Date() }) || !!mundFrueh([s], { welt: w0, kontext, jetzt: jetzt || new Date() }) || (!!kontext && kontext.drole === "teamleiter" && s.split(/\s+/u).length > 3 && typeof tlSatz(s, { welt: w0, jetzt: jetzt || new Date() }) === "string");   // MA-3 25.12 : eine neue Bitte des Teamleiters ist nicht der Rest der Karte davor
    const offen = offeneKarte.current, xA = faden.at(-1), aufKarte = !keineAngabe && !neueSache && !tiefe && !bekannt && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut && !dauerId && !zeigt && !paket && !statt && kontoHandelnAn() && !(xA && xA.befehl && eigenerSatz(q, { welt: w0, kontext, jetzt: jetzt || new Date() }, xA.befehl)), eigen = aufKarte && ((ressourcenWort(q, { welt: w0, kontext, jetzt: jetzt || new Date() }) || {}).satz || false), angabe = aufKarte && !eigen && istAngabe(q, xA, { welt: w0, ordre: (s) => istNeu(s, xA && xA.befehl) }), wert = aufKarte && !eigen && !!offen && !!xA && xA.id === offen.id && (offen.b.blockiert || xA.stand === "offen") && istWert(q) && !neueBitteMa(q, w0) && !notfallStufe(q) && !istOrdre(qs) && !istNeu(q, offen.b) && !(kontext && kontext.drole && ganzerAmtSatz(q, { welt: w0, ordre: istOrdre }));
    if (angabe || wert) { const b = wert ? offen.b : xA.befehl, sA = wert ? offen.satz : xA.kiSatz || (xA.befehl.buero && xA.befehl.buero.satz) || xA.text; wertAufKarte(b, sA, q, { lies: wert ? offen.lies : karteLesen(w0).lies, welt: w0, angabe, kurz: wert }).catch(() => null).then((neu) => (neu ? stellenStets.current(neu, { bekannt: true, ohneKi: true, gesprochen, statt: xA.id }) : stellenStets.current(frage, { ohneKi, gesprochen, gesagt, keineAngabe: true }))); return; }   // A5 und S5 25.12 : die Antwort auf die Frage der Karte gehört auf die Karte
    const frueh = tiefe || zeigt || paket || maModus || ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || wortlaut || (notfallStufe(q) && !UNFALL_AKTE.test(q)) ? null : mundFrueh([qR, q], { welt: w0, kontext, faden, jetzt: jetzt || new Date() }); if (frueh && frueh.satz) return stellen(frueh.satz, { dauerId, gesprochen, tiefe: 1, zeigt: q }); if (frueh && frueh.f) { zaehler.current += 1; const xF = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: frueh.f, zeit: (jetzt || new Date()).toISOString() }; setErgebnis(null); setFaden((l) => (viel ? [...l, xF] : [xF])); setText(""); setReiter("gespraech"); vorlesenStoppen(); setSpricht(null); if (dauerId) dauerGetan(dauerId); merken(q, frueh.f, xF.zeit); return; }   // S2 25.12 : der ganze Satz vor dem Teilen (unterwegs.js, mundFrueh)
    if (!ersetzt && !befehlStatt) { const fo = (zeigt && !auchFolge) || kiSatz || vorbereitung || entwurfId || wortlaut || dauerId || (tiefe && !auchFolge) || warumSache(q, kontext, zuletztF()) ? null : folge(q, w0); if (fo) return folgeTun(fo, q, gesprochen); } if (nam && nam.e) { zaehler.current += 1; const xN = { id: `a${zaehler.current}`, text: q, e: nam.e, f: nam.f || formulieren(nam.e, sprache), zeit: (jetzt || new Date()).toISOString() }; setErgebnis(null); setFaden((l) => (viel ? [...l, xN] : [xN])); setText(""); setReiter("gespraech"); vorlesenStoppen(); setSpricht(null); return; } if (!befehlStatt && !vorbereitung && kontoHandelnAn() && willZurueck(qs) && (faden.some((y) => y.lauf && y.lauf.ok && y.stand === "lauf") || !bueroBefehl(qs, { welt: w0, kontext, jetzt: jetzt || new Date() }))) { zuletztZurueck(q); return; } const teile = (tiefe && !/\. Dann (?:plane|nimm|verschieb|schick|setz|ändere|versetze|ersetze|lege?|sag|trag|frag|buche|gib|lehne?) /iu.test(q)) || ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || dauerId || wortlaut || !kontoHandelnAn() || zusammenGesagt(q, { welt: w0, jetzt: jetzt || new Date(), kontext }) ? null : teileOrdre(q, istOrdre, w0); if (teile) { const zs = zusammenBefehl(teile, (s) => bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }) || vollBefehl(empfaengerBefehl(auftragAusSatz(satzDeutsch(s, w0), { erkannt: false, tueren, woerter: woerterDerWelt(w0), jetzt: (jetzt || new Date()).toISOString() }), satzDeutsch(s, w0), { welt: w0, jetzt: jetzt || new Date() }), { welt: w0 }), { satz: q, welt: w0 }); if (zeigt) worte.current.set(q, zeigt); if (zs) return stellen(q, { befehlStatt: zs, gesprochen, tiefe: 1, statt }); const p = laufIdNeu(), g = teileOrdnen(teile); g.l.forEach((s) => (rohSatz.current = s) && stellen(s, { gesprochen, tiefe: 1, paket: p, bleib: g.bleib })); return; } const zweiFrei = tiefe || /^(?:Leg die Reparatur|Sperr )/u.test((kontext && kontext.drole && kontoHandelnAn() && (ressourcenWort(q, { welt: w0, kontext: { ...kontext, drole: "fuhrpark" }, jetzt: jetzt || new Date() }) || {}).satz) || "") || zeigt || ersetzt || befehlStatt || kiSatz || vorbereitung || entwurfId || dauerId || wortlaut || !kontoHandelnAn() ? null : zweiBitten(q, { welt: w0, jetzt: jetzt || new Date(), kontext, ordre: istOrdre, kennt: (s) => { const y = frageStellen(s, kontext, w0); return !!y.erkannt && !y.refus && !y.praezisierung; } }); if (zweiFrei && !(maModus && vorrangAn() && !notfallStufe(q) && maGanz(lesarten(q, { jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), lies: leserTuer(w0, istOrdre) }))) && !bleibtGanz(q, zweiFrei.map((s) => s.satz), { drole: kontext && kontext.drole, woerter: woerterDerWelt(w0) })) { const p = laufIdNeu(); zweiFrei.forEach((s) => (rohSatz.current = s.satz) && stellen(s.satz, { gesprochen, tiefe: 1, paket: p, frei: true, ...(s.zeigt !== s.satz ? { zeigt: s.zeigt } : {}) })); return; } /* S5 25.12 (voll1224/zweiAuftraege1225.js) : zwei Bitten in einem Satz, zwei Karten nacheinander */
    if ((!ersetzt && !befehlStatt) || kiSatz) { if (!ersetzt) { if (zeigt) worte.current.set(q, sagbar(zeigt)); else if (/^⇢/u.test(q)) worte.current.set(q, sagbar(q)); else worte.current.delete(q); } fragen.beginnt(q, kiSatz ? kiSatz.frage : null); }   // DIE UNTERHALTUNG (MA-2, 24.12, faden1224.js) : « und am Dienstag? », « warum? », « schick ihm das » se lisent avec la question d'avant · SMART-JA09 : « meine nächste Schicht », « was kommt », dans le plan de l'hôte
    const maArt = maModus && !ersetzt && !befehlStatt ? maFrageArt(q) : null;
    if (maArt) { if (maArt === "vorlesen") sprichDann.current = { vor: zaehler.current };   // « Lies mir meine Schicht vor » : la réponse se dit à voix haute
      zaehler.current += 1;
      const fM = maAntwort(maArt, { wochen: maWochen, person: kontext.person, jetzt: jetzt || new Date(), sprache });
      const eintragM = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: fM, zeit: (jetzt || new Date()).toISOString() };
      setErgebnis(null); setFaden((l) => (viel ? [...l, eintragM] : [eintragM])); setText(""); setReiter("gespraech"); merken(q, fM, eintragM.zeit);
      return;
    }
    // josan:motor_namen_1225 : les neuf moteurs du Zwilling par leur nom, avant les ordres et le catalogue
    const fMo = !maArt && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut ? motorSagt(q, kontext) : null;
    if (fMo) {
      zaehler.current += 1; const eintragMo = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: fMo, zeit: (jetzt || new Date()).toISOString() };
      setErgebnis(null); setFaden((l) => (viel ? [...l, eintragMo] : [eintragMo])); setText(""); setReiter("gespraech"); merken(q, fMo, eintragMo.zeit); return;
    }
    // G5 (12.11) — « Was kommt diese Woche? » pour un profil de bureau : les Fristen de SA file (Kompass), sous josan.dimensionen.
    if (!maArt && !ersetzt && !befehlStatt && kontext && kontext.drole && dimensionenAn() && wasKommtFrage(q) && !tagesFrage(q, jetzt || new Date()) && !(fragen.an() && schriftlich(q, woerterDerWelt(w0), kontext.drole).startsWith("⇢"))) {
      zaehler.current += 1;
      const fV = wasKommtAntwort({ profil: kontext.drole, welt: fileWeltJetzt() || null, aufschuebe, jetzt: jetzt || new Date(), sprache, frage: q });
      const eintragV = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: fV, zeit: (jetzt || new Date()).toISOString() };
      setErgebnis(null); setFaden((alt) => (viel ? [...alt, eintragV] : [eintragV])); setText(""); setReiter("gespraech"); merken(q, fV, eintragV.zeit);
      return;
    }
    // ZWILLING-SMART-4 24.12 (clé zwilling:ein_gedaechtnis_1224 ; éteinte : gelerntFragt rend false) — « Was hast du gelernt? » : la liste unique, le même nombre que la page.
    if (!ersetzt && !befehlStatt && !vorbereitung && lernProfil && gelerntFragt(qs)) {
      zaehler.current += 1;
      const idG = `a${zaehler.current}`, eintragG = { id: idG, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: GELERNT_WARTET, zeit: (jetzt || new Date()).toISOString() };
      setErgebnis(null); setFaden((alt) => (viel ? [...alt, eintragG] : [eintragG])); setText(""); setReiter("gespraech");
      gelerntAntwort({ profil: lernProfil, drole: lernProfil }).then((fG) => { setFaden((alt) => alt.map((x) => (x.id === idG ? { ...x, f: fG } : x))); merken(q, fG, eintragG.zeit); }, () => {});
      return;
    }
    const dauerB = kontext && kontext.drole && !befehlStatt && !vorbereitung && !kiSatz ? dauerBefehl(qs) : null, dauerKlar = !!dauerB && (!dauerB.fehlt.length || /^[^:]{3,40}:\s+\S/u.test(qs));   // MA-TELEFON 26.12 : « Jeden Freitag um 15 Uhr: Bereite die LN der Woche vor » est un ordre permanent ENTIER ; aucun lecteur n'en réécrit la moitié
    const kat = eigen || dauerKlar || befehlStatt || vorbereitung || notfallStufe(q) || !(kontext && kontext.drole) || (!tiefe && (planFrei(q, { welt: w0, jetzt: jetzt || new Date() }) || ganzerKurzAuftrag(q, { faden, woerter: woerterDerWelt(w0), drole: kontext.drole, jetzt: jetzt || new Date() }))) ? null : katalogOrdre(qs); const uw = !dauerKlar && !kat && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut && tiefe < 3 ? unterwegs(q, { welt: w0, kontext, faden: frei || fuerSich || (/[^:\s]\s*$/u.test(((faden.at(-1) || {}).f || {}).weiter || "") && neuHaus(q)) ? [] : faden, ordre: istOrdre, karte: (s) => ((bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }) || {}).buero || {}).id || null, kennt: (s) => { const y = frageStellen(s, kontext, w0); return !!y.erkannt && !y.refus && !y.praezisierung && ((y.frageStand && y.frageStand.id) || true); }, jetzt: jetzt || new Date() }, tiefe > 0 && !frei) : null; if (!dauerKlar && !kat && !ohneKi && !bekannt && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut && !dauerId && !tiefe && !zeigt && !paket && !statt && !(uw && (uw.ja || uw.nein || uw.geste || uw.relais || uw.oeffne || uw.statt || uw.sofort || uw.klar)) && kiBereitFuer(ki)) {   /* S5 24.12.2026, ordre du Chef : L'IA COMPREND D'ABORD, les règles vérifient (pruefen1224.js) ; une phrase connue, un ordre clair ou une suite de la conversation restent ici */
      const maHier = maModus && !!uw, bb = bueroBefehl(qs, { welt: w0, kontext, jetzt: jetzt || new Date() }), auftrag = !!(bb && bb.buero) || istOrdre(uw && uw.satz ? uw.satz : qs), hier = { karte: !!uw || auftrag, sicherHier: maHier || !!bb }; if (kiZuerst(kiWissen.current, q, { w0, kontext, ...hier })) { const fremd = kiWissen.current.fremdeWorte(q, kontext).length > 0, los = (id) => { const t = textStets.current, bis = zaehler.current, da = jetztDa.current; if (!viel && !paket && bis > Number(id.slice(1))) return;   // 26.12 : die späte Antwort lässt alles, was inzwischen geschah (neue Frage, « Die Anfrage ist gesendet », offener Reiter)
        stellen(q, { ohneKi: true, gesprochen, ...(paket ? { paket, frei, tiefe, zeigt } : {}) }); if (t) setText(t); setFaden((alt) => anSeinenPlatz(alt, id, bis)); if (da.ergebnis) setErgebnis(da.ergebnis); if (da.reiter) setReiter(da.reiter); }; kiNachdenken({ ki, q, w0, kontext, sprache, jetzt, gross: viel || !!paket, zaehler, setFaden: fadenP, setText, setErgebnis, setReiter, stellen, dauerId, handbuchStatt: () => null, hier: { karte: hier.karte, auftrag, fremd: fremd && !hier.karte, fremdAlle: fremd, los, lese: (s) => { const y = frageStellen(s, kontext, w0); return kiOffen(y) || y.refus ? null : `${y.frage}|${(y.parameter && y.parameter.katalog) || ""}`; } } }); return; } }
    // MA-1 25.12 (josan:wily_trainiert_1225, aus : null) — DIE GEGENPROBE : liest der trainierte Leser sicher etwas anderes als die Regeln, gilt er ; halb sicher : « Meinst du … oder … ? » mit beiden
    const teil = !!paket && frei && tiefe === 1 && !maModus; const mL = maModus && !dauerKlar && vorrangAn() && sprache === "de" && !notfallStufe(q) && !frei && !bekannt && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut && !dauerId && !tiefe && !zeigt && !paket && !statt && !vomLeser && (fuerSich || !(faden.length && (faden[faden.length - 1].f || {}).frage)) ? lesarten(q, { jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), lies: leserTuer(w0, istOrdre) }) : [], mH = mL.length ? maZeichen(w0, istOrdre, true)(q) : "";   // MA-1 26.12 (maLeser1226.js) : App des Mitarbeiters, der Leser vor dem Geratenen
    const mv = !mL.length ? null : maVorn(q, { uw, h: mH, L: mL, recht: keinRecht(frageStellen((uw && uw.satz) || q, kontext, w0)), offenLiest: () => trainiertLesen(q, { drole: null, jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), lies: leserTuer(w0, istOrdre) }) });
    const gp = mv || (!dauerKlar && trainiertAn(maModus) && sprache === "de" && !hatEineRechnung(q, kontext) && !notfallStufe(q) && (!frei || teil) && !bekannt && !ersetzt && !befehlStatt && !kiSatz && !vorbereitung && !entwurfId && !wortlaut && !dauerId && (geputzt ? !maModus && !paket : teil || (!tiefe && !zeigt && !paket)) && !statt && !vomLeser && !(uw && (uw.ja || uw.nein || uw.geste || uw.relais || uw.oeffne || uw.statt || uw.sofort || regelSpricht(uw) || uw.genau || uw.zurueck || uw.loesen)) && (fuerSich || !(faden.length && (faden[faden.length - 1].f || {}).frage)) ? gegenprobe(geputzt ? geputztLesen(q, roh) : q, { regelKarte: maModus ? null : () => regelKarteVon(kat ? null : uw ? uw.satz : nurFrageHier(qs) ? null : qs, { laeuft: (s, f) => unterwegs(s, { welt: w0, kontext, faden: [], jetzt: jetzt || new Date(), ordre: istOrdre }, f), oeffnet: (s) => bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }) }), regelSicher: regelKlar(uw), umgeschrieben: !!geputzt && geputztLesen(q, roh) !== q, drole: (kontext && kontext.drole) || null, zeichen: maModus ? maZeichen(w0, istOrdre) : null, jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), lies: leserTuer(w0, istOrdre),
      heute: () => { if (kat) return kat.id; if (uw) { if (!uw.satz) return "unterwegs"; const z = maZeichen(w0, istOrdre, true)(uw.satz); return z === "offen" ? null : z; } const b = nurFrageHier(qs) ? null : bueroBefehl(qs, { welt: w0, kontext, jetzt: jetzt || new Date() }); if (b && b.buero) return `g:${b.buero.id}`; if (!nurFrageHier(qs) && istOrdre(qs) && !gibtAntwort(q, w0)) return "auftrag"; const y = frageStellen(q, kontext, w0); return (kiOffen(y) || namenlos(y)) && istOrdre.karte(qs, nurFrageHier) ? "auftrag" : kiOffen(y) ? null : namenlos(y) ? "recht:" : y.refus && y.refus.code === "kein_recht" ? `recht:${(y.frageStand && y.frageStand.id) || y.frage || ""}` : (y.frageStand && y.frageStand.id) || y.frage || null; } }) : null) || (mL.length ? maDarunter({ h: mH, uw, L: mL, gleich: gleichLesen }) : null);
    const an = !gp && !maModus && sprache === "de" && !tiefe && !ersetzt && !befehlStatt && !kiSatz && !vomLeser && !notfallStufe(q) && uw && !uw.satz && uw.f && uw.f.weiter ? andereKarte(q, { drole: (kontext && kontext.drole) || null, jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), weiter: uw.f.weiter, oeffnet: (s) => bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }), lies: leserTuer(w0, istOrdre) }) : null;
    if ((gp && gp.oder) || an) { const l = [].concat((an || gp).oder); l.forEach((s) => worte.current.set(s, sagbar(s))); l.schwach = !!(gp && gp.schwach); setOderLeser((m) => new Map(m).set(q, l).set(zeigt || q, l)); } else if (oderLeser.has(q)) setOderLeser((m) => { const n = new Map(m); n.delete(q); return n; });
    if (gp && gp.satz && maModus) { worte.current.set(gp.satz, sagbar(gp.satz)); return stellen(gp.satz, { ohneKi: true, gesprochen, vomLeser: true, zeigt: q, gesagt: q }); }
    if (gp && (gp.satz || gp.auswahl)) { [gp.satz, ...(gp.auswahl || [])].filter(Boolean).forEach((s) => worte.current.set(s, sagbar(s))); kiNachdenken({ ki: () => gp, q: geputzt ? roh : zeigt || q, w0, kontext, sprache, jetzt, gross: viel || !!paket, zaehler, setFaden: fadenP, setText, setErgebnis, setReiter, stellen, dauerId, handbuchStatt: () => null }); return; }
    if (uw && unterwegsTun(uw, q, dauerId, gesprochen, tiefe, paket, geputzt)) return; if (kiSatz && !befehlStatt && !vorbereitung && !entwurfId && tiefe < 3 && kiUnterwegs(q, { kiSatz, ersetzt, dauerId, tiefe, w0, istOrdre })) return; const zwei = !kat && !ersetzt && !befehlStatt && !kiSatz ? zwillingFragt(hatEineRechnung(q, kontext) ? q : schriftlich(qs, woerterDerWelt(w0), kontext && kontext.drole), kontext, zuletztF()) : null; if (zwei && zwei.q) { zaehler.current += 1; const z2 = (jetzt || new Date()).toISOString(), alt2 = () => { const e2 = mitAuftragGesten(frageStellen(q, kontext, w0), { kontext, welt: w0 }); fragen.nach(e2, { id: x2.id, kontext, welt: w0, nochmal: () => stellen(q, { ersetzt: x2.id, ohneKi: true }) }); return (!e2.erkannt && handbuchAntwort(q, e2, sprache, kontext)) || mitWoher(e2, formulieren(e2, sprache), { welt: w0, kontext, zeit: z2 }); }, x2 = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: WARTET, zeit: z2 }; setErgebnis(null); setFaden((l) => (viel ? [...l, x2] : [x2])); setText(""); setReiter("gespraech"); vorlesenStoppen(); setSpricht(null); if (dauerId) dauerGetan(dauerId); const hoch = fragen.zeigen(); zwillingAntwort(zwei, kontext, { alt: alt2, plan: () => weltStets.current(), zeig: (f2, o) => { fadenSetzen(x2.id, { f: f2 }); if (!(o && o.still)) hoch(); } }).then((f2) => { fadenSetzen(x2.id, { f: f2 }); hoch(); merken(q, f2, z2); }); return; } /* EIN KOPF (S7-EINS) : la question va au jumeau ; AUS : null */ const e = befehlStatt ? { erkannt: true, frage: null, verstanden: [] } : mitAuftragGesten(frageStellen(qs, kontext, w0), { kontext, welt: w0 });   // Z1 josan:voll_handeln_1213 : les Aufträge proposés par la réponse de domaine (AUS : `e` lui-même)
    // Wortlaut 456 ④ — UNE PHRASE QUI N'EST PAS UNE QUESTION PEUT ÊTRE UN ORDRE.
    // Le Faktenraum garde la priorité ; sinon le catalogue des ordres la lit, et
    // l'ordre attend son oui dans le fil, avec son aperçu.
    const nurFrage = (x) => reineFrage(x, (kontext && kontext.drole) || null) && !planFrage(x, kontext) && !dauerFrage(x), brief = briefKopf(qs), befehlG = schirmRichtig(kat, befehlStatt || nurFrage(qs) ? befehlStatt : brief ? vollBefehl(empfaengerBefehl(auftragAusSatz(brief, { tueren, woerter: woerterDerWelt(w0), jetzt: (jetzt || new Date()).toISOString() }), qs, { welt: w0, jetzt: jetzt || new Date() }), { welt: w0 }) : (dauerB || (kontext && kontext.drole && !vorbereitung ? dauerBefehl(qs) : null)) || (kontoHandelnAn() ? wacheBefehl(qs, { baustellen: woerterDerWelt(w0).baustellen, stammdaten: w0 && w0.data && w0.data.stammdaten, jetzt: jetzt || new Date() }) : null) || bueroBefehl(qs, { welt: w0, kontext, jetzt: jetzt || new Date() }) || (kat && !kat.genau ? katalogBefehl(kat.satz, qs, { welt: w0, kontext, jetzt: jetzt || new Date() }) : null) || vollBefehl(empfaengerBefehl(auftragAusSatz(kat && kat.regel ? kat.satz : satzDeutsch(qs, w0), { erkannt: !kat && !!e.erkannt && !auftragVorWissen(e, qs), tueren, woerter: woerterDerWelt(w0), jetzt: (jetzt || new Date()).toISOString(), ...(antragArtenAn() ? { zusatz: ["antrag"] } : {}), ...(bueroAuftraegeAn() ? { zusatz: [...(antragArtenAn() ? ["antrag"] : []), BUERO_ZUSATZ] } : {}) }), satzDeutsch(qs, w0), { welt: w0, jetzt: jetzt || new Date() }), { welt: w0 }) || katalogSchirm(kat)), befehl = befehlG && !befehlStatt && !kiSatz && befehlG.auftrag && befehlG.auftrag.id === "oeffnen" && !befehlG.buero && !befehlG.gruppe && !schirmVonSelbst(gesagtHier(q, zeigt)) ? null : befehlG;   // Z1 josan:voll_handeln_1213 : l'échelle d'autonomie de la ligne du catalogue (AUS : le befehl lui-même) ; G3 : Krank et Material derrière josan.antrag_arten
    if (qB && !befehl) return stellen(q, { dauerId, ohneKi, kiSatz, ersetzt, vorbereitung, entwurfId, wortlaut: true, gesprochen, tiefe, zeigt, gesagt, paket, frei }); if (befehl) fragen.vergessen(); const auf = befehl && !vorbereitung && !entwurfId && (kat || !handbuchNebenBefehl(befehl, q, e, sprache, kontext)) ? schirmAuf(befehl, { kontext, kat, frei: !kiSatz && !dauerId && !bleib && schirmVonSelbst(gesagtHier(q, zeigt)) }) : null; if (auf) { zaehler.current += 1; const zO = (jetzt || new Date()).toISOString(), x = { id: `a${zaehler.current}`, text: kiSatz ? kiSatz.frage : q, e: { erkannt: true, frage: null, verstanden: [] }, f: auf.f, zeit: zO }; if (!ersetzt) setErgebnis(null); setFaden((l) => (ersetzt ? l.map((y) => (y.id === ersetzt ? { ...x, id: ersetzt } : y)) : viel ? [...l, x] : paket ? [...l.filter((y) => y.paket === paket), { ...x, paket }] : [x])); if (!ersetzt) { setText(""); setReiter("gespraech"); } if (dauerId) dauerGetan(dauerId); merken(q, auf.f, zO); if (auf.ziel && tueren && typeof tueren.gehZu === "function") { schirmMerken(x, satzDa.current.get("s"), kontext); tueren.gehZu(auf.ziel); } return; } /* ein Schirm öffnet sich sofort, ohne « Ja » */ if (befehl) {   // S1-FRAGEN : « Kannst du … ? » qui n'est aucun ordre connu garde sa réponse d'hier
      zaehler.current += 1;
      const eintragB = { id: `a${zaehler.current}`, text: kiSatz ? kiSatz.frage : ruf ? zeigt || gesagt || q : q, befehl, stand: "offen", dauerId, ...(paket ? { paket } : {}), ...(kontoHandelnAn() ? { vorbereitung, entwurfId, laufId: laufIdNeu() } : {}), zeit: (jetzt || new Date()).toISOString(), ...(kiSatz ? { kiSatz: kiSatz.satz } : ruf ? { kiSatz: ruf } : {}) };
      //  FEHLER 26 (30.10.2026) — « ÖFFNEN UND ZEIGEN » NE RESTE PLUS SEUL.
      //  Cette branche rendait la main AVANT la ligne qui interroge les
      //  manuels : une question « Wie … ? » lue comme le verbe « zeig » ne
      //  recevait donc jamais de citation. Quand les manuels ont une section,
      //  elle est posée À CÔTÉ de l'ordre, qui ne change pas d'un mot
      //  (`kiFluss.js` tient la règle et son banc).
      const mitHandbuch = befehlEintrag(eintragB, kat ? null : handbuchNebenBefehl(befehl, q, e, sprache, kontext));
      if (!ersetzt) setErgebnis(null);   // revue 11.11 : la réponse tardive de l IA laisse la ligne de résultat d un geste fait entre-temps
      setFaden((alt) => (ersetzt ? alt.map((x) => (x.id === ersetzt ? mitHandbuch : x)) : viel ? [...alt.filter((x) => x.id !== statt), mitHandbuch] : paket ? [...alt.filter((x) => x.paket === paket && x.id !== statt), mitHandbuch] : [mitHandbuch]));
      //  Audit 11.11 : une réponse de l'IA arrivée EN RETARD (`ersetzt`) ne vide pas ce que la personne tape déjà.
      if (!ersetzt) { setText(""); setReiter("gespraech"); }
      // SMART JA5 : le brouillon, ses contrôles et sa ligne « wartet auf Ja » (AUS : aucun appel, le befehl reste tel quel).
      const nachLesen = (b2) => {
        b2 = gewacht([q, kiSatz && kiSatz.frage, ...[...new Set(gesagt && gesagt === q ? [] : [gesagt, zeigt, roh && roh.split(/\s+/u).length > 3 ? roh : null])].map((x) => (x && !/^(?:nein|nee|nö|nicht|sondern|doch|lieber|besser|ja)\b|,\s*(?:nein|nee|noi|nö|verzeihung|quatsch)(?![\p{L}])/iu.test(x) ? x : null)), /^(?:nein|nee)\s+mach\b/iu.test(roh || "") && roh.split(/\s+/u).length > 7 ? roh : null], b2 || befehl, { welt: w0, jetzt: jetzt || new Date(), kontext }); if (b2 === befehl) { knoepfe(b2); return; } if (b2.antwort) { b2 = { ...b2, antwort: mitWeg(q, b2.antwort, { kontext, jetzt: jetzt || new Date() }) }; fadenSetzen(eintragB.id, { befehl: undefined, stand: undefined, e: { erkannt: true, frage: null, verstanden: [] }, f: b2.antwort }); merken(q, b2.antwort, eintragB.zeit); return; }   // un calcul (voll1224/rechnen.js) : la réponse prend la place de la carte
        const eid = entwurfId ? entwurfId : b2.auftrag && !b2.blockiert && !vorbereitung && !((b2.gruppe || b2.buero) && /:vorbereitet$/.test(b2.auftrag.id)) ? entwurfMerken(sp, b2, { akteur: akteurJetzt(), frage: q }) : null;
        if (sofort) b2 = aufGezeigte(sofort, b2, w0); fadenSetzen(eintragB.id, { befehl: b2, entwurfId: eid }); if (sofort && !b2.blockiert && nurGezeigt(sofort, b2, w0)) befehlJa({ ...eintragB, befehl: b2, entwurfId: eid });   // MA-1 : « Soll ich das Büro fragen? Ja » ist schon das Ja
        if (voll) setAuftraege(auftraegeLesen(sp));
        knoepfe(b2);
      };
      const knoepfe = (b2) => {
        if (kontoHandelnAn() && !vorbereitung && !entwurfId && !b2.antwort) { const { o, lies } = karteLesen(w0), satz0 = (kiSatz && kiSatz.satz) || ruf || qs;   // S5 25.12 : was fehlt, steht als Knopf auf der Karte
          offeneKarte.current = { id: eintragB.id, b: b2, satz: satz0, lies }; if (b2.blockiert || !b2.auftrag) fehltKnoepfe(b2, satz0, { ...o, lies }).then((wahl) => { if (!wahl.length) return; if (offeneKarte.current && offeneKarte.current.id === eintragB.id) offeneKarte.current.b = { ...b2, wahl }; setFaden((alt) => alt.map((x) => (x.id === eintragB.id && x.befehl === b2 ? { ...x, befehl: { ...b2, wahl } } : x))); }, () => {}); }
      };
      if (befehl.zusammen) { zusammenLesen(befehl, { welt: w0, kontext, tueren, jetzt: jetzt || new Date() }).then(nachLesen, () => {}); return; } if (befehl.buero) { bueroLesen(befehl, { welt: w0, kontext, jetzt: jetzt || new Date() }).then(nachLesen, () => {}); return; }   // JOSAN HANDELN 6 : ce qui manque et chez qui, lu avant le oui
      if (befehl.gruppe) { empfaengerLesen(befehl, { welt: w0, kontext, tueren, jetzt: jetzt || new Date() }).then(nachLesen, () => {}); return; }   // JOSAN HANDELN 4 : les personnes et le texte, lus avant le oui
      if (handelnAn()) {
        handelnBefehl(befehl, { tueren }).then(nachLesen, () => nachLesen(befehl));
      } else nachLesen(befehl);
      return;
    }
    const offenE = kiOffen(e); if (kiSatz && offenE && ersetzt) { const fF = (sprache === "de" && auftragWeiter(kiSatz.frage, { auftragOffen: true }, null, { kontext, jetzt: jetzt || new Date() })) || fehltAntwort(sagbar(kiSatz.satz), sprache, (e.vorschlaege || []).map((v) => v.ersetzen).filter(Boolean).slice(0, 2)); fadenSetzen(ersetzt, { denkt: false, e: { erkannt: true, frage: "ki:fehlt", verstanden: [] }, f: fF }); if (dauerId) dauerGetan(dauerId); merken(kiSatz.frage, fF, (jetzt || new Date()).toISOString()); return; } /* S5 24.12 : compris, mais Wily ne lit pas cette phrase : il le dit, jamais une réponse à côté */ const fragtKi = !!ki && !ohneKi && !kiSatz && offenE && kiBereitFuer(ki); const tr = offenE && !kiSatz && !vorbereitung && !vomLeser && sprache === "de" && trainiertAn(maModus) ? trainiertLesen(gesagt || zeigt || q, { drole: (kontext && kontext.drole) || null, jetzt: jetzt || new Date(), woerter: woerterDerWelt(w0), lies: leserTuer(w0, istOrdre) }) : null; if (tr) (tr.auswahl || [tr.satz]).forEach((s) => worte.current.set(s, sagbar(s)));   // S1 25.12 (josan:wily_trainiert_1225, aus : null) : der trainierte Leser, vor « nicht verstanden »
    if (tr && tr.satz && maModus) return stellen(tr.satz, { dauerId, ohneKi: true, ersetzt, gesprochen, vomLeser: true, zeigt: q, gesagt: q, paket, frei });
    if (tr && (tr.satz || !fragtKi)) { if (!ersetzt) { kiNachdenken({ ki: () => tr, q, w0, kontext, sprache, jetzt, gross: viel || !!paket, zaehler, setFaden: fadenP, setText, setErgebnis, setReiter, stellen, dauerId, handbuchStatt: () => null }); return; } if (tr.satz) return stellen(tr.satz, { ohneKi: true, kiSatz: { satz: tr.satz, frage: q }, ersetzt, dauerId }); if (dauerId) dauerGetan(dauerId); fadenSetzen(ersetzt, { denkt: false, e: { erkannt: true, frage: "ki:auswahl", verstanden: [] }, f: auswahlAntwort(tr.auswahl, sprache) }); return; }
    if (dauerId && !fragtKi) dauerGetan(dauerId); if (vorbereitung) vorbereitungGelesen(vorbereitung, !!e.erkannt);   // audit 11.11 : le tour d'un Dauerauftrag ne se solde qu'après la lecture de l'IA
    const f0 = kiSatz ? kiVerstanden(formulieren(e, sprache), kiSatz.satz, sprache) : formulieren(e, sprache); const f = !kiSatz && !e.erkannt && e.refus && e.refus.code === "nicht_erkannt" && sprache === "de" && kontoHandelnAn() ? offeneAntwort(f0, q, { welt: w0 }) : mitDatei(f0, e, q), fW = !kiSatz && !fragtKi && sprache === "de" && kontoHandelnAn() ? auftragWeiter(q, e, f0, { kontext, jetzt: jetzt || new Date() }) : null;  if (fragtKi) { kiNachdenken({ ki, q, w0, kontext, sprache, jetzt, gross: viel || !!paket, zaehler, setFaden: fadenP, setText, setErgebnis, setReiter, stellen, dauerId, handbuchStatt: () => { const h = handbuchAntwort(q, e, sprache, kontext); if (h) { if (dauerId) dauerGetan(dauerId); merken(q, h, (jetzt || new Date()).toISOString()); } return h; } }); return; } const fH = fW || (!kiSatz && !e.erkannt ? handbuchAntwort(q, e, sprache, kontext) : null);
    zaehler.current += 1;
    const zeitQ = (jetzt || new Date()).toISOString();   // JA3 (12.11) : la provenance d'une réponse du Faktenraum (pas d'une citation du manuel), interrupteur josan.woher
    const eintrag = { id: `a${zaehler.current}`, text: kiSatz ? kiSatz.frage : q, e: f !== f0 && !fH ? { ...e, verstanden: [] } : e, f: fH || (sprache === "de" && kontoHandelnAn() && e.erkannt && !kiSatz ? (x) => mitNaechstem(gesagt || q, x, jetzt || new Date()) : (x) => x)(mitWoher(e, f, { welt: w0, kontext, zeit: zeitQ })), zeit: zeitQ, ...(kiSatz ? { kiSatz: kiSatz.satz } : {}) };
    if (!ersetzt) setErgebnis(null);   // revue 11.11 : idem (« Die Anfrage ist gesendet » disparaissait au retour de l IA)
    setFaden((alt) => (ersetzt ? alt.map((x) => (x.id === ersetzt ? eintrag : x)) : viel ? [...alt, eintrag] : paket ? [...alt.filter((x) => x.paket === paket), { ...eintrag, paket }] : [eintrag])); fragen.nach(e, { id: eintrag.id, kontext, welt: w0, satz: q, nochmal: () => stellen(q, { ersetzt: eintrag.id, ohneKi: true }) });   // S1-FRAGEN : ce qui manque se lit, puis la réponse prend la place de l'attente (AUS : rien)
    //  Audit 11.11 : la réponse en retard de l'IA (`ersetzt`) remplace son attente et ne touche à rien d'autre —
    //  ni au champ où la personne tape déjà la suite, ni à l'onglet qu'elle a ouvert, ni à la lecture en cours.
    if (!ersetzt) { setText(""); setReiter("gespraech"); vorlesenStoppen(); setSpricht(null); }
    if (!e.erkannt && !fH && !kiSatz) nachbarnZeigen({ q, w0, kontext, sprache }).then((fN) => { if (fN) fadenSetzen(eintrag.id, { f: fN, e: { ...e, erkannt: true, refus: null } }); }, () => {}); if (!fragen.wartet(e)) merken(q, fH || f, eintrag.zeit); if (zwei && !fragen.wartet(e)) zwillingAntwort(zwei, kontext, { alt: () => eintrag.f }).then((f2) => fadenSetzen(eintrag.id, { f: f2 })); /* EIN KOPF (S7-EINS) : la réponse parle aussi du cas ouvert dans la ville */ szenarioNachrechnen(e).then((e2) => { if (e2) fadenSetzen(eintrag.id, { e: e2, f: formulieren(e2, sprache) }); }, () => {});   /* Z1 josan:voll_handeln_1213 : « Was wäre wenn <Profil> » — la lecture du simulateur commun (AUS : null, aucun appel) */ // audit 11.11 : le Verlauf garde la réponse MONTRÉE (la citation du manuel, pas le refus qu'elle remplace)
  };
  const stellenStets = useRef(stellen); useEffect(() => { stellenStets.current = stellen; });
  const auftragNimm = useAuftragPost({ an: voll, wissen: wissenQ, text, setText, stellen });   /** JOSAN UNTERWEGS (24.12, unterwegs.js) : la phrase dite devient une réponse courte, une phrase que Josan prépare déjà, ou la réponse à SA question. */
  /** S5 24.12 : la phrase rendue par l'IA passe aussi par les phrases courtes de tous les jours (« Was ist heute wichtig? »). Jamais un « Ja », un « Nein » ni un bouton : l'IA ne confirme rien. */
  const kiUnterwegs = (q, { kiSatz, ersetzt, dauerId, tiefe, w0, istOrdre }) => {
    const u = unterwegs(q, { welt: w0, kontext, faden: [], ordre: istOrdre, kennt: (s) => { const y = frageStellen(s, kontext, w0); return !!y.erkannt && !y.refus && !y.praezisierung && ((y.frageStand && y.frageStand.id) || true); }, jetzt: jetzt || new Date() }, true);
    if (!u || u.ja || u.nein || u.geste || u.relais || u.oeffne || u.statt) return false; if (u.satz) { if (u.satz === q) return false; stellen(u.satz, { dauerId, ohneKi: true, kiSatz, ersetzt, tiefe: tiefe + 1 }); return true; }
    if (!u.f) return false; const zeit = (jetzt || new Date()).toISOString(), f = kiVerstanden(u.f, kiSatz.satz, sprache); if (dauerId) dauerGetan(dauerId);
    fadenSetzen(ersetzt, { denkt: false, text: kiSatz.frage, kiSatz: kiSatz.satz, e: { erkannt: true, frage: null, verstanden: [] }, f, zeit }); merken(kiSatz.frage, f, zeit); return true;
  };
  const unterwegsTun = (u, q, dauerId, gesprochen, tiefe, paket = null, geputzt = false) => {
    const y = u.ja || u.nein || u.relais; if (y) sprichDann.current = gesprochen ? { id: y.id } : null; if (u.loesen) { setText(""); fadenSetzen(u.loesen.id, { loesenJa: u.loesen.f.loesen.haupt.id }); return true; } const selbst = schirmVonSelbst(gesagtHier(q)); if ((u.genau || u.oeffne) && !selbst && !/^\s*(?:ja|jo|jep|klar|gern|genau|mach|tu)(?![\p{L}])/iu.test(q)) return false; if (u.genau) { if (!genauOeffnen(u.genau, tueren && tueren.gehZu)) return false; setText(""); return true; } if (u.oeffne) { if (!tueren || typeof tueren.gehZu !== "function" || tueren.gehZu(u.oeffne) === false) return false; setText(""); return true; }   // « Öffne den 22.12. im Plan » : la semaine de ce jour s'ouvre tout de suite
    if (u.zurueck) { setText(""); mitwachsen(ende.current, 8000); befehlZurueck(u.zurueck); return true; }   // « Mach das rückgängig » puis « Ja » : le retour part
    if (u.ja) { setText(""); mitwachsen(ende.current, 8000); if (u.alle) { (async () => { for (const z of u.alle) await befehlJa(z); })(); } else befehlJa(u.ja); return true; } if (u.nein) { setText(""); mitwachsen(ende.current); (u.alle && u.alle.length ? u.alle : [u.nein]).forEach(befehlNein); return true; }
    if (u.geste) { setText(""); ausfuehren(u.von, u.geste); return true; }   // « Mach das » après une réponse qui propose UN ordre : comme un toucher sur son bouton (unterwegs.js#antwortDarauf)
    if (u.relais) { const v = relaisFuer(u.relais); if (v && (v.an || []).length && !u.relais.relaisGesendet) { setText(""); relaisSenden(u.relais, v); return true; } u = nichtsBereit(q, []); if (!u) return false; }
    if (u.vorlesen) { const z = faden.filter((y) => y.f).at(-1); if (!z) return false; setText(""); fragen.vergessen(); if (spricht === z.id) vorlesenStoppen(); lesen(z); return true; } if (u.anzeige) u = { nebenbei: true, f: { sprache: "de", art: "antwort", kurz: true, saetze: [{ text: anzeigeSetzen(u.anzeige), kopf: true }], gesten: [] } };   // A5 24.12
    if (u.satz) { if (u.auchFolge) fragen.vergessen(); if (u.statt) befehlNein(u.statt); stellen(u.satz, { dauerId, gesprochen, tiefe: tiefe + 1, gesagt: u.gesagt || q, geputzt: (!tiefe || geputzt) && !(u.klar || u.statt || u.auchFolge || u.sofort || paket), ...(paket ? { paket } : {}), ...(u.sofort ? { sofort: u.sofort } : {}), ...(worte.current.get(q) || u.zeigt ? { zeigt: worte.current.get(q) || u.zeigt } : {}), ...(u.auchFolge ? { auchFolge: true } : {}), ...(u.statt ? { statt: u.statt.id, paket: u.statt.paket || null } : {}) }); return true; }
    zaehler.current += 1; const zeit = (jetzt || new Date()).toISOString(), id = `a${zaehler.current}`, x = { id, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: u.f || WARTET, zeit }; if (u.nebenbei) fragen.vergessen();
    setErgebnis(null); setFaden((l) => (viel ? [...l, x] : paket ? [...l.filter((y) => y.paket === paket), { ...x, paket }] : [x])); setText(""); setReiter("gespraech"); vorlesenStoppen(); setSpricht(null); if (dauerId) dauerGetan(dauerId);
    if (u.f) merken(q, u.f, zeit); else weltMitPlan(() => weltStets.current()).then((w) => u.lies(w)).then((f) => { fadenSetzen(id, { f }); merken(q, f, zeit); }, () => fadenSetzen(id, { f: { sprache: "de", art: "antwort", saetze: [{ text: "Das ist gerade nicht gelesen. Bitte frag gleich noch einmal.", kopf: true }], gesten: [] } }));
    return true;
  };
  const folge = (q, w0) => { const z0 = faden.at(-1); return (z0 && z0.f && z0.f.weiter) || (kontoHandelnAn() && (vorFolge(q) || (!!(kontext && kontext.drole) && ganzerAmtSatz(q, { welt: w0, ordre: (s) => !!bueroBefehl(s, { welt: w0, kontext, jetzt: jetzt || new Date() }) })) || ganzerKurzAuftrag(q, { faden, woerter: woerterDerWelt(w0), drole: (kontext && kontext.drole) || null, jetzt: jetzt || new Date() }))) ? null : fragen.folge(q, { drole: (kontext && kontext.drole) || null, wahl: z0 && z0.f && (z0.f.folge || z0.f.kurz) ? z0.f.vorschlaege : null, woerter: woerterDerWelt(w0), jetzt: jetzt || new Date(), orteAm: (tage) => orteAnTagen(w0, tage), auftragOffen: !!(z0 && z0.befehl && z0.stand === "offen") }); }, folgeTun = (fo, q, gesprochen) => { if (fo.satz) return stellen(fo.satz, { gesprochen, tiefe: 1, zeigt: q }); unterwegsTun({ f: fo.f || { sprache: "de", art: "antwort", folge: true, saetze: [{ text: schirmVonSelbst(q) ? "Ich öffne dir die Seite dazu." : "Die Seite dazu steht hier als Knopf.", kopf: true }], gesten: [fo.geste] } }, q, null, gesprochen, 0); if (fo.geste && schirmVonSelbst(q)) ausfuehren({ e: null }, fo.geste); return undefined; };
  const merken = (q, f0, zeit) => { const f = sprache === "de" && kontoHandelnAn() ? fadenGewacht([{ text: worte.current.get(q) || q, f: f0 }], wachWelt)[0].f : f0; fragen.antwort(q, f0, woerterDerWelt(weltBasis())); const neu = verlaufMerken(sp, verlaufEintrag({ text: worte.current.get(q) || q, sprache, art: f.art, saetze: f.saetze, zeit })); if (neu && voll) setVerlauf(neu); };

  // ------------------------------------------------------------
  //  Wortlaut 456 ④ — LE OUI, LE NON, ET LE RETOUR EN ARRIÈRE D'UN ORDRE.
  //  Le oui passe par le livre des ordres (`auftragAusfuehren`), qui appelle
  //  les portes de l'hôte ; le retour par `rueckgaengigAusfuehren`, avec son
  //  propre oui. Rien ne s'écrit ici.
  // ------------------------------------------------------------
  const akteurJetzt = () => (kontext && kontext.person ? { name: kontext.person.name, rolle: kontext.drole || null } : null);
  /** MA-3 26.12 (zwilling:vier_apps_1226) : « zeig mir das im Zwilling » macht ihn dort auf ; « schreib das ins Team » legt die Karte hin, die auf « Ja » wartet. */
  const weiterTun = (vA, q, gesprochen) => { if (diktat.current && diktat.current.verwerfen) diktat.current.verwerfen(); if (vA.karte) return stellen(vA.karte, { tiefe: 1, zeigt: q, gesprochen, bekannt: true });
    const dazu = (f) => { zaehler.current += 1; const x = { id: `a${zaehler.current}`, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f, ...(vA.auf ? { vaAuf: true, vaSache: vA.auf.sache || null } : {}), zeit: (jetzt || new Date()).toISOString() }; setErgebnis(null); setFaden((l) => (viel ? [...l, x] : [x])); setText(""); setReiter("gespraech"); merken(q, f, x.zeit); };
    if (vA.f) { dazu(vA.f); return undefined; } setText(""); weiterAuf(vA.auf, tueren && tueren.gehZu).then(dazu); return undefined; };
  const fadenSetzen = (id, patch) => setFaden((alt) => alt.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  // Un ordre permanent présenté a reçu sa réponse (oui ou non) : le tour est
  // fait, le suivant se pose. Jamais avant la réponse.
  const dauerGetan = (id) => { const r = dauerauftragGetan(sp, id); if (r && r.liste) setDauer(r.liste); };
  useEffect(() => { const da = (e) => { const d = e.detail || {}; setFaden((alt) => (alt.some((x) => x.befehl && (x.entwurfId || x.laufId) === d.id) ? alt.map((x) => (x.befehl && (x.entwurfId || x.laufId) === d.id ? { ...x, lauf: d.lauf, stand: "lauf" } : x)) : alt)); if (d.id) entwurfNachLauf(sp, d.id, d.lauf); }; window.addEventListener(JA_DA, da); return () => window.removeEventListener(JA_DA, da); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- MA-3 24.12 : un « Ja » donné sans réseau est parti
  const ausstand = () => ausstehendeSchreibungen(); const befehlJa = async (x) => {   // 24.12 : ce qui attend sur l'appareil n'est pas « ausgeführt »
    if (laeuft || jaRef.current || !x || !x.befehl || !x.befehl.auftrag) return;
    if (x.laeuft) return;   // `fadenHalter` : dieses « Ja » läuft schon auf dem anderen Schirm
    if (x.befehl.blockiert) return;   // SMART JA5 : un contrôle refuse — rien ne part
    setLaeuft(true); jaRef.current = kontoHandelnAn(); const frei = eilig(); if (fadenHalter) fadenSetzen(x.id, { laeuft: true });
    try { const frisch = kontoHandelnAn() ? await vorJaNeuLesen(x.befehl, { welt: weltJetzt(), kontext, tueren, jetzt: jetzt || new Date() }) : null; if (frisch) { fadenSetzen(x.id, frisch.befehl ? { befehl: frisch.befehl, lauf: null, stand: "offen" } : { lauf: { ok: false, refus: frisch.refus, bericht: [], rueckgaengig: [] }, stand: "offen" }); return; } const nein = await nehmen(x, true); const spaeter = nein && nein.code === "server_stumm" && !x.vorbereitung ? await jaBehalten({ id: x.entwurfId || x.laufId, auftrag: x.befehl.auftrag, frage: x.text }) : null; if (spaeter) { fadenSetzen(x.id, { lauf: spaeter, stand: "lauf" }); return; } if (nein) { fadenSetzen(x.id, { lauf: { ok: false, refus: nein, bericht: [], rueckgaengig: [] }, stand: nein.code === "server_stumm" ? "offen" : "lauf" }); return; }
      const lauf = await auftragAusfuehren(x.befehl.auftrag, { akteur: akteurJetzt(), tueren: mitBueroTueren(mitEmpfaengerTueren(mitKontoTueren(mitVollTueren(tueren)))), speicher: sp, frage: x.text, wahl: kontoHandelnAn(), ausstand }); gemeldet(x, lauf); if (fragen.nachAuftrag) fragen.nachAuftrag();   // Z1 josan:voll_handeln_1213 : + les portes du simulateur commun (AUS : `tueren` lui-même)
      fadenSetzen(x.id, { lauf, stand: "lauf" }); if (lauf && lauf.ok && !x.weiterAlle && kontext && kontext.drole && denktAn()) { const frisch = () => { try { return weltStets.current() || weltJetzt(); } catch { return weltJetzt(); } }; new Promise((r) => setTimeout(r, 1200)).then(() => { const w0 = frisch(), { o, lies } = karteLesen(w0); return folgenLesen(x.befehl, { welt: w0, kontext, jetzt: jetzt || new Date(), lies, waehlen: (b, satz) => fehltKnoepfe(b, satz, { ...o, lies }) }); }).then((weiter) => { if (weiter.length) fadenSetzen(x.id, { weiter }); }, () => {}); }   // S1 25.12 (josan:wily_denkt_weiter_1225) : was als Nächstes kommt
      if (x.entwurfId) entwurfNachLauf(sp, x.entwurfId, lauf);   // AUDIT2-1113 A2-outils-04 : la ligne prend l'état réel du lauf (SMART JA5 : le oui solde la ligne « wartet auf Ja »)
      if (voll) setAuftraege(auftraegeLesen(sp));
      if (x.dauerId) dauerGetan(x.dauerId);
    } finally { frei(); setLaeuft(false); jaRef.current = false; if (fadenHalter) fadenSetzen(x.id, { laeuft: false }); }
  };
  const weiterMachen = async (x, liste) => { const neu = liste.map((w) => { zaehler.current += 1; return { id: `a${zaehler.current}`, text: w.text, befehl: w.befehl, stand: "offen", laufId: laufIdNeu(), zeit: (jetzt || new Date()).toISOString(), ...(liste.length > 1 ? { weiterAlle: true } : {}) }; }); setFaden((l) => [...l.map((y) => (y.id === x.id ? { ...y, weiter: (y.weiter || []).filter((w) => !liste.includes(w)) } : y)), ...neu]); mitwachsen(ende.current); for (const [i, z] of neu.entries()) if (liste[i].alle) await befehlJa(z); };   // Geld und Endgültiges : nur die Karte, ihr eigenes « Ja »
  const befehlNein = (x) => { nehmen(x, false); fadenSetzen(x.id, { stand: "nein" }); if (x.dauerId) dauerGetan(x.dauerId); if (x.entwurfId) { entwurfSchliessen(sp, x.entwurfId, false); if (voll) setAuftraege(auftraegeLesen(sp)); } };   // SMART JA5 : le non écarte la ligne « wartet auf Ja »
  const befehlZurueck = async (x) => {
    if (laeuft || !x || !x.lauf) return;
    setLaeuft(true); const frei = eilig();
    try {
      const zurueck = await rueckgaengigAusfuehren(x.lauf, { tueren: mitBueroTueren(mitKontoTueren(mitVollTueren(tueren))), akteur: akteurJetzt(), wahl: kontoHandelnAn(), ausstand });   // Z1 josan:voll_handeln_1213
      if (fragen.nachAuftrag) fragen.nachAuftrag(); fadenSetzen(x.id, { zurueck, stand: "zurueck" });
    } finally { frei(); setLaeuft(false); }
  };
  // JOSAN HANDELN (S2, 23.12.2026) — le serveur dit d abord si l ordre est encore à prendre (handelnKonto.js) ; AUS : `null`, sans appel.
  const nehmen = (x, ja) => (!kontoHandelnAn() || !x ? Promise.resolve(null) : x.vorbereitung ? dauerKonto().nehmen(x.vorbereitung, ja)
    : mussEinmal(x.befehl && x.befehl.auftrag) ? laufNehmen(x.entwurfId || x.laufId, x.befehl.auftrag.titel) : Promise.resolve(null));
  const gemeldet = (x, lauf) => {
    if (!kontoHandelnAn() || laufOffen(lauf)) return;   // 24.12 : sans réponse du serveur, aucun résultat n'est annoncé (« Ergebnis nicht gemeldet, bitte prüfen »)
    const weg = gefallenerSchritt(lauf.bericht); const grund = lauf.ok ? null : (weg && weg.refus && weg.refus.text) || (lauf.refus && lauf.refus.text) || null;
    if (x.vorbereitung) dauerKonto().ausgang(x.vorbereitung, lauf.ok, grund); else if (mussEinmal(x.befehl.auftrag)) laufMelden(x.entwurfId || x.laufId, lauf.ok, grund);
  };
  const vorbereitungGelesen = (v, verstanden) => { dauerKonto().nehmen(v, true).then((n) => { if (!n) dauerKonto().ausgang(v, verstanden, verstanden ? null : "Wily hat den Satz nicht verstanden."); }); };
  const befehlGegen = async (x) => {
    const a = gegenAuftrag(x);
    if (laeuft || jaRef.current || !a || x.gegen) return;
    setLaeuft(true); jaRef.current = true; const frei = eilig();
    try {
      const nein = await laufNehmen(`${x.entwurfId || x.laufId}:gegen`, a.titel);
      const r = nein ? { ok: false, refus: nein, bericht: [] } : await auftragAusfuehren(a, { akteur: akteurJetzt(), tueren, speicher: sp, frage: x.text, wahl: kontoHandelnAn(), ausstand });
      if (fragen.nachAuftrag) fragen.nachAuftrag(); fadenSetzen(x.id, nein && nein.code === "server_stumm" ? { gegenRefus: nein } : { gegen: r });
      if (voll) setAuftraege(auftraegeLesen(sp));
    } finally { frei(); setLaeuft(false); jaRef.current = false; }
  };
  // « Mach das rückgängig » : la carte du dernier ordre revient en bas du fil, avec son propre oui.
  const zuletztZurueck = (q) => {
    const x = [...faden].reverse().find((y) => y.lauf && y.lauf.ok && y.stand === "lauf");
    if (!x) { zaehler.current += 1; const id = `a${zaehler.current}`; setErgebnis(null); setText(""); setReiter("gespraech"); setFaden((alt) => [...(viel ? alt : []), { id, text: q, e: { erkannt: true, frage: null, verstanden: [] }, f: { sprache: "de", art: "antwort", kurz: true, gesten: [], saetze: [{ text: NICHTS_ZURUECK.text, kopf: true }] }, zeit: (jetzt || new Date()).toISOString() }]); return; }
    setErgebnis(null); setText(""); setFaden((alt) => [...alt.filter((y) => y.id !== x.id), { ...x, text: q, zurueckFragt: true }]); setReiter("gespraech");
  };
  const relaisMitAnsicht = (ansicht, v) => (v && ansicht && josanRelaisAn() ? { ...v, ansicht } : v);
  const dauerNeu = ({ satz, rhythmus }) => {
    const a = dauerauftragNeu({ satz, rhythmus, person: kontext && kontext.person, jetzt: (jetzt || new Date()).toISOString() });
    if (a.refus) return a.refus;
    const liste = dauerauftragMerken(sp, a);
    //  BUGS-947/S033-6, S033-7 : « la liste est pleine » n'est pas « la liste
    //  n'a pas été lue ». Le refus de la porte passe tel quel, avec son motif.
    if (liste && liste.refus) return liste.refus;
    if (!liste) return { code: "ungelesen", text: "Die Liste wurde nicht gelesen: es wird nichts überschrieben." };
    setDauer(liste);
    return null;
  };
  const dauerStand = (id, stand) => { const r = dauerauftragSetzen(sp, id, stand, (jetzt || new Date()).toISOString()); if (r && r.liste) setDauer(r.liste); };
  const fileWeltJetzt = () => (typeof fileWelt === "function" ? fileWelt() : fileWelt);

  const lesen = (eintrag) => {
    if (spricht === eintrag.id) { vorlesenStoppen(); setSpricht(null); return; }
    setStimmFehler(null);
    setStimmCode(null);
    //  BUGS-947/S092-8 : la fin naturelle de la lecture eteint l indicateur,
    //  sinon le bouton « arreter » reste affiche sur une voix qui s est tue.
    //
    //  BUGS-947/S092-9 — UN OUBLI D'ETAT NE DOIT ETEINDRE QUE CE QU'IL A
    //  ALLUME. `onEnde` et `onFehler` faisaient `setSpricht(null)` SANS
    //  CONDITION. Or `vorlesen` appelle `cancel()` en entrant (stimme.js) :
    //  lire B pendant que A parle fait tomber A, et le moteur livre l'`onend`
    //  de A de facon ASYNCHRONE — donc APRES la ligne qui vient d'ecrire
    //  `setSpricht(B.id)` juste en dessous. Le gestionnaire de A, qui ne
    //  connait que A, eteignait alors l'indicateur de B : la voix de B parlait
    //  et l'ecran affichait « ne parle pas » (bouton 🔊, `aria-pressed` faux).
    //  S092-7 avait pose cette garde sur `onerror` (il ignore `interrupted` et
    //  `canceled`) et PAS sur `onend` : la meme garde manquait de l'autre cote.
    //  On la pose donc ici, par l'IDENTITE : chaque lecture n'eteint que SON
    //  entree, et un gestionnaire perime laisse l'etat du suivant intact.
    const nurMeines = () => setSpricht((p) => (p === eintrag.id ? null : p));
    const fremd = eintrag.f && eintrag.f.sprache !== "de" && eintrag.f.sprache, ok = vorlesen(fremd ? eintrag.f.saetze[0].text : sprechtext(eintrag.f, sprache, (x) => ttFor(sprache, x)),
      { sprache: fremd || sprache,
        //  Le motif, lui, se montre meme s'il arrive en retard : c'est un fait
        //  observe. Seul l'indicateur « qui parle » est garde par l'identite.
        onFehler: (grund) => { setStimmFehler(grund); nurMeines(); },
        onStimme: (s) => { if (s.art === "frau") setStimmFehler("stimme_frau"); },
        onLaden: (mb) => setStimmeLaden((x) => x || { mb, anteil: null }),
        onEnde: nurMeines });
    setSpricht(ok ? eintrag.id : null);
  };

  const diktatStarten = () => {
    setStimmFehler(null);
    setStimmCode(null);
    setHoert(true);
    diktat.current = diktierenWahl({   // 24.12. : unter josan:stimme_geraet_1224 der Motor auf dem Gerät ; AUS = diktieren, wie vorher
      sprache: ohr, speicher: sp, namen: () => (kontext && kontext.drole ? namenDerWelt(weltJetzt(), kontext.drole) : null),   // josan:stimme_haus_1224 : nur Namen, die dieser Schirm schon zeigt
      onZustand: (z, mehr) => { setLaedt(z === "laedt" ? (mehr && mehr.anteil) || 0 : z === "denkt" ? 0 : null); if (z === "laedt" && mehr && mehr.mb) setLadeMb(mehr.mb);
        if (z === "genauer") { setHoert(false); setGenauer(true); if (mehr && mehr.text) setText(mehr.text); } else if (z === "zweit_fehlt") setZweitFehlt((x) => x || { mb: (mehr && mehr.mb) || 280, anteil: null }); },
      onText: (t2, endgueltig, mehr) => { setText(t2); if (endgueltig) hoertUnsicher(mehr && mehr.unsicher ? t2 : null); if (endgueltig && mehr && mehr.server && !mehr.sofort) { setGenauer(false); nichtGleich(); gleichWeg.current = setTimeout(() => { gleichWeg.current = null; stellen(t2, { gesprochen: kontoHandelnAn() }); }, OHR_LESEN_MS); } else if (endgueltig) { setGenauer(false); stellen(t2, { gesprochen: kontoHandelnAn(), gleich: (mehr && mehr.gleich) || null }); } },
      onEnde: (grund) => {
        setHoert(false); setLaedt(null); setGenauer(false); diktat.current = null;
        const motiv = diktatGrund(grund, plattformVon());
        setStimmFehler(motiv);
        setStimmCode(motiv ? diktatCode(grund) : null);
      },
    });
  };
  const mikro = () => {
    if (hoert) { if (diktat.current) diktat.current.stop(); return; }
    nichtGleich(); if (dikatErlaubt(sp) !== true || ohrWahl.offen || (ohr === "de" && aufGeraet(ohr) && ohrFrageOffen(sp))) { setZustimmung(true); return; }
    diktatStarten();
  };
  //  Wer nicht auf den zweiten Hörer warten will, fragt sofort mit dem Text im Feld : das Nachhören wird verworfen (nie zwei Fragen).
  const jetztFragen = () => { nichtGleich(); if (genauer) { const d = diktat.current; if (d && d.verwerfen) d.verwerfen(); setGenauer(false); } stellen(); };
  const erlauben = (server) => { setZustimmung(false); ohrWahl.merken(); if (typeof server === "boolean") ohrEntscheiden(sp, server); if (dikatErlauben(sp, true)) diktatStarten(); else { setStimmFehler("diktat_speicher"); setStimmCode(null); } };   // TRANCHÉ 11.11 (D1) : le refus du stockage se dit

  // SMART §7.3 — LE RELAIS ENTRE PROFILS. Un refus de DROIT n'est plus un mur :
  // Josan nomme qui peut, et propose de lui passer la question avec ce qu'il a
  // déjà réuni. Rien ne part avant le clic, et le départ passe par le livre des
  // ordres, donc avec son compte rendu et sa trace.
  const relaisAntworten = (Array.isArray(meldungen) ? meldungen : []).filter(istRelaisAntwort);

  const relaisFuer = (eintrag) => {
    const e = eintrag && eintrag.e;
    if (!e || !e.refus) return null;
    const ansicht = ansichtFuerFrage(e.frage);
    return relaisMitAnsicht(ansicht, mitZustaendig(relaisVorschlagen(null, {
      profil: kontext && kontext.drole,
      konto: kontext && kontext.kontoId,   // 477-7.3 (L-REFUS-8) : la réponse va au COMPTE qui a demandé, pas à tout le profil
      refus: e.refus,
      ansicht,
      frage: eintrag.text,
      fakten: Array.isArray(e.verstanden) ? e.verstanden.map((x) => `${x.feld}: ${x.text}`) : [],
    }), { ansicht, matrixRoh: zustaendigkeit }));
  };

  const relaisSenden = async (eintrag, v) => {
    if (laeuft || !v || !v.meldung) return;
    setLaeuft(true);
    try {
      const auftrag = relaisAlsAuftrag(v);
      const eins = josanRelaisAn(); const r = await auftragAusfuehren(auftrag, {   // JOSAN HANDELN 2 : sous la clé, le serveur range la question ET sonne, d un seul geste
        akteur: kontext && kontext.person ? { name: kontext.person.name, rolle: kontext.drole || null } : null,
        tueren: eins ? { ...(tueren || {}), sende: () => josanRelaisStellen(v.meldung, { ansicht: v.ansicht }) } : tueren, speicher: sp, frage: eintrag.text, wahl: kontoHandelnAn(), ausstand,
      });
      setErgebnis(relaisErgebnis(r)); if (r && r.ok) { fadenSetzen(eintrag.id, { relaisGesendet: true }); relaisStellen(v.meldung); }   // SMART CH4 (12.11) : la question rangée pour la Lage du profil cible (smart.staffelstab_lage ; AUS : aucun appel)   // audit 11.11 : le relais parti se dit, le relais refusé dit son motif ; revue 11.11 : parti, il ne repart pas au 2e clic
      if (voll) setAuftraege(auftraegeLesen(sp));
    } finally { setLaeuft(false); }
  };

  // Une question DITE reçoit une réponse DITE : courte (kurzGesagt), une fois, quand tout est lu. À l'écran, rien ne change.
  const letzte = faden[faden.length - 1], darfFragen = !!letzte && !!letzte.f && letzte.f.art === "refus" && ((relaisFuer(letzte) || {}).an || []).length > 0;
  useEffect(() => {
    const s = sprichDann.current, x = s && s.id ? faden.find((y) => y.id === s.id) : faden[faden.length - 1]; if (!s || !x || (!s.id && (zaehler.current <= s.vor || x.id !== `a${zaehler.current}` || !fertigGelesen(x, WARTET)))) return;
    const fremd = x.f && x.f.sprache && x.f.sprache !== "de" ? x.f.sprache : null, wort = fremd ? x.f.saetze[0].text : s.id ? ergebnisGesagt(x) : kurzGesagt(zeigen(x), { fragt: darfFragen }); if (!wort) return; sprichDann.current = null; if (vorlesenVerfuegbar() !== true) return;
    const aus = () => setSpricht((p) => (p === x.id ? null : p)), weiter = () => { aus(); if (fragtZurueck(wort) && dikatErlaubt(sp) === true && !diktat.current) diktatStarten(); }; if (vorlesen(fremd ? wort : fuersOhr(wort, "de"), { sprache: fremd || "de", onFehler: aus, onStimme: (s) => { if (s.art === "frau") setStimmFehler("stimme_frau"); }, onLaden: (mb) => setStimmeLaden((y) => y || { mb, anteil: null }), onEnde: weiter })) setTimeout(() => setSpricht(x.id), 0);   // ein Gespräch : fragt Josan, hört er danach von selbst zu (A5, 24.12)
  }, [faden, darfFragen]);

  const ausfuehren = async (eintrag, g) => { if (g && g.art === "tun") { if (typeof g.tun === "function") await g.tun(); return; } if (g && g.art === "zwilling") { const r = zwillingOeffnen(g, kontext); if (!r.ok) setErgebnis(r); return; } if (g && g.art === "auftrag") { if (laeuft) return; const r = gesteVoll(g, { tueren, kontext, welt: weltJetzt() }); if (r.refus) setErgebnis({ ok: false, art: "auftrag", refus: r.refus }); else stellen(r.satz, { befehlStatt: r.befehl }); return; }   // Z1 josan:voll_handeln_1213 : un geste « auftrag » ne fait RIEN — il pose l'Auftrag dans le fil, qui attend « Ja » (n'existe que sous la clé)
    if (laeuft) return;
    setLaeuft(true);
    try {
      const r = await gesteAusfuehren(g, {
        akteur: kontext && kontext.person ? { name: kontext.person.name, rolle: kontext.drole || null } : null,
        tueren: tueren && typeof tueren.gehZu === "function" ? { ...tueren, gehZu: (z) => tueren.gehZu(zielWuenschen(z)) } : tueren, frage: frageSchluessel(eintrag.e), pannenUrteil,
      });
      setErgebnis(r);
    } finally { setLaeuft(false); }
  };

  // LOT F — LE OUI PASSE PAR LA PORTE, et la liste ne note qu APRES.
  //  Si la porte refuse, le travail passe a « nicht ausgefuehrt » AVEC le
  //  motif de la porte : un travail manque sans raison serait un refus muet.
  const auftragAnnehmen = async (a) => {
    if (laeuft) return; if (kontoHandelnAn() && istEntwurfZeile(a)) { stellen(a.frage, { entwurfId: a.id }); return; }   // JOSAN HANDELN 3 : le brouillon se relit avec son aperçu, puis son oui, sur n importe quel appareil
    setLaeuft(true);
    try {
      const r = await gesteAusfuehren(a && a.geste, {
        akteur: kontext && kontext.person ? { name: kontext.person.name, rolle: kontext.drole || null } : null,
        tueren: tueren && typeof tueren.gehZu === "function" ? { ...tueren, gehZu: (z) => tueren.gehZu(zielWuenschen(z)) } : tueren, frage: a && a.frage ? a.frage : null, pannenUrteil,
      });
      setErgebnis(r);
      const fin = auftragSetzen(sp, a.id,
        r && r.ok ? STAND.ERLEDIGT : STAND.GESCHEITERT,
        r && r.ok ? null : ((r && r.refus && r.refus.text) || "Die Tür hat den Schritt abgelehnt."));
      if (fin && fin.liste) setAuftraege(fin.liste);
    } finally { setLaeuft(false); }
  };
  // L ECART EXIGE SON MOTIF, et c est la personne qui le donne : l ecran ne
  // fabrique pas une raison a sa place.
  const auftragVerwerfen = (a) => { if (istEntwurfZeile(a)) laufNehmen(a.id, a.titel);   // JOSAN HANDELN 3 : un « Verwerfen » ferme aussi le brouillon des autres appareils (AUS : aucun appel)
    const fin = auftragSetzen(sp, a.id, STAND.VERWORFEN, "Von der Person verworfen.");
    if (fin && fin.liste) setAuftraege(fin.liste);
  };
  // LOT M — un jugement remplace le precedent ; `null` si le stockage se tait.
  const beurteilen = (frage, urteil, eintrag) => {
    const neu = rueckmeldungMerken(sp, rueckmeldungNeu({
      frage, urteil,
      profil: kontext && kontext.drole,
      familie: eintrag && eintrag.e ? eintrag.e.frage : null,
      sprache: eintrag && eintrag.e ? eintrag.e.spracheDerFrage : null,
      erkannt: eintrag && eintrag.e ? !!eintrag.e.erkannt : null,
    }));
    if (neu) setRueckmeldungen(neu);
    // SMART JA8 : l'avis part aussi sur le compte (AUS : aucun appel).
    lernenMerken({ profil: lernProfil, familie: eintrag && eintrag.e ? eintrag.e.frage : null, frage, urteil })
      .then((r) => { if (r) setLernStand(r); }, () => {});
  };
  const lernenRueckgaengig = (familie) => { lernenZuruecksetzen({ profil: lernProfil, familie }).then((r) => { if (r) setLernStand(r); }, () => {}); };

  useWirt({ startFrage, onAntwort, faden, stellen, diktatAus, abbrechen: () => { if (diktat.current) (diktat.current.verwerfen || diktat.current.stop)(); setHoert(false); setLaedt(null); setText(""); } });
  const vorschlag = (eintrag, v) => { hoertUnsicher(null); return v.mikro ? mikro() : vorschlagGehen(eintrag, v); };
  const vorschlagGehen = (eintrag, v) => v.ziel && genauOeffnen(v, tueren && tueren.gehZu) ? undefined : v.ergaenzen ? setText(v.ergaenzen) : stellen(v.frage || v.ersetzen || `${lesartSatz(eintrag)}${v.einsetzen}`, { bekannt: true, ...(v.sofort ? { sofort: v.sofort } : {}) });
  const stern = (q) => { const neu = favoritUmschalten(sp, q); if (neu) setFavoriten(neu); };

  // Les exemples : ceux de l'hôte, sinon toutes les questions que CE profil
  // a le droit de poser. Un profil sans aucune question le lit en clair.
  const erlaubt = Object.values(FRAGEN).filter((q) => !q.darf(kontext)).map((q) => q.id);
  const listeRoh = Array.isArray(beispiele) && beispiele.length ? beispiele : (gross ? erlaubt : Object.keys(FRAGEN));
  const liste = beispieleOrdnen(listeRoh, lernStand);   // SMART JA8 : une famille refusée 3× passe en fin ; sans stand (AUS), la liste elle-même
  const wenigerHier = lernenWeniger(lernStand).filter((id) => liste.includes(id) && FRAGEN[id]);
  const phId = platzhalterFrageId(liste, kontext && kontext.drole); const platzhalter = phId ? tt(beispielSatz(phId, weltBasis)) : tt("Frag mich etwas …"); const [eingabeFeld, eingabePh, eingabeTitel] = usePasstPlatzhalter(platzhalter, tt("Frag mich etwas …")); // r363.6 (O1) : im schmalen Feld die Kurzform
  const name = vorname(kontext && kontext.person && kontext.person.name);
  const planKnopf = (x) => (!x.briefing && !(x.f && x.f.quittung) && tueren && typeof tueren.gehZu === "function" && kontext && kontext.drole && planSatz(x.text).erkannt ? <button type="button" className={ruhig && !(x.befehl && !x.f) ? "jr-knopf ja" : "ja-btn ja-btn-stark"} data-anker="assistent.plan-satz-oeffnen"
    onClick={() => { if (satzAblegen(x.text)) tueren.gehZu({ view: "plan" }); }}>{tt("Im Planungsassistenten als Entwurf öffnen")}</button> : null);

  return (
    <section className={"card ja" + (gross ? " ja-gross" : "") + (ruhig ? " ja-ruhig" : "")} data-anker="assistent.feld">
      {gross ? ohneKopf ? null : (
        <header className="ja-buehne" data-anker="assistent.buehne">
          <span className="ja-marke ja-marke-gross" aria-hidden="true">{tt("W")}</span>
          <div className="ja-buehne-t">
            <h2 className="ja-titel">{tt(grussFuer(jetzt || new Date()))}{name ? `, ${name}` : ""}</h2>
            <p className="ja-beruf">{tt(berufFuer(kontext && kontext.drole))}</p>
          </div>
        </header>
      ) : (
        <label className="lbl" htmlFor="assistent-eingabe">{tt("Frage an Wily")}</label>
      )}
      {maModus ? <MaVers jetzt={jetzt} /> : null}{gross && !ohneKiKnopf ? <KiSchalter drole={kontext && kontext.drole} /> : null}{/* train 37 : même ligne (liens ⑦, lignes citées par numéro) */}

      {gross && !ohneReiter ? (
        <nav className="ja-reiter" data-anker="assistent.reiter">{reiterUmbruch()}
          {[["heute", "Heute"], ["gespraech", "Unterhaltung"], ["auftraege", "Aufträge"], ["favoriten", "Favoriten"], ["verlauf", "Verlauf"]].map(([id, label]) => (
            <button key={id} type="button" className={"ja-reit" + (reiter === id ? " ja-reit-an" : "")}
              data-anker={"assistent.reiter-" + id} aria-pressed={reiter === id} onClick={() => setReiter(id)}>
              {tt(label)}
            </button>
          ))}
        </nav>
      ) : null}

      {voll && reiter === "auftraege" ? (
        <AuftraegeListe auftraege={auftraege} lage={auftraegeLage(auftraege, { jetzt: jetzt ? new Date(jetzt).toISOString() : null })}
          busy={laeuft} onAnnehmen={auftragAnnehmen} onVerwerfen={auftragVerwerfen} />
      ) : null}

      {voll && reiter === "heute" ? (
        <HeuteReiter busy={laeuft} liste={kontext && kontext.drole ? { profil: kontext.drole, welt: fileWeltJetzt() || null, auftraege, jetzt, schreibRechte: kontext.schreibRechte || null, plan: () => { const w = weltBasis() || {}, d = w.data || {}; return { weeks: d.weeks, sd: d.stammdaten, antraege: w.antraege }; }, oeffnen: (z) => (tueren && tueren.gehZu ? tueren.gehZu(z) : false), onAuftrag: (a) => { setReiter("gespraech"); auftragNimm(a); } } : null}
          lage={heuteLage({ profil: kontext && kontext.drole, welt: fileWeltJetzt() || null, auftraege,
            dauerauftraege: dauer, aufschuebe, jetzt: (jetzt || new Date()).toISOString() })}
          dauerListe={dauer}
          onVorbereiten={(a) => stellen(a.satz, { dauerId: a.id })}
          onNeu={dauerNeu} onStand={dauerStand} person={kontext && kontext.person ? kontext.person.name : null} onKonto={(v) => stellen(v.satz, { vorbereitung: v })} />
      ) : null}

      {voll && reiter === "favoriten" ? (
        <div className="ja-liste" data-anker="assistent.favoriten">
          {favoriten === null ? <p className="ja-stumm">{tt("Die Favoriten dieses Geräts sind nicht lesbar.")}</p>
            : !favoriten.length ? <p className="ja-stumm">{tt("Noch kein Favorit. Der Stern an einer Frage merkt sie hier.")}</p>
              : favoriten.map((q) => (
                <div key={q} className="ja-zeile">
                  <button type="button" className="ja-zeile-t" onClick={() => stellen(q)}>{q}</button>
                  <button type="button" className="ja-ic ja-ic-an" title={tt("Favorit entfernen")} aria-label={tt("Favorit entfernen")}
                    onClick={() => stern(q)}><span aria-hidden="true">★</span></button>
                </div>
              ))}
        </div>
      ) : null}

      {voll && reiter === "verlauf" ? (
        <div className="ja-liste" data-anker="assistent.verlauf">
          {verlauf === null ? <p className="ja-stumm">{tt("Der Verlauf dieses Geräts ist nicht lesbar.")}</p>
            : !verlauf.length ? <p className="ja-stumm">{tt("Noch keine Frage auf diesem Gerät.")}</p>
              : (<>
                {verlauf.map((v, i) => (
                  <div key={i} className="ja-zeile">
                    <button type="button" className="ja-zeile-t" onClick={() => stellen(v.text)}>
                      <span>{v.text}</span>
                      {v.saetze && v.saetze[0] ? <small className="ja-zeile-s">{v.saetze[0]}</small> : null}
                    </button>
                  </div>
                ))}
                <button type="button" className="ja-mehr" data-anker="assistent.verlauf-leeren"
                  onClick={() => { const l = verlaufLeeren(sp); if (l) setVerlauf(l); }}>{tt("Verlauf auf diesem Gerät löschen")}</button>
              </>)}
        </div>
      ) : null}

      {gross && reiter === "gespraech" && vierAppsAn() ? <Ankunft app="wily" /> : null}
      {reiter === "gespraech" ? (
        <div className={"ja-faden" + klasse("faden")} data-anker="assistent.faden">
          {gross && !faden.length ? (
            <div className="ja-start">
              <p className="ja-start-t">
                {liste.length
                  ? tt("Womit kann ich dir helfen? Tippe eine Frage, sprich sie ein oder wähle ein Beispiel.")
                  : tt("Für dein Profil sind noch keine Fragen freigeschaltet. Dieser Bereich wächst mit jedem Update.")}
              </p>
            </div>
          ) : null}
          {/* SMART §7.3 — LA RÉPONSE QUI REVIENT. Une question passée à une
              autre stelle revient ici, dans le fil de celui qui l'a posée, et
              pas dans une notification de plus que personne ne relie à rien.
              L'hôte passe ses notifications ; sans elles, rien ne s'affiche,
              et surtout rien ne s'invente. */}
          {relaisAntworten.length ? (
            <div className="ja-relais-zurueck" data-anker="assistent.relais-antwort">
              {relaisAntworten.map((m, i) => (
                <p key={m.id || i} className="ja-relais-zeile">
                  <span className="ja-quelle">{tt("Antwort")}{m.vonLabel ? ` · ${m.vonLabel}` : ""}</span>
                  {" "}{m.text}
                </p>
              ))}
            </div>
          ) : null}
          {faden.map((x, i) => (
            <div key={x.id} className="ja-wechsel">
              {(gross || maModus) && x.briefing && !x.beginnt ? (
                <p className="ja-briefing" data-anker="assistent.briefing">{tt("Das Wichtigste für heute")}</p>
              ) : null}
              {viel && !x.briefing ? (
                <div className="ja-frage" data-anker="assistent.frage" style={voll ? undefined : { paddingInlineEnd: "var(--sp-4)" }}>
                  <span className="ja-frage-t">{x.text}</span>
                  {voll ? <button type="button" className={"ja-ic" + (istFavorit(favoriten, x.text) ? " ja-ic-an" : "")}
                    data-anker="assistent.stern" aria-pressed={istFavorit(favoriten, x.text)}
                    title={tt(istFavorit(favoriten, x.text) ? "Favorit entfernen" : "Als Favorit merken")}
                    aria-label={tt(istFavorit(favoriten, x.text) ? "Favorit entfernen" : "Als Favorit merken")}
                    onClick={() => stern(x.text)}><span aria-hidden="true">{istFavorit(favoriten, x.text) ? "★" : "☆"}</span></button> : null}
                </div>
              ) : null}
              {x.befehl ? (
                <AuftragKarte leicht={zeigen({ ...x, f: x.f || {} }).leicht === true} klar={!(kontext && kontext.drole) && maWorteAn()} befehl={mitRest(x.befehl, x.text)} lauf={x.lauf || null} zurueck={x.zurueck || null} stand={x.stand} busy={laeuft || x.laeuft === true}
                  onJa={() => befehlJa(x)} onNein={() => befehlNein(x)} onWahl={(v) => stellen(v.frage, { bekannt: true, statt: x.id })} onZurueck={() => befehlZurueck(x)} gegen={gegenAuftrag(x)} onGegen={() => befehlGegen(x)} />
              ) : null}
              {x.weiter && x.weiter.length && x.stand === "lauf" ? <WilyWeiter schritte={x.weiter} busy={laeuft} onMachen={(l) => weiterMachen(x, l)} /> : null}
              {/* FEHLER 26 — sous la carte d'un ordre « Öffnen und zeigen », la
                  citation des manuels quand il y en a une (`x.f`). Un ordre
                  sans citation reste exactement ce qu'il était. */}
              {x.befehl && !x.f ? null : ruhig ? <AntwortRuhig eintrag={zeigen(x)} zeit={zeitText(x.zeit)} laeuft={laeuft} kannLesen={kannLesen} spricht={spricht === x.id} onLesen={() => lesen(zeigen(x))} onVorschlag={(_e, v) => vorschlag(x, v)} onGeste={(_e, g) => ausfuehren(x, g)}
                relais={relaisFuer(x)} onRelais={(_e, r) => relaisSenden(x, r)} gehZu={tueren && typeof tueren.gehZu === "function" ? tueren.gehZu : null} verstanden={<VerstandenLeiste eintrag={x} onKorrektur={(neu) => stellen(neu)} />} extra={planKnopf(x)}
                onAendern={(satz) => { setText(satz); const s = ende.current && ende.current.closest(".ja"), feld = s && s.querySelector(".ja-inp"); if (feld) feld.focus(); }} kennzahl={i === faden.length - 1 ? rueckmeldungKennzahl(rueckmeldungen, { profil: kontext && kontext.drole }) : null}
                urteil={zeigtRueckmeldung(x) && !zeigen(x).leicht ? { wert: urteilFuer(rueckmeldungen, x.text, kontext && kontext.drole), geben: (u) => beurteilen(x.text, u, x) } : null} /> : <AntwortPremium Standard={Antwort} eintrag={zeigen(x)} sprache={sprache} laeuft={laeuft} kannLesen={kannLesen}
                spricht={spricht === x.id} onLesen={() => lesen(zeigen(x))} onVorschlag={(_e, v) => vorschlag(x, v)} onGeste={(_e, g) => ausfuehren(x, g)}
                onKorrektur={(neu) => stellen(neu)}
                relais={relaisFuer(x)} onRelais={(_e, r) => relaisSenden(x, r)}
                gehZu={tueren && typeof tueren.gehZu === "function" ? tueren.gehZu : null} />}
              {/* MA-1 25.12 : die zweite Lesart des trainierten Lesers, unter der Antwort (josan:wily_trainiert_1225 ; aus : nichts) */}
              {oderLeser.has(x.text) && oderNeu(oderLeser.get(x.text), x.f).length && !x.denkt && !laeuft && !(oderLeser.get(x.text).schwach && x.befehl && !x.befehl.blockiert) ? <div className="ja-rueck" data-anker="assistent.oder"><p className="ja-quelle">{tt("Oder meinst du")}</p><div className="ja-chips">{oderNeu(oderLeser.get(x.text), x.f).map((s) => <button key={s} type="button" className="ja-chip" data-anker="assistent.vorschlag"
                onClick={() => vorschlag(x, { art: "frage", text: sagbar(s), ersetzen: s })}>{sagbar(s)}</button>)}</div></div> : null}
              {/* G6 · G7 (12.11) — la leçon et le bouton « Verbunden » de l'objet nommé (josan.dimensionen ; AUS : rien). */}
              {!x.befehl && x.e && dimensionenAn() ? <AntwortDimensionen eintrag={x} kontext={kontext} welt={weltJetzt()} fileWelt={fileWeltJetzt() || null}
                lehren={lehren} onGehZu={tueren && typeof tueren.gehZu === "function" ? tueren.gehZu : null} /> : null}
              {vierAppsAn() && i === faden.length - 1 && !laeuft && !x.denkt && !x.briefing ? <WilyFuehrtWeiter eintrag={x} welt={weltJetzt} drole={(kontext && kontext.drole) || ""} gross={gross} /> : null}
              {/* Wortlaut 455, lot F (§9) : une phrase « Plane … » se reconnaît ici
                  et s'ouvre dans le Planungsassistent, en brouillon. Le geste
                  ne paraît que si l'hôte donne la porte de navigation. */}
              {(!ruhig || (x.befehl && !x.f)) && planKnopf(x) ? <div className="ja-gesten" data-anker="assistent.plan-satz">{planKnopf(x)}</div> : null}
              {/* LOT M — le retour se pose sous une REPONSE, jamais sous un
                  refus ni sous une question de precision : on ne demande pas
                  si une porte fermee a ete utile. L indicateur ne parait que
                  sous la derniere, pour ne pas repeter un chiffre a chaque
                  tour du fil. */}
              {!ruhig && zeigtRueckmeldung(x) && !zeigen(x).leicht ? (
                <RueckmeldungLeiste
                  urteil={/* S038-6 : le jugement de CE profil, pas celui du
                             collegue qui a tenu l appareil avant */
                    urteilFuer(rueckmeldungen, x.text, kontext && kontext.drole)}
                  kennzahl={i === faden.length - 1
                    ? rueckmeldungKennzahl(rueckmeldungen, { profil: kontext && kontext.drole })
                    : null}
                  busy={laeuft}
                  onUrteil={(u) => beurteilen(x.text, u, x)} />
              ) : null}
              {laeuft && i === faden.length - 1 ? null : <Falsch eintrag={x} kontext={kontext} welt={weltJetzt} woerter={() => woerterDerWelt(weltBasis())} sofort={viel} onStellen={(satz) => { const g = x.gesagt || x.text; satzDa.current.set("s", g); stellen(satz, { tiefe: 1, zeigt: g, bekannt: true }); }} />}{i === faden.length - 1 ? <LerntFrage paar={lernt.paar} ja={lernt.ja} nein={lernt.nein} /> : null}
              {i === faden.length - 1 && ergebnis ? (
                <p data-anker="assistent.ergebnis" className="ja-ergebnis">
                  {ergebnis.ok
                    ? (ergebnis.art === "meldung"
                      ? (ergebnis.spur === false
                        ? tt("Die Anfrage ist gesendet; die Spur im Verlauf konnte nicht geschrieben werden.")
                        : tt("Die Anfrage ist gesendet und im Verlauf vermerkt."))
                      : null)
                    : tt(ergebnis.refus ? ergebnis.refus.text : "")}
                </p>
              ) : null}
            </div>
          ))}
          <span ref={ende} />
        </div>
      ) : null}

      {zustimmung ? (
        <div className="ja-zustimmung" data-anker="assistent.zustimmung" role="dialog" aria-label={tt("Spracheingabe erlauben")}>
          <p>{ohr === "de" && aufGeraet(ohr) && ohrFrageOffen(sp) ? tt("Wily hört dir über unseren Server und Cloudflare zu. Deine Aufnahme wird dort nicht aufbewahrt.") : aufGeraet(ohr) ? tt("Deine Stimme wird auf diesem Gerät erkannt. Nur wenn das nicht geht, hilft der Dienst deines Browsers; er kann die Aufnahme an seinen Anbieter senden. Die Erlaubnis gilt nur für dieses Gerät und lässt sich zurücknehmen.") : tt("Für die Spracheingabe nutzt dein Browser seinen eigenen Dienst; er kann die Aufnahme an seinen Anbieter senden. Wily selbst sendet nichts. Die Erlaubnis gilt nur für dieses Gerät und lässt sich zurücknehmen.")}</p>{ohrWahl.kann ? <OhrSprache ohr={ohr} waehlen={ohrWahl.waehlen} /> : null}
          <div className="ja-gesten">
            <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.zustimmung-ja" onClick={() => erlauben(ohr === "de" && aufGeraet(ohr) && ohrFrageOffen(sp) ? true : null)}>{tt("Erlauben")}</button>{ohr === "de" && aufGeraet(ohr) && ohrFrageOffen(sp) ? <button type="button" className="ja-btn" data-anker="assistent.zustimmung-geraet" onClick={() => erlauben(false)}>{tt("Nur auf diesem Gerät")}</button> : null}
            <button type="button" className="ja-btn" onClick={() => setZustimmung(false)}>{tt("Nicht jetzt")}</button>
          </div>
        </div>
      ) : null}

      {reiter === "gespraech" && liste.length && (ruhig ? !text && !faden.some((x) => !x.briefing || x.beginnt) : !gross || !faden.length || !text) ? (
        gross ? (
          <div className="ja-chips ja-beispiele" data-anker="assistent.beispiele">
            {liste.filter((id) => FRAGEN[id]).slice(0, ruhig ? 3 : undefined).map((id) => (
              <button key={id} type="button" className="ja-chip" data-anker="assistent.beispiel" onClick={() => stellen(tt(beispielSatz(id, weltBasis)))}>
                {tt(beispielSatz(id, weltBasis))}
              </button>
            ))}
          </div>
        ) : maModus ? (
          <div className="ja-chips ja-beispiele" data-anker="assistent.beispiele">
            {MA_BEISPIELE.map((b) => (
              <button key={b.id} type="button" className="ja-chip" data-anker="assistent.beispiel" data-beispiel={b.id} onClick={() => stellen(tt(b.satz))}>
                {tt(b.satz)}
              </button>
            ))}
          </div>
        ) : null
      ) : null}
      {reiter === "gespraech" && wenigerHier.length ? (
        <p className="ja-hinweis" data-anker="assistent.lernen.weniger">
          {tt("Weniger davon, weil du")} {LERNEN_SCHWELLE}× {tt("Nein gesagt hast")}:{" "}
          {wenigerHier.map((id) => (
            <span key={id} data-familie={id}>
              {tt(beispielSatz(id, weltBasis))}{" "}
              <button type="button" className="ja-btn" data-anker="assistent.lernen.rueckgaengig" onClick={() => lernenRueckgaengig(id)}>{tt("Rückgängig")}</button>{" "}
            </span>
          ))}
        </p>
      ) : null}
      {reiter === "gespraech" ? <GelerntHost profil={lernProfil} drole={lernProfil} wo="wily" /> : null}

      <div className={"ja-eingabe" + klasse("eingabe")}><JosanHoert an={hoert} laedt={laedt} mb={ladeMb} text={text} frage={viel || !letzte ? null : letzte.id} />
        <input id="assistent-eingabe" className="inp ja-inp" data-anker="assistent.eingabe" onFocus={() => zwillingWaermen(kontext)}
          value={text} placeholder={laedt != null ? ladeWort(laedt) : hoert ? tt("Ich höre zu …") : eingabePh} ref={eingabeFeld} title={hoert ? undefined : eingabeTitel}
          aria-label={tt("Frage an Wily")}
          onChange={(ev) => { nichtGleich(); setText(ev.target.value); }}
          onKeyDown={(ev) => { if (ev.key === "Enter") jetztFragen(); }} />
        {genauer ? <small data-anker="assistent.genauer" role="status" style={{ alignSelf: "center", whiteSpace: "nowrap" }}>{tt(ohrBereit(sp) ? "Wily hört zu …" : "Wily hört genauer hin …")}</small> : null}
        {kannDiktieren ? (
          <button type="button" className={"ja-ic ja-ic-gross" + (hoert ? " ja-ic-an" : "")} data-anker="assistent.mikro"
            aria-pressed={hoert} title={tt(hoert ? "Aufnahme beenden" : "Frage einsprechen")}
            aria-label={tt(hoert ? "Aufnahme beenden" : "Frage einsprechen")} onClick={mikro}>
            <span aria-hidden="true"><LinienIcon name={hoert ? "stopp" : "mikro"} size={18} /></span>
          </button>
        ) : null}
        <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.fragen"
          disabled={!String(text).trim()} onClick={jetztFragen}>{tt("Fragen")}</button>
      </div>{ohrWahl.kann && kannDiktieren && !ohrWahl.offen ? <OhrSprache ohr={ohr} waehlen={ohrWahl.merken} stumm={hoert || genauer} /> : null}
      {/* Clause 458 : LA VOIX DIT POURQUOI ELLE SE TAIT. Avant, `vorlesen`
          rendait false et l'écran ne montrait rien : le bouton paraissait
          mort et personne ne pouvait rapporter autre chose que « ça ne
          marche pas ». Le motif vient de la porte, nommé, jamais deviné. */}
      {stimmFehler ? (
        <p className="ja-hinweis" role="alert" data-anker="assistent.stimme-fehlt">
          {tt(STIMME_TEXT[stimmFehler] || "Das Vorlesen ist nicht möglich.")}
          {stimmCode ? <span data-anker="assistent.stimme-code"> ({stimmCode})</span> : null}
        </p>
      ) : null}
      {zweitFehlt ? (
        <p className="ja-hinweis" data-anker="assistent.zweit-laden" role="status">
          {zweitFehlt.anteil == null
            ? <><button type="button" className="ja-btn" data-anker="assistent.zweit-laden-knopf" onClick={zweitHolen}>{tt("Genaues Hören für lange Sätze laden")}, {zweitFehlt.mb} MB, {tt("einmal")}</button>{zweitFehlt.fehler ? <span> {tt("Das Laden hat nicht geklappt.")}</span> : null}</>
            : <span>{tt("Das genaue Hören wird geladen")} … {Math.round(zweitFehlt.anteil * 100)} %</span>}
        </p>
      ) : null}
      {stimmeLaden ? (
        <p className="ja-hinweis" data-anker="assistent.stimme-laden" role="status">
          {stimmeLaden.anteil == null
            ? <><button type="button" className="ja-btn" data-anker="assistent.stimme-laden-knopf" onClick={stimmeHolen}>{tt("Wilys Stimme laden")}, {stimmeLaden.mb} MB, {tt("einmal")}</button>{stimmeLaden.fehler ? <span> {tt("Das Laden hat nicht geklappt.")}</span> : null}</>
            : <span>{tt("Wilys Stimme wird geladen")} … {Math.round(stimmeLaden.anteil * 100)} %</span>}
        </p>
      ) : null}
      <p className="ja-fuss" title={tt("Erkennung in der App; unverstandene Sätze formuliert eine KI um. Die Antwort entsteht aus den Daten der App.")}>
        {tt("Antworten aus den Daten der App. Unklare Sätze formuliert eine KI um.")}
      </p>
    </section>
  );
}
