// ============================================================
//  08.11.2026 · KOMM-DESIGN — l'écran « Team » (Kommunikation, côté Dispo) =
//  la maquette de Proprietaire (coord/uebergabe, maquettes/kommunikation/p/10-Team.html,
//  dont le contenu est team-app.html), TRANSPOSÉE TELLE QUELLE : même structure,
//  mêmes classes, mêmes textes (rail · liste · conversation · saisie), sa feuille
//  sa feuille = la PALETTE TEAM de Proprietaire (src/styles/team.js, TEAM_CSS sous `.teamapp`, 08.11 KOMM-DESIGN-2).
//
//  Les valeurs de démo sont remplacées par les données et les gestes RÉELS, avec
//  les branchements déjà écrits (passation KOMM-3, TABLEAU/KOMM.md) :
//   · « Ganzes Team »  = le groupe gruppe:dispo (useDispoGruppe, dispoGruppeRepository) ;
//   · une personne      = le fil Dispo-Team dispomsgs (faden, dispoNachrichtenRepository :
//                         senden, gelesen, reagieren, antworten, aufgabeErledigt) — le même
//                         serveur que dispo_nachricht_senden ;
//   · « Alle Mitarbeiter » = team_alle_* (teamServer, alleKanal.js), le même fil que l'app MA ;
//   · « Archiv Showroom » = l'ancien fil du Showroom, LECTURE SEULE (décision #48 en attente) ;
//   · rail : Aufgaben (TeamAufgaben/useMeineTodos), Anforderung (DispoAnforderungen,
//     team_anforderung_*), Anträge / Mitteilungen / Postfach → leurs écrans (`go`).
//  Ce qui n'existe pas au serveur reste visible, vide (« gerade nicht lesbar »).
// ============================================================
import { createElement, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"; import { useTabellenRuf } from "../../../lib/useTabellenRunde.js"; import { faul } from "../../../components/FaulerBildschirm.jsx"; const SchwarzesBrettFaul = faul(() => import("../../anschlaege/components/SchwarzesBrett.jsx"), { still: true });   // 11.11 (P027-6) : dasselbe Modul wie App.jsx:719 — kein neuer Chunk
import "./kommRahmen.css"; import "./teamPremium.css"; import { teamPremiumAttribute } from "./teamPremium.js"; import "./avatarProportion.css"; import { chatAvatarProportionAttribute } from "./avatarProportion.js"; import { createPortal } from "react-dom";   // la fenêtre « Gruppe umbenennen » hors du cadre (container-type : fixed y serait pris)
import { tt } from "../../../i18n.js"; import { bsStundenFn } from "./kommNachStunden.js";
import { DROLE_LABEL, DROLE_ORDER, darfSchreiben, darfAufgabeGebenRecht, nameSauber } from "../../../lib/roles.js"; import { rechtOderStandard } from "../../../lib/rechteSpeicher.js"; import { dispoLeser } from "../../anschlaege/logic.js"; import { schalterAn, readFromKarte } from "../../../data/backendFlag.js"; import { isSakraFn } from "../../../lib/lohn.js"; import { useTeamFotos } from "./teamFotos.js";
import { Ic, Ro, Av, PersonAv, Tick, AbtAv, TeamFadenKopf, Ruecknahme, LeitungEntfernen, VerweisKnopf } from "./kommTeile.jsx";
import { darfAlleEntfernen, entfernenGrund, entfernenFehlerText, entfernenErgebnisText } from "../../chat/alleEntfernen.js";   /* P3 P101 part 1 : le retrait par la direction, derrière chat:alle_entfernen_leitung */ import { useChatDiktat } from "../../chat/diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../../chat/diktat/ChatDiktat.jsx"; import { KommAudioAufnahme, KommAudioBlase, TonZuWily } from "./KommAudio.jsx"; import KommAnhang from "./KommAnhang.jsx"; import { kommAudioSender } from "./kommAudio.js"; import ZeitFeld from "../../../components/ZeitFeld.jsx";   // 09.11 APRÈS-A : Sprachnachricht + Anhang (montage seul)
import { Menue, RechtsPanel } from "./KommMenue.jsx"; import NeueGruppe from "./NeueGruppe.jsx"; import { chatArchiv, archivierbar } from "./chatArchiv.js"; import { chatMerker, angeheftetZahl, MAX_ANGEHEFTET } from "./chatMerker.js"; import { dmStumm } from "./dmStumm.js"; import WeiterleitenDialog from "./WeiterleitenDialog.jsx"; import NachrichtenInfo from "./NachrichtenInfo.jsx"; import { weiterQuelle, weiterText, weiterLesen, weiterZiele } from "./weiterleiten.js";   // KOMM-12 ④   // KOMM-12 ③ : archiver POUR MOI (20261109112000)   // KOMM-12 ③ : « Neue Gruppe » native
import { verzeichnisSetzen, AVC, TY, ORDER, DUES, QUICK, EMO, FIX, tyVonArt, WALLS, chatZeilen, alleDringendUngelesen, blasen, uhr, avatarFarbe, nameFarbe, initialen, faelligAus, alleUntertitel, anforderungBezug, textTeile, ohneZeichen, kopfZahlen, kopfZuStart, kopfZuMerken, mitgliederZeile, SEITEN, nachZeitSicher, erinnertSatz, ERINNERT_KEINE, erinnerungAb, alleLesenBehalten, zitatWegMarkieren, gruppeDringendOk } from "./kommAnsicht.js"; import { usePlatzhalter } from "./usePlatzhalter.js"; import { ueberlaufRef } from "../../gemeinsam/ueberlauf.js"; import VollbildLeiste from "./KommVollbild.jsx";
import { sakraImTeam, sakraMichBuero } from "./sakraFaden.js"; import SakraZeilenQuelle from "./SakraZeilenQuelle.jsx"; import MaTeamUnterSchirm from "../../maTeamB2/MaTeamUnterSchirm.jsx"; import { istBureau } from "./vollbildWunsch.js";   /* HOTFIX 13.11 : le Sakra-Kanal dans Team (le sous-écran du Team MA) */   // HOTFIX 11.11 rubriques : le MÊME seuil que le plein écran (bureau et tablette)
import { dispoNachrichtenRepository } from "../repository.js";
import { koordinationRepository } from "../../koordination/repository.js"; import { nachGesteFrisch } from "../../../lib/glockeFrisch.js";   // AUDIT-1111 komm D1 · Lot 1061-b
import { dispoKontenLesen } from "../kontenLeser.js"; import { auditQuellen, leerText, dossierAudit3An, NICHT_GELESEN } from "../../../lib/dossierAudit3_1219.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // fix:dossier_audit_3_1219
import { teamListe, teamGruppen, anzeigeName, faden, zuMarkieren, ungelesenJeAbsender, em, FRAGE_STANDARD, ANTWORTEN_MAX, baustellenKandidaten, offeneAufgabeMit, dtZielAnfrage, dtAusstehendNehmen, dtZielFaden, OEFFNEN_EREIGNIS } from "../logic.js";
import { hakenStand, reaktionenListe, zitatBauen, tagUndZeit } from "../modern.js";
import { teamZitatVon, zitateEinmischen } from "../../chat/teamZitate.js";   // 09.11 KOMM-12 · lot ② : répondre à un message d'Alle ou d'un groupe
import { useSichtbar, useMinute, feldHoehe } from "../hooks.js";
import { dispoGruppeRepository, gruppeInhalt, gruppeInfo, gruppeHaken, gruppeUngelesen, gruppeZuLesen, stabileId, GRUPPE_ARTEN } from "../gruppe.js";
import { useDispoGruppe, gruppeAnkuendigen, gruppeLaden, gruppeUnklar } from "../gruppeSpeicher.js"; import { alleZeigen, gruppenZeigen, gruppeZeigen, FADEN } from "../../chat/letzterFaden1225.js"; import { letzterStandAn, nichtsGehoert, standVom, standZeit } from "../../../lib/letzterStand1225.js"; import { useNachlesen, useStandTakt } from "../../../lib/letzterStandHook1225.js"; import { kanalWarten } from "../../chat/kanalWarten.js"; import { useWartende } from "../../../lib/wartelisteHook.js"; import { wartendeEintraege, wartenKann, wartenMs } from "./kommWarten1225.js"; import { josanVomKopf } from "./josanKopf.js"; import { JosanMarke } from "../../smart/components/JosanBand.jsx";
import { teamServer } from "../../chat/teamRechte.js";
import { alleKanalZustand, alleKanalText, alleSendenSchritt, neueAlleId } from "../../chat/alleKanal.js"; import { alleTestkontoAn, alleTestkontoSperre, alleSendeFehler } from "../../chat/alleTestkonto.js";   /* 18.11 HOTFIX Alle/Testkonto (team:alle_testkonto_hinweis, AUS) */ import GeburtstagKarte from "../../chat/components/GeburtstagKarte.jsx"; import { geburtstageHeute, ichSchluessel, glueckwunschId, glueckwunschText, berlinTag as berlinTagKurz, schonGratuliert, feierTexte } from "../../chat/geburtstagFeier.js"; import { glueckwunschSelbstAn, vorschlag as gebVorschlag, andereVorschlaege, fokusAmEnde, vorschlaegeZeigen } from "../../chat/geburtstagSelbst.js";   /* 19.11 HOTFIX (Proprietaire) : le vœu s'écrit soi-même (chat:glueckwunsch_selbst_1119, AUS) */
import { gruppenServer, gruppenText, neueGruppenNachrichtId, bestaetigungZustand, darfBestaetigungVerlangen } from "../../chat/gruppen.js";
import { getPushStatus, subscribeToPush, unsubscribeFromPush, pushProbeSenden } from "../../notifications/push.js";
import { useNotifications } from "../../notifications/hooks.js";
import { useAbteilungPosteingang, useSchichtUnread } from "../../chat/hooks.js"; import { postfachUngelesen as postfachZahl } from "./postfachZahl.js";
import { useQueries } from "@tanstack/react-query";
import { wochenFaeden, vonNameAnzeige, CHAT_ABTEILUNGEN, dispoKanal } from "../../chat/logic.js";
import { chatRepository, chatQK } from "../../chat/repository.js"; import { queryClient } from "../../../data/queryClient.js"; import { alleProfilRepository } from "../../chat/alleProfil.js";
import { kommWelt, kommTodos, kommGruppen } from "../../../lib/demo/kommWelt.js";
import { fristTag, dienstIkone } from "./kommRubriken.js";
import { josanPlatzSetzen } from "../../chat/useTabbarHoehe.js";
import { useMeineTodos } from "../../todo/hooks.js";
import { teamAufgabenPastille } from "../../todo/teamAufgabenAnsicht.js"; import { q2An } from "../../zwillingRegler/q2/schalter.js"; import { alsAufgabeMoeglich, nachrichtZurAufgabe } from "../../zwillingRegler/q2/nachrichtAufgabe.js"; import { bisWort, mitFrist } from "./aufgabeFrist.js";   // Z1 · Q2 (13.12) : tout message reçu → tâche liée à son objet, clé zwilling:q2_konzept_1213 (AUS : l'Empfehlung seule, d'hier)
import { anforderungenRepository } from "../../anforderungen/anforderungen.js";
import { anforderungenAnsicht, anforderungenPastille } from "../../anforderungen/dispoAnsicht.js";
import { useAnschlaege } from "../../anschlaege/hooks.js";
import { AnforderungenPanel, MitteilungenPanel, PostfachPanel, AntraegePanel, AufgabenPanel, EinstellungenPanel, ProfilPanel, ArchivZeile } from "./KommRubriken.jsx"; import MarkierenEintrag from "./MarkierenEintrag.jsx"; import BlasenMenue from "./BlasenMenue.jsx"; import { TeamAnkunft, WeiterChat, WeiterNachricht } from "./WeiterTeam.jsx"; import { rueckNehmen, useRueckNachricht, useSacheEntwurf, zeileFuer } from "./weiterTeamHaken.js";   /* 26.12 zwilling:vier_apps_1226 */ import { langDruck } from "./langDruck.js";
import { antragZuEntscheiden, mitteilungenDesFadens, antragFuerMich, antragFokus, antraegeSichtbar, ANTR_SCHALTER, antraegeNurEigene, antraegeEigene } from "./kommRubriken.js"; import { ALLE_SEHEN_SCHALTER, antraegeHeuteSichtbar, antraegeFuerAlle, postAbteilungEigene, postNurAnsichtGrund } from "./alleSehen.js"; import { schalterAn as karteAn } from "../../../lib/schalterKarte.js";   /* 17.11 komm:alle_sehen (AUS) — lue par le lecteur pur : la même carte que backendFlag y pose */
import { umfrageFaden, umfrageAnzeige, umfrageWahl } from "../kommServer.js";
import { ortVon, anhangSenden, anhangFehlerText, useTeamAnhaenge, ohneDateiname, textFuerDatei } from "../../chat/teamAnhang1225.js"; import TeamAnhang from "../../chat/components/TeamAnhang.jsx";   // 25.12 HOTFIX : photo et document dans un groupe
import { kommServer, terminAnzeige, FADEN_GRUPPE, GRUPPE_ANHANG_SERVER, gruppeErledigbar, alleTypisiert, alleAnzeige, alleInhalt } from "../kommServer.js"; import { dmTerminFaden } from "../../tagesbericht/zielgespraechTermin.js";   // Termin du Zielgespräch (k97p R5, clé tagesbericht:zielgespraech_termin ; AUS : rien lu)
import { teamPushHinweisSichtbar } from "../modern.js"; import { tagesberichtDialogAn } from "../../tagesbericht/schalter.js"; import { b4DmFaden, b4TermineLesen } from "./b4Termine.js";   /* couture jeton R1 : la clé du patch B4-3 */
import { teamNamen, nameFuer, volleNamenFuerInfo, gruppeMitNamen, nameJeAdresse, volleMitProfilen, besserName, nameGuete } from "./teamNamen.js"; import { chatFrageStellen, kannWily, nurBuero } from "../../wilyChat1225/post.js"; import { andere, andereImZaehler } from "../../wilyChat1225/empfaenger.js"; import { nachrichtBearbeiten, bearbeitbar, bearbeitenFehler, textVon, MAX_ZEICHEN } from "./nachrichtBearbeiten.js";   // KOMM-12 ⑦ : noms complets (fiche Stammdaten) au lieu des coupures d'e-mail
import { frage } from "../../../lib/frage.js"; import { fixGros3An, postMaFinden, kontoSchluessel, blasenName } from "../../../lib/fixGros31208.js";   /* M3 08.12 : projekte:fix_gros3_1208 (AUS = comme avant), même ligne */
import { maFaedenListe, maIdAus, maSuche, maZeilenId, msgsZielInChats, maGelesen } from "./maFaeden.js"; import PostfachAktionen from "./PostfachAktionen.jsx"; import { anrufHref } from "../../../lib/kontakt.js"; import MaFaden from "./MaFaden.jsx"; import { maNachrichtWeg } from "../../notifications/maNachrichtGlocke.js"; import OhneAntwort from "./OhneAntwort.jsx"; import { WILY_ID, WilyPlatz, WilyZeile, useWilyDa, useWilyHeim, wilyPasst } from "../../wilyTeam1224/buero/WilyZeile.jsx";   /* 25.12 : « Frag Wily » dans Team (clé team:wily_buero_1225 ; AUS : rien) */ import { useOhneAntwort } from "./ohneAntwortHook.js"; import AnfragenRubrik, { AnfrageDetail } from "./AnfragenTeam.jsx";   // 09.11 KOMM-12 : les fils Dispo ↔ Mitarbeiter dans Team
//  « Neue Gruppe » (créer, membres) : le composant des groupes, tel quel, dans le panneau « Neuer Chat ».
const DispoFaden = faul(() => import("../../chat/components/DispoChatFaeden.jsx").then((m) => ({ default: m.DispoFaden })), { still: true }); const GruppeBearbeiten = faul(() => import("../../chat/components/TeamGruppen.jsx").then((m) => ({ default: m.GruppeBearbeiten })), { still: true }); const DispoGruppeProfil = faul(() => import("./DispoGruppeProfil.jsx"), { still: true });   /* KOMM-12 : le groupe Dispo n'a pas de liste de membres — sa composition EST le rôle ; sa fenêtre est donc la sienne */ import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de <select> natif   /* DispoFaden : le fil MA → Abteilung, le même composant que l'ancien écran (lire + répondre) */
const DispoAnforderungen = faul(() => import("../../anforderungen/components/DispoAnforderungen.jsx"), { still: true });   // audit2 F2 : faul() et non lazy() nu — un chunk qui ne vient pas (hors ligne, déploiement) laisse l'écran Team debout

// E13 : le nom de l'Abteilung d'un Eingang (team_eingaenge_lesen rend son id) — les Abteilungen du chat (Posteingang).
const abteilungName = (id) => { const a = CHAT_ABTEILUNGEN.find((x) => x.id === id); return a ? a.label : ""; };
const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "dm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const wer = (k) => tt(anzeigeName(k, (d) => (d ? DROLE_LABEL[d] || d : "")));

/** La conversation : en-tête (chead), épinglé, messages, saisie (comp) — le gabarit de renderChat. */
const ENTWURF = new Map();   /* rev P097-1 : Entwürfe je Chat (Zeilen-Id), nur im Speicher ; geleert, wenn Team sich schließt */ function Gespraech({ vorlage = null, oben = null, onProfil = null, fotoVon = null, onBearbeiten = null, bearbeitenMax = 4000, zeile, eintraege, untertitel, sys, istGruppe, kannSchreiben, sperre, arten, onSenden, onReagieren, onAntwort, onErledigt, onZurueck, quellen, busy, pin = null, onAnheften = null, onZusagen = null, toast = null, dringendOk = true, onRechts = () => {}, onSchliessen = () => {}, mobil = false, onAbstimmen = null, onUmfrageEnde = null, umfrageNeu = false, kopfKnopf = null, onAnforderung = null, onVerwalten = null, onAudio = null, bestOk = false, zitatOk = false, zitatVon = zitatBauen, onRuecknahme = null, onAlsAufgabe = null, fuerMichOk = false, kopfMehr = [], onLoeschen = null, onEntfernen = null, onKopieren = null, onWeiterleiten = null, onInfo = null, onWily = null }) {
  const [kopfMenue, setKopfMenue] = useState(null);
  const [attMenue, setAttMenue] = useState(null);   // E8 : le ＋ de la saisie (attachMenu de la palette) — Dokument · Anforderung an Mitarbeiter   // B7 : l'ancre du ⋮ de l'en-tête (headMenu de la palette)
  const [typ, setTyp] = useState("msg");
  const [text, setText] = useState(() => ENTWURF.get(zeile && zeile.id) || ""); useEffect(() => { const k = zeile && zeile.id; if (!k || bearb) return; if (text) ENTWURF.set(k, text); else ENTWURF.delete(k); }, [text]);   // eslint-disable-line react-hooks/exhaustive-deps -- rev P097-1 : der Entwurf jedes Chats bleibt im Speicher, solange Team offen ist (nichts dauerhaft)
  const [dringend, setDringend] = useState(false); const [best, setBest] = useState(false); const [zitat, setZitat] = useState(null);   // audit de parité (A 09.11) : « Mit Lesebestätigung » (ancien TeamGruppen)
  const [due, setDue] = useState("Heute"); const [zeit, setZeit] = useState(""); const [fuerMich, setFuerMich] = useState(false);   // GÊNES (A 09.11) : heure choisie ; Erinnerung « für mich »
  const [ref, setRef] = useState("");
  const [antw, setAntw] = useState(() => [...FRAGE_STANDARD]);   // B13 : les réponses d'une Frage, 2 à 4 (logic.js antwortenNorm, ANTWORTEN_MAX)
  const [pop, setPop] = useState("");   // "emoji" | "attach" | ""
  const [reakt, setReakt] = useState(null);
  const [datei, setDatei] = useState(null);
  const [bearb, setBearb] = useState(null);   // KOMM-12 ⑥ (112200) : { roh, alt } — la saisie modifie ce message au lieu d'en envoyer un
  const bearbAbbrechen = () => { setBearb(null); setText((bearb && bearb.entwurf) || "");   /* 11.11 (Audit K16) : der Entwurf von vor dem Bearbeiten kommt zurück */ if (taRef.current) taRef.current.style.height = "auto"; };
  // MJ-K4 (C.rel-dt 6zrh, décision A) : sous 430 px de haut, la bande des types se replie derrière « + » et l'épinglé tient sur une
  // ligne repliable (repliée d'office sous 360 px : `pinZu` null = la feuille décide, "ja"/"nein" = le choix fait au toucher).
  const [typenAuf, setTypenAuf] = useState(false);
  const [pinZu, setPinZu] = useState(null);
  const pinUmschalten = () => setPinZu((x) => {
    const zu = x ? x === "ja" : typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(max-height:360px)").matches;
    return zu ? "nein" : "ja";
  });
  const typeRef = useRef(null);
  // K3 (C.rel-css) : « Nach unten » se pose AU-DESSUS de la saisie, quelle que soit sa hauteur (bande des types, barres de mode) :
  // 768 et 1024 de large, la saisie dépasse les 76 px de la palette et le bouton couvrait les puces.
  const downRef = useRef(null);
  const formRef = useRef(null);
  useEffect(() => {
    const d = downRef.current, f = formRef.current;
    if (!d || !f) return undefined;
    const setzen = () => d.style.setProperty("--km-comp-h", Math.ceil(f.getBoundingClientRect().height) + "px");
    setzen();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(setzen) : null;
    if (ro) ro.observe(f);
    return () => { if (ro) ro.disconnect(); };
  }, [zeile.id, !!sperre]);   // eslint-disable-line react-hooks/exhaustive-deps -- la saisie renaît avec le fil ou le verrou
  const msgsRef = useRef(null);
  const taRef = useRef(null); useSacheEntwurf(zeile.id, text, setText, kannSchreiben && !sperre, taRef); const platzhalter = usePlatzhalter(taRef, tt(typ !== "msg" ? TY[typ].ph : "Nachricht eingeben"), tt(typ !== "msg" ? TY[typ].kurz || TY[typ].ph : "Nachricht"));   // inventaire 39 : entier ou court, jamais rogné
  const dateiRef = useRef(null); const kameraRef = useRef(null); const bildRef = useRef(null);
  const [unten, setUnten] = useState(true);
  const anzahl = eintraege.length;
  // Le défilement de la palette (renderMsgs) : à l'ouverture d'un fil, la barre « ungelesen » en haut s'il y en a une
  // (scrollIntoView block:start, borné par la fin du fil), sinon la fin ; un message de plus ramène à la fin.
  const offenId = useRef(null);
  useEffect(() => {
    const b = msgsRef.current; if (!b) return;
    const neu = offenId.current !== zeile.id; if (anzahl) offenId.current = zeile.id;   // le fil chargé (pas la coquille vide) compte comme ouvert
    const u = neu ? b.querySelector(".unreadbar") : null;
    b.scrollTop = u ? u.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop : b.scrollHeight;
  }, [anzahl, zeile.id]);
  // MJ-K2 (C.rel-dt qnxr) : le bouton flottant Josan (fixe, en bas à droite) recouvrait ➤ — un tap ouvrait Josan.
  // Comme MJ-T3 du chat MA : s'il chevauche la rangée d'envoi, elle lui laisse sa largeur à droite (+ 8 px).
  const crowRef = useRef(null);
  useEffect(() => {
    const el = crowRef.current;
    if (!el || typeof window === "undefined") return undefined;
    const tr = typeRef.current;
    const setzen = () => {
      el.style.paddingRight = ""; const p = josanPlatzSetzen(el); if (p) el.style.paddingRight = p + "px";
      // MJ-K4 : la bande des types (défilante) se raccourcit devant le bouton Josan — la marge, pas le padding, borne la zone de défilement.
      if (tr) { tr.style.marginRight = ""; const q = josanPlatzSetzen(tr); if (q) tr.style.marginRight = q + "px"; }
    };
    setzen();
    window.addEventListener("resize", setzen);
    window.addEventListener("scroll", setzen, { passive: true });   // le bouton est fixe : la page qui défile change le chevauchement
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(setzen) : null;
    if (ro) ro.observe(el.closest("#komm-maquette") || el);
    return () => { window.removeEventListener("resize", setzen); window.removeEventListener("scroll", setzen); if (ro) ro.disconnect(); };
  }, [zeile.id, !!sperre, typenAuf]);   // eslint-disable-line react-hooks/exhaustive-deps -- la rangée renaît avec le fil, le verrou ou la bande des types
  // « 1 ungelesene Nachricht » (.unreadbar de la palette) : avant la première bulle d'autrui que le serveur dit non lue (`neu`).
  // E15 : figée à l'ouverture du fil (S.unreadFrom de la palette) — la lecture posée ensuite ne l'efface pas sous les yeux.
  const [neuStand, setNeuStand] = useState(null);
  const neuJetzt = eintraege.filter((e) => !e.tag && e.m && e.m.neu);
  const stand = neuStand || (anzahl ? { id: neuJetzt.length ? neuJetzt[0].m.id : null, n: neuJetzt.length } : null);
  if (!neuStand && stand) setNeuStand(stand);   // l'état figé au premier rendu du fil chargé (motif « état d'un rendu précédent »)
  const erstNeu = stand && stand.id ? eintraege.findIndex((e) => !e.tag && e.m && e.m.id === stand.id) : -1;
  const nNeu = stand ? stand.n : 0;
  const grow = () => feldHoehe(taRef.current, 120); const dikt = useChatDiktat({ setText, feld: () => taRef.current, faden: zeile.id, nach: grow });  const [vorlageN, setVorlageN] = useState(() => (vorlage ? vorlage.n : 0)), [fokusN, setFokusN] = useState(0); if (vorlage && vorlage.n !== vorlageN) { setVorlageN(vorlage.n); setFokusN(vorlage.n); setBearb(null); setText(vorlage.text); } useEffect(() => { if (!fokusN || typeof document === "undefined") return; const el = document.getElementById("text"); fokusAmEnde({ current: el }); if (el) feldHoehe(el, 120); vorschlaegeZeigen(); }, [fokusN]);   /* 19.11 HOTFIX (chat:glueckwunsch_selbst_1119) : la proposition du vœu remplit la saisie (modifiable), le curseur à la fin */ /* rev : die Höhe nur, wenn sie sich ändert (kein Layout des Fadens je Taste) */
  const kandidaten = useMemo(() => (typ === "ver" ? baustellenKandidaten(quellen || {}) : []), [typ, quellen]);
  const hat = !!(text.trim() || datei || (typ === "ver" && ref));
  const bearbMax = bearb ? text.trim().length > bearbeitenMax : false;
  const zuruecksetzen = () => { setTyp("msg"); setDringend(false); setBest(false); setZitat(null); setRef(""); setDue("Heute"); setZeit(""); setFuerMich(false); setAntw([...FRAGE_STANDARD]); };
  // PR-tl-c-04 (M2.p-tl-c) : ce qui est tapé PENDANT un envoi lent n'est plus effacé au retour de l'envoi précédent.
  const textJetzt = useRef(text); useLayoutEffect(() => { textJetzt.current = text; }, [text]);
  const senden = async () => {
    if (!kannSchreiben || busy) return;
    if (bearb) {
      if (!text.trim()) return;
      if (text.trim() === bearb.alt.trim()) { bearbAbbrechen(); return; }
      if (await onBearbeiten(bearb.roh, text.trim())) bearbAbbrechen();
      return;
    }
    if (typ === "q" && antw.map((a) => a.trim()).filter(Boolean).length < 2) { if (toast) toast(tt("Zwei bis vier Antworten"), "warn"); return; }
    const gesendet = text;
    const ok = await onSenden({ typ, text: text.trim(), dringend: dringend && dringendOk, due, verweis: ref ? kandidaten.find((k) => k.id === ref) || null : null, datei, antworten: typ === "q" ? antw : null, best: !!best && !!bestOk, zitat: zitatOk ? zitat : null, zeit, fuerMich: !!fuerMichOk && fuerMich && typ === "rem" });
    if (ok && textJetzt.current === gesendet) { setText(""); setDatei(null); zuruecksetzen(); setPop(""); if (taRef.current) taRef.current.style.height = "auto"; }
  };
  const extra = typ !== "msg" || dringend || ref;
  const antwSetzen = (i, v) => setAntw((l) => l.map((x, j) => (j === i ? v.slice(0, 40) : x)));
  const anhangOk = !(istGruppe && !GRUPPE_ANHANG_SERVER);
  const anhaengen = (ref = dateiRef) => { if (istGruppe && !GRUPPE_ANHANG_SERVER) { if (toast) toast(tt("Anhänge in Gruppen kommen bald."), "info"); return; } if (ref.current) ref.current.click(); };   /* HOTFIX 10.11 (12) : Kamera et Galerie passent par la même garde que Dokument (avant : photo perdue en silence dans un groupe) */
  const modeAn = ["task", "rem", "ver", "q"].includes(typ);
  return (
    <>
      <header className="chead" id="chead" style={{ "--c": zeile.farbe }}>
        <button className="ib back" type="button" aria-label={tt("Zurück")} onClick={onZurueck}><Ic n="back" /></button>
        <button type="button" className="who" onClick={() => onRechts("info")} data-anker="team.kopf.info"><Av z={zeile} cls="sm" /><span className="km-min0"><b>{tt(zeile.titel)}</b><small>{untertitel}</small></span></button>
        {pin && <button type="button" className="ib pintog" aria-label={tt("Angeheftete Nachricht")} title={tt("Angeheftete Nachricht")} onClick={pinUmschalten} data-anker="team.pin.umschalten"><Ic n="pin" /></button>}
        {kopfKnopf}
        <button type="button" className="ib km-josan-kopf" aria-label={tt("Wily öffnen")} title={tt("Wily öffnen")} onClick={() => { josanVomKopf(); }} data-anker="team.kopf.josan"><JosanMarke /></button>{/* TEAM CONFORT 2 : visible seulement là où le rond flottant est masqué (kommRahmen.css §59) */}<button type="button" className="ib" aria-label={tt("Suchen")} title={tt("Suchen")} onClick={() => onRechts("search")} data-anker="team.kopf.suchen"><Ic n="search" /></button>
        <button type="button" className="ib" aria-label={tt("Menü")} title={tt("Menü")} aria-haspopup="menu" aria-expanded={!!kopfMenue} onClick={(e) => { const a = e.currentTarget; setKopfMenue((x) => (x ? null : a)); }} data-anker="team.kopf.menue"><Ic n="dots" /></button>
      </header>
      {attMenue && <Menue anker={attMenue} label="Anhängen" art="anhang" onZu={() => setAttMenue(null)} punkte={[   /* HOTFIX 10.11 (Proprietaire : « comme WhatsApp ») : ronds de couleur, nom dessous */
        ...(anhangOk ? [{ k: "datei", i: "doc", l: "Dokument", tun: () => anhaengen(dateiRef) },   /* 18.11 HOTFIX (R9 M6) : dans un groupe, le client ne porte pas la pièce (GRUPPE_ANHANG_SERVER = false) — Dokument / Kamera / Galerie n'y sont plus proposés (clic sans effet ni mot) ; « Anforderung » reste */
        { k: "kamera", i: "cam", l: "Kamera", tun: () => anhaengen(kameraRef) },
        { k: "galerie", i: "photo", l: "Galerie", tun: () => anhaengen(bildRef) }] : []),
        ...(onAnforderung ? [{ k: "anforderung", i: "req", l: "Anforderung an Mitarbeiter", tun: () => onAnforderung() }] : [])]} />}
      {kopfMenue && <Menue anker={kopfMenue} onZu={() => setKopfMenue(null)} punkte={[
        { k: "info", i: "info", l: istGruppe ? "Gruppeninfo" : "Kontaktinfo", tun: () => onRechts("info") }, ...(istGruppe && onVerwalten ? [{ k: "umbenennen", i: "edit", l: "Name & Gruppenbild ändern", tun: onVerwalten }] : []),   /* KOMM-12 (Proprietaire) : la même fenêtre porte le NOM et la PHOTO du groupe — le libellé le dit */
        { k: "suchen", i: "search", l: "Suchen", tun: () => onRechts("search") },
        ...(umfrageNeu && !sperre ? [{ k: "umfrage", i: "poll", l: "Umfrage erstellen", tun: () => onRechts("umfrage") }] : []),
        ...kopfMehr,   /* KOMM-12 ③ : stummschalten, Gruppe verlassen … (le parent décide selon le fil et les droits) */
        { k: "schliessen", i: mobil ? "back" : "x", l: "Chat schließen", tun: mobil ? onZurueck : onSchliessen }]} />}
      <div id="pinned" data-zu={pinZu || undefined}>{pin && <button type="button" className="pinbar" data-anker="team.pin" onClick={() => { const el = msgsRef.current && msgsRef.current.querySelector('[data-m="' + pin.id + '"]'); if (el) el.scrollIntoView({ block: "center" }); }}>
        <Ic n="pin" /><span><b className="pinwer km-halbfett">{pin.name}:</b> {ohneZeichen(pin.text)}</span></button>}
        {pin && <button type="button" className="ib pinzu" aria-label={tt("Einklappen")} title={tt("Einklappen")} onClick={() => setPinZu("ja")} data-anker="team.pin.zu"><Ic n="x" /></button>}</div>
      <div className="msgs" id="msgs" aria-live="polite" ref={msgsRef} onScroll={(e) => { const b = e.currentTarget; setUnten(b.scrollHeight - b.scrollTop - b.clientHeight < 140); }}>
        <div className="sys"><Ic n="lock" />{sys}</div>
        {!eintraege.length && <div className="welcome km-willkommen"><Av z={zeile} cls="lg" /><b>{tt(zeile.titel)}</b><span /></div>}
        {eintraege.map((e, i) => e.tag
          ? <div key={"t" + i} className="daypill">{tt(e.tag)}</div>
          : [i === erstNeu && <div key={"u" + i} className="unreadbar" data-anker="team.ungelesen"><span>{nNeu + " " + tt(nNeu === 1 ? "ungelesene Nachricht" : "ungelesene Nachrichten")}</span></div>, <Blase key={e.m.id || i} e={e} nurLesen={!kannSchreiben} faden={zeile.id} toast={toast} istGruppe={istGruppe} busy={busy} onReagieren={onReagieren} onAntwort={onAntwort} onErledigt={onErledigt} onAnheften={onAnheften} onZusagen={onZusagen} angeheftet={!!pin && pin.id === e.m.id} onAbstimmen={onAbstimmen} onUmfrageEnde={onUmfrageEnde}
              reaktOffen={reakt === e.m.id} onReaktMenu={() => setReakt((x) => (x === e.m.id ? null : e.m.id))} onZitieren={zitatOk && kannSchreiben ? (roh) => { const z = zitatVon(roh); if (!z) return; setZitat(z); if (taRef.current) taRef.current.focus(); } : null} zitatVon={zitatVon} onRuecknahme={onRuecknahme} onLoeschen={kannSchreiben ? onLoeschen : null} onEntfernen={onEntfernen} onKopieren={onKopieren} onWeiterleiten={onWeiterleiten} onInfo={onInfo} onProfil={onProfil} fotoVon={fotoVon} onBearbeiten={onBearbeiten && kannSchreiben ? (roh) => { setBearb({ roh, alt: textVon(roh), entwurf: bearb ? bearb.entwurf : text }); setZitat(null); setTyp("msg"); setText(textVon(roh)); setTimeout(() => { const t = taRef.current; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); grow(); } }, 0); } : null} onAlsAufgabe={onAlsAufgabe} onWily={onWily ? (m) => onWily(m, eintraege, kannSchreiben && !sperre) : null} quellen={quellen} />])}
        {oben}   {/* 10.11 KOMM-12 : la carte d'anniversaire, sous les derniers messages (le fil s'ouvre en bas) */}
      </div>
      <button className="down" id="down" ref={downRef} aria-label={tt("Nach unten")} hidden={unten} onClick={() => { const b = msgsRef.current; if (b) b.scrollTop = b.scrollHeight; }}><Ic n="down" /></button>
      {sperre ? <form className="comp" id="form" ref={formRef} autoComplete="off" onSubmit={(e) => e.preventDefault()}><div className="cbar lockbar"><Ic n="lock" />{sperre}</div></form>
        : <form className="comp" id="form" ref={formRef} autoComplete="off" data-typen={typenAuf ? "auf" : undefined} onSubmit={(e) => { e.preventDefault(); senden(); }}>
        <div className="types" id="typeRow" ref={ueberlaufRef(typeRef)} role="group" aria-label={tt("Art der Nachricht")} hidden={!!bearb}>
          {ORDER.map((k) => {   /* 09.11 · Vollbild ⑦ (capture de prod de Proprietaire) : une sorte non permise dans ce chat est ABSENTE, pas grisée */
            if (!arten.includes(TY[k].art)) return null;
            return <button key={k} type="button" aria-pressed={typ === k}
              onClick={() => setTyp(k)}><Ic n={TY[k].i} />{tt(TY[k].l)}</button>;
          })}
          {dringendOk && <button type="button" className="urgb" aria-pressed={dringend} onClick={() => setDringend((x) => !x)}><Ic n="warn" />{tt("Dringend")}</button>}{bestOk && <button type="button" aria-pressed={best} onClick={() => setBest((x) => !x)} data-anker="team.gruppe.mitbest"><Ic n="checks" />{tt("Mit Lesebestätigung")}</button>}
          {(anhangOk || onAnforderung) && <button type="button" className="typanh" aria-haspopup={onAnforderung ? "menu" : undefined} onClick={(e) => { if (!onAnforderung) { anhaengen(); return; } const a = e.currentTarget; setAttMenue((x) => (x ? null : a)); }} data-anker="team.anhang.typen"><Ic n="plus" />{tt("Anhang")}</button>}
        </div>
        <div className="cbar km-bearb-bar" hidden={!bearb} data-anker="team.bearbeiten.band">{bearb && <><span className="thumb"><Ic n="edit" /></span><span className="km-fuell km-min0"><b className="km-halbfett">{tt("Nachricht bearbeiten")}</b> <small>{bearb.alt}</small></span><button type="button" className="ib" aria-label={tt("Bearbeiten abbrechen")} title={tt("Bearbeiten abbrechen")} onClick={bearbAbbrechen} data-anker="team.bearbeiten.abbrechen"><Ic n="x" /></button></>}</div>
        <div className="cbar" id="replyBar" hidden={!zitat} data-anker="team.zitat.band">{zitat && <><span className="thumb"><Ic n="reply" /></span><span className="km-fuell km-min0"><b className="km-halbfett">{tt("Antwort an")} {zitat.name}</b> <small>{zitat.text}</small></span><button type="button" className="ib" aria-label={tt("Antwort abbrechen")} onClick={() => setZitat(null)}><Ic n="x" /></button></>}</div>
        <div className="cbar" id="attBar" hidden={!datei}>{datei && <><span className="thumb"><Ic n="doc" /></span><span className="km-fuell km-min0"><b className="km-halbfett">{datei.name}</b></span>
          <button type="button" className="ib" aria-label={tt("Anhang entfernen")} onClick={() => setDatei(null)}><Ic n="x" /></button></>}</div>
        <div className="cbar mode" id="modeBar" hidden={!modeAn}>
          {(typ === "task" || typ === "rem") && <label className="sel"><Ic n="clockt" /><JosanWahl aria-label={tt("Fällig")} value={due} onChange={(e) => setDue(e.target.value)} data-anker="team.modus.faellig">{DUES.map((d) => <option key={d} value={d}>{tt(d)}</option>)}</JosanWahl></label>}{(typ === "task" || (typ === "rem" && fuerMichOk)) && <label className="sel km-zeit"><Ic n="clockt" /><ZeitFeld value={zeit} onChange={(e) => setZeit(e.target.value)} aria-label={tt("Uhrzeit")} title={tt(typ === "task" ? "Uhrzeit (sonst 23:59)" : "Uhrzeit (sonst 08:00)")} data-anker="team.modus.zeit" /></label>}{typ === "rem" && fuerMichOk && <button type="button" className="km-fuermich" aria-pressed={fuerMich} onClick={() => setFuerMich((x) => !x)} data-anker="team.modus.fuermich"><Ic n="person" />{tt("Für mich")}</button>}
          {typ === "q" && <><span className="mt"><Ic n="q" />{tt("Antworten")}</span>
            {antw.map((a, i) => <label key={i} className="sel km-antw"><input value={a} maxLength={40} placeholder={tt("Antwort") + " " + (i + 1)} aria-label={tt("Antwort") + " " + (i + 1)} onChange={(e) => antwSetzen(i, e.target.value)} data-anker={"team.frage.antwort." + i} />
              {antw.length > 2 && <button type="button" className="ib" aria-label={tt("Antwort entfernen")} onClick={() => setAntw((l) => l.filter((_, j) => j !== i))} data-anker={"team.frage.weg." + i}><Ic n="x" /></button>}</label>)}
            {antw.length < ANTWORTEN_MAX && <button type="button" className="sel" onClick={() => setAntw((l) => [...l, ""])} data-anker="team.frage.mehr"><Ic n="plus" />{tt("Antwort")}</button>}</>}
          {typ === "ver" && <label className="sel"><Ic n="site" /><JosanWahl aria-label={tt("Baustelle")} value={ref} onChange={(e) => setRef(e.target.value)} data-anker="team.modus.baustelle"><option value="">{tt("Baustelle wählen")}</option>{kandidaten.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</JosanWahl></label>}
          {extra && <><span className="km-fuell" /><button type="button" className="ib" aria-label={tt("Zurücksetzen")} onClick={zuruecksetzen}><Ic n="x" /></button></>}
        </div>
        <ChatDiktatZeile d={dikt} text={text} /><div className="crow" id="crow" ref={crowRef}>
          <button type="button" className="ib typtog" aria-expanded={typenAuf} aria-pressed={!!extra} aria-label={tt("Art der Nachricht")} title={tt("Art der Nachricht")}
            onClick={() => setTypenAuf((x) => !x)} data-anker="team.typen.umschalten"><Ic n="plus" /></button>
          {(anhangOk || onAnforderung) && <button type="button" className="ib" id="attBtn" aria-expanded={!!attMenue} aria-haspopup={onAnforderung ? "menu" : undefined} aria-label={tt("Anhängen")} title={tt("Anhängen")}
            onClick={(e) => { const a = e.currentTarget; setAttMenue((x) => (x ? null : a)); }} data-anker="team.anhang"><Ic n="clip" /></button>}
          {!hat && anhangOk && <button type="button" className="ib" id="camBtn" aria-label={tt("Kamera")} title={tt("Kamera")} onClick={() => anhaengen(kameraRef)} data-anker="team.kamera"><Ic n="cam" /></button>}
          <button type="button" className="ib" id="emoBtn" aria-expanded={pop === "emoji"} aria-label={tt("Emoji")} title={tt("Emoji")} onClick={() => setPop((p) => (p === "emoji" ? "" : "emoji"))}><Ic n="smile" /></button>
          <div className="field"><textarea id="text" ref={taRef} rows={1} placeholder={platzhalter} aria-label={tt("Nachricht")} value={text}
            onChange={(e) => { setText(e.target.value); grow(); }}
            onKeyDown={(e) => { if (e.key === "Escape" && bearb) { e.preventDefault(); bearbAbbrechen(); return; } if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (hat || bearb) senden(); } }} /></div><ChatDiktatKnopf d={dikt} klasse="ib" zu={busy} />{/* rev P097-5 : Entrée sur une saisie vide fait comme le bouton désactivé : rien */}
          {bearb && <button type="button" className="ib go" id="go" aria-label={tt("Änderung speichern")} disabled={busy || !text.trim() || bearbMax} title={busy ? tt("Wird gespeichert …") : !text.trim() ? tt("Erst eine Nachricht eingeben") : bearbMax ? tt("Text zu lang") : tt("Änderung speichern")} onClick={senden} data-anker="team.bearbeiten.speichern"><Ic n="check" /></button>}
          {bearb ? null : <>{!hat && onAudio ? <KommAudioAufnahme onAufnahme={onAudio} /> : <button type="button" className="ib go" id="go" aria-label={tt(hat ? "Senden" : "Sprachnachricht aufnehmen")} disabled={busy || !hat} title={busy ? tt("Wird gesendet …") : !hat ? tt("Erst eine Nachricht eingeben") : ""} onClick={senden}><Ic n={hat ? "send" : "mic"} /></button>}</>}
        </div>
        <div className="pop emojis" id="emojiPop" hidden={pop !== "emoji"}>{EMO.map((x) => <button key={x} type="button" onClick={() => { setText((t) => t + x); setPop(""); }}>{x}</button>)}</div>
        <input type="file" id="file" hidden ref={dateiRef} onChange={(e) => { setDatei((e.target.files && e.target.files[0]) || null); e.target.value = ""; }} />
        <input type="file" hidden accept="image/*" capture="environment" ref={kameraRef} onChange={(e) => { setDatei((e.target.files && e.target.files[0]) || null); e.target.value = ""; }} data-anker="team.kamera.datei" />
        <input type="file" hidden accept="image/*" ref={bildRef} onChange={(e) => { setDatei((e.target.files && e.target.files[0]) || null); e.target.value = ""; }} data-anker="team.galerie.datei" />
      </form>}
    </>
  );
}

