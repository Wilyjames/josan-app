// ============================================================
//  TAGESBERICHT · NETZ — LE « COCKPIT » DE L'ONGLET ABLÄUFE (M9, 02.12, lot netz-cockpit-1202 ; clé client netz:cockpit_1202).
//  Demande de la propriétaire (M3) : un écran que tout le monde comprend. En tête de l'onglet, pour la Leitung :
//   · « Was ist das hier? » (repliable ; ouvert au premier affichage, replié ensuite — mémorisé dans le navigateur, chaque
//     lecture et écriture sous try/catch : sans stockage, l'écran s'affiche quand même) et « Wie funktioniert das? » (la
//     boîte de la maison, Bestaetigen) ;
//   · une bannière (une phrase, une couleur) et trois grands nombres ;
//   · « Wartet auf dich » : une carte par décision, « Ja, machen » / « Nein » — les MÊMES appels que « Vorschläge des
//     Netzes » (annehmen / verwerfen) et « Entscheidungen des Motors » (netz_leitung_entscheiden ja / nein) ;
//   · « Läuft gerade » : les dossiers en cours (nom, barre n/m, la fonction qui l'a aujourd'hui, « Details ») ;
//   · « Probleme » : ce qui bloque, chacun avec UN bouton qui mène à un geste EXISTANT ;
//   · de gros boutons : pausieren (netz_steuerung_zurueck vers la version de test), fortsetzen (ouvre la Steuerung : le
//     retour au réel exige une simulation — aucun raccourci inventé), Alles prüfen (ouvre l'Einstufung), Expertenansicht.
//  UNE lecture groupée au montage (Promise.all des lectures EXISTANTES, chacune derrière la clé de son bloc d'aujourd'hui) :
//  aucune requête par carte. Les dossiers et modèles viennent de l'onglet (déjà lus). r2 : UN RPC neuf, netz_echt_fortsetzen
//  (20261202000800), derrière la clé netz:echt_fortsetzen_1202 — le ▶ ; clé AUS : le ▶ de r1. Réserves M3 B1, B2, M1, L1–L6, P2/P3.
//  Styles : jetons du thème en ligne + classes existantes (tb-knopf, tb-knopf-prim, tb-hinweis, tb-fehler, kf-chip) ;
//  aucune feuille neuve. Aucun identifiant technique ni nom de personne dans le DOM du Cockpit (bancs).
// ============================================================
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js"; import AutopilotKarte from "./AutopilotKarte.jsx"; import KommAutopilotKarte from "./KommAutopilotKarte.jsx";
import { Zp, ZpAktion } from "../../zwillingRegler/premium/Teile.jsx";   // HF4 : le repli expert (kit commun)
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { tt } from "../../../i18n.js";
import { istFehler } from "../repository.js";
import Bestaetigen from "../../../components/Bestaetigen.jsx";
import { berlinTag } from "../../../lib/dates.js";
import { netzRepository, leitungRepository, steuerungRepository, einstufungRepository, automatikRepository, messungRepository, annehmen, verwerfen, gestartetOhneEntscheidung, NACHTRAGEN_TEXT, NACHTRAGEN_KNOPF, netzKetteStartAn } from "../netzVorschlaege.js";
import { leitungFehler } from "../netzLeitung.js"; import { knopfGrundAn } from "../../../lib/knopfGrund.js";   // M9 (04.12) S38 : le motif des boutons refusés, sous ui:knopf_grund_1204 (AUS = le Cockpit d hier à l octet)
import { steuerungFehler } from "../netzSteuerung.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { KACHEL_CSS, CockpitZahl, cockpitZiel } from "../../zwillingRegler/premium/kachelKnopf1214.jsx";
import { messungSicht, MESSUNG_TEXT } from "../netzMessung.js";   // M9 (03.12) zwilling-messung (clé AUS : jamais appelé)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // M9 (03.12) zwilling-was-waere : la liste de la maison (Wortlaut 459)
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   // M10-V5 (04.12) porte visuelle : l'icône au trait de « Durchspielen » (T9 AN seulement)
import { ablaeufeNeuHier, nachNatur, naturAlleTun, naturAlleText, ABLAEUFE_TEXT } from "../../zwillingRegler/ablaeufeNeu/schalter.js"; import { ReglerLinks, NaturKarte } from "../../zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx"; /* HF-TEXTE Abläufe neu (14.12) : zwilling:ablaeufe_neu_1214 (AUS : rien) */ import { netzLinienAn, netzIc, ohneEmoji } from "../netzLinien.jsx";   // M9 (05.12) lot E : les emoji → icônes au trait sous netz:audit_bild_1205 (AUS : l'octet d'hier)
import { ausfallSzenario, ereignisSzenario, mehrSzenario, ereignisListe, WAS_WAERE_TEXT as WW, WAS_WAERE_LISTE, WAS_WAERE_MAX_TAGE, WAS_WAERE_MAX_MEHR } from "../wasWaere.js"; import { AusfallUebernehmen } from "../../zwillingRegler/q6/AusfallUebernehmen.jsx";   // M9 (03.12) zwilling-was-waere (clé AUS : jamais appelé)
import { wasWaereKomplettAn, komplettDraehte, ausfallKomplett, ereignisKomplett, mehrKomplett, KOMPLETT_TEXT as KT } from "../wasWaereKomplett.js";   // M10 (04.12) lot T9 : clé zwilling:was_waere_komplett_1204 (AUS : jamais appelé)
import LernKarte from "./LernKarte.jsx";   // M10 (03.12) zwilling-lernen (clé zwilling:lernen_1203 AUS : jamais monté)
import NetzRegelTest from "./NetzRegelTest.jsx"; import { zwillingRejeuReglageAn, rejeuReglageDarf } from "../rejeuReglageDienst.js";   // M10 (03.12) lot R zwilling-rejeu-reglage (clé AUS : rien monté)
import { vorschlagEindeutigAn, brauchtFuhrpark, fuhrparkLesen, protokollIndex, kontextText, nameErlaubt, wartenGruppieren, alleText, EINDEUTIG_TEXT as ET } from "../vorschlagEindeutig.js";   // M3 (08.12) : clé netz:vorschlag_eindeutig_1208 (AUS : rien lu, rien regroupé)
import { cockpitSicht, ohneTechnik, erfolgText, wasText, nichtExaktText, neueText, COCKPIT_TEXT as T, STUFEN, STUFEN_KLAR, WIE_PUNKTE, KNOPF_TEXT, FRAGE } from "../netzCockpit.js";
import EntlastungKarte from "./EntlastungKarte.jsx"; import { entlastungHier } from "../zwillingQv2.js";   // M10 (03.12) zwilling-qv2-entlastung (clé AUS : jamais monté)
import NetzPauseFragtKarte from "./NetzPauseFragtKarte.jsx"; import { pauseFragtAn } from "../pauseFragt.js";   // M10-A10 (04.12) T11 : la vraie pause « fragt vorher » (clé netz:pause_fragt_1204 AUS : jamais monté)
import { funktionLastRepository } from "../zwillingFunktionRegler.js"; import { lastKarte } from "../funktionRegler.js";   // M10-A16 (04.12) intégration 6, décision M10 14 : la Höchstlast de T7 dans « Was wäre » komplett (hier : sans)
import FunktionReglerKarte from "./FunktionReglerKarte.jsx"; import { funktionReglerHier } from "../zwillingFunktionRegler.js";   // M10-A8 (04.12) lot T7 « Funktion einstellen » (clé zwilling:funktion_regler_1204 AUS : jamais monté)
import KetteFusionKarte from "./KetteFusionKarte.jsx"; import { ketteFusionHier } from "../zwillingKetteFusion.js";   // M10 (04.12) lot T12 zwilling-kette-fusion (clé zwilling:kette_fusion_1204 AUS : jamais monté)
import EskalationVerantwortungKarte from "./EskalationVerantwortungKarte.jsx"; import { zwillingVerantwortungAn } from "../zwillingEskalationVerantwortung.js";   // M10-A13 (04.12) lot T17 (clé zwilling:eskalation_verantwortung_1204 AUS : jamais monté)
// R214 (13.12.2026, clé zwilling:alt_rueckbau_1213) : la carte « Verteilung übernehmen » (M10-A4, lot T16) est retirée ; le catalogue du Regler distribue.
import { katalogErsetzt } from "../zwillingVerteilung.js";   // N1 ligne 215 (13.12) : garde katalogErsetzt, conservée après R214
import ProfilVerteilungKarte from "./ProfilVerteilungKarte.jsx"; import { profilVerteilungHier } from "../profilVerteilung.js";   // M3-P3 (07.12) lot 3 profil « Profil-Verteilung (v2) » (clé netz:profil_verteilung_1207 AUS : jamais monté)
import Stufe3VorschlagKarte from "./Stufe3VorschlagKarte.jsx"; import { stufe3VorschlagAn, stufe3VorschlagDarf } from "../stufe3Vorschlag.js";   // M10-A3 (04.12) lot T14 : « Alles auf Stufe 3 außer Lohn und Geld » (clé netz:stufe3_vorschlag_1204 AUS : jamais monté)
import CockpitFuenf from "../../zwillingRegler/cockpitFuenf/CockpitFuenf.jsx"; import { imCockpitOben, cockpitFuenfSichtbar } from "../../zwillingRegler/cockpitFuenf/schalter.js"; /* HF-TEXTE cockpit5 (14.12) : zwilling:cockpit_fuenf_offen_1214 (AUS : rien) */ import { eineSeiteRueckbauAn, ERWEITERT_TEXT } from "../../zwillingRegler/eineSeiteRueckbau/schalter.js"; /* Z1 E8 (13.12) : zwilling:eine_seite_rueckbau_1213 (AUS : faux) */ import { useSchlangeStand } from "../../zwillingRegler/q2/useSchlange.js"; import { cockpitAusSchlange } from "../../zwillingRegler/q2/schlangeSchirme.js"; /* Z1 Q2 ligne 144 (AUS : null) */ import SignalKanalKarte from "./SignalKanalKarte.jsx"; import { signalKanalAn } from "../zwillingSignalKanal.js"; import { conceptResteAn as netzErledigtWahrAn } from "../../zwillingRegler/conceptReste/schalter.js"; import { NetzLeerWahr } from "../../zwillingRegler/conceptReste/EinZustand.jsx"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; /* N1 (13.12) : « Nicht gelesen » au lieu de « Alles erledigt » */ /* Z1 C-reste (13.12) : « Alles erledigt » seulement si vrai (zwilling:concept_reste_1213 ; AUS : hier) */ import { tiefZu } from "../../../lib/planspielRecht1223.js"; import NurAnsehen from "../../zwillingRegler/NurAnsehen.jsx";   // M10-A14 (04.12) lot t6b Kanal und Ruhezeiten (clé netz:signal_kanal_1204 AUS : jamais monté)

