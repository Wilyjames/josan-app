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
import { tt } from "../../../i18n.js";
import ModulKopf from "../../gemeinsam/ModulKopf.jsx";
import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx";
import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { mitPdfWorker, pdfWorkerVorwaermen } from "../pdfWorker.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { siplaSeiten } from "../siplaLesen.js";
import { siplaModell } from "../siplaModell.js";
import { ZUSTAND, alsVorlageUebernehmen, blattOptionen, blattWertSetzen, dossierAnlegen, neueLesungUebernehmen, zeichnungenSetzen, modellMitKorrekturen, offenVorPruefung, optionSetzen, planVon } from "../dossier.js";
import { C } from "../../../styles.js";
import { hinweisText } from "../hinweisText.js";
import { schichtenZumPlan, wochenplanMutator } from "../wochenplan.js";
import { kmText } from "../schema.js";
import { PARAMETER } from "../regelwerk.js";
import { dossierIdNeu, projektierungRepository } from "../repository.js";
import { berlinZeit } from "../../../lib/dates.js";
import DossierAblauf from "./DossierAblauf.jsx";
import SystemAbschnitt from "./SystemAbschnitt.jsx";
import WeitereAbschnitt from "./WeitereAbschnitt.jsx";
import LageplanAbschnitt from "./LageplanAbschnitt.jsx";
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
};
// Ce que l'enregistrement refuse, dit à l'écran. Le dossier reste alors dans la page.
const SPEICHER_SATZ = {
  konflikt: "Dieses Dossier wurde inzwischen an anderer Stelle geändert. Es wird hier nicht mehr gespeichert, bitte neu öffnen.",
  nicht_frisch_gelesen: "Der Speicher ist gerade nicht erreichbar, das Dossier wurde nicht gespeichert.",
  keine_berechtigung: "Dieses Profil darf Projektierungen nicht speichern.",
  zu_gross: "Das Dossier ist zu groß und wurde nicht gespeichert.",
  nicht_gefunden: "Dieses Dossier gibt es im Speicher nicht mehr.",
  dossier_unlesbar: "Das gespeicherte Dossier ist nicht lesbar.",
  akteur_fehlt: "Ohne den Namen des Bearbeiters wird nichts in das Dossier eingetragen.",
};
const SPEICHER_UNBEKANNT = "Das Dossier wurde nicht gespeichert.";
const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "zur Planprüfung", geprueft: "geprüft", exportiert: "exportiert" };
// Les deux métiers de l'écran, et les étapes d'un dossier : une étape à la fois, pas une page sans fin.
// L'en-tête de la maison : les Bereiche en cartes (ce qu'on vient faire), puis les Reiter du Bereich.
// Un Reiter sans composant monté, ou sans objet dans ce dossier, ne s'affiche pas.
const BEREICHE = Object.freeze([
  { id: "uebersicht", icon: "cockpit", titel: "Übersicht", unter: "Sicherungsplan lesen, Kennzahlen, Tabelle 3.1 und Projektierungsblätter.", segs: ["uebersicht"] },
  { id: "pruefung", icon: "check", titel: "Planprüfung", unter: "Hinweise quittieren, Lesebericht, alle Parameter, Prüfliste, Rechenweg, Betra und Rechenregeln.", segs: ["dossier", "lesebericht", "parameter", "pruefliste", "rechenweg", "betra", "regeln"] },
  { id: "warnsystem", icon: "glocke", titel: "Warnsystem", unter: "System und Stückliste, Handschalter, Aufstellplan, Protokolle und Akustik.", segs: ["system", "blatt", "handschalter", "aufbau", "akustik"] },
  { id: "massnahmen", icon: "schild", titel: "Maßnahmen", unter: "Posten und weitere Projektierungen, Feste Absperrung, Sonderfälle, Lf-Signalisierung.", segs: ["weitere", "fa", "sonder", "lf"] },
  { id: "plaene", icon: "pin", titel: "Pläne", unter: "Lageplan mit automatischer Einzeichnung und Streckenband.", segs: ["lageplan", "streckenband"] },
  { id: "einsatz", icon: "plan", titel: "Einsatz", unter: "Wochenplan, Einweisung der Schicht, Material und Kalkulation.", segs: ["wochenplan", "einweisung", "bedarf", "kalkulation"] },
  { id: "ablage", icon: "doc", titel: "Ablage", unter: "Dossier als PDF, Export, Import und Versionen.", segs: ["pdf", "austausch", "versionen"] },
  { id: "werkzeuge", icon: "werkzeug", titel: "Werkzeuge", unter: "Rechenregeln des Hauses und Lf-Signalisierung ohne Sicherungsplan.", segs: ["hausregeln", "lffrei"] },
]);
const REITER_WORT = {
  uebersicht: "Übersicht", dossier: "Dossier und Hinweise", parameter: "Alle Parameter", lesebericht: "Lesebericht", pruefliste: "Prüfliste", rechenweg: "Rechenweg", betra: "Betra und La", regeln: "Rechenregeln",
  system: "System und Stückliste", blatt: "Angaben am Blatt", handschalter: "Handschalter", aufbau: "Aufstellplan und Protokolle", akustik: "Akustik",
  weitere: "Weitere Projektierungen", fa: "Feste Absperrung", sonder: "Sonderfälle", lf: "Lf-Signalisierung",
  lageplan: "Lageplan", streckenband: "Streckenband", wochenplan: "Wochenplan", einweisung: "Einweisung", bedarf: "Material", kalkulation: "Kalkulation",
  pdf: "Dossier als PDF", austausch: "Export und Import", versionen: "Versionen", lffrei: "Lf-Signalisierung", hausregeln: "Rechenregeln des Hauses",
};
const ZUSTAND_FARBE = { entwurf: C.amber, zur_pruefung: C.blue, geprueft: C.green, exportiert: C.green };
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
import EinweisungAbschnitt from "./EinweisungAbschnitt.jsx";
import { BedarfAbschnittMitLager } from "./BedarfAbschnitt.jsx";
import KalkulationAbschnitt from "./KalkulationAbschnitt.jsx";
import AustauschAbschnitt from "./AustauschAbschnitt.jsx";
import ManuellErfassung, { HerkunftMarke } from "./ManuellErfassung.jsx";
import FaAbschnitt from "./FaAbschnitt.jsx";
import SonderAbschnitt from "./SonderAbschnitt.jsx";
import RegelwerkEditor from "./RegelwerkEditor.jsx";
import DossierListe from "./DossierListe.jsx";
import { DOSSIER_FEHLER_SATZ } from "../hinweisTextDossier.js";
import DossierPdfKnopf from "./DossierPdfKnopf.jsx";
import WochenplanAbschnitt from "./WochenplanAbschnitt.jsx";
import WochenplanTafel from "./WochenplanTafel.jsx";
import { BeispielWahl } from "./BeispielWahl.jsx";
import { ErsteSchritte } from "./ErsteSchritte.jsx";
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
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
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

