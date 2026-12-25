// ============================================================
//  PROJEKTE & NACHTRÄGE — l'écran du Projektmanagers (n°108).
//  TROIS ÉTAGES, jamais énorme (exigence explicite) :
//   1 · cartes projets (Kunde · Projekt-Nr · barre de budget · Ampel) ;
//   2 · dans un projet : tableau par PÉRIODE (KW / Monat / Jahr) —
//       pas de liste de Baustellen ;
//   3 · une période DÉPLIÉE montre ses Baustellen (lien Postfach).
//  Le SOLL est einstellbar en détail (budget global, prix par fonction —
//  catalogue par Kunde en défaut —, heures par fonction, matériel,
//  personnel, exigences). Les candidats Nachtrag sortent pré-chiffrés ;
//  l'homme erfasst, reicht ein, la décision du Kunde s'enregistre.
// ============================================================
import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { Fragment, Suspense, useEffect, useMemo, useRef, useState } from "react"; import { standardSatzText } from "../../standardwerte/katalog.js"; import { faul } from "../../../components/FaulerBildschirm.jsx"; import { lnVersandEinstieg, LnVersandSchirm } from "../lnVersand/lnVersandEinstieg.js";   /* M12 (03.12) OF-2, clé ln:mail_ms_1203 */ import { planLaedtNoch, aufPlanLadestand, PLAN_LAEDT_TEXT } from "../../../lib/ladeplan.js";   /* BA-04 · G23 : la lib L-REFUS-8 lue à l'écran */ import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx"; import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js"; import { PJ_BEREICHE, PJ_REITER_LABEL, pjDokuEinstieg } from "../pjBereiche.js"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm, zielSetzen } from "../../suche/ziel.js"; import { projekteSuchQuellen } from "../sucheQuellen.js";   /* SUCHE-MODULE L6 */ import { enteteModellAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js"; import { projektDokuAn } from "../projektDoku1214.js"; const ProjektDokumentation = faul(() => import("./ProjektDokumentation.jsx"), { still: true }); const ProjektDokuModul = faul(() => import("./ProjektDokuModul.jsx"), { still: true });   /* DOK (14.12) : l'onglet « Dokumentation », clé projekte:dokumentation_1214 (AUS : rien monté, rien lu) */   // n°1055 · ui:entete_modell_1123
import { useQuery } from "@tanstack/react-query"; import { premiumAn, mitLvBudget, PROJEKT_PREMIUM_CSS, lvDatenLaden } from "../projektPremium.js"; import { abschlussOffen } from "../projektAbschlussOffen.js"; import { projektZielHoeren } from "../projektZiel1223.js"; import PlanAbMorgen, { NachtragSpur } from "./ProjektSpur1223.jsx"; import { PjpListe, PjpDetailKacheln } from "../projektPremiumKarten.jsx";   /* M3 HOTFIX 08.12 projekte:premium_1208 (AUS = rien) */ import { fixGros3An } from "../../../lib/fixGros31208.js";   /* M3 08.12 gros-3 n°28/29/31 (projekte:fix_gros3_1208, AUS = comme avant) */
import { tt } from "../../../i18n.js"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import { infoProjekteAn } from "../lage1223.js"; import ProjekteLage from "./ProjekteLage.jsx"; import GeleseneZahl from "../../gemeinsam/GeleseneZahl.jsx"; import PlanNichtGelesen from "../../gemeinsam/PlanNichtGelesen.jsx"; import { planWochenFehlen } from "../../../lib/planUngelesen.js"; import { nachtragGruppeAn } from "../nachtragGruppe1223.js"; import { gruppeErfassen } from "../nachtragGruppeGeste1223.js"; import { ProjekteZwillingPanel } from "../../zwillingRegler/verhalten/ProjekteZwilling.jsx"; /* Z1 F5b (13.12) : LV-Hülle vorhergesagt, Nachtrag rechtzeitig, Funktion außerhalb LV beim Planen, clé zwilling:modul_verhalten_1213 (AUS : rien) */  import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // G6 (30.10)
// 04.09.2026, ronde « formatage » : les heures passent par l'autorité de la
// maison — « 0,0 h », jamais « 0.0 h » (format.js, à la suite du n°90).
import { euro, prozent, stunden, stundenStd } from "../../../lib/format.js"; import { ehrlichToast } from "../ehrlichToast1224.js"; import WarteKnopf from "./WarteKnopf.jsx"; import MargeAusRechnungen from "./MargeAusRechnungen.jsx"; import { auftragssumme } from "../auftragssumme1224.js";
import { FUNKTIONEN } from "../../../lib/woche.js"; import { useProjektVorlage, ProjektVorlageNotiz } from "../../zwillingRegler/q6/projektVorlage.js";   // Z1 · Q6 l.166 (13.12) : « Neue Baustelle » übernommen (clé zwilling:q6_konzept_1213 ; AUS : rien)
import { berlinDatum, berlinTag } from "../../../lib/dates.js"; // AUD-D14-007 (04.11.2026) : weekEinsaetze, dayDate, isoDay servaient au seul istRand — il vit dans logic.js (projektIstRand) ; AUD-D14-009 : berlinDatum
import { projekteRepository, PROJEKTE_QK, NACHTRAG_AENDERBAR } from "../repository.js";
import {
  projektIst, budgetStand, budgetHinweis, nachtragKandidaten, behinderungNachtragAn, unbekannteNummern, fnCode, mitIstKorrektur,
  baustellenRegister, baustellenVorschlaegeFuerProjekt,
} from "../logic.js"; import { nachtragTerrainAn } from "../nachtragTerrain.js"; import NachtragTerrainKarte from "./NachtragTerrainKarte.jsx"; import MehrleistungenListe from "./MehrleistungenListe.jsx"; /* M3 · NACHTRAG TERRAIN (08.12.2026), projekte:nachtrag_terrain_1208 (AUS : rien) */ import { zahlDe, projektIstRand, projektIstGemerkt } from "../logic.js"; import { lnIst, lnIstListe, lnStandLesenSicher } from "../useLnStand.js"; import { lnStandMassgeblichAn } from "../lnStandMassgeblich.js";   /* projekte:ln_stand_massgeblich_1211 */ import { sollMaterialAusText, sollMaterialText, schreibGeste } from "../eingabe.js"; import { projektForecast, nachtragNaechste, NACHTRAG_ZAHLUNG_SCHALTER } from "../nachtrag.js"; import NachtragZahlung from "./NachtragZahlung.jsx"; import NachtragNachweis from "./NachtragNachweis.jsx";   /* PN-07, PN-08 */ import { schalterAn } from "../../../data/backendFlag.js"; import { P15_SCHALTER } from "../nachtrag.js"; import { NACHTRAG_TRACKER_SCHALTER, trackerZielOeffnen } from "../einsatzProjekt.js"; /* T51-W1 */   // audit 11.11 ; revue 11.11 (P-15) : l'interrupteur
// §9.3 : le chemin des statuts et la vue d'ensemble vivent ici — une seule
// source pour l'écran et le repository.
import { NACHTRAG_STATUS_WORT, nachtragUebersicht, nachtragErkennen } from "../nachtrag.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
// n°123 : la boîte de la maison — jamais `window.confirm`, invisible en
// WebView native et incapable de dire ce qu'on perd.
import { frage } from "../../../lib/frage.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import TarifFeld from "../../../components/TarifFeld.jsx"; import { kommaText } from "../../../lib/tarifZahl.js"; // EXT-08 : même ligne, les citations par numéro tiennent
import { nachtragEinreichen as befehlNachtragEinreichen } from "../../../lib/befehle.metier.js";   // T51 W3 · E4 : l'alias ; statusSetzen (l.360) en tire `nachtragEinreichen`, et l'appel de la l.407 reste mot pour mot
import MachbarkeitPanel from "./MachbarkeitPanel.jsx"; import LvLosePanel from "./LvLosePanel.jsx"; import TrackerRegister from "./TrackerRegister.jsx"; import TrackerLosWahl from "./TrackerLosWahl.jsx"; import TrackerMengeGenehmigt from "./TrackerMengeGenehmigt.jsx"; import { losPflicht, mengenFuerEntscheid, mengenGenehmigtAnwenden, betragGenehmigtVorschau } from "../trackerStatus.js";   /* T51 W3 (la clé NACHTRAG_TRACKER_SCHALTER : l.25, celle de W1) */ import { istAdmin } from "../../../lib/roles.js"; import { NACHTRAG_MODELL_SCHALTER, modellProjekt } from "../nachtragModell.js"; import { sollLvGruppenAn, sollLvGruppen, sollGesamtLv } from "../sollLvGruppen1212.js"; import SollLvMatrix from "./SollLvMatrix.jsx";   /* 12.12 · projekte:soll_lv_gruppen_1212 */   /* M11 (03.12) : NACHTRAG-MODELL-1203 */ import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   /* M11 04.12 PROJEKT-FORMAT-1204 : icônes du design system */ import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   /* 04.12 (M11) : le tri et le filtre de la liste — Wortlaut 459, pas de liste native */
import { fokusMerken, feldGeaendert, nurGeaendert, zahlWort as zw } from "../feldWert.js"; /* m1/ba-04 (11.11) : revue F2/F5 — on n'écrit que ce que l'on a tapé */ import ZahlFeld from "../../../components/ZahlFeld.jsx"; import ProjektLnListe from "./ProjektLnListe.jsx"; import SchrittZumPlan from "./SchrittZumPlan.jsx"; /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */    /* M9 (03.12) OF-1 Offenbach : le réglage LN du projet, sous ln:projekt_buero_1203 (AUS = rien) */ import ProjektLnModus from "./ProjektLnModus.jsx"; import ProjektAuftrag, { auftragDatenAn, darfVertragsdaten } from "./ProjektAuftrag.jsx"; import { lnProjektBueroAn } from "../../ln/projektBuero.js" /* istAdmin : importé l.36 (train M3 04.12) */; import { PROJEKT_DETAIL_CSS, PjLinie, PjMehr } from "../projektDetailStil.js";   /* M12 hotfix 04.12 */ import { preisLueckeText } from "../preisLuecke.js"; import ProjektStammdaten from "./ProjektStammdaten.jsx"; import { stammdatenAn } from "../projektStammdaten.js"; import KandidatenListe, { AlleZeigen } from "./KandidatenListe.jsx"; import { betreffAnzeige } from "../kandidatenGruppen.js"; import { PN19_SCHALTER } from "../logic.js"; /* P1 23.12 */ import { bautagebuchFuerKandidaten } from "../behinderungKandidaten.js";   /* N3 6.T7 (13.12) : Behinderung → Nachtrag-Kandidat, clé n3:q2_reste_1213 */
const CODES = FUNKTIONEN.map(fnCode);
// 04.09.2026 — la MÊME couleur dit le même degré partout sur cet écran :
// le liseré de la carte (.kf-item), le jeton d'état (.kf-chip) et la jauge
// lisent tous `stand.stufe`. Une seule table, pas trois `? :` recopiés.
const STUFE_FARBE = { ok: "gruen", warnung: "orange", ueber: "rot", offen: "grau", ohne_preis: "orange" };   const PJ_WERT = (x) => (x == null ? -1e15 : x); const PJ_SORT = { titel: (a, b) => String(a.p.titel || a.p.pnr || "").localeCompare(String(b.p.titel || b.p.pnr || ""), "de"), quote: (a, b) => PJ_WERT(b.pStand.gesamt ? b.pStand.quote : null) - PJ_WERT(a.pStand.gesamt ? a.pStand.quote : null), abw: (a, b) => PJ_WERT(b.abwH) - PJ_WERT(a.abwH), offen: (a, b) => b.offenN - a.offenN };   /* R3.4 P1 (ohne_preis) ; 04.12 (M11) : le tri de la liste, sur les chiffres déjà calculés — aucun recalcul */
const STATUS_CHIP = { erfasst: "blau", pruefung: "orange", eingereicht: "orange", genehmigt: "gruen", abgelehnt: "rot", abgerechnet: "blau", storniert: "grau" };
const AKTION_LABEL = { eingereicht: "einreichen", genehmigt: "genehmigt (Kunde)", abgelehnt: "abgelehnt (Kunde)", abgerechnet: "abgerechnet", erfasst: "zurück zu erfasst", pruefung: "zur Prüfung geben", storniert: "stornieren" };   const AKTION_ICON = { eingereicht: "send", genehmigt: "check", abgelehnt: "kreuz", abgerechnet: "euro", erfasst: "zurueck", pruefung: "doc", storniert: "kreuz" }; const NT_PRIMAER = ["genehmigt", "eingereicht", "pruefung", "abgerechnet"];   // AUD-D14-005 (04.11.2026) ; 04.12 (M11) : l'icône de chaque geste (plus de « → ») et l'ordre de l'action principale

/** La barre de budget — verte, ambre à 80 %, rouge au-delà de 100 %. */
// ============================================================
//  12.08 · DÉFAUT n°89 (b) — LA BARRE PLAFONNAIT LE CHIFFRE, PAS SEULEMENT
//  LA BARRE.
//
//  Mesuré en production sur FINALTEST-PROJEKT-001 : budget 600 €, consommé
//  1 750 €. L'écran affichait **« 100 % · Rest: −1150,00 € »**.
//
//  Le `Math.min(100, …)` est juste pour la LARGEUR — une barre ne déborde pas
//  de son cadre. Appliqué au TEXTE, il transformait un dépassement de presque
//  trois fois le budget en « tout juste plein ». Le reste négatif à côté
//  disait la vérité, mais c'est le pourcentage qu'on lit d'abord.
// ============================================================
function BudgetBalken({ stand }) {
  if (!stand.gesamt) return <span className="fns">{tt("Kein Budget gesetzt")}</span>; if (stand.ohnePreis) return <span className="fns" data-anker="projekte.budget.ohne-preis">{tt("Kein Preis hinterlegt — Budgetverbrauch nicht messbar")}</span>; // R3.4 P1 : des heures, aucun prix — « 0 % » mentirait
  // La jauge, elle, arrondit à l'entier depuis toujours — « 83 % », aucun
  // séparateur décimal, donc rien à corriger ici (et le banc du 04.09 tient
  // à ce `title` mot pour mot : on ne le réécrit pas pour le plaisir).
  const pct = Math.round((stand.quote || 0) * 100);
  const breite = Math.min(100, Math.max(0, pct)); // la barre, elle, reste dans son cadre
  // n°114 — quand des avenants ont élargi le cadre, le pourcentage change de
  // dénominateur. On dit alors D'OÙ il vient : un chiffre qui bouge sans
  // raison visible se fait soupçonner, et à juste titre.
  const herkunft = stand.nachtrag
    ? ` (${euro(stand.basis)} + ${euro(stand.nachtrag)} ${tt("genehmigte Nachträge")})` : "";
  return (
    <>
      <div className="pj-balken" title={`${euro(stand.verbraucht)} / ${euro(stand.gesamt)}${herkunft}`}>
        <div className={"pj-fuell " + stand.stufe} style={{ width: breite + "%" }} />
        {/* 04.09.2026, règle (4) de Proprietaire · audit des cadres, point 7 :
            `.pj-balken` a une hauteur fixe de 22 px et `overflow:hidden`.
            La FAMILLE 6 donne l'ellipse — une ellipse sans `title` cache
            le chiffre au lieu de le couper proprement. Le texte entier
            reste donc lisible au survol, comme `DateiVorschau.jsx:51`. */}
        <span className="pj-balken-t" title={`${pct} % · ${tt("Rest")}: ${euro(stand.rest)}`}>{pct} % · {tt("Rest")}: {euro(stand.rest)}</span>
      </div>
      {!!stand.nachtrag && (
        <div className="fns">{tt("Rahmen")}: {euro(stand.gesamt)}{herkunft}</div>
      )}{stand.standard && <div className="fns" data-anker="projekte.budget.standardwert">{standardSatzText(stand.standard)}</div>}
    </>
  );
}

/** n°89 (a) — les heures d'un Ist CORRIGÉ À LA MAIN ne se lisent pas comme
 *  un décompte du plan. Mesuré : « 0 Schichten · 70.0 h » — un compteur de
 *  vacations à zéro à côté de soixante-dix heures, sans un mot. Le drapeau
 *  `korrigiert` existait ; il n'était lu qu'au fond du détail, pas là où la
 *  contradiction se voit. */
function IstKopf({ ist }) {
  return ist.korrigiert
    ? <>✎ {stunden(ist.gesamtStunden)} {tt("(von Hand korrigiert)")} · {zw(ist.schichten, "Schicht im Plan", "Schichten im Plan")}</>
    : <>{zw(ist.schichten, "Schicht", "Schichten")} · {stunden(ist.gesamtStunden)}</>;
}

/** ============================================================
 *  04.09.2026, ronde « formatage » (Proprietaire, 17 h 20, capture de la liste
 *  des huit projets) — « PROJEKTE & NACHTRÄGE (8) doit être mieux formaté ».
 *
 *  Ce qu'on lisait : un titre, « Kein Budget gesetzt » en gris, et tout au
 *  bout de la ligne « 0 Schichten · 0.0 h » — trois informations de rangs
 *  différents sur une seule ligne, un point décimal allemand en moins, et
 *  RIEN d'aligné d'une carte à l'autre : huit lignes de longueurs
 *  différentes, l'œil ne peut comparer aucun projet à son voisin.
 *
 *  La loi de la maison : « un chiffre-clé = SA ligne (grand), son étiquette
 *  au-dessus en petites capitales, sa sous-ligne EN DESSOUS en `.fns` ». Le
 *  bloc de droite la porte — le montant consommé en grand, le décompte des
 *  vacations dessous —, et sa largeur minimale en `ch` met les huit cartes
 *  sur la même colonne. Deux éléments distincts, jamais collés.
 *  ============================================================ */
function ZahlBlock({ gross, klein, titel }) {
  return (
    <span className="pj-zahl tnum" title={titel}>
      <b>{gross}</b>
      <span className="fns">{klein}</span>
    </span>
  );
}

/** Une case de la ligne méta : l'étiquette en petites capitales (`.lbl`),
 *  la valeur en dessous, tabulaire — Budget · Soll · Ist · Abweichung
 *  tombent ainsi les uns sous les autres d'une carte à la suivante. */
function MetaZahl({ label, wert, titel, hinweis = null, hinweisAnker }) {
  return (
    <span className="pj-mz tnum" title={titel}>
      <span className="lbl">{label}</span>
      <b>{wert}</b>{hinweis && <small className="pj-mz-hinweis" data-anker={hinweisAnker}>{hinweis}</small>}
    </span>
  );
}

// 01.10.2026 · S7 — `verf`, `antraege` et `qualis` viennent de l'hôte (App.jsx) :
// ce sont des états de l'application, pas des magasins que ce module lit.
// Absents, ils entrent à `null` dans « Machbarkeit prüfen », qui dit alors
// « nicht gelesen » au lieu de rendre « faisable ».
export default function ProjekteBereich({ data, drole, akteur: akteurName, toast: rohToast, verf = null, antraege = null, qualis = null }) { const toast = useMemo(() => ehrlichToast(rohToast), [rohToast]);   // P1 24.12 : « ✓ » seulement quand le serveur a la saisie
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  // 01.10.2026 · QUI DÉCIDE A UN NOM (Wortlaut 260, n°159).
  //  Cette ligne déduisait l'acteur du PROFIL : « Administrator »,
  //  « Geschäftsführung », sinon « Projektmanager ». Un Nachtrag saisi par le
  //  Teamleiter portait donc `erfasstVon: "Projektmanager"`, et l'écran rendait
  //  « Genehmigt · Geschäftsführung » sur une décision d'argent. Le nom vient
  //  de l'hôte (`unterzeichnerName`, la même source que les zones de signature
  //  de la Phase C), la session est le repli, et `null` vaut mieux qu'un rôle :
  //  `akteurPerson` refuse tout libellé de profil.
  const akteur = akteurPerson(akteurName) || akteurPerson(verlaufAkteur()) || null;
  // §14.2 — deux droits distincts, tous deux dans la matrice : faire
  // avancer un dossier, et TRANCHER (§9.3 : seule la Geschaeftsfuehrung).
  const darfSchreiben = rechteDienst.darf("nachtrag", drole);   // le CIRCUIT Nachtrag (erfassen → Prüfung → eingereicht)
  // 07.11.2026 · AUDIT PJ-01 — DEUX DROITS DE LA MATRICE, DEUX PORTES. Le projet, son budget, son Soll,
  // le catalogue et la Zuordnung des chantiers relèvent de « Projekte & Kataloge » (`projekte` : + statistiker),
  // pas de « Nachträge einreichen ». L'écran ouvrait tout sur `nachtrag` ; le repository gardait tout sur
  // `projekte` (repository.js, fin : les Nachträge passent désormais sous `nachtrag`).
  const darfProjekt = rechteDienst.darf("projekte", drole);
  // §9.3 : « nur die Geschäftsführung entscheidet über einen Nachtrag ».
  // Le Projektmanager prépare et soumet ; il n'accepte pas à la place du client.
  const darfEntscheiden = rechteDienst.darf("nachtrag_entscheiden", drole);

  const q = useQuery({ queryKey: PROJEKTE_QK, queryFn: async () => ({
    projekte: await projekteRepository.liste(),
    nachtraege: await projekteRepository.nachtraege(),
    kataloge: await projekteRepository.kataloge(), ...(lnStandMassgeblichAn() ? { lnStand: await lnStandLesenSicher() } : {}), ...(behinderungNachtragAn() ? { bautagebuch: await bautagebuchFuerKandidaten() } : {}),   /* N3 6.T7 · n3:q2_reste_1213 (AUS : rien lu) */   /* projekte:ln_stand_massgeblich_1211 (AUS : l'objet d'hier) */
  }) }); const prem = premiumAn();   /* M3 HOTFIX 08.12 (premium) : AUCUN hook neuf ici (les bancs « flach » indexent les useState de cet écran) ; la lecture LV vit dans PjpListe / PjpDetailKacheln */
  const projekte = useMemo(() => (q.data && q.data.projekte) || [], [q.data]);
  const nachtraege = useMemo(() => (q.data && q.data.nachtraege) || [], [q.data]);
  const kataloge = useMemo(() => (q.data && q.data.kataloge) || {}, [q.data]);

  const [offenId, setOffenId] = useState(null); const [zeigeArchiv, setZeigeArchiv] = useState(false);   // audit 10.11 (ln m1) : les projets archivés, cachés par défaut
  const [ansicht, setAnsicht] = useState("kw"); const [pjSeg, setPjSeg] = useState("projekte"); const [pjSort, setPjSort] = useState("standard"); const [pjKunde, setPjKunde] = useState(""); const [ntMehr, setNtMehr] = useState({}); const [sollAlle, setSollAlle] = useState(false);   /* int15 #12 : au téléphone, les fonctions vides restent derrière « + Funktion » */   // 03.11 · Ressort Projekte : der Bereich des Etage 1
  const [aufgeklappt, setAufgeklappt] = useState(null); // clé de période dépliée
  const [neuOffen, setNeuOffen] = useState(false);
  const [form, setForm] = useState({ titel: "", kunde: "", pnr: "", shareId: "", sap: "", anrs: "", von: "", bis: "", budget: "" }); const q6Vorlage = useProjektVorlage(setNeuOffen, setForm);   // Z1 · Q6 l.166 : formulaire ouvert, von/bis (AUS : null)
  const [katalogKunde, setKatalogKunde] = useState("");
  const [begruendung, setBegruendung] = useState({}); // ref -> texte
  // n°115 : le motif de la DÉCISION — id du Nachtrag -> texte. Il part dans
  // le `verlauf` et dans l'événement ; sans lui, un refus reste inexplicable.
  const [entscheidGrund, setEntscheidGrund] = useState({}); const [mengenEntwurf, setMengenEntwurf] = useState({});   // T51 W3 · E4 : la Menge genehmigt saisie (sous AN)
  const [registerSuche, setRegisterSuche] = useState("");
  const [registerKunde, setRegisterKunde] = useState(null); // Kunde déplié
  // n°108 : un Nachtrag que la machine ne voit pas — saisie LIBRE.
  const [freiOffen, setFreiOffen] = useState(false);
  const [frei, setFrei] = useState({ betreff: "", menge: "", einheit: "h", betrag: "", begruendung: "" });
  // n°112 : rattacher une Baustelle à la main.
  const [bstNeu, setBstNeu] = useState("");   const [, setLadeTick] = useState(0); useEffect(() => { const ab = aufPlanLadestand(() => setLadeTick((n) => n + 1)); const zu = projektZielHoeren((id) => { setPjSeg("projekte"); setOffenId(id); }); return () => { ab(); zu(); }; }, []); const planLaedt = planLaedtNoch(null, berlinTag(new Date()));   // BA-04 · G23 : une semaine passée encore en chargement → l'Ist peut être trop petit, et l'écran le dit

  const projekt = projekte.find((p) => p.id === offenId) || null; const modell = schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(projekt);   /* M11 : projet du modèle → ni Kandidaten, ni forecast, ni nachtragErkennen, ni registre T51 (aucune donnée supprimée) */
  const katalog = useMemo(() => projekt ? (kataloge[projekt.kunde] || {}) : {}, [projekt, kataloge]);
  const planIst = useMemo(() => projekt ? lnIst(projektIst({ weeks, projekt, katalogKunde: katalog, heute: berlinTag(new Date()) }), q.data && q.data.lnStand, { weeks, projekt, katalogKunde: katalog, heute: berlinTag(new Date()) }) : null,   /* ln_stand_massgeblich_1211 : AUS → projektIst tel quel */
    [weeks, projekt, katalog, q.data]);
  // n°109 : le plan propose, la réalité corrige — tout ce qui chiffre
  // (budget, candidats, en-têtes) suit la valeur CORRIGÉE.
  const ist = useMemo(() => planIst ? mitIstKorrektur(planIst, projekt, katalog) : null,
    [planIst, projekt, katalog]);
  const projektNachtraege = useMemo(() => nachtraege.filter((n) => projekt && n.projektId === projekt.id)
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts))), [nachtraege, projekt]);   /* SUCHE-MODULE L6 : même projet → l'événement ; autre projet (ou la liste) → l'écran change et SA barre prend la cible au montage. */ const suchKopf = <SucheKopf modulId="projekte" beimZiel={(z) => { trackerZielOeffnen(z, { an: schalterAn(NACHTRAG_TRACKER_SCHALTER), setPjSeg, setOffenId }); }} quellen={projekteSuchQuellen({ projekte, nachtraege, label: { status: (x) => tt(NACHTRAG_STATUS_WORT[x] || x) }, oeffnen: (k, pid) => { const ziel = pid || null; setPjSeg("projekte"); if (ziel === offenId) zuSchirm("projekte", k, { aktuelleView: "projekte" }); else { setOffenId(ziel); zielSetzen("projekte", k); } } })} views={["projekte"]} view="projekte" label={tt("Projekte durchsuchen")} platzhalter={tt("Projekt, Kunde, Nummer oder Nachtrag suchen")} kurz={tt("Projekte durchsuchen")} />;
  // n°114 : le cadre du jour, avenants accordés compris — pas celui du
  // premier jour. Sans eux, l'écran criait « dépassé » sur un projet que le
  // client venait justement d'élargir.
  const stand = useMemo(() => projekt ? budgetStand(prem ? mitLvBudget(projekt) : projekt, ist, projektNachtraege) : null,
    [projekt, ist, projektNachtraege, prem]);   /* premium (1) : AN → le cadre d'un projet à LV = Σ Preis × Menge LV */
  // 04.09.2026, ronde « formatage » : le Soll de la Maßnahme en heures — la
  // somme des heures commandées par fonction. `null` quand RIEN n'est saisi :
  // l'écran écrit alors « — ». « 0,0 h » affirmerait qu'on a commandé zéro
  // heure, ce qui n'est pas la même chose que « on ne sait pas encore ».
  const sollGesamtH = useMemo(() => { const lvSoll = sollGesamtLv(projekt); if (lvSoll !== undefined) return lvSoll;   /* 12.12 · projekte:soll_lv_gruppen_1212 (AUS : undefined, hier) */
    const v = Object.values((projekt && projekt.sollStunden) || {}).filter((x) => x != null && x !== "");
    return v.length ? v.reduce((s, x) => s + (+x || 0), 0) : null;
  }, [projekt]);
  const sollLv = useMemo(() => projekt && sollLvGruppenAn() ? sollLvGruppen(projekt, { codes: FUNKTIONEN.map(fnCode) }) : null, [projekt]); /* 12.12 · projekte:soll_lv_gruppen_1212 (AUS : null) */ const kandidaten = useMemo(() => projekt && !modell
    ? nachtragKandidaten({ projekt, ist, katalogKunde: katalog, vorhandene: nachtraege, ...(q.data && q.data.bautagebuch ? { bautagebuch: q.data.bautagebuch } : {}) }) : [],   /* N3 6.T7 : AUS → q.data sans bautagebuch, l'appel d'hier */
    [projekt, ist, katalog, nachtraege, modell, q.data]);
  // n°116 : le budget se PILOTE, il ne se facture pas. L'alerte vit à côté de
  // la barre — là où on lit déjà le budget — et non dans une liste dont chaque
  // ligne porte un bouton « Als Nachtrag erfassen ».
  const budgetWarnung = useMemo(() => projekt
    ? budgetHinweis({ projekt: prem ? mitLvBudget(projekt) : projekt, ist, nachtraege: projektNachtraege }) : null,
    [projekt, ist, projektNachtraege, prem]);
  const vorschlaege = useMemo(() => unbekannteNummern({ weeks, projekte }), [weeks, projekte]);
  // n°108 : le REGISTRE — toutes les Baustellen classées Kunde → Nummern.
  const register = useMemo(() => baustellenRegister({ weeks }), [weeks]);
  // §9.3 — deux faits que `projektIst` ne rend pas : jusqu'à QUAND on a
  // réellement travaillé, et COMBIEN de personnes distinctes. Sans eux,
  // « prolongation » et « personnel en plus » resteraient muets.
  // AUD-D14-007 (04.11.2026) : la règle d'appartenance de `projektIst` (logic.js projektIstRand) —
  // un projet sans Baustelle ne ramasse plus TOUT le plan.
  const istRand = useMemo(() => projektIstRand({ weeks, projekt, heute: berlinTag(new Date()) }), [weeks, projekt]);
  const registerGefiltert = useMemo(() => {
    const s = registerSuche.trim().toLowerCase();
    if (!s) return register;
    return register.map((g) => ({ ...g,
      eintraege: g.eintraege.filter((e) =>
        [g.kunde, ...(e.namen || []), ...(e.pnrs || []), ...(e.anrs || []), ...(e.saps || []), ...(e.shareIds || [])]
          .some((x) => String(x || "").toLowerCase().includes(s))) }))
      .filter((g) => g.eintraege.length);
  }, [register, registerSuche]);
  const kunden = useMemo(() => [...new Set([...Object.keys(kataloge), ...projekte.map((p) => p.kunde)].filter(Boolean))].sort(), [kataloge, projekte]);
  // n°112 : les Vorschläge du projet + toutes les Baustellen du plan (saisie manuelle).
  const bstVorschlaege = useMemo(() => projekt
    ? baustellenVorschlaegeFuerProjekt({ weeks, projekt }) : [], [weeks, projekt]);
  const alleBaustellen = useMemo(() =>
    [...new Set(register.flatMap((g) => g.eintraege.flatMap((e) => e.namen || [])))].sort(), [register]);
  const uebernehmen = async (c) => {
    try {
      await projekteRepository.aendern(projekt.id, (p) => ({
        anrs: [...new Set([...(p.anrs || []), ...(c.anrs || [])])],
        baustellen: [...new Set([...(p.baustellen || []), ...(c.namen || [])])],
      }), akteur);
      toast && toast(tt("Baustelle übernommen ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const anlegen = async (vor) => {
    try {
      const f = vor ? { titel: vor.baustelle || "", kunde: vor.kunde || "", pnr: vor.pnr || "",
        anrs: vor.anr ? [vor.anr] : [] } : { ...form, anrs: form.anrs.split(",").map((x) => x.trim()).filter(Boolean) };
      const neu = await projekteRepository.anlegen(f, akteur);
      setNeuOffen(false); setForm({ titel: "", kunde: "", pnr: "", shareId: "", sap: "", anrs: "", von: "", bis: "", budget: "" });
      setOffenId(neu.id);
      // BUGS-947 · S185-7 — ET QUAND RIEN N'A ÉTÉ CRÉÉ, ON LE DIT. La porte
      // reconnaît le double clic (même titre, même Projekt-Nr, même Kunde,
      // écrit à l'instant) et rend le projet qui existe déjà. L'écran
      // annonçait quand même « Projekt angelegt ✓» : il ouvrait un projet
      // déjà là en faisant croire qu'il venait de naître.
      toast && toast(neu && neu.schonVorhanden
        ? tt("Dieses Projekt gibt es schon — es wird geöffnet, nichts wurde neu angelegt.")
        : tt("Projekt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  // Lot 522 : un champ COMPOSÉ (zeitraum, budget, sollStunden, preise,
  // istKorrektur, les listes de Zuordnung) se passe en fonction `(p) => …`,
  // lue par le repository sur le projet COURANT du magasin, jamais sur le
  // `projekt` de ce rendu : deux blurs rapprochés écrivaient l'un sur l'autre.
  const sollSetzen = async (patch) => {
    // audit 11.11 : rend true quand c'est ÉCRIT — l'appelant ne dit « ✓ » que là (eingabe.js, schreibGeste).
    return schreibGeste(() => projekteRepository.aendern(projekt.id, patch, akteur), toast);
  };
  // ============================================================
  //  04.09.2026, règle (1) de Proprietaire · audit A1-13 — LE « × » QUI
  //  DÉPLAÇAIT UN BUDGET SANS UN MOT.
  //
  //  Les deux croix de « BAUSTELLEN DES PROJEKTS » appelaient `sollSetzen`
  //  EN DIRECT : un clic distrait sur une puce large de trois caractères
  //  retirait une A-Nr ou une Baustelle du Projekt. Ce n'est pas un
  //  affichage : `projektIst` et `budgetStand` lisent CETTE liste. Le
  //  chiffre d'affaires et les coûts de la Zuordnung retirée cessent
  //  aussitôt de compter dans le budget et dans le forecast des Nachträge —
  //  la jauge saute, et rien ne dit pourquoi.
  //
  //  La doctrine du 04.09 nomme « Zuordnung » ; l'acte est très important
  //  sans être irréversible (on ré-attache d'un clic, juste en dessous) :
  //  la question est due, le mot d'irréversibilité ne l'est pas.
  // ============================================================
  const zuordnungEntfernen = async (was, name, patch) => {
    const a = await frage({
      titel: tt("Zuordnung aus dem Projekt entfernen?"),
      text: `${tt(was)} ${name} — ${projekt.titel || projekt.pnr || projekt.id}`,
      details: tt("Erlöse und Kosten dieser Zuordnung zählen danach nicht mehr zum Projekt-Budget.") + "\n"
        + tt("Rückgängig: unten wieder zuordnen — die Baustelle selbst bleibt bestehen."),
      gefahr: true, okLabel: tt("Zuordnung entfernen"),
    });
    if (!a) return;
    const ok = await sollSetzen(patch);
    if (ok) toast && toast(tt("Zuordnung entfernt ✓"));
  };
  /** n°123 — la porte de sortie d'une Maßnahme.
   *
   *  On NOMME le projet et ce qu'il emporte (ses Nachträge), on exige le mot
   *  LÖSCHEN comme pour une Baustelle, et on demande le MOTIF — que le
   *  repository réclame déjà et qui part au Verlauf. Une suppression sans
   *  raison consignée est une trace qui ne sert à personne six mois plus tard.
   *
   *  Ce qui NE part pas : les Baustellen du projet. Un chantier existe
   *  indépendamment de la Maßnahme qui le regroupe — c'est la leçon du n°121,
   *  où confondre les deux aurait détruit ce que personne n'avait demandé. */
  const projektLoeschen = async () => {
    const nomme = projekt.titel || projekt.pnr || projekt.id;
    const a = await frage({
      titel: tt("Projekt wirklich löschen?"), text: nomme, gefahr: true,
      // 04.09.2026, règle (1) de Proprietaire · audit A2-37 : « le plus proche de
      // la conformité de toute l'app — il manque littéralement une phrase ».
      // `projekteRepository.loeschen` n'a pas de Papierkorb (audit §0.3) :
      // le projet et ses Nachträge ne reviennent pas. La ligne du Verlauf
      // dit qu'on gardera la TRACE de l'acte, pas la Maßnahme.
      details: `${projektNachtraege.length} ${tt("Nachtrag/Nachträge")} · `
        + `${(projekt.baustellen || []).length} ${tt("zugeordnete Baustelle(n) bleiben bestehen")}\n\n`
        // AUD-D14-006 (04.11.2026) : le retrait est annoncé, le serveur dépose projet et Nachträge au Papierkorb (20261104070000).
        + tt("Das Projekt und seine Nachträge kommen in den Papierkorb — Administrator und Geschäftsführung können sie wiederherstellen.") + "\n"
        + tt("Die Löschung wird im Verlauf protokolliert."),
      wort: tt("LÖSCHEN"), okLabel: tt("OK, löschen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, platzhalter: tt("z. B. Testdaten") },
    });
    if (!a || !a.ok) return;
    try {
      await projekteRepository.loeschen(projekt.id, akteur, a.text);
      setOffenId(null); setAufgeklappt(null);
      toast && toast(tt("Projekt gelöscht ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  }; const projektArchivieren = async () => { const zurueck = !!projekt.archiviert; const offen = zurueck ? [] : abschlussOffen({ projekt, weeks, nachtraege, lvDaten: await lvDatenLaden().catch(() => null), heute: berlinTag(new Date()) }); const a = await frage({ titel: tt(zurueck ? "Projekt aus dem Archiv holen?" : "Projekt archivieren?"), text: projekt.titel || projekt.pnr || projekt.id, details: (offen.length ? `${tt("Noch offen")}:\n${offen.map((x) => "· " + x).join("\n")}\n\n` : "") + tt(zurueck ? "Das Projekt erscheint wieder in der Liste, sein LV-Alarm läuft wieder." : "Das Projekt verschwindet aus der Liste und sein LV-Alarm schweigt. Nichts wird gelöscht — „Archiv anzeigen“ holt es zurück."), okLabel: tt(zurueck ? "Zurückholen" : "Archivieren"), gefahr: !zurueck }); if (!a) return; try { await projekteRepository.aendern(projekt.id, zurueck ? { archiviert: false, archiviertAm: null, archiviertVon: null } : { archiviert: true, archiviertAm: new Date().toISOString(), archiviertVon: akteur || null }, akteur); if (!zurueck) { setOffenId(null); setAufgeklappt(null); } toast && toast(tt(zurueck ? "Projekt zurückgeholt ✓" : "Projekt archiviert ✓")); } catch (e) { toast && toast(e.message, "err"); } };   // audit 10.11 (ln m1, décision Proprietaire) : archiver CACHE, ne supprime jamais, et se défait
  const erfassen = async (k) => {
    try {
      const n = await projekteRepository.nachtragErfassen({ projektId: projekt.id, ref: k.ref, typ: k.typ,
        betreff: k.betreff, menge: k.menge, einheit: k.einheit, betrag: k.betrag,
        begruendung: begruendung[k.ref] || "" }, akteur);
      // S186-7 : même règle que le projet — un doublon reconnu se dit.
      toast && toast(n && n.schonVorhanden
        ? tt("Dieser Nachtrag ist schon erfasst — es wurde kein zweiter angelegt.")
        : tt("Nachtrag erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const ntLaeuft = useRef({}); const statusSetzenEinmal = async (n, s) => { if (!fixGros3An()) return statusSetzen(n, s); if (ntLaeuft.current[n.id]) return; ntLaeuft.current[n.id] = true; try { await statusSetzen(n, s); } finally { delete ntLaeuft.current[n.id]; } };   /* gros-3 n°29 : un pas par Nachtrag à la fois (double appui) */ const statusSetzen = async (n, status) => {
    // §14.1 : l'écran ne fait que proposer les pas possibles — la commande
    // vérifie le droit, le circuit, et dit ce que le pas entraîne.
    // n°115 : …et le MOTIF part avec. La commande refuse une Ablehnung sans
    // lui ; le message revient par le `catch` et s'affiche tel quel.
    const notiz = (entscheidGrund[n.id] || "").trim(); let rechnungNr = ""; const mengenGenehmigt = status === "genehmigt" && schalterAn(NACHTRAG_TRACKER_SCHALTER) ? mengenFuerEntscheid(n, mengenEntwurf[n.id]) : null; if (mengenGenehmigt) { try { mengenGenehmigtAnwenden(n, mengenGenehmigt); } catch (e) { toast && toast(e.message, "err"); return; } } const nachtragEinreichen = mengenGenehmigt ? (a) => befehlNachtragEinreichen({ ...a, mengenGenehmigt }) : befehlNachtragEinreichen;   /* T51 W3 · E4 : AUS = null → la commande telle quelle, le pas d'aujourd'hui ; AN → la même commande, avec les Mengen */   // audit 10.11 (ln M4) : la Rechnungs-Nr. du pas « abgerechnet »
    // ============================================================
    //  04.09.2026 — DÉCISION DE LA SESSION (audit §F) : les décisions non
    //  destructrices mais IMPORTANTES, prises d'un clic direct avec motif,
    //  reçoivent aussi la question « Bist du sicher ? ».
    //
    //  Ici la porte est celle du Kunde : « genehmigt » fait entrer le montant
    //  du Nachtrag dans l'Erlös du projet (§9.3 — « Erlös seulement si
    //  genehmigt »), « abgelehnt » le retire, et « abgerechnet » ferme la
    //  ligne. Trois boutons `.btn-ghost sm` alignés côte à côte, à la souris
    //  comme au pouce : la voisine du bouton qu'on visait décide des milliers
    //  d'euros. On NOMME donc le Nachtrag et son MONTANT avant le geste.
    //
    //  Le mot d'irréversibilité n'est dû qu'à « abgerechnet » : c'est le seul
    //  statut d'où `NACHTRAG_UEBERGANG` (nachtrag.js:145) ne repart nulle
    //  part. Un refus se retravaille (l.144), un accord s'abrègne encore.
    //  Le motif n'est PAS redemandé ici — il est déjà saisi dans le champ
    //  « Grund der Entscheidung » juste au-dessus ; la boîte le RELIT, pour
    //  qu'on voie partir ce qu'on a écrit, et la commande refuse toujours
    //  une Ablehnung sans lui (n°115).
    // ============================================================
    if (status === "genehmigt" || status === "abgelehnt" || status === "abgerechnet" || status === "storniert") {
      const wirkung = status === "genehmigt"
        ? tt("Der Betrag zählt danach zum Erlös des Projekts — Budget-Rahmen und Rentabilität ändern sich.")
        : status === "abgelehnt"
          ? tt("Der Betrag zählt nicht zum Erlös. Ein abgelehnter Nachtrag lässt sich später wieder zur Prüfung geben.")
          : status === "storniert" ? tt("Der Nachtrag wird storniert: er zählt nicht mehr als Forderung und hat keinen weiteren Schritt. Der Grund steht im Verlauf.") : tt("Dieser Schritt ist endgültig: ein abgerechneter Nachtrag hat keinen weiteren Schritt mehr.");
      const sicher = await frage({
        titel: tt("Bist du sicher?"),
        text: `${n.nr} · ${betreffAnzeige(n.betreff) || tt(n.typLabel || n.typ)} — ${+n.betrag > 0 ? euro(n.betrag) : tt("Betrag fehlt")}`,
        // 17.09.2026 — la boîte relisait le motif pour les TROIS pas. Or le
        // champ « Grund der Entscheidung » n'est rendu qu'en face d'un
        // genehmigt/abgelehnt offert (l.1035) : au pas « abgerechnet » il est
        // toujours vide, et la boîte de la facturation parlait donc chaque
        // fois d'une Ablehnung qui n'est pas à l'ordre du jour. Le motif écrit
        // se montre toujours ; le rappel de l'obligation ne se dit que là où
        // la porte l'exige vraiment.
        details: (mengenGenehmigt ? `${tt("Betrag genehmigt netto")}: ${euro(betragGenehmigtVorschau(n, mengenGenehmigt))} (${tt("beantragt")}: ${euro(n.betrag)})\n\n` : "") + wirkung   /* T51 W3 · E4 (AN) : le montant ACCORDÉ ; AUS : mengenGenehmigt = null, la boîte d'aujourd'hui */
          + (notiz ? `\n\n${tt("Grund der Entscheidung")}: ${notiz}`
            : status === "abgerechnet" ? ""
              : "\n\n" + tt("Kein Grund eingetragen — bei einer Ablehnung verlangt ihn die Tür.")),
        gefahr: status !== "genehmigt",
        okLabel: tt(AKTION_LABEL[status] || status), ...(status === "abgerechnet" ? { eingabe: { label: tt("Rechnungs-Nr. (Pflicht)"), pflicht: true } } : {}),   // audit 10.11 (ln M4) : le lien Nachtrag → facture
      });
      if (!sicher) return; if (status === "abgerechnet") { if (!sicher.ok) return; rechnungNr = String(sicher.text || "").trim(); }   // avec `eingabe`, la boîte rend { ok, text }
    }
    try {
      const { auswirkungen } = await nachtragEinreichen({ nachtrag: n, status, akteur, drole, notiz, rechnungNr });
      const erloes = auswirkungen.find((a) => a.was === "erloes");
      toast && toast(tt("Gespeichert ✓") + (erloes ? " · " + tt(erloes.text) : ""));
      setEntscheidGrund((g) => ({ ...g, [n.id]: "" })); if (mengenGenehmigt) setMengenEntwurf((g) => ({ ...g, [n.id]: undefined }));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const pdf = async (n) => {
    try {
      const { nachtragDokument } = await import("../export.js");
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(nachtragDokument({ projekt, nachtrag: n }));
      toast && toast(tt("PDF exportiert"));
    } catch (e) { toast && toast(e.message || tt("Export fehlgeschlagen"), "err"); }
  };
  const projektPdf = async () => {
    try {
      const { projektDokument } = await import("../export.js");
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(projektDokument({ projekt, ist, budget: stand, ansicht }));
      toast && toast(tt("PDF exportiert"));
    } catch (e) { toast && toast(e.message || tt("Export fehlgeschlagen"), "err"); }
  };

  // ============ ÉTAGE 1 — les cartes projets ============
  const pjListe = lnVersandEinstieg(PJ_BEREICHE, PJ_REITER_LABEL, drole); pjDokuEinstieg(pjListe); /* DOK (14.12) : + onglet « Dokumentation » sous projekte:dokumentation_1214 (AUS = rien) */ /* M12 (03.12) OF-2 (AUS = mêmes listes) */ useModulBandMelden("projekte", enteteModellAn() ? { bereiche: pjListe.bereiche, aktiv: bereichVonSeg(pjListe.bereiche, pjSeg, "projekte"), onWahl: (x) => { setOffenId(null); setAufgeklappt(null); setPjSeg(x); } } : null);   /* n°1055 : sous AN, les Bereiche passent dans la bande du Ressort */ if (!projekt) { const pjGruppe = bereichVonSeg(pjListe.bereiche, pjSeg, "projekte"); const archivIds = new Set(projekte.filter((p) => p.archiviert).map((p) => p.id)); const offenAlle = nachtraege.filter((n) => ["erfasst", "pruefung", "eingereicht"].includes(n.status)); const nOffen = offenAlle.filter((n) => !archivIds.has(n.projektId)).length; const nOffenArchiv = offenAlle.length - nOffen;   /* revue 11.11 (P-18, TRANCHÉ) : le Kopf compte les Nachträge des projets de la LISTE ; ceux des projets archivés restent dits (« … im Archiv »), jamais tus */ const nOhne = darfProjekt ? vorschlaege.length : 0; return (
    <div className={"kf-lt stk rf-qm-projekte" + (prem ? " pjp" : "")} data-pj-zentrale="ja" data-pj-gruppe={pjGruppe}>{q.data && <ProjekteZwillingPanel projekte={projekte} nachtraege={nachtraege} weeks={weeks} kataloge={kataloge} oeffnen={setOffenId} />}{q.data && infoProjekteAn() && pjGruppe === "projekte" && <ProjekteLage projekte={projekte} nachtraege={nachtraege} weeks={weeks} kataloge={kataloge} unbekannt={vorschlaege} planLaedt={planLaedt} oeffnen={setOffenId} register={() => setPjSeg("register")} />}{prem && <style>{PROJEKT_PREMIUM_CSS}</style>}{enteteModellAn() ? null : <><ModulKopf anker="projekte" ueber={tt("Ressort")} titel="Projekte" satz={q.isSuccess ? [`${projekte.length} ${tt(projekte.length === 1 ? "Projekt" : "Projekte")}`, `${nOffen} ${tt(nOffen === 1 ? "Nachtrag offen" : "Nachträge offen")}${nOffenArchiv ? ` (+${nOffenArchiv} ${tt("im Archiv")})` : ""}`, `${register.length} ${tt(register.length === 1 ? "Kunde im Register" : "Kunden im Register")}`].join(" · ") : tt("Wird geladen …")} kennzahl={q.isSuccess ? { wert: nOffen, label: "Nachträge offen" } : null} aktionen={[darfProjekt && { text: `${tt("Neues Projekt")} →`, onClick: () => { setPjSeg("projekte"); setNeuOffen(true); }, anker: "projekte.kopf-neu" }, { text: tt("Baustellen-Register"), art: "ghost", onClick: () => setPjSeg("register"), anker: "projekte.kopf-register" }]} /><ModulBereiche anker="projekte" bereiche={pjListe.bereiche} aktiv={pjGruppe} zahlen={{ projekte: nOffen, register: nOhne }} onWahl={(x) => setPjSeg(x)} reiterLabel={pjListe.reiter} /></>}{suchKopf}
      <section className="sec" data-pj-haupt="liste">
        <div className="sec-h"><span className="sec-n">{secIkone("📁")}</span>
          <span className="sec-t" data-pj-karte={pjGruppe}>{pjGruppe === "projekte" ? <>{tt("PROJEKTE & NACHTRÄGE")} ({q.data ? <GeleseneZahl n={projekte.filter((p) => !p.archiviert).length} quelle={["state:projekte"]} /> : "…"})</> : tt((pjListe.bereiche.find((b) => b.id === pjGruppe) || {}).titel || "Projekte").toUpperCase()}</span>{pjGruppe === "projekte" && projekte.some((p) => p.archiviert) && <button type="button" className="btn-ghost sm no-print" data-anker="projekte.archiv-anzeigen" aria-pressed={zeigeArchiv} onClick={() => setZeigeArchiv((x) => !x)}><LinienIcon name="box" size={16} />{tt(zeigeArchiv ? "Archiv ausblenden" : "Archiv anzeigen")} ({projekte.filter((p) => p.archiviert).length})</button>}
          {/* `.sec-act` porte déjà le `margin-left:auto` et la marge de droite
              de tous les en-têtes de la maison — un `style` en pixels de plus
              ne faisait que redire, moins bien, ce que la feuille sait. */}
          {darfProjekt && pjGruppe === "projekte" && <div className="sec-act no-print">
            <button className="btn-ghost sm"
              onClick={() => setNeuOffen(!neuOffen)} aria-label={tt("Neues Projekt")}><LinienIcon name="plus" size={16} /><span className="pj-knopf-t">{tt("Neues Projekt")}</span></button></div>}
        </div>
        <div className="sec-b">
          {/* 04.12 (int15 #18) : l'aide « So funktioniert's » vit dans la barre d'outils de la liste, à droite — plus seule au milieu d'un vide */}
          {/* 14.10.2026, ANC3 — `pm-projekt-anlegen` (7 cit.) nomme « le bouton
              Neues Projekt, les champs du formulaire (Kunde, Projekt-Nr.,
              A-Nummern, Share-ID, SAP-Nr., von, bis, Budget) ET son Anlegen ».
              Une ancre nomme UN élément (banc n°467 ④) : c'est la feuille qui
              tient les champs ET le bouton « Anlegen » qui la porte. Le bouton
              « ➕ Neues Projekt » n'est que son interrupteur — il ne rend cette
              feuille visible que quand `neuOffen`, et c'est elle que la fiche
              décrit par le détail. */}
          {neuOffen && q6Vorlage ? <ProjektVorlageNotiz v={q6Vorlage} /> : null}{neuOffen && <div className="fgrid no-print pj-abstand" data-pj-teil="projekte" data-anker="pm-projekt-anlegen">
            <label>{tt("Titel (Maßnahme)")}
              <input className="inp" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} /></label>
            <label>{tt("Kunde")}
              <input className="inp" list="pj-kunden" value={form.kunde} onChange={(e) => setForm({ ...form, kunde: e.target.value })} /></label>
            <datalist id="pj-kunden">{kunden.map((k) => <option key={k} value={k} />)}</datalist>
            <label>{tt("Projekt-Nr.")}
              <input className="inp" value={form.pnr} onChange={(e) => setForm({ ...form, pnr: e.target.value })} /></label>
            <label>{tt("A-Nummern (Komma)")}
              <input className="inp" value={form.anrs} onChange={(e) => setForm({ ...form, anrs: e.target.value })} /></label>
            <label>{tt("Share-ID (FWD)")}
              <input className="inp" value={form.shareId} onChange={(e) => setForm({ ...form, shareId: e.target.value })} /></label>
            <label>{tt("SAP-Nr. (FWD)")}
              <input className="inp" value={form.sap} onChange={(e) => setForm({ ...form, sap: e.target.value })} /></label>
            <label>{tt("von")}
              <DatumFeld className="inp" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
            <label>{tt("bis")}
              <DatumFeld className="inp" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
            <label>{tt("Budget (€, vom Kunden)")}
              <ZahlFeld className="inp" geld min={0} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></label>
            <div className="fakt">
              <button className="btn-ghost sm" onClick={() => setNeuOffen(false)}>{tt("Abbrechen")}</button>
              <WarteKnopf onClick={() => anlegen(null)} {...(fixGros3An() && !form.titel.trim() && !form.pnr.trim() ? { disabled: true, title: tt("Titel oder Projekt-Nr angeben") } : {})}>{tt("Anlegen")}</WarteKnopf>
            </div>
          </div>}
          {!projekte.length && !neuOffen && <div data-pj-teil="projekte">{
            (q.isError ? <LeseFehlerHinweis fehler onErneut={() => q.refetch()} className="hint" text={tt("Die Projekte konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")} /> : q.isLoading ? <div className="hint" aria-busy="true">{tt("Wird geladen …")}</div> : nichtAllesGeladen(["state:projekte"]) ? <LeseFehlerHinweis fehler quelle="state:projekte" className="hint" text={tt("Die Projekte konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")} /> : <div className="hint">{tt(darfProjekt ? "Noch kein Projekt — oben anlegen, oder unten aus den Nummern des Plans übernehmen." : "Noch kein Projekt angelegt.")}</div>)}</div>}{/* P019-F5 (11.11) : sans le droit `projekte`, ni « Anlegen » ni « übernehmen » — la phrase ne promet pas un geste absent */}
          {/* ============================================================
              04.12.2026 (M11, PROJEKT-FORMAT-1204) — LA LISTE DES PROJETS,
              UNE LIGNE PAR PROJET. Ce que M3 a vu : des cartes hautes, des
              jetons à emoji, quatre cases empilées sous le titre ; huit
              projets ne tenaient pas dans l'écran. La rangée dit, de gauche
              à droite : le titre et sa méta (Kunde · Projekt-Nr.), l'état
              (Nachträge offen, genehmigt, korrigiert), le budget en barre
              fine (ou « Budget fehlt »), Soll · Ist · Abweichung en colonnes
              tabulaires, le chevron. Au téléphone la même rangée devient une
              carte (projektFormat.js ⑤). Les CHIFFRES sont ceux d'hier :
              même `projektIstGemerkt`, même `budgetStand`, même liseré
              (STUFE_FARBE) — seul l'ordre peut changer, à la demande, par
              le tri et le filtre Kunde au-dessus de la liste.
              Le tri « Standard » garde l'ordre d'hier (celui du magasin) ;
              le filtre Kunde ne retire que de la VUE, jamais du compte de
              l'en-tête (« 2 Projekte · … » compte toujours tout). Le texte
              d'aide n'est plus un pavé permanent au-dessus de la liste :
              il vit replié dans « So funktioniert's » (details/summary),
              ouvert d'un clic, lu par les lecteurs d'écran comme avant.
              Plus d'emoji (📋 ⚖ ✓ ✎ ⏳) : des mots et les jetons de la
              maison ; plus de cadre qui défile dans la page (la borne
              --h-lange-liste ne s'applique plus à cette section, ⑤).
              ============================================================ */}
          <div className="kf-lt-akt pj-liste-werkzeug no-print" data-pj-teil="projekte" data-testid="pj-liste-werkzeug">{projekte.length > 1 && <>
            <label className="pj-lw-feld"><span className="lbl">{tt("Sortieren")}</span>
              <JosanWahl className="inp" lesen value={pjSort} onChange={(e) => setPjSort(e.target.value)} data-testid="pj-sortieren">
                <option value="standard">{tt("Standard")}</option><option value="titel">{tt("Name")}</option><option value="quote">{tt("Budgetverbrauch")}</option><option value="abw">{tt("Abweichung")}</option><option value="offen">{tt("Offene Nachträge")}</option></JosanWahl></label>
            <label className="pj-lw-feld"><span className="lbl">{tt("Kunde")}</span>
              <JosanWahl className="inp" lesen value={pjKunde} onChange={(e) => setPjKunde(e.target.value)} data-testid="pj-kunde-filter">
                <option value="">{tt("Alle Kunden")}</option>{[...new Set(projekte.map((p) => p.kunde).filter(Boolean))].sort().map((k) => <option key={k} value={k}>{k}</option>)}</JosanWahl></label>
          </>}<details className="pj-hilfe"><summary className="pj-hilfe-k"><LinienIcon name="info" size={16} />{tt("So funktioniert's")}</summary><div className="hint">{tt("Jedes Projekt (Maßnahme) sammelt seine Baustellen über die Nummern des Kastens — Projekt-Nr. zuerst, sonst A-Nummer. Budget & Soll werden am Anfang eingestellt; das Ist kommt aus dem Plan, KW für KW. Abweichungen werden zu Nachtrags-Kandidaten — erfasst, eingereicht, entschieden, abgerechnet.")}</div></details></div>
          {prem ? <PjpListe projekte={projekte.filter((p) => (zeigeArchiv || !p.archiviert) && (!pjKunde || p.kunde === pjKunde))} alle={projekte.length} weeks={weeks} kataloge={kataloge} nachtraege={nachtraege} sortFn={PJ_SORT[pjSort]} onOeffnen={setOffenId} planLaedt={planLaedt} planLaedtText={tt(PLAN_LAEDT_TEXT)} /> : <div className="kf-liste pj-abstand pj-zeilen" data-pj-teil="projekte">
          {projekte.filter((p) => (zeigeArchiv || !p.archiviert) && (!pjKunde || p.kunde === pjKunde)).map((p) => {
            // AUDIT 06.08 (JOSAN-P1-031) — la liste applique `mitIstKorrektur` comme la vue ouverte (n°109(a)) ;
            // AUD-D14-004 : l'Ist s'arrête à aujourd'hui ; audit 11.11 : plan + projet + catalogue + jour inchangés → pas de recalcul (logic.js, projektIstGemerkt)
            const pIst = lnIstListe(projektIstGemerkt({ weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute: berlinTag(new Date()) }), q.data && q.data.lnStand, { weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute: berlinTag(new Date()) });   /* ln_stand_massgeblich_1211 : AUS → tel quel */
            // n°114 : la LISTE lit le même cadre que la vue ouverte (avenants compris).
            const pStand = budgetStand(p, pIst, nachtraege.filter((n) => n.projektId === p.id));
            // BUGS-947 · JOSAN-V2-L16 (C-SUR) — « pruefung » est compté ouvert (erfasst → pruefung → eingereicht).
            const offenN = nachtraege.filter((n) => n.projektId === p.id
              && ["erfasst", "pruefung", "eingereicht"].includes(n.status)).length;
            const genehmigtEur = nachtraege.filter((n) => n.projektId === p.id && ["genehmigt", "abgerechnet"].includes(n.status))
              .reduce((s, n) => s + (n.betrag || 0), 0);
            // Le Soll (heures commandées) et l'écart : `null` sans Soll saisi — « — », jamais « 0,0 h ».
            const lvSoll = sollGesamtLv(p); /* 12.12 · projekte:soll_lv_gruppen_1212 (AUS : undefined, hier) */ const sollH = lvSoll !== undefined ? lvSoll : Object.values(p.sollStunden || {}).reduce((s, v) => s + (+v || 0), 0);
            const hatSoll = lvSoll !== undefined || Object.values(p.sollStunden || {}).some((v) => v != null && v !== "");
            const abwH = hatSoll ? pIst.gesamtStunden - sollH : null;
            return { p, pIst, pStand, offenN, genehmigtEur, sollH, hatSoll, abwH };
          }).sort(PJ_SORT[pjSort] || (() => 0)).map(({ p, pIst, pStand, offenN, genehmigtEur, sollH, hatSoll, abwH }) => (
              <div key={p.id} data-anker="projekte.projekt" data-such-key={"projekt:" + p.id} className={"kf-item klickbar " + (STUFE_FARBE[pStand.stufe] || "grau") + " pj-zeile"}
                onClick={() => setOffenId(p.id)} role="button" tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setOffenId(p.id)}>
                <div className="kf-item-h">
                  <LinienIcon name="baustelle" size={18} />
                  <span className="pj-zeile-kopf"><b className="kf-item-t">{p.titel || p.pnr || "—"}</b>
                    <span className="pj-zeile-meta fns">{[p.kunde, p.pnr && `${tt("Projekt-Nr.")} ${p.pnr}`, zw(pIst.schichten, "Schicht", "Schichten")].filter(Boolean).join(" · ")}{pIst.korrigiert && <span className="pj-zeile-hinweis"> · {tt("von Hand korrigiert")}</span>}{planLaedt && <span className="pj-zeile-hinweis" data-anker="projekte.plan-laedt" title={tt(PLAN_LAEDT_TEXT)}> · {tt("Plan wird noch geladen")}</span>}</span>
                    {(offenN > 0 || genehmigtEur > 0) && <span className="pj-zeile-status">
                      {offenN > 0 && <span className="kf-chip orange">{zw(offenN, "Nachtrag offen", "Nachträge offen")}</span>}
                      {genehmigtEur > 0 && <span className="kf-chip gruen">{euro(genehmigtEur)} {tt("genehmigt")}</span>}
                      {/* von Hand korrigiert · Plan wird noch geladen : dans la ligne méta, ci-dessus (04.12) */}
                    </span>}</span>
                  {/* le budget : la barre fine de la maison (BudgetBalken, sa largeur en %), le montant consommé
                      au-dessus — AUD-D14-002 : sans prix et sans rien de mesuré, « — », pas « 0,00 € ». */}
                  <span className="pj-zeile-budget">
                    <ZahlBlock gross={pStand.ohnePreis && !(pStand.verbraucht > 0) ? "—" : euro(pStand.verbraucht)}
                      klein={pStand.gesamt ? `${tt("von")} ${euro(pStand.gesamt)} · ${prozent((pStand.quote || 0) * 100)}` : tt("verbraucht")} titel={tt("Verbraucht")} />
                    {pStand.gesamt ? <BudgetBalken stand={pStand} /> : <span className={"kf-chip " + (STUFE_FARBE[pStand.stufe] || "grau")}>{tt("Budget fehlt")}</span>}</span>
                </div>
                <div className="kf-item-z">
                  <MetaZahl label={tt("Soll")} wert={hatSoll ? stunden(sollH) : "—"} />
                  <MetaZahl label={tt("Ist")} wert={stunden(pIst.gesamtStunden)} />
                  <MetaZahl label={tt("Abweichung")}
                    wert={abwH == null ? "—" : (abwH > 0 ? "+" : "") + stunden(abwH)} />
                </div>
                <span className="pj-zeile-chevron" aria-hidden="true"><LinienIcon name="chevron" size={18} /></span>
              </div>))}
          {projekte.length > 0 && !projekte.some((p) => (zeigeArchiv || !p.archiviert) && (!pjKunde || p.kunde === pjKunde)) && <div className="hint">{tt("Kein Projekt für diesen Filter.")}</div>}
          </div>}
          {/* 17.09.2026 — ces vignettes se rendaient pour TOUT LE MONDE et le
              droit ne vivait que dans le `onClick` : un profil sans le domaine
              `nachtrag` voyait un bouton ordinaire, le pressait, et rien ne se
              passait — ni projet, ni toast, ni motif. Un bouton qui ne dit pas
              son refus est pire qu'un bouton absent (décision du 09.08). Les
              Vorschläge du même Kunde, plus bas (l.744), se cachaient déjà
              ainsi : la même porte prend la même forme. */}
          {/* 04.12.2026 · M11 PROJEKT-FORMAT-1204 (hotfix, cahier M3 DESIGN-PROJEKTE-LN-1204) — la LISTE : les puces « + A-Nr … »
              sous une note discrète (plus d'encadré en pointillés) ; le Baustellen-Register en lignes repliables compactes
              (chevron, nom en une graisse, compteurs discrets), la recherche en pleine largeur au-dessus, le détail d'un Kunde
              en tableau qui devient des cartes étiquetées (data-lbl) sous 620 px ; le Preiskatalog en carte propre (titre,
              champ Kunde aligné dessous, une colonne par fonction comme la grille SOLL). Icônes du design system, plus
              d'emoji. Mise en forme SEULE : mêmes données, mêmes gestes, mêmes écritures. Feuille : styles/projektFormat.js.
              (17.09.2026 : les vignettes ne se rendent qu'avec le droit — un bouton qui ne dit pas son refus est pire
              qu'un bouton absent ; `.kf-lt-akt` = la rangée de boutons de la maison, 44 px sous 640.) */}
          {darfProjekt && vorschlaege.length > 0 && <>
            <div className="pj-notiz pj-abstand" data-pj-teil="register"><LinienIcon name="link" size={16} /><span>{tt("Nummern im Plan OHNE Projekt — übernehmen legt das Projekt an (nichts geschieht automatisch):")}</span></div>
            <div className="kf-lt-akt pj-vorschlaege" data-pj-teil="register">
              <AlleZeigen liste={vorschlaege}>{(v, i) => (
                <button key={i} className="btn-ghost sm" onClick={() => anlegen(v)}>
                  <LinienIcon name="plus" size={16} />{v.pnr ? tt("Projekt-Nr.") + " " + v.pnr : "A-Nr " + v.anr}{v.kunde ? ` · ${v.kunde}` : ""}</button>)}</AlleZeigen>
            </div>
          </>}
          {/* n°108 : LE BAUSTELLEN-REGISTER — toutes les Baustellen du plan, classées Kunde → Projekt-Nr → A-Nummer
              (+ Share-ID/SAP). Compact : un Kunde se déplie, la recherche traverse tout. */}
          <div className="kf-item pj-abstand pj-rg" data-pj-teil="register">
            <div className="kf-item-h">
              <LinienIcon name="liste" size={18} />
              <b className="kf-item-t">{tt("Baustellen-Register — nach Kunde, Projekt-Nr, A-Nummer, SAP")}</b>
            </div>
            <label className="pj-rg-suche no-print"><span className="pj-sm-mlbl">{tt("Suchen")}</span>
              <input className="inp" type="search" value={registerSuche}
                placeholder={tt("Suchen: Kunde, Baustelle, Nummer …")}
                onChange={(e) => setRegisterSuche(e.target.value)} /></label>
            {!registerGefiltert.length &&
              <div className="hint">{tt("Nichts gefunden — das Register füllt sich aus dem Wochenplan (Kunde + Nummern im Kasten).")}</div>}
            {!!registerGefiltert.length && <div className="pj-rg-liste">{registerGefiltert.map((g) => {
              const offen = registerKunde === g.kunde || !!registerSuche.trim();
              return (
                <div key={g.kunde} className="pj-rg-gruppe" data-offen={offen ? "1" : undefined}>
                  <button type="button" className="pj-rg-kopf" aria-expanded={offen} onClick={() => setRegisterKunde(offen ? null : g.kunde)}>
                    <span className="pj-rg-chev" aria-hidden="true" /><span className="pj-rg-name">{g.kunde}</span>
                    <span className="pj-rg-zahl">{zw(g.eintraege.length, "Baustelle", "Baustellen")} · {zw(g.eintraege.reduce((s, e) => s + e.schichten, 0), "Schicht", "Schichten")}</span>
                  </button>
                  {offen && (() => { const hat = (k) => g.eintraege.some((e) => (e[k] || []).length); const mitP = hat("pnrs"), mitS = hat("shareIds"), mitSap = hat("saps"); return <div className="table-scroll tbl-karten pj-rg-tabelle">
                    <table className="tbl tbl-karten"><thead><tr>
                      <th>{tt("Baustelle")}</th>{mitP && <th>{tt("Projekt-Nr.")}</th>}<th>{tt("A-Nr.")}</th>{/* int15 #21 : une colonne que des « — » ne s'affiche pas */}
                      {mitS && <th className="abw-md">{tt("Share-ID")}</th>}{mitSap && <th className="abw-md">{tt("SAP")}</th>}
                      <th className="r">{tt("Schichten")}</th><th>{tt("Wochen")}</th>
                    </tr></thead><tbody>
                      {g.eintraege.map((e, i) => (
                        <tr key={i}>
                          {/* n°111 : UNE ligne par chantier réel — le nom le plus fréquent porte la ligne, les variantes en infobulle. */}
                          <td className="b" data-lbl={tt("Baustelle")} title={(e.namen || []).length > 1 ? (e.namen || []).join(" · ") : undefined}>
                            {e.baustelle}{(e.namen || []).length > 1 ? <span className="fns"> +{e.namen.length - 1}</span> : null}</td>
                          {mitP && <td data-lbl={tt("Projekt-Nr.")}>{(e.pnrs || []).length ? e.pnrs.map((p) => <span key={p} className="kf-chip blau pj-zelle-chip">{p}</span>) : "—"}</td>}
                          <td className="tnum pj-rg-anr" data-lbl={tt("A-Nr.")}>{(e.anrs || []).length ? e.anrs.map((a, k) => <span key={a} className="pj-nw">{a}{k < e.anrs.length - 1 ? ", " : ""}</span>) : "—"}</td>
                          {mitS && <td className="abw-md" data-lbl={tt("Share-ID")}>{(e.shareIds || []).join(", ") || "—"}</td>}
                          {mitSap && <td className="abw-md" data-lbl={tt("SAP")}>{(e.saps || []).join(", ") || "—"}</td>}
                          <td className="r tnum" data-lbl={tt("Schichten")}>{e.schichten}</td>
                          <td className="fns" data-lbl={tt("Wochen")}>{e.wochen.length <= 2 ? e.wochen.join(", ") : `${e.wochen[0]} → ${e.wochen[e.wochen.length - 1]} (${e.wochen.length})`}</td>
                        </tr>))}
                    </tbody></table>
                  </div>; })()}
                </div>);
            })}</div>}
          </div>

          {/* Le catalogue de prix PAR KUNDE — le défaut de chaque projet. */}
          {/* 14.10.2026, ANC3 — `pm-projekt-bearbeiten` (12 cit.) : le bandeau de correction d'un projet, avec son champ
              « Kunde wählen/tippen … ». Le catalogue de prix qu'il coiffe EST ancré (`projekte.preiskatalog.`, une ancre
              construite par poste) ; le bandeau, lui, ne l'était pas. */}
          <div className="kf-item no-print pj-abstand pj-kat" data-pj-teil="katalog" data-anker="pm-projekt-bearbeiten">
            <div className="kf-item-h">
              <LinienIcon name="euro" size={18} />
              <b className="kf-item-t">{tt("Preiskatalog je Kunde (€/Std. Verkauf)")}</b>
            </div>
            <label className="pj-kat-kunde"><span className="lbl">{tt("Kunde")}</span>
              <input className="inp w-kurz" list="pj-kunden" placeholder={tt("Kunde wählen/tippen …")}
                value={katalogKunde} onChange={(e) => setKatalogKunde(e.target.value)} /></label>{!katalogKunde && <div className="hint pj-leer" data-testid="pj-kat-leer">{tt("Kunde wählen — dann erscheinen seine Verkaufspreise je Funktion.")}</div>}
            {katalogKunde && <div className="pj-sm pj-kat-raster"><div className="pj-sm-raster" role="group" aria-label={tt("Preiskatalog je Kunde (€/Std. Verkauf)")}>
                {/* ============================================================
                    17.09.2026 — LE CATALOGUE S'ÉCRIVAIT À CHAQUE FRAPPE.
                    Le champ était contrôlé et appelait `katalogSetzen` sur `onChange` : taper « 48.5 » posait QUATRE prix de vente
                    successifs — « 4 », « 48 », « 48. », « 48.5 » — et quatre
                    lignes `katalog_preis` au Verlauf. Trois de ces prix sont
                    faux, et ce catalogue est le DÉFAUT de tout projet du Kunde : entre deux frappes, un candidat Nachtrag pouvait
                    se chiffrer à 4 €/h. Les voisins de cet écran (Budget,
                    Soll, Preis, Ist) écrivent au `blur` depuis toujours ; la même saisie prend la même forme. La clef porte le Kunde :
                    changer de client doit remonter des champs neufs, sinon
                    un champ non contrôlé garderait le prix du précédent.
                   ============================================================ */}
                <div className="pj-sm-spalte pj-sm-legende" aria-hidden="true"><span className="pj-sm-kopf" /><span className="pj-sm-lbl">{tt("Preis €/Std.")}</span></div>
                {CODES.map((c) => (
                  <div key={katalogKunde.trim() + "|" + c} className="pj-sm-spalte" data-fn={c} data-anker={"projekte.preiskatalog." + katalogKunde.trim() + "." + c}><span className="pj-sm-kopf">{c}</span>
                    <label className="pj-sm-zelle" data-zeile="preis"><span className="pj-sm-mlbl">{tt("Preis €/Std.")}</span><TarifFeld className="inp cell w-betrag" aria-label={`${c} · ${tt("Preis €/Std.")}`}
                    defaultValue={(kataloge[katalogKunde.trim()] || {})[c] ?? ""} disabled={!darfProjekt}
                    onBlur={(e) => projekteRepository.katalogSetzen(katalogKunde.trim(), c, e.target.value, akteur)
                      .catch((err) => toast && toast(err.message, "err"))} /></label></div>))}
            </div></div>}
          </div>
        </div>
      </section>{pjListe.sichtbar && <Suspense fallback={null}><LnVersandSchirm onProjekt={(k) => { setPjSeg("projekte"); setOffenId(k); }} projekte={projekte} drole={drole} akteur={akteurName} toast={rohToast} /></Suspense>}{pjGruppe === "dokumentation" && <Suspense fallback={null}><ProjektDokuModul projekte={projekte} weeks={weeks} nachtraege={nachtraege} drole={drole} toast={rohToast} /></Suspense>}{/* DOK (14.12) : l'onglet du module, monté seulement choisi */}{/* M12 (03.12) OF-2 ; hotfix 04.12 : sa PROPRE carte, hors de la section de la liste */}
    </div>
  ); }

  // ============ ÉTAGE 2 — UN projet ============
  const perioden = (ist.perioden[ansicht] || []);
  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue
     (`hoch474-projekte`, 4 cit., V3 ; décision ④, forme K16), comme
     `BilanzSchirm.jsx:39`. */
  return (
    <div className={"kf-lt stk rf-qm-projekte" + (prem ? " pjp" : "")} data-anker="projekte">{prem && <style>{PROJEKT_PREMIUM_CSS}</style>}{suchKopf}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📁")}</span>
          <span className="sec-t" data-anker="projekte.titel">{projekt.titel || projekt.pnr}</span>
          {/* Les trois boutons de l'en-tête dans UNE rangée `.sec-act` +
              `.kf-lt-akt` : une seule gouttière, un seul retour à la ligne,
              plus trois marges en pixels qui ne s'accordaient pas (10 / 6 / 6). */}
          <div className="sec-act no-print"><div className="kf-lt-akt">
          <button className="btn-ghost sm" onClick={projektPdf}><PjLinie name="doc" size={16} className="pj-ik" />{tt("PDF")}</button>
          {/* ============================================================
              13.08 · DÉFAUT n°123 — UN PROJET NE POUVAIT PAS ÊTRE SUPPRIMÉ.

              Trouvé en finissant S-150 : `projekteRepository.loeschen()`
              existe depuis toujours — motif obligatoire, journalisation,
              écriture sérialisée — et **aucun écran ne l'appelait**. Une
              Maßnahme créée par erreur, un doublon, un projet de test :
              rien ne pouvait en sortir. Deuxième famille de ce journal :
              une fonction complète, et personne pour l'appeler.

              Le garde-fou est celui des Baustellen — le mot LÖSCHEN — plus
              le MOTIF, que le repository exige déjà et qui part au Verlauf.
              ============================================================ */}
          <PjMehr>{darfProjekt && (!schalterAn("projekte:loeschen-nur-mit-nachtrag") || darfSchreiben) /* pd-05 (décision du propriétaire 12.11) : sous AN, supprimer demande aussi darf("nachtrag") — sinon demi-suppression (pj02) ; AUS = avant */ && (
            <button className="btn-ghost sm danger" data-anker="pm-projekt-loeschen"
              onClick={projektLoeschen}><PjLinie name="kreuz" size={16} className="pj-ik" />{tt("Löschen")}</button>
          )}{darfProjekt && <button className="btn-ghost sm" data-anker="pm-projekt-archivieren" onClick={projektArchivieren}><PjLinie name={projekt.archiviert ? "zurueck" : "box"} size={16} className="pj-ik" />{projekt.archiviert ? tt("Aus dem Archiv holen") : tt("Archivieren")}</button>}</PjMehr>
          <button className="btn-ghost sm" data-anker="projekte.zurueck" onClick={() => { setOffenId(null); setAufgeklappt(null); }}><PjLinie name="zurueck" size={16} className="pj-ik" />{tt("Alle Projekte")}</button>
          </div></div>
        </div>
        <div className="sec-b">
          <div className="uk-fakten">
            {projekt.kunde && <span><PjLinie name="haus" size={14} className="pj-ik" />{projekt.kunde}</span>}
            {projekt.pnr && <span><PjLinie name="liste" size={14} className="pj-ik" />{tt("Projekt")}: {projekt.pnr}</span>}
            {projekt.shareId && <span><PjLinie name="link" size={14} className="pj-ik" />{tt("Share-ID:")} {projekt.shareId}</span>}
            {projekt.sap && <span><PjLinie name="beleg" size={14} className="pj-ik" />{tt("SAP:")} {projekt.sap}</span>}
            {(projekt.anrs || []).length > 0 && <span>{tt("A-Nr:")} {projekt.anrs.join(", ")}</span>}
            {(projekt.zeitraum && (projekt.zeitraum.von || projekt.zeitraum.bis)) &&
              /* AUD-D14-009 (04.11.2026) : TT.MM.JJJJ, pas l'ISO du magasin. */
              <span><PjLinie name="plan" size={14} className="pj-ik" />{projekt.zeitraum.von ? berlinDatum(projekt.zeitraum.von) : "…"} → {projekt.zeitraum.bis ? berlinDatum(projekt.zeitraum.bis) : "…"}</span>}
          </div>
          {stammdatenAn() && darfProjekt && <ProjektStammdaten key={"st-" + projekt.id} projekt={projekt} kunden={kunden} speichern={sollSetzen} toast={toast} />}{/* P1 (23.12) : projekte:stammdaten_bearbeiten_1223 (AUS : rien) */}{/* Le budget en toutes lettres AVANT sa jauge : quatre cases —
              Budget · Soll · Ist · Abweichung — étiquette en petites
              capitales, chiffre tabulaire en dessous. La jauge illustre ; ce
              sont ces quatre nombres qu'on relit. */}
          {prem ? <div className="pj-abstand" data-anker="projekte.kennzahlen"><style>{PROJEKT_DETAIL_CSS}</style><PjpDetailKacheln projekt={projekt} ist={ist} nachtraege={projektNachtraege} verbraucht={stand.verbraucht} ohnePreis={!!(stand.gesamt && stand.ohnePreis)} weeks={weeks} /></div> : <><div className="pj-kennzahlen pj-abstand" data-anker="projekte.kennzahlen"><style>{PROJEKT_DETAIL_CSS}</style>{/* M12 hotfix 04.12 : tuiles égales ; les notes DANS leur tuile (présentation seule) */}
            <MetaZahl label={tt("Budget")} wert={stand.gesamt ? euro(stand.gesamt) : "—"}
              titel={stand.nachtrag ? `${euro(stand.basis)} + ${euro(stand.nachtrag)}` : undefined} hinweis={!stand.gesamt ? tt("Kein Budget gesetzt") : null} />
            <MetaZahl label={tt("Soll")} wert={sollGesamtH != null ? stunden(sollGesamtH) : "—"} />
            <MetaZahl label={tt("Ist")} wert={stunden(ist.gesamtStunden)} />
            <MetaZahl label={tt("Abweichung")}
              wert={sollGesamtH == null ? "—"
                : (ist.gesamtStunden - sollGesamtH > 0 ? "+" : "") + stunden(ist.gesamtStunden - sollGesamtH)} />
            <MetaZahl label={tt("Verbraucht")} wert={euro(stand.verbraucht)} titel={(projekt.lose || []).length ? tt("Aus dem Plan (Stunden × Preis). Das LV unten zieht nur LN + bestätigte Rechnung ab — zwei Rechnungen, zwei Zahlen.") : undefined} hinweis={stand.standard ? standardSatzText(stand.standard) : stand.gesamt && stand.ohnePreis ? tt("Kein Preis hinterlegt — Budgetverbrauch nicht messbar") : null} hinweisAnker="projekte.budget.ohne-preis" />{/* audit 10.11 (ln m3) */}
            <MetaZahl label={tt("Rest")} wert={stand.gesamt ? euro(stand.rest) : "—"} />
          </div>
          {stand.gesamt && !stand.ohnePreis ? <div className="kf-liste pj-abstand"><BudgetBalken stand={stand} /></div> : null}</>}<PlanAbMorgen ist={ist} weeks={weeks} />{/* anciens lots (23.12) : projekte:plan_ab_morgen_1223 (AUS : rien) */}{preisLueckeText(stand) && <div className="fns pj-erkl" role="status" data-testid="pj-preis-luecke">{preisLueckeText(stand)}</div>}
          {/* n°116 — l'alerte de PILOTAGE, à côté du budget qu'elle commente.
              Elle informe ; elle ne propose plus de facturer un avenant.
              (Décision Proprietaire du 13.08, en jouant S-100.) */}
          {budgetWarnung && (
            /* Pas un `wchip` : celui-ci passe la phrase en CAPITALES, et une
               ligne entière de majuscules crie — précisément ce qu'on vient de
               retirer à cette alerte. Elle se lit comme la ligne « Rahmen »
               au-dessus, avec la seule couleur pour dire son degré. */
            /* 04.09.2026 : et plus une couleur en dur dans le JSX. Deux
               teintes du thème (`C.amber` / `C.red`) écrites une fois dans la
               feuille — le mode sombre les suivait déjà pour tout le reste de
               l'écran, sauf pour cette ligne-là. */
            <div className={"fns pj-warn" + (budgetWarnung.stufe === "ueber" ? " ueber" : "")}>
              {budgetWarnung.stufe === "ueber" ? "⚠" : "◔"} {tt(budgetWarnung.text)}
            </div>
          )}
          {/* §9.4 FORECAST — la marge ACQUISE et la marge possible ne se
              confondent pas. Un Nachtrag non accordé n'est pas de la
              recette : il attend le oui du client. */}
          {modell && auftragssumme(projekt) != null && <div className="kf-item-z pj-abstand"><span className="pa2-hinweis" data-testid="pj-auftragssumme">{tt("Auftragssumme (netto)")}: {euro(auftragssumme(projekt))}</span></div>}{!modell && (() => {
            // audit 11.11 — LE CADRE COMPTAIT LES AVENANTS DEUX FOIS : on passait
            // `stand.gesamt` (commande + Nachträge genehmigt) à `forecast`, qui
            // rajoute les Nachträge genehmigt. Budget 600 €, 1 450 € accordés,
            // 2 500 € consommés : la barre disait « überschritten », le jeton
            // se taisait (il comparait à 3 500 €). Une seule règle, dans
            // nachtrag.js (`projektForecast`) : la COMMANDE entre, le cadre sort.
            const f = projektForecast({ projekt, stand, nachtraege: projektNachtraege, ohneErloesNichtMessbar: schalterAn(P15_SCHALTER) })   /* revue 11.11 (P-15) : derrière l'interrupteur, AUS par défaut */;
            return (
              /* `.kf-item-z` replie déjà ses jetons (flex-wrap dans la feuille) —
                 le `style` ne faisait que le redire, avec une marge en pixels. */
              <div className="kf-item-z pj-abstand pj-prognose">
                {f.erloesFehlt
                  /* AUD-D14-003 (04.11.2026) : sans Erlös, une marge négative n'est pas un fait. */
                  ? <span className="pa2-hinweis" data-anker="projekte.marge.nicht-messbar">
                    <MargeAusRechnungen projekt={projekt} kostenCt={f.kostenGesamtCt} /></span>
                  : <span className={"kf-chip " + (f.margeSicherCt < 0 ? "rot" : "gruen")}>
                    {tt("Restbudget")}: {euro(f.margeSicherCt / 100)}</span>}{auftragssumme(projekt) != null && <span className="pa2-hinweis" data-testid="pj-auftragssumme">{tt("Auftragssumme (netto)")}: {euro(auftragssumme(projekt))}</span>}
                {f.erloesMoeglichCt > 0 && !f.erloesFehlt &&   /* revue 11.11 (P-15) : sans Erlös, « möglich bis » non plus */
                  <span className="kf-chip orange">
                    {tt("möglich bis")}: {euro(f.margeMoeglichCt / 100)}</span>}
                {f.ueberBudget && <span className="kf-chip rot">
                  {tt("Budget überschritten")}: {euro((f.kostenGesamtCt - f.rahmenCt) / 100)}</span>}
                {f.hinweis && <span className="pa2-hinweis">{tt(f.hinweis)}</span>}
              </div>
            );
          })()}
        </div>
      </section>

      {/* ---- 01.10.2026 · S7 : « MACHBARKEIT PRÜFEN » (concept concret v1 §1).
          Le panneau simule, propose A/B/C et leur prix ; un humain enregistre
          une variante (Verlauf) et l'accepte sous conditions. Rien n'écrit le
          Wochenplan ici. La clé suit le projet : un autre projet repart d'une
          Anfrage neuve. ---- */}
      <VerbundenKnopf objekt={{ art: "projekt", id: projekt.id }} profil={drole} /><ProjektLnListe key={"ln-" + projekt.id} projekt={projekt} weeks={weeks} /><div data-anker="machbarkeit.tor">
        <MachbarkeitPanel key={projekt.id} projekt={projekt}
          weeks={data && Array.isArray(data.weeks) ? data.weeks : null}
          sd={data && data.stammdaten ? data.stammdaten : null}
          verf={verf} antraege={antraege} qualis={qualis} katalogKunde={katalog}
          drole={drole} akteur={akteur} toast={toast} />
      </div><LvLosePanel key={"lv-" + projekt.id} projekt={projekt} darf={darfProjekt} darfNachtrag={darfSchreiben} akteur={akteur} toast={toast} darfEntscheiden={darfEntscheiden} drole={drole} darfLeitung={istAdmin(drole)} modellExtras={modell ? (n) => <><NachtragSpur n={n} /><button className="btn-ghost sm" data-anker="projekte.nachtrag-pdf" onClick={() => pdf(n)}><LinienIcon name="doc" size={16} />{tt("PDF (für den Kunden)")}</button>{darfSchreiben && nachtragNaechste(n.status).includes("abgerechnet") && <button className="btn-ghost sm" data-anker="projekte.nachtrag-status" data-wert="abgerechnet" onClick={() => statusSetzenEinmal(n, "abgerechnet")}>→ {tt(AKTION_LABEL.abgerechnet)}</button>}{darfSchreiben && <NachtragBearbeiten n={n} akteur={akteur} toast={toast} />}{schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) && <NachtragZahlung n={n} akteur={akteur} toast={toast} darfSchreiben={darfSchreiben} />}{schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) && <NachtragNachweis n={n} akteur={akteur} toast={toast} darfSchreiben={darfSchreiben} />}</> : undefined} />{projektDokuAn() && <Suspense fallback={null}><ProjektDokumentation key={"doku-" + projekt.id} projekt={projekt} weeks={weeks} nachtraege={nachtraege} drole={drole} toast={toast} /></Suspense>}{/* DOK (14.12) : AUS = rien */}

      {/* ---- n°112 : LES BAUSTELLEN DU PROJET — Vorschläge + main ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🛠")}</span>
          <span className="sec-t" data-anker="projekte.baustellen">{tt("BAUSTELLEN DES PROJEKTS")}</span></div>
        <div className="sec-b">
          {/* Ce qui est rattaché : les numéros et les noms — retirables. */}
          <div className="uk-fakten">
            {projekt.pnr && <span>{tt("Projekt-Nr.")} {projekt.pnr}</span>}
            {(projekt.anrs || []).map((a) => <span key={"a" + a}>{tt("A-Nr")} {a}
              {darfProjekt && <button aria-label={`${tt("Entfernen")}: ${a}`} className="edp-del no-print pj-weg"
                onClick={() => zuordnungEntfernen("A-Nr", a,
                  (p) => ({ anrs: (p.anrs || []).filter((x) => x !== a) }))}>{tt("×")}</button>}</span>)}
            {(projekt.baustellen || []).map((n) => <span key={"b" + n}>{n}
              {darfProjekt && <button aria-label={`${tt("Entfernen")}: ${n}`} className="edp-del no-print pj-weg"
                onClick={() => zuordnungEntfernen("Baustelle", n,
                  (p) => ({ baustellen: (p.baustellen || []).filter((x) => x !== n) }))}>{tt("×")}</button>}</span>)}
            {!(projekt.pnr || (projekt.anrs || []).length || (projekt.baustellen || []).length) &&
              <span className="fns">{tt("Noch nichts zugeordnet — unten übernehmen oder von Hand eintragen.")}</span>}
          </div>
          {/* Les VORSCHLÄGE : les grappes du même Kunde qui n'appartiennent pas encore. */}
          {darfProjekt && bstVorschlaege.length > 0 && <>
            <div className="fns pj-erkl">{tt("Passende Baustellen dieses Kunden — übernehmen ordnet ihre Nummern und Namen dem Projekt zu (nichts geschieht automatisch):")}</div>
            <div className="kf-lt-akt pj-abstand">
              {/* 14.10.2026, ANC3 — `pm-baustellen-uebernehmen` (1 cit.) : le geste
                  qui rattache les numéros de chantier au projet. La SECTION est
                  ancrée (`projekte.baustellen`), le geste ne l'était pas. */}
              <AlleZeigen liste={bstVorschlaege}>{(c, i) => (
                <button key={i} className="btn-ghost sm" data-anker="pm-baustellen-uebernehmen" data-id={c.baustelle} onClick={() => uebernehmen(c)}
                  title={[...(c.anrs || []), ...(c.pnrs || [])].join(", ")}>
                  <LinienIcon name="plus" size={16} />{c.baustelle}{(c.anrs || []).length ? ` · A-Nr ${c.anrs.join(", ")}` : ""} · {zw(c.schichten, "Schicht", "Schichten")}</button>)}</AlleZeigen>
            </div>
          </>}
          {/* La MAIN : n'importe quelle Baustelle du plan, ou un nom libre. */}
          {darfProjekt && <div className="fgrid no-print pj-abstand pj-bst-hand">
            <label className="f2">{tt("Baustelle von Hand zuordnen (Name)")}
              <input className="inp" list="pj-alle-baustellen" value={bstNeu}
                onChange={(e) => setBstNeu(e.target.value)} /></label>
            <datalist id="pj-alle-baustellen">{alleBaustellen.map((n) => <option key={n} value={n} />)}</datalist>
            <div className="fakt">
              <button className="btn-ghost sm" disabled={!bstNeu.trim()}
                onClick={async () => {
                  const ok = await sollSetzen((p) => ({ baustellen: [...new Set([...(p.baustellen || []), bstNeu.trim()])] }));
                  if (ok) { setBstNeu(""); toast && toast(tt("Baustelle zugeordnet ✓")); }   // audit 11.11 : refusé → le nom reste dans le champ
                }}><LinienIcon name="plus" size={16} />{tt("zuordnen")}</button>
            </div>
          </div>}
        </div>
      </section>

      {/* ---- LE SOLL, einstellbar en détail ---- */}
      <section className="sec" key={"soll:" + projekt.id}>
        <div className="sec-h"><span className="sec-n">{secIkone("🎯")}</span><span className="sec-t" data-anker="projekte.soll">{tt("SOLL — WAS DER KUNDE BESTELLT HAT")}</span></div>
        <div className="sec-b">
          <div className="fgrid no-print pj-soll-felder">
            <label>{tt("Budget (€, vom Kunden)")}
              <ZahlFeld className="inp" geld min={0} defaultValue={(projekt.budget || {}).gesamt || ""} disabled={!darfProjekt} onFocus={fokusMerken("soll.budget")}
                onBlur={(e) => { if (!feldGeaendert("soll.budget", e)) return; const v = +e.target.value || 0; sollSetzen((p) => ({ budget: { ...(p.budget || {}), gesamt: v } })); }} /></label>
            <label>{tt("Personal (Soll, frei)")}
              <input className="inp" defaultValue={projekt.sollPersonal || ""} disabled={!darfProjekt} onFocus={fokusMerken("soll.personal")}
                onBlur={(e) => { if (feldGeaendert("soll.personal", e)) sollSetzen({ sollPersonal: e.target.value }); }} /></label>
            <label className="f2">{tt("Anforderungen der Maßnahme (frei)")}
              <input className="inp" defaultValue={projekt.anforderungen || ""} disabled={!darfProjekt} onFocus={fokusMerken("soll.anforderungen")}
                onBlur={(e) => { if (feldGeaendert("soll.anforderungen", e)) sollSetzen({ anforderungen: e.target.value }); }} /></label>
            {/* ============================================================
                12.08 · n°92 (suite) — LA PÉRIODE NE SE SAISISSAIT QU'À LA
                CRÉATION.

                Le détail l'AFFICHAIT (« 📆 von → bis ») sans jamais permettre
                de la corriger. Un chantier dont les dates glissent — le cas
                courant — restait figé sur celles du premier jour, et la
                Prognose, qui vit de cette période, restait hors d'atteinte
                pour tout projet déjà créé.

                Réparer le déclencheur du n°92 sans ouvrir ce champ aurait
                laissé la colonne vide malgré tout : le câblage aurait été
                juste, et inutilisable.
               ============================================================ */}
            <label>{tt("Zeitraum von")}
              <DatumFeld className="inp" defaultValue={(projekt.zeitraum || {}).von || ""} disabled={!darfProjekt} onFocus={fokusMerken("soll.von")}
                onBlur={(e) => { if (!feldGeaendert("soll.von", e)) return; const v = e.target.value; sollSetzen((p) => ({ zeitraum: { ...(p.zeitraum || {}), von: v } })); }} /></label>
            <label>{tt("bis")}
              <DatumFeld className="inp" defaultValue={(projekt.zeitraum || {}).bis || ""} disabled={!darfProjekt} onFocus={fokusMerken("soll.bis")}
                onBlur={(e) => { if (!feldGeaendert("soll.bis", e)) return; const v = e.target.value; sollSetzen((p) => ({ zeitraum: { ...(p.zeitraum || {}), bis: v } })); }} /></label>{projekt.zeitraum && projekt.zeitraum.von && projekt.zeitraum.bis && String(projekt.zeitraum.bis) < String(projekt.zeitraum.von) && <div className="hint f2" role="alert" data-testid="pj-zeitraum-verkehrt">{tt("Zeitraum: „bis“ liegt vor „von“ — bitte berichtigen, sonst gilt jede Schicht als außerhalb des Zeitraums.")}</div>}
          </div>
          <div className="fns pj-erkl">{tt("Je Funktion: Soll-Stunden und Verkaufspreis. Leerer Preis = Katalog des Kunden.")}</div>
          {/* 04.12.2026 · M11 PROJEKT-FORMAT-1204 (hotfix, « tableaux très mal formatés ») — la grille SOLL n'est plus un
              <table> à défilement : une COLONNE par fonction (en-tête + Soll + Preis + Ist), toutes les cases de la même
              largeur et de la même hauteur, l'en-tête centré au-dessus, les libellés de ligne sur UNE ligne. Sous 820 px
              de place (conteneur, pas l'écran), chaque fonction devient une carte avec ses trois champs étiquetés.
              Mise en forme seule : mêmes champs, mêmes valeurs, mêmes écritures (sollSetzen), mêmes classes de largeur
              nommées (w-menge / w-betrag, que la feuille étire à la colonne). Feuille : styles/projektFormat.js. */}
          {sollLv ? <SollLvMatrix lv={sollLv} projekt={projekt} katalog={katalog} planIst={planIst} ist={ist} darf={darfProjekt} sollSetzen={sollSetzen} /> : <><div className={"pj-sm" + (sollAlle ? " alle" : "")} data-pj-soll="matrix"><div className="pj-sm-raster" role="group" aria-label={tt("Soll, Preis und Ist je Funktion")}>
            <div className="pj-sm-spalte pj-sm-legende" aria-hidden="true"><span className="pj-sm-kopf" /><span className="pj-sm-lbl">{tt("Soll (Std.)")}</span><span className="pj-sm-lbl">{tt("Preis €/Std.")}</span><span className="pj-sm-lbl" title={darfProjekt ? tt("Editierbar — das Plan-Ist steht als Vorschlag im Feld; leer = automatisch") : undefined}>{tt("Ist (Std.)")} <LinienIcon name="stift" size={12} /></span></div>
            {CODES.map((c) => {
              // n°109 : le IST est ÉDITABLE — le plan propose (filigrane), la réalité corrige ; champ vidé = retour à
              // l'automatique. Le rouge du dépassement et le fond d'une valeur corrigée : classes `.inp.ueber` / `.inp.korr`.
              const ueber = (projekt.sollStunden || {})[c] != null && (ist.stunden[c] || 0) > +(projekt.sollStunden || {})[c];
              const korr = (projekt.istKorrektur || {})[c];
              return (
                <div key={c} className="pj-sm-spalte" data-fn={c} data-leer={(projekt.sollStunden || {})[c] == null && (projekt.preise || {})[c] == null && (korr == null || korr === "") && !planIst.stunden[c] ? "1" : undefined}>
                  <span className="pj-sm-kopf">{c}</span>
                  <label className="pj-sm-zelle" data-zeile="soll"><span className="pj-sm-mlbl">{tt("Soll (Std.)")}</span><TarifFeld className="inp cell w-menge" disabled={!darfProjekt}
                    aria-label={`${c} · ${tt("Soll (Std.)")}`} defaultValue={(projekt.sollStunden || {})[c] ?? ""} onFocus={fixGros3An() ? fokusMerken("soll.h." + c) : undefined}
                    onBlur={(e) => { if (fixGros3An() && !feldGeaendert("soll.h." + c, e)) return; const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ sollStunden: { ...(p.sollStunden || {}), [c]: v } })); }} /></label>
                  <label className="pj-sm-zelle" data-zeile="preis"><span className="pj-sm-mlbl">{tt("Preis €/Std.")}</span><TarifFeld className="inp cell w-betrag" disabled={!darfProjekt}
                    aria-label={`${c} · ${tt("Preis €/Std.")}`} defaultValue={(projekt.preise || {})[c] ?? ""} placeholder={katalog[c] != null ? kommaText(katalog[c]) : ""} onFocus={fixGros3An() ? fokusMerken("soll.p." + c) : undefined}
                    onBlur={(e) => { if (fixGros3An() && !feldGeaendert("soll.p." + c, e)) return; const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ preise: { ...(p.preise || {}), [c]: v } })); }} /></label>
                  <label className="pj-sm-zelle" data-zeile="ist"><span className="pj-sm-mlbl">{tt("Ist (Std.)")} <LinienIcon name="stift" size={12} /></span><TarifFeld
                    className={"inp cell w-menge" + (ueber ? " ueber" : "") + (korr != null && korr !== "" ? " korr" : "")}
                    disabled={!darfProjekt} aria-label={`${c} · ${tt("Ist (Std.)")}`}
                    defaultValue={korr ?? ""} placeholder={planIst.stunden[c] ? stundenStd(planIst.stunden[c]).replace(/ Std\.$/, "") : ""}
                    title={korr != null && korr !== "" ? tt("von Hand korrigiert — leeren = zurück zum Plan") : tt("Plan-Wert — tippen zum Korrigieren")} onFocus={fixGros3An() ? fokusMerken("soll.i." + c) : undefined}
                    onBlur={(e) => { if (fixGros3An() && !feldGeaendert("soll.i." + c, e)) return; const v = e.target.value === "" ? undefined : +e.target.value; sollSetzen((p) => ({ istKorrektur: { ...(p.istKorrektur || {}), [c]: v } })); }} /></label>
                </div>);
            })}
          </div></div>{CODES.some((c) => (projekt.sollStunden || {})[c] == null && (projekt.preise || {})[c] == null && !planIst.stunden[c]) && <button type="button" className="btn-ghost sm pj-sm-mehr no-print" aria-expanded={sollAlle} onClick={() => setSollAlle((x) => !x)}><LinienIcon name="plus" size={16} />{tt(sollAlle ? "Nur belegte Funktionen" : "Funktion")}</button>}</>}{/* 12.12 · projekte:soll_lv_gruppen_1212 (AUS : la grille d'hier) */}
          <div className="fgrid no-print pj-abstand">
            <label className="f2">{tt("Material (Soll) — Name: Menge, Komma-getrennt (z. B. ATWS: 4, Funkgerät: 8)")}
              <input className="inp" disabled={!darfProjekt} onFocus={fokusMerken("soll.material")}
                defaultValue={sollMaterialText(projekt.sollMaterial)}
                /* audit 11.11 : « Kabel: 1,5 » — la virgule décimale n'est pas un séparateur (eingabe.js) */
                onBlur={(e) => { if (feldGeaendert("soll.material", e)) sollSetzen({ sollMaterial: sollMaterialAusText(e.target.value)
                  .map((m) => ({ name: m.name, menge: m.menge == null ? 0 : m.menge })) }); }} /></label>
          </div>
        </div>
      </section>{lnProjektBueroAn() && <ProjektLnModus projekt={projekt} darf={istAdmin(drole)} setzen={async (patch) => { const ok = await sollSetzen(patch); if (ok && toast) toast(tt("Gespeichert ✓")); return ok; }} />}{/* M9 (03.12) OF-1 : AUS = rien */}{auftragDatenAn() && <ProjektAuftrag key={"auftrag-" + projekt.id} projekt={projekt} darf={darfVertragsdaten(drole)} />}{/* C2 22.12 Konzept-Daten : Art des Auftrags + Vertragspriorität, clé planspiel:konzept_auftrag_daten_1222 (AUS = rien) */}

      {/* ---- ÉTAGE 2/3 : le tableau par période, dépliable ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📈")}</span>
          {/* n°89 (a) : le même en-tête portait la même contradiction. */}
          <span className="sec-t" data-anker="projekte.verlauf">{tt("VERLAUF")}<span className="pj-sec-zahl"> {planWochenFehlen(weeks) ? "–" : <><IstKopf ist={ist} /> · {stand.ohnePreis ? "—" : euro(ist.verbraucht)}</>}</span></span>{planLaedt && <span className="fns" data-anker="projekte.verlauf.plan-laedt"> {tt(PLAN_LAEDT_TEXT)}</span>}
          <div className="sec-act no-print"><div className="pj-tabs pj-seg" role="group" aria-label={tt("Zeitraum")}>
            {[["kw", "KW"], ["monat", tt("Monat")], ["jahr", tt("Jahr")]].map(([k, l]) => (
              <button key={k} className={ansicht === k ? "on" : ""} onClick={() => { setAnsicht(k); setAufgeklappt(null); }}>{l}</button>))}
          </div></div>
        </div>
        <div className="sec-b">
          {ist.korrigiert && <div className="fns pj-erkl">{tt(schalterAn(PN19_SCHALTER) ? "Das Ist wurde von Hand korrigiert — Budget, Kandidaten und die Perioden unten folgen der Korrektur (verteilt nach den Stunden im Plan)." : "Das Ist wurde von Hand korrigiert — Budget und Kandidaten folgen der Korrektur; die Perioden unten zeigen den Plan.")}</div>}
          {!perioden.length && <PlanNichtGelesen weeks={weeks} className="hint"><div className="hint">{tt("Noch kein Einsatz trägt die Nummern dieses Projekts.")} <SchrittZumPlan projekt={projekt} /></div></PlanNichtGelesen>}
          {!!perioden.length && <div className="table-scroll ts-karten">
            {/* 04.09.2026, ronde RESPONSIVE — les periodes d'un projet sont une
                LISTE DE LECTURE : sous 620 px chaque periode devient une carte
                (`karten` + `data-l`), le libelle en titre et les trois chiffres
                sur leurs lignes, montant tabulaire a droite. Au-dessus de
                620 px le tableau ne bouge pas. */}
            <table className="tbl tbl-karten"><thead><tr>
              <th>{tt("Zeitraum")}</th><th className="r">{tt("Schichten")}</th>
              <th className="r">{tt("Stunden")}</th><th className="r">{tt("Verbraucht")}</th><th className="c no-print" /></tr></thead>
              <tbody>{perioden.map((z) => (<Fragment key={z.key}>
                <tr>
                  <td className="b" data-lbl={tt("Zeitraum")}>{z.label}</td>
                  <td className="r tnum" data-lbl={tt("Schichten")}>{z.schichten}</td>
                  <td className="r tnum" data-lbl={tt("Stunden")}>{stunden(z.stunden)}</td>
                  <td className="r tnum" data-lbl={tt("Verbraucht")}>{stand.ohnePreis ? "—" : euro(z.verbraucht)}</td>
                  <td className="c no-print"><button className="linkbtn"
                    onClick={() => setAufgeklappt(aufgeklappt === z.key ? null : z.key)}>
                    <span className="pj-rg-chev" aria-hidden="true" />{aufgeklappt === z.key ? tt("zu") : zw(z.baustellen.length, "Baustelle", "Baustellen")}</button></td>
                </tr>
                {aufgeklappt === z.key && z.baustellen.map((bst) => (
                  <tr key={bst.key} className="pj-bst">
                    <td colSpan={5}>
                      <span className="fns">{bst.titel}{bst.anr ? ` · A-Nr ${bst.anr}` : ""}{bst.pnr ? ` · ${tt("Projekt-Nr.")} ${bst.pnr}` : ""} · {bst.weekTag}</span>{" "}<button type="button" className="linkbtn no-print" data-anker="projekte.kw-postfach" title={tt("Im Baustellen-Postfach öffnen")} onClick={() => zuSchirm("postfach", bst.key, { aktuelleView: "projekte" })}><LinienIcon name="inbox" size={16} />{tt("Postfach")}</button>   {/* m1/ba-04 (Wortlaut 1577) : « une KW dépliée montre ses Baustellen avec lien vers le Postfach existant » */}
                    </td>
                  </tr>))}
              </Fragment>))}</tbody></table>
          </div>}
        </div>
      </section>

      {/* ---- Les CANDIDATS de la machine ---- */}
      {!modell && <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("💡")}</span>
          <span className="sec-t" data-anker="projekte.nachtrag-kandidaten">{tt("NACHTRAG-KANDIDATEN")} ({kandidaten.length})<span className="pj-sec-zahl"> {tt("Die Maschine erkennt, der Mensch entscheidet.")}</span></span></div>
        {/* §9.3 — les détections que la comparaison au Soll ne peut PAS voir :
            du monde en plus, une prolongation, un changement demandé par le
            client, un véhicule ou un hébergement de plus. Elles complètent
            les candidats ci-dessous, elles ne les remplacent pas. */}
        {(() => {
          const erk = nachtragErkennen({
            plan: { stunden: sollGesamtLv(projekt) ?? Object.values(projekt.sollStunden || {})
              .reduce((s, v) => s + (+v || 0), 0),   /* 12.12 · soll_lv_gruppen_1212 : AN → le Soll effectif (pools une fois) */
            bisDatum: (projekt.zeitraum && projekt.zeitraum.bis) || "" },
            ist: { stunden: ist.gesamtStunden,
              bisDatum: istRand.bisDatum,
              personen: istRand.personen,
              kundenaenderungen: projekt.kundenaenderungen || [] } });
          if (!erk.funde.length) return null;
          return (
            <div className="sec-b">
              <div className="fns pj-erkl">{tt("Über das Vereinbarte hinaus gearbeitet — was hier steht, ist noch kein Nachtrag: es ist der Hinweis, dass einer fällig sein könnte.")}</div>
              <div className="kf-liste pj-abstand">
                {erk.funde.map((f, i) => (
                  <div key={i} className="kf-item orange">
                    <div className="kf-item-h">
                      <b className="kf-item-t">{tt(f.wort)}</b>
                      <span className="grow" />
                      {f.menge && <span className="kf-chip grau">{f.menge}</span>}
                      <span className={"kf-chip " + (f.sicherheit === "gemessen" ? "blau" : "grau")}>
                        {tt(f.sicherheit === "gemessen" ? "gemessen" : "Hinweis")}</span>
                    </div>
                    <div className="kf-item-z"><span className="fns">{tt(f.text)}</span></div>
                  </div>))}
              </div>
            </div>);
        })()}
        <div className="sec-b">
          {!kandidaten.length && <div className="hint">{tt("Nichts über dem Soll — alles im Rahmen.")}</div>}
          {/* 04.09.2026 : un candidat est une LIGNE d'une liste — jeton de type
              à gauche, objet qui replie au milieu, montant à droite en
              tabulaire, aligné d'une ligne à l'autre. La même forme que les
              constats juste au-dessus ; le `.uk-karte` en faisait des blocs. */}
          <KandidatenListe kandidaten={kandidaten} alsEinen={darfSchreiben && nachtragGruppeAn() ? (g) => gruppeErfassen(g, { projekt, akteur, toast }) : null}
          karte={(k) => (
            <div key={k.ref} className="kf-item orange">
              <div className="kf-item-h">
                <span className="kf-chip orange">{tt(k.typLabel)}</span>
                <b className="kf-item-t">{betreffAnzeige(k.betreff)}</b>
                {k.betrag > 0 && <ZahlBlock gross={euro(k.betrag)}
                  klein={k.menge ? `${zahlDe(k.menge)} ${k.einheit || ""}`.trim() : tt("geschätzt")} />}
              </div>
              {darfSchreiben && <div className="fgrid no-print pj-abstand">
                <label className="f2">{tt("Begründung (kommt ins Dokument)")}
                  <input className="inp" value={begruendung[k.ref] || ""}
                    onChange={(e) => setBegruendung({ ...begruendung, [k.ref]: e.target.value })} /></label>
                <div className="fakt"><button className="btn-dark" data-anker="projekte.nachtrag-erfassen" onClick={() => erfassen(k)}><LinienIcon name="waage" size={16} />{tt("Als Nachtrag erfassen")}</button></div>
              </div>}
            </div>)}
          />
        </div>
      </section>}

      {/* ---- Les Nachträge erfasst : le circuit + le PDF ---- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span>
          <span className="sec-t" data-anker="projekte.nachtraege">{tt("NACHTRÄGE")} ({projektNachtraege.length})</span>
          {/* §9.3 — ce qui est acquis, ce qui est encore en jeu, et ce qui
              dort depuis trop longtemps. Un Nachtrag oublié en « erfasst »
              est une prestation offerte au client. */}
          <span className="sec-act fns">{tt(nachtragUebersicht(
            projektNachtraege.map((n) => ({ ...n, betragCt: Math.round((+n.betrag || 0) * 100) }))).text)}</span>
        </div>
        <div className="sec-b">
          {/* n°108 : la saisie LIBRE — pour ce que la machine ne détecte pas. */}
          {darfSchreiben && <div className="no-print pj-abstand">
            {!freiOffen
              ? <button className="btn-ghost sm" onClick={() => { const L = projekt.lose || []; setFrei((f) => ({ ...f, losId: L.length === 1 ? L[0].id : L.some((l) => l.id === f.losId) ? f.losId : "" })); setFreiOffen(true); }}><LinienIcon name="plus" size={16} />{tt("Nachtrag frei erfassen")}</button>
              : <div className="fgrid">
                {schalterAn(NACHTRAG_TRACKER_SCHALTER) && <TrackerLosWahl lose={projekt.lose || []} value={frei.losId || ""} onChange={(v) => setFrei({ ...frei, losId: v })} />}{/* T51 W3 · E16 : sous AN, le Los est obligatoire */}<label className="f2">{tt("Betreff")}
                  <input className="inp" value={frei.betreff} onChange={(e) => setFrei({ ...frei, betreff: e.target.value })} /></label>
                <label>{tt("Menge")}
                  <ZahlFeld className="inp w-menge" value={frei.menge} onChange={(e) => setFrei({ ...frei, menge: e.target.value })} /></label>
                <label>{tt("Einheit")}
                  <input className="inp w-kurz" value={frei.einheit} onChange={(e) => setFrei({ ...frei, einheit: e.target.value })} /></label>
                <label>{tt("Betrag €")}
                  <ZahlFeld className="inp w-betrag" geld value={frei.betrag} onChange={(e) => setFrei({ ...frei, betrag: e.target.value })} /></label>
                <label className="f2">{tt("Begründung (kommt ins Dokument)")}
                  <input className="inp" value={frei.begruendung} onChange={(e) => setFrei({ ...frei, begruendung: e.target.value })} /></label>
                <div className="fakt">
                  <button className="btn-ghost sm" onClick={() => setFreiOffen(false)}>{tt("Abbrechen")}</button>
                  <WarteKnopf disabled={schalterAn(NACHTRAG_TRACKER_SCHALTER) && !!losPflicht(frei, projekt.lose)} title={schalterAn(NACHTRAG_TRACKER_SCHALTER) && losPflicht(frei, projekt.lose) ? tt(losPflicht(frei, projekt.lose)) : undefined} onClick={async () => {
                    try { const trackerAn = schalterAn(NACHTRAG_TRACKER_SCHALTER), losFehler = trackerAn ? losPflicht(frei, projekt.lose) : null; if (losFehler) throw new Error(tt(losFehler));   /* T51 W3 · E16 : AUS = la création d'aujourd'hui, sans Los */
                      const n = await projekteRepository.nachtragErfassen({ projektId: projekt.id, typ: "frei", ...(trackerAn ? { ref: `lv:${frei.losId}` } : {}),
                        betreff: frei.betreff, menge: +frei.menge || 0, einheit: frei.einheit,
                        betrag: +frei.betrag || 0, begruendung: frei.begruendung }, akteur);
                      setFreiOffen(false); setFrei({ betreff: "", menge: "", einheit: "h", betrag: "", begruendung: "", losId: "" });
                      toast && toast(n && n.schonVorhanden
                        ? tt("Dieser Nachtrag ist schon erfasst — es wurde kein zweiter angelegt.")
                        : tt("Nachtrag erfasst ✓"));
                    } catch (e) { toast && toast(e.message, "err"); }
                  }}><LinienIcon name="waage" size={16} />{tt("Erfassen")}</WarteKnopf>
                </div>
              </div>}
          </div>}
          {!projektNachtraege.length && <div className="hint">{tt("Noch keiner erfasst.")}</div>}{nachtragTerrainAn() && <MehrleistungenListe projekt={projekt} darfNachtrag={darfSchreiben} akteur={akteur} toast={toast} tt={tt} />}{/* M3 NACHTRAG TERRAIN (08.12) : pas 2 — les Mehrleistungen déclarées au Kasten, à reprendre en Nachtrag ; AUS = rien */}
          {/* 04.09.2026 : UNE ligne par Nachtrag — le numéro et l'état à
              gauche, l'objet qui replie, le montant à droite en tabulaire.
              Le liseré de la carte porte la couleur du statut : on voit d'un
              coup d'œil ce qui dort en « erfasst » et ce qui est acquis. */}
          {schalterAn(NACHTRAG_TRACKER_SCHALTER) && <TrackerRegister projekt={projekt} nachtraege={projektNachtraege} />}{/* T51 W3 : le registre du Tracker, read_from projekte:nachtrag_tracker (AUS : pas monté, la liste reste telle quelle) ; les gestes restent sur les cartes */}<div className="kf-liste">
          {!modell && projektNachtraege.map((n) => {
            // §9.3 : le chemin autorisé vit dans nachtrag.js — une seule
            // source, pour que l'écran et le repository ne divergent pas.
            const naechste = nachtragNaechste(n.status)   // PN-10 : genehmigt → storniert sous projekte:nachtrag_storno
              .filter((s) => darfEntscheiden || (s !== "genehmigt" && s !== "abgelehnt" && !(n.status === "genehmigt" && s === "storniert")));
            return (
              /* 14.10.2026, ANC3 — `chefin-nachtrag` (14 cit.) : LE GESTE QUI
                 TRANCHE un Nachtrag. Le circuit est ancré de bout en bout
                 (`projekte.nachtrag-kandidaten`, `.nachtrag-erfassen`,
                 `.nachtraege`, `.nachtrag-pdf`, `.nachtrag-status`) mais aucune
                 de ces cinq ancres ne nomme la DÉCISION : on pouvait suivre un
                 Nachtrag sans pouvoir le trancher. La carte porte le nom avec son
                 identité à côté, et le bouton de transition gagne `data-wert`
                 (l'idiome de `notation.notation.schuld-entscheiden`) : la
                 décision se vise alors exactement —
                 `[data-anker="chefin-nachtrag"][data-id=…] [data-wert="genehmigt"]`. */
              <div key={n.id} className={"kf-item " + (STATUS_CHIP[n.status] || "grau")} data-anker="chefin-nachtrag" data-id={n.id} data-such-key={"nachtrag:" + n.id}>
                <div className="kf-item-h">
                  <span className="kf-chip grau">{n.nr}</span>
                  {/* 17.09.2026 — la pastille disait la CLEF de la machine
                      (« pruefung »), pas le mot du concept. `NACHTRAG_STATUS_WORT`
                      existe pour cela dans nachtrag.js, où vivent déjà le chemin
                      et la vue d'ensemble : une seule table de mots, sinon
                      l'écran et le refus de la porte ne nomment pas le même
                      état (nachtrag.js:155 cite déjà cette table). */}
                  <span className={"kf-chip " + (STATUS_CHIP[n.status] || "grau")}>
                    {tt(NACHTRAG_STATUS_WORT[n.status] || n.status)}</span>
                  <b className="kf-item-t">{betreffAnzeige(n.betreff)}</b>
                  <ZahlBlock gross={+n.betrag > 0 ? euro(n.betrag) : tt("Betrag fehlt")}
                    klein={n.menge > 0 ? `${zahlDe(n.menge)} ${n.einheit || ""}`.trim() : undefined} />{/* audit 10.11 (ln m3) : le type se lit une fois, juste dessous */}
                </div>
                <div className="kf-item-z">
                  <span className="fns">{tt(n.typLabel || n.typ)}</span>
                  {n.begruendung && <span className="fns"><LinienIcon name="chat" size={14} />{n.begruendung}</span>}{n.rechnungNr && <span className="fns" data-nachtrag-rechnung={n.rechnungNr}>{tt("Rechnung")} {n.rechnungNr}</span>}{/* audit 10.11 (ln M4) */}
                </div>
                {/* n°115 — la décision porte son motif. Il est OBLIGATOIRE
                    pour une Ablehnung (décision du 09.08 : « un refus exige
                    son motif ») et bienvenu pour un accord : le numéro de
                    commande du client a sa place ici. Le texte rejoint le
                    `verlauf` du Nachtrag et l'événement, et il part au
                    Projektmanager avec la notification. */}
                {darfSchreiben && schalterAn(NACHTRAG_TRACKER_SCHALTER) && naechste.includes("genehmigt") && (n.positionen || []).length > 0 && <TrackerMengeGenehmigt n={n} value={mengenEntwurf[n.id]} onChange={(m) => setMengenEntwurf((g) => ({ ...g, [n.id]: m }))} />}{/* T51 W3 · E4 (AN) */}{darfSchreiben && naechste.some((s) => s === "genehmigt" || s === "abgelehnt" || s === "storniert") && (   /* AUD-D14-005 : le storno demande son motif */
                  <label className="lbl pj-abstand">
                    {tt("Grund der Entscheidung (Pflicht bei Ablehnung)")}
                    {/* 04.09.2026, règle (3) de Proprietaire · audit des champs,
                        territoire 5 : ce champ n'avait AUCUNE className —
                        ni bordure, ni rayon, ni padding, ni la police de la
                        maison, à côté de boutons `.btn-ghost`. Le motif d'un
                        refus qui part au client se tapait dans un champ nu. */}
                    <input type="text" className="inp" value={entscheidGrund[n.id] || ""}
                      onChange={(e) => setEntscheidGrund((g) => ({ ...g, [n.id]: e.target.value }))} />
                  </label>
                )}
                <div className={"kf-lt-akt no-print pj-nt-akt" + (ntMehr[n.id] ? " mehr-offen" : "")}>{darfSchreiben && naechste.filter((s) => s === naechste.find((x) => NT_PRIMAER.includes(x))).map((s) => <button key={s} className="btn-dark sm pj-nt-primaer" data-anker="projekte.nachtrag-status" data-wert={s} onClick={() => statusSetzenEinmal(n, s)}><LinienIcon name={AKTION_ICON[s] || "check"} size={16} />{tt(AKTION_LABEL[s] || s)}</button>)}
                  <span className="pj-nt-sek"><button className="btn-ghost sm" data-anker="projekte.nachtrag-pdf" onClick={() => pdf(n)}><LinienIcon name="doc" size={16} />{tt("PDF (für den Kunden)")}</button>
                  {darfSchreiben && naechste.filter((s) => s !== naechste.find((x) => NT_PRIMAER.includes(x))).map((s) => (
                    <button key={s} className="btn-ghost sm" data-anker="projekte.nachtrag-status" data-wert={s} onClick={() => statusSetzenEinmal(n, s)}><LinienIcon name={AKTION_ICON[s] || "punkt"} size={16} />{tt(AKTION_LABEL[s] || s)}</button>))}</span><button type="button" className="btn-ghost sm pj-nt-mehr" aria-expanded={!!ntMehr[n.id]} aria-label={tt("Weitere Aktionen")} title={tt("Weitere Aktionen")} onClick={() => setNtMehr((m) => ({ ...m, [n.id]: !m[n.id] }))}>…</button>
                </div>{darfSchreiben && <NachtragBearbeiten n={n} akteur={akteur} toast={toast} />}{schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) && <NachtragZahlung n={n} akteur={akteur} toast={toast} darfSchreiben={darfSchreiben} />}{/* PN-07 (K21.17 b) : Zahlungseingang, AUS = rien */}{schalterAn(NACHTRAG_ZAHLUNG_SCHALTER) && <NachtragNachweis n={n} akteur={akteur} toast={toast} darfSchreiben={darfSchreiben} />}{/* PN-08 (K21.13) : Nachweis, AUS = rien */}{/* AUD-D14-005 (05.11.2026) : erfasst/Prüfung — modifier (fin du fichier) */}{nachtragTerrainAn() && <NachtragTerrainKarte n={n} drole={drole} toast={toast} tt={tt} mitNachweis={!(darfSchreiben && schalterAn(NACHTRAG_ZAHLUNG_SCHALTER))} ohneZaehler={schalterAn(NACHTRAG_ZAHLUNG_SCHALTER)} />}{/* M3 NACHTRAG TERRAIN (08.12) : pas 3a/3b (droit nachtrag_nachweis ou nachtrag) ; le bloc Nachweis ne double pas PN-08 ; AUS = rien */}
                <NachtragSpur n={n} />{/* Et une fois décidé, le motif se LIT — sinon on l'aurait
                    écrit pour un journal que personne n'ouvre. */}
                {(() => {
                  const d = [...(n.verlauf || [])].reverse()
                    .find((v) => (v.nach === "abgelehnt" || v.nach === "genehmigt") && String(v.notiz || "").trim());
                  return d ? (
                    <div className="fns">{tt(d.nach === "abgelehnt" ? "Abgelehnt" : "Genehmigt")}
                      {/* Les dossiers d'avant le 01.10 portent un libellé de
                          profil dans ce champ : il ne se rend pas comme un nom.
                          Le vrai auteur de ces mouvements est au Verlauf, qui
                          l'a toujours écrit par `akteurPerson`. */}
                      {akteurPerson(d.akteur) ? ` · ${akteurPerson(d.akteur)}` : ""} — {d.notiz}</div>
                  ) : null;
                })()}
              </div>);
          })}
          </div>
          {!!projektNachtraege.length && <div className="fns pj-erkl">{tt("Genehmigte Nachträge zählen zum Erlös des Projekts — die Rentabilität des Statistikers wird wahr.")}</div>}{/* M11 PROJEKT-FORMAT-1204 : sans Nachtrag, un seul état vide (« Noch keiner erfasst. ») */}
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — AUD-D14-005 (second volet) : la
//  MODIFICATION d'un Nachtrag tant qu'il n'est pas chez le client (erfasst,
//  Prüfung). La règle et la trace vivent dans le repository
//  (`nachtragAendern`, NACHTRAG_AENDERBAR) ; l'écran ne fait que proposer.
//  En fin de fichier : ProjekteBereich.jsx est cité par numéro de ligne.
// ============================================================
function NachtragBearbeiten({ n, akteur, toast }) {
  const [offen, setOffen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState(null);
  if (!n || !NACHTRAG_AENDERBAR.includes(n.status)) return null;
  if (!offen || !f) return (
    <div className="kf-lt-akt no-print">
      <button className="btn-ghost sm" data-anker="projekte.nachtrag-aendern" onClick={() => {
        const werte = { betreff: n.betreff || "", menge: n.menge ? String(n.menge) : "", einheit: n.einheit || "",
          betrag: n.betrag != null ? String(n.betrag) : "", begruendung: n.begruendung || "" }; setF({ ...werte, _start: werte });   // ZahlFeld : la valeur en forme JavaScript (« 7.5 ») ; m1/ba-04 (revue F5) : `_start` = ce qu'on a vu à l'ouverture — seul ce qui a changé depuis part
        setOffen(true);
      }}><LinienIcon name="stift" size={16} />{tt("Bearbeiten")}</button>
    </div>);
  const zahl = (v) => +String(v == null ? "" : v).replace(",", ".") || 0;
  return (
    <div className="fgrid no-print pj-abstand" data-anker="projekte.nachtrag-aendern-form">
      <label className="f2">{tt("Betreff")}
        <input className="inp" value={f.betreff} onChange={(e) => setF({ ...f, betreff: e.target.value })} /></label>
      <label>{tt("Menge")}
        <ZahlFeld className="inp w-menge" value={f.menge} onChange={(e) => setF({ ...f, menge: e.target.value })} /></label>
      <label>{tt("Einheit")}
        <input className="inp w-kurz" value={f.einheit} onChange={(e) => setF({ ...f, einheit: e.target.value })} /></label>
      <label>{tt("Betrag €")}
        <ZahlFeld className="inp w-betrag" geld value={f.betrag} onChange={(e) => setF({ ...f, betrag: e.target.value })} /></label>
      <label className="f2">{tt("Begründung (kommt ins Dokument)")}
        <input className="inp" value={f.begruendung} onChange={(e) => setF({ ...f, begruendung: e.target.value })} /></label>
      <div className="fakt">
        <button className="btn-ghost sm" disabled={busy} onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
        <button className="btn-dark" disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            const form = (x) => ({ betreff: x.betreff, menge: zahl(x.menge), einheit: x.einheit, betrag: zahl(x.betrag), begruendung: x.begruendung });
            const r = await projekteRepository.nachtragAendern(n.id, nurGeaendert(form(f._start || f), form(f)), akteur);   // m1/ba-04 (revue F5) : un champ resté tel quel n'écrase pas la correction d'un collègue
            setOffen(false);
            toast && toast(r && r.unveraendert ? tt("Keine Änderung") : tt("Gespeichert ✓"));
          } catch (e) { toast && toast(e.message, "err"); }
          setBusy(false);
        }}>{tt("Speichern")}</button>
      </div>
    </div>);
}
// ------------------------------------------------------------
//  PROJEKT-FORMAT-1204 (M11, 04.12) : la mise en forme du module vit dans src/styles/projektFormat.js ;
//  ici seulement des classes et l'ordre des blocs (une carte par Bereich, étiquettes au-dessus des champs,
//  aide en ligne au lieu des boîtes pointillées). Aucun chiffre, aucun droit, aucun geste n'a changé.
// ------------------------------------------------------------