// M10-V5 (04.12) porte visuelle — « Was wäre » COMPLET (clé zwilling:was_waere_komplett_1204 AN) : en-tête, boutons de scénario
// (décision M10 65 : nouvelle empreinte AN explicite dans zwilling-was-waere-komplett-1204-aus ; AUS à l'octet), formulaire et résultat ; DEUX graisses
// (400 / --fw-text), l'échelle --t-*, les jetons --sp-* / --bd / --r-* / --tap, le bouton primaire à la hauteur des champs, le
// résultat en lignes régulières sur la surface du formulaire.
const V9_ICON = Object.freeze({ ausfall: "person", ereignis: "alert", kombi: "sync", mehr: "plus" });
const V9 = Object.freeze({
  kopf: { display: "flex", alignItems: "center", gap: "var(--sp-2)", minWidth: 0 },
  ic: { display: "inline-grid", placeItems: "center", flex: "0 0 auto", width: "var(--tap)", height: "var(--tap)", borderRadius: "var(--r-s)",
    background: "var(--st-neutral-fl)", color: "var(--tinte)" },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.25, minWidth: 0 },
  hinweis: { color: "var(--tx-muted)", fontWeight: 400 },
  szenarien: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))", minWidth: 0 },
  szenario: { width: "100%", minHeight: "var(--tap)", justifyContent: "flex-start", gap: "var(--sp-2)", paddingInline: "var(--sp-3)", borderRadius: "var(--r-s)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", textAlign: "start" },
  label: { fontWeight: "var(--fw-text)" },
  zahl: { width: "8rem", maxWidth: "100%", textAlign: "right" },
  form: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche-hoch)", color: "var(--tinte)",
    border: "var(--bd-soft)", borderRadius: "var(--r-m)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))", alignItems: "end" },
  knopf: { justifySelf: "start", minHeight: "var(--tap)", maxWidth: "100%", gap: "var(--sp-2)", paddingInline: "var(--sp-4)", borderRadius: "var(--r-s)",
    fontSize: "var(--t-text)", fontWeight: "var(--fw-text)" },
  ergebnis: { display: "grid", gap: "var(--sp-3)", minWidth: 0, paddingBlockStart: "var(--sp-2)" },
  satz: { margin: 0, fontSize: "var(--t-text)", fontWeight: "var(--fw-text)", color: "var(--tinte)", lineHeight: 1.45 },
  teil: { display: "grid", gap: "var(--sp-1)", minWidth: 0 },
  h4: { margin: 0, fontSize: "var(--t-klein)", fontWeight: "var(--fw-text)", color: "var(--tx-body)", lineHeight: 1.4 },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0, borderTop: "var(--bd-soft)" },
  zeile: { margin: 0, paddingBlock: "var(--sp-2)", borderBottom: "var(--bd-soft)", fontSize: "var(--t-text)", fontWeight: 400, color: "var(--tinte)", lineHeight: 1.45 },
});

export const WAS_SPEICHER = "josan:netz-cockpit-1202:was";   // « offen » | « zu » (navigateur seul ; une commodité)
function wasLesen() { try { return window.localStorage.getItem(WAS_SPEICHER); } catch { return null; } }
function wasSchreiben(w) { try { window.localStorage.setItem(WAS_SPEICHER, w); } catch { /* sans stockage : rien */ } }

const FARBE = Object.freeze({ ok: "var(--st-ok)", warn: "var(--st-warn)", neutral: "var(--st-neutral)" });
const S_BASIS = Object.freeze({
  wurzel: { display: "grid", gap: "var(--sp-4)", minWidth: 0 },
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  // r2 (P2.2) : une carte d'une rangée en colonne — boutons et barre poussés en bas (margin-top auto), les cartes voisines s'alignent
  spalte: { display: "flex", flexDirection: "column" },
  unten: { marginTop: "auto" },
  raster: { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", minWidth: 0, margin: 0, padding: 0, listStyle: "none" },
  kopf: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--t-kopf)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.25 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  text: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45 },
  ic: { fontSize: "var(--fs-3xl)", lineHeight: 1, flex: "0 0 auto" },
  zeile: { display: "flex", gap: "var(--sp-3)", alignItems: "flex-start", minWidth: 0 },
  knoepfe: { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", minWidth: 0 },
  gross: { flex: "1 1 140px", minHeight: "52px", fontSize: "var(--fs-md)" },
  // r3 (P2) : « Ja, machen » sur UNE ligne (nowrap) et Ja / Nein côte à côte dès 320 px : base 100 px (la rangée d'une carte
  // fait 232 px à 320 px — deux bases de 120 px + l'écart n'y tiennent pas), marge intérieure 12 px (r2 : 110 px, retour à la ligne)
  jaNein: { flex: "1 1 100px", minHeight: "52px", fontSize: "var(--fs-md)", whiteSpace: "nowrap", paddingInline: "12px" },
  zahl: { display: "grid", gap: "2px", justifyItems: "start", minWidth: 0 },
  zahlWert: { fontSize: "var(--t-display)", fontWeight: "var(--fw-zahl)", lineHeight: 1.05, color: "var(--tinte)" },   // r2 (P2.3) (r1 : --t-titel)
  // r2 (P2.3) : la ligne grise en double reste pour les lecteurs d'écran, cachée à l'œil
  nurVorlesen: { position: "absolute", width: "1px", height: "1px", padding: 0, margin: "-1px", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 },
  leerGross: { margin: 0, padding: "var(--sp-5) var(--sp-4)", textAlign: "center", fontSize: "var(--t-titel)", fontWeight: 800, color: "var(--tinte)", lineHeight: 1.2 },   // r2 (P2.5)
  chip: { background: "var(--flaeche-hoch)", color: "var(--tinte)", border: "1px solid var(--linie)", textTransform: "none", letterSpacing: 0, alignSelf: "start", justifySelf: "start" },
  bereich: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)" },   // M9 (02.12) : chaque section sur sa surface (contraste mesuré quel que soit le fond de la page)
  // r2 (P2.1) : piste --linie-stark (plus sombre en clair, plus claire en sombre que --linie-weich) et remplissage --akzent-tx :
  // ≥ 3:1 dans les deux thèmes (r1 : --akzent sur --linie-weich, 1,97:1 en clair)
  balken: { height: "10px", borderRadius: "999px", background: "var(--linie-stark)", overflow: "hidden" },
  balkenVoll: { height: "100%", background: "var(--akzent-tx)" },
});
// M9 (05.12) audit Netz, défaut 4 — DEUX graisses par carte (400 / --fw-text), comme les cartes premium de l'intégration 5
// (r1-r3 : h 800, satz 700, zahlWert --fw-zahl, leerGross 800, leereZeile 700). Style EN LIGNE, donc dans le DOM : posé sous la clé
// du lot visuel (netzLinien.jsx, netz:audit_bild_1205) ; AUS : S_BASIS, les graisses d'hier, le DOM de la base À L'OCTET (les
// empreintes md5 des bancs AUS restent ; une feuille CSS ne bat un style en ligne qu'avec !important, sous plafond exact).
const S_AUDIT = Object.freeze({ ...S_BASIS, h: { ...S_BASIS.h, fontWeight: "var(--fw-text)" }, satz: { ...S_BASIS.satz, fontWeight: "var(--fw-text)" },
  zahlWert: { ...S_BASIS.zahlWert, fontWeight: "var(--fw-text)" }, leerGross: { ...S_BASIS.leerGross, fontWeight: "var(--fw-text)" } });
const stil = () => (netzLinienAn() ? S_AUDIT : S_BASIS);
const stufeChip = (k) => { const s = STUFEN.find((x) => x.key === k) || STUFEN[1]; return <span className="kf-chip" style={S_BASIS.chip}>{netzIc(s.ic, netzLinienAn())} {tt(s.text)}</span>; };

/** @param {{ modelle?, funktionen?, laufend?, laufendFehler?, ich?, gesten?, onNeuLaden?, onExperten?, onHinweisWeg?, expertenOffen?,
 *   an?: { netz?, leitung?, steuerung?, echt?, einstufung? }, netzRepo?, leitungRepo?, steuerungRepo?, einstufungRepo?, start?, jetzt? }} props
 *  `an` : les clés des blocs d'aujourd'hui (l'onglet les lit ; bancs). `start` : les lectures d'ouverture (bancs : aucune lecture). */
