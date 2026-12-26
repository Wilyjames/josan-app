// ============================================================
//  UNTERKUNFT-ENTSCHEIDUNG — l'écran qui MONTRE le calcul.
//  F2, update 13 du concept de professionnalisation (Wortlaut 219),
//  paramètres de la clause 224, rendu de la clause 228.
//
//  CE QU'IL RÉPARE. Le module savait dire « fern » et rien de plus. Cet écran
//  dit, par salarié et par mission planifiée : combien de jours se suivent,
//  combien de nuits cela fait ET POURQUOI, quelle distance et D'OÙ ELLE VIENT,
//  ce que coûtent les trajets répétés AVEC LA FORMULE, ce que coûte l'offre
//  AVEC LA SIENNE, l'écart entre les deux, l'urgence et ses raisons, le jour
//  où la décision devient tardive.
//
//  CE QU'IL N'AFFIRME JAMAIS :
//   · il ne réserve rien, et ne dit nulle part qu'il réserve. Le bouton pose
//     une DÉCISION HUMAINE, et c'est un homme qui la signe de son nom ;
//   · il ne chiffre rien sans ses entrées. Sans règle de trajet, il écrit
//     « Regel fehlt » ; sans prix par nuit, il écrit « prüfen ». Jamais un
//     zéro à la place d'un inconnu ;
//   · il ne montre AUCUNE adresse privée. Le lien de recherche externe se
//     construit avec la destination et les dates : `sucheVorlage` n'a pas de
//     paramètre pour le domicile, donc l'écran n'en a aucun à laisser fuir.
//
//  LES SEUILS SONT DES PROPOSITIONS, ET ÇA SE VOIT. Chaque chiffre de la
//  clause 224 porte sa marque « Vorschlag, von JOSAN zu bestätigen » tant que
//  personne ne l'a confirmé. Le plafond par nuit n'existe pas : l'écran écrit
//  « kein Deckel — von JOSAN festzulegen », jamais « dans le budget ».
//
//  LE RENDU (clause 228, docs/DESIGN-PREMIUM.md) : jetons de P0 seulement,
//  une colonne sous 430 px, en-tête collant, actions en bas, cibles 44 px,
//  aucune couleur en dur, aucun !important. Le bloc de style est
//  `ANKER-F2-UNTERKUNFT-ENTSCHEIDUNG` dans src/styles.js.
//
//  CLAUSE 249 : aucune saisie ne refuse lettre par lettre. Les quatre champs
//  de l'offre et le motif de reprise passent par `GeduldigesFeld`.
//
//  CONCEPT DU 30.09 (docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md, Wortlaut
//  269), classé dans le document ABGLEICH du même jour. Cet écran devient la
//  liste « Unterkunft-Bedarf prüfen » : chaque dossier porte son orientation
//  (Kein Prüfbedarf, Unterkunft prüfen, Unterkunft vorhanden, Angaben
//  fehlen), son motif et sa prochaine action ; un signal Tankgeld ou Repos
//  suffit à faire un candidat ; on peut en ajouter un à la main ; la recherche
//  ouvre Booking et Airbnb avec leurs seuls paramètres publics et une fiche à
//  copier ; l'offre garde lien, capacité, annulation et date de vérification ;
//  la charge de conduite se lit à part du montant ; une Unterkunft choisie
//  avance par étapes jusqu'à « Buchung bestätigt ».
//
//  LES ANCRES, dans la forme de P1 (`<zone>[.<geste>]`) :
//    unterkunft-entscheidung, .parameter, .parameter.<feld>,
//    .parameter.bestaetigen, .parameter.bestaetigen.grund, .parameter.fehler,
//    .liste, .leer, .mehr,
//    .fall, .fall.stand, .fall.entfernung, .fall.naechte, .fall.fahrt,
//    .fall.unterkunft, .fall.ersparnis, .fall.dringlichkeit, .fall.suche,
//    .fall.angebot.<preis|fix|lokal|storno>, .fall.wahl.<unterkunft|fahrt|offen>,
//    .fall.festhalten, .fall.grund, .fall.zuruecknehmen, .fall.fehler,
//    .fall.festgehalten, .filter.<orientierung>, .kandidat-neu(.anlegen),
//    .fall.motiv, .fall.aktion, .fall.manuell, .fall.tankgeld, .fall.fahrlast,
//    .fall.suche.<booking|airbnb>, .fall.suche.fiche, .fall.fahrt-grund,
//    .fall.schritt, .fall.schritt.weiter, .fall.schritt.zurueck,
//    .bilanz, .fall.bekannt, .fall.bekannt.uebernehmen, .fall.bilanz,
//    .fall.rueckblick, .fall.rueckblick.<wieder|nicht-wieder>, .fall.rueckblick.speichern,
//    .fall.neubewertung, .fall.neubewertung.historie, .fall.neubewertung.ungeprueft
// ============================================================
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { fahrtMitStandard } from "../../standardwerte/katalog.js"; import { useStandardwerte } from "../../standardwerte/repository.js";   // C2-EINSTELLEN W8
import { useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { inWoche } from "../wocheOben1225.js"; import { zahlOderStrich, leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { anreiseAbreise, dossierMitVorabend, angebotAnlegbar, unterkunftAusAngebot } from "../angebotZurUnterkunft.js"; import { unterkunftRepository } from "../repository.js"; import { frage } from "../../../lib/frage.js";   // M1.ba-01 12.11 · T42
import { FALL_SEITE, FALL_GESTEN, fallGleich } from "../fallListe.js";   // perf 03.11 : la liste des cas
import { useQuery } from "@tanstack/react-query";
import { darfSchreiben } from "../../../lib/roles.js"; import { werSchreibt } from "../../../lib/werDarf.js";
import { tt, ttSatz } from "../../../i18n.js"; import { Erklaerung, Kurz } from "../../gemeinsam/Platz1223.jsx";   /* ressourcen:platz_1223 */
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
// 01.10.2026 : aucun écran ne rend un champ de date natif nu (banc
// agenten-datumfeld) — l'ouvrier lirait « tt.mm.jjjj » ; DatumFeld garde la
// même `value` ISO et le même `onChange(e)`.
import DatumFeld from "../../../components/DatumFeld.jsx";
// BUGS-947 · S196-3, puis L13 : l'analyseur de nombres allemands. Un prix
// tapé « 1.200,50 » doit valoir 1200,50 €, ici comme partout ailleurs — et
// « partout » est devenu un seul endroit, `lib/format.js`.
import { euro, clean, zahlAusDe } from "../../../lib/format.js";
// R33 (Etappe 3, Browser) : « FAHRBELASTUNG 469.2 km » — km und Stunden mit deutschem Komma.
const deZahl = (n) => String(n).replace(".", ",");
import {
  unterkunftEntscheidungRepository, unterkunftEntscheidungRegelnRepository,
  unterkunftZuordnungRepository,
} from "../repository.js";
import {
  entscheidungFuerMitarbeiter, entscheidungenSortieren, parameterMarken,
  unterkunftKosten, ersparnisRechnen, PARAMETER_MARKE, QUELLE_LABEL,
  ENTSCHEIDUNG_WAHL, zuordnungAusEntscheidung, ORIENTIERUNG_TEXT, ORIENTIERUNGEN,
  suchLinks, suchFiche, aufenthaltDaten, fahrLast, SCHRITT_TEXT, UNTERKUNFT_SCHRITTE,
  kandidatFehler, regelMitKraftstoff, wirtschaftlichkeitsGrenze,
  bestaetigerPruefen, bestaetigungStand, bestaetigungPatch,
  // BUGS-947 · S196-4 : les nuits se comptent par LEUR autorité, et la carte
  // comme le dossier la lisent — deux diviseurs faisaient deux prix.
  naechteRechnen, tageInFolge,
} from "../entscheidung.js";
// WORTLAUT 269 : le Tank réellement demandé, lu avant le Plan.
import { tankParameterMarken, TANK_PARAM_TEXT } from "../tankgeld.js";
// Concept §8 : plusieurs Baustellen proches appartenant au même séjour.
// WORTLAUT 322 — le signal d'un cas, UNE seule écriture pour l'écran et pour
// le veilleur d'arrière-plan.
import { signalFuerFall, UNTERKUNFT_LAUF_QK } from "../pruefung.js";
// CONCEPT §8 — ce qui a changé depuis qu'une décision a été prise.
import { neubewertung } from "../neubewertung.js"; import { datumDe } from "../logic.js"; import { festgehaltenFuer as festgehaltenFuerRegel, fallMerkmale, mobilitaetVon, einmal, unterkunftSeite, laufZeile, zahlDe, fallFuerEntscheidung } from "../schirmRegeln.js";
// WORTLAUT 271 : la mémoire des bons logements, et le bilan prévu contre réel.
import { bekannteUnterkuenfte, prognoseAusDossier, istBilanz, bilanzGesamt, NAEHE_TEXT } from "../erfahrung.js";
// 01.10.2026 · S6 — la carte « Erfahrung » (leçons de la maison, §4).
import ErfahrungAbschnitt from "../../erfahrung/components/ErfahrungAbschnitt.jsx";
// 07.10.2026 — les paramètres de la sélection se changent, plus seulement se lisent.
import UnterkunftParameterEditor from "./UnterkunftParameterEditor.jsx";
import { kundeFuerBaustelle } from "../../../lib/erfahrung/lesen.js";
// `berlinZeit` sert a la banniere du tour automatique (clause 322).
import { heuteIso, berlinDatum, berlinZeit } from "../../../lib/dates.js";
// SMART lot I (07.10.2026) — « chaque chiffre a une histoire ». La provenance
// ne recalcule rien : elle lit le compte rendu du tour que cet écran affiche.
import Herkunft from "../../smart/components/Herkunft.jsx";
import { UK_ENTSCHEIDUNG_ROH_QK, ukEntscheidungenAus } from "../entscheidungRoh.js";   // UK-08
import PlanNichtGelesen from "../../gemeinsam/PlanNichtGelesen.jsx"; import { stdEinheit } from "../../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_std_1219, AUS = octet) */ import { herkunftVon, HERKUNFT_ART } from "../../../lib/smart/herkunft.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { UNTERKUNFT_ENTSCHEIDUNG_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »

// ------------------------------------------------------------
//  01.10.2026 · CLAUSE 307 — UN JOUR SE MONTRE AU FORMAT DE LA MAISON.
//
//  Mesuré à 375 px : la ligne de la recherche externe écrivait
//  « BÜ Wiesloch · 2026-10-01 → 2026-10-02 ». Deux défauts dans une ligne.
//   ① La FORME. Le même écran écrit « am 30.09.2026 » deux lignes plus haut :
//      deux formes de date dans un panneau, et celle qui ne colle pas se lit
//      comme une absence.
//   ② LE DÉCOUPAGE. Le texte dépassait de 5 px, donc il se coupait — et un
//      trait d'union EST une occasion de coupure : la ligne rendait
//      « 2026-10- » puis « 02 » seul sur sa ligne. Dix fois sur l'écran.
//      Les points de la forme allemande n'en sont pas une.
//
//  Un jour illisible n'est pas remplacé par un tiret : `berlinDatum` rend
//  « — » dans ce cas, et un mot comme « offen » doit rester le mot.
// ------------------------------------------------------------
const tag = (iso) => {
  const brut = clean(iso);
  if (!brut) return "";
  const de = berlinDatum(brut);
  return de === "—" ? brut : de;
};

/** La pastille de chaque état du dossier. L'état se lit dans SA pastille,
 *  jamais dans la couleur d'un bouton (charte 4B.6). */
const STAND_CHIP = {
  vorhanden: "green", kandidat: "amber", kein_kandidat: "slate",
  pruefen: "blue", regel_fehlt: "red",
};
const STAND_TEXT = {
  vorhanden: "Unterkunft vorhanden", kandidat: "Kandidat — prüfen und entscheiden",
  kein_kandidat: "Kein Kandidat", pruefen: "prüfen", regel_fehlt: "Regel fehlt",
};
/** Concept §3 : les quatre orientations, chacune dans sa pastille. */
const ORIENT_CHIP = { kein_pruefbedarf: "slate", unterkunft_pruefen: "amber",
  unterkunft_vorhanden: "green", angaben_fehlen: "blue" };
const ORIENT_RANG = { unterkunft_pruefen: 0, angaben_fehlen: 1, unterkunft_vorhanden: 2, kein_pruefbedarf: 3 };
/** Les besoins pratiques du concept §4 : ils vont dans la fiche, pas dans l'URL. */
const BEDUERFNISSE = ["Parkplatz", "späte Anreise", "Küche", "Einzelzimmer"];
const DRING_CHIP = { hoch: "red", mittel: "amber", niedrig: "blue", keine: "slate", unbekannt: "slate" };
const DRING_TEXT = { hoch: "hoch", mittel: "mittel", niedrig: "niedrig", keine: "keine", unbekannt: "unbekannt" };
const WAHL_TEXT = { unterkunft: "Unterkunft", fahrt: "Fahrt", offen: "offen" };
/** Le nom ALLEMAND de chaque paramètre de la clause 224. Un écran ne montre
 *  pas un identifiant de code : `kandidatAbKm` ne se traduit pas, et laissé
 *  tel quel il sortirait des cinq langues par la porte de derrière. */
const PARAM_TEXT = {
  kandidatAbKm: "Kandidat ab (km, einfache Fahrt)",
  kandidatAbMinuten: "Kandidat ab (Minuten, einfache Fahrt)",
  mindestTageInFolge: "Mindestens Tage in Folge",
  empfehlungAbErsparnisProzent: "Empfehlung ab Ersparnis (%)",
  zimmerTeilenErlaubt: "Zimmer teilen erlaubt",
  maxProNachtEuro: "Höchstpreis pro Nacht",
  entscheidungsVorlaufTage: "Vorlauf für die Entscheidung (Tage)",
};

/** Un montant, ou le mot qui dit pourquoi il n'y en a pas. Jamais un tiret
 *  muet et jamais zéro (docs/DESIGN-PREMIUM.md, principe 4). */
const geldOder = (betrag, wort) => (betrag == null ? tt(wort) : euro(betrag));

/** Un nombre saisi, ou `null`. Un champ vide reste vide : il ne devient pas
 *  zéro par un `+""` (la leçon du GeduldigesFeld). */
function zahlOderNull(v) {
  // BUGS-947 · S196-3 — « 1.200 » DEVENAIT 1,2 €, ET SANS UN MOT. L'échange
  // de la seule virgule laissait les points en place : « 1.200 » passait pour
  // mille deux cents millièmes et « 1.200,50 » devenait « 1.200.50 », donc
  // `null`. Tout prix tapé avec son séparateur de milliers sortait faux ou
  // disparaissait, et c'est ce prix-là qui devient le `kostenEuro` d'une
  // décision. `zahlAusDe` est l'autorité du module pour cette lecture.
  return zahlAusDe(v);
}

/** Le prix par nuit de l'offre : saisi tel quel, ou tiré du PRIX TOTAL
 *  (concept §5 : « prix total ») divisé par les nuits. Sans l'un ni l'autre,
 *  `null` : « prüfen », jamais zéro. */
function preisJeNacht(ang, tage, nacht, naechteBekannt = null) {
  const p = zahlOderNull(ang && ang.preis);
  if (p != null) return p;
  const g = zahlOderNull(ang && ang.gesamt);
  const n = naechteBekannt != null ? naechteBekannt : (nacht ? tage : tage - 1);
  return g != null && n > 0 ? Math.round((g / n) * 100) / 100 : null;
}

/** Le budget du séjour (concept §4) : jusqu'où une Unterkunft vaut mieux que
 *  la route tous les jours. Du Tank réel s'il est connu, sinon de la règle
 *  de trajet ; sinon `null`, et la fiche dit « offen ». */
function budgetVon(d) {
  if (d && d.tank && d.tank.bekannt && d.tank.lohntBisEuro > 0) return d.tank.lohntBisEuro;
  const f = d && d.fahrt && d.fahrt.betrag, a = d && d.anAbreise && d.anAbreise.betrag;
  if (f != null && a != null && f - a > 0) return Math.round((f - a) * 100) / 100;
  return null;
}

// ============================================================
//  PERF 03.11.2026 (audit client : Unterkunft 1,0 s en prod, 494 ms de
//  rendu en dev, 3 800–4 400 nœuds DOM). La liste rendait TOUS les dossiers
//  à chaque rendu de l'écran — une lettre tapée dans une offre recalculait
//  et redessinait toutes les cartes, chacune avec son unterkunftKosten, ses
//  deux preisJeNacht, sa suchFiche et ses ttSatz. Trois remèdes, aucun
//  texte ne change :
//   · la carte est un composant mémoïsé (`UkeFall`) : elle ne se redessine
//     que si SON dossier, SON offre, SES motifs ou SA décision changent ;
//   · les calculs de la carte sont en useMemo par dossier ;
//   · la liste montre les FALL_SEITE premiers cas, « Mehr anzeigen » ajoute
//     la page suivante — même contenu, même ordre.
//  Les gestes passent par `api.current` (le dernier rendu de l'écran) : une
//  carte qui ne s'est pas redessinée n'appelle jamais une fonction périmée.
//  Banc : src/__tests__/perf-0311/unterkunft-liste.test.jsx (règles : ../fallListe.js)
// ============================================================
// Le dossier calculé d'un cas, gardé tant que le cas, son offre et la règle sont les mêmes objets.
const DOSSIER_CACHE = new WeakMap();
const UkeFall = memo(function UkeFall({ d, eintrag: eintragP, api, regeln, darfIchSchreiben, faelle, unterkuenfte,
  zuordnungen, entscheidungen, tankAnfragen, weeks, baustellenAdr, angebote, wahlen, fehler, beduerfnisse,
  schrittGruende, rueckblicke, gruende, messen: messenP, toast: toastP }) {
  const g = (n) => (...a) => api.current[n](...a);
  const [festhalten, zuordnungAnlegen, kandidatEntfernen, schritt, rueckblickSpeichern, zuruecknehmen,
    setzeAngebot, setAngebote, setWahlen, setGruende, setBeduerfnisse, setSchrittGruende, setRueckblicke] = FALL_GESTEN.map(g);
  const messen = typeof messenP === "function" ? g("messen") : messenP;
  const toast = toastP ? g("toast") : toastP;
  const festgehaltenFuer = () => eintragP;
          const k = d.schluessel;
          const angK = angebote[k], bedK = beduerfnisse[k];
          const ang = angebote[k] || {};
          const eintrag = festgehaltenFuer(d);
          const wahl = wahlen[k] || "";
          // perf 03.11 : les trois calculs de l'offre, une fois par dossier et par offre.
          const { ukNeu, grenze, ers, geschaetzt } = useMemo(() => {
          const ukNeu = unterkunftKosten({
            naechte: d.naechte.naechte,
            preisProNachtEuro: preisJeNacht(ang, d.tageInFolge.laenge, false, d.naechte.naechte),
            fixkostenEuro: zahlOderNull(ang.fix) || 0,
            lokaleFahrtenEuro: zahlOderNull(ang.lokal) || 0,
            stornoEuro: zahlOderNull(ang.storno) || 0,
            regeln,
          });
          const grenze = wirtschaftlichkeitsGrenze({ budgetEuro: budgetVon(d), naechte: d.naechte.naechte,
            preisProNachtEuro: preisJeNacht(ang, d.tageInFolge.laenge, false, d.naechte.naechte) });
          // W8 : sans offre, l'estimation du dossier au prix standard ; `ukNeu` reste vide, l'offre reste à saisir
          const geschaetzt = ukNeu.betrag == null && ukNeu.grund === "preis_unbekannt" && regeln && regeln.standardNacht && d.unterkunft && d.unterkunft.betrag != null ? d.unterkunft : null;
          const ers = ersparnisRechnen({ fahrtEuro: d.fahrt && d.fahrt.betrag,
            unterkunftEuro: geschaetzt ? geschaetzt.betrag : ukNeu.betrag,
            anAbreiseEuro: d.anAbreise ? d.anAbreise.betrag : null, regeln });
          return { ukNeu, grenze, ers, geschaetzt };
          }, [d, angK, regeln]);   // eslint-disable-line react-hooks/exhaustive-deps
          // Le refus dit pourquoi, et le `title` le porte (règle de la maison).
          const warumNicht = !wahl ? tt("Zuerst die Entscheidung wählen")
            : (wahl === "unterkunft" && !clean(ang.name) ? tt("Das gewählte Angebot ist Pflicht.")
              : (wahl === "unterkunft" && !clean(ang.quelle) ? tt("Die Quelle des Angebots ist Pflicht.")
                : (wahl === "unterkunft" && ukNeu.betrag == null ? tt("Die Kosten des Angebots sind Pflicht.")
                  : (wahl === "fahrt" && d.signalStark && !clean(gruende[k + "|wahl"])
                    ? tt("Ein Grund ist Pflicht: das Signal (Kosten oder Ruhe) bleibt bestehen.")
                    : (wahl === "unterkunft" && grenze.ueber && !clean(gruende[k + "|wahl"])
                      ? tt("Ein Grund ist Pflicht: die Unterkunft liegt über der Wirtschaftlichkeitsgrenze (z. B. Ruhe).")
                      : "")))));
          // perf 03.11 : séjour, liens, fiche et charge — une fois par dossier et par besoins cochés.
          const { links, bed, fiche, last } = useMemo(() => {
          const aufenthalt = aufenthaltDaten({ von: d.tageInFolge.von, naechte: d.naechte.naechte, anreiseVorabend: dossierMitVorabend(d) });   // T42 : la veille compte
          const links = suchLinks({ ort: d.ziel, anreise: aufenthalt.anreise, abreise: aufenthalt.abreise });
          const bed = beduerfnisse[k] || {};
          const fiche = suchFiche({ ort: d.ziel, anreise: aufenthalt.anreise, abreise: aufenthalt.abreise,
            naechte: d.naechte.naechte, budgetEuro: budgetVon(d),
            beduerfnisse: BEDUERFNISSE.filter((b) => bed[b]).map((b) => tt(b)) }).split("\n").map((z) => ttSatz(z)).join("\n");
          const last = fahrLast({ kmEinfach: d.entfernung.km.bekannt ? d.entfernung.km.wert : null,
            minutenEinfach: d.entfernung.minuten.bekannt ? d.entfernung.minuten.wert : null,
            planTage: d.tageInFolge.laenge });
          return { links, bed, fiche, last };
          }, [d, bedK]);   // eslint-disable-line react-hooks/exhaustive-deps
          const schrittIndex = eintrag ? UNTERKUNFT_SCHRITTE.indexOf(clean(eintrag.schritt)) : -1;
          const naechsterSchritt = eintrag && clean(eintrag.wahl) === "unterkunft"
            ? UNTERKUNFT_SCHRITTE[schrittIndex + 1] || null : null;
          return (
            <Kurz key={k} was={`${d.mitarbeiterName || tt("unbekannt")} · ${d.baustelle || tt("unbekannt")}`} wert={tt(ORIENTIERUNG_TEXT[d.orientierung] || STAND_TEXT[d.stand] || d.stand)} ton={d.orientierung === "unterkunft_pruefen" ? (d.signalStark ? "rot" : "orange") : ""}><article className="uke-fall card" data-anker="unterkunft-entscheidung.fall">
              <header className="uke-fall-kopf">
                <span className="uke-fall-wer">{d.mitarbeiterName || tt("unbekannt")}</span>
                <span className="uke-fall-wo">{d.baustelle || tt("unbekannt")}</span>
                <span className={"wchip " + (d.orientierung === "unterkunft_pruefen" && d.signalStark
                  ? "red" : (ORIENT_CHIP[d.orientierung] || STAND_CHIP[d.stand] || "slate"))}
                  data-anker="unterkunft-entscheidung.fall.stand" title={tt(STAND_TEXT[d.stand] || d.stand)}>
                  {tt(ORIENTIERUNG_TEXT[d.orientierung] || STAND_TEXT[d.stand] || d.stand)}
                </span>
                {/* QUI A POSÉ CETTE FICHE — corrigé le 02.10, mesuré à l'écran.
                    Cette pastille disait « von Hand » pour TOUTE fiche, y compris
                    celle que la Prüfung automatique venait d'écrire. C'est le
                    contraire de la clause 322 : Proprietaire veut que la machine
                    sélectionne et qu'un homme examine ENSUITE, et l'examen
                    commence par savoir qui propose. Pire, le travail de la
                    machine était attribué à un collègue. La source est portée
                    par la fiche (`quelle`), elle n'est pas devinée ici. */}
                {d.manuell && (
                  <span className="wchip slate" data-anker="unterkunft-entscheidung.fall.manuell"
                    title={[d.manuell.grund, d.manuell.angelegtVon].filter(Boolean).join(" — ")}>
                    {tt(String(d.manuell.quelle || "") === "automatisch"
                      ? "Automatische Prüfung" : "von Hand")}</span>
                )}
              </header>
              {d.teilBett && (
                <div className="hint">{zeichen("🛏")} {d.teilBett.name}: {tt("Bett für")} {d.teilBett.tageMitBett} {tt("von")} {d.teilBett.tage} {tt("geplanten Tagen")}, {tt("ohne Bett ab")} {datumDe(d.teilBett.ohneAb)}</div>)}
              {d.motiv && d.motiv.length > 0 && (
                <ul className="uke-motiv" data-anker="unterkunft-entscheidung.fall.motiv">
                  {d.motiv.map((m) => <li key={m}>{ttSatz(m)}</li>)}
                </ul>
              )}
              {d.naechsteAktion && d.naechsteAktion !== "keine" && (
                <div className="hint" data-anker="unterkunft-entscheidung.fall.aktion">
                  {`${tt("Nächste Aktion")}: ${tt(d.naechsteAktion)}`}
                </div>
              )}

              {/* ============================================================
                  25.10.2026, D2 — « LA TAILLE DES INFO DOIT AVOIR UN TAILLE
                  STANDART » (Proprietaire, le même ordre que celui du défilement).

                  MESURE AU NAVIGATEUR (staging train 12, compte master,
                  1440 x 900) : la liste des cas rendait 91 033 px pour 90
                  cas — la PAGE faisait 92 013 px, soit cent deux écrans. La
                  liste est bornée depuis ce jour (== ANKER-D2-LANGE-LISTEN ==,
                  styles.js) et la page revient à 1 521 px ; mais un cas
                  mesure 972 px de MÉDIANE (939 au plus court, 1 112 au plus
                  long), presque DEUX fenêtres de la taille standard. Borner
                  la liste ne suffisait donc pas : on y lisait la moitié d'un
                  cas. C'est le CAS qui est hors standard, et cela ne se
                  répare pas dans la feuille de style.

                  CE QUI RESTE DEHORS est ce qui sert à CHOISIR quel cas
                  ouvrir : le nom, le chantier, la pastille d'état, les
                  motifs, la prochaine action — et, s'il y en a une,
                  l'ERREUR : une alerte cachée dans un dépliant fermé n'est
                  pas une alerte, elle est donc restée hors du dépliant, en
                  bas du cas.

                  L'IDIOME EST CELUI DE CET ÉCRAN, pas un idiome neuf :
                  `.uke-fiche-auf` (la Suchfiche, plus bas) et le dépliant
                  « Kandidat eintragen » de ce même fichier (l.639) sont déjà
                  des `summary` fermés par défaut. C'est aussi la lettre de
                  la clause 502 : « les dépliants restent repliés pour que la
                  grille reste dans le premier écran et demi ».

                  AUCUNE PORTE, AUCUN DROIT, AUCUN TEXTE NE BOUGE : le corps
                  du cas est le même, à la ligne près — son indentation est
                  laissée telle quelle pour que le diff reste lisible et que
                  rien d'autre que l'enveloppe ne change.
                  ============================================================ */}
              <details className="uke-fall-mehr" data-anker="unterkunft-entscheidung.fall.mehr">
                <summary className="uke-fall-mehr-auf">{tt("Fakten und Entscheidung")}</summary>

              <dl className="uke-fakten">
                <div data-anker="unterkunft-entscheidung.fall.entfernung">
                  <dt>{tt("Entfernung (einfach)")}</dt>
                  <dd>
                    {d.entfernung.km.bekannt
                      ? `${zahlDe(d.entfernung.km.wert)} km`
                      : tt("unbekannt")}
                    {/* 01.10.2026 · Wortlaut 330 (sonde ue-r1) : avec des km connus et une
                        durée inconnue, la ligne ne disait RIEN de la durée. Un inconnu
                        se nomme : sans lui, « 142 km » se lit comme le fait entier. */}
                    {d.entfernung.minuten.bekannt ? ` · ${d.entfernung.minuten.wert} min`
                      : (d.entfernung.km.bekannt ? ` · ${tt("Fahrzeit unbekannt")}` : "")}
                    <span className="uke-quelle">
                      {tt(QUELLE_LABEL[d.entfernung.km.bekannt ? d.entfernung.km.quelle
                        : (d.entfernung.stufenQuelle || "unbekannt")])}
                    </span>
                    {d.entfernung.stufe && !d.entfernung.km.bekannt
                      ? <span className="hint">{` (${tt("PLZ-Heuristik")}: ${d.entfernung.stufe})`}</span> : null}
                    {/* 01.10.2026 — D'OÙ PART CETTE ROUTE. Un chiffre de
                        kilomètres ne dit pas d'où on compte. Quand l'homme
                        dort déjà dans un logement (pour un autre chantier),
                        la route part de là, et celui qui décide doit le lire
                        sur la même ligne que le chiffre — sinon il croit lire
                        la route depuis le domicile. Aucune adresse n'est
                        affichée : le FAIT, jamais le domicile de personne. */}
                    {/* 01.10.2026 — LE SÉJOUR, dit à côté de la distance de CE
                        dossier. La ligne nomme les chantiers du séjour pour
                        qu'on ne lise pas deux fois les mêmes jours, et la
                        distance affichée reste celle de ce dossier là. */}
                    {d.verbund && d.verbund.baustellen.length > 1 && (
                      <span className="hint" data-anker="unterkunft-entscheidung.fall.verbund">
                        {` (${tt("ein Einsatz über")} ${d.verbund.baustellen.length} `
                          + `${tt("benachbarte Baustellen")}: ${d.verbund.baustellen.join(", ")}`
                          + ` · ${d.verbund.folge.laenge} ${tt("Tage in Folge")})`}
                      </span>
                    )}
                    {d.andereUnterkunft && (
                      <span className="hint" data-anker="unterkunft-entscheidung.fall.start-unterkunft">
                        {` (${tt("ab der Unterkunft")} ${d.andereUnterkunft.name}`
                          + `${d.andereUnterkunft.baustelle ? `, ${tt("Baustelle")} ${d.andereUnterkunft.baustelle}` : ""})`}
                      </span>
                    )}
                    {typeof messen === "function" && !d.entfernung.km.bekannt && (
                      <button type="button" className="btn-ghost uke-messen"
                        data-anker="unterkunft-entscheidung.fall.messen"
                        onClick={() => messen((faelle || []).find((f) =>
                          clean(f.baustelle) === clean(d.baustelle)
                          && clean(f.mitarbeiterName) === clean(d.mitarbeiterName)) || {})}>
                        {tt("Entfernung berechnen")}
                      </button>
                    )}
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.fahrlast">
                  <dt>{tt("Fahrbelastung")}</dt>
                  <dd>
                    {last.taeglichKm != null
                      ? <>
                        <span className="num">{`${deZahl(last.taeglichKm)} km`}</span>
                        <span className="uke-formel">
                          {`${tt("täglich hin und zurück")} · ${tt("mit Unterkunft")}: ${deZahl(last.mitUnterkunftKm)} km`
                            + (last.lokaleBekannt ? "" : ` ${tt("(ohne lokale Fahrten)")}`)}
                        </span>
                        {last.taeglichStunden != null && (
                          <span className="hint">{`${deZahl(last.taeglichStunden)} ${stdEinheit()} ${tt("am Steuer")} · ${tt("mit Unterkunft")}: ${deZahl(last.mitUnterkunftStunden)} ${stdEinheit()}`}</span>
                        )}
                      </>
                      : <span className="hint">{tt("unbekannt")}</span>}
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.naechte">
                  <dt>{tt("Nächte")}</dt>
                  <dd>
                    {d.naechte.bekannt ? d.naechte.naechte : tt("unbekannt")}
                    <span className="uke-formel">{ttSatz(d.naechte.formel)}</span>
                    <span className="hint">
                      {`${tt("Tage in Folge")}: ${d.tageInFolge.laenge}`}
                      {d.tageInFolge.von ? ` (${tag(d.tageInFolge.von)} → ${tag(d.tageInFolge.bis)})` : ""}
                    </span>
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.fahrt">
                  <dt>{tt("Wiederholte Fahrten")}</dt>
                  <dd>
                    <span className="num">{geldOder(d.fahrt && d.fahrt.betrag,
                      d.fahrt && d.fahrt.grund === "regel_fehlt" ? "Regel fehlt" : "prüfen")}</span>
                    <span className="uke-formel">{ttSatz((d.fahrt && d.fahrt.formel)) || tt("Regel fehlt")}</span>
                    {(d.fahrt && d.fahrt.annahmen || []).map((a) => (
                      <span className="hint" key={a}>{ttSatz(a)}</span>
                    ))}
                  </dd>
                </div>
                {/* WORTLAUT 269 — le Tank réel de cette ligne. Sans demande
                    passée, on le dit : « kein Tank-Verlauf », jamais un zéro. */}
                <div data-anker="unterkunft-entscheidung.fall.tankgeld">
                  <dt>{tt("Tankgeld (Kraftstoff)")}</dt>
                  <dd>
                    {d.tank && d.tank.bekannt
                      ? <>
                        <span className="num">{euro(d.tank.pendelnEuro)}</span>
                        <span className="uke-formel">{ttSatz(d.tank.formel)}</span>
                        {d.tank.lohntBisEuro > 0 && (
                          <span className="hint">
                            {`${tt("Unterkunft lohnt sich bis")} ${euro(d.tank.lohntBisEuro)}`}
                            {d.tank.lohntBisProNacht != null
                              ? ` · ${euro(d.tank.lohntBisProNacht)} ${tt("pro Nacht")}` : ""}
                          </span>
                        )}
                        <span className="hint">
                          {d.kostenQuelle === "regel"
                            ? tt(regeln && regeln.regelQuelle === "standard" ? "geschätzt: Entfernung × Standardwert je Kilometer" : "geschätzt: Entfernung × Fahrtregel (noch keine Tank-Anfrage)")
                            : `${tt("aus bisherigen Tank-Anfragen")}: ${d.tankTage} ${tt(+d.tankTage === 1 ? "Tag" : "Tage")}`}
                        </span>
                      </>
                      : <span className="hint">{tt("kein Tank-Verlauf für diese Strecke")}</span>}
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.unterkunft">
                  <dt>{tt("Unterkunft")}</dt>
                  <dd>
                    <span className="num">{geldOder(geschaetzt ? geschaetzt.betrag : ukNeu.betrag, "prüfen")}</span>
                    <span className="uke-formel">{ttSatz((geschaetzt || ukNeu).formel)}</span>
                    {geschaetzt && <span className="hint" data-anker="unterkunft-entscheidung.fall.standardwert">{`${regeln.standardNacht.quelle}. ${tt("Ein Angebot eintragen ersetzt ihn.")}`}</span>}
                    {/* TROIS ÉTATS, et jamais un quatrième par défaut : sans
                        plafond fixé (clause 224 ⑥) on le DIT, et sans prix à
                        comparer on ne prétend pas être dans la limite. */}
                    {/* WORTLAUT 273 ④ : la limite de CE dossier, son prix de
                        bascule. Pas de plafond fixe ; au-dessus, un motif. */}
                    {grenze.bekannt && (
                      <span className={"hint" + (grenze.ueber ? " uke-ueber" : "")}
                        data-anker="unterkunft-entscheidung.fall.grenze">
                        {`${tt("Wirtschaftlichkeitsgrenze")}: ${euro(grenze.grenzeProNacht)} ${tt("pro Nacht")}`}
                        {grenze.ueber ? ` · ${tt("darüber: nur mit Grund (z. B. Ruhe)")}` : ""}
                      </span>
                    )}
                    <span className="hint">
                      {ukNeu.deckelStand === "kein_deckel"
                        ? tt("kein fester Deckel: die Grenze folgt aus der Wirtschaftlichkeit (Wortlaut 273)")
                        : (ukNeu.deckelStand === "ueber" ? tt("über dem hinterlegten Deckel")
                          : (ukNeu.deckelStand === "innerhalb" ? tt("innerhalb des Deckels")
                            : tt("Deckel: nicht prüfbar, Preis unbekannt")))}
                    </span>
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.ersparnis">
                  <dt>{tt("Ersparnis")}</dt>
                  <dd>
                    <span className="num">{geldOder(ers.ersparnisEuro, "prüfen")}</span>
                    <span className="uke-formel">{ttSatz(ers.formel)}</span>
                    <span className="hint">
                      {ers.schwelleProzent == null ? tt("Schwelle fehlt")
                        : `${tt("Schwelle")}: ${ers.schwelleProzent} %`}
                    </span>
                  </dd>
                </div>
                <div data-anker="unterkunft-entscheidung.fall.dringlichkeit">
                  <dt>{tt("Dringlichkeit")}</dt>
                  <dd>
                    <span className={"wchip " + (DRING_CHIP[d.dringlichkeit.stufe] || "slate")}>
                      {tt(DRING_TEXT[d.dringlichkeit.stufe] || d.dringlichkeit.stufe)}
                    </span>
                    {d.dringlichkeit.gruende.map((g) => <span className="hint" key={g}>{ttSatz(g)}</span>)}
                    <span className="hint">
                      {d.dringlichkeit.entscheidenBis
                        ? `${tt("Entscheiden bis")}: ${tag(d.dringlichkeit.entscheidenBis)}`
                        : tt("Entscheidungsfrist unbekannt")}
                    </span>
                  </dd>
                </div>
              </dl>

              {/* LA RECHERCHE EXTERNE : destination et dates, rien d'autre. */}
              <div className="uke-suche" data-anker="unterkunft-entscheidung.fall.suche">
                <span className="uke-param-name">{tt("Externe Suche")}</span>
                <span className="uke-wert">
                  {`${d.suche && d.suche.ziel ? d.suche.ziel : tt("unbekannt")}`}
                  {d.suche && d.suche.von ? ` · ${tag(d.suche.von)} → ${tag(d.suche.bis) || tt("offen")}` : ""}
                </span>
                {d.suche && d.suche.url
                  ? <a className="btn-ghost" href={d.suche.url} target="_blank" rel="noreferrer noopener">
                    {tt("Suche öffnen")}</a>
                  : (links.length ? null
                    : <span className="hint">{tt(d.suche ? d.suche.text : "Zielort unbekannt")}</span>)}
                <span className="hint">{tt("Die Privatadresse des Mitarbeiters wird nie mitgegeben.")}</span>
                {links.map((l) => (
                  <a key={l.key} className="btn-ghost" href={l.url} target="_blank" rel="noreferrer noopener"
                    data-anker={"unterkunft-entscheidung.fall.suche." + l.key}>
                    {`${tt("Suchen bei")} ${l.name}`}</a>
                ))}
                {!links.length && <span className="hint">{tt("Suche braucht Ziel und mindestens eine Nacht.")}</span>}
                <div className="uke-beduerfnisse" role="group" aria-label={tt("Bedürfnisse")}>
                  {BEDUERFNISSE.map((b) => (
                    <label key={b} className="chk">
                      <input type="checkbox" className="uke-chk" checked={!!bed[b]}
                        onChange={() => setBeduerfnisse((x) => ({ ...x, [k]: { ...(x[k] || {}), [b]: !bed[b] } }))} />
                      {tt(b)}
                    </label>
                  ))}
                </div>
                <details data-anker="unterkunft-entscheidung.fall.suche.fiche">
                  {/* 01.10.2026 — LA LOI DU POUCE, MESURÉE AU NAVIGATEUR.
                      Ce dépliant faisait 19 px de haut au téléphone, là où son
                      frère de trois cents lignes plus haut (« Kandidat von
                      Hand eintragen ») en fait 44 : celui-là porte la règle
                      `.uke-neu>summary{min-height:var(--tap)}`, celui-ci n'en
                      avait aucune. Rien ne l'avait vu parce que l'instrument
                      de la loi du pouce ne mesure que `button, a[href],
                      input, select, textarea, [role=button]` — un `<summary>`
                      est une cible que le doigt touche et qu'aucune sonde ne
                      compte. La hauteur se donne en CSS, comme chez le frère,
                      et non par une classe de pastille : la correction est la
                      taille de la cible, pas un changement d'allure. */}
                  <summary className="uke-fiche-auf">{tt("Suchfiche")}</summary>
                  <pre className="uke-fiche">{fiche}</pre>
                  {/* ============================================================
                      BUGS-947 · n 437 — LE SUCCES ET L'ECHEC DU MEME BOUTON
                      SE RESSEMBLAIENT, DE DEUX FACONS MESUREES.

                      Les deux chemins d'echec de ce bouton peignaient
                      « Kopieren nicht möglich » SANS le type. Ce que cela
                      coute, aux deux endroits ou la maison l'a ecrit :

                        src/styles.js — la propriete qui decide (`.toast`
                        + `background`) rend TROIS regles, pas une de plus :
                          :172   .toast{background:${C.shell};color:#fff;…}
                          :173   .toast.err{background:${C.red}}  ← #A2332F
                          :1307  .toast{background:rgba(19,26,38,.92);…}
                        src/legacy/App.jsx:1209 · :1211 · :3734
                          const toast=useCallback((msg,type="ok")=>…
                          setTimeout(…, TOAST_MS[type] || TOAST_MS.ok)
                          TOAST_MS={ok:2600,warn:7000,err:9000}

                      16.10.2026 — CORRECTION : ce bloc disait « sans type,
                      le fond neutre de la coque ». Les deux moities etaient
                      fausses. `type` a une VALEUR PAR DEFAUT, donc il
                      n'existe pas d'appel sans type : un appel nu arrive
                      TYPE « ok », classe `toast ok`, et `.toast.ok` n'a
                      aucune regle. Et le fond n'est pas celui de la coque :
                      `.toast` est ecrit deux fois a specificite EGALE
                      (0,1,0), donc :1307 gagne par l'ordre de source et
                      ecrase la l.172.

                      DONC L'ECHEC N'ETAIT PAS NON PEINT, IL ETAIT PEINT EN
                      SUCCES : meme fond et memes 2600 ms qu'une
                      confirmation, par la meme porte et le meme type. Avec
                      « err », `.toast.err` (0,2,0) bat les deux `.toast` :
                      rouge, et 9000 ms.
                      Le banc S98 de ce module mesure deja les trois durees
                      (« la duree n'est plus la meme pour tous ») : la moitie
                      duree etait nommee par la maison avant nous.

                      LES DEUX CHEMINS, PAS UN : le `.catch` de la promesse
                      (navigateur qui refuse l'acces au presse-papier) et le
                      `catch` du bloc (pas de `navigator.clipboard` du tout).
                      N'en peindre qu'un laisserait la moitie des echecs
                      ressembler a un succes.
                      ============================================================ */}
                  <button type="button" className="btn-ghost"
                    onClick={() => {
                      try {
                        navigator.clipboard.writeText(fiche)
                          .then(() => toast && toast(tt("Suchfiche kopiert.")))
                          .catch(() => toast && toast(tt("Kopieren nicht möglich — bitte markieren und kopieren."), "err"));
                      } catch { if (toast) toast(tt("Kopieren nicht möglich — bitte markieren und kopieren."), "err"); }
                    }}>{tt("Suchfiche kopieren")}</button>
                </details>
              </div>

              {/* L'OFFRE. Quatre champs patients (clause 249) : aucun refus
                  pendant la frappe, le jugement vient à la sortie du champ. */}
              {!eintrag && (() => {
                // WORTLAUT 271 ④ — les logements déjà utilisés près du
                // chantier, du plus proche au moins proche ; « nicht
                // wieder » n'en fait plus partie.
                const bekannt = bekannteUnterkuenfte({ entscheidungen: entscheidungen || [],
                  baustelle: d.baustelle, baustellenAdr }).slice(0, 3);
                if (!bekannt.length) return null;
                return (
                  <div className="uke-bekannt" data-anker="unterkunft-entscheidung.fall.bekannt">
                    <span className="uke-param-name">{tt("Bekannte Unterkünfte in der Nähe")}</span>
                    {bekannt.map((b) => (
                      <div key={b.schluessel} className="uke-bekannt-z">
                        <span className="uke-wert">
                          {`${b.name} · ${tt(NAEHE_TEXT[b.naehe])} · `}
                          {b.preisProNacht == null ? tt("Preis unbekannt") : `${euro(b.preisProNacht)} ${tt("pro Nacht")}`}
                          {` · ${b.anzahl}× · ${tt("zuletzt")} ${b.letzterAufenthalt}`}
                          {b.wieder === true ? ` · ${tt("wieder buchen")}` : ""}
                        </span>
                        {b.notiz && <span className="hint">{b.notiz}</span>}
                        <button type="button" className="btn-ghost"
                          data-anker="unterkunft-entscheidung.fall.bekannt.uebernehmen"
                          onClick={() => setAngebote((a) => ({ ...a, [k]: { ...(a[k] || {}),
                            name: b.name, quelle: b.quelle, lien: b.lien, unterkunftId: b.unterkunftId || "",
                            preis: b.preisProNacht == null ? "" : String(b.preisProNacht).replace(".", ","),
                            geprueftAm: "" } }))}>
                          {tt("Übernehmen (Preis neu prüfen)")}
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}
              {/* 01.10.2026 · S6 — L'ERFAHRUNGSGEDÄCHTNIS QUAND UNE UNTERKUNFT
                  EST EXAMINÉE (concept concret v1, §4 : « Lors du précédent
                  séjour, l'arrivée après 22 h n'était pas possible »). La
                  situation est le chantier, l'offre tapée et le client du
                  plan ; l'action ouvre le lien de l'offre, et seulement s'il
                  est une adresse web. */}
              {!eintrag && (
                <div data-anker="erfahrung.wirt">
                  <ErfahrungAbschnitt bereich="unterkunft" toast={toast} archiv="auf-klick"
                    kontext={{ baustelle: clean(d.baustelle) || null, unterkunft: clean(ang.name) || null,
                      kunde: kundeFuerBaustelle(weeks, d.baustelle) }}
                    aktionen={/^https?:\/\//i.test(clean(ang.lien))
                      ? { ankunft_pruefen: () => window.open(clean(ang.lien), "_blank", "noopener") } : null} />
                </div>
              )}
              {!eintrag && darfIchSchreiben && (
                <div className="uke-angebot">
                  {/* UNE DE NOS MAISONS, OU UNE OFFRE EXTERNE. Choisir une
                      maison remplit l'offre ET prépare la Zuordnung : c'est
                      la fin de la double saisie. Le choix vide reste
                      possible : toutes les offres ne sont pas à nous. */}
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.haus">
                    <span>{tt("Eigene Unterkunft")}</span>
                    <JosanWahl className="inp" value={ang.unterkunftId || ""}
                      onChange={(ev) => {
                        const id = ev.target.value;
                        const u = (unterkuenfte || []).find((x) => x && x.id === id) || null;
                        setAngebote((a) => ({ ...a, [k]: { ...(a[k] || {}),
                          unterkunftId: id,
                          name: u ? u.name : (a[k] || {}).name || "",
                          quelle: u ? tt("Eigene Unterkunft") : (a[k] || {}).quelle || "" } }));
                      }}>
                      <option value="">{tt("externes Angebot")}</option>
                      {(unterkuenfte || []).map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </JosanWahl>
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.name">
                    <span>{tt("Angebot")}</span>
                    <GeduldigesFeld className="inp" value={ang.name || ""}
                      placeholder={tt("noch einzutragen")}
                      onCommit={(v) => setzeAngebot(k, "name", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.quelle">
                    <span>{tt("Quelle")}</span>
                    <GeduldigesFeld className="inp" value={ang.quelle || ""}
                      placeholder={tt("noch einzutragen")}
                      onCommit={(v) => setzeAngebot(k, "quelle", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.lien">
                    <span>{tt("Link")}</span>
                    <GeduldigesFeld className="inp" value={ang.lien || ""} placeholder={tt("optional")}
                      onCommit={(v) => setzeAngebot(k, "lien", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.kapazitaet">
                    <span>{tt("Plätze")}</span>
                    <GeduldigesFeld className="inp num" inputMode="numeric" value={ang.kapazitaet || ""}
                      placeholder={tt("unbekannt")} onCommit={(v) => setzeAngebot(k, "kapazitaet", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.gesamt">
                    <span>{tt("Preis gesamt")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.gesamt || ""}
                      placeholder={tt("oder pro Nacht")} onCommit={(v) => setzeAngebot(k, "gesamt", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.preis">
                    <span>{tt("Preis pro Nacht")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.preis || ""}
                      placeholder={tt("unbekannt")}
                      onCommit={(v) => setzeAngebot(k, "preis", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.fix">
                    <span>{tt("Fixkosten")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.fix || ""}
                      placeholder="0" onCommit={(v) => setzeAngebot(k, "fix", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.lokal">
                    <span>{tt("Lokale Fahrten")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.lokal || ""}
                      placeholder="0" onCommit={(v) => setzeAngebot(k, "lokal", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.storno">
                    <span>{tt("Stornokosten")}</span>
                    <GeduldigesFeld className="inp num" inputMode="decimal" value={ang.storno || ""}
                      placeholder="0" onCommit={(v) => setzeAngebot(k, "storno", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.storno-bedingungen">
                    <span>{tt("Stornobedingungen")}</span>
                    <GeduldigesFeld className="inp" value={ang.stornoBedingungen || ""} placeholder={tt("optional")}
                      onCommit={(v) => setzeAngebot(k, "stornoBedingungen", v)} />
                  </label>
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.angebot.geprueft">
                    <span>{tt("Geprüft am")}</span>
                    <DatumFeld className="inp" value={ang.geprueftAm || ""}
                      onChange={(ev) => setzeAngebot(k, "geprueftAm", ev.target.value)} />
                  </label><label className="uke-feld" data-anker="unterkunft-entscheidung.fall.anreise-vorabend"><span>{tt("Anreise am Vorabend")}</span><input type="checkbox" className="uke-chk" checked={!!ang.anreiseVorabend} disabled={!darfIchSchreiben} onChange={(ev) => setzeAngebot(k, "anreiseVorabend", ev.target.checked)} /></label><label className="uke-feld" data-anker="unterkunft-entscheidung.fall.abreise-folgetag"><span>{tt("Abreise am Folgetag")}</span><input type="checkbox" className="uke-chk" checked={!!ang.abreiseFolgetag} disabled={!darfIchSchreiben} onChange={(ev) => setzeAngebot(k, "abreiseFolgetag", ev.target.checked)} /></label>{darfIchSchreiben && angebotAnlegbar(ang) && <button type="button" className="linkbtn" data-anker="unterkunft-entscheidung.fall.als-unterkunft" onClick={() => api.current.alsUnterkunftAnlegen(k, d, ang)}>{zeichen("🏠")} {tt("Als Unterkunft anlegen")}</button>}
                  {/* Le motif du choix (concept §3 et §5) : obligatoire si
                      la route est gardée malgré un signal fort ; utile aussi
                      pour une Unterkunft retenue pour le repos. */}
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.fahrt-grund">
                    <span>{tt(d.signalStark ? "Grund der Entscheidung (Pflicht bei Fahrt)" : "Grund der Entscheidung")}</span>
                    <GeduldigesFeld className="inp" value={gruende[k + "|wahl"] || ""}
                      placeholder={tt(d.signalStark ? "Pflicht" : "optional")}
                      onCommit={(v) => setGruende((g) => ({ ...g, [k + "|wahl"]: v }))} />
                  </label>
                  {d.manuell && (
                    <label className="uke-feld">
                      <span>{tt("Grund zum Entfernen des Kandidaten")}</span>
                      <GeduldigesFeld className="inp" value={gruende[k + "|kand"] || ""} placeholder={tt("Pflicht")}
                        onCommit={(v) => setGruende((g) => ({ ...g, [k + "|kand"]: v }))} />
                    </label>
                  )}
                </div>
              )}

              {/* CE QUI EST DÉJÀ DÉCIDÉ, et son chemin de retour. */}
              {eintrag && (
                <div className="uke-fest" data-anker="unterkunft-entscheidung.fall.festgehalten">
                  <span className="wchip green">{tt(WAHL_TEXT[eintrag.wahl] || eintrag.wahl)}</span>
                  <span className="uke-wert">
                    {`${eintrag.angebotName || tt("ohne Angebot")} · `}
                    {eintrag.kostenEuro == null ? tt("unbekannt") : euro(eintrag.kostenEuro)}
                    {` · ${tt("Quelle")}: ${eintrag.quelle || tt("unbekannt")}`}
                    {` · ${tt("entschieden von")} ${eintrag.entschiedenVon} ${tt("am")} ${datumDe(eintrag.entschiedenAm)}`}
                  </span>
                  <span className="hint">
                    {eintrag.gebucht == null ? tt("Buchung: unbekannt")
                      : tt(eintrag.gebucht ? "Buchung: erfolgt" : "Buchung: nicht erfolgt")}
                  </span>
                  {/* ============================================================
                      CONCEPT §8 — LA RÉÉVALUATION CIBLÉE, AVEC SON HISTORIQUE.

                      « Une demande conforme au budget ne relance pas tout le
                      dossier. Une modification importante entraîne une
                      réévaluation ciblée avec historique. »

                      Ce bloc n'apparaît QUE si quelque chose a changé depuis
                      le choix : un dossier dont les prémisses tiennent reste
                      muet, et un Tank dans le budget ne le réveille pas.

                      Il ne décide rien : il dit ce qui a changé, et rappelle
                      sur quoi la décision avait été prise. Rouvrir reste un
                      geste d'homme (le chemin de retour existe déjà :
                      « zurücknehmen », avec son motif obligatoire).
                      ============================================================ */}
                  {(() => {
                    const nb = neubewertung({ entscheidung: eintrag, fall: fallFuerEntscheidung(d, eintrag),
                      unterkuenfte, zuordnungen, anfragen: tankAnfragen, weeks,
                      heute: heuteIso() });
                    if (!nb || !nb.faellig) return null;
                    return (
                      <div className="uke-neubewertung" data-anker="unterkunft-entscheidung.fall.neubewertung">
                        <span className="wchip amber">{tt("Neu bewerten")}</span>
                        <ul className="uke-motiv">
                          {nb.aenderungen.map((a) => (
                            <li key={a.art}>{tt(a.text)}
                              {a.vorher != null && <span className="fns">{" "}
                                {a.vorher} → {a.nachher == null ? tt("weg") : a.nachher}</span>}</li>
                          ))}
                        </ul>
                        {/* L'HISTORIQUE : sur quoi la décision avait été prise.
                            Sans lui, « réévaluer » voudrait dire « recommencer à
                            zéro », et le travail de celui qui avait décidé
                            serait perdu. */}
                        <span className="hint" data-anker="unterkunft-entscheidung.fall.neubewertung.historie">
                          {`${tt("Entschieden am")} ${datumDe(nb.historie.entschiedenAm)}`}
                          {nb.historie.entschiedenVon ? ` ${tt("von")} ${nb.historie.entschiedenVon}` : ""}
                          {` · ${datumDe(nb.historie.von)} → ${datumDe(nb.historie.bis) || tt("offen")}`}
                          {nb.historie.budgetEuro != null ? ` · ${tt("Budget")} ${euro(nb.historie.budgetEuro)}` : ""}
                        </span>
                        {/* CE QUI NE SE COMPARE PAS SE DIT AUSSI : une prémisse
                            que la décision n'avait pas gardée, ou une source non
                            lue, ne rouvre rien — et ne disparaît pas non plus. */}
                        {nb.nichtVergleichbar.length > 0 && (
                          <span className="hint" data-anker="unterkunft-entscheidung.fall.neubewertung.ungeprueft">
                            {`${tt("Nicht vergleichbar")}: `}
                            {nb.nichtVergleichbar.map((n) => `${tt(n.text)} (${tt(n.warum)})`).join(" · ")}
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  {clean(eintrag.wahl) === "unterkunft" && (
                    <div className="uke-schritte" data-anker="unterkunft-entscheidung.fall.schritt">
                      {UNTERKUNFT_SCHRITTE.map((st, i) => (
                        <span key={st} className={"wchip " + (i <= schrittIndex ? "green" : "slate")}>
                          {tt(SCHRITT_TEXT[st])}</span>
                      ))}
                      <label className="uke-feld">
                        <span>{tt("Grund (für einen Schritt zurück)")}</span>
                        <GeduldigesFeld className="inp" value={schrittGruende[k] || ""} placeholder={tt("optional")}
                          onCommit={(v) => setSchrittGruende((g) => ({ ...g, [k]: v }))} />
                      </label>
                    </div>
                  )}
                  {eintrag.notiz && <span className="hint">{`${tt("Grund")}: ${eintrag.notiz}`}</span>}
                  {(() => {
                    const b = istBilanz({ entscheidung: eintrag, anfragen: tankAnfragen || [], weeks, heute: heuteIso() });
                    if (!b || !b.fertig) return null;
                    return (
                      <span className="hint" data-anker="unterkunft-entscheidung.fall.bilanz">
                        {b.text}
                        {b.abweichungEuro != null ? ` · ${tt("Abweichung")} ${euro(b.abweichungEuro)}` : ""}
                        {b.art === "unterkunft" && b.unterkunftQuelle === "angebot" ? ` · ${tt("Unterkunft: Kosten laut Angebot")}` : ""}
                      </span>
                    );
                  })()}
                  {clean(eintrag.wahl) === "unterkunft" && clean(eintrag.schritt) === "beendet" && (() => {
                    const r = rueckblicke[k] || {};
                    const fest = eintrag.rueckblick;
                    const setze = (feld, wert) => setRueckblicke((x) => ({ ...x, [k]: { ...(x[k] || {}), [feld]: wert } }));
                    return (
                      <div className="uke-rueckblick" data-anker="unterkunft-entscheidung.fall.rueckblick">
                        <span className="uke-param-name">{tt("Rückblick")}</span>
                        {fest && <span className={"wchip " + (fest.wieder ? "green" : "red")}>
                          {tt(fest.wieder ? "wieder buchen" : "nicht wieder")}</span>}
                        <div className="uke-wahl" role="group" aria-label={tt("Rückblick")}>
                          {[["wieder", true], ["nicht-wieder", false]].map(([key, wert]) => (
                            <button key={key} type="button" className={"chip-pick" + (r.wieder === wert ? " on" : "")}
                              aria-pressed={r.wieder === wert ? "true" : "false"}
                              data-anker={"unterkunft-entscheidung.fall.rueckblick." + key}
                              onClick={() => setze("wieder", wert)}>
                              {tt(wert ? "wieder buchen" : "nicht wieder")}
                            </button>
                          ))}
                        </div>
                        <label className="uke-feld">
                          <span>{tt("Tatsächliche Kosten der Unterkunft")}</span>
                          <GeduldigesFeld className="inp num" inputMode="decimal" value={r.ist || ""}
                            placeholder={tt("wie Angebot")} onCommit={(v) => setze("ist", v)} />
                        </label>
                        <label className="uke-feld">
                          <span>{tt(r.wieder === false ? "Grund (Pflicht bei „nicht wieder“)" : "Bemerkung")}</span>
                          <GeduldigesFeld className="inp" value={r.notiz || ""}
                            placeholder={tt(r.wieder === false ? "Pflicht" : "optional")} onCommit={(v) => setze("notiz", v)} />
                        </label>
                        {darfIchSchreiben && <button type="button" className="btn-prim" data-anker="unterkunft-entscheidung.fall.rueckblick.speichern"
                          disabled={r.wieder == null || (r.wieder === false && !clean(r.notiz))}
                          title={r.wieder == null ? tt("Bitte sagen: wieder buchen, ja oder nein.")
                            : (r.wieder === false && !clean(r.notiz) ? tt("„Nicht wieder“ braucht einen Grund.") : "")}
                          onClick={() => rueckblickSpeichern(d, eintrag)}>{tt("Rückblick speichern")}</button>}
                      </div>
                    );
                  })()}
                  <label className="uke-feld" data-anker="unterkunft-entscheidung.fall.grund">
                    <span>{tt("Grund der Rücknahme")}</span>
                    <GeduldigesFeld className="inp" value={gruende[k] || ""}
                      placeholder={tt("Pflicht")}
                      onCommit={(v) => setGruende((g) => ({ ...g, [k]: v }))} />
                  </label>
                </div>
              )}

              {!darfIchSchreiben && (
                <footer className="uke-akt"><span className="hint" data-anker="unterkunft-entscheidung.fall.nur-lesen">
                  {tt("Nur Lesen — dieses Profil darf im Bereich Unterkunft nicht schreiben.")} {werSchreibt("unterkunft")}</span></footer>
              )}
              {darfIchSchreiben && <footer className="uke-akt">
                {!eintrag && d.manuell && (
                  <button type="button" className="btn-ghost" disabled={!clean(gruende[k + "|kand"])}
                    title={clean(gruende[k + "|kand"]) ? "" : tt("Ein Entfernen braucht einen Grund.")}
                    onClick={() => kandidatEntfernen(d)}>{tt("Kandidat entfernen")}</button>
                )}
                {!eintrag && (
                  <div className="uke-wahl" role="group" aria-label={tt("Entscheidung")}>
                    {ENTSCHEIDUNG_WAHL.map((w) => (
                      <button key={w} type="button"
                        className={"chip-pick" + (wahl === w ? " on" : "")}
                        aria-pressed={wahl === w ? "true" : "false"}
                        data-anker={"unterkunft-entscheidung.fall.wahl." + w}
                        onClick={() => setWahlen((s) => ({ ...s, [k]: w }))}>
                        {tt(WAHL_TEXT[w])}
                      </button>
                    ))}
                  </div>
                )}
                {!eintrag
                  ? <button type="button" className="btn-prim"
                    data-anker="unterkunft-entscheidung.fall.festhalten"
                    disabled={!!warumNicht} title={warumNicht || ""}
                    onClick={() => festhalten(d)}>{tt("Entscheidung festhalten")}</button>
                  : <>
                    {naechsterSchritt && (
                      <button type="button" className="btn-prim" data-anker="unterkunft-entscheidung.fall.schritt.weiter"
                        onClick={() => schritt(d, eintrag, naechsterSchritt)}>
                        {`${tt("Nächster Schritt")}: ${tt(SCHRITT_TEXT[naechsterSchritt])}`}
                      </button>
                    )}
                    {clean(eintrag.wahl) === "unterkunft" && schrittIndex > 0 && (
                      <button type="button" className="btn-ghost" data-anker="unterkunft-entscheidung.fall.schritt.zurueck"
                        disabled={!clean(schrittGruende[k])}
                        title={clean(schrittGruende[k]) ? "" : tt("Ein Schritt zurück braucht einen Grund.")}
                        onClick={() => schritt(d, eintrag, UNTERKUNFT_SCHRITTE[schrittIndex - 1])}>
                        {`${tt("Schritt zurück")}: ${tt(SCHRITT_TEXT[UNTERKUNFT_SCHRITTE[schrittIndex - 1]])}`}
                      </button>
                    )}
                    <button type="button" className="btn-ghost uke-zuordnen"
                      data-anker="unterkunft-entscheidung.fall.zuordnen"
                      disabled={!zuordnungAusEntscheidung(eintrag)}
                      title={zuordnungAusEntscheidung(eintrag) ? ""
                        : tt("Diese Entscheidung nennt keine eigene Unterkunft.")}
                      onClick={() => zuordnungAnlegen(d, eintrag)}>
                      {tt("Zuordnung anlegen")}
                    </button>
                    <button type="button" className="btn-danger"
                      data-anker="unterkunft-entscheidung.fall.zuruecknehmen"
                      /* Lot H3, ue-r2 (arbitrage de la coordination) : le bouton reste ACTIF sans
                         motif ; le clic passe par la porte, qui refuse avec sa phrase dans fall.fehler.
                         Un refus exige son motif, et un bouton grisé ne dit rien au doigt. */
                      title={!clean(gruende[k]) ? tt("Eine Rücknahme braucht einen Grund — bitte die Notiz ausfüllen.") : ""}
                      onClick={() => zuruecknehmen(d, eintrag)}>{tt("Zurücknehmen")}</button>
                  </>}
              </footer>}
              </details>

              {fehler[k] && (
                <div className="uke-fehler" role="alert" data-anker="unterkunft-entscheidung.fall.fehler">
                  {fehler[k]}
                </div>
              )}
            </article></Kurz>
          );
}, fallGleich);

export default function UnterkunftEntscheidung({ kopf = null,
  faelle = [], unterkuenfte = [], messen = null, toast,
  akteur = "Verwaltung", geladen = true, schreibRechte = null,   /* UK-07 (08-B7) : la surcharge des Stammdaten, AUS unterkunft:schreibrechte */
  mitarbeiterNamen = [], baustellenNamen = [],
  baustellenAdr = {}, tankAnfragen = null, weeks = [],
  // CONCEPT §8 : juger si la maison choisie est encore disponible demande ses
  // affectations. `null` ne vaut pas `[]` : sans elles, la réévaluation dit
  // « non comparable » au lieu de « la maison a disparu ».
  zuordnungen = null,
  kraftstoffWerte = null,
  // R33 — le profil qui regarde. Fahrgemeinschaft et QM lisent cet onglet
  // sans droit d'écrire (`schreiben.unterkunft`) : ils voyaient « Entscheidung
  // festhalten », « Kandidat eintragen », « Parameter bearbeiten »… et la
  // porte (torWache) refusait au clic. Le geste s'efface pour qui n'a pas le
  // droit, comme dans les trois onglets voisins. Sans profil (banc, appel
  // hors session) rien n'est jugé — même règle que la porte.
  drole = null,
}) {
  const darfIchSchreiben = drole == null || darfSchreiben("unterkunft", drole, schreibRechte);
  const [rueckblicke, setRueckblicke] = useState({});
  const [filter, setFilter] = useState("alle"), wf = useWochenFilter(kopf);
  const [seite, setSeite] = useState({ filter: "alle", n: FALL_SEITE });
  const [neu, setNeu] = useState({ mitarbeiterName: "", baustelle: "", von: "", bis: "", grund: "" });
  const [neuFehler, setNeuFehler] = useState("");
  const [beduerfnisse, setBeduerfnisse] = useState({});
  const [schrittGruende, setSchrittGruende] = useState({});
  const [angebote, setAngebote] = useState({});
  const [wahlen, setWahlen] = useState({});
  const [gruende, setGruende] = useState({});
  const [fehler, setFehler] = useState({});
  const [paramOffen, setParamOffen] = useState(false);
  const [paramBearbeiten, setParamBearbeiten] = useState(false);
  // DÉCISION 37 : le motif d'un refus de la porte, et le geste en cours.
  const [paramFehler, setParamFehler] = useState("");
  const [bestaetigtLaeuft, setBestaetigtLaeuft] = useState(false);

  const qE = useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, select: ukEntscheidungenAus,   // UK-08 : une seule lecture de la clé
    queryFn: () => unterkunftEntscheidungRepository.beides() });
  const qP = useQuery({ queryKey: ["unterkunft", "entscheidung-regeln"],
    queryFn: () => unterkunftEntscheidungRegelnRepository.lesen() });
  // `null` N'EST PAS `[]`. Tant que la lecture n'a pas abouti, on ne dit pas
  // « aucune décision enregistrée » : on ne dit rien.
  const entscheidungen = qE.isSuccess && Array.isArray(qE.data) ? qE.data : null;
  // WORTLAUT 273 ② : sans règle dite dans les paramètres, le Tankgeld avec
  // les valeurs de Kraftstoff. Une seule source, aucun second calcul.
  // perf 03.11 : la même règle d'un rendu à l'autre — sans cela `dossiers` se recalculait à CHAQUE rendu.
  // C2-EINSTELLEN W8 (standardwerte:rechnen_1223 ; clé éteinte : satz null, la règle d'hier) : un taux ou un prix absent prend le Standardwert,
  // et l'écran le dit. Le prix standard de la nuit voyage avec la règle ; il n'est jamais enregistré comme le prix d'une offre.
  const satz = useStandardwerte()?.satz || null;
  const regeln = useMemo(() => { const R = qP.isSuccess ? regelMitKraftstoff(qP.data, kraftstoffWerte) : null; return R && satz ? { ...fahrtMitStandard(R, satz), standardNacht: satz.nacht } : R; },
    [qP.isSuccess, qP.data, kraftstoffWerte, satz]);

  // WORTLAUT 322 — LE DERNIER TOUR DE LA PRUFUNG AUTOMATIQUE, LU ET MONTRE.
  // Sans cette ligne, un ecran vide ne dit pas s il n y a rien a examiner ou
  // si la machine n a rien pu lire.
  // LE DERNIER TOUR DU VEILLEUR, lu dans le cache de session où il le pose.
  // `queryFn` ne rend rien : il n'y a RIEN à aller chercher, et c'est juste —
  // tant qu'aucun tour n'a eu lieu dans cette session, la bannière se tait au
  // lieu d'affirmer un passage qui n'a pas eu lieu.
  const qLauf = useQuery({ queryKey: UNTERKUNFT_LAUF_QK,
    queryFn: () => null, staleTime: Infinity, gcTime: Infinity });
  const letzterLauf = qLauf.isSuccess && qLauf.data && qLauf.data.am ? qLauf.data : null;
  const marken = useMemo(() => [...parameterMarken(regeln), ...tankParameterMarken(regeln)], [regeln]);
  const alleBestaetigt = marken.every((m) => m.marke === "bestaetigt");
  // DÉCISION 37 — l'état de la confirmation et la qualité de l'acteur se
  // LISENT de la couche pure : l'écran ne décide pas lui-même ce qu'est un
  // nom, sinon la règle vivrait à deux endroits.
  const stand = useMemo(() => bestaetigungStand(regeln), [regeln]);
  const bestaetiger = useMemo(() => bestaetigerPruefen(akteur), [akteur]);

  /** Confirmer les sept paramètres au nom de JOSAN. Le patch ne porte QUE le
   *  jour et le nom : aucun seuil ne bouge. Un acteur qui n'est qu'une
   *  fonction n'écrit rien, et le motif s'affiche au lieu du geste. */
  async function bestaetigen() {
    setParamFehler("");
    const patch = bestaetigungPatch(akteur, heuteIso());
    if (!patch) { setParamFehler(tt(bestaetiger.grund)); return; }
    setBestaetigtLaeuft(true);
    try {
      await unterkunftEntscheidungRegelnRepository.parameterSetzen(patch, akteur);
      await qP.refetch();
      if (toast) toast(tt("Von JOSAN bestätigt."));
    } catch (e) {
      setParamFehler(klartextBreit((e && e.message) || tt("Die Bestätigung wurde nicht gespeichert.")));
    } finally { setBestaetigtLaeuft(false); }
  }

  /** La clé d'un cas : la personne, le chantier et le début. C'est la même
   *  que celle du refus de doublon à la porte. */
  const schluessel = (f) => `${f.mitarbeiterId || f.mitarbeiterName}|${f.baustelle}|${f.von}`;

  const dossiers = useMemo(() => {
    if (!regeln) return null;
    // perf 03.11 : un dossier dont ni le cas, ni l'offre, ni la règle n'ont
    // bougé garde son objet — sa carte mémoïsée ne se redessine pas.
    const gerechnet = (faelle || []).map((f) => {
      const alt = f && typeof f === "object" ? DOSSIER_CACHE.get(f) : null;
      if (alt && alt.ang === angebote[schluessel(f)] && alt.regeln === regeln) return alt.d;
      const ang = angebote[schluessel(f)] || {}; const { anreiseVorabend: vorabend, abreiseFolgetag: folgetag } = anreiseAbreise(f, ang);   // T42 : le cas, sinon les cases de l'offre
      // Concept §2 : « Un signal important dans l'une des deux familles peut
      // suffire. » Coût (le Tank d'un jour appris du passé × les jours
      // planifiés) et Repos (les jours d'affilée), avec les seuils marqués.
      // REVUE DU 30.09 : le coût d'un jour de route vient du Tank passé, sinon
      // de la distance × la règle de trajet ; « telle ou telle somme » AVANT
      // la première demande, et non après.
      // ============================================================
      //  WORTLAUT 322 — UN SEUL CALCUL DU SIGNAL, DEUX LECTEURS.
      //
      //  Ces vingt lignes (le carburant d'un passager, le lit d'un autre
      //  chantier, le séjour sur plusieurs Baustellen proches, et depuis
      //  aujourd'hui le repos trop court entre deux Schichten) vivaient ICI
      //  seulement. En sortant la Prüfung du rendu, j'en avais écrit une
      //  seconde copie dans `pruefung.js` pour le veilleur : deux calculs du
      //  même fait, c'est à dire deux vérités qui divergent au premier
      //  correctif. C'est exactement ce que je reproche au reste du dépôt,
      //  et je l'avais fait en une heure.
      //
      //  L'écran appelle donc la MÊME fonction que le veilleur. Ce qui reste
      //  à l'écran, c'est l'OFFRE : elle se saisit, donc elle n'existe pas
      //  pour un veilleur, et elle entre plus bas dans `angebot`.
      // ============================================================
      const { kosten, signal: signalMitVerbund } = signalFuerFall({ fall: f, regeln });
      const dossier = entscheidungFuerMitarbeiter({
        signal: signalMitVerbund, elBerechtigt: f.elBerechtigt === true,   // R34 · U1
        mitarbeiterId: f.mitarbeiterId, mitarbeiterName: f.mitarbeiterName,
        baustelle: f.baustelle, tage: f.tage, nachtSchicht: f.nachtSchicht === true, anreiseVorabend: vorabend, abreiseFolgetag: folgetag,
        routeKm: f.routeKm, routeMinuten: f.routeMinuten, plzStufe: f.plzStufe,
        fahrtenProWoche: f.fahrtenProWoche,
        angebot: {
          // ============================================================
          //  BUGS-947 · S196-4 — LA CARTE ET LE DOSSIER NE DIVISAIENT PAS
          //  PAR LES MÊMES NUITS.
          //
          //  Un prix saisi en TOTAL se ramène à la nuit en divisant par les
          //  nuits. La carte divise par `naechte.naechte`, qui compte les
          //  nuits supplémentaires de l'arrivée la veille et du départ le
          //  lendemain ; ici, sans quatrième argument, `preisJeNacht`
          //  retombait sur `tage − 1`. Deux diviseurs, deux prix par nuit —
          //  et c'est le `d.unterkunft.betrag` du DOSSIER qui part en
          //  `kostenEuro` quand on tranche. Le coût enregistré n'était donc
          //  pas celui que l'homme avait lu avant de décider.
          //
          //  Les nuits se comptent une seule fois, par la porte qui en est
          //  l'autorité (`naechteRechnen`), et les deux côtés la lisent.
          // ============================================================
          preisProNachtEuro: preisJeNacht(ang, (f.tage || []).length, f.nachtSchicht === true,
            naechteRechnen({ tage: tageInFolge(f.tage).laenge,
              nachtSchicht: f.nachtSchicht === true,
              anreiseVorabend: vorabend,
              abreiseFolgetag: folgetag }).naechte) ?? (regeln && regeln.standardNacht ? regeln.standardNacht.wert : null),
          fixkostenEuro: zahlOderNull(ang.fix) || 0,
          lokaleFahrtenEuro: zahlOderNull(ang.lokal) || 0,
          stornoEuro: zahlOderNull(ang.storno) || 0,
        },
        vorhandeneUnterkunft: f.vorhandeneUnterkunft || null,
        andereUnterkunft: f.andereUnterkunft || null,
        verbund: f.verbund || null,
        freiePlaetze: f.freiePlaetze == null ? null : f.freiePlaetze,
        heute: f.heute || "", regeln,
      });
      // WORTLAUT 269 — le coût d'UN jour de route sur cette ligne, appris
      // des demandes de Tank passées (jamais deviné), comparé aux jours
      // planifiés : « Avant de faire le Plan, on doit regarder ».
      const tank = kosten.proTag != null ? signalMitVerbund.vergleich : null;
      const fertig = { ...dossier, planTage: f.tage || [], tank, tankTage: f.tankTage || 0, kostenQuelle: kosten.quelle, manuell: f.manuell || null, teilBett: f.teilBett || null,
        ziel: clean(f._ziel) || clean(f.baustelle), routeMinuten: f.routeMinuten,
        schluessel: schluessel(f), angebotName: ang.name || "", quelle: ang.quelle || "", ...fallMerkmale(f) };   // MOD-1111 : sans eux, toute décision de nuit s'affichait « Schichtzeiten geändert »
      if (f && typeof f === "object") DOSSIER_CACHE.set(f, { ang: angebote[schluessel(f)], regeln, d: fertig });
      return fertig;
    });
    // L'ordre du concept : ce qui est à examiner d'abord, puis ce qui manque,
    // puis ce qui est couvert ; à rang égal, l'urgence puis l'économie.
    return entscheidungenSortieren(gerechnet).sort((a, b) =>
      (ORIENT_RANG[a.orientierung] ?? 9) - (ORIENT_RANG[b.orientierung] ?? 9));
  }, [faelle, angebote, regeln]);

  const setzeAngebot = (k, feld, wert) =>
    setAngebote((a) => ({ ...a, [k]: { ...(a[k] || {}), [feld]: wert } }));  /* T42 : « Als Unterkunft anlegen » — la fiche préremplie depuis l'offre ; on corrige le nom, puis la maison devient l'offre retenue */ const alsUnterkunftAnlegen = async (k, d, ang) => { const vor = unterkunftAusAngebot({ ang, d, aufenthalt: aufenthaltDaten({ von: d.tageInFolge.von, naechte: d.naechte.naechte, anreiseVorabend: dossierMitVorabend(d) }) }); const a = await frage({ gefahr: false, titel: tt("Als Unterkunft anlegen"), text: vor.notiz, eingabe: { label: tt("Name"), vorgabe: vor.name, pflicht: true }, okLabel: tt("Anlegen") }); if (!a || !a.ok) return; try { const u = await unterkunftRepository.anlegen({ ...vor, name: clean(a.text) || vor.name }, akteur); setAngebote((x) => ({ ...x, [k]: { ...(x[k] || {}), unterkunftId: u.id, name: u.name, quelle: tt("Eigene Unterkunft") } })); toast && toast(tt("Unterkunft angelegt ✓")); } catch (e) { toast && toast(tt(e.message), "err"); } };

  // 11.11.2026 · MOD-1111 — la règle vit dans schirmRegeln.js#festgehaltenFuer, où elle se
  // mesure : la décision posée depuis le Kasten d'une AUTRE semaine du même dossier (son
  // `von` est le début de CE bloc-là) appartient à la carte aussi. Avant, la carte se
  // montrait non décidée et une seconde décision vivante pouvait se poser à côté.
  const festgehaltenFuer = (d) => {
    return festgehaltenFuerRegel(entscheidungen, d);
  };

  const sage = (k, text) => setFehler((f) => ({ ...f, [k]: text })); const laeuftRef = useRef({});   // MOD-1111 : un geste, une fois (schirmRegeln.js#einmal)

  async function festhalten(d) { return einmal(laeuftRef, "fest|" + d.schluessel, () => festhaltenTat(d)); } async function festhaltenTat(d) {
    const k = d.schluessel;
    sage(k, "");
    const ang = angebote[k] || {};
    const wahl = wahlen[k] || "";
    // Le Tank qui reste permis avec un lit (concept §7) : un aller, les
    // trajets locaux, un retour. Un aller = la moitié d'un aller-retour.
    const hinUndZurueck = d.tank && d.tank.bekannt ? d.tank.anAbreiseEuro
      : (d.anAbreise && d.anAbreise.betrag != null ? d.anAbreise.betrag : null);
    const einfach = hinUndZurueck == null ? null : Math.round(hinUndZurueck * 50) / 100; const uk = unterkunftSeite(d, () => unterkunftKosten({ naechte: d.naechte.naechte, preisProNachtEuro: preisJeNacht(ang, d.tageInFolge.laenge, false, d.naechte.naechte), fixkostenEuro: zahlOderNull(ang.fix) || 0, lokaleFahrtenEuro: zahlOderNull(ang.lokal) || 0, stornoEuro: zahlOderNull(ang.storno) || 0, regeln }));   // MOD-1111 : le coût que la carte montre
    const grenze = wirtschaftlichkeitsGrenze({ budgetEuro: budgetVon(d), naechte: d.naechte.naechte,
      preisProNachtEuro: preisJeNacht(ang, d.tageInFolge.laenge, false, d.naechte.naechte) });
    try {
      await unterkunftEntscheidungRepository.entscheidungFesthalten({
        signalStark: d.signalStark === true, notiz: clean(gruende[k + "|wahl"]),
        ueberGrenze: wahl === "unterkunft" && grenze.ueber, grenzeProNacht: grenze.grenzeProNacht,
        prognose: prognoseAusDossier(d, wahl === "unterkunft" && uk ? uk.betrag : null), nachtSchicht: d.nachtSchicht === true, mobilitaet: mobilitaetVon(d.fgRolle),
        lien: clean(ang.lien), kapazitaet: zahlOderNull(ang.kapazitaet),
        stornoBedingungen: clean(ang.stornoBedingungen), geprueftAm: clean(ang.geprueftAm),
        budgetEuro: budgetVon(d),
        tankBudget: wahl === "unterkunft" ? { anreiseEuro: einfach,
          lokaleFahrtenEuro: zahlOderNull(ang.lokal), abreiseEuro: einfach } : null,
        mitarbeiterId: d.mitarbeiterId, mitarbeiterName: d.mitarbeiterName,
        baustelle: d.baustelle, von: d.tageInFolge.von, bis: d.tageInFolge.bis,
        wahl, angebotName: clean(ang.name), quelle: clean(ang.quelle),
        unterkunftId: clean(ang.unterkunftId),
        kostenEuro: wahl === "unterkunft" ? (uk && uk.betrag) : (d.fahrt && d.fahrt.betrag),
        naechte: d.naechte.naechte,
        formel: wahl === "unterkunft" ? (uk && uk.formel) : (d.fahrt && d.fahrt.formel),
        annahmen: (d.fahrt && d.fahrt.annahmen) || [],
        entschiedenVon: akteur,
      }, akteur);
      await qE.refetch();
      if (toast) toast(tt("Entscheidung festgehalten."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  /** SANS DOUBLE SAISIE. La Zuordnung se remplit avec ce que la décision
   *  porte déjà ; personne ne retape la maison, la Baustelle ni la période.
   *  C'est la porte EXISTANTE du module qui écrit : celle-ci a ses gardes,
   *  sa trace et sa cloche, et rien de tout cela ne se recopie. */
  // 25.10.2026 · GATE SWEEP ⓿ — une clef par DÉCISION en attente (idiome de
  // FuhrparkBereich.jsx:1073), reposée quand l'affectation est posée.
  const entRufRef = useRef({});
  const fallApi = useRef({});   // perf 03.11 : les gestes du dernier rendu, lus par UkeFall
  const entRuf = (k) => (entRufRef.current[k] = entRufRef.current[k]
    || ("ukz-ent-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));

  async function zuordnungAnlegen(d, eintrag) {
    const k = d.schluessel;
    sage(k, "");
    const daten = zuordnungAusEntscheidung(eintrag);
    if (!daten) { sage(k, tt("Diese Entscheidung nennt keine eigene Unterkunft.")); return; }
    try {
      // 25.10.2026 · GATE SWEEP ⓿ — la clef de l'acte (voir UnterkunftZuordnungen.jsx) :
      // une décision cliquée deux fois ne pose pas deux affectations. La clef est
      // celle de CETTE décision, donc deux décisions restent deux actes.
      await unterkunftZuordnungRepository.anlegen({ ...daten, clientRequestId: entRuf(k) }, akteur);
      delete entRufRef.current[k];
      if (toast) toast(tt("Zuordnung aus der Entscheidung angelegt."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  async function kandidatAnlegen() { return einmal(laeuftRef, "kandidat-neu", kandidatAnlegenTat); } async function kandidatAnlegenTat() {
    setNeuFehler("");
    const f = kandidatFehler(neu);
    if (f) { setNeuFehler(tt(f)); return; }
    try {
      await unterkunftEntscheidungRepository.kandidatHinzufuegen(neu, akteur);
      setNeu({ mitarbeiterName: "", baustelle: "", von: "", bis: "", grund: "" });
      if (toast) toast(tt("Kandidat eingetragen."));
    } catch (e) { setNeuFehler(klartextBreit(tt(e && e.message ? e.message : "Unbekannter Fehler"))); }
  }

  async function kandidatEntfernen(d) {
    const k = d.schluessel;
    sage(k, "");
    try {
      await unterkunftEntscheidungRepository.kandidatEntfernen({ id: d.manuell.id,
        grund: gruende[k + "|kand"] || "", akteur });
      if (toast) toast(tt("Kandidat entfernt."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  async function schritt(d, eintrag, ziel) { return einmal(laeuftRef, "schritt|" + d.schluessel, () => schrittTat(d, eintrag, ziel)); } async function schrittTat(d, eintrag, ziel) {
    const k = d.schluessel;
    sage(k, "");
    try {
      await unterkunftEntscheidungRepository.schrittSetzen({ id: eintrag.id, schritt: ziel,
        grund: schrittGruende[k] || "", akteur });
      await qE.refetch();
      if (toast) toast(tt(SCHRITT_TEXT[ziel] || ziel));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  async function rueckblickSpeichern(d, eintrag) {
    const k = d.schluessel;
    sage(k, "");
    const r = rueckblicke[k] || {}; if (clean(r.ist) && zahlOderNull(r.ist) == null) { sage(k, tt("Tatsächliche Kosten: bitte eine Zahl ab 0 eintragen — nichts wurde gespeichert.")); return; }   // MOD-1111 : « ca. 300 » s'enregistrait comme « wie Angebot », sous un toast « gespeichert »
    try {
      await unterkunftEntscheidungRepository.rueckblickSetzen({ id: eintrag.id,
        wieder: r.wieder === true ? true : (r.wieder === false ? false : null),
        notiz: clean(r.notiz), istUnterkunftEuro: zahlOderNull(r.ist), akteur });
      await qE.refetch();
      if (toast) toast(tt("Rückblick gespeichert."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  async function zuruecknehmen(d, eintrag) {
    const k = d.schluessel;
    sage(k, "");
    try {
      await unterkunftEntscheidungRepository.entscheidungZuruecknehmen({
        id: eintrag.id, grund: gruende[k] || "", akteur,
      });
      // Lot H3 (ue-r2, rejoué à 11 h 21) : le motif d'une reprise servait encore à la décision
      // SUIVANTE du même cas, qui se reprenait alors sans qu'on écrive un mot. Un motif vaut pour
      // une reprise : il s'efface avec elle.
      setGruende((g) => { const n = { ...g }; delete n[k]; return n; });
      await qE.refetch();
      if (toast) toast(tt("Entscheidung zurückgenommen."));
    } catch (e) { sage(k, tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  }

  // perf 03.11 : UkeFall appelle ses gestes par `fallApi.current`, posé après chaque rendu.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    fallApi.current = { festhalten, zuordnungAnlegen, kandidatEntfernen, schritt, rueckblickSpeichern,
      zuruecknehmen, setzeAngebot, setAngebote, setWahlen, setGruende, setBeduerfnisse, setSchrittGruende,
      setRueckblicke, messen, toast, alsUnterkunftAnlegen };
  });

  if (!geladen || !regeln || dossiers == null)
    return (
      <div className="skel-karte" role="status" aria-busy="true" aria-label={tt("Lädt …")}>
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
      </div>
    );

  return (
    <div className="uke" data-anker="unterkunft-entscheidung">
      <div className="uke-kopf">
        <h3 className="uke-titel">{tt("Unterkunft-Entscheidung")}</h3>
        <Erklaerung><span className="hint">
          {tt("Je Mitarbeiter und geplanter Einsatz: Bedarf, Wirtschaftlichkeit und Dringlichkeit mit Formel. Es wird nichts gebucht.")}
        </span></Erklaerung>
      </div>

      {/* ============================================================
          WORTLAUT 322 — CE QUE LA PRÜFUNG AUTOMATIQUE A FAIT, ET CE QU'ELLE A
          ÉCARTÉ.

          TROUVÉ À L'ÉCRAN le 01.10 à 23 h 30, en cherchant la preuve que le
          veilleur travaille : rien ne se voyait. Un écran sans candidat ne
          distinguait pas deux situations opposées, « la machine a tourné et
          s'est abstenue à juste titre » et « la machine n'a pas tourné ». Et
          le compte rendu que j'avais bâti mourait dans la fonction du
          veilleur : ma règle favorite retournée contre moi, juste et appelée
          par personne.

          Le bandeau porte donc l'heure du dernier tour, ce qu'il a lu, ce
          qu'il a inscrit et retiré, et ce qu'il a écarté AVEC les causes et
          les noms. Un manque devient visible au lieu de passer pour un calme.
          ============================================================ */}
      {letzterLauf && (
        <Kurz was={tt("Automatische Prüfung")} wert={berlinZeit(letzterLauf.am)} art="bereich" unten><div className="uke-lauf hint" data-anker="unterkunft-entscheidung.pruefung-lauf">
          <span>{`${tt("Automatische Prüfung")}: ${berlinZeit(letzterLauf.am)}`}</span>
          {/* 11.11.2026 · MOD-1111 — la ligne vit dans schirmRegeln.js#laufZeile : les sources se
              disent dans les mots de l'écran (« Unterkünfte », plus « unterkuenfte »), et une
              lecture PARTIELLE se dit (le tour compte, mais ne retire rien). */}
          <span>{laufZeile(letzterLauf, tt)}</span>
          {(letzterLauf.bericht || []).length > 0 && !(letzterLauf.fehlt || []).includes("mitarbeiter") && (
            <span data-anker="unterkunft-entscheidung.pruefung-lauf.uebergangen">
              {`${tt("Übergangen")}: `}
              {letzterLauf.bericht
                .map((b) => `${tt(b.text)} (${b.anzahl}: ${b.namen.join(", ")})`)
                .join(" · ")}
            </span>
          )}
          {/* SMART lot I — « Warum ? » SUR SON SEUL HÔTE HONNÊTE.
              La provenance de ce chiffre LIT ce compte rendu, le même objet
              que les lignes au-dessus affichent : la cause montrée ici est
              celle que l'écran montre là, au caractère près. La fenêtre du
              Wochenplan a refusé de l'accrocher à son bandeau
              « Unterkunft-Fälle », qui compte autre chose (des personnes sans
              lit) : une explication posée là aurait démenti son chiffre. */}
          <Herkunft herkunft={herkunftVon(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, { lauf: letzterLauf })} />
        </div></Kurz>
      )}
      {/* LES PARAMÈTRES DE LA CLAUSE 224, ET LEUR MARQUE. Tant que JOSAN n'a
          rien confirmé, chaque chiffre porte « Vorschlag ». */}
      <section className="uke-param" data-anker="unterkunft-entscheidung.parameter">
        <button type="button" className="chip-pick uke-param-auf"
          aria-expanded={paramOffen ? "true" : "false"}
          onClick={() => setParamOffen((o) => !o)}>
          {tt("Parameter")} {alleBestaetigt ? "" : `· ${tt(PARAMETER_MARKE)}`}
        </button>
        {paramOffen && (
          <ul className="uke-param-liste">
            {marken.map((m) => (
              <li key={m.feld} data-anker={"unterkunft-entscheidung.parameter." + m.feld}>
                <span className="uke-param-name">{tt(PARAM_TEXT[m.feld] || TANK_PARAM_TEXT[m.feld] || m.feld)}</span>
                <span className="uke-param-wert">
                  {m.wert == null ? tt("kein fester Deckel: die Grenze folgt aus der Wirtschaftlichkeit (Wortlaut 273)")
                    : (typeof m.wert === "boolean" ? tt(m.wert ? "ja" : "nein") : String(m.wert))}
                </span>
                <span className={"wchip " + (m.marke === "bestaetigt" ? "green" : "amber")}>{tt(m.text)}</span>
              </li>
            ))}
          </ul>
        )}
        {/* 07.10.2026 — LES VALEURS SE CHANGENT ICI (Proprietaire : « paramétrer en
            profondeur les paramètres qui sélectionnent les candidats »). Le
            formulaire part des règles ENREGISTRÉES (`qP.data`), jamais de
            celles que Kraftstoff complète : sinon le premier enregistrement
            figerait les valeurs de Kraftstoff. */}
        {darfIchSchreiben && paramOffen && qP.isSuccess && (
          <div className="uke-param-bearbeiten">
            <button type="button" className="chip-pick"
              aria-expanded={paramBearbeiten ? "true" : "false"}
              data-anker="unterkunft-entscheidung.parameter.bearbeiten"
              onClick={() => setParamBearbeiten((o) => !o)}>
              {tt(paramBearbeiten ? "Bearbeitung schließen" : "Parameter bearbeiten")}
            </button>
            {paramBearbeiten && (
              <UnterkunftParameterEditor key={JSON.stringify(qP.data || {})}
                regeln={qP.data || {}} akteur={akteur} paramText={PARAM_TEXT}
                mitarbeiterNamen={mitarbeiterNamen} toast={toast}
                onGespeichert={async () => { await qP.refetch(); setParamBearbeiten(false); }} />
            )}
          </div>
        )}
        {/* DÉCISION 37 — LE GESTE QUI MANQUAIT. Tant qu'il n'est pas posé, les
            sept valeurs s'affichent comme PROPOSÉES. Le bouton ne change aucun
            seuil : il inscrit le jour et le NOM de qui tranche pour la maison.
            Et quand la session ne porte qu'une fonction, il ne se joue pas et
            dit pourquoi : un refus muet laisserait croire à une panne. */}
        {darfIchSchreiben && paramOffen && !stand.bestaetigt && (
          <div className="uke-param-bestaetigen">
            <button type="button" className="btn primary"
              data-anker="unterkunft-entscheidung.parameter.bestaetigen"
              disabled={!bestaetiger.ok || bestaetigtLaeuft}
              title={bestaetiger.ok ? "" : tt(bestaetiger.grund)}
              onClick={bestaetigen}>
              {tt("Von JOSAN bestätigen")}
            </button>
            <span className="hint">
              {tt("Die sieben Werte sind danach keine Vorschläge mehr, sondern Entscheidungen von JOSAN. Die Werte selbst ändert dieser Schritt nicht.")}
            </span>
            {!bestaetiger.ok && (
              <div className="uke-fehler" role="note"
                data-anker="unterkunft-entscheidung.parameter.bestaetigen.grund">
                {tt(bestaetiger.grund)}
              </div>
            )}
            {paramFehler && (
              <div className="uke-fehler" role="alert"
                data-anker="unterkunft-entscheidung.parameter.fehler">{paramFehler}</div>
            )}
          </div>
        )}
      </section>

      {/* WORTLAUT 271 ⑤ — LE BILAN des séjours terminés : l'économie prévue
          contre l'économie réelle. L'app montre l'écart, elle ne touche
          à aucun seuil. */}
      {(() => {
        if (!entscheidungen) return null;
        const g = bilanzGesamt(entscheidungen.map((e) =>
          istBilanz({ entscheidung: e, anfragen: tankAnfragen || [], weeks, heute: heuteIso() })));
        if (!g.unterkunft.anzahl && !g.fahrt.anzahl) return null;
        return (
          <div className="uke-bilanz hint" data-anker="unterkunft-entscheidung.bilanz">
            {g.unterkunft.anzahl > 0 &&
              <span>{`${tt("Beendete Aufenthalte")}: ${g.unterkunft.anzahl} · ${tt("Ersparnis geplant")} ${euro(g.unterkunft.geplantEuro)} · ${tt("tatsächlich")} ${euro(g.unterkunft.istEuro)}`}</span>}
            {g.fahrt.anzahl > 0 &&
              <span>{`${tt("Tägliche Fahrten beendet")}: ${g.fahrt.anzahl} · ${tt("Tank über Plan")} ${euro(g.fahrt.mehrAlsGeplantEuro)}`}</span>}
            <span>{tt("Die Schwellen ändern sich nicht von selbst: sie werden mit diesen Zahlen von JOSAN angepasst.")}</span>
          </div>
        );
      })()}

      {/* La règle de trajet est UN réglage de la maison : dite une fois ici,
          et non dans chaque dossier (mesure du 30.09). */}
      {regeln && regeln.regelQuelle === "kraftstoff" && (
        <div className="hint" role="note" data-anker="unterkunft-entscheidung.regel-kraftstoff">
          {`${tt("Fahrtregel: Tankgeld mit den Werten aus Kraftstoff")} (${regeln.verbrauchL100 != null ? `${String(regeln.verbrauchL100).replace(".", ",")} l/100 km` : tt("Verbrauch fehlt")} × ${regeln.preisEurL != null ? `${euro(regeln.preisEurL)}/l` : tt("Literpreis fehlt")}) · Wortlaut 273`}
        </div>
      )}
      {dossiers.some((d) => d.stand === "regel_fehlt") && (
        <div className="hint" role="note" data-anker="unterkunft-entscheidung.regel-fehlt">
          {tt("Fahrtkostenregel fehlt (Parameter): ohne sie rechnet die Liste nur mit echten Tank-Anfragen und der Entfernung.")}
        </div>
      )}

      {/* CONCEPT §3 — LA LISTE « Unterkunft-Bedarf prüfen », filtrable par
          orientation. Le compte de chaque pastille est l'indicateur simple. */}
      <div className="uke-filter" role="group" aria-label={tt("Unterkunft-Bedarf prüfen")}>
        {["alle", ...ORIENTIERUNGEN].map((o) => {
          const n = o === "alle" ? dossiers.length : dossiers.filter((d) => d.orientierung === o).length;
          return (
            <button key={o} type="button" className={"chip-pick" + (filter === o ? " on" : "")}
              aria-pressed={filter === o ? "true" : "false"}
              data-anker={"unterkunft-entscheidung.filter." + o.replace(/_/g, "-")}
              onClick={() => setFilter(o)}>
              {tt(o === "alle" ? "Alle" : ORIENTIERUNG_TEXT[o])} · {zahlOderStrich(n, QUELLE.unterkunft)}
            </button>
          );
        })}
      </div>

      {/* CONCEPT §3 — « Ajouter manuellement un candidat ». */}
      {darfIchSchreiben && <details className="uke-neu" data-anker="unterkunft-entscheidung.kandidat-neu">
        <summary className="chip-pick">{tt("Kandidat von Hand eintragen")}</summary>
        <div className="uke-angebot">
          <label className="uke-feld">
            <span>{tt("Mitarbeiter")}</span>
            <GeduldigesFeld className="inp" value={neu.mitarbeiterName} list="uke-ma-namen"
              placeholder={tt("Pflicht")} onCommit={(v) => setNeu((n) => ({ ...n, mitarbeiterName: v }))} />
            <datalist id="uke-ma-namen">{(mitarbeiterNamen || []).map((m) => <option key={m} value={m} />)}</datalist>
          </label>
          <label className="uke-feld">
            <span>{tt("Baustelle")}</span>
            <GeduldigesFeld className="inp" value={neu.baustelle} list="uke-bs-namen"
              placeholder={tt("Pflicht")} onCommit={(v) => setNeu((n) => ({ ...n, baustelle: v }))} />
            <datalist id="uke-bs-namen">{(baustellenNamen || []).map((b) => <option key={b} value={b} />)}</datalist>
          </label>
          <label className="uke-feld">
            <span>{tt("von")}</span>
            <DatumFeld className="inp" value={neu.von}
              onChange={(ev) => setNeu((n) => ({ ...n, von: ev.target.value }))} />
          </label>
          <label className="uke-feld">
            <span>{tt("bis")}</span>
            <DatumFeld className="inp" value={neu.bis}
              onChange={(ev) => setNeu((n) => ({ ...n, bis: ev.target.value }))} />
          </label>
          <label className="uke-feld">
            <span>{tt("Grund")}</span>
            <GeduldigesFeld className="inp" value={neu.grund} placeholder={tt("optional")}
              onCommit={(v) => setNeu((n) => ({ ...n, grund: v }))} />
          </label>
        </div>
        <div className="uke-akt">
          <button type="button" className="btn-prim" data-anker="unterkunft-entscheidung.kandidat-neu.anlegen"
            onClick={kandidatAnlegen}>{tt("Kandidat eintragen")}</button>
        </div>
        {neuFehler && <div className="uke-fehler" role="alert">{neuFehler}</div>}
      </details>}

      {!dossiers.length && (
        <LeerOderFehlerSchalter quelle={UNTERKUNFT_ENTSCHEIDUNG_KEY}><PlanNichtGelesen weeks={weeks} className="empty"><div className="empty" data-anker="unterkunft-entscheidung.leer">
          {tt(leerSatz("Kein geplanter Einsatz, für den eine Unterkunft zu prüfen wäre.", QUELLE.unterkunft))}
        </div></PlanNichtGelesen></LeerOderFehlerSchalter>
      )}

      <div className="uke-liste" data-anker="unterkunft-entscheidung.liste">
        {(() => {
          const vor = dossiers.filter((d) => filter === "alle" || d.orientierung === filter), sichtbar = vor.filter((d) => inWoche(wf, d.planTage));
          const n = seite.filter === filter ? seite.n : FALL_SEITE;
          return (<><KopfWocheZeile filter={wf} n={sichtbar.length} von={vor.length} />
            {sichtbar.slice(0, n).map((d) => (
              <UkeFall key={d.schluessel} d={d} eintrag={festgehaltenFuer(d)} api={fallApi} regeln={regeln}
                darfIchSchreiben={darfIchSchreiben} faelle={faelle} unterkuenfte={unterkuenfte} zuordnungen={zuordnungen}
                entscheidungen={entscheidungen} tankAnfragen={tankAnfragen} weeks={weeks} baustellenAdr={baustellenAdr}
                angebote={angebote} wahlen={wahlen} fehler={fehler} beduerfnisse={beduerfnisse}
                schrittGruende={schrittGruende} rueckblicke={rueckblicke} gruende={gruende} messen={messen} toast={toast} />
            ))}
            {sichtbar.length > n && (
              <button type="button" className="btn-ghost uke-mehr" data-anker="unterkunft-entscheidung.mehr"
                onClick={() => setSeite({ filter, n: n + FALL_SEITE })}>
                {`${tt("Mehr anzeigen")} (${sichtbar.length - n})`}
              </button>
            )}
          </>);
        })()}
      </div>
    </div>
  );
}
