/* eslint-disable react-hooks/refs -- local render helpers only read refs from event handlers */
// ============================================================
//  LnManagementView — Bereich LN-Management refondu (P4, cahier §13/§14).
//  « le bereicht du lN -management doit etre completement retravaillé ici il
//    est tres superficiel […] bearbeiten a 100% tout les chantiers qui nont
//    pas encore de LN. » Un seul plan de travail « Baustellen ohne LN/RE »,
//    Prüfung (öffnen · akzeptieren · ablehnen motif+note), écrire au Sakra,
//    ligne Ansprechpartner (tel:/mailto:), re-Zuordnung, gestion des fichiers
//    reçus (löschen), Qualité par Sakra, Verlauf « qui a fait quoi ».
//
//  Rétrocompatibilité : lit/écrit la MÊME source que le LNView v1 (state:ln +
//  haken LN/RE du plan). Le LNView v1 reste accessible via l'onglet « Klassisch »
//  (passé en prop `klassisch`) — rien n'est cassé.
// ============================================================
import { lesbar, lesbarAufHell } from "../../../lib/farbeLesbar.js";
import { useEffect, useMemo, useRef, useState } from "react"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { lnSuchQuellen } from "../sucheQuellen.js";   /* SUCHE-MODULE L2 */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt, activeLocale } from "../../../i18n.js"; import { LnSec } from "./LnSec.jsx";
// 04.09.2026 — la question de la maison : les deux 🗑 de cet écran retiraient
// un Nachweis SANS rien demander (audit SZENARIEN-100, ligne 97).
import { frage } from "../../../lib/frage.js";
import DokumentWaehler from "../../datencenter/components/DokumentWaehler.jsx";
import { C } from "../../../styles.js";
// `isoDay` (BUGS-947 S154-5) : retrouver l'index du jour d'une période stockée.
import { DAYS_S, dateLabel, isoDay, monthKey } from "../../../lib/dates.js";
import { lnLohnWirkungText, ersterZuMonat, useGeschlosseneMonate } from "../lnMonatSperre.js";   // R3.5.1 L-B1
// 23.10.2026 · Wortlaut de Proprietaire — le bouton disait `öffnen` et TELECHARGEAIT.
// Or ce clic-la GARDE la decision qui met une journee de travail en paiement :
// « le juger sur la premiere page n est pas le juger » (commentaire de `oeffnen`
// ci-dessous). Il ouvre desormais une vue.
// 23.10.2026 · Wortlaut « oui tout ce qui est LN uniquement en pdf » — le depot
// direct du LN-Manager rejoint les deux chemins du Sakra.
import { PDF_ACCEPT } from "../../../lib/dokument/nurPdf.js"; import { lnVorbereitetNurAufWunsch, lnPapierDarf, lnArtKarteAus, lnArtWirksam, LN_ART } from "../../../lib/lnPapier.js"; import { lnPapierStandardZeitraum, lnPapierBoxZeitraum, lnPapierZeitraum, LN_PAPIER_DIALOG_TITEL, LN_PAPIER_ZEITRAUM_FEHLT } from "../../../lib/lnPapierMehrfach.js"; import { zielBefund as zielBefundP3 } from "../../dateien/logic.js"; import DatumFeld from "../../../components/DatumFeld.jsx";   /* HOTFIX LN-PAPIER phase 3 (13.11) */
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx"; import LnDateiVorschau from "./LnDrehAnsicht.jsx";   // HF22 : l'aperçu d'un LN porte l'outil « drehen » (clé ln:drehen)
import { euroOderStrich } from "../../../lib/format.js";
import { LN_STATUS_META, quelleMeta, lnFehltGesamt, lnRecAkzeptiert, lnMonatAusKey } from "../logic.js"; import LnEinreichungen from "./LnEinreichungen.jsx"; import { lnEinreichungen } from "../lnTafelStand.js";
import {
  ABLEHNUNG_GRUENDE, reZuordnungZiele, telHref, mailHref, verlaufMeta, grundLabel,
  wochenTage, boxenImZeitraum, boxenNachAnr, anrDerBoxen,
  kaestenDerWoche, kaestenImZeitraum, kaestenNachAnr, anrDerKaesten,
  tankbelegeProKasten, sakraZiele,
  dateienVonEintrag, ungeleseneDateien, entscheidungGesperrt,
} from "../management.js";
// Cahier §3/§4 (Bloc 4.3) : le fil de clarification rattaché à la Schicht.
import { klaerungRepository, klaerungenFuer, offeneKlaerungen, KLAERUNG_QK, anhangAusDatencenter } from "../klaerung.js"; import KlaerungFristChip from "./KlaerungFristChip.jsx";   // L3 v2 (C11)
// 04.09.2026 — qui reprend une décision LN : la MÊME liste que la porte.
import { lnEntscheider, lnArtSetzen } from "../managementRepository.js";
import { useLnManagement } from "../hooks.js"; import { lnAnfrageNochOffen } from "../anfrageErinnern.js";
import RechnungAbgleich from "./RechnungAbgleich.jsx"; import ErloesSchirm from "./ErloesSchirm.jsx"; import NachtraegeAbrechenbar from "./NachtraegeAbrechenbar.jsx";   // audit 10.11 (ln M4)   // G1 · QCM A1 (K1-ERLOES) : Rechnungsausgang-Nr. → Schicht, Geldeingang → Baustelle
import { verlaufVermerk } from "../rechnung.js";
import SakraKanal from "./SakraKanal.jsx"; import { sakraImTeam } from "../../dispoteam/komm/sakraFaden.js"; import { dispoTeamOeffnen } from "../../dispoteam/logic.js";   /* HOTFIX 21.11 : le Sakra-Kanal est dans Team ; LN y renvoie, l'ancien canal reste pour les rôles sans fil Team */
import PraesenzKontrolle from "../../durchfuehrung/components/PraesenzKontrolle.jsx";
// 29.09.2026 · Z4 (clause 226) — l'onglet « Präsenz » ouvre le MÊME écran que
// la Durchführung, le Lohn-Monat, les Abwesenheiten et la Sakra-Mappe, avec
// sa vue `ln`. Import par le chemin du composant : `modules/zeitbefund/
// index.js` est lu par des lecteurs qui tournent hors navigateur (Z2).
import Zeiterfassung from "../../zeitbefund/components/Zeiterfassung.jsx";
// §8.1 — par quoi commencer : priorité, différences, Mehrerlöspotenzial.
import LnPruefPanel from "./LnPruefPanel.jsx";
// UPDATE 5 · 29.09.2026 (clause 219) — l'onglet « LNW-Vorbereitung ».
import LnwTab from "./LnwTab.jsx"; import { lnwAbwesenheitQuelleSetzen } from "../../../lib/lnwPlanEingaben.js"; import PflichtListe from "./PflichtListe.jsx"; import { pflichtListeAn, pflichtTypAn } from "../pflichtListe.js";
// 30.09.2026 · Wortlaut 266 (L3) — l'onglet « Postfach ». AUCUNE entrée de
// menu neuve (les menus sont sacrés, n°60) : le Leistungsnachweis-Postfach
// vit dans cet écran, à côté de Klassisch, LNW-Vorbereitung et Präsenz.
import LnPostfach from "./LnPostfach.jsx";
// 09.10.2026 · Wortlaut 526 ① — le LN rendu signé arrive en tête de cet écran.
import LnNachweisListe from "./LnNachweisListe.jsx";
import LnMenagePanel from "./LnMenagePanel.jsx"; import { menageSichtbar } from "../menageSchalter.js";   /* T44 P74 : le menage, derriere ln:menage (AUS) et l auditoire nomme par M6 */
import { useLnDossiers } from "../useLnDossiers.js";
import { zurueckgemeldetOffen } from "../kastenNachweise.js";
// Le droit vient de la matrice de la maison, jamais d'une liste gravée ici.
import { darfSchreiben, darfBetriebsregeln } from "../../../lib/roles.js";
// 30.09.2026 · P5 (clause 237) — le registre des dossiers descend jusqu'à
// l'onglet LNW : deux magasins, une seule couture (`aktenRegisterAus`).
import { sGet } from "../../../lib/storage.js";
import { AKTEN_KEY, aktenRegisterAus } from "../../../lib/akte.js";
import { DOKUMENTATIONEN_KEY } from "../../dokumentation/archiv.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { LN_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import { projekteRepository } from "../../projekte/repository.js"; import KpiKachel from "../../../components/KpiKachel.jsx"; import LnPlanLuecken from "./LnPlanLuecken.jsx";   // K3-LN-MITTEL (Audit 12-4, 12-7)
// 516 : la carte du Kasten ouvre le Leistungsnachweis dérivé par la porte
// Phase C, comme le dossier de la Baustelle.
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL, LN_BEREICHE } from "../lnBereiche.js"; import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   /* n°1058-c · ui:entete_alle_1123 */ import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen, lnOrdreKopfAn, lnOrdreProfilAn, lnOrdreCssAn } from "../lnOrdre.js"; import "../ln-ordre.css";   /* LN-ORDRE W7 (12.11, D4) : la feuille du module, bornée à data-ln-css="an" */   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW

// Mapping statut v2 → classe wchip (couleurs du design system, styles.js).
const CHIP = { angefordert: "amber", eingereicht: "blue", abgelehnt: "red", akzeptiert: "green" };

// --- Mini-présentiels (mêmes classes que le legacy, module découplé) ---
// 30.09.2026 · P5 (clause 232) — une section peut porter son ancre, pour que
// le registre des pages vise la PORTE d'un onglet et pas seulement son
// contenu. Facultatif : sans `anker`, la section rend ce qu'elle rendait.
const Sec = LnSec;   // HF9 (16.11) : la section sort dans LnSec.jsx, telle quelle (prop « premium » pour l'écran Ausgabe · Eingang · Bearbeitung · Zuordnung)
// r3638 · K1-BAU-MATUX : die gemeinsame Kachel — `onOpen` macht sie klickbar (Tastatur, Fokus, Zeiger).
const Kpi = KpiKachel;
// Provenance d'un LN (Wortlaut §92 : 3 sources — Sakra, Mitarbeiter, ou upload
// direct par le LN-Manager). Affichée dès qu'un LN est arrivé (rien à montrer
// tant qu'il est seulement « angefordert »).
function QuelleChip({ quelle }) {
  if (!quelle) return null;
  const m = quelleMeta(quelle);
  return <span className="wchip" style={{ background: C.primPale, color: lesbarAufHell(C.primDeep) }}
    title={tt(m.hinweis || "Herkunft des Leistungsnachweises")} data-anker="lnb-quelle" data-quelle={quelle}>{tt("Quelle")}: {m.ic} {tt(m.label)}{m.zusatz ? <> · {tt(m.zusatz)}</> : null}</span>;   // P75 · QCM D6 : « Digital » mit klarem Hinweis (m.hinweis/zusatz n'existent que sous AN ln:digital_hinweis)
}
function ContactActions({ tel, mail }) {
  if (!tel && !mail) return null;
  return (<span className="ln-contact">
    {tel && <a className="linkbtn" href={telHref(tel)}>📞 {tel}</a>}
    {mail && <a className="linkbtn" href={mailHref(mail)}>✉ {mail}</a>}
  </span>);
}

