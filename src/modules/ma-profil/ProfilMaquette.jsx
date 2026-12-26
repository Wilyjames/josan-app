// ============================================================
//  PROFIL DU MITARBEITER, TEL QUE LA PALETTE DE PROPRIETAIRE LE DESSINE.
//
//  Structure : la conversion brute de la maquette (scripts/maquette/extraire.mjs,
//  commit 308b053f4f), classes passées à la palette « mx- » par
//  scripts/maquette/mx-zuordnung.mjs. Style : palette seule (MA_APP_CSS,
//  intégrée par A1), plus les 9 règles de mise en page du Profil que la palette
//  n'a pas reprises (profilStil.js, classes mx-prof-*, jetons seulement — décidé par A).
//
//  Logique : REPRISE À L'IDENTIQUE de l'ancien écran (App.jsx MaProfil,
//  MaFahrzeugPanel, MaUnterkunftPanel, MaFahrgemeinschaftPanel) — mêmes
//  dépôts, mêmes RPC, mêmes gardes `nurLesen`. Sous une vue empruntée
//  (`viewAs`), aucune lecture qui se referme sur la session (auth.uid()) :
//  ni `meine_lohnabrechnungen`, ni la table `schulungen`, ni les cloches,
//  ni Push, ni « Nicht stören », ni le mot de passe.
//
//  Bureau (≥ 1024 px) : 2 colonnes, comme la maquette (col. 1 : Foto … Unterweisungen
//  puis Fahrzeug, Unterkunft, Fahrgemeinschaft ; col. 2 : Anzeige … Passwort, pied).
// ============================================================
import { ohneStille } from "../unterkunft/stilleSicht.js"; import { wortOderWartet } from "../../lib/ehrlicheRueckmeldung.js"; import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt, ttSatz } from "../../i18n.js"; import { fehlerKlartext } from "../../lib/fehlerKlartext.js"; import { linkAussenOeffnen } from "../../lib/dateiAusgabe.js";   // MOBIL-B : lien externe mesuré, avec repli
import { kontoOhneAkteMelden } from "../diagnose/kontoOhneAkte.js";   // T44 · 42 C10 : l'avis Diagnose, ÉTEINT
import { supabase } from "../../supabase.js";
import { sGet, schreibFehlerText } from "../../lib/storage.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { compressImage, prepFile, getFile, dateiEntfernen, downloadDataUrl, anhangOderOhneNetz } from "../../lib/files.js";
import { dokumentAbgelaufen, nachweisDateiErlaubt, NACHWEIS_DATEI_TEXT, nachweisPruefung, NACHWEIS_OHNE_NETZ_TEXT, DATEI_NACHGEREICHT_TEXT, DATEI_NACHREICHEN_OHNE_NETZ_TEXT } from "./nachweisStand.js"; import { angeforderteKarten, listeAlsKarte } from "./anforderungKarte.js"; import { nachweisEingangMelden } from "./nachweisEingangGlocke.js"; import { dateiNachreichenMoeglich, nachreichenZiel } from "./nachweisStand.js";   // M9 L5 (30.11) · C40 étape 2 · M9 L5-v2 : ma:nachreichen_unklar_1130
import { rueckmeldung, WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js"; import { normalTitel } from "../../lib/titelV2_1222.js"; import { maWort, maWorteAn } from "../../lib/maWorte1225.js";   // css:v2_titel_normal_ma_1222 (AUS : t tel quel)
import { frage } from "../../lib/frage.js"; import { profilGlockenTypen, lohnNeuFuer } from "./lohnNeuMarke.js";   // nuit 21.11 : bulletin A, clé ma:lohn_neu_marke_1121 (AUS)
import { MA_ANSICHT_SPERRWORT, DROLE_LABEL } from "../../lib/roles.js";
import { clean, normTel, formatTel, uid, initials } from "../../lib/format.js";
import { isoDay, today0, berlinTageDiff, anzeigeTag, monthLabel, dateLabel } from "../../lib/dates.js";
import { qualisVon, qualisMit, qualisOhne, QUALIS_UNGELESEN_TEXT } from "../../lib/qualisStand.js";
import { eigeneUnterweisungen } from "../../lib/eigene-unterweisungen.js"; import { nachweisSatz, unterweisungSatz } from "../ma/infoSatz.js";
import { UNTERWEISUNG_QUELLE, unterweisungenAusAblage } from "../../lib/unterweisung-zeilen.js";
import { treffpunktTeile } from "../../lib/treffpunkt.js";
import { meineLohnabrechnungen, abrechnungenAnzeigen } from "../lohn/meineAbrechnungen.js"; import PanneSofort from "./PanneSofort.jsx"; import { NichtGeladen } from "../ma-design/NichtGeladen.jsx"; import { lohnStand, verfNichtGeladen } from "../ma-design/nichtGeladenStand.js";   // MA-3 (23.12) : nicht geladen ≠ nichts da
import { meineDokumente, DOK_UNLESBAR } from "./meineDokumente.js";   // E7 433050 (K3 04-1) : SES pièces avec fichier, sous read_from[ma:meine_dokumente] AUS
import { SCHRIFTEN, SCHRIFT_STUFEN, stufeVerschieben, normUi, lokaleAnzeigeLoeschen } from "../../lib/ui-schrift.js";
import { getPushStatus, subscribeToPush, unsubscribeFromPush } from "../notifications/push.js";
import { nichtStoerenLesen, nichtStoerenSetzen, nichtStoerenToast } from "../notifications/nichtStoeren.js"; import { profilWarten, profilFotoSetzen, nichtStoerenOderWarten } from "./profilWarten.js"; import { lange } from "./langeListe.jsx";   // MA-TELEFON 23.12 : sans réseau, les deux attendent
import { notificationsRepository } from "../notifications/repository.js";
import { useFuhrpark } from "../fuhrpark/hooks.js"; import { wagenDerFahrt } from "../fahrgemeinschaft/wagenDerFahrt1223.js";
import { meinFahrzeug, maTuevChip, maAdacText, meineFahrzeugProtokolle } from "../fuhrpark/logic.js";
import FahrzeugProtokollSheet from "../fuhrpark/components/FahrzeugProtokollSheet.jsx"; import { MeineProtokolle } from "../fuhrpark/protokollAnsicht.jsx";   // HF 18.11 (AN fuhrpark:fahrzeug_akte) : mes protocoles en lecture, la cloche ouvre la pièce
import { unterkunftRepository, UNTERKUNFT_QK, unterkunftProblemMelden, UNTERKUNFT_PROBLEM_EMPFAENGER } from "../unterkunft/repository.js";
import * as ukRepo from "../unterkunft/repository.js"; import * as fgRepo from "../fahrgemeinschaft/repository.js"; import { maUnterkunftAm } from "../unterkunft/logic.js"; import { meldenZeigen } from "../unterkunft/meldenNurMitHaus.js"; import { MaUnterkunftKommendListe } from "../unterkunft/components/MaUnterkunftKommend.jsx";
import { fahrgemeinschaftenRepository, fgProblemRepository, FG_PROBLEM_EMPFAENGER } from "../fahrgemeinschaft/repository.js";
import { fgPlanGeaendert, planEintraegeAm } from "../fahrgemeinschaft/logic.js";
import { handfahrtenProfilAn, handfahrtenRepo } from "../fahrgemeinschaft/handfahrtenProfil.js";
import { meineHandFahrten } from "../fahrgemeinschaft/meineFahrten.js"; import FgWartet from "../fahrgemeinschaft/components/FgWartet.jsx";
import DateiVorschau from "../../components/DateiVorschau.jsx";
import { passwortFehlerText, dateiLaden, p57aAn, MA_PROFIL_P57A_SCHALTER, AENDERUNG_VORLAGE, antragVorlageSetzen, pwHinweisAn, pwHinweisText, ohneAkteHilfeAn } from "../../ma/profilHilfen.js"; import { ProfilOhneAkte } from "./ProfilOhneAkte.jsx";
export { p57aAn, MA_PROFIL_P57A_SCHALTER }; // eslint-disable-line react-refresh/only-export-components -- les helpers restent ici, bancs lisant la source
import { readFromKarte as kastenKarte } from "../../data/backendFlag.js";
import { startpunktMeldungSenden } from "../notifications/startpunktMeldung.js";
import { meineMeldungen } from "../fuhrpark/meineMeldungen.js";
import { meineFgMeldungen } from "../fahrgemeinschaft/meineMeldungen.js";
import { meineMeldungenProfilAn } from "./meineMeldungenSchalter.js"; import { NICHTS_GEAENDERT_TEXT, pushGrundText, meldungTag } from "./profilTexte1223.js";   // MA-3 (23.12)
import DatumFeld from "../../components/DatumFeld.jsx";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";
import ProfilTeamNachweise from "./ProfilTeamNachweise.jsx"; import { kartenStand, kartenText, typAmEintrag } from "../verwaltung/nachweisZurAnfrage1226.js"; import { nachweisFolgenGemerkt, nachweisFolgeText, nachweisFolgenAn } from "./nachweisFolgen.js"; import { absageWeiterAn, eigeneAbsageWeiterText, kollegenAbsageWeiterText } from "../fahrgemeinschaft/absageWeiter.js";   // J2 13.12 (tableau C l. 101)
import MeineAngaben from "./MeineAngaben.jsx"; import { BUERO_SPALTEN } from "./spalten.js"; import { textTag } from "../../lib/datumKlartext1121.js";   // n°211 (clé AUS)
import { PROFIL_STIL } from "./profilStil.js"; import { auditFix1208An } from "../fuhrpark/auditFix1208.js";   /* AUDIT 08.12 (C1, C2, G15, G16) : clé fuhrpark:audit_fix_1208 */ import { fotosVorbereiten, fotosAblegen, panneQuittung } from "../fuhrpark/fotoAnhang.js"; import SchadenMelden, { MeineAbzuege } from "../fuhrpark/components/SchadenMelden.jsx"; import { fuhrparkStempel, fuhrparkNichtGesendet } from "../fuhrpark/logic.js"; import { FUHRPARK_KEY } from "../fuhrpark/repository.js"; import { ausstehendeSchreibungen } from "../../lib/storage.js";   // BA-05 terrain (12.11, geste 2) : la photo de la panne
import { NOTFALL_SICHT_TEXT } from "../verwaltung/notfallkontakt.js";   // VW-04 · K09.19

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const tag = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x)) ? anzeigeTag(String(x).slice(0, 10)) : String(x)); /** REV 1111 P006-F3/F4 : les cloches de l'homme, avec l'état LU de SA cloche (`list`) et le nom du type réclamé (jamais un type médical). */ function glockenMitStand(l, eigene, verw, meId) { const lu = Array.isArray(eigene) ? new Map(eigene.filter((n) => n && n.id).map((n) => [n.id, n])) : null; const typen = verw && Array.isArray(verw.dokumentTypen) ? verw.dokumentTypen : []; return (l || []).filter((n) => n && n.an === "ma:" + meId).map((n) => { const e = lu && lu.get(n.id), typId = n.typ === "dokument_angefordert" ? String(n.id || "").split(":").slice(2).join(":") : "", t = typId && !n.stuecke ? typen.find((x) => x && x.id === typId && !x.deletedAt) : null; return { ...n, gelesen_am: n.gelesen_am || (e && e.gelesen_am) || null, typName: t && t.name && t.kategorie !== "medizinisch" ? t.name : null }; }).map((n) => listeAlsKarte(n, verw)).filter(Boolean); }
const VST = { frei: ["✓", "frei", "g"], plus: ["✚", "möchte gern zusätzlich arbeiten", "b"], nein: ["✕", "nicht verfügbar", "r"] };
const BUERO = "(min-width:1024px)"; const NICHT_GESPEICHERT = "Nicht gespeichert — deine Eingabe bleibt stehen. Bitte noch einmal speichern.";

/** Bureau ou téléphone : la maquette rend deux arbres différents (1 colonne / 2 colonnes). */
function useBuero() {
  const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BUERO) : null;
  const [an, setAn] = useState(() => !!(mq && mq.matches));
  useEffect(() => {
    if (!mq) return undefined;
    const f = () => setAn(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", f); else if (mq.addListener) mq.addListener(f);
    return () => { if (mq.removeEventListener) mq.removeEventListener("change", f); else if (mq.removeListener) mq.removeListener(f); };
  }, [mq]);
  return an;
}

