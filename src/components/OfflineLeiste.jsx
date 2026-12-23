// ============================================================
//  OfflineLeiste — le bandeau qui dit la vérité sur le réseau.
//
//  P8. Une file d'attente invisible est presque aussi mauvaise qu'une perte :
//  l'utilisateur ferme l'app en croyant que tout est parti. Ce bandeau lui dit
//  trois choses, et rien d'autre :
//    · tu es hors ligne ;
//    · voici combien de saisies attendent ;
//    · elles partiront toutes seules — et tu peux forcer maintenant.
//
//  Il ne s'affiche QUE s'il y a quelque chose à dire. Un bandeau permanent
//  finit par ne plus être lu.
// ============================================================
import { klartextBreit } from "../lib/klartextBreit.js"; import { offHoeheFolgen } from "../lib/offLeisteHoehe.js"; import { useNetzStumm } from "../lib/netzStumm1223.js"; import NetzStummLeiste from "./NetzStummLeiste.jsx"; import { useEffect, useRef, useState } from "react"; import { abgelehntGrundAn, abgelehntUrsache } from "../lib/abgelehntGrund.js";
import { tt } from "../i18n.js";
import { rejeuRecul } from "../lib/rejeuRecul.js";   // LENTEUR 06.11 : le rejeu automatique recule quand le serveur ne répond plus
import { C } from "../styles.js";
import { ausstehendeSchreibungen, ausstandSenden, ausstandBeimStart, ausstandBestaetigen, ausstandVerwerfen, ausstehendeFremdeKonten, aufSchreiben, modus, teilAbgelehnteSchreibungen, teilErneutSenden, beiseiteGelegteSchreibungen, beiseiteGesehen, ausstandServerBehalten } from "../lib/storage.js";
import { MA_ANSICHT_SPERRWORT } from "../lib/roles.js"; import { OfflineSensibel } from "./OfflineSensibel.jsx"; import { istSensibelGeparkt } from "../lib/offlineSensibel.js"; import { dateiSichernUndBehalten, kollegenVersionBehalten, gestenMeldung, DATEI_FEHLER } from "../lib/ausstandDatei.js"; import { haltGrundSatz, haltZeile, haltGesten, schluesselText, anzeigeText, kopierText } from "../lib/kollisionsText.js"; // 14.10.2026 : le bandeau dit POURQUOI une saisie attend (collision, refus) ; la session morte ne retient plus   // H2-bis tour 8 · MA-1 : ausstandDatei statique (un seul mode) — hors ligne, le module doit être là
import { quellenText } from "../lib/quellenText.js";   // N2 13.12 : les sources sans nom allemand se comptent, plus de clé brute au bandeau
// 05.09.2026 · S33 bord (2) — la MÊME leçon que le n°166, un cran plus haut :
// ce que la session précédente a laissé à moitié ne se rattrape que si
// quelqu'un le rouvre. La file d'écritures a ce bandeau depuis le n°166 ; la
// cascade de suppression, elle, n'avait personne. Voir `lib/kaskade-journal.js`.
import { offeneKaskadenHinweise, kaskadeWiederaufnahmeVorschau, baustelleKaskadeWiederaufnehmen, KASKADE_UNTERBROCHEN } from "../lib/baustelleCascade.js";   // HOTFIX 06.11.2026 (incident staging) : la barre LIT les cascades ouvertes ; la reprise n'est plus que le bouton de l'avis, après l'aperçu
// J-LOHN-BLOCK (23.10) — la boîte au motif obligatoire et le nom de qui jette :
// les mêmes que le pied du tiroir (App.jsx, `WarteschlangeFuss`, S97).
import { frage } from "../lib/frage.js"; import { schalterAn } from "../data/backendFlag.js"; import KaskadeListe from "./KaskadeListe.jsx"; import { KASKADE_LEISTE_KOMPAKT_SCHALTER, kaskadeTelefon } from "./kaskadeLeiste.js";   /* 17.11 · ui:kaskade_leiste_kompakt (AUS) : la bannière repliée au téléphone */
import { verlaufAkteur, aufAkteur } from "../lib/verlauf.js"; import { hotfixAnzeigeAn } from "../lib/hotfixAnzeige1214.js"; import { offPremiumStilEinsetzen } from "../styles/offPremium1214.js";   // HOTFIX 14.12 ①②
import { quelleFehltListe, aufQuelleFehlt } from "../lib/kvEigen.js"; import { ohneProfil } from "../lib/leseFehlerProfil.js"; import "../lib/leseFehlerGnade.js"; import { quelleFehltGeteilt, useRechteStand, akteurRollen } from "../lib/kvLeseRecht.js"; import { planAusGeraet, aufPlanAusGeraet, planRejeuOffen, aufPlanRejeuOffen, planRejeuErneut, planRejeuVerstanden } from "../data/repositories/planung.js";   // K4-NOTATION-BAU (ROT 6531963988)  +  K1-OFFLINE G35/G36 : la semaine montrée depuis l'appareil, la semaine rejouée que les tables n'ont pas prise

// 05.09 (a9-r06, ma-ansicht-serrure) : en VUE EMPRUNTÉE (la Disposition regarde
// l'écran d'un Mitarbeiter, `viewAsMa`), aucune commande d'écriture n'est armée —
// les deux boutons du garage (« Prüfen & senden », « Jetzt senden ») non plus :
// ils enverraient la file de CE compte depuis des yeux étrangers. Désarmer
// n'est pas cacher : le bandeau dit toujours ce qui attend (lib/roles.js,
// `maAnsichtSchreibrecht`, même mot que l'écran emprunté).
// 09.11.2026 · KOMM-12 (prod, téléphone) : 60 clefs chat:* tombées affichaient
// « Chat, Chat, Chat … » ×60. Les libellés égaux se regroupent : « Chat (60) ».
// N2 écrans (13.12.2026) : `quellenText` vit dans lib/quellenText.js (un fichier de composant n'exporte que des
// composants). Les clés sans nom allemand (« state:notifstatus », « geo:… ») ne s'affichent plus brutes : elles se
// comptent (« weitere Daten (n) ») ; quatre noms au plus. Mesuré au banc navigateur n2 : en panne de lecture, le
// bandeau couvrait tout l'écran à 390 px de jetons techniques.

