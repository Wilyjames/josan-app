// ============================================================
//  08.11.2026 · LAUF 4 · B1 — l'onglet Team du Mitarbeiter, version maquette (team.html#ma).
//  Monté par App.jsx (sous jeton de A) à la place de MaChat quand MA_TEAM_B1 est vrai ; reçoit
//  les MÊMES props que MaChat. Liste, héros et Gesendet : vues converties (TeamChats, TeamGesendet).
//  Un fil ouvert, Alle Mitarbeiter, les groupes : les composants de PROD déjà branchés
//  (ChatFil : CH-07 alsGelesen, CH-08 réactions, CH-10 pièces jointes ; AlleMitarbeiterKanal CH-04 ;
//  TeamGruppen D8/G7). B1-r3 : Für dich est sur la palette (TeamFuerDich, TS-02) — DÉCIDÉ : la forme maquette du fil ouvert reste à convertir,
//  le comportement est celui de prod (le plus réversible).
// ============================================================
import { klartextBreit } from "../../lib/klartextBreit.js"; import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { useWurzelMarke } from "../gemeinsam/wurzelMarke.js";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { chatRepository } from "../chat/repository.js";
import MeinStatus from "../chat/components/ChatStatus.jsx";
import { FuerDichRechts } from "./TeamChats.jsx";
import { ChatFil } from "../chat/components/MaChatSchichten.jsx";
import { abteilungKonvId, partnerAus } from "../chat/logic.js";
import TeamFil from "./TeamFil.jsx"; import { ausChatMaAn } from "../wilyChat1225/schalter.js"; import { satzFuerMich } from "../wilyChat1225/satz.js"; import { WilyFaden, mitWilyZeile, mitWilyFuerDich, nachDerFeuille, wilyFadenAn } from "../wilyTeam1224/imTeam.js";   // 24.12 : « Frag Wily », un chat de plus (clé team:wily_faden_1224 ; AUS : rien, ni ligne ni téléchargement)
import { unterSchirmZiel } from "./teamUnterSchirm.js"; import { teamStartUnter } from "./teamZiel.js";
// MA-13 : le plein écran de Team au bureau (ordre de Proprietaire : « il faut également le vollbild modus »)
import { useTeamVollbild } from "./useTeamVollbild.js";

// B1-r4 (consigne 5) : les sous-écrans de B2 (claude/ma-design-b2 eb4c056640, ACCEPTÉ) par import STATIQUE.
import MaTeamUnterSchirm from "../maTeamB2/MaTeamUnterSchirm.jsx";
import "../maTeamB2/team-b2.css"; /* HOTFIX 13.11 : la feuille du sous-écran, au même rang qu'avant */ import AlleMitarbeiterKanal from "../chat/components/AlleMitarbeiterKanal.jsx";
import TeamGruppen from "../chat/components/TeamGruppen.jsx";
// 09.11.2026 (Proprietaire) : l ancien SakraKanal n est plus monté dans Team — le fil Sakra est TeamSakra (MaTeamUnterSchirm art="sakra").
import MaAnschlaege from "../anschlaege/components/MaAnschlaege.jsx";
import { BrettAlsKanal } from "../anschlaege/brettKanal.js";
import { istSakra } from "../ln/logic.js";
import { maAnsichtLesequittung } from "../../lib/roles.js";
import { useNotifications } from "../notifications/hooks.js";
import { zaehleUngelesen } from "../notifications/logic.js";
import DispoFaden from "./DispoFaden.jsx";
import TeamChats from "./TeamChats.jsx"; import { zuAntraege } from "../../lib/navigation/zuAntraege.js";
import TeamGesendet from "./TeamGesendet.jsx";
import TeamFuerDich from "./TeamFuerDich.jsx"; import { useLeseFehler } from "../../lib/leseFehlerHook.js"; import { leseFehlerOhneKopie, zustandNeuLesen } from "../../lib/leseFehler.js";
import { useTeamFuerDich } from "./useTeamFuerDich.js";
import { gesendetZahl } from "./gesendetGruppen.js";
import { mitteilungsZeilen } from "./chatsZeilen.js";
import { useTeamMaChats, useTeamMaHeld } from "./useTeamMaChats.js";
import { standardFaden, heldMitFuerDich, sakraHeuteAuf } from "./heldImmer.js"; import { namenIm } from "../wilyChat1225/empfaenger.js";
import { useTeamPush } from "./teamPush.js";
import { usePaletteTeam } from "./paletteLaden.js";
import { useTeamMaGesendet } from "./useTeamMaGesendet.js";
// FIX-TEAM · inventaire n°5 : « Anträge & Belege » ouvre la FEUILLE palette (C2Menu), plus la grille emoji legacy de l'onglet antr
import MaC2EinreichenBlatt from "../ma-einreichen/MaC2EinreichenBlatt.jsx"; import { EINREICHEN_ZURUECK_EVENT } from "../ma-einreichen/ma-c2-verdrahtung.js";
import GesendetBlatt from "./GesendetBlatt.jsx"; import { fuerDichPastille } from "./fuerDichPalette.js";   // t-mateam V-08, V-07
import { blattZiel } from "./antraegeBlatt.js";
import { schichtZumOeffnen, bauAktiv } from "./schichtOeffnen.js";
import NeuNachrichtBlatt from "./NeuNachrichtBlatt.jsx"; import { useTeamZurueckGeste } from "./teamZurueckGeste.js"; import { standHalten, standWieder } from "../ma-design/standHerkunft.js";   // rev-mateam P007-1
import { offeneAntraege } from "../../lib/smart/beifahrerMitarbeiter.js";