// FIX-TANK 08.11 (n°13) : les pastilles de section en icônes au trait de la palette (comme Heute, Plan, Tank), plus en emojis
// système mêlés de glyphes texte (☺ 📱 ≡ ☰ 🎓 🛡 🎨 🌐 📅 🔔 ✱ 🚗 🏠). `n` nomme l'icône. Banc : __tests__/fix-tank-profil-icons.test.js.
const PFS_IC = {
  foto: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  folgen: "M8 2.5h8A1.5 1.5 0 0 1 17.5 4v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM11 18.5h2",
  lohn: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
  daten: "M3 5h18v14H3zM7 10h4M7 14h6M15 10h3",
  nachweis: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  schutz: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z",
  anzeige: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",
  geburtstag: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1",
  kalender: "M4 5h16v15H4zM4 9h16M8 3v4M16 3v4",
  glocke: "M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0",
  schloss: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  auto: "M5 16v-5l2-5h10l2 5v5M3 16h18v3H3zM7.5 19v1.5M16.5 19v1.5M5 11h14",
  haus: "M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5",
  gruppe: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6",
};
/** REV 1111 D3 : la clé du magasin, prise au dépôt qui la lit (jamais écrite ici : ce fichier ne lit pas le magasin) ; un banc qui simule le dépôt sans elle → null. */ const kleKey = (mod, name) => { try { return mod[name] || null; } catch { return null; } }; const PfIc = ({ d }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const WARN = "M12 3 2 21h20zM12 10v5M12 18h.01";
const PROTOKOLL = "M9 4h6v3H9zM7 5.5H5.5V21h13V5.5H17M8.5 12h7M8.5 16h5";
const Kopf = ({ n, t, sub }) => (
  <div className="mx-pfs-h">
    <span className="mx-pfs-n">{PFS_IC[n] ? <PfIc d={PFS_IC[n]} /> : null}</span>
    <span>
      <h3>{normalTitel(t)}</h3>
      {sub ? <p>{sub}</p> : null}
    </span>
  </div>);

// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — P57 A (entrée DIAG travail/M6.diag/MQ-PROFIL-PORTAGE.md,
//  décision M6 9b4q du 16.11). Neuf lignes qui vivaient dans l'écran MORT
//  (App.jsx, sous !MQ_PROFIL) et que l'écran VIVANT n'avait jamais reçues :
//  trois phrases au lieu d'une quand une pièce ne s'ouvre pas, un refus
//  d'écriture qui ne se fait plus passer pour une photo illisible, le dernier
//  bulletin gardé en mémoire, l'erreur de mot de passe en allemand, et la
//  phrase « noch N Tage » passée par ttSatz.
//  TOUT est derrière `ma:profil_p57a`, livrée AUS : à AUS, cet écran se
//  comporte exactement comme aujourd'hui, au mot près. Si le lecteur de la
//  carte jette, on reste AUS — le profil ne tombe pas à cause d'une clé.
//  Fiche : docs/schalter/ma-profil-p57a.md
// ============================================================

export default function ProfilMaquette({ me, name = "", data, lohn = [], setStammdaten, toast, qualis, setQualis, verf, setVerf, viewAs, ui: uiRoh, setUi, onTutorial = null, onAbmelden = null, onProfilwahl = null, nurLesen = false, mutiereStammdaten = null, fotos = {} , aktionen = null, onAntrag = null, onTeam = null, unterschriften = null, antraege = null}) {
  const ui = uiRoh || {};
  // Règle viewAs de A (08.11) : sous nurLesen une action impossible est ABSENTE ({!nurLesen && …}), jamais « disabled » ; les champs restent lisibles
  // (nurLesenFeld), les cases de Verfügbarkeit restent visibles en affichage seul (div, sans onClick ni tabIndex).
  const nurLesenFeld = nurLesen ? { readOnly: true, disabled: true, title: tt(MA_ANSICHT_SPERRWORT) } : {};
  // États d'erreur des champs (charte premium) : un champ obligatoire refusé reçoit aria-invalid (anneau --st-gefahr, profilStil.js) en plus du toast ;
  // il s'efface dès qu'on le retape.
  const [bad, setBad] = useState({});
  const markBad = (id) => setBad((b) => ({ ...b, [id]: true }));
  const klar = (id) => setBad((b) => (b[id] ? { ...b, [id]: false } : b));
  const sperrHinweis = () => toast(tt(MA_ANSICHT_SPERRWORT), "warn");
  const meId = me ? me.id : null;
  const nm = (me && me.name) || name;
  const buero = useBuero();
  const [bump, setBump] = useState(0);
  const [qn, setQn] = useState(""); const [qd, setQd] = useState(""); const [qf, setQf] = useState(null);
  const [maVorschau, setMaVorschau] = useState(null);
  const [p1, setP1] = useState(""); const [p2, setP2] = useState(""); const [showP, setShowP] = useState(false); const [busyPw, setBusyPw] = useState(false);
  const [meineUw, setMeineUw] = useState(null);
  const [vomServer, setVomServer] = useState(undefined);   // MA-3 (23.12) : undefined = wird geladen
  const [meineDok, setMeineDok] = useState(null);   // E7 433050 : null = je ne sais pas, [] = rien (AUS compris)
  const [push, setPush] = useState(null); const [pushBusy, setPushBusy] = useState(false);
  const [ns, setNs] = useState(null);
  const [glocken, setGlocken] = useState([]);
  const [verwMa, setVerwMa] = useState(null); const [nachId, setNachId] = useState(null);   // TERRAIN documents (ba-04) : SES maDokumente (verdict du bureau) ; la ligne dont on nachreicht le fichier
  const [gebV, setGebV] = useState(null);
  const [ukText, setUkText] = useState(""); const [ukSendet, setUkSendet] = useState(false);
  const [anfrage, setAnfrage] = useState(null);
  const [sheetFz, setSheetFz] = useState(null);
  const refA = useRef(null), refT = useRef(null), refNfN = useRef(null), refNfT = useRef(null), refDatei = useRef(null), refNach = useRef(null); const [panneFoto, setPanneFoto] = useState(null); const [panneFotoPrep, setPanneFotoPrep] = useState(false); const panneLauf = useRef(false);   // AUDIT 08.12 (G4) : photo en préparation, un envoi à la fois   // BA-05 terrain (12.11, geste 2)
  const panneRufRef = useRef(null), anfrageRufRef = useRef(null), ukSendetRef = useRef(false), fgSendetRef = useRef(new Set()), pwSendetRef = useRef(false);
  const qLaeuft = useRef(false);   // 006-F5 : verrou de « Speichern » (Nachweis)
  const fp = useFuhrpark();
  const ukQ = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), select: ohneStille });
  const fgQ = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  // ------------------------------------------------------------
  //  T44.9 · PORTAGE MQ_PROFIL — FZ-09 / audit 07-B-01 : LES FAHRTEN DU
  //  « HANDWEG ». La carte ne lisait que les Fahrgemeinschaften CONFIRMÉES.
  //  Une Fahrt où la Dispo inscrit quelqu'un À LA MAIN (domaine « Fahrten »,
  //  state:fahrgemeinschaft) n'y paraissait jamais : l'homme lisait « tu n'es
  //  dans aucune Fahrgemeinschaft » alors qu'il était inscrit dans la voiture.
  //  Le portage était dans la zone morte Z4 ; l'écran vivant ne l'a jamais eu.
  //  Clé `fahrgemeinschaft:handfahrten_ma`, AUS : la lecture ne part même pas
  //  et la phrase « keiner » d'aujourd'hui reste exactement à sa place.
  //  Le plafond des places côté porte ne bouge pas (clé plaetze_deckel).
  // ------------------------------------------------------------
  //  Le dépôt du Handweg se prend par l'espace de noms déjà importé (`fgRepo`),
  //  pas par un import NOMMÉ de plus : les bancs qui montent cet écran doublent
  //  ce module, et un import nommé absent de leur double les fait tous tomber.
  //  S'il manque, la clé vaut AUS — comme toute lecture ratée.
  //  L'accès passe par un try : un banc qui DOUBLE ce module n'expose pas
  //  forcément ces deux-là, et vitest LÈVE à la lecture d'un export absent du
  //  double — un import nommé de plus aurait fait tomber les sept bancs qui
  //  montent cet écran. Absent : la clé vaut AUS, comme toute lecture ratée.
  const handRepo = handfahrtenRepo(fgRepo);
  const handQK = ["fahrgemeinschaft", "handweg"];   /*  racine littérale : le relevé echtzeit-karte.mjs doit pouvoir la LIRE, sinon quatre liens d'invalidation tombent (voir la fiche)  */
  const handAn = handfahrtenProfilAn(handRepo);
  const handQ = useQuery({ queryKey: handQK, queryFn: () => handRepo.liste(), enabled: handAn });
  //  T44.9 · PORTAGE MQ_PROFIL — P64 + FZ-08 : « MEINE MELDUNGEN ».
  //  Le MA signale une panne, demande un véhicule, signale un problème de
  //  covoiturage — et n'avait aucun endroit où REVOIR ce qu'il a signalé ni où
  //  en est. Les deux listes vivaient dans l'écran MORT (App.jsx, MaFahrzeugPanel
  //  et MaFahrgemeinschaftPanel) ; l'écran vivant ne les a jamais eues.
  //  LECTURE SEULE : aucune de ces listes n'offre de bouton d'écriture.
  //  Clé `ma:meine_meldungen`, AUS. À AUS, rien n'est lu (enabled:false) et
  //  rien ne s'affiche. Toute lecture ratée de la carte vaut AUS.
  // ------------------------------------------------------------
  const meldAnMa = meineMeldungenProfilAn();
  const FG_MELD_QK = ["fahrgemeinschaft", "meine-probleme", nm];
  const fgMeldQ = useQuery({ queryKey: FG_MELD_QK, queryFn: () => fgProblemRepository.liste(), enabled: meldAnMa && !!clean(nm) });

  // Unterweisungen : sous viewAs, le seul magasin (dossier du Mitarbeiter regardé),
  // jamais la table que la politique `schulungen_eigene_select` rend à la SESSION.
  useEffect(() => {
    if (!meId) return undefined;
    let vivant = true;
    const lesen = viewAs
      ? sGet(UNTERWEISUNG_QUELLE, null).catch(() => null).then((a) => unterweisungenAusAblage(a, meId))
      : eigeneUnterweisungen(meId);
    lesen.then((r) => { if (vivant) setMeineUw(r); });
    return () => { vivant = false; };
  }, [meId, viewAs]);
  // Bulletins : la RPC se referme sur auth.uid() — sous viewAs, la liste du magasin.
  useEffect(() => {
    if (!meId || viewAs) return undefined;
    let lebt = true;
    meineLohnabrechnungen().then((r) => { if (lebt) setVomServer(r); }).catch(() => { if (lebt) setVomServer(null); });
    meineDokumente({ fehlerZeigen: true }).then((r) => { if (lebt) setMeineDok(r); }).catch(() => {});   // E7 433050 : la RPC se referme sur auth.uid() — jamais sous viewAs
    return () => { lebt = false; };
  }, [meId, viewAs]);
  // Push, « Nicht stören », cloches (Dokument angefordert, Lohnabrechnung) : la session.
  useEffect(() => {
    if (viewAs || !meId) return undefined;
    let lebt = true;
    getPushStatus().then((s) => { if (lebt) setPush(s); }).catch(() => { if (lebt) setPush("unsupported"); });
    nichtStoerenLesen().then((r) => { if (lebt) setNs(r); if (r) profilWarten.wartende().then((w) => { const e = w.find((x) => x.id === "nicht-stoeren" && !x.fehler); if (lebt && e) setNs({ ...r, an: e.an === true }); }, () => {}); }, () => {});
    Promise.all([notificationsRepository.meldungenVomTyp(profilGlockenTypen()), typeof notificationsRepository.list === "function" ? Promise.resolve().then(() => notificationsRepository.list({ art: "ma", id: meId })).catch(() => null) : null, sGet(UNTERWEISUNG_QUELLE, null).catch(() => null)])   // REV 1111 P006-F3/F4 : l'état lu vient de SA cloche (list), le type réclamé du catalogue
      .then(([l, eigene, verw]) => { if (lebt) { setGlocken(glockenMitStand(l, eigene, verw, meId)); setVerwMa(verw && typeof verw === "object" ? { verw, eigene: Array.isArray(eigene) ? eigene : [] } : null); } }, () => {});
    return () => { lebt = false; };
  }, [viewAs, meId]);
  //  T44 · 42 C10 : un compte sans fiche se dit à la Diagnose, derrière
  //  `auth:konto_ohne_akte_hinweis`. AUS : rien du tout — l'écran d'aujourd'hui.
  if (!me && ohneAkteHilfeAn()) { kontoOhneAkteMelden("ma-profil", meId); return <ProfilOhneAkte toast={toast} nurLesen={!!viewAs} />; } /* ma:profil_ohne_akte_1223 */ if (!me) { kontoOhneAkteMelden("ma-profil", meId); return <div className="mx-page mx-prof-page"><div className="mx-none">{tt("Profil nicht gefunden.")}</div></div>; }

  // ---------- Stammdaten (NW-03, NW-05, NW-06) ----------
  const updMe = (extra) => {
    if (nurLesen) return sperrHinweis();
    if (typeof mutiereStammdaten === "function") return mutiereStammdaten((roh) => ({ ...(roh || {}), mitarbeiter: ((roh && roh.mitarbeiter) || []).map((m) => (m && m.id === me.id ? { ...m, ...extra } : m)) })); return setStammdaten({ ...data.stammdaten, mitarbeiter: data.stammdaten.mitarbeiter.map((m) => (m.id === me.id ? { ...m, ...extra } : m)) });   // REV 1111 D2 : avec mutiereStammdaten (App), SA ligne rejouée sur la vérité fraîche — sans, l'ancien chemin
  };
  //  T44.9 P60 (a) : `nachOk` ne part QU'APRÈS une écriture tenue (r.ok). Les
  //  appelants qui n'en passent pas se comportent exactement comme avant.
  const speichern = (extra, ok, zurueck, nachOk) => {
    if (nurLesen) return sperrHinweis();
    rueckmeldung(updMe(extra), "app:stammdaten").then((r) => {
      if (r.ok) { toast(r.wartet ? tt(WARTET_TEXT) : tt(ok)); if (nachOk) { try { nachOk(r); } catch (err) { console.warn("[b9] startpunkt", err); } } } else toast(tt(NICHT_GESPEICHERT), "warn");   // REV 1111 D1 : refusé → la saisie RESTE dans le champ, le refus se dit
    }).catch((e) => toast(tt(fehlerKlartext(e) || NICHT_GESPEICHERT), "err"));   // J2 (Z1 d) : le rohtext passe par fehlerKlartext
  };
  const feld = (ref, v) => { try { if (ref.current) ref.current.value = v; } catch { /* démonté */ } };
  // ------------------------------------------------------------
  //  T44.9 · PORTAGE MQ_PROFIL — P60 (a) : LA CLOCHE « STARTPUNKT GEÄNDERT ».
  //  B9 : le Startpunkt vaut tout de suite, et Kraftstoff et la Dispo doivent
  //  l'apprendre — sans Antrag, sans Freigabe. L'avis vivait dans l'écran MORT
  //  (App.jsx, MaProfil) ; l'écran vivant ne l'a jamais eu.
  //  ⚠ LA SOURCE NE POUVAIT PAS MARCHER : elle lisait `kastenKarte(SCHALTER)`,
  //  or `readFromKarte()` ne prend AUCUN argument et rend la CARTE — la
  //  comparaison à "an" était donc toujours fausse. On lit ici comme partout
  //  ailleurs dans App.jsx (l.2601, l.4040) : `kastenKarte()[SCHALTER]`.
  //  Clé `ma:startpunkt_meldung`, AUS. Toute lecture ratée vaut AUS.
  // ------------------------------------------------------------
  const startpunktMelden = () => startpunktMeldungSenden({ ma: me, zeit: new Date().toISOString(), karte: kastenKarte, senden: (avis) => notificationsRepository.sendeAlle(avis) });
  const nichtsGeaendert = () => (nurLesen ? sperrHinweis() : profilWarten.wartende().then((w) => w.some((x) => !x.fehler), () => false).then((foto) => toast(tt(foto ? WARTET_TEXT : wortOderWartet(NICHTS_GEAENDERT_TEXT, "app:stammdaten")))));   // MA-3 : « Speichern » répond toujours, même sans changement · MA-TELEFON : ce qui attend sur le téléphone n'est pas « schon so gespeichert »
  const saveStart = () => { const v = clean(refA.current ? refA.current.value : ""); if (v === (me.start || "")) return nichtsGeaendert(); speichern({ start: v }, "Startpunkt aktualisiert — Stammdaten angepasst ✓", () => feld(refA, me.start || ""), startpunktMelden); };
  // P010-3 : une saisie non vide qui n'est pas un numéro (6 à 15 chiffres, E.164) est refusée, rien n'est écrit ; vider reste possible.
  const telUngueltig = (roh, v) => String(roh || "").trim() !== "" && (v.length < 6 || v.length > 15);
  const saveTel = () => { const roh = refT.current ? refT.current.value : ""; const v = normTel(roh); if (telUngueltig(roh, v)) { markBad("pdT"); return toast(tt("Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567"), "warn"); } if (v === (me.tel || "")) return nichtsGeaendert(); speichern({ tel: v }, "Telefon aktualisiert — Stammdaten angepasst ✓", () => feld(refT, formatTel(me.tel))); };
  const saveGeb = () => { const v = gebV == null ? (me.geburtstag || "") : gebV; if (v === (me.geburtstag || "")) return nichtsGeaendert(); speichern({ geburtstag: v }, "Geburtstag gespeichert — wir denken an dich!", () => setGebV(null)); };
  const saveNotfall = () => {
    const rohT = refNfT.current ? refNfT.current.value : "";
    const n = clean(refNfN.current ? refNfN.current.value : ""), t = normTel(rohT);
    if (telUngueltig(rohT, t)) { markBad("nfT"); return toast(tt("Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567"), "warn"); }
    if (n === (me.notfallName || "") && t === (me.notfallTel || "")) return nichtsGeaendert(); speichern({ notfallName: n, notfallTel: t }, "Notfallkontakt gespeichert", () => { feld(refNfN, me.notfallName || ""); feld(refNfT, me.notfallTel || ""); });
  };
  // ---------- Verfügbarkeit (AV-01) ----------
  const cycVerf = (iso) => {
    if (nurLesen) return sperrHinweis();
    const my = { ...((verf || {})[me.id] || {}) };
    const cur = my[iso]; const nx = cur === "plus" ? "nein" : cur === "nein" ? undefined : "plus";
    if (nx) my[iso] = nx; else delete my[iso];
    setVerf({ ...(verf || {}), [me.id]: my });
  };
  // ---------- Nachweise (NW-01, NW-02) ----------
  const meineQ = qualisVon(qualis, me.id); const folgen = nachweisFolgenAn() && Array.isArray(meineQ) ? nachweisFolgenGemerkt({ qualis: meineQ, weeks: data && data.weeks, sd: data && data.stammdaten, name: nm, maId: me.id }) : null;   // J2 13.12 (tableau C l. 101) : les Schichten qu'il perdrait — ma:zwilling_einfach_1213 (AUS : null, rien)
  const addQuali = async () => {
    if (nurLesen) return sperrHinweis();
    if (qLaeuft.current) return;   // 006-F5 : le second tap n'écrit rien tant que le premier vole
    const n = clean(qn); if (!n) { markBad("nwN"); return toast(tt("Bezeichnung angeben"), "warn"); }
    if (!Array.isArray(qualis)) return toast(tt(QUALIS_UNGELESEN_TEXT), "warn");
    qLaeuft.current = true;
    try {
      let fileId, fname, ohneDatei = false;
      // TERRAIN documents (ba-04, 12.11) : sans réseau la ligne part SANS le fichier (n°416, règle K1-OFFLINE) — nachweisStand.js ②
      if (qf) { const pf = await prepFile(qf, 1400); const id = uid(); const a = await anhangOderOhneNetz(id, pf); if (a.gespeichert) { fileId = id; fname = pf.name; } else ohneDatei = true; }
      const qid = uid(); const r = await rueckmeldung(setQualis(qualisMit(qualis, { id: qid, maId: me.id, name: n, ablauf: qd || "", fileId, fname, ...typAmEintrag(n, glocken, me.id, verwMa && verwMa.verw && verwMa.verw.dokumentTypen), ...(ohneDatei ? { dateiNachreichen: true } : {}) })), "state:qualis");   // M9 L5 (30.11) : l'id du Nachweis est gardé pour la cloche de la Verwaltung (C40 étape 2)
      if (!r.ok) { if (fileId) dateiEntfernen(fileId).catch(() => {}); return; }
      nachweisEingangMelden({ nachweisId: qid, ma: me, senden: (m) => notificationsRepository.sende(m) }); setQn(""); setQd(""); setQf(null); toast(ohneDatei ? tt(NACHWEIS_OHNE_NETZ_TEXT) : r.wartet ? tt(WARTET_TEXT) : tt("Nachweis gespeichert"), ohneDatei ? "warn" : undefined);   // M9 L5 (30.11) · C40 : « Nachweis eingereicht » → dispo:verwaltung, sous verwaltung:nachweis_eingang_glocke_1130 (AUS = rien ; hier : aucune cloche)
    } catch (err) { toast(tt(fehlerKlartext(err)), "err"); } finally { qLaeuft.current = false; }
  }; const dateiNachreichen = async (f) => {   // TERRAIN documents (ba-04) : le fichier d'une ligne partie sans réseau
    const id0 = nachId; setNachId(null);
    if (nurLesen) return sperrHinweis();
    if (!f || !id0 || qLaeuft.current) return;
    if (!Array.isArray(qualis)) return toast(tt(QUALIS_UNGELESEN_TEXT), "warn"); if (!nachweisDateiErlaubt(f)) return toast(tt(NACHWEIS_DATEI_TEXT), "warn");
    qLaeuft.current = true;
    try {
      const pf = await prepFile(f, 1400); const fileId = uid(); const a = await anhangOderOhneNetz(fileId, pf);
      if (!a.gespeichert) return toast(tt(DATEI_NACHREICHEN_OHNE_NETZ_TEXT), "warn");
      const nz = nachreichenZiel(qualis, id0, fileId, pf.name, { neuId: uid(), maId: me.id }); const r = await rueckmeldung(setQualis(nz.liste), "state:qualis");   // M9 L5-v2 (30.11) · C40 : AUS = qualisDateiNachgereicht comme hier ; sous ma:nachreichen_unklar_1130, le fichier d’une pièce contrôlée part en pièce nouvelle (sinon qualisZumSchreiben le perdait)
      if (!r.ok) { dateiEntfernen(fileId).catch(() => {}); return; }
      nachweisEingangMelden({ nachweisId: nz.nachweisId, ma: me, nachgereicht: true, senden: (m) => notificationsRepository.sende(m) }); toast(r.wartet ? tt(WARTET_TEXT) : tt(DATEI_NACHGEREICHT_TEXT));   // M9 L5 (30.11) · C40 : la même cloche (même id), « Datei nachgereicht »
    } catch (err) { toast(tt(fehlerKlartext(err)), "err"); } finally { qLaeuft.current = false; }
  }; const nachweisEntfernen = async (q) => { if (nurLesen) return sperrHinweis(); if (!Array.isArray(qualis)) return toast(tt(QUALIS_UNGELESEN_TEXT), "warn"); if (!await frage({ titel: tt("Nachweis entfernen?"), text: q.name || "", details: tt("Der Nachweis verschwindet aus deiner Liste und aus der Ablauf-Warnung der Disposition. Du kannst ihn jederzeit neu hinterlegen."), gefahr: true, okLabel: tt("Ja, entfernen") })) return; try { const r = await rueckmeldung(setQualis(qualisOhne(qualis, q.id)), "state:qualis"); if (r.ok) toast(r.wartet ? tt(WARTET_TEXT) : tt("Nachweis entfernt")); } catch (err) { toast(tt(schreibFehlerText(err)), "err"); } };   // REV 1111 P006-F2 (TRANCHÉ : avec confirmation)
  const angefordert = angeforderteKarten(glocken);   // nuit 21.11 : sous ma:anforderung_karte_bis_dokument_1121 le carton reste jusqu'à la pièce (anforderungKarte.js) ; AUS = les cloches non lues, comme avant
  // ---------- Lohnabrechnungen (ST-03) ----------
  const meine = abrechnungenAnzeigen(viewAs ? null : vomServer, (lohn || []).filter((l) => l.maId === me.id)); const lohnLage = viewAs ? "da" : lohnStand(vomServer, meine.length);
  const lohnNeu = glocken.some((n) => n.typ === "lohn_verfuegbar" && !n.gelesen_am);
  //  P57 A ① et ③ — hors ligne, absent et refusé ne se confondent plus, et le
  //  dernier bulletin ouvert reste en mémoire (lié au COMPTE). AUS : getFile nu
  //  et la phrase unique d'aujourd'hui.
  const maAnsehen = async (fileId, nom) => {
    if (p57aAn()) { const r = await dateiLaden(fileId, { lesen: getFile }); if (r.fehler) return toast(tt(r.fehler), "err"); return setMaVorschau({ ...r.datei, name: r.datei.name || nom }); }
    const f = await getFile(fileId).catch(() => null); if (!f) return toast(tt("Datei nicht gefunden"), "err"); setMaVorschau({ ...f, name: f.name || nom });
  };
  const down = async (l) => {
    if (p57aAn()) { const r = await dateiLaden(l.fileId, { lesen: getFile, merken: true }); if (r.fehler) return toast(tt(r.fehler), "err"); return downloadDataUrl(r.datei.name || `Lohn_${l.monat}.pdf`, r.datei.data); }
    const f = await getFile(l.fileId).catch(() => null); if (!f) return toast(tt("Datei nicht gefunden"), "err"); downloadDataUrl(f.name || `Lohn_${l.monat}.pdf`, f.data);
  };
  // ---------- Foto (NW-04) ----------
  const upFoto = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (nurLesen) { e.target.value = ""; return sperrHinweis(); }
    //  P57 A ② — un REFUS D'ÉCRITURE ne doit pas s'afficher comme « photo
    //  illisible » : les deux pas ont leur propre phrase. AUS : le catch unique.
    if (p57aAn()) {
      let d; try { d = await compressImage(f, 256, 0.85); } catch { toast(tt("Foto konnte nicht verarbeitet werden"), "err"); e.target.value = ""; return; }
      try { const rF = await profilFotoSetzen(me.id, d); fotos[me.id] = d; setBump((b) => b + 1); toast(tt(rF && rF.wartet ? WARTET_TEXT : wortOderWartet("Profilfoto gespeichert", "foto:" + me.id))); } catch (err) { toast(tt(schreibFehlerText(err)), "err"); }
      e.target.value = ""; return;
    }
    try { const d = await compressImage(f, 256, 0.85); const rF = await profilFotoSetzen(me.id, d); fotos[me.id] = d; setBump((b) => b + 1); toast(tt(rF && rF.wartet ? WARTET_TEXT : wortOderWartet("Profilfoto gespeichert", "foto:" + me.id))); }
    catch { toast(tt("Foto konnte nicht verarbeitet werden"), "err"); }
    e.target.value = "";
  };
  const fotoWeg = async () => {
    if (nurLesen) return sperrHinweis();
    if (!await frage({ titel: tt("Profilfoto entfernen?"), text: me.name || "", details: tt("Das Bild wird endgültig gelöscht. Ein neues Foto kann jederzeit hochgeladen werden."), gefahr: true, okLabel: tt("Ja, entfernen") })) return;
    try { const rF = await profilFotoSetzen(me.id, null); delete fotos[me.id]; setBump((b) => b + 1); toast(tt(rF && rF.wartet ? WARTET_TEXT : "Profilfoto entfernt")); } catch (err) { toast(tt(schreibFehlerText(err)), "err"); }
  };
  // ---------- Passwort, Push, Nicht stören (NO-02) ----------
  const savePassword = async () => {
    if (viewAs) return sperrHinweis();
    if (p1.length < 10) { markBad("pw1"); return toast(tt("Passwort: mindestens 10 Zeichen"), "warn"); }   // T-02b (M2.audit-transverse, 11.11) : le plancher de 10 d'AuthGate.jsx:974, aussi ici — M1.ba-01
    if (p1 !== p2) { markBad("pw2"); return toast(tt("Passwörter stimmen nicht überein"), "warn"); }
    if (pwSendetRef.current) return; pwSendetRef.current = true; setBusyPw(true); let error;   // AUDIT 1111 : un appel qui LÈVE ne laisse plus le bouton sur « … » ; double tap = un appel
    try { ({ error } = await supabase.auth.updateUser({ password: p1 })); } catch (e) { error = e || {}; } finally { pwSendetRef.current = false; setBusyPw(false); }
    if (error) return toast(p57aAn() ? tt(passwortFehlerText(error)) : (error.message || tt("Speichern fehlgeschlagen")), "warn");   /*  P57 A ④ : jamais le texte anglais brut du serveur d'authentification  */ setP1(""); setP2(""); toast(tt("Passwort geändert"));
  };
  const pushUmschalten = async () => {
    if (viewAs || pushBusy) return;
    if (push !== "aktiv" && push !== "inaktiv") return toast(tt(pushGrundText(push)), "warn");   // MA-3 : la cause, et ce qu'on peut faire
    setPushBusy(true);
    try {
      if (push === "aktiv") { await unsubscribeFromPush(); toast(tt("Benachrichtigungen ausgeschaltet")); }
      else { const r = await subscribeToPush(); if (r.ok) toast(tt("Benachrichtigungen aktiviert ✓")); else toast(tt(pushGrundText(r.grund)), "warn"); }
    } catch (err) { toast(String((err && err.message) || err), "err"); }
    setPushBusy(false);
    getPushStatus().then(setPush).catch(() => setPush("unsupported"));
  };
  // « Wie im Haus » pour les trois réglages : comme setUiWieImHaus (App) champ par
  // champ — l'affichage reprend le standard de la maison, le choix de l'appareil s'efface.
  const ANZEIGE_FELDER = ["theme", "fsProzent", "schrift"];
  const wieImHaus = () => {
    const std = {};
    for (const k of ANZEIGE_FELDER) std[k] = (ui.standard && ui.standard[k] != null) ? ui.standard[k] : normUi({})[k];
    setUi({ ...ui, ...std });
    for (const k of ANZEIGE_FELDER) lokaleAnzeigeLoeschen(k);
  };
  const nsUmschalten = async () => {
    if (viewAs || !ns) return;
    const r = await Promise.resolve().then(() => nichtStoerenOderWarten(!ns.an, nichtStoerenSetzen)).catch(() => ({ ok: false }));   // REV 1111 : une panne réseau se dit (plus de promesse rejetée sans écoute)
    if (r.wartet) { setNs({ ...ns, an: r.an }); toast(tt(WARTET_TEXT)); } else if (r.ok) { setNs({ ...ns, an: r.an }); toast(tt(nichtStoerenToast(r.an))); } else toast(tt("Speichern fehlgeschlagen"), "warn");
  };
  // ---------- Fahrzeug (FZ-01 … FZ-04), comme MaFahrzeugPanel ----------
  const meins = (meinFahrzeug(fp, { id: me.id, name: me.name }) || {}).fahrzeug || null;
  const ruf = (ref) => (ref.current = ref.current || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const panneMelden = async (fz) => {
    if (nurLesen) return sperrHinweis(); const foto = panneFoto; /* BA-05 terrain (12.11) : choisie AVANT le bouton, envoyée avec la panne */ if (panneFotoPrep) { toast(tt("Foto wird vorbereitet … bitte kurz warten"), "warn"); return; } if (panneLauf.current) return; panneLauf.current = true; try {   // AUDIT 08.12 (G4) : la panne ne part plus sans la photo en cours ; double appui — une seule boîte, un seul envoi
    panneRufRef.current = null;
    const a = await frage({ titel: tt("Panne melden"), gefahr: false,
      text: `${fz.kennzeichen || ""}${fz.name ? " · " + fz.name : ""}`.trim() || undefined, details: maAdacText(fz, dateLabel) || undefined,
      eingabe: { label: "Was ist kaputt / was ist passiert? (Pflicht — der Fuhrpark schätzt danach die Reparaturkosten)", pflicht: true, mehrzeilig: true },
      okLabel: tt("Melden") });
    if (!a.ok) return;
    try {
      const vorher = (() => { try { return fuhrparkStempel(ausstehendeSchreibungen(), FUHRPARK_KEY); } catch { return null; } })(); const fa = foto ? await fotosAblegen([foto], `Panne-${fz.kennzeichen || fz.id}`) : { ids: [], ohneNetz: false };
      await fp.panneMelden({ fahrzeugId: fz.id, maId: me.id, maName: me.name, beschreibung: a.text, ...(fa.ids[0] ? { fotoId: fa.ids[0] } : {}), clientRequestId: ruf(panneRufRef) }); panneRufRef.current = null; setPanneFoto(null);
      const wartet = (() => { try { return fuhrparkNichtGesendet(ausstehendeSchreibungen(), FUHRPARK_KEY, vorher); } catch { return false; } })(); const q = panneQuittung({ wartet, fotoOhneNetz: fa.ohneNetz, mitFoto: fa.ids.length > 0, fotoWartet: !!fa.wartend }); toast(tt(q.text), q.art);
    } catch (e) { toast(tt(fehlerKlartext(e)), "err"); } } finally { panneLauf.current = false; }
  };
  const fahrzeugAnfragen = () => { if (nurLesen) return sperrHinweis(); anfrageRufRef.current = null; setAnfrage({ fahrzeugId: "", grund: "", busy: false }); };
  const anfrageSenden = async () => {
    if (!anfrage || anfrage.busy) return;
    const g = (anfrage.grund || "").trim(); if (!g) return toast(tt("Bitte das Pflichtfeld ausfüllen"), "warn");
    setAnfrage((x) => x && { ...x, busy: true });
    try {
      await fp.fahrzeugAnfrageStellen({ maId: me.id, maName: me.name, grund: g, fahrzeugId: anfrage.fahrzeugId || null, clientRequestId: ruf(anfrageRufRef) });
      anfrageRufRef.current = null; setAnfrage(null);
      toast(tt(wortOderWartet("✓ Fahrzeug-Anfrage gesendet — der Fuhrpark meldet sich", FUHRPARK_KEY)));
    } catch (e) { setAnfrage((x) => x && { ...x, busy: false }); toast(tt(fehlerKlartext(e)), "err"); }
  };
  // ---------- Unterkunft (UK-01, UK-02), comme MaUnterkunftPanel ----------
  const heute = isoDay(new Date()); const ukLeseFehler = () => !!(ukQ.isError || leseFehlerFuer(kleKey(ukRepo, "UNTERKUNFT_KEY")));   // REV 1111 D3 : lecture tombée ≠ « keine »
  const uh = maUnterkunftAm(ukQ.data || [], me.id || nm, heute) || maUnterkunftAm(ukQ.data || [], nm, heute);
  const problemMelden = async () => {
    if (nurLesen) return sperrHinweis();
    const text = clean(ukText); if (!text) { markBad("untTx"); return toast(tt("Bitte das Pflichtfeld ausfüllen"), "warn"); }
    if (ukSendetRef.current) return;
    ukSendetRef.current = true; setUkSendet(true);
    try {
      await unterkunftProblemMelden({ unterkunftId: uh ? uh.unterkunft.id : null, text: `${nm}: ${text}`, viewAs: nurLesen }, nm);
      setUkText("");
      toast("✓ " + tt("Gemeldet — informiert:") + " " + UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => tt(DROLE_LABEL[d] || d)).join(", "));
    } catch (e) { toast(tt(fehlerKlartext(e)), "err"); }
    finally { ukSendetRef.current = false; setUkSendet(false); }
  };
  // ---------- Fahrgemeinschaft (FG-01 … FG-05), comme MaFahrgemeinschaftPanel ----------
  const ich = (x) => x && ((me.id && x.maId === me.id) || clean(x.name) === clean(nm));
  const fgMeine = (fgQ.data || [])
    .filter((f) => (f.status === "Bestätigt" || f.status === "Problem") && f.datum >= heute && (ich(f.fahrer) || (f.mitfahrer || []).some(ich)))
    .sort((a, b) => String(a.datum).localeCompare(String(b.datum))).slice(0, 4); const fgLeseFehler = () => !!(fgQ.isError || handQ.isError || leseFehlerFuer(kleKey(fgRepo, "FAHRG_KEY")) || leseFehlerFuer(kleKey(fgRepo, "FAHRGN_KEY")));   // MA-3 24.12 (S10) : les deux listes, sinon « in keiner » se lisait sous « konnte nicht geladen werden »
  const fgHand = (handAn && !fgQ.isLoading) ? meineHandFahrten(handQ.data, { maId: me.id, name: nm }, heute) : [];   /* FZ-09 : AUS → liste vide, et rien n'a été lu */   // REV 1111 D3
  const eigenerKey = (k) => !!k && (k === me.id || k === String(nm || "").trim().toLowerCase());
  const eigen = (m) => (Object.entries(m || {}).find(([k]) => eigenerKey(k)) || [])[1] || null;
  const fgMelden = async (f) => {
    if (nurLesen) return sperrHinweis();
    const a = await frage({ titel: tt("Problem melden"), gefahr: false, text: `${f.baustelle || "—"} · ${f.datum ? tag(f.datum) : ""}`,
      eingabe: { label: tt("Was ist das Problem? (Verspätung, Treffpunkt, Fahrzeug …)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Melden") });
    if (!a.ok) return;
    try {
      await fgProblemRepository.melden({ fgId: f.id, typ: "sonstiges", text: `${nm} (${f.baustelle} ${textTag(f.datum)}): ${a.text}` }, nm);
      if (meldAnMa && fgMeldQ && typeof fgMeldQ.refetch === "function") { try { fgMeldQ.refetch(); } catch { /* T44.9 FZ-08 (b) : le rafraîchissement n'est pas la livraison du signalement — et on n'ajoute pas un hook de plus à cet écran */ } }
      toast("✓ " + tt("Gemeldet — informiert:") + " " + FG_PROBLEM_EMPFAENGER.map((d) => tt(DROLE_LABEL[d] || d)).join(", "));
    } catch (e) { toast(tt(fehlerKlartext(e)), "err"); }
  };
  const fgKomme = async (f) => {
    if (nurLesen) return sperrHinweis();
    if (fgSendetRef.current.has(f.id)) return; fgSendetRef.current.add(f.id); try { await fahrgemeinschaftenRepository.empfangBestaetigen(f.id, { maId: me.id, name: nm }, nm); toast(tt(wortOderWartet("✓ Bestätigt — gute Fahrt!", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }   // REV 1111 : double tap = un envoi
    catch (e) { toast(tt(fehlerKlartext(e) || "Fehler"), "err"); } finally { fgSendetRef.current.delete(f.id); }
  };
  const fgZurueck = async (f) => {
    if (nurLesen) return sperrHinweis();
    const a = await frage({ titel: tt("Zusage zurückziehen?"), gefahr: false, text: `${f.baustelle || "—"} · ${f.datum ? tag(f.datum) : ""}`,
      details: tt("Der Fahrer erfährt sofort, dass er nicht mehr auf dich wartet. Deine Schicht bleibt davon unberührt."),
      eingabe: { label: tt("Warum kannst du doch nicht mitfahren? (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Zurückziehen") });
    if (!a || !a.ok) return;
    try { await fahrgemeinschaftenRepository.empfangZurueckziehen(f.id, { maId: me.id, name: nm }, a.text, nm); toast("✓ " + tt("Zusage zurückgezogen — der Fahrer ist informiert.")); }
    catch (e) { toast(tt(fehlerKlartext(e) || "Fehler"), "err"); }
  };
  const fgAbsagen = async (f) => {
    if (nurLesen) return sperrHinweis();
    const a = await frage({ titel: tt("Nicht mitfahren?"), text: `${f.baustelle || "—"} · ${f.datum ? tag(f.datum) : ""}`,
      details: tt("Die Fahrgemeinschaft geht danach auf „Problem“ — die Schicht selbst bleibt bestehen."),
      eingabe: { label: "Warum kannst du nicht mitfahren? (Pflicht — die Planung organisiert neu)", pflicht: true, mehrzeilig: true }, okLabel: tt("Absagen") });
    if (!a.ok) return;
    try { await fahrgemeinschaftenRepository.mitfahrtAbsagen(f.id, { maId: me.id, name: nm }, a.text, nm); toast(tt(wortOderWartet("✓ Gemeldet — die Einsatzleitung organisiert neu", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
    catch (e) { toast(tt(fehlerKlartext(e)), "err"); }
  };

  const soc = (data.stammdaten && data.stammdaten.social) || {};
  const href = (u) => (/^https?:\/\//i.test(u) ? u : "https://" + u);
  const oeffnen = (u) => { linkAussenOeffnen(href(u)); };   // MOBIL-B (30.11.2026) : sans `noopener` la réponse se mesure ; refusé (PWA iOS), la page suit le lien au lieu de ne rien faire
  const foto = fotos[me.id];
  const t0 = today0();
  const tage = Array.from({ length: 21 }, (_, i) => new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i));
  const meineVerf = (verf || {})[me.id] || {};
  const vPlus = tage.filter((d) => meineVerf[isoDay(d)] === "plus").length, vNein = tage.filter((d) => meineVerf[isoDay(d)] === "nein").length;   // AUDIT 1111 : les 21 jours AFFICHÉS, pas les marques passées du magasin
  const fs = ui.fsProzent || 100;

  const sFoto = (
    <section className="mx-card mx-pfs" id="pf-foto" key={"foto" + bump}>
      <Kopf n="foto" t="PROFILFOTO" />
      <div className="mx-pfs-b">
        <div className="mx-prof-foto">
          {foto ? <span className="mx-av xl img"><img src={foto} alt={"Profilfoto " + (me.name || "")} /></span> : <span className="mx-av xl">{initials(me.name || "")}</span>}
          <div>
            <div className="mx-prof-ac">
              {!nurLesen && <label className="mx-btn line sm2">
                <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
                {tt("Foto ändern")}
                <input type="file" accept="image/*" id="pfFoto" hidden onChange={upFoto} />
              </label>}
              {foto && !nurLesen && <button className="mx-btn line sm2" onClick={fotoWeg}>{tt("🗑 Foto entfernen")}</button>}
            </div>
            <p className="mx-hint2">{tt("Dein Foto sehen deine Kolleginnen und Kollegen im Team-Chat sowie die Disposition.")}</p>
          </div>
        </div>
      </div>
    </section>);
  const sFolgen = (soc.facebook || soc.instagram || soc.tiktok) ? (
    <section className="mx-card mx-pfs" id="pf-folgen" key="folgen">
      <Kopf n="folgen" t={tt("JOSAN FOLGEN")} sub="Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr." />
      <div className="mx-pfs-b">
        <div className="mx-prof-soc">
          {soc.facebook && <button className="mx-btn line" onClick={() => oeffnen(soc.facebook)}>Facebook</button>}
          {soc.instagram && <button className="mx-btn line" onClick={() => oeffnen(soc.instagram)}>Instagram</button>}
          {soc.tiktok && <button className="mx-btn line" onClick={() => oeffnen(soc.tiktok)}>TikTok</button>}
        </div>
      </div>
    </section>) : null;
  const sLohn = (
    <section className="mx-card mx-pfs" id="pf-lohn" data-anker="mitarbeiter-lohnabrechnung" key="lohn">
      <Kopf n="lohn" t="MEINE LOHNABRECHNUNGEN" />
      <div className="mx-pfs-b">
        {meine.length ? meine.map((l, k) => <div className="mx-mat" key={l.id || l.fileId}>
          <span className="mx-ri">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
              <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
            </svg>
          </span>
          <span className="mx-tx">
            <b>{monthLabel(l.monat)}{lohnNeuFuer(glocken, l, k, lohnNeu, me.id) ? <>{" "}<i className="nw">{tt("neu")}</i></> : null}</b>
            <small>{l.ts ? tt("Vom Büro bereitgestellt am") + " " + anzeigeTag(String(l.ts)) : l.fname}</small>{k === 0 ? <small className="mx-prof-sm">{tt("Stimmt etwas nicht? Frag die Lohnbuchhaltung im Team.")}</small> : null}{l.fileId ? null : <span className="mx-mst p" data-wert="ohne-datei">{tt("Datei nicht mehr vorhanden")}</span>}
          </span>
          {l.fileId ? <button className="mx-mini" onClick={() => maAnsehen(l.fileId, "Lohn_" + l.monat + ".pdf")}>{tt("ansehen")}</button> : null}{!l.fileId && onTeam && !viewAs && !nurLesen ? <button className="mx-mini" data-anker="ma-lohn-nachfragen" onClick={() => onTeam("lohn")}>{tt("Nachfragen")}</button> : null}
          {l.fileId ? <button className="mx-mini" onClick={() => down(l)}>{tt("Herunterladen")}</button> : null}   {/* REV 1111 : Datei freigegeben (fileId leer) → keine toten Knöpfe */}
        </div>) : lohnLage === "laedt" ? <div className="mx-none">{tt("Wird geladen …")}</div> : lohnLage === "fehlt" ? <NichtGeladen was="lohn" onErneut={() => meineLohnabrechnungen().then(setVomServer)} /> : <div className="mx-none">{tt("Noch keine Lohnabrechnungen abgelegt — die Disposition stellt sie hier bereit.")}</div>}
      </div>
    </section>);
  // E7 433050 (K3 04-1) : « Meine Dokumente » — un bloc DANS la carte « Meine Nachweise » (pas de 15e pastille, inventaire n°13),
  // SEULEMENT si le serveur rend au moins une pièce (AUS → [] → rien à l'écran) ; jamais sous viewAs.
  const dokBlock = !viewAs && Array.isArray(meineDok) && meineDok.length ? (
    <div id="pf-dok" data-anker="mitarbeiter-meine-dokumente">
      <div className="mx-mat"><span className="mx-tx"><b>{tt("Meine Dokumente")}</b><small>{tt("von der Verwaltung hinterlegt")}</small></span></div>
      {lange(meineDok.map((d) => <div className="mx-mat" key={d.id}>
        <span className="mx-tx">
          <b>{d.name}</b>
          <small>{[d.ausgestellt ? tt("ausgestellt am") + " " + anzeigeTag(d.ausgestellt) : "", d.ablauf ? tt(dokumentAbgelaufen(d.ablauf) ? "abgelaufen am" : "gültig bis") + " " + anzeigeTag(d.ablauf) : ""].filter(Boolean).join(" · ") || d.fname}</small>{d.fileId ? null : <small className="mx-prof-sm">{tt("Die Verwaltung hat hier nur die Daten eingetragen. Brauchst du die Datei, frag sie im Team.")}</small>}
        </span>
        {d.fileId ? <button className="mx-mini" onClick={() => maAnsehen(d.fileId, d.fname || d.name)}>{tt("ansehen")}</button> : <span className="mx-mst p" data-wert="ohne-datei">{tt("keine Datei")}</span>}
      </div>))}
    </div>) : !viewAs && meineDok === DOK_UNLESBAR ? <div className="mx-none" data-wert="unlesbar">{tt("Deine Dokumente von der Verwaltung konnten gerade nicht gelesen werden — es können also welche da sein.")}</div> : null;
  const sDaten = (
    <section className="mx-card mx-pfs" id="pf-daten" data-anker="mitarbeiter-meine-daten" key="daten">
      <Kopf n="daten" t="MEINE DATEN" sub="Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung)." />
      <div className="mx-pfs-b"><MeineAngaben me={me} stammdaten={data && data.stammdaten} qualis={qualis} antraege={antraege} verf={verf} />
        <div className="mx-prof-fr">
          <label className="mx-fld">
            {tt("Startpunkt / Adresse")}
            <input id="pdA" ref={refA} defaultValue={me.start || ""} placeholder={tt("Straße Nr., PLZ Ort")} {...nurLesenFeld} />
          </label>
          {!nurLesen && <button className="mx-btn line sm2" onClick={saveStart}>{tt("Speichern")}</button>}
        </div>
        {/*  P57 A ⑥ — « Änderung melden » : le sonstiger Antrag s'ouvre DÉJÀ REMPLI de son
            sujet (nom, banque, classe d'impôt, adresse, permis). Le relais `antragVorlageSetzen`
            existe depuis le 30.10 mais n'avait AUCUN appelant hors bancs : le pré-remplissage
            n'a jamais marché. AUS : pas de bouton, rien ne change.  */}
        {p57aAn() && !nurLesen && !viewAs && onAntrag && <div className="mx-prof-fr">
          <button className="mx-btn line sm2" data-anker="mitarbeiter-aenderung-melden" onClick={() => { antragVorlageSetzen(AENDERUNG_VORLAGE); onAntrag("sonstige"); }}>{tt("Änderung melden")}</button>
        </div>}
        <div className="mx-prof-fr">
          <label className="mx-fld">
            {tt("Telefon")}
            <input id="pdT" ref={refT} defaultValue={formatTel(me.tel)} placeholder={tt("+49 …")} inputMode="tel" aria-invalid={bad.pdT ? "true" : undefined} onInput={() => klar("pdT")} {...nurLesenFeld} />
          </label>
          {!nurLesen && <button className="mx-btn line sm2" onClick={saveTel}>{tt("Speichern")}</button>}
        </div>
      </div>
    </section>);
  const sNachw = (
    <section className="mx-card mx-pfs" id="pf-nachw" key="nachw">
      <Kopf n="nachweis" t="MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)" sub="Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt." />
      <div className="mx-pfs-b">
        {angefordert.map((n) => [n, kartenStand(n, { maId: me.id, typen: verwMa && verwMa.verw && verwMa.verw.dokumentTypen, qualis: meineQ })]).map(([n, ks]) => ks.alles ? <div className="mx-none" key={n.id} data-anker="ma-profil.nachweis-liegt-vor">{ks.da.map((t) => t.name).join(", ")}: {tt("hochgeladen. Die Verwaltung prüft es, du musst nichts mehr tun.")}</div> : <div className="mx-sd-warn" key={n.id} data-anker="ma-profil-dokument-angefordert">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            <path d="M12 9.5v4M12 17h.01" />
          </svg>
          <span>
            <b>{tt("Dokument angefordert")}</b>
            {kartenText(n) + " · von der Verwaltung"}{!nurLesen && ks.offen.map((t) => <button type="button" key={t.id} className="mx-mini" data-anker="ma-profil.nachweis-zur-anfrage" onClick={() => { setQn(t.name); klar("nwN"); if (refDatei.current) refDatei.current.click(); }}>{tt("Hochladen")}: {t.name}</button>)}{ks.da.length > 0 && !ks.alles && <small className="mx-prof-sm">{tt("Schon hochgeladen")}: {ks.da.map((t) => t.name).join(", ")}</small>}
          </span>
        </div>)}
        {meineQ === null ? (leseFehlerFuer(["state:qualis"]) ? <NichtGeladen was="nachweise" quelle="state:qualis" /> : <div className="mx-none">{tt("Deine Nachweise werden geladen …")}</div>) : meineQ.length ? lange(meineQ.map((q) => {
          const dl = q.ablauf ? berlinTageDiff(t0, q.ablauf) : null;
          const [c, lab] = dl == null ? ["p", tt("ohne Ablauf")] : dl < 0 ? ["r", tt("abgelaufen")] : dl <= 30 ? ["o", dl === 0 ? tt("läuft heute ab") : (p57aAn() ? ttSatz(`noch ${dl} ${dl === 1 ? "Tag" : "Tage"}`) : `noch ${dl} ${dl === 1 ? "Tag" : "Tage"}`)]   /*  P57 A ⑤ : la phrase ENTIÈRE passe par ttSatz  */ : ["g", "gültig"];
          const pr = verwMa ? nachweisPruefung(q, verwMa.verw, [...glocken, ...verwMa.eigene]) : null;   // TERRAIN documents (ba-04) : le verdict du bureau — nachweisStand.js ①
          return <div className="mx-mat" key={q.id}>
            <span className="mx-tx">
              <b>{q.name}</b>
              <small>{q.ablauf ? tt("gültig bis") + " " + anzeigeTag(q.ablauf) : tt("kein Ablaufdatum hinterlegt")}</small>{nachweisSatz(q.ablauf) && <small className="mx-prof-sm" data-anker="ma-profil.nachweis-satz">{tt(nachweisSatz(q.ablauf))}</small>}{pr && pr.grund && <small className="mx-prof-sm">{tt("Verwaltung")}: {pr.grund}</small>}{folgen && nachweisFolgeText(folgen[q.id], { vorbei: dl != null && dl < 0 }) && <small className="mx-prof-sm" data-anker="ma-profil.nachweis-folge">{nachweisFolgeText(folgen[q.id], { vorbei: dl != null && dl < 0 })}</small>}
            </span>
            {!(c === "g" && pr && pr.status === "ungueltig") && <span className={"mx-mst " + c}>{lab}</span>}
            {pr && <span className={"mx-mst " + pr.c} data-anker="nachweis-pruefung">{tt(pr.lab)}</span>}
            {dateiNachreichenMoeglich(q, pr) && !nurLesen && <button type="button" className="mx-mini" onClick={() => { setNachId(q.id); if (refNach.current && typeof refNach.current.click === "function") refNach.current.click(); }}>{tt("Datei nachreichen")}</button>}   {/* M9 L5-v2 (30.11) · C40 : sous ma:nachreichen_unklar_1130, aussi sur une pièce « unklar » / « ungültig » (hier : seulement une ligne partie sans fichier) */}
            {q.fileId && <button type="button" className="mx-mini" onClick={() => maAnsehen(q.fileId, q.fname || q.name)}>{tt("ansehen")}</button>}
            {!nurLesen && !q.ausDokument && <button type="button" className="mx-mini" aria-label={tt("Nachweis entfernen")} onClick={() => nachweisEntfernen(q)}>×</button>}
          </div>;
        })) : <div className="mx-none">{tt("Noch keine Nachweise hinterlegt.")}</div>}
        <div className="mx-prof-add">
          <label className="mx-fld">
            {tt("Bezeichnung (z. B. Sehtest G25)")}
            <input id="nwN" value={qn} aria-invalid={bad.nwN ? "true" : undefined} onChange={(e) => { setQn(e.target.value); klar("nwN"); }} {...nurLesenFeld} />
          </label>
          <label className="mx-fld">
            {tt("Ablaufdatum")}
            <DatumFeld id="nwD" className="mx-prof-dat" value={qd} onChange={(e) => setQd(e.target.value)} {...nurLesenFeld} />
          </label>
          {!nurLesen && <button className={"mx-file" + (qf ? " ok" : "")} onClick={() => { if (refDatei.current) refDatei.current.click(); }}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 15.5V3.5M7 8l5-5 5 5M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15" />
            </svg>
            <span className="mx-tx">
              <b>{qf ? qf.name : tt("Datei (optional)")}</b>
              <small className="mx-prof-sm mx-prof-sm-m">{qf ? tt("bereit") : tt("Foto oder PDF")}</small>
            </span>
          </button>}
          {!nurLesen && <input type="file" accept="image/*,application/pdf" hidden ref={refDatei} onChange={(e) => { const f = e.target.files?.[0] || null; e.target.value = ""; if (f && !nachweisDateiErlaubt(f)) return toast(tt(NACHWEIS_DATEI_TEXT), "warn"); setQf(f); }} />}
          {!nurLesen && Array.isArray(meineQ) && meineQ.some((q) => q && dateiNachreichenMoeglich(q, verwMa ? nachweisPruefung(q, verwMa.verw, [...glocken, ...verwMa.eigene]) : null)) && <input type="file" accept="image/*,application/pdf" hidden ref={refNach} data-anker="nachweis-datei-nachreichen" onChange={(e) => { const f = e.target.files?.[0] || null; e.target.value = ""; return dateiNachreichen(f); }} />}
          {!nurLesen && <button className="mx-btn pri full" data-anker="mitarbeiter-nachweise" onClick={addQuali}>{tt("Speichern")}</button>}
        </div>
        {dokBlock}
      </div>
    </section>);
  const sSchul = (
    <section className="mx-card mx-pfs" id="pf-schul" key="schul">
      <Kopf n="schutz" t={"MEINE UNTERWEISUNGEN & SCHULUNGEN"} sub="Was die Verwaltung für dich eingetragen hat — nur zum Lesen (ArbSchG §12)." />
      <div className="mx-pfs-b">
        {meineUw === null ? <div className="mx-none">{tt("wird geladen …")}</div>
          : !meineUw.ok ? <div className="mx-none" data-uw-stand="unlesbar">{tt("Zurzeit nicht abrufbar")} · {tt(meineUw.grund)}</div>
          : !meineUw.zeilen.length ? <div className="mx-none" data-uw-stand="keine">{tt("Noch keine Unterweisung eingetragen.")}</div>
          : meineUw.zeilen.map((z) => <div className="mx-mat mx-prof-u" key={z.id}>
          <span className="mx-tx">
            <b>{z.thema || tt("Unterweisung")}</b>
            <small className="mx-prof-sm">{(z.datum ? tag(z.datum) : "—") + (z.bis && z.bis !== z.datum ? " – " + tag(z.bis) : "") + (z.notiz && z.notiz !== "Gruppenschulung" ? " · " + z.notiz : "")}</small>
            <small className="mx-prof-sm">{[z.gruppe ? tt("Gruppenschulung") : null, z.ablaufAm ? tt("bis") + " " + tag(z.ablaufAm) : null, z.stand === "abgelaufen" ? tt("abgelaufen") : z.stand === "laeuft_ab" ? tt("noch") + " " + z.tage + " " + tt("Tage") : null].filter(Boolean).join(" · ")}</small>{unterweisungSatz(z.ablaufAm) ? <small className="mx-prof-sm">{tt(unterweisungSatz(z.ablaufAm))}</small> : null}
          </span>
        </div>)}
        {/* B.finitions-ma 09.11 : les Lesebestätigungen du Team-Chat comme Nachweis (ex-MaGruppenNachweise) ; jamais sous viewAs : la RPC lit le compte connecté */}
        {!viewAs && <ProfilTeamNachweise />}
      </div>
    </section>);
  const sAnz = (
    <section className="mx-card mx-pfs" id="pf-anz" key="anz">
      <Kopf n="anzeige" t="ANZEIGE" sub="Nur auf DIESEM Gerät — dein Thema, deine Schriftgröße und deine Schriftart. Niemand sonst sieht davon etwas." />
      <div className="mx-pfs-b">
        <div className="mx-prof-row">
          <span>{tt("Hell oder dunkel")}</span>
          <span className="mx-seg">
            <button aria-pressed={ui.theme !== "dunkel" ? "true" : "false"} onClick={() => setUi({ ...ui, theme: "hell" })}>Hell</button>
            <button aria-pressed={ui.theme === "dunkel" ? "true" : "false"} onClick={() => setUi({ ...ui, theme: "dunkel" })}>Dunkel</button>
          </span>
        </div>
        <div className="mx-prof-row">
          <span>{tt("Schriftgröße")}</span>
          <span className="mx-seg mx-prof-segf">
            <button aria-label={tt("Schrift kleiner")} disabled={fs <= SCHRIFT_STUFEN[0]} onClick={() => setUi({ ...ui, fsProzent: stufeVerschieben(ui.fsProzent, -1) })}>A−</button>
            <button disabled title={tt("Schriftgröße")}>{fs + " %"}</button>
            <button aria-label={tt("Schrift größer")} disabled={fs >= SCHRIFT_STUFEN[SCHRIFT_STUFEN.length - 1]} onClick={() => setUi({ ...ui, fsProzent: stufeVerschieben(ui.fsProzent, 1) })}>A+</button>
          </span>
        </div>
        <div className="mx-prof-row">
          <span>{tt("Schriftart")}</span>
          <JosanWahl id="pfFont" className="mx-inp2 mx-prof-font" value={ui.schrift || "standard"} title={tt("Schriftart")} aria-label={tt("Schriftart")} onChange={(e) => setUi({ ...ui, schrift: e.target.value })}>
            {SCHRIFTEN.map((s2) => <option key={s2.id} value={s2.id}>{tt(s2.label)}</option>)}
          </JosanWahl>
        </div>
        <div className="mx-prof-row">
          <small className="mx-hint2">{tt("Diese drei Einstellungen bleiben auf diesem Gerät.")}</small>
          <button className="mx-btn line sm2" onClick={wieImHaus}>{maWort("Wie im Haus", "Zurücksetzen")}</button>
        </div>
      </div>
    </section>);
  const sNotf = (
    <section className="mx-card mx-pfs" id="pf-notf" data-anker="mitarbeiter-sprache-notfall" key="notf">
      <Kopf n="geburtstag" t={"GEBURTSTAG & NOTFALLKONTAKT"} />
      <div className="mx-pfs-b">
        <div className="mx-prof-fr">
          <label className="mx-fld">
            {tt("Geburtstag")}
            <DatumFeld id="pfGeb" className="mx-prof-dat" value={gebV == null ? (me.geburtstag || "") : gebV} onChange={(e) => setGebV(e.target.value)} {...nurLesenFeld} />
          </label>
          {!nurLesen && <button className="mx-btn line sm2" onClick={saveGeb}>{tt("Speichern")}</button>}
        </div>
        <label className="mx-fld">
          {tt("Notfallkontakt — Name")}
          <input id="nfN" ref={refNfN} defaultValue={me.notfallName || ""} placeholder={tt("z. B. Ehepartner, Eltern …")} {...nurLesenFeld} />
        </label>
        <label className="mx-fld">
          {tt("Notfallkontakt — Telefon")}
          <input id="nfT" ref={refNfT} defaultValue={formatTel(me.notfallTel)} placeholder={tt("+49 …")} inputMode="tel" aria-invalid={bad.nfT ? "true" : undefined} onInput={() => klar("nfT")} {...nurLesenFeld} />
        </label>
        {!nurLesen && <button className="mx-btn line full" onClick={saveNotfall}>{tt("Speichern")}</button>}
        <p className="mx-hint2">{tt(NOTFALL_SICHT_TEXT)}</p>   {/* VW-04 · K09.19 : le texte vient de la RÈGLE du serveur (notfallkontakt.js), il n'est plus recopié — l'ancien nommait l'Einsatzleitung, qui n'a jamais eu le droit, et taisait Verwaltung et Teamleiter */}
      </div>
    </section>);
  const sVerf = (
    <section className="mx-card mx-pfs" id="pf-verf" key="verf">
      <Kopf n="kalender" t="MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN" sub="Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung." />
      {verfNichtGeladen(verf, me.id) ? <div className="mx-pfs-b"><NichtGeladen was="verfuegbarkeit" quelle="state:verf" /></div> : <div className="mx-pfs-b">
        <div className="mx-vgrid" data-anker="ma-verfuegbarkeit">
          {tage.map((d) => {
            const iso = isoDay(d), st = meineVerf[iso] || "frei", [sy, txt, c] = VST[st] || VST.frei, wd = WT[(d.getDay() + 6) % 7], k = d.getDate() + "." + (d.getMonth() + 1) + ".";
            const zelle = (<>
              <small>{wd}</small>
              <b>{k}</b>
              <i>{sy}</i>
            </>);
            return nurLesen
              ? <div key={iso} className={"mx-vd " + c} role="img" aria-label={`${wd} ${k}: ${txt}`}>{zelle}</div>
              : <button key={iso} className={"mx-vd " + c} aria-label={`${wd} ${k}: ${txt}`} onClick={() => cycVerf(iso)}>{zelle}</button>;
          })}
        </div>
        <div className="mx-vleg">
          <span className="mx-b"><i>✚</i>{vPlus} {vPlus === 1 ? tt("Tag möchte arbeiten") : tt("Tage möchte arbeiten")}</span>
          <span className="mx-r"><i>✕</i>{vNein} {vNein === 1 ? tt("Tag nicht verfügbar") : tt("Tage nicht verfügbar")}</span>
        </div>
        <p className="mx-hint2">{tt("✓ frei · ✚ möchte gern zusätzlich arbeiten · ✕ nicht verfügbar. Kein Ersatz für einen Urlaubsantrag!")}</p>
      </div>}
    </section>);
  const sPush = viewAs ? null : (
    <section className="mx-card mx-pfs" id="pf-push" data-anker="ma-profil.benachrichtigungen" key="push">
      <Kopf n="glocke" t={tt("BENACHRICHTIGUNGEN")} sub={tt("Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.")} />
      <div className="mx-pfs-b">
        <button className="mx-tgl" role="switch" aria-checked={push === "aktiv" ? "true" : "false"} disabled={pushBusy || push === null} title={pushBusy || push === null ? tt("wird geladen …") : undefined} onClick={pushUmschalten}>
          <span className="mx-grow"><b>{push === "aktiv" ? tt("Push ist aktiv") : maWorteAn() ? "Mitteilungen einschalten" : "Push aufs Handy"}</b></span>
          <span className="mx-switch" aria-hidden="true" aria-checked={push === "aktiv" ? "true" : "false"} />
        </button>
        {ns && ns.moeglich && <button className="mx-tgl" role="switch" aria-checked={ns.an ? "true" : "false"} onClick={nsUmschalten}>
          <span className="mx-grow">
            <b>🌙 {tt("Nicht stören außerhalb meiner Schichten")}</b>
            <br />
            <small>Kommt trotzdem sofort: Notfall, Änderungen an deiner Schicht von heute oder morgen, „Dringend“.</small>
          </span>
          <span className="mx-switch" aria-hidden="true" aria-checked={ns.an ? "true" : "false"} />
        </button>}
      </div>
    </section>);
  const sPw = viewAs ? null : (
    <section className="mx-card mx-pfs" id="pf-pw" key="pw">
      <Kopf n="schloss" t={"PASSWORT ÄNDERN"} />
      <div className="mx-pfs-b">
        <label className="mx-fld">
          {tt("Neues Passwort")}
          <input id="pw1" type={showP ? "text" : "password"} autoComplete="new-password" value={p1} aria-invalid={bad.pw1 ? "true" : undefined} onChange={(e) => { setP1(e.target.value); klar("pw1"); }} />
        </label>
        <label className="mx-fld">
          {tt("Wiederholen")}
          <input id="pw2" type={showP ? "text" : "password"} autoComplete="new-password" value={p2} aria-invalid={bad.pw2 ? "true" : undefined} onChange={(e) => { setP2(e.target.value); klar("pw2"); }} />
        </label>
        <div className="mx-prof-row">
          <button className="mx-lnk" onClick={() => setShowP((s) => !s)}>{showP ? tt("verbergen") : tt("Passwort anzeigen")}</button>
          <small className="mx-hint2">{tt(pwHinweisText(pwHinweisAn()))}</small>
        </div>
        <button className="mx-btn pri full" disabled={busyPw} onClick={savePassword}>{busyPw ? "…" : tt("Passwort speichern")}</button>
      </div>
    </section>);
  const tuev = meins ? maTuevChip(meins) : null;
  //  T44.9 P64 + FZ-08 — LES DEUX RÉDUCTIONS SONT POSÉES ICI, À CÔTÉ DES CARTES
  //  QUI LES CONSOMMENT, ET LOIN DES REQUÊTES. Ce n'est pas une question de goût :
  //  `scripts/echtzeit-karte.mjs` lit les sources d'une requête dans une FENÊTRE DE
  //  TEXTE qui suit son `queryFn`. Posées juste sous `fgMeldQ`, elles changeaient ce
  //  que le relevé voyait, et la racine « fahrgemeinschaft » perdait quatre lecteurs
  //  (app:stammdaten, state:qualis, state:verwaltung, foto:) : l'écran du MA pouvait
  //  alors rester périmé après une écriture des Stammdaten. Mesuré, pas supposé.
  const meineMeld = meldAnMa ? meineMeldungen(fp, { maId: (me && me.id) || null, maName: (me && me.name) || "" }) : { pannen: [], anfragen: [] };
  const meineFg = meldAnMa ? meineFgMeldungen(fgMeldQ.data || [], { maName: nm }) : [];
  const sFz = (
    <section className="mx-card mx-pfs" id="pf-fz" data-anker="fuhrpark-qr-selfservice-ma" key="fz">
      <Kopf n="auto" t={tt("MEIN FAHRZEUG")} />
      <div className="mx-pfs-b">
        {fp.fehler ? <div className="mx-none">{tt("Der Fuhrpark konnte nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div>
          : fp.laedt ? <div className="mx-none">{tt("wird geladen …")}</div>
          : meins ? <>
            <div className="mx-kv">
              <span>Bei mir</span>
              <b>{[meins.name, meins.modell].filter(Boolean).join(" · ") || meins.kennzeichen}</b>
              <span>Kennzeichen</span>
              <b className="mx-plak">{meins.kennzeichen || "—"}</b>   {/* P104 (ORDRES-LOT-17 l.115) : une plaque ne se coupe pas au trait d'union */}
              {tuev && <><span>{tt(tuev.text)}</span><b>{dateLabel(tuev.datum)}</b></>}
            </div>
            {maAdacText(meins, dateLabel) && <p className="mx-hint2" data-anker="ma-fz-adac">{maAdacText(meins, dateLabel)}</p>}
            <div className="mx-fg-a">
              {!nurLesen && <button className="mx-btn line" onClick={() => setSheetFz(meins)}><PfIc d={PROTOKOLL} />{tt("Rückgabe / Protokoll")}</button>}
              {!nurLesen && <button className="mx-btn line" data-anker="fuhrpark-panne-melden-ma" onClick={() => panneMelden(meins)}><PfIc d={WARN} />{tt("Panne melden")}</button>} {!nurLesen && <label className="mx-btn line" data-anker="fuhrpark-panne-foto-ma">📷 {panneFotoPrep ? tt("Foto wird vorbereitet …") : panneFoto ? tt("Foto gewählt") : tt("Foto zur Panne")} <input type="file" accept="image/*" hidden disabled={panneFotoPrep} onChange={async (e) => { const f = (e.target.files || [])[0]; e.target.value = ""; if (!f) return; setPanneFotoPrep(true); try { const [v] = await fotosVorbereiten([f]); setPanneFoto(v); } catch (x) { toast(tt(x.message), "err"); } finally { setPanneFotoPrep(false); } }} /></label>}
            </div>
          </> : <>
            <div className="mx-none">{tt("Dir ist gerade kein Fahrzeug zugeordnet.")}</div>
            {meineFahrzeugProtokolle(fp, { id: me.id, name: me.name }).length ? <p className="mx-hint2">{tt("Für dich liegt ein Übergabeprotokoll im Fahrzeugpostfach — im System ist dir aber noch kein Fahrzeug zugeordnet. Melde dich beim Fuhrpark.")}</p> : null}
          </>}{!nurLesen && <PanneSofort bereit={!fp.laedt && !fp.fehler} fahrzeug={meins} los={panneMelden} />}{!fp.laedt && !fp.fehler && <MeineProtokolle fp={fp} me={me} toast={toast} />}{!fp.laedt && !fp.fehler && <SchadenMelden fp={fp} fahrgemeinschaften={fgQ.data || []} fahrten={handQ.data || []} me={{ id: me.id, name: me.name }} toast={toast} nurLesen={nurLesen} />}{/* T02 (12.11) : tout véhicule utilisé, rien sans l'interrupteur */}
        {anfrage ? <div className="mx-prof-add">
          <label className="mx-fld">
            {tt("Welches Fahrzeug? (optional)")}
            <JosanWahl id="faW" className="mx-inp2" value={anfrage.fahrzeugId} disabled={anfrage.busy} onChange={(e) => { const v = e.target.value; setAnfrage((x) => x && { ...x, fahrzeugId: v }); }}>
              <option value="">— egal —</option>
              {(fp.fahrzeuge || []).filter((f) => f && (!auditFix1208An() || f.status !== "stillgelegt")).slice().sort((a, b) => String(a.kennzeichen || "").localeCompare(String(b.kennzeichen || "")))
                .map((f) => <option key={f.id} value={f.id}>{[f.kennzeichen, f.name, f.modell].filter(Boolean).join(" · ") || f.id}</option>)}
            </JosanWahl>
          </label>
          <label className="mx-fld">
            Grund (Pflicht)
            <input id="faG" placeholder="z. B. Nachtschicht BS-040" value={anfrage.grund} disabled={anfrage.busy} onChange={(e) => { const v = e.target.value; setAnfrage((x) => x && { ...x, grund: v }); }} />
          </label>
          <div className="mx-fg-a">
            <button className="mx-btn line" disabled={anfrage.busy} onClick={() => setAnfrage((x) => (x && x.busy ? x : null))}>{tt("Abbrechen")}</button>
            <button className="mx-btn pri" disabled={anfrage.busy || !anfrage.grund.trim()} title={anfrage.grund.trim() ? undefined : tt("Bitte das Pflichtfeld ausfüllen")} onClick={anfrageSenden}>{anfrage.busy ? tt("Wird gesendet …") : tt("Anfrage senden")}</button>
          </div>
        </div> : (!nurLesen && <button className="mx-btn line full" data-anker="fuhrpark-anfrage-ma" onClick={fahrzeugAnfragen}>{tt("Fahrzeug anfragen")}</button>)}
        <p className="mx-hint2">{tt("Übernahme und Rückgabe finden im Betrieb statt — Protokoll in der App, Unterschrift auf dem Telefon. Ist der Fuhrpark-Manager nicht da: QR-Code am Fahrzeug scannen.")}</p>
        {/*  T44.9 P64 + FZ-08 (a) — MES signalements Fahrzeug : pannes et demandes,
             même source que la fiche. LECTURE SEULE, aucun bouton d'écriture.
             AUS : rien du tout.  */}
        {!fp.laedt && !fp.fehler && meldAnMa && (meineMeld.pannen.length || meineMeld.anfragen.length)
          ? <div className="mx-prof-meld" data-anker="fuhrpark-meine-meldungen-ma">
              <div className="lbl">{tt("Meine Meldungen")}</div>
              {meineMeld.pannen.map((x) => <div key={"p" + x.id} className="hint" data-id={x.id}>{"⚠ "}{tt(auditFix1208An() ? (x.art || "Panne") : "Panne")}{auditFix1208An() && x.datum ? " · " + meldungTag(x.datum) : ""}{x.kennzeichen ? " · " + x.kennzeichen : ""}{x.beschreibung ? " · " + x.beschreibung : ""}{" — "}<b>{tt(x.status)}</b></div>)}
              {meineMeld.anfragen.map((x) => <div key={"a" + x.id} className="hint" data-id={x.id}>{"🙋 "}{tt("Fahrzeug-Anfrage")}{x.kennzeichen ? " · " + x.kennzeichen : ""}{x.grund ? " · " + x.grund : ""}{" — "}<b>{tt(auditFix1208An() && x.entscheidung ? x.entscheidung : x.status)}</b>{x.antwort ? <>{" · "}{x.antwort}</> : null}</div>)}
            </div>
          : null}{!fp.laedt && !fp.fehler && auditFix1208An() && <MeineAbzuege maId={me.id} />}{/* AUDIT 08.12 (G15, clé) : SA retenue Fuhrpark, statut et montant, lecture seule */}
      </div>
    </section>);
  const sUnterk = (
    <section className="mx-card mx-pfs" id="pf-unterk" key="unterk">
      <Kopf n="haus" t={tt("MEINE UNTERKUNFT")} />
      <div className="mx-pfs-b" data-anker="mitarbeiter-unterkunft" data-wert={uh ? undefined : "keine"}>
        {ukQ.isLoading ? <div className="mx-none">{tt("wird geladen …")}</div>
          : uh ? (() => { const u = uh.unterkunft, b = uh.belegung || {}; return <div className="mx-kv" data-id={u.id}>
            <span>Unterkunft</span>
            <b>{u.name}</b>
            <span>{tt("Zeitraum")}</span>
            <b>{(b.von ? tag(b.von) : "?") + " → " + (b.bis ? tag(b.bis) : tt("offen"))}</b>
            {u.adresse && <><span>{tt("Adresse")}</span><b>{u.adresse}</b></>}
            {u.kontakt && <><span>{tt("Kontakt")}</span><b>{u.kontakt}</b></>}
            {u.baustelle && <><span>{tt("Baustelle")}</span><b>{u.baustelle}</b></>}
          </div>; })()
          : ukLeseFehler() ? <div className="mx-none" data-wert="unlesbar">{tt("Die Unterkunft konnte nicht geladen werden — ob dir eine zugeordnet ist, ist also offen.")}</div> : <div className="mx-none">{tt("Aktuell ist dir keine Unterkunft zugeordnet.")}</div>}
        <MaUnterkunftKommendListe unterkuenfte={ukQ.data || []} maId={me.id || ""} name={nm} />
        {meldenZeigen(uh) && <label className="mx-fld">
          {tt("Problem in der Unterkunft melden")}
          <textarea id="untTx" rows="2" placeholder="z. B. Heizung im Zimmer geht nicht" value={ukText} aria-invalid={bad.untTx ? "true" : undefined} onChange={(e) => { setUkText(e.target.value); klar("untTx"); }} {...nurLesenFeld} />
        </label>}
        {!nurLesen && meldenZeigen(uh) && <button className="mx-btn line full" data-anker="ma-unterkunft-problem" disabled={ukSendet} title={ukSendet ? tt("Wird gesendet …") : undefined} onClick={problemMelden}>{ukSendet ? "⏳ " + tt("Wird gesendet …") : tt("Melden")}</button>}
      </div>
    </section>);
  const sFg = (
    <section className="mx-card mx-pfs" id="pf-fg" data-anker="mitarbeiter-fahrgemeinschaft" key="fg">
      <Kopf n="gruppe" t={tt("MEINE FAHRGEMEINSCHAFT")} sub={tt(fgMeine.length || nurLesen ? "Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt." : "Mit wem du fährst, wann und wo ihr euch trefft. Du kannst nicht mitfahren? Schreib der Disposition im Team.")} />
      <div className="mx-pfs-b">
        {fgQ.isLoading ? <div className="mx-none">{tt("wird geladen …")}</div> : fgMeine.length ? fgMeine.map((f) => {
          const binFahrer = ich(f.fahrer), lebt = f.status === "Bestätigt" || f.status === "Problem";
          const eigeneAbsage = eigen(f.absagen), eigenZurueck = eigen(f.empfangZurueckgezogen), planNeu = fgPlanGeaendert(f, { eintraege: planEintraegeAm(data && data.weeks, f.datum), nur: { maId: me.id, name: nm } }).length > 0;   // P009-01 : une liste vide n'est pas un changement
          const empfangen = !!(f.empfangen || {})[me.id || clean(nm)], wagen = lebt && fp && fp.geladen && !fp.lesefehler ? wagenDerFahrt({ bestand: fp, fg: f, fahrer: f.fahrer ? { id: f.fahrer.maId, name: f.fahrer.name } : null, datum: f.datum }) : null, zuFz = wagen && wagen.grund ? wagen : null;   // A4 23.12 : TÜV, atelier — la règle du bureau
          const [mc, ml] = f.status === "Problem" ? ["r", tt("Problem")] : planNeu ? ["o", tt("Plan geändert, Fahrt wird geprüft")]
            : eigeneAbsage ? ["r", tt("Du hast abgesagt")] : eigenZurueck ? ["r", tt("Du hast deine Zusage zurückgezogen")]
            : zuFz ? ["r", tt("Fahrzeug gesperrt")] : binFahrer ? ["g", (empfangen ? "✓ " : "") + tt("du fährst")] : empfangen ? ["g", "✓ " + tt("Bestätigt — gute Fahrt!")] : ["o", tt("du fährst mit")];
          const tp = f.treffpunkt ? treffpunktTeile(f.treffpunkt) : null;
          // n°481 / EXT-02, comme l'ancien panneau : qui a sauté (le motif des AUTRES jamais), le sien à part.
          const abgesprungen = [
            ...Object.entries(f.absagen || {}).filter(([, x]) => x !== eigeneAbsage).map(([k, x]) => ({ ...x, eigen: ich({ maId: k, name: x && x.name }) })),
            ...Object.entries(f.empfangZurueckgezogen || {}).filter(([, x]) => x !== eigenZurueck).map(([k, x]) => ({ ...x, eigen: ich({ maId: k, name: x && x.name }) })),
          ].filter((x) => x && (x.name || x.grund));
          return <div className="mx-prof-fg" key={f.id}>
            <div className="mx-prof-fgh">
              <b>{tag(f.datum) + " · " + (f.baustelle || "—")}</b>
              <span className={"mx-mst " + mc}>{ml}</span>
            </div>
            <small>{[binFahrer ? tt("Mitfahrer") + ": " + ((f.mitfahrer || []).map((m) => m.name).join(", ") || "—") : tt("Fahrer") + ": " + ((f.fahrer || {}).name || "—"),
              (f.abfahrtZeit || f.uhrzeit) ? tt("Abfahrt") + " " + (f.abfahrtZeit || f.uhrzeit) : null, tp ? tt("Treffpunkt") + " " + tp.text : null, f.kennzeichen || null].filter(Boolean).join(" · ")}</small>
            {zuFz && <small data-anker="ma-profil-fg-gesperrt">{`⚠ ${zuFz.kennzeichen ? `${zuFz.kennzeichen}: ` : ""}${tt(zuFz.kurz)}. ${tt("So kann die Fahrt nicht stattfinden.")}`}</small>}
            {eigeneAbsage && <small data-anker="ma-fg-absage-weiter">{"↩ " + tt("Du hast abgesagt") + (eigeneAbsage.grund ? ` (${eigeneAbsage.grund})` : "") + " — "}<FgWartet id={f.id}>{tt((absageWeiterAn() && eigeneAbsageWeiterText(fgQ.data, f, { maId: me.id, name: nm })) || "Die Einsatzleitung organisiert neu.")}</FgWartet></small>}
            {!eigeneAbsage && eigenZurueck && <small>{"↩ " + tt("Du hast deine Zusage zurückgezogen") + (eigenZurueck.grund ? ` (${eigenZurueck.grund})` : "") + " — "}<FgWartet id={f.id}>{tt("Die Einsatzleitung organisiert neu.")}</FgWartet></small>}
            {!!abgesprungen.length && <small data-anker="ma-fg-abgesprungen">{"↩ " + tt("Abgesagt") + ": " + abgesprungen.map((x) => `${x.name || "—"}${x.grund && x.eigen ? ` (${x.grund})` : ""}`).join(" · ") + " — " + tt(absageWeiterAn() ? kollegenAbsageWeiterText(f, "Die Einsatzleitung organisiert neu; deine Zusage gilt weiter.") : "Die Einsatzleitung organisiert neu; deine Zusage gilt weiter.")}</small>}
            {!binFahrer && <div className="mx-fg-a">
              {!nurLesen && !empfangen && lebt && !eigeneAbsage && <button className="mx-btn pri sm2" onClick={() => fgKomme(f)}>✓ {tt(maWort("Ich komme", "Fahrt bestätigen"))}</button>}
              {!nurLesen && empfangen && lebt && typeof fahrgemeinschaftenRepository.empfangZurueckziehen === "function" && <button className="mx-btn line sm2" onClick={() => fgZurueck(f)}>↩ {tt("Doch nicht mitfahren")}</button>}
              {!nurLesen && !empfangen && !eigeneAbsage && <button className="mx-btn line sm2" onClick={() => fgAbsagen(f)}>✗ {tt("Kann nicht mitfahren")}</button>}
              {!nurLesen && <button className="mx-lnk" onClick={() => fgMelden(f)}>{tt("Problem melden")}</button>}
            </div>}
            {binFahrer && !nurLesen && <div className="mx-fg-a">{!empfangen && lebt && !eigeneAbsage && <button className="mx-btn pri sm2" data-anker="ma-profil-fg-fahrer-komme" onClick={() => fgKomme(f)}>✓ {tt(maWort("Ich komme", "Fahrt bestätigen"))}</button>}<button className="mx-lnk" onClick={() => fgMelden(f)}>{tt("Problem melden")}</button></div>}
          </div>;
        }) : fgLeseFehler() ? <div className="mx-none" data-wert="unlesbar">{tt("Die Fahrgemeinschaften konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div> : (handAn ? null : <div className="mx-none">{tt("Aktuell bist du in keiner bestätigten Fahrgemeinschaft.")}</div>)}
        {/*  FZ-09 — les Fahrten du Handweg : où, quand, avec qui on part. Lecture
             seule, pas de nom d'autrui, pas d'adresse (meineHandFahrten).  */}
        {fgHand.map((f) => <div className="mx-prof-fg" key={"h" + f.id} data-testid="ma-fg-handfahrt">
          <div className="mx-prof-fgh">
            <b>{"🚗 " + f.baustelle + " · " + (f.datum ? tag(f.datum) : "")}</b>
            <span className="mx-mst b">{f.binFahrer ? tt("du fährst") : tt("du fährst mit")}</span>
          </div>
          <small>{[f.abfahrtZeit ? tt("Abfahrt") + " " + f.abfahrtZeit : null, f.treffpunkt ? tt("Treffpunkt") + " " + f.treffpunkt : null].filter(Boolean).join(" · ")}</small>
        </div>)}
        {/*  La phrase « keiner » attend LES DEUX sources : sans ça, elle dirait
             « tu n'es dans aucune Fahrgemeinschaft » à quelqu'un que la Dispo
             vient d'inscrire à la main. C'est le défaut même de 07-B-01.  */}
        {handAn && !fgQ.isLoading && !handQ.isLoading && !fgMeine.length && !fgHand.length && !fgLeseFehler() && <div className="mx-none">{tt("Aktuell bist du in keiner bestätigten Fahrgemeinschaft.")}</div>}
        {/*  T44.9 P64 + FZ-08 (b) — MES signalements de covoiturage. LECTURE SEULE.
             La lecture compare le NOM : c'est sous ce même nom que `fgMelden`
             signale (`fgProblemRepository.melden(…, nm)`), sinon le MA ne verrait
             jamais ce qu'il vient d'envoyer. AUS : rien n'est lu, rien ne s'affiche.  */}
        {meldAnMa && meineFg.length
          ? <div className="mx-prof-meld" data-anker="fg-meine-meldungen-ma">
              <div className="lbl">{tt("Meine Meldungen")}</div>
              {meineFg.map((x) => <div key={x.id} className="hint" data-id={x.id}>{"⚠ "}{tt(x.art)}{x.text ? " · " + x.text : ""}{" — "}<b>{tt(x.status)}</b></div>)}
            </div>
          : null}
      </div>
    </section>);
  const fuss = (
    <div className="mx-prof-foot" key="fuss">
      {!viewAs && typeof onTutorial === "function" && <button className="mx-lnk" data-anker="ma-profil-tutorial" onClick={onTutorial}>{tt("Ersteinrichtung ansehen (erste Anmeldung)")}</button>}
      {!viewAs && typeof onProfilwahl === "function" && <button className="mx-lnk" data-anker="ma-profilwahl" onClick={onProfilwahl}>🔀 {tt("Profil wechseln")}</button>}
      {typeof onAbmelden === "function" && <button className="mx-btn line full" onClick={onAbmelden}>{viewAs ? tt("Zurück zur Disposition") : tt("Abmelden")}</button>}
    </div>);

  // Naht der Bänke (test seam) : die Gesten samt ihren nurLesen-Wachen, damit eine Bank sie DIREKT aufrufen kann, ohne den (unter nurLesen
  // abwesenden) Knopf. Callback-Ref der Wurzel : läuft beim Commit, nie im Render. Die App übergibt nichts → kein Effekt.
  const aktRef = aktionen ? (el) => { if (el) aktionen({ updMe, speichern, cycVerf, addQuali, upFoto, fotoWeg, savePassword, panneMelden, fahrzeugAnfragen, problemMelden, fgMelden, fgKomme, fgZurueck, fgAbsagen }); } : undefined;
  // FIX-TANK 08.11 (n°26) : « Meine Unterschriften » (montée par App.jsx, passée ici) est une carte du Profil, AVANT le pied (Abmelden) ;
  // au bureau, en bas de la colonne de gauche (spalten.js). Elle venait après « Abmelden », seule et en pleine largeur.
  const sUnters = unterschriften ? <div className="mx-prof-unters" id="pf-unters" key="unters">{unterschriften}</div> : null;
  const A = [sFoto, sFolgen, sLohn, sDaten, sNachw, sSchul, sAnz, sNotf, sVerf, sPush, sPw], B = [sFz, sUnterk, sFg, sUnters];
  const alle = { "pf-foto": sFoto, "pf-folgen": sFolgen, "pf-lohn": sLohn, "pf-daten": sDaten, "pf-nachw": sNachw, "pf-schul": sSchul, "pf-anz": sAnz, "pf-notf": sNotf, "pf-verf": sVerf, "pf-push": sPush, "pf-pw": sPw, "pf-fz": sFz, "pf-unterk": sUnterk, "pf-fg": sFg, "pf-unters": sUnters, fuss };
  return (
    <>
      <style>{PROFIL_STIL}</style>
      {buero
        ? <div className="mx-page mx-prof-page" ref={aktRef}>{BUERO_SPALTEN.map((ids, i) => <div className="mx-col" key={i}>{ids.map((id) => alle[id])}</div>)}</div>
        : <div className="mx-page mx-prof-page" ref={aktRef}>{A}{B}{fuss}<div className="mx-prof-end" /></div>}
      {maVorschau && <DateiVorschau file={maVorschau} name={maVorschau.name} onClose={() => setMaVorschau(null)} />}
      {sheetFz && <FahrzeugProtokollSheet fahrzeug={sheetFz} fp={fp} wer={me.name || ""} selbst palette maVorgabe={{ id: me.id, name: me.name }} toast={toast} onClose={() => setSheetFz(null)} />}
    </>
  );
}
