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
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinDatum, berlinZeit } from "../../../lib/dates.js";
import {
  HINWEIS_ART, KORREKTUR_FELDER, ZUSTAND, alsExportiertMarkieren, blattOptionen, hinweiseVon, korrigieren,
  offenVorPruefung, planVon, pruefungAbschliessen, quittieren, zurPruefungGeben,
} from "../dossier.js";
import { hinweisBezug, hinweisText } from "../hinweisText.js";
import { erkannteWerte } from "../logic.js";
import { kmText } from "../schema.js";
import { blattPdf } from "../blatt.js";

// ── Les mots de l'écran, déclarés ici pour que le banc les retrouve ──────
const ZUSTAND_WORT = { [ZUSTAND.ENTWURF]: "Entwurf", [ZUSTAND.ZUR_PRUEFUNG]: "Zur Prüfung", [ZUSTAND.GEPRUEFT]: "Geprüft", [ZUSTAND.EXPORTIERT]: "Exportiert" };
const ZUSTAND_CHIP = { [ZUSTAND.ENTWURF]: "kf-chip grau", [ZUSTAND.ZUR_PRUEFUNG]: "kf-chip orange", [ZUSTAND.GEPRUEFT]: "kf-chip gruen", [ZUSTAND.EXPORTIERT]: "kf-chip gruen" };
const ART_CHIP = { [HINWEIS_ART.SPERREND]: "kf-chip orange", [HINWEIS_ART.ZU_QUITTIEREN]: "kf-chip grau", [HINWEIS_ART.INFO]: "kf-chip grau" };
const ART_WORT = { [HINWEIS_ART.SPERREND]: "muss korrigiert werden", [HINWEIS_ART.ZU_QUITTIEREN]: "bitte prüfen", [HINWEIS_ART.INFO]: "zur Kenntnis" };
const ART_FOLGE = [HINWEIS_ART.SPERREND, HINWEIS_ART.ZU_QUITTIEREN, HINWEIS_ART.INFO];
const GLEIS_WORT = [["agl", "Arbeitsgleis"], ["ngl", "Nachbargleis"]];
/** Un libellé par champ de KORREKTUR_FELDER (le banc vérifie qu'il n'en manque aucun). */
export const FELD_WORT = [
  ["vArbeitKmh", "Geschwindigkeit aus 2.9 [km/h]"], ["vZulKmh", "Zulässige Geschwindigkeit aus 2.8 [km/h]"],
  ["kmVon", "von km"], ["kmBis", "bis km"], ["massnahme", "Sicherungsmaßnahme (Nummer)"], ["raeumzeitS", "Räumzeit [s]"],
];
const istKmFeld = (feld) => feld === "kmVon" || feld === "kmBis";

/** Les refus de `dossier.js`, nommés une fois ; les quatre derniers sont ceux de cet écran. */
const REFUS = Object.freeze({
  AKTEUR: "akteur_fehlt", FELD: "feld_unbekannt", GLEIS: "gleis_unbekannt", WERT: "wert_ungueltig", REGEL: "wert_ausserhalb_regel",
  HINWEIS: "hinweis_unbekannt", SPERREND: "sperrend_nicht_quittierbar", OFFEN: "noch_offen", ZUSTAND: "falscher_zustand",
  SELBST: "planer_darf_nicht_pruefen", GRUND: "grund_fehlt", ERGEBNIS: "ergebnis_unbekannt", UNGEPRUEFT: "nicht_geprueft",
  KEIN_PLAN: "kein_sicherungsplan", BEMERKUNG: "bemerkung_fehlt", BLATT: "blatt_nicht_erzeugt", UEBERLAUF: "blatt_ueberlauf", SONST: "abgelehnt",
});
/** La phrase de chaque refus : ce que l'écran dit à la place du code. */
export const FEHLER_SATZ = {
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
  [REFUS.BEMERKUNG]: "Dieser Hinweis betrifft einen amtlichen Grenzwert, zum Quittieren ist eine Bemerkung erforderlich.",
  [REFUS.BLATT]: "Das Blatt konnte nicht erzeugt werden.",
  [REFUS.UEBERLAUF]: "Ein Text passt nicht in sein Feld auf dem Blatt, bitte das Blatt prüfen.",
  [REFUS.SONST]: "Dieser Schritt wurde abgelehnt.",
};