export default function ProjektierungBereich({ data, toast, oeffneZiel, akteur: akteurName, drole, firma, updateWeek, qualis, heute }) {
  const [dossier, setDossierRoh] = useState(null);
  const [haus, setHaus] = useState(KEIN_HAUS);
  const [liste, setListe] = useState([]);
  const [speicher, setSpeicher] = useState({ fehler: null, stand: null });
  const [manuell, setManuell] = useState(null);
  const [hausVersion, setHausVersion] = useState(0);
  const [vorlage, setVorlage] = useState(null);
  const [reiter, setReiter] = useState("uebersicht");
  const dateiFeld = useRef(null);
  const stand = useRef(null);
  const kette = useRef(Promise.resolve());
  const [datei, setDatei] = useState(null);
  const [lesung, setLesung] = useState(null);
  const [liest, setLiest] = useState(false);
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
  const mitSystem = Boolean(plan) && plan.blaetter.some((b) => b.blattArt === "warnsystem");
  async function listeLaden() {
    try { const r = await projektierungRepository.auflisten(); if (!r.fehler) setListe(r.eintraege || []); } catch { /* la liste reste celle d'avant */ }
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
        if (!l.fehler) setListe(l.eintraege || []);
        // Arrivée par un lien de l'app (puce d'une Schicht, cloche) : le dossier demandé s'ouvre.
        const sprung = l.fehler ? null : sprungEintrag(sprungNehmen(), l.eintraege);
        const d = sprung ? await projektierungRepository.laden(sprung.id) : null;
        if (lebt && d && !d.fehler && d.dossier) { stand.current = d.stand; setSpeicher({ fehler: null, stand: d.stand }); setDossierRoh(d.dossier); }
        if (!r.fehler && r.werte && Object.keys(r.werte).length) setHaus(r.werte);
        if (!r.fehler && r.version != null) setHausVersion(r.version);
      } catch { /* sans stockage, l'écran calcule quand même */ }
    })();
    return () => { lebt = false; };
  }, []);

  /** Le dossier change : il se montre tout de suite et s'enregistre à la suite des précédents. */
  function setDossier(neu) {
    setDossierRoh(neu);
    if (!neu) return;
    kette.current = kette.current.then(async () => {
      try {
        const r = await projektierungRepository.speichern({ dossier: neu, stand: stand.current, akteur, rolle: drole || null });
        if (r.fehler) { setSpeicher({ fehler: r.fehler, stand: stand.current }); return; }
        stand.current = r.stand;
        setSpeicher({ fehler: null, stand: r.stand });
        if (!r.unveraendert) listeLaden();
      } catch { setSpeicher({ fehler: "nicht_frisch_gelesen", stand: stand.current }); }
    });
  }

  async function oeffnen(id) {
    await kette.current;
    try {
      const r = await projektierungRepository.laden(id);
      if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); listeLaden(); return; }
      stand.current = r.stand;
      setSpeicher({ fehler: null, stand: r.stand });
      setDossierRoh(r.dossier); setDatei(null); setLesung(null);
    } catch { if (toast) toast(tt(SPEICHER_SATZ.nicht_frisch_gelesen)); }
  }
  const imEntwurf = Boolean(dossier) && dossier.zustand === ZUSTAND.ENTWURF;
  const gesperrt = !imEntwurf;

  /** Un réglage du dossier. Rend `false` quand le dossier refuse (borne d'une règle, pas d'acteur). */
  function setzen(feld, wert) {
    const r = optionSetzen(dossier, { feld, wert, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); return false; }
    setDossier(r.dossier);
    return true;
  }

  /** Une saisie à la main sur une feuille (champ « en noir ») ; `undefined` rend la valeur du système. */
  function blattWert(blatt, feld, wert) {
    const r = blattWertSetzen(dossier, { blatt, feld, wert, akteur, zeit: jetzt() });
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
      setDatei(f);
      setLesung({ unklar: 0, seitenzahl });
    } catch { if (toast) toast(tt("Die Datei konnte nicht gelesen werden.")); }
  }

  async function dateiLesen(f) {
    if (!f) return;
    setLiest(true);
    try {
      const pdfjs = await pdfjsLaden();
      const bytes = await f.arrayBuffer();
      const { seiten, unklareKaestchen } = await mitPdfWorker(pdfjs, (worker) => siplaSeiten(pdfjs, bytes, { worker }));
      const modell = siplaModell(seiten, { mitLesung: true });
      const neu = { id: dossierIdNeu(), modell, datei: { name: f.name }, akteur, zeit: jetzt() };
      // Le même numéro est déjà là : la nouvelle lecture reprend ce qui vaut encore. Sinon le modèle choisi, sinon un dossier neuf.
      const frueher = modell.kopf && modell.kopf.nummer ? liste.find((e) => e.nummer === modell.kopf.nummer) : null;
      const altes = frueher ? await projektierungRepository.laden(frueher.id) : null;
      const r = altes && !altes.fehler && altes.dossier ? neueLesungUebernehmen(altes.dossier, neu, { haus }) : vorlage ? alsVorlageUebernehmen(vorlage, neu) : dossierAnlegen(neu);
      if (r.fehler) {
        if (toast) toast(tt(r.fehler === "akteur_fehlt" ? REFUS_SATZ.akteur_fehlt : DOSSIER_FEHLER_SATZ[r.fehler] || "Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10."));
        setManuell({ start: modell });   // la lecture n'a pas suffi : la saisie à la main s'ouvre, pré-remplie
        return;
      }
      setVorlage(null);
      await kette.current;
      stand.current = null;
      setDatei(f);
      setDossier(r.dossier);
      setLesung({ unklar: unklareKaestchen.length, seitenzahl: seiten.length });
    } catch {
      if (toast) toast(tt("Die Datei konnte nicht gelesen werden. Der Sicherungsplan lässt sich von Hand erfassen."));
      setManuell({ start: null });
    } finally { setLiest(false); }
  }

  // Un dossier né autrement que d'un PDF (saisie à la main, import) : même entrée, même enregistrement.
  async function dossierUebernehmen(d) {
    await kette.current; stand.current = null;
    setDossier(d); setLesung({ unklar: 0, seitenzahl: 0 }); setManuell(null); setReiter("uebersicht");
  }
  async function manuellFertig(modell, wahl) {
    const r = dossierAnlegen({ id: dossierIdNeu(), modell, datei: datei ? { name: datei.name } : null, akteur, zeit: jetzt() });
    if (r.fehler) { if (toast) toast(tt(REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); return; }
    let d = r.dossier;
    for (const [feld, wert] of Object.entries(wahl || {})) { const o = optionSetzen(d, { feld, wert, akteur, zeit: jetzt() }); if (!o.fehler) d = o.dossier; }
    await dossierUebernehmen(d);
  }

  // L'écriture vers le Wochenplan passe par le chemin de la maison (`updateWeek`), jamais à côté.
  function wochenplanSchreiben(patch) {
    const bericht = [];
    for (const wt of (patch && patch.wochen) || []) updateWeek(wt, wochenplanMutator(patch, wt, bericht));
    if (toast) toast(tt("In den Wochenplan übernommen."));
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
      const url = URL.createObjectURL(new Blob([r.bytes], { type: "application/pdf" }));
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch { if (toast) toast(tt("Die Material- und Personalliste konnte nicht erzeugt werden.")); }
  }

  // Les parties du dossier PDF que d'autres fichiers fabriquent.
  const zusatzTeile = useMemo(() => {
    if (!plan || !m) return [];
    const teile = [{ titel: "Streckenband", seiten: async (pdfLib) => (await streckenbandPdf(pdfLib, m, plan)).bytes }];
    if (mitSystem) {
      const p = protokolleVon(m, plan, optionen.aufbau, { haus, optionen }).protokolle;
      if (p.length) teile.push({ titel: "Protokolle des Warnsystems", seiten: async (pdfLib) => (await protokollePdf(pdfLib, p, { firma })).bytes });
    }
    const liste = schichten && schichten.schichten && schichten.schichten.length ? einweisungenFuerSchichten(dossier, plan, m, schichten.schichten, { haus }).filter((e) => e && !e.fehler) : [];
    if (liste.length) teile.push({ titel: "Einweisungen der Schichten", seiten: async (pdfLib) => (await einweisungSeiten(pdfLib, liste, { firma })).bytes });
    return teile;
  }, [plan, m, mitSystem, optionen, haus, schichten, dossier, firma]);

  // Le dossier PDF va au registre des documents de la maison ; un exemple n'y va jamais.
  async function pdfAblegen(bytes) {
    if (!dossier || istBeispiel(dossier) || !akteur) return;
    try {
      const r = await blattAblegen({ bytes, dossier, art: "blatt", weeks, akteur, zeit: jetzt() });
      if (toast) toast(tt(r && !r.fehler ? "Das Dossier liegt in den Dokumenten des Hauses." : "Das Dossier wurde erzeugt, aber nicht in den Dokumenten des Hauses abgelegt."));
    } catch { if (toast) toast(tt("Das Dossier wurde erzeugt, aber nicht in den Dokumenten des Hauses abgelegt.")); }
  }

  // Le besoin du dossier, en lignes de matériel des Schichten : le chemin de la maison (`updateWeek`), une semaine à la fois.
  function lagerMelden(meldung) {
    const jeWoche = new Map();
    for (const z of (meldung && meldung.zeilen) || []) {
      const ziel = z.wochenTag != null ? z.wochenTag : z.wi;
      if (!jeWoche.has(ziel)) jeWoche.set(ziel, []);
      jeWoche.get(ziel).push(z);
    }
    for (const [ziel, zeilen] of jeWoche) updateWeek(ziel, (w) => {
      for (const z of zeilen) { const b = w && w.blocks && w.blocks[z.bi]; if (b && Array.isArray(b.mat)) b.mat.push({ ...z.zeile }); }
    });
    if (toast) toast(tt("Der Materialbedarf steht in den Schichten des Wochenplans."));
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

  // ---- l'en-tête : Bereiche, Reiter, sections ----
  const gemeinsam = { dossier, plan, modell: m, optionen, haus, data, schichten, toast, firma };
  const eingabe = { ...gemeinsam, setzen, nurLesen: gesperrt };
  const zusatz = !plan ? {} : {
    pruefliste: () => <PrueflisteAbschnitt {...eingabe} planKmAbsteigend={optionen.planKmAbsteigend === true} akteur={akteur ? akteur.name : undefined} />,
    lesebericht: () => <LeseberichtAbschnitt {...gemeinsam} nurLesen={gesperrt} akteur={akteur} onDossier={setDossier} />,
    parameter: () => <ParameterAbschnitt {...gemeinsam} onZiel={setReiter} zielWort={REITER_WORT} />,
    rechenweg: () => <RechenwegAbschnitt {...gemeinsam} />,
    blatt: () => <BlattEingabenAbschnitt plan={plan} nurLesen={gesperrt} onBlattWert={blattWert} />,
    betra: () => <BetraAbschnitt {...eingabe} />,
    handschalter: () => <HandschalterAbschnitt {...eingabe} einschaltstellenMax={hsEinschaltMax} ausschaltstellen={optionen.ausschaltstellen} />,
    ...(mitSystem ? { aufbau: () => <AufbauAbschnitt {...eingabe} /> } : {}),
    akustik: () => <AkustikAbschnitt {...eingabe} />,
    lf: () => <LfAbschnitt key={dossier.id} {...eingabe} />,
    streckenband: () => <StreckenbandAbschnitt {...gemeinsam} />,
    einweisung: () => <EinweisungAbschnitt {...gemeinsam} />,
    bedarf: () => <BedarfAbschnittMitLager {...eingabe} weitereListen={weitereListen} personal={bedarf ? bedarf.personal : null} onPdf={bedarfPdfOeffnen} onLagerBedarf={darfMelden ? lagerMelden : undefined} />,
    kalkulation: () => <KalkulationAbschnitt {...eingabe} />,
    sonder: () => <SonderAbschnitt {...eingabe} />,
    ...(plan.festeAbsperrungen.length > 0 ? { fa: () => <FaAbschnitt {...eingabe} /> } : {}),
    wochenplan: () => <WochenplanAbschnitt {...gemeinsam} heute={heute} nurLesen={gesperrt} oeffneZiel={oeffneZiel} qualis={qualis}
      onWochenplan={updateWeek && !istBeispiel(dossier) ? wochenplanSchreiben : undefined} updateWeek={updateWeek && !istBeispiel(dossier) ? updateWeek : undefined} drole={drole} akteur={akteur} beispiel={istBeispiel(dossier)} />,
    pdf: () => <DossierPdfKnopf dossier={dossier} plan={plan} modell={m} datei={datei} firma={firma} toast={toast} onPdf={pdfAblegen}
      zusatzTeile={zusatzTeile} bedarf={bedarf || undefined} lf={ersteLf ? { plan: ersteLf.plan } : undefined} />,
    ...(vorgaengerDossier ? { versionen: () => <VersionVergleich alt={vorgaengerDossier} neu={dossier} haus={haus} /> } : {}),
    austausch: () => <AustauschAbschnitt {...gemeinsam} akteur={akteur} vorhandeneIds={liste.map((e) => e.id)} onImport={dossierUebernehmen} />,
  };
  const fest = { uebersicht: true, lffrei: true, hausregeln: true, dossier: Boolean(dossier), regeln: Boolean(plan), system: mitSystem, weitere: Boolean(plan), lageplan: Boolean(plan) && plan.blaetter.length > 0 };
  const da = (k) => Boolean(fest[k] || zusatz[k]);
  const bereiche = BEREICHE.filter((b) => b.segs.some(da));
  const aktiv = da(reiter) ? reiter : "uebersicht";
  const bereichAktiv = bereichVonSeg(BEREICHE, aktiv, "uebersicht");
  const reiterAktiv = (BEREICHE.find((b) => b.id === bereichAktiv) || BEREICHE[0]).segs.filter(da);
  const modus = aktiv === "lffrei" ? "lf" : "sipla";

  const wochenplanTafel = <WochenplanTafel data={data} heute={heute} eintraege={liste} onOeffnen={oeffnen} oeffneZiel={oeffneZiel} geoeffnetId={dossier ? dossier.id : undefined} />;
  return (
    <div data-anker="projektierung">
      <ModulKopf anker="projektierung" ueber={tt("Sicherungsplanung")} titel="Projektierung"
        satz={dossier ? `${istBeispiel(dossier) ? `${tt("Beispiel")} · ` : ""}${dossier.nummer} · ${tt(ZUSTAND_WORT[dossier.zustand] || "Entwurf")} · ${tt("Version")} ${dossier.version}`
          : tt("Aus dem Sicherungsplan werden Annäherungsstrecken, Projektierungsblätter, Stücklisten und Pläne berechnet. Die PDF-Datei wird nur in diesem Browser gelesen und nie gespeichert, das Dossier schon.")}
        kennzahl={{ wert: liste.length, label: "Projektierungen" }}
        aktionen={[
          { text: liest ? tt("Der Sicherungsplan wird gelesen …") : tt("Sicherungsplan lesen (PDF)"), art: "prim", anker: "projektierung-datei-waehlen", onClick: () => { if (!liest && dateiFeld.current) dateiFeld.current.click(); } },
          { text: tt("Von Hand erfassen"), art: "ghost", anker: "projektierung-manuell-oeffnen", onClick: () => setManuell({ start: null }) },
        ]} />
      <input ref={dateiFeld} type="file" accept="application/pdf" hidden data-anker="projektierung-datei" disabled={liest}
        onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; dateiLesen(f); }} />
      <ModulBereiche anker="projektierung" bereiche={bereiche} aktiv={bereichAktiv} da={da} onWahl={setReiter} reiterLabel={REITER_WORT}
        zahlen={{ pruefung: kennzahlen ? kennzahlen.offen : 0 }} />
      {reiterAktiv.length > 1 && <div className="seg no-print" data-anker="projektierung-reiter">
        {reiterAktiv.map((k) => <button key={k} className={aktiv === k ? "on" : ""} data-anker={`projektierung-reiter-${k}`} onClick={() => setReiter(k)}>{tt(REITER_WORT[k])}</button>)}
      </div>}

      {manuell && <ManuellErfassung start={manuell.start} onFertig={manuellFertig} onAbbruch={() => setManuell(null)} />}

      {aktiv === "uebersicht" && kennzahlen && <div className="kpis" data-anker="projektierung-kennzahlen">
        <div className="kpi"><div className="ka" style={{ background: ZUSTAND_FARBE[dossier.zustand] || C.amber }} />
          <div className="kpi-row"><div className="kv long">{tt(ZUSTAND_WORT[dossier.zustand] || "Entwurf")}</div></div>
          <div className="kl">{dossier.nummer} · {tt("Version")} {dossier.version}</div></div>
        <div className="kpi"><div className="ka" style={{ background: C.blue }} />
          <div className="kpi-row"><div className="kv">{kennzahlen.asMax == null ? "–" : `${kennzahlen.asMax} m`}</div></div>
          <div className="kl">{tt("Längste Annäherungsstrecke")}</div></div>
        <div className="kpi"><div className="ka" style={{ background: C.blue }} />
          <div className="kpi-row"><div className="kv">{kennzahlen.blaetter}</div></div>
          <div className="kl">{tt("Projektierungsblätter")}</div></div>
        <div className="kpi"><div className="ka" style={{ background: C.blue }} />
          <div className="kpi-row"><div className="kv">{kennzahlen.warngeber || "–"}</div></div>
          <div className="kl">{tt("Warngeber")}</div></div>
        <div className="kpi"><div className="ka" style={{ background: kennzahlen.offen ? C.amber : C.green }} />
          <div className="kpi-row"><div className="kv">{kennzahlen.offen}</div></div>
          <div className="kl">{tt("Offen vor der Planprüfung")}</div></div>
      </div>}

      {aktiv === "uebersicht" && bedarf && <BedarfKurz bedarf={bedarf} onBedarf={() => setReiter("bedarf")} />}
      {aktiv === "uebersicht" && !dossier && <ErsteSchritte schritt="lesen" />}
      {/* Sans dossier : d'abord ce que fait le module et les exemples, puis le Wochenplan. */}
      {aktiv === "uebersicht" && !dossier && !manuell && <BeispielWahl onWahl={(modell, titel, b) => manuellFertig(modell, b && b.optionen)} />}
      {aktiv === "uebersicht" && !dossier && wochenplanTafel}

      {aktiv === "uebersicht" && <section className="sec">
        <div className="sec-h"><span className="sec-n">📄</span><span className="sec-t">{tt("SICHERUNGSPLAN")}</span>
          <div className="sec-act no-print">{dossier && <HerkunftMarke modell={dossier.modell} />}
          </div></div>
        <div className="sec-b">
          {!dossier && !liest && <div className="hint">{tt("Sicherungsplan nach Abschnitt 2 als PDF wählen. Gelesen werden Gleise, Maßnahmen, Geschwindigkeiten und Anlagen, berechnet wird sofort.")}</div>}
          {!akteur && <div className="hint"><span className="kf-chip orange">{tt("muss korrigiert werden")}</span>{" "}{tt(REFUS_SATZ.akteur_fehlt)}</div>}
          {dossier && <div className="hint" data-anker="projektierung-kopf">
            {istBeispiel(dossier) && <><span className="kf-chip grau" data-anker="projektierung-beispiel">{tt("Beispiel")}</span>{" "}</>}
            <b>{dossier.nummer}</b>{dossier.datei && dossier.datei.name ? <>{" · "}{dossier.datei.name}</> : null}
            {m.kopf.inKraft && m.kopf.ausserKraft && <>{" · "}{tt("gültig")} {m.kopf.inKraft.datum} {m.kopf.inKraft.uhrzeit} – {m.kopf.ausserKraft.datum} {m.kopf.ausserKraft.uhrzeit}</>}
            {lesung && lesung.unklar > 0 && <>{" · "}<span className="kf-chip orange">{tt("Kästchen nicht eindeutig lesbar")}: {lesung.unklar}</span></>}
          </div>}
          {dossier && speicher.fehler && <div className="hint" data-anker="projektierung-nicht-gespeichert"><span className="kf-chip orange">{tt("nicht gespeichert")}</span>{" "}{tt(SPEICHER_SATZ[speicher.fehler] || SPEICHER_UNBEKANNT)}</div>}
          {dossier && !speicher.fehler && speicher.stand && <div className="hint" data-anker="projektierung-gespeichert">{tt("Gespeichert")}{speicher.stand.geaendert ? <>{" · "}<span className="tnum">{berlinZeit(speicher.stand.geaendert)}</span></> : null}</div>}
        </div>
      </section>}

      {aktiv === "uebersicht" && vorlage && <div className="hint no-print" data-anker="projektierung-vorlage">{tt("Vorlage gewählt")}: <b>{vorlage.nummer}</b>. {tt("Der nächste gelesene Sicherungsplan übernimmt ihre Einstellungen.")}{" "}
        <button className="linkbtn" onClick={() => setVorlage(null)}>{tt("Vorlage verwerfen")}</button></div>}
      {aktiv === "uebersicht" && <DossierListe zeilen={liste} aktivId={dossier ? dossier.id : null} nurLesen={!akteur}
        onOeffnen={(z) => oeffnen(z.id)}
        onDuplizieren={async (z) => { const r = await projektierungRepository.laden(z.id); if (!r.fehler && r.dossier) setVorlage(r.dossier); else if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); }}
        onLoeschen={async (z, grund) => {
          await kette.current;
          const r = await projektierungRepository.loeschen({ id: z.id, stand: { revision: z.revision, version: z.version, geaendert: z.geaendert }, grund, akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); }
          else if (dossier && dossier.id === z.id) { setDossierRoh(null); stand.current = null; }
          listeLaden();
        }}
        onNeuAufbauen={async () => { const r = await projektierungRepository.indexNeuAufbauen({ akteur, rolle: drole || null }); if (!r.fehler) setListe(r.eintraege || []); }} />}

      {modus === "sipla" && dossier && zusatz[aktiv] && zusatz[aktiv]()}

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

      {aktiv === "hausregeln" && <KiHilfeEinstellung haus={haus} darfAendern={Boolean(akteur)} toast={toast}
        onSpeichern={async ({ an }) => {
          const r = await projektierungRepository.regelwerkSpeichern({ werte: { ...haus, ki: { an: an === true } }, version: hausVersion, grund: an ? "KI-Hilfe eingeschaltet" : "KI-Hilfe ausgeschaltet", akteur, rolle: drole || null });
          if (r.fehler) { if (toast) toast(tt(SPEICHER_SATZ[r.fehler] || SPEICHER_UNBEKANNT)); return false; }
          setHaus(r.werte || KEIN_HAUS); setHausVersion(r.version); return true;
        }} />}

      {modus === "sipla" && aktiv === "uebersicht" && plan && <section className="sec" data-anker="projektierung-tabelle">
        <div className="sec-h"><span className="sec-n">🧮</span><span className="sec-t">{tt("TABELLE 3.1 · ERMITTLUNG DER ANNÄHERUNGSSTRECKEN")}</span></div>
        <div className="sec-b">
          <div className="hint">{plan.projektierungNoetig ? tt("Für diesen Plan ist eine Projektierung nötig.") : tt("Für diesen Plan ist keine Projektierung nötig.")}</div>
          <div className="table-scroll"><table className="tbl"><thead><tr><th />
            {plan.tabelle31.map((s, i) => <th key={s.gleis}>{m.gleise[i].art === "agl" ? tt("Arbeitsgleis") : tt("Nachbargleis")} {m.gleise[i].nr}<div className="fns">{s.name}</div></th>)}</tr></thead>
            <tbody>
              <tr><td>{tt("km von – bis")}</td>{m.gleise.map((g) => <td key={g.art + g.nr} className="tnum">{kmText(g.kmVon) || "—"} – {kmText(g.kmBis) || "—"}</td>)}</tr>
              <tr><td>{tt("Geschwindigkeit aus 2.9 [km/h]")}</td>{m.gleise.map((g) => <td key={g.art + g.nr} className="tnum">{(plan.tabelle31.find((s) => s.gleis === `${g.art}${g.nr}`) || {}).sperrung === "Ja" ? tt("gesperrt") : zelle(g.vArbeitKmh)}</td>)}</tr>
              {REIHEN.map(([feld, wort]) => <tr key={feld}><td>{tt(wort)}</td>{plan.tabelle31.map((s) => <td key={s.gleis} className="tnum">{zelle(s[feld])}</td>)}</tr>)}
            </tbody></table></div>
        </div>
      </section>}

      {modus === "sipla" && aktiv === "dossier" && dossier && <DossierAblauf key={dossier.id} dossier={dossier} akteur={akteur} haus={haus} onDossier={setDossier} toast={toast} firma={firma} datei={datei} />}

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

      {modus === "sipla" && aktiv === "uebersicht" && plan && plan.blaetter.length > 0 && <section className="sec" data-anker="projektierung-blatt">
        <div className="sec-h"><span className="sec-n">📐</span><span className="sec-t">{tt("PROJEKTIERUNGSBLATT")} ({plan.blaetter.length})</span></div>
        <div className="sec-b">
          <label className="no-print"><input type="checkbox" data-anker="projektierung-km-absteigend" disabled={gesperrt} checked={optionen.planKmAbsteigend === true} onChange={(e) => setzen("planKmAbsteigend", e.target.checked ? true : undefined)} />{" "}
            {tt("Im Lageplan fallen die Kilometer von links nach rechts")}</label>
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Gewarnt vor Fahrten in")}</th><th className="r">{tt("AS-Beginn links")}</th><th className="r">{tt("AS links [m]")}</th>
            <th className="r">{tt("Arbeitsstelle [m]")}</th><th className="r">{tt("AS rechts [m]")}</th><th className="r">{tt("AS-Beginn rechts")}</th>
            <th className="r">{tt("Warngeber je Seite")}</th><th>{tt("Einschaltung")}</th></tr></thead>
            <tbody>{plan.blaetter.map((b, i) => (
              <tr key={i}><td>{b.schutzgleise.join(" / ")}{b.quelle ? <div className="fns">{b.quelle}</div> : null}</td><td className="r tnum b">{kmText(b.links.beginnKm)}</td><td className="r tnum">{b.links.annaeherungsstreckeM}</td>
                <td className="r tnum">{b.ausdehnungM}</td><td className="r tnum">{b.rechts.annaeherungsstreckeM}</td><td className="r tnum b">{kmText(b.rechts.beginnKm)}</td>
                <td className="r tnum">{b.warngeber ? b.warngeber.jeRichtung : "—"}</td>
                <td>{b.einschaltArt ? tt(WAHL_WORT[b.einschaltArt]) : "—"}</td></tr>))}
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
        blattAngaben={blattOptionen(dossier, { firma: firma || "" })} />}

      {modus === "sipla" && aktiv === "lageplan" && plan && plan.blaetter.length > 0 && <LageplanAbschnitt modell={m} plan={plan} optionen={optionen} datei={datei} onDatei={planDateiWaehlen} anlagen={m.anlagen} seitenzahl={lesung ? lesung.seitenzahl : 0}
        blaetter={plan.blaetter} zeichnungen={zeichnungen} onZeichnungen={(z) => { const r = zeichnungenSetzen(dossier, { zeichnungen: z, akteur, zeit: jetzt() }); if (r.fehler) { if (toast) toast(tt(DOSSIER_FEHLER_SATZ[r.fehler] || REFUS_SATZ[r.fehler] || hinweisText(r.fehler))); } else setDossier(r.dossier); }} nurLesen={gesperrt} />}

      {modus === "sipla" && aktiv === "uebersicht" && schichten && <section className="sec" data-anker="projektierung-schichten">
        <div className="sec-h"><span className="sec-n">🔗</span><span className="sec-t">{tt("SCHICHTEN ZU DIESEM PLAN")} ({schichten.schichten.length})</span></div>
        <div className="sec-b">
          {!schichten.schichten.length && <div className="hint">{tt("Keine Schicht im Wochenplan nennt diesen Sicherungsplan.")}</div>}
          {schichten.schichten.map((s) => (
            <div key={`${s.wi}|${s.bi}|${s.tag}`} className="hint">
              <span className="tnum">{s.datum}</span>{" · "}{s.baustelle}
              {s.imZeitraum === false && <>{" "}<span className="kf-chip orange">{tt("außerhalb der Gültigkeit des Plans")}</span></>}
            </div>))}
        </div>
      </section>}

      {/* Un dossier ouvert : d'abord ses chiffres et son plan, puis le Wochenplan de toute la maison. */}
      {aktiv === "uebersicht" && dossier && wochenplanTafel}

      {modus === "lf" && <LfBereich toast={toast} firma={firma} />}
    </div>
  );
}
