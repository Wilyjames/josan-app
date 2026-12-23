/* eslint-disable react-refresh/only-export-components -- 16.11.2026 : la logique de cet écran (lecture d'une saisie, acquittement avec remarque, vue du parcours, fil des événements) vit en petites fonctions pures à côté du composant et elle est exportée pour que le banc `__tests__/dossierAblauf.test.js` l'éprouve geste par geste sans navigateur. Même précédent que `betragAus` dans dateien/components/BaustellenPostfach.jsx. */
// ============================================================
//  PROJEKTIERUNG · L'ÉCRAN DU PARCOURS D'UN DOSSIER
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 8 et 9.
//  `dossier.js` porte déjà tout le parcours en fonctions pures :
//
//      entwurf → zur_pruefung → geprueft → exportiert
//
//  mais rien ne s'en voyait : l'écran lisait le PDF et montrait le calcul,
//  sans que rien ne se corrige, ne s'acquitte ni ne se contrôle. Ce
//  composant met le parcours sous la main, état par état :
//
//    · entwurf      saisir ce que le PDF ne donne pas, voie par voie ;
//                   acquitter les alertes ; voir ce qui retient le dossier ;
//                   le remettre à la Planprüfung ;
//    · zur_pruefung une DEUXIÈME personne accepte, ou renvoie avec un motif ;
//                   le Planer voit que le dossier attend ;
//    · geprueft /   le calcul est figé ; la feuille sort avec les deux noms ;
//      exportiert   corriger rouvre le dossier (version suivante) ;
//    · toujours     le fil des événements : qui a fait quoi, quand.
//
//  CE QUE L'ÉCRAN NE FAIT PAS. Il ne décide d'aucune règle de sécurité : il
//  appelle `dossier.js`, et un refus (`{ fehler }`) devient une phrase, jamais
//  un code nu. Une seule exigence est tenue ici, parce que `quittieren` ne la
//  porte pas : la remarque est obligatoire quand l'alerte touche une borne
//  officielle (BEMERKUNG_PFLICHT).
//
//  Il ne garde aucune copie du dossier et n'enregistre rien : chaque geste
//  rend le dossier modifié au parent par `onDossier(neu)`. Son seul état est
//  celui des champs en cours de frappe.
// ============================================================
import { lageplanAnlage } from "../blattLageplan.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfZeigen } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { berlinDatum, berlinZeit } from "../../../lib/dates.js";
import {
  HINWEIS_ART, KORREKTUR_FELDER, ZUSTAND, alsExportiertMarkieren, blattOptionen, hinweiseVon, korrigieren,
  hatGeplant, neueVersion, offenVorPruefung, planVon, planende, pruefungAbschliessen, quittieren, quittungZuruecknehmen, versionLesen, versionenVon,
  zurPruefungGeben, zurueckInEntwurf, pruefPersonSetzen,
} from "../dossier.js";
import { prueferPersonAn } from "../schalter.js"; import { pruefKandidatenLesen } from "../pruefKonten.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { DROLE_LABEL } from "../../../lib/roles.js";   // F3 C19 (30.11) : le compte qui contrôle, nommé à la remise
import { hinweisBezug, hinweisText as hinweisTextAllgemein } from "../hinweisText.js";
import { ANGABE_WORT, DOSSIER_TEXT, PARAMETER_WORT } from "../hinweisTextDossier.js";
import VersionVergleich from "./VersionVergleich.jsx";
import HinweisKarten from "./HinweisKarten.jsx";
import { erkannteWerte } from "../logic.js";
import { kmText } from "../schema.js";
import { blattPdf } from "../blatt.js";

// ── Les mots de l'écran, déclarés ici pour que le banc les retrouve ──────
const ZUSTAND_WORT = { [ZUSTAND.ENTWURF]: "Entwurf", [ZUSTAND.ZUR_PRUEFUNG]: "Zur Prüfung", [ZUSTAND.GEPRUEFT]: "Geprüft", [ZUSTAND.EXPORTIERT]: "Exportiert" };
const ZUSTAND_CHIP = { [ZUSTAND.ENTWURF]: "kf-chip grau", [ZUSTAND.ZUR_PRUEFUNG]: "kf-chip orange", [ZUSTAND.GEPRUEFT]: "kf-chip gruen", [ZUSTAND.EXPORTIERT]: "kf-chip gruen" };
const ART_FOLGE = [HINWEIS_ART.SPERREND, HINWEIS_ART.ZU_QUITTIEREN, HINWEIS_ART.INFO];
const GLEIS_WORT = [["agl", "Arbeitsgleis"], ["ngl", "Nachbargleis"]];
/** Un libellé par champ de KORREKTUR_FELDER (le banc vérifie qu'il n'en manque aucun). */
export const FELD_WORT = [
  ["vArbeitKmh", "Geschwindigkeit aus 2.9 [km/h]"], ["vZulKmh", "Zulässige Geschwindigkeit aus 2.8 [km/h]"],
  ["kmVon", "von km"], ["kmBis", "bis km"], ["massnahme", "Sicherungsmaßnahme (Nummer)"], ["raeumzeitS", "Räumzeit [s]"],
];
const istKmFeld = (feld) => feld === "kmVon" || feld === "kmBis";
/** La phrase d'une alerte : celles de la reprise d'une lecture vivent dans hinweisTextDossier.js. */
const hinweisText = (code) => DOSSIER_TEXT[code] || hinweisTextAllgemein(code);