/** Les gestes que `dossier.js` écrit au fil ; « entfernt » est le retrait d'une saisie. */
const AKTION = Object.freeze({
  ANGELEGT: "angelegt", KORRIGIERT: "korrigiert", ENTFERNT: "korrektur_entfernt", OPTION: "option_gesetzt", QUITTIERT: "quittiert",
  ZUR_PRUEFUNG: "zur_pruefung", GEPRUEFT: "geprueft", ZURUECK: "zurueckgegeben", GEOEFFNET: "wieder_geoeffnet", EXPORTIERT: "exportiert", SONST: "unbekannt",
});
export const SPUR_WORT = {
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
  return dossier.planer && String(dossier.planer.id) === String(akteur.id) ? ROLLE.PLANER : ROLLE.ZWEITE_PERSON;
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
  const wende = [AKTION.ZUR_PRUEFUNG, AKTION.ZURUECK, AKTION.GEPRUEFT, AKTION.GEOEFFNET];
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
    };
  });
}

/** Les cases « Planer » et « Planprüfer » de la feuille, dates à l'allemande. */
export function blattAngaben(dossier, firma) {
  return blattOptionen(dossier, { firma: firma || "", datum: (zeit) => (zeit ? berlinDatum(zeit) : "") });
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
    spur: spurZeilen(dossier),
  };
}

// ── L'écran ──────────────────────────────────────────────────────────────

const jetzt = () => new Date().toISOString();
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