const HALT_ONLINE_SCHALTER = "offline_leiste:halt_online";   // PR-off-c-01 : Standard AUS
const haltOnlineAn = () => { try { return schalterAn(HALT_ONLINE_SCHALTER); } catch { return false; } };
export default function OfflineLeiste({ nurLesen = false } = {}) {
  const [online, setOnline] = useState(
    typeof navigator === "undefined" || navigator.onLine !== false);
  const [offen, setOffen] = useState(0);
  // T-10 : la file est-elle restée en mémoire (quota plein) ? Relu à chaque nouveau compte, jamais au rendu.
  const [nurSpeicher, setNurSpeicher] = useState(false);
  useEffect(() => { try { setNurSpeicher(offen > 0 && ausstehendeSchreibungen().some((x) => x && x.nurImSpeicher)); } catch { setNurSpeicher(false); } }, [offen]);
  // n°404-suite : ce qu'une session morte a refusé attend un OK explicite —
  // le bandeau le compte à part et le dit (K-0169 : la saisie repartait seule).
  const [wartend, setWartend] = useState(0); const [gruende, setGruende] = useState([]);
  // J-LOHN-BLOCK — les entrées RETENUES elles-mêmes, pour leur offrir la sortie
  // (voir `verwerfen` plus bas), et ce que le dernier geste a donné.
  const [halt, setHalt] = useState([]); const [meldung, setMeldung] = useState("");
  // H2-bis tour 7 · B-1 : TOUS les hooks avant le premier retour anticipé (l'ancien `useRef` vivait après
  // `if (online) return null;` et faisait planter l'app au passage hors ligne). Banc : h2bis-tour7.
  const einzeln = useRef(null);   // la clé que « Prüfen & senden » de SA ligne décide (tour 5)
  // Le mot du geste ne survit pas au fait (même règle que S41) : il se retire
  // de lui-même, et le bandeau redevient muet s'il n'a plus rien à dire.
  useEffect(() => {
    if (!meldung) return undefined;
    const t = setTimeout(() => setMeldung(""), 8000);
    return () => clearTimeout(t);
  }, [meldung]);
  // ============================================================
  //  04.09.2026 — S86 · CE QUI EST GARÉ AU COMPTE D'UN AUTRE SE DIT.
  //
  //  MESURÉ (ronde 6) : `ausstehendeFremdeKonten` (storage.js:533) existe pour
  //  DIRE, sans jamais envoyer — et ce bandeau, le seul écran de la file, ne
  //  la lisait pas. Deux personnes partagent une tablette de chantier : la
  //  première saisit hors ligne, la seconde ouvre sa session, et les saisies
  //  de la première deviennent INVISIBLES. Elle a vu « nichts geht verloren »,
  //  puis plus rien. C'est le pire des deux mondes : la donnée est là et
  //  personne ne le sait.
  //
  //  ON NE LES ENVOIE PAS — jamais. Elles appartiennent à l'autre compte et
  //  ne repartiront qu'à SA prochaine session (storage.js le tranche : « pour
  //  le DIRE, sans jamais l'envoyer »). Le bandeau les compte, les nomme, et
  //  s'arrête là : aucun bouton, parce qu'il n'y a aucun geste juste ici.
  // ============================================================
  const [fremd, setFremd] = useState([]); const premium = hotfixAnzeigeAn(); if (premium) offPremiumStilEinsetzen(); const offKlasse = premium ? "off-leiste off-premium no-print" : "off-leiste no-print"; const leisteStil = (farbe) => (premium ? undefined : { background: farbe }); const [, setAkteurStand] = useState(0); useEffect(() => aufAkteur(() => setAkteurStand((n) => n + 1)), []);   // HOTFIX 14.12 ①② (hotfix:anzeige_1214 ; AUS = hier, bit pour bit) : la charte, et rien de garé sur « Profil wählen ». · ② : le profil choisi, la saisie garée revient au bandeau
  const [busy, setBusy] = useState(false);
  // HOTFIX 06.11.2026 (incident staging) : les cascades ouvertes que CETTE session pourrait reprendre (lecture seule).
  const [kaskaden, setKaskaden] = useState([]);
  // ============================================================
  //  05.09.2026 · S41 — LE GESTE PARTAIT, ET PERSONNE NE DISAIT QU'IL AVAIT
  //  ÉCHOUÉ.
  //
  //  MESURÉ à l'écran le 04.09, pendant une Ausgabe de matériel : le bandeau
  //  annonce « 1 wartet auf dein OK (die Sitzung war abgelaufen …) », la
  //  personne clique « Prüfen & senden » — et l'app la renvoie à « Profil
  //  wählen ». Après reconnexion, le Bestand n'avait pas bougé et RIEN,
  //  nulle part, n'avait dit que l'envoi n'était pas parti.
  //
  //  LA CAUSE — famille (ii), une valeur que personne ne lit.
  //  `ausstandSendenIntern` (storage.js l. 906) NE JETTE PAS sur une session
  //  morte : il appelle `sitzungTotMelden()`, s'arrête, et rend un résultat
  //  parfaitement normal `{gesendet: 0, offen: 1, zurueckgehalten: 1}`. Le
  //  `catch` de ce fichier n'était donc jamais atteint, et le chemin heureux
  //  se contentait de `setOffen(r.offen)` — un chiffre qui ne bouge pas est
  //  la façon la plus discrète de rater un envoi. La reconfirmation du
  //  n°404-suite est un GESTE : un geste qui échoue doit le dire.
  //
  //  LA PHRASE EST CELLE QUI EXISTE DÉJÀ, mot pour mot, dans les six langues
  //  et dans le module voisin qui a résolu le même silence (n°410-suite,
  //  `VerwaltungBereich` l. 465 : « Nicht gesendet — die Sitzung war
  //  abgelaufen. Die Eingabe wartet im Banner auf dein OK. »). Deux écrans,
  //  un seul mot pour un seul fait.
  //
  //  ÉTROIT EXPRÈS : le drapeau ne se lève qu'après un GESTE de la personne,
  //  jamais sur le rejeu automatique — un tunnel qui dure n'est pas un échec,
  //  il repart seul, et le bandeau le dit déjà autrement. Il retombe dès que
  //  la file bouge, pour ne pas survivre au fait qu'il raconte.
  //
  //  05.09 · CONFIRMATION KONF2 — LE DIAGNOSTIC CI-DESSUS ÉTAIT À MOITIÉ FAUX.
  //  Le `{gesendet:0, offen:1, zurueckgehalten:1}` décrit plus haut n'est PAS
  //  celui d'une session morte : c'est celui d'une saisie déjà garée que le
  //  rejeu SAUTE sans la tenter. Quand la session meurt PENDANT le rejeu, la
  //  boucle s'arrête sans rien compter — `zurueckgehalten` valait 0 et le mot
  //  ne s'affichait pas. Voir la condition corrigée plus bas
  //  (`sitzungTotBeimGeste`) et `storage.js`, `abbruchGrund`.
  // ============================================================
  const [nichtGesendet, setNichtGesendet] = useState(false);
  // r35 (27.10.2026) : une projection vide d'une clé qui a des données se DIT (kvEigen.js#quelleFehltMelden).
  const [quelleFehlt, setQuelleFehlt] = useState(() => quelleFehltListe());
  useEffect(() => aufQuelleFehlt(setQuelleFehlt), []); useRechteStand(); const [planGeraet, setPlanGeraet] = useState(() => planAusGeraet()); useEffect(() => aufPlanAusGeraet(setPlanGeraet), []); const [planRejeu, setPlanRejeu] = useState(() => planRejeuOffen()); useEffect(() => aufPlanRejeuOffen(setPlanRejeu), []);   // K4-QUELLE-NOTATION : neu bewerten, sobald Rechte/Akteur da sind  +  K1-OFFLINE
  // r35 (27.10.2026) : une saisie d'une clé « à part » refusée au rejeu reste dans la file et se DIT
  // (storage.js, fin du fichier : teil_verweigert) — même en ligne, avec « Erneut versuchen ».
  const [teilAb, setTeilAb] = useState(() => { try { return teilAbgelehnteSchreibungen(); } catch { return []; } });
  const [beiseite, setBeiseite] = useState(() => { try { return beiseiteGelegteSchreibungen(); } catch { return []; } }); const teilZaehlen = () => { try { setTeilAb(teilAbgelehnteSchreibungen()); setBeiseite(beiseiteGelegteSchreibungen()); } catch { /* file illisible */ } };   // K3-FIX-BEISEITE 29.10 : la mise de côté automatique (refus de droit) se DIT, une fois par entrée
  // Le motif est nommé UNE fois, pour les trois gestes (rejeu automatique,
  // « Prüfen & senden ») — voir le pavé S41 plus bas ; déclaré avant l'effet
  // qui s'en sert.
  const sitzungTotBeimGeste = (r) => r.abbruchGrund === "sitzung_tot";

  useEffect(() => {
    if (modus() !== "team") return undefined;
    const zaehlen = () => {
      setOffen(ausstehendeSchreibungen().length);   // des CLES, jamais des ecrans (n°429)
      const w = ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung); setWartend(w.length); setGruende([...new Set(w.map((x) => x.grund))]); setHalt(w); teilZaehlen();
      // Une lecture ratée ne doit pas faire disparaître le bandeau : on garde
      // ce qu'on a déjà su, plutôt que d'annoncer « rien » par ignorance.
      try { setFremd(ausstehendeFremdeKonten()); } catch { /* file illisible */ }
      // S41 : le mot de l'échec ne survit pas au fait. Dès que la file est
      // vide, ce qui n'était pas parti est parti — la phrase n'a plus d'objet.
      if (!ausstehendeSchreibungen().length) setNichtGesendet(false);
    };
    zaehlen();
    // n°166 — la file de la session PRÉCÉDENTE. `online` est un événement de
    // transition : une app qui démarre déjà en ligne n'en reçoit aucun, et ce
    // qui avait été saisi dans le tunnel restait là, sous une phrase qui
    // promettait un envoi automatique. C'est ici — l'app est montée, donc le
    // pont d'équipe est installé (n°98) — qu'on la rouvre.
    ausstandBeimStart().then((r) => { if (r && r.gesendet) zaehlen(); }).catch(() => {
      /* toujours coupé : l'événement `online` et le bouton restent là */ });
    // S33 bord (2), 24.09 (Abklingzeit), 27.10 (R3.2), 28.10 (R3.5.1) : d'ici
    // partait la reprise des cascades ouvertes — au démarrage, au retour du
    // réseau, à chaque relecture de l'acteur, puis au premier geste de la
    // session (lib/kaskadeNachholen.js).
    // HOTFIX 06.11.2026 (incident staging, nuit du 05 au 06.11) — PLUS RIEN NE
    // PART D'ICI. Sur une semaine qui portait encore les Kästen de la
    // Baustelle, cette reprise renumérotait ist/anwesen et vidait conf du
    // Kasten suivant (lib/baustelleCascade.js, « LA REPRISE NE PART PLUS
    // JAMAIS D'ELLE-MÊME »). La barre ne fait plus que LIRE les cascades
    // ouvertes (`offeneKaskadenHinweise` : aucune écriture, et rien pour une
    // session qui ne pourrait pas les reprendre) et montrer l'avis
    // « Löschung unterbrochen – prüfen » ; la reprise est le bouton de cet
    // avis, après l'aperçu (`kaskadePruefen`, plus bas). Une relecture de
    // l'acteur au même rôle ne relit pas le journal.
    let kaskadenFuer;
    const kaskadenLesen = (immer = false) => {
      const rolle = (verlaufAkteur() || {}).drole || null;
      if (!immer && rolle === kaskadenFuer) return;
      kaskadenFuer = rolle;
      offeneKaskadenHinweise().then((l) => setKaskaden(Array.isArray(l) ? l : [])).catch(() => { /* l'avis attend la prochaine lecture */ });
    };
    kaskadenLesen(true);
    const abAkteur = aufAkteur(() => { kaskadenLesen(); });
    const auf = () => { setOnline(true); zaehlen(); kaskadenLesen(true); };
    const ab = () => { setOnline(false); zaehlen(); };
    window.addEventListener("online", auf);
    window.addEventListener("offline", ab);
    // Chaque écriture peut faire varier la file : on recompte à la source.
    const abHorcher = aufSchreiben(() => zaehlen());
    const timer = setInterval(zaehlen, 5000);
    // Le bouton « Jetzt senden » faisait porter à la personne un travail que
    // l'app promet déjà d'effectuer automatiquement. Tant que la saisie attend
    // seulement le réseau (jamais une vraie collision/refus retenu), on retente
    // calmement en arrière-plan. Le verrou d'ausstandSenden empêche les doubles
    // envois avec l'événement `online` ou le démarrage.
    // S41, 10.09.2026 (VT10F, régression trouvée au banc) : le rejeu
    // automatique est un GESTE comme « Prüfen & senden » — il lit le motif
    // de SON arrêt. Sans cela, une session morte pendant ce rejeu-ci
    // redevenait un silence : la file restait pleine, aucun compte ne
    // bougeait, et la phrase du bandeau n'avait plus personne pour la poser.
    // Le mot ne se lève que sur une session morte, et ne se retire que
    // quand quelque chose est réellement parti (`gesendet > 0`) — un tunnel
    // qui dure ou un rejeu déjà en route (`schonUnterwegs`) ne touchent pas
    // à ce qu'un geste précédent a établi.
    const recul = rejeuRecul();   // LENTEUR 06.11 : 20 s, 40 s, puis 60 s au plus après un rejeu sans envoi (lib/rejeuRecul.js)
    const automatischSenden = async () => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) return;
      const liste = ausstehendeSchreibungen();
      if (!liste.some((x) => !x.wartetAufBestaetigung)) { recul.ergebnis({ offen: 0 }); return; }   // file vidée (geste, online) : le recul repart de zéro
      if (!recul.darf()) return;
      try {
        const r = await ausstandSenden();
        recul.ergebnis(r);
        zaehlen();
        if (sitzungTotBeimGeste(r) || (r && r.gesendet > 0)) setNichtGesendet(sitzungTotBeimGeste(r));
      } catch (e) { recul.ergebnis(e); /* toujours coupé — le bandeau reste */ }
    };
    const autoTimer = setInterval(automatischSenden, 10000);
    return () => {
      window.removeEventListener("online", auf);
      window.removeEventListener("offline", ab);
      try { abHorcher && abHorcher(); } catch { /* déjà libéré */ }
      try { abAkteur && abAkteur(); } catch { /* déjà libéré */ }
      clearInterval(timer);
      clearInterval(autoTimer);
    };
  }, []);
  const stumm = useNetzStumm();
  useEffect(() => { offHoeheFolgen(); }); useEffect(() => () => { setTimeout(offHoeheFolgen, 0); }, []);   // MA-TELEFON 23.12 : la hauteur du bandeau, pour que l'en-tête et « Zurück » restent visibles dessous

  if (modus() !== "team") return null;
  const rollen = akteurRollen(verlaufAkteur()), nurMa = rollen.length > 0 && rollen.every((r) => r === "mitarbeiter");   // MA-3 23.12 : einfache Worte für den Mitarbeiter, seine Rechte sind kein Hinweis
  const fehltGeteilt = ohneProfil() ? { lesefehler: [], eingeschraenkt: [] } : quelleFehltGeteilt(quelleFehlt, akteurRollen(verlaufAkteur()));   /* HOTFIX 10.11 (Profil wählen) : ohne gewähltes Profil kein Urteil — die Rechte fehlen noch, und vor dem Profil gefallene Lesungen werden beim Profil neu gelesen (lib/leseFehlerProfil.js) */ const fehltHinweis = fehltGeteilt.lesefehler.length > 0 ? (   // K4-NOTATION-BAU : « Lesefehler » nur für wen GANZ lesen darf (Lesezeile der Matrix) — die Zeile hätte kommen müssen
    <div className={offKlasse} role="alert" style={leisteStil(C.amber)}>
      <span className="off-punkt" />
      <b>{nurMa ? tt("Nicht alles geladen") : tt("Quelle fehlt")}</b>
      <span>{nurMa ? tt("Einige Angaben fehlen gerade. Lade die Seite gleich noch einmal.") : <>{quellenText(fehltGeteilt.lesefehler)} — {tt("die Daten konnten nicht gelesen werden. Angezeigtes kann unvollständig sein.")}</>}</span>
    </div>) : null; const sichtHinweis = !nurMa && fehltGeteilt.eingeschraenkt.length > 0 ? (<div className={offKlasse} role="status" data-testid="sicht-hinweis" style={premium ? undefined : { background: "var(--flaeche-tief)" }}><span className="off-punkt" /><b>{tt("Eingeschränkte Sicht")}</b><span>{quellenText(fehltGeteilt.eingeschraenkt)} — {tt("ohne Leserecht wird nur die Dispo-Sicht dieses Schlüssels gezeigt. Das ist kein Lesefehler.")}</span></div>) : null;   // K4-NOTATION-BAU (ROT 6531963988 B2) : die Projektion IST das Recht
  // S86 : « rien à dire » inclut désormais la file d'un AUTRE compte — sinon
  // le bandeau se taisait précisément dans le cas qu'il vient d'apprendre.
  const teilHinweis = teilAb.length > 0 ? (
    <div className={offKlasse} role="alert" style={leisteStil(C.amber)}>
      <span className="off-punkt" />
      <b>{teilAb.length} {teilAb.length === 1 ? tt("Eingabe konnte nicht gesendet werden") : tt("Eingaben konnten nicht gesendet werden")}</b>
      <span>{teilAb.map((x) => anzeigeText(x.key) + (x.teilText ? ": " + tt(x.teilText) : "")).join(", ")} — {tt("sie bleiben gespeichert. Erneut versuchen?")}{teilAb.some((x) => x.teilAutoAus) ? " " + tt("Automatisch wird es nicht mehr versucht.") : ""}</span>{/* K4-TEIL-ABGELEHNT : der Grund auf Deutsch (storage.js, Dateiende) */}
      <button className="off-btn" disabled={busy || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
        onClick={() => { teilErneutSenden().catch((e) => console.warn("[warteschlange] erneut", e)).finally(teilZaehlen); }}>
        {tt("Erneut versuchen")}</button>
    </div>) : null;
  // ============================================================
  //  HOTFIX 06.11.2026 (incident staging) — L'AVIS « Löschung unterbrochen –
  //  prüfen » ET SON BOUTON, la seule chose visible neuve (classes existantes).
  //  Le bouton n'écrit rien d'abord : il demande l'APERÇU
  //  (`kaskadeWiederaufnahmeVorschau` : le corps de la cascade tourne à sec),
  //  le montre dans la boîte de question, et ce n'est que sur « oui » que la
  //  reprise part, avec CET aperçu. Un aperçu périmé, un plan changé, une
  //  entrée sans empreinte, une semaine qui porte encore les Kästen : refus
  //  nommé par lib/baustelleCascade.js, dit ici. En vue empruntée et hors
  //  ligne le bouton est désarmé (a9-r06 ; la branche `tabellen` passe par
  //  le serveur).
  // ============================================================
  const kaskadePruefen = async (id) => {
    setMeldung(""); setBusy(true);
    try {
      const v = await kaskadeWiederaufnahmeVorschau(id);
      if (!v || !v.erlaubt) { setMeldung(tt((v && v.grund) || "Vorschau nicht möglich")); return; }
      const ja = await frage({ titel: tt(KASKADE_UNTERBROCHEN), gefahr: true, text: tt("Nur das Folgende wird nachgeholt:"), details: v.text, okLabel: tt("Nachholen") });
      if (!ja) return;
      const r = await baustelleKaskadeWiederaufnehmen(id, { vorschau: v });
      setMeldung(r && r.kaskadeGeschlossen ? tt("Löschung abgeschlossen.") : tt("Nachgeholt — die Löschung bleibt offen."));
    } catch (e) { setMeldung(klartextBreit(tt((e && e.message) || "Nichts wurde nachgeholt"))); } finally {
      setBusy(false);
      offeneKaskadenHinweise().then((l) => setKaskaden(Array.isArray(l) ? l : [])).catch(() => { /* l'avis attend la prochaine lecture */ });
    }
  };
  const kaskadeHinweis = kaskaden.length > 0 ? (
    <div className={offKlasse} role="alert" style={leisteStil(C.amber)}>
      <span className="off-punkt" />
      <b>{tt(KASKADE_UNTERBROCHEN)}</b>
      <KaskadeListe kaskaden={kaskaden} kompakt={schalterAn(KASKADE_LEISTE_KOMPAKT_SCHALTER) === true} telefon={kaskadeTelefon()} puce={(k) => (
        <span key={k.id}>{(k.ziele || []).join(", ")}{" "}
          <button className="off-btn" disabled={busy || nurLesen || !online} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
            onClick={() => { kaskadePruefen(k.id); }}>{tt("Prüfen")}</button>
        </span>)} />
      {meldung && <span className="off-wartend" role="status">{meldung}</span>}
    </div>) : null;
  const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then) p.then(() => setMeldung(tt("Kopiert — in eine Nachricht einfügen, damit nichts verloren geht.")), () => setMeldung(tt("Kopieren nicht möglich"))); else setMeldung(tt("Kopieren nicht möglich")); } catch { setMeldung(tt("Kopieren nicht möglich")); } }; const beiseiteHinweis = beiseite.length > 0 ? (<div className={offKlasse} role="alert" data-testid="beiseite-hinweis" style={leisteStil(C.amber)}><span className="off-punkt" /><b>{beiseite.length} {beiseite.length === 1 ? tt("Eingabe vom Server abgelehnt") : tt("Eingaben vom Server abgelehnt")}</b><span>{beiseite.map((x) => anzeigeText(x.key)).join(", ")} — {(() => { const u = abgelehntGrundAn() ? abgelehntUrsache(beiseite) : null; return u ? `${u}${/[.!?]$/.test(u) ? "" : "."} ${tt("Nicht gespeichert — sie liegt im Papierkorb dieses Geräts.")}` : tt("keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts."); })()}</span><button className="off-btn" onClick={beiseiteKopieren}>{tt("Kopieren")}</button><button className="off-btn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { for (const x of beiseite) beiseiteGesehen(x.key); teilZaehlen(); }}>{tt("Verstanden")}</button>{meldung && !kaskaden.length && <span className="off-wartend" role="status">{meldung}</span>}</div>) : null; const planRejeuZeile = planRejeu.length > 0 ? (<span className="off-wartend" role="alert"><b>{planRejeu.length === 1 ? tt("Plan-Woche nicht übernommen") : `${planRejeu.length} ${tt("Plan-Wochen nicht übernommen")}`}</b> {planRejeu.map((x) => `${tt("Woche")} ${x.tag}: ${tt(x.text)}`).join(" · ")}{planRejeu.some((x) => x.erneut) && <button className="off-btn" disabled={busy || nurLesen || !online} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { planRejeuErneut().catch((e) => console.warn("[planung] rejeu erneut", e)); }}>{tt("Erneut versuchen")}</button>}{planRejeu.some((x) => x.grund !== "netz") && <button className="off-btn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { for (const x of planRejeu) if (x.grund !== "netz") planRejeuVerstanden(x.tag); }}>{tt("Verstanden")}</button>}</span>) : null; const planRejeuHinweis = planRejeuZeile ? (<div className={offKlasse} role="alert" style={leisteStil(C.amber)}><span className="off-punkt" />{planRejeuZeile}</div>) : null; const geraetHinweis = planGeraet.length > 0 ? (<div className={offKlasse} role="status" style={leisteStil(C.slate)}><span className="off-punkt" /><b>{tt("Keine Verbindung zum Server")}</b><span className="off-alt">{tt("Du siehst zuletzt geladene Daten.")}</span></div>) : null; const r35Hinweis = (fehltHinweis || sichtHinweis || teilHinweis || beiseiteHinweis) || planRejeuHinweis || geraetHinweis || kaskadeHinweis ? <>{kaskadeHinweis}{beiseiteHinweis}{teilHinweis}{fehltHinweis}{sichtHinweis}{planRejeuHinweis}{geraetHinweis}</> : null;   // K1-OFFLINE G35/G36 : la semaine rejouée refusée se DIT, en allemand ; en ligne, le plan servi par l'appareil aussi  +  Vereinigung (K3-TRAIN-2): sichtHinweis (K4-QUELLE-NOTATION) bleibt in Bedingung und Fragment  +  HOTFIX 06.11.2026 : l'avis « Löschung unterbrochen – prüfen » (kaskadeHinweis)
  if (r35Hinweis && online && !offen && !fremd.length) return r35Hinweis;   // r35 : « Quelle fehlt » et la saisie refusée passent avant le silence
  if (online && stumm) return <NetzStummLeiste klasse={offKlasse} stil={leisteStil(C.slate)} />;   // MA-TELEFON 23.12 (clé éteinte) : gardé, et on le dit
  if (online && !offen && !fremd.length) return null;
  // ============================================================
  //  16.10 puis 22.10.2026 · ORDRE DE PROPRIETAIRE — « je ne veux plus voir ces
  //  bandes jaunes. tout doit se faire automatiquement, sans qu'on ne clique
  //  sur ok ». EN LIGNE, le bandeau ne se lève PLUS JAMAIS : plus rien n'y
  //  attend un geste. La collision se fusionne et repart seule, le refus de
  //  droit va à la corbeille de la file, la session morte repart après la
  //  connexion (storage.js, fin du fichier : `ausstandSelbstErledigen`).
  //  Rien n'est caché : la Diagnose (SystemLupe) compte ce qui part, et
  //  le Verlauf dit chaque règlement automatique. HORS LIGNE seulement, une
  //  ligne grise dit que l'écran montre du déjà-chargé, sans aucun bouton :
  //  c'est un fait à savoir, pas une question.
  // ============================================================
  if (online && r35Hinweis) return r35Hinweis; if (online && premium && ohneProfil()) return null;   // HOTFIX 14.12 ② : sur « Profil wählen », aucun geste ne marche ; la saisie garée attend, ni envoyée ni perdue
  // PR-off-c-01 (M2.p-off-c) : une saisie GARÉE (wartetAufBestaetigung : retour d'un autre compte sans version lue,
  // dépôt vorab, liste_ohne_id…) ne repart pas seule ; sur l'écran du Mitarbeiter (pas de tiroir du bureau) elle n'avait
  // AUCUNE sortie en ligne. Derrière le Schalter read_from["offline_leiste:halt_online"] = "an" (absent = AUS = l'ordre
  // du 16.10/22.10 inchangé : en ligne, rien), la ligne de la saisie garée et ses gestes (« Prüfen & senden », « Verwerfen »)
  // restent visibles en ligne tant qu'une entrée attend une décision — et seulement alors.
  const haltOnline = online && halt.length > 0 && haltOnlineAn();
  if (online && !haltOnline) return null;

  // ============================================================
  //  05.09.2026 · S41 — CONFIRMATION KONF2 : LE MOT VISAIT LE MAUVAIS FAIT.
  //
  //  La première correction lisait `r.zurueckgehalten > 0`. Ce compte mélange
  //  deux choses (storage.js, `ausstandSendenIntern`) :
  //    · une saisie DÉJÀ garée, sautée sans être tentée (`HALTEGRUENDE`) —
  //      rien n'a échoué ce tour-ci, et la ligne calme « wartet auf dein OK »
  //      le dit déjà, juste au-dessus. Le mot criait donc un échec qui
  //      n'avait pas eu lieu, chaque fois qu'on cliquait « Jetzt senden »
  //      avec une saisie en attente d'OK.
  //    · et — depuis KONF2 seulement — la saisie que CE rejeu vient de voir
  //      refuser. Sur le chemin de la session morte, RIEN n'incrémentait ce
  //      compte : le mot restait donc MUET dans le cas exact pour lequel il
  //      avait été écrit. Le rouge de la confirmation portait sur cette
  //      ligne-là ; elle était fausse.
  //
  //  Le fait que la phrase nomme est précis — « die Sitzung war abgelaufen » —
  //  et `abbruchGrund` le nomme aussi précisément : ce rejeu-ci s'est arrêté
  //  sur une session morte. Un tunnel (`netz`) repart seul et reste muet,
  //  comme avant ; une collision n'est pas une session expirée et n'emprunte
  //  plus ce mot-là (elle garde sa ligne « wartet auf dein OK » et son bouton).
  // ============================================================
  // (`sitzungTotBeimGeste` vit au-dessus de l'effet depuis le 10.09 — même
  //  lecture pour le rejeu automatique et pour le geste de la personne.)
  // n°404-suite : la reconfirmation est un GESTE — la personne relit, puis
  // dit oui ; alors seulement ce qu'une session morte a refusé repart.
  // H2-bis tour 5 (décision du coordinateur) : plus de geste GROUPÉ sur les entrées garées. Chaque ligne
  // décide la sienne (`einzeln`, déclaré avec les autres hooks) ; une entrée `spur_zu_gross` n'a pas d'envoi.
  const bestaetigen = async () => {
    setBusy(true);
    try {
      for (const x of ausstehendeSchreibungen()) if (x.wartetAufBestaetigung && x.key === einzeln.current && haltGesten(x).senden) ausstandBestaetigen(x.key);
      const r = await ausstandSenden();
      setOffen(r.offen);
      const w = ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung); setWartend(w.length); setGruende([...new Set(w.map((x) => x.grund))]); setHalt(w); teilZaehlen();
      // S41 : la personne a RELU et dit oui. Si la session est encore morte,
      // elle doit l'apprendre ici — pas le découvrir à un chiffre qui n'a
      // pas bougé, ni sur l'écran de choix de profil où la session morte
      // vient de la renvoyer. C'est le geste que la confirmation KONF2 a
      // trouvé muet : `ausstandBestaetigen` avait libéré la saisie, le rejeu
      // l'a tentée, la session l'a refusée — et aucun compte ne bougeait.
      setNichtGesendet(sitzungTotBeimGeste(r));
    } catch { /* toujours coupé — le bandeau reste */ }
    setBusy(false);
  };

  // ============================================================
  //  23.10.2026 · J-LOHN-BLOCK — UNE ÉCRITURE PARQUÉE CONDAMNÉE NE BLOQUE PAS
  //  L'APP. Mesuré en production : un profil qui VOIT les Stundenlöhne sans
  //  les ÉCRIRE (`qm`) gardait une saisie retenue (`kollision` — la policy
  //  filtre la ligne et l'UPDATE conditionnel touche zéro ligne — ou
  //  `verweigert`) ; ce bandeau n'offrait que « Prüfen & senden », qui la
  //  renvoie et la fait refuser encore, et « prüfen » menait à un écran où ce
  //  profil ne peut rien corriger. Un cul-de-sac.
  //
  //  LA SORTIE EXISTAIT (S97, `ausstandVerwerfen` : motif obligatoire, trace
  //  au Verlauf d'abord, Papierkorb d'où elle revient) — au pied du tiroir de
  //  menu, pas ici. On l'offre ici, PAR la même porte et la même boîte, à
  //  chaque entrée retenue : aucune carte « clef → écran » n'est inventée pour
  //  deviner si « prüfen » est atteignable. Le motif dit, la trace porte la
  //  cause de la retenue (`vorher`), et rien ne se perd : le Papierkorb rend.
  //  En vue empruntée, la sortie est désarmée comme l'envoi (a9-r06).
  //  Banc : components/__tests__/sim5-j-lohn-block-2-band-verwerfen.test.js
  // ============================================================
  const wer = () => { const a = verlaufAkteur(); return (a && a.name) || null; };
  const verwerfen = async (key) => {
    const a = await frage({ titel: tt("Diese Eingabe verwerfen?"), gefahr: true, text: anzeigeText(key),
      details: tt("Sie wird nie gesendet. Sie geht in den Papierkorb der Warteschlange und kann von dort zurückgeholt werden."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Verwerfen") });
    if (!a || !a.ok) return;
    setBusy(true);
    try {
      const r = await ausstandVerwerfen(key, a.text, wer());
      setOffen(ausstehendeSchreibungen().length);
      const w = ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung); setWartend(w.length); setGruende([...new Set(w.map((x) => x.grund))]); setHalt(w); teilZaehlen();
      setMeldung(r && r.ok ? tt("Eingabe verworfen — sie liegt im Papierkorb.") : tt((r && r.fehler) || "Nichts wurde verworfen"));
    } finally { setBusy(false); }
  };

  // H2-bis tour 7 : les deux gestes d'une entrée spur_zu_gross, par le module du tiroir. Tour 8 · MA-1 : import STATIQUE
  // (le bandeau ne montre ces gestes que hors ligne : un chunk chargé au clic y était inatteignable).
  // Le Papierkorb n'est atteint QUE si le fichier est parti ; un échec se dit à l'écran, pour CHAQUE geste.
  const zuGrossGeste = async (key, art) => {
    setBusy(true);
    try {
      const r = art === "datei" ? await dateiSichernUndBehalten(key, { frage, wer }) : await kollegenVersionBehalten(key, { frage, wer });
      setOffen(ausstehendeSchreibungen().length);
      const w = ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung); setWartend(w.length); setGruende([...new Set(w.map((x) => x.grund))]); setHalt(w); teilZaehlen();
      const t = gestenMeldung(r); if (t) setMeldung(t);
    } finally { setBusy(false); }
  };

  const ohneAuto = teilAb.filter((x) => x.teilAutoAus).length; const autoOffen = Math.max(0, offen - ohneAuto); return (   // mod-components 16 : ce qui ne repartira PAS seul n'est pas promis « automatisch gesendet »
    <div data-anker="mitarbeiter-hors-ligne" className={offKlasse} role="status" aria-live="polite"
      style={premium ? undefined : { background: online ? C.amber : C.slate }}>
      <span className="off-punkt" />
      <b>{online ? tt("Wieder online") : tt("Kein Netz")}</b>
      <span>
        {wartetText(autoOffen, nurSpeicher)}
      </span>{ohneAuto > 0 && <span className="off-alt" data-testid="offline-nicht-auto">{ohneAuto} {ohneAuto === 1 ? tt("Eingabe konnte nicht gesendet werden") : tt("Eingaben konnten nicht gesendet werden")}. {tt("Automatisch wird es nicht mehr versucht.")}</span>}
      {/* ============================================================
          05.09.2026 · S85 — LE BANDEAU DISAIT L'ÉCRITURE, JAMAIS LA LECTURE.

          MESURÉ à l'écran (S85, hors ligne réel puis rechargement) : ce
          bandeau promet que les SAISIES partiront plus tard — c'est vrai, et
          c'est la moitié de la vérité. L'autre moitié est ce que la personne
          a sous les yeux : des chiffres qui datent du dernier chargement. Le
          récit l'exige mot pour mot (« la lecture est du déjà-chargé »), et
          la signature d'échec du scénario est exactement celle-là : croire à
          l'écran un Wochenplan qui a peut-être changé depuis.

          Une phrase, hors ligne seulement — en ligne elle serait fausse.
          ============================================================ */}
      {!online && <span className="off-alt">{tt("Du siehst zuletzt geladene Daten.")}</span>}{online && planGeraet.length > 0 && <span className="off-alt">{tt("Du siehst zuletzt geladene Daten.")}</span>}{planRejeuZeile}
      {wartend > 0 &&
        <span className="off-wartend">
          <b>{wartend} {wartend === 1 ? tt("wartet auf dein OK") : tt("warten auf dein OK")}</b> {halt.length ? [...new Set(halt.map((x) => haltZeile(x).warum))].join(" ") : gruende.map((g) => haltGrundSatz(g)).join(" ")}{/* P091-3 : une saisie garée dit SA phrase (« … — bitte prüfen »), jamais « automatisch … gesendet » */}
        </span>}
      {/* S41 : le geste a échoué, et il le dit ici — le même mot que le
          module Verwaltung emploie pour le même fait (n°410-suite). La classe
          est celle du voisin : rien de neuf à styler pour dire une vérité. */}
      {nichtGesendet &&
        <span className="off-wartend" role="alert">
          ⛔ <b>{tt("Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus.")}</b>
        </span>}
      {fremd.map((f) => (
        <span key={f.konto} className="off-fremd">
          <b>{f.anzahl}</b> {f.anzahl === 1
            ? tt("Eintrag ist auf einem anderen Konto geparkt")
            : tt("Einträge sind auf einem anderen Konto geparkt")} — {tt("sie gehen erst mit dessen nächster Anmeldung raus.")}
        </span>))}
      {halt.map((x) => { const z = haltZeile(x); const g = haltGesten(x); return (
        <span key={x.key} className="off-halt">
          <span title={z.roh}>{premium ? <>{tt("Betrifft")}: </> : null}{z.was}</span>{" "}{istSensibelGeparkt(x) && <OfflineSensibel eintrag={x} />}
          {g.zuGross && <span>{tt("zu groß, um die Kollegen-Version zu sichern")}</span>}{" "}
          {online && wartend > 0 && g.senden &&
            <button className="off-btn" disabled={busy || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
              onClick={() => { einzeln.current = x.key; bestaetigen().finally(() => { einzeln.current = null; }); }}>
              {busy ? tt("Wird gesendet …") : istSensibelGeparkt(x) ? tt("Meine Eingabe senden") : tt("Prüfen & senden")}</button>}{online && wartend > 0 && istSensibelGeparkt(x) && <button className="off-btn" disabled={busy || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { if (ausstandServerBehalten(x.key)) bestaetigen(); }}>{tt("Gespeicherten Wert behalten")}</button>}   {/* LOT G 1 (11.11.2026) : champ sensible changé des deux côtés — la personne choisit, rien ne part seul */}
          {g.datei &&
            <button className="off-btn" disabled={busy || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
              onClick={() => { setMeldung(""); zuGrossGeste(x.key, "datei").catch(() => setMeldung(tt(DATEI_FEHLER))); }}>
              {tt("Meine Version als Datei sichern")}</button>}
          {g.zuGross &&
            <button className="off-btn off-verwerfen" disabled={busy || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
              onClick={() => { setMeldung(""); zuGrossGeste(x.key, "kollege").catch(() => setMeldung(tt("Nichts wurde verworfen"))); }}>
              {tt("Version des Kollegen behalten")}</button>}
          {!g.zuGross &&
          <button className="off-btn off-verwerfen" disabled={busy || nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : tt("Diese Eingabe verwerfen")}
            onClick={() => { setMeldung(""); verwerfen(x.key).catch((e) => console.warn("[warteschlange] verwerfen", e)); }}>
            ✕ {tt("Verwerfen")}</button>}
        </span>); })}
      {meldung && <span className="off-wartend" role="status">{meldung}</span>}
    </div>
  );
}

// M1.ba-10 (11.11.2026) · T-10 (M2.audit-transverse ; AUDIT-BUSINESS 35 #6) : quand la file n'a pas pu aller
// sur le disque (quota plein), lib/storage.js marque chaque entrée `nurImSpeicher` — un rechargement l'effacerait.
// Le bandeau ne promet alors plus « nichts geht verloren » : il dit de ne pas recharger.
export function wartetText(n, nurImSpeicher) {
  if (!n) return tt("Deine Eingaben werden gespeichert und später gesendet.");
  const kopf = `${n} ${n === 1 ? tt("Änderung wartet") : tt("Änderungen warten")}`;
  return nurImSpeicher
    ? `${kopf} — ${tt("nur in diesem Fenster gespeichert: bitte nicht neu laden, bis das Netz zurück ist.")}`
    : `${kopf} — ${tt("nichts geht verloren, sie werden automatisch gesendet.")}`;
}