/** Les refus de `dossier.js`, nommés une fois ; les quatre derniers sont ceux de cet écran. */
const REFUS = Object.freeze({
  AKTEUR: "akteur_fehlt", FELD: "feld_unbekannt", GLEIS: "gleis_unbekannt", WERT: "wert_ungueltig", REGEL: "wert_ausserhalb_regel",
  HINWEIS: "hinweis_unbekannt", SPERREND: "sperrend_nicht_quittierbar", OFFEN: "noch_offen", ZUSTAND: "falscher_zustand",
  SELBST: "planer_darf_nicht_pruefen", GRUND: "grund_fehlt", ERGEBNIS: "ergebnis_unbekannt", UNGEPRUEFT: "nicht_geprueft",
  KEIN_PLAN: "kein_sicherungsplan", ZU_GROSS: "wert_zu_gross", NICHT_QUITTIERT: "nicht_quittiert", VERSION: "version_unbekannt", VORGAENGER: "vorgaenger_fehlt",
  ANDERER: "anderer_sicherungsplan", GLEICHER: "gleicher_sicherungsplan", KENNUNG: "gleiche_id", GRUND_VERSION: "grund_neue_version_fehlt", BEMERKUNG: "bemerkung_fehlt", BLATT: "blatt_nicht_erzeugt", UEBERLAUF: "blatt_ueberlauf", SONST: "abgelehnt",
  PRUEFLISTE: "pruefliste_offen", ARCHIV: "archiv_nur_lesen", BLATT_UNBEKANNT: "blatt_unbekannt",
  US_ROLLE: "unterschrift_rolle_unbekannt", US_TEXT: "unterschrift_text_zu_lang", US_DATUM: "unterschrift_datum_ungueltig", US_BILD: "unterschrift_bild_ungueltig",
});
/** La phrase de chaque refus : ce que l'écran dit à la place du code. */
export const FEHLER_SATZ = {
  // Les signatures de la feuille (dossier.js, unterschriftSetzen) : mêmes phrases que hinweisTextDossier.js.
  [REFUS.US_ROLLE]: "Diese Zeile gibt es auf dem Projektierungsblatt nicht.",
  [REFUS.US_TEXT]: "Firma und Name dürfen höchstens 60 Zeichen lang sein.",
  [REFUS.US_DATUM]: "Dieses Datum ist ungültig und wurde nicht übernommen.",
  [REFUS.US_BILD]: "Die Unterschrift konnte nicht übernommen werden. Bitte noch einmal unterschreiben.",
  [REFUS.PRUEFLISTE]: "Die Prüfliste hat noch offene oder abweichende Punkte, die Planprüfung lässt sich nicht abschließen.",
  [REFUS.ARCHIV]: "Eine frühere Version wird nur gelesen, an ihr wird nichts geändert.",
  [REFUS.BLATT_UNBEKANNT]: "Dieses Blatt gibt es in der Projektierung nicht.",
  [REFUS.AKTEUR]: "Ohne angemeldetes Konto wird am Dossier nichts geändert.",
  [REFUS.FELD]: "Diese Angabe lässt sich am Dossier nicht ändern.",
  [REFUS.GLEIS]: "Dieses Gleis steht nicht im gelesenen Sicherungsplan.",
  [REFUS.WERT]: "Bitte eine Zahl eingeben, die nicht negativ ist.",
  [REFUS.REGEL]: "Der Wert liegt außerhalb der Grenzen der Regel und wurde nicht übernommen.",
  [REFUS.HINWEIS]: "Diesen Hinweis gibt es nicht mehr, die Berechnung hat sich geändert.",
  [REFUS.SPERREND]: "Dieser Hinweis lässt sich nicht quittieren, er muss korrigiert werden.",
  [REFUS.OFFEN]: "Vor der Planprüfung müssen alle Hinweise korrigiert oder quittiert sein.",
  [REFUS.ZUSTAND]: "In diesem Zustand des Dossiers ist dieser Schritt nicht möglich.",
  [REFUS.SELBST]: "Wer die Planung durchgeführt hat, darf die Planprüfung nicht durchführen.",
  [REFUS.GRUND]: "Für die Rückgabe an den Planer ist ein Grund erforderlich.",
  [REFUS.ERGEBNIS]: "Das Ergebnis der Planprüfung wurde nicht erkannt.",
  [REFUS.UNGEPRUEFT]: "Das Blatt wird erst ausgegeben, wenn das Dossier geprüft ist.",
  [REFUS.KEIN_PLAN]: "Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10.",
  [REFUS.ZU_GROSS]: "Diese Angabe ist zu umfangreich und wurde nicht übernommen.",
  [REFUS.NICHT_QUITTIERT]: "Dieser Hinweis ist nicht quittiert.",
  [REFUS.VERSION]: "Diese Version des Dossiers gibt es nicht.",
  [REFUS.VORGAENGER]: "Das bisherige Dossier fehlt, es wurde nichts übernommen.",
  [REFUS.ANDERER]: "Die Datei gehört zu einem anderen Sicherungsplan, es wurde nichts übernommen.",
  [REFUS.GLEICHER]: "Die Datei gehört zum selben Sicherungsplan, dafür gibt es die neue Lesung des Plans.",
  [REFUS.KENNUNG]: "Das neue Dossier braucht eine eigene Kennung.",
  [REFUS.GRUND_VERSION]: "Für eine neue Version ist ein Grund erforderlich.",
  [REFUS.BEMERKUNG]: "Dieser Hinweis betrifft einen amtlichen Grenzwert, zum Quittieren ist eine Bemerkung erforderlich.",
  [REFUS.BLATT]: "Das Blatt konnte nicht erzeugt werden.",
  [REFUS.UEBERLAUF]: "Ein Text passt nicht in sein Feld auf dem Blatt, bitte das Blatt prüfen.",
  [REFUS.SONST]: "Dieser Schritt wurde abgelehnt.",
};