export default function NetzCockpit({ modelle = [], funktionen = [], laufend = [], laufendFehler = false, laufendLaedt = false, zuordnungen = null, ich = {}, gesten = null,
  onNeuLaden = null, onExperten = null, onHinweisWeg = null, expertenOffen = false, an = {}, netzRepo = netzRepository, leitungRepo = leitungRepository,
  steuerungRepo = steuerungRepository, einstufungRepo = einstufungRepository, automatikRepo = automatikRepository, messungRepo = messungRepository, start = null, jetzt = null, onZahlen = null, expertenFalte = false } = {}) {   // HF4 : expertenFalte (clé zwilling:digzw_premium_1213 ; absent : rien)   // HF4 (13.12) : onZahlen — la Lage premium du Digitaler Zwilling (absent : rien)
  const S = stil();   // M9 (05.12) défaut 4 : graisses sous la clé du lot visuel
  const basis = useId();
  const [daten, setDaten] = useState(() => (start && typeof start === "object" ? start : null));
  const [fehler, setFehler] = useState([]);
  // M-2 (5) (M3 ; la propriétaire : « ne doit pas ralentir l'app ») : la mesure est lue APRÈS le reste, à part, sans le retarder.
  // undefined = pas encore arrivée (aucune carte) ; null = illisible (« nicht gelesen ») ; sinon la réponse.
  const [messung, setMessung] = useState(() => (start && typeof start === "object" && "messung" in start ? start.messung : undefined));
  const [meldung, setMeldung] = useState(null);
  const eindeutig = vorschlagEindeutigAn();   // M3 (08.12) : seul « an » allume
  const [fuhrpark, setFuhrpark] = useState(() => (start && typeof start === "object" && "fuhrpark" in start ? start.fuhrpark : null));   // M3 (08.12) : state:fuhrpark, lu seulement clé AN et s'il y a un protocole à dire
  const [laeuft, setLaeuft] = useState(false);
  const [frage, setFrage] = useState(null);   // { art, … } : la confirmation ouverte
  const [wie, setWie] = useState(false);
  const [wasOffen, setWasOffen] = useState(() => wasLesen() !== "zu");
  useEffect(() => { if (wasLesen() === null) wasSchreiben("zu"); }, []);   // premier affichage : ouvert ; la fois suivante : replié
  const wasUmschalten = () => setWasOffen((o) => { wasSchreiben(o ? "zu" : "offen"); return !o; });

  // UNE lecture groupée : seulement les lectures dont le bloc d'aujourd'hui est allumé (mêmes clés, mêmes droits)
  const laden = useCallback(async () => {
    const teile = [
      ["vorschlaege", an.netz, () => netzRepo.lesen()],
      ["leitung", an.leitung, () => leitungRepo.lesen()],
      ["echt", an.echt, () => netzRepo.echtStatus()],
      ["versionen", an.steuerung, () => steuerungRepo.versionen()],
      ["einstufung", an.einstufung === true && an.steuerung === true, () => einstufungRepo.lesen()],   // r3 : « n neue Abläufe » (clé AUS : aucune lecture)
      ["automatik", an.automatik === true && an.leitung === true, () => automatikRepo.heute()],   // M9 (02.12) netz-vorschlaege-folgen : ce que le réseau fait lui-même (clé AUS : aucune lecture)
    ].filter(([, ja]) => ja === true);
    const r = await Promise.all(teile.map(([, , f]) => Promise.resolve().then(f).catch(() => ({ fehler: "x", code: null }))));
    const neu = {}; const f = [];
    teile.forEach(([k], i) => {
      if (istFehler(r[i])) { if (k === "vorschlaege" || k === "leitung") f.push(k); neu[k] = null; }   // état/versions illisibles : la bannière le dit
      else neu[k] = r[i];
    });
    setDaten(neu); setFehler(f);
    if (eindeutig && brauchtFuhrpark(neu.vorschlaege)) fuhrparkLesen().then(setFuhrpark);   // M3 (08.12) : APRÈS la lecture groupée, non attendue (clé AUS : aucune lecture)
    if (an.messung === true && an.leitung === true) {   // M-2 (5) : APRÈS la lecture groupée, non attendue (clé AUS : aucune lecture)
      Promise.resolve().then(() => messungRepo.lesen(30)).catch(() => ({ fehler: "x", code: null }))
        .then((m) => setMessung(istFehler(m) ? null : m));
    }
  }, [eindeutig, an.netz, an.leitung, an.echt, an.steuerung, an.einstufung, an.automatik, an.messung, netzRepo, leitungRepo, steuerungRepo, einstufungRepo, automatikRepo, messungRepo]);
  const tabRunde = useTabellenRunde(/^netz_|^tagesbericht_(netz|absagen|ablaeufe|funktion|personen|zuordnungen)/); useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lebt ? laden() : null));
    return () => { lebt = false; };
  }, [laden, start, tabRunde]);

  const [uhr] = useState(() => Date.now());   // l'heure du montage (rendu pur) ; `jetzt` (bancs) prime
  const heute = berlinTag(new Date(jetzt !== null && Number.isFinite(Number(jetzt)) ? Number(jetzt) : uhr));
  const drole = ich && ich.drole;
  const kontext = useMemo(() => {   // M3 (08.12) : clé AN et protocoles lus seulement ; sinon null (la carte d'hier)
    if (!eindeutig || !fuhrpark) return null;
    const ix = protokollIndex(fuhrpark, { mitName: nameErlaubt(drole) });
    return (v) => kontextText(v, ix);
  }, [eindeutig, fuhrpark, drole]);
  const [expertenAuf, setExpertenAuf] = useState(false);   // HF4 : le contenu expert replié s'ouvre d'UN geste (expertenFalte seulement)
  const expertenZu = expertenFalte === true && !expertenAuf;
  const schlange = useSchlangeStand(daten); const sichtRoh = useMemo(() => cockpitSicht({ laufend, modelle, funktionen, heute, ...(kontext ? { kontext } : {}),
    vorschlaege: daten && daten.vorschlaege, leitung: daten && daten.leitung, echt: daten && daten.echt, versionen: daten && daten.versionen, automatik: daten && daten.automatik,
    fehler: laufendFehler ? [...fehler, "laufend"] : fehler }), [laufend, modelle, funktionen, heute, daten, fehler, laufendFehler, kontext]); const sicht = schlange ? cockpitAusSchlange(sichtRoh, schlange) : sichtRoh;   // Z1 Q2 ligne 144 : « Jetzt » des Abläufe lu dans la file unique (AUS : la vue d'hier)
  const unklar = !keinFalschesGruenAn() ? null : daten === null || laufendLaedt ? "laedt" : sicht && sicht.gelesen && (!sicht.gelesen.warten || !sicht.gelesen.laufen) ? "nicht" : null; const zahlenSig = sicht && sicht.zahlen ? `${unklar || ""}|${sicht.zahlen.erledigt}|${sicht.zahlen.warten}|${sicht.zahlen.probleme}` : "";
  useEffect(() => { if (typeof onZahlen === "function" && sicht && sicht.zahlen) onZahlen({ ...sicht.zahlen, ...(unklar ? { unklar } : {}) }); }, [onZahlen, zahlenSig]);   // eslint-disable-line react-hooks/exhaustive-deps -- HF4 : le contenu (zahlenSig)

  // r2 (B2, M3) : un geste à la fois — verrou synchrone (deux clics avant le rendu suivant ne font qu'UN appel) ; « läuft »
  // levé seulement APRÈS les relectures ; la carte disparaît dès que le serveur a répondu oui (r1 : setLaeuft(false) dans le
  // finally, avant onNeuLaden et laden : un second « Ja » relançait gesten.starten)
  const sperre = useRef(false);
  const [weg, setWeg] = useState(() => new Set());   // les cartes déjà traitées (masquées sans attendre la relecture)
  const nach = async (fn, ok, { alles = false, karte = null } = {}) => {
    if (sperre.current) return null;
    sperre.current = true;
    setLaeuft(true); setMeldung(null);
    let r;
    try {
      try { r = await fn(); } catch { r = { fehler: "Nicht gespeichert — bitte erneut versuchen." }; }
      const fehl = r && (r.refus || istFehler(r));
      if (!fehl && karte) setWeg((w) => new Set([...w, karte]));
      const o = typeof ok === "function" ? ok(r) : { text: ok, fehler: false };
      setMeldung(fehl ? { fehler: true, text: ohneTechnik(r.refus ? r.refus.text : r.fehlerText || "Nicht gespeichert – bitte erneut versuchen.") || "Nicht gespeichert – bitte erneut versuchen." }
        : { fehler: !!o.fehler, text: o.text });
      if ((alles || (r && r.gestartet)) && typeof onNeuLaden === "function") { try { await onNeuLaden(); } catch { /* l'onglet relit à part */ } }
      await laden();
    } finally { sperre.current = false; setLaeuft(false); }
    return r;
  };
  const motor = (ref, wahl, ok, karte = null) => nach(async () => {
    const r = await leitungRepo.entscheiden({ ref, wahl });
    return istFehler(r) ? { ...r, fehlerText: leitungFehler(r).text } : r;
  }, ok, { alles: true, karte });

  // r2 (B1, L2) : le message suit ce que le serveur a rendu (proposition vermerkt / démarrée ; geste du moteur ausgefuehrt,
  // kein_empfaenger, hinfaellig …) (r1 : « Erledigt. Danke! » pour tout « Ja »)
  const antwort = (k, wahl) => (r) => { const e = erfolgText(k, wahl, r); return { text: tt(e.text), fehler: e.fehler }; };
  const ja = (k) => (k.quelle === "vorschlag"
    ? nach(async () => {
      const r = await annehmen({ vorschlag: k.roh, modelle, funktionen, ich, gesten, repo: netzRepo });
      return r && r.nachtragen ? { ...r, fehlerText: `${NACHTRAGEN_TEXT}. Bitte „${NACHTRAGEN_KNOPF}“.` } : r;   // r3 : démarré, décision pas écrite — jamais relancé
    }, antwort(k, "ja"), { karte: k.key })
    : motor(k.ref, "ja", antwort(k, "ja"), k.key));
  // M3 (08.12) : « Alle vermerken » — la MÊME porte que « Ja » (annehmen), une décision par proposition, une à la fois ;
  // au premier refus on s'arrête, le reste reste ouvert et le dit
  const alle = (g) => nach(async () => {
    let ok = 0;
    for (const x of g.karten) {
      let r;
      try { r = await annehmen({ vorschlag: x.roh, modelle, funktionen, ich, gesten, repo: netzRepo }); } catch { r = null; }
      if (!r || r.refus || istFehler(r)) break;
      ok += 1;
      setWeg((w) => new Set([...w, x.key]));
    }
    return ok === g.karten.length ? { alle: ok } : { fehler: "x", fehlerText: alleText(ok, g.karten.length) };
  }, (r) => ({ text: tt(alleText(r.alle, r.alle)), fehler: false }));
  const nein = (k) => (k.quelle === "vorschlag"
    ? nach(() => verwerfen({ vorschlag: k.roh, repo: netzRepo }), antwort(k, "nein"), { karte: k.key })
    : motor(k.ref, "nein", antwort(k, "nein"), k.key));
  const experten = (fokus = {}) => { if (typeof onExperten === "function") onExperten(fokus); };
  const hinweisWeg = () => { if (typeof onHinweisWeg === "function") onHinweisWeg(); };   // r3c (hier : sans)
  const problem = (p) => {
    if (p.art === "weitergeben") return nach(() => gesten.leitungWeitergeben({ ketteId: p.ketteId, nr: p.nr, ich }), tt("Weitergegeben."), { alles: true });
    if (p.art === "details") return experten({ kette: p.ketteId });
    if (p.art === "nicht_mehr_verfolgen") return setFrage({ art: "folgen", ref: p.ref });
    return nach(async () => ({}), tt("Neu geladen."), { alles: true });
  };
  const steuern = async (koerper) => {   // ⏸ / ▶ : le même verrou que les cartes, levé après la relecture
    if (sperre.current) return;
    sperre.current = true;
    setLaeuft(true); setMeldung(null);
    try { await koerper(); } catch { setMeldung({ fehler: true, steuern: true, text: tt("Nicht gespeichert – bitte erneut versuchen.") }); } finally { sperre.current = false; setLaeuft(false); }
  };
  const rufen = async (fn) => { try { return await fn(); } catch { return { fehler: "x", code: null }; } };
  // r3c (P2) : le résultat de ⏸ / ▶ est redit sous « Steuern » (le bouton est loin du haut de l'écran)
  const steuerMeldung = (m) => setMeldung({ ...m, steuern: true });
  const pausieren = () => {
    setFrage(null);
    if (!sicht.pauseZiel) { steuerMeldung({ fehler: true, text: tt(FRAGE.pause_fehlt) }); return undefined; }
    return steuern(async () => {
      const r = await rufen(() => steuerungRepo.zurueck({ version: sicht.pauseZiel, grund: FRAGE.pause_grund }));
      if (istFehler(r)) {
        const f = steuerungFehler(r);
        if (r.steuerungAus) { steuerMeldung({ fehler: true, text: tt(r.fehler) }); return; }   // r2 : fehlerAus distingue « Steuerung aus » (r1 : confondu avec le 55000 ci-dessous)
        if (f.zurueckSimulieren || String(r.code || "") === "55000") {   // M9 (02.12) : 55000 = retour qui remonte (simulation exigée)
          steuerMeldung({ fehler: true, text: tt(FRAGE.pause_simulation) }); experten({ steuerung: true, hinweis: tt(FRAGE.pause_simulation) }); return; }   // r3 (P2) : le message redit au-dessus de la Steuerung (le défilement l'emmène)
        steuerMeldung({ fehler: true, text: tt(f.gesperrt ? "Das geht gerade nicht: keine Berechtigung, oder die Steuerung ist ausgeschaltet." : "Nicht gespeichert – bitte erneut versuchen.") });
        return;
      }
      steuerMeldung({ fehler: false, text: tt(FRAGE.pause_fertig) });
      hinweisWeg();   // r3c : le rouge redit dans la Steuerung tombe après un ⏸ réussi
      await laden();
    });
  };
  // r2 : ▶ sous la clé netz:echt_fortsetzen_1202 — netz_echt_fortsetzen (l'instantané exact de la décision, une version neuve)
  const fortsetzen = () => {
    setFrage(null);
    return steuern(async () => {
      const r = await rufen(() => steuerungRepo.fortsetzen());
      if (istFehler(r)) {
        if (String(r.code || "") === "42501") { steuerMeldung({ fehler: true, text: tt(FRAGE.kein_recht) }); return; }
        if (r.steuerungAus) { steuerMeldung({ fehler: true, text: tt(r.fehler) }); return; }
        steuerMeldung({ fehler: true, text: tt(FRAGE.weiter_fehler) }); experten({ steuerung: true, hinweis: tt(FRAGE.weiter_fehler) }); return;
      }
      const rest = r && !r.schon_aktiv ? nichtExaktText(r.nicht_exakt) : "";   // r3 (M3) : les lignes nées après la décision restent « fragt vorher »
      hinweisWeg();   // r3c : idem après un ▶ réussi
      steuerMeldung({ fehler: false, text: tt(r && r.schon_aktiv ? FRAGE.weiter_schon : FRAGE.weiter_fertig) + (rest ? ` ${tt(rest)}` : "") });
      await laden();
    });
  };

  const laedt = daten === null;
  const status = sicht.status;
  const laufendAn = status === "auto" || status === "fragt";
  const warten = sicht.warten.filter((k) => !weg.has(k.key));   // r2 (B2) : la carte traitée disparaît tout de suite
  const eintraege = ablaeufeNeuHier(ich && ich.drole) ? nachNatur(warten) : eindeutig ? wartenGruppieren(warten) : warten; const naturAlle = (g) => nach(() => naturAlleTun(g, { annehmen, annehmenArgs: { modelle, funktionen, ich, gesten, repo: netzRepo }, leitungRepo, istFehler, weg: (key) => setWeg((w) => new Set([...w, key])) }), (r) => ({ text: tt(naturAlleText(r.alle, r.alle)), fehler: false }), { alles: true });   // HF-TEXTE Abläufe neu (14.12) : « Alle bestätigen » (AUS : jamais appelé)   // M3 (08.12) : clé AN — n cartes du même Ablauf et de la même étape → une (AUS : la liste d'hier)
  const fortsetzenAn = an.fortsetzen === true;
  const li = netzLinienAn();   // M9 (05.12) lot E
  const neuText = an.steuerung === true && an.einstufung === true && daten && daten.einstufung ? neueText(daten.einstufung.anzahl_offen) : "";
  const zahl = (wert, text) => hfTexteAn() ? <CockpitZahl wert={laedt ? "…" : wert} text={tt(text)} S={S} ziel={cockpitZiel({ "Heute erledigt": "erledigt", "Wartet auf dich": "warten", "Probleme": "probleme" }[text], laedt ? null : wert)} /> : (
    <div style={S.zahl}><span style={S.zahlWert}>{laedt ? "…" : wert}</span><span style={{ ...S.text, fontWeight: 600 }}>{tt(text)}</span></div>);
  const steuerKnopf = (k, onClick, { prim = false, gesperrt = false, daten: d, grund = "" } = {}) => (
    <div style={{ display: "grid", gap: "var(--sp-1)", alignContent: "start", minWidth: 0 }}>
      <button type="button" className={prim ? "tb-knopf-prim" : "tb-knopf"} style={{ ...S.gross, width: "100%" }} disabled={laeuft || gesperrt} title={knopfGrundAn() && gesperrt ? tt(grund || "Gerade nicht möglich") : undefined}
        data-cockpit-steuer={d} onClick={onClick}>{netzIc(k.ic, li)} {tt(k.text)}</button>
      <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(k.unter)}</p>
      {gesperrt && grund ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-gesperrt={d}>{tt(grund)}</p> : null}{/* r2 (L3) : la raison d'un bouton gris */}
    </div>);
  // r2 (P2.5) : une section vide tient sur UNE ligne
  const leereZeile = (ic, titel, n, text, d) => (
    <div style={{ ...S.bereich, padding: "var(--sp-3) var(--sp-4)" }} data-cockpit={d} data-leer="">
      <p style={{ ...S.text, fontWeight: li ? "var(--fw-text)" : 700 }}><span aria-hidden="true">{netzIc(ic, li)}</span> {tt(titel)} ({n}) · <span style={{ fontWeight: 400 }}>{li ? ohneEmoji(tt(text)) : tt(text)}</span></p>
    </div>);

  // M3 (08.12) : la carte « n × … » (clé netz:vorschlag_eindeutig_1208 AN seulement) — la liste repliable, chaque ligne avec
  // son contexte et ses propres Ja / Nein (les mêmes gestes que la carte seule) ; « Alle vermerken » en bas
  const gruppeKarte = (g) => (
    <li key={g.key} style={{ ...S.karte, ...S.spalte }} data-cockpit-karte="warten" data-quelle="vorschlag" data-cockpit-gruppe={g.karten.length}>
      <div style={S.zeile}><span aria-hidden="true" style={S.ic}>{netzIc(g.ic, li, { solo: true })}</span><p style={S.satz}>{g.satz}</p></div>
      {g.karten[0].anlass ? <p style={S.text}>{tt("Anlass")}: {g.karten[0].anlass}</p> : null}
      {stufeChip(g.stufe)}
      <details data-cockpit-gruppe-liste="" style={{ minWidth: 0 }}>
        <summary className="tb-hinweis" style={{ ...S.text, fontWeight: 700, cursor: "pointer", paddingBlock: "var(--sp-2)" }}>{tt(ET.liste_auf)} ({g.karten.length})</summary>
        <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0, borderTop: "1px solid var(--linie)" }}>
          {g.karten.map((x, i) => (
            <li key={x.key} style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0, paddingBlock: "var(--sp-2)", borderBottom: "1px solid var(--linie)" }} data-cockpit-gruppe-zeile="">
              <p style={S.text}>{i + 1}. {x.kontext || tt(ET.ohne_kontext)}</p>
              <div style={S.knoepfe}>
                <button type="button" className="tb-knopf-prim" disabled={laeuft || x.jaGesperrt} title={knopfGrundAn() && x.jaGesperrt ? tt(x.gesperrtText) : undefined} data-cockpit-geste="ja" onClick={() => ja(x)}>{netzIc("✅ ", li)}{tt(T.ja)}</button>
                <button type="button" className="tb-knopf" disabled={laeuft} data-cockpit-geste="nein" onClick={() => nein(x)}>{netzIc("✋ ", li)}{tt(T.nein)}</button>
              </div>
            </li>))}
        </ol>
      </details>
      <p style={S.text}>{netzIc("✅ ", li)}{tt(ET.alle_folge)}<br />{netzIc("✋ ", li)}{tt(g.neinFolge)}</p>
      {g.jaGesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(g.gesperrtText)}</p> : null}
      <div style={{ ...S.knoepfe, ...S.unten }}>
        <button type="button" className="tb-knopf-prim" style={{ ...S.jaNein, whiteSpace: "normal" }} disabled={laeuft || g.jaGesperrt} title={knopfGrundAn() && g.jaGesperrt ? tt(g.gesperrtText) : undefined} data-cockpit-geste="alle"
          onClick={() => alle(g)}>{netzIc("✅ ", li)}{tt(ET.alle)} ({g.karten.length})</button>
      </div>
    </li>);

  return (
    <section aria-label={tt(T.titel)} data-anker="tagesbericht.netz.cockpit" style={S.wurzel}>
      {/* « Was ist das hier? » */}
      <div style={S.karte} data-cockpit="was">
        <div style={S.kopf}>
          <h3 style={S.h}>{netzIc("💡 ", li)}{tt(T.was_titel)}</h3>
          <button type="button" className="tb-knopf" aria-expanded={wasOffen} aria-controls={`${basis}-was`} data-cockpit-geste="was"
            onClick={wasUmschalten}>{tt(wasOffen ? "Zuklappen" : "Aufklappen")}</button>
        </div>
        {wasOffen ? <p id={`${basis}-was`} style={S.text} data-cockpit-was-text="">{tt(ablaeufeNeuHier(ich && ich.drole) ? ABLAEUFE_TEXT.was : wasText(status))}</p> : null}
        <button type="button" className="tb-hinweis" data-cockpit-geste="wie" onClick={() => setWie(true)}>{netzIc("❓ ", li)}{tt(T.wie_link)}</button>
      </div>

      {/* La bannière : une phrase, une couleur (HF4 : portée par la Lage premium quand onZahlen est posé — jamais deux fois) */}
      {onZahlen ? null : (
      <div style={{ ...S.karte, borderInlineStart: `8px solid ${FARBE[sicht.farbe] || FARBE.neutral}` }} data-cockpit="status" data-status={status} role="status">
        <div style={S.zeile}>
          <span aria-hidden="true" style={li ? { ...S.ic, color: FARBE[sicht.farbe] || FARBE.neutral } : S.ic}>{netzIc(sicht.ic, li, { solo: true })}</span>
          <p style={{ ...S.satz, fontSize: "var(--t-kopf)" }} data-cockpit-satz="">{laedt && !start ? tt(T.laedt) : tt(sicht.satz)}</p>
        </div>
        <div style={{ display: "grid", gap: "var(--sp-2)", gridTemplateColumns: "repeat(auto-fit, minmax(72px, 1fr))", minWidth: 0 }} data-cockpit="zahlen" aria-hidden={hfTexteAn() ? undefined : "true"}>{hfTexteAn() ? <style>{KACHEL_CSS}</style> : null}
          {zahl(sicht.zahlen.erledigt, "Heute erledigt")}
          {zahl(sicht.gelesen && sicht.gelesen.warten === false && !sicht.warten.length ? "–" : sicht.zahlen.warten, "Wartet auf dich")}
          {zahl(sicht.zahlen.probleme, "Probleme")}
        </div>
        <p data-cockpit-zeile="" style={S.nurVorlesen}>
          {tt("Heute erledigt")}: {sicht.zahlen.erledigt} · {tt("Wartet auf dich")}: {sicht.gelesen && sicht.gelesen.warten === false && !sicht.warten.length ? "–" : sicht.zahlen.warten} · {tt("Probleme")}: {sicht.zahlen.probleme}</p>
      </div>)}

      <div aria-live="polite" aria-atomic="true">
        {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} style={meldung.fehler ? undefined : { ...S.text, fontWeight: 700 }} data-cockpit-meldung="">{meldung.text}</p> : null}
      </div>

      {/* Wartet auf dich */}
      {!laedt && !warten.length && sicht.gelesen && sicht.gelesen.warten === false ? (
        <div style={S.bereich} data-cockpit="warten" data-cockpit-nicht-gelesen="">
          <LeseFehlerHinweis fehler onErneut={laden} text={tt(T.warten_nicht_gelesen)} className="tb-hinweis" />
        </div>
      ) : !laedt && !warten.length ? (
        <div style={S.bereich} data-cockpit="warten">
          <p style={S.leerGross} data-cockpit-leer="">{netzErledigtWahrAn() ? <NetzLeerWahr sicht={sicht} leer={li ? ohneEmoji(tt(T.leer)) : tt(T.leer)} /> : li ? ohneEmoji(tt(T.leer)) : tt(T.leer)}</p>
        </div>
      ) : (
        <div style={S.bereich} data-cockpit="warten">
          <h3 style={S.h}>{netzIc("🙋 ", li)}{tt(T.warten_titel)} {laedt ? "" : `(${warten.length})`}</h3>
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-was="">{tt(T.warten_was)}</p>
          {warten.length ? (
            <ul style={S.raster}>
              {eintraege.map((k) => { if (k.natur) return <NaturKarte key={k.key} g={k} S={S} li={li} laeuft={laeuft} onJa={ja} onNein={nein} stufeChip={stufeChip} onAlle={naturAlle} />; if (k.gruppe) return gruppeKarte(k); const nach = k.quelle === "vorschlag" && gestartetOhneEntscheidung(k.roh && k.roh.id); return (   // r3 : démarré, décision pas écrite
                <li key={k.key} style={{ ...S.karte, ...S.spalte }} data-cockpit-karte="warten" data-quelle={k.quelle}>
                  <div style={S.zeile}><span aria-hidden="true" style={S.ic}>{netzIc(k.ic, li, { solo: true })}</span><p style={S.satz}>{k.satz}</p></div>
                  {k.anlass ? <p style={S.text}>{tt("Anlass")}: {k.anlass}</p> : null}{k.autopilotText ? <p style={S.text} data-cockpit-autopilot={k.autopilotGrund}>{tt(k.autopilotText)}</p> : null}
                  {k.kontext ? <p style={{ ...S.text, fontWeight: 700 }} data-cockpit-kontext="">{k.kontext}</p> : null}{/* M3 (08.12) : clé AN seulement (AUS : jamais de kontext) */}
                  {stufeChip(k.stufe)}
                  <p style={S.text}>{netzIc("✅ ", li)}{tt(k.jaFolge)}<br />{netzIc("✋ ", li)}{tt(k.neinFolge)}</p>
                  {k.jaGesperrt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(k.gesperrtText)}</p> : null}
                  {nach ? <p className="tb-hinweis" style={{ ...S.text, fontWeight: 700 }} data-cockpit-nachtragen="">{tt(NACHTRAGEN_TEXT)}</p> : null}
                  <div style={{ ...S.knoepfe, ...S.unten }}>
                    <button type="button" className="tb-knopf-prim" style={nach ? { ...S.jaNein, whiteSpace: "normal", hyphens: "none" } : S.jaNein} disabled={laeuft || k.jaGesperrt} title={knopfGrundAn() && k.jaGesperrt ? tt(k.gesperrtText || "Gerade nicht möglich") : undefined} data-cockpit-geste="ja"
                      onClick={() => ja(k)}>{netzIc("✅ ", li)}{tt(nach ? NACHTRAGEN_KNOPF : T.ja)}</button>
                    <button type="button" className="tb-knopf" style={S.jaNein} disabled={laeuft || nach} title={knopfGrundAn() && nach ? tt("Schon gestartet — hier nur die Entscheidung nachtragen") : undefined} data-cockpit-geste="nein"
                      onClick={() => nein(k)}>{netzIc("✋ ", li)}{tt(T.nein)}</button>
                  </div>
                </li>
              ); })}
            </ul>
          ) : null}
        </div>
      )}

      {/* Läuft gerade */}
      {!sicht.laufen.length && !sicht.netzLaeuft ? unklar === "laedt" ? leereZeile("🔄", T.laufen_titel, "–", "Wird geladen …", "laufen") : leereZeile("🔄", T.laufen_titel, sicht.gelesen && sicht.gelesen.laufen === false ? "–" : 0, sicht.gelesen && sicht.gelesen.laufen === false ? T.laufen_nicht_gelesen : T.laufen_leer, "laufen") : (
        <div style={S.bereich} data-cockpit="laufen">
          <h3 style={S.h}>{netzIc("🔄 ", li)}{tt(T.laufen_titel)} ({sicht.laufen.length + (sicht.netzLaeuft || 0)})</h3>
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-was="">{tt(T.laufen_was)}</p>
          {sicht.netzLaeuft ? <p style={S.text} data-cockpit-netz-laeuft="">{netzIc("🤖 ", li)}{tt("Das Netz verfolgt gerade selbst")} <b>{sicht.netzLaeuft}</b> {tt(sicht.netzLaeuft === 1 ? "Schritt" : "Schritte")} — {tt("es erinnert die zuständige Stelle und meldet sich, wenn etwas hängt.")}</p> : null}{/* M9 (02.12) netz-vorschlaege-folgen (clé AUS : rien) */}
          {sicht.laufen.length ? <ul style={S.raster}>
            {sicht.laufen.map((l) => (
              <li key={l.key} style={{ ...S.karte, ...S.spalte }} data-cockpit-karte="laufen">
                <p style={S.satz}>{l.name}{l.anlass ? ` · ${l.anlass}` : ""}</p>
                <p style={S.text}><b>{l.fertig}/{l.gesamt}</b> {tt("erledigt")} · {tt("Heute bei")}: <b>{l.bei}</b></p>
                {l.schritt ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt("Jetzt")}: {l.schritt}</p> : null}
                <div style={{ ...S.balken, ...S.unten }} role="progressbar" aria-valuemin={0} aria-valuemax={l.gesamt} aria-valuenow={l.fertig}
                  aria-label={`${l.fertig} ${tt("von")} ${l.gesamt} ${tt("erledigt")}`} data-cockpit-balken="">
                  <div style={{ ...S.balkenVoll, width: `${Math.round((l.fertig / l.gesamt) * 100)}%` }} data-cockpit-balken-voll="" />
                </div>
                <div style={S.knoepfe}>
                  <button type="button" className="tb-knopf" style={{ minHeight: "var(--tap)" }} data-cockpit-geste="details"
                    onClick={() => experten({ kette: l.ketteId })}>{netzIc("🔎 ", li)}{tt(T.details)}</button>
                </div>
              </li>
            ))}
          </ul> : null}
        </div>
      )}

      {/* Probleme */}
      {!sicht.probleme.length ? unklar ? leereZeile("🚧", T.probleme_titel, "–", unklar === "laedt" ? "Wird geladen …" : "Nicht alles gelesen — ob etwas hängt, ist gerade unbekannt.", "probleme") : leereZeile("🚧", T.probleme_titel, 0, T.probleme_leer, "probleme") : (
        <div style={S.bereich} data-cockpit="probleme">
          <h3 style={S.h}>{netzIc("🚧 ", li)}{tt(T.probleme_titel)} ({sicht.probleme.length})</h3>
          <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-was="">{tt(T.probleme_was)}</p>
          <ul style={S.raster}>
            {sicht.probleme.map((p) => (
              <li key={p.key} style={{ ...S.karte, ...S.spalte, borderInlineStart: "6px solid var(--st-gefahr)" }} data-cockpit-karte="problem" data-art={p.art}>
                <div style={S.zeile}><span aria-hidden="true" style={S.ic}>{netzIc(p.ic, li, { solo: true })}</span><p style={S.satz}>{tt(p.satz)}</p></div>
                <div style={{ ...S.knoepfe, ...S.unten }}>
                  <button type="button" className="tb-knopf" style={S.gross} disabled={laeuft} data-cockpit-geste={`problem-${p.art}`}
                    onClick={() => problem(p)}>{tt(p.knopf)}</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Les gros boutons */}
      {ablaeufeNeuHier(ich && ich.drole) ? <ReglerLinks S={S} li={li} expertenOffen={expertenOffen} onExperten={() => experten({ umschalten: true })} neuText={neuText} lohnText={T.lohn} expertenText={KNOPF_TEXT.experten.text} expertenZuText={T.experten_zu} weiter={<>{an.steuerung === true && laufendAn && !pauseFragtAn() && !tiefZu() ? steuerKnopf(KNOPF_TEXT.pause, () => setFrage({ art: "pause" }), { daten: "pause", gesperrt: !sicht.pauseZiel, grund: FRAGE.pause_fehlt }) : null}{an.steuerung === true && (status === "test" || status === "pausiert") ? tiefZu() ? <NurAnsehen klasse="tb-hinweis" /> : steuerKnopf(fortsetzenAn ? KNOPF_TEXT.weiter_an : KNOPF_TEXT.weiter, () => setFrage({ art: "weiter" }), { prim: true, daten: "weiter" }) : null}</>} /> : <div style={{ ...S.karte }} data-cockpit="steuerung">
        <h3 style={{ ...S.h, display: "flex", alignItems: "center", gap: "var(--sp-2)" }}><span aria-hidden="true" style={S.ic}>{netzIc("🎛️", li, { solo: true })}</span> {tt("Steuern")}</h3>
        <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", minWidth: 0 }}>
          {an.steuerung === true && laufendAn && !pauseFragtAn() && !tiefZu() ? steuerKnopf(KNOPF_TEXT.pause, () => setFrage({ art: "pause" }), { daten: "pause", gesperrt: !sicht.pauseZiel, grund: FRAGE.pause_fehlt }) : null}{/* M10-A1 intégration 5 (demande T11 Q1) : sous netz:pause_fragt_1204 AN, l'ancien ⏸ (Testbetrieb) cède la place à la vraie pause ; clé AUS : pauseFragtAn() faux, le bouton d'hier à l'identique */}
          {an.steuerung === true && (status === "test" || status === "pausiert") ? tiefZu() ? <NurAnsehen klasse="tb-hinweis" /> : steuerKnopf(fortsetzenAn ? KNOPF_TEXT.weiter_an : KNOPF_TEXT.weiter, () => setFrage({ art: "weiter" }), { prim: true, daten: "weiter" }) : null}
          {an.steuerung === true ? steuerKnopf(KNOPF_TEXT.pruefen, () => experten({ steuerung: true, einstufung: true }), { daten: "pruefen" }) : null}{/* r2 (L4) : sans la Steuerung, « Alles prüfen » n'ouvrirait rien (r1 : toujours) */}
          {steuerKnopf(expertenOffen ? { ...KNOPF_TEXT.experten, text: T.experten_zu } : KNOPF_TEXT.experten, () => experten({ umschalten: true }), { daten: "experten" })}
        </div>
        {neuText ? <button type="button" className="tb-hinweis" style={{ ...S.text, fontWeight: 700, textAlign: "start", minHeight: "var(--tap)", display: "inline-flex", alignItems: "center", justifySelf: "start", alignSelf: "start", width: "fit-content", maxWidth: "100%" }} disabled={laeuft}
          data-cockpit-geste="einstufen" onClick={() => experten({ steuerung: true, einstufung: true })}>{netzIc("🏷️ ", li)}{tt(neuText)}</button> : null}{/* r3 : dernier enfant (aucune position déplacée) ; le chemin de « Alles prüfen » */}
        {meldung && meldung.steuern ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} style={meldung.fehler ? undefined : { ...S.text, fontWeight: 700 }} aria-hidden="true"
          data-cockpit-meldung-steuern="">{meldung.text}</p> : null}{/* r3c (P2) : redit près du bouton (aria-hidden : la zone vivante du haut l'annonce déjà) */}
      </div>}

      {/* Les niveaux, une fois, en petit */}
      {ablaeufeNeuHier(ich && ich.drole) ? null : <div style={S.karte} data-cockpit="stufen">
        <h3 style={{ ...S.h, fontSize: "var(--fs-md)" }}>{tt(T.stufen_titel)}</h3>
        <ul style={{ ...S.raster, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))" }}>
          {(li ? STUFEN_KLAR : STUFEN).map((x) => (   // hotfix 05.12 (propriétaire) : sous la clé, Lohn dit une fois (netzCockpit.js STUFEN_KLAR)
            <li key={x.key} style={S.zeile} data-cockpit-stufe={x.key}>
              <span aria-hidden="true" style={S.ic}>{netzIc(x.ic, li, { solo: true })}</span>
              <span style={S.text}><b>{tt(x.text)}</b><br />{tt(x.beispiel)}</span>
            </li>
          ))}
        </ul>
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-lohn="">{tt(T.lohn)}</p>
      </div>}
      {an.messung === true && an.leitung === true && daten && messung !== undefined ? <MessungKarte messung={messung} funktionen={funktionen} /> : null}{/* M9 (03.12) zwilling-messung : clé zwilling:messung_1203 (AUS : rien) */}
      {expertenZu ? <ExpertenFalte onAuf={() => setExpertenAuf(true)} /> : (an.messung === true && an.leitung === true && daten && messung !== undefined ? <LernKarte ich={ich} messung={messung} modelle={modelle} funktionen={funktionen} /> : null)}{/* M10 (03.12) zwilling-lernen : clé zwilling:lernen_1203 et rôle Leitung (AUS : rien) */}{/* HF4 (13.12) : sous la clé zwilling:digzw_premium_1213 (expertenFalte), le contenu expert replié derrière UN geste ; AUS : expertenZu faux, la ligne d'hier */}
      {!expertenZu && an.wasWaere === true && an.steuerung === true ? <WasWaereKarte modelle={modelle} funktionen={funktionen} laufend={laufendFehler ? null : laufend}
        zuordnungen={zuordnungen} heute={heute} {...(wasWaereKomplettAn() ? { komplett: true, messung, steuerungRepo, ...(funktionReglerHier(an, ich && ich.drole) ? { lastRepo: funktionLastRepository } : {}) } : {})} /> : null}{/* M9 (03.12) zwilling-was-waere : clé zwilling:was_waere_1203 et droit de la Steuerung (AUS : rien) ; M10 (04.12) T9 : + zwilling:was_waere_komplett_1204 (AUS : les props d'hier) ; M10-A16 (04.12) décision 14 : + lastRepo sous T7 (funktionReglerHier ; AUS : les props d'hier) */}
      {imCockpitOben(ich && ich.drole, "funktion") ? null : <>{!eineSeiteRueckbauAn(ich && ich.drole) && !expertenZu && funktionReglerHier(an, ich && ich.drole) ? <FunktionReglerKarte modelle={modelle} funktionen={funktionen} laufend={laufendFehler ? null : laufend} zuordnungen={zuordnungen} heute={heute} steuerungRepo={steuerungRepo} /> : null}</>}{/* M10-A8 (04.12) lot T7 : clé zwilling:funktion_regler_1204, carte « Was wäre » et droit de la Steuerung, Leitung seule (AUS : rien) */}
      {!expertenZu && entlastungHier(an, ich && ich.drole) ? <EntlastungKarte modelle={modelle} funktionen={funktionen} laufend={laufendFehler ? null : laufend} messung={messung} messungRepo={messungRepo} /> : null}{/* M10 (03.12) zwilling-qv2-entlastung : clé zwilling:qv2_entlastung_1203, droit de la Steuerung, rôle Leitung (AUS : rien) */}
      {!expertenZu && an.steuerung === true && rejeuReglageDarf(ich && ich.drole) && zwillingRejeuReglageAn() ? <NetzRegelTest modelle={modelle} funktionen={funktionen} /> : null}{/* M10 (03.12) lot R : clé zwilling:rejeu_reglage_1203, Leitung seule (AUS : rien) */}
      {!expertenZu && ketteFusionHier(an, ich && ich.drole) ? <KetteFusionKarte modelle={modelle} laufend={laufendFehler ? null : laufend} /> : null}{/* M10 (04.12) lot T12 : clé zwilling:kette_fusion_1204, droit de la Steuerung, rôle Leitung (AUS : rien) */}
      {!expertenZu && !katalogErsetzt() && an.steuerung === true && rejeuReglageDarf(ich && ich.drole) && zwillingRejeuReglageAn() && zwillingVerantwortungAn() ? <EskalationVerantwortungKarte modelle={modelle} funktionen={funktionen} /> : null}{/* M10-A13 (04.12) lot T17 : clés zwilling:eskalation_1204 + zwilling:eskalation_verantwortung_1204, Leitung seule (AUS : rien) */}
      {!expertenZu && !katalogErsetzt() && profilVerteilungHier(an, ich && ich.drole) ? <ProfilVerteilungKarte /> : null}{/* M3-P3 (07.12) lot 3 profil : clé netz:profil_verteilung_1207, droit de la Steuerung, rôle Leitung (AUS : rien) */}
      {!expertenZu && !katalogErsetzt() && an.steuerung === true && stufe3VorschlagDarf(ich && ich.drole) && stufe3VorschlagAn() ? <Stufe3VorschlagKarte modelle={modelle} /> : null}{/* M10-A3 (04.12) lot T14 : clé netz:stufe3_vorschlag_1204, Leitung seule (AUS : rien) */}
      {imCockpitOben(ich && ich.drole, "kanal") ? null : <>{!eineSeiteRueckbauAn(ich && ich.drole) && !expertenZu && an.steuerung === true && rejeuReglageDarf(ich && ich.drole) && signalKanalAn() ? <SignalKanalKarte /> : null}</>}{/* M10-A14 (04.12) lot t6b : clé netz:signal_kanal_1204, Leitung seule (AUS : rien) */}

      {frage && frage.art === "pause" ? <Bestaetigen titel={tt(FRAGE.pause_titel)} text={tt(FRAGE.pause_text)} okLabel={tt(FRAGE.pause_ok)} gefahr={false} ic={netzIc("⏸️", li)}
        onOk={pausieren} onAbbrechen={() => setFrage(null)} /> : null}
      {frage && frage.art === "weiter" && fortsetzenAn ? <Bestaetigen titel={tt(FRAGE.weiter_titel)} text={tt(FRAGE.weiter_an_text)} okLabel={tt(FRAGE.weiter_an_ok)} gefahr={false} ic={netzIc("▶️", li)}
        onOk={fortsetzen} onAbbrechen={() => setFrage(null)} /> : null}
      {frage && frage.art === "weiter" && !fortsetzenAn ? <Bestaetigen titel={tt(FRAGE.weiter_titel)} text={tt(FRAGE.weiter_text)} okLabel={tt(FRAGE.weiter_ok)} gefahr={false} ic={netzIc("▶️", li)}
        onOk={() => { setFrage(null); experten({ steuerung: true }); }} onAbbrechen={() => setFrage(null)} /> : null}
      {frage && frage.art === "folgen" ? <Bestaetigen titel={tt(FRAGE.folgen_titel)} text={tt(FRAGE.folgen_text)} okLabel={tt(FRAGE.folgen_ok)} gefahr ic={netzIc("🧱", li)}
        onOk={() => { const ref = frage.ref; setFrage(null); motor(ref, "nicht_mehr_verfolgen", tt("Der Schritt wird nicht mehr verfolgt.")); }} onAbbrechen={() => setFrage(null)} /> : null}
      {wie ? <HilfeBlatt titel={tt(T.wie_link)} okLabel={tt(FRAGE.wie_ok)} onZu={() => setWie(false)} /> : null}
      {imCockpitOben(ich && ich.drole, "pause") ? null : <>{!eineSeiteRueckbauAn(ich && ich.drole) && an.steuerung === true && pauseFragtAn() ? <NetzPauseFragtKarte onFertig={laden} /> : null}</>}{/* M10-A10 (04.12) T11 : ⏸ = tout à « fragt vorher » (réel), ▶ = l'état d'avant, à l'identique — clé netz:pause_fragt_1204, droit de la Steuerung (AUS : rien) */}{/* M10-A1 intégration 5 : montage déplacé en DERNIER enfant de la section (était après la carte « Steuern ») — sinon la place de chaque carte suivante change (WasWaereKarte « section/10 » → « 11 ») et les empreintes AUS de T9 (aus-klick) rougissent */}{ablaeufeNeuHier(ich && ich.drole) ? null : <>{cockpitFuenfSichtbar(ich && ich.drole) ? null : <>{an.steuerung === true && eineSeiteRueckbauAn(ich && ich.drole) ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-erweitert="">{tt(ERWEITERT_TEXT.hinweis)}</p> : null}</>}</>}{/* Z1 E8 (13.12) : les réglages du Netz sont au Regler, Übersicht › Erweitert (AUS : rien, dernier enfant) */}{cockpitFuenfSichtbar(ich && ich.drole) ? <CockpitFuenf ich={ich} onFertig={laden} /> : null}{/* HF-TEXTE cockpit5 (14.12) : les 5 réglages du Netz, ouverts, sans clic (zwilling:cockpit_fuenf_offen_1214 ; AUS : rien) */}{sicht.autopilot ? <><AutopilotKarte autopilot={sicht.autopilot} /><KommAutopilotKarte /></> : null}{/* Z1 AUTO-1214 : clé maîtresse ; DERNIER enfant (AUS : aucun chemin de rendu ne bouge) */}
    </section>
  );
}

/** r2 (P3) : la feuille « Wie funktioniert das? » — UN seul bouton pour fermer (« Verstanden » ; Échap et le voile aussi), un
 *  fondu en bas quand elle défile sur mobile. Classes de la boîte de la maison (modal-bg, modal, frage-box, m-actions). (r1 :
 *  Bestaetigen : ×, « Schließen » et « Verstanden ») */
function HilfeBlatt({ titel, okLabel, onZu }) {
  const S = stil();   // M9 (05.12) défaut 4 : graisses sous la clé du lot visuel
  const titelId = `${useId()}-wie`;
  const ok = useRef(null);
  const zuRef = useRef(onZu);
  useEffect(() => { zuRef.current = onZu; });
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); zuRef.current(); } };
    window.addEventListener("keydown", taste, true);
    if (ok.current && typeof ok.current.focus === "function") ok.current.focus();
    return () => window.removeEventListener("keydown", taste, true);
  }, []);
  return (
    <div className="modal-bg frage-bg" role="dialog" aria-modal="true" aria-labelledby={titelId} onClick={(e) => { if (e.target === e.currentTarget) onZu(); }}>
      <div className="modal frage-box">
        <div className="modal-h">
          <span className="antrag-ic" style={{ background: "var(--akzent)", color: "var(--akzent-tinte)" }} aria-hidden="true">?</span>
          <b id={titelId}>{titel}</b>
        </div>
        <div className="frage-b">
          <ul style={{ margin: 0, padding: "var(--sp-2) 0 28px", listStyle: "none", display: "grid", gap: "var(--sp-3)" }} data-cockpit="wie">
            {WIE_PUNKTE.map((p) => <li key={p.titel} style={S.zeile}><span aria-hidden="true" style={S.ic}>{netzIc(p.ic, netzLinienAn(), { solo: true, name: p.ic === "✋" ? "person" : undefined })}</span><span><b>{tt(p.titel)}</b><br />{tt(p.text)}</span></li>)}
          </ul>
          <div aria-hidden="true" data-cockpit-fade="" style={{ position: "sticky", bottom: 0, height: "28px", marginTop: "-28px", pointerEvents: "none",
            background: "linear-gradient(to bottom, transparent, var(--flaeche))" }} />
        </div>
        <div className="m-actions">
          <button ref={ok} type="button" className="btn-prim" onClick={() => onZu()}>{okLabel}</button>
        </div>
      </div>
    </div>
  );
}