/** E14 : le texte riche d'une bulle (fmt de la palette), en éléments React. */
function Reich({ text }) {
  return textTeile(text).map(([t, x], i) => (t === "a" ? <a key={i} href={x} target="_blank" rel="noopener noreferrer">{x}</a>
    : t === "mention" ? <span key={i} className="mention">{x}</span>
    : t ? createElement(t, { key: i }, x) : x));
}

/** Une bulle : le gabarit de msgHtml (sender, label, txt, subl, meta, qr, reacts). */
function Blase({ e, faden = "", istGruppe, busy, onReagieren, onAntwort, onErledigt, reaktOffen, onReaktMenu, onAnheften = null, onZusagen = null, angeheftet = false, onAbstimmen = null, onUmfrageEnde = null, nurLesen = true, toast = null, onZitieren = null, zitatVon = zitatBauen, onRuecknahme = null, onAlsAufgabe = null, quellen = null, onLoeschen = null, onEntfernen = null, onKopieren = null, onWeiterleiten = null, onInfo = null, onBearbeiten = null, onProfil = null, fotoVon = null, onWily = null }) {
  const { m, mein, first } = e;
  const profilZu = !mein && istGruppe && onProfil ? onProfil(m) : null;
  const senderFoto = !mein && istGruppe && fotoVon ? fotoVon(m) : null;   // HOTFIX 10.11 : la photo du profil de l'app   // HOTFIX 10.11 (Proprietaire) : le nom dans un groupe mène à son profil
  const wl = weiterLesen(m.text);   // KOMM-12 ④ : un message transféré porte la marque en première ligne — on l'affiche en étiquette
  const ty = m.verweis && m.text ? "msg" : tyVonArt(m.art);
  const reacts = m.reacts || [];
  const summe = reacts.reduce((s, r) => s + r.zahl, 0);
  if (m.zurueckgezogen) return (
    <div className={"m " + (mein ? "me " : "") + (first ? "first" : "")} data-m={m.id}><div className="bub">
      {!mein && first && istGruppe && <div className="sender" style={{ "--nc": m.nc }}>{m.name}</div>}
      <span className="txt del"><em>{tt("Gelöscht")}</em></span><span className="meta">{uhr(m.ts)}</span></div></div>);
  return (
    <div className={"m " + (mein ? "me " : "") + (first ? "first " : "") + (reacts.length ? "has-r" : "")} data-eintrag={zeileFuer(faden, m.id)} data-m={m.id} {...langDruck(onReaktMenu)}>
      {!mein && istGruppe && <span className="gav">{first && (profilZu ? <button type="button" className={"av xs km-sender-av" + (senderFoto ? " km-av-foto" : "")} style={senderFoto ? { "--ab": m.ac, backgroundImage: "url(" + senderFoto + ")" } : { "--ab": m.ac }} onClick={profilZu} aria-label={tt("Profil öffnen") + " · " + m.name} data-anker="team.sender.av">{m.ini}</button> : <PersonAv foto={senderFoto} ab={m.ac} ini={m.ini} cls="xs" label={m.name} />)}</span>}
      <div className={"bub " + (m.dringend ? "urgent" : "")} style={!mein && istGruppe ? { "--c": m.nc } : undefined}>
        <button type="button" className="chev" aria-label={tt("Nachrichtenmenü")} onClick={onReaktMenu}><Ic n="chev" /></button>
        {!mein && first && istGruppe && (profilZu
          ? <button type="button" className="sender km-sender-link" style={{ "--nc": m.nc }} onClick={profilZu} title={tt("Profil öffnen")} data-anker="team.sender.profil">{m.name}{m.rolle && <small>{tt(m.rolle)}</small>}</button>
          : <div className="sender" style={{ "--nc": m.nc }}>{m.name}{m.rolle && <small>{tt(m.rolle)}</small>}</div>)}
        {(ty !== "msg" || m.dringend) && <div className="label">{ty !== "msg" && <><Ic n={TY[ty].i} />{tt(TY[ty].l)}</>}{m.dringend && <span className="urg">{ty !== "msg" ? "· " : ""}{tt("Dringend")}</span>}</div>}
        {m.roh && m.roh.zitat && <div className="km-zitat" data-anker="team.zitat" data-weg={m.roh.zitat.weg ? "ja" : undefined}><b>{m.roh.zitat.name}</b><span>{m.roh.zitat.weg ? tt(m.roh.zitat.text) : m.roh.zitat.text}</span></div>}{m.datei && <KommAnhang dateiId={m.roh && m.roh.dateiId} name={m.datei.name} ext={m.datei.ext} toast={toast}><Ic n="dl" /></KommAnhang>}{m.anhang && !m.zurueckgezogen && <TeamAnhang ort={m.anhang.ort} id={m.id} a={m.anhang} toast={toast} />}<TonZuWily.Provider value={onWily && !mein ? (text) => onWily({ ...m, roh: {}, text }) : null}>{m.roh && m.roh.art === "audio" && m.roh.audio && <KommAudioBlase audio={m.roh.audio} />}</TonZuWily.Provider>
        {m.event && <div className="event"><span className="cal"><b>{m.event.monat}</b><span>{m.event.tag}</span></span><span className="t"><b>{m.event.titel}</b><small>{m.event.zeile}</small><br /><small>{m.event.zusagen}</small></span></div>}
        {m.verweis && !m.text && <VerweisKnopf v={m.verweis} quellen={quellen} />}
        {ty === "task" && !mein
          ? <label className={"todo " + (m.erledigt ? "done" : "")}><input type="checkbox" checked={!!m.erledigt} disabled={busy || m.erledigt || !m.aufgabeId} aria-label={tt("Erledigt")} onChange={() => onErledigt(m.roh)} /><span className="txt">{m.text}</span></label>
          : m.text ? <span className="txt">{wl.weiter && <span className="km-weiter-marke" data-anker="team.weitergeleitet"><Ic n="fwd" />{tt("Weitergeleitet")}</span>}<Reich text={wl.text} /></span> : null}
        {m.verweis && m.text && <VerweisKnopf v={m.verweis} quellen={quellen} mitText />}
        {(m.due || ((ty === "task" || ty === "rem") && m.erledigt)) && <div className="subl">{m.due && <span className="due"><Ic n="clockt" />{m.due}</span>}{(ty === "task" || ty === "rem") && m.erledigt && <span className="km-ok"><Ic n="check" />{tt("Erledigt")}</span>}</div>}
        {ty === "q" && m.antwort && <div className="answers"><div><b>{tt("Antwort")}:</b> {m.antwort}</div></div>}
        <span className="meta">{m.bearbeitet && <span className="km-bearbeitet" data-anker="team.bearbeitet">{tt("Bearbeitet")}</span>}{m.wartet ? <span role="status" data-anker="team.wartet">{m.wartetFehler ? tt("Nicht gesendet") + ": " + tt(m.wartetFehler) + " " : tt("wartet auf Netz") + " · "}</span> : null}{m.wartetFehler ? <button type="button" style={{ border: 0, background: "none", color: "inherit", fontFamily: "inherit", fontSize: "inherit", textDecoration: "underline", minHeight: 44 }} onClick={() => kanalWarten.verwerfen(m.id)}>{tt("Entfernen")}</button> : uhr(m.ts)}{mein && m.stand && <Tick stand={m.stand} />}</span>
        {ty === "q" && !mein && !m.antwortGesehen && (m.optionen || []).length > 0 && <div className="qr">{m.optionen.map((o) => <button key={o} type="button" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => onAntwort(m.roh, o)}>{o}</button>)}</div>}
        {m.best && m.best.art === "offen" && <div className="qr"><button type="button" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => onErledigt(m.roh, "bestaetigen")} data-anker="team.gruppe.bestaetigen"><Ic n="check" />{tt("Gelesen und verstanden — bestätigen")}</button></div>}
        {m.best && m.best.art !== "offen" && <div className="subl"><span className="km-ok"><Ic n="check" />{m.best.art === "erledigt" ? tt("Bestätigt") : m.best.zahl + " " + tt("Bestätigungen")}</span></div>}
        {ty === "rem" && m.erledigbar && <div className="qr"><button type="button" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => onErledigt(m.roh, m.erledigbar)} data-anker="team.erinnerung.erledigt"><Ic n="check" />{tt("Als erledigt markieren")}</button></div>}
        {m.poll && <div className="poll" data-anker="team.umfrage"><div className="q">{m.poll.frage}</div>
          <div className="h"><Ic n="poll" />{tt(m.poll.geschlossen ? "Umfrage beendet" : m.poll.mehrfach ? "Wähle eine oder mehrere Optionen" : "Wähle eine Option")}</div>
          {m.poll.optionen.map((o, i) => <button key={i} type="button" className={"opt" + (o.mein ? " mine" : "")} disabled={busy || m.poll.geschlossen || !onAbstimmen} title={m.poll.geschlossen ? tt("Umfrage beendet") : !onAbstimmen ? tt("Nur Ansicht — abstimmen nicht möglich") : busy ? tt("Wird gespeichert …") : ""} aria-pressed={o.mein}
            onClick={() => onAbstimmen(m.roh, i)} data-anker={"team.umfrage.option." + i}><span className="r" /><span>{o.t}</span><span className="c">{o.n}</span><span className="bar"><i style={{ "--w": o.pct + "%" }} /></span></button>)}</div>}
        {m.poll && m.poll.eigene && !m.poll.geschlossen && onUmfrageEnde && <div className="qr"><button type="button" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => onUmfrageEnde(m.roh)} data-anker="team.umfrage.ende"><Ic n="check" />{tt("Umfrage beenden")}</button></div>}
        {m.event && <div className="qr"><button type="button" disabled={busy || !onZusagen || m.event.abgesagt} title={m.event.abgesagt ? tt("Termin abgesagt") : !onZusagen ? tt("Nur Ansicht — zusagen nicht möglich") : busy ? tt("Wird gespeichert …") : ""} onClick={() => onZusagen(m.roh)} data-anker="team.termin.zusagen">{m.event.meine ? tt("Zugesagt ✓") : tt("Zusagen")}</button></div>}
        {reacts.length > 0 && <div className="reacts">{reacts.map((r) => <button key={r.emoji} type="button" title={r.namen && r.namen.length ? r.namen.join(", ") : undefined} onClick={() => onReagieren && onReagieren(m.roh, r.emoji)}>{r.emoji}</button>)}{summe > 1 && <b>{summe}</b>}</div>}
      </div>
      {onReagieren && <button type="button" className="react-btn" aria-label={tt("Reagieren")} onClick={onReaktMenu}><Ic n="smile" /></button>}
      {reaktOffen && (onReagieren || onZitieren || (onAnheften && !m.event) || onWily) && <BlasenMenue onZu={onReaktMenu}>
        {onReagieren && <div className="rx">{QUICK.map((x) => <button key={x} type="button" onClick={() => { onReagieren(m.roh, x); onReaktMenu(); }}>{x}</button>)}</div>}
        {onWily && kannWily(m, mein) && <button type="button" className="mi" onClick={() => { onWily(m); onReaktMenu(); }} data-anker="team.wily-beauftragen"><JosanMarke />{tt("Wily damit beauftragen")}</button>}{onAnheften && !m.event && !m.poll && <button type="button" className="mi" onClick={() => { onAnheften(m.roh, !angeheftet); onReaktMenu(); }} data-anker="team.anheften"><Ic n="pin" />{tt(angeheftet ? "Lösen" : "Anheften")}</button>}{onZitieren && m.roh && !m.zurueckgezogen && zitatVon(m.roh) && <button type="button" className="mi" onClick={() => { onZitieren(m.roh); onReaktMenu(); }} data-anker="team.antworten"><Ic n="reply" />{tt("Antworten")}</button>}{onBearbeiten && mein && m.bearbeitbar && m.roh && <button type="button" className="mi" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => { onBearbeiten(m.roh); onReaktMenu(); }} data-anker="team.bearbeiten"><Ic n="edit" />{tt("Bearbeiten")}</button>}{onAlsAufgabe && !mein && m.roh && (q2An() ? alsAufgabeMoeglich(m.roh, { mein }) : m.roh.art === "empfehlung" && !(m.roh.aufgabe && m.roh.aufgabe.id)) && <button type="button" className="mi" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => { onAlsAufgabe(m.roh); onReaktMenu(); }} data-anker="team.als-aufgabe"><Ic n="plus" />{tt("Als Aufgabe übernehmen")}</button>}{onRuecknahme && mein && m.roh && !m.poll && !m.event && !m.zurueckgezogen && <Ruecknahme busy={busy} onOk={(grund) => onRuecknahme(m.roh, grund).then((ok) => { if (ok) onReaktMenu(); })} />}{onLoeschen && mein && m.roh && !m.poll && !m.event && !m.zurueckgezogen && <button type="button" className="mi" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={async () => { onReaktMenu(); if (await bestaetigt("Diese Nachricht für alle löschen?")) onLoeschen(m.roh); }} data-anker="team.loeschen"><Ic n="trash" />{tt("Für alle löschen")}</button>}{onEntfernen && !mein && m.roh && !m.poll && !m.event && !m.zurueckgezogen && <LeitungEntfernen busy={busy} onOk={(grund) => onEntfernen(m.roh, grund).then((ok) => { if (ok) onReaktMenu(); })} />}{m.roh && !m.zurueckgezogen && weiterQuelle(m.roh) && onKopieren && <button type="button" className="mi" onClick={() => { onKopieren(m.roh); onReaktMenu(); }} data-anker="team.kopieren"><Ic n="copy" />{tt("Kopieren")}</button>}{m.roh && !m.zurueckgezogen && weiterQuelle(m.roh) && onWeiterleiten && <button type="button" className="mi" onClick={() => { onWeiterleiten(m.roh); onReaktMenu(); }} data-anker="team.weiterleiten"><Ic n="fwd" />{tt("Weiterleiten")}</button>}{onInfo && mein && m.roh && !m.poll && !m.event && !m.zurueckgezogen && <button type="button" className="mi" onClick={() => { onInfo(m.roh); onReaktMenu(); }} data-anker="team.info"><Ic n="info" />{tt("Info")}</button>}<MarkierenEintrag roh={m.roh} nurLesen={nurLesen} onFertig={onReaktMenu} toast={toast} /><WeiterNachricht m={m} data={quellen && quellen.data} vorher={onReaktMenu} /></BlasenMenue>}
    </div>);
}