/** Les gestes que `dossier.js` écrit au fil ; « entfernt » est le retrait d'une saisie. */
const AKTION = Object.freeze({
  ANGELEGT: "angelegt", KORRIGIERT: "korrigiert", ENTFERNT: "korrektur_entfernt", OPTION: "option_gesetzt", QUITTIERT: "quittiert",
  ZUR_PRUEFUNG: "zur_pruefung", GEPRUEFT: "geprueft", ZURUECK: "zurueckgegeben", GEOEFFNET: "wieder_geoeffnet", EXPORTIERT: "exportiert", SONST: "unbekannt",
  QUITTUNG_WEG: "quittung_zurueckgenommen", GEHOLT: "zurueckgeholt", NEUE_VERSION: "neue_version", ZEICHNUNG: "zeichnung_geaendert",
  UEBERNOMMEN: "uebernommen", VORLAGE: "aus_vorlage", IMPORTIERT: "importiert", BLATT_WERT: "blatt_wert_gesetzt", MODELL: "modell_ersetzt", UNTERSCHRIFT: "unterschrift_gesetzt",
  LAGEPLAN_DA: "lageplan_gespeichert", LAGEPLAN_WEG: "lageplan_entfernt",
});
export const SPUR_WORT = {
  [AKTION.UNTERSCHRIFT]: "Unterschriften des Blatts geändert",
  [AKTION.LAGEPLAN_DA]: "Lageplan-Seite mit der Projektierung gespeichert",
  [AKTION.LAGEPLAN_WEG]: "Gespeicherte Lageplan-Seite entfernt",
  [AKTION.ANGELEGT]: "Dossier angelegt",
  [AKTION.KORRIGIERT]: "Wert eingegeben",
  [AKTION.ENTFERNT]: "Eingabe entfernt",
  [AKTION.OPTION]: "Einstellung geändert",
  [AKTION.QUITTIERT]: "Hinweis quittiert",
  [AKTION.ZUR_PRUEFUNG]: "Zur Planprüfung gegeben",
  [AKTION.GEPRUEFT]: "Planprüfung bestätigt",
  [AKTION.ZURUECK]: "An den Planer zurückgegeben",
  [AKTION.GEOEFFNET]: "Dossier wieder geöffnet",
  [AKTION.EXPORTIERT]: "Blatt ausgegeben",
  [AKTION.QUITTUNG_WEG]: "Quittung zurückgenommen",
  [AKTION.GEHOLT]: "Vom Planer aus der Planprüfung zurückgeholt",
  [AKTION.NEUE_VERSION]: "Neue Version angelegt",
  [AKTION.ZEICHNUNG]: "Zeichnung im Lageplan geändert",
  [AKTION.UEBERNOMMEN]: "Aus der bisherigen Lesung des Plans übernommen",
  [AKTION.VORLAGE]: "Einstellungen aus einer Vorlage übernommen",
  [AKTION.IMPORTIERT]: "Dossier aus einer Austauschdatei eingelesen",
  [AKTION.BLATT_WERT]: "Wert auf dem Blatt von Hand eingegeben",
  [AKTION.MODELL]: "Plan von Hand ergänzt",
  [AKTION.SONST]: "Schritt ohne Beschreibung",
};

/**
 * Les alertes à acquitter qui touchent une borne officielle (DGUV Regel
 * 101-024, Vordruck 132.0118V10, vitesse admise du tableau 2.8) : passer
 * outre demande une remarque écrite. Codes de `hinweisText.js`.
 */
export const BEMERKUNG_PFLICHT = Object.freeze([
  "raeumzeit_ueber_grenze", "frist_ausserhalb_ueberwachungsposten", "agl_ueber_200_sperren", "absperrposten_ueber_160",
  "feste_absperrung_ueber_160", "feste_absperrung_121_160", "as_ausserhalb_tabelle", "stoerschall_zu_hoch", "geschwindigkeit_ueber_vzul",
]);
export const bemerkungPflicht = (code) => BEMERKUNG_PFLICHT.includes(code);

export const ROLLE = Object.freeze({ PLANER: "planer", ZWEITE_PERSON: "zweite_person", OHNE_KONTO: "ohne_konto" });

// ── La logique d'écran, pure ─────────────────────────────────────────────

export const fehlerSatz = (code) => FEHLER_SATZ[code] || FEHLER_SATZ[REFUS.SONST];

/** Ce que l'homme a tapé → un nombre (virgule allemande admise), ou `undefined`. */
export function zahlLesen(text) {
  const t = String(text ?? "").trim().replace(",", ".");
  return t === "" || !Number.isFinite(Number(t)) ? undefined : Number(t);
}

/** Une valeur de voie telle qu'elle s'affiche : les km à trois décimales. */
export function wertText(feld, wert) {
  if (wert == null) return "";
  return istKmFeld(feld) ? kmText(wert) : String(wert).replace(".", ",");
}

/** « agl1 » → le mot de l'espèce et le numéro. */
export function gleisName(schluessel) {
  const k = String(schluessel || "");
  const paar = GLEIS_WORT.find(([art]) => k.startsWith(art));
  return paar ? { wort: paar[1], nr: k.slice(paar[0].length) } : { wort: "", nr: k };
}

/** Qui regarde le dossier : celui qui l'a planifié, ou une deuxième personne.
 *  Ce n'est qu'un affichage : c'est `pruefungAbschliessen` qui tranche. */
export function pruefRolle(dossier, akteur) {
  if (!akteur || !akteur.id) return ROLLE.OHNE_KONTO;
  return hatGeplant(dossier, akteur) ? ROLLE.PLANER : ROLLE.ZWEITE_PERSON;
}

/**
 * Chaque voie, champ par champ : ce que le PDF a donné, et la saisie posée
 * dessus (valeur, auteur, heure). La Räumzeit d'une voie de travail se lit
 * dans l'Abschnitt 1, comme le fait le calcul.
 */
export function gleisAnsicht(dossier) {
  const erkannt = erkannteWerte(dossier.modell);
  return (dossier.modell.gleise || []).map((g) => {
    const schluessel = `${g.art}${g.nr}`;
    const saisies = (dossier.korrekturen || {})[schluessel] || {};
    return {
      schluessel, nr: g.nr, name: g.name || "", wort: gleisName(schluessel).wort,
      felder: FELD_WORT.filter(([feld]) => KORREKTUR_FELDER.includes(feld)).map(([feld, wort]) => ({
        feld, wort,
        gelesen: feld === "raeumzeitS" && g.raeumzeitS == null && g.art === "agl" ? erkannt.raeumzeitAglS ?? null : g[feld] ?? null,
        korrektur: saisies[feld] || null,
      })),
    };
  });
}

/** Pose une saisie : le texte tapé devient un nombre, puis `korrigieren` décide. */
export function eingabeUebernehmen(dossier, { gleis, feld, text, akteur, zeit }) {
  const wert = zahlLesen(text);
  if (wert === undefined) return { fehler: REFUS.WERT };
  return korrigieren(dossier, { gleis, feld, wert, akteur, zeit });
}

/** Retire une saisie : la valeur du PDF (ou son absence) revient. */
export function eingabeEntfernen(dossier, { gleis, feld, akteur, zeit }) {
  return korrigieren(dossier, { gleis, feld, wert: null, akteur, zeit });
}