/** M9 (03.12) zwilling-was-waere : « Was wäre, wenn? » — trois scénarios, calculés AU CLIC (jamais au rendu), en mémoire : rien
 *  n'est écrit, rien n'est lu de neuf (les modèles, fonctions, dossiers et affectations que l'onglet a déjà). Classes et styles du
 *  Cockpit seulement. Aucun nom de personne : des fonctions. */
function WasWaereKarte({ modelle, funktionen, laufend, zuordnungen, heute, komplett = false, messung = undefined, steuerungRepo = null, lastRepo = null }) {   // M10-A16 (04.12) décision 14 : + lastRepo (T7 AN seulement ; hier : sans)
  const S = stil();   // M9 (05.12) défaut 4 : graisses sous la clé du lot visuel
  const basis = useId();
  const voll = komplett === true;   // M10 (04.12) T9 : clé zwilling:was_waere_komplett_1204 (AUS : false, la carte d'hier)
  const [art, setArt] = useState(null);   // ausfall | ereignis | mehr (T9 AN : + kombi)
  const [ein, setEin] = useState({ funktion: "", ab: "", tage: "10", ereignis: "", ablauf: "", anzahl: "5", ausAb: "", dauer: "frist" });   // T9 : + ausAb, dauer (AUS : jamais montrés)
  const [ergebnis, setErgebnis] = useState(null);
  const [liest, setLiest] = useState(false);   // T9 AN : le verlauf (étapes du moteur) est en lecture
  const motorRef = useRef(undefined);   // T9 AN : le verlauf lu une fois (au premier « Durchspielen » du scénario ①)
  const lastRef = useRef(undefined);   // M10-A16 (04.12) décision 14 : la Höchstlast de T7 lue une fois (au premier « Durchspielen ») ; sans lastRepo : jamais lue (hier : sans)
  const aktiveF = useMemo(() => (Array.isArray(funktionen) ? funktionen : []).filter((f) => f && f.id && !f.archiviert && !f.archiviert_am), [funktionen]);
  const aktiveM = useMemo(() => (Array.isArray(modelle) ? modelle : []).filter((m) => m && m.id && !m.archiviert && !m.archiviert_am), [modelle]);
  const draehte = useMemo(() => (voll ? komplettDraehte() : null), [voll]);   // T9 AN : le câblage en vigueur (liens QE compris sous netz:draht_qe_1202)
  // W-2 R6 : la liste des faits se calcule à l'OUVERTURE du scénario ② seulement (pas à chaque rendu du Cockpit), et le clic la réutilise
  const ketteStart = useMemo(() => (voll ? (art === "ereignis" || art === "kombi") : art === "ereignis") && netzKetteStartAn(), [art, voll]);   // M10 (04.12) lot T2 : clé netz:kette_start_d2_1204 (hier : false) ; T9 AN : aussi pour « kombi »
  const ereignisse = useMemo(() => (voll ? (art === "ereignis" || art === "kombi" ? ereignisListe(modelle, draehte, { ketteStart }) || [] : [])
    : (art === "ereignis" ? ereignisListe(modelle, undefined, { ketteStart }) || [] : [])), [art, modelle, voll, draehte, ketteStart]);
  const setze = (k) => (e) => { setEin((x) => ({ ...x, [k]: e.target.value })); setErgebnis(null); };
  const waehle = (a) => { setArt(a); setErgebnis(null); };
  const rechnenKomplett = async () => {   // T9 AN : au clic seulement ; rien d'écrit ; une seule lecture (le verlauf, déjà lu par la Steuerung)
    const gemeinsam = { modelle, funktionen, zuordnungen, heute, messung, dauerModus: ein.dauer === "gemessen" ? "gemessen" : "frist" };
    if (lastRepo && typeof lastRepo.lesen === "function") {   // M10-A16 (04.12) décision M10 14 : kapazitaet = la Höchstlast enregistrée (T7) dans mehr/ausfall/ereignisKomplett ; illisible : aucune file (hier : sans)
      let kap = lastRef.current;
      if (kap === undefined) { let antwort; try { antwort = await lastRepo.lesen(); } catch { antwort = null; } kap = lastKarte(antwort); if (kap) lastRef.current = kap; }   // M10-A16 décision 14
      if (kap && Object.keys(kap).length) gemeinsam.kapazitaet = kap;   // M10-A16 décision 14
    }
    const ereignisId = ein.ereignis || (ereignisse[0] || {}).id;
    if (art === "ausfall") {
      let motor = motorRef.current;
      if (motor === undefined) {
        setLiest(true);
        try { const v = steuerungRepo && typeof steuerungRepo.verlauf === "function" ? await steuerungRepo.verlauf(28) : null; motor = v && typeof v === "object" && !istFehler(v) ? v : null; } catch { motor = null; }
        if (motor) motorRef.current = motor;   // illisible : « nicht gelesen », relu au prochain clic
        setLiest(false);
      }
      setErgebnis(ausfallKomplett({ ...gemeinsam, laufend, motor, funktionId: ein.funktion || (aktiveF[0] || {}).id, abTag: ein.ab, tage: ein.tage }));
    } else if (art === "ereignis") setErgebnis(ereignisKomplett({ ...gemeinsam, draehte, ereignisId, abTag: ein.ab, ereignisse, ketteStart }));
    else if (art === "kombi") setErgebnis(ereignisKomplett({ ...gemeinsam, draehte, ereignisId, abTag: ein.ab, ereignisse, ketteStart,
      ausfall: { funktionId: ein.funktion || (aktiveF[0] || {}).id, abTag: ein.ausAb, tage: ein.tage } }));
    else if (art === "mehr") setErgebnis(mehrKomplett({ ...gemeinsam, laufend, draehte, ablaufId: ein.ablauf || (aktiveM[0] || {}).id, anzahl: ein.anzahl }));
  };
  const rechnen = () => {
    if (voll) { rechnenKomplett(); return; }
    if (art === "ausfall") setErgebnis(ausfallSzenario({ modelle, funktionen, laufend, zuordnungen, funktionId: ein.funktion || (aktiveF[0] || {}).id, abTag: ein.ab, tage: ein.tage, heute }));
    else if (art === "ereignis") setErgebnis(ereignisSzenario({ modelle, funktionen, ereignisId: ein.ereignis || (ereignisse[0] || {}).id, abTag: ein.ab, heute, ereignisse, ketteStart }));
    else if (art === "mehr") setErgebnis(mehrSzenario({ modelle, funktionen, laufend, ablaufId: ein.ablauf || (aktiveM[0] || {}).id, anzahl: ein.anzahl }));
  };
  const feld = (label, kind) => <label className="tb-feld" style={{ minWidth: 0 }}><span className="tb-feld-label" style={voll ? V9.label : undefined}>{tt(label)}</span>{kind}</label>;   // M10-V5 : libellé en --fw-text sous T9 AN (AUS : aucun attribut, le rendu d'hier)
  const zahlFeld = (k, min, max) => <input className="tb-feld-text" type="number" inputMode="numeric" min={min} max={max} name={`${basis}-${k}`} value={ein[k]} onChange={setze(k)} data-wasw-feld={k}
    {...(k === "ab" ? { placeholder: tt("heute") } : {})} {...(voll ? { style: V9.zahl } : {})} />;   // M10-V5 : sous T9 AN, largeur selon le contenu (AUS : aucun attribut)   // W-2 : « ab » vide = 0 = heute (accepté par M3), dit dans le champ
  const wahl = (k, optionen) => (
    <JosanWahl className="tb-feld-text" name={`${basis}-${k}`} value={ein[k] || (optionen[0] || {}).id || ""} onChange={setze(k)} data-wasw-feld={k}>
      {optionen.map((o) => <option key={o.id} value={o.id}>{o.name || o.text}</option>)}
    </JosanWahl>);
  const zeilen = ergebnis && ergebnis.gueltig ? ergebnis.zeilen : [];
  const TX = voll ? { ...WW, kombi: KT.kombi } : WW;
  const ohneEreignis = (art === "ereignis" || (voll && art === "kombi")) && !ereignisse.length;
  const dauerFeld = () => feld(KT.dauer_label, (
    <JosanWahl className="tb-feld-text" name={`${basis}-dauer`} value={ein.dauer === "gemessen" ? "gemessen" : "frist"} onChange={setze("dauer")} data-wasw-feld="dauer">
      <option value="frist">{tt(KT.dauer_frist)}</option><option value="gemessen">{tt(KT.dauer_gemessen)}</option>
    </JosanWahl>));
  return (
    <div style={S.karte} data-cockpit="was-waere">
      {voll ? <div style={V9.kopf}><span style={V9.ic} aria-hidden="true"><LinienIcon name="ziel" size={20} /></span><h3 style={V9.h}>{tt(WW.titel)}</h3></div>
        : <h3 style={S.h}>{netzIc("🔮 ", netzLinienAn())}{tt(WW.titel)}</h3>}{/* M10-V5 (décision 65) : en-tête premium sous T9 AN ; AUS : celui d'hier */}
      <p className="tb-hinweis" style={voll ? V9.hinweis : { color: "var(--tx-muted)" }}>{tt(WW.was)}</p>
      <div style={voll ? V9.szenarien : { display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", minWidth: 0 }}>
        {(voll ? ["ausfall", "ereignis", "kombi", "mehr"] : ["ausfall", "ereignis", "mehr"]).map((a) => (
          <div key={a} style={{ display: "grid", gap: "var(--sp-1)", alignContent: "start", minWidth: 0 }}>
            {voll ? <button type="button" className={art === a ? "tb-knopf-prim" : "tb-knopf"} style={V9.szenario} aria-pressed={art === a}
              data-wasw-szenario={a} onClick={() => waehle(a)}><LinienIcon name={V9_ICON[a]} size={18} />{tt(TX[a].text)}</button>
              : <button type="button" className={art === a ? "tb-knopf-prim" : "tb-knopf"} style={{ ...S.gross, width: "100%" }} aria-pressed={art === a}
                data-wasw-szenario={a} onClick={() => waehle(a)}>{netzIc(TX[a].ic, netzLinienAn())} {tt(TX[a].text)}</button>}{/* M10-V5 (décision 65) : sous T9 AN, bouton à la hauteur des champs, icône au trait ; AUS : celui d'hier */}
            <p className="tb-hinweis" style={voll ? V9.hinweis : { color: "var(--tx-muted)" }}>{tt(TX[a].unter)}</p>
          </div>
        ))}
      </div>
      {art ? (
        <div style={voll ? V9.form : { ...S.bereich, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", alignItems: "end" }} data-wasw-form={art}>
          {art === "ausfall" ? <>{feld("Welche Funktion fehlt?", wahl("funktion", aktiveF))}{feld("Ab in … Tagen", zahlFeld("ab", 0, WAS_WAERE_MAX_TAGE))}{feld("Wie viele Tage?", zahlFeld("tage", 1, WAS_WAERE_MAX_TAGE))}</> : null}
          {art === "ereignis" && ereignisse.length ? <>{feld("Was passiert?", wahl("ereignis", ereignisse))}{feld("In … Tagen", zahlFeld("ab", 0, WAS_WAERE_MAX_TAGE))}</> : null}
          {art === "ereignis" && !ereignisse.length ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-leer="">{tt(WW.kein_ereignis)}</p> : null}
          {art === "mehr" ? <>{feld("Welcher Ablauf?", wahl("ablauf", aktiveM))}{feld("Wie viele mehr?", zahlFeld("anzahl", 1, WAS_WAERE_MAX_MEHR))}</> : null}
          {voll && art === "kombi" && ereignisse.length ? <>{feld("Was passiert?", wahl("ereignis", ereignisse))}{feld("In … Tagen", zahlFeld("ab", 0, WAS_WAERE_MAX_TAGE))}
            {feld("Welche Funktion fehlt?", wahl("funktion", aktiveF))}{feld("Fehlt ab in … Tagen", zahlFeld("ausAb", 0, WAS_WAERE_MAX_TAGE))}{feld("Wie viele Tage?", zahlFeld("tage", 1, WAS_WAERE_MAX_TAGE))}</> : null}
          {voll && art === "kombi" && !ereignisse.length ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-leer="">{tt(WW.kein_ereignis)}</p> : null}
          {voll && !ohneEreignis ? dauerFeld() : null}
          <button type="button" className="tb-knopf-prim" style={voll ? V9.knopf : { ...S.gross, width: "100%" }} data-wasw-geste="rechnen" disabled={ohneEreignis || (voll && liest)} title={knopfGrundAn() && ohneEreignis ? tt("Kein Ereignis zum Durchrechnen vorhanden") : undefined} onClick={rechnen}>{voll ? <LinienIcon name="chevron" size={18} /> : netzIc("▶ ", netzLinienAn())}{tt(WW.rechnen)}</button>{/* M10-V5 : sous T9 AN, le bouton primaire à la hauteur des champs, l'icône au trait ; AUS : le bouton d'hier */}{/* M10-A1b : UN bouton (props conditionnelles, même rendu) — knopf-grund-1204 compte 4 titres « knopfGrundAn() && … » dans ce fichier */}{/* T9 : ohneEreignis = hier (art ereignis, liste vide) ; + kombi et la lecture en cours sous la clé AN */}
        </div>
      ) : null}
      <div aria-live="polite" aria-atomic="true">
        {ergebnis && !ergebnis.gueltig ? <p className="tb-fehler" data-wasw-fehler="">{tt("Bitte die Angaben prüfen.")}</p> : null}
        {voll && liest ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-liest="">{tt(KT.laedt)}</p> : null}
        {voll && ergebnis && ergebnis.gueltig ? (
          <div style={V9.ergebnis} data-wasw-ergebnis={art}>
            <p style={V9.satz} data-wasw-satz="">{ergebnis.satz}</p>
            {(ergebnis.listen || []).filter((l) => l.zeilen.length).map((l) => (
              <div key={l.art} style={V9.teil} data-wasw-teil={l.art}>
                <h4 style={V9.h4}>{tt(l.titel)}</h4>
                <ul style={V9.liste} data-wasw-liste="">
                  {l.zeilen.slice(0, WAS_WAERE_LISTE).map((z, i) => <li key={i} style={V9.zeile}>{z.text}</li>)}
                </ul>
                {l.zeilen.length > WAS_WAERE_LISTE ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-weitere="">… {tt(WW.weitere)} ({l.zeilen.length - WAS_WAERE_LISTE})</p> : null}
              </div>
            ))}
            {ergebnis.nichtGelesen.length ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-nicht-gelesen="">{tt(WW.nicht_gelesen)}: {ergebnis.nichtGelesen.join(", ")}</p> : null}
            {ergebnis.dauerText ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-dauer="">{ergebnis.dauerText}</p> : null}
            <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(KT.annahme)}</p>
          </div>
        ) : null}
        {!voll && ergebnis && ergebnis.gueltig ? (
          <div style={{ display: "grid", gap: "var(--sp-2)", minWidth: 0 }} data-wasw-ergebnis={art}>
            <p style={S.satz} data-wasw-satz="">{ergebnis.satz}</p>
            {zeilen.length ? <ul style={{ margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)" }} data-wasw-liste="">
              {zeilen.slice(0, WAS_WAERE_LISTE).map((z, i) => <li key={i} style={S.text}>{z.text}</li>)}
            </ul> : null}
            {zeilen.length > WAS_WAERE_LISTE ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-weitere="">… {tt(WW.weitere)} ({zeilen.length - WAS_WAERE_LISTE})</p> : null}
            {ergebnis.nichtGelesen.length ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-wasw-nicht-gelesen="">{tt(WW.nicht_gelesen)}: {ergebnis.nichtGelesen.join(", ")}</p> : null}
            <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(WW.annahme)}</p>
          </div>
        ) : null}<AusfallUebernehmen art={art} ergebnis={ergebnis} funktion={ein.funktion || (aktiveF[0] || {}).id} ab={ein.ab} tage={ein.tage} />
      </div>
    </div>
  );
}

/** M9 (03.12) zwilling-messung : la carte compacte des mesures — une phrase, au plus 4 lignes ; illisible : « nicht gelesen ». */
function MessungKarte({ messung, funktionen }) {
  const S = stil();   // M9 (05.12) défaut 4 : graisses sous la clé du lot visuel
  const sicht = messungSicht(messung, funktionen);
  return (
    <div style={S.karte} data-cockpit="messung">
      <h3 style={{ ...S.h, fontSize: "var(--fs-md)" }}>{netzIc("📏 ", netzLinienAn())}{tt(MESSUNG_TEXT.titel)}</h3>
      {sicht ? <>
        <p style={S.satz} data-messung-satz="">{sicht.satz}</p>
        {sicht.zeilen.length ? <ul style={{ margin: 0, paddingInlineStart: "1.2em", display: "grid", gap: "var(--sp-1)" }} data-messung-liste="">
          {sicht.zeilen.map((z) => <li key={z.text} style={S.text} data-messung-art={z.art}>{z.text}</li>)}
        </ul> : null}
        <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}>{tt(MESSUNG_TEXT.was)}</p>
      </> : <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-messung-nicht-gelesen="">{tt(MESSUNG_TEXT.nicht_gelesen)}</p>}
    </div>
  );
}

/** HF4 (13.12, clé zwilling:digzw_premium_1213) : le repli du contenu expert du Netz (« Das Netz lernt », « Was wäre, wenn? »,
 *  Entlastung, Einstellung testen, Verteilung …) — un seul bouton du kit commun, dans l'emplacement de « Das Netz lernt ». */
function ExpertenFalte({ onAuf }) {
  return (
    <Zp anker="digzw.experten">
      <div>
        <ZpAktion art="leise" data-anker="digzw.experten.auf" aria-expanded="false" onClick={onAuf}>
          {tt("Das Netz lernt, Was wäre, wenn? und weitere Werkzeuge · anzeigen")}
        </ZpAktion>
      </div>
    </Zp>
  );
}
