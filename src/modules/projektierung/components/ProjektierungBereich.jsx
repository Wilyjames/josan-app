// ============================================================
//  PROJEKTIERUNG · L'ÉCRAN
//
//  Ordre du propriétaire (16.11.2026) : sur un SiPla, déterminer et faire la
//  Projektierung automatiquement ; le tout relié au Wochenplan et à l'app ;
//  toutes les voies, toutes les mesures, tous les équipements.
//
//  L'écran ne calcule rien : il dépose le PDF, appelle le lecteur, le modèle
//  et les règles, et montre ce qui en sort. Le PDF est lu DANS le navigateur :
//  il ne part vers aucun service, et il n'est pas gardé (il porte des noms).
//
//  Tout passe par le DOSSIER (dossier.js) : ce que le planificateur saisit,
//  règle ou acquitte y laisse une ligne, et la feuille ne sort qu'après le
//  contrôle par une deuxième personne (DossierAblauf.jsx).
//
//  Chaque changement du dossier est enregistré (repository.js) : l'un après
//  l'autre, avec l'état lu, de sorte qu'un dossier changé entre-temps par
//  quelqu'un d'autre n'est jamais écrasé — l'écran le dit et ne réécrit plus.
//  Le PDF, lui, n'est jamais enregistré.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import { ProjektierungZwillingPanel } from "../../zwillingRegler/verhalten/ProjekteZwilling.jsx";   /* Z1 F5b (13.12) : Bedarf aus dem Sicherungsplan gegen die Vorplanung, clé zwilling:modul_verhalten_1213 (AUS : rien) */
import ModulKopf from "../../gemeinsam/ModulKopf.jsx";
import { bereichVonSeg, bereichZiel } from "../../gemeinsam/modulBereiche.js"; import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   /* n°1058-c · ui:entete_alle_1123 */
import { Schritte } from "./Schritte.jsx";
import { FunktionenVerzeichnis } from "./FunktionenVerzeichnis.jsx";
import UnterschriftenAbschnitt from "./UnterschriftenAbschnitt.jsx";
import { FUNKTIONEN } from "../ergebnis.js";
import ErgebnisSeite from "./ErgebnisSeite.jsx";
import PersonalMaterialSeite from "./PersonalMaterialSeite.jsx";
import { dateiSpeichern, letzteProjektierung, personalMaterial, standWort, pdfZeigen } from "../ergebnis.js"; import { fuenfMaengelAn } from "../../../lib/fuenfMaengel.js";   // M9 (01.12) : pdfZeigen dans l'import existant, réserve M3 (5) ; ui:fuenf_maengel_1201 (hier : import { pdfZeigen } séparé)
import "../projektierung.css";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { mitPdfWorker, pdfWorkerVorwaermen } from "../pdfWorker.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { siplaSeiten } from "../siplaLesen.js";
import { siplaModell } from "../siplaModell.js";
import { ZUSTAND, alsVorlageUebernehmen, ausgabeStatus, blattOptionen, blattWertSetzen, unterschriftSetzen, dossierAnlegen, lageplanDateiSetzen, modellErsetzen, neueLesungUebernehmen, zeichnungenSetzen, modellMitKorrekturen, offenVorPruefung, optionSetzen, planVon } from "../dossier.js";
import { mitAntwort, nachAntwort } from "../wochenplanAntwort1224.js"; import { wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js";
import { ANGABEN_REITER, ZIEL_ART, hinweisZiel } from "../hinweisZiel.js";
import { faAbschnitt1An, faNurAbschnitt1An, lfAbschnitt1An, heuteZuTunAn, hinweisBearbeitenAn, lageplanBehaltenAn, lageplanHausAn, lesungErweitertAn, materialHausregelnAn, neueFassungAn, unterschriftenAn } from "../schalter.js";
import MaterialHausregeln from "./MaterialHausregeln.jsx";
import { hinweisText } from "../hinweisText.js";
import { schichtenZumPlan, wochenplanMutator } from "../wochenplan.js";
import { kmSpanne, kmText } from "../schema.js";
import { PARAMETER } from "../regelwerk.js";
import { materialAufgabeAbgleichen } from "../materialAufgabe1225.js";
import { planBedarfAn } from "../planBedarf1225.js";
import { PROJEKTIERUNG_DOSSIER_PRAEFIX, dossierIdNeu, projektierungRepository } from "../repository.js";
import { berlinZeit } from "../../../lib/dates.js";
import DossierAblauf from "./DossierAblauf.jsx";
import SystemAbschnitt from "./SystemAbschnitt.jsx";
import WeitereAbschnitt from "./WeitereAbschnitt.jsx";
import LageplanAbschnittHeute from "./LageplanAbschnitt.jsx";
import LageplanAbschnittVorher from "../lageplanVorher/LageplanAbschnitt.jsx";
import LfBereich from "./LfBereich.jsx";
import { ZahlFeld } from "./felder.jsx";

const REIHEN = [
  ["sperrung", "Sperrung"], ["festeAbsperrung", "Feste Absperrung"], ["raeumzeit", "Räumzeit [s]"],
  ["zuschlag", "Sicherheitszuschlag [s]"], ["frist", "Sicherheitsfrist [s]"], ["annaeherungsstrecke", "Annäherungsstrecke [m]"],
  ["signal", "Warnsignal"], ["arbeitsunterbrechung", "Arbeitsunterbrechung"],
];
// Les réglages offerts à l'écran : [paramètre, libellé]. Les autres gardent
// leur valeur par défaut ; tous sont décrits, avec leur source, dans regelwerk.js.
const REGEL_ZAHLEN = [
  ["sicherheitszuschlagS", "Sicherheitszuschlag [s]"], ["raeumzeitAglS", "Räumzeit im gewarnten Arbeitsgleis [s]"],
  ["raeumzeitNglS", "Räumzeit im Nachbargleis [s]"], ["abstandWarngeberM", "Abstand der Warngeber [m]"],
  ["faElementLaengeM", "Feste Absperrung: Länge eines Elements [m]"], ["faUeberstandM", "Feste Absperrung: Überstand je Seite [m]"],
];
const REGEL_WAHLEN = [
  ["asVerfahren", "Ermittlung der Annäherungsstrecke"], ["laVerfahren", "Herabgesetzte Geschwindigkeit gilt"], ["einschaltungWahl", "Einschaltung, wenn die BzS sie offen lässt"],
];
const REGEL_SCHALTER = [
  ["maschineneigeneWarnanlage", "Maschineneigene Warnanlage im nicht gesperrten Gleis (150 m mehr)"],
  ["handschalterVerlaengerung", "Handschalter im nicht gesperrten Gleis (150 m mehr)"],
];
const WAHL_WORT = {
  tabelle: "nach amtlicher Tabelle", stufe: "nächste Stufe von 20 km/h, dann Formel", formel: "genaue Geschwindigkeit, Formel",
  durchgehend: "auf der ganzen Annäherungsstrecke", arbeitsstelle: "nur an der Arbeitsstelle (Langsamfahrstelle)",
  handschalter: "Sicherungsposten mit Handschalter", technisch: "technische Detektion", posten: "Sicherungsposten ohne Warnsystem",
};
const WAHL_WERTE = { asVerfahren: PARAMETER.asVerfahren.werte, laVerfahren: PARAMETER.laVerfahren.werte, einschaltungWahl: ["handschalter", "technisch", "posten"] };
const HERKUNFT_WORT = ["Standard", "Vorgabe des Hauses", "aus dem Plan gelesen", "hier eingestellt"];
const REFUS_SATZ = {
  wert_ausserhalb_regel: "Dieser Wert liegt außerhalb der Grenzen der Regel und wurde nicht übernommen.",
  akteur_fehlt: "Ohne den Namen des Bearbeiters wird nichts in das Dossier eingetragen.",
  feld_unbekannt: "Diese Angabe gehört nicht zum Dossier.",
  wert_ungueltig: "Dieser Wert ist ungültig und wurde nicht übernommen.",
};
// Ce que l'enregistrement refuse, dit à l'écran. Le dossier reste alors dans la page.
const SPEICHER_SATZ = {
  konflikt: "Dieses Dossier wurde inzwischen an anderer Stelle geändert. Es wird hier nicht mehr gespeichert, bitte neu öffnen.",
  nicht_frisch_gelesen: "Der Speicher ist gerade nicht erreichbar, das Dossier wurde nicht gespeichert.",
  keine_berechtigung: "Dieses Profil darf Projektierungen nicht speichern.",
  zu_gross: "Das Dossier ist zu groß und wurde nicht gespeichert.",
  nicht_gefunden: "Dieses Dossier gibt es im Speicher nicht mehr.",
  dossier_unlesbar: "Das gespeicherte Dossier ist nicht lesbar.",
  vier_augen: "Der Server hat abgelehnt: Wer an der Planung mitgearbeitet hat, darf die Planprüfung nicht durchführen.",
  vier_augen_regel: "Der Server hat abgelehnt: Ein geprüfter Plan wird nur in einer neuen Version geändert, geprüft wird nur, was zur Planprüfung gegeben wurde.",
  akteur_fehlt: "Ohne den Namen des Bearbeiters wird nichts in das Dossier eingetragen.",
};
const SPEICHER_UNBEKANNT = "Das Dossier wurde nicht gespeichert.";
// 17.11.2026 · « c'est trop, on est perdu » : trois entrées seulement. Le RÉSULTAT (tout sur un écran :
// téléchargement, dessin, personnel, matériel, Wochenplan, liens avec l'app), le CONTRÔLE avant la sortie,
// et TOUTES LES FONCTIONS, nommées une à une sur une page (FunktionenVerzeichnis.jsx).
// Une fonction sans composant monté, ou sans objet dans ce dossier, ne s'affiche pas.
const BEREICHE = Object.freeze([
  { id: "uebersicht", titel: "Ergebnis", segs: ["uebersicht"] },
  { id: "einsatz", titel: "Personal und Material", segs: ["personal"] },
  { id: "pruefung", titel: "Prüfen und freigeben", segs: ["dossier", ANGABEN_REITER] },
  { id: "werkzeuge", titel: "Alle Funktionen", segs: ["funktionen", ...FUNKTIONEN.flatMap((g) => g.segs)] },
]);
const REITER_WORT = {
  uebersicht: "Ergebnis", personal: "Personal und Material", funktionen: "Alle Funktionen", tabelle: "Tabelle 3.1 · Annäherungsstrecken", dossier: "Prüfen und freigeben", parameter: "Alle Parameter", lesebericht: "Lesebericht", pruefliste: "Prüfliste", rechenweg: "Rechenweg", betra: "Betra und La", regeln: "Rechenregeln",
  system: "Warnsystem und Stückliste", blatt: "Projektierungsblatt und Angaben von Hand", handschalter: "Handschalter", aufbau: "Aufstellplan und Protokolle", akustik: "Akustik",
  weitere: "Weitere Maßnahmen", fa: "Feste Absperrung", fa1: "Abschnitt 1 · Auf- und Abbau Feste Absperrung", sonder: "Sonderfälle", lf: "Lf-Signalisierung",
  lageplan: "Lageplan", streckenband: "Streckenband", wochenplan: "Wochenplan: Schichten und Übernahme", abgleich: "Besetzung vor Schichtbeginn", einweisung: "Einweisung", bedarf: "Material: Reserve, Mengen, Schichten", kalkulation: "Kalkulation",
  unterschrift: "Unterschriften", pdf: "Dossier als PDF", austausch: "Export und Import", versionen: "Versionen", lffrei: "Lf ohne Sicherungsplan", hausregeln: "Rechenregeln des Hauses",
  angaben: "Angaben des Sicherungsplans bearbeiten",
};
const zelle = (v) => (v == null ? "—" : v === "gestrichen" ? "—" : String(v));
import PrueflisteAbschnitt from "./PrueflisteAbschnitt.jsx";
import RechenwegAbschnitt from "./RechenwegAbschnitt.jsx";
import { BetraAbschnitt } from "./BetraAbschnitt.jsx";
import HandschalterAbschnitt from "./HandschalterAbschnitt.jsx";
import AufbauAbschnitt from "./AufbauAbschnitt.jsx";
import BlattEingabenAbschnitt from "./BlattEingabenAbschnitt.jsx";
import AkustikAbschnitt from "./AkustikAbschnitt.jsx";
import LfAbschnitt from "./LfAbschnitt.jsx";
import StreckenbandAbschnitt from "./StreckenbandAbschnitt.jsx";
import BesetzungAbgleich from "./BesetzungAbgleich.jsx";
import EinweisungAbschnitt from "./EinweisungAbschnitt.jsx";
import { BedarfAbschnittMitLager } from "./BedarfAbschnitt.jsx";
import KalkulationAbschnitt from "./KalkulationAbschnitt.jsx";
import AustauschAbschnitt from "./AustauschAbschnitt.jsx";
import ManuellErfassung, { HerkunftMarke } from "./ManuellErfassung.jsx";
import FaAbschnitt from "./FaAbschnitt.jsx";
import FaAbschnitt1 from "./FaAbschnitt1.jsx";
import LfAbschnitt1Frei, { LfAbschnitt1, LfOhneProjektierung } from "./LfAbschnitt1.jsx";
import { istLfAufAbbau } from "../lfAbschnitt1.js";
import SonderAbschnitt from "./SonderAbschnitt.jsx";
import RegelwerkEditor from "./RegelwerkEditor.jsx";
import DossierListe from "./DossierListe.jsx";
import { planBezug } from "../planBezug.js";
import { FA_FALL, faFall } from "../faFall.js";
import FaOhneProjektierung from "./FaOhneProjektierung.jsx";
import { LAGEPLAN_ABLAGE_TEXT, lageplanBehalten, lageplanHolen, lageplanSeitenVon } from "../lageplanAblage.js";
import { DOSSIER_FEHLER_SATZ } from "../hinweisTextDossier.js";
import DossierPdfKnopf from "./DossierPdfKnopf.jsx";
import WochenplanAbschnitt from "./WochenplanAbschnitt.jsx";
import WochenplanTafel from "./WochenplanTafel.jsx";
import HeuteZuTun from "./HeuteZuTun.jsx";
import NeueFassung from "./NeueFassung.jsx";
import { abgleichErgebnisSetzen } from "../abgleichStand.js";
import { istBeispiel } from "../beispiel.js";
import { sprungEintrag, sprungNehmen } from "../sprung.js";
import ParameterAbschnitt from "./ParameterAbschnitt.jsx";
import { bedarfVon as materialVon } from "../bedarf.js";
import { bedarfVon as personalVon } from "../besetzung.js";
import { bedarfListen } from "../dossierPdfTeile.js";
import { bedarfPdf } from "../dossierPdf.js";
import LeseberichtAbschnitt from "./LeseberichtAbschnitt.jsx";
import KiHilfeEinstellung from "./KiHilfeEinstellung.jsx";
import { STANDARD_PROFIL, profilVon } from "../systeme.js";
import VersionVergleich from "./VersionVergleich.jsx";
import { blattAblegen } from "../ablage.js";
import { streckenbandPdf } from "../streckenbandPdf.js";
import { protokolle as protokolleVon } from "../protokolle.js";
import { protokollePdf } from "../protokollePdf.js";
import { einweisungSeiten } from "../einweisungPdf.js";
import { einweisungenFuerSchichten } from "../einweisung.js";
import { lfBerechnen } from "../lfAusPlan.js";
import { weitereListenVon } from "../bedarfGesamt.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { frage } from "../../../lib/frage.js"; import { dossierZurNummer } from "../verbindung.js"; import { speicherFehlerVon } from "../speicherFehler.js"; import { pontEnde } from "../../../lib/vernetzung/pontHoerer.js";   // LOT 60 (vernetzung:pont_1218)
const jetzt = () => new Date().toISOString();
const KEIN_HAUS = Object.freeze({});

// Le matériel et le personnel en un coup d'œil, dès qu'un plan est calculé.
const HAUPT_FAMILIEN = ["warnsystem", "festeAbsperrung", "feste_absperrung", "signalisierung", "posten"];
export function BedarfKurz({ bedarf, onBedarf }) {
  const { personal, material } = bedarfListen(bedarf.personal, bedarf.material);
  const haupt = [...material.filter((x) => HAUPT_FAMILIEN.includes(x.familie)), ...material.filter((x) => !HAUPT_FAMILIEN.includes(x.familie))]
    .filter((x) => x.gesamt != null).slice(0, 8);
  const offen = material.filter((x) => x.gesamt == null).length;
  return (
    <section className="sec" data-anker="projektierung-bedarf-uebersicht">
      <div className="sec-h"><span className="sec-n">📦</span><span className="sec-t">{tt("MATERIAL- UND PERSONALBEDARF")}</span>
        <div className="sec-act no-print"><button className="linkbtn" data-anker="projektierung-bedarf-oeffnen" onClick={onBedarf}>{tt("Ganze Liste")}</button></div></div>
      <div className="sec-b">
        <div className="table-scroll"><table className="tbl"><thead><tr><th>{tt("Personal je Schicht")}</th><th className="r">{tt("Anzahl")}</th><th>{tt("Material")}</th><th className="r">{tt("Menge")}</th></tr></thead>
          <tbody>{Array.from({ length: Math.max(personal.length, haupt.length, 1) }, (_, i) => {
            const r = personal[i]; const x = haupt[i];
            return <tr key={i}>
              <td>{r ? tt(r.wort) : i === 0 ? <span className="fns">{tt("kein Sicherungspersonal")}</span> : ""}</td>
              <td className="r tnum b">{r ? (r.anzahl == null ? tt("Angabe fehlt") : `${r.anzahl}${r.offen ? " +" : ""}`) : ""}</td>
              <td>{x ? tt(x.bezeichnung) : i === 0 ? <span className="fns">{tt("kein Material berechnet")}</span> : ""}</td>
              <td className="r tnum b">{x ? `${String(x.gesamt).replace(".", ",")} ${tt(x.einheit)}` : ""}</td></tr>;
          })}</tbody></table></div>
        {offen > 0 && <div className="hint"><span className="kf-chip orange">{tt("Angabe fehlt")}</span>{" "}{offen} {tt(offen === 1 ? "Position ohne berechnete Menge, in der ganzen Liste einzutragen." : "Positionen ohne berechnete Menge, in der ganzen Liste einzutragen.")}</div>}
      </div>
    </section>
  );
}

/** Le Lageplan du jour, ou celui d'avant gardé mot pour mot (clé projektierung:lageplan_haus_1117, éteinte par défaut). */
function LageplanAbschnitt(props) {
  return lageplanHausAn() ? <LageplanAbschnittHeute {...props} /> : <LageplanAbschnittVorher {...props} />;
}

export default function ProjektierungBereich({ data, toast, oeffneZiel, akteur: akteurName, drole, firma, updateWeek: updateWeekRoh, wocheFertig = null, qualis, heute, verf, antraege }) {
  const updateWeek = useMemo(() => mitAntwort(updateWeekRoh, wocheFertig, (data && data.weeks) || []), [updateWeekRoh, wocheFertig, data]);   // P1 24.12 : « übernommen » quand le serveur a la semaine
  const [dossier, setDossierState] = useState(null);
  // Le dossier d'à présent : un geste qui a attendu (envoi d'un fichier, enregistrement) part de lui, jamais de celui d'avant.
  const dossierJetzt = useRef(null);
  function setDossierRoh(d) { dossierJetzt.current = d; setDossierState(d); }
  const [haus, setHaus] = useState(KEIN_HAUS);
  const [liste, setListe] = useState([]); const [listeNichtGelesen, setListeNichtGelesen] = useState(false);   // audit modA 08.12 : une liste illisible ne se lit plus « Noch keine Projektierung gespeichert. »
  const [speicher, setSpeicherState] = useState({ fehler: null, stand: null });
  const speicherFehler = useRef(null);   // le même refus, lisible après un await
  function setSpeicher(s) { speicherFehler.current = s.fehler; setSpeicherState(s); }
  const [pruefMeldung, setPruefMeldung] = useState(null);   // une Planprüfung non enregistrée : le dossier est resté « zur Prüfung »
  const pruefungLaeuft = useRef(false);
  const [manuell, setManuell] = useState(null);
  const [hausVersion, setHausVersion] = useState(0); const [hausNichtGelesen, setHausNichtGelesen] = useState(false); const [hausGelesen, setHausGelesen] = useState(false);   // audit modA 08.12 : réglages de la maison illisibles → l'écran le dit
  const [vorlage, setVorlage] = useState(null);
  const [reiter, setReiter] = useState("uebersicht");
  const [fokusGleis, setFokusGleis] = useState(null);   // la voie à montrer en arrivant sur « Prüfen und freigeben »
  const dateiFeld = useRef(null);
  const stand = useRef(null);
  const kette = useRef(Promise.resolve());
  const [datei, setDatei] = useState(null);
  // La page du Lageplan gardée avec le dossier (clé lageplan_behalten) : `auszug` dit que `datei` est cette page, pas le plan entier.
  const [auszug, setAuszug] = useState(false);
  const [behaltenLaeuft, setBehaltenLaeuft] = useState(false);
  const [lesung, setLesung] = useState(null);
  const [liest, setLiest] = useState(false);
  const [zieht, setZieht] = useState(false);
  const akteur = useMemo(() => {
    const name = akteurPerson(akteurName) || akteurPerson(verlaufAkteur());
    return name ? { id: name, name } : null;
  }, [akteurName]);
  const weeks = useMemo(() => (data && Array.isArray(data.weeks) ? data.weeks : []), [data]);
  const plan = useMemo(() => (dossier ? planVon(dossier, { haus }) : null), [dossier, haus]);
  const m = useMemo(() => (dossier ? modellMitKorrekturen(dossier.modell, dossier.korrekturen) : null), [dossier]);
  const schichten = useMemo(() => (dossier ? schichtenZumPlan(weeks, dossier.modell.kopf) : null), [weeks, dossier]);
  const optionen = useMemo(() => (dossier && dossier.optionen) || {}, [dossier]);
  const zeichnungen = (dossier && dossier.zeichnungen) || {};
  // Les chiffres qu'on cherche d'abord, en tête du dossier.
  const kennzahlen = useMemo(() => {
    if (!plan) return null;
    const as = plan.blaetter.flatMap((b) => [b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM]).filter((x) => typeof x === "number");
    return {
      asMax: as.length ? Math.max(...as) : null, blaetter: plan.blaetter.length,
      warngeber: plan.blaetter.reduce((s, b) => s + (b.warngeber ? b.warngeber.gesamt : 0), 0),
      offen: offenVorPruefung(dossier, { haus }).length,
    };
  }, [plan, dossier, haus]);
  // L'état de ce qui sort : « Entwurf » seulement tant qu'un Hinweis reste ouvert (ausgabeStatus.js).
  const ausgabe = useMemo(() => (dossier ? ausgabeStatus(dossier, { haus }) : null), [dossier, haus]);
  const mitSystem = Boolean(plan) && plan.blaetter.some((b) => b.blattArt === "warnsystem");
  async function listeLaden() {
    try { const r = await projektierungRepository.auflisten(); if (!r.fehler) setListe(r.eintraege || []); setListeNichtGelesen(!!r.fehler || r.frisch === false); } catch { setListeNichtGelesen(true); /* la liste reste celle d'avant, et l'écran le dit */ }
  }
  // Au montage : le lecteur de PDF se prépare (bibliothèque et worker), pour que la première lecture ne l'attende pas.
  useEffect(() => {
    const t = setTimeout(() => { pdfWorkerVorwaermen(pdfjsLaden); }, 400);
    return () => clearTimeout(t);
  }, []);
  // Au montage : les dossiers enregistrés et les réglages de la maison.
  useEffect(() => {
    let lebt = true;
    (async () => {
      try {
        const [l, r] = await Promise.all([projektierungRepository.auflisten(), projektierungRepository.regelwerkLesen()]);
        if (!lebt) return;
        if (!l.fehler) setListe(l.eintraege || []); setListeNichtGelesen(!!l.fehler || l.frisch === false);
        // Arrivée par un lien de l'app (puce d'une Schicht, cloche) : le dossier demandé s'ouvre.
        const sprung = l.fehler ? null : sprungEintrag(sprungNehmen(), l.eintraege);
        // Sans lien : le dossier qu'on avait ouvert avant de passer au Wochenplan (ou ailleurs) se rouvre.
        const gemerkt = !sprung && !l.fehler ? (l.eintraege || []).find((e) => e.id === letzteProjektierung.lesen()) : null;
        const zielId = sprung ? sprung.id : gemerkt ? gemerkt.id : null;
        const d = zielId ? await projektierungRepository.laden(zielId) : null;
        if (!lebt) return;
        hausUebernehmen(r);
        if (d && !d.fehler && d.dossier) { stand.current = d.stand; setSpeicher({ fehler: null, stand: d.stand }); setDossierRoh(d.dossier); await lageplanSeiteLaden(d.dossier); }
        else if (d && d.fehler && toast) toast(tt(SPEICHER_SATZ[d.fehler] || SPEICHER_UNBEKANNT));
      } catch { if (lebt) { setListeNichtGelesen(true); setHausNichtGelesen(true); } /* sans stockage, l'écran calcule quand même — et ne dit plus « aucune » */ }
    })();
    return () => { lebt = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- une seule fois, au montage

  // Le dossier ouvert est retenu le temps de la session : on y revient après un détour par le Wochenplan.
  const offenId = dossier ? dossier.id : null;
  useEffect(() => { if (offenId) letzteProjektierung.merken(offenId); }, [offenId]);

  function hausUebernehmen(r) {
    if (!r.fehler && r.werte && Object.keys(r.werte).length) setHaus(r.werte);
    if (!r.fehler && r.version != null) setHausVersion(r.version);
    const gelesen = !r.fehler && r.frisch !== false;
    setHausNichtGelesen(!gelesen); setHausGelesen(gelesen);
  }
  /** Les Rechenregeln de la maison n'ont pas pu être lues : on réessaie, sans recharger la page. */
  async function hausNeuLesen() {
    try { hausUebernehmen(await projektierungRepository.regelwerkLesen()); } catch { setHausNichtGelesen(true); setHausGelesen(false); }
  }

  /** La page gardée du Lageplan se charge d'elle-même : le fichier n'a pas à être re-choisi. Sans clé, rien n'est lu. */
  async function lageplanSeiteLaden(d) {
    if (!lageplanBehaltenAn() || !d || !d.lageplanDatei) return;
    const g = await lageplanHolen(d.lageplanDatei);
    const jetztOffen = dossierJetzt.current;
    if (!jetztOffen || jetztOffen.id !== d.id) return;
    if (g.fehler) { if (toast) toast(tt(LAGEPLAN_ABLAGE_TEXT[g.fehler])); return; }
    setDatei(new File([g.bytes], g.name, { type: "application/pdf" })); setLesung({ unklar: 0, seitenzahl: g.seitenzahl }); setAuszug(true);
  }

  /** Quitter un dossier dont la dernière saisie n'est pas enregistrée : la question d'abord. */
  async function darfVerlassen() {
    await kette.current;
    if (!dossierJetzt.current || !speicherFehler.current) return true;
    return frage({ titel: tt("Nicht gespeicherte Eingaben verwerfen?"), gefahr: true, okLabel: tt("Verwerfen"),
      text: tt("Die letzten Eingaben in diesem Dossier sind nicht gespeichert. Beim Verlassen gehen sie verloren."),
      details: tt(SPEICHER_SATZ[speicherFehler.current] || SPEICHER_UNBEKANNT) });
  }

  /** Ändern sich im Wochenplan Tag oder Ort des offenen Plans, ändert sich die Aufgabe « Material bereitstellen » mit ; das Öffnen allein schreibt nichts (materialAufgabe1225.js). */
  const materialTage = useRef(null), tageKey = dossier && schichten ? `${dossier.id}|${schichten.schichten.map((s) => `${s.datum} ${s.baustelle}`).join(",")}` : "";
  useEffect(() => {
    const war = materialTage.current; materialTage.current = tageKey; if (!tageKey || !war || war === tageKey || war.split("|")[0] !== tageKey.split("|")[0] || !planBedarfAn()) return;
    const id = dossier.id; kette.current = kette.current.then(async () => { const l = await projektierungRepository.auflisten().catch(() => null), eintrag = l && l.eintraege.find((e) => e.id === id); if (eintrag) await materialAufgabeAbgleichen({ eintrag, weeks, rolle: drole || null }); });
  }, [tageKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  /** Le dossier change : il se montre tout de suite et s'enregistre à la suite des précédents.
   *  Exception : une Planprüfung ne se montre « geprüft » qu'une fois enregistrée (le serveur juge les quatre yeux). */
  function setDossier(neu) {
    if (!neu) { setDossierRoh(neu); return; }
    const vorher = dossierJetzt.current;
    if (pruefungLaeuft.current) { if (toast) toast(tt("Die Planprüfung wird gerade gespeichert. Bitte einen Moment warten.")); return; }
    const kontrolle = neu.zustand === ZUSTAND.GEPRUEFT && Boolean(vorher) && vorher.id === neu.id && vorher.zustand === ZUSTAND.ZUR_PRUEFUNG;
    if (kontrolle) pruefungLaeuft.current = true; else setDossierRoh(neu);
    setPruefMeldung(null);
    kette.current = kette.current.then(async () => {
      let fehler = null;
      try {
        const r = await projektierungRepository.speichern({ dossier: neu, stand: stand.current, akteur, rolle: drole || null, weeks: data && Array.isArray(data.weeks) ? data.weeks : null });
        if (r.fehler) fehler = r.fehler;
        else {
          stand.current = r.stand;
          setSpeicher({ fehler: null, stand: r.stand });
          if (r.materialFehlt && toast) toast(tt("Der Plan ist gespeichert. Die Aufgabe für das Material ließ sich nicht anlegen. Beim nächsten Speichern versucht es die App noch einmal."));
          if (kontrolle) setDossierRoh(neu);
          if (!r.unveraendert) listeLaden();
        }
      } catch (e) { fehler = speicherFehlerVon(e); }
      if (kontrolle) pruefungLaeuft.current = false;
      if (!fehler) return;
      // Une Planprüfung refusée laisse à l'écran ce qui est rangé : rien n'est perdu, rien n'est « geprüft ».
      if (kontrolle) { setPruefMeldung(fehler); if (toast) toast(`${tt("Die Planprüfung wurde nicht gespeichert.")} ${tt(SPEICHER_SATZ[fehler] || SPEICHER_UNBEKANNT)}`); }
      else setSpeicher({ fehler, stand: stand.current });
    });
  }

  async function oeffnen(id) {
    if (!await darfVerlassen()) return;
    try {
      const r = await projektierungRepository.laden(id);
      if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); listeLaden(); return; }
      stand.current = r.stand;
      setSpeicher({ fehler: null, stand: r.stand });
      setPruefMeldung(null);
      setDossierRoh(r.dossier); setDatei(null); setLesung(null); setAuszug(false);
      await lageplanSeiteLaden(r.dossier);
    } catch { if (toast) toast(tt(SPEICHER_SATZ.nicht_frisch_gelesen)); }
  }
  /** Garde la page du Lageplan (celle qu'on regarde, et celles des dessins) au magasin de fichiers ; le dossier n'en porte que le renvoi. */
  async function lageplanSeiteBehalten(seite) {
    if (!dossier || !datei || auszug || behaltenLaeuft) return;
    setBehaltenLaeuft(true);
    try {
      const seiten = [...new Set([...lageplanSeitenVon(dossier, dossier.modell), ...(Number.isInteger(seite) ? [seite] : [])])];
      const r = await lageplanBehalten({ pdfLib: await import("pdf-lib"), planBytes: await datei.arrayBuffer(), dossier, seiten, zeit: jetzt() });
      if (r.fehler) { if (toast) toast(tt(LAGEPLAN_ABLAGE_TEXT[r.fehler])); return; }
      // L'envoi a pris du temps : ce qui a été saisi pendant ce temps reste, et un autre dossier ouvert entre-temps ne reçoit rien.
      const offen = dossierJetzt.current;
      if (!offen || offen.id !== dossier.id) { if (toast) toast(tt("Das Dossier wurde inzwischen geschlossen: Die Lageplan-Seite ist nicht zugeordnet.")); return; }
      const d = lageplanDateiSetzen(offen, { zeiger: r.zeiger, akteur, zeit: jetzt() });
      if (d.fehler) { if (toast) toast(tt(DOSSIER_FEHLER_SATZ[d.fehler] || REFUS_SATZ[d.fehler] || hinweisText(d.fehler))); return; }
      setDossier(d.dossier);
      if (toast) toast(tt("Die Lageplan-Seite ist mit der Projektierung gespeichert.")); pontEnde("D2.projektierung.planLesen", String(d.dossier.id || ""));   // LOT 60 : le pont (clé AUS : rien)
    } finally { setBehaltenLaeuft(false); }
  }
  async function lageplanSeiteEntfernen() {
    if (!dossier || !dossier.lageplanDatei || behaltenLaeuft) return;
    const d = lageplanDateiSetzen(dossierJetzt.current, { zeiger: null, akteur, zeit: jetzt() });
    if (d.fehler) { if (toast) toast(tt(DOSSIER_FEHLER_SATZ[d.fehler] || REFUS_SATZ[d.fehler] || hinweisText(d.fehler))); return; }
    setDossier(d.dossier);
    // Seul le renvoi part : le fichier reste au magasin (lageplanAblage.js).
    if (auszug) { setDatei(null); setLesung(null); setAuszug(false); }
  }
  const imEntwurf = Boolean(dossier) && dossier.zustand === ZUSTAND.ENTWURF;
  const gesperrt = !imEntwurf;

  /** Un réglage du dossier. Rend `false` quand le dossier refuse (borne d'une règle, pas d'acteur). */
  function setzen(feld, wert) {
    const r = optionSetzen(dossierJetzt.current, { feld, wert, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); return false; }
    setDossier(r.dossier);
    return true;
  }

  /**
   * Le formulaire du Sicherungsplan, ouvert sur le dossier (17.11.2026) : le plan corrigé ou complété
   * remplace le plan lu, dans le même dossier (dossier.js `modellErsetzen`) ; le rapport de lecture reste.
   */
  function angabenFertig(modell, wahl) {
    const lesungAlt = dossier.modell && dossier.modell.lesung;
    const r = modellErsetzen(dossierJetzt.current, { modell: lesungAlt ? { ...modell, lesung: lesungAlt } : modell, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || DOSSIER_FEHLER_SATZ[r.fehler] || hinweisText(r.fehler))); return; }
    let d = r.dossier;
    for (const [feld, wert] of Object.entries(wahl || {})) { const o = optionSetzen(d, { feld, wert, akteur, zeit: jetzt() }); if (!o.fehler) d = o.dossier; }
    setDossier(d);
    if (toast) toast(tt("Die Angaben des Sicherungsplans sind übernommen."));
    setReiter("dossier");
  }

  /** Une ligne du cadre des signatures de la feuille : Firma, Name, Datum, Unterschrift (clé `projektierung:unterschriften`). */
  function unterschrift(rolle, werte) {
    const r = unterschriftSetzen(dossierJetzt.current, { rolle, werte, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || DOSSIER_FEHLER_SATZ[r.fehler] || hinweisText(r.fehler))); return false; }
    if (r.dossier !== dossierJetzt.current) setDossier(r.dossier);
    return true;
  }

  /** Une saisie à la main sur une feuille (champ « en noir ») ; `undefined` rend la valeur du système. */
  function blattWert(blatt, feld, wert) {
    const r = blattWertSetzen(dossierJetzt.current, { blatt, feld, wert, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || DOSSIER_FEHLER_SATZ[r.fehler] || hinweisText(r.fehler))); return false; }
    setDossier(r.dossier);
    return true;
  }

  /** Le PDF d'un dossier rouvert, pour le dessin seulement : il n'est toujours pas gardé. */
  async function planDateiWaehlen(f) {
    if (!f) return;
    try {
      const pdfjs = await pdfjsLaden();
      const bytes = await f.arrayBuffer();
      const seitenzahl = await mitPdfWorker(pdfjs, async (worker) => {
        const aufgabe = pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), verbosity: 0, ...(worker ? { worker } : {}) });
        try { return (await aufgabe.promise).numPages; } finally { try { await aufgabe.destroy(); } catch { /* déjà refermé */ } }
      });
      setDatei(f); setAuszug(false);
      setLesung({ unklar: 0, seitenzahl });
    } catch { if (toast) toast(tt("Die Datei konnte nicht gelesen werden.")); }
  }

  async function dateiLesen(f) {
    if (!f || !await darfVerlassen()) return;
    setLiest(true);
    try {
      const pdfjs = await pdfjsLaden();
      const bytes = await f.arrayBuffer();
      const { seiten, unklareKaestchen } = await mitPdfWorker(pdfjs, (worker) => siplaSeiten(pdfjs, bytes, { worker }));
      const modell = siplaModell(seiten, { mitLesung: true, ...(lesungErweitertAn() ? { erweitert: true } : {}) });
      const neu = { id: dossierIdNeu(), modell, datei: { name: f.name }, akteur, zeit: jetzt() };
      // Le même numéro est déjà là : la nouvelle lecture reprend ce qui vaut encore. Sinon le modèle choisi, sinon un dossier neuf.
      // La liste est relue ici : un dossier créé entre-temps (autre poste), ou une liste jamais lue, ne fait pas naître un doublon.
      let bekannte = liste; let listeOffen = true;
      try { const l = await projektierungRepository.auflisten(); if (!l.fehler && l.frisch !== false) { bekannte = l.eintraege || []; listeOffen = false; setListe(bekannte); setListeNichtGelesen(false); } } catch { /* la liste d'avant, et l'écran le dit */ }
      const frueher = modell.kopf && modell.kopf.nummer ? dossierZurNummer(bekannte, modell.kopf.nummer).eintrag : null;
      const altes = frueher ? await projektierungRepository.laden(frueher.id) : null;
      // Le dossier existe mais ne se charge pas : en créer un second, vide, ferait croire que tout est à refaire.
      if (altes && altes.fehler && !(altes.fehler === "nicht_gefunden" && altes.frisch !== false)) {
        if (toast) toast(`${tt("Zu diesem Sicherungsplan gibt es schon ein Dossier. Es konnte nicht geladen werden, darum wird kein zweites angelegt. Bitte erneut versuchen.")} ${tt(SPEICHER_SATZ[altes.fehler] || SPEICHER_UNBEKANNT)}`);
        return;
      }
      if (listeOffen && toast) toast(tt("Die Liste der Projektierungen konnte nicht gelesen werden. Ob es zu diesem Sicherungsplan schon ein Dossier gibt, ist nicht geprüft."));
      const r = altes && !altes.fehler && altes.dossier ? neueLesungUebernehmen(altes.dossier, neu, { haus }) : vorlage ? alsVorlageUebernehmen(vorlage, neu) : dossierAnlegen(neu);
      // Le document de prolongation (132.0118V18) n'est pas un plan : il le dit, et la saisie à la main ne s'ouvre pas.
      const verlaengerung = r.fehler && (modell.hinweise || []).find((h) => h.code === "sipla_verlaengerung");
      if (verlaengerung) { if (toast) toast(tt(hinweisText(verlaengerung))); return; }
      if (r.fehler) {
        if (toast) toast(tt(r.fehler === "akteur_fehlt" ? REFUS_SATZ.akteur_fehlt : DOSSIER_FEHLER_SATZ[r.fehler] || "Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10."));
        setManuell({ start: modell, datei: f, nr: dossierIdNeu() });   // la lecture n'a pas suffi : la saisie à la main s'ouvre, pré-remplie
        return;
      }
      setVorlage(null);
      await kette.current;
      stand.current = null; setSpeicher({ fehler: null, stand: null });
      setDatei(f); setAuszug(false);
      setDossier(r.dossier);
      setLesung({ unklar: unklareKaestchen.length, seitenzahl: seiten.length });
    } catch (e) {
      if (toast) toast(tt(e && e.name === "PasswordException" ? "Die PDF-Datei ist mit einem Kennwort geschützt und kann nicht gelesen werden. Bitte eine Fassung ohne Kennwort wählen oder von Hand erfassen."
        : "Die Datei konnte nicht gelesen werden. Der Sicherungsplan lässt sich von Hand erfassen."));
      setManuell({ start: null, datei: f, nr: dossierIdNeu() });
    } finally { setLiest(false); }
  }

  // Un dossier né autrement que d'un PDF (saisie à la main, import) : même entrée, même enregistrement.
  // `f` : le PDF qui appartient à CE dossier ; celui d'un plan ouvert avant ne reste jamais attaché au nouveau.
  async function dossierUebernehmen(d, f = null) {
    if (!await darfVerlassen()) return;
    stand.current = null; setSpeicher({ fehler: null, stand: null });
    setDatei(f && typeof f.arrayBuffer === "function" ? f : null); setAuszug(false);
    setDossier(d); setLesung({ unklar: 0, seitenzahl: 0 }); setManuell(null); setReiter("uebersicht");
  }
  async function manuellFertig(modell, wahl) {
    const eigene = manuell && manuell.datei ? manuell.datei : null;
    const r = dossierAnlegen({ id: dossierIdNeu(), modell, datei: eigene ? { name: eigene.name } : null, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); return; }
    let d = r.dossier;
    for (const [feld, wert] of Object.entries(wahl || {})) { const o = optionSetzen(d, { feld, wert, akteur, zeit: jetzt() }); if (!o.fehler) d = o.dossier; }
    await dossierUebernehmen(d, eigene);
  }

  // L'écriture vers le Wochenplan passe par le chemin de la maison (`updateWeek`), jamais à côté.
  function wochenplanSchreiben(patch) {
    const bericht = [];
    for (const wt of (patch && patch.wochen) || []) updateWeek(wt, wochenplanMutator(patch, wt, bericht));
    nachAntwort(updateWeek, { toast, text: tt("In den Wochenplan übernommen.") });
    return bericht;
  }

  // L'ancienne lecture du même plan, pour la comparer à celle-ci (dossier.vorgaenger ne garde que l'en-tête).
  const [vorgaengerGeladen, setVorgaengerGeladen] = useState(null);
  const vorgaengerId = dossier && dossier.vorgaenger ? dossier.vorgaenger.id : null;
  const vorgaengerDossier = vorgaengerGeladen && vorgaengerGeladen.id === vorgaengerId ? vorgaengerGeladen.dossier : null;
  useEffect(() => {
    let lebt = true;
    if (!vorgaengerId) return undefined;
    projektierungRepository.laden(vorgaengerId).then((r) => { if (lebt && r && !r.fehler && r.dossier) setVorgaengerGeladen({ id: vorgaengerId, dossier: r.dossier }); }).catch(() => {});
    return () => { lebt = false; };
  }, [vorgaengerId]);

  // Les autres listes de matériel du dossier (Lf, Feste Absperrung, Sonderfälle), pour l'étape Material.
  const lfErgebnis = useMemo(() => (plan && m ? lfBerechnen(m, plan, optionen.lf, optionen.betra) : null), [plan, m, optionen.lf, optionen.betra]);
  const weitereListen = useMemo(() => {
    return weitereListenVon(m, plan, optionen, { haus, lfErgebnis });
  }, [plan, m, optionen, haus, lfErgebnis]);
  const ersteLf = lfErgebnis && lfErgebnis.signalisierungen[0];
  // Le besoin en matériel et en personnel : les mêmes listes pour l'Übersicht, l'étape Material et le PDF.
  const bedarf = useMemo(() => (plan ? {
    material: materialVon(plan, { optionen, modell: m, weitereListen, schichten: (schichten && schichten.schichten) || [] }),
    personal: personalVon(plan),
  } : null), [plan, optionen, m, weitereListen, schichten]);
  async function bedarfPdfOeffnen() {
    try {
      const pdfLib = await import("pdf-lib");
      const r = await bedarfPdf(pdfLib, { dossier, plan, modell: m, firma, bedarf });
      if (fuenfMaengelAn()) { pdfZeigen(r.bytes, r.dateiname || "Material-Personal.pdf"); return; }   // M9 (01.12) : ui:fuenf_maengel_1201 — la porte de sortie de MOBIL-B (bureau : l'onglet, synchrone ; téléphone : partage, sinon lecteur intégré) (hier : window.open après un await, refusé par la PWA iOS)
      const url = URL.createObjectURL(new Blob([r.bytes], { type: "application/pdf" }));
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { if (toast) toast(tt("Die Material- und Personalliste konnte nicht erzeugt werden.")); }
  }

  /** La liste Personal + Material, remise comme fichier (l'écran « Personal und Material »). */
  async function bedarfPdfLaden() {
    try {
      const r = await bedarfPdf(await import("pdf-lib"), { dossier, plan, modell: m, firma, bedarf });
      dateiSpeichern(r.bytes, r.dateiname);
    } catch { if (toast) toast(tt("Die Material- und Personalliste konnte nicht erzeugt werden.")); }
  }

  // Les parties du dossier PDF que d'autres fichiers fabriquent.
  const zusatzTeile = useMemo(() => {
    if (!plan || !m) return [];
    const teile = [{ titel: "Streckenband", seiten: async (pdfLib) => (await streckenbandPdf(pdfLib, m, plan, { planKmAbsteigend: optionen.planKmAbsteigend === true, zentraleKm: optionen.zentraleKm, kettenBeginnKm: (optionen.aufbau || {}).kettenBeginnKm, status: ausgabe })).bytes }];
    if (mitSystem) {
      const p = protokolleVon(m, plan, optionen.aufbau, { haus, optionen }).protokolle;
      if (p.length) teile.push({ titel: "Protokolle des Warnsystems", seiten: async (pdfLib) => (await protokollePdf(pdfLib, p, { firma, status: ausgabe })).bytes });
    }
    const liste = schichten && schichten.schichten && schichten.schichten.length ? einweisungenFuerSchichten(dossier, plan, m, schichten.schichten, { haus, status: ausgabe }).filter((e) => e && !e.fehler) : [];
    if (liste.length) teile.push({ titel: "Einweisungen der Schichten", seiten: async (pdfLib) => (await einweisungSeiten(pdfLib, liste, { firma })).bytes });
    return teile;
  }, [plan, m, mitSystem, optionen, haus, schichten, dossier, firma, ausgabe]);

  // Le dossier PDF va au registre des documents de la maison ; un exemple n'y va jamais.
  async function pdfAblegen(bytes) {
    if (!dossier || istBeispiel(dossier) || !akteur) return;
    try {
      const r = await blattAblegen({ bytes, dossier, art: "blatt", weeks, akteur, zeit: jetzt() });
      if (toast) toast(tt(r && !r.fehler ? wortOderWartet("Das Dossier liegt in den Dokumenten des Hauses.", "state:dokumente") : "Das Dossier wurde erzeugt, aber nicht in den Dokumenten des Hauses abgelegt."));
    } catch { if (toast) toast(tt("Das Dossier wurde erzeugt, aber nicht in den Dokumenten des Hauses abgelegt.")); }
  }

  // Le besoin du dossier, en lignes de matériel des Schichten : le chemin de la maison (`updateWeek`), une semaine à la fois.
  const gemeldetFuer = useRef(null);
  function lagerMelden(meldung) {
    // Un double clic, avant que le Wochenplan soit repeint : la même demande ne part pas deux fois.
    if (gemeldetFuer.current === weeks) return;
    gemeldetFuer.current = weeks;
    const jeWoche = new Map();
    for (const z of (meldung && meldung.zeilen) || []) {
      const ziel = z.wochenTag != null ? z.wochenTag : z.wi;
      if (!jeWoche.has(ziel)) jeWoche.set(ziel, []);
      jeWoche.get(ziel).push(z);
    }
    for (const [ziel, zeilen] of jeWoche) updateWeek(ziel, (w) => {
      for (const z of zeilen) { const b = w && w.blocks && w.blocks[z.bi]; if (b && Array.isArray(b.mat)) b.mat.push({ ...z.zeile }); }
    });
    nachAntwort(updateWeek, { toast, text: tt("Der Materialbedarf steht in den Schichten des Wochenplans."), dann: (art) => { if (art === "nein") gemeldetFuer.current = null; } });
  }
  // La limite d'Einschaltstellen du système choisi, pour la pose des Handschalter.
  const hsEinschaltMax = useMemo(() => {
    const id = optionen.systemProfil || STANDARD_PROFIL;
    const hp = haus && haus.systemProfile && typeof haus.systemProfile === "object" ? haus.systemProfile : {};
    const p = profilVon(hp[id] || id);
    const f = p && p.grenzen && p.grenzen.einschaltstellenMax;
    return f && typeof f.wert === "number" ? f.wert : null;
  }, [optionen.systemProfil, haus]);
  const darfMelden = Boolean(updateWeek) && Boolean(dossier) && !istBeispiel(dossier) && Boolean(akteur);

  // La table des Projektierungsblätter : en tête de l'étape « Projektierung ».
  const blattTabelle = !plan ? null : plan.blaetter.length > 0 ? (
    <section className="sec" data-anker="projektierung-blatt">
    <div className="sec-h"><span className="sec-n">📐</span><span className="sec-t">{tt("PROJEKTIERUNGSBLATT")} ({plan.blaetter.length})</span></div>
    <div className="sec-b">
      <label className="no-print"><input type="checkbox" data-anker="projektierung-km-absteigend" disabled={gesperrt} checked={optionen.planKmAbsteigend === true} onChange={(e) => setzen("planKmAbsteigend", e.target.checked ? true : undefined)} />{" "}
        {tt("Im Lageplan fallen die Kilometer von links nach rechts")}</label>
      {plan.blaetter.map((b, i) => (
        <div key={i} className="pj-blatt" data-anker="projektierung-blatt-zeile">
          <div className="pj-blatt-kopf">
            <span className="pj-blatt-nr">{tt("Blatt")} {i + 1}</span>
            <span className="pj-blatt-gleis">{tt("Gewarnt vor Fahrten in")} {b.schutzgleise.join(" / ")}</span>
            {b.quelle ? <span className="fns">{b.quelle}</span> : null}
          </div>
          <div className="pj-band">
            <div className="pj-band-ende"><span className="pj-band-l">{tt("AS-Beginn links")}</span><b className="tnum">km {kmText(b.links.beginnKm)}</b></div>
            <div className="pj-band-as"><span className="pj-band-l">{tt("AS links [m]")}</span><b className="tnum">{b.links.annaeherungsstreckeM}</b></div>
            <div className="pj-band-arbeit"><span className="pj-band-l">{tt("Arbeitsstelle [m]")}</span><b className="tnum">{b.ausdehnungM}</b></div>
            <div className="pj-band-as"><span className="pj-band-l">{tt("AS rechts [m]")}</span><b className="tnum">{b.rechts.annaeherungsstreckeM}</b></div>
            <div className="pj-band-ende rechts"><span className="pj-band-l">{tt("AS-Beginn rechts")}</span><b className="tnum">km {kmText(b.rechts.beginnKm)}</b></div>
          </div>
          <dl className="pj-zf-zahlen">
            <div><dt>{tt("Warngeber je Seite")}</dt><dd className="tnum">{b.warngeber ? b.warngeber.jeRichtung : "—"}</dd></div>
            <div><dt>{tt("Einschaltung")}</dt><dd>{b.einschaltArt ? tt(WAHL_WORT[b.einschaltArt]) : "—"}</dd></div>
          </dl>
        </div>))}
    </div>
  </section>
  ) : <div className="hint" data-anker="projektierung-ohne-blatt">{tt("Für diesen Plan ist keine Projektierung nötig.")}</div>;

  // ---- l'en-tête : étapes, Reiter, sections ----
  const gemeinsam = { dossier, plan, modell: m, optionen, haus, data, schichten, toast, firma };
  const eingabe = { ...gemeinsam, setzen, nurLesen: gesperrt };
  // Le cas « Feste Absperrung » (clé fa_nur_abschnitt1, faFall.js) : l'Abschnitt 1 à remplir, et rien d'autre ;
  // ou, pour le plan « Auf- und Abbau » lui-même, la seule phrase « keine Projektierung nötig ».
  const faNur = dossier && plan && faNurAbschnitt1An() ? faFall(m, plan) : null;
  // Le cas « Lf » (clé lf_abschnitt1, lfAbschnitt1.js) : le plan « Auf- und Abbau Lf-Signale » lui-même ne demande aucune Projektierung.
  const lfAn = lfAbschnitt1An();
  const lfOhne = Boolean(dossier && plan && !faNur && lfAn && istLfAufAbbau(m));
  // A6 (23.12.) : l'import crée un dossier neuf, il ne demande donc aucun plan ouvert (sinon : pas de premier dossier par fichier).
  const austausch = () => <AustauschAbschnitt {...gemeinsam} akteur={akteur} vorhandeneIds={liste.map((e) => e.id)} onImport={dossierUebernehmen} />;
  const zusatz = !plan ? { austausch } : {
    ...(lfOhne ? { lf_ohne: () => <LfOhneProjektierung nummer={dossier.nummer} /> } : {}),
    ...(faNur === FA_FALL.AUF_ABBAU ? { fa_ohne: () => <FaOhneProjektierung nummer={dossier.nummer} bezug={planBezug(liste, dossier.id)} onPlanOeffnen={oeffnen} /> } : {}),
    pruefliste: () => <PrueflisteAbschnitt {...eingabe} planKmAbsteigend={optionen.planKmAbsteigend === true} akteur={akteur ? akteur.name : undefined} />,
    lesebericht: () => <LeseberichtAbschnitt {...gemeinsam} nurLesen={gesperrt} akteur={akteur} onDossier={setDossier} />,
    parameter: () => <ParameterAbschnitt {...gemeinsam} onZiel={setReiter} zielWort={REITER_WORT} />,
    rechenweg: () => <RechenwegAbschnitt {...gemeinsam} />,
    blatt: () => <>{blattTabelle}<BlattEingabenAbschnitt plan={plan} nurLesen={gesperrt} onBlattWert={blattWert} /></>,
    betra: () => <BetraAbschnitt {...eingabe} />,
    handschalter: () => <HandschalterAbschnitt {...eingabe} einschaltstellenMax={hsEinschaltMax} ausschaltstellen={optionen.ausschaltstellen} />,
    ...(mitSystem ? { aufbau: () => <AufbauAbschnitt {...eingabe} status={ausgabe} /> } : {}),
    akustik: () => <AkustikAbschnitt {...eingabe} />,
    lf: () => (lfAn ? <LfAbschnitt1 key={dossier.id} {...eingabe} heute={heute} akteurName={akteur ? akteur.name : undefined} /> : <LfAbschnitt key={dossier.id} {...eingabe} />),
    streckenband: () => <StreckenbandAbschnitt {...gemeinsam} />,
    einweisung: () => <EinweisungAbschnitt {...gemeinsam} />,
    bedarf: () => <BedarfAbschnittMitLager {...eingabe} onZiel={setReiter} weitereListen={weitereListen} personal={bedarf ? bedarf.personal : null} onPdf={bedarfPdfOeffnen} onLagerBedarf={darfMelden ? lagerMelden : undefined} />,
    kalkulation: () => <KalkulationAbschnitt {...eingabe} />,
    sonder: () => <SonderAbschnitt {...eingabe} />,
    ...(plan.festeAbsperrungen.length > 0 ? { fa: () => <FaAbschnitt {...eingabe} /> } : {}),
    ...((faAbschnitt1An() && plan.festeAbsperrungen.length > 0) || (plan.faGleise || []).length > 0 ? { fa1: () => <FaAbschnitt1 {...gemeinsam} setzen={setzen} nurLesen={Boolean(dossier.archiv)} heute={heute} akteurName={akteur ? akteur.name : undefined} onZiel={setReiter} /> } : {}),
    wochenplan: () => <WochenplanAbschnitt {...gemeinsam} heute={heute} nurLesen={gesperrt} oeffneZiel={oeffneZiel} qualis={qualis}
      onWochenplan={updateWeek && !istBeispiel(dossier) ? wochenplanSchreiben : undefined} updateWeek={updateWeek && !istBeispiel(dossier) ? updateWeek : undefined} drole={drole} akteur={akteur} beispiel={istBeispiel(dossier)} />,
    pdf: () => <DossierPdfKnopf dossier={dossier} plan={plan} modell={m} datei={datei} firma={firma} haus={haus} toast={toast} onPdf={pdfAblegen}
      zusatzTeile={zusatzTeile} bedarf={bedarf || undefined} lf={ersteLf ? { plan: ersteLf.plan } : undefined} />,
    ...(vorgaengerDossier ? { versionen: () => <VersionVergleich alt={vorgaengerDossier} neu={dossier} haus={haus} /> } : {}),
    austausch,
    ...(unterschriftenAn() ? { unterschrift: () => <UnterschriftenAbschnitt dossier={dossier} blatt={blattOptionen(dossier, { firma: firma || "", haus })} heute={heute} onUnterschrift={unterschrift} onZiel={setReiter} /> } : {}),
  };
  const fest = { uebersicht: true, funktionen: true, abgleich: true, personal: Boolean(plan) && Boolean(dossier), tabelle: Boolean(plan), lffrei: true, hausregeln: true, dossier: Boolean(dossier), angaben: Boolean(dossier) && Boolean(plan) && hinweisBearbeitenAn(), regeln: Boolean(plan), system: mitSystem, weitere: Boolean(plan), lageplan: Boolean(plan) && plan.blaetter.length > 0 };
  const faZiel = faNur === FA_FALL.ABSCHNITT1 ? "fa1" : faNur === FA_FALL.AUF_ABBAU ? "fa_ohne" : lfOhne ? "lf_ohne" : null;
  const da = (k) => (faZiel ? k === faZiel : Boolean(fest[k] || zusatz[k]));
  const bereiche = BEREICHE.filter((b) => b.segs.some(da));
  const aktiv = faZiel || (da(reiter) ? reiter : "uebersicht");
  const bereichAktiv = bereichVonSeg(BEREICHE, aktiv, "uebersicht");
  const modus = aktiv === "lffrei" ? "lf" : "sipla";

  // Les entrées visibles : résultat et contrôle quand un dossier est ouvert ; sinon la liste des Projektierungen.
  const schrittListe = dossier ? bereiche.filter((b) => b.id !== "werkzeuge") : [{ id: "uebersicht", titel: "Projektierungen" }];
  const werkzeugBereich = bereiche.find((b) => b.id === "werkzeuge") || null;
  const offenZahl = kennzahlen ? kennzahlen.offen : 0;
  const pm = dossier && bedarf ? personalMaterial(bedarf) : null;
  const schrittStand = !dossier ? {} : { einsatz: pm ? `${pm.koepfe.mindestens ? "≥ " : ""}${pm.koepfe.zahl} ${tt(pm.koepfe.zahl === 1 ? "Person" : "Personen")} · ${pm.positionen} ${tt(pm.positionen === 1 ? "Position" : "Positionen")}` : "", pruefung: offenZahl > 0 ? `${offenZahl} ${tt("offen")}` : tt(standWort(ausgabe)) };
  const zumBereich = (id) => setReiter(bereichZiel(bereiche, id, da, null));
  // Où se corrige un Hinweis (hinweisZiel.js) : la voie, un écran du module, ou le formulaire du Sicherungsplan.
  // Derrière la clé `projektierung:hinweis_bearbeiten` (éteinte : ni bouton par Hinweis, ni écran « Angaben … bearbeiten »).
  const bearbeitenAn = hinweisBearbeitenAn();
  const zielVon = (h) => hinweisZiel(h, da);
  function hinweisOeffnen(h) {
    const z = zielVon(h);
    if (!z) return;
    setFokusGleis(z.art === ZIEL_ART.GLEIS ? { gleis: z.gleis, feld: z.feld, zeit: Date.now() } : null);
    setReiter(z.reiter);
  }
  const eintrag = dossier ? liste.find((e) => e.id === dossier.id) || null : null;
  async function zurListe() { if (!await darfVerlassen()) return; letzteProjektierung.merken(null); stand.current = null; setSpeicher({ fehler: null, stand: null }); setPruefMeldung(null); setDossierRoh(null); setDatei(null); setLesung(null); setAuszug(false); setReiter("uebersicht"); listeLaden(); }

  const wochenplanTafel = <WochenplanTafel data={data} heute={heute} eintraege={liste} onOeffnen={oeffnen} oeffneZiel={oeffneZiel} geoeffnetId={dossier ? dossier.id : undefined} />;
  // n°1058-c · ui:entete_alle_1123 (AUS : rien n'est annoncé, l'écran d'hier) : sous AN, plus de ModulKopf ni de Schritte ; la bande du
  //  Ressort de repli « Projektierung » (la vue n'a pas de Zentrale) porte la phrase du ModulKopf et les Schritte en pastilles, plus
  //  « Alle Projektierungen » quand un dossier est ouvert (le bouton du ModulKopf). « Sicherungsplan lesen (PDF) » reste sur la liste
  //  (projektierung-start-lesen) et dans « Alle Funktionen » (projektierung-funktionen-lesen).
  const bandAn = enteteVueAn("projektierung");
  useModulBandMelden("projektierung", bandAn ? { bereiche: [...(dossier ? [{ id: "liste", titel: "Alle Projektierungen", segs: ["liste"] }] : []), ...(faZiel ? [] : [...schrittListe, ...(werkzeugBereich ? [werkzeugBereich] : [])].map((b) => ({ ...b, segs: b.segs || ["uebersicht"] })))],
    aktiv: bereichAktiv, da, onWahl: (x) => { if (x === "liste") zurListe(); else setReiter(x); },
    zentrale: { id: "projekt", linie: "doc", titel: "Projektierung", satz: dossier ? `${istBeispiel(dossier) ? `${tt("Beispiel")} · ` : ""}${dossier.nummer} · ${tt(standWort(ausgabe))} · ${tt("Version")} ${dossier.version}` : tt("Aus dem Sicherungsplan werden Annäherungsstrecken, Projektierungsblätter, Stücklisten und Pläne berechnet. Die PDF-Datei wird nur in diesem Browser gelesen und nie gespeichert, das Dossier schon.") } } : null);
  return (
    <div className="pj" data-anker="projektierung" data-zustand={dossier ? "dossier" : "liste"}>
      {bandAn ? null : <ModulKopf anker="projektierung" ueber={tt("Sicherungsplanung")} titel="Projektierung"
        satz={dossier ? `${istBeispiel(dossier) ? `${tt("Beispiel")} · ` : ""}${dossier.nummer} · ${tt(standWort(ausgabe))} · ${tt("Version")} ${dossier.version}`
          : tt("Aus dem Sicherungsplan werden Annäherungsstrecken, Projektierungsblätter, Stücklisten und Pläne berechnet. Die PDF-Datei wird nur in diesem Browser gelesen und nie gespeichert, das Dossier schon.")}
        kennzahl={{ wert: listeNichtGelesen ? "—" : liste.length, label: "Projektierungen" }}   /* Z1 audit-fix 13.12 : liste non lue → « — », pas « 0 » */
        aktionen={[
          dossier ? { text: tt("Alle Projektierungen"), art: "ghost", anker: "projektierung-zur-liste", onClick: zurListe } : null,
          { text: liest ? tt("Der Sicherungsplan wird gelesen …") : tt("Sicherungsplan lesen (PDF)"), art: "prim", anker: "projektierung-datei-waehlen", onClick: () => { if (!liest && dateiFeld.current) dateiFeld.current.click(); } },
        ]} />}
      <input ref={dateiFeld} type="file" accept="application/pdf" hidden data-anker="projektierung-datei" disabled={liest}
        onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; dateiLesen(f); }} />
      {/* Téléphone (17.11.2026) : sous 640 px la coque masque l'en-tête du module, donc ses deux gestes.
          Un dossier ouvert garde ici son retour à la liste ; au-dessus de 640 px cette ligne ne paraît pas. */}
      {dossier && <div className="pj-telefon-kopf no-print" data-anker="projektierung-telefon-kopf">
        <button type="button" className="pj-knopf zurueck" data-anker="projektierung-telefon-zur-liste" onClick={zurListe}>{tt("Alle Projektierungen")}</button>
        <span className="pj-telefon-nummer tnum">{dossier.nummer}</span>
      </div>}
      {/* Une saisie non enregistrée se dit sur TOUS les écrans du dossier, avec le geste qui la sauve. */}
      {dossier && speicher.fehler && <div className="pj-meldung no-print" role="alert" data-anker="projektierung-speicher-meldung">
        <span className="pj-achtung">{tt("nicht gespeichert")}</span>{" "}{tt(SPEICHER_SATZ[speicher.fehler] || SPEICHER_UNBEKANNT)}{" "}
        {speicher.fehler === "konflikt"
          ? <button type="button" className="linkbtn" data-anker="projektierung-neu-laden" onClick={() => oeffnen(dossier.id)}>{tt("Gespeicherte Fassung öffnen")}</button>
          : <button type="button" className="linkbtn" data-anker="projektierung-erneut-speichern" onClick={() => setDossier(dossierJetzt.current)}>{tt("Erneut speichern")}</button>}</div>}
      {dossier && pruefMeldung && <div className="pj-meldung no-print" role="alert" data-anker="projektierung-pruefung-abgelehnt">
        <span className="pj-achtung">{tt("Die Planprüfung wurde nicht gespeichert.")}</span>{" "}{tt(SPEICHER_SATZ[pruefMeldung] || SPEICHER_UNBEKANNT)}</div>}
      {bandAn ? null : <>{!faZiel && <Schritte schritte={schrittListe} werkzeuge={werkzeugBereich} aktiv={bereichAktiv} stand={schrittStand} onWahl={zumBereich} />}</>}
      {!faZiel && bereichAktiv === "werkzeuge" && aktiv !== "funktionen" && <div className="pj-pfad no-print" data-anker="projektierung-pfad">
        <button type="button" className="pj-knopf zurueck" data-anker="projektierung-pfad-funktionen" onClick={() => setReiter("funktionen")}>{tt("Alle Funktionen")}</button>
        <span className="pj-pfad-titel">{tt(REITER_WORT[aktiv] || aktiv)}</span>
        {dossier && <button type="button" className="pj-knopf" data-anker="projektierung-pfad-ergebnis" onClick={() => setReiter("uebersicht")}>{tt("Zum Ergebnis")}</button>}
      </div>}
      {aktiv === "funktionen" && <FunktionenVerzeichnis da={(k) => k !== "funktionen" && da(k)} wort={REITER_WORT} onWahl={setReiter} mitDossier={Boolean(dossier)}
        gibt={(k) => (k !== "angaben" || hinweisBearbeitenAn()) && (k !== "unterschrift" || unterschriftenAn()) && (k !== "fa1" || faAbschnitt1An() || faNurAbschnitt1An())} onListe={() => setReiter("uebersicht")} liest={liest}
        onLesen={() => { if (!liest && dateiFeld.current) dateiFeld.current.click(); }} />}

      {manuell && <ManuellErfassung key={manuell.nr} start={manuell.start} onFertig={manuellFertig} onAbbruch={() => setManuell(null)} />}

      {/* L'écran des équipes et du matériel déduits du Sicherungsplan. */}
      {aktiv === "personal" && dossier && bedarf && <PersonalMaterialSeite dossier={dossier} bedarf={bedarf} onZiel={setReiter} onPdf={bedarfPdfLaden} />}

      {/* Baustein 6 (17.11.2026) : un plan relu recontrôle les Schichten déjà planifiées, derrière sa clé (éteinte). */}
      {aktiv === "uebersicht" && dossier && plan && vorgaengerDossier && neueFassungAn() && <NeueFassung alt={vorgaengerDossier} neu={dossier} data={data} qualis={qualis} haus={haus} heute={heute}
        oeffneZiel={oeffneZiel} onVergleich={() => setReiter("versionen")} />}

      {/* Un dossier ouvert : le résultat, sur un seul écran. */}
      {aktiv === "uebersicht" && dossier && plan && <ErgebnisSeite dossier={dossier} plan={plan} modell={m} eintrag={eintrag} bezug={planBezug(liste, dossier.id)} onPlanOeffnen={oeffnen} kennzahlen={kennzahlen} bedarf={bedarf || undefined} firma={firma} datei={datei} onDatei={istBeispiel(dossier) ? undefined : planDateiWaehlen} toast={toast}
        onZiel={setReiter} zielVon={bearbeitenAn ? zielVon : undefined} onHinweisZiel={bearbeitenAn ? hinweisOeffnen : undefined} oeffneZiel={oeffneZiel} onPdf={pdfAblegen} onDossier={setDossier} lf={ersteLf ? { plan: ersteLf.plan } : undefined} zusatzTeile={zusatzTeile} beispiel={istBeispiel(dossier)}
        schichtenZahl={schichten && schichten.schichten ? schichten.schichten.length : 0}
        planung={{ haus, data, toast, qualis, heute, drole, akteur, updateWeek: updateWeek && !istBeispiel(dossier) ? updateWeek : undefined }}
        fuss={
        <div className="pj-zf-fuss">
          {dossier.datei && dossier.datei.name ? <span>{dossier.datei.name}</span> : null}
          <HerkunftMarke modell={dossier.modell} />
          {!speicher.fehler && speicher.stand && <span data-anker="projektierung-gespeichert">{tt(wortOderWartet("Gespeichert", PROJEKTIERUNG_DOSSIER_PRAEFIX + dossier.id))}{speicher.stand.geaendert ? <>{" · "}<span className="tnum">{berlinZeit(speicher.stand.geaendert)}</span></> : null}</span>}
          {lesung && lesung.unklar > 0 && <span className="pj-achtung">{tt("Kästchen nicht eindeutig lesbar")}: {lesung.unklar}</span>}
          {hausNichtGelesen && <span className="pj-achtung" data-anker="projektierung-haus-nicht-gelesen">{tt("Die Rechenregeln des Hauses konnten nicht gelesen werden.")} {tt("Gerechnet wird mit den Standardwerten.")}</span>}
          {speicher.fehler && <span className="pj-achtung" data-anker="projektierung-nicht-gespeichert">{tt("nicht gespeichert")} · {tt(SPEICHER_SATZ[speicher.fehler] || SPEICHER_UNBEKANNT)}</span>}
        </div>} />}

      {/* Sans dossier : ce qu'on attend, les Projektierungen enregistrées, puis la planification à contrôler. */}
      {aktiv === "uebersicht" && !dossier && !akteur && <div className="pj-meldung" data-anker="projektierung-ohne-akteur"><span className="pj-achtung">{tt("muss korrigiert werden")}</span>{" "}{tt(REFUS_SATZ.akteur_fehlt)}</div>}
      {/* Baustein 5 (17.11.2026) : « Heute zu tun », en tête de l'accueil, derrière sa clé (éteinte). */}
      {aktiv === "uebersicht" && !dossier && !manuell && heuteZuTunAn() && <HeuteZuTun data={data} eintraege={liste} ohneDossiers={liste.length === 0 && !listeNichtGelesen} nichtGelesen={listeNichtGelesen} heute={heute}
        onOeffnen={oeffnen} oeffneZiel={oeffneZiel} onLesen={() => { if (!liest && dateiFeld.current) dateiFeld.current.click(); }} />}
      {aktiv === "uebersicht" && !dossier && !manuell && <section className={"sec pj-ablage" + (zieht ? " zieht" : "")} data-anker="projektierung-start"
        onDragOver={(e) => { e.preventDefault(); if (!zieht) setZieht(true); }} onDragLeave={() => setZieht(false)}
        onDrop={(e) => { e.preventDefault(); setZieht(false); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f && !liest) dateiLesen(f); }}>
        <span className="pj-ablage-titel">{liest ? tt("Der Sicherungsplan wird gelesen …") : tt("Sicherungsplan (PDF) hier ablegen")}</span>
        <span className="pj-ablage-satz">{tt("Das Ergebnis erscheint sofort auf einer Seite: Zeichnung, Personal, Material, Kontrolle des Wochenplans – und die Projektierung als PDF zum Herunterladen.")}</span>
        <div className="pj-start-gesten no-print">
          <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-start-lesen" disabled={liest} title={liest ? tt("Der Sicherungsplan wird gerade gelesen.") : ""} onClick={() => { if (!liest && dateiFeld.current) dateiFeld.current.click(); }}>{tt("Datei wählen")}</button>
          <button type="button" className="pj-knopf" data-anker="projektierung-manuell-oeffnen" onClick={() => setManuell({ start: null, datei: null, nr: dossierIdNeu() })}>{tt("Kein PDF? Von Hand erfassen")}</button>
        </div>
        <ol className="pj-ablauf" aria-label={tt("So geht es")}>
          <li><b>1</b>{tt("PDF ablegen")}</li><li><b>2</b>{tt("Ergebnis ansehen")}</li><li><b>3</b>{tt("PDF herunterladen")}</li>
        </ol>
      </section>}

      {aktiv === "uebersicht" && !dossier && vorlage && <div className="pj-meldung no-print" data-anker="projektierung-vorlage">{tt("Vorlage gewählt")}: <b>{vorlage.nummer}</b>. {tt("Der nächste gelesene Sicherungsplan übernimmt ihre Einstellungen.")}{" "}
        <button className="linkbtn" onClick={() => setVorlage(null)}>{tt("Vorlage verwerfen")}</button></div>}
      {aktiv === "uebersicht" && !dossier && <DossierListe zeilen={liste} aktivId={null} nurLesen={!akteur} nichtGelesen={listeNichtGelesen}
        onOeffnen={(z) => oeffnen(z.id)}
        onDuplizieren={async (z) => { const r = await projektierungRepository.laden(z.id); if (!r.fehler && r.dossier) setVorlage(r.dossier); else if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); }}
        onLoeschen={async (z, grund) => {
          await kette.current;
          const r = await projektierungRepository.loeschen({ id: z.id, stand: { revision: z.revision, version: z.version, geaendert: z.geaendert }, grund, akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); }
          listeLaden();
        }}
        onNeuAufbauen={async () => { const r = await projektierungRepository.indexNeuAufbauen({ akteur, rolle: drole || null }); if (!r.fehler) { setListe(r.eintraege || []); setListeNichtGelesen(false); } else if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); }} />}
      {/* L'Abgleich der Besetzung : à l'accueil dès qu'un dossier existe, et comme fonction à part. */}
      {((aktiv === "uebersicht" && !dossier && liste.length > 0) || aktiv === "abgleich") && <BesetzungAbgleich weeks={weeks} eintraege={liste} qualis={qualis} heute={heute} oeffneZiel={oeffneZiel} onOeffnen={oeffnen} data={data} verf={verf} antraege={antraege} updateWeek={updateWeek} drole={drole} toast={toast} onErgebnis={heuteZuTunAn() ? abgleichErgebnisSetzen : undefined} />}
      {aktiv === "uebersicht" && !dossier && wochenplanTafel}

      {modus === "sipla" && (dossier || aktiv === "austausch") && zusatz[aktiv] && zusatz[aktiv]()}

      {aktiv === "hausregeln" && <RegelwerkEditor haus={haus} darfAendern={Boolean(akteur)}
        onSpeichern={async (neu, grund) => {
          const r = await projektierungRepository.regelwerkSpeichern({ werte: neu, version: hausVersion, grund, akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); return false; }
          setHaus(r.werte || KEIN_HAUS); setHausVersion(r.version); return true;
        }}
        onZuruecksetzen={async (grund) => {
          const r = await projektierungRepository.regelwerkZuruecksetzen({ version: hausVersion, grund, akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); return false; }
          setHaus(KEIN_HAUS); setHausVersion(r.version); return true;
        }} />}

      {/* Baustein 3 (17.11.2026) : les règles de la maison pour le matériel, derrière leur clé (éteinte). */}
      {aktiv === "hausregeln" && materialHausregelnAn() && <MaterialHausregeln haus={haus} darfAendern={Boolean(akteur)} toast={toast}
        onSpeichern={async (bedarfNeu) => {
          const werte = { ...haus }; if (bedarfNeu) werte.bedarf = bedarfNeu; else delete werte.bedarf;
          const r = await projektierungRepository.regelwerkSpeichern({ werte, version: hausVersion, grund: "Vorgaben des Hauses für das Material geändert", akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); return false; }
          setHaus(r.werte || KEIN_HAUS); setHausVersion(r.version); return true;
        }} />}

      {aktiv === "hausregeln" && <KiHilfeEinstellung haus={haus} darfAendern={Boolean(akteur)} toast={toast}
        onSpeichern={async ({ an }) => {
          const r = await projektierungRepository.regelwerkSpeichern({ werte: { ...haus, ki: { an: an === true } }, version: hausVersion, grund: an ? "KI-Hilfe eingeschaltet" : "KI-Hilfe ausgeschaltet", akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); return false; }
          setHaus(r.werte || KEIN_HAUS); setHausVersion(r.version); return true;
        }} />}

      {modus === "sipla" && aktiv === "tabelle" && plan && <section className="sec" data-anker="projektierung-tabelle">
        <div className="sec-h"><span className="sec-n">🧮</span><span className="sec-t">{tt("TABELLE 3.1 · ERMITTLUNG DER ANNÄHERUNGSSTRECKEN")}</span></div>
        <div className="sec-b">
          <div className="hint">{plan.projektierungNoetig ? tt("Für diesen Plan ist eine Projektierung nötig.") : tt("Für diesen Plan ist keine Projektierung nötig.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr><th />
            {plan.tabelle31.map((s, i) => <th key={s.gleis}>{m.gleise[i].art === "agl" ? tt("Arbeitsgleis") : tt("Nachbargleis")} {m.gleise[i].nr}<div className="fns">{s.name}</div></th>)}</tr></thead>
            <tbody>
              <tr><td>{tt("km von – bis")}</td>{m.gleise.map((g) => <td key={g.art + g.nr} className="tnum">{kmSpanne(g.kmVon, g.kmBis)}</td>)}</tr>
              <tr><td>{tt("Geschwindigkeit aus 2.9 [km/h]")}</td>{m.gleise.map((g) => <td key={g.art + g.nr} className="tnum">{(plan.tabelle31.find((s) => s.gleis === `${g.art}${g.nr}`) || {}).sperrung === "Ja" ? tt("gesperrt") : zelle(g.vArbeitKmh)}</td>)}</tr>
              {REIHEN.map(([feld, wort]) => <tr key={feld}><td>{tt(wort)}</td>{plan.tabelle31.map((s) => <td key={s.gleis} className="tnum">{zelle(s[feld])}</td>)}</tr>)}
            </tbody></table></div>
        </div>
      </section>}

      {modus === "sipla" && aktiv === "dossier" && dossier && <DossierAblauf key={dossier.id} dossier={dossier} akteur={akteur} haus={haus} onDossier={setDossier} toast={toast} firma={firma} datei={datei} hausGelesen={hausGelesen} onHausNeuLesen={hausNeuLesen}
        zielVon={bearbeitenAn ? zielVon : undefined} onHinweisZiel={bearbeitenAn ? hinweisOeffnen : undefined} fokusGleis={bearbeitenAn ? fokusGleis : undefined} onAngaben={bearbeitenAn ? () => setReiter(ANGABEN_REITER) : undefined} />}
      {modus === "sipla" && aktiv === ANGABEN_REITER && dossier && bearbeitenAn && <ManuellErfassung key={`${dossier.id}#${dossier.version}`} bearbeiten start={m}
        nurLesen={gesperrt || istBeispiel(dossier)} onFertig={angabenFertig} onAbbruch={() => setReiter("dossier")} />}

      {modus === "sipla" && aktiv === "regeln" && plan && <section className="sec" data-anker="projektierung-regeln">
        <div className="sec-h"><span className="sec-n">⚙️</span><span className="sec-t">{tt("RECHENREGELN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Jede Regel hat einen Standardwert und eine Quelle. Ein Wert außerhalb der Grenzen einer Regel wird nicht übernommen.")}</div>
          {gesperrt && <div className="hint">{tt("Die Rechenregeln lassen sich nur im Entwurf ändern.")}</div>}
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Regel")}</th><th>{tt("Wert")}</th><th>{tt("Herkunft")}</th><th>{tt("Quelle")}</th></tr></thead>
            <tbody>
              {REGEL_ZAHLEN.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><ZahlFeld anker={`projektierung-regel-${k}`} wert={optionen[k]} platzhalter={plan.regelwerk.werte[k] ?? "—"} gesperrt={gesperrt} onWert={(v) => setzen(k, v)} /></td>
                  <td>{tt(HERKUNFT_WORT[optionen[k] != null ? 3 : plan.regelwerk.herkunft[k] === 2 ? 2 : 0])}</td>
                  <td className="fns">{PARAMETER[k].quelle}</td></tr>))}
              {REGEL_WAHLEN.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><JosanWahl className="inp" data-anker={`projektierung-regel-${k}`} disabled={gesperrt} value={optionen[k] ?? (PARAMETER[k] ? plan.regelwerk.werte[k] : "")} onChange={(e) => setzen(k, e.target.value || undefined)}>
                    {!PARAMETER[k] && <option value="">—</option>}
                    {WAHL_WERTE[k].map((w) => <option key={w} value={w}>{tt(WAHL_WORT[w])}</option>)}</JosanWahl></td>
                  <td>{tt(HERKUNFT_WORT[optionen[k] != null ? 3 : 0])}</td>
                  <td className="fns">{PARAMETER[k] ? PARAMETER[k].quelle : ""}</td></tr>))}
              {REGEL_SCHALTER.map(([k, wort]) => (
                <tr key={k}><td>{tt(wort)}</td>
                  <td><input type="checkbox" data-anker={`projektierung-regel-${k}`} disabled={gesperrt} checked={optionen[k] === true} onChange={(e) => setzen(k, e.target.checked ? true : undefined)} /></td>
                  <td>{tt(HERKUNFT_WORT[optionen[k] ? 3 : 0])}</td><td className="fns">{PARAMETER[k].quelle}</td></tr>))}
            </tbody></table></div>
        </div>
      </section>}

      {modus === "sipla" && aktiv === "system" && plan && <SystemAbschnitt plan={plan} optionen={optionen} setzen={setzen} gesperrt={gesperrt} />}

      {modus === "sipla" && aktiv === "uebersicht" && plan && plan.festeAbsperrungen.length > 0 && <section className="sec" data-anker="projektierung-fa">
        <div className="sec-h"><span className="sec-n">🚧</span><span className="sec-t">{tt("FESTE ABSPERRUNG")} ({plan.festeAbsperrungen.length})</span></div>
        <div className="sec-b">
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Nachbargleis")}</th><th className="r">{tt("km von – bis")}</th><th className="r">{tt("Länge [m]")}</th>
            <th className="r">{tt("Elemente")}</th><th className="r">{tt("Pfosten")}</th><th className="r">{tt("Mindesthöhe über Schienenoberkante [m]")}</th></tr></thead>
            <tbody>{plan.festeAbsperrungen.map((f) => (
              <tr key={f.gleis}><td>{f.name}</td><td className="r tnum">{f.fehler ? "—" : `${kmText(f.kmVon)} – ${kmText(f.kmBis)}`}</td><td className="r tnum b">{zelle(f.gesamtM)}</td>
                <td className="r tnum">{zelle(f.elemente)}</td><td className="r tnum">{zelle(f.pfosten)}</td><td className="r tnum">{f.hoeheMinM != null ? String(f.hoeheMinM).replace(".", ",") : "—"}</td></tr>))}
            </tbody></table></div>
        </div>
      </section>}

      {modus === "sipla" && aktiv === "weitere" && plan && <WeitereAbschnitt modell={m} plan={plan} optionen={optionen} setzen={setzen} gesperrt={gesperrt} toast={toast}
        blattAngaben={blattOptionen(dossier, { firma: firma || "", haus, status: ausgabe })} />}

      {modus === "sipla" && aktiv === "lageplan" && plan && plan.blaetter.length > 0 && <LageplanAbschnitt modell={m} plan={plan} optionen={optionen} datei={datei} onDatei={planDateiWaehlen} anlagen={m.anlagen} seitenzahl={lesung ? lesung.seitenzahl : 0}
        behalten={lageplanBehaltenAn() ? { zeiger: dossier.lageplanDatei || null, ausAuszug: auszug, laeuft: behaltenLaeuft, onBehalten: lageplanSeiteBehalten, onEntfernen: lageplanSeiteEntfernen } : null}
        blaetter={plan.blaetter} zeichnungen={zeichnungen} onZeichnungen={(z) => { const r = zeichnungenSetzen(dossierJetzt.current, { zeichnungen: z, akteur, zeit: jetzt() }); if (r.fehler) { if (toast) toast(tt(DOSSIER_FEHLER_SATZ[r.fehler] || REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); } else setDossier(r.dossier); }} nurLesen={gesperrt} />}

      {modus === "lf" && (lfAn ? <LfAbschnitt1Frei toast={toast} firma={firma} akteurName={akteur ? akteur.name : undefined} /> : <LfBereich toast={toast} firma={firma} />)}
      {/* Après le résultat : au téléphone, ce panneau tenait tout le premier écran. */}
      {dossier && <ProjektierungZwillingPanel bedarf={bedarf} schichten={schichten} titel={(dossier.modell && dossier.modell.kopf && (dossier.modell.kopf.baustelle || dossier.modell.kopf.titel)) || ""} />}
    </div>
  );
}