/** Un message réel → les champs dont la bulle de la maquette a besoin. */
function blaseDaten(m, { mein, ich, kollege, mitglieder, profile, nurLesen = false }) {
  const name = m.fromName || m.wer || "";
  const schl = em(m.fromId || m.from || name);
  const mit = (mitglieder || []).find((x) => em(x.id) === schl || em(x.email) === em(m.from)) || null;
  const drole = (mit && mit.drole) || ((profile || {})[em(m.from)] || {}).drole || "";
  const datei = m.dateiId ? { id: m.dateiId, name: m.dateiName || "Datei", ext: String((m.dateiName || "").split(".").pop() || "").toUpperCase().slice(0, 4) } : null;
  return {
    id: m.id, ts: m.ts, art: m.art, dringend: !!m.dringend, zurueckgezogen: !!m.zurueckgezogen, roh: m,
    text: m.art === "audio" ? (m.audio ? "" : "🎤 " + tt("Sprachnachricht")) : (m.titel && m.text && m.titel !== m.text ? m.titel + " — " + m.text : (m.titel || m.text || "")),
    name: blasenName(name, mitglieder), rolle: drole ? DROLE_LABEL[drole] || drole : "", nc: nameFarbe(schl), ac: avatarFarbe(schl), ini: initialen(name),
    // KOMM-DESIGN-6 : l'échéance comme la palette (« Freitag », « Morgen »… — fristTag, comme aufgPanel)
    due: m.faellig ? fristTag(m.faellig) : m.sichtbarAb && m.art === "erinnerung" ? fristTag(m.sichtbarAb) : "",
    verweis: m.verweis || null, datei,
    optionen: m.antworten || null, antwort: m.antwort ? m.antwort.wert : "", antwortGesehen: !!(m.antwort && m.antwort.gesehen),
    erledigt: m.art === "erinnerung" ? !!m.erledigt : !!(m.aufgabe && m.aufgabe.status === "erledigt"), aufgabeId: (m.aufgabe && m.aufgabe.id) || null,
    // 260970 (B.k7-s) : « Als erledigt markieren » sur une Erinnerung du groupe — seulement si le serveur rend `erledigt` (gruppeErledigbar).
    erledigbar: mitglieder && gruppeErledigbar(m, { nurLesen }) ? "gruppe" : "",
    reacts: reaktionenListe(m, ich),
    stand: mein ? (mitglieder ? gruppeHaken(m, mitglieder) : kollege ? hakenStand(m, kollege) : null) : null,
  };
}

/** KOMM-DESIGN-10 · le bouton qui masque / démasque le bloc du haut (rail, bandeau Push, recherche, puces, « Archiviert ») :
 *  toujours visible (ligne de titre « Chats », en-tête du fil). Masqué, il porte la somme des compteurs cachés. */
/** KOMM-12 ③ : la question avant un geste qui ne se défait pas (supprimer pour tous, quitter un groupe). */
const profilName = (s) => String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLowerCase();   // HOTFIX 10.11 : comparer deux noms affichés
const bestaetigt = (f) => frage({ titel: tt(f), okLabel: tt("Ja"), abbrechenLabel: tt("Abbrechen"), gefahr: true });   // n°124 : jamais de fenêtre système — la question de la maison (lib/frage.js)
/** 09.11 · KOMM-12 (Proprietaire) : « Neuer Chat » montre TOUS les Mitarbeiter — une recherche, un clic, le fil s'ouvre dans Team. */
function NeuMitarbeiter({ mitarbeiter, onWahl }) {
  const [q, setQ] = useState("");
  const liste = maSuche(mitarbeiter, q);
  return <section className="km-neu-ma" data-anker="team.neu.mitarbeiter" aria-label={tt("Mitarbeiter")}>   {/* dans la MÊME liste que les collègues : un seul défilement */}
    <div className="km-neu-ma-kopf"><b>{tt("Mitarbeiter")}</b><small>{liste.length}</small></div>
    <label className="search"><Ic n="search" /><input placeholder={tt("Mitarbeiter suchen")} aria-label={tt("Mitarbeiter suchen")} value={q} onChange={(e) => setQ(e.target.value)} data-anker="team.neu.mitarbeiter.suche" /></label>
    <div className="km-neu-ma-liste">{liste.map((m) => (
      <button key={m.id} type="button" className="row" onClick={() => onWahl(m)} data-anker={"team.neu.ma." + m.id}><span className="av" style={{ "--ab": avatarFarbe(m.id) }}>{initialen(m.name)}</span>
        <span className="body"><span className="l"><span className="nm">{m.name}</span></span><span className="l"><span className="pv">{tt("Mitarbeiter")}{m.funktion ? " · " + m.funktion : ""}</span></span></span></button>))}
      {!liste.length && <div className="empty-l">{tt("Kein Mitarbeiter gefunden")}</div>}</div>
  </section>;
}

function KopfKnopf({ zu, onUmschalten, summe, rot, wo, andere = 0, andereRot = false }) {
  const l = tt(zu ? "Bereiche einblenden" : "Bereiche ausblenden");
  return (
    <button type="button" className="ib km-kopfknopf" aria-expanded={!zu} aria-controls="rail km-kopf" aria-label={(zu && summe ? l + " · " + summe : l) + (zu && andere > 0 ? " · " + tt("Mehr offen in den anderen Bereichen") : "")} title={l}
      onClick={onUmschalten} data-anker={"team.kopf.umschalten." + wo}>
      <Ic n="down" />{zu && summe > 0 && <span className={"km-kopfzahl" + (rot ? " urg" : "")} data-anker="team.kopf.zahl">{summe}</span>}{zu && andere > 0 && <span className={"km-kopfpunkt" + (andereRot ? " urg" : "")} title={tt("Mehr offen in den anderen Bereichen")} data-anker="team.kopf.punkt" />}
    </button>);
}

/** La hauteur : de son bord haut au bas de la fenêtre (l'iframe de la maquette : 100dvh − l'en-tête).
 *  Rend aussi `mobil` : la requête `mq` de la maquette ((max-width:720px),(max-height:520px) and (max-width:1000px)),
 *  mesurée sur le conteneur comme elle l'était sur l'iframe. */
function useResthoehe(ref, ansicht = "list") {   // KOMM-DESIGN-4 : `ansicht` — sous 390 px, ouvrir un fil retire la bande d'onglets (kommRahmen.css) : on remesure
  const [mobil, setMobil] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return undefined;
    const mess = () => {
      // MJ-K1 (C.rel-dt qnxr) : Team déborde de .content d'autant que son padding (qui change avec la largeur : 26, 14, 10 px…) ;
      // une marge fixe plus grande était rognée par l'overflow-x:clip de .content. La marge suit le padding mesuré.
      const c = el.parentElement && el.closest(".content");
      if (c) { const cs = getComputedStyle(c); el.style.marginLeft = -parseFloat(cs.paddingLeft || 0) + "px"; el.style.marginRight = -parseFloat(cs.paddingRight || 0) + "px"; }
      const top = el.getBoundingClientRect().top + window.scrollY;
      // Une barre fixe en bas de l'app (navigation du téléphone) ne doit pas recouvrir la saisie.
      let unten = window.innerHeight;
      const x = typeof document.elementFromPoint === "function" ? document.elementFromPoint(window.innerWidth / 2, window.innerHeight - 2) : null;
      for (let e = x; e && e !== document.body; e = e.parentElement) {
        if (el.contains(e)) break;
        if (getComputedStyle(e).position === "fixed") { unten = Math.min(unten, e.getBoundingClientRect().top); break; }
      }
      // MJ-K3 (C.rel-dt qnxr) : en paysage bas (667×375, 844×390), le plancher de 420 px dépassait la fenêtre ; la page défilait
      // jusqu'à la saisie et l'en-tête du fil (←) passait sous la barre collante du haut. Le plancher tient sous cette barre.
      let oben = 0;
      const k = typeof document.elementFromPoint === "function" ? document.elementFromPoint(window.innerWidth / 2, 1) : null;
      for (let e = k; e && e !== document.body; e = e.parentElement) {
        if (el.contains(e)) break;
        const p = getComputedStyle(e).position;
        if (p === "fixed" || p === "sticky") { oben = Math.max(0, e.getBoundingClientRect().bottom); break; }
      }
      const h = Math.max(Math.min(420, unten - oben), unten - top);
      // KOMM-DESIGN-7 · K1/K2 (C.rel-css) : en une colonne, une LISTE (pas le fil) dans moins de 520 px de reste (320×568, paysage bas)
      // ne tient pas dans une boîte fixe (Chats 96 px, Anträge 26 px) : la boîte devient fluide (au moins h, la page défile) et garde en
      // bas la place de la barre fixe du téléphone et du bouton Josan (--km-unten), pour que la dernière ligne reste atteignable.
      const breite = el.clientWidth;
      const fluid = ansicht !== "thread" && unten - top < 520 && (breite <= 720 || (h <= 520 && breite <= 1000));
      if (fluid) {
        let frei = window.innerHeight - unten;
        const jk = document.querySelector('[data-anker="josan-knopf"]');
        if (jk && getComputedStyle(jk).display !== "none") { const j = jk.getBoundingClientRect(); if (j.width > 0) frei = Math.max(frei, Math.ceil(window.innerHeight - j.top) + 8); }
        el.style.height = ""; el.style.minHeight = h + "px"; el.style.setProperty("--km-unten", frei + "px"); el.dataset.fluid = "1";
      } else {
        el.style.minHeight = ""; el.style.height = h + "px"; el.style.removeProperty("--km-unten"); delete el.dataset.fluid;
      }
      // un fil ouvert qui tient dans la fenêtre : la page se cale pour le montrer entier, sous la barre du haut
      if (ansicht === "thread") {
        const r = el.getBoundingClientRect();
        if (h <= unten - oben + 1 && (r.top < oben - 1 || r.bottom > unten + 1)) window.scrollBy({ top: Math.round(r.top - oben), behavior: "instant" });
      }
      const w = el.clientWidth;
      setMobil(w <= 720 || (h <= 520 && w <= 1000));
    };
    mess();
    window.addEventListener("resize", mess); const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => window.requestAnimationFrame(mess)) : null; if (ro) ro.observe(document.body);   // 11.11 (P027-3) : das Band « Kein Netz » kommt und geht — neu messen
    return () => { window.removeEventListener("resize", mess); if (ro) ro.disconnect(); };
  }, [ref, ansicht]);
  return mobil;
}