function Ablauf({ dossier, akteur, haus, onDossier, toast, firma }) {
  const [eingaben, setEingaben] = useState({});
  const [bemerkungen, setBemerkungen] = useState({});
  const [grund, setGrund] = useState("");
  const [korrekturOffen, setKorrekturOffen] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const sicht = useMemo(() => ablaufAnsicht(dossier, akteur, haus), [dossier, akteur, haus]);
  const { zustand, rolle, plan, optionen } = sicht;

  const imEntwurf = zustand === ZUSTAND.ENTWURF;
  const inPruefung = zustand === ZUSTAND.ZUR_PRUEFUNG;
  const kontrolliert = zustand === ZUSTAND.GEPRUEFT || zustand === ZUSTAND.EXPORTIERT;
  const bearbeitbar = imEntwurf || korrekturOffen;
  const darfPruefen = rolle === ROLLE.ZWEITE_PERSON;
  const pruefSperre = rolle === ROLLE.PLANER ? fehlerSatz(REFUS.SELBST) : fehlerSatz(REFUS.AKTEUR);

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
  function pruefen(ergebnis) {
    if (anwenden(pruefungAbschliessen(dossier, { akteur, zeit: jetzt(), ergebnis, grund }, optionen))) setGrund("");
  }

  /** La feuille en PDF. `ausgabe` : la sortie d'un dossier contrôlé, qui se note au fil. */
  async function blattOeffnen(ausgabe) {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const { bytes, ueberlaeufe } = await blattPdf(pdfLib, plan.blaetter, blattAngaben(dossier, firma));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      if (ausgabe && !anwenden(alsExportiertMarkieren(dossier, { akteur, zeit: jetzt() }))) return;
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
              onClick={() => anwenden(zurPruefungGeben(dossier, { akteur, zeit: jetzt() }, optionen))}>{tt("Zur Planprüfung geben")}</button>}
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
            <b>{tt("Vor der Planprüfung noch offen")} ({sicht.offen.length})</b>
            {sicht.offen.map((h, i) => (
              <div key={`${h.schluessel}#${i}`}><span className={ART_CHIP[h.art]}>{tt(ART_WORT[h.art])}</span>{" "}{tt(hinweisText(h.code))}
                {bezugText(h) && <span className="fns">{" · "}{bezugText(h)}</span>}</div>))}
          </div>}
          {imEntwurf && !sicht.offen.length && <div className="hint" data-anker="projektierung-dossier-bereit">
            {tt("Alle Hinweise sind korrigiert oder quittiert, das Dossier kann zur Planprüfung gegeben werden.")}</div>}

          {inPruefung && darfPruefen && <div className="hint" data-anker="projektierung-dossier-pruefhinweis">
            {tt("Bitte Berechnung und Hinweise prüfen, dann bestätigen oder mit Grund an den Planer zurückgeben.")}</div>}
          {inPruefung && !darfPruefen && <div className="hint" data-anker="projektierung-dossier-wartet">
            {tt("Das Dossier wartet auf die Planprüfung durch eine zweite Person.")}{" "}{tt(pruefSperre)}</div>}
          {inPruefung && <div className="no-print" data-anker="projektierung-dossier-pruefung">
            {darfPruefen && <label>{tt("Grund der Rückgabe")}
              <textarea className="inp ta" data-anker="projektierung-dossier-grund" value={grund} onChange={(e) => setGrund(e.target.value)} /></label>}
            <button className="btn-dark" data-anker="projektierung-dossier-pruefen" disabled={!darfPruefen} title={darfPruefen ? undefined : tt(pruefSperre)}
              onClick={() => pruefen("geprueft")}>{tt("Planprüfung bestätigen")}</button>{" "}
            <button className="btn-ghost" data-anker="projektierung-dossier-zurueck" disabled={!darfPruefen || !grund.trim()}
              title={darfPruefen ? tt(fehlerSatz(REFUS.GRUND)) : tt(pruefSperre)} onClick={() => pruefen("zurueck")}>{tt("Zurück an den Planer")}</button>
          </div>}

          {kontrolliert && <div className="hint" data-anker="projektierung-dossier-festgeschrieben">
            {tt("Die Berechnung ist festgeschrieben: ausgegeben wird, was geprüft wurde.")}</div>}
          {sicht.ohneProjektierung && <div className="hint" data-anker="projektierung-dossier-ohne-projektierung">{tt("Für diesen Plan ist keine Projektierung nötig.")}</div>}
          {!kontrolliert && plan.blaetter.length > 0 && <div className="no-print">
            <button className="btn-ghost sm" data-anker="projektierung-dossier-blatt-entwurf" disabled={laeuft} onClick={() => blattOeffnen(false)}>{tt("Blatt als PDF (Entwurf)")}</button></div>}
        </div>
      </section>

      <section className="sec" data-anker="projektierung-dossier-gleise">
        <div className="sec-h"><span className="sec-n">🛤️</span><span className="sec-t">{tt("GLEISE UND EINGABEN")}</span>
          {!bearbeitbar && <div className="sec-act no-print">
            <button className="btn-ghost sm" data-anker="projektierung-dossier-korrigieren" onClick={() => setKorrekturOffen(true)}>{tt("Dossier korrigieren")}</button></div>}</div>
        <div className="sec-b">
          <div className="hint">{imEntwurf
            ? tt("Was der Sicherungsplan nicht hergibt oder falsch angibt, wird hier eingegeben. Der gelesene Plan bleibt unverändert, jede Eingabe trägt Namen und Zeitpunkt.")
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

      <section className="sec" data-anker="projektierung-dossier-hinweise">
        <div className="sec-h"><span className="sec-n">⚠️</span><span className="sec-t">{tt("HINWEISE")} ({sicht.gruppen.reduce((n, g) => n + g.hinweise.length, 0)})</span></div>
        <div className="sec-b">
          {!sicht.gruppen.length && <div className="hint">{tt("Keine Hinweise zu diesem Plan.")}</div>}
          {sicht.gruppen.map((g) => (
            <div key={g.art} data-anker={`projektierung-dossier-hinweise-${g.art}`}>
              <div className="b">{tt(ART_WORT[g.art])} ({g.hinweise.length})</div>
              {g.hinweise.map((h, i) => (
                <div key={`${h.schluessel}#${i}`} className="hint">
                  <span className={ART_CHIP[h.art]}>{tt(ART_WORT[h.art])}</span>{" "}{tt(hinweisText(h.code))}
                  {bezugText(h) && <div className="fns">{bezugText(h)}</div>}
                  {h.quittiert && <div><span className="kf-chip gruen">{tt("quittiert")}</span>{" "}<b>{h.quittiert.von && h.quittiert.von.name}</b>
                    {" · "}<span className="tnum">{berlinZeit(h.quittiert.zeit)}</span>{h.quittiert.bemerkung && <>{" · "}{h.quittiert.bemerkung}</>}</div>}
                  {imEntwurf && h.art === HINWEIS_ART.ZU_QUITTIEREN && !h.quittiert && <div className="no-print">
                    {h.pflicht && <><span className="kf-chip orange">{tt("Bemerkung erforderlich")}</span>{" "}</>}
                    <input className="inp" aria-label={tt("Bemerkung")} placeholder={tt("Bemerkung")} data-anker={`projektierung-dossier-bemerkung-${g.art}-${i}`}
                      value={bemerkungen[h.schluessel] ?? ""} onChange={(e) => setBemerkungen((alt) => ({ ...alt, [h.schluessel]: e.target.value }))} />{" "}
                    <button className="btn-ghost sm" data-anker={`projektierung-dossier-quittieren-${g.art}-${i}`} onClick={() => quittierenKlick(h.schluessel)}>{tt("Quittieren")}</button>
                  </div>}
                </div>))}
            </div>))}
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
                  {!g && s.feld && <div className="fns">{s.feld}{s.wert != null && <>{": "}{String(s.wert)}</>}</div>}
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