export default function LnManagementView(props) {
  //  Les hooks se declarent AVANT le premier `return` conditionnel de l ecran
  //  (« Keine Woche vorhanden »), et dans le meme ordre a chaque rendu.
  const ansicht = useDateiAnsicht({ toast: props.toast });
  // 04.11.2026 · AUD-D08-406 : les absences lues par l'hôte valent pour toute dérivation du LN de cette session (fassungStand, Postfach).
  useEffect(() => { lnwAbwesenheitQuelleSetzen({ anwesen: props.anwesen, antraege: props.antraege }); }, [props.anwesen, props.antraege]);
  const { data, week, wi, updateWeek, lnState = {}, setLnState, msgs, setMsgs, toast,
    akteur = "LN-Management", klassisch, rechnreg = null, drole, lnZiel = null,
    // 30.09.2026 · E3 (update 11, Wortlaut 219) — L'ÉCRAN DU LN-DOSSIER, PASSÉ
    // EN ÉLÉMENT, exactement comme `klassisch` depuis P4. Ce composant ne le
    // construit pas : il lui donne un onglet. Sans la prop, l'onglet n'existe
    // pas et cet écran se comporte comme hier — un intégrateur qui n'a pas
    // encore posé le montage ne voit pas un onglet vide.
    dossier = null } = props;
  const ordreAn = lnOrdreReiterAn(); const kopfAn = lnOrdreKopfAn(); const [seg, setSeg] = useState("zeitraum"); const [ordreStart, setOrdreStart] = useState(ordreAn); if (ordreStart) { setOrdreStart(false); if (!(lnZiel && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ORDRE_START); }   // LN-ORDRE W2 : sous AN, on entre sur la file du jour (« Nach Tag »), une fois, sauf si un lien vise un onglet (motif « ajuster pendant le rendu », comme lnZiel plus bas) ; à AUS, comme hier
  // ------------------------------------------------------------
  //  30.09.2026 · Wortlaut 270 ① — LES ONGLETS TIENNENT SUR UNE LIGNE AU
  //  TÉLÉPHONE, ET L'ONGLET OUVERT RESTE DANS LE CADRE.
  //  La revue premium du 30.09 les a photographiés à 375 px sur CINQ lignes,
  //  avant le moindre contenu. Sous 430 px la rangée défile désormais à
  //  l'horizontale (styles.js, `.ln-reiter`). Une rangée qui défile peut
  //  cacher l'onglet ouvert : quand il change, par un doigt, par la cloche
  //  (S-082) ou par le lien « → Ohne LN (Zeitraum) », il est ramené au
  //  milieu du cadre. Seule la rangée bouge, jamais la page : `scrollLeft`,
  //  pas `scrollIntoView`, qui ferait aussi défiler la fenêtre. Au bureau,
  //  la rangée ne déborde pas et rien ne bouge.
  // ------------------------------------------------------------
  const reiterRef = useRef(null);
  useEffect(() => {
    const leiste = reiterRef.current;
    const offen = leiste && leiste.querySelector("button.on");
    if (!offen || leiste.scrollWidth <= leiste.clientWidth) return;
    const l = leiste.getBoundingClientRect();
    const b = offen.getBoundingClientRect();
    if (b.left >= l.left && b.right <= l.right) return;
    leiste.scrollLeft += (b.left - l.left) - (l.width - b.width) / 2;
  }, [seg]);
  // ------------------------------------------------------------
  //  Test final 10.08 · S-082 — « OUVRE PRECISEMENT LE LN ».
  //  La cloche menait a l'ecran, jamais a la ligne : le manager arrivait
  //  sur l'onglet « Ohne LN (Zeitraum) » et devait retrouver son jour dans
  //  la liste de la semaine. Le deep-link ouvre l'onglet PAR JOUR, amene la
  //  carte a l'ecran et la marque — un surlignage qui s'eteint tout seul,
  //  pour ne pas rester allume sur une decision deja prise.
  // ------------------------------------------------------------
  const [fokusKey, setFokusKey] = useState(""); const [boxLaeuft, setBoxLaeuft] = useState(null);   // EXT-02b L4 : la box dont la confirmation est en route
  const [zielT, setZielT] = useState(null);
  const fokusRef = useRef(null);
  // AUDIT 06.08 (JOSAN-P1-016) — n°110(b) promet « X Schichten ohne LN » AU
  // LN-MANAGER. `lnFehltGesamt` avait été écrite pour cela… et n'était appelée
  // NULLE PART (seul son test la connaissait). La bannière ne lisait que
  // `bilanz.ohneLn`, c'est-à-dire la SEULE semaine affichée : une Schicht du
  // 24.07 restée sans LN faisait crier le Sakra en permanence, pendant que le
  // LN-Manager, ouvert sur la semaine courante où tout est complet, ne voyait
  // rien. Celui qui doit agir était le dernier informé.
  const fehltGesamt = lnFehltGesamt({ weeks: (data && data.weeks) || [] });
  const fehltAndereWochen = fehltGesamt.filter((x) => x.weekTag !== (week && week.tag));

  const mgmt = useLnManagement(data, week, wi, { lnState, setLnState, updateWeek, msgs, setMsgs, akteur, toast, rechnreg });
  const { bilanz, arbeit, qualitaet, tankbelege, verlauf, boxen = [], boxArbeit = [], boxBilanz = {} } = mgmt; /* K1-AUSGABE-RUECKGABE (31.10.2026) — « Il n'y a pas un coin où … on voit */ /* les Rückgabe de Leistungsnachweis. Et ça doit être par Kalenderwoche. » */ /* Ein NEUER Reiter ; kein bestehender wird entfernt, umbenannt oder zum */ /* Standard gemacht. Die KW folgt der Kopfleiste (useOrdnung). */ const ar = mgmt.ausgabeRueckgabe || { ausgabe: [], rueckgabe: [], maAnfragen: [] }; const arZp = rueckgabeZuPruefen(ar.rueckgabe, week && week.monday);   /* REV-LN 1111 · P062-7 : la semaine affichée, les autres à part */ const { nav: arNav, onKw: arOnKw } = useOrdnung("ln-ausgabe-rueckgabe", { weeks: data && data.weeks, week, setWi: props.setWi });
  const rgBilanz = (mgmt.rechnung && mgmt.rechnung.bilanz) || {};
  // R3.5.1 · L-B1 — le mois clos d'une box, lu une fois (même autorité que la
  // clôture). Inhaber-Entscheid 28.10 11:40Z : le LN s'accepte quand même ; la
  // box DIT « Lohnmonat MM/JJJJ geschlossen — keine Lohnwirkung ».
  const boxMonate = (b) => [b && b.von, b && b.bis].map((d) => (d ? monthKey(d) : null));
  const boxMonatZu = useGeschlosseneMonate(boxen.flatMap(boxMonate));
  const boxZuGrund = (b) => lnLohnWirkungText(ersterZuMonat(boxMonate(b), boxMonatZu)); const reMonat = (e) => (e && e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : lnMonatAusKey(e && e.key)); const reMonatZu = useGeschlosseneMonate((mgmt.liste || []).filter((e) => e && e.needsRe).map(reMonat)); const reZuText = (e) => { const m = reMonat(e); return m && reMonatZu[m] ? `${tt("Der Monat")} ${m} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}` : ""; };   // M1.ba-03b : « RE setzen » dit le refus de la porte (hooks.js reSetzen → lnMonatVerriegeltFuer) AVANT le clic
  // HOTFIX 21.11 (propriétaire : « le sakra canal est maintenant dans Team ») : l'onglet renvoie au fil Sakra du Team bureau (KommTeam, même règle sakraImTeam).
  const sakraTeamDa = sakraImTeam({ drole: drole || "", schreibRechte: (data && data.stammdaten && data.stammdaten.schreibrechte) || null });   const lnPapierAn = lnPapierDarf(drole || null); const [p3Dialog, setP3Dialog] = useState(null);   /* HOTFIX LN-PAPIER phase 3 : le dialogue du Leistungszeitraum */ const [lnArtKarte, setLnArtKarte] = useState(null); useEffect(() => { if (!lnPapierAn) return; let weg = false; sGet("state:ln", {}).then((s) => { if (!weg) setLnArtKarte(lnArtKarteAus(s)); }).catch(() => {}); return () => { weg = true; }; }, [lnPapierAn, week && week.tag]);   // HOTFIX LN-PAPIER 12.11 (AN) : le choix du LN par Schicht (écran 07)

  // États d'interaction (panneaux inline)
  const [ablehnZiel, setAblehnZiel] = useState(null);   // key ciblée
  const [grundId, setGrundId] = useState(ABLEHNUNG_GRUENDE[0].id);
  const [note, setNote] = useState("");
  const [zuordZiel, setZuordZiel] = useState(null);      // key ciblée
  const [zielKey, setZielKey] = useState("");
  // 04.09.2026 — reprendre une acceptation : la carte ciblée et son motif.
  const [zurueckZiel, setZurueckZiel] = useState(null); const [entschLaeuft, setEntschLaeuft] = useState(null); const entschLaeuftRef = useRef(null); const lauf = (e, fn) => entscheidungMitLauf({ key: e.key, laeuft: entschLaeuftRef, setLaeuft: setEntschLaeuft, fn, toast, tt });   // REV-LN 1111 · P062-4 : une décision en cours se voit, ne se relance pas, et hors ligne se dit
  const [zurueckGrund, setZurueckGrund] = useState("");
  // 04.09.2026 (S77) — découpler un LN dont la Baustelle a disparu : la carte
  // ciblée et son motif. Deux états SÉPARÉS de la reprise ci-dessus : ce sont
  // deux décisions différentes, elles ne partagent pas un champ de motif.
  const [entkZiel, setEntkZiel] = useState(null);
  const [entkGrund, setEntkGrund] = useState("");
  // 04.09.2026 — retirer un Leistungszeitraum confirmé : la box ciblée, son motif.
  const [zrZurueckZiel, setZrZurueckZiel] = useState(null);
  const [zrZurueckGrund, setZrZurueckGrund] = useState("");
  // Qui a le droit de revenir sur une décision LN. Le domaine « ln » n'existe
  // pas encore dans SCHREIB_BEREICHE : l'écran lit la MÊME liste que la porte
  // (`lnEntscheider`, managementRepository.js) — jamais une copie.
  // R3.3 (c) — « RE setzen ✓ » nur, wer `ln` schreibt (role_permissions).
  const darfLnSchreiben = darfSchreiben("ln", drole || null,
    (data.stammdaten && data.stammdaten.schreibrechte) || null);
  const profilAn = lnOrdreProfilAn(); const zeigLn = !profilAn || darfLnSchreiben; const zeigDateien = !profilAn || darfSchreiben("dateien", drole || null, (data.stammdaten && data.stammdaten.schreibrechte) || null);   // LN-ORDRE W4a : sous AN, un geste dont la porte refuserait le profil n'est plus offert (porte : managementRepository.js wache) ; à AUS, comme hier
  const darfEntscheidungZurueck = lnEntscheider(
    (data.stammdaten && data.stammdaten.schreibrechte) || null).includes(drole || "");
  // ============================================================
  //  04.09.2026 — RETIRER UN NACHWEIS SE DEMANDE, ET SE DIT.
  //  Les deux boutons 🗑 de cet écran appelaient `mgmt.dateiLoeschen(e)` au
  //  premier clic : la PREUVE d'une prestation facturable partait sans un mot.
  //  Un seul chemin désormais — la question de la maison (danger + motif
  //  obligatoire) — et la porte met le fichier à la corbeille, d'où il revient.
  // ============================================================
  const dateiLoeschenFragen = async (e) => {
    const a = await frage({ gefahr: true,
      titel: tt("Datei löschen?"),
      text: `${e.title || ""} · ${e.fname || tt("Datei")}`,
      details: tt("Die Datei wandert in den Papierkorb dieses Nachweises und kann wiederhergestellt werden. Status, Name und Nachweis bleiben erhalten."),
      okLabel: tt("Löschen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } });
    if (!a || !a.ok) return;
    try { await mgmt.dateiLoeschen(e, a.text); }
    catch (err) { toast && toast(err.message, "err"); }
  };
  const [schreibZiel, setSchreibZiel] = useState(null);  // key ciblée
  // Klärung (Bloc 4.3) : question du LN-Managers à l'Einsatzleitung, sur LA Schicht.
  const [klaerZiel, setKlaerZiel] = useState(null);
  const [klaerTxt, setKlaerTxt] = useState("");
  // AUDIT 06.08 (JOSAN-P1-028) — le Cahier §4 enumere ce que le LN-Manager doit
  // pouvoir faire : « verifier les personnes reellement presentes ; signaler un
  // ecart ; poser une question a l'Einsatzleiter ; JOINDRE DES FICHIERS ; suivre
  // la reponse ; documenter la validation finale ». Le repository l'avait prevu
  // (`fragen({ ..., dateien = [] })`) — l'ecran ne le lui passait jamais. Du
  // cablage mort : la question partait toujours sans piece jointe, alors que
  // c'est justement la photo du LN qui rend l'ecart discutable.
  const [klaerDateien, setKlaerDateien] = useState([]);
  const [klaerDcOffen, setKlaerDcOffen] = useState(false);
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S154-8 — UN SEUL CHAMP POUR TOUS LES FILS.
  //
  //  `entschTxt` était une chaîne unique : la Schicht pouvait porter
  //  plusieurs Klärungen « beantwortet », chacune avec son champ « Finale
  //  Entscheidung … », et taper dans l'un remplissait TOUS les autres.
  //  « Abschließen » sur un voisin fermait alors ce fil-là avec le texte
  //  destiné au premier — une décision écrite sur le mauvais dossier. Et
  //  rien n'empêchait de clore avec un texte VIDE : `abschliessen` l'accepte,
  //  et le fil restait sans décision lisible.
  //
  //  Le texte est donc rangé PAR FIL (`{ [k.id]: texte }`), et le bouton est
  //  mort tant que CE fil-là n'a rien d'écrit.
  // ------------------------------------------------------------
  const [entschTxt, setEntschTxt] = useState({});
  const entschVon = (id) => String((entschTxt && entschTxt[id]) || "");
  const setzeEntsch = (id, v) => setEntschTxt((alt) => ({ ...(alt || {}), [id]: v }));
  const loescheEntsch = (id) => setEntschTxt((alt) => {
    const n = { ...(alt || {}) }; delete n[id]; return n;
  });
  // 04.09.2026 — corriger une décision de Klärung déjà close (fil ciblé).
  const [korrKlaer, setKorrKlaer] = useState(null);
  const klaerQ = useQuery({ queryKey: KLAERUNG_QK, queryFn: () => klaerungRepository.liste() });
  const alleKlaerungen = klaerQ.data || [];
  // 30.09.2026 · P5 (clause 237) — LE REGISTRE DES DOSSIERS, POUR L'ONGLET
  // LNW. Mêmes clés et même couture que l'hôte des panneaux de la phase C :
  // deux magasins, une seule règle (`aktenRegisterAus`). `undefined` veut dire
  // « pas encore lu » et descend en `null` : la préparation n'affirme alors
  // pas qu'il n'y a pas de dossier.
  const lnDossiers = useLnDossiers(data && data.weeks);
  const zurueck = lnDossiers.lesung ? zurueckgemeldetOffen(lnDossiers.lesung.dossiers) : null;
  const aktenQ = useQuery({ queryKey: ["akten", "raw"], queryFn: () => sGet(AKTEN_KEY, null) });
  const diensteQ = useQuery({ queryKey: ["akten", "zaehler"], queryFn: () => sGet(DOKUMENTATIONEN_KEY, null) });
  const projekteQ = useQuery({ queryKey: ["projekte"], queryFn: () => projekteRepository.liste() });
  const [schreibTxt, setSchreibTxt] = useState("");
  // P4-Korr : panneau « Manuell zuordnen » d'une Baustellenbox (édition période).
  const [zeitraumZiel, setZeitraumZiel] = useState(null); // box.key ciblée
  const [mVon, setMVon] = useState(null);                 // jour von choisi (index)
  const [mBis, setMBis] = useState(null);                 // jour bis choisi (index)
  // P4 : « Leistungszeitraum auf alle Baustellen anwenden » (multi-Baustelle).
  const [alleZiel, setAlleZiel] = useState(null);         // box.key ciblée
  const [aVon, setAVon] = useState(null);
  const [aBis, setABis] = useState(null);
  // Corrections 2 : « LN nach A-Nummer » (Wortlaut §139) — panneau par box.
  const [anrZiel, setAnrZiel] = useState(null);           // box.key ciblée
  const [anrVal, setAnrVal] = useState("");               // A-Nummer choisie
  const [anrImZeitraum, setAnrImZeitraum] = useState(false);
  // Sélecteur « Aus Datencenter zuordnen » (Wortlaut 24.07, 14b) — la box visée.
  const [dcBox, setDcBox] = useState(null);
  const offeneAnfrage = (box) =>
    (mgmt.anfragen || []).find((a) => a.key === box.key && lnAnfrageNochOffen(a, lnState)) || null;
  const [anrVon, setAnrVon] = useState(null);
  const [anrBis, setAnrBis] = useState(null);
  // P4 : réassignation d'une Baustellenbox à une autre box.
  const [boxZuordZiel, setBoxZuordZiel] = useState(null); // box.key ciblée
  const [boxZielKey, setBoxZielKey] = useState("");
  const uploadBox = useRef(null);                          // box ciblée par l'upload
  const fileInput = useRef(null);
  const geoeffnet = useRef(new Set());
  const [, bump] = useState(0);

  // Le clic de cloche est un ÉVÉNEMENT, pas un état : on ajuste pendant le
  // rendu (motif React « adjusting state when a prop changes »), et l'effet ne
  // fait plus que le défilement. Le surlignage n'a pas besoin de minuterie —
  // la carte quitte la file dès que le LN est accepté.
  if (lnZiel && (lnZiel.key || lnZiel.unteransicht) && lnZiel.t !== zielT) {   // REV-LN 1111 · P032-3 : un onglet visé SANS box (bande « Josan denkt mit ») s'ouvre aussi
    setZielT(lnZiel.t);
    // 30.09.2026 · E3 — LE LIEN DE KLASSISCH VISE UN ONGLET, PAS SEULEMENT
    // L'ÉCRAN. `klassischNurLesen().ziel` porte `unteransicht:"dossier"` ;
    // sans cette lecture, « Im Dossier öffnen » ramenait le lecteur sur la
    // file « Nach Tag », c'est-à-dire là d'où il venait. L'onglet n'est visé
    // que s'il EXISTE (prop `dossier` posée) : autrement on retombe sur le
    // comportement d'hier, au lieu d'ouvrir un onglet qui n'est pas là.
    setSeg(lnZielReiter(lnZiel, { dossier: !!dossier, klassisch: !!klassisch, postfach: true, zeitraum: true }));
    setFokusKey(lnZiel.key || "");
  }
  useEffect(() => {
    if (!fokusKey || !fokusRef.current || !fokusRef.current.scrollIntoView) return;
    const t = setTimeout(() => fokusRef.current
      && fokusRef.current.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
    return () => clearTimeout(t);
  }, [fokusKey]);
  // REV-LN 1111 · P032-3 : un onglet visé sans box — le bandeau des onglets (et donc l'onglet ouvert) vient à l'écran.
  const zielNurReiter = lnZiel && !lnZiel.key && lnZiel.unteransicht ? lnZiel.t : 0;
  useEffect(() => {
    if (!zielNurReiter) return;
    const t = setTimeout(() => reiterRef.current && reiterRef.current.scrollIntoView
      && reiterRef.current.scrollIntoView({ block: "start", behavior: "smooth" }), 80);
    return () => clearTimeout(t);
  }, [zielNurReiter]);
  const suchQuellen = useMemo(() => lnSuchQuellen({ mgmt, statusLabel: (st) => tt((LN_STATUS_META[st] || LN_STATUS_META.angefordert).label), oeffnen: (zielSeg, k) => zuSchirm("ln", k, { extra: { seg: zielSeg }, aktuelleView: "ln" }) }), [mgmt]);   // SUCHE-MODULE L2 : boxen + Tage de la semaine ouverte
  const wTage = week ? wochenTage(week) : [];
  const lnBandAn = enteteVueAn("ln"); useModulBandMelden("ln", lnBandAn ? { bereiche: ordreAn ? LN_ORDRE_GRUPPEN : LN_BEREICHE, aktiv: ordreAn ? gruppeVon(seg) : bereichVon(seg), onWahl: setSeg, da: (s) => (s !== "dossier" || !!dossier) && (s !== "klassisch" || !!klassisch) } : null);   // n°1058-c · ui:entete_alle_1123 : sous AN, les Bereiche passent dans la bande du Ressort (modèle Personal) ; AUS : rien n'est annoncé
  if (!week) return <div className="empty">{tt("Keine Woche vorhanden.")}</div>;

  // ============================================================
  //  17.09.2026 — LE FIL DE DÉCISION QUI QUITTAIT L'ÉCRAN.
  //  Le fil de Klärung n'est rendu que par `EintragCard`, donc seulement tant
  //  que la Schicht reste dans la file « ohne LN/RE ». Or la réponse de
  //  l'Einsatzleitung sonne chez le LN-Management avec `ziel.view = "ln"` et
  //  la fiche lui demande de CLORE le fil par une décision documentée : si le
  //  LN a été accepté entre-temps, la carte disparaît, la question reste
  //  ouverte pour toujours, et la cloche mène à un écran où il n'y a plus
  //  rien. Ces Schichten-là reviennent ici — les mêmes cartes, le même fil.
  // ============================================================
  const klaerNachzuegler = (mgmt.liste || []).filter((e) =>
    !arbeit.some((a) => a.key === e.key)
    && offeneKlaerungen(klaerungenFuer(alleKlaerungen, { weekTag: week.tag, bi: e.bi, tag: e.d })).length > 0);

  // ------------------------------------------------------------
  //  Test final 10.08 · S-083/S-084 — LE CIRCUIT ÉTAIT BLOQUÉ.
  //
  //  Mesuré en production : sur un Nachweis reçu, « ✓ Akzeptieren » et
  //  « ✕ Ablehnen » restaient GRIS après avoir ouvert le fichier, et la
  //  mention ambre « · zuerst öffnen » continuait de réclamer une lecture
  //  qui venait d'avoir lieu. Le LN-Management ne pouvait donc NI accepter
  //  NI refuser : tout le circuit LN s'arrêtait là, en silence.
  //
  //  La cause est le Wortlaut 57 (« plusieurs PDF pour un Leistungsnachweis ») :
  //  le bouton par fichier passe le DESCRIPTEUR `{fileId, fname}`, pas
  //  l'entrée. `oeffnen` marquait `e.key` — donc `undefined` — et le verrou
  //  ne s'ouvrait jamais. Une règle juste, un paramètre changé sous elle.
  //
  //  On marque désormais le FICHIER lu, pas la ligne. Deux conséquences
  //  voulues : un Nachweis de trois PDF n'est « lu » qu'une fois les trois
  //  ouverts — le juger sur la première page n'est pas le juger ; et un
  //  Nachweis CORRIGÉ porte de nouveaux fileId, donc il se relit. Avec
  //  l'ancien marquage par ligne, le deuxième contrôle du §S-085 pouvait
  //  se donner sans rien rouvrir.
  // ------------------------------------------------------------
  const dateienVon = (e) => dateienVonEintrag(e);
  const oeffnen = async (e, d) => {
    const datei = d || e;
    if (!datei || !datei.fileId) return;
    geoeffnet.current.add(datei.fileId); bump((x) => x + 1);
    //  La marque « lu » reste POSEE AVANT la lecture : c est elle qui debloque
    //  `mussOeffnen` (n°209), et une piece disparue ne doit pas geler la
    //  decision — le hook le dit a l ecran, la garde ne se referme pas.
    await ansicht.oeffnen(datei.fileId, datei.fname || tt("Leistungsnachweis"));
  };
  const ungelesen = (e) => ungeleseneDateien(e, geoeffnet.current);
  const mussOeffnen = (e) => entscheidungGesperrt(e, geoeffnet.current);

  // ============================================================
  //  04.09.2026 · §F — L'OBJET DE LA DÉCISION, NOMMÉ.
  //  Un LN accepté pose le haken et met une journée de travail en paiement ;
  //  refusé, il renvoie le Sakra à son bureau. Les deux partaient au PREMIER
  //  clic. La boîte nomme donc la Baustelle, la PÉRIODE réellement couverte
  //  par le Nachweis — pas seulement le jour de la carte, un LN couvre souvent
  //  toute une semaine (n°61) — et l'homme qui l'a déposé.
  // ============================================================
  const lnGegenstand = (e) => {
    const zr = e.rec && e.rec.zeitraum;
    const periode = zr && zr.von
      ? `${zr.von} → ${zr.bis || zr.von}`
      : `${tt(DAYS_S[e.d])} ${e.dd ? dateLabel(e.dd) : ""}`.trim();
    return [e.title, periode, e.sakra || (e.rec && e.rec.wer) || (e.team || []).join(", ")]
      .filter(Boolean).join(" · ");
  };

  const akzeptieren = async (e) => {
    if (mussOeffnen(e)) return toast && toast(tt("Bitte zuerst den Nachweis öffnen"), "warn");
    // §F — la garde « ouvrir avant de juger » passe d'abord ; la question
    // ensuite ; le magasin en dernier. PAS de mot d'irréversibilité : la porte
    // de retour est dans ce fichier (`mgmt.akzeptanzZurueck`, plus bas).
    if (!await frage({
      titel: tt("Nachweis akzeptieren?"),
      text: lnGegenstand(e),
      details: [
        tt("Der Haken wird auf der Baustelle gesetzt und der Sakra benachrichtigt."),
        tt("Die Entscheidung kann später mit einem Grund zurückgenommen werden."),
      ].join("\n"),
      gefahr: true,
      okLabel: tt("Ja, akzeptieren"),
    })) return;
    // 16.10.2026 · BUGS-947 S155-1 — le refus de la porte se DIT, comme
    // `zuordnenSenden` le fait depuis le 17.09. Le hook rend `null` quand il a
    // déjà toasté ; la porte, elle, peut aussi jeter (mois clos depuis
    // S159-1, droit d'écriture) et la promesse rejetée finissait en
    // `unhandledrejection` : le clic ne faisait rien, sans un mot.
    try { await lauf(e, () => mgmt.akzeptieren(e)); }
    catch (err) { return toast && toast(err.message, "err"); }
  };
  const ablehnenStart = (e) => { setAblehnZiel(e.key); setGrundId(ABLEHNUNG_GRUENDE[0].id); setNote(""); };
  const ablehnenSenden = async (e) => {
    if (mussOeffnen(e)) return toast && toast(tt("Bitte zuerst den Nachweis öffnen"), "warn");
    // §F — le motif standardisé est TOUJOURS choisi (le <select> a un défaut) ;
    // la note libre, elle, est facultative à l'écran. Si elle est déjà écrite,
    // la boîte la relit ; sinon elle la DEMANDE (Pflicht) — un refus qui ne dit
    // pas au Sakra quoi corriger le renvoie deviner, et c'est déjà ce
    // qu'exige le Kraftstoff voisin.
    const schon = note.trim();
    const antwort = await frage({
      titel: tt("Nachweis ablehnen?"),
      text: lnGegenstand(e),
      details: [
        `${tt("Ablehnungsgrund")}: ${tt(grundLabel(grundId))}`,
        schon ? `${tt("Notiz")}: „${schon}“` : "",
        tt("Der Sakra wird benachrichtigt und kann den Nachweis korrigiert neu hochladen."),
      ].filter(Boolean).join("\n"),
      gefahr: true,
      okLabel: tt("Ja, ablehnen"),
      ...(schon ? {} : { eingabe: {
        label: tt("Notiz an den Sakra (was genau korrigieren?)"), pflicht: true, mehrzeilig: true } }),
    });
    // Sans `eingabe`, `frage` rend un BOOLÉEN ; avec, un `{ok,text}`. Lire la
    // mauvaise forme rendrait un refus muet « accepté » (lib/frage.js l. 43).
    if (schon ? !antwort : !(antwort && antwort.ok)) return;
    // BUGS-947 S155-1 : le panneau reste ouvert sur un refus, et la saisie
    // avec lui — ce que le bloc du 17.09 demande pour tous ces envois.
    try { await lauf(e, () => mgmt.ablehnen(e, grundId, schon || String((antwort && antwort.text) || "").trim())); }
    catch (err) { return toast && toast(err.message, "err"); }
    setAblehnZiel(null); setNote("");
  };
  const zuordnenStart = (e) => {
    const ziele = reZuordnungZiele(week, e, lnState, data.stammdaten);
    setZuordZiel(e.key); setZielKey(ziele[0] ? ziele[0].key : "");
  };
  // ============================================================
  //  17.09.2026 — UN REFUS DE LA PORTE SE DIT, ET LA SAISIE RESTE.
  //  Les panneaux de reprise de cet écran (akzeptanzZurueck, entkoppeln,
  //  boxZuordnungAufheben, dateiLoeschen, dateiWiederherstellen) entourent
  //  tous leur appel et rendent `toast(err.message, "err")`. Les envois
  //  ci-dessous ne le faisaient pas, alors que les portes qu'ils appellent
  //  REFUSENT un mois clos (neuZuordnen, boxNeuZuordnen). Le panneau se
  //  fermait, rien ne bougeait, et le refus partait en rejet de promesse non
  //  capté : l'écran mentait par son silence. On dit l'erreur ET on laisse le
  //  panneau ouvert — ce qui a été saisi attend visiblement son second essai.
  // ============================================================
  const zuordnenSenden = async (e) => {
    const ziele = reZuordnungZiele(week, e, lnState, data.stammdaten);
    const ziel = ziele.find((z) => z.key === zielKey);
    if (!ziel) return toast && toast(tt("Bitte ein Ziel wählen"), "warn");
    try { await mgmt.neuZuordnen(e, ziel); }
    catch (err) { return toast && toast(err.message, "err"); }
    setZuordZiel(null);
  };
  const schreibenStart = (e) => { setSchreibZiel(e.key); setSchreibTxt(""); };
  // n°61 : une box n'a un Vorschlag que si un LN a été UPLOADÉ (eingereicht
  // ou abgelehnt-à-corriger) — sans upload, il n'y a rien à proposer.
  const boxHatUpload = (box) => (box.tage || []).some((t) => ["eingereicht", "abgelehnt"].includes(t.lnStatus));
  const schreibenSenden = async (e) => {
    // BUGS-947 S155-1 : idem — et ici le texte écrit se perdait avec le
    // panneau refermé sur une erreur.
    try { await mgmt.sakraAnschreiben(e, schreibTxt.trim() || undefined, drole || null,
      (data && data.stammdaten && data.stammdaten.schreibrechte) || null); }
    catch (err) { return toast && toast(err.message, "err"); }
    setSchreibZiel(null); setSchreibTxt("");
  };
  // P4-Korr : ouverture/validation du panneau « Manuell zuordnen » d'une box.
  const zeitraumManuellStart = (box) => { setZeitraumZiel(box.key); setMVon(box.vonD); setMBis(box.bisD); panelZeigen(box.key); };   // REV-LN 1111 · P032-1
  const zeitraumManuellSenden = async (box) => {
    const von = mVon ?? box.vonD, bis = mBis ?? box.bisD;
    if (von > bis) return toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn");
    // BUGS-947 S155-1 : cette porte refuse un mois clos depuis S159-1.
    try { await mgmt.boxManuellZuordnen(box, von, bis); }
    catch (err) { return toast && toast(err.message, "err"); }
    setZeitraumZiel(null);
  };
  // « Leistungszeitraum auf alle Baustellen anwenden » (Wortlaut §86).
  const alleStart = (box) => { setAlleZiel(box.key); setAVon(box.vonD); setABis(box.bisD); panelZeigen(box.key); };
  const alleSenden = async () => {
    const von = aVon, bis = aBis;
    if (von == null || bis == null || von > bis) return toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn");
    try { await mgmt.zeitraumAufAlleAnwenden(von, bis); }
    catch (err) { return toast && toast(err.message, "err"); }
    setAlleZiel(null);
  };
  // « LN nach A-Nummer anwenden » (Wortlaut §139) — A-Nummer, éventuellement ∩ Zeitraum.
  const anrStart = (box) => {
    setAnrZiel(box.key);
    setAnrImZeitraum(false); setAnrVon(box.vonD); setAnrBis(box.bisD);
    const liste = anrDerBoxen(boxen);
    setAnrVal(box.anr || (liste[0] ? liste[0].anr : "")); panelZeigen(box.key);
  };
  const anrSenden = async () => {
    if (!anrVal) return toast && toast(tt("Bitte eine A-Nummer wählen"), "warn");
    if (anrImZeitraum && (anrVon == null || anrBis == null || anrVon > anrBis))
      return toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn");
    try { await mgmt.lnAnrAnwenden(anrVal, anrImZeitraum ? anrVon : null, anrImZeitraum ? anrBis : null); }
    catch (err) { return toast && toast(err.message, "err"); }
    setAnrZiel(null);
  };
  // Réassignation d'une box à une autre Baustellenbox.
  const boxZuordnenStart = (box) => {
    const ziele = (boxen || []).filter((b) => b.zaehlt && b.key !== box.key);
    setBoxZuordZiel(box.key); setBoxZielKey(ziele[0] ? ziele[0].key : "");
  };
  const boxZuordnenSenden = async (box) => {
    const ziel = (boxen || []).find((b) => b.key === boxZielKey);
    if (!ziel) return toast && toast(tt("Bitte ein Ziel wählen"), "warn");
    try { await mgmt.boxNeuZuordnen(box, ziel); }
    catch (err) { return toast && toast(err.message, "err"); }
    setBoxZuordZiel(null);
  };
  // Source (c) : le LN-Manager uploade lui-même le LN de la box.
  const lnUploadStart = (box) => { if (lnPapierAn && box) { const ws = (data && data.weeks) || []; const std = lnPapierBoxZeitraum(box) || lnPapierStandardZeitraum(ws, zielBefundP3(ws, { name: box.title }).ziele); setP3Dialog({ box, von: (std && std.von) || "", bis: (std && std.bis) || "" }); return; } uploadBox.current = box; fileInput.current && fileInput.current.click(); };   // HOTFIX LN-PAPIER phase 3 (AN, lnb/master/chefin) : d'abord le Leistungszeitraum de CE dépôt (défaut : la box, M4 …f29y ; l'utilisateur élargit) ; AUS : comme avant
  const onFilePicked = async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    const box = uploadBox.current;
    if (!f || !box) return;
    try { if (box.p3) await mgmt.lnPapierMehrfachHochladen(box, f, { von: box.p3.von, bis: box.p3.bis, drole: drole || null }); else await mgmt.lnSelbstHochladen(box, f); }   // HOTFIX LN-PAPIER phase 3 : un dépôt de PLUS, jamais un remplacement
    //  Le refus de format se NOMME, traduit, avec le nom du fichier a cote :
    //  la phrase est une clef, la donnee ne rentre pas dedans.
    catch (err) { toast && toast(tt(err.message) + (err.datei ? ` · ${err.datei}` : ""), "err"); }
    // La box ciblée se libère dans tous les cas : l'échec se redit au clic
    // suivant, il ne laisse pas un dépôt armé sur une cible périmée.
    finally { uploadBox.current = null; }
  };

  // -------------------- Carte d'un Baustellen-Tag --------------------
  const EintragCard = (e) => {
    const meta = LN_STATUS_META[e.lnStatus] || LN_STATUS_META.angefordert;
    const chip = CHIP[e.lnStatus] || "amber";
    const ziele = zuordZiel === e.key ? reZuordnungZiele(week, e, lnState, data.stammdaten) : [];
    // Destinataire(s) de « écrire au Sakra » (Wortlaut §114 : les Sakra de la
    // team ; la ganze Team seulement si aucun Sakra).
    const zz = sakraZiele(e);
    const empfLabel = zz.anTeam
      ? `${tt("an ganze Team (kein Sakra)")}: ${zz.ziele.join(", ") || "—"}`
      : `${tt("an Sakra")}: ${zz.ziele.join(", ")}`;
    const fokus = fokusKey && fokusKey === e.key;
    return (
      <div key={e.key} data-such-key={"tag:" + e.key} className="ln-card" ref={fokus ? fokusRef : null}
        style={fokus ? { outline: `2px solid ${C.amber}`, outlineOffset: 2, borderRadius: 10 } : undefined}>
        {fokus && <div className="hint" style={{ color: lesbar(C.amber), fontWeight: 700 }}>
          ↳ {tt("Aus der Benachrichtigung geöffnet")}</div>}
        <div className="ln-card-h">
          <span className="ln-card-tag">{tt(DAYS_S[e.d])} {e.dd ? dateLabel(e.dd) : ""}</span>
          <b className="ln-card-t">🛠 {e.title}</b>
          <span className={"wchip " + chip}>{meta.ic} {tt(meta.label)}</span>
          <QuelleChip quelle={e.quelle} />
          <span className="grow" />
          {e.needsLn && <span className="wchip red">{tt("ohne LN")}</span>}
          {e.needsRe && <span className="wchip amber">{tt("ohne RE")}</span>}
        </div>
        <div className="ln-card-g">
          {e.uhrzeit}{e.kunde ? ` · ${e.kunde}` : ""}{e.anr ? ` · ${e.anr}` : ""}
          {e.statusLabel ? ` · ${e.statusLabel}` : ""}
        </div>

        {/* Sakra + contact */}
        <div className="ln-card-z">
          {e.sakra
            ? <span className="ln-sakra">⭐ {e.sakra}<ContactActions name={e.sakra} tel={e.sakraTel} mail={e.sakraMail} /></span>
            : <span className="fns">{tt("Kein Sakra — ganzes Team")}: {e.team.join(", ") || "—"}</span>}
        </div>

        {/* Ligne Ansprechpartner du Baustelle (Wortlaut §72 : tel/mail cliquables,
            « Kontakt bei fehlendem LN ») */}
        {e.ap && (e.ap.name || e.ap.tel || e.ap.mail) &&
          <div className="ln-card-z ln-ap">
            👤 {tt("Ansprechpartner")}: <b>{e.ap.name || "—"}</b>
            <ContactActions name={e.ap.name} tel={e.ap.tel} mail={e.ap.mail} />
            {e.needsLn && <span className="fns"> · {tt("Kontakt bei fehlendem LN")}</span>}
          </div>}

        {/* Bandeau de rejet */}
        {e.lnStatus === "abgelehnt" &&
          <div className="ln-abl">
            ✕ {tt("Abgelehnt")}{e.motiv ? `: ${e.motiv}` : ""}
            {e.anzahlAblehnungen >= 2 && <span className="wchip red" style={{ marginLeft: 8 }}>{e.anzahlAblehnungen}{tt("× —")} {tt("Eskalation")}</span>}
            {e.note && <div style={{ fontWeight: 600, marginTop: 3, overflowWrap: "anywhere" }}>„{e.note}“</div>}{/* REV-LN 1111 · P062-6 : une note sans espace reste dans la carte */}
          </div>}
        {e.verdachtFalschZugeordnet && e.lnStatus === "eingereicht" &&
          <div className="hint" style={{ color: lesbar(C.amber) }}>↔ {tt("Vom Sakra evtl. falscher Baustelle zugeordnet — ggf. neu zuordnen.")}</div>}

        {/* Fichiers reçus — Wortlaut 57 : un LN peut porter PLUSIEURS PDF. */}
        {e.fileId &&
          <div className="ln-card-z">
            {dateienVon(e).map((d, di) =>
              <button key={d.fileId || di} className="linkbtn" data-anker="lnb-ouvrir-avant-decider" data-id={d.fileId || e.key} onClick={() => oeffnen(e, d)}>
                {geoeffnet.current.has(d.fileId) ? "✓" : "📎"} {d.fname || tt("Nachweis ansehen")}</button>)}
            {mussOeffnen(e) && <span className="fns" style={{ color: lesbar(C.amber) }}>
              · {dateienVon(e).length > 1
                ? `${ungelesen(e).length}/${dateienVon(e).length} ${tt("noch ungelesen")}`
                : tt("zuerst öffnen")}</span>}
          </div>}

        {/* Actions */}
        <div className="ln-card-actions no-print">
          {e.lnStatus === "eingereicht" && <>
            {/* S38 (11.09.2026) — accepter ou refuser un LN est une DÉCISION.
                SOURCE UNIQUE : l'infobulle reprend la phrase déjà visible
                à côté du nom du fichier (« zuerst öffnen »). */}
            {zeigLn && <button className="btn-mini green" disabled={mussOeffnen(e) || entschLaeuft === e.key} aria-busy={entschLaeuft === e.key}
              title={mussOeffnen(e) ? tt("zuerst öffnen") : ""} data-anker="ln.ln-management.akzeptieren" data-ln-management-key={e.key}
              onClick={() => akzeptieren(e)}>✓ {tt(entschLaeuft === e.key ? "Wird gesendet …" : "Akzeptieren")}</button>}
            {zeigLn && <button className="btn-mini red" disabled={mussOeffnen(e) || entschLaeuft === e.key}
              title={mussOeffnen(e) ? tt("zuerst öffnen") : ""} data-anker="lnb-ablehnen" data-id={e.key}
              onClick={() => ablehnenStart(e)}>✕ {tt("Ablehnen")}</button>}
            {zeigLn && <button className="linkbtn" data-anker="lnb-box-neu-zuordnen" data-id={e.key} onClick={() => zuordnenStart(e)}>↔ {tt("Neu zuordnen")}</button>}
            {zeigDateien && <button className="linkbtn del" onClick={() => dateiLoeschenFragen(e)} data-anker="ln.ln-management.datei-loeschen" data-ln-management-key={e.key}>🗑 {tt("Datei löschen")}</button>}
          </>}
          {e.needsLn && e.lnStatus !== "eingereicht" && <>
            {/* n°197 : meme trou ici — sans destinataire, le panneau s ouvre
                pour rien et l envoi rend « Kein Mitarbeiter gefunden ». */}
            {zeigLn && <button className="btn-mini" disabled={!zz.ziele.length}
              title={zz.ziele.length ? empfLabel : tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.")}
              data-anker="lnb-sakra-anschreiben" data-id={e.key}
              onClick={() => schreibenStart(e)}>📨 {zz.anTeam ? tt("Team anschreiben") : tt("Sakra anschreiben")}</button>}
            {!zz.ziele.length &&
              <span className="fns" style={{ color: lesbar(C.red), fontWeight: 700 }}>
                ⚠ {tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.")}</span>}
            {zeigLn && <button className="linkbtn" style={{ color: "var(--st-ok)" }} data-anker="lnb-als-erhalten" data-id={e.key} onClick={() => mgmt.alsErhalten(e)}>📱 {tt("per WhatsApp erhalten ✓")}</button>}
          </>}
          {/* ============================================================
              04.09.2026 — UN LN ACCEPTÉ REDEVIENT EXAMINABLE.
              La carte acceptée n'avait plus un seul bouton de reprise : la
              seule existante vivait dans l'écran legacy (`App.jsx:6960`, un
              <select> sans motif, sans trace, sans rôle). Le document redevient
              « à prüfen », le haken tombe, le Sakra est prévenu — et le motif
              reste au Verlauf.
              ============================================================ */}
          {/* 24.09.2026 — « akzeptiert » à l'écran ne veut pas dire accepté
              dans le rec : la croix du plan ou une box confirmée à la main le
              peignent aussi. Le bouton ne s'offre que là où la porte dira oui
              (`lnRecAkzeptiert`, la liste même de akzeptanzZuruecknehmen) ;
              ailleurs l'acceptation se défait là où elle a été posée (la box :
              « ↩ Zeitraum-Zuordnung aufheben »). */}
          {e.lnStatus === "akzeptiert" && darfEntscheidungZurueck && zurueckZiel !== e.key && lnRecAkzeptiert(e.rec) &&
            <button className="linkbtn" data-anker="lnb-akzeptanz-zurueck" data-id={e.key} onClick={() => { setZurueckZiel(e.key); setZurueckGrund(""); }}>
              ↩ {tt("Entscheidung zurücknehmen")}</button>}
          {/* ============================================================
              04.09.2026 — S77 : LA BAUSTELLE A DISPARU, PAS LE NACHWEIS.
              Le bouton voisin ACCUSE (le document est réexaminé, le Sakra
              prévenu) ; celui-ci constate. Deux gestes, deux boutons : les
              confondre reviendrait à faire porter à un homme la faute d'un
              chantier annulé.
              ============================================================ */}
          {/* 24.09.2026 — même règle : `entkoppeln` n'accepte que `geprueft`
              (managementRepository.js), le bouton ne s'offre pas ailleurs. */}
          {e.lnStatus === "akzeptiert" && darfEntscheidungZurueck && entkZiel !== e.key && !!e.rec && e.rec.st === "geprueft" &&
            <button className="linkbtn" onClick={() => { setEntkZiel(e.key); setEntkGrund(""); }}>
              ⛓ {tt("Baustelle entfallen — entkoppeln")}</button>}
          {e.needsRe && darfLnSchreiben &&
            <button className="linkbtn" style={{ color: "var(--st-ok)" }} disabled={!!reZuText(e)} title={reZuText(e) || undefined} onClick={() => mgmt.reSetzen(e, true, drole || null,
              (data && data.stammdaten && data.stammdaten.schreibrechte) || null)}>€ {tt("RE setzen ✓")}</button>}
          <button className="linkbtn" title={tt("Frage an die Einsatzleitung — Antwort und Entscheidung bleiben an dieser Schicht")}
            data-anker="lnb-klaerung-fragen" data-id={e.key}
            onClick={() => {
              // 16.10.2026 · BUGS-947 S154-7 — LES PIÈCES JOINTES NE SUIVENT
              // PLUS D'UNE SCHICHT À L'AUTRE. `klaerDateien` n'était vidé
              // qu'après un envoi RÉUSSI : des fichiers choisis sur la
              // Schicht A, puis le panneau refermé, repartaient avec la
              // question de la Schicht B — la photo du MAUVAIS Nachweis
              // comme pièce d'un écart.
              setKlaerZiel(klaerZiel === e.key ? null : e.key); setKlaerTxt(""); setKlaerDateien([]);
            }}>❓ {tt("Einsatzleitung fragen")}</button>{lnPapierAn && (() => { const art = lnArtWirksam({ karte: lnArtKarte, tag: week.tag, bi: e.bi, nachweis: ((week.blocks || [])[e.bi] || {}).nachweis }); return <span style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }} data-anker="ln.schicht.ln-art"><JosanWahl className="inp" aria-label={tt("LN für diese Schicht")} data-anker="ln.schicht.ln-art.wahl" value={art} onChange={async (ev) => { try { const r = await lnArtSetzen({ tag: week.tag, bi: e.bi, art: ev.target.value, akteur, rolle: drole || null }); setLnArtKarte(lnArtKarteAus(r.ln)); toast && toast(ev.target.value === LN_ART.PAPIER ? tt("LN: Papier — die App bereitet für diese Schicht keinen LN mehr vor") : tt("LN: Vorbereitet — die App bereitet den LN vor")); } catch (err) { toast && toast(tt(err.message), "err"); } }}><option value={LN_ART.VORBEREITET}>{tt("LN: Vorbereitet")}</option><option value={LN_ART.PAPIER}>{tt("LN: Papier")}</option></JosanWahl><button type="button" className="btn btn-sm" data-anker="ln.schicht.ln-hochladen" onClick={() => lnUploadStart({ bi: e.bi, d: e.d, key: e.key, title: e.title, zaehlendTage: [e.d], aktiveTage: [e.d], von: e.dd, bis: e.dd, tage: [{ anr: e.anr || "" }] })}>📎 {tt("LN hochladen")}</button></span>; })()}{/* HOTFIX LN-PAPIER 12.11 (AN, lnb/master/chefin) : choisir le LN de CE Schicht ; déposer le papier reçu (photo ou PDF) sur CE Schicht → « liegt vor » */}
        </div>

        {/* Panneau : reprendre l'acceptation — motif obligatoire, comme partout */}
        {zurueckZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↩ {tt("Entscheidung zurücknehmen")}</div>
            <input className="inp" value={zurueckGrund} placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setZurueckGrund(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" disabled={!zurueckGrund.trim() || entschLaeuft === e.key} aria-busy={entschLaeuft === e.key} onClick={async () => {
                try {
                  await lauf(e, () => mgmt.akzeptanzZurueck(e, zurueckGrund, drole || null,
                    (data.stammdaten && data.stammdaten.schreibrechte) || null));
                  setZurueckZiel(null); setZurueckGrund("");
                } catch (err) { toast && toast(err.message, "err"); }
              }}>{tt(entschLaeuft === e.key ? "Wird gesendet …" : "Zurücknehmen")}</button>
              <button className="linkbtn" onClick={() => setZurueckZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : découpler (S77) — motif obligatoire, comme partout */}
        {entkZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">⛓ {tt("Baustelle entfallen — entkoppeln")}</div>
            <div className="fns">{tt("Der Nachweis bleibt gültig und behält seinen Prüfer. Der Haken fällt, damit der Plan keinen Tag mehr abdeckt, den es nicht gibt.")}</div>
            <input className="inp" value={entkGrund} placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setEntkGrund(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" disabled={!entkGrund.trim()} onClick={async () => {
                try {
                  await mgmt.entkoppeln(e, entkGrund, drole || null,
                    (data.stammdaten && data.stammdaten.schreibrechte) || null);
                  setEntkZiel(null); setEntkGrund("");
                } catch (err) { toast && toast(err.message, "err"); }
              }}>{tt("Entkoppeln")}</button>
              <button className="linkbtn" onClick={() => setEntkZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : Ablehnen (motif standardisé + note) */}
        {ablehnZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">✕ {tt("Ablehnungsgrund wählen")}</div>
            <JosanWahl className="inp" value={grundId} onChange={(ev) => setGrundId(ev.target.value)}>
              {ABLEHNUNG_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
            </JosanWahl>
            <textarea className="inp" rows={2} placeholder={tt("Notiz an den Sakra (was genau korrigieren?)")}
              value={note} onChange={(ev) => setNote(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini red" disabled={entschLaeuft === e.key} aria-busy={entschLaeuft === e.key} onClick={() => ablehnenSenden(e)}>{tt(entschLaeuft === e.key ? "Wird gesendet …" : "Ablehnen & benachrichtigen")}</button>
              <button className="linkbtn" onClick={() => setAblehnZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : Neu zuordnen */}
        {zuordZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↔ {tt("An welche Baustelle gehört dieser LN?")}</div>
            {ziele.length
              ? <JosanWahl className="inp" value={zielKey} onChange={(ev) => setZielKey(ev.target.value)}>
                  {ziele.map((z) => <option key={z.key} value={z.key}>
                    {`${tt(DAYS_S[z.d])} ${z.dd ? dateLabel(z.dd) : ""} · ${z.title}${z.hatLn ? " ✓" : ""}`}
                  </option>)}
                </JosanWahl>
              : <div className="hint">{tt("Keine andere Baustelle in dieser Woche.")}</div>}
            <div className="rowbtns">
              {/* S38 — SOURCE UNIQUE : la phrase du `hint` qui remplace le
                  sélecteur quand il n'y a nulle part où déplacer. */}
              <button className="btn-mini" disabled={!ziele.length}
                title={ziele.length ? "" : tt("Keine andere Baustelle in dieser Woche.")}
                onClick={() => zuordnenSenden(e)}>{tt("Verschieben")}</button>
              <button className="linkbtn" onClick={() => setZuordZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Fil de clarification (Bloc 4.3) : question → réponse → décision, sur LA Schicht */}
        {(() => {
          const faeden = klaerungenFuer(alleKlaerungen, { weekTag: week.tag, bi: e.bi, tag: e.d });
          if (!faeden.length && klaerZiel !== e.key) return null;
          return (<div className="ln-panel">
            {faeden.map((k) => (
              <div key={k.id} className="fns" style={{ marginBottom: 6 }}>
                <div><b>❓ {k.von}:</b> {k.frage}</div>
                {k.antwort && <div><b>💬 {k.antwortVon}:</b> {k.antwort}</div>}
                {k.entscheidung && <div><b>✓ {k.entschiedenVon}:</b> {k.entscheidung}</div>}
                {/* 04.09.2026 — LE BOUTON QUI NE COÛTAIT AUCUNE PORTE (audit
                    ENTSCHEIDUNGEN §2) : `klaerungRepository.abschliessen` n'a
                    JAMAIS eu de garde de statut — elle réécrit la décision et
                    trace `vorher: "abgeschlossen"`. Seul l'écran enfermait le
                    fil : il n'offrait le bloc que sur « beantwortet ». Une
                    décision finale posée trop vite restait la vérité du dossier.
                    Le rôle habilité peut désormais la corriger, ici même. */}
                {(k.status === "beantwortet"
                  || (k.status === "abgeschlossen" && darfEntscheidungZurueck && korrKlaer === k.id)) &&
                  <div className="rowbtns no-print" style={{ marginTop: 4 }} data-anker="lnb-klaerung-reponse-cloture" data-id={k.id}>
                    <input className="inp w-text" placeholder={tt("Finale Entscheidung …")}
                      value={entschVon(k.id)} onChange={(ev) => setzeEntsch(k.id, ev.target.value)} />
                    <button className="btn-mini" disabled={!entschVon(k.id).trim()}
                      title={entschVon(k.id).trim() ? "" : tt("Finale Entscheidung …")}
                      onClick={async () => {
                      // n°159 — un fil se signe d'un NOM, pas d'une qualité. Le
                      // libellé de rôle passait dans `entschiedenVon` et dans
                      // la trace, et `tt()` l'aurait de plus traduit : sur un
                      // poste turc la décision aurait porté un mot turc. C'est
                      // la personne de la session (`akteur`) qui décide.
                      const txt = entschVon(k.id).trim();
                      if (!txt) return;
                      try { await klaerungRepository.abschliessen(k.id, txt, akteur); loescheEntsch(k.id); setKorrKlaer(null); toast(tt("Klärung abgeschlossen ✓")); }
                      catch (err) { toast(err.message, "err"); }
                    }}>{tt("Abschließen")}</button>
                    {korrKlaer === k.id &&
                      <button className="linkbtn" onClick={() => setKorrKlaer(null)}>{tt("Abbrechen")}</button>}
                  </div>}
                {k.status === "abgeschlossen" && darfEntscheidungZurueck && korrKlaer !== k.id &&
                  <button className="linkbtn no-print" onClick={() => { setKorrKlaer(k.id); setzeEntsch(k.id, k.entscheidung || ""); }}>
                    ↩ {tt("Korrigieren")}</button>}
                {k.status === "offen" && <span className="wchip amber">{tt("wartet auf die Einsatzleitung")}</span>}<KlaerungFristChip k={k} />{/* L3 v2 (C11) : ln:klaerung_frist_1130 */}
              </div>))}
            {klaerZiel === e.key &&
              <div className="rowbtns no-print">
                <textarea className="inp" rows={2} style={{ flex: 1 }}
                  placeholder={tt("Frage an die Einsatzleitung — z. B. „Laut LN 5 Mann, geplant 4 — wer war der Fünfte?“")}
                  value={klaerTxt} onChange={(ev) => setKlaerTxt(ev.target.value)} />
                <button className="btn-mini" onClick={() => setKlaerDcOffen(true)}>
                  📎 {tt("Datei anhängen")}{klaerDateien.length ? ` (${klaerDateien.length})` : ""}</button>
                <button className="btn-mini" onClick={async () => {
                  try {
                    await klaerungRepository.fragen({ ref: { weekTag: week.tag, bi: e.bi, tag: e.d },
                      baustelle: e.title, frage: klaerTxt, dateien: klaerDateien }, akteur);
                    setKlaerZiel(null); setKlaerDateien([]);
                    toast(tt("Frage gestellt — die Einsatzleitung ist benachrichtigt."));
                  } catch (err) { toast(err.message, "err"); }
                }}>{tt("Fragen")}</button>
                {/* BUGS-947 S154-7 : Abbrechen vide aussi la liste des pièces. */}
                <button className="linkbtn" onClick={() => { setKlaerZiel(null); setKlaerDateien([]); }}>{tt("Abbrechen")}</button>
              </div>}
          </div>);
        })()}

        {/* Panneau : Sakra anschreiben */}
        {schreibZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">📨 {tt("Nachricht")} {empfLabel}</div>
            <textarea className="inp" rows={2} placeholder={tt("Standard: „LN fehlt — bitte hochladen.“ · oder eigenen Text")}
              value={schreibTxt} onChange={(ev) => setSchreibTxt(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" onClick={() => schreibenSenden(e)}>{tt("Senden")}</button>
              <button className="linkbtn" onClick={() => setSchreibZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
      </div>);
  };

  // -------------------- Carte d'une Baustellenbox (Leistungszeitraum) --------------------
  const BoxCard = (box) => {
    const meta = LN_STATUS_META[box.lnStatus] || LN_STATUS_META.angefordert;
    const chip = CHIP[box.lnStatus] || "amber";
    const einTag = box.vonD === box.bisD;
    const zr = einTag
      ? (box.von ? dateLabel(box.von) : "")
      : `${box.von ? dateLabel(box.von) : ""} – ${box.bis ? dateLabel(box.bis) : ""}`;
    const tageOpts = box.zaehlendTage || [];
    const dLabel = (d) => {
      const t = (box.tage || []).find((x) => x.d === d);
      return `${tt(DAYS_S[d])} ${t && t.dd ? dateLabel(t.dd) : ""}`;
    };
    // n°196 : la BOX ne consultait JAMAIS `sakraZiele`. Elle lisait le champ brut
    // `box.sakra` — un seul Sakra designe — pendant que l ACTION
    // (`mgmt.sakraAnschreiben`) appelait bien `sakraZiele` et ecrivait a toute
    // l equipe. La carte annoncait donc une cible que l acte ne visait pas, et
    // ne nommait jamais personne. La carte-soeur `EintragCard` (l. 295) fait
    // deja ce calcul : on l aligne sur elle, pas sur une regle inventee.
    const bz = sakraZiele(box);
    const bEmpf = bz.anTeam
      ? `${tt("an ganze Team (kein Sakra)")}: ${bz.ziele.join(", ") || "—"}`
      : `${tt("an Sakra")}: ${bz.ziele.join(", ")}`;
    // n°197 : une box dont les postes sont TOUS `(offen)` n a aucun
    // destinataire. Le bouton ecrivait alors a zero personne et ne rendait
    // qu un « Kein Mitarbeiter gefunden » APRES le clic. On le dit AVANT, et
    // on n offre plus un acte qui ne peut pas aboutir — « LN selbst
    // hochladen » reste, c est la voie (c) du Wortlaut §14.
    const bNiemand = !bz.ziele.length;
    return (
      <div key={box.key} data-such-key={"box:" + box.key} className="ln-card">
        <div className="ln-card-h">
          <span className="ln-card-tag">🗓 {zr}{!einTag ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</span>
          <b className="ln-card-t">🛠 {box.title}</b>
          <span className={"wchip " + chip}>{meta.ic} {tt(meta.label)}</span>
          <QuelleChip quelle={box.quelle} />
          <span className="grow" />
          {box.needsLn && <span className="wchip red">{tt("ohne LN")}</span>}
          {box.needsRe && <span className="wchip amber">{tt("ohne RE")}</span>}
          {box.bestaetigt && box.zuordnungTyp === "manuell" && <span className="wchip blue">{tt("manuell")}</span>}
        </div>
        <div className="ln-card-g">
          {box.uhrzeit}{box.kunde ? ` · ${box.kunde}` : ""}{box.anr ? ` · ${box.anr}` : ""}
        </div>

        <div className="ln-card-z">
          {box.sakra
            ? <span className="ln-sakra">⭐ {box.sakra}<ContactActions name={box.sakra} tel={box.sakraTel} mail={box.sakraMail} /></span>
            : <span className="fns">{tt("Kein Sakra — ganzes Team")}: {bz.ziele.join(", ") || "—"}</span>}
        </div>
        {box.ap && (box.ap.name || box.ap.tel || box.ap.mail) &&
          <div className="ln-card-z ln-ap">
            👤 {tt("Ansprechpartner")}: <b>{box.ap.name || "—"}</b>
            <ContactActions name={box.ap.name} tel={box.ap.tel} mail={box.ap.mail} />
            {box.needsLn && <span className="fns"> · {tt("Kontakt bei fehlendem LN")}</span>}
          </div>}

        {/* Statut par jour du Zeitraum */}
        <div className="ln-card-z" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {tageOpts.map((d) => {
            const t = (box.tage || []).find((x) => x.d === d) || {};
            return <span key={d} className={"wchip " + ((t.planX || (lnVorbereitetNurAufWunsch() && t.lnStatus === "akzeptiert")) ? "green" : "amber")}>
              {tt(DAYS_S[d])} {(t.planX || (lnVorbereitetNurAufWunsch() && t.lnStatus === "akzeptiert")) ? "✓" : tt("LN?")}</span>;
          })}
        </div>

        {/* Vorschlag de Leistungszeitraum + actions (Wortlaut §74/§86).
            n°61 (04.08) : « les vorschlag ne se font que sur les LN deja
            upload..comment est ce qe le systeme peut faire un vorschlag alors
            que le ln n existe pas? » — SANS upload, AUCUN Vorschlag : la box
            attend le LN du Sakra (avec son Zeitraum). */}
        {/* 516 : le Leistungsnachweis DÉRIVÉ du plan (507) existe pour ce
            Kasten : la carte le dit, l'ouvre, et les trois gestes de l'ancien
            modèle (Sakra anschreiben, LN anfordern, LN selbst hochladen) ne
            restent que là où aucun document n'existe (`box.needsLn`). */}
        {box.dokument &&
          <div className="ln-panel" style={{ borderColor: C.prim }} data-anker="ln.kasten.abgeleitet">
            <div className="ln-panel-t">✍ {tt("Leistungsnachweis abgeleitet")} · {tt("Version")} {box.dokument.version} · {tt((LN_STATUS_META[box.lnStatus] || {}).label || "")}</div>
            {box.dokument.offen > 0 &&
              <div className="fns">{tt("Noch zu ergänzen")}: {box.dokument.offen}</div>}
            <div className="rowbtns no-print">
              <button className="btn-mini" data-anker="ln.kasten.abgeleitet-oeffnen"
                onClick={() => { const r = phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: box.dokument.id }); if (r && r.refus && toast) toast(tt(r.refus.text)); }}>
                📄 {tt("Dokument öffnen")}</button>
            </div>
          </div>}
        {box.needsLn && !boxHatUpload(box) &&
          <div className="ln-panel">
            <div className="ln-panel-t">⏳ {tt("Wartet auf den Leistungsnachweis des Sakra")}</div>
            <div className="fns" data-anker="lnb-box-warte-text">{(box.tage || []).some((t) => lnRecAkzeptiert((lnState || {})[t.key])) ? `${tt("Für einen Teil der Tage liegt schon ein geprüfter LN vor")} (${(box.tage || []).filter((t) => lnRecAkzeptiert((lnState || {})[t.key])).length} ${tt("Tage")}) — ${tt("ein neuer Upload ersetzt ihn erst nach Rückfrage.")}` : tt("Kein LN hochgeladen — es gibt nichts zuzuordnen. Der Sakra lädt den Nachweis hoch und setzt dabei den Zeitraum; nach der Prüfung wird der LN über seinen GANZEN Zeitraum zugeordnet.")}</div>{/* REV-LN 1111 · P092-3 ③ : la box ne dit plus « Kein LN hochgeladen » quand un jour porte déjà un LN geprüft */}
            {bNiemand &&
              <div className="fns" style={{ color: lesbar(C.red), fontWeight: 700 }}>
                ⚠ {tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.")}</div>}
            <div className="rowbtns no-print">
              {zeigLn && <button className="btn-mini" disabled={bNiemand}
                title={bNiemand ? tt("Niemand ist für diese Baustelle eingeplant — es kann niemand angeschrieben werden.") : bEmpf}
                onClick={() => mgmt.sakraAnschreiben(box, undefined, drole || null,
                  (data && data.stammdaten && data.stammdaten.schreibrechte) || null).catch((err) => toast && toast(err.message, "err"))}>
                {bz.anTeam ? `📨 ${tt("Team anschreiben")}` : `⭐ ${tt("Sakra anschreiben")}`}</button>}
              {/* La réclamation formelle vivait dans la SEULE branche « un LN a
                  déjà été déposé » — elle manquait donc exactement là où elle
                  sert : le Sakra n'a rien rendu. La fiche ne lui connaît aucune
                  précondition d'upload (« un chantier attend encore son LN et
                  le Sakra-Kanal ne suffit pas »). Un simple message se perd
                  dans un fil ; l'Anfrage, elle, se relance, se voit dans les
                  Anträge du Mitarbeiter, et se referme seule au dépôt. */}
              <button className="btn-mini" data-anker="lnb-ln-anfordern" data-id={box.key} onClick={() => mgmt.lnAnfordern(box)}>
                📨 {offeneAnfrage(box) ? tt("Erneut erinnern") : tt("LN anfordern")}</button>
              {zeigDateien && <button className="linkbtn" data-anker="lnb-ln-hochladen" data-id={box.key} onClick={() => lnUploadStart(box)}>🗂 {tt("LN selbst hochladen")}</button>}
            </div>
          </div>}
        {box.needsLn && boxHatUpload(box) &&
          <div className="ln-panel" style={{ borderColor: C.prim }}>
            <div className="ln-panel-t">🗓 {tt("Vorschlag Leistungszeitraum")}: <b>{zr}</b>{!einTag ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</div>
            <div className="fns">{tt("Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren, Zeitraum manuell anpassen — oder einen Leistungszeitraum auf ALLE Baustellen der Periode anwenden.")}</div><LnEinreichungen box={box} lnState={lnState} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} />
            {boxZuGrund(box) && <div className="fns" data-anker="lnb-box-monat-zu" data-id={box.key} style={{ color: lesbar(C.amber) }}>🔒 {tt(boxZuGrund(box))}</div>}
            <div className="rowbtns no-print">
              {/* BUGS-947 S155-1 : le hook toaste déjà son propre refus, mais
                  la porte peut jeter avant lui — sans ce `.catch`, le rejet
                  partait en `unhandledrejection`. */}
              {zeigLn && <button className="btn-mini green" data-anker="lnb-box-akzeptieren" data-id={box.key} title={((e) => (e ? `${tt("Akzeptiert diesen LN")}: ${e.fname || tt(quelleMeta(e.quelle).label)}` : tt("Vorschlag akzeptieren")))(lnEinreichungen(box, lnState)[0])}
                disabled={boxLaeuft === box.key} aria-busy={boxLaeuft === box.key} onClick={() => { setBoxLaeuft(box.key); Promise.resolve(mgmt.boxAkzeptieren(box))
                  .catch((err) => toast && toast(err.message, "err")).finally(() => setBoxLaeuft(null)); }}>{boxLaeuft === box.key ? `⏳ ${tt("Wird bestätigt …")}` : `✓ ${tt("Vorschlag akzeptieren")}`}</button>}
              {zeigDateien && <button className="btn-mini" data-anker="lnb-box-manuell" data-id={box.key} onClick={() => zeitraumManuellStart(box)}>🗓 {tt("Manuell zuordnen")}</button>}
              {zeigLn && <button className="btn-mini" data-anker="lnb-zeitraum-multi" data-id={box.key} onClick={() => alleStart(box)}>🗓 {tt("Zeitraum auf alle Baustellen")}</button>}
              {zeigLn && <button className="btn-mini" onClick={() => anrStart(box)}>🔑 {tt("Nach A-Nummer")}</button>}
              {zeigDateien && <button className="linkbtn" onClick={() => lnUploadStart(box)}>🗂 {tt("LN selbst hochladen")}</button>}
              {/* Wortlaut 24.07 (14) : depuis la BOX, trois voies —
                  réclamer · piocher dans le Datencenter · déposer soi-même. */}
              <button className="btn-mini" onClick={() => mgmt.lnAnfordern(box)}>
                📨 {offeneAnfrage(box) ? tt("Erneut erinnern") : tt("LN anfordern")}</button>
              <button className="btn-mini" onClick={() => setDcBox(box)}>
                🗄 {tt("Aus Datencenter zuordnen")}</button>
            </div>
          </div>}

        {/* Panneau : LN nach A-Nummer anwenden (§139) */}
        {anrZiel === box.key &&
          (() => {
            const liste = anrDerBoxen(boxen);
            const covered = anrVal ? boxenNachAnr(boxen, anrVal, anrImZeitraum ? anrVon : null, anrImZeitraum ? anrBis : null) : [];
            return (
              <div className="ln-panel" data-panel-id={box.key} style={{ borderColor: C.prim }}>
                <div className="ln-panel-t">🔑 {tt("LN nach A-Nummer zuordnen")}</div>
                <div className="fns">{tt("Die A-Nummer ist der universelle Schlüssel der Baustelle — alle Baustellenboxen mit dieser Auftragsnummer erhalten den LN.")}</div>
                {liste.length
                  ? <JosanWahl className="inp" value={anrVal} onChange={(ev) => setAnrVal(ev.target.value)}>
                      <option value="">{tt("— A-Nummer wählen —")}</option>
                      {liste.map((a) => <option key={a.anr} value={a.anr}>{`🔑 ${a.anr} · ${a.anzahl} ${tt("Baustellen")}`}</option>)}
                    </JosanWahl>
                  : <div className="hint">{tt("Keine A-Nummer in dieser Woche.")}</div>}
                <label className="fns" style={{ display: "block", margin: "6px 0" }}>
                  <input type="checkbox" checked={anrImZeitraum} onChange={(ev) => setAnrImZeitraum(ev.target.checked)} />
                  {" "}{tt("Nur im Einsatzzeitraum")}
                </label>
                {anrImZeitraum &&
                  <div className="rowbtns">
                    <label className="fns">{tt("Von")} <JosanWahl className="inp" value={anrVon ?? box.vonD} onChange={(ev) => setAnrVon(+ev.target.value)}>
                      {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                    </JosanWahl></label>
                    <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={anrBis ?? box.bisD} onChange={(ev) => setAnrBis(+ev.target.value)}>
                      {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                    </JosanWahl></label>
                  </div>}
                <div className="fns" style={{ margin: "4px 0" }}>{tt("Betroffene Baustellen")} ({covered.length}):</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {covered.length
                    ? covered.map((c) => <span key={c.key} className={"wchip " + (c.vollGedeckt ? "green" : "amber")}>
                        🛠 {c.title} · {c.gedeckteTage.length} {tt("Tage")}{!c.vollGedeckt ? " ⚠" : ""}</span>)
                    : <span className="fns">{tt("Keine Baustelle mit dieser A-Nummer")}</span>}
                </div>
                <div className="rowbtns no-print" style={{ marginTop: 6 }}>
                  {/* S38 — deux refus distincts : pas de A-Nummer choisie
                      (phrase de la garde du clic, l.354) ou une A-Nummer qui
                      ne couvre aucune Baustelle (phrase déjà visible). */}
                  <button className="btn-mini green" disabled={!anrVal || !covered.length}
                    title={!anrVal ? tt("Bitte eine A-Nummer wählen")
                      : (!covered.length ? tt("Keine Baustelle mit dieser A-Nummer") : "")}
                    onClick={anrSenden}>
                    ✓ {tt("Auf alle mit A-Nummer anwenden")} ({covered.length})</button>
                  <button className="linkbtn" onClick={() => setAnrZiel(null)}>{tt("Abbrechen")}</button>
                </div>
              </div>);
          })()}

        {/* Panneau : Leistungszeitraum auf alle Baustellen anwenden (§86) */}
        {alleZiel === box.key &&
          (() => {
            const von = aVon ?? box.vonD, bis = aBis ?? box.bisD;
            const covered = boxenImZeitraum(boxen, von, bis);
            return (
              <div className="ln-panel" data-panel-id={box.key} style={{ borderColor: C.prim }}>
                <div className="ln-panel-t">🗓 {tt("Leistungszeitraum einstellen → auf alle Baustellen der Periode")}</div>
                <div className="rowbtns">
                  <label className="fns">{tt("Von")} <JosanWahl className="inp" value={von} onChange={(ev) => setAVon(+ev.target.value)}>
                    {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                  </JosanWahl></label>
                  <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={bis} onChange={(ev) => setABis(+ev.target.value)}>
                    {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
                  </JosanWahl></label>
                </div>
                <div className="fns" style={{ margin: "4px 0" }}>
                  {tt("Betroffene Baustellen")} ({covered.length}):
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {covered.length
                    ? covered.map((c) => <span key={c.key} className={"wchip " + (c.vollGedeckt ? "green" : "amber")}>
                        🛠 {c.title} · {c.gedeckteTage.length} {tt("Tage")}{!c.vollGedeckt ? " ⚠" : ""}</span>)
                    : <span className="fns">{tt("Keine Baustelle in diesem Zeitraum")}</span>}
                </div>
                <div className="rowbtns no-print" style={{ marginTop: 6 }}>
                  {/* S38 — SOURCE UNIQUE : la phrase affichée à la place des
                      pastilles quand la période ne couvre aucune Baustelle. */}
                  <button className="btn-mini green" disabled={!covered.length}
                    title={covered.length ? "" : tt("Keine Baustelle in diesem Zeitraum")}
                    onClick={alleSenden}>
                    ✓ {tt("Auf alle anwenden")} ({covered.length})</button>
                  <button className="linkbtn" onClick={() => setAlleZiel(null)}>{tt("Abbrechen")}</button>
                </div>
              </div>);
          })()}

        {/* Panneau : Manuell zuordnen (édition période) */}
        {zeitraumZiel === box.key &&
          <div className="ln-panel" data-panel-id={box.key}>
            <div className="ln-panel-t">🗓 {tt("Leistungszeitraum anpassen")} — {box.title}</div>
            <div className="rowbtns">
              <label className="fns">{tt("Von")} <JosanWahl className="inp" value={mVon ?? box.vonD} onChange={(ev) => setMVon(+ev.target.value)}>
                {tageOpts.map((d) => <option key={d} value={d}>{dLabel(d)}</option>)}
              </JosanWahl></label>
              <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={mBis ?? box.bisD} onChange={(ev) => setMBis(+ev.target.value)}>
                {tageOpts.map((d) => <option key={d} value={d}>{dLabel(d)}</option>)}
              </JosanWahl></label>
            </div>
            <div className="rowbtns">
              <button className="btn-mini" onClick={() => zeitraumManuellSenden(box)}>{tt("Zuordnen")}</button>
              <button className="linkbtn" onClick={() => setZeitraumZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Box déjà zugeordnet : Prüfung « geprüft? » + réassignation (§86) */}
        {!box.needsLn && box.zaehlt &&
          <div className="ln-card-actions no-print">
            <span className="wchip amber">{tt("geprüft?")}</span>
            <span className="fns">{tt("Ist dieser LN der richtigen Baustelle zugeordnet?")}</span>
            {zeigLn && <button className="linkbtn" onClick={() => boxZuordnenStart(box)}>↔ {tt("Anderer Baustelle zuordnen")}</button>}
            {/* ============================================================
                04.09.2026 — LA SORTIE QUI N'EXIGE PLUS UNE AUTRE BAUSTELLE.
                Un Leistungszeitraum confirmé couvre TOUS les jours de la box
                d'un coup. La seule reprise offerte était la réassignation :
                pour défaire une attribution qui n'aurait dû exister nulle
                part, il fallait en désigner une autre. Ce bouton dit ce qui
                est vrai — « ce LN ne couvre pas cette période » — et rend les
                jours à « ohne LN ». Motif obligatoire, rôle habilité, mois
                clos refusé (la porte le dit, l'écran l'affiche).
                ============================================================ */}
            {box.bestaetigt && darfEntscheidungZurueck && zrZurueckZiel !== box.key &&
              <button className="linkbtn" data-anker="lnb-box-zuordnung-aufheben" data-id={box.key} onClick={() => { setZrZurueckZiel(box.key); setZrZurueckGrund(""); }}>
                ↩ {tt("Zeitraum-Zuordnung aufheben")}</button>}
          </div>}

        {zrZurueckZiel === box.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↩ {tt("Zeitraum-Zuordnung aufheben")}</div>
            <div className="fns">{tt("Die Tage dieses Zeitraums gelten wieder als „ohne LN“. Der Nachweis selbst bleibt erhalten.")}</div>
            <input className="inp" value={zrZurueckGrund} placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setZrZurueckGrund(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" disabled={!zrZurueckGrund.trim()} onClick={async () => {
                try {
                  await mgmt.boxZuordnungAufheben(box, zrZurueckGrund, drole || null,
                    (data.stammdaten && data.stammdaten.schreibrechte) || null);
                  setZrZurueckZiel(null); setZrZurueckGrund("");
                } catch (err) { toast && toast(err.message, "err"); }
              }}>{tt("Zurücknehmen")}</button>
              <button className="linkbtn" onClick={() => setZrZurueckZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : réassigner la box à une autre Baustellenbox */}
        {boxZuordZiel === box.key &&
          (() => {
            const ziele = (boxen || []).filter((b) => b.zaehlt && b.key !== box.key);
            return (
              <div className="ln-panel">
                <div className="ln-panel-t">↔ {tt("An welche Baustelle gehört dieser LN?")}</div>
                {ziele.length
                  ? <JosanWahl className="inp" value={boxZielKey} onChange={(ev) => setBoxZielKey(ev.target.value)}>
                      {ziele.map((z) => <option key={z.key} value={z.key}>
                        {`${z.title} · ${z.von ? dateLabel(z.von) : ""}${z.bisD !== z.vonD ? "–" + (z.bis ? dateLabel(z.bis) : "") : ""}${!z.needsLn ? " ✓" : ""}`}
                      </option>)}
                    </JosanWahl>
                  : <div className="hint">{tt("Keine andere Baustelle in dieser Woche.")}</div>}
                <div className="rowbtns">
                  {/* S38 — même refus, même phrase que le panneau jumeau. */}
                  <button className="btn-mini" disabled={!ziele.length}
                    title={ziele.length ? "" : tt("Keine andere Baustelle in dieser Woche.")}
                    onClick={() => boxZuordnenSenden(box)}>{tt("Verschieben")}</button>
                  <button className="linkbtn" onClick={() => setBoxZuordZiel(null)}>{tt("Abbrechen")}</button>
                </div>
              </div>);
          })()}
      </div>);
  };

  return (
    <div className="ln-mgmt rf-ln" data-anker="ln" data-ln-css={lnOrdreCssAn() ? "an" : undefined}> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />
      {ansicht.datei &&
        <LnDateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} toast={props.toast} setLnState={setLnState} />}
      {/* Input caché — upload direct d'un LN par le LN-Manager (source c, §92) */}
      <input ref={fileInput} type="file" accept={lnVorbereitetNurAufWunsch() ? "image/*,.heic,.heif," + PDF_ACCEPT : PDF_ACCEPT} style={{ display: "none" }} onChange={onFilePicked} />{p3Dialog && <LnPapierZeitraumDialog dialog={p3Dialog} onClose={() => setP3Dialog(null)} onWaehlen={(z) => { uploadBox.current = { ...p3Dialog.box, p3: z }; setP3Dialog(null); fileInput.current && fileInput.current.click(); }} />}{/* HOTFIX LN-PAPIER 12.11 (AN) : la photo reçue par WhatsApp (galerie ou fichiers du téléphone), convertie en PDF à la source */}

      {/* n°110 : LE GROS WARNUNG — tant que le LN n'est pas bearbeitet,
          il crie ici, chez le Mitarbeiter (Sakra/BÜP) et chez le
          Tankbeleg-Manager. */}
      {!mgmt.zaehlerLaedt && bilanz.ohneLn > 0 && !kopfAn &&   /* LN-ORDRE W1 : sous AN, la tête le dit déjà (LnKopf) */
        <div className="warn-gross" role="alert">
          <LinienIcon name="alert" size={16} className="warn-ic" /> {bilanz.ohneLn} {tt("Schicht(en) OHNE Leistungsnachweis — solange nicht bearbeitet, warnt es auch beim Mitarbeiter (Sakra/BÜP).")}
          {seg !== "zeitraum" && <button className="linkbtn" style={{ marginLeft: 8 }} onClick={() => setSeg("zeitraum")}>→ {tt("Ohne LN (Zeitraum)")}</button>}
        </div>}

      {/* n°110(b) — TOUTES les semaines, pas seulement celle qu'on regarde. */}
      {fehltAndereWochen.length > 0 &&
        <div className="warn-gross" role="alert">
          <LinienIcon name="alert" size={16} className="warn-ic" /> {fehltAndereWochen.length} {tt("Schicht(en) ohne LN in ANDEREN Wochen — sie warnen weiter beim Mitarbeiter, auch wenn diese Woche vollständig ist.")}
          <div className="hint" style={{ marginTop: 4 }}>
            {[...new Set(fehltAndereWochen.map((x) => x.weekTag))].slice(0, 6).join(" · ")}
          </div>
        </div>}<LnPlanLuecken data={data} />

      {/* §8.1 — PAR QUOI COMMENCER : la priorité (argent bloqué, ancienneté,
          refus), les différences des LN reçus, et ce qui a été fait sans
          être couvert. Ne s'affiche que s'il y a quelque chose à dire. */}
      {/* BUGS-947 S154-4 : le Mehrerlöspotenzial lit TOUTES les semaines
          connues, pas la seule semaine affichée. */}
      <LnPruefPanel liste={mgmt.liste || []} alleWochen={mgmt.alleWochenListe || mgmt.liste || []} />

      {/* 09.10.2026 · Wortlaut 526 ① — « le LN-Manager ne reçoit pas le LN
          signé … il y a pas d'écran correspondant ». La cloche du retour mène
          à CETTE vue : ce qu'elle annonce est ici, en tête, avec la feuille
          signée à voir et à télécharger. Le bloc se tait quand rien n'attend,
          et dit le motif quand la lecture est refusée. */}
      {(lnDossiers.fehler || (zurueck && zurueck.length > 0)) &&
        <Sec n="↩" t="Zurückgemeldete Leistungsnachweise" anker="ln.zurueckgemeldet"
          sub="Vom Empfänger unterschrieben und zurückgegeben. Öffnen, prüfen und annehmen oder eine Korrektur anfordern.">
          {lnDossiers.fehler
            ? <div className="k2-empty" data-anker="ln.zurueckgemeldet.refus"><span>{lnDossiers.fehler}</span></div>
            : <LnNachweisListe dossiers={zurueck} anker="ln.zurueckgemeldet" />}
        </Sec>}
 {/* K1-AUSGABE-RUECKGABE : was Mitarbeiter eingereicht haben, oben, je Baustelle und KW. */} <MaAnfragen nav={arNav} anfragen={ar.maAnfragen} titel="Neue LN von Mitarbeitern" einheit={["Nachweis", "Nachweise"]} leer="Kein neuer Leistungsnachweis von Mitarbeitern offen." />
      {/* KPI-Bandeau */}
      {!kopfAn && <div className="kpis">   {/* LN-ORDRE W1 : sous AN, les quatre tuiles quittent l'écran — LnKopf dit les mêmes chiffres */}
        <Kpi l="Ohne LN" v={mgmt.zaehlerLaedt ? "…" : bilanz.ohneLn} c={bilanz.ohneLn ? C.red : C.green} titel="Liste ohne LN/RE öffnen" onOpen={() => setSeg("offen")} />
        <Kpi l="Ohne RE" v={mgmt.zaehlerLaedt ? "…" : bilanz.ohneRe} c={bilanz.ohneRe ? C.amber : C.green} titel="Liste ohne LN/RE öffnen" onOpen={() => setSeg("offen")} />
        <Kpi l="Zu prüfen" v={mgmt.zaehlerLaedt ? "…" : bilanz.zuPruefen} c={bilanz.zuPruefen ? C.blue : C.slate} titel="Liste ohne LN/RE öffnen" onOpen={() => setSeg("offen")} />
        <Kpi l="Tage komplett (LN & RE)" v={mgmt.zaehlerLaedt ? "…" : `${bilanz.komplett}/${bilanz.gesamt}`} c={C.prim} />{/* AUD-D08-410 (04.11.2026) : un mot = un ensemble (LnKopf.jsx) */}
      </div>}

      <SucheKopf modulId="ln" quellen={suchQuellen} views={["ln"]} view="ln" beimZiel={(z) => { if (z && z.extra && z.extra.seg) setSeg(z.extra.seg); }} label={tt("Leistungsnachweise durchsuchen")} platzhalter={tt("Baustelle, A-Nummer, Kunde, Sakra oder Mitarbeiter suchen")} kurz={tt("LN durchsuchen")} />{/* 03.11.2026 · die fünf Bereiche (lnBereiche.js) : das Reiterband zeigt die Reiter des gewählten Bereichs, kein Reiter fällt weg. */} {lnBandAn ? null : <LnBereiche aktiv={ordreAn ? gruppeVon(seg) : bereichVon(seg)} gruppen={ordreAn ? LN_ORDRE_GRUPPEN : undefined} erster={ordreAn ? ersterOrdreReiter : undefined} onWahl={setSeg} reiterLabel={LN_REITER_LABEL} da={(s) => (s !== "dossier" || !!dossier) && (s !== "klassisch" || !!klassisch)} zahlen={(ordreAn ? ordreZahlen : bereichZahlen)({ zuPruefen: arZp.hier, ohneLn: boxBilanz.ohneLn || 0, rechnungen: (rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0), tankbelege: tankbelege.filter((b) => !b.zugeordnet).length })} />} <div className="plan-toolbar no-print" data-ln-gruppe={ordreAn ? undefined : bereichVon(seg)} data-ln-ordre={ordreAn ? gruppeVon(seg) : undefined}>
        <div className="seg2 wrap ln-reiter" ref={reiterRef}> <button className={seg === "ar" ? "on" : ""} data-gruppe="eingang" data-ordre="zutun" data-anker="ln-volet-ausgabe-rueckgabe" onClick={() => setSeg("ar")}>⇄ {tt("Ausgabe · Rückgabe")} {arZp.hier > 0 && <span className="seg-badge" title={tt("Rückgaben zu prüfen")} aria-label={tt("Rückgaben zu prüfen")}>{arZp.hier}</span>}{arZp.andere > 0 && <span className="fns" data-anker="ln-ar-andere-wochen"> +{arZp.andere} {tt("in anderen Wochen")}</span>}</button>
          <button className={seg === "zeitraum" ? "on" : ""} data-gruppe="zuordnung" data-ordre="baustellen" onClick={() => setSeg("zeitraum")}>{tt("Ohne LN (Zeitraum)")}
            {boxBilanz.ohneLn > 0 && <span className="seg-badge" title={`${boxBilanz.ohneLn} ${tt("Baustellen ohne LN in dieser Woche")}`} aria-label={`${boxBilanz.ohneLn} ${tt("Baustellen ohne LN in dieser Woche")}`}>{boxBilanz.ohneLn}</span>}</button>
          <button className={seg === "offen" ? "on" : ""} data-gruppe="eingang" data-ordre="zutun" onClick={() => setSeg("offen")}>{tt("Nach Tag")}</button>
          {/* 29.09.2026 · Z4, clause 232 — L'ANCRE, PARCE QUE CETTE PORTE EST
              MESURÉE. Les quatre autres entrées de la Zeiterfassung en portent
              une (`df-volet-zeit`, `abw-volet-zeit`, `lm-volet-zeit`,
              `ma-sakra-zeit`) ; celle-ci se visait par son libellé, donc par
              sa langue. Une recette qui vise un mot traduit ne mesure plus
              rien dès qu'on ouvre l'écran en turc. */}
          <button className={seg === "praesenz" ? "on" : ""} data-gruppe="abrechnung" data-ordre="abrechnung" data-anker="ln-volet-praesenz"
            onClick={() => setSeg("praesenz")}>{tt("Präsenz")}</button>
          <button className={seg === "rechnung" ? "on" : ""} data-gruppe="abrechnung" data-ordre="abrechnung" onClick={() => setSeg("rechnung")}>{tt("Rechnungen")}
            {(rgBilanz.vorschlag > 0 || rgBilanz.manuell > 0) &&
              <span className="seg-badge" title={`${(rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0)} ${tt("Rechnungen zu bestätigen")}`} aria-label={`${(rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0)} ${tt("Rechnungen zu bestätigen")}`}>{(rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0)}</span>}</button>
          <button className={seg === "tankbelege" ? "on" : ""} data-gruppe="abrechnung" data-ordre="abrechnung" onClick={() => setSeg("tankbelege")}>{tt("Tankbelege")}
            {tankbelege.filter((b) => !b.zugeordnet).length > 0 &&
              <span className="seg-badge" title={`${tankbelege.filter((b) => !b.zugeordnet).length} ${tt("Tankbelege ohne Zuordnung")}`} aria-label={`${tankbelege.filter((b) => !b.zugeordnet).length} ${tt("Tankbelege ohne Zuordnung")}`}>{tankbelege.filter((b) => !b.zugeordnet).length}</span>}</button>
          {/* UPDATE 5 · 29.09.2026 (clause 219) — l'écran n°6 de la section 5.
              Une entrée NEUVE dans le bandeau de cet écran ; aucune des neuf
              existantes n'est retirée, renommée ni fondue (n°60). */}
          <button className={seg === "lnw" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("lnw")}>{ordreAn ? tt("Vorbereiten (auf Bestellung)") : tt("LNW-Vorbereitung")}</button>
          {/* 30.09.2026 · Wortlaut 266 — LE POSTFACH. Une entrée NEUVE dans le
              bandeau de cet écran ; aucune des existantes n'est retirée,
              renommée ni fondue (n°60). L'ancre vise la PORTE, pas son
              libellé : une recette qui vise un mot traduit ne mesure plus
              rien dès qu'on ouvre l'écran en turc (clause 232). */}
          <button className={seg === "postfach" ? "on" : ""} data-gruppe="eingang" data-ordre="zutun" data-anker="ln-volet-postfach"
            onClick={() => setSeg("postfach")}>{tt("Postfach")}</button>
          <button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")} → {tt("Team")}</button>
          <button className={seg === "qualitaet" ? "on" : ""} data-gruppe="archiv" data-ordre="mehr" onClick={() => setSeg("qualitaet")}>{tt("Sakra-Qualität")}</button>
          <button className={seg === "dateien" ? "on" : ""} data-gruppe="archiv" data-ordre="mehr" onClick={() => setSeg("dateien")}>{tt("Dateien")}</button>
          <button className={seg === "verlauf" ? "on" : ""} data-gruppe="archiv" data-ordre="mehr" onClick={() => setSeg("verlauf")}>{tt("Verlauf")}</button>
          {/* E3 · 30.09.2026 (update 11, clause 219) — L'ÉCRAN n°13 DE LA
              SECTION 5. Une entrée NEUVE ; aucune des onze existantes n'est
              retirée, renommée ni fondue (n°60). Elle porte son ancre, comme
              `ln-volet-praesenz` : une recette qui vise un mot traduit ne
              mesure plus rien dès qu'on ouvre l'écran en turc. */}
          {dossier && <button className={seg === "dossier" ? "on" : ""} data-gruppe="zuordnung" data-ordre="mehr" data-anker="ln-volet-dossier"
            onClick={() => setSeg("dossier")}>{tt("LN-Dossier")}</button>}
          {klassisch && <button className={seg === "klassisch" ? "on" : ""} data-gruppe="zuordnung" data-ordre="mehr" onClick={() => setSeg("klassisch")}>{tt("Klassisch")}</button>}
        </div>
        {(seg === "offen" || seg === "zeitraum") && <button className="btn-dark" onClick={() => mgmt.anmahnen()}>⏰ {tt("Fehlende anmahnen")}</button>}
        {seg === "zeitraum" && <div className="conf-pill">{boxBilanz.komplett}/{boxBilanz.gesamt} {tt("Boxen komplett")}</div>}
        {/* T44 · P74 (verdict M6 g8ar) : AUS ou mauvais profil = ce panneau n est pas monte — rien a l ecran, et la liste des documents n est meme pas lue. */}
        {seg === "zeitraum" && menageSichtbar(drole, (data.stammdaten && data.stammdaten.schreibrechte) || null) && <LnMenagePanel akteur={akteur} toast={toast} />}
        {seg === "offen" && <div className="conf-pill">{bilanz.komplett}/{bilanz.gesamt} {tt("Tage komplett")}</div>}
      </div> {/* ---------- K1-AUSGABE-RUECKGABE : Ausgabe ↔ Rückgabe, je Baustelle, nach KW ---------- */} {seg === "ar" && <Sec premium n="⇄" t={`Leistungsnachweise · Ausgabe · Eingang · Bearbeitung · Zuordnung · ${week.tag}`} anker="ln.ausgabe-rueckgabe" rf="rf-ln-ausgabe-rueckgabe" sub="Vier Menüs: was an die Mitarbeiter ausgegeben ist (vorbereitet in der App oder Papier), was zurückgekommen ist, die Bearbeitung (zu prüfen, angenommen, abgelehnt) und die Zuordnung zum Leistungszeitraum. Jede Zeile öffnet ihre Dateien und klappt alle Werkzeuge der Box auf."> {/* 02.11.2026 · LN-Zentrale (LnZentrale.jsx) : die Werkzeuge sind BoxCard und EintragCard dieses Schirms, unverändert. */} <LnZentrale boxen={boxen} lnState={lnState} nav={arNav} onKw={arOnKw} onOeffnen={(id, name) => ansicht.oeffnen(id, name)} boxKarte={(box) => BoxCard(box)} schichtKarten={(box) => (mgmt.liste || []).filter((e) => e.bi === box.bi && (["eingereicht", "abgelehnt"].includes(e.lnStatus) || (e.lnStatus === "akzeptiert" && lnRecAkzeptiert(e.rec)))).map((e) => EintragCard(e))} /> <details className="ln-done" style={{ marginTop: 12 }}><summary className="fns">{tt("Wochenübersicht Ausgabe ↔ Rückgabe (alle Baustellen, nach KW)")}</summary> <AusgabeRueckgabe nav={arNav} onKw={arOnKw} ausgabe={ar.ausgabe} rueckgabe={ar.rueckgabe} einheit={["Nachweis", "Nachweise"]} worte={lnArWorte(arNav.filter)} status={LN_AR_STAND} /> </details> </Sec>}

      {/* ---------- File par Baustellenbox : LN sur Leistungszeitraum (P4-Korr) ---------- */}
      {seg === "zeitraum" &&
        <Sec n="06" t={`Baustellen­boxen ohne LN · ${week.tag}`}
          sub="Jede Baustellenbox trägt EINEN Leistungsnachweis über ihren Leistungszeitraum (von→bis) — wie eine Rechnung. Die App schlägt den Zeitraum vor; annehmen oder manuell anpassen. Beim Akzeptieren wird der LN auf allen Schichten des Zeitraums gesetzt — außer stornierten: eine Schicht, die nie stattgefunden hat, braucht keinen Nachweis. Ausfallschichten dagegen bleiben nachweispflichtig.">
          {boxArbeit.length
            ? boxArbeit.map((box) => BoxCard(box))
            : <div className="okrow">✓ <span>{tt("Alle Baustellenboxen dieser Woche haben ihren LN-Zeitraum zugeordnet.")}</span></div>}
          {boxen.some((b) => b.zaehlt && !b.needsLn) &&
            <details className="ln-done">
              <summary className="fns">{tt("Bereits zugeordnete Boxen anzeigen")}</summary>
              {boxen.filter((b) => b.zaehlt && !b.needsLn).map((box) => BoxCard(box))}
            </details>}
        </Sec>}

      {/* ---------- UPDATE 5 : préparer le LNW FWD / InfraGO ---------- */}
      {seg === "lnw" && pflichtListeAn() && <PflichtListe onZuStammdaten={props.goto ? () => props.goto("stamm", { anker: "stammdaten.kunden" }) : undefined} onZumPlan={props.goto ? () => props.goto("plan", wi) : undefined} stammdaten={data.stammdaten} setStammdaten={pflichtTypAn() && darfBetriebsregeln(drole) ? props.setStammdaten : undefined} toast={toast} />}{seg === "lnw" &&   /* HF15 : « Pflichtangaben nachtragen », sous ln:pflicht_liste */
        <Sec n="LNW" t="Leistungsnachweis vorbereiten" anker="ln.lnw-vorbereitung" rf="rf-ln-lnw-vorbereitung"
          sub="Nach Kunde und Periode, aus dem Muster des Kunden. Die Vorbereitung ist KEIN angenommener Leistungsnachweis und kein Stundennachweis: sie geht zur Unterschrift. Ein Kunde ohne geregelten LNW-Typ wird gefragt, nie geraten; ein Rollencode ohne Zuordnung blockiert die Finalisierung und bleibt sichtbar.">
          {/* `props.ist` — les heures RÉELLES validées. Sans elles, le
              brouillon retomberait sur le prévu et partirait à la signature
              avec les heures du PLAN. */}
          {/* 30.09.2026 · P5 (clause 237) — LE REGISTRE DES DOSSIERS DESCEND
              AVEC. Sans lui, la préparation ne connaît aucun numéro d'AKTE et
              le formulaire l'imprime « zu ergänzen » alors que la maison le
              sait. `null` tant que la lecture n'a pas eu lieu : un registre
              non lu n'est pas un registre vide. */}
          <LnwTab data={data} week={week} ist={props.ist} befund={props.befund} akteur={akteur} anwesen={props.anwesen != null ? props.anwesen : undefined} antraege={Array.isArray(props.antraege) ? props.antraege : undefined}
            aktenRegister={aktenQ.data === undefined ? null : aktenRegisterAus(aktenQ.data, diensteQ.data)}
            projekte={projekteQ.data === undefined ? null : (projekteQ.data || [])}
            darfSchreiben={darfSchreiben("dateien", drole)}
            /* 30.09.2026 · P5 (Wortlaut 251) — le rôle et les droits d'écriture
               descendent, pour que l'onglet lise LUI-MÊME le domaine
               « dokument-senden » : l'envoi est ouvert aux quatorze profils,
               l'écriture ne l'est pas. */
            drole={drole}
            schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null}
            toast={toast} onZuStammdaten={props.goto ? () => props.goto("stamm", { anker: "stammdaten.kunden" }) : undefined} mutiereStammdaten={typeof props.mutiereStammdaten === "function" ? props.mutiereStammdaten : null}/>
        </Sec>}

      {/* ---------- 30.09.2026 · Wortlaut 266 : LE LEISTUNGSNACHWEIS-POSTFACH ---------- */}
      {seg === "postfach" &&
        <Sec n="266" t="LEISTUNGSNACHWEIS-POSTFACH" anker="ln.postfach"
          sub="Alle Leistungsnachweise an einem Ort, digital wie auf Papier: empfangen, öffnen, zuordnen und verfolgen — pro Tag, pro Woche, pro Monat oder pro Jahr. Dieselbe Ablage liest das Baustellen-Postfach: was hier zugeordnet wird, ist dort zugeordnet.">
          <LnPostfach
            data={data} week={week} stammdaten={data && data.stammdaten} mutiereStammdaten={props.mutiereStammdaten}
            /* `null` = le flux classique n'a PAS été lu. La valeur par défaut
               de la prop de cet écran est `{}` (une carte vide), ce qui se
               lirait « lu, aucune entrée » : la distinction se rétablit ici,
               comme pour `ist` et `anwesen` de l'onglet Präsenz. */
            lnState={props.lnState != null ? props.lnState : null}
            /* 01.10.2026 · L3b — LE RADAR DE COUVERTURE LIT LE PLAN LUI-MÊME
               (palier 3 du concept, §7). Aucune prop `schichten` : l'écran
               tire les Schichten de `data.weeks` par la même composition que
               la file du cockpit (`modules/ln/postfachLage.js`). Une Schicht
               seulement PLANIFIÉE reste « à confirmer » : seuls le constat de
               la Durchführung ou la confirmation motivée du manager font une
               attente — le plan ne fabrique aucune obligation. */
            drole={drole} akteur={akteur}
            schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null}
            toast={toast}/>
        </Sec>}

      {/* ---------- File de travail « ohne LN/RE » (par jour) ---------- */}
      {seg === "offen" &&
        <Sec n="07" t={`BAUSTELLEN OHNE LN/RE · ${week.tag}`}
          sub="Alle Baustellen-Tage dieser Woche ohne Leistungsnachweis und/oder ohne Rechnungsfreigabe. Prüfen, Sakra anschreiben, Ansprechpartner kontaktieren, neu zuordnen — alles direkt hier.">
          {arbeit.length
            ? arbeit.map((e) => EintragCard(e))
            : <div className="okrow">✓ <span>{tt("Alle Baustellen dieser Woche haben LN und RE.")}</span></div>}
        </Sec>}

      {/* Les fils restés ouverts sur une Schicht désormais complète : la
          décision finale se prend ici, sinon nulle part. */}
      {seg === "offen" && klaerNachzuegler.length > 0 &&
        <Sec n="❓" t="Offene Klärungen — Schicht bereits vollständig"
          sub="Fragen an die Einsatzleitung, deren Schicht LN und RE inzwischen hat. Ein Faden bleibt offen, bis er mit einer Entscheidung geschlossen ist — er verschwindet nicht mit der Baustelle aus der Arbeitsliste.">
          {klaerNachzuegler.map((e) => EintragCard(e))}
        </Sec>}

      {/* ---------- Bloc 8 (mission 48) : les LN s'appuient sur les données
           VALIDÉES — le Manager voit la présence réelle (Bloc 7), pas
           seulement le planning initial. Lecture seule ; les questions
           passent par la Klärung (accrochée à la Schicht). ---------- */}
      {seg === "praesenz" &&
        <Sec n="⚖" t={`Präsenz — Plan ⇄ Realität · ${week.tag}`}
          sub="Die wirklich Anwesenden, Ersatz und echte Zeiten (Block 7) — die Grundlage der LN-Prüfung. Fragen über die Klärung an die Einsatzleitung.">
          {/* 06.09.2026 — l'onglet reste en LECTURE ici (aucun setter n'est
              passé : le module n'ouvre plus ses champs sans eux), et il lit le
              même réglage de domaine que la Durchführung. */}
          <PraesenzKontrolle week={week} drole={drole} ist={props.ist || {}} anwesen={props.anwesen || {}} toast={toast}
            schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null}/>
          {/* ============================================================
              29.09.2026 · Z4, CLAUSE 226 — LE MÊME ÉCRAN, LA MÊME DONNÉE.
              La Präsenz-Kontrolle ci-dessus reste là où elle est (rien n'est
              retiré). Sous elle, la Zeiterfassung montre la MÊME semaine par
              la porte `ln` : mêmes Zeitbefunde, même entrée de matrice
              (« zeitbefund »), mêmes sept commandes. Cinq écrans saisissaient
              la même journée ; ils en partagent maintenant une seule.
              `null` ≠ `{}` : les magasins traversent tels que l'hôte les
              tient, et quatre silences donnent « nicht gemessen ».
              ============================================================ */}
          <div data-anker="ln-praesenz-zeit">
            <Zeiterfassung week={week} sicht="ln" heute={isoDay(new Date())} drole={drole}
              schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null}
              anwesen={props.anwesen != null ? props.anwesen : null}
              ist={props.ist != null ? props.ist : null}
              durchfuehrung={props.durchfuehrung != null ? props.durchfuehrung : null}
              antraege={props.antraege != null ? props.antraege : null}
              conf={props.conf2 != null ? props.conf2 : null} data={data} setMsgs={setMsgs}   // 27.10.2026 (R3.2) : la suite d'une absence (compte, libération, message)
              // 12.10.2026 · M6 (U-ZE-10) — les Klärungen de la case. Cet
              // onglet lit DÉJÀ la file (`klaerQ`, l. 225) ; il la passait à
              // tout le monde sauf à la Zeiterfassung, dont la section
              // « Klärung » disait donc toujours « nicht gelesen ». Et c'est
              // `null` qui descend tant que la lecture n'a pas eu lieu :
              // `alleKlaerungen` aplatit en `[]` pour SES listes, ce qui ferait
              // ici « on a regardé, il n'y en a pas ».
              klaerungen={klaerQ.data === undefined ? null : (klaerQ.data || [])}
              // 01.10.2026 · clause 311, constat ③ : la porte LN remet à SA
              // LNW-Vorbereitung — l'onglet qui lit déjà les mêmes Zeitbefunde.
              // Remettre, c'est donc l'ouvrir, et dire ce qui y retombera sur
              // le plan. Le Nachweis du mois reste au Lohn-Monat.
              exportZiele={["lnw"]}
              onExport={(ziel, daten) => {
                if (ziel !== "lnw") return;
                setSeg("lnw");
                const n = (daten && daten.offen ? daten.offen.length : 0)
                  + (daten && daten.nichtFreigegeben ? daten.nichtFreigegeben.length : 0);
                if (n && toast) toast(`${tt("Ohne freigegebenes Ist, nach Plan")}: ${n}`);
              }}
              toast={toast}/>
          </div>
        </Sec>}

      {/* ---------- Rapprochement Rechnung (Vorschlag 1:1 + file manuelle) ---------- */}
      {seg === "rechnung" && <NachtraegeAbrechenbar drole={drole} toast={toast} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} />}
      {seg === "rechnung" &&
        <RechnungAbgleich mgmt={mgmt} rechnreg={rechnreg} week={week} toast={toast} darfSchreiben={darfLnSchreiben}
          onWoche={props.setWi ? (zielWi) => props.setWi(zielWi) : null} />}{seg === "rechnung" && <ErloesSchirm data={data} week={week} rechnreg={rechnreg} drole={drole} toast={toast} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} />}

      {/* ---------- Tankbelege → Baustellenkasten (Wortlaut §94/§131/§139) ---------- */}
      {/* 24.09.2026 — même domaine « ln » que `darfEntscheidungZurueck`
          ci-dessus (roles.js, torWache("ln", …) au repository gate déjà la
          même matrice) : freigeben/verwerfen un Vorschlag est une décision
          LN comme une autre, pas un droit à part. */}
      {seg === "tankbelege" &&
        <TankbelegZuordnung mgmt={mgmt} kaesten={kaestenDerWoche(week)} tankbelege={tankbelege} week={week} toast={toast}
          darfFreigeben={darfEntscheidungZurueck} />}

      {/* ---------- Canal groupe Sakras (Wortlaut §14) ---------- */}
      {/* 14.10.2026, ANC3 — LE FIL DU SAKRA-KANAL PORTE LE NOM DE SON LECTEUR.
          Deux lecteurs lisent ce même fil, et le Drehbuch leur donne DEUX noms :
          le Teamleiter lit `teamleiter-sakra-kanal` (18 citations), le
          LN-Manager `lnb-sakra-kanal` (12). Un élément ne porte qu'un
          `data-anker` : c'est donc le RÔLE qui tranche, ce qui est exactement ce
          que les deux fiches décrivent — le même fil, sous le nom du rôle qui le
          regarde. Deux littéraux dans l'expression (la forme de
          `TutorialStart.jsx`), jamais une concaténation.
          ⚠ CE QUI N'EST PAS POSÉ ICI : « la ligne d'un message » et « l'annonce
          épinglée » que les deux fiches nomment aussi sont rendues par
          `src/modules/ln/components/SakraKanal.jsx` — un fichier qu'AUCUN des
          trois paquets ne porte. Question à la coordinatrice (TABLEAU/ANC3.md).
          Depuis cette racine, le lecteur atteint les lignes en descendant. */}
      {seg === "kanal" &&
        <div className="jt-tor" data-anker={(drole || "lnb") === "teamleiter" ? "teamleiter-sakra-kanal" : "lnb-sakra-kanal"}>
          {sakraTeamDa ? <div className="ln-panel" data-anker="ln.sakra-kanal.team"><div className="ln-panel-t">{tt("Der SAKRA-Kanal ist jetzt im Team")}</div><div className="fns">{tt("Nachrichten an alle SAKRAs und BÜPs schreiben und lesen Sie im Team, im Faden „Sakra-Kanal“.")}</div><button type="button" className="btn btn-sm" data-anker="ln.sakra-kanal.team-oeffnen" onClick={() => dispoTeamOeffnen("sakra-kanal")}>{tt("Im Team öffnen")}</button></div> : <SakraKanal data={data} mich={{ name: akteur, drole: drole || "lnb" }} toast={toast} />}{/* HOTFIX 21.11 : le canal complet vit dans Team (KommTeam, fil FIX.sakra) ; ici un renvoi, sous la même ancre — sans fil Team (sakraImTeam faux), l'ancien canal reste monté (aucun accès retiré sans AUS) */}
        </div>}

      {/* ---------- Qualité par Sakra ---------- */}
      {seg === "qualitaet" &&
        <Sec n="★" t="SAKRA-QUALITÄT — ABLEHNQUOTE (ALLE WOCHEN)"
          sub="Anteil abgelehnter Leistungsnachweise je Sakra. Grundlage für die spätere Zuverlässigkeitsnote (P5).">
          {qualitaet.length
            /* 04.09 (ronde responsive) — six colonnes de chiffres : sous 620 px
               chaque Sakra devient une CARTE (étiquette `data-l` + valeur), au
               lieu d'un tableau dont on ne voyait que le nom. */
            ? <div className="table-scroll tbl-karten"><table className="tbl">
                <thead><tr><th>{tt("Sakra")}</th><th className="r">{tt("LN gesamt")}</th><th className="r">{tt("akzeptiert")}</th>
                  <th className="r">{tt("offen/eingereicht")}</th><th className="r">{tt("abgelehnt")}</th><th className="r">{tt("Ablehnquote")}</th></tr></thead>
                <tbody>{qualitaet.map((s) => {
                  const q = Math.round(s.ablehnQuote * 100);
                  const c = q >= 30 ? "var(--st-gefahr)" : q >= 15 ? "var(--st-warn)" : "var(--st-ok)"; /* M8 21.11 : jetons du thème — mêmes encres en clair, lisibles en sombre */
                  return (<tr key={s.name} data-anker="lnb-sakra-qualitaet" data-id={s.name}>
                    <td className="b" data-l={tt("Sakra")}>{s.name}</td>
                    <td className="r mono" data-l={tt("LN gesamt")}>{s.gesamt}</td>
                    <td className="r mono" data-l={tt("akzeptiert")}>{s.akzeptiert}</td>
                    <td className="r mono" data-l={tt("offen/eingereicht")}>{s.offen + s.eingereicht}</td>
                    <td className="r mono" data-l={tt("abgelehnt")}>{s.abgelehnt}</td>
                    <td className="r" data-l={tt("Ablehnquote")}><b style={{ color: c }}>{q}%</b></td>
                  </tr>);
                })}</tbody></table></div>
            : <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Noch keine Leistungsnachweise erfasst.")}</div></LeerOderFehlerSchalter>}
        </Sec>}

      {/* ---------- Dateien : LN + Tankbelege (bearbeiten & löschen) ---------- */}
      {seg === "dateien" &&
        <Sec n="💾" t="EMPFANGENE DATEIEN — BEARBEITEN & LÖSCHEN"
          sub="Leistungsnachweise und vom Kraftstoff übergebene Tankbelege. „Löschen“ entfernt nur die Datei — Status, Namen und Nachweise bleiben erhalten.">
          <h4 className="ln-h4">{tt("LEISTUNGSNACHWEISE")}</h4>
          {mgmt.liste.filter((e) => e.fileId).length
            ? mgmt.liste.filter((e) => e.fileId).map((e) => (
              <div key={e.key} className="drow">
                <span className="b w150">{e.title}</span>
                <span>{tt(DAYS_S[e.d])} {e.dd ? dateLabel(e.dd) : ""}</span>
                <span className="grow fns">📎 {e.fname || tt("Datei")} · {tt((LN_STATUS_META[e.lnStatus] || {}).label || "")}</span>
                <button className="linkbtn" onClick={() => oeffnen(e)}>⬇ {tt("öffnen")}</button>
                <button className="linkbtn del" onClick={() => dateiLoeschenFragen(e)} data-anker="ln.ln-management.datei-loeschen" data-ln-management-key={e.key}>🗑 {tt("löschen")}</button>
              </div>))
            : <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Keine LN-Dateien gespeichert.")}</div></LeerOderFehlerSchalter>}

          {/* 516 : les Leistungsnachweise nés du Wochenplan (507), rangés dans
              la Dokumentenablage : une ligne par pièce, son état, ce qui reste
              à compléter. Ils se signent chez la Sakra (« Zur Unterschrift »). */}
          <h4 className="ln-h4" data-anker="ln.dateien.abgeleitet">{tt("Aus dem Wochenplan abgeleitete Leistungsnachweise")}</h4>
          {(() => {
            const gesehen = new Set();
            const zeilen = (mgmt.liste || []).filter((e) => e.dokument && !gesehen.has(e.dokument.id) && gesehen.add(e.dokument.id));
            return zeilen.length
              ? zeilen.map((e) => (
                <div key={"abg-" + e.dokument.id} className="drow">
                  <span className="b w150">{e.title}</span>
                  <span>{e.dokument.zeitraum ? `${dateLabel(new Date(e.dokument.zeitraum.von + "T00:00:00"))} – ${dateLabel(new Date(e.dokument.zeitraum.bis + "T00:00:00"))}` : ""}</span>
                  <span className="grow fns">✍ {tt((LN_STATUS_META[e.lnStatus] || {}).label || "")} · {tt("Version")} {e.dokument.version}
                    {e.dokument.offen ? ` · ${tt("Noch zu ergänzen")}: ${e.dokument.offen}` : ""}</span>
                </div>))
              : <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Noch kein Leistungsnachweis aus dem Wochenplan abgeleitet.")}</div></LeerOderFehlerSchalter>;
          })()}

          {/* ============================================================
              04.09.2026 — LE PAPIERKORB DES NACHWEISE. Sans cette liste, la
              rétention posée par la porte serait invisible : un fichier gardé
              que personne ne voit est un fichier détruit, en plus lent.
              ============================================================ */}
          {mgmt.liste.filter((e) => e.rec && e.rec.dateiPapierkorb).length > 0 && <>
            <h4 className="ln-h4">🗑 {tt("PAPIERKORB")}</h4>
            {mgmt.liste.filter((e) => e.rec && e.rec.dateiPapierkorb).map((e) => (
              <div key={"korb-" + e.key} className="drow">
                <span className="b w150">{e.title}</span>
                <span>{tt(DAYS_S[e.d])} {e.dd ? dateLabel(e.dd) : ""}</span>
                <span className="grow fns">📎 {e.rec.dateiPapierkorb.fname || tt("Datei")}
                  {e.rec.dateiPapierkorb.grund ? ` · „${e.rec.dateiPapierkorb.grund}“` : ""}
                  {e.rec.dateiPapierkorb.von ? ` · ${e.rec.dateiPapierkorb.von}` : ""}</span>
                <button className="linkbtn" onClick={async () => {
                  try { await mgmt.dateiWiederherstellen(e); }
                  catch (err) { toast && toast(err.message, "err"); }
                }}>↩ {tt("Wiederherstellen")}</button>
              </div>))}
          </>}

          <h4 className="ln-h4">{tt("TANKBELEGE (vom Kraftstoff übergeben)")}</h4>
          {tankbelege.length
            ? tankbelege.map((b) => (
              <div key={b.belegId} className="drow">
                <span className="b w150">{b.maName}</span>
                {/* n°286 — 3ᵉ occurrence, la plus nue : le nombre BRUT de
                    JavaScript, donc « 7.35 € » au point là où toute la maison
                    écrit « 7,35 € » (c'est le n°90, sur un montant cette fois). */}
                <span className="grow fns">{tt("Beleg")} {euroOderStrich(b.belegBetrag)} · {tt(b.status)}</span>
                <button className="linkbtn"
                  onClick={() => ansicht.oeffnen(b.dateiId, tt("Tankbeleg"))}>👁 {tt("öffnen")}</button>
                <button className="linkbtn del" onClick={() => mgmt.tankbelegDateiLoeschen(b)} data-anker="ln.ln-management.tankbeleg-datei-loeschen" data-ln-management-key={b.belegId}>🗑 {tt("löschen")}</button>
              </div>))
            : <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Keine Tankbelege mit Datei.")}</div></LeerOderFehlerSchalter>}{(mgmt.tankbelegeImKorb || []).map((b) => (<div key={"korb-" + b.id} className="drow" data-anker="ln.ln-management.tankbeleg-im-papierkorb"><span className="b w150">{b.maName || b.name || ""}</span><span className="grow fns">📎 {b.dateiPapierkorb.fname || tt("Datei")}{b.dateiPapierkorb.grund ? ` · „${b.dateiPapierkorb.grund}“` : ""}{b.dateiPapierkorb.von ? ` · ${b.dateiPapierkorb.von}` : ""} · {tt("im Papierkorb")}</span><button className="linkbtn" data-anker="ln.ln-management.tankbeleg-datei-wiederherstellen" onClick={() => mgmt.tankbelegDateiWiederherstellen(b)}>↩ {tt("Wiederherstellen")}</button></div>))}{/* AB-122 (M1.ba-03) : le retour de la pièce retirée */}
        </Sec>}

      {/* ---------- Verlauf « qui a fait quoi » ---------- */}
      {seg === "verlauf" &&
        <Sec n="⟲" t={`Verlauf — wer hat was getan (${verlauf.length})`}
          sub="Jede Aktion des LN-Managements (Prüfung, Ablehnung, Neu-Zuordnung, Löschung). Einsehbar für Administrator, Geschäftsführung und Teamleiter.">
          {verlauf.length
            ? <div className="ln-verlauf">{verlauf.map((v) => {
                const m = verlaufMeta(v.aktion);
                const d = v.details || {};
                const bau = d.baustelle || d.zielBaustelle || "";
                const extra = [
                  d.wer && `Sakra: ${d.wer}`,
                  d.grundId && `${tt("Grund")}: ${tt(grundLabel(d.grundId))}`,
                  // Cahier §1 : le Verlauf porte « le motif, lorsqu'il est
                  // obligatoire ». Quatre portes de cet écran l'exigent
                  // (Zuordnung aufheben, Akzeptanz zurück, entkoppeln, Datei
                  // löschen) et l'écrivent au journal — dans `grund`, jamais
                  // dans `details`. La ligne ne lisait que `details` : le seul
                  // endroit où se relisait le motif d'une suppression était le
                  // billet du Papierkorb, qui disparaît à la restauration.
                  !d.grundId && v.grund && `${tt("Grund")}: ${v.grund}`,
                  d.note && `„${d.note}“`,
                  d.vonBaustelle && d.zielBaustelle && `${d.vonBaustelle} → ${d.zielBaustelle}`,
                  d.anzahl && v.aktion === "ln_abgelehnt" && `${d.anzahl}× abgelehnt`,
                  // n°198 : une relance GROUPEE doit dire ce qu elle a couvert.
                  d.sammel && d.anzahl && `${d.anzahl}×`,
                  d.sammel && (d.baustellen || []).length && (d.baustellen || []).join(", "),
                  d.sammel && (d.empfaenger || []).length && `→ ${(d.empfaenger || []).join(", ")}`,
                  d.art === "tankbeleg" && "Tankbeleg",
                  // 28.10.2026 · EXT-05b — « nach Abschluss zugeordnet » (Inhaber).
                  verlaufVermerk(d),
                ].filter(Boolean).join(" · ");
                return (
                  <div key={v.id} className="ln-vrow">
                    <span className={"wchip " + (m.farbe === "slate" ? "amber" : m.farbe)}>{m.ic}</span>
                    <div className="grow">
                      <b>{tt(m.label)}</b>{bau ? ` · ${bau}` : ""}
                      {extra && <div className="fns">{extra}</div>}
                    </div>
                    <span className="fns">{v.akteur} · {v.ts ? new Date(v.ts).toLocaleString(activeLocale()) : ""}</span>
                  </div>);
              })}</div>
            : <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty">{tt("Noch keine Aktionen protokolliert.")}</div></LeerOderFehlerSchalter>}
        </Sec>}

      {/* ---------- E3 · LE DOSSIER DE LN (update 11) ----------
          Le dossier suit la BAUSTELLE et son Leistungszeitraum (clause 237),
          là où les onglets voisins suivent la semaine ou le jour. Il est monté
          par l'intégrateur et rendu ici tel quel : cet écran ne lui passe
          aucune donnée, il ne fait que lui donner sa place. */}
      {seg === "dossier" && dossier}

      {/* ---------- Vue classique v1 (inchangée, préservée) ---------- */}
      {seg === "klassisch" && klassisch}

      {/* Wortlaut 24.07 (14b) : rattacher un LN DÉJÀ présent dans le Datencenter
          — le document reste à son origine, on ne fait que le VERROUILLER ici. */}
      {/* JOSAN-P1-028 : le choix des pieces jointes de la Klaerung. */}
      {klaerDcOffen &&
        <DokumentWaehler
          weeks={(props.data && props.data.weeks) || []}
          titel={tt("Datei an die Rückfrage anhängen")}
          onWaehlen={(dok) => {
            setKlaerDateien((v) => anhangAusDatencenter(v, dok));
            setKlaerDcOffen(false);
          }}
          onSchliessen={() => setKlaerDcOffen(false)} />}

      {dcBox &&
        <DokumentWaehler
          weeks={(props.data && props.data.weeks) || []}
          kategorie="ln"
          titel={`${tt("LN aus dem Datencenter zuordnen")} · ${dcBox.title}`}
          onWaehlen={async (dok) => {
            // BUGS-947 S155-1 : sur un refus, la fenêtre du Datencenter
            // restait ouverte sans un mot (et le rejet n'était pas capté).
            try { await mgmt.lnAusDatencenter(dcBox, dok); }
            catch (err) { return toast && toast(err.message, "err"); }
            setDcBox(null);
          }}
          onSchliessen={() => setDcBox(null)} />}
    </div>);
}

// ============================================================
//  TankbelegZuordnung — le LN-Manager reçoit les Tankbelege (Wortlaut §12) et
//  les attribue à un/des Baustellenkasten avec une note explicative. TROIS modes
//  (Wortlaut §94/§131/§139) :
//    · MANUELL   — un seul Baustellenkasten (plusieurs Tankbelege → même Kasten, §94) ;
//    · ZEITRAUM  — tous les Kästen d'un Leistungszeitraum von→bis (§131) ;
//    · A-NUMMER  — tous les Kästen portant l'A-Nummer, éventuellement ∩ Zeitraum (§139).
// ============================================================
function TankbelegZuordnung({ mgmt, kaesten = [], tankbelege = [], week = null, toast, darfFreigeben = false }) {
  const [pickFor, setPickFor] = useState(null);   // belegId ciblé
  const [modus, setModus] = useState("manuell");  // manuell | zeitraum | anr
  const [pickKey, setPickKey] = useState("");
  const [tbAnr, setTbAnr] = useState("");
  const [tbAnrImZeitraum, setTbAnrImZeitraum] = useState(false);
  const [tbVon, setTbVon] = useState(null);
  const [tbBis, setTbBis] = useState(null);
  const [note, setNote] = useState("");
  const offen = tankbelege.filter((b) => !b.zugeordnet);
  const proKasten = tankbelegeProKasten(tankbelege);
  const kastenTitel = (key) => (kaesten.find((k) => k.key === key) || {}).title || "";
  const wTage = week ? wochenTage(week) : [];
  const anrListe = week ? anrDerKaesten(week) : [];

  const start = (b) => {
    setPickFor(b.belegId); setModus(b.modus === "anr" ? "anr" : b.modus === "zeitraum" ? "zeitraum" : "manuell");
    setPickKey(b.baustelleKey || (kaesten[0] ? kaesten[0].key : ""));
    setTbAnr(b.anr || (anrListe[0] ? anrListe[0].anr : ""));
    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 S154-5 — RÉOUVRIR UN BELEG LUI REDONNAIT TOUTE
    //  LA SEMAINE.
    //
    //  `start` posait toujours lundi→dimanche et IGNORAIT la période que
    //  l'attribution porte déjà (`zrVon`/`zrBis`, écrits par
    //  `tankbelegMehrfachZuordnen`). Ouvrir un Beleg pour corriger sa seule
    //  NOTE, puis enregistrer, le réattribuait donc du lundi au dimanche —
    //  un Tankbeleg d'un jour se retrouvait compté sur tous les chantiers de
    //  la semaine, sans un avertissement.
    //
    //  La période stockée est un jour ISO ; les champs de l'écran sont des
    //  INDEX de jour de la semaine. On retrouve l'index par le jour, et on ne
    //  retombe sur la semaine entière que si le Beleg n'a pas de période.
    // ------------------------------------------------------------
    const indexVonIso = (iso) => {
      const t = String(iso || "").slice(0, 10);
      if (!t) return null;
      const treffer = wTage.find((x) => x.dd instanceof Date && isoDay(x.dd) === t);
      return treffer ? treffer.d : null;
    };
    const vonIdx = indexVonIso(b.zrVon), bisIdx = indexVonIso(b.zrBis);
    setTbAnrImZeitraum(!!(b.modus === "anr" && (vonIdx != null || bisIdx != null)));
    setTbVon(vonIdx != null ? vonIdx : (wTage[0] ? wTage[0].d : null));
    setTbBis(bisIdx != null ? bisIdx : (wTage.length ? wTage[wTage.length - 1].d : null));
    setNote(b.note || "");
  };
  const senden = async (b) => {
    if (modus === "manuell") {
      if (!pickKey) return toast && toast(tt("Bitte einen Baustellenkasten wählen"), "warn");
      if (await mgmt.tankbelegZuordnen(b, pickKey, kastenTitel(pickKey), note.trim()) === null) return;   // MOD-LN 1111 · 12 : refusé — le panneau reste ouvert, la note tapée n'est pas perdue
    } else if (modus === "zeitraum") {
      if (tbVon == null || tbBis == null) return toast && toast(tt("Bitte einen Zeitraum wählen"), "warn");
      const n = await mgmt.tankbelegZeitraumZuordnen(b, tbVon, tbBis, note.trim());
      if (!n) return;
    } else {
      if (!tbAnr) return toast && toast(tt("Bitte eine A-Nummer wählen"), "warn");
      const n = await mgmt.tankbelegAnrZuordnen(b, tbAnr, tbAnrImZeitraum ? tbVon : null, tbAnrImZeitraum ? tbBis : null, note.trim());
      if (!n) return;
    }
    setPickFor(null); setNote("");
  };
  //  Le Beleg se REGARDE avant d etre attribue a une Baustelle : c est la
  //  piece sur laquelle l attribution se decide.
  const ansicht = useDateiAnsicht({ toast });
  const oeffnen = (b) => ansicht.oeffnen(b.dateiId, tt("Tankbeleg"));
  // n°286, balayage de famille — le MÊME Tankbeleg s'écrivait « 7 € » ici et
  // « 7,00 € » au Baustellen-Postfach. Une autorité de format, pas deux.
  const eur = euroOderStrich;

  const zeitraumCovered = (tbVon != null && tbBis != null && week) ? kaestenImZeitraum(week, tbVon, tbBis) : [];
  const anrCovered = (tbAnr && week) ? kaestenNachAnr(week, tbAnr, tbAnrImZeitraum ? tbVon : null, tbAnrImZeitraum ? tbBis : null) : [];

  const PickPanel = (b) => (pickFor !== b.belegId ? null :
    <div className="ln-panel">
      <div className="ln-panel-t">🛠 {tt("Tankbeleg zuordnen")}</div>
      <div className="rowbtns no-print" style={{ marginBottom: 6 }}>
        <button className={"btn-mini" + (modus === "manuell" ? " green" : "")} onClick={() => setModus("manuell")}>🛠 {tt("Ein Kasten")}</button>
        <button className={"btn-mini" + (modus === "zeitraum" ? " green" : "")} onClick={() => setModus("zeitraum")}>🗓 {tt("Leistungszeitraum")}</button>
        <button className={"btn-mini" + (modus === "anr" ? " green" : "")} onClick={() => setModus("anr")}>🔑 {tt("Nach A-Nummer")}</button>
      </div>

      {modus === "manuell" && (kaesten.length
        ? <JosanWahl className="inp" value={pickKey} onChange={(ev) => setPickKey(ev.target.value)}>
            {kaesten.map((k) => <option key={k.key} value={k.key}>{k.title}</option>)}
          </JosanWahl>
        : <div className="hint">{tt("Keine Baustelle in dieser Woche.")}</div>)}

      {modus === "zeitraum" && <>
        <div className="rowbtns">
          <label className="fns">{tt("Von")} <JosanWahl className="inp" value={tbVon ?? ""} onChange={(ev) => setTbVon(+ev.target.value)}>
            {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
          </JosanWahl></label>
          <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={tbBis ?? ""} onChange={(ev) => setTbBis(+ev.target.value)}>
            {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
          </JosanWahl></label>
        </div>
        <div className="fns" style={{ margin: "4px 0" }}>{tt("Betroffene Baustellen")} ({zeitraumCovered.length}):</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {zeitraumCovered.length
            ? zeitraumCovered.map((c) => <span key={c.key} className="wchip blue">🛠 {c.title} · {c.gedeckteTage.length} {tt("Tage")}</span>)
            : <span className="fns">{tt("Keine Baustelle in diesem Zeitraum")}</span>}
        </div>
      </>}

      {modus === "anr" && <>
        {anrListe.length
          ? <JosanWahl className="inp" value={tbAnr} onChange={(ev) => setTbAnr(ev.target.value)}>
              <option value="">{tt("— A-Nummer wählen —")}</option>
              {anrListe.map((a) => <option key={a.anr} value={a.anr}>{`🔑 ${a.anr} · ${a.anzahl} ${tt("Baustellen")}`}</option>)}
            </JosanWahl>
          : <div className="hint">{tt("Keine A-Nummer in dieser Woche.")}</div>}
        <label className="fns" style={{ display: "block", margin: "6px 0" }}>
          <input type="checkbox" checked={tbAnrImZeitraum} onChange={(ev) => setTbAnrImZeitraum(ev.target.checked)} />
          {" "}{tt("Nur im Einsatzzeitraum")}
        </label>
        {tbAnrImZeitraum &&
          <div className="rowbtns">
            <label className="fns">{tt("Von")} <JosanWahl className="inp" value={tbVon ?? ""} onChange={(ev) => setTbVon(+ev.target.value)}>
              {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
            </JosanWahl></label>
            <label className="fns">{tt("Bis")} <JosanWahl className="inp" value={tbBis ?? ""} onChange={(ev) => setTbBis(+ev.target.value)}>
              {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
            </JosanWahl></label>
          </div>}
        <div className="fns" style={{ margin: "4px 0" }}>{tt("Betroffene Baustellen")} ({anrCovered.length}):</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {anrCovered.length
            ? anrCovered.map((c) => <span key={c.key} className="wchip blue">🛠 {c.title} · {c.gedeckteTage.length} {tt("Tage")}</span>)
            : <span className="fns">{tt("Keine Baustelle mit dieser A-Nummer")}</span>}
        </div>
      </>}

      <textarea className="inp" rows={2} placeholder={tt("Erklärende Notiz (z. B. „Diesel Materialfahrt Lager → Baustelle“)")}
        value={note} onChange={(ev) => setNote(ev.target.value)} />
      <div className="rowbtns">
        <button className="btn-mini" onClick={() => senden(b)}>{tt("Zuordnen")}</button>
        <button className="linkbtn" onClick={() => setPickFor(null)}>{tt("Abbrechen")}</button>
      </div>
    </div>);

  const Row = (b) => (
    <div className="ln-card" key={b.belegId}>
      <div className="ln-card-h">
        <b className="ln-card-t">⛽ {b.maName}</b>
        <span className="wchip blue">{tt("Beleg")} {eur(b.belegBetrag)}</span>
        <span className="grow" />
        {b.zugeordnet
          ? (b.ziele && b.ziele.length > 1
              ? <span className="wchip green">🛠 {b.ziele.length} {tt("Kästen")}{b.modus === "anr" && b.anr ? ` · A-Nr. ${b.anr}` : ""}</span>
              : <span className="wchip green">🛠 {b.baustelle}</span>)
          : <span className="wchip amber">{tt("ohne Kasten")}</span>}
      </div>
      {b.fahrt && <div className="ln-card-g">{b.fahrt}</div>}
      {b.zugeordnet && b.ziele && b.ziele.length > 1 &&
        <div className="ln-card-z" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {b.ziele.map((z) => <span key={z.baustelleKey} className="wchip blue">🛠 {z.baustelle}</span>)}
        </div>}
      {b.zugeordnet && b.note && <div className="ln-card-z">📝 „{b.note}“</div>}
      <div className="ln-card-actions no-print" data-anker="ln.ln-management.tankbeleg-karte" data-ln-management-key={b.belegId}>
        <button className="btn-mini" onClick={() => start(b)}>{b.zugeordnet ? "✎ " + tt("Zuordnung ändern") : "🛠 " + tt("Baustellenkasten zuordnen")}</button>
        {b.zugeordnet && <button className="linkbtn del" onClick={() => mgmt.tankbelegAufheben(b)} data-anker="ln.ln-management.tankbeleg-aufheben" data-ln-management-key={b.belegId}>✕ {tt("Zuordnung aufheben")}</button>}
        <button className="linkbtn" onClick={() => oeffnen(b)}>👁 {tt("öffnen")}</button>
        <button className="linkbtn del" onClick={() => mgmt.tankbelegDateiLoeschen(b)} data-anker="ln.ln-management.tankbeleg-datei-loeschen" data-ln-management-key={b.belegId}>🗑 {tt("Datei löschen")}</button>
      </div>
      {PickPanel(b)}
    </div>);

  return (
    <div className="ln-mgmt">
      <div className="kpis">
        <Kpi l="Tankbelege gesamt" v={tankbelege.length} c={C.prim} />
        <Kpi l="Ohne Kasten" v={offen.length} c={offen.length ? C.amber : C.green} />
        <Kpi l="Baustellenkästen belegt" v={proKasten.length} c={C.blue} />
      </div>

      <Sec n="⛽" t="Tankbelege ohne Kasten — zuordnen"
        sub="Vom Kraftstoff übergebene Tankbelege. Jeder Tankbeleg wird einem Baustellenkasten zugeordnet — mit erklärender Notiz. Mehrere Tankbelege dürfen zum selben Kasten gehören.">
        {offen.length
          ? offen.map((b) => Row(b))
          : <div className="okrow">✓ <span>{tt("Alle Tankbelege sind einem Baustellenkasten zugeordnet.")}</span></div>}
      </Sec>

      {proKasten.length > 0 &&
        <Sec n="🛠" t={`Tankbelege pro Baustellenkasten (${proKasten.length})`}
          sub="Mehrere Tankbelege je Baustellenkasten — mit Notiz. Bearbeiten oder Zuordnung aufheben jederzeit möglich.">
          {proKasten.map((g) => (
            <div key={g.key} className="ln-card">
              <div className="ln-card-h">
                <b className="ln-card-t">🛠 {g.baustelle}</b>
                <span className="grow" />
                <span className="wchip green">{g.belege.length} {tt("Tankbelege")}</span>
              </div>
              {g.belege.map((b) => (
                <div key={b.belegId} className="drow" data-ln-management-key={b.belegId}>
                  <span className="b w150">⛽ {b.maName}</span>
                  <span>{eur(b.belegBetrag)}</span>
                  <span className="grow fns">{b.note ? "📝 „" + b.note + "“" : b.fahrt || ""}</span>
                  {/* 24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung),
                      fiche d'Abbildung `lnb-tankbeleg` : une proposition
                      MACHINE (b.vorschlagOffen, management.js) se lisait
                      comme une attribution déjà actée — même chip vert, même
                      « aufheben » — alors qu'AUCUN chiffre ne la compte
                      encore (Wortlaut 25.07, §34). Les deux portes existaient
                      (managementRepository.js), rien ne les appelait. */}
                  {b.vorschlagOffen &&
                    <span className="wchip amber">⏳ {tt("Vorschlag — noch nicht freigegeben")}</span>}
                  <button className="linkbtn" onClick={() => start(b)}>✎ {tt("ändern")}</button>
                  <button className="linkbtn" onClick={() => oeffnen(b)}>👁 {tt("öffnen")}</button>
                  {b.vorschlagOffen && darfFreigeben &&
                    <button className="linkbtn" onClick={() => mgmt.tankbelegZuordnungFreigeben(b)} data-anker="ln.ln-management.tankbeleg-zuordnung-freigeben">✓ {tt("freigeben")}</button>}
                  {b.vorschlagOffen && darfFreigeben &&
                    <button className="linkbtn del" onClick={() => mgmt.tankbelegZuordnungVerwerfen(b)} data-anker="ln.ln-management.tankbeleg-zuordnung-verwerfen">✕ {tt("verwerfen")}</button>}
                  <button className="linkbtn del" onClick={() => mgmt.tankbelegAufheben(b)} data-anker="ln.ln-management.tankbeleg-aufheben">✕ {tt("aufheben")}</button>
                </div>))}
              {g.belege.map((b) => <div key={b.belegId + "-p"}>{PickPanel(b)}</div>)}
            </div>))}
        </Sec>}

      {ansicht.datei &&
        <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>);
}

// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 (13.11.2026, propriétaire) — LE DIALOGUE DU
//  LEISTUNGSZEITRAUM. « Pour CHAQUE dépôt, il règle le Leistungszeitraum
//  (von → bis) ». Défaut : la box ouverte (M4 …f29y). Ensuite seulement, le
//  choix du fichier (photo ou PDF). Sous AN, pour lnb, master et chefin.
// ============================================================
function LnPapierZeitraumDialog({ dialog, onClose, onWaehlen }) {
  const [von, setVon] = useState(dialog.von || "");
  const [bis, setBis] = useState(dialog.bis || "");
  const z = lnPapierZeitraum(von, bis);
  return (
    <div className="modal-bg" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal" data-anker="ln.papier.zeitraum" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>📎 {tt(LN_PAPIER_DIALOG_TITEL)}</b><button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b">
          <div className="fns">{(dialog.box && dialog.box.title) || ""}</div>
          <label className="lbl">{tt("von")}<DatumFeld className="inp" data-anker="ln.papier.zeitraum.von" value={von} onChange={(e) => setVon(e.target.value)} /></label>
          <label className="lbl">{tt("bis")}<DatumFeld className="inp" data-anker="ln.papier.zeitraum.bis" value={bis} onChange={(e) => setBis(e.target.value)} /></label>
          {!z && <div className="fns" style={{ color: "var(--st-warn)" }}>{tt(LN_PAPIER_ZEITRAUM_FEHLT)}</div>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <button type="button" className="btn btn-sm" data-anker="ln.papier.zeitraum.datei" disabled={!z} title={!z ? tt(LN_PAPIER_ZEITRAUM_FEHLT) : ""} onClick={() => z && onWaehlen(z)}>📎 {tt("Datei wählen")}</button>
            <button type="button" className="btn btn-sm" onClick={onClose}>{tt("Abbrechen")}</button>
          </div>
        </div>
      </div>
    </div>);
}