/** Acquitte une alerte ; sur une borne officielle, pas sans remarque. */
export function hinweisQuittieren(dossier, { schluessel, bemerkung, akteur, zeit }, optionen) {
  const h = hinweiseVon(dossier, optionen).find((x) => x.schluessel === schluessel);
  if (h && h.art === HINWEIS_ART.ZU_QUITTIEREN && bemerkungPflicht(h.code) && !String(bemerkung || "").trim()) return { fehler: REFUS.BEMERKUNG };
  return quittieren(dossier, { schluessel, bemerkung, akteur, zeit }, optionen);
}

/** Le dernier renvoi du Planprüfer, tant que le dossier n'est pas reparti. */
export function letzteRueckgabe(dossier) {
  if (dossier.zustand !== ZUSTAND.ENTWURF) return null;
  const wende = [AKTION.ZUR_PRUEFUNG, AKTION.ZURUECK, AKTION.GEPRUEFT, AKTION.GEOEFFNET, AKTION.GEHOLT, AKTION.NEUE_VERSION];
  const letzter = [...(dossier.spur || [])].reverse().find((s) => wende.includes(s.aktion));
  return letzter && letzter.aktion === AKTION.ZURUECK ? letzter : null;
}

/** Le fil des événements, le plus récent en tête, chaque geste avec son mot. */
export function spurZeilen(dossier) {
  return [...(dossier.spur || [])].reverse().map((s) => {
    const aktion = s.aktion === AKTION.KORRIGIERT && s.wert == null ? AKTION.ENTFERNT : s.aktion;
    const feldWort = (FELD_WORT.find(([feld]) => feld === s.feld) || [])[1] || null;
    return {
      aktion, wort: SPUR_WORT[aktion] || SPUR_WORT[AKTION.SONST], name: (s.von && s.von.name) || "", zeit: s.zeit, version: s.version,
      gleis: s.gleis || null, feld: s.feld || null, feldWort, wert: s.wert ?? null,
      hinweisCode: s.schluessel ? String(s.schluessel).split("|")[0] : null, grund: s.grund || null, aus: s.aus || null,
      // Un réglage se nomme par son libellé ; une reprise dit combien est passé et combien non.
      optionWort: s.aktion === AKTION.OPTION && s.feld ? PARAMETER_WORT[s.feld] || ANGABE_WORT[s.feld] || null : null,
      quittung: s.quittung || null, uebernommen: typeof s.uebernommen === "number" ? s.uebernommen : null, offen: typeof s.offen === "number" ? s.offen : null,
      vorlageNummer: s.vorlageNummer || null,
    };
  });
}

/** Les cases « Planer » et « Planprüfer » de la feuille, dates à l'allemande. */
export function blattAngaben(dossier, firma, haus) {
  return blattOptionen(dossier, { firma: firma || "", datum: (zeit) => (zeit ? berlinDatum(zeit) : ""), haus });
}

/**
 * Tout ce que l'écran montre d'un dossier, calculé d'un coup : le calcul
 * (figé s'il est contrôlé), les alertes par espèce, ce qui retient encore
 * le dossier, les voies, le fil, et qui regarde.
 */
export function ablaufAnsicht(dossier, akteur, haus) {
  const optionen = { haus: haus || {} };
  const hinweise = hinweiseVon(dossier, optionen).map((h) => ({ ...h, pflicht: h.art === HINWEIS_ART.ZU_QUITTIEREN && bemerkungPflicht(h.code) }));
  const offenSchluessel = new Set(offenVorPruefung(dossier, optionen).map((o) => o.schluessel));
  const plan = planVon(dossier, optionen);
  return {
    optionen,
    zustand: dossier.zustand,
    rolle: pruefRolle(dossier, akteur),
    plan,
    // « Aucune Projektierung » ne se dit que si c'est sûr : rien de bloquant
    // (une vitesse qui manque cache la feuille), et pas de Feste Absperrung à poser.
    ohneProjektierung: !plan.projektierungNoetig && !(plan.festeAbsperrungen || []).length && !hinweise.some((h) => h.art === HINWEIS_ART.SPERREND),
    gruppen: ART_FOLGE.map((art) => ({ art, hinweise: hinweise.filter((h) => h.art === art) })).filter((g) => g.hinweise.length),
    offen: hinweise.filter((h) => offenSchluessel.has(h.schluessel)),
    gleise: gleisAnsicht(dossier),
    rueckgabe: letzteRueckgabe(dossier),
    planende: planende(dossier),
    versionen: versionenVon(dossier),
    uebernahme: dossier.uebernahme || null,
    spur: spurZeilen(dossier),
  };
}

// ── L'écran ──────────────────────────────────────────────────────────────

const jetzt = () => new Date().toISOString();
/** Le champ d'un élément non repris : libellé d'une saisie de voie, d'un paramètre ou d'un réglage. */
const FORMULAR_WORT = { kopf: "Kopf des Sicherungsplans", abschnitte1: "Abschnitt 1", texte: "Texte 2.10 bis 2.16" };
export const uebernahmeFeldWort = (feld) => FORMULAR_WORT[feld] || (FELD_WORT.find(([f]) => f === feld) || [])[1] || PARAMETER_WORT[feld] || ANGABE_WORT[feld] || feld;
/** La cible d'une alerte, la voie dite en clair plutôt que par sa clé. */
function bezugText(h) {
  const g = h.gleis ? gleisName(h.gleis) : null;
  return hinweisBezug({ ...h, gleis: g ? `${tt(g.wort)} ${g.nr}` : h.gleis });
}

/**
 * @param {object}   p
 * @param {object}   p.dossier    le dossier (de `dossier.js`) ; sans lui, rien ne se peint
 * @param {{id:string,name:string}} p.akteur  le compte connecté
 * @param {object}   [p.haus]     les réglages de la maison (paramètres de `regelwerk.js`)
 * @param {function} p.onDossier  reçoit le dossier modifié ; le parent enregistre
 * @param {function} [p.toast]
 * @param {string}   [p.firma]    la firme imprimée dans les cases de la feuille
 */
export default function DossierAblauf(props) {
  if (!props.dossier || !props.dossier.modell) return null;
  return <Ablauf {...props} />;
}

