// ============================================================
//  LnPostfach — 30.09.2026 · Wortlaut 266 : LE LEISTUNGSNACHWEIS-POSTFACH.
//
//  CE QUE PROPRIETAIRE A DIT : « les lnachweissignerdigitalement ou sur papier
//  form et upload et envoyer au ln manAGERdoivent pouvoir etre ranger ds l app
//  par kalenderwoche...donc il faut creer une sorte de leistungsnachweis
//  postfach » ; « qui sera naturellement lier au baustelle postfach » ; « non
//  pas seulement par kalenderwoche..le sortierung pourra se faire pro tag ,
//  pro woche , pro monat ou pro jahr » ; « et cadoit etre completemnt lier au
//  baustellepostfach...si le zuordnung est fait ds l un des 2 module..le
//  sortierung se fait automatiquement dans lautre ».
//
//  ============================================================
//  TROIS LECTURES, UNE SEULE SOURCE ET DES FILTRES PARTAGÉS (concept §3).
//   · « Zu tun »      — ce que le manager doit faire maintenant. Ouverte par
//                       défaut, parce que c'est la question qu'il pose.
//   · « Nach Zeitraum » — les quatre tris : Tag, Woche, Monat, Jahr.
//   · « Deckung »     — les attentes confirmées, ce qui les couvre, ce qui
//                       reste ouvert. Le taux reste « nicht gemessen » tant
//                       que la règle client/modèle n'est pas établie (§7), et
//                       l'écran le DIT au lieu d'un chiffre. Aucun geste sur
//                       un DOSSIER ici ; les seuls gestes portent sur les
//                       attentes (confirmer, excepter) et sur la semaine.
//
//  01.10.2026 · L3b — LES PALIERS 3 ET 4 DU CONCEPT (§7 à §12) :
//   · le radar lit le plan par lui-même (`postfachLage.js`), avec le constat
//     de la Durchführung et la confirmation du manager ; la trace du plan
//     (« entfallen ») et la demande de réexamen d'une semaine close ;
//   · « Zu tun » porte les tâches de la FILE UNIQUE (`postfachFile.js`), avec
//     leur priorité, ses faits, et l'absence d'échéance nommée ;
//   · les propositions de rapprochement disent leurs raisons (§9), et la
//     demande préparée nomme le dossier et le manque précis ;
//   · chaque geste lit SON droit (`postfachRechte`), et l'archivage n'est
//     qu'une proposition ;
//   · la passerelle du flux classique dit ce qui correspond (§12) ;
//   · DÉCISION 30 : une pièce à cheval vit dans le groupe de son début, et
//     chaque groupe traversé porte une RÉFÉRENCE marquée, jamais comptée.
//
//  CET ÉCRAN NE CALCULE RIEN. Tout vient de `modules/ln/postfach.js`, la
//  lecture commune que la section « Leistungsnachweise » du Baustellen-
//  Postfach lit AUSSI. C'est l'osmose de la clause 266 : il n'y a qu'un
//  rangement, donc il n'y a qu'une lecture. Un second calcul ici aurait
//  divergé du premier au premier correctif.
//
//  CET ÉCRAN N'ÉCRIT RIEN LUI-MÊME NON PLUS : chaque geste passe par SA porte
//  (`dokumentAblage.zuordnen`, `papierLnAnlegen`, `freigeben`, `akzeptieren`,
//  `korrekturAnfordern`, `lnPostfachRepository.kwSchliessen`), et le refus de
//  la porte s'affiche MOT POUR MOT.
//
//  ============================================================
//  CE QU'IL NE FAIT JAMAIS.
//   · Il ne devine AUCUNE Zuordnung. Le chantier ouvert PRÉREMPLIT la
//     proposition ; « le contexte d'ouverture ne prouve pas que le scan lui
//     appartient » (§5), alors la confirmation reste un geste humain.
//   · Il n'écrit jamais zéro pour un inconnu. Une source non lue porte
//     « nicht gemessen », une lecture réussie sans résultat dit « aucun LN »,
//     et une lecture partielle dit sa limite.
//   · Il n'additionne pas signé, reçu et accepté : ils se recoupent, et la
//     barre des comptes les montre côte à côte, jamais en somme.
//
//  UN BOUTON QUI REFUSE RESTE À SA PLACE, GRISÉ, AVEC SON MOTIF (S38).
//
//  CHARTE 4B et clause 228 : classes déclarées dans `src/styles.js` (préfixe
//  `.lnp-`), jetons de P0, aucune couleur en dur, une colonne sous 390 px,
//  cibles de 44 px, focus visible. Chaque texte passe par `tt()`.
// ============================================================
import { useBueroProjekte } from "../useBueroProjekte.js"; import { bueroVarianteLeser, bueroProjektFuerDokument, lnProjektBueroAn, bueroFreigabeErlaubt, FREIGABE_NACH_BUERO_TEXT } from "../projektBuero.js"; import { freigabeFragen } from "../freigabeVersand1223.js"; import { lnDokumentAbrechenbar } from "../abrechenbarGlocke.js"; import { lnQrRueckgabeVersuchen, LN_QR_TEXT } from "../lnQr.js"; /* OF-1 (03.12, AUS) : le QR du retour Büro */ import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useMemo, useState } from "react"; import PdfSeiten from "../../../components/PdfSeiten.jsx"; import { LnDrehKnopf } from "./LnDrehAnsicht.jsx";   // 02.11.2026 · HOTFIX : <object> PDF refusé en prod (object-src 'none')
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { tt } from "../../../i18n.js"; import LnIkon, { mitQuelleIkon } from "./LnIkon.jsx"; import { LAGE_ROT, LAGE_AMBER, kernLage, aktZeile } from "../postfachKarte.jsx"; import { usePasstPlatzhalter } from "../../../lib/feldPassung.js";   // M13 (04.12) format LN : LnIkon, les icônes du module à la place des emoji (règle 9)
import { clean } from "../../../lib/format.js"; import "../lnPostfachBreite.css";   // 17.11 : rangée de filtres pleine largeur au bureau (LN-Management)
import { useAssistentMelden, postfachRadarKonstate } from "../../zwillingZustand/assistenten.js"; /* Z1 étape 2b (zwilling:ein_zustand_1213, AUS : rien ne part ; zeilenneutral) */ import DatumFeld from "../../../components/DatumFeld.jsx";   // 01.10 : plus un seul champ de date nu (banc agenten-datumfeld)
import { dateLabel, revDate, isoDay } from "../../../lib/dates.js"; import { berlinTag, berlinZeit } from "../../../lib/dates.js";   // M3 GROS-3 n°16/17
import { prepFile, getFile, downloadDataUrl } from "../../../lib/files.js";
// 23.10.2026 · Wortlaut « oui tout ce qui est LN uniquement en pdf » — MEME le
// SCAN d un Nachweis papier. La regle coute ici quelque chose, et Proprietaire l a
// tranchee en connaissant le mot « tout » : celui qui range un papier le
// convertit en PDF d abord. L autorite est celle des quatre chemins.
import { PDF_ACCEPT, nurPdfPruefen } from "../../../lib/dokument/nurPdf.js"; import { DIGITAL_HINWEIS } from "../logic.js"; import { lnDigitalHinweisAn } from "../../../lib/dokument/lnL1Schalter.js"; import { lnFotosAlsPdf, lnFotoPdfAn, LN_FOTO_ACCEPT } from "../../../lib/lnPapier.js";   // P75 · QCM D6, D9
import { schreibFehlerText } from "../../../lib/storage.js";
import { DROLE_LABEL, darfSchreiben } from "../../../lib/roles.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js"; import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";
import { LNW_TYPEN, LNW_PAPIER_VORLAGE } from "../../../lib/lnwVordruck.js"; import { frage } from "../../../lib/frage.js";
import { registerRepository } from "../../datencenter/registerRepository.js";
import { lnPostfachRepository, LN_POSTFACH_QK, LN_POSTFACH_STAND_QK } from "../postfachRepository.js";
import {
  fuerBaustelle, nachZeitraum, filtern,
  deckung, kwSchliessbar, kwVonIso, kwSpanneVonTag,
  ACHSEN, ACHSE_TAG, ACHSE_WOCHE, NICHT_GEMESSEN, quelleStandWort,
  LN_TRAEGER, KONTROLLE_OFFEN, KONTROLLE_ANGENOMMEN, KONTROLLE_KORREKTUR,
  AKTION, zoneName, ERWARTUNG_STAND, Z_ARCHIVIERT, EINGANG_MITARBEITER, MA_STATUS, MA_STATUS_TEXT, MA_HINWEIS_ZU, MA_HINWEIS_SIGNIERT, vonMitarbeiter, maStatusTrifft, mitarbeiterAuswahl, mitarbeiterWahl, baustellenAuswahl, offenVorAnnahme, annahmeGrund, dossierHerkunft,
} from "../postfach.js";
import { postfachRechnen, LN_ZEIGER_QK } from "../postfachLage.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { LN_POSTFACH_KEY } from "../postfachRepository.js";   // T28 (12.11) : la panne n'est pas « rien »
import { kwNachpruefung, BESTAETIGT_DURCH } from "../postfachRadar.js"; import { LN_EINHEIT_REGEL } from "../logic.js";   // AUD-D08-422
import {
  postfachAufgaben, zuordnungVorschlaege, pruefHinweise, anfrageEntwurf,
  postfachRechte, archivVorschlag, uebergangsTabelle, PRIO_STUFEN,
  KEINE_FRIST, KEINE_PERSON, ARCHIV_OHNE_ZUORDNUNG_TEXT,
} from "../postfachFile.js";
import { archivRecht, archivGeste, lnAuditFixAn } from "../auditFix1208.js"; import { lnNachStunden } from "../../zwillingRegler/verhalten/listenNachStunden.js"; import { nummerZiehenMoeglich, lnNummerZiehen, NUMMER_ZIEHEN_TEXT } from "../lnNummerZiehen.js";   /* M3 AUDIT 08.12 : C5/C6 (clé ln:audit_fix_1208), C1 (« Nummer ziehen ») */ import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn, lnOrdreUnterschriftAn, ZUR_UNTERSCHRIFT_SENDEN } from "../lnOrdre.js";   /* LN-ORDRE W3 (12.11) : « Prüfen » depuis la lecture Eingang */ import { lnKorrekturGrundListe, grundListeSetzen, grundListeTor } from "../korrekturGrund.js"; import { unterschriftAnfordern, anforderungMeldung } from "../unterschriftAnfordern.js"; import { bandKontextSetzen } from "../../zwillingRegler/verhalten/bandKontext.js"; /* Z1 F5b Fähigkeit 9 (13.12) */ import { zurUnterschriftMelden } from "../zurUnterschrift.js"; import LnEingangTafel from "./LnEingangTafel.jsx"; import { lnPostfachDesign1212An, lnNummerVon } from "../lnPostfachDesign1212.js"; import { projektTeilen } from "../lnProjektPostfach.js"; import LnProjektTafel from "./LnProjektTafel.jsx";   /* M3 12.12 (clé ln:postfach_design_1212, AUS : rien ne change) */ import { ohneDateien } from "../lnStruktur.js"; /* M9 (03.12) LN-STRUKTUR C */   // K3-LN-MITTEL (Audit 13-M1, 13-M2, 13-K1) · K3-LN-NAVI (#43 6534206218) : la vue de l'EINGANG

const SICHT_ZUTUN = "zutun";
const SICHT_ZEITRAUM = "zeitraum";
const SICHT_DECKUNG = "deckung"; const SICHT_EINGANG = "eingang"; const SICHT_PROJEKTE = "projekte";   // M3 12.12 : l'onglet des LN de projets (clé ln:postfach_design_1212)   // K3-LN-NAVI : « on doit bien unterscheiden les Leistungsnachweis reçus »
/** Les trois lectures, dans l'ordre où elles se présentent. La liste sert de
 *  GARDE à la lecture d'entrée : ce qui n'y est pas n'ouvre rien. */
const SICHTEN = Object.freeze([SICHT_ZUTUN, SICHT_ZEITRAUM, SICHT_DECKUNG, SICHT_EINGANG]);

/** Le libellé d'une axe de tri. Les quatre mots de Proprietaire, dans son ordre. */
const ACHSE_LABEL = { tag: "Pro Tag", woche: "Pro Woche", monat: "Pro Monat", jahr: "Pro Jahr" };

/** Le libellé d'un groupe, tel qu'il se lit. La clé reste la clé (elle trie) ;
 *  ce qui s'affiche est lisible, et ne se traduit pas mot à mot — « 2026-KW39 »
 *  porte déjà « KW », un sigle que la maison ne traduit pas. */
function gruppenLabel(achse, schluessel) {
  if (achse === ACHSE_TAG) {
    const d = revDate(schluessel);
    return d ? dateLabel(d) : schluessel;
  }
  return schluessel;
}

/** La pastille d'une situation. Le statut vit DANS sa pastille, jamais dans
 *  la couleur d'un bouton voisin (le faux vert du pictogramme, 12.09). */
function LageChip({ teil }) {
  const rot = LAGE_ROT;
  const amber = LAGE_AMBER;
  const gruen = ["angenommen", "digital_unterschrieben", "papier_erhalten", "zurueckgemeldet"];
  const cls = rot.includes(teil.code) ? "red"
    : amber.includes(teil.code) ? "amber"
      : gruen.includes(teil.code) ? "green" : "slate";
  return <span className={"wchip " + cls}>{tt(teil.text)}</span>;
}