function Zurueck({ onZurueck, tt }) {
  return <button type="button" className="btn-ghost" data-anker="ma-team-b1.zurueck" onClick={onZurueck}>‹ {tt("Zurück")}</button>;
}

// bureau (≥ 1024 px, comme la palette) : liste | volet ; le fil s'ouvre dans le volet droit
const BREIT = "(min-width: 1024px)";
import { useBreit } from "./teamBreit.js";   // rev-mateam (N1) : une requête matchMedia par montage (avant : une neuve à chaque rendu)
//   (le hook vit dans teamBreit.js : un fichier de composant n'exporte que des composants ;
//    la borne BREIT reste ici, à côté de celle du plein écran,
//    et TeamMaB1 la passe au hook ;
//    même borne, même retour : vrai au bureau)
//

function TeamMaB1Innen({ data, name, me, antraege: hostAntraege = null, msgs = [], setMsgs = null, toast = null, nurLesen = false, viewAs = null, einreichen = null, tt = (s) => s, startAbteilung = null, onStartGenutzt = null, wily = null }) { const wilyAn = !!wily && wilyFadenAn(); const dkMarke = useWurzelMarke("data-mx-team-dk", null, ".maapp"); /* M3 12.11 PR-verw-l-06 : .maapp:has(.mx-team-dk)>:not(…) → .maapp[data-mx-team-dk]>:not(…) */
  // M4 : la quittance de lecture (n°303) — fausse en vue empruntée, comme MaChat de prod
  const quittiert = maAnsichtLesequittung(viewAs).quittiert;
  // M4 : le vrai compte des Mitteilungen = la pastille de la cloche du MA (même destinataire que l'en-tête)
  const glocke = useNotifications(me && me.id ? { art: "ma", id: me.id } : { art: "ma", id: null });
  useLeseFehler("state:antraege");   // hier oben : unter den frühen return bricht React (zu wenige Hooks)
  const mitteilungen = me && me.id ? zaehleUngelesen(glocke.list) : 0;
  const [dispoThema, setDispoThema] = useState("allgemein");
  // 09.11 APRÈS-A (parité 2) : Tank / Material → onTeam(arg) → le fil de l'Abteilung s'ouvre au montage (même id que zurAbteilung)
  const startKonv = startAbteilung && startAbteilung.id ? abteilungKonvId(startAbteilung.id, name) : null;
  const startUnter = startKonv ? null : teamStartUnter(startAbteilung, { nurLesen });   // V-18 (ba-01) : Heute → le groupe / le Brett
  const [ansicht, setAnsicht] = useState(() => (startKonv ? "fil" : wilyAn && startAbteilung && startAbteilung.wily ? "wily" : "list"));   // list | todo | sent | fil | alle | gruppen | sakra | brett | wily
  const [aktiv, setAktiv] = useState(() => (startKonv ? { art: "abteilung", konvId: startKonv, abteilung: { id: startAbteilung.id, label: startAbteilung.label }, vorlage: "" } : null));
  // consommé une fois : revenir plus tard sur Team rouvre la liste, pas ce fil
  useEffect(() => { if (startAbteilung && onStartGenutzt) onStartGenutzt(); }, [startAbteilung, onStartGenutzt]);
  const [wilyFrage, setWilyFrage] = useState(null); const [voll, setVoll] = useState(false);   // B1-r3 : « Alle Funktionen » → ChatFil de prod
  const [unter, setUnter] = useState(null);   // (d) le sous-écran de B2 ouvert : { art, id }
  const [marke, setMarke] = useState(0);
  const [fehler, setFehler] = useState("");
  const [blatt, setBlatt] = useState(false);   // FIX-TEAM n°5 : la feuille « Anträge & Belege »
  useEffect(() => { const w = standWieder("team", null); if (!w || startKonv) return undefined; const t = setTimeout(() => { setAktiv(w.aktiv); setUnter(w.unter); setAnsicht(w.ansicht); }, 250); return () => clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- lu avant d'être réécrit dessous ; posé après les reculs d'historique de la feuille
  useEffect(() => { standHalten("team", ansicht === "list" ? null : { ansicht, aktiv, unter }); }, [ansicht, aktiv, unter]);   // h98 : la feuille Zwilling fermée, la même conversation
/* AUDIT2-1113 A2-ma-20 : un formulaire ouvert DEPUIS cette feuille y revient par « Zurück » (EINREICHEN_ZURUECK_EVENT). */ const ausBlatt = useRef(false); useEffect(() => { if (typeof window === "undefined") return undefined; const h = () => { if (ausBlatt.current && !nurLesen) { ausBlatt.current = false; setBlatt(true); } }; window.addEventListener(EINREICHEN_ZURUECK_EVENT, h); return () => window.removeEventListener(EINREICHEN_ZURUECK_EVENT, h); }, [nurLesen]);   const michId = (me && me.id) || null;
  const { zeilen, zahlen, privatFertig } = useTeamMaChats({ data, name, me, msgs, marke, nurLesen, glocke: glocke.list || [] }); const zeilenHier = useMemo(() => (wilyAn ? mitWilyZeile(zeilen, { nurLesen }) : zeilen), [wilyAn, zeilen, nurLesen, marke, ansicht]);   // eslint-disable-line react-hooks/exhaustive-deps -- `marke`, `ansicht` : de retour du chat, l'aperçu est sa dernière réponse

  const { held, checkin, offen } = useTeamMaHeld({ data, name, me, nurLesen, toast, eigeneLesung: false });   // rev-mateam : le chiffre vient de Für dich (fd), une lecture
  const pz = usePaletteTeam();   // monde palette : les compteurs de team.png (Für dich 14, Mitteilungen 20) ; null en production
  const push = useTeamPush({ nurLesen, toast });   // B1-r5 : bandeau « Benachrichtigungen aus » sur la vraie permission
  const fdHaus = useTeamFuerDich({ me, nurLesen, toast, tt }); const fdDaten = useMemo(() => (wilyAn ? mitWilyFuerDich(fdHaus.daten, { name, nurLesen }) : fdHaus.daten), [wilyAn, fdHaus.daten, name, nurLesen, marke, ansicht]); /* eslint-disable-line react-hooks/exhaustive-deps -- de retour du chat, relu */ const fd = wilyAn ? { ...fdHaus, daten: fdDaten } : fdHaus;   // « Wartet auf dein Ja » de Wily (clé team:wily_faden_1224 ; AUS : le même objet)
  const gesendet = useTeamMaGesendet(name, { antraege: hostAntraege, meId: me && me.id }, fd.sonstige);   // FIX-TEAM 09.11 (A, n°6) : la MÊME source que la bande Josan (antraege de l'hôte)
  const breit = useBreit(BREIT);
  // MA-13 : UN SEUL état de plein écran pour l'écran Team ; la liste et le fil portent chacun son geste
  const vb = useTeamVollbild();
  const qc = useQueryClient();
  // B1-r8 : le retour à la liste invalide CIBLÉ les deux lectures de l'écran (Alle Mitarbeiter, groupes) — la clé change aussi (marke), mais Heute lit « team-gruppen-meine » sous une autre clé
  /* AUDIT2-1113 (Team) : au téléphone le fil cache la liste où vit l'alerte — l'échec de « Privat schreiben » se dit aussi par toast, */ /* et le retour à la liste efface l'alerte périmée. */ const sagFehler = useCallback((m) => { setFehler(m); if (typeof toast === "function") toast(m, "err"); }, [toast]); const zurueck = useCallback(() => { setFehler(""); setAktiv(null); setVoll(false); setAnsicht("list"); setMarke((m) => m + 1); qc.invalidateQueries({ queryKey: ["team-alle"] }); qc.invalidateQueries({ queryKey: ["team-gruppen-meine"] }); }, [qc]); useTeamZurueckGeste(ansicht !== "list" && !breit && !nurLesen, zurueck);   // rev-mateam P007-1 : Retour ferme le sous-écran

  const fadenStart = useRef(startAbteilung && (startAbteilung.konvId || startAbteilung.dispo) ? startAbteilung : null);   // A5 : la cloche « Neue Nachricht » nomme SON fil
  const oeffne = useCallback(async (z) => {
    setFehler("");
    if (z.art === "alle") return setAnsicht("alle"); if (z.art === "wily") { setWilyFrage(z.frage || z.ausChat ? { frage: z.frage, auftrag: z.auftrag || null, ausChat: z.ausChat || null } : null); return setAnsicht("wily"); }
    const u = unterSchirmZiel(z, { nurLesen, b2: true });
    if (u && u.gesperrt) { setFehler(tt("In der Ansicht nicht verfügbar")); return; }   // viewAs : le groupe ne s'ouvre pas
    if (u && u.unter) { setUnter(u.unter); return setAnsicht("unter"); }
    if (u) return setAnsicht(u.ansicht);
    if (z.art === "dispo") return setAnsicht("dispo");   // M4 : le fil MA ↔ Dispo (sendDispo de prod)
    if (z.art === "abt") { setAktiv({ art: "abteilung", konvId: z.konvId, abteilung: { id: z.schluessel, label: z.titel }, archiviert: false }); return setAnsicht("fil"); }   // AUDIT2-1113 A2-ma-11 : un fil d'Abteilung classé par le bureau s'écrit encore (chat/logic.js konvArchiviert : null pour une Abteilung ; senden le rouvre)
    if (z.art === "faden") { fadenStart.current = z; setMarke((m) => m + 1); return; }   // A5 : un fil nommé par une cloche ; l'effet plus bas l'ouvre dès que sa ligne est lue
    if (z.art === "direkt") { setAktiv({ art: "direkt", konvId: z.konvId, schicht: z.schicht || null, partner: { name: z.partner }, archiviert: !!(z.schicht && z.schicht.archiviert) }); return setAnsicht("fil"); }   // A5 : une conversation privée de la liste
    if (z.art === "bau") {
      // R7 : le fil d'une Baustelle s'ouvre par schichtKonvId (en mode tables, l'id logique ne désigne aucune conversation)
      // FIX-TEAM 09.11 : l'id du fil vient de z.konvId (la ligne porte id « bau:… ») ; le titre de la ligne pour le héros
      const o = schichtZumOeffnen(z, zeilen);
      let konvId;
      try { konvId = o && await chatRepository.schichtKonvId(o.schicht); } catch (e) { setFehler(klartextBreit((e && e.message) || "schichtKonvId")); return; }
      if (!konvId) { setFehler(tt("Dieser Faden ist noch nicht angelegt")); return; }
      setAktiv(bauAktiv(z, o, konvId));   // LOT M (11.11) : la Schicht du fil porte aussi teamOhneMich — sans lui « Alle Funktionen » (ChatFil) plantait sur un fil de Baustelle
      setAnsicht("fil");
    }
  }, [zeilen, tt, nurLesen]);

  // FIX-TEAM 09.11 · AUDIT DE PARITÉ B1 (A 00:35Z) : « Privat schreiben » — le MÊME chemin serveur que l'ancien MaChat
  // (MaChatSchichten.jsx oeffneDirekt : chatRepository.direktOeffnen, erreur dite, fil « direkt »). Jamais en Nur-Ansicht.
  const oeffneDirekt = useCallback(async (schicht, partnerName) => {
    if (nurLesen || !schicht) return;
    setFehler("");
    const partner = partnerAus(data, partnerName);
    let konvId;
    try {
      konvId = await chatRepository.direktOeffnen({ schichtId: schicht.id, michName: name, partnerName, partnerProfilId: partner.id });
    } catch (e) { console.warn("[team] direktOeffnen", e); sagFehler(klartextBreit((e && e.message) || tt("Der private Chat konnte nicht geöffnet werden."))); return; }
    if (!konvId) { sagFehler(tt("Dieser Faden ist noch nicht angelegt")); return; }
    setVoll(false); setAktiv({ art: "direkt", konvId, schicht, partner, archiviert: !!(aktiv && aktiv.archiviert) }); setAnsicht("fil");
  }, [data, name, nurLesen, tt, aktiv, sagFehler]);

  // FIX-TEAM 09.11 (point 6) : au bureau, le fil du chantier du jour s'ouvre d'office, une seule fois (retour = l'accueil)
  const standardOffen = useRef(!!(startAbteilung && startAbteilung.direkt));   // KOMM-12 : venu du Plan pour un chat privé, pas le chantier d'office
  // KOMM-12 (Proprietaire) : Plan → un nom planifié → SON chat privé ici (planChatZiel.js) ; consommé une fois, même chemin que « Privat schreiben »
  const startDirekt = useRef(startAbteilung && startAbteilung.direkt ? startAbteilung.direkt : null);
  useEffect(() => { const d = startDirekt.current; if (!d) return; startDirekt.current = null; oeffneDirekt(d.schicht, d.partner); }, [oeffneDirekt]);
  // V-18 : venu de Heute pour un groupe / le Brett, le sous-écran s'ouvre une fois au montage (même chemin que le tap sur sa ligne)
  const startUnterRef = useRef(startUnter); useEffect(() => { if (startUnter) startUnterRef.current = startUnter; }, [startAbteilung]);   // eslint-disable-line react-hooks/exhaustive-deps -- 18.11 HF-GLOCKE-ZIEL : une cible venue de la cloche alors que Team est déjà ouvert s'applique aussi
  useEffect(() => { const u = startUnterRef.current; if (!u) return; if (u.art === "alle") { startUnterRef.current = null; standardOffen.current = true; setAnsicht("alle"); return; } startUnterRef.current = null; standardOffen.current = true; setUnter(u); setAnsicht("unter"); }, [startAbteilung]);   // pas le chantier d'office non plus
  // A5 (23.12) : la cloche d'un message ouvre CE fil, celle d'une Mitteilung le fil de la Disposition — aussi quand Team est déjà ouvert.
  useEffect(() => { if (startAbteilung && (startAbteilung.konvId || startAbteilung.dispo || (wilyAn && startAbteilung.wily))) fadenStart.current = startAbteilung; }, [startAbteilung, wilyAn]);   // `wily` : le rond de Wily, Team déjà ouvert
  useEffect(() => {
    const s = fadenStart.current; if (!s) return;
    standardOffen.current = true;
    if (s.dispo) { fadenStart.current = null; oeffne({ art: "dispo" }); return; } if (s.wily) { fadenStart.current = null; nachDerFeuille(() => oeffne({ art: "wily" })); return; }
    const z = zeilen.find((x) => x.konvId === s.konvId || (x.fragmente || []).includes(s.konvId));
    if (!z && !(privatFertig && String(s.konvId).startsWith("d_"))) return;   // pas encore lu ; un fil inconnu laisse la liste
    fadenStart.current = null;
    oeffne(z || { art: "direkt", konvId: s.konvId, partner: s.von });   // le collègue n'est plus sur ce chantier : le fil existe quand même
  }, [zeilen, privatFertig, startAbteilung, marke, oeffne]);
  useEffect(() => {
    const z = standardFaden(held, breit, zeilen);
    if (!z || standardOffen.current || ansicht !== "list" || aktiv) return;
    standardOffen.current = true; oeffne(z);
  }, [held, breit, zeilen, ansicht, aktiv, oeffne]);

  // B1-r3 : l'onglet Anträge de l'app s'appelle « antr » (App.jsx L20023) — « antraege » menait à un écran vide.
  // FIX-TEAM n°5 : le geste de l'en-tête ouvre la feuille palette ; « Meine Anträge » (Gesendet) garde l'onglet antr.
  const [gesendetDetail, setGesendetDetail] = useState(null);   // t-mateam V-08 : le détail de CET Antrag, dans Team (plus l'onglet « antr » sans retour)
  const antraege = useCallback(() => { if (!nurLesen) setBlatt(true); }, [nurLesen]);
  // FIX-TEAM 09.11 (Proprietaire, prod : « c'est ça ici pour écrire un nouveau message ? ») : « Neue Nachricht » ouvre la feuille
  // des destinataires de la maquette (Baustellen, Disposition, Abteilungen, Gruppen) ; un choix ouvre le fil par `oeffne`.
  const [neuBlatt, setNeuBlatt] = useState(false);
  const neu = useCallback(() => { if (!nurLesen) setNeuBlatt(true); }, [nurLesen]);
  const tab = useCallback((v) => {
    if (v === "bell") return setAnsicht("todo");   // FIX-TEAM 09.11 (Proprietaire) : plus de Mitteilungen — toute cible « bell » mène à Für dich, où vivent les Hinweise
    if (v === "archive") return setAnsicht("archiv");   // M28 : « Archiviert » mène aux chats archivés
    if (v === "todo") return setAnsicht("todo");
    if (v === "sent") return setAnsicht("sent"); if (v === "antr") return zuAntraege();   // 25.12 : l'onglet « Anträge » du 02.11. redevient visible
    setAnsicht("list");
  }, []);   // rev-mateam F16 : rien d'autre n'est lu (onMitteilungen ne sert plus depuis FIX-TEAM 09.11)
  // FIX-TEAM 09.11 · AUDIT G4 : un Hinweis touché passe lu (markGelesen, SEULEMENT si quittiert — comme la cloche, NotificationBell l.146)
  // puis ouvre sa cible : un sous-écran de Team, sinon l'onglet / le bereich par einreichen (même dispatch qu'App.jsx).
  const hinweisOeffnen = useCallback((r) => {
    if (!r) return;
    if (quittiert && !nurLesen && r.ungelesen && r.nid != null && glocke.markGelesen) glocke.markGelesen(r.nid);
    const z = r.ziel;
    if (!z) return;
    if (z.team) { oeffne(z.team); return; }
    if (z.ansicht) { setAnsicht(z.ansicht); return; }
    if (einreichen) einreichen(z);
  }, [quittiert, nurLesen, glocke, oeffne, einreichen]);
  const mitteilungsListe = mitteilungsZeilen(pz ? pz.mitteilungen : glocke.list, pz ? new Date(pz.jetzt) : new Date());

  // B1-r3 (b) : le fil ouvert sur la palette (TeamFil : CH-07/08/10) ; « Alle Funktionen » → ChatFil de prod
  // B1-r3 (c) CH-03 : un Thema de la Disposition qui a son Abteilung ouvre le fil de l'Abteilung, brouillon prérempli
  const zurAbteilung = useCallback(({ abteilungId, label, text }) => {
    const z = zeilen.find((x) => x.art === "abt" && x.schluessel === abteilungId);
    const konvId = (z && z.konvId) || abteilungKonvId(abteilungId, name);
    if (!konvId) { setFehler(tt("Dieser Faden ist noch nicht angelegt")); return; }
    setVoll(false); setAktiv({ art: "abteilung", konvId, abteilung: { id: abteilungId, label: (z && z.titel) || label }, vorlage: text || "" }); setAnsicht("fil");
  }, [zeilen, name, tt]);
  // FIX-TEAM n°5 : une entrée de la feuille → le vrai formulaire (App.jsx), le fil Dispo, ou le fil de son Abteilung
  const wahl = useCallback((e) => {
    setBlatt(false);
    const z = blattZiel(e, { nurLesen });
    if (!z) return;
    if (z.art === "dispo") { setDispoThema(z.topic); setAktiv(null); setAnsicht("dispo"); return; }
ausBlatt.current = z.art === "formular" && !!einreichen;   /* A2-ma-20 */     if (z.art === "formular") { if (einreichen) einreichen(z.formular); return; }
    zurAbteilung(z);
  }, [nurLesen, einreichen, zurAbteilung]);
  const blattEl = blatt && !nurLesen ? <MaC2EinreichenBlatt nurLesen={nurLesen} onClose={() => setBlatt(false)} onWahl={wahl} plan={{ data, name, maId: (me && me.id) || "" }} start={blatt === "unfall" ? "unfall" : "menu"} /> : null;
  const neuEl = neuBlatt && !nurLesen ? <NeuNachrichtBlatt zeilen={zeilen} onClose={() => setNeuBlatt(false)} onWahl={(z) => { setNeuBlatt(false); oeffne(z); }} /> : null;
  // FIX-TEAM 09.11 (A 01:32Z, finesse bureau) : au bureau, Für dich / Gesendet gardent le fil ouvert dans le volet droit
  const filOffen = !!aktiv && (ansicht === "fil" || (breit && (ansicht === "todo" || ansicht === "sent")));
  const zumChat = () => { const z = wilyFrage && wilyFrage.ausChat; setWilyFrage(null); setAnsicht((z && z.ansicht) || "list"); }, onWily = wilyAn && !nurLesen && ausChatMaAn() ? (q) => { const x = satzFuerMich(q); if (x) oeffne({ art: "wily", frage: x.satz, ausChat: { ...q, ...(q.mitarbeiter === "" ? { personen: namenIm(data, name) } : {}), ich: true, t: Date.now(), um: Date.now(), ansicht, wahl: x.wahl || null, titel: x.titel, hinweis: x.hinweis } }); } : null;   // 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : Zurück führt in den Chat, aus dem die Frage kam
  const fil = filOffen && !voll ? <TeamFil key={aktiv.konvId} onWily={onWily} aktiv={aktiv} name={name} michId={michId} tt={tt} nurLesen={nurLesen}
    onZurueck={zurueck} onVoll={() => setVoll(true)} onDirekt={oeffneDirekt} vb={vb} /> : filOffen ? <ChatFil key={aktiv.konvId} aktiv={aktiv} data={data} name={name} michId={michId} tt={tt} nurLesen={nurLesen}
    onZurueck={zurueck} onDirekt={oeffneDirekt} onEinreichen={(e) => {
      // comme MaChat de prod : « an die Disposition » ouvre le fil Dispo sur son sujet
      if (e && e.faden === "disposition") { setDispoThema(e.topic || "allgemein"); setAktiv(null); setAnsicht("dispo"); return; }
      if (einreichen) einreichen(e);
    }} /> : null;
  const dispo = ansicht === "dispo" ? <DispoFaden onWily={onWily} me={me} name={name} msgs={msgs} setMsgs={setMsgs} toast={toast || (() => {})} tt={tt} nurLesen={nurLesen}
    quittiert={quittiert} topic={dispoThema} onZurueck={zurueck} onAbteilung={zurAbteilung} vb={vb} glocke={glocke} /> : null;
  if (fil && !breit) return fil;
  if (dispo && !breit) return dispo; const wilyEl = wilyAn && ansicht === "wily" ? <WilyFaden key={(wilyFrage && wilyFrage.ausChat && wilyFrage.ausChat.t) || "wily"} wily={wily} name={name} onZurueck={wilyFrage && wilyFrage.ausChat ? zumChat : zurueck} onListe={zurueck} {...wilyFrage} /> : null; if (wilyEl && !breit) return wilyEl;
  // B1-r7 (C.rel-k4 rh9k b) : au bureau le sous-écran de B2 s'ouvre dans le panneau de DROITE, la liste reste à gauche
  const unterEl = ansicht === "unter" && unter ? <MaTeamUnterSchirm art={unter.art} id={unter.id} me={me} istSakra={istSakra(data, name)}
    baustelle={sakraHeuteAuf(held)} nurLesen={nurLesen} onZurueck={zurueck} onWily={onWily} /> : null;
  if (unterEl && !breit) return unterEl;
  if (ansicht === "alle") return <AlleMitarbeiterKanal tt={tt} nurLesen={nurLesen} toast={toast} palette onZurueck={zurueck} onWily={onWily} />;   // 09.11 Proprietaire : le fil premium de Team
  if (ansicht === "gruppen") return <div className="mx-team mx-team-huelle"><Zurueck onZurueck={zurueck} tt={tt} /><TeamGruppen tt={tt} toast={toast} nurLesen={nurLesen} /></div>;
  if (ansicht === "sakra") return <MaTeamUnterSchirm art="sakra" me={me} istSakra={istSakra(data, name)} baustelle={sakraHeuteAuf(held)} nurLesen={nurLesen} onZurueck={zurueck} onWily={onWily} />;   // 09.11 Proprietaire : le Sakra-Kanal sur la palette (TeamSakra), plus l'ancien écran
  if (ansicht === "brett") return <div className="mx-team mx-team-huelle"><Zurueck onZurueck={zurueck} tt={tt} /><BrettAlsKanal><MaAnschlaege me={me} istSakra={istSakra(data, name)} toast={toast} quittiert={quittiert} /></BrettAlsKanal></div>;
  // B1-r3 (C.rel-css M2) : Für dich · Offen | Gesendet sur la palette, chaque bouton a son geste
  // MA-1 24.12 : eine Lesung, die fehlt, ist keine leere Liste — « Gesendet · 0 », « Offen · 0 », « Keine Mitteilungen » nur nach echter Lesung.
  const gesendetFehlt = !pz && !!((fd.daten && (fd.daten.laedt || fd.daten.fehler)) || (Array.isArray(hostAntraege) && leseFehlerOhneKopie("state:antraege"))), offenZahl = !fd.daten || fd.daten.laedt || (fd.daten.fehler && !fd.daten.n) ? null : fd.daten.n;
  const glockeFehlt = pz || !(me && me.id) || glocke.bereit !== false ? null : { laedt: !glocke.fehler, neu: glocke.refresh };
  const kopf = { vb, zahlen: { ...zahlen, fuerDich: fuerDichPastille({ daten: fd.daten, seed: pz ? pz.zahlen.fuerDich : null, offen: offen.n }),   /* t-mateam V-07 ; mod-mateam 2 : pas « 0 » tant que rien n'est lu */ mitteilungen: pz ? pz.zahlen.mitteilungen : mitteilungen }, nurLesen, onZurueck: zurueck, onTab: tab, onAntraege: antraege,
    onSeg: (v) => setAnsicht(v === "sent" ? "sent" : "todo") };
  // FIX-TEAM 09.11 (A 01:32Z, finesse bureau) : Für dich et Gesendet restent dans la colonne liste, le volet droit garde le fil
  // ouvert (le chantier du jour d'office), sinon un mot sur ce qu'on trouve à gauche — plus de page pleine largeur.
  const dk = (links) => (breit ? <div className="mx-tdk mx-team-dk" data-anker="ma-team-b1.dk" ref={dkMarke}><div className="mx-tl">{links}</div>
    <div className="mx-tc">{fil || unterEl || <FuerDichRechts />}</div></div> : links);
  const gesendetAntrag=gesendetDetail&&Array.isArray(hostAntraege)?hostAntraege.find((a)=>a&&a.id===gesendetDetail.id)||null:null;   // T40 (ajout M4) : CET Antrag, pour le geste « Änderung beantragen »
  if (ansicht === "sent") return <>{dk(<TeamGesendet gruppen={gesendet || []} fehlt={gesendetFehlt ? { laedt: !!(fd.daten && fd.daten.laedt), neu: () => { fd.neu(); return zustandNeuLesen(["state:antraege"]); } } : null} offen={offenZahl} {...kopf} onOeffne={setGesendetDetail} />)}{blattEl}<GesendetBlatt eintrag={gesendetDetail} antrag={gesendetAntrag} name={name} toast={toast} nurLesen={nurLesen} maId={me && me.id} tt={tt} onClose={() => setGesendetDetail(null)} /></>;
  if (ansicht === "todo") {
    return <>{dk(<TeamFuerDich daten={fd.daten} sendet={fd.sendet} gesendet={gesendetFehlt ? null : gesendetZahl(gesendet || [])} hinweise={mitteilungsListe} hinweiseFehlen={glockeFehlt} {...kopf}
      status={<MeinStatus tt={tt} nurLesen={nurLesen} />}
      onHinweis={hinweisOeffnen}
      onZiel={(z) => (z && z.wily ? oeffne({ ...z, art: "wily" }) : einreichen && einreichen({ tab: z }))} onNeu={fd.neu} onGesehen={fd.gesehen} onTausch={fd.tausch} onTs1={fd.ts1} onCheckliste={fd.checkliste} />)}{blattEl}</>;
  }
  return (<>
    {fehler && <p className="mx-team-fehler" role="alert">{fehler}</p>}
    <TeamChats zeilen={zeilenHier} mitteilungen={mitteilungsListe} mitteilungenFehlen={glockeFehlt} tab={ansicht === "bell" ? "bell" : ansicht === "archiv" ? "archive" : "list"} zahlen={kopf.zahlen} held={pz ? held : heldMitFuerDich(held, fd.daten)} nurLesen={nurLesen}
      pushAus={push.pushAus} onEinschalten={push.onEinschalten} onSpaeter={push.onSpaeter}
      onOeffne={oeffne} onTab={tab} onCheckin={checkin} onNeu={neu} vb={vb}
      onAntraege={antraege} einreichen={einreichen} onBlatt={setBlatt} breit={breit} rechts={wilyEl || fil || dispo || unterEl} antraegeOffen={(offeneAntraege(hostAntraege, { id: me && me.id, name }) || []).length} />
    {blattEl}{neuEl}
  </>);
}

export default function TeamMaB1(props) {
  return <QueryClientProvider client={queryClient}><TeamMaB1Innen {...props} /></QueryClientProvider>;
}