// HOTFIX Team CSS 11.11 · point 3 (Proprietaire, capture d'Aufgaben : volet droit « Wähle einen Chat aus » vide, liste serrée) : ces
// rubriques n'ouvrent RIEN dans la colonne du fil (Aufgaben, Anträge, Anforderungen mènent à leurs écrans) — au bureau la liste
// prend toute la largeur (kommRahmen.css, data-ohne-faden), le fil d'avant ne reste plus à côté sans rapport.
const OHNE_FADEN = ["aufg", "antr", "outbox", "outboxVerwalten", "bell"];   // 11.11 M2.hotfix-team-css : « bell » (Meldungen) n'ouvre rien dans la colonne du fil non plus — MitteilungenPanel ne rend que la colonne gauche (l. 1099), et ouvrir une Meldung passe par oeffnen(), qui repasse le panneau à « chats » (l. 943) : la colonne revient d'elle-même.
const MARKE_KEY = "komm.team.ungelesen-markiert";
const WAND_KEY = "komm.team.wand";
// 09.11 · KOMM-12 (Proprietaire) : un fond PAR conversation, de CET appareil ; sans choix, le fond général (Einstellungen)
const FADEN_WAND_KEY = "komm.team.wand.faden";
function fadenWandLesen(k = FADEN_WAND_KEY) { try { const o = JSON.parse(window.localStorage.getItem(k) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch { return {}; } }
function wandLesen(k = WAND_KEY) { try { const w = window.localStorage.getItem(k); return WALLS.includes(w) ? w : WALLS[0]; } catch { return WALLS[0]; } }
function markeLesen(k = MARKE_KEY) { try { const a = JSON.parse(window.localStorage.getItem(k) || "[]"); return new Set(Array.isArray(a) ? a.map(String) : []); } catch { return new Set(); } }
function markeSchreiben(s, k = MARKE_KEY) { try { window.localStorage.setItem(k, JSON.stringify([...s])); } catch { /* stockage indisponible : la marque vit pour la séance */ } }
 /** rev P067-1 : die Props des Schwarzen Bretts, wenn App sie nicht reicht — dieselbe Regel wie MsgsView (App.jsx:13765) : Name nie die Adresse, Rechte = stammdaten.schreibrechte. */ function antrSchalterEin() { try { return schalterAn(ANTR_SCHALTER); } catch { return false; } } function antrSchalterWert() { try { const k = readFromKarte(); return k && typeof k === "object" && typeof k[ANTR_SCHALTER] === "string" ? k[ANTR_SCHALTER] : ""; } catch { return ""; } }   /* 12.11 Anträge « eigene » */ function brettPropsEigen({ ich, dispoProfiles, data, mitarbeiter, toast }) { const drole = (ich && ich.drole) || "", n = (ich && ich.name) || "", rechte = (data && data.stammdaten && data.stammdaten.schreibrechte) || null; const dl = dispoLeser({ email: (ich && ich.email) || "", name: n, drole }, { dispoProfile: dispoProfiles }); const ma = (data && data.stammdaten && data.stammdaten.mitarbeiter) || mitarbeiter || []; return { leser: { istDispo: true, drole, id: dl.id, frueher: dl.frueher, name: (n && !/\S+@\S+/.test(n) ? n : "") || DROLE_LABEL[drole] || "Disposition", schreibRechte: rechte }, darfVerwalten: darfSchreiben("anschlaege", drole, rechte), gesamtMitarbeiter: ma.length, toast, empfaengerQuellen: { mitarbeiter: ma, droles: ["master", ...DROLE_ORDER], istSakra: (m) => isSakraFn(m && m.funktion), dispoProfile: dispoProfiles } }; }
export default function KommTeam({ ich, nurLesen = false, dispoProfiles, setDispoProfiles = null, dispoMsgs, praesenz, onListe = () => {}, toast, go, data = null, showroom = null, darfTodos = false, aufgabenIch = null, mitarbeiter = [], start: startRoh = "", glockeWer = null, antraege = null, ichAkte = null, panelStart = "chats", week = null, ziel = null, postIch = null, anfr = null, anfrAuf = 0, msgs = null, setMsgs = null, themen = undefined, ansichten = null, lnState = null, brettProps: brettPropsApp = null, fokusKonvId = null, onFokusVerbraucht = null, faden: fadenVonAussen = "" }) {   // fadenVonAussen (JUMEAU-2, 25.12, zwilling:team_1225) : Team steht neben der Stadt und zeigt gleich diesen Faden ; postIch : l'identité Dispo (dispoIch) avec laquelle on répond à un fil MA → Abteilung, comme l'ancien écran
  const rahmen = useRef(null); useEffect(() => () => ENTWURF.clear(), []); const alleTkAn = alleTestkontoAn(); const alleTk = alleTestkontoSperre({ an: alleTkAn, email: ich && ich.email });   /* 18.11 HOTFIX Alle/Testkonto */ const alleSehen = (() => { try { return karteAn(ALLE_SEHEN_SCHALTER); } catch { return false; } })(); const antrLeser = alleSehen && !antraegeHeuteSichtbar(ansichten);   /* 17.11 komm:alle_sehen : un profil sans « antr » LIT (tausch entier, urlaub en dates) et ne décide rien */ const antrSicht = antraegeSichtbar(ansichten, antrSchalterEin()) || alleSehen; const eigenAntr = { maId: (ichAkte && ichAkte.id) || "", name: (ichAkte && ichAkte.name) || (ich && ich.name) || "" }; const antraegeHier = antrLeser ? antraegeFuerAlle(antraege, (a) => (antraegeEigene([a], eigenAntr) || []).length > 0) : antraegeNurEigene(ansichten, antrSchalterWert()) ? antraegeEigene(antraege, eigenAntr) : antraege;   /* 12.11 : sous « eigene », un profil sans « antr » ne voit que ses demandes */ const brettProps = useMemo(() => brettPropsApp || brettPropsEigen({ ich, dispoProfiles, data, mitarbeiter, toast }), [brettPropsApp, ich, dispoProfiles, data, mitarbeiter, toast]);   // rev P067-1 : ohne Props von App baut Team den Leser selbst (Regel von App.jsx:13765)
  // L'annuaire donne les couleurs (index, comme la maquette) : posé avant tout calcul de ligne.
  // KOMM-DESIGN-4 : l'annuaire des couleurs = les profils Dispo PUIS les Mitarbeiter (comme la palette : MA-13… après MA-25) ;
  // sans eux, un Mitarbeiter prenait une couleur de hachage. Monde komm (DEV) : les Mitarbeiter des images.
  const kwVerz = kommWelt();
  const verzMa = kwVerz ? kwVerz.verzeichnis : Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const verzSchluessel = verzMa.map((m) => (m && (m.id || m.name)) || "").join("|");   // `mitarbeiter` vaut [] neuf à chaque rendu : la clé dit s'il a changé
  useMemo(() => verzeichnisSetzen([...Object.values(dispoProfiles || {}), ...verzMa]), [dispoProfiles, verzSchluessel]);   // eslint-disable-line react-hooks/exhaustive-deps -- verzMa est résumé par verzSchluessel
  const jetzt = useMinute();
  const sichtbar = useSichtbar();
  const [ziel0] = useState(() => dtAusstehendNehmen()); const [anfZiel, setAnfZiel] = useState(() => dtZielAnfrage(ziel0)); const ausstehend0 = dtZielAnfrage(ziel0) ? null : ziel0; const [panel, setPanel] = useState(anfZiel ? "outboxVerwalten" : panelStart === "antr" && antrSicht ? "antr" : "chats");   // 24.12 : la cloche d'une réponse ouvre sa carte dans Anforderungen
  const [rueck0] = useState(() => (ausstehend0 || fadenVonAussen ? null : rueckNehmen())), start = startRoh || (rueck0 ? rueck0.faden : ""); const [filter, setFilter] = useState("alle");
  const [q, setQ] = useState("");
  const [cur, setCur] = useState(ausstehend0 ? dtZielFaden(ausstehend0) : (start || FIX.team));   // 09.11 : le bouton du haut / la cloche ouvrent Team sur la personne
  const [ansicht, setAnsicht] = useState(fadenVonAussen || ausstehend0 || rueck0 ? "thread" : "list"); useRueckNachricht(rahmen, rueck0); const [postFaden, setPostFaden] = useState(null); const [postAkte, setPostAkte] = useState(false); const [, setAnfrVoll] = useState(false); const [anfrAuf0, setAnfrAuf0] = useState(0);   // un fil MA → Abteilung ouvert dans la colonne du milieu (Postfach)
  const mobil = useResthoehe(rahmen, ansicht); const wilyDa = useWilyDa(), wilyAuf = wilyDa && cur === WILY_ID;
  // B6–B9 (KOMM-DESIGN-8) : le panneau de droite (« info » | « search » | "") et les menus de la liste (leftMenu, chatMenu).
  const [rechts, setRechts] = useState("");
  const [menue, setMenue] = useState(null);   // { art: "links" | "zeile", anker, z }
  // « Als ungelesen markieren » (chatMenu) : une marque de CET appareil, comme la palette (c.markUnread) — levée à l'ouverture du fil.
  const kontoK = (k) => kontoSchluessel(k, ich && ich.kontoId); const [marke, setMarke] = useState(() => markeLesen(kontoK(MARKE_KEY)));   // gros-3 n°33 : sous la clé, les marques et les fonds de CE compte
  const markeSetzen = (id, an) => setMarke((alt) => { const n = new Set(alt); if (an) n.add(id); else n.delete(id); markeSchreiben(n, kontoK(MARKE_KEY)); return n; });
  const [spaeter, setSpaeter] = useState(false);
  // KOMM-DESIGN-10 · le bloc du haut, masqué par défaut, mémorisé par appareil (kommAnsicht.js KOPF_KEY).
  // HOTFIX 11.11 (ordre de Proprietaire, « ça s'ouvre avec les menus cachés », en montrant la barre de rubriques) : au bureau et sur
  // tablette (seuil BUREAU, vollbildWunsch.js) CHAQUE ouverture de Team repart barre repliée, sans mémoire — comme le plein écran.
  const [kopfZu, setKopfZu] = useState(() => kopfZuStart({ bureau: istBureau(), breit: typeof window !== "undefined" && window.innerWidth >= 1024 }));
  const [busy, setBusy] = useState(false);
  // Le bandeau des notifications : la règle de TeamPushHinweis (visible tant qu'elles sont désactivées
  // sur CET appareil ; « × » pour la séance, aucune clé écrite), même chemin d'activation (subscribeToPush).
  const [pushStatus, setPushStatus] = useState(null);
  useEffect(() => { let lebt = true; getPushStatus().then((x) => { if (lebt) setPushStatus(x); }, () => {}); return () => { lebt = false; }; }, []);
  const pushAktivieren = async () => {
    try {
      const r = await subscribeToPush();
      if (r && r.ok) { setPushStatus("aktiv"); if (toast) toast(tt("Benachrichtigungen aktiviert ✓ — eine Testnachricht kommt gleich.")); pushProbeSenden({ titel: "Wily", text: tt("Benachrichtigungen sind aktiv ✓") }).catch(() => {}); return; }   // Chef, 09.11. : la preuve tout de suite ; perdue au passage de TeamPushHinweis à ce bandeau (08.11., remise le 25.12.)
      if (r && r.grund === "verweigert") setPushStatus("verweigert");
      if (toast) toast(tt(r && r.grund === "verweigert" ? "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben."
        : "Aktivierung fehlgeschlagen — im Profil unter « Benachrichtigungen » erneut versuchen."), "warn");
    } catch (err) { if (toast) toast(String((err && err.message) || err), "err"); }
  };
  // T6 : l'interrupteur « Ein » n'était pas un contrôle mort qu'en apparence — il désactive (unsubscribeFromPush, même chemin que le Profil).
  const pushDeaktivieren = async () => {
    try {
      const r = await unsubscribeFromPush();
      if (r && r.ok) { setPushStatus(await getPushStatus().catch(() => null)); if (toast) toast(tt("Benachrichtigungen auf diesem Gerät deaktiviert")); return; }
      if (toast) toast(tt("Deaktivierung fehlgeschlagen"), "warn");
    } catch (err) { if (toast) toast(String((err && err.message) || err), "err"); }
  };
  // --- Gruppen (team_gruppen, 20261108203200) : le serveur juge (membre, Verwalter, Bestätigung). ---
  const [gStand, setGStand] = useState(null);
  const gLaden = useCallback(() => gruppenZeigen().then((r) => setGStand(r || null), (e) => setGStand((alt) => (letzterStandAn() && nichtsGehoert(e) ? alt : null))), []);
  useEffect(() => { gLaden(); }, [gLaden]);
  const [gOffen, setGOffen] = useState(null); const [gVerw, setGVerw] = useState(false); const [dgVerw, setDgVerw] = useState(false);
  // 09.11 KOMM-12 (Proprietaire : « changer la photo de ce groupe et même le renommer ») — « Alle Mitarbeiter » (20261109110700 ; sans elle : le nom d'avant, aucun geste)
  const [alleProf, setAlleProf] = useState(null); const [alleVerw, setAlleVerw] = useState(false);
  const [profilTakt, setProfilTakt] = useState(0);   // HOTFIX 10.11 (Proprietaire : « la photo ne s'est pas actualisée, le nom non plus » — sur le téléphone, alors que le PC qui l'a changé était à jour) : nom et photo des groupes relus au retour sur l'onglet et toutes les 60 s (comme l'app MA, staleTime 60 s)
  useEffect(() => { const takt = () => { if (typeof document === "undefined" || document.visibilityState !== "hidden") setProfilTakt((x) => x + 1); };
    document.addEventListener("visibilitychange", takt); window.addEventListener("focus", takt); const uhr = setInterval(takt, 60000);
    return () => { document.removeEventListener("visibilitychange", takt); window.removeEventListener("focus", takt); clearInterval(uhr); }; }, []);
  useEffect(() => { let lebt = true; alleProfilRepository.lesen().then((p) => { if (lebt) setAlleProf(p); }, () => {}); return () => { lebt = false; }; }, [profilTakt]);   /* KOMM-12 : « Ganzes Team » (groupe Dispo) — nom, description, photo */   // « Gruppe umbenennen » (Verwalter seulement)

  // --- Les rubriques (08.11 KOMM-DESIGN-3) : la cloche Dispo, le Posteingang des Abteilungen, Aufgaben, Anforderungen, Anträge. ---
  const wer0 = useMemo(() => glockeWer || { art: "dispo", drole: ich.drole, kontoId: ich.kontoId || null }, [glockeWer, ich.drole, ich.kontoId]);
  const glocke = useNotifications(wer0);
  const lesId = (postIch && postIch.id) || ich.kontoId || null;   // 09.11 KOMM-12 (Proprietaire : « les non-lus ne descendent pas ») : on COMPTE avec l'id qui MARQUE lu (DispoFaden me.id = dispoIch), comme l'ancien DispoPosteingang
  const postFaeden = useAbteilungPosteingang(ich.drole, lesId); const postfachUngelesen = (f) => postfachZahl(f, ich.drole);   // 17.11 komm:alle_sehen : la même règle que usePostfachUngelesen (drole), un fil seulement lu ne compte pas
  // 08.11 KOMM-DESIGN-4 · les fils de chantier de la semaine affichée (le même fil que DispoChatFaeden et l'app MA) :
  // dernier message lu dans le cache du fil (chatQK), non-lus du même compteur ; ouverture = l'écran de prod (Nachrichten, konvId).
  const bsFaeden = useMemo(() => wochenFaeden(week).filter((f) => f && !f.archiviert), [week]);
  const bsUnread = useSchichtUnread(useMemo(() => bsFaeden.map((f) => f.id), [bsFaeden]), lesId);
  const bsLetzte = useQueries({ queries: bsFaeden.map((f) => ({ queryKey: chatQK(f.id), queryFn: () => chatRepository.nachrichten(f.id) })) });
  const bsStand = bsLetzte.map((q) => q.dataUpdatedAt).join(","); const [fokusFertig, setFokusFertig] = useState(null); if (!fokusKonvId && fokusFertig) setFokusFertig(null); else if (fokusKonvId && fokusKonvId !== fokusFertig) { const ziel = String(fokusKonvId), pf = (postFaeden || []).find((x) => x && x.konvId === ziel), bf = bsFaeden.find((x) => x && (x.id === ziel || "bs:" + x.id === ziel)); const br = ziel === FIX.brett && !!brettProps, mf = !!maIdAus(ziel) && Array.isArray(msgs); if (pf || bf || br || mf || (postFaeden || []).length > 0) { setFokusFertig(fokusKonvId); if (br) { setPostFaden(null); setRechts(""); setCur(FIX.brett); setAnsicht("thread"); setPanel("chats"); } else if (mf) { setPostFaden(null); setRechts(""); setCur(ziel); setAnsicht("thread"); setPanel("chats"); } else if (pf) { setRechts(""); setCur(""); setPanel("post"); setPostFaden(pf); setAnsicht("thread"); } else if (bf) { setPostFaden(null); setRechts(""); setCur("bs:" + bf.id); setAnsicht("thread"); setPanel("chats"); } } }   // rev P067-2 (prod) + P067-2 t-dispoteam (train 33) : la cloche « Neue Nachricht » ouvre le fil (Postfach ou Baustellen-Chat) ; un id inconnu, Postfach chargé, est consommé sans rien ouvrir
  useEffect(() => { if (fokusKonvId && fokusFertig === fokusKonvId && typeof onFokusVerbraucht === "function") onFokusVerbraucht(); }, [fokusKonvId, fokusFertig, onFokusVerbraucht]);
  useEffect(() => { if (!fokusKonvId || fokusFertig === fokusKonvId || typeof onFokusVerbraucht !== "function") return undefined; const uhr = setTimeout(() => onFokusVerbraucht(), 6000); return () => clearTimeout(uhr); }, [fokusKonvId, fokusFertig, onFokusVerbraucht]);   // rev P067-2 (prod) : Postfach jamais chargé → la consigne se rend à l'hôte après 6 s
  const bsKomm = kommWelt();   // monde « komm » (DEV seulement, kommWelt.js) : le fil des images à la place de ceux du plan de démo
  const baustellen = useMemo(() => (bsKomm ? bsKomm.baustellen : bsFaeden.map((f, i) => {
    const l = (bsLetzte[i] && Array.isArray(bsLetzte[i].data) ? bsLetzte[i].data : []).slice(-1)[0] || null;
    return { faden: f, u: bsUnread[f.id] || 0, letzte: l ? { ...l, wer: vonNameAnzeige(l.vonName, dispoProfiles) } : null };
  })), [bsKomm, bsFaeden, bsStand, bsUnread, dispoProfiles]);   // eslint-disable-line react-hooks/exhaustive-deps -- useQueries rend un tableau neuf à chaque rendu : bsStand (instants de lecture) dit s'il a changé
  const todosEcht = useMeineTodos(useMemo(() => ({ rolle: ich.drole || "", id: (aufgabenIch && aufgabenIch.kontoId) || "" }), [ich.drole, aufgabenIch])); const bsStunden = useMemo(() => (bsKomm ? null : bsStundenFn(week, baustellen)), [bsKomm, week, baustellen]);
  // 08.11 KOMM-DESIGN-6 : dans le monde komm (DEV, ?welt=komm), les Aufgaben des images, en mémoire (kommWelt.js kommTodos) ; ailleurs, le module.
  const [kommAufg, setKommAufg] = useState(null);
  const todos = useMemo(() => kommTodos(todosEcht, bsKomm, kommAufg, setKommAufg), [todosEcht, bsKomm, kommAufg]);
  const [anfLesung, setAnfLesung] = useState(null);
  useEffect(() => { let lebt = true; anforderungenRepository.lesen().then((d) => { if (lebt) setAnfLesung(d || null); }, () => {}); return () => { lebt = false; }; }, []);
  // B14 : le Chat-Hintergrund de CET appareil (store.set('wall') de la palette), le 1er par défaut ; posé sur le fil par --wallc.
  const [wand, setWandRoh] = useState(() => wandLesen(kontoK(WAND_KEY)));
  const [fadenWand, setFadenWandRoh] = useState(() => fadenWandLesen(kontoK(FADEN_WAND_KEY)));
  const setFadenWand = (id, w) => setFadenWandRoh((o) => { const n = { ...o }; if (w && WALLS.includes(w)) n[id] = w; else delete n[id];
    try { window.localStorage.setItem(kontoK(FADEN_WAND_KEY), JSON.stringify(n)); } catch { /* stockage indisponible : le fond vit pour la séance */ } return n; });
  const setWand = (w) => { setWandRoh(w); try { window.localStorage.setItem(kontoK(WAND_KEY), w); } catch { /* stockage indisponible : le fond vit pour la séance */ } };
  const wandJetzt = (cur && WALLS.includes(fadenWand[cur]) && fadenWand[cur]) || wand;
  const brett = useAnschlaege(useMemo(() => ({ istDispo: true, drole: ich.drole }), [ich.drole]));   const sakraHier = sakraImTeam({ drole: ich.drole, schreibRechte: (data && data.stammdaten && data.stammdaten.schreibrechte) || null, nurLesen: !!nurLesen }); const [sakraStand, setSakraStand] = useState(null); const sakra = sakraHier ? sakraStand : null; const sakraRahmen = useRef(null); const sakraZahl = sakraStand && Array.isArray(sakraStand.nachrichten) ? sakraStand.nachrichten.length : 0; useEffect(() => { if (cur !== FIX.sakra) return undefined; const f = requestAnimationFrame(() => { const m = sakraRahmen.current && sakraRahmen.current.querySelector(".mx-msgs"); if (m) m.scrollTop = m.scrollHeight; }); return () => cancelAnimationFrame(f); }, [cur, sakraZahl]);   /* nav37b : à l'ouverture et à chaque message, le fil va au dernier (la saisie ne le cache plus) */   // HOTFIX 13.11 : le Sakra-Kanal (rôles du domaine « sakra »)
  const [eingaenge, setEingaenge] = useState(null);
  useEffect(() => { let lebt = true; Promise.resolve(teamServer.eingaengeLesen()).then((r) => { if (lebt) setEingaenge(Array.isArray(r) ? r : null); }, () => {}); return () => { lebt = false; }; }, []);
  const zahl = {
    bell: (glocke.list || []).filter((n) => !n.gelesen_am).length,
    post: postfachUngelesen(postFaeden),   // rev P067-3 / P067-3 t-dispoteam : derselbe Zähler, den App/Lage lesen (postfachZahl.js)
    aufg: teamAufgabenPastille(todos.alleTodos, { kontoId: (aufgabenIch && aufgabenIch.kontoId) || "", drole: ich.drole || "" }),
    antr: !antrSicht ? 0 : (Array.isArray(antraegeHier) ? antraegeHier : []).filter((a) => a && !a.geloescht && antragZuEntscheiden(a) && antragFuerMich(a, ich.drole, (bsKomm && bsKomm.antragRechte) || null)).length,   // KOMM-11 (A 09.11) : ce que CE profil décide
    outbox: anfLesung ? anforderungenPastille(anfLesung) : 0,
  };

  // --- Dispo-Team (dispomsgs) : les mêmes calculs que DispoTeamPanel. ---
  const [konten, setKonten] = useState(null); const [kontenGefallen, setKontenGefallen] = useState(false); const profileGefallen = useLeseFehler(auditQuellen(["state:dispoprofiles"]));   // fix:dossier_audit_3_1219
  useEffect(() => { let lebt = true; dispoKontenLesen().then((r) => { if (lebt) setKonten(r.konten); if (lebt && dossierAudit3An()) setKontenGefallen(!!r && r.grund === "fehler"); }, () => { if (lebt && dossierAudit3An()) setKontenGefallen(true); }); return () => { lebt = false; }; }, []);
  const ungelesen = useMemo(() => ungelesenJeAbsender(dispoMsgs, ich), [dispoMsgs, ich]);
  // KOMM-12 ⑦c (112500, Proprietaire : « T. Yaffo, Y. Foko… » — « Corrige ») : le nom saisi par chaque compte Dispo (team_anzeigename),
  // relu quand un message ou un membre arrive ; il remplace le nom tiré de l'adresse dans Ganzes Team et dans les lignes de personnes.
  useStandTakt(); const gruppeRoh = useDispoGruppe(), teamUnklar = letzterStandAn() && !nurLesen && gruppeUnklar(), gruppe0 = useMemo(() => (teamUnklar ? { ...gruppeRoh, unklar: true } : gruppeRoh), [gruppeRoh, teamUnklar]);
  const [dgNamenRoh, setDgNamen] = useState(null), [namenNeu, setNamenNeu] = useState(0);
  const dgStand = gruppe0.bereit ? (gruppe0.nachrichten || []).length + ":" + (gruppe0.mitglieder || []).length : "";
  useEffect(() => { if (!dgStand || nurLesen) return undefined; let weg = false; teamNamen.lesen("dispo_gruppe").then((r) => { if (!weg && r) setDgNamen(r); }); return () => { weg = true; }; }, [dgStand, namenNeu, nurLesen]);
  // HOTFIX 10.11 (Proprietaire : « sur le chat on doit voir les prénoms ») : le nom saisi dans le profil de l'app (state:dispoprofiles)
  // complète celui du serveur quand il est plus plein (« Anna Nkem » plutôt que « A Nkem » tiré de l'adresse).
  const profilNameVon = useCallback((em) => { const p = (dispoProfiles || {})[String(em || "").toLowerCase()]; return nameSauber(p && p.name) || ""; }, [dispoProfiles]);
  const dgNamen = useMemo(() => volleMitProfilen(dgNamenRoh, gruppe0, profilNameVon), [dgNamenRoh, gruppe0, profilNameVon]);
  const gruppe = useMemo(() => gruppeMitNamen(gruppe0, dgNamen), [gruppe0, dgNamen]);
  const jeAdresse = useMemo(() => nameJeAdresse(gruppe0.mitglieder, dgNamen), [gruppe0.mitglieder, dgNamen]);
  const team0 = useMemo(() => teamListe({ dispoProfiles, praesenz, ich: ich.email, ungelesen }), [dispoProfiles, praesenz, ich.email, ungelesen]);
  const team = useMemo(() => { if (!jeAdresse.size) return team0; const mit = (l) => (Array.isArray(l) ? l.map((k) => (k && k.email && jeAdresse.get(String(k.email).toLowerCase()) ? { ...k, name: besserName(jeAdresse.get(String(k.email).toLowerCase()), k.name) } : k)) : l);
    return { ...team0, online: mit(team0.online), offline: mit(team0.offline) }; }, [team0, jeAdresse]);
  const alleK = useMemo(() => teamGruppen({ team, msgs: dispoMsgs, ich, profilName: (d) => (d ? tt(DROLE_LABEL[d] || d) : tt("Disposition")), konten }), [team, dispoMsgs, ich, konten]);
  const personen = useMemo(() => [...alleK.gespraeche, ...alleK.online, ...alleK.team, ...alleK.ehemalige], [alleK]);
  // KOMM-12 (Proprietaire, 09.11 : « on doit également voir qui est online dans le Team Dispo ») : qui est là, maintenant
  // (présence du canal, praesenzSpeicher.js — la même source que le « online » de l'en-tête du fil), soi-même exclu.
  const onlineJetzt = useMemo(() => personen.filter((k) => k && k.online && k.email && k.email !== ich.email), [personen, ich.email]);
  const onlineMenge = useMemo(() => new Set(onlineJetzt.map((k) => k.email)), [onlineJetzt]);
  // HOTFIX 10.11 (Proprietaire : « le profil de Team ne prend pas la photo » du profil de l'app) : la photo de chaque compte Dispo
  // (foto:d:<email>, teamFotos.js) sur les ronds de Team — liste, en-tête, Kontaktinfo, online, bulles, « Du ».
  const fotoAdressen = useMemo(() => [ich.email, ...personen.map((k) => k && k.email), ...((gruppe0.mitglieder || []).map((x) => x && x.email))], [ich.email, personen, gruppe0.mitglieder]);
  const fotos = useTeamFotos(fotoAdressen, profilTakt);
  const fotoVonAdresse = (em) => (em ? fotos[String(em).trim().toLowerCase()] || null : null);
  const mitFoto = (z) => { const f = z && String(z.id || "").startsWith("dm:") ? fotoVonAdresse(String(z.id).slice(3)) : null; return f ? { ...z, foto: f } : z; };
  const fotoVonBlase = (m) => fotoVonAdresse(cur === FIX.team && m && m.roh ? m.roh.from : null);
  const vornameAnzeige = (n) => { const v = String(n || "").trim().split(/\s+/)[0] || ""; return nameGuete(v) ? v : String(n || "").trim(); };   // un prénom plein ; sinon le nom entier (« A Nkem », jamais « A »)

  // --- Ganzes Team (gruppe:dispo) ---
  const meinIch = useMemo(() => ({ email: ich.email, id: ich.kontoId, name: ich.name }), [ich.email, ich.kontoId, ich.name]);   const teamOffen = cur === FIX.team; useEffect(() => { if (!meinIch.email) return; gruppeLaden(meinIch, dispoProfiles).catch((e) => console.warn("[komm] Ganzes Team", e)); }, [meinIch, dispoProfiles, teamOffen]);   // Vollbild ⑤ (prod : « Ganzes Team » vide) : relu à l'ouverture et quand l'annuaire arrive — le 1er chargement (DispoTeamKopf) pouvait garder un annuaire vide
  useEffect(() => { if (profilTakt && meinIch.email) gruppeLaden(meinIch, dispoProfiles).catch(() => {}); }, [profilTakt]);   // eslint-disable-line react-hooks/exhaustive-deps -- HOTFIX 10.11 : le nom et la photo du Ganzes Team, relus au même rythme
  const gruppeU = gruppe.bereit ? gruppeUngelesen(gruppe.nachrichten, meinIch) : 0;

  // --- L'épinglé et les Termine (RPC 20261108240000 / 240400, staging) : absent = rien d'affiché. ---
  const [angeheftet, setAngeheftet] = useState([]);
  const anheftLaden = useCallback(() => kommServer.angeheftetLesen().then((r) => setAngeheftet(Array.isArray(r) ? r : []), () => setAngeheftet([])), []);
  useEffect(() => { anheftLaden(); }, [anheftLaden]);
  const [termine, setTermine] = useState([]);
  const dmFaden = b4DmFaden(tagesberichtDialogAn(), cur, personen, ich && ich.kontoId);   /* couture jeton R1 (k97p) : B4-3 seulement sous tagesbericht:dialog et dans un fil à deux ; AUS : la lecture d'hier, une fois */ const termLaden = useCallback(() => b4TermineLesen(kommServer, FADEN_GRUPPE, dmFaden).then((r) => setTermine(r), () => setTermine([])), [dmFaden]);
  useEffect(() => { termLaden(); }, [termLaden]);

  // --- Alle Mitarbeiter (team_alle_*) : le même fil que l'app MA. ---
  const [alleAntwort, setAlleAntwort] = useState(undefined);
  const [alleZit, setAlleZit] = useState(null);   // 09.11 KOMM-12 · lot ② : { id : citation } (team_alle_zitate) ; null = sans citations
  const alleLaden = useCallback(() => { kommServer.alleZitate({ nurLesen }).then((z) => setAlleZit(z || null), () => setAlleZit(null)); return alleLesenBehalten(alleZeigen, setAlleAntwort); }, [nurLesen]);   // 11.11 (rev H1) : eine Panne leert « Alle Mitarbeiter » nicht mehr
  useEffect(() => { alleLaden(); }, [alleLaden]);
  const alleUnklar = letzterStandAn() && !nurLesen && alleAntwort === undefined, alleZ = alleUnklar ? { ...alleKanalZustand(null), mitglied: true, darfLesen: true, darfSchreiben: true } : alleKanalZustand(alleAntwort, { nurLesen });   // 25.12 : ohne Antwort kein Schloss, der Server urteilt beim Senden
  // 10.11 KOMM-12 (Proprietaire : « un anniversaire doit être célébré dans le groupe où il y a tout le monde, avec un très beau
  // message en allemand ») : la carte de fête en tête du fil Alle et dans l'aperçu de sa ligne ; le vœu est un message
  // ordinaire au nom de qui clique (geburtstagFeier.js), un par collègue et par jour.
  const [feier, setFeier] = useState([]), [ichK, setIchK] = useState(""), [gebBusy, setGebBusy] = useState(null); const [gebEntw, setGebEntw] = useState(null), gebSelbst = glueckwunschSelbstAn();   /* 19.11 HOTFIX : { ma, id, andere, vorlage } */
  useEffect(() => { let aus = false; geburtstageHeute().then((l) => { if (!aus) setFeier(l); }); ichSchluessel().then((k) => { if (!aus) setIchK(k); }); return () => { aus = true; }; }, [profilTakt]);
  // KOMM-DESIGN-7 · API b/c : réactions d'Alle et serveur typé. Sous nurLesen, rien n'est lu (kommServer) et rien ne s'affiche.
  const [alleReakt, setAlleReakt] = useState(null);
  const alleReaktLaden = useCallback(() => kommServer.alleReaktionenLesen({ nurLesen }).then((r) => setAlleReakt(Array.isArray(r) ? r : null), () => setAlleReakt(null)), [nurLesen]);
  useEffect(() => { alleReaktLaden(); }, [alleReaktLaden]);
  const alleTyp = !nurLesen && alleTypisiert(alleAntwort);
  const alleInfo = { ...alleZ, fehlt: alleAntwort === null, ungelesen: alleZ.nachrichten.filter((n) => !n.gelesen && !n.mein).length, dringendU: !nurLesen && alleDringendUngelesen(alleZ.nachrichten),
    nachrichten: alleZ.nachrichten.map((n) => ({ ...n, ts: n.ts || n.erstellt_am || n.am || "" })) };

  // KOMM-DESIGN-6 · API f : le monde komm pose letzte.wer/mein + ungelesen (kommGruppen, en mémoire) ; ailleurs, la réponse du serveur.
  const [gGelesen, setGGelesen] = useState(() => new Set());
  const tGruppen = kommGruppen(gStand && Array.isArray(gStand.gruppen) ? gStand.gruppen : [], bsKomm, gGelesen);
  // 09.11 KOMM-12 (Proprietaire) : un fil par Mitarbeiter qui a des messages (thèmes du profil) ; les autres s'ouvrent par « Neuer Chat »
  const [anfWahl, setAnfWahl] = useState(null);   // 09.11 KOMM-12 : la ligne d'Anfrage ouverte (rubrique Anfragen native)
  const [maAkte, setMaAkte] = useState(null);   // 09.11 KOMM-12 : « Aktionen » du Mitarbeiter ouvert (PostfachAktionen)
  const maVerz = useMemo(() => verzMa.filter((m) => m && (m.id || m.name)).map((m) => (m.id ? m : { ...m, id: m.name })), [verzSchluessel]);   // eslint-disable-line react-hooks/exhaustive-deps -- monde komm : l'annuaire n'a que des noms
  const maFaeden = useMemo(() => (Array.isArray(msgs) ? maFaedenListe(maVerz, msgs, themen) : null), [msgs, maVerz, themen]);   // verzMa est résumé par verzSchluessel
  // P047-F2 (11.11) : une cible {view:"msgs"} (App : Lage « Nachrichten beantworten », avis, cloche) mène AU MESSAGE. Depuis KOMM-12 les messages des
  //  Mitarbeiter vivent dans Team › Chats (ligne du Mitarbeiter) : s'il y en a de non lus, la cible ouvre Chats › « Ungelesen » ; sinon, comme avant
  //  (KOMM-11), Team › Anfragen. Valeur précédente, pas d'effet.
  const fokusOffen = !!fokusKonvId && ((String(fokusKonvId) === FIX.brett && !!brettProps) || !!maIdAus(fokusKonvId) || (postFaeden || []).some((x) => x && x.konvId === String(fokusKonvId)) || bsFaeden.some((x) => x.id === String(fokusKonvId) || "bs:" + x.id === String(fokusKonvId))); /* A5 (23.12) : la cloche qui NOMME son fil vient de l'ouvrir plus haut, dans le même rendu — la liste des non-lus ne le referme plus */ if (anfrAuf !== anfrAuf0) { setAnfrAuf0(anfrAuf); if (fokusOffen) { /* le fil reste ouvert */ } else if (anfrAuf && msgsZielInChats(maFaeden)) { setPanel("chats"); setFilter("ungelesen"); setQ(""); setCur(""); setRechts(""); setPostFaden(null); setAnsicht("list"); }
    else if (anfrAuf && anfr) { setPanel("anfr"); setCur(""); setRechts(""); setAnfrVoll(true); setAnsicht("list"); } }
  const [meinArchiv, setMeinArchiv] = useState(null);
  const archivLaden = useCallback(() => chatArchiv.lesen().then(setMeinArchiv), []);
  // KOMM-12 ⑧ (112300) : mes chats épinglés et favoris (null = migration absente : rien d'offert, la liste ne change pas).
  const [meineMerker, setMeineMerker] = useState(null);
  const merkerLaden = useCallback(() => chatMerker.lesen().then(setMeineMerker), []);
  useEffect(() => { if (!nurLesen) merkerLaden(); }, [merkerLaden, nurLesen]);
  useEffect(() => { archivLaden(); }, [archivLaden]);
  const [stummDm, setStummDm] = useState(null);   // KOMM-12 ③ : mes sourdines de conversations privées (uuid des partenaires)
  const stummLaden = useCallback(() => dmStumm.lesen().then(setStummDm), []);
  useEffect(() => { stummLaden(); }, [stummLaden]);
  const zeilenAlle = useMemo(() => chatZeilen({ alle: alleInfo, gruppe, gruppeU, ich, jetzt, showroom, teamGruppen: tGruppen, brett: brett.liste, sakra, eingaenge, baustellen, bsStunden, abteilungName, maFaeden, alleProfil: alleProf, meinArchiv, meineMerker,
    gespraeche: alleK.gespraeche.map((k) => ({ ...k, anzeige: wer(k), aufgabe: offeneAufgabeMit(dispoMsgs, ich, k) })) }), [alleInfo.nachrichten.length, alleAntwort, gruppe, gruppeU, ich, jetzt, showroom, alleK, gStand, gGelesen, brett.liste, sakra, eingaenge, baustellen, bsStunden, maFaeden, alleProf, meinArchiv, meineMerker]);   // eslint-disable-line react-hooks/exhaustive-deps
  const zeilen = useMemo(() => chatZeilen({ alle: alleInfo, gruppe, gruppeU, ich, jetzt, showroom, teamGruppen: tGruppen, brett: brett.liste, sakra, eingaenge, baustellen, bsStunden, abteilungName, maFaeden, alleProfil: alleProf, filter, suche: q, archiv: q ? null : false, meinArchiv, meineMerker,
    gespraeche: alleK.gespraeche.map((k) => ({ ...k, anzeige: wer(k), aufgabe: offeneAufgabeMit(dispoMsgs, ich, k) })) }), [alleInfo.nachrichten.length, alleAntwort, gruppe, gruppeU, ich, jetzt, showroom, alleK, gStand, gGelesen, brett.liste, sakra, eingaenge, baustellen, bsStunden, maFaeden, alleProf, filter, q, meinArchiv, meineMerker]);   // eslint-disable-line react-hooks/exhaustive-deps
  const zeilenArchiv = zeilenAlle.filter((z) => z.archiviert);
  const chatsU = zeilenAlle.filter((z) => z.u > 0 && !z.archiviert).length;
  const kopf = kopfZahlen({ zahl, chatsU, archivU: zeilenAlle.filter((z) => z.u > 0 && z.archiviert).length, dringend: zeilenAlle.some((z) => z.u > 0 && z.urg), nurChats: readFromKarte()["fix:team_chats_zahl_1224"] === "an" });   // HOTFIX 11.11 rubriques : plus de `railFest` — le bouton masque le rail à TOUTES les largeurs (§46), la pastille porte donc la somme de CE QUI EST CACHÉ : aucune information perdue au bureau
  // Une personne choisie dans « Neuer Chat » sans fil encore : sa ligne n'existe pas dans la liste.
  const kollege = cur.startsWith("dm:") ? personen.find((k) => k.email === cur.slice(3)) || null : null;
  const stummZeilen = useMemo(() => new Set([...(gruppe.stumm ? [FIX.team] : []), ...personen.filter((k) => k.email && k.id && stummDm && stummDm.has(String(k.id))).map((k) => "dm:" + k.email)]), [gruppe.stumm, personen, stummDm]);
  const postMa = postFaden ? (fixGros3An() ? postMaFinden(maVerz, postFaden) : maVerz.find((m) => (postFaden.maId && m.id === postFaden.maId) || (postFaden.wer && m.name === postFaden.wer))) || (postFaden.wer ? { id: postFaden.maId || postFaden.wer, name: postFaden.wer } : null) : null;   // 09.11 KOMM-12 : le Mitarbeiter du fil Postfach (gestes de l'en-tête)
  const maOffen = maIdAus(cur) && Array.isArray(msgs) ? maVerz.find((m) => m.id === maIdAus(cur)) || ((maFaeden || []).find((f) => f.ma.id === maIdAus(cur)) || {}).ma || null : null;   // 09.11 KOMM-12 : le Mitarbeiter du fil ouvert
  const zeile = mitFoto(zeilenAlle.find((z) => z.id === cur) || (kollege ? { id: cur, art: "dm", titel: wer(kollege), farbe: avatarFarbe(kollege.email), ini: initialen(wer(kollege)) } : null))
    || (maOffen ? { id: cur, maId: maOffen.id, art: "ma", titel: maOffen.name || maOffen.id, farbe: avatarFarbe(maOffen.id), ini: initialen(maOffen.name || "") } : null);

  // --- le fil ouvert ---
  const gId = cur.startsWith("g:") ? cur.slice(2) : ""; const gIdRef = useRef(gId); useEffect(() => { gIdRef.current = gId; });
  // API f : ouvrir un groupe le marque lu (team_gruppe_gelesen_setzen) ; repli silencieux tant que la RPC n'est pas posée.
  useEffect(() => {
    if (!gId) return;
    let weg = false;
    if (nurLesen) return;
    kommServer.gruppeGelesen(gId, { nurLesen }).then((am) => { if (weg || !am) return; setGGelesen((x) => new Set(x).add(gId)); if (!bsKomm) gLaden(); }, () => {});
    return () => { weg = true; };
  }, [gId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [gZit, setGZit] = useState(null);   // 09.11 KOMM-12 · lot ② : { g, karte } — les citations du groupe ouvert
  const gOeffnen = useCallback((id) => { if (!nurLesen) gruppenServer.zitate(id).then((karte) => setGZit({ g: id, karte: karte || null }), () => setGZit(null)); return gruppeZeigen(id).then((r) => { if (gIdRef.current === id) setGOffen(r || false); }, (e) => { if (gIdRef.current === id) setGOffen((alt) => (letzterStandAn() && nichtsGehoert(e) ? (alt && alt.id === id ? alt : null) : false)); }); }, [nurLesen]);   // 11.11 (Audit K2) : die Antwort einer ANDEREN Gruppe überschreibt die offene nicht mehr
  useEffect(() => { if (gId) gOeffnen(gId); }, [gId, gOeffnen]); /* 25.12 (netz:letzter_stand_1225) : Netz zurück oder späte Antwort → nur diese Fäden neu ; was auf dem Gerät wartet, steht im Faden */ const nachlesen = (a) => { if (a.has(FADEN.team) && meinIch.email) gruppeLaden(meinIch, dispoProfiles).catch(() => {}); if (a.has(FADEN.alle)) alleLaden(); if (a.has(FADEN.gruppen)) gLaden(); if (gId && a.has(FADEN.gruppe(gId))) gOeffnen(gId); }; useNachlesen(nachlesen); const wartend = useWartende(kanalWarten, () => { if (letzterStandAn()) nachlesen(new Set([FADEN.team, FADEN.alle, ...(gId ? [FADEN.gruppe(gId)] : [])])); });
  const kf = useMemo(() => (kollege ? { email: kollege.email, id: kollege.id, kontoId: kollege.kontoId, name: kollege.name, drole: kollege.drole, kennung: kollege.kennung } : null),
    [kollege && kollege.email, kollege && kollege.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const dmMsgs = useMemo(() => (kf ? zitatWegMarkieren(faden(dispoMsgs, ich, kf, jetzt)) : []), [dispoMsgs, ich, kf, jetzt]);   // rev B5 : Zitat einer zurückgenommenen Nachricht
  const istMeinDm = (m) => [ich.email, ich.kontoId].filter(Boolean).map(em).some((x) => x === em(m.from) || x === em(m.fromId));
  // B12 · les Umfragen du fil ouvert (240400) : groupe Dispo, groupe team, DM.
  const uFaden = umfrageFaden({ cur, gruppeId: gId, ichId: ich.kontoId || "", kollegeId: (kf && (kf.kontoId || kf.id)) || "" });
  const [uStand, setUStand] = useState({ faden: "", liste: [] }); const [dmT, setDmT] = useState({ faden: "", liste: [] }); const [dmTN, setDmTN] = useState(0);   // R5 : les Termine du fil à deux (clé zielgespraech_termin seulement)
  const uLaden = useCallback(() => (uFaden ? kommServer.umfragenLesen(uFaden).then((r) => setUStand({ faden: uFaden, liste: Array.isArray(r) ? r : [] }), () => setUStand({ faden: uFaden, liste: [] })) : Promise.resolve()), [uFaden]);
  useEffect(() => { uLaden(); }, [uLaden]); const tFaden = dmTerminFaden(uFaden); useEffect(() => { if (!tFaden) return undefined; let lebt = true; kommServer.termineLesen(tFaden).then((r) => { if (lebt) setDmT({ faden: tFaden, liste: Array.isArray(r) ? r : [] }); }, () => { if (lebt) setDmT({ faden: tFaden, liste: [] }); }); return () => { lebt = false; }; }, [tFaden, dmTN]);   // R5 : lu à l'ouverture du fil à deux, relu après une Zusage
  /* 26.12.2026 (echtzeit:tabellen_1226) : was ein anderes Gerät schreibt, steht hier sofort ; nur der Teil, der sich geändert hat */ useTabellenRuf(/^(team_|dispo_|ma_chat_|alle_kanal_|smart_relais$)/, (n) => {
    const hat = (m) => [...n].some((x) => m.test(x)) || !n.size, faeden = new Set([...(hat(/^team_alle_/) ? [FADEN.alle] : []), ...(hat(/^team_gruppen/) ? [FADEN.gruppen, ...(gId ? [FADEN.gruppe(gId)] : [])] : [])]); if (faeden.size) nachlesen(faeden);
    if (hat(/^team_reaktionen$/)) alleReaktLaden(); if (hat(/^dispo_chat_angeheftet$/)) anheftLaden(); if (hat(/^ma_chat_umfrage/)) uLaden(); if (hat(/^ma_chat_termin/)) { termLaden(); setDmTN((x) => x + 1); }
    if (hat(/^(alle_kanal|dispo_gruppe)_profil$|^team_anzeigename$/)) setProfilTakt((x) => x + 1); if (hat(/^team_anforderung|^smart_relais$/)) anforderungenRepository.lesen().then((d) => { if (d) setAnfLesung(d); }, () => {}); if (hat(/^team_eingaenge$/)) Promise.resolve(teamServer.eingaengeLesen()).then((r) => { if (Array.isArray(r)) setEingaenge(r); }, () => {});
  });
  const umfragen = uFaden && uStand.faden === uFaden ? uStand.liste : []; const dmTerminE = (tFaden && dmT.faden === tFaden ? dmT.liste : []).filter((t) => t && !t.abgesagt).map((t) => { const p = Object.values(dispoProfiles || {}).find((x) => x && x.name === t.von_name) || {}; const ev = terminAnzeige(t); return { id: t.id, ts: t.am || t.beginn, from: p.email || t.von_name, fromName: t.von_name, _mein: !!t.eigene, _d: { id: t.id, ts: t.am || t.beginn, text: "", name: t.von_name, rolle: p.drole ? DROLE_LABEL[p.drole] || p.drole : "", nc: nameFarbe(p.email || t.von_name), ac: avatarFarbe(p.email || t.von_name), ini: initialen(t.von_name), reacts: [], event: ev ? { ...ev, titel: t.titel, meine: !!t.meine, abgesagt: !!t.abgesagt } : null, roh: t } }; });   // R5 : même carte que les Termine du groupe
  const umfrageE = umfragen.map((u) => {
    const p = Object.values(dispoProfiles || {}).find((x) => x && x.name === u.von_name) || {};
    const wer = p.email || u.von_name;
    return { id: u.id, ts: u.am, from: u.eigene ? ich.email : wer, fromId: u.eigene ? ich.kontoId : undefined, fromName: u.von_name, wer: u.von_name, _mein: !!u.eigene,
      _d: { id: u.id, ts: u.am, text: "", name: u.von_name, rolle: p.drole ? DROLE_LABEL[p.drole] || p.drole : "", nc: nameFarbe(wer), ac: avatarFarbe(wer), ini: initialen(u.von_name), reacts: [], poll: umfrageAnzeige(u), roh: u } };
  });
  // KOMM-12 ⑦ (Proprietaire : « les noms et prénoms, pas les coupures d'e-mail ») : pour Alle et un groupe Team, le nom complet
  // de chaque auteur et membre, relu quand le fil change ou qu'un message arrive. null = les noms d'avant.
  const [namen, setNamen] = useState({ quelle: "", nachrichten: {}, mitglieder: {} });
  const namenQuelle = cur === FIX.alle ? "alle" : gId ? "g:" + gId : "";
  const namenZahl = cur === FIX.alle ? alleZ.nachrichten.length : gOffen && gOffen.id === gId ? (gOffen.nachrichten || []).length : 0;
  useEffect(() => {
    if (!namenQuelle || nurLesen) return undefined;
    let weg = false;
    teamNamen.lesen(namenQuelle === "alle" ? "alle" : "gruppe", namenQuelle === "alle" ? null : gId)
      .then((r) => { if (!weg && r) setNamen({ quelle: namenQuelle, ...r }); });
    return () => { weg = true; };
  }, [namenQuelle, namenZahl, gId, nurLesen]);
  const nN = namen.quelle === namenQuelle ? namen.nachrichten : {};
  const nachZeit = nachZeitSicher;   // 11.11 (Audit K3) : eine Zeile ohne lesbare Zeit warf (toISOString) und machte den Schirm weiß
  const quellen = useMemo(() => ({ data: data ? { weeks: data.weeks, stammdaten: data.stammdaten } : null }), [data]);

  let eintraege = [], untertitel = "", sys = "", istGruppe = false, kannSchreiben = !nurLesen, sperre = "", arten = ORDER.map((k) => TY[k].art).filter((a) => a !== "aufgabe" || darfAufgabeGebenRecht(ich.drole));   /* 26.12.2026 : dasselbe Recht wie dispo_nachricht_senden — wer keine Aufgabe geben darf, sieht den Knopf nicht erst, um dann abgewiesen zu werden */
  if (cur === FIX.team) {
    istGruppe = true; arten = [...GRUPPE_ARTEN];
    const msgs = (gruppe.nachrichten || []).map((m) => ({ ...m, _d: blaseDaten(m, { mein: istMeinDm(m), ich: meinIch, mitglieder: gruppe.mitglieder, profile: dispoProfiles, nurLesen }) }));
    const terminE = termine.filter((t) => t && !t.abgesagt).map((t) => {
      const p = Object.values(dispoProfiles || {}).find((x) => x && x.name === t.von_name) || {};
      const ev = terminAnzeige(t);
      return { id: t.id, ts: t.am || t.beginn, from: p.email || t.von_name, fromName: t.von_name, _mein: !!t.eigene,
        _d: { id: t.id, ts: t.am || t.beginn, text: "", name: t.von_name, rolle: p.drole ? DROLE_LABEL[p.drole] || p.drole : "", nc: nameFarbe(p.email || t.von_name), ac: avatarFarbe(p.email || t.von_name), ini: initialen(t.von_name),
          reacts: [], event: ev ? { ...ev, titel: t.titel, meine: !!t.meine, abgesagt: !!t.abgesagt } : null, roh: t } };
    });
    const alle = nachZeit([...msgs, ...terminE, ...umfrageE]);
    eintraege = blasen(alle, { istMein: (m) => (m._d && (m._d.event || m._d.poll) ? m._mein : istMeinDm(m)), jetzt });
    untertitel = mitgliederZeile((gruppe.mitglieder || []).filter((x) => em(x.email) !== em(ich.email)).map((x) => ({ name: x.name, rolle: x.drole ? DROLE_LABEL[x.drole] || "" : "" })), tt); // audit 10.11 écrans m5 : homonymes distingués
    sys = tt("Nur Mitglieder dieses Teams sehen diese Nachrichten.") + " " + tt("Alles, was hier geschrieben wird, sieht das ganze Dispo-Team.");
    if (!gruppe.bereit && !teamUnklar) sperre = tt("Die Gruppe ist gerade nicht lesbar.");
  } else if (cur === FIX.alle) {
    istGruppe = true; arten = alleTyp ? ["nachricht", "erinnerung"] : ["nachricht"];
    eintraege = blasen(zitateEinmischen(alleInfo.nachrichten, alleZit).map((n0) => {
      const n = { ...n0, wer: nameFuer(nN, n0.id, n0.wer) };   // KOMM-12 ⑦ : « Vorname Nachname » quand le serveur le connaît
      const a = alleAnzeige(n, { nurLesen, zaehler: alleZ.zaehler, reaktionen: alleReakt, ordnung: QUICK });
      return { id: n.id, ts: n.ts, from: n.wer, fromName: n.wer, wer: n.wer, text: n.text, zurueckgezogen: n.zurueckgezogen, _mein: n.mein,
        _d: { id: n.id, ts: n.ts, text: n.text, name: n.wer, rolle: a.rolle, nc: nameFarbe(n.wer), ac: avatarFarbe(n.wer), ini: initialen(n.wer), reacts: a.reacts, zurueckgezogen: n.zurueckgezogen, roh: n, neu: !n.gelesen && !n.mein,
          art: a.art, dringend: a.dringend, due: a.frist ? fristTag(/^\d{4}-\d{2}-\d{2}$/.test(a.frist) ? a.frist + "T12:00" : a.frist) : "", erledigt: a.erledigt, erledigbar: a.erledigbar && alleZ.darfSchreiben ? "alle" : "", stand: a.stand } };
    }), { istMein: (m) => m._mein, jetzt });
    untertitel = alleUntertitel(alleZ.zaehler);
    sys = tt("Nur Mitglieder dieses Teams sehen diese Nachrichten.") + " " + tt("Alles, was hier geschrieben wird, sehen alle Mitarbeiter aus Dispo und Baustelle.");
    if (!alleZ.mitglied) sperre = tt("Alle Mitarbeiter ist gerade nicht lesbar.");
    else if (!alleZ.darfSchreiben) sperre = tt("Nur lesen."); else if (alleTk) sperre = tt(alleTk);   // 18.11 HOTFIX : compte de test → la barre verrouillée dit pourquoi (le serveur refuserait, 42501)
  } else if (gId) {
    istGruppe = true; arten = ["nachricht"];
    const g = gOffen && gOffen.id === gId ? gOffen : null;
    eintraege = blasen(nachZeit([...(g ? zitateEinmischen(g.nachrichten, gZit && gZit.g === g.id ? gZit.karte : null) : []).map((n0) => ({ ...n0, wer: nameFuer(nN, n0.id, n0.wer) })).map((n) => ({ id: n.id, ts: n.am, from: n.wer, wer: n.wer, _mein: n.mein,
      _d: { id: n.id, ts: n.am, text: n.text || "", name: String(n.wer || ""), rolle: "",   /* KOMM-12 ⑦ : le nom complet, plus seulement le prénom */ nc: nameFarbe(n.wer), ac: avatarFarbe(n.wer), ini: initialen(n.wer),
        reacts: [], zurueckgezogen: n.zurueckgezogen, dringend: !!n.dringend, best: bestaetigungZustand(n), roh: n } })), ...umfrageE]), { istMein: (m) => m._mein, jetzt });   // rev F20-H3 : « Dringend » einer Gruppe sichtbar
    untertitel = g ? mitgliederZeile((g.mitglieder || []).filter((x) => !x.ich).map((x) => nameFuer(namen.quelle === namenQuelle ? namen.mitglieder : null, String(x.id), x.name)), tt) : "";
    sys = tt("Nur Mitglieder dieses Teams sehen diese Nachrichten.");
    if (gOffen === false) sperre = tt("Die Gruppe ist gerade nicht lesbar.");
  } else if (cur === FIX.archiv) {
    istGruppe = true;
    const posts = (Array.isArray(showroom) ? showroom : []).slice().sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
    eintraege = blasen(posts.map((p) => ({ id: p.id, ts: p.ts, from: p.email || p.from, fromName: p.fromName, text: p.text,
      _d: { id: p.id, ts: p.ts, text: p.text, name: String(p.fromName || "").split(" ")[0], rolle: p.drole ? DROLE_LABEL[p.drole] || p.drole : "", nc: nameFarbe(p.email || p.from), ac: avatarFarbe(p.email || p.from), ini: initialen(p.fromName), reacts: [], roh: p } })),
      { istMein: (m) => !!m.from && em(m.from) === em(ich.email), jetzt });
    untertitel = tt("Alte Beiträge des Showrooms · nur lesen");
    sys = tt("Archiv des Showrooms: nur lesen. Neue Nachrichten an das Dispo-Team gehen über „Ganzes Team“.");
    sperre = tt("Archiv: nur lesen.");
  } else if (kollege) {
    eintraege = blasen(nachZeit([...dmMsgs.map((m) => ({ ...m, _d: blaseDaten(m, { mein: istMeinDm(m), ich, kollege: kf, profile: dispoProfiles }) })), ...umfrageE, ...dmTerminE]),
      { istMein: (m) => (m._d && m._d.poll ? m._mein : istMeinDm(m)), jetzt });
    untertitel = kollege.online ? tt("online") : kollege.zuletzt ? tt("zuletzt online") + " " + tagUndZeit(kollege.zuletzt, jetzt) : tt(DROLE_LABEL[kollege.drole] || "Disposition");
    sys = tt("Nur Mitglieder dieses Chats sehen diese Nachrichten."); if (kollege.ehemalig) sperre = tt("Nicht mehr in der Disposition — dieses Gespräch ist nur noch zu lesen.");   // 11.11 (Audit K4) : die Regel von logic.js teamGruppen (« nur lesen »), wie im alten Fenster
  }
  /* 25.12 (netz:letzter_stand_1225) : was auf dem Gerät wartet, unten im Faden ; unter dem Namen steht, von wann er ist */ const standArt = cur === FIX.team ? FADEN.team : cur === FIX.alle ? FADEN.alle : gId ? FADEN.gruppe(gId) : ""; if (standArt && letzterStandAn() && !nurLesen) { const w = wartendeEintraege(wartend, { art: standArt, da: eintraege, ich, jetzt }); if (w.length) eintraege = [...eintraege, ...w]; const vom = standVom(standArt), fehltNoch = cur === FIX.team ? teamUnklar : cur === FIX.alle ? alleUnklar : !gOffen; if (vom) untertitel = tt("Stand") + " " + standZeit(vom, jetzt).replace(/^heute, /, "") + " · " + tt("kein Netz"); else if (fehltNoch) untertitel = tt("Nachrichten werden geladen …"); } if (nurLesen && !sperre) sperre = tt("Nur-Ansicht: hier wird nichts geschrieben.");
  // KOMM-12 ⑥ (112200) : « Bearbeiten » (l'auteur, un texte, 15 minutes) et la marque « Bearbeitet » — Ganzes Team, Alle, groupes Team.
  const bearbQuelle = nurLesen || sperre ? "" : cur === FIX.team ? "dispo_gruppe" : cur === FIX.alle ? "alle" : gId ? "gruppe" : "";
  const bearbSchluessel = bearbQuelle === "gruppe" ? "g:" + gId : bearbQuelle;
  const [bearbKarte, setBearbKarte] = useState({ quelle: "", karte: {} });
  const [bearbNeu, setBearbNeu] = useState(0);
  const bearbZahl = eintraege.length;
  useEffect(() => {
    if (!bearbSchluessel) return undefined;
    let weg = false;
    nachrichtBearbeiten.lesen(bearbQuelle, bearbQuelle === "gruppe" ? gId : null).then((k) => { if (!weg && k) setBearbKarte({ quelle: bearbSchluessel, karte: k }); });
    return () => { weg = true; };
  }, [bearbSchluessel, bearbZahl, bearbNeu]);   // eslint-disable-line react-hooks/exhaustive-deps -- bearbQuelle et gId sont dans la clé
  const bK = bearbKarte.quelle === bearbSchluessel ? bearbKarte.karte : {};
  const anhOrt = ortVon({ team: cur === FIX.team, alle: cur === FIX.alle, gruppe: gId || "" });
  const anhKarte = useTeamAnhaenge(anhOrt, bearbZahl);
  const ansichtE = eintraege.map((e) => {
    if (e.tag) return e;
    const mA = e.m._d || e.m, anh = anhOrt && mA.id ? anhKarte[mA.id] : null, m0 = anh ? { ...mA, anhang: { ...anh, ort: anhOrt }, text: ohneDateiname(mA.text, anh) } : mA, lt = bearbQuelle ? nachrichtBearbeiten.lokalerText(bearbQuelle, m0.id) : null;
    const m = { ...m0, ...(lt != null ? { text: lt } : {}), bearbeitet: !!(m0.id && bK[m0.id]),
      bearbeitbar: !!bearbQuelle && bearbeitbar(lt != null && m0.roh ? { ...m0.roh, text: lt } : m0.roh, { mein: !!e.mein, jetzt }) };
    return { ...e, m: lt != null && m.roh ? { ...m, roh: { ...m.roh, text: lt } } : m };
  });
  const onBearbeiten = bearbQuelle ? async (roh, text) => {
    if (busy) return false;
    setBusy(true);
    try {
      const r = await nachrichtBearbeiten.setzen(bearbQuelle, roh.id, text);
      if (r && r.neu === false) { if (toast) toast(tt("Nichts geändert")); return true; }
      if (r && !r.lokal) {
        if (bearbQuelle === "dispo_gruppe") { gruppeAnkuendigen(); await gruppeLaden(); }
        else if (bearbQuelle === "alle") await alleLaden();
        else await gOeffnen(gId);
      }
      setBearbNeu((x) => x + 1);
      if (toast) toast(tt("Nachricht bearbeitet"));
      return true;
    } catch (e) { if (toast) toast(tt(bearbeitenFehler(e)), "err"); return false; }
    finally { setBusy(false); }
  } : null;
  const pinA = (cur === FIX.team || kollege) ? angeheftet.find((a) => ansichtE.some((e) => !e.tag && e.m.id === a.id)) : null;
  const pinM = pinA ? ansichtE.find((e) => !e.tag && e.m.id === pinA.id).m : null;
  const pin = pinM ? { id: pinM.id, name: pinM.name || tt("Du"), text: pinM.text } : null;

  // Lu à l'ouverture, tant que le fil est ouvert et l'onglet visible (DispoTeamPanel / DispoGruppe).
  const markiert = useRef(new Set());
  const dmZuLesen = useMemo(() => (kf && sichtbar && !nurLesen && (ansicht === "thread" || !mobil) ? zuMarkieren(dispoMsgs, ich, kf).join(",") : ""), [dispoMsgs, ich, kf, sichtbar, nurLesen, ansicht, mobil]);   // 11.11 (P017-1) : am Telefon liest die LISTE nicht mit — nur der offene Faden
  useEffect(() => {
    if (!dmZuLesen) return;
    const ids = dmZuLesen.split(",").filter((id) => !markiert.current.has(id));   // M3 : la ref se lit dans l'effet
    if (!ids.length) return;
    ids.forEach((id) => markiert.current.add(id));
    dispoNachrichtenRepository.gelesen({ email: ich.email, kontoId: ich.kontoId }, ids, kf)
      .then((r) => { if (r && r.liste) onListe(r.liste); })
      .catch((e) => { ids.forEach((id) => markiert.current.delete(id)); console.warn("[komm] gelesen", e); });
  }, [dmZuLesen]);   // eslint-disable-line react-hooks/exhaustive-deps
  const gZuLesen = cur === FIX.team && sichtbar && !nurLesen && (ansicht === "thread" || !mobil) && gruppe.bereit ? gruppeZuLesen(gruppe.nachrichten, meinIch).join(",") : "";
  useEffect(() => {
    if (!gZuLesen) return;
    dispoGruppeRepository.vermerken(meinIch, gZuLesen.split(","), true).then(() => { gruppeAnkuendigen(); return gruppeLaden(); }).catch((e) => console.warn("[komm] Gruppe gelesen", e));
  }, [gZuLesen]);   // eslint-disable-line react-hooks/exhaustive-deps
  const alleZuLesen = cur === FIX.alle && sichtbar && !nurLesen && (ansicht === "thread" || !mobil) ? alleZ.nachrichten.filter((n) => !n.gelesen && !n.mein).map((n) => n.id).join(",") : "";
  // E15 : la lecture posée, le fil relu — la pastille de la ligne et le compteur Chats tombent (la barre « ungelesen » du fil reste, figée à l'ouverture).
  useEffect(() => { if (alleZuLesen) Promise.resolve(teamServer.alleGelesen(alleZuLesen.split(","))).then(() => alleLaden(), () => {}); }, [alleZuLesen, alleLaden]);
  // Le fil ouvert et visible lit aussi ses Mitteilungen (daten.chat) — en une colonne, seulement une fois ouvert.
  const glockeZuLesen = sichtbar && !nurLesen && (ansicht === "thread" || !mobil) ? mitteilungenDesFadens(glocke.list, cur).join(",") : "";
  useEffect(() => { if (glockeZuLesen) for (const id of glockeZuLesen.split(",")) Promise.resolve(glocke.markGelesen(id)).catch(() => {}); }, [glockeZuLesen]);   // eslint-disable-line react-hooks/exhaustive-deps -- glocke change à chaque lecture ; la liste des ids suffit

  // --- les gestes ---
  const mit = async (lauf, fehler) => {
    if (busy) return false;
    setBusy(true);
    try { const r = await lauf(); if (r && r.liste) onListe(r.liste); return true; }
    catch (e) { if (toast) toast(tt((e && e.message) || fehler), "err"); return false; }
    finally { setBusy(false); }
  };  // 10.11 KOMM-12 : le vœu d'anniversaire — la même porte que la saisie du fil Alle (team_alle_senden), id stable.
  const gebTag = berlinTagKurz();   /* gros-3 n°39 : le jour AAAAMMJJ de geburtstagFeier, pas lib/dates.berlinTag */
  const gebGesendet = (p) => !!ichK && schonGratuliert(alleZ.nachrichten, glueckwunschId(p, gebTag, ichK)); const gebAktiv = () => (gebSelbst && gebEntw && !schonGratuliert(alleZ.nachrichten, gebEntw.id) ? gebEntw : null); const gebSchreiben = (p) => { const v = gebVorschlag(p, gebTag, ichK); setGebEntw((x) => ({ ma: p.ma, id: glueckwunschId(p, gebTag, ichK), andere: andereVorschlaege(p, v.index), vorlage: { text: v.text, n: ((x && x.vorlage && x.vorlage.n) || 0) + 1 } })); }; const gebVorschlagNehmen = (t) => setGebEntw((x) => (x ? { ...x, vorlage: { text: t, n: x.vorlage.n + 1 } } : x));   /* 19.11 HOTFIX : le clic n'envoie RIEN, il remplit la saisie */
  const gratulieren = nurLesen || !alleZ.darfSchreiben || !ichK || alleTk ? null : (p) => {
    if (gebSelbst) { gebSchreiben(p); return; } if (gebBusy) return;
    setGebBusy(p.ma);
    const server = { alleSenden: (id, tx) => kommServer.alleSenden(id, alleInhalt(tx), { nurLesen }).catch((e) => { throw alleSendeFehler(e, { an: alleTkAn, email: ich.email }); }) };
    mit(async () => { const r = await alleSendenSchritt({ server, zustand: alleZ, text: glueckwunschText(p), id: glueckwunschId(p, gebTag, ichK) }); if (r.gesendet) await alleLaden(); }, "Die Nachricht konnte nicht gesendet werden.")
      .finally(() => setGebBusy(null));
  };
  const gebKarte = feier.length ? <GeburtstagKarte liste={feier} tt={tt} busy={gebBusy} gesendet={gebGesendet} onGratulieren={gratulieren} {...(gebSelbst ? { selbst: true, entwurf: gebEntw, onVorschlag: gebVorschlagNehmen } : {})} /> : null;
  const gebVorschau = feier.length ? (feierTexte(feier) || {}).vorschau || "" : "";

  const gruppeId = useRef({ id: null, schluessel: null });
  const alleId = useRef({ id: null, schluessel: null }); const gSendeId = useRef({ id: null, schluessel: null }); const dmSendeId = useRef({ id: null, schluessel: null });   // audit2 F1 : un envoi rejoué après une réponse perdue garde SON id (groupe team, fil 1:1), comme Ganzes Team et Alle
  const dateiZeichen = (f) => [f.name, f.size, f.lastModified];
  const anhangMit = (ort, id, inhalt, f, alsText) => anhangSenden(ort, id, inhalt, f, alsText).catch((e) => { const w = anhangFehlerText(e); if (w) throw new Error(w); throw e; });
  const onSenden = async ({ typ, text, dringend, due, verweis, datei, antworten = null, best = false, zitat = null, zeit = "", fuerMich = false }) => {
    const art = TY[typ].art;
    if (art === "verweis" && !verweis) { if (toast) toast(tt("Verweis wählen"), "warn"); return false; }
    if (!text && !datei && art !== "verweis") { if (toast) toast(tt(art === "frage" ? "Frage eingeben" : "Nachricht eingeben"), "warn"); return false; }   /* 18.11 HOTFIX (R9 M6, pièce perdue en silence) : les trois branches de groupe ci-dessous n'envoient que le texte ; tant que le client de groupe ne porte pas la pièce, l'envoi est REFUSÉ, texte et pièce restent dans la saisie, rien ne part à moitié */ if (datei && (cur === FIX.team || cur === FIX.alle || gId) && !GRUPPE_ANHANG_SERVER) { if (toast) toast(tt("Anhänge sind in Gruppen noch nicht möglich. Bitte den Anhang entfernen — die Nachricht wurde nicht gesendet."), "warn"); return false; }
    // Titel : la première ligne (Aufgabe, Empfehlung exigent un titre côté dépôt).
    const [titel, ...rest] = String(text).split("\n");
    if (cur === FIX.team) {
      const eingabe = { text: art === "empfehlung" ? rest.join("\n").trim() : text, art, titel: art === "empfehlung" ? titel : "", verweis: art === "verweis" ? verweis : null, zitat: zitat || null, dringend: !!dringend };
      return mit(async () => {
        if (datei) { const mitText = { ...eingabe, text: eingabe.text || (art === "empfehlung" ? "" : textFuerDatei(datei)) }, id = stabileId(gruppeId.current, [eingabe, dateiZeichen(datei)], neueId); await anhangMit("dispo", id, gruppeInhalt(mitText), datei, () => dispoGruppeRepository.senden(meinIch, id, mitText)); }
        else if (wartenKann()) { const inhalt = dispoGruppeRepository.inhalt(meinIch, eingabe), w = await kanalWarten.sendenOderWarten({ id: stabileId(gruppeId.current, eingabe, neueId), art: "team", inhalt, text: inhalt.text || inhalt.titel || "", am: new Date().toISOString() }, { frist: wartenMs }); if (w && w.wartet) { gruppeId.current.id = null; return; } } else await dispoGruppeRepository.senden(meinIch, stabileId(gruppeId.current, eingabe, neueId), eingabe);
        gruppeId.current.id = null; gruppeAnkuendigen(); await gruppeLaden();
      }, "Nicht gesendet");
    }
    if (cur === FIX.alle) {
      const t = alleKanalText(text || (datei ? textFuerDatei(datei) : ""));
      if (!t) { if (toast) toast(tt("Nachricht zu lang"), "warn"); return false; }
      const geb = gebAktiv(), aId = geb ? geb.id : stabileId(alleId.current, [t, art, due, !!dringend, zitat && zitat.id, ...(datei ? [dateiZeichen(datei)] : [])], neueAlleId);   /* 19.11 HOTFIX : le vœu écrit depuis la carte porte l'id geb-… */   // 11.11 (Audit K9) : die Id hängt am Inhalt — ein GEÄNDERTER Text nach einem Fehlversuch ist eine neue Nachricht
      const wie = alleTyp ? { art: art === "erinnerung" ? "erinnerung" : "nachricht", frist: art === "erinnerung" ? faelligAus(due, jetzt) : "", dringend: !!dringend } : {};
      const alleTuer = (id, inhalt, o) => (wartenKann() && !nurLesen && !datei ? kanalWarten.sendenOderWarten({ id, art: "alle", inhalt, text: inhalt.text, am: new Date().toISOString() }, { frist: wartenMs }) : kommServer.alleSenden(id, inhalt, o)), server = { alleSenden: (id, tx) => alleTuer(id, { ...alleInhalt(tx, wie), ...(zitat && zitat.id ? { zitat: zitat.id } : {}) }, { nurLesen }).catch((e) => { throw alleSendeFehler(e, { an: alleTkAn, email: ich.email }); }) };
      if (datei) return mit(async () => { await anhangMit("alle", aId, { ...alleInhalt(t, wie), ...(zitat && zitat.id ? { zitat: zitat.id } : {}) }, datei, () => alleSendenSchritt({ server, zustand: alleZ, text: t, id: aId })); if (geb) setGebEntw(null); else alleId.current.id = null; await alleLaden(); }, "Die Nachricht konnte nicht gesendet werden.");
      return mit(async () => { const r = await alleSendenSchritt({ server, zustand: alleZ, text: t, id: aId }); if (r.gesendet) { if (geb) setGebEntw(null); else alleId.current.id = null; if (!(r.antwort && r.antwort.wartet)) await alleLaden(); } }, "Die Nachricht konnte nicht gesendet werden.");
    }
    if (gId) {
      const t = gruppenText(text || (datei ? textFuerDatei(datei) : ""));
      if (!t) { if (toast) toast(tt("Nachricht zu lang"), "warn"); return false; }
      if (datei) return mit(async () => {
        const g0 = gOffen && gOffen.id === gId ? gOffen : null, id = stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend, dateiZeichen(datei)], neueGruppenNachrichtId);
        const b = !!best && darfBestaetigungVerlangen(g0), z = zitat && zitat.id ? zitat.id : null, d = gruppeDringendOk(g0) && !!dringend;
        await anhangMit("gruppe:" + gId, id, { text: t, ...(z ? { zitat: z } : {}), ...(b ? { bestaetigung: true } : {}), ...(d ? { dringend: true } : {}) }, datei, () => gruppenServer.senden(gId, id, t, b, z, d));
        gSendeId.current.id = null; await gOeffnen(gId); await gLaden();
      }, "Nicht gesendet");
      return mit(async () => { if (wartenKann()) { const g0 = gOffen && gOffen.id === gId ? gOffen : null, w = await kanalWarten.sendenOderWarten({ id: stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend], neueGruppenNachrichtId), art: "gruppe", gruppe: gId, text: t, bestaetigung: (!!best && darfBestaetigungVerlangen(g0)) || null, zitat: zitat && zitat.id ? zitat.id : null, dringend: (gruppeDringendOk(g0) && !!dringend) || null, am: new Date().toISOString() }, { frist: wartenMs }); if (w && w.wartet) { gSendeId.current.id = null; return; } } else await gruppenServer.senden(gId, stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend], neueGruppenNachrichtId), t, !!best && darfBestaetigungVerlangen(gOffen && gOffen.id === gId ? gOffen : null), zitat && zitat.id ? zitat.id : null, gruppeDringendOk(gOffen && gOffen.id === gId ? gOffen : null) && !!dringend); gSendeId.current.id = null; await gOeffnen(gId); await gLaden(); }, "Nicht gesendet");
    }
    if (!kollege) return false;
    const eingabe = {
      id: stabileId(dmSendeId.current, [cur, typ, text, due, zeit, !!fuerMich, !!dringend, antworten, verweis && verweis.id, zitat && zitat.id, datei && [datei.name, datei.size, datei.lastModified]], neueId), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: art === "erinnerung" && fuerMich ? [{ email: ich.email, id: ich.kontoId }] : [{ email: kollege.email, id: kollege.id }],
      text: art === "aufgabe" || art === "empfehlung" ? rest.join("\n").trim() : text, art,
      titel: art === "aufgabe" || art === "empfehlung" ? titel : "", zitat: zitat || null, bezug: null,
      antworten: art === "frage" ? (Array.isArray(antworten) ? antworten : [...FRAGE_STANDARD]) : null,   // B13 : normalisées par nachrichtBauen (antwortenNorm)
      faellig: art === "aufgabe" ? faelligAus(due, jetzt) + "T" + (zeit || "23:59") : "",
      verweis: art === "verweis" ? verweis : null,
      sichtbarAb: art === "erinnerung" ? erinnerungAb(due, zeit, jetzt) : "",
      dringend, kontext: art === "erinnerung" && fuerMich ? kollege.email : "",
      ...(art === "aufgabe" ? { aufgabeFuer: { drole: kollege.drole, name: wer(kollege), vonDrole: ich.drole || null, dispoProfiles } } : {}),
    };
    return mit(async () => {
      let dateiId = null, dateiName = null;
      if (datei) {
        const { prepFile, saveFile } = await import("../../../lib/files.js");
        const pf = await prepFile(datei, 1600); dateiId = fixGros3An() ? eingabe.id + "-datei" : neueId(); await saveFile(dateiId, pf); dateiName = pf.name || datei.name;
      }
      const r = await dispoNachrichtenRepository.senden({ ...eingabe, dateiId, dateiName }); dmSendeId.current.id = null;
      if (r && r.aufgabeFehler && toast) toast(tt("Nachricht gesendet — die Aufgabe wurde nicht angelegt"), "warn");
      return r;
    }, "Nicht gesendet");
  };
  const onAudio = nurLesen ? null : kommAudioSender({ ziel: cur === FIX.team ? "team" : !gId && cur !== FIX.alle && kollege ? "dm" : "", ich, kollege, meinIch, neueId, repo: { dm: dispoNachrichtenRepository, gruppe: dispoGruppeRepository }, nach: async (r) => { if (cur === FIX.team) { gruppeAnkuendigen(); await gruppeLaden(); } else if (r && r.liste) onListe(r.liste); } });   /* 09.11 APRÈS-A : la Sprachnachricht suit le chemin de l'ancien Dispo-Team (kommAudio.js) */ const onRuecknahme = nurLesen || !kollege ? null : (m, grund) => mit(async () => { const r = await dispoNachrichtenRepository.zuruecknehmen(m.id, { email: ich.email, kontoId: ich.kontoId }, { grund }); if (r && r.verboten) throw new Error(r.verboten === "grund" ? "Grund der Rücknahme fehlt" : "Nur der Absender kann zurücknehmen"); return r; }, "Nicht zurückgenommen"); const onAlsAufgabe = nurLesen || !kollege ? null : (m) => mit(async () => { const { koordinationRepository } = await import("../../koordination/repository.js"); const { empfehlungAlsAufgabe } = await import("../logic.js"); const t = q2An() ? await koordinationRepository.todoSpeichern(await mitFrist(nachrichtZurAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null }), m)) : await koordinationRepository.todoSpeichern(await mitFrist(empfehlungAlsAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null }), m)); const r = await dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id); nachGesteFrisch(["koordination"]); if (toast) toast(tt("Aufgabe angelegt — unter „Meine Aufgaben“") + bisWort(t)); return r; }, "Aufgabe nicht angelegt"); const onReagieren = (m, emoji) => {
    if (nurLesen || !m) return;
    if (cur === FIX.team) mit(async () => { await dispoGruppeRepository.reagieren(meinIch, m.id, emoji, m); gruppeAnkuendigen(); await gruppeLaden(); }, "Reaktion nicht gespeichert");
    else if (cur === FIX.alle) {
      const meine = alleAnzeige(m, { zaehler: alleZ.zaehler, reaktionen: alleReakt }).reacts.find((r) => r.mein);
      mit(async () => { await kommServer.alleReagieren(m.id, meine && meine.emoji === emoji ? null : emoji, { nurLesen }); await alleReaktLaden(); }, "Reaktion nicht gespeichert");
    } else if (kollege) mit(() => dispoNachrichtenRepository.reagieren(m.id, emoji, { email: ich.email, id: ich.kontoId, name: ich.name }), "Reaktion nicht gespeichert");
  };
  // KOMM-12 ③ (Proprietaire : « les fonctionnalités d'une messagerie, à part l'appel ») — ce que le serveur sait déjà faire, branché ici.
  const gKandidaten = useCallback(() => gruppenServer.kandidaten(null), []);
  const gAnlegen = async (name, ids, bild = null) => { const id = await gruppenServer.anlegen(name, "allgemein", ids);
    if (id && bild) { try { await gruppenServer.bildSetzen(id, bild); } catch { if (toast) toast(tt("Gruppe erstellt – das Bild wurde nicht gespeichert."), "warn"); } }   /* HOTFIX 10.11 : la photo choisie à la création */
    await gLaden(); setPanel("chats"); if (id) oeffnen("g:" + id); if (toast) toast(tt("Gruppe erstellt")); };
  const onLoeschen = nurLesen ? null
    : cur === FIX.team ? (m) => mit(async () => { await dispoGruppeRepository.zurueckziehen(meinIch, m.id); gruppeAnkuendigen(); await gruppeLaden(); }, "Nicht gelöscht")
    : cur === FIX.alle ? (m) => mit(async () => { await teamServer.alleZurueckziehen(m.id); await alleLaden(); }, "Nicht gelöscht")
    : gId ? (m) => mit(async () => { await gruppenServer.zurueckziehen(m.id); await gOeffnen(gId); await gLaden(); }, "Nicht gelöscht")
    : null;
  // P3 P101 part 1 (14.11.2026) — LA DIRECTION RETIRE UN MESSAGE ABUSIF DU FIL « ALLE MITARBEITER ».
  // L'entrée « Für alle löschen » ci-dessus ne paraît que sur `mein` : la direction n'avait aucun geste
  // sur le message d'un autre. Ici, et SEULEMENT sur ce fil-là, sous l'interrupteur
  // chat:alle_entfernen_leitung et avec le droit sonder.vollzugriff (lu dans la matrice, aucun nom de
  // rôle écrit). Le serveur MASQUE et MARQUE (entfernt_von + entfernt_am, journal team.alle.entfernt) ;
  // il n'efface rien. `null` = pas de geste, donc pas d'entrée de menu : sous AUS, l'écran d'aujourd'hui.
  const onEntfernen = nurLesen || cur !== FIX.alle || !darfAlleEntfernen(ich && ich.drole) ? null
    : async (m, grundRoh) => {
      const { grund, fehler } = entfernenGrund(grundRoh);
      if (fehler) { if (toast) toast(tt(fehler), "err"); return false; }
      let ok = false;
      try { ok = await teamServer.alleEntfernen(m.id, grund); }
      catch (e) { console.warn("[alle] entfernen", e); if (toast) toast(tt(entfernenFehlerText(e)), "err"); return false; }
      await alleLaden();
      if (toast) toast(tt(entfernenErgebnisText(ok)), ok ? "ok" : "warn");
      return true;
    };
  // KOMM-12 ④ : copier, transférer — chaque fil choisi reçoit le texte par SON chemin d'envoi habituel, sous mon nom.
  const [weiter, setWeiter] = useState("");
  // KOMM-12 ⑤ (Proprietaire : « voir qui a vu le message dans le groupe ») : Ganzes Team — les repères zugestellt / gelesen
  // de chaque membre sont DÉJÀ lus avec le groupe (dispo_gruppe_lesen) ; gruppeInfo les range. Aucun appel de plus.
  const [info, setInfo] = useState(null);
  const nachrichtInfo = nurLesen ? null
    : cur === FIX.team ? (roh) => setInfo({ ...gruppeInfo(roh, gruppe.mitglieder), text: weiterQuelle(roh), ts: roh.ts || null })
    // KOMM-12 ⑤b (migration 20261109112100) : dans un groupe Team, « vu par » vient du serveur (team_gruppe_nachricht_info) —
    // l'auteur seul ; pas de « zugestellt » dans un groupe : qui n'a pas encore lu est « noch nicht gesehen ».
    : gId ? async (roh) => {
      try {
        const r = await gruppenServer.nachrichtInfo(roh.id);
        const mg = gOffen && gOffen.id === gId ? gOffen.mitglieder : [], vn = namen.quelle === namenQuelle ? namen.mitglieder : null;   // KOMM-12 ⑦ : noms complets ici aussi
        setInfo({ gelesen: volleNamenFuerInfo((r && r.gelesen) || [], mg, vn), zugestellt: [], offen: volleNamenFuerInfo((r && r.offen) || [], mg, vn), ohneZustellung: true, text: weiterQuelle(roh), ts: roh.ts || roh.am || null });
      } catch (e) { if (toast) toast((e && e.code === "22023") ? tt("Diese Nachricht wurde zurückgezogen") : tt("Info gerade nicht verfügbar"), "err"); }
    } : null;
  const onKopieren = (roh) => { const t = weiterQuelle(roh); if (!t) return; try { navigator.clipboard.writeText(t).then(() => { if (toast) toast(tt("Kopiert")); }, () => { if (toast) toast(tt("Kopieren nicht möglich"), "err"); }); } catch { if (toast) toast(tt("Kopieren nicht möglich"), "err"); } };
  // ein Text an EINEN Chat, auf seinem gewöhnlichen Weg ; auch « Wily damit beauftragen » schreibt sein Ergebnis so (team:wily_aus_chat_1225)
  const anZiel = async (zid, t) => {
    if (zid === FIX.team) { await dispoGruppeRepository.senden(meinIch, neueId(), { text: t, art: "nachricht", titel: "", verweis: null, zitat: null }); gruppeAnkuendigen(); }
    else if (zid === FIX.alle) await kommServer.alleSenden(neueAlleId(), alleInhalt(alleKanalText(t), {}), { nurLesen });
    else if (zid.startsWith("g:")) await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);
    else if (zid.startsWith("dm:")) {
      const k = personen.find((p) => p.email === zid.slice(3)); if (!k) throw new Error("Kontakt unbekannt");
      const r = await dispoNachrichtenRepository.senden({ id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: [{ email: k.email, id: k.id }], text: t, art: "nachricht", titel: "", bezug: null, antworten: null, faellig: "", verweis: null, sichtbarAb: "", dringend: false, kontext: "" });
      if (r && r.liste) onListe(r.liste);
    } else throw new Error("In diesen Chat wird hier nicht geschrieben");
  };
  const wilyBeauftragen = (m, l, darf) => {
    const chat = cur, i = l.findIndex((x) => x.m && x.m.id === m.id), vorher = l.slice(Math.max(0, i - 12), i).filter((x) => x.m && !x.m.zurueckgezogen && x.m.text).map((x) => ({ text: weiterQuelle(x.m.roh) || x.m.text, von: x.m.name || "", am: x.m.ts || null }));
    if (!chatFrageStellen({ text: weiterQuelle(m.roh) || m.text, von: m.name || (kollege && kollege.name) || "", am: m.ts || null, vorher, chat: (zeile && zeile.titel) || "", ...(chat === FIX.alle ? { an: andereImZaehler(alleZ.zaehler) } : chat === FIX.team ? { an: andere(gruppe0.mitglieder) } : chat.startsWith("g:") ? { an: andere(gOffen && gOffen.id === chat.slice(2) ? gOffen.mitglieder : null) } : {}), ...(chat === FIX.alle || (chat.startsWith("g:") && !nurBuero(gOffen && gOffen.id === chat.slice(2) ? gOffen.mitglieder : null, gruppe0.mitglieder)) ? { mitarbeiter: "" } : {}), senden: darf ? async (t) => { await anZiel(chat, t); await Promise.all([gruppeLaden(), alleLaden(), gLaden()].map((x) => Promise.resolve(x).catch(() => null))); if (chat.startsWith("g:")) await gOeffnen(chat.slice(2)).catch(() => null); return true; } : null }) && toast) toast(tt("Wily ist gerade nicht geladen. Versuch es gleich noch einmal."), "warn");
  };
  const weiterSenden = async (ziele) => {
    const t = weiterText(weiter); let ok = 0;
    for (const zid of ziele) {
      try {
        await anZiel(zid, t);
        ok++;
      } catch (e) { console.warn("[komm] Weiterleiten", zid, e); }
    }
    await Promise.all([gruppeLaden(), alleLaden(), gLaden()].map((p) => Promise.resolve(p).catch(() => null)));
    if (cur.startsWith("g:")) await gOeffnen(cur.slice(2)).catch(() => null);
    if (toast) toast(ok === ziele.length ? tt("Weitergeleitet") : tt("Nicht an alle Chats weitergeleitet") + " (" + ok + "/" + ziele.length + ")", ok === ziele.length ? undefined : "err");
  };
  const kopfMehrBasis = nurLesen ? []
    : cur === FIX.team ? [{ k: "stumm", i: "mute", l: gruppe.stumm ? "Stummschaltung aufheben" : "Stummschalten", tun: () => mit(async () => { await dispoGruppeRepository.stumm(meinIch, !gruppe.stumm); gruppeAnkuendigen(); await gruppeLaden(); }, "Nicht gespeichert") }]
    : kollege && kollege.id && stummDm ? [{ k: "stumm", i: "mute", l: stummDm.has(String(kollege.id)) ? "Stummschaltung aufheben" : "Stummschalten", tun: () => mit(async () => { await dmStumm.setzen(kollege.id, !stummDm.has(String(kollege.id))); await stummLaden(); }, "Nicht gespeichert") }]
    : gId ? [{ k: "verlassen", i: "back", l: "Gruppe verlassen", tun: async () => { if (!(await bestaetigt("Diese Gruppe verlassen?"))) return; mit(async () => { await gruppenServer.verlassen(gId); setRechts(""); setCur(""); setAnsicht("list"); await gLaden(); if (toast) toast(tt("Gruppe verlassen")); }, "Nicht verlassen"); } }]
    : [];
  const onAnheften = (cur === FIX.team || kollege) && !nurLesen && rechtOderStandard("schreiben.chat_anheften", ich.drole, ["master", "chefin", "teamleiter"]) ? (m, an) => mit(async () => { await kommServer.anheften(cur === FIX.team ? "gruppe" : "dm", m.id, an); await anheftLaden(); }, "Nicht gespeichert") : null;
  const onAbstimmen = nurLesen || !uFaden ? null : (u, i) => mit(async () => { await kommServer.umfrageAbstimmen(u.id, umfrageWahl(u.meine, i, u.mehrfach), { nurLesen }); await uLaden(); }, "Stimme nicht gespeichert");
  const onUmfrageEnde = nurLesen || !uFaden ? null : (u) => mit(async () => { await kommServer.umfrageSchliessen(u.id, { nurLesen }); await uLaden(); }, "Nicht beendet");
  const onUmfrageNeu = nurLesen || !uFaden ? null : (frage, optionen, mehrfach) => mit(async () => { await kommServer.umfrageAnlegen(uFaden, neueId(), frage, optionen, mehrfach, { nurLesen }); await uLaden(); setRechts(""); }, "Umfrage nicht erstellt");
  const onZusagen = nurLesen ? null : (t) => mit(async () => { await kommServer.terminZusagen(t.id, !t.meine); await termLaden(); setDmTN((x) => x + 1); }, "Nicht gespeichert");
  const onAntwort = (m, wert) => (nurLesen ? Promise.resolve(false) : mit(() => dispoNachrichtenRepository.antworten(m.id, wert, { email: ich.email, id: ich.kontoId, name: ich.name }), "Antwort nicht gesendet"));   // 11.11 (Audit K15) : unter Nur-Ansicht wird nichts geschrieben
  const onErledigt = (m, wie) => (nurLesen ? Promise.resolve(false) : wie === "alle" ? mit(async () => { await kommServer.alleErledigt(m.id, { nurLesen }); await alleLaden(); }, "Nicht erledigt")
    : wie === "gruppe" ? mit(async () => { await kommServer.gruppeErledigt(m.id, { nurLesen }); await gruppeLaden(); }, "Nicht erledigt")
    : wie === "bestaetigen"
    ? mit(async () => { await gruppenServer.bestaetigen(m.id); await gOeffnen(gId); await gLaden(); }, "Nicht bestätigt")
    : mit(async () => {   // AUDIT-1111 komm D1 : comme l'ancien écran (DispoTeamPanel.jsx:489), le todo « dm-aufg-<id> » se ferme aussi ; un refus du todo n'empêche pas le geste d'hier (aucun refus ajouté)
      const tid = m && m.aufgabe && m.aufgabe.id; if (fixGros3An()) { const r = await dispoNachrichtenRepository.aufgabeErledigt(m.id, { email: ich.email, id: ich.kontoId }); if (tid && r && r.gesetzt) { try { await koordinationRepository.todoStatus({ id: tid, status: "erledigt", wer: ich.name || null, rolle: ich.drole || null }); nachGesteFrisch(["koordination"]); } catch (e) { console.warn("[team] Aufgabe-Todo", e); } } return r; }   /* gros-3 n°11 : le todo se ferme APRÈS le message (projekte:fix_gros3_1208) */
      if (tid) { try { await koordinationRepository.todoStatus({ id: tid, status: "erledigt", wer: ich.name || null, rolle: ich.drole || null }); nachGesteFrisch(["koordination"]); } catch (e) { console.warn("[team] Aufgabe-Todo", e); } }   // Lot 1061-b (AUS : rien)
      return dispoNachrichtenRepository.aufgabeErledigt(m.id, { email: ich.email, id: ich.kontoId });
    }, "Nicht erledigt"));
  const oeffnen = (id) => { setMaAkte(null); if (id === WILY_ID) { setRechts(""); setPostFaden(null); setCur(WILY_ID); setAnsicht("thread"); if (panel !== "chats") setPanel("chats"); return; } const anf = dtZielAnfrage(id); if (anf) { setRechts(""); setPostFaden(null); setAnfZiel(anf); setPanel("outboxVerwalten"); setAnsicht("list"); return; }
    // Schwarzes Brett et Eingänge s'ouvrent sur leurs écrans (Aushänge, Anträge) : leurs droits, leurs gestes.
    if (id === FIX.brett) { if (!brettProps) { if (typeof go === "function") go("msgs"); return; } setRechts(""); setPostFaden(null); setCur(FIX.brett); setAnsicht("thread"); if (panel !== "chats" && panel !== "archived") setPanel("chats"); return; }   // 11.11 (P027-6) : das Schwarze Brett öffnet sich IN Team, sobald App seine Props reicht (brettProps : Leser und Rechte aus EINER Quelle) ; ohne sie wie bisher
    if (id === FIX.sakra) { if (!sakraHier) return; setRechts(""); setPostFaden(null); setCur(FIX.sakra); setAnsicht("thread"); if (panel !== "chats" && panel !== "archived") setPanel("chats"); return; }   /* HOTFIX 13.11 : le Sakra-Kanal s'ouvre DANS Team */ if (id === FIX.eingang) { if (antrSicht) { setPanel("antr"); setAnsicht("list"); } return; }   // rev P085-1 (Schalter)
    if (String(id).startsWith("bs:") && bsFaeden.some((f) => f.id === String(id).slice(3))) { if (marke.has(id)) markeSetzen(id, false); if (id !== cur) setRechts(""); setPostFaden(null); setCur(id); setAnsicht("thread"); if (panel !== "chats" && panel !== "archived") setPanel("chats"); return; }   // 09.11 KOMM-12 (Proprietaire) : le fil de chantier s'ouvre DANS Team (DispoFaden, le même lecteur que l'écran de prod)
    if (String(id).startsWith("bs:")) { const k = String(id).slice(3); if (typeof ziel === "function") ziel({ view: "msgs", konvId: k }); else if (typeof go === "function") go("msgs"); return; }   // KOMM-DESIGN-4 : le fil de chantier sur son écran de prod
    if (marke.has(id)) markeSetzen(id, false);
    if (id !== cur) setRechts("");
    setCur(id); setAnsicht("thread"); if (panel !== "chats" && panel !== "archived") setPanel("chats"); };   useEffect(() => { const f = () => { const a = dtAusstehendNehmen(); if (a) oeffnen(dtZielFaden(a)); }; window.addEventListener(OEFFNEN_EREIGNIS, f); return () => window.removeEventListener(OEFFNEN_EREIGNIS, f); });   const fadenDa = useRef(fadenVonAussen); useEffect(() => { if (!fadenVonAussen || fadenDa.current === fadenVonAussen) return; fadenDa.current = fadenVonAussen; oeffnen(fadenVonAussen); });   useEffect(() => { if (fadenVonAussen || !mobil || ansicht !== "thread" || typeof window === "undefined" || !window.history) return undefined; const marke = "kt-" + Date.now(), ort = window.location.pathname; try { window.history.pushState({ ...(window.history.state || {}), teamFaden: marke }, ""); } catch { return undefined; } const zu = () => { if (!(window.history.state && window.history.state.teamFaden === marke)) { setCur(""); setAnsicht("list"); } }; window.addEventListener("popstate", zu); return () => { window.removeEventListener("popstate", zu); setTimeout(() => { if (window.history.state && window.history.state.teamFaden === marke && window.location.pathname === ort) window.history.back(); }, 0); }; }, [mobil, ansicht, fadenVonAussen]);   /* 25.12 : un autre écran s'est ouvert depuis le fil (la ville) : on y reste. Son adresse s'écrit juste après ce rangement, d'où le setTimeout */   // neben der Stadt gehört « Zurück » der Spalte (TeamEmpfang.jsx) · 09.11 : Team déjà ouvert → la personne demandée · 11.11 (P027-1) : am Telefon schließt « Zurück » den Faden und verlässt Team nicht (Muster DokumentLeser.jsx:182-194)
  // chatMenu / leftMenu « als gelesen markieren » : le même chemin que l'ouverture du fil (chaque fil a sa RPC de lecture).
  // AUDIT-1111 komm D2 : ce que la puce « Ungelesen » compte (fils Mitarbeiter « ma: », chantier « bs: ») se marque lu aussi, par le chemin de leur ouverture (MaFaden, DispoFaden).
  const gelesenKann = (z) => !nurLesen && z.u > 0 && (z.id === FIX.alle || z.id === FIX.team || z.id.startsWith("g:") || z.id.startsWith("dm:") || (z.id.startsWith("ma:") && !!setMsgs) || (z.id.startsWith("bs:") && !bsKomm && bsFaeden.some((f) => "bs:" + f.id === z.id)));
  const gelesenSetzen = async (z) => {
    if (z.id === FIX.alle) {
      const ids = alleZ.nachrichten.filter((n) => !n.gelesen && !n.mein).map((n) => n.id);
      if (ids.length) { await teamServer.alleGelesen(ids); await alleLaden(); }
    } else if (z.id === FIX.team) {
      const ids = gruppeZuLesen(gruppe.nachrichten, meinIch);
      if (ids.length) { await dispoGruppeRepository.vermerken(meinIch, ids, true); gruppeAnkuendigen(); await gruppeLaden(); }
    } else if (z.id.startsWith("g:")) {
      const g = z.id.slice(2), am = await kommServer.gruppeGelesen(g, { nurLesen });
      if (am) { setGGelesen((x) => new Set(x).add(g)); if (!bsKomm) await gLaden(); }
    } else if (z.id.startsWith("ma:")) {   // AUDIT-1111 komm D2 : comme MaFaden à l'ouverture
      if (!setMsgs || !Array.isArray(msgs)) return;
      const n = maGelesen(msgs, maIdAus(z.id), themen);
      if (n !== msgs) maNachrichtWeg(msgs.filter((m, i) => m && n[i] !== m)); if (n !== msgs) await (fixGros3An() ? setMsgs((alt) => maGelesen(Array.isArray(alt) ? alt : [], maIdAus(z.id), themen)) : setMsgs(n));   /* gros-3 n°12 : sous la clé, la quittance s'applique à la liste FRAÎCHE (setMsgs relit en cas de collision) */
    } else if (z.id.startsWith("bs:")) {   // AUDIT-1111 komm D2 : comme DispoFaden à l'ouverture (même lecteur, même canal)
      const k = z.id.slice(3);
      await chatRepository.alsGelesen(k, lesId, { kanal: dispoKanal(ich.drole) });
      await queryClient.invalidateQueries({ queryKey: chatQK(k) });
      await queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    } else if (z.id.startsWith("dm:")) {
      const k = personen.find((p) => p.email === z.id.slice(3));
      if (!k) return;
      const an = { email: k.email, id: k.id, kontoId: k.kontoId, name: k.name, drole: k.drole, kennung: k.kennung };
      const ids = zuMarkieren(dispoMsgs, ich, an);
      if (ids.length) { const r = await dispoNachrichtenRepository.gelesen({ email: ich.email, kontoId: ich.kontoId }, ids, an); if (r && r.liste) onListe(r.liste); }
    }
  };
  const zeileGelesen = (z) => { if (marke.has(z.id)) markeSetzen(z.id, false); if (gelesenKann(z)) mit(() => gelesenSetzen(z), "Nicht gespeichert"); };
  const alleGelesenSetzen = () => {
    for (const z of zeilenAlle) if (marke.has(z.id)) markeSetzen(z.id, false);
    const offen = zeilenAlle.filter((z) => !z.archiviert && gelesenKann(z));
    if (offen.length) mit(async () => {
      for (const z of offen) if (!z.id.startsWith("ma:")) await gelesenSetzen(z);
      // AUDIT-1111 komm D2 : les fils « ma: » partagent UNE liste (state:msgs) — une seule écriture pour tous, sinon la 2e efface la 1re.
      const ma = offen.filter((z) => z.id.startsWith("ma:"));
      if (ma.length && setMsgs && Array.isArray(msgs)) { let n = msgs; for (const z of ma) n = maGelesen(n, maIdAus(z.id), themen); maNachrichtWeg(msgs.filter((m, i) => m && n[i] !== m)); /* A5 */ if (n !== msgs) await (fixGros3An() ? setMsgs((alt) => { let x = Array.isArray(alt) ? alt : []; for (const z of ma) x = maGelesen(x, maIdAus(z.id), themen); return x; }) : setMsgs(n)); }
    }, "Nicht gespeichert");
    else if (toast) toast(tt("Keine ungelesenen Chats"), "info");
  };
  // KOMM-12 ③ (Proprietaire : « supprimer ou archiver une conversation ») : POUR MOI SEUL, réversible, aucun message effacé.
  const archivieren = (z, an) => mit(async () => { await chatArchiv.setzen(z.id, an); await archivLaden(); if (toast) toast(tt(an ? "Chat archiviert" : "Chat wieder in der Liste")); }, "Nicht gespeichert");
  const archivPunkt = (z) => (nurLesen || !meinArchiv || !z || !archivierbar(z.id) || (z.archiviert && !z.persoenlich) ? null
    : z.archiviert ? { k: "entarchivieren", i: "archive", l: "Archivierung aufheben", tun: () => archivieren(z, false) }
    : { k: "archivieren", i: "archive", l: "Chat archivieren", tun: () => archivieren(z, true) });
  // KOMM-12 ⑧ : épingler (3 au plus — le serveur tranche) et Favoriten, POUR MOI SEUL. Ganzes Team / Alle / Brett sont déjà épinglés d'office.
  const merken = (z, art, an) => mit(async () => { await chatMerker.setzen(z.id, art, an); await merkerLaden();
    if (toast) toast(tt(art === "anheften" ? (an ? "Chat angeheftet" : "Chat gelöst") : (an ? "Zu Favoriten hinzugefügt" : "Aus Favoriten entfernt"))); }, "Nicht gespeichert");
  const merkerPunkte = (z) => {
    if (nurLesen || !meineMerker || !z || !archivierbar(z.id) || z.archiviert) return [];
    const m = meineMerker.get(z.id) || {}, voll = angeheftetZahl(meineMerker) >= MAX_ANGEHEFTET;
    return [
      m.angeheftet_am ? { k: "loesen", i: "pin", l: "Chat lösen", tun: () => merken(z, "anheften", false) }
        : z.pin ? null
        : voll ? { k: "anheften", i: "pin", l: "Chat anheften (höchstens 3)", tun: () => { if (toast) toast(tt("Höchstens 3 angeheftete Chats — erst einen lösen"), "warn"); } }
        : { k: "anheften", i: "pin", l: "Chat anheften", tun: () => merken(z, "anheften", true) },
      m.favorit ? { k: "favorit-weg", i: "star", l: "Aus Favoriten entfernen", tun: () => merken(z, "favorit", false) }
        : { k: "favorit", i: "star", l: "Zu Favoriten hinzufügen", tun: () => merken(z, "favorit", true) },
    ].filter(Boolean);
  };
  const kopfMehr = [...kopfMehrBasis, ...merkerPunkte(zeile)];
  // HOTFIX 10.11 (Proprietaire : « dans un groupe, si on clique sur le nom, on doit être redirigé vers son profil ») :
  // un collègue de la Dispo → son fil et sa Kontaktinfo ; un Mitarbeiter → sa fiche (« Aktionen »). Ganzes Team porte l'adresse ;
  // Alle et les groupes Team ne portent que le nom (complet depuis 112400/112500) : un seul homonyme, sinon pas de lien.
  const profilVon = nurLesen ? null : (m) => {
    const roh = (m && m.roh) || {}, mail = cur === FIX.team ? em(roh.from || "") : "";
    if (mail && mail !== em(ich.email) && personen.some((k) => em(k.email) === mail)) return () => { oeffnen("dm:" + mail); setRechts("info"); };
    const n = profilName(m && m.name);
    if (!n) return null;
    const ko = personen.filter((k) => k && k.email && em(k.email) !== em(ich.email) && (profilName(wer(k)) === n || profilName(k.name) === n));
    if (ko.length === 1) return () => { oeffnen("dm:" + ko[0].email); setRechts("info"); };
    const ma = Array.isArray(msgs) ? maVerz.filter((x) => x && x.id && profilName(x.name) === n) : [];
    if (ma.length === 1 && !ko.length) return () => { oeffnen(maZeilenId(ma[0].id)); setMaAkte(ma[0]); };
    return null;
  };   // KOMM-12 ⑧ : épingler / Favoriten aussi dans le ⋮ du fil
  const zeilenPunkte = (z) => {
    const ungelesen = z.u > 0 || marke.has(z.id);
    return [{ k: "oeffnen", i: "chats", l: "Chat öffnen", tun: () => oeffnen(z.id) },
      ungelesen ? (gelesenKann(z) || marke.has(z.id) ? { k: "gelesen", i: "checks", l: "Als gelesen markieren", tun: () => zeileGelesen(z) } : null)
        : { k: "ungelesen", i: "unread", l: "Als ungelesen markieren", tun: () => markeSetzen(z.id, true) },
      ...merkerPunkte(z), archivPunkt(z)].filter(Boolean);
  };
  const linksPunkte = () => [
    ...(gStand && gStand.darf_anlegen === false ? [] : [{ k: "neu", i: "group", l: "Neue Gruppe", tun: () => setPanel(nurLesen ? "new" : "grp") }]),
    { k: "archiv", i: "archive", l: "Archiviert", tun: () => panelWahl("archived") },
    ...(nurLesen ? [] : [{ k: "allegelesen", i: "checks", l: "Alle als gelesen markieren", tun: alleGelesenSetzen }]),
    { k: "einstellungen", i: "gear", l: "Einstellungen", tun: () => panelWahl("set") }];
  const springen = (id) => {
    const el = rahmen.current && rahmen.current.querySelector('#msgs [data-m="' + id + '"]');
    if (el) el.scrollIntoView({ block: "center" });
    if (mobil) setRechts("");
  };
  // Les rubriques sont DANS Team (palette de Proprietaire). Ce qui se décide ou se lit en entier (un Antrag, un fil du Postfach,
  // la cible d'une Mitteilung) s'ouvre sur son écran de prod : mêmes droits, mêmes portes.
  const panelWahl = (k) => { setPanel(k); setAnsicht("list");   /* 09.11 passe tablettes : Anfragen est une liste de Team, en une colonne on voit la FILE d'abord (plus le portail plein écran d'avant) */ setPostFaden(null); setAnfrVoll(k === "anfr"); };
  // E8 (KOMM-10, 270500) : ＋ → « Anforderung an Mitarbeiter » ouvre le formulaire d'Anforderung avec la source du fil (bezug.konv).
  const [anfBezug, setAnfBezug] = useState(null);
  const onAnforderung = nurLesen ? null : () => { setAnfBezug(anforderungBezug(cur)); setRechts(""); setPanel("outboxNeu"); setAnsicht("list"); };
  // KOMM-DESIGN-10 : le bloc masqué ne vaut que pour Chats (et ses sous-pages Archiviert / Neuer Chat, qui ont leur ←) ; masquer
  // depuis une autre rubrique (en-tête du fil au bureau) ramène à Chats — jamais une rubrique sans rail pour en sortir.
  const KOPF_PANELS = ["chats", "archived", "new"];
  const kopfAus = kopfZu && KOPF_PANELS.includes(panel);
  const kopfSetzen = (zu) => { setKopfZu(zu); kopfZuMerken(zu, { bureau: istBureau() }); if (zu && !KOPF_PANELS.includes(panel)) setPanel("chats"); };   // HOTFIX 11.11 rubriques : au bureau le choix vit pour CETTE ouverture (rien de gardé) ; au téléphone, gardé par appareil comme avant
  const kopfKnopf = (wo) => <KopfKnopf zu={kopfAus} onUmschalten={() => kopfSetzen(!kopfAus)} summe={kopf.summe} rot={kopf.rot} andere={kopf.andere} andereRot={kopf.andereRot} wo={wo} />;
  // E9 (inventaire) : au téléphone, le rail défile jusqu'à l'onglet actif (« Anforderung » restait coupé) — le rail seul, jamais la page.
  useEffect(() => {
    const r = rahmen.current && rahmen.current.querySelector("#rail");
    const a = r && r.querySelector('.rb[aria-current="true"]');
    if (!a || r.scrollWidth <= r.clientWidth + 1) return;
    const ra = r.getBoundingClientRect(), aa = a.getBoundingClientRect();
    if (aa.left >= ra.left && aa.right <= ra.right) return;
    r.scrollTo({ left: r.scrollLeft + aa.left - ra.left - (ra.width - aa.width) / 2, behavior: "instant" });
  }, [panel, kopfAus, mobil]);
  // HOTFIX 10.11 (§50) : hors plein écran, la barre d'onglets défile ; la molette (verticale) la fait glisser de côté.
  useEffect(() => {
    const h = rahmen.current; if (!h) return undefined;
    const rad = (e) => {
      const r = e.target && e.target.closest ? e.target.closest("#rail") : null;
      if (!r || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || r.scrollWidth <= r.clientWidth + 1) return;
      e.preventDefault(); r.scrollLeft += e.deltaY;
    };
    h.addEventListener("wheel", rad, { passive: false });
    return () => h.removeEventListener("wheel", rad);
  }, []);
  const kopfTaste = (e) => {   // Échap masque le bloc (sauf quand un menu ou le panneau de droite le prend)
    if (e.key !== "Escape" || kopfAus || menue || rechts || e.defaultPrevented) return;
    if (rahmen.current && rahmen.current.querySelector(".km-pop")) return;
    e.preventDefault(); kopfSetzen(true);   // marqué : le plein écran (KommVollbild) ne sort pas sur la même touche
  };
  const wilyZu = useCallback(() => { setCur(""); setAnsicht("list"); }, []); useWilyHeim(wilyDa, oeffnen); const nach = (view) => { if (typeof go === "function" && view) go(view); };
  // 09.11 · KOMM-12 (Proprietaire : « tout ce qui est communication dans Team, plus l'ancien système ») — les gestes d'une Anfrage
  const anfGeste = (z, g) => {
    if (g.art === "faden") { setPanel("post"); setPostFaden(z.faden); setAnsicht("thread"); return; }
    if (g.art === "ma" && Array.isArray(msgs)) { oeffnen(maZeilenId(z.maId)); return; }
    if (g.art === "antr") { const id = String(z.id).replace(/^(antrag|sonstig):/, ""); nach("antr"); antragFokus(id); return; }
    if (g.art === "go") nach(g.view);
  };
  const anfArchivieren = (z) => z && z.faden && mit(async () => {
    const ar = await chatRepository.archivieren(z.faden.konvId, { akteur: ich.name || "", drole: ich.drole });
    queryClient.invalidateQueries({ queryKey: ["chat-abt-buero"] }); setAnfWahl(null); setAnsicht("list");
    if (toast) toast(ar && ar.nurAnsicht ? tt("Nur Ansicht — archivieren kann nur die Abteilung") : tt("Unterhaltung archiviert"));   // e19b
  }, "Archivieren fehlgeschlagen");
  const mitteilungOeffnen = (z) => {
    if (z.ungelesen) Promise.resolve(glocke.markGelesen(z.id)).catch(() => {});
    if (z.chat) oeffnen(z.chat); else if (z.ziel && dtZielAnfrage(z.ziel.dispoTeam)) oeffnen(z.ziel.dispoTeam); else nach((z.ziel && z.ziel.view) || "msgs");
  };

  // --- la colonne gauche (renderLeft) ---
  const { wartet: wartetListe, von: wartetVon, sicht: zeilenSicht } = useOhneAntwort({ msgs, themen, weeks: data && data.weeks, jetzt, alle: zeilenAlle, zeilen, filter }); /* A5 (23.12, clé komm:ohne_antwort_1223) */ const zeileKnopf = (z) => (
    <button key={z.id} className={"row " + (z.u || marke.has(z.id) ? "unread" : "")} style={{ "--c": z.farbe, ...(wartetVon(z.id) ? { height: "auto", paddingBlock: "var(--sp-2)" } : null) }} data-online={String(z.id).startsWith("dm:") && onlineMenge.has(String(z.id).slice(3)) ? "" : undefined} aria-current={z.id === cur && !mobil ? "true" : "false"} onClick={() => oeffnen(z.id)} data-anker={"team.zeile." + z.id}>
      <Av z={mitFoto(z)} />
      <span className="body">
        <span className="l"><span className="nm">{tt(z.titel)}</span><span className="tm">{tt(z.tm)}</span></span>
        <span className="l"><span className="pv">{z.id === FIX.alle && gebVorschau ? <span className="km-geb-pv" data-anker="team.zeile.geburtstag">{gebVorschau}</span> : <>{z.mein && z.stand ? <span className={"km-tick" + (z.stand === "gelesen" ? " km-gelesen" : "")}><Tick stand={z.stand} /></span> : z.wer}{ohneZeichen(tt(z.pv))}</>}</span>
          <span className="ics">{stummZeilen.has(z.id) && <span className="km-stumm" title={tt("Stummgeschaltet")} aria-label={tt("Stummgeschaltet")} data-anker="team.zeile.stumm"><Ic n="mute" /></span>}{z.pin && <Ic n="pin" />}{z.u > 0 && <span className={"badge" + (z.urg ? " urg" : "")} data-anker={z.urg ? "team.zeile.dringend" : undefined}>{z.u}</span>}
            <span className="rowmenu" role="button" tabIndex={0} aria-label={tt("Chat-Menü")} aria-haspopup="menu" data-anker={"team.zeile.menue." + z.id}
              onClick={(e) => { e.stopPropagation(); const a = e.currentTarget; setMenue((x) => (x && x.anker === a ? null : { art: "zeile", anker: a, z })); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); const a = e.currentTarget; setMenue({ art: "zeile", anker: a, z }); } }}><Ic n="chev" /></span></span></span>{wartetVon(z.id) && <span className="km-wartet-z" data-anker="team.zeile.wartet">{tt(wartetVon(z.id).satz)}</span>}
      </span>
    </button>);
  let links;
  if (panel === "aufg") links = <AufgabenPanel todos={todos} ich={{ ...(aufgabenIch || {}), drole: ich.drole || "" }} jetzt={jetzt} darfModul={darfTodos} go={go} nurLesen={!!nurLesen} toast={toast} />;
  else if (panel === "outbox") links = <AnforderungenPanel lesung={anfLesung} ansicht={anforderungenAnsicht} busy={busy || !!nurLesen} onVerwalten={() => { setAnfZiel(""); setPanel("outboxVerwalten"); }}
    onErinnern={(ids) => mit(async () => { const n = await anforderungenRepository.erinnern(ids); if (fixGros3An()) { try { setAnfLesung(await anforderungenRepository.lesen()); } catch (e) { console.warn("[komm] Anforderungen relesen", e); } } else setAnfLesung(await anforderungenRepository.lesen());   /* gros-3 n°40 : les rappels partis ne se disent plus « Nicht gesendet » si seule la relecture échoue */ if (toast) toast(tt(erinnertSatz(n)), erinnertSatz(n) === ERINNERT_KEINE ? "warn" : undefined); }, "Nicht gesendet")} />;
  else if (panel === "outboxVerwalten") links = <><div className="lh sub"><button className="ib" aria-label={tt("Zurück")} onClick={() => setPanel("outbox")}><Ic n="back" /></button><h1>{tt("Anforderungen")}</h1></div>
    <div className="list"><Suspense fallback={null}><DispoAnforderungen key={anfZiel} startAuf={anfZiel} toast={toast} nurLesen={!!nurLesen} mitarbeiter={mitarbeiter} data={data} /></Suspense></div></>;
  else if (panel === "outboxNeu") links = <><div className="lh sub"><button className="ib" aria-label={tt("Zurück")} onClick={() => { setPanel("chats"); if (zeile) setAnsicht("thread"); }}><Ic n="back" /></button><h1>{tt("Neue Anforderung")}</h1></div>
    <div className="list"><Suspense fallback={null}><DispoAnforderungen key={(anfBezug && anfBezug.nachricht) || ""} toast={toast} nurLesen={!!nurLesen} mitarbeiter={mitarbeiter} data={data} bezug={anfBezug} startNeu /></Suspense></div></>;
  else if (panel === "bell") links = <MitteilungenPanel glocke={glocke} jetzt={jetzt} onOeffnen={mitteilungOeffnen} pushStatus={pushStatus} onPush={pushAktivieren} onPushAus={nurLesen ? null : pushDeaktivieren} />;
  else if (panel === "anfr") links = <Suspense fallback={null}><AnfragenRubrik wahl={anfWahl && anfWahl.id} onWahl={(z) => { setAnfWahl(z); setAnsicht("thread"); }}
    quelle={{ data, drole: ich.drole, ansichten: ansichten || [], schreibRechte: (data && data.stammdaten && data.stammdaten.schreibrechte) || null, msgs, topics: themen === undefined ? null : themen, antraege: antraegeHier, lnState, michId: (postIch && postIch.id) || null }} /></Suspense>; else if (panel === "post") links = <PostfachPanel faeden={postFaeden} drole={ich.drole} jetzt={jetzt} onOeffnen={(f) => { setPostFaden(f); setAnsicht("thread"); }} mitarbeiter={verzMa} nurLesen={!!nurLesen} toast={toast} onSchreiben={Array.isArray(msgs) ? (id) => oeffnen(maZeilenId(id)) : null} go={go} ansichten={ansichten} />;
  else if (panel === "antr" && antrSicht) links = <AntraegePanel antraege={antraegeHier} drole={ich.drole} jetzt={jetzt} onOeffnen={(z) => { nach("antr"); antragFokus(z.id); }} rechte={(bsKomm && bsKomm.antragRechte) || null} nurAnsicht={antrLeser} />;
  else if (panel === "set") links = <EinstellungenPanel foto={fotoVonAdresse(ich.email)} name={(dgNamen && ich.kontoId && dgNamen.mitglieder[String(ich.kontoId).toLowerCase()]) || ich.name} pushStatus={pushStatus} onPush={pushAktivieren} onPushAus={nurLesen ? null : pushDeaktivieren} onArchiv={() => panelWahl("archived")} onProfil={() => panelWahl("me")} wand={wand} fadenWand={fadenWand} setFadenWand={setFadenWand} chats={zeilenAlle.filter((z) => !z.archiviert).map((z) => ({ id: z.id, titel: tt(z.titel) }))} setWand={setWand} nurLesen={!!nurLesen} toast={toast} />;
  else if (panel === "me") links = <ProfilPanel foto={fotoVonAdresse(ich.email)} name={(dgNamen && ich.kontoId && dgNamen.mitglieder[String(ich.kontoId).toLowerCase()]) || ich.name} drole={ich.drole} onKonto={() => nach("konto")} ich={ich} dispoMitglieder={gruppe.mitglieder} onNameNeu={() => setNamenNeu((x) => x + 1)} dispoProfiles={dispoProfiles} setDispoProfiles={setDispoProfiles} toast={toast} nurLesen={!!nurLesen} />;
  else if (panel === "archived") links = <><div className="lh sub"><button className="ib" aria-label={tt("Zurück")} onClick={() => panelWahl("chats")}><Ic n="back" /></button><h1>{tt("Archiviert")}</h1></div>
    <div className="list" id="clist">{zeilenArchiv.map(zeileKnopf)}{!zeilenArchiv.length && <div className="empty-l">{tt("Keine Chats")}</div>}</div></>;
  else if (panel === "grp") links = <NeueGruppe kandidatenLaden={gKandidaten} onAnlegen={gAnlegen} onZurueck={() => setPanel("new")} nurLesen={!!nurLesen} />;
  else if (panel === "new") links = <><div className="lh sub"><button className="ib" aria-label={tt("Zurück")} onClick={() => setPanel("chats")}><Ic n="back" /></button><h1>{tt("Neuer Chat")}</h1></div>
    <div className="list">{!nurLesen && !(gStand && gStand.darf_anlegen === false) && <button type="button" className="row km-ng-start" onClick={() => setPanel("grp")} data-anker="team.neu.gruppe"><span className="av km-ng-bild"><Ic n="group" /></span>
      <span className="body"><span className="l"><span className="nm">{tt("Neue Gruppe")}</span></span><span className="l"><span className="pv">{tt("Mitglieder auswählen")}</span></span></span></button>}{personen.filter((k) => k.email).map((k) => (
      <button key={k.email} className="row" onClick={() => oeffnen("dm:" + k.email)}><PersonAv foto={fotoVonAdresse(k.email)} ab={avatarFarbe(k.email)} ini={initialen(wer(k))} label={wer(k)} />
        <span className="body"><span className="l"><span className="nm">{wer(k)}</span></span><span className="l"><span className="pv">{tt(DROLE_LABEL[k.drole] || "Disposition")}{k.online ? " · " + tt("online") : ""}</span></span></span></button>))}
      {!personen.some((k) => k.email) && <div className="empty-l">{tt(leerText(kontenGefallen || profileGefallen, NICHT_GELESEN.kontakte, "Keine Kontakte"))}</div>}
      {Array.isArray(msgs) && maVerz.length > 0 && <NeuMitarbeiter mitarbeiter={maVerz} onWahl={(m) => oeffnen(maZeilenId(m.id))} />}</div></>;
  else links = <>
    <div className="lh"><h1>{tt("Chats")}</h1>
      {kopfKnopf("liste")}
      <button className="ib km-neu-knopf" aria-label={tt("Neuer Chat")} title={tt("Neuer Chat")} onClick={() => setPanel("new")} data-anker="team.neu"><Ic n="newchat" /></button>
      <button className="ib" aria-label={tt("Menü")} title={tt("Menü")} aria-haspopup="menu" aria-expanded={!!menue && menue.art === "links"} data-anker="team.links.menue"
        onClick={(e) => { const a = e.currentTarget; setMenue((x) => (x && x.art === "links" ? null : { art: "links", anker: a })); }}><Ic n="dots" /></button></div>
    <div className="km-kopf" id="km-kopf">
    {teamPushHinweisSichtbar(pushStatus) && !spaeter && <div className="banner" data-anker="team.push"><span className="bi"><Ic n="bell" /></span><span className="t">{tt("Benachrichtigungen über neue Nachrichten erhalten")}{" "}
      {pushStatus === "verweigert" ? <span style={{ display: "block" }}>{tt("Im Browser blockiert — in den Browser-Einstellungen erlauben.")}</span>
        : <button type="button" onClick={pushAktivieren} data-anker="team.push.ja">{tt("Auf diesem Gerät aktivieren ›")}</button>}</span>
      <button className="ib x" aria-label={tt("Später")} onClick={() => setSpaeter(true)} data-anker="team.push.zu"><Ic n="x" /></button></div>}
    <label className="search"><Ic n="search" /><input id="lq" placeholder={tt("Suchen")} aria-label={tt("Chats durchsuchen")} value={q} onChange={(e) => setQ(e.target.value)} /></label>
    <div className="chips">{[["alle", "Alle"], ["ungelesen", "Ungelesen" + (chatsU ? " " + chatsU : "")], ["gruppen", "Gruppen"], ["aufgaben", "Aufgaben"], ...(meineMerker ? [["favoriten", "Favoriten"]] : [])].map(([k, l]) => (
      <button key={k} className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{tt(l)}</button>))}</div>
    </div>
    <div className="km-online" role="group" aria-label={tt("Jetzt online")} data-anker="team.online">
      <span className="km-online-t"><i className="km-on-punkt" aria-hidden="true" />{onlineJetzt.length ? <>{tt("Jetzt online")}<b aria-label={onlineJetzt.length + " " + tt("online")}>{onlineJetzt.length}</b></> : <span>{tt("Gerade niemand online")}</span>}</span>
      {onlineJetzt.length > 0 && <div className="km-online-av">{onlineJetzt.map((k) => (
        <button key={k.email} type="button" className="km-on-p" title={wer(k)} aria-label={tt("Chat mit") + " " + wer(k) + " · " + tt("online")} onClick={() => oeffnen("dm:" + k.email)} data-anker="team.online.person">
          <PersonAv foto={fotoVonAdresse(k.email)} ab={avatarFarbe(k.email)} ini={initialen(wer(k))} label={wer(k)} /><span className="km-on-n">{vornameAnzeige(wer(k))}</span></button>))}</div>}
    </div>
    <div className="list" id="clist">
      {!q && wartetListe && <OhneAntwort liste={wartetListe} an={filter === "wartet" || filter === "ungelesen"} onWahl={setFilter} />}{!q && zeilenArchiv.length > 0 && <ArchivZeile zahl={zeilenArchiv.filter((z) => z.u > 0).length} onClick={() => panelWahl("archived")} />}{wilyDa && filter === "alle" && wilyPasst(q) && <WilyZeile offen={wilyAuf && !mobil} onOeffnen={() => oeffnen(WILY_ID)} />}
      {zeilenSicht.map((z, i) => [(i === 0 || zeilenSicht[i - 1].seite !== z.seite) && <div key={"seite-" + (z.seite || "dispo")} className="km-seite" role="heading" aria-level={3} data-anker={"team.chats.seite." + (z.seite || "dispo")}>{tt(SEITEN[z.seite] || SEITEN.dispo)}</div>, zeileKnopf(z)])}   {/* HOTFIX 09.11 (Proprietaire) : Dispo et Mitarbeiter, deux côtés titrés */}
      {!zeilenSicht.length && <div className="empty-l">{tt(q ? "Keine Chats oder Kontakte gefunden" : "Keine Chats")}</div>}
    </div></>;

  // --- le rail (renderRail) : Chats · Mitteilungen · Postfach | Aufgaben · Anträge · Anforderung ---
  /* KOMM-12 (ordre de Proprietaire : photo et nom d'un groupe) — UN seul calcul pour le menu ⋮ du fil ET la Gruppeninfo :
     · un groupe de Team : sa fenêtre existante (membres compris), au Verwalter du groupe ;
     · « Ganzes Team » (groupe Dispo) : sa fenêtre à lui, si le serveur a dit darf_verwalten. Sans la
       migration 20261109100000 le serveur ne rend pas 'gruppe', darfVerwalten est faux, et rien ne s'affiche. */
  const gruppeVerwalten = nurLesen ? null
    : gId && gOffen && gOffen.id === gId && gOffen.verwalter ? () => setGVerw(true)
      : cur === FIX.team && gruppe.profil && gruppe.profil.darfVerwalten ? () => setDgVerw(true)
        : cur === FIX.alle && alleProf && alleProf.darfVerwalten ? () => setAlleVerw(true)
          : null;
  const pille = (k) => (zahl[k] ? <span className={"c" + (["bell", "post"].includes(k) ? "" : " k")} data-r={k === "outbox" ? "1" : undefined}>{zahl[k]}</span> : null);
  const rb = (k, l, c = null, lb = l) => (
    <button key={k} className="rb" aria-label={tt(l)} aria-current={panel === k || (k === "chats" && ["archived", "new"].includes(panel)) || (k === "outbox" && ["outboxVerwalten", "outboxNeu"].includes(panel)) ? "true" : "false"} onClick={() => panelWahl(k)} data-anker={"team.rail." + k}>
      <span className="rpill"><Ro n={k} /></span><span className="lb">{tt(lb)}</span>{c || pille(k)}</button>);
  return (<>{fadenVonAussen ? null : <TeamAnkunft faden={cur} schreibt={ansicht === "thread" || !mobil} />}
    <div className="teamapp" id="komm-maquette" ref={rahmen} data-anker="team.chat" {...teamPremiumAttribute()} {...chatAvatarProportionAttribute()} onKeyDown={kopfTaste} style={wandJetzt !== WALLS[0] ? { "--wallc": wandJetzt } : undefined}>
      <div className="shell">
        <div className="app" id="app" data-view={ansicht} data-kopf={kopfAus ? "zu" : "auf"} data-ohne-faden={OHNE_FADEN.includes(panel) || (panel === "post" && !postFaden) ? "" : undefined}>
          <nav className="rail" id="rail" aria-label={tt("Bereiche")}>
            {rb("chats", "Chats", chatsU ? <span className="c">{chatsU}</span> : null)}
            {rb("bell", "Benachrichtigungen", null, "Meldungen")}   {/* 10.11 « trop espacé » : onglets de 88 px — le nom court sur l'onglet, le complet pour la lecture d'écran */}
            {rb("post", "Postfach")}
            <span className="rsep" />
            {rb("aufg", "Aufgaben")}
            {antrSicht && rb("antr", "Anträge")}
            {rb("outbox", "Anforderungen", null, "Anforderung")}{rb("anfr", "Anfragen")}   {/* KOMM-11 : après les rubriques de la maquette, qui gardent leur place */}
            <span className="sp" />
            <button className="rb sm" aria-label={tt("Einstellungen")} aria-current={panel === "set" ? "true" : "false"} onClick={() => panelWahl("set")} data-anker="team.rail.set"><span className="rpill"><Ro n="gear" /></span></button>
            <button className="rb sm me" aria-label={tt("Profil")} aria-current={panel === "me" ? "true" : "false"} onClick={() => panelWahl("me")} data-anker="team.rail.me"><PersonAv foto={fotoVonAdresse(ich.email)} ab={AVC[0]} ini="DU" cls="xs" label="Profil" /></button>
          </nav>
          {sakraHier && <SakraZeilenQuelle ich={ich} onStand={setSakraStand} />}<aside className="left" id="left" aria-label={tt("Chats")}><VollbildLeiste />{links}</aside>
          <main className="chat" id="chat" aria-label={tt("Gespräch")}>
            {wilyAuf && panel !== "anfr" && !(panel === "post" && postFaden) ? <WilyPlatz onZurueck={wilyZu} /> : panel === "anfr" ? <Suspense fallback={null}><AnfrageDetail z={anfWahl} busy={busy} nurLesen={!!nurLesen} onZurueck={() => { setAnfWahl(null); setAnsicht("list"); }}
              onSchreiben={Array.isArray(msgs) ? (id) => oeffnen(maZeilenId(id)) : null} onArchivieren={anfArchivieren} onGeste={anfGeste} /></Suspense> : panel === "post" && postFaden ? <section className="km-postfach-voll" data-anker="team.postfach.faden" aria-label={tt(postFaden.abteilung ? postFaden.abteilung.label : "Postfach")}><TeamFadenKopf anker="team.postfach.kopf" av={<AbtAv ik={dienstIkone(postFaden.abteilungId, postFaden.abteilung ? postFaden.abteilung.label : "")} cls="sm" />}
                titel={tt(postFaden.abteilung ? postFaden.abteilung.label : "Postfach")} unter={[postFaden.wer, postMa && postMa.funktion ? String(postMa.funktion) : "", (alleSehen && !postAbteilungEigene(ich.drole, postFaden.abteilungId)) ? tt(postNurAnsichtGrund(postFaden.abteilungId)) : ""].filter(Boolean).join(" · ")} archiviert={!!postFaden.archiviert} onZurueck={() => { setPostAkte(false); setPostFaden(null); setAnsicht("list"); }}>
                {postMa && postMa.tel && <a className="ib" href={anrufHref(postMa.tel)} aria-label={tt("Anrufen")} title={tt("Anrufen")} data-anker="team.postfach.anrufen"><Ic n="phone" /></a>}
                {postMa && Array.isArray(msgs) && !nurLesen && <button type="button" className="ib" aria-label={tt("Nachricht an") + " " + (postMa.name || postFaden.wer)} disabled={alleSehen && !postAbteilungEigene(ich.drole, postFaden.abteilungId)} title={(alleSehen && !postAbteilungEigene(ich.drole, postFaden.abteilungId)) ? tt(postNurAnsichtGrund(postFaden.abteilungId)) : tt("Nachricht an") + " " + (postMa.name || postFaden.wer)} onClick={() => { setPostAkte(false); setPostFaden(null); setPanel("chats"); oeffnen(maZeilenId(postMa.id)); }} data-anker="team.postfach.schreiben"><Ic n="chats" /></button>}
                {postMa && !nurLesen && <button type="button" className="ib" aria-label={tt("Aktionen")} disabled={alleSehen && !postAbteilungEigene(ich.drole, postFaden.abteilungId)} title={(alleSehen && !postAbteilungEigene(ich.drole, postFaden.abteilungId)) ? tt(postNurAnsichtGrund(postFaden.abteilungId)) : tt("Aktionen")} aria-pressed={postAkte === postFaden.konvId} onClick={() => setPostAkte((x) => (x === postFaden.konvId ? false : postFaden.konvId))} data-anker="team.postfach.aktionen"><Ic n="dots" /></button>}
              </TeamFadenKopf>{postAkte === postFaden.konvId && postMa ? <PostfachAktionen maId={postMa.id} wer={postMa.name || postFaden.wer} funktion={postMa.funktion ? String(postMa.funktion) : ""} nurLesen={!!nurLesen} toast={toast} onZurueck={() => setPostAkte(false)} onSchreiben={Array.isArray(msgs) ? () => { setPostAkte(false); setPostFaden(null); setPanel("chats"); oeffnen(maZeilenId(postMa.id)); } : null} tel={postMa.tel ? anrufHref(postMa.tel) : ""} go={go} ansichten={ansichten} />
              : <Suspense fallback={null}><DispoFaden faden={{ id: postFaden.konvId, baustelle: (postFaden.abteilung ? tt(postFaden.abteilung.label) + " · " : "") + (postFaden.wer || ""), team: postFaden.wer ? [{ name: postFaden.wer, id: postFaden.maId || null }] : [], archiviert: !!postFaden.archiviert, abteilungId: postFaden.abteilungId }} data={data} me={{ id: (postIch && postIch.id) || ich.kontoId || null, name: (postIch && postIch.name) || ich.name || "" }} tt={tt} toast={toast} drole={ich.drole} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} nurLesen={!!nurLesen || (alleSehen && !postAbteilungEigene(ich.drole, postFaden.abteilungId))} onZurueck={() => { setPostFaden(null); setAnsicht("list"); }} /></Suspense>}</section> : cur.startsWith("bs:") && bsFaeden.some((f) => "bs:" + f.id === cur) ? <section className="km-postfach-voll" data-anker="team.baustelle.faden" aria-label={tt("Baustellen-Chat")}>{(() => { const f = bsFaeden.find((x) => "bs:" + x.id === cur); const n = Array.isArray(f.team) ? f.team.length : 0;
                return <TeamFadenKopf anker="team.baustelle.kopf" av={<span className="av sm soft km-fk-bs"><Ic n="site" /></span>} titel={f.baustelle} unter={[tt("Baustellen-Chat"), n ? n + " " + tt("Mitarbeiter") : ""].filter(Boolean).join(" · ")} archiviert={!!f.archiviert} onZurueck={() => { setCur(""); setAnsicht("list"); }} />; })()}<WeiterChat faden={cur} sache={{ art: "baustelle", id: "", name: (bsFaeden.find((f) => "bs:" + f.id === cur) || {}).baustelle }} /><Suspense fallback={null}><DispoFaden key={cur} faden={bsFaeden.find((f) => "bs:" + f.id === cur)} data={data} me={{ id: (postIch && postIch.id) || ich.kontoId || null, name: (postIch && postIch.name) || ich.name || "" }} tt={tt} toast={toast} drole={ich.drole} schreibRechte={(data && data.stammdaten && data.stammdaten.schreibrechte) || null} nurLesen={!!nurLesen} onZurueck={() => { setCur(""); setAnsicht("list"); }} /></Suspense></section>
              : cur === FIX.sakra && sakraHier ? <section className="km-postfach-voll" data-anker="team.sakra"><div className="maapp km-sakra-ma" ref={sakraRahmen}><MaTeamUnterSchirm art="sakra" buero={sakraMichBuero(ich)} onZurueck={() => { setCur(""); setAnsicht("list"); }} /></div></section>               : cur === FIX.brett && brettProps ? <section className="km-postfach-voll" data-anker="team.brett"><TeamFadenKopf anker="team.brett.kopf" titel={tt("Schwarzes Brett")} onZurueck={() => { setCur(""); setAnsicht("list"); }} /><Suspense fallback={null}><SchwarzesBrettFaul {...brettProps} onAnforderung={nurLesen ? null : (b) => { if (!b) return; setAnfBezug(b); setRechts(""); setPanel("outboxNeu"); setAnsicht("list"); }} /></Suspense></section> : maOffen && maAkte && maAkte.id === maOffen.id ? <section className="km-postfach-voll" data-anker="team.ma.akte"><PostfachAktionen maId={maOffen.id} wer={maOffen.name || maOffen.id} funktion={maOffen.funktion ? String(maOffen.funktion) : ""} nurLesen={!!nurLesen} toast={toast} onZurueck={() => setMaAkte(null)} onSchreiben={() => setMaAkte(null)} tel={maOffen.tel ? anrufHref(maOffen.tel) : ""} go={go} ansichten={ansichten} /></section>
              : maOffen ? <Suspense fallback={null}><MaFaden key={cur} data={quellen.data} onAktionen={nurLesen ? null : () => setMaAkte(maOffen)} ma={maOffen} msgs={msgs} setMsgs={setMsgs} themen={themen} von={(dgNamen && ich.kontoId && dgNamen.mitglieder[String(ich.kontoId).toLowerCase()]) || ich.name || tt(DROLE_LABEL[ich.drole] || "Disposition")} nurLesen={!!nurLesen} toast={toast} onZurueck={() => setAnsicht("list")} /></Suspense>
              : zeile ? <Gespraech key={zeile.id} vorlage={cur === FIX.alle && gebSelbst && gebEntw ? gebEntw.vorlage : null} oben={cur === FIX.alle ? gebKarte : null} onProfil={profilVon} fotoVon={fotoVonBlase} onBearbeiten={onBearbeiten} bearbeitenMax={MAX_ZEICHEN[bearbQuelle] || 4000} zeile={zeile} eintraege={ansichtE} untertitel={untertitel} sys={sys} istGruppe={istGruppe} kannSchreiben={kannSchreiben} sperre={sperre}
                onAudio={onAudio} arten={arten} onSenden={onSenden} onAntwort={onAntwort} onErledigt={onErledigt} onZurueck={() => setAnsicht("list")} quellen={quellen} busy={busy}
                pin={pin} onAnheften={onAnheften} onZusagen={onZusagen} toast={toast}
                dringendOk={cur === FIX.alle ? alleTyp : gId ? gruppeDringendOk(gOffen && gOffen.id === gId ? gOffen : null) : true} zitatOk={!nurLesen && (cur === FIX.team || !!kollege || (cur === FIX.alle && alleZ.darfSchreiben) || !!gId)} zitatVon={cur === FIX.alle || gId ? teamZitatVon : zitatBauen} fuerMichOk={!!kollege} onRuecknahme={onRuecknahme} onAlsAufgabe={onAlsAufgabe} bestOk={!!gId && darfBestaetigungVerlangen(gOffen && gOffen.id === gId ? gOffen : null)} onReagieren={gId || cur === FIX.archiv ? null : cur === FIX.alle && (nurLesen || alleReakt === null) ? null : onReagieren}
                onRechts={setRechts} onSchliessen={() => { setRechts(""); setCur(""); setAnsicht("list"); }} mobil={mobil}
                onAbstimmen={onAbstimmen} onUmfrageEnde={onUmfrageEnde} umfrageNeu={!!onUmfrageNeu} kopfKnopf={kopfKnopf("faden")} onAnforderung={onAnforderung} onVerwalten={gruppeVerwalten} kopfMehr={[...kopfMehr, archivPunkt(zeile)].filter(Boolean)} onLoeschen={onLoeschen} onEntfernen={onEntfernen} onKopieren={onKopieren} onWeiterleiten={nurLesen ? null : (roh) => setWeiter(weiterQuelle(roh))} onInfo={nachrichtInfo} onWily={nurLesen ? null : wilyBeauftragen} />
              : <div className="welcome"><Ic n="chats" /><b>{tt("Team")}</b><span>{tt("Wähle einen Chat aus.")}</span></div>}
          </main>{/* UN SEUL portail (banc n301 ④) pour les DEUX fenêtres de gestion d'un groupe : celle d'un groupe de Team
              (membres compris) et, KOMM-12, celle de « Ganzes Team » — le groupe Dispo, qui n'a pas de liste de
              membres puisque sa composition EST le rôle disposition. Même raison qu'au premier jour : le cadre KOMM
              porte container-type, qui deviendrait le bloc conteneur de leur position:fixed. */}
          {(gVerw || dgVerw || alleVerw || weiter || info) && !nurLesen && createPortal(<Suspense fallback={null}>
            {info ? <NachrichtenInfo {...info} onZu={() => setInfo(null)} />
            : weiter ? <WeiterleitenDialog text={weiter} ziele={weiterZiele(zeilenAlle, { alleDarf: !!alleZ.darfSchreiben && !(alleTk && fixGros3An()) }).map((z) => ({ id: z.id, titel: z.titel }))} onSenden={weiterSenden} onZu={() => setWeiter("")} />   /* KOMM-12 ④ : la fenêtre « Weiterleiten » passe par le MÊME portail unique (banc n301) */
            : gVerw && gId && gOffen && gOffen.id === gId && gOffen.verwalter
              ? <GruppeBearbeiten server={gruppenServer} tt={tt} toast={toast} gruppe={gOffen} onZu={() => { setGVerw(false); gOeffnen(gId); gLaden(); }} />
              : dgVerw && cur === FIX.team && gruppe.profil && gruppe.profil.darfVerwalten
                ? <DispoGruppeProfil profil={gruppe.profil} toast={toast} onZu={() => setDgVerw(false)}
                    onSpeichern={async (a) => { await dispoGruppeRepository.profilSetzen(meinIch, a); gruppeAnkuendigen(); await gruppeLaden(meinIch, dispoProfiles); }} />
                : alleVerw && cur === FIX.alle && alleProf && alleProf.darfVerwalten
                  ? <DispoGruppeProfil profil={alleProf} toast={toast} onZu={() => setAlleVerw(false)}
                      onSpeichern={async (a) => { setAlleProf(await alleProfilRepository.setzen(a, { nurLesen: !!nurLesen })); }} />
                  : null}
          </Suspense>, document.body)}
          <aside className="right" id="right" hidden={!(rechts && zeile)} aria-label={tt(rechts === "search" ? "Nachrichten durchsuchen" : rechts === "umfrage" ? "Umfrage erstellen" : "Info")}>
            {rechts && zeile && <RechtsPanel key={zeile.id + rechts} art={rechts} zeile={zeile} istGruppe={istGruppe} untertitel={untertitel} sys={sys} eintraege={ansichtE} uhr={uhr}
              onVerwalten={gruppeVerwalten}
              onArt={setRechts} onZu={() => setRechts("")} onSprung={springen} onUmfrageNeu={onUmfrageNeu} busy={busy} />}
          </aside>
          {menue && <Menue anker={menue.anker} onZu={() => setMenue(null)} label={menue.art === "links" ? "Menü" : "Chat-Menü"} punkte={menue.art === "links" ? linksPunkte() : zeilenPunkte(menue.z)} />}
        </div>
      </div>
    </div></>
  );
}