export default function LnPostfach({
  // `data` porte les semaines ; sans lui, les Kästen du plan ne sont pas lus,
  // et le Postfach le DIT plutôt que de montrer des chantiers sans nom.
  data = null, week = null,   // AUD-D08-408 (04.11.2026) : la KW de l'en-tête borne la Deckung quand von/bis sont vides
  // `null` = le flux classique n'a pas été lu. `{}` = lu, aucune entrée.
  lnState = null,
  // Les Schichten du radar, sous la forme de `schichtenAusWochen`
  // (`{ sid, baustelleKey, baustelle, kunde, anr, datum, storniert,
  // durchgefuehrt }`). 01.10.2026 · L3b — `undefined` (le défaut) : l'écran
  // les tire LUI-MÊME du plan qu'il reçoit (`data.weeks`), par la même
  // fonction que la file du cockpit (`postfachLage.js`). Un tableau : les
  // lignes de l'appelant. `null` : « pas lues », et le radar le dit.
  schichten = undefined,
  drole = "", akteur = "", schreibRechte = null,
  // Monté DANS le Baustellen-Postfach : la lecture est restreinte au
  // chantier, et la Zuordnung est préremplie par lui.
  baustelleKey = "", eingebettet = false,
  // LA LECTURE PAR LAQUELLE L'ÉCRAN S'OUVRE, ET SON AXE. « À traiter » ouvre
  // en premier pour le manager, « mais "Par période" reste accessible
  // directement » (concept §3) : un appelant peut donc désigner la lecture et
  // l'axe d'entrée, et c'est aussi ce qui rend ces trois lectures mesurables
  // hors d'un navigateur. UN MOT INCONNU NE VIDE PAS L'ÉCRAN : il retombe sur
  // le défaut, parce qu'une faute d'appel ne doit pas se lire comme une panne.
  sichtAnfang = "", achseAnfang = "", ausschliessenDateien = null,   // M9 (03.12) LN-STRUKTUR C : monté dans « Zu prüfen » (clé ln:struktur_1203), les pièces déjà dans la file — retirées de la vue Eingang SEULE (C-2 e) ; null : rien ne change
  toast, dossierAnfang = "", nurProjekte = false /* 24.12.2026 : l'onglet « Vorbereitete LN der Projekte » — ces LN seuls */, stammdaten = null, mutiereStammdaten = null,   // B-06 (K1E-08) : le réglage « Korrektur-Gründe als Auswahlliste » (`sd.lnKorrekturGrundListe`) — sans eux, le texte libre d'aujourd'hui
}) {
  const lnGefallen = !!useLeseFehler("state:ln");   const qc = useQueryClient();
  // 01.10.2026 · L3b (§10, §11) — LES DROITS, GESTE PAR GESTE, LUS DANS LA
  // MATRICE QUE LES PORTES LISENT. Chaque bouton prend le sien ; le motif du
  // refus vient de la même lecture, et il est le même partout (S38).
  const rechte = useMemo(() => { const r = postfachRechte(drole, schreibRechte); return r && r.archivieren ? { ...r, archivieren: archivRecht(r.archivieren, drole, schreibRechte, { darf: darfSchreiben }) } : r; }, [drole, schreibRechte]);   // M3 AUDIT C6 (clé ln:audit_fix_1208) : AN, « Archivieren » suit aussi le droit étroit dokument_archivieren ; AUS = hier
  const darfOrdnen = rechte.zuordnen.darf;
  const rechtGrund = (g) => tt(rechte[g].grund || "");
  // QUI AGIT A UN NOM. Le libellé d'un profil n'est pas une personne : la
  // personne de la session d'abord, et `null` quand on ne la connaît pas —
  // jamais « LN-Management » inscrit comme l'auteur d'une décision.
  const wer = akteurPerson(akteur) || akteurPerson(verlaufAkteur()) || null;

  const dokQ = useQuery(dokumenteListeAbfrage());   // K3-SCHALTER-D2 : têtes sous tables (listenLeser.js) — postfachRechnen ne lit que la tête
  const kwQ = useQuery({ queryKey: LN_POSTFACH_QK, queryFn: () => lnPostfachRepository.list() });
  const standQ = useQuery({ queryKey: LN_POSTFACH_STAND_QK, queryFn: () => lnPostfachRepository.stand() });
  const zeigerQ = useQuery({ queryKey: LN_ZEIGER_QK, queryFn: () => registerRepository.zeiger() });
  const frisch = () => {
    try { qc.invalidateQueries({ queryKey: DOKUMENTE_QK }); } catch { /* hors React */ }
    try { qc.invalidateQueries({ queryKey: LN_POSTFACH_QK }); } catch { /* hors React */ }
  };

  const p12 = lnPostfachDesign1212An(); const [sicht, setSicht] = useState(   // M3 12.12 : p12 = clé ln:postfach_design_1212 (AUS : false, rien ne change)
    SICHTEN.includes(sichtAnfang) || (p12 && sichtAnfang === SICHT_PROJEKTE) ? sichtAnfang : SICHT_ZUTUN);
  const [achse, setAchse] = useState(
    ACHSEN.includes(achseAnfang) ? achseAnfang : ACHSE_WOCHE);
  const [suche, setSuche] = useState(""); const [suchFeld, suchPh, suchTitel] = usePasstPlatzhalter(tt("Baustelle, A-Nr., Kunde oder LN-Nummer"), tt("Suchen …")); // r363.6 (O1)
  const [fModell, setFModell] = useState(""); const [qrBestaetigen, setQrBestaetigen] = useState(""); const [qrHinweis, setQrHinweis] = useState("");   // OF-1 (AUS : jamais posés)
  const [fTraeger, setFTraeger] = useState("");
  const [fKontrolle, setFKontrolle] = useState("");
  // 01.10.2026 . décision 21-57 n°29 . LA FILE DES NON ATTRIBUÉS EXISTAIT SANS
  // PORTE. « Un scan qu on rattacherait d office à la Baustelle la plus
  // probable serait une attribution inventée » : le dossier porte donc déjà
  // `nicht_zugeordnet`, et `filtern` sait déjà lire `nurNichtZugeordnet`
  // (modules/ln/postfach.js). Personne ne l appelait. La règle était juste et
  // rien ne la déclenchait, pour la troisième fois de la journée.
  const [nurOffen, setNurOffen] = useState(false);
  const [von, setVon] = useState("");
  const [bis, setBis] = useState(""); const [filterAuf, setFilterAuf] = useState(false); const [maFilter, setMaFilter] = useState({ nurMa: false, status: "", person: "", baustelle: "" }); const [pruefDialog, setPruefDialog] = useState(null); const filterZahl = [fModell, fTraeger, fKontrolle, nurOffen, von, bis, maFilter.nurMa].filter(Boolean).length;   // K3-LN-FILTER (#20 6521767178, Punkt 8) : « Von Mitarbeitern eingegangen »
  // LA SÉLECTION VIT ICI, avec les filtres : ouvrir un dossier puis revenir
  // retrouve la période et les filtres, sur téléphone comme sur ordinateur
  // (§3, « sur mobile, le détail s'ouvre en conservant la période »).
  const [gewaehlt, setGewaehlt] = useState(dossierAnfang); const zutunAn = lnOrdreZutunAn(); const eingangOeffnen = zutunAn ? (id) => { setGewaehlt(id); if (typeof window !== "undefined" && window.requestAnimationFrame) window.requestAnimationFrame(() => { const el = document.querySelector('[data-testid="ln-postfach-eingang-offen"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: "start", behavior: "smooth" }); }); } : null;   // LN-ORDRE W3 : sous AN, « Prüfen » d'une ligne Eingang ouvre CE dossier au-dessus de la lecture
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [zuordnenFuer, setZuordnenFuer] = useState("");
  const [zuBaustelle, setZuBaustelle] = useState("");
  const [zuVon, setZuVon] = useState("");
  const [zuBis, setZuBis] = useState("");
  const [zuModell, setZuModell] = useState("");
  const [zuGrund, setZuGrund] = useState("");
  const [neuOffen, setNeuOffen] = useState(false);
  const [neuHerkunft, setNeuHerkunft] = useState("");
  const [vorschau, setVorschau] = useState(null);
  // 01.10.2026 · L3b — le motif commun des gestes du radar (§7) : confirmer
  // une attente, la retirer, nommer une exception, rouvrir une semaine. Un
  // seul champ, parce qu'un geste sans motif est refusé par sa porte.
  const [erwGrund, setErwGrund] = useState("");
  const [prioFuer, setPrioFuer] = useState("");
  const [prioStufe, setPrioStufe] = useState("hoch");
  const [prioGrund, setPrioGrund] = useState("");
  const [anfrage, setAnfrage] = useState(null);

  // LA LECTURE COMPLÈTE, CALCULÉE PAR LA MÊME COMPOSITION QUE LA FILE DU
  // COCKPIT (`postfachLage.js#postfachRechnen`). `undefined` = la requête n'a
  // pas répondu : la source reste non mesurée, jamais vide.
  const bueroProjekte = useBueroProjekte(); const bueroFragen = (d) => freigabeFragen({ ...((dokQ.data || []).find((x) => x && x.id === d.dokumentId) || {}), zeitraum: d.zeitraum }, (bueroProjektFuerDokument(d, bueroProjekte) || {}).id || d.lnProjekt, { offen: d.offenePflicht }); /* P4 1223 : avant de libérer, ce qui part, à qui, quand */ const bueroOhneUnterschrift = (d) => lnPostfachDesign1212An() && !d.freigabe && d.herkunft !== "klassisch" && !bueroFreigabeErlaubt({ dokument: d.nachweise, projekt: bueroProjektFuerDokument(d, bueroProjekte) }).ok;   /* P4 1223 : la porte refuserait, le bouton le dit avant */ /* OF-1 (ln:projekt_buero_1203) : AUS = null, rien lu */ const rechnung = useMemo(() => postfachRechnen({
    dokumente: dokQ.data === undefined ? null : (dokQ.data || []),
    lnState,
    weeks: data && Array.isArray(data.weeks) ? data.weeks : null,
    stand: standQ.data === undefined ? null : standQ.data,
    zeiger: Array.isArray(zeigerQ.data) ? zeigerQ.data : null,
    schichten, varianteFuer: bueroVarianteLeser(bueroProjekte),   // OF-1 : AUS = null
  }), [dokQ.data, lnState, data, standQ.data, zeigerQ.data, schichten, bueroProjekte]);
  useAssistentMelden("ln_postfach_radar", postfachRadarKonstate, rechnung.deck); /* Z1 · étape 2b : prestations confirmées sans LN → file du Zwilling */ const kaesten = rechnung.kaesten;
  const lesungAlle = rechnung.lesung;
  const stand = rechnung.stand;

  const lesungBasis = useMemo(
    () => (clean(baustelleKey) ? fuerBaustelle(lesungAlle, baustelleKey) : lesungAlle),
    [lesungAlle, baustelleKey]); const teilung = useMemo(() => (p12 && lesungBasis ? projektTeilen(lesungBasis, { weeks: data && Array.isArray(data.weeks) ? data.weeks : null, bueroProjekte }) : null), [p12, lesungBasis, data, bueroProjekte]); const lesung = teilung ? teilung.ohne : lesungBasis;   // M3 12.12 (clé ln:postfach_design_1212) : les LN de projets Büro vivent dans l'onglet « Projekte » seul ; les quatre autres lectures lisent la lecture SANS eux (lnProjektPostfach.js). AUS : `teilung` null

  const gefiltert = useMemo(() => filtern(lesung.dossiers, {
    suche, modell: fModell, traeger: fTraeger, kontrolle: fKontrolle, von, bis,
    nurNichtZugeordnet: nurOffen, ...(maFilter.nurMa ? { eingang: EINGANG_MITARBEITER, maStatus: maFilter.status, mitarbeiter: maFilter.person, baustelle: maFilter.baustelle } : {}), mitarbeiterNachSchluessel: lnAuditFixAn(),
  }), [lesung, suche, fModell, fTraeger, fKontrolle, von, bis, nurOffen, maFilter]);
  // Le COMPTE se lit sur la lecture entière, pas sur la liste filtrée : une
  // file dont le nombre change quand on l ouvre ne dit plus combien il en
  // reste. Il vaut `null` tant que rien n est lu, jamais zéro par défaut.
  const offeneZahl = useMemo(() => (Array.isArray(lesung && lesung.dossiers)
    ? lesung.dossiers.filter((d) => !d.baustelleKey || !d.zeitraumBestaetigt).length
    : null), [lesung]);

  // 01.10.2026 · L3b (§8) — LES TÂCHES DE LA FILE UNIQUE, sur la lecture
  // ENTIÈRE (et non filtrée) : c'est le monde que la file du cockpit voit
  // aussi, donc les mêmes identifiants. La vue les restreint ensuite.
  const aufgabenAlle = useMemo(() => postfachAufgaben({
    lesung: lesungAlle, deckungsStand: rechnung.deck,
    prioritaeten: stand ? stand.prioritaeten : null,
  }), [lesungAlle, rechnung.deck, stand]);
  const aufgabeVon = useMemo(() => new Map(
    (aufgabenAlle.aufgaben || []).filter((a) => a.ref.art === "dossier").map((a) => [a.ref.id, a])),
  [aufgabenAlle]);

  const PRIO_RANG = (d) => {
    const a = aufgabeVon.get(d.id);
    return a ? PRIO_STUFEN.indexOf(a.prioritaet.stufe) : PRIO_STUFEN.length;
  };
  const zuTun = useMemo(
    () => gefiltert.filter((d) => d.aktion.code !== AKTION.NICHTS)
      .sort((x, y) => (PRIO_RANG(x) - PRIO_RANG(y))
        || ((aufgabeVon.get(y.id) ? aufgabeVon.get(y.id).rang : 0) - (aufgabeVon.get(x.id) ? aufgabeVon.get(x.id).rang : 0))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gefiltert, aufgabeVon]);

  const tri = useMemo(() => nachZeitraum(gefiltert, achse), [gefiltert, achse]);

  // LA COUVERTURE MONTRÉE : les attentes du périmètre (le chantier ouvert,
  // la période cherchée), contre les dossiers du périmètre filtré.
  const erwartungen = useMemo(() => {
    const e = rechnung.erwartungen;
    if (!Array.isArray(e)) return null;
    const k = clean(baustelleKey); const kw = !clean(von) && !clean(bis) && week && week.monday ? kwSpanneVonTag(berlinTag(week.monday)) : null;   // AUD-D08-408 : sans bornes, la semaine affichée (plus 23.09→21.12 sous « KW 45 »)
    return e.filter((x) => (!k || clean(x.baustelleKey) === k) && (!teilung || !teilung.schluessel.has(clean(x.baustelleKey))) && (!kw || (x.datum >= kw.von && x.datum <= kw.bis))
      && (!clean(von) || x.datum >= clean(von)) && (!clean(bis) || x.datum <= clean(bis)));
  }, [rechnung.erwartungen, baustelleKey, von, bis, week, teilung]);
  const deck = useMemo(() => deckung(erwartungen, gefiltert, {
    ausnahmen: stand ? stand.ausnahmen : null,
    zeiger: Array.isArray(zeigerQ.data) ? zeigerQ.data : null,
  }), [erwartungen, gefiltert, stand, zeigerQ.data]);
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S155-5 / S155-6 — LA CLÔTURE SE DÉCIDAIT SUR CE
  //  QUE L'ÉCRAN MONTRAIT.
  //
  //  `deck` est la couverture AFFICHÉE : les attentes coupées aux deux bornes
  //  de l'écran (`von`..`bis`) et bornées au chantier ouvert (`baustelleKey`),
  //  contre `gefiltert` — les dossiers déjà passés par les filtres de la file.
  //  `schliessbar` et le `offen` envoyé à la porte en sortaient. Trois façons
  //  de fermer une semaine encore ouverte :
  //    · `von` posé en milieu de semaine : les jours d'avant ne comptaient pas ;
  //    · `bis` posé plus loin : des attentes d'autres semaines entraient ;
  //    · dans la vue encastrée (`baustelleKey` posé), un seul chantier était
  //      contrôlé pour une clôture qui vaut pour toute la semaine.
  //
  //  La clôture a donc SON deck : la semaine ISO entière (lundi→dimanche de
  //  `kwDerAnsicht`), sans filtre de chantier et sans filtre de file. Celui
  //  qu'on AFFICHE ne change pas — il répond à une autre question.
  // ------------------------------------------------------------
  const abschlussErwartungen = useMemo(() => {
    const e = rechnung.erwartungen;
    if (!Array.isArray(e)) return null;
    const sp = kwSpanneVonTag(clean(von));
    if (!sp) return null;      // aucune semaine désignée : rien à mesurer
    return e.filter((x) => x.datum >= sp.von && x.datum <= sp.bis);
  }, [rechnung.erwartungen, von]);
  // R3.3 — auch die Dossiers OHNE Baustellen-Filter : in der eingebetteten
  // Ansicht (`baustelleKey`) war `lesung` schon auf EINEN Kasten gefiltert,
  // jede andere Baustelle der Woche zählte als ungedeckt, und « Woche
  // abschließen » blieb für immer gesperrt.
  const abschlussDeck = useMemo(() => deckung(abschlussErwartungen, (lesungAlle || lesung).dossiers, {
    ausnahmen: stand ? stand.ausnahmen : null,
    zeiger: Array.isArray(zeigerQ.data) ? zeigerQ.data : null,
  }), [abschlussErwartungen, lesungAlle, lesung, stand, zeigerQ.data]);
  const schliessbar = useMemo(() => kwSchliessbar(abschlussDeck), [abschlussDeck]);
  const erwZeile = useMemo(() => new Map(
    rechnung.erw && Array.isArray(rechnung.erw.zeilen) ? rechnung.erw.zeilen.map((z) => [z.sid, z]) : []),
  [rechnung.erw]);
  const uebergang = useMemo(() => uebergangsTabelle(lesung), [lesung]);
  const fehltAufgaben = useMemo(() => (aufgabenAlle.aufgaben || [])
    .filter((a) => a.ref.art === "erwartung" && a.erwartung
      && (!clean(baustelleKey) || clean(a.erwartung.baustelleKey) === clean(baustelleKey)) && (!teilung || !teilung.schluessel.has(clean(a.erwartung.baustelleKey)))),   // M3 12.12 : une attente de Kasten de projet reste à l'onglet « Projekte »
  [aufgabenAlle, baustelleKey, teilung]);

  const dossierVon = (id) => (teilung ? lesungBasis : lesung).dossiers.find((d) => d.id === id) || null;   // M3 12.12 : un LN de projet s'ouvre aussi
  const offenesDossier = gewaehlt ? dossierVon(gewaehlt) : null;

  // L'APERÇU PDF À CÔTÉ, SUR ORDINATEUR (§3). La pièce vient du magasin
  // d'octets ; sans pièce, le volet dit qu'il n'y a rien à montrer, et il ne
  // laisse pas croire à un document qui n'existe pas.
  useEffect(() => {
    let lebendig = true;
    const d = offenesDossier;
    const id = d && d.ausgabe && d.ausgabe.dateiId ? d.ausgabe.dateiId
      : (d && d.nachweise.rueckgabe && d.nachweise.rueckgabe.dateiId ? d.nachweise.rueckgabe.dateiId
        : (d && d.dateien && d.dateien.length ? d.dateien[0].fileId : ""));
    // LA LECTURE EST TOUJOURS ASYNCHRONE, MÊME QUAND IL N'Y A RIEN À LIRE.
    // Poser `null` tout de suite depuis le corps de l'effet enchaînerait un
    // rendu de plus à chaque sélection ; la réponse arrive donc par le même
    // chemin que la pièce, et l'écran ne cascade pas.
    Promise.resolve(id ? getFile(id) : null)
      .then((f) => { if (lebendig) setVorschau(f && f.data ? { ...f, fileId: id } : null); })
      .catch(() => { if (lebendig) setVorschau(null); });
    return () => { lebendig = false; };
  }, [offenesDossier]);

  const melde = (r, gutText) => {
    if (r && r.refus) { setFehler(tt(r.refus.text)); return false; }
    setFehler(""); lnDokumentAbrechenbar(r, { weeks: (data && data.weeks) || [] });   // P4 (23.12) : ln:abrechenbar_glocke_1130
    if (toast && gutText) toast(tt(gutText));
    frisch();
    return true;
  };

  const mitPorte = async (fn, gutText) => {
    if (laeuft) return false;
    setLaeuft(true);
    try { return melde(await fn(), gutText); }
    catch (e) { setFehler(schreibFehlerText(e)); return false; }
    finally { setLaeuft(false); }
  };

  const zuordnenOeffnen = (d) => {
    setZuordnenFuer(d.id);
    // LE CHANTIER OUVERT PRÉREMPLIT, IL NE PROUVE PAS.
    setZuBaustelle(d.baustelleKey || clean(baustelleKey));
    setZuVon(d.zeitraum ? d.zeitraum.von : "");
    setZuBis(d.zeitraum ? d.zeitraum.bis : "");
    setZuModell(d.modell || "");
    setZuGrund("");
    setFehler("");
  };

  const zuordnenSenden = async (d) => {
    if (!d.dokumentId) {
      // Une entrée du flux classique n'a pas encore de document : elle en
      // reçoit un (Papier-LN) avant d'être rangée. Tant que cette passerelle
      // d'écriture n'existe pas, le geste se refuse en le disant plutôt que
      // de faire semblant.
      setFehler(tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis."));
      return;
    }
    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 S155-7 / S155-8 — UNE PÉRIODE À MOITIÉ REMPLIE
    //  PARTAIT À NULL, ET LE GESTE S'ANNONÇAIT RÉUSSI.
    //
    //  `zeitraum: von && bis ? {…} : null` : qui remplit UNE seule des deux
    //  dates envoyait `zeitraum: null` — le document était rangé SANS période,
    //  et l'écran répondait « Zuordnung gespeichert ». Rien ne vérifiait non
    //  plus `von <= bis` : une période à l'envers partait telle quelle, et
    //  elle ne couvre alors aucun jour.
    //
    //  Les deux cas se disent AVANT la porte, et la saisie reste à l'écran.
    // ------------------------------------------------------------
    const v = clean(zuVon), b = clean(zuBis);
    if ((v && !b) || (!v && b)) {
      setFehler(tt("Bitte einen Zeitraum wählen"));
      return;
    }
    if (v && b && v > b) {
      setFehler(tt("Bitte einen gültigen Zeitraum wählen"));
      return;
    }
    const ok = await mitPorte(() => dokumentAblage.zuordnen(d.dokumentId, {
      baustelle: clean(zuBaustelle) || null,
      zeitraum: v && b ? { von: v, bis: b } : null,
      kunde: kundeDesKastens(clean(zuBaustelle)),
      modell: clean(zuModell) || null,
      grund: clean(zuGrund), revision: d.revision, von: wer,
      schirm: eingebettet ? "baustellen-postfach" : "ln-postfach",
    }), "Zuordnung gespeichert");
    if (ok) setZuordnenFuer("");
  };

  const kundeDesKastens = (key) => {
    const k = (kaesten || []).find((x) => x.key === key);
    return k && clean(k.kunde) ? clean(k.kunde) : null;
  };

  const papierAnlegen = async (datei) => { if (laeuft) return; if (lnProjektBueroAn()) { let q = null; setLaeuft(true); try { q = await lnQrRueckgabeVersuchen({ datei, dokumente: dokQ.data || [], ablage: dokumentAblage, von: wer }); } catch (e) { setFehler(schreibFehlerText(e)); return; } finally { setLaeuft(false); } setQrHinweis(q.art === "version_abweichend" ? q.text : ""); if (q.art === "treffer") { if (melde(q.r, LN_QR_TEXT.angehaengt)) { setQrBestaetigen(q.dokument.id); setNeuOffen(false); } return; } }   /* M3 AUDIT C9 : le retour QR passe sous la MÊME garde que mitPorte (un seul geste à la fois, l'erreur dite à l'écran, jamais une promesse rejetée muette) */   /* OF-1 : un QR « JOSAN-LN » lu rattache le retour à SON LN (porte existante) ; sinon, ou version abweichende, la Zuordnung manuelle d'aujourd'hui */
    const ok = await mitPorte(() => dokumentAblage.papierLnAnlegen({
      datei, herkunft: clean(neuHerkunft), empfangAm: new Date().toISOString(),
      // AUCUN MODÈLE DEVINÉ, AUCUNE PÉRIODE DEVINÉE : le scan entre « nicht
      // zugeordnet », et la file le réclame.
      zuordnung: clean(baustelleKey) ? { baustelle: clean(baustelleKey) } : null,
      von: wer,
    }), "Papier-Leistungsnachweis erfasst");
    if (ok) { setNeuOffen(false); setNeuHerkunft(""); }
  };

  const kwSchliessen = async () => {
    const kw = kwDerAnsicht();
    if (!kw) { setFehler(tt("Ohne Kalenderwoche wird nichts abgeschlossen.")); return; }
    // BUGS-947 S155-5 / S155-6 : le compte envoyé à la porte est celui de la
    // SEMAINE ENTIÈRE, pas celui de la vue.
    await mitPorte(() => lnPostfachRepository.kwSchliessen({
      kw, offen: abschlussDeck.gemessen ? abschlussDeck.offen : null,
      ausnahmen: (abschlussDeck.erwartungen || []).filter((e) => e.ausnahme).map((e) => e.ausnahme),
      von: wer, grund: tt("Dokumentarischer Wochenabschluss"),
    }), "Woche dokumentarisch abgeschlossen");
  };

  /** La semaine que la vue « Deckung » regarde : celle de la borne `von`
   *  quand elle est posée. Sans borne, aucune semaine n'est désignée, et la
   *  clôture refuse plutôt que de fermer une semaine choisie au hasard. */
  const kwDerAnsicht = () => {
    const k = kwVonIso(clean(von)) || (lnAuditFixAn() && !clean(von) && !clean(bis) && week && week.monday ? kwVonIso(berlinTag(week.monday)) : null);   // M3 GROS-3 n°15 (clé) : sans borne, la semaine affichée (celle que la Deckung montre) se clôt
    return k ? k.schluessel : "";
  };
  const kwStand = useMemo(() => {
    const k = kwDerAnsicht();
    if (!k || kwQ.data === undefined) return null;
    return (kwQ.data || []).find((a) => a && a.kw === k && !a.wiedereroeffnetAm) || null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kwQ.data, von]);

  // ------------------------------------------------------------
  //  01.10.2026 · L3b — LES GESTES DU RADAR ET DE LA FILE (§7, §8, §10).
  //  Chacun passe par SA porte (`lnPostfachRepository`, `dokumentAblage`), et
  //  le refus de la porte s'affiche mot pour mot.
  // ------------------------------------------------------------
  /** La demande de réexamen d'une semaine close (§7) : une pièce tardive,
   *  une réaffectation ou une correction. Elle ne rouvre rien seule. */
  const nachpruefung = useMemo(
    () => kwNachpruefung(kwStand, { dossiers: lesung.dossiers, deckungsStand: abschlussDeck }),   // MOD-LN 1111 · 33 : la Deckung NON filtrée — un filtre de la file allumait « wieder offen »
    [kwStand, lesung, abschlussDeck]);

  const erwartungGeste = (fn, gutText) => mitPorte(fn, gutText).then((ok) => { if (ok) setErwGrund(""); return ok; });
  const bestaetigen = (e) => erwartungGeste(() => lnPostfachRepository.erwartungBestaetigen({
    sid: e.sid, datum: e.datum, baustelleKey: e.baustelleKey, von: wer, grund: clean(erwGrund),
  }), "Erwartung bestätigt");
  const zuruecknehmen = (e) => erwartungGeste(() => lnPostfachRepository.erwartungZuruecknehmen({
    sid: e.sid, von: wer, grund: clean(erwGrund),
  }), "Erwartung zurückgenommen");
  const ausnahmeSetzen = (e) => erwartungGeste(() => lnPostfachRepository.ausnahmeSetzen({
    sid: e.sid, von: wer, grund: clean(erwGrund),
  }), "Ausnahme genannt");
  const ausnahmeZuruecknehmen = (e) => erwartungGeste(() => lnPostfachRepository.ausnahmeZuruecknehmen({
    sid: e.sid, von: wer, grund: clean(erwGrund),
  }), "Ausnahme zurückgenommen");
  const kwOeffnen = () => erwartungGeste(() => lnPostfachRepository.kwOeffnen({
    kw: kwDerAnsicht(), von: wer, grund: clean(erwGrund),
  }), "Wochenabschluss wieder geöffnet");
  const prioSetzen = async (a) => {
    const ok = await mitPorte(() => lnPostfachRepository.prioritaetSetzen({
      aufgabeId: a.id, stufe: prioStufe, von: wer, grund: clean(prioGrund),
    }), "Priorität gesetzt");
    if (ok) { setPrioFuer(""); setPrioGrund(""); }
  };
  const archivieren = (d) => d.dokumentId && mitPorte(() => archivGeste(dokumentAblage, d.dokumentId, {
    von: wer, grund: tt("Nach Abschluss und Bearbeitung archiviert"), zustandArchiviert: Z_ARCHIVIERT,
  }), "Leistungsnachweis archiviert");   /* M3 AUDIT C5 (clé ln:audit_fix_1208) : AN, la porte étroite `archivieren` ; AUS, `zustand` comme hier */ const ANNAHME_ZURUECK_TEXT = "Die Annahme mit einem Grund zurücknehmen — der Leistungsnachweis ist dann wieder zu prüfen.";   /* AUD-D08-403 (04.11.2026) : les deux gestes à motif obligatoire */ const mitGrund = async (titel, text) => { const a = await frage({ titel: tt(titel), text: tt(text), okLabel: tt(titel), eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true } }); return a && a.ok && clean(a.text) ? clean(a.text) : ""; }; const annahmeZuruecknehmen = async (d) => { const g = await mitGrund("Annahme zurücknehmen", ANNAHME_ZURUECK_TEXT); if (g) mitPorte(() => dokumentAblage.akzeptanzZuruecknehmen(d.dokumentId, { von: wer, grund: g }), "Annahme zurückgenommen"); }; const archivierenMitGrund = async (d) => { const g = await mitGrund("Archivieren", ARCHIV_OHNE_ZUORDNUNG_TEXT); if (g && d.dokumentId) mitPorte(() => dokumentAblage.archivieren(d.dokumentId, { von: wer, grund: g }), "Leistungsnachweis archiviert"); };

  /** La demande préparée (§9), composée dans la langue du lecteur à partir de
   *  la référence et des manques précis. Elle reste éditable ; rien ne part
   *  d'ici : le texte se copie, et le responsable l'envoie par son canal. */
  const anfrageVon = (d) => {
    const a = anfrageEntwurf(d);
    if (!a) return "";
    const r = a.referenz;
    const kopf = [r.baustelle, r.anr, r.nummer, r.version != null ? `v${r.version}` : null,
      r.zeitraum ? `${dateLabel(revDate(r.zeitraum.von))} – ${dateLabel(revDate(r.zeitraum.bis))}` : null]
      .filter(Boolean).join(" · ");
    return [`${tt("Leistungsnachweis")}: ${kopf}`,
      ...a.manko.map((m) => `${tt(m.text)}${m.details && m.details.length ? `: ${m.details.join(", ")}` : ""}`),
      tt("Bitte genau diesen Punkt ergänzen.")].join("\n");
  }; useEffect(() => bandKontextSetzen("ln", "ln_unterschrift_fehlt", (fakt) => { const id = String((fakt && fakt.id) || ""); const pre = "ln_unterschrift_fehlt:"; if (!id.startsWith(pre) || !rechte || !rechte.korrektur || !rechte.korrektur.darf) return null; const d = ((lesung && lesung.dossiers) || []).find((x) => x && x.id === id.slice(pre.length) && x.aktion && x.aktion.code === AKTION.UNTERSCHRIFT_ANFORDERN); if (!d || !d.dokumentId) return null; const dokument = (dokQ.data || []).find((x) => x && x.id === d.dokumentId) || null; return dokument ? { dossier: d, dokument, data, text: anfrageVon(d) } : null; }), [lesung, dokQ.data, data, rechte]);   /* Z1 F5b Fähigkeit 9 (13.12) : les entrées du bouton « An die Empfänger senden » pour la bande (verhalten/bandKontext.js) ; clé zwilling:band_handeln_1213 AUS : rien ne les lit */
  const kopieren = (text) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => toast && toast(tt("In die Zwischenablage kopiert")))
          .catch(() => setFehler(tt("Die Zwischenablage hat den Text nicht angenommen.")));
      } else setFehler(tt("Die Zwischenablage hat den Text nicht angenommen."));
    } catch { setFehler(tt("Die Zwischenablage hat den Text nicht angenommen.")); }
  };

  // ------------------------------------------------------------
  //  LA BARRE DES COMPTES. Quatre nombres CÔTE À CÔTE, jamais additionnés.
  // ------------------------------------------------------------
  const z = lnGefallen && !lesung.zaehler.gesamt ? { ...lesung.zaehler, gemessen: false } : lesung.zaehler;   // 23.12. : Lesung gefallen → « — », nicht 0
  const zahlenBlock = () => (
    <div className="lnp-zahlen" data-anker="ln-postfach.zahlen">
      <span className="lnp-zahl"><b>{z.gemessen ? z.gesamt : "—"}</b>{tt("Leistungsnachweise")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.unterschrieben : "—"}</b>{tt("unterschrieben")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.papier : "—"}</b>{tt("auf Papier erhalten")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.angenommen : "—"}</b>{tt("angenommen")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.nichtZugeordnet : "—"}</b>{tt("nicht zugeordnet")}</span>
      <span className="lnp-hinweis">
        {tt("Unterschrieben, erhalten und angenommen überschneiden sich — sie werden nicht addiert.")}
      </span>{teilung && teilung.projekt.length > 0 && sicht !== SICHT_PROJEKTE ? <button type="button" className="p12-projekt-link" data-testid="ln-postfach.projekt-link" onClick={() => setSicht(SICHT_PROJEKTE)} title={tt("Die Leistungsnachweise der Büro-Projekte stehen getrennt im Reiter „Projekte“.")}><b>{teilung.projekt.length}</b>{tt("Projekt-LN")} <span aria-hidden="true">→</span> {tt("Projekte")}</button> : null}{/* M3 12.12 : la seule trace des LN de projets dans les autres onglets */}
    </div>);

  // ------------------------------------------------------------
  //  UNE LIGNE DU POSTFACH.
  // ------------------------------------------------------------
  const Zeile = (d, marke) => {
    const offen = zuordnenFuer === d.id;
    // LA TÂCHE DE LA FILE UNIQUE QUI PORTE CE DOSSIER (§8), quand il y en a
    // une : même identifiant que dans la file du cockpit.
    const a = aufgabeVon.get(d.id) || null;
    const archiv = archivVorschlag(d, { aufgaben: aufgabenAlle.aufgaben,
      kwAbschluesse: stand ? stand.kwAbschluesse : null });
    return (
      <div className={"lnp-zeile" + (gewaehlt === d.id ? " lnp-zeile-an" : "")}
        key={d.id} data-anker="ln-postfach.zeile">
        <div className="lnp-kopf">
          <button type="button" className="linkbtn lnp-titel" data-anker="ln-postfach.waehlen"
            onClick={() => setGewaehlt(gewaehlt === d.id ? "" : d.id)}>
            {clean(d.baustelle) || (dossierHerkunft(d) ? `${tt("Ohne Baustelle")} · ${dossierHerkunft(d)}` : tt("Ohne Baustelle"))}
            {d.anr ? <span className="mono"> · {d.anr}</span> : null}
          </button>
          <span className="fns">{clean(d.kunde) || tt("Kunde unbekannt")}</span>
          <span className="grow" />
          <span className="mono lnp-nr">
            {p12 && lnNummerVon(d) ? lnNummerVon(d) : d.nummer ? d.nummer : tt("ohne Nummer")}{/* M3 12.12 (clé) : le numéro de LN, lu comme la ligne */}
            {d.version ? ` · v${d.version}` : ""}
          </span>
        </div>
        <div className="lnp-meta lnp-kern">
          <span className="wchip slate">
            {d.zeitraum
              ? `${dateLabel(revDate(d.zeitraum.von))} – ${dateLabel(revDate(d.zeitraum.bis))}`
              : tt("Leistungszeitraum ungeklärt")}
          </span>
          <span className="wchip slate" title={lnDigitalHinweisAn() && !d.herkunftText && d.traeger === "digital" ? tt(DIGITAL_HINWEIS) : undefined}>{mitQuelleIkon(d.herkunftText ? tt(d.herkunftText) : d.traeger ? tt(traegerWort(d.traeger)) : tt(NICHT_GEMESSEN))}</span>
          {kernLage(d.lageTeile) ? <LageChip teil={kernLage(d.lageTeile)} /> : null}</div>
        <div className="lnp-naechste">
          <span className="fns">{tt("Nächste Handlung")}: {d.aktion.text ? tt(d.aktion.text) : tt("nichts offen")}</span>
          <span className="fns">
            {/* Un PROFIL responsable, pas une personne : son libellé, puis le
                manque nommé (§8). Jamais le code brut « lnb ». */}
            {tt("Zuständig")}: {d.verantwortlich
              ? `${tt(DROLE_LABEL[d.verantwortlich] || d.verantwortlich)} — ${tt(KEINE_PERSON)}`
              : tt("nicht benannt")}
          </span>
        </div><details className="lnp-details"><summary className="lnp-details-s">{tt("Details")}</summary>
        <div className="lnp-meta"><span className="wchip slate">{d.modellBekannt ? d.modell : tt("Vorlage unbekannt")}</span>
          <span className="wchip slate">{tt(d.herkunft === "klassisch" ? "Klassischer Ablauf" : "Dokument")}</span>{dossierHerkunft(d) ? <span className="wchip slate" data-anker="ln-postfach.herkunft">{tt("Herkunft")}: {dossierHerkunft(d)}</span> : null}{/* AUD-D08-405 (04.11.2026) : ce qui est saisi se relit */}
          {marke && marke.marke ? <span className="wchip amber">{tt(marke.marke)}</span> : null}
          {marke && marke.bis ? <span className="wchip slate">{tt("bis")} {/^\d{4}-\d{2}-\d{2}$/.test(String(marke.bis)) ? dateLabel(revDate(marke.bis)) : marke.bis}</span> : null}
        </div>
        <div className="lnp-lage" data-anker="ln-postfach.lage">
          {d.lageTeile.map((t, i) => (t === kernLage(d.lageTeile) ? null : <LageChip key={d.id + "-l" + i} teil={t} />))}
        </div>
        {/* 08.10.2026 · Wortlaut 448 : qui a signé quelle zone, et quand, sur
            CETTE version. Rien n'est montré pour une zone que personne n'a
            signée : son manque est déjà dit plus haut (« Es fehlt die
            Unterschrift »). */}
        {d.nachweise && Array.isArray(d.nachweise.unterschriften) && d.nachweise.unterschriften.length > 0 &&
          <ul className="lnsig" data-anker="ln-postfach.unterschriften">
            {d.nachweise.unterschriften.map((u) => (
              <li key={d.id + "-u-" + u.zone} className="lnsig-z" data-anker="ln-postfach.unterschrift" data-zone={u.zone}>
                <span className="wchip green">{tt("unterschrieben")}</span>
                <span className="lnsig-l">{u.label ? tt(u.label) : u.zone}</span>
                <span className="fns">{[clean(u.name), signZeit(u.zeit)].filter(Boolean).join(" · ")}
                  {d.version ? ` · ${tt("Version")} ${d.version}` : ""}</span>
              </li>))}
          </ul>}
        {/* Wortlaut 451 : une pièce tirée par le système hors de l'original est
            écartée de la catégorie ; le dossier le dit, il ne la montre pas. */}
        {d.ausgabeAusserKategorie &&
          <p className="lnp-hinweis" data-anker="ln-postfach.ausser-kategorie">
            {tt("Eine vom System erzeugte Fassung gehört nicht zu den Leistungsnachweisen. Es gilt nur die Vorlage im Original.")}</p>}
        </details>{/* M13 (revue train 17) : la tâche ouverte et « Priorität ändern » restent VISIBLES, hors de « Details » */}{a && (
          <div className="lnp-aufgabe" data-anker="ln-postfach.aufgabe">
            <span className={"wchip " + (a.prioritaet.stufe === "hoch" ? "red" : a.prioritaet.stufe === "normal" ? "amber" : "slate")}>
              {tt(PRIO_WORT[a.prioritaet.stufe])}
            </span>
            {a.prioritaet.quelle === "manager"
              ? <span className="fns">{tt("Vom Manager gesetzt")}: {a.prioritaet.grund}{a.prioritaet.von ? ` · ${a.prioritaet.von}` : ""}</span>
              : a.prioritaet.gruende.map((g) => <span key={a.id + g.code} className="wchip slate">{tt(g.text)}</span>)}
            <span className="fns">{tt(KEINE_FRIST)}</span>
            <button type="button" className="btn-ghost" data-anker="ln-postfach.prio"
              disabled={!rechte.prioritaet.darf || laeuft}
              title={rechte.prioritaet.darf ? tt("Die Priorität mit Grund ändern") : rechtGrund("prioritaet")}
              onClick={() => { setPrioFuer(prioFuer === a.id ? "" : a.id); setPrioGrund(""); }} data-id={a.id}>
              ⇅ {tt("Priorität ändern")}
            </button>
            {prioFuer === a.id && (
              <div className="lnp-form" data-anker="ln-postfach.prio-form">
                <div className="lnp-felder">
                  <label className="lnp-feld">
                    <span className="lnp-label">{tt("Priorität")}</span>
                    <JosanWahl className="inp" value={prioStufe} data-anker="ln-postfach.prio-stufe"
                      onChange={(e) => setPrioStufe(e.target.value)}>
                      {PRIO_STUFEN.map((x) => <option key={x} value={x}>{tt(PRIO_WORT[x])}</option>)}
                    </JosanWahl>
                  </label>
                  <label className="lnp-feld lnp-breit">
                    <span className="lnp-label">{tt("Grund")}</span>
                    <input className="inp" type="text" value={prioGrund} data-anker="ln-postfach.prio-grund"
                      onChange={(e) => setPrioGrund(e.target.value)} />
                  </label>
                </div>
                <div className="lnp-akt">
                  <button type="button" className="btn-dark" data-anker="ln-postfach.prio-speichern"
                    disabled={laeuft || !clean(prioGrund)}
                    title={clean(prioGrund) ? tt("Die Priorität mit Grund ändern") : tt("Ohne genannten Grund wird keine Priorität geändert.")}
                    onClick={() => prioSetzen(a)}>
                    {tt("Priorität setzen")}
                  </button>
                </div>
              </div>)}
          </div>)}
        {aktZeile(<>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.oeffnen"
            disabled={!d.dokumentId}
            title={d.dokumentId ? tt("Den Leistungsnachweis öffnen")
              : tt("Dieser Eintrag stammt aus dem klassischen Ablauf — es gibt noch kein Dokument zu öffnen.")}
            onClick={() => d.dokumentId && phaseCOeffnen({
              schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: d.dokumentId })}>
            <LnIkon name="dokument" />{tt("Öffnen")}
          </button>
          <button type="button" className={d.aktion && d.aktion.code === AKTION.ZUORDNEN ? "btn-dark" : "btn-ghost"} data-anker="ln-postfach.zuordnen"
            disabled={!rechte.zuordnen.darf || laeuft || (lnAuditFixAn() && !d.dokumentId)}
            title={rechte.zuordnen.darf ? (lnAuditFixAn() && !d.dokumentId ? tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis.") : tt("Baustelle und Leistungszeitraum bestätigen")) : rechtGrund("zuordnen")}
            onClick={() => (offen ? setZuordnenFuer("") : zuordnenOeffnen(d))}>
            <LnIkon name="eingang" />{tt("Zuordnen")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.freigeben"
            disabled={!rechte.freigeben.darf || laeuft || !!d.freigabe || bueroOhneUnterschrift(d) || d.herkunft === "klassisch" || d.vorlage === LNW_PAPIER_VORLAGE}
            title={!rechte.freigeben.darf ? rechtGrund("freigeben")
              : d.herkunft === "klassisch" ? tt("Ein Eintrag aus dem klassischen Ablauf wird hier nicht freigegeben.") : d.vorlage === LNW_PAPIER_VORLAGE ? tt("Ein Papier-Leistungsnachweis wird nicht zur Unterschrift freigegeben.")   /* AUD-D08-404 (04.11.2026) : le bouton ne s'ouvrait que pour échouer */
                : bueroOhneUnterschrift(d) ? tt(FREIGABE_NACH_BUERO_TEXT) : d.freigabe ? tt("Diese Fassung ist bereits zur Unterschrift freigegeben.")
                  : tt("Die Fassung ist geprüft und darf zur Unterschrift hinausgehen.")}
            onClick={async () => d.dokumentId && (!("bueroStand" in d) || await bueroFragen(d)) && mitPorte(
              async () => { const bp = bueroProjektFuerDokument(d, bueroProjekte); const r = await dokumentAblage.freigeben(d.dokumentId, bp ? { von: wer, bueroProjekt: bp } : { von: wer }); await zurUnterschriftMelden(r, { data }); return r; }, "Bereit zur Unterschrift")}>   {/* AUD E6 ③ (05.11.2026) : la libération sonne chez les destinataires de la Fassung */}
            {lnOrdreUnterschriftAn() ? `✉ ${tt(ZUR_UNTERSCHRIFT_SENDEN)}` : <><LnIkon name="stift" />{tt("Bereit zur Unterschrift")}</>}   {/* LN-ORDRE W5 : sous AN, un seul verbe pour la libération */}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.annehmen"
            disabled={!rechte.annehmen.darf || laeuft || !d.dokumentId
              || (!d.nachweise.papier && !d.nachweise.digital)
              || d.kontrolle.stand === KONTROLLE_ANGENOMMEN || !d.zugeordnet}
            title={!rechte.annehmen.darf ? rechtGrund("annehmen")
              : !d.dokumentId ? tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis.") : !d.zugeordnet ? tt("Ohne bestätigte Baustelle und bestätigten Leistungszeitraum wird nichts angenommen — bitte zuerst zuordnen.")   /* AUD-D08-402 (04.11.2026) */
                : d.kontrolle.stand === KONTROLLE_ANGENOMMEN ? tt("Diese Fassung ist bereits angenommen — eine erneute Annahme schreibt nichts.")
                  : (!d.nachweise.papier && !d.nachweise.digital) ? tt("Zu dieser Fassung liegt noch nichts vor, was geprüft werden könnte.")
                    : tt("Die geprüfte Fassung und ihre Nachweise annehmen.")}
            onClick={() => { if (!d.dokumentId) return; const offen = offenVorAnnahme(d); if (offen.length) setPruefDialog({ art: "annehmen", id: d.id, dokumentId: d.dokumentId, offen }); else mitPorte(
              () => dokumentAblage.akzeptieren(d.dokumentId, { von: wer }), "Leistungsnachweis angenommen"); }}>
            ✔ {tt("Annehmen")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.korrektur"
            disabled={!rechte.korrektur.darf || laeuft || !d.dokumentId}
            title={!rechte.korrektur.darf ? rechtGrund("korrektur")
              : !d.dokumentId ? tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis.")
                : tt("Den fehlenden Punkt benennen und die Korrektur anfordern.")}
            onClick={() => d.dokumentId && setPruefDialog({ art: "korrektur", id: d.id, dokumentId: d.dokumentId, grund: korrekturGrund(d) })}
              aria-expanded={!!(pruefDialog && pruefDialog.id === d.id && pruefDialog.art === "korrektur")}>
            ✎ {tt("Korrektur anfordern")}
          </button>{pruefDialog && pruefDialog.id === d.id && <LnPruefDialog wert={pruefDialog} setWert={setPruefDialog} laeuft={laeuft} grundListe={lnKorrekturGrundListe(stammdaten)} onGrundListeSetzen={grundListeTor({ korrekturDarf: rechte.korrektur.darf, drole, schreibRechte, mutiereStammdaten }).darf ? (an) => grundListeSetzen({ an, vorher: lnKorrekturGrundListe(stammdaten), mutiereStammdaten, toast, tt, akteur: wer }) : null} grundListeSperre={grundListeTor({ korrekturDarf: rechte.korrektur.darf, drole, schreibRechte, mutiereStammdaten }).grund} onAnnehmen={async (offen) => { if (await mitPorte(() => dokumentAblage.akzeptieren(pruefDialog.dokumentId, { von: wer, grund: annahmeGrund(offen) }), "Leistungsnachweis angenommen")) setPruefDialog(null); }} onKorrektur={async (grund, grundCode) => { if (await mitPorte(() => dokumentAblage.korrekturAnfordern(pruefDialog.dokumentId, { von: wer, grund, ...(grundCode ? { grundCode } : {}) }), "Korrektur angefordert")) setPruefDialog(null); }} />}
          {/* §10 — L'ARCHIVAGE EST UNE PROPOSITION. Le bouton ne s'ouvre qu'une
              fois le dossier accepté, sa semaine close et sa file vide ; sinon
              il reste là, grisé, et dit ce qui l'empêche. Rien ne s'efface. */}{/* 04.11.2026 · AUD-D08-403 — aucune impasse : l'acceptation se reprend avec un motif ; une pièce sans Leistungszeitraum (aucune semaine) s'archive avec un motif */}{d.dokumentId && d.kontrolle.stand === KONTROLLE_ANGENOMMEN && <button type="button" className="btn-ghost" data-anker="ln-postfach.annahme-zurueck" disabled={!rechte.korrektur.darf || laeuft} title={rechte.korrektur.darf ? tt(ANNAHME_ZURUECK_TEXT) : rechtGrund("korrektur")} onClick={() => annahmeZuruecknehmen(d)}>↺ {tt("Annahme zurücknehmen")}</button>}{d.dokumentId && (() => { const dk = (dokQ.data || []).find((x) => x && x.id === d.dokumentId); return nummerZiehenMoeglich(dk) ? <button type="button" className="btn-ghost" data-anker="ln-postfach.nummer-ziehen" disabled={!rechte.korrektur.darf || laeuft} title={rechte.korrektur.darf ? tt(NUMMER_ZIEHEN_TEXT.titel) : rechtGrund("korrektur")} onClick={() => mitPorte(() => lnNummerZiehen({ dokumentId: d.dokumentId, ablage: dokumentAblage, bueroProjekte, von: wer }), NUMMER_ZIEHEN_TEXT.gezogen)}>№ {tt(NUMMER_ZIEHEN_TEXT.knopf)}</button> : null; })()}{/* M3 AUDIT C1 (08.12) : un LN Büro né sans numéro le tire ici (porte nachfuehren, droit « dateien ») — sans lui, ln:mail_nummer_pflicht_1204 bloque l'envoi de toute la période */}
          <button type="button" className="btn-ghost" data-anker="ln-postfach.archivieren"
            disabled={!rechte.archivieren.darf || laeuft || (archiv.vorgeschlagen !== true && archiv.ohneZuordnung !== true)}
            title={!rechte.archivieren.darf ? rechtGrund("archivieren") : archiv.ohneZuordnung === true ? tt(ARCHIV_OHNE_ZUORDNUNG_TEXT)
              : archiv.gruende.length ? archiv.gruende.map((g) => tt(g.text)).join(" · ")
                : archiv.vorgeschlagen === null ? tt(NICHT_GEMESSEN)
                  : tt("Abgeschlossen und bearbeitet — Archivierung vorgeschlagen, nichts wird gelöscht.")}
            onClick={() => (archiv.ohneZuordnung === true ? archivierenMitGrund(d) : archivieren(d))}>
            <LnIkon name="archiv" />{tt("Archivieren")}
          </button>
        </>)}

        {offen && (
          <div className="lnp-form" data-anker="ln-postfach.zuordnen-form">
            <p className="lnp-hinweis">
              {tt("Der geöffnete Kontext füllt den Vorschlag aus; er beweist nicht, dass der Nachweis dazu gehört.")}
            </p>
            {VorschlagListe(d)}
            <div className="lnp-felder">
              <label className="lnp-feld">
                <span className="lnp-label">{tt("Baustelle")}</span>
                {/* Clause 459 : plus de liste NATIVE. Sur le telephone de
                    Proprietaire, ce <select> ouvrait le panneau gris d Android
                    par-dessus l ecran. JosanWahl prend exactement les memes
                    accessoires et rend le meme evenement : seule la balise
                    change. */}
                <JosanWahl className="inp" value={zuBaustelle} data-anker="ln-postfach.zu-baustelle"
                  onChange={(e) => setZuBaustelle(e.target.value)}>
                  <option value="">{kaesten === null
                    ? tt("Plan nicht gelesen — keine Baustelle zur Auswahl")
                    : tt("— Baustelle wählen —")}</option>
                  {(kaesten || []).map((k) => (
                    <option key={k.key} value={k.key}>
                      {clean(k.titel) || k.key}{k.anr ? ` · ${k.anr}` : ""}
                    </option>))}
                </JosanWahl>
              </label>
              <label className="lnp-feld">
                <span className="lnp-label">{tt("Leistungszeitraum von")}</span>
                <DatumFeld className="inp" value={zuVon} data-anker="ln-postfach.zu-von"
                  onChange={(e) => setZuVon(e.target.value)} />
              </label>
              <label className="lnp-feld">
                <span className="lnp-label">{tt("bis")}</span>
                <DatumFeld className="inp" value={zuBis} data-anker="ln-postfach.zu-bis"
                  onChange={(e) => setZuBis(e.target.value)} />
              </label>
              <label className="lnp-feld">
                <span className="lnp-label">{tt("Vorlage")}</span>
                <JosanWahl className="inp" value={zuModell} data-anker="ln-postfach.zu-modell"
                  onChange={(e) => setZuModell(e.target.value)}>
                  <option value="">{tt("Vorlage unbekannt")}</option>
                  {LNW_TYPEN.map((m) => <option key={m} value={m}>{m}</option>)}
                </JosanWahl>
              </label>
              <label className="lnp-feld lnp-breit">
                <span className="lnp-label">{tt("Grund")}</span>
                <input className="inp" type="text" value={zuGrund} data-anker="ln-postfach.zu-grund"
                  onChange={(e) => setZuGrund(e.target.value)} />
              </label>
            </div>
            <div className="lnp-akt">
              <button type="button" className="btn-dark" data-anker="ln-postfach.zu-speichern"
                disabled={laeuft || (!clean(zuBaustelle) && !(clean(zuVon) && clean(zuBis)))}
                title={(!clean(zuBaustelle) && !(clean(zuVon) && clean(zuBis)))
                  ? tt("Ohne Baustelle und ohne Leistungszeitraum wird nichts zugeordnet.")
                  : tt("Die Zuordnung bestätigen — beide Postfächer lesen danach dieselbe Ablage.")}
                onClick={() => zuordnenSenden(d)}>
                {tt("Zuordnung bestätigen")}
              </button>
              <button type="button" className="btn-ghost" data-anker="ln-postfach.zu-abbrechen"
                onClick={() => setZuordnenFuer("")}>{tt("Abbrechen")}</button>
            </div>
          </div>)}
      </div>);
  };

  const korrekturGrund = (d) => {
    const zone = d.lageTeile.find((t) => t.code === "zone_offen");
    if (zone && zone.zonen && zone.zonen.length) {
      return `${tt("Es fehlt die Unterschrift")}: ${zone.zonen.map((z) => tt(zoneName(z))).join(", ")}`;
    }
    if (d.offenePflicht.length) {
      return `${tt("Pflichtangaben fehlen")}: ${d.offenePflicht.join(", ")}`;
    }
    return "";   // K3-LN-MITTEL (13-M1, K3-COCKPIT-10 6525714125) : sans manque connu, le champ s'ouvre vide — le manager nomme le sien
  };

  // ------------------------------------------------------------
  //  01.10.2026 · L3b (§9) — LES PROPOSITIONS DE RAPPROCHEMENT, AVEC LEURS
  //  RAISONS. « Übernehmen » remplit le formulaire ; il ne confirme rien. La
  //  Zuordnung reste le bouton « Zuordnung bestätigen », un geste humain.
  // ------------------------------------------------------------
  const VorschlagListe = (d) => {
    const v = zuordnungVorschlaege(d, { kaesten, dossiers: lesungAlle.dossiers });
    return (
      <div className="lnp-vorschlaege" data-anker="ln-postfach.vorschlaege">
        <p className="lnp-hinweis">{tt(v.hinweis)}</p>
        {!v.gemessen
          ? <p className="lnp-hinweis">{tt("Vorschläge")} — {tt(NICHT_GEMESSEN)}</p>
          : !v.vorschlaege.length
            ? <p className="lnp-hinweis">{tt("Kein Vorschlag: nichts auf dem Blatt passt zu einer Baustelle des Plans.")}</p>
            : v.vorschlaege.map((x) => (
              <div className="lnp-vorschlag" key={x.baustelleKey || x.dossierId}>
                <b>{clean(x.titel) || x.baustelleKey || x.dossierId}{x.anr ? ` · ${x.anr}` : ""}</b>
                {x.uebereinstimmungen.map((g) => <span key={g.code} className="wchip green">{tt(g.text)}</span>)}
                {x.widersprueche.map((g) => <span key={g.code} className="wchip red">{tt(g.text)}</span>)}
                {x.art === "baustelle" && (
                  <button type="button" className="btn-ghost" data-anker="ln-postfach.vorschlag-uebernehmen"
                    title={tt("Den Vorschlag in das Formular übernehmen — die Zuordnung bestätigt danach ein Mensch.")}
                    onClick={() => setZuBaustelle(x.baustelleKey)}>
                    {tt("Übernehmen")}
                  </button>)}
              </div>))}
      </div>);
  };

  /** 01.10.2026 · L3b — DÉCISION 30 : LA RÉFÉRENCE D'UNE PIÈCE À CHEVAL.
   *  Elle dit d'où vient la pièce (« commencé le mois précédent »), montre la
   *  période entière, et ne porte aucun geste : les gestes vivent sur la
   *  pièce, dans le groupe du début. Elle n'entre dans aucun compte. */
  const Referenz = (e) => {
    const d = e.dossier;
    return (
      <div className="lnp-referenz" key={d.id + "-ref"} data-anker="ln-postfach.referenz">
        <span className="wchip slate">{tt(e.fortsetzungMarke ? e.fortsetzungMarke.text : "In einer früheren Periode begonnen")}</span>
        <button type="button" className="linkbtn lnp-titel" data-anker="ln-postfach.referenz-waehlen"
          title={tt("Der Nachweis liegt in der Gruppe seines Beginns — hier steht nur der Verweis.")}
          onClick={() => setGewaehlt(gewaehlt === d.id ? "" : d.id)}>
          {clean(d.baustelle) || tt("Ohne Baustelle")}{d.anr ? ` · ${d.anr}` : ""}
        </button>
        <span className="fns">
          {d.zeitraum ? `${dateLabel(revDate(d.zeitraum.von))} – ${dateLabel(revDate(d.zeitraum.bis))}` : ""}
          {e.imGruppe && e.imGruppe.beginntIn ? ` · ${tt("Beginn")}: ${gruppenLabel(achse, e.imGruppe.beginntIn)}` : ""}
        </span>
      </div>);
  };

  // ------------------------------------------------------------
  //  LE RENDU.
  // ------------------------------------------------------------
  return (
    <section className={"lnp" + (eingebettet ? " lnp-klein" : "") + (p12 ? " ln-p1212" : "")} data-sicht={p12 ? sicht : undefined}
      aria-label={tt("Leistungsnachweis-Postfach")} data-anker="ln-postfach">

      <div className="lnp-sichten seg2 wrap" role="tablist" data-anker="ln-postfach.sichten" style={nurProjekte ? { display: "none" } : undefined}>
        <button type="button" role="tab" aria-selected={sicht === SICHT_ZUTUN}
          className={sicht === SICHT_ZUTUN ? "on" : ""} data-anker="ln-postfach.sicht-zutun"
          onClick={() => setSicht(SICHT_ZUTUN)}>{tt("Zu tun")}</button>
        <button type="button" role="tab" aria-selected={sicht === SICHT_ZEITRAUM}
          className={sicht === SICHT_ZEITRAUM ? "on" : ""} data-anker="ln-postfach.sicht-zeitraum"
          onClick={() => setSicht(SICHT_ZEITRAUM)}>{tt("Nach Zeitraum")}</button>
        <button type="button" role="tab" aria-selected={sicht === SICHT_DECKUNG}
          className={sicht === SICHT_DECKUNG ? "on" : ""} data-anker="ln-postfach.sicht-deckung"
          onClick={() => setSicht(SICHT_DECKUNG)}>{tt("Deckung")}</button> <button type="button" role="tab" aria-selected={sicht === SICHT_EINGANG} className={sicht === SICHT_EINGANG ? "on" : ""} data-testid="ln-postfach.sicht-eingang" onClick={() => setSicht(SICHT_EINGANG)}>{tt("Eingang")}</button>{teilung ? <> <button type="button" role="tab" aria-selected={sicht === SICHT_PROJEKTE} className={sicht === SICHT_PROJEKTE ? "on" : ""} data-testid="ln-postfach.sicht-projekte" onClick={() => setSicht(SICHT_PROJEKTE)}>{tt("Projekte")}<span className="p12-tab-n">{teilung.projekt.length}</span></button></> : null}
      </div>

      {/* LES SOURCES, EN TOUTES LETTRES. Une lecture partielle dit sa limite ;
          elle ne présente pas son total comme complet (§6). */}
      {(!lesung.gemessen || kaesten === null) && (
        <p className="lnp-warn" role="status" data-anker="ln-postfach.quellen">
          {tt("Diese Lesung ist unvollständig")}:
          {lesung.quellen.dokumente !== "gelesen" ? ` ${tt("Dokumente")} — ${tt(quelleStandWort(lesung.quellen.dokumente, { laedt: dokQ.isFetching, fehler: dokQ.error ? String(dokQ.error.message || dokQ.error) : null }))}.` : ""}
          {lesung.quellen.klassisch !== "gelesen" ? ` ${tt("Klassischer Ablauf")} — ${tt(NICHT_GEMESSEN)}.` : ""}
          {kaesten === null ? ` ${tt("Plan")} — ${tt(NICHT_GEMESSEN)}.` : ""}
        </p>)}

      {nurProjekte ? null : zahlenBlock()} {sicht === SICHT_EINGANG && zutunAn && offenesDossier && (<div className="lnp-liste" data-testid="ln-postfach-eingang-offen">{Zeile(offenesDossier, null)}</div>)} {sicht === SICHT_EINGANG && (<LnEingangTafel lesung={ohneDateien(lesung, ausschliessenDateien)} deckungsStand={rechnung.deck} kaesten={kaesten} vorFilter={{ baustelleKey }} achse={achse} onOeffnen={eingangOeffnen} />)}{teilung && sicht === SICHT_PROJEKTE && (<LnProjektTafel vorbereitetZuerst={nurProjekte} dossiers={teilung.projekt} kaesten={teilung.kaesten} bueroProjekte={bueroProjekte} gemessen={!!lesungBasis.gemessen} gewaehlt={gewaehlt} onOeffnen={(id) => setGewaehlt(gewaehlt === id ? "" : id)} detail={(d) => Zeile(d, null)} />)}

      {sicht !== SICHT_EINGANG && sicht !== SICHT_PROJEKTE && (<div className="lnp-filter" data-auf={filterAuf ? "" : undefined} data-anker="ln-postfach.filter">
        <input className="inp" type="search" value={suche} data-anker="ln-postfach.suche"
          placeholder={suchPh} ref={suchFeld} title={suchTitel}
          aria-label={tt("Suchen")} onChange={(e) => setSuche(e.target.value)} />{p12 && <button type="button" className="btn-ghost postfach-filter-mehr" aria-expanded={filterAuf} data-geste="filter-mehr" onClick={() => setFilterAuf(!filterAuf)}>{tt("Filter")}{filterZahl ? ` (${filterZahl})` : ""}</button>}
        <JosanWahl className="inp" value={fModell} aria-label={tt("Vorlage")}
          data-anker="ln-postfach.filter-modell" onChange={(e) => setFModell(e.target.value)}>
          <option value="">{tt("Alle Vorlagen")}</option>
          {LNW_TYPEN.map((m) => <option key={m} value={m}>{m}</option>)}
          <option value="unbekannt">{tt("Vorlage unbekannt")}</option>
        </JosanWahl>
        <JosanWahl className="inp" value={fTraeger} aria-label={tt("Träger")}
          data-anker="ln-postfach.filter-traeger" onChange={(e) => setFTraeger(e.target.value)}>
          <option value="">{tt("Digital und Papier")}</option>
          {LN_TRAEGER.map((t) => <option key={t} value={t}>{tt(traegerWort(t))}</option>)}
        </JosanWahl>
        <JosanWahl className="inp" value={fKontrolle} aria-label={tt("Prüfung durch den Manager")}
          data-anker="ln-postfach.filter-kontrolle" onChange={(e) => setFKontrolle(e.target.value)}>
          <option value="">{tt("Jede Prüfung")}</option>
          <option value={KONTROLLE_OFFEN}>{tt("Prüfung durch den Manager steht aus")}</option>
          <option value={KONTROLLE_KORREKTUR}>{tt("Korrektur angefordert")}</option>
          <option value={KONTROLLE_ANGENOMMEN}>{tt("Angenommen")}</option>
        </JosanWahl>
        <label className="lnp-nur" data-anker="ln-postfach.filter-nicht-zugeordnet">
          <input type="checkbox" checked={nurOffen} onChange={(e) => setNurOffen(e.target.checked)}
            aria-label={tt("Nur nicht zugeordnete")} />
          <span>{tt("Nur nicht zugeordnete")}{offeneZahl == null ? "" : ` (${offeneZahl})`}</span>
        </label>
        <DatumFeld className="inp" value={von} aria-label={tt("Zeitraum von")}
          data-anker="ln-postfach.filter-von" onChange={(e) => setVon(e.target.value)} />
        <DatumFeld className="inp" value={bis} aria-label={tt("Zeitraum bis")}
          data-anker="ln-postfach.filter-bis" onChange={(e) => setBis(e.target.value)} /> <MaEingangFilter dossiers={lesung.dossiers} wert={maFilter} setWert={setMaFilter} eingebettet={!!clean(baustelleKey)} />
      </div>)}

      {fehler && <div className="lnp-refus" role="alert" data-anker="ln-postfach.refus">{fehler}</div>}{qrHinweis && <div className="lnp-refus" role="status" data-testid="ln-qr-hinweis">{lnAuditFixAn() ? tt(qrHinweis) : qrHinweis}</div>}{qrBestaetigen && <div className="lnp-akt" data-testid="ln-qr-bestaetigen"><button type="button" className="btn-prim" disabled={laeuft} onClick={async () => { if (await mitPorte(() => dokumentAblage.zustand(qrBestaetigen, "unterschrieben", { von: wer, grund: LN_QR_TEXT.grund }), LN_QR_TEXT.bestaetigt)) setQrBestaetigen(""); }}>{lnAuditFixAn() ? tt(LN_QR_TEXT.bestaetigen) : LN_QR_TEXT.bestaetigen}</button></div>}

      {/* Le dépôt d'un scan qui n'a pas encore de document. */}
      <div className="lnp-akt" data-anker="ln-postfach.neu">
        <button type="button" className="btn-ghost" data-anker="ln-postfach.papier-anlegen"
          disabled={!darfOrdnen || laeuft}
          title={darfOrdnen
            ? (lnFotoPdfAn() ? tt("Einen gescannten Leistungsnachweis als PDF-Datei oder Foto erfassen, der noch kein Dokument hat — ein Foto wird auf dem Gerät in ein PDF umgewandelt.") : tt("Einen gescannten Leistungsnachweis als PDF-Datei erfassen, der noch kein Dokument hat — nur PDF wird angenommen."))
            : tt("Einen Papier-Leistungsnachweis legt nur an, wer die Dokumente dieses Postfachs schreiben darf.")}
          onClick={() => setNeuOffen(!neuOffen)}>
          ＋ {tt("Papier-Leistungsnachweis erfassen")}
        </button>
      </div>
      {neuOffen && darfOrdnen && (
        <div className="lnp-form" data-anker="ln-postfach.papier-form">
          <p className="lnp-hinweis">
            {tt("Weder Nummer noch Zeitraum noch Unterschrift werden erfunden: ohne Zuordnung bleibt der Scan „nicht zugeordnet“.")}
          </p>
          <div className="lnp-felder">
            <label className="lnp-feld lnp-breit">
              <span className="lnp-label">{tt("Herkunft")}</span>
              <input className="inp" type="text" value={neuHerkunft} data-anker="ln-postfach.papier-herkunft"
                onChange={(e) => setNeuHerkunft(e.target.value)} />
            </label>
            <label className="lnp-feld lnp-breit">
              <span className="lnp-label">{tt("Datei")}</span>
              <input className="inp" type="file" accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT}
                data-anker="ln-postfach.papier-datei" disabled={laeuft}
                onChange={async (e) => {
                  const f = e.target.files && e.target.files[0];
                  if (!f) return;
                  //  Le format est juge AVANT `prepFile` : rien n est range, pas
                  //  meme en memoire, d un fichier qui n est pas un PDF.
                  try { const fPdf = await lnFotosAlsPdf(f); await nurPdfPruefen(fPdf); await papierAnlegen(await prepFile(fPdf)); }   // P75 · QCM D9 (AUS ln:foto_pdf : f tel quel)
                  catch (err) { setFehler(klartextBreit(err.nurPdf ? tt(err.message) + (err.datei ? ` · ${err.datei}` : "") : schreibFehlerText(err))); }
                  finally { e.target.value = ""; }
                }} />
            </label>
          </div>
        </div>)}

      {/* ---------------- ZU TUN ---------------- */}
      {sicht === SICHT_ZUTUN && (
        <div className="lnp-liste" data-anker="ln-postfach.zutun">
          {!lesung.gemessen && !gefiltert.length
            ? <div className="empty">{tt(NICHT_GEMESSEN)}
              <span className="empty-grund">{tt("Eine Quelle dieses Postfachs hat nicht geantwortet — es wird keine Null geschrieben.")}</span>
            </div>
            : zuTun.length
              ? lnNachStunden(zuTun, data && data.weeks).map((d) => Zeile(d, null))
              : <LeerOderFehlerSchalter quelle={LN_POSTFACH_KEY}><div className="empty">{tt("Nichts zu tun in diesem Bereich.")}
                <span className="empty-grund">{tt("Jeder Leistungsnachweis dieser Auswahl hat seine nächste Handlung hinter sich.")}</span>
              </div></LeerOderFehlerSchalter>}
          {/* §8 — LA PRESTATION CONFIRMÉE SANS LN EST UNE TÂCHE DE LA MÊME FILE
              (`ln_fehlt:<sid>`) : elle n'a pas de dossier, elle a une attente. */}
          {fehltAufgaben.map((a) => (
            <div className="lnp-aufgabe" key={a.id} data-anker="ln-postfach.aufgabe-erwartung">
              <span className={"wchip " + (a.prioritaet.stufe === "hoch" ? "red" : "amber")}>{tt(PRIO_WORT[a.prioritaet.stufe])}</span>
              <span className="mono">{a.erwartung.datum ? dateLabel(revDate(a.erwartung.datum)) : ""}</span>
              <span className="fns">{clean(a.erwartung.baustelle) || a.erwartung.baustelleKey || tt("Ohne Baustelle")}</span>
              <span className="fns">{tt(a.text)} — {tt(a.aktion.text)}</span>
              <span className="fns">{tt("Zuständig")}: {tt(DROLE_LABEL[a.verantwortlich && a.verantwortlich.profil] || "nicht benannt")} — {tt(KEINE_PERSON)}</span>
              <span className="fns">{tt(KEINE_FRIST)}</span>
            </div>))}
          {/* §12 — LA PASSERELLE DU FLUX CLASSIQUE, EN CHIFFRES. Elle dit ce qui
              correspond, ce qui reste à trancher, et si elle peut être retirée. */}
          {uebergang && uebergang.abgleich.eintraege > 0 && (
            <div className="lnp-uebergang" data-anker="ln-postfach.uebergang">
              <b>{tt("Klassischer Ablauf — Übernahme")}</b>
              <span className="wchip green">{uebergang.abgleich.eindeutig} {tt("eindeutig")}</span>
              <span className="wchip amber">{uebergang.abgleich.vorgeschlagen} {tt("zu bestätigen")}</span>
              <span className="wchip red">{uebergang.abgleich.mehrdeutig} {tt("mehrdeutig")}</span>
              <span className="wchip slate">{uebergang.abgleich.ohneGegenstueck} {tt("ohne Dokument")}</span>
              <span className="lnp-hinweis">{uebergang.abgleich.abloesbar
                ? tt("Jeder klassische Eintrag hat genau ein Dokument — die Brücke kann abgelöst werden.")
                : tt("Die Brücke bleibt: nicht jeder klassische Eintrag hat genau ein Dokument.")}</span>
            </div>)}
        </div>)}

      {/* ---------------- NACH ZEITRAUM ---------------- */}
      {sicht === SICHT_ZEITRAUM && (
        <>
          <div className="lnp-achsen seg2 wrap" data-anker="ln-postfach.achsen">
            {ACHSEN.map((a) => (
              <button type="button" key={a} className={achse === a ? "on" : ""}
                data-anker={"ln-postfach.achse-" + a} aria-pressed={achse === a}
                onClick={() => setAchse(a)}>{tt(ACHSE_LABEL[a])}</button>))}
          </div>
          <div className="lnp-liste" data-anker="ln-postfach.zeitraum">
            {!tri.gruppen.length && !tri.ohneZeitraum.length
              ? <LeerOderFehlerSchalter quelle={LN_POSTFACH_KEY}><div className="empty">
                {lesung.gemessen ? tt("Kein Leistungsnachweis in diesem Bereich.") : tt(NICHT_GEMESSEN)}
                <span className="empty-grund">
                  {lesung.gemessen
                    ? tt("Die Lesung ist gelungen und hat nichts gefunden.")
                    : tt("Eine Quelle dieses Postfachs hat nicht geantwortet — es wird keine Null geschrieben.")}
                </span>
              </div></LeerOderFehlerSchalter>
              : null}
            {tri.gruppen.map((g) => (
              <div className="lnp-gruppe" key={g.schluessel} data-anker="ln-postfach.gruppe">
                <div className="lnp-g-kopf">
                  <h5>{gruppenLabel(g.achse, g.schluessel)}</h5>
                  <span className="wchip slate">{g.zaehler.gesamt} {tt("Leistungsnachweise")}</span>
                  <span className="wchip slate">{g.zaehler.unterschrieben} {tt("unterschrieben")}</span>
                  <span className="wchip slate">{g.zaehler.papier} {tt("auf Papier erhalten")}</span>
                  <span className="wchip slate">{g.zaehler.angenommen} {tt("angenommen")}</span>
                  {g.zaehler.nichtZugeordnet > 0 &&
                    <span className="wchip amber">{g.zaehler.nichtZugeordnet} {tt("nicht zugeordnet")}</span>}
                  {/* DÉCISION 30 : les références de ce groupe, dites À PART et
                      jamais additionnées aux pièces qu'il porte. */}
                  {g.fortsetzungen > 0 &&
                    <span className="wchip slate" data-anker="ln-postfach.fortsetzungen">
                      {g.fortsetzungen} {tt("Verweise aus einer früheren Periode — nicht mitgezählt")}
                    </span>}
                </div>
                {g.eintraege.map((e) => (e.imGruppe && e.imGruppe.fortsetzung ? Referenz(e) : Zeile(e.dossier, e)))}
              </div>))}
            {tri.ohneZeitraum.length > 0 && (
              <div className="lnp-gruppe" data-anker="ln-postfach.ohne-zeitraum">
                <div className="lnp-g-kopf">
                  <h5>{tt("Ohne Zeitraum und ohne Empfangsdatum")}</h5>
                  <span className="wchip red">{tri.ohneZeitraum.length}</span>
                </div>
                {tri.ohneZeitraum.map((d) => Zeile(d, null))}
              </div>)}
          </div>
        </>)}

      {/* ---------------- DECKUNG (lecture seule) ---------------- */}
      {sicht === SICHT_DECKUNG && (
        <div className="lnp-liste" data-anker="ln-postfach.deckung">
          <p className="lnp-hinweis">
            {tt("Diese Lesung vergleicht bestätigte Leistungen mit den Leistungsnachweisen, die sie decken. Eine Erwartung ist nie ein Dokument.")}
          </p>
          {!deck.gemessen
            ? <div className="empty">{tt(NICHT_GEMESSEN)}
              <span className="empty-grund">{tt("Die Schichten des Radars sind nicht gelesen — es wird keine Null geschrieben.")}</span>
            </div>
            : <>
              <div className="lnp-zahlen">
                <span className="lnp-zahl"><b>{deck.gedeckt}</b>{tt("gedeckt und angenommen")}</span><span className="lnp-zahl" data-anker="ln-postfach.deckung-bestaetigt"><b>{deck.bestaetigt}</b>{tt("bestätigte Leistungen")}</span>
                <span className="lnp-zahl"><b>{deck.offen}</b>{tt("noch offen")}</span><span className="lnp-zahl" data-anker="ln-postfach.deckung-unbestaetigt"><b>{deck.unbestaetigt}</b>{tt("unbestätigt — nicht gezählt")}</span>{/* AUD-D08-408 (04.11.2026) : les compteurs résument la liste montrée */}
                <span className="lnp-zahl" data-anker="ln-postfach.deckung-quote">
                  <b>{tt(NICHT_GEMESSEN)}</b>{tt("Deckungsgrad")}
                </span>
                <span className="lnp-hinweis">
                  {tt(LN_EINHEIT_REGEL)} {tt("Ein Deckungsgrad in Prozent wird hier nicht gebildet.")}{/* AUD-D08-422 (04.11.2026) : la règle d'unité existe (Periodizität du client) — ne plus la dire « nicht festgelegt » */}
                </span>
              </div>
              {deck.ueberschneidungen.length > 0 && (
                <div className="lnp-refus" role="alert" data-anker="ln-postfach.ueberschneidung">
                  {tt("Zwei Leistungsnachweise beanspruchen dieselbe Leistung")}: {deck.ueberschneidungen.length}
                </div>)}
              {/* §7 — LE MOTIF DES GESTES DU RADAR. Confirmer, retirer, excepter
                  ou rouvrir sans dire pourquoi : la porte refuse, et l'écran le
                  dit avant, sur le bouton. */}
              <label className="lnp-feld lnp-breit">
                <span className="lnp-label">{tt("Grund")}</span>
                <input className="inp" type="text" value={erwGrund} data-anker="ln-postfach.erw-grund"
                  onChange={(e) => setErwGrund(e.target.value)} />
              </label>
              <div className="lnp-erwartungen">
                {deck.erwartungen.map((e) => {
                  const z = erwZeile.get(e.sid) || null;
                  const manager = !!(z && z.managerEntscheidung && z.managerEntscheidung.art === "bestaetigt");
                  const ohneGrund = !clean(erwGrund);
                  const sperre = (geste) => (!rechte[geste].darf ? rechtGrund(geste)
                    : ohneGrund ? tt("Ohne genannten Grund wird keine Erwartung bestätigt oder zurückgenommen.") : "");
                  return (
                    <div className="lnp-erwartung" key={e.sid} data-anker="ln-postfach.erwartung" data-id={e.sid}>
                      <span className="mono">{dateLabel(revDate(e.datum))}</span>
                      <span className="fns">{clean(e.baustelle) || e.baustelleKey || tt("Ohne Baustelle")}</span>
                      <span className="wchip slate">{e.einheit}</span>
                      <span className={"wchip " + standFarbe(e.stand)}>{tt(STAND_WORT[e.stand])}</span>
                      {e.bestaetigtDurch === BESTAETIGT_DURCH.BEFUND
                        ? <span className="fns">{tt("Leistung durch die Durchführung festgestellt")}</span>
                        : e.bestaetigtDurch === BESTAETIGT_DURCH.MANAGER
                          ? <span className="fns">{tt("Vom Manager bestätigt")}{z && z.managerEntscheidung && z.managerEntscheidung.von ? ` · ${z.managerEntscheidung.von}` : ""}</span>
                          : null}
                      {e.ausnahme ? <span className="wchip amber">{tt("Ausnahme")}: {e.ausnahme.grund}</span> : null}
                      {e.neuZuPruefen && e.neuZuPruefen.length
                        ? <span className="wchip red">{tt("Annahme nach Umordnung erneut zu prüfen")}</span> : null}
                      {e.vorgeschlagen && e.vorgeschlagen.length
                        ? <span className="wchip slate">{e.vorgeschlagen.length} {tt("Zuordnung vorgeschlagen, nicht bestätigt — zählt nicht")}</span> : null}
                      <span className="fns">{e.deckende.length
                        ? `${tt("gedeckt durch")} ${e.deckende.length}`
                        : tt("kein Leistungsnachweis")}</span>
                      {!e.bestaetigt && (
                        <button type="button" className="btn-ghost" data-anker="ln-postfach.erw-bestaetigen"
                          disabled={laeuft || !!sperre("erwartung")}
                          title={sperre("erwartung") || tt("Die Leistung bestätigen: für sie wird ein Leistungsnachweis erwartet.")}
                          onClick={() => bestaetigen(e)}>{tt("Erwartung bestätigen")}</button>)}
                      {manager && (
                        <button type="button" className="btn-ghost" data-anker="ln-postfach.erw-zuruecknehmen"
                          disabled={laeuft || !!sperre("erwartung")}
                          title={sperre("erwartung") || tt("Die Bestätigung mit Grund zurücknehmen; sie bleibt im Verlauf lesbar.")}
                          onClick={() => zuruecknehmen(e)}>{tt("Bestätigung zurücknehmen")}</button>)}
                      {e.bestaetigt && !e.ausnahme && e.stand !== ERWARTUNG_STAND.GEDECKT && (
                        <button type="button" className="btn-ghost" data-anker="ln-postfach.ausnahme-setzen"
                          disabled={laeuft || !!sperre("erwartung")}
                          title={sperre("erwartung") || tt("Eine Ausnahme mit Grund nennen — die Woche schließt dann mit dieser Ausnahme.")}
                          onClick={() => ausnahmeSetzen(e)} data-id={e.sid}>{tt("Ausnahme nennen")}</button>)}
                      {e.ausnahme && (
                        <button type="button" className="btn-ghost" data-anker="ln-postfach.ausnahme-zuruecknehmen"
                          disabled={laeuft || !!sperre("erwartung")}
                          title={sperre("erwartung") || tt("Die Ausnahme mit Grund zurücknehmen; sie bleibt im Verlauf lesbar.")}
                          onClick={() => ausnahmeZuruecknehmen(e)} data-id={e.sid}>{tt("Ausnahme zurücknehmen")}</button>)}
                    </div>);
                })}
              </div>
              {/* §7 — LA TRACE DU PLAN : une confirmation dont la Schicht est
                  annulée ou a quitté le plan ne s'efface pas, elle se montre. */}
              {rechnung.erw && rechnung.erw.entfallen.length > 0 && (
                <div className="lnp-erwartungen" data-anker="ln-postfach.entfallen">
                  {rechnung.erw.entfallen
                    .filter((x) => !clean(baustelleKey) || clean(x.baustelleKey) === clean(baustelleKey))
                    .map((x) => (
                      <div className="lnp-erwartung" key={"entf-" + x.sid}>
                        <span className="mono">{x.datum ? dateLabel(revDate(x.datum)) : "—"}</span>
                        <span className="wchip slate">{tt(x.text)}</span>
                      </div>))}
                </div>)}
              {/* §7 — LA DEMANDE DE RÉEXAMEN D'UNE SEMAINE CLOSE. Elle n'efface
                  pas la clôture : elle la montre, et propose de la rouvrir. */}
              {nachpruefung && nachpruefung.noetig && (
                <div className="lnp-refus" role="status" data-anker="ln-postfach.nachpruefung">
                  {tt("Nach dem Abschluss erneut zu prüfen")}: {nachpruefung.gruende.map((g) => tt(g.text)).join(" · ")}
                </div>)}
              <div className="lnp-akt">
                {kwStand && (
                  <button type="button" className="btn-ghost" data-anker="ln-postfach.kw-oeffnen"
                    disabled={!rechte.abschluss.darf || laeuft || !clean(erwGrund)}
                    title={!rechte.abschluss.darf ? rechtGrund("abschluss")
                      : !clean(erwGrund) ? tt("Ohne genannten Grund wird die Woche nicht wieder geöffnet.")
                        : tt("Die Woche mit Grund wieder öffnen — der Abschluss bleibt im Verlauf lesbar.")}
                    onClick={kwOeffnen}>
                    <LnIkon name="schlossOffen" />{tt("Woche wieder öffnen")}
                  </button>)}
                <button type="button" className="btn-dark" data-anker="ln-postfach.kw-schliessen"
                  disabled={!rechte.abschluss.darf || laeuft || !schliessbar.moeglich || !kwDerAnsicht() || !!kwStand}
                  title={!rechte.abschluss.darf ? rechtGrund("abschluss")
                    // BUGS-947 S155-2 : pendant qu'une action tourne, le bouton
                    // est grisé par `laeuft` et la chaîne de titres l'ignorait :
                    // l'infobulle promettait encore la clôture. Le libellé est
                    // celui que la maison emploie déjà pour une écriture en
                    // cours (traduit dans les cinq langues) — aucun texte neuf.
                    : laeuft ? tt("Wird gespeichert …")
                    : !kwDerAnsicht() ? tt("Ohne Kalenderwoche wird nichts abgeschlossen.")
                      : kwStand ? tt("Diese Woche ist bereits abgeschlossen — der Abschluss wird nicht zweimal geschrieben.")
                        // 01.10.2026 · Wortlaut 330 (sonde lnp-r5) : le rappel « ni Freigabe
                        // ni Monatsabschluss » n'était dit que sur le bouton ACTIF. Qui lit
                        // un bouton grisé doit aussi savoir ce que la clôture N'EST PAS.
                        : !schliessbar.moeglich ? tt("Diese Woche lässt sich nicht abschließen: es bleiben Erwartungen offen, die keine genannte Ausnahme deckt.")
                          + " " + tt("Der Abschluss ist dokumentarisch: weder eine Freigabe zur Rechnung noch ein Monatsabschluss.")
                          : tt("Die Woche dokumentarisch abschließen — das ist weder eine Freigabe zur Rechnung noch ein Monatsabschluss.")}
                  onClick={kwSchliessen}>
                  <LnIkon name="schloss" />{tt("Woche dokumentarisch abschließen")}
                  {kwDerAnsicht() ? ` · ${kwDerAnsicht()}` : ""}
                </button>
              </div>
            </>}
        </div>)}

      {/* L'APERÇU À CÔTÉ, SUR ORDINATEUR. Sous 900 px, il passe sous la liste ;
          sous 390 px, tout est en une colonne. */}
      {offenesDossier && (
        <aside className="lnp-vorschau" data-anker="ln-postfach.vorschau"
          aria-label={tt("Vorschau")}>
          <div className="lnp-v-kopf">
            <b>{clean(offenesDossier.baustelle) || tt("Ohne Baustelle")}</b>
            <button type="button" className="btn-ghost" data-anker="ln-postfach.vorschau-schliessen"
              onClick={() => setGewaehlt("")}>{tt("Schließen")}</button>
          </div>
          {vorschau && vorschau.data
            ? <>
              <div className="lnp-v-pdf pdf-scroll" aria-label={tt("Vorschau")}>{/^data:image\//.test(vorschau.data)
                ? <img src={vorschau.data} alt={vorschau.name || tt("Vorschau")} style={{ width: "100%" }} />
                : <PdfSeiten data={vorschau.data} titel={vorschau.name || tt("Leistungsnachweis")} breite={1000} />}
              </div>
              <button type="button" className="btn-ghost" data-anker="ln-postfach.vorschau-laden"
                onClick={() => downloadDataUrl(vorschau.name || "Leistungsnachweis", vorschau.data)}>
                ⬇ {tt("Herunterladen")}
              </button> <LnDrehKnopf file={vorschau} toast={toast} />
            </>
            : <p className="lnp-hinweis">
              {tt("Zu dieser Fassung ist keine Datei hinterlegt — es gibt nichts anzuzeigen.")}
            </p>}
          {/* §9 — VÉRIFIER : ce qui manque, et ce que la machine ne peut pas
              lire sur un scan, dit « à vérifier » et jamais « complet ». */}
          {(() => {
            const p = pruefHinweise(offenesDossier, { kaesten });
            return p.gemessen && p.hinweise.length > 0 && (
              <div className="lnp-pruefen" data-anker="ln-postfach.pruefen-hinweise">
                <b>{tt("Zu prüfen")}</b>
                {p.hinweise.map((h) => (
                  <span key={h.code} className="wchip amber">
                    {tt(h.text)}{h.details && h.details.length ? `: ${h.details.join(", ")}` : ""}
                  </span>))}
                {!p.planGelesen && <span className="lnp-hinweis">{tt("Plan")} — {tt(NICHT_GEMESSEN)}</span>}
              </div>);
          })()}
          {/* §9 — PRÉPARER : la demande nomme le dossier et le manque précis.
              Elle reste éditable et ne part pas d'ici. */}
          {anfrageEntwurf(offenesDossier) && (
            <div className="lnp-form" data-anker="ln-postfach.anfrage">
              <span className="lnp-label">{tt("Anfrage vorbereiten")}</span>
              <textarea className="inp" rows={5} data-anker="ln-postfach.anfrage-text"
                value={anfrage && anfrage.id === offenesDossier.id ? anfrage.text : anfrageVon(offenesDossier)}
                onChange={(e) => setAnfrage({ id: offenesDossier.id, text: e.target.value })} />
              <div className="lnp-akt">
                <button type="button" className="btn-ghost" data-anker="ln-postfach.anfrage-kopieren"
                  title={tt("Den Text kopieren — gesendet wird er vom Zuständigen über seinen Kanal.")}
                  onClick={() => kopieren(anfrage && anfrage.id === offenesDossier.id ? anfrage.text : anfrageVon(offenesDossier))}>
                  ⧉ {tt("Kopieren")}
                </button><button type="button" className="btn-ghost" data-anker="ln-postfach.anfrage-senden" disabled={!rechte.korrektur.darf || laeuft || !offenesDossier.dokumentId} title={!rechte.korrektur.darf ? rechtGrund("korrektur") : !offenesDossier.dokumentId ? tt("Dieser Eintrag hat noch kein Dokument.") : tt("Als Glocke an die Empfänger dieser Fassung senden (Sakra der Schichten, sonst das Team).")} onClick={() => mitPorte(async () => { const r = await unterschriftAnfordern({ dossier: offenesDossier, dokument: (dokQ.data || []).find((x) => x && x.id === offenesDossier.dokumentId) || null, data, text: anfrage && anfrage.id === offenesDossier.id ? anfrage.text : anfrageVon(offenesDossier) }); if (r && !r.refus && toast) toast(tt(anforderungMeldung(r)), r.ohneAdresse && r.ohneAdresse.length ? "warn" : undefined); return r; }, null)}>🔔 {tt("An die Empfänger senden")}</button>
              </div>
            </div>)}
        </aside>)}
    </section>);
}

/** Le mot du support. Séparé du modèle (§4) : un InfraGO scanné est
 *  « modèle InfraGO, support papier ». */
/** L'heure d'un geste de signature, à l'heure de Berlin (celle du chantier). */
function signZeit(z) {
  const d = new Date(clean(z)); if (lnAuditFixAn()) return isNaN(d) ? "" : berlinZeit(clean(z));   // M3 GROS-3 n°17 (clé) : une seule autorité d'affichage
  return isNaN(d) ? "" : d.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function traegerWort(t) {
  return t === "digital" ? "Digital" : t === "papier" ? "Papier" : "Digital und Papier";
}

/** Le mot d'une priorité de la file (§8). Un mot, jamais un score. */
const PRIO_WORT = { hoch: "Priorität hoch", normal: "Priorität normal", niedrig: "Priorität niedrig" };

const STAND_WORT = {
  [ERWARTUNG_STAND.ZU_BESTAETIGEN]: "Zu bestätigen",
  [ERWARTUNG_STAND.LN_FEHLT]: "Leistungsnachweis fehlt",
  [ERWARTUNG_STAND.IN_VORBEREITUNG]: "In Vorbereitung",
  [ERWARTUNG_STAND.RUECKLAUF_ERWARTET]: "Rücklauf erwartet",
  [ERWARTUNG_STAND.PRUEFUNG_ERWARTET]: "Prüfung erwartet",
  [ERWARTUNG_STAND.GEDECKT]: "Gedeckt und angenommen",
  [ERWARTUNG_STAND.AUSNAHME]: "Ausnahme",
};

function standFarbe(stand) {
  if (stand === ERWARTUNG_STAND.GEDECKT) return "green";
  if (stand === ERWARTUNG_STAND.LN_FEHLT) return "red";
  if (stand === ERWARTUNG_STAND.AUSNAHME) return "slate";
  return "amber";
}

// ============================================================
//  K3-LN-FILTER · 30.10.2026 (#20 6521767178, Punkt 8) — « Man muss die
//  Leistungsnachweise filtern können, die von Mitarbeitern eingegangen sind. »
//  La case ouvre le filtre ; statut, Mitarbeiter et Baustelle restent à leur
//  place, grisés, tant qu'elle n'est pas cochée (S38). Le Zeitraum est celui
//  des deux champs de date du Postfach. Ce composant vit en fin de fichier :
//  les ancres relevées au-dessus gardent leurs lignes (Gate Sweep).
// ============================================================
function MaEingangFilter({ dossiers, wert, setWert, eingebettet }) {
  const ma = useMemo(() => (Array.isArray(dossiers) ? dossiers : []).filter(vonMitarbeiter), [dossiers]);
  const personen = useMemo(() => (lnAuditFixAn() ? mitarbeiterWahl(ma) : mitarbeiterAuswahl(ma).map((n) => ({ wert: n, label: n }))), [ma]);   // M3 GROS-3 n°2 (clé) : AN, une option par PERSONNE (id), les homonymes distingués
  const baustellen = useMemo(() => baustellenAuswahl(ma), [ma]);
  // Chaque statut dit SON nombre : un « 0 » se lit comme zéro mesuré, et une
  // option sans résultat reste à sa place, grisée (S38), au lieu de répondre
  // « aucun » à une question que les données ne peuvent pas porter.
  const anzahl = useMemo(() => Object.fromEntries(MA_STATUS.map((s) => [s, ma.filter((d) => maStatusTrifft(d, s)).length])), [ma]);
  const setze = (feld) => (e) => setWert({ ...wert, [feld]: feld === "nurMa" ? e.target.checked : e.target.value });
  const zu = !wert.nurMa;
  return (
    <>
      <label className="lnp-nur" data-anker="ln-postfach.filter-ma">
        <input type="checkbox" checked={wert.nurMa} onChange={setze("nurMa")}
          aria-label={tt("Von Mitarbeitern eingegangen")} />
        <span>{tt("Von Mitarbeitern eingegangen")} ({ma.length})</span>
      </label>
      <JosanWahl className="inp" value={wert.status} aria-label={tt("Status")} disabled={zu}
        data-anker="ln-postfach.filter-ma-status" onChange={setze("status")}>
        <option value="">{tt("Jeder Status")}</option>
        {MA_STATUS.map((s) => <option key={s} value={s} disabled={!anzahl[s] && wert.status !== s}>{tt(MA_STATUS_TEXT[s])} ({anzahl[s]})</option>)}
      </JosanWahl>
      <JosanWahl className="inp" value={wert.person} aria-label={tt("Mitarbeiter")} disabled={zu}
        data-anker="ln-postfach.filter-ma-person" onChange={setze("person")}>
        <option value="">{tt("Alle Mitarbeiter")}</option>
        {personen.map((p) => <option key={p.wert} value={p.wert}>{p.label}</option>)}
      </JosanWahl>
      <JosanWahl className="inp" value={wert.baustelle} aria-label={tt("Baustelle")} disabled={zu || eingebettet}
        data-anker="ln-postfach.filter-ma-baustelle" onChange={setze("baustelle")}>
        <option value="">{tt("Alle Baustellen")}</option>
        {baustellen.map((b) => <option key={b.key} value={b.key}>{b.titel}</option>)}
      </JosanWahl>
      <p className="lnp-hinweis" data-anker="ln-postfach.filter-ma-hinweis">
        {zu ? tt(MA_HINWEIS_ZU) : tt(MA_HINWEIS_SIGNIERT)}
        {eingebettet ? ` ${tt("Die Baustelle ist durch dieses Postfach schon gewählt.")}` : ""}
      </p>
    </>
  );
}