function Ablauf({ dossier, akteur, haus, onDossier, toast, firma, datei = null, zielVon = null, onHinweisZiel = null, fokusGleis = null, onAngaben = null, hausGelesen = true, onHausNeuLesen = null }) {
  // Arrivée par le bouton d'un Hinweis : la saisie de la voie visée se montre et prend le curseur.
  useEffect(() => {
    if (!fokusGleis || !fokusGleis.gleis || typeof document === "undefined") return;
    const feld = fokusGleis.feld ? document.querySelector(`[data-anker="projektierung-dossier-eingabe-${fokusGleis.gleis}-${fokusGleis.feld}"]`) : null;
    const ziel = feld || document.querySelector(`[data-anker="projektierung-dossier-gleis-${fokusGleis.gleis}"]`);
    if (!ziel) return;
    if (typeof ziel.scrollIntoView === "function") ziel.scrollIntoView({ block: "center" });
    if (feld && typeof feld.focus === "function") feld.focus({ preventScroll: true });
  }, [fokusGleis]);
  const [eingaben, setEingaben] = useState({});
  const [bemerkungen, setBemerkungen] = useState({});
  const [grund, setGrund] = useState("");
  const [korrekturOffen, setKorrekturOffen] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [vergleich, setVergleich] = useState(null);
  // F3 C19 (clé projektierung:pruefer_person_glocke_1130) : le compte nommé pour la Planprüfung, choisi parmi les comptes
  // actifs d'un profil qui écrit le Wochenplan (dispo_team_konten), jamais le sien. AUS : rien n'est lu ni montré.
  const personAn = prueferPersonAn();
  const [pruefKonto, setPruefKonto] = useState("");
  const [kandidaten, setKandidaten] = useState(null);
  const sicht = useMemo(() => ablaufAnsicht(dossier, akteur, haus), [dossier, akteur, haus]);
  const { zustand, rolle, plan, optionen } = sicht;

  const imEntwurf = zustand === ZUSTAND.ENTWURF;
  const dossierId = dossier && dossier.id;
  useEffect(() => {
    if (!personAn || !imEntwurf || kandidaten) return undefined;
    let lebt = true;
    pruefKandidatenLesen(dossierId).then((k) => { if (lebt) setKandidaten(k); });   // G2 (C19, réserve 1) : sans les comptes de planKonten
    return () => { lebt = false; };
  }, [personAn, imEntwurf, kandidaten, dossierId]);
  const inPruefung = zustand === ZUSTAND.ZUR_PRUEFUNG;
  const kontrolliert = zustand === ZUSTAND.GEPRUEFT || zustand === ZUSTAND.EXPORTIERT;
  const bearbeitbar = imEntwurf || korrekturOffen;
  // Le contrôle FIGE le calcul : sans les Rechenregeln de la maison, il figerait des valeurs standard, parfois moins sûres.
  const darfPruefen = rolle === ROLLE.ZWEITE_PERSON && hausGelesen;
  const pruefSperre = rolle === ROLLE.ZWEITE_PERSON && !hausGelesen ? "Die Rechenregeln des Hauses sind noch nicht gelesen. Ohne sie wird keine Planprüfung bestätigt."
    : rolle === ROLLE.PLANER ? fehlerSatz(REFUS.SELBST) : fehlerSatz(REFUS.AKTEUR);

  // `blattOeffnen` attend la feuille : le dossier d'alors peut avoir changé.
  const dossierJetzt = useRef(dossier);
  useEffect(() => { dossierJetzt.current = dossier; }, [dossier]);
  const melden = (satz) => { setMeldung(satz); if (toast) toast(tt(satz)); };
  /** Un geste a rendu `{ dossier }` ou `{ fehler }` : l'un part au parent, l'autre se dit. */
  function anwenden(ergebnis) {
    if (!ergebnis || ergebnis.fehler) { melden(fehlerSatz(ergebnis && ergebnis.fehler)); return false; }
    setMeldung(null);
    if (onDossier) onDossier(ergebnis.dossier);
    return true;
  }

  const eingabeSchluessel = (gleis, feld) => `${gleis}|${feld}`;
  function uebernehmen(gleis, feld) {
    const k = eingabeSchluessel(gleis, feld);
    if (anwenden(eingabeUebernehmen(dossier, { gleis, feld, text: eingaben[k], akteur, zeit: jetzt() }))) {
      setEingaben((alt) => { const neu = { ...alt }; delete neu[k]; return neu; });
      setKorrekturOffen(false);
    }
  }
  function entfernen(gleis, feld) {
    if (anwenden(eingabeEntfernen(dossier, { gleis, feld, akteur, zeit: jetzt() }))) setKorrekturOffen(false);
  }
  function quittierenKlick(schluessel) {
    if (anwenden(hinweisQuittieren(dossier, { schluessel, bemerkung: bemerkungen[schluessel], akteur, zeit: jetzt() }, optionen))) {
      setBemerkungen((alt) => { const neu = { ...alt }; delete neu[schluessel]; return neu; });
    }
  }
  function quittungZurueck(schluessel) {
    anwenden(quittungZuruecknehmen(dossier, { schluessel, akteur, zeit: jetzt() }));
  }
  /** Retour en entwurf avec motif : le Planer reprend son dossier (la deuxième personne passe par « Zurück an den Planer »). */
  function zurueckholen() {
    if (anwenden(zurueckInEntwurf(dossier, { akteur, zeit: jetzt(), grund }))) setGrund("");
  }
  function versionAnlegen() {
    if (!grund.trim()) { melden(fehlerSatz(REFUS.GRUND_VERSION)); return; }
    if (anwenden(neueVersion(dossier, { akteur, zeit: jetzt(), grund }))) setGrund("");
  }
  function pruefen(ergebnis) {
    if (ergebnis === "geprueft" && !darfPruefen) { melden(pruefSperre); return; }
    if (anwenden(pruefungAbschliessen(dossier, { akteur, zeit: jetzt(), ergebnis, grund }, optionen))) setGrund("");
  }

  /** La feuille en PDF. `ausgabe` : la sortie d'un dossier contrôlé, qui se note au fil. */
  async function blattOeffnen(ausgabe) {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      // Le plan de voies du Sicherungsplan sur la feuille, tant que son PDF est ouvert dans cette session.
      const planBytes = datei && typeof datei.arrayBuffer === "function" ? await datei.arrayBuffer() : null;
      const lageplan = { planBytes, anlage: lageplanAnlage(dossier.modell, (dossier.zeichnungen || {})[0]), zeichnungen: dossier.zeichnungen || null };
      const { bytes, ueberlaeufe } = await blattPdf(pdfLib, plan.blaetter, { ...blattAngaben(dossier, firma, haus), handschalter: (dossier.optionen || {}).handschalter, werte: (plan.regelwerk || {}).werte, lageplan });
      pdfZeigen(bytes, `Projektierungsblatt-${dossier.nummer || "Sicherungsplan"}.pdf`);   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
      if (ausgabe && !anwenden(alsExportiertMarkieren(dossierJetzt.current, { akteur, zeit: jetzt() }))) return;
      if (ueberlaeufe.length) melden(fehlerSatz(REFUS.UEBERLAUF));
    } catch {
      melden(fehlerSatz(REFUS.BLATT));
    } finally { setLaeuft(false); }
  }

  return (
    <div data-anker="projektierung-dossier">
      <section className="sec" data-anker="projektierung-dossier-zustand">
        <div className="sec-h"><span className="sec-n">🗂️</span><span className="sec-t">{tt("DOSSIER")} {dossier.nummer}</span>
          <div className="sec-act no-print">
            {imEntwurf && <button className="btn-dark" data-anker="projektierung-dossier-zur-pruefung" disabled={sicht.offen.length > 0}
              title={sicht.offen.length > 0 ? tt(fehlerSatz(REFUS.OFFEN)) : undefined}
              onClick={() => { const r = zurPruefungGeben(dossier, { akteur, zeit: jetzt() }, optionen); anwenden(r && r.dossier ? { dossier: pruefPersonSetzen(r.dossier, personAn ? pruefKonto : "") } : r); }}>{tt("Zur Planprüfung geben")}</button>}
            {imEntwurf && personAn && Array.isArray(kandidaten) && kandidaten.length > 0 && <JosanWahl value={pruefKonto} onChange={(e) => setPruefKonto(e.target.value)}
              aria-label={tt("Planprüfer")} data-anker="projektierung-dossier-pruefer-wahl">
              <option value="">{tt("Planprüfer: alle Berechtigten")}</option>
              {kandidaten.map((k) => <option key={k.konto} value={k.konto}>{tt("Planprüfer") + ": " + (DROLE_LABEL[k.drole] || k.drole) + (k.email ? " · " + k.email : "")}</option>)}</JosanWahl>}
            {kontrolliert && plan.blaetter.length > 0 && <button className="btn-dark" data-anker="projektierung-dossier-blatt-pdf" disabled={laeuft}
              onClick={() => blattOeffnen(true)}>{tt("Blatt als PDF")}</button>}
          </div></div>
        <div className="sec-b">
          <div className="hint" data-anker="projektierung-dossier-kopf">
            <span className={ZUSTAND_CHIP[zustand] || "kf-chip grau"}>{tt(ZUSTAND_WORT[zustand])}</span>
            {" · "}{tt("Version")} <span className="tnum">{dossier.version}</span>
            {dossier.planer && <>{" · "}{tt("Planer")}: <b>{dossier.planer.name}</b></>}
            {dossier.pruefer && <>{" · "}{tt("Planprüfer")}: <b>{dossier.pruefer.name}</b> <span className="tnum">{berlinZeit(dossier.pruefer.zeit)}</span></>}
            {dossier.datei && dossier.datei.name && <>{" · "}<span className="fns">{dossier.datei.name}</span></>}
          </div>
          {meldung && <div className="hint" role="alert" data-anker="projektierung-dossier-meldung"><b>{tt(meldung)}</b></div>}
          {rolle === ROLLE.OHNE_KONTO && !inPruefung && <div className="hint" data-anker="projektierung-dossier-ohne-konto">{tt(fehlerSatz(REFUS.AKTEUR))}</div>}

          {imEntwurf && sicht.rueckgabe && <div className="hint" data-anker="projektierung-dossier-rueckgabe">
            <span className="kf-chip orange">{tt("Vom Planprüfer zurückgegeben")}</span>{" "}<b>{sicht.rueckgabe.von && sicht.rueckgabe.von.name}</b>
            {" · "}<span className="tnum">{berlinZeit(sicht.rueckgabe.zeit)}</span><div>{sicht.rueckgabe.grund}</div></div>}
          {imEntwurf && sicht.offen.length > 0 && <div className="hint" data-anker="projektierung-dossier-offen">
            <b>{tt("Vor der Planprüfung noch offen")} ({sicht.offen.length})</b>{" · "}
            {tt("Die offenen Hinweise stehen unten unter „Hinweise“: dort korrigieren oder mit Bemerkung quittieren.")}
          </div>}
          {imEntwurf && !sicht.offen.length && <div className="hint" data-anker="projektierung-dossier-bereit">
            {tt("Alle Hinweise sind korrigiert oder quittiert, das Dossier kann zur Planprüfung gegeben werden.")}</div>}

          {inPruefung && darfPruefen && <div className="hint" data-anker="projektierung-dossier-pruefhinweis">
            {tt("Bitte Berechnung und Hinweise prüfen, dann bestätigen oder mit Grund an den Planer zurückgeben.")}</div>}
          {inPruefung && !darfPruefen && rolle !== ROLLE.ZWEITE_PERSON && <div className="hint" data-anker="projektierung-dossier-wartet">
            {tt("Das Dossier wartet auf die Planprüfung durch eine zweite Person.")}{" "}{tt(pruefSperre)}</div>}
          {inPruefung && rolle === ROLLE.ZWEITE_PERSON && !hausGelesen && <div className="hint" data-anker="projektierung-dossier-haus-fehlt"><b>{tt(pruefSperre)}</b>{" "}
            {onHausNeuLesen && <button type="button" className="linkbtn no-print" data-anker="projektierung-dossier-haus-neu-lesen" onClick={onHausNeuLesen}>{tt("Erneut lesen")}</button>}</div>}
          {inPruefung && <div className="no-print" data-anker="projektierung-dossier-pruefung">
            {rolle === ROLLE.ZWEITE_PERSON && <label>{tt("Grund der Rückgabe")}
              <textarea className="inp ta" data-anker="projektierung-dossier-grund" value={grund} onChange={(e) => setGrund(e.target.value)} /></label>}
            <button className="btn-dark" data-anker="projektierung-dossier-pruefen" disabled={!darfPruefen} title={darfPruefen ? undefined : tt(pruefSperre)}
              onClick={() => pruefen("geprueft")}>{tt("Planprüfung bestätigen")}</button>{" "}
            <button className="btn-ghost" data-anker="projektierung-dossier-zurueck" disabled={rolle !== ROLLE.ZWEITE_PERSON || !grund.trim()}
              title={rolle === ROLLE.ZWEITE_PERSON ? tt(fehlerSatz(REFUS.GRUND)) : tt(pruefSperre)} onClick={() => pruefen("zurueck")}>{tt("Zurück an den Planer")}</button>
            {rolle === ROLLE.PLANER && <div data-anker="projektierung-dossier-zurueckholen-rahmen">
              <label>{tt("Grund für das Zurückholen in den Entwurf")}
                <textarea className="inp ta" data-anker="projektierung-dossier-zurueckholen-grund" value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
              <button className="btn-ghost" data-anker="projektierung-dossier-zurueckholen" disabled={!grund.trim()} onClick={zurueckholen}>{tt("In den Entwurf zurückholen")}</button></div>}
          </div>}

          {kontrolliert && <div className="hint" data-anker="projektierung-dossier-festgeschrieben">
            {tt("Die Berechnung ist festgeschrieben: ausgegeben wird, was geprüft wurde.")}</div>}
          {kontrolliert && rolle !== ROLLE.OHNE_KONTO && <div className="no-print" data-anker="projektierung-dossier-neue-version-rahmen">
            <div className="hint">{tt("Eine neue Version öffnet das Dossier im Entwurf. Die geprüfte Version bleibt unverändert lesbar, die Planprüfung ist für die neue Version zu wiederholen.")}</div>
            <label>{tt("Grund der neuen Version")}
              <textarea className="inp ta" data-anker="projektierung-dossier-neue-version-grund" value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
            <button className="btn-ghost" data-anker="projektierung-dossier-neue-version" disabled={!grund.trim()} title={tt(fehlerSatz(REFUS.GRUND_VERSION))} onClick={versionAnlegen}>{tt("Neue Version anlegen")}</button></div>}
          {sicht.versionen.length > 0 && <div data-anker="projektierung-dossier-versionen">
            <div className="b">{tt("Geprüfte Versionen")} ({sicht.versionen.length})</div>
            {sicht.versionen.map((v) => (
              <div key={v.version} className="hint" data-anker={`projektierung-dossier-version-${v.version}`}>
                <span className="kf-chip gruen">{tt(ZUSTAND_WORT[v.zustand] || "Geprüft")}</span>{" "}{tt("Version")} <span className="tnum">{v.version}</span>
                {v.planer && <>{" · "}{tt("Planer")}: <b>{v.planer.name}</b></>}
                {v.pruefer && <>{" · "}{tt("Planprüfer")}: <b>{v.pruefer.name}</b> <span className="tnum">{berlinZeit(v.pruefer.zeit)}</span></>}
                {v.abgeloest && <div className="fns">{tt("abgelöst")}{" "}<span className="tnum">{berlinZeit(v.abgeloest.zeit)}</span>{v.abgeloest.von && <>{" · "}{v.abgeloest.von.name}</>}{v.abgeloest.grund && <>{" · "}{v.abgeloest.grund}</>}</div>}
                <button className="linkbtn no-print" data-anker={`projektierung-dossier-version-vergleichen-${v.version}`}
                  onClick={() => setVergleich(vergleich === v.version ? null : v.version)}>{vergleich === v.version ? tt("Vergleich schließen") : tt("Mit dem aktuellen Stand vergleichen")}</button>
              </div>))}
            {vergleich != null && !versionLesen(dossier, vergleich).fehler && <VersionVergleich alt={versionLesen(dossier, vergleich).dossier} neu={dossier} haus={haus} />}
          </div>}
          {sicht.uebernahme && <div className="hint" data-anker="projektierung-dossier-uebernahme">
            <b>{sicht.uebernahme.art === "vorlage" ? tt("Aus einer Vorlage angelegt") : tt("Neue Lesung des Sicherungsplans")}</b>
            {sicht.uebernahme.aus && <>{" · "}{sicht.uebernahme.aus.nummer}{" · "}{tt("Version")} <span className="tnum">{sicht.uebernahme.aus.version}</span></>}
            <div>{tt("Übernommen")}: <span className="tnum">{(sicht.uebernahme.uebernommen || []).length}</span>{" · "}{tt("Nicht übernommen")}: <span className="tnum">{(sicht.uebernahme.offen || []).length}</span></div>
            {(sicht.uebernahme.offen || []).map((o, i) => { const g = o.gleis ? gleisName(o.gleis) : null; return (
              <div key={i} className="fns" data-anker="projektierung-dossier-nicht-uebernommen">{tt(hinweisText(o.code))}
                {g && <>{" · "}{tt(g.wort)} {g.nr}</>}{o.feld && <>{" · "}{tt(uebernahmeFeldWort(o.feld))}</>}{o.hinweisCode && <>{" · "}{tt(hinweisText(o.hinweisCode))}</>}
                {o.blatt != null && <>{" · "}{tt("Blatt")} <span className="tnum">{o.blatt + 1}</span></>}</div>); })}
          </div>}
          {sicht.ohneProjektierung && <div className="hint" data-anker="projektierung-dossier-ohne-projektierung">{tt("Für diesen Plan ist keine Projektierung nötig.")}</div>}
          {!kontrolliert && plan.blaetter.length > 0 && <div className="no-print">
            <button className="btn-ghost sm" data-anker="projektierung-dossier-blatt-entwurf" disabled={laeuft} onClick={() => blattOeffnen(false)}>{sicht.offen.length ? tt("Blatt als PDF (Entwurf)") : tt("Blatt als PDF")}</button></div>}
        </div>
      </section>

      <section className="sec" data-anker="projektierung-dossier-hinweise">
        <div className="sec-h"><span className="sec-n">⚠️</span><span className="sec-t">{tt("HINWEISE")} ({sicht.gruppen.reduce((n, g) => n + g.hinweise.length, 0)})</span></div>
        <div className="sec-b">
          <HinweisKarten gruppen={sicht.gruppen} imEntwurf={imEntwurf} bemerkungen={bemerkungen}
            onBemerkung={(schluessel, text) => setBemerkungen((alt) => ({ ...alt, [schluessel]: text }))}
            onQuittieren={quittierenKlick} onQuittungZurueck={quittungZurueck}
            textVon={hinweisText} bezugVon={bezugText} zielVon={zielVon} onHinweisZiel={onHinweisZiel} />
        </div>
      </section>

      <section className="sec" data-anker="projektierung-dossier-gleise">
        <div className="sec-h"><span className="sec-n">🛤️</span><span className="sec-t">{tt("GLEISE UND EINGABEN")}</span>
          {!bearbeitbar && <div className="sec-act no-print">
            <button className="btn-ghost sm" data-anker="projektierung-dossier-korrigieren" onClick={() => setKorrekturOffen(true)}>{tt("Dossier korrigieren")}</button></div>}
          {bearbeitbar && onAngaben && <div className="sec-act no-print">
            <button type="button" className="pj-knopf" data-anker="projektierung-dossier-angaben" onClick={onAngaben}>{tt("Alle Angaben des Sicherungsplans bearbeiten")}</button></div>}</div>
        <div className="sec-b">
          <div className="hint">{imEntwurf
            ? tt("Was der Sicherungsplan nicht hergibt oder falsch angibt, wird hier eingegeben: je Gleis Geschwindigkeit, Kilometer, Maßnahme und Räumzeit. Alle übrigen Angaben (Kopf, Arbeitsstelle, Länge, Texte, Tabelle 3.1) öffnet der Knopf oben rechts. Der gelesene Plan bleibt unverändert, jede Eingabe trägt Namen und Zeitpunkt.")
            : tt("Eine Eingabe öffnet das Dossier wieder: neue Version, die bisherige Planprüfung gilt nicht mehr.")}</div>
          {sicht.gleise.map((g) => (
            <div key={g.schluessel} data-anker={`projektierung-dossier-gleis-${g.schluessel}`}>
              <div className="b">{tt(g.wort)} {g.nr}{g.name && <span className="fns">{" · "}{g.name}</span>}</div>
              <div className="table-scroll"><table className="tbl"><thead><tr>
              <th>{tt("Angabe")}</th><th className="r">{tt("Aus dem Sicherungsplan gelesen")}</th>
              <th>{tt("Eingabe")}</th>{bearbeitbar && <th className="no-print" />}</tr></thead>
              <tbody>{g.felder.map((f) => { const k = eingabeSchluessel(g.schluessel, f.feld); const text = eingaben[k] ?? ""; return (
                <tr key={f.feld}><td>{tt(f.wort)}</td><td className="r tnum">{wertText(f.feld, f.gelesen) || "—"}</td>
                  <td>{f.korrektur ? <><span className="kf-chip blau">{tt("eingegeben")}</span>{" "}<b className="tnum">{wertText(f.feld, f.korrektur.wert)}</b>
                    <div className="fns">{f.korrektur.von && f.korrektur.von.name}{" · "}<span className="tnum">{berlinZeit(f.korrektur.zeit)}</span></div></> : "—"}</td>
                  {bearbeitbar && <td className="no-print">
                    <input className="inp num w-betrag" inputMode="decimal" aria-label={tt(f.wort)} data-anker={`projektierung-dossier-eingabe-${g.schluessel}-${f.feld}`}
                      value={text} onChange={(e) => setEingaben((alt) => ({ ...alt, [k]: e.target.value }))} />{" "}
                    <button className="btn-ghost sm" data-anker={`projektierung-dossier-uebernehmen-${g.schluessel}-${f.feld}`} disabled={!String(text).trim()}
                      onClick={() => uebernehmen(g.schluessel, f.feld)}>{tt("Übernehmen")}</button>
                    {f.korrektur && <>{" "}<button className="linkbtn del" data-anker={`projektierung-dossier-entfernen-${g.schluessel}-${f.feld}`}
                      onClick={() => entfernen(g.schluessel, f.feld)}>{tt("Eingabe entfernen")}</button></>}
                  </td>}</tr>); })}
              </tbody></table></div></div>))}
        </div>
      </section>

      <section className="sec" data-anker="projektierung-dossier-spur">
        <div className="sec-h"><span className="sec-n">🧾</span><span className="sec-t">{tt("VERLAUF DES DOSSIERS")} ({sicht.spur.length})</span></div>
        <div className="sec-b">
          <div className="table-scroll"><table className="tbl"><thead><tr>
            <th>{tt("Wann")}</th><th>{tt("Wer")}</th><th>{tt("Was")}</th><th className="r">{tt("Version")}</th></tr></thead>
            <tbody>{sicht.spur.map((s, i) => { const g = s.gleis ? gleisName(s.gleis) : null; return (
              <tr key={i}><td className="tnum">{berlinZeit(s.zeit)}</td><td className="b">{s.name || "—"}</td>
                <td>{tt(s.wort)}
                  {g && <div className="fns">{tt(g.wort)} {g.nr}{s.feldWort && <>{" · "}{tt(s.feldWort)}</>}{s.wert != null && <>{": "}<span className="tnum">{wertText(s.feld, s.wert)}</span></>}</div>}
                  {!g && s.feld && <div className="fns">{s.optionWort ? tt(s.optionWort) : s.feld}{s.wert != null && typeof s.wert !== "object" && <>{": "}{String(s.wert)}</>}</div>}
                  {s.quittung && <div className="fns">{tt("quittiert")}{s.quittung.von && <>{" · "}{s.quittung.von.name}</>}{s.quittung.zeit && <>{" · "}<span className="tnum">{berlinZeit(s.quittung.zeit)}</span></>}{s.quittung.bemerkung && <>{" · "}{s.quittung.bemerkung}</>}</div>}
                  {s.uebernommen != null && <div className="fns">{s.vorlageNummer && <>{s.vorlageNummer}{" · "}</>}{tt("Übernommen")}: <span className="tnum">{s.uebernommen}</span>{" · "}{tt("Nicht übernommen")}: <span className="tnum">{s.offen || 0}</span></div>}
                  {s.hinweisCode && <div className="fns">{tt(hinweisText(s.hinweisCode))}</div>}
                  {s.grund && <div className="fns">{s.grund}</div>}
                  {s.aus && <div className="fns">{tt(ZUSTAND_WORT[s.aus])}</div>}
                </td><td className="r tnum">{s.version}</td></tr>); })}
            </tbody></table></div>
        </div>
      </section>
    </div>
  );
}
