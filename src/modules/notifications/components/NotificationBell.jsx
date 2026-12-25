// ============================================================
//  NotificationBell — cloche unifiée (PLAN-V2 §5) : badge non-lu +
//  panneau déroulant NotificationCenter. Un seul composant pour le
//  header du Cockpit (Dispo) et la barre du profil Mitarbeiter.
//
//  `onOpen(n)` reçoit la notification cliquée : l'hôte navigue vers
//  l'élément concerné (n.ziel = { view, wi } côté Dispo legacy,
//  { tab } côté MA, { route } quand le module v2 existera).
// ============================================================
import { useState, useRef, useEffect } from "react"; import { createPortal } from "react-dom"; import { schalterAn } from "../../../lib/schalterKarte.js"; import { GLOCKE_PANEL_SCHALTER, usePanelLage } from "./glockePanelLage.js";   /* HOTFIX CLOCHE 17.11 (glocke:panel_v2, AUS) */ import { useAnkerUnterkante } from "../../../hooks/useAnkerUnterkante.js"; import { useRueckTaste } from "../../maB3/rueckTaste.js";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { useNotifications } from "../hooks.js";
import { zaehleUngelesen as zaehleRoh, tieflinkLesen, tieflinkMeldung } from "../logic.js";import { navZiel } from "../navZiel.js"; import { buendelAn, zaehleBuendel } from "../tagesBuendel1213.js"; const zaehleEigene = (l) => (buendelAn() ? zaehleBuendel(l) : zaehleRoh(l));   /* N3 Q2 (13.12) point 1 — la pastille (l.65, ligne gardée au caractère près) : clé n3:q2_reste_1213 AN = une par sujet et par jour (kritisch : une par glocke) ; AUS = zaehleUngelesen de logic.js, le compte d'hier */ import { usePostfach } from "../postfach.js";
import NotificationCenter from "./NotificationCenter.jsx"; import { klareGlocken } from "../klareWorte1225.js"; import AndereProfile from "./AndereProfile.jsx"; import GlockeAngekuendigt from "./GlockeAngekuendigt.jsx"; import { AndereLesen, ANDERE_LEER, alleProfileAn, andereProfileVon } from "../andereProfile.js";   /* C2-EINSTELLEN K1 (glocke:alle_profile_1223) */ import PushErreichbarkeit from "./PushErreichbarkeit.jsx";   /* notif-bout-en-bout D1 */ import { AnrufStammdaten } from "../anrufKontext.js";import PostfachWahl from "../../../components/PostfachWahl.jsx";
import { notificationsRepository, notifKey } from "../repository.js"; import { darfSchreiben, schreibRechteAktuell, istProfil } from "../../../lib/roles.js";
import { relaisAntworten } from "../../../lib/assistent/staffelstab.js";
import { gruppeEntscheiden } from "../schichtGruppe.js";   /* notif-bout-en-bout A12 */ import { telefonAufraeumen } from "../telefonAufraeumen.js";   /* A10 */
import { wartetInSchlange } from "../../../lib/ehrlicheRueckmeldung.js"; import { neueAnkuenfte, titelMitZahl } from "../ankunft.js"; import { glockeVollFaellig } from "../glockeZeilen.js";   // W2 P14 — la cloche ouverte se relit en entier
import { relaisBeantworten, josanRelaisAn, josanRelaisBeantworten } from "../../smart/relaisRepository.js";   // SMART CH4 (12.11) : la réponse ferme aussi la ligne de la Lage (AUS : aucun appel)

// Wortlaut 531 : combien de temps la carte d'arrivée reste sous la cloche.
const RUF_MS = 9000; /* audit 11.11 : la marque « lu » d'un clic qui OUVRE échoue sans bruit (l'écran s'ouvre quand même), mais plus jamais en rejet non attrapé */ const leise = (p) => { Promise.resolve(p).catch((e) => console.warn("[glocke] Lesemarke", e)); };

const GLOCKE = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
);

//  `quittiert` (n°302) — une notification « lue » est un FAIT sur la
//  personne. La vue empruntée (Master/GF qui regarde par les yeux d'un
//  Mitarbeiter) le passe à `false` : on navigue, on n'accuse rien.
//  Défaut = `true` : le montage Dispo et la vraie session du salarié ne
//  changent pas d'un iota.
// R33 · Etappe 2 — 🧹 zieht hausweit zurück (aufraeumen.js, zweite Passe):
//  nur ein Dispo-Profil mit Schreibrecht „meldungen“ bekommt den Besen.
const darfAufraeumen = (who) => !!who && who.art === "dispo" && istProfil(who.drole)
  && darfSchreiben("meldungen", who.drole, schreibRechteAktuell());

export default function NotificationBell({ who, userId, onOpen, onEntscheidung, toast, quittiert: quittProp = true, stammdaten = null, wochen = null, droles = null, onAnderes = null }) {   /* 06.11.2026 · anrufen-glocke (B) : les Stammdaten de la Dispo, pour « 📞 <Name> anrufen » ; jamais pour un MA */
  //  24.09.2026 (chaîne push) — LA CLOCHE S'OUVRE DÈS LE PREMIER RENDU quand
  //  le doigt vient du téléphone. L'état est DÉRIVÉ de l'adresse, il n'est pas
  //  posé après coup : ouvrir dans un effet ferait un rendu fermé, puis un
  //  second ouvert — la cloche clignerait, et React le refuse à juste titre
  //  (react-hooks/set-state-in-effect). L'initialiseur est PUR : il lit, il ne
  //  touche à rien. C'est l'effet plus bas qui retire le paramètre de l'adresse.
  const [open, setOpen] = useState(() => typeof window !== "undefined" && !!window.location
    && !!tieflinkLesen(window.location.href));
  //  06.11.2026 · notif-bout-en-bout P6 — l'ID du lien est gardé aussi :
  //  l'avis désigné s'ouvre dès que la liste est lue (effet plus bas).
  const [tiefId] = useState(() => (typeof window !== "undefined" && window.location
    && (tieflinkLesen(window.location.href) || {}).id) || null);
  const tiefErledigt = useRef(false);
  //  A10 (2e moitié) : la liste lue, la barre du téléphone suit la cloche —
  //  une fois par identité de liste, jamais dans la vue empruntée.
  const aufgeraeumtFuer = useRef(null);
  const wrapRef = useRef(null); const panelNeu = schalterAn(GLOCKE_PANEL_SCHALTER); const panelRef = usePanelLage(open && panelNeu, wrapRef); const huelle = (x) => (panelNeu && typeof document !== "undefined" && document.body ? createPortal(x, document.body) : x);   /* HOTFIX CLOCHE : EIN = le panneau dans un portail sur <body>, au-dessus de tout ; AUS = à sa place d'avant */const rufRef = useAnkerUnterkante(wrapRef);const pf = usePostfach(who, { offen: open }); /* EXT-04 : fermée = la sienne */const quittiert = quittProp && !pf.fremd;
  const { list, laedt, bereit, markGelesen: gelesenRoh, markAlleGelesen: alleGelesenRoh, bestaetigen, ablehnen, erinnern, refresh,
    markUngelesen, quittungZuruecknehmen, letzteLesemarkierungZuruecknehmen,
    ablehnungGrundKorrigieren, lesemarkierungOffen, fehler: leseFehler } =
    useNotifications(who, { userId, lesemarkierung: open && quittiert }); const [andere, setAndere] = useState(ANDERE_LEER); const andereDroles = quittProp && onAnderes && alleProfileAn() ? andereProfileVon(who, droles) : []; const zaehleUngelesen = (l) => zaehleEigene(l) + andere.anzahl; /* K1 (glocke:alle_profile_1223 ; AUS : + 0) : la pastille compte aussi les autres profils du compte */ const markGelesen = (id) => leise(gelesenRoh(id));   // audit 11.11 : la marque « lu » d'un clic qui ouvre ne devient jamais un rejet non attrapé
  const anzahl = zaehleUngelesen(list);

  // ------------------------------------------------------------
  //  10.10.2026 · Wortlaut 531 — LA CLOCHE BOUGE QUAND QUELQUE CHOSE ARRIVE.
  //  « la notification es bewegung dans l app lorsque je suis dans mon
  //  profil » (526 ②), puis « arrange la cloche interne … notification dans
  //  l app ». Une cloche arrivée pendant le travail ne changeait que le
  //  chiffre de la pastille. Désormais : la cloche se balance, une carte
  //  « Neue Benachrichtigung » s'ouvre sous elle neuf secondes (un clic ouvre
  //  le panneau), et le nombre de non lus s'écrit devant le titre de l'onglet
  //  et sur l'icône de l'app installée. Ce qui était là au chargement n'est
  //  pas une arrivée (ankunft.js). La vue empruntée (`quittiert === false`)
  //  regarde par les yeux d'un autre : elle ne sonne pas pour lui.
  //  Calculé PENDANT le rendu, pas dans un effet (react-hooks/set-state-in-
  //  effect) : la liste est mémorisée par le hook, son identité ne change
  //  qu'avec les données.
  // ------------------------------------------------------------
  const [vorListe, setVorListe] = useState(null); const panelZu = useRueckTaste(open, () => setOpen(false));   // PR-ma-f-03 : le Retour ferme le panneau (même ligne : les fiches citent ce fichier à la ligne)
  const [gemerkt, setGemerkt] = useState(null); const glKey = notifKey(who); const gesehen = gemerkt && gemerkt.schluessel === glKey ? gemerkt.gesehen : null; const setGesehen = (g) => setGemerkt({ schluessel: glKey, gesehen: g });   // audit 11.11 : la mémoire des arrivées appartient à UN destinataire — après un changement de profil, la première liste lue n'est pas une arrivée (comme au chargement)
  const [ruf, setRuf] = useState(null); if (ruf && gemerkt && gemerkt.schluessel !== glKey) setRuf(null);   // … et la carte du profil d'avant s'en va
  const [, nochmal] = useState(0), zuFrueh = bereit && list !== vorListe && wartetInSchlange("state:notifv2"); useEffect(() => { if (!zuFrueh) return undefined; const t = setInterval(() => nochmal((n) => n + 1), 500); return () => clearInterval(t); }, [zuFrueh]); if (bereit && list !== vorListe && !zuFrueh) {   // 24.12 : solange die Glocke nur auf diesem Gerät liegt, ruft sie nicht (« Vorschuss genehmigt » vor dem Server)
    setVorListe(list);
    const r = neueAnkuenfte(gesehen, list);
    setGesehen(r.gesehen);
    if (gesehen && quittiert && !open && r.neu.length)
      setRuf((alt) => ({ liste: r.neu, nr: (alt ? alt.nr : 0) + 1 }));
  }
  useEffect(() => {
    if (!ruf) return undefined;
    const t = setTimeout(() => setRuf(null), RUF_MS);
    return () => clearTimeout(t);
  }, [ruf]);
  useEffect(() => {
    if (!quittiert || typeof document === "undefined") return;
    document.title = titelMitZahl(document.title, anzahl);
    try {
      const nav = typeof navigator !== "undefined" ? navigator : null;
      if (nav && anzahl > 0 && nav.setAppBadge) nav.setAppBadge(anzahl).catch(() => {});
      else if (nav && nav.clearAppBadge) nav.clearAppBadge().catch(() => {});
    } catch { /* pas d'icône d'app ici : le titre suffit */ }
  }, [anzahl, quittiert]);
  useEffect(() => () => {
    if (quittiert && typeof document !== "undefined") document.title = titelMitZahl(document.title, 0);
  }, [quittiert]);

  // Fermeture fiable : l'overlay CSS peut être confiné par un contexte
  // d'empilement du header (backdrop-filter) — on écoute donc au niveau
  // document : clic/touche hors du panneau ou Échap → fermé.
  useEffect(() => {
    if (!open) return;
    const aufKlick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target) && !(panelRef.current && panelRef.current.contains(e.target))) setOpen(false);   // HOTFIX CLOCHE : le panneau du portail n'est plus sous wrapRef
    };
    const aufTaste = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", aufKlick, true);
    document.addEventListener("keydown", aufTaste);
    return () => {
      document.removeEventListener("pointerdown", aufKlick, true);
      document.removeEventListener("keydown", aufTaste);
    };
  }, [open, panelRef]);

  // ============================================================
  //  24.09.2026 — LE LIEN DU PUSH ARRIVAIT NULLE PART (chaîne push).
  //  `public/sw.js` ouvre « /?notif=<id> » au clic sur la notification du
  //  téléphone — et AUCUN code ne lisait ce paramètre : l'app s'ouvrait à sa
  //  page d'accueil, comme si le doigt n'avait rien désigné. La cloche
  //  s'ouvre donc quand le paramètre est là, et le paramètre PART de l'URL
  //  aussitôt : sans cela il survivrait à toute la session (rechargement,
  //  partage du lien) et rouvrirait la cloche sans raison. `replaceState`
  //  n'ajoute pas d'entrée d'historique : le bouton « retour » du téléphone
  //  ne ramène pas le paramètre.
  // ============================================================
  useEffect(() => {
    if (typeof window === "undefined" || !window.location || !window.history) return;
    const lien = tieflinkLesen(window.location.href);
    if (!lien) return;
    try { window.history.replaceState(null, "", lien.adresse); }
    catch { /* historique refusé (contexte restreint) : la cloche est déjà ouverte */ }
  }, []);

  const oeffne = (n) => {
    if (quittiert && !n.gelesen_am) markGelesen(n.id);
    setOpen(false);
    if (onOpen) onOpen(n);
  };

  useEffect(() => {
    if (!bereit || !quittiert || aufgeraeumtFuer.current === list) return;
    aufgeraeumtFuer.current = list;
    telefonAufraeumen(list);
  });

  //  P6 — le doigt a désigné UN avis : une fois la liste lue, il s'ouvre par
  //  le même chemin qu'un clic (lu, puis l'écran visé). Une seule fois par
  //  chargement. Absent de la liste (retiré, résumé) : la cloche reste ouverte.
  useEffect(() => {
    if (!tiefId || tiefErledigt.current || !bereit) return;
    tiefErledigt.current = true;
    const n = tieflinkMeldung(list, tiefId);
    // Hors du tour de l'effet : ouvrir ferme la cloche (un état), et l'hôte
    // navigue — rien de cela ne doit cascader dans le rendu en cours.
    if (n) Promise.resolve().then(() => oeffne(n));
  });

  // REFINEMENT #11 — exécute une Handlung du registre :
  //  - nav        → ferme la cloche et ouvre l'écran pré-positionné (ziel de
  //                 l'action, sinon celui de la notif) ;
  //  - bestaetigen/ablehnen/snooze → s'exécutent INLINE, la cloche reste ouverte
  //    et la liste se rafraîchit (la notif passe erledigt ou est repoussée).
  /* audit 11.11 : UN geste d'écriture à la fois par cloche (double tap), et un échec se DIT (toast) au lieu de défaire l'affichage en silence */ const schreibt = useRef(null); const laufende = () => (schreibt.current || (schreibt.current = new Set())); const einmal = async (id, tun) => { const k = String(id); if (laufende().has(k)) return false; laufende().add(k); try { return await tun(); } catch (e) { console.warn("[glocke] Geste", e); if (toast) toast(tt("Speichern fehlgeschlagen") + " — " + tt(String((e && e.message) || e)), "err"); return false; } finally { laufende().delete(k); } }; const markAlleGelesen = () => einmal("\u0000alle", () => alleGelesenRoh()); const handleAktion = async (n, aktion, opt) => {
    if (!aktion) return;
    if (aktion.kind === "nav") {
      if (quittiert && !n.gelesen_am) markGelesen(n.id);
      setOpen(false);
      if (onOpen) onOpen(aktion.ziel ? { ...n, ziel: navZiel(n.ziel, aktion.ziel) } : n);   // M10-B1 (04.12) : le weekTag de la cloche « Unbestätigt » survit au bouton (navZiel.js)
      return;
    }if (!quittiert) return; return einmal(n.id, () => schreibe(n, aktion, opt)); }; const schreibe = async (n, aktion, opt) => { // 24.10 : consulter n'est pas muter. `nav` est passé au-dessus — ouvrir un écran est une LECTURE ; tout ce qui suit ÉCRIT (bestaetigen, ablehnen, erinnern, antworten), et aucune de ces portes ne vérifie le destinataire : `erinnern` déplace la Frist par id SEUL et trace une ligne au nom du lecteur. Vue empruntée (n°302) et boîte étrangère : rien.
    // Audit 23.07 : Bestätigen/Ablehnen d'une notif de SCHICHT doit écrire la
    // VRAIE Bestätigung (tri-état) — pas seulement l'accusé de la notification.
    // L'hôte (profil MA) fournit onEntscheidung(n, kind) ; s'il renvoie false
    // (Einsatz introuvable…), on n'accuse PAS la notif — le MA voit l'échec.
    // R33 · Etappe 3 — das §5-Accusé „Zur Kenntnis genommen“ (key "ack",
    // aktionenFuer) ist KEINE Schicht-Bestätigung: nach Schichtende lehnte
    // onEntscheidung ab, das kritische Avis blieb ewig im Zähler.
    if ((aktion.kind === "bestaetigen" || aktion.kind === "ablehnen") && onEntscheidung && aktion.key !== "ack"
        && (n.typ === "schicht_zuweisung" || n.typ === "schicht_aenderung")) {
      const ok = await gruppeEntscheiden(n, aktion.kind, onEntscheidung);   /* A12 (paie) : toutes les Schichten de l'avis, pas la 1re seule */
      if (!ok) return;
    }
    if (aktion.kind === "bestaetigen") { if (!n.bestaetigt_am) await bestaetigen(n.id); return; }
    // 04.09.2026 — R7 : le MOTIF saisi dans le panneau descend enfin jusqu'à
    // la porte. `ablehnen(who, id, grund)` l'attendait depuis toujours ;
    // l'écran appelait `ablehnen(n.id)` et le troisième argument restait
    // `undefined` (audit l.300). Et le snooze porte SES heures : 3 h par
    // défaut, 24 h quand le bouton voisin le dit (SZENARIEN S73).
    if (aktion.kind === "ablehnen") { await ablehnen(n.id, (opt && opt.grund) || null); return; }
    if (aktion.kind === "snooze") { await erinnern(n.id, aktion.stunden || 3); return; }
    // ------------------------------------------------------------
    //  08.10.2026 · Wortlaut 477 — LE RELAIS DE L'ASSISTANT AVAIT UN ALLER
    //  ET PAS DE RETOUR. `relaisAntworten` (staffelstab.js) préparait la
    //  réponse ; aucun écran ne l'appelait. Celui qui recevait « Frage von
    //  Josan, für eine andere Stelle » ne pouvait que l'ouvrir, et le fil du
    //  demandeur attendait une réponse qui ne pouvait pas venir.
    //  Ici : la question s'affiche, la réponse s'écrit (Pflicht), elle part
    //  par la MÊME porte (`sende`), et la question se retire, parce qu'elle
    //  est tranchée. La vue empruntée (`quittiert === false`) ne répond pas à
    //  la place de quelqu'un.
    // ------------------------------------------------------------
    if (aktion.kind === "antworten") {
      if (!quittiert) return;
      const a = await frage({ titel: tt("Antworten"), text: n.text || "",
        details: n.vonLabel ? tt("Die Antwort geht zurück an") + " " + tt(n.vonLabel) : "",
        eingabe: { label: tt("Antwort"), pflicht: true, mehrzeilig: true },
        okLabel: tt("Antwort senden") });
      if (!a || !a.ok) return;
      if (josanRelaisAn()) {   // JOSAN HANDELN 2 : le serveur ferme la question, retire sa cloche chez tous et envoie la réponse, une seule fois
        try {
          const r = await josanRelaisBeantworten(n.id, a.text); refresh();
          if (toast) toast(tt(r.gesendet ? "Antwort gesendet ✓" : "Diese Frage ist schon beantwortet.") + (r.schon ? " " + r.schon : ""), r.gesendet ? undefined : "warn");
          return;
        } catch (e) { if (e.code !== "22023") { if (toast) toast(tt(e.message), "err"); return; } }   // 22023 : une question d'avant la clé, le serveur ne la connaît pas → le chemin d'hier
      }
      const antwort = relaisAntworten(n, a.text, { profil: who && who.drole });
      if (!antwort) { if (toast) toast(tt("Die Nachricht konnte nicht gesendet werden."), "err"); return; }
      try {
        await notificationsRepository.sende(antwort);
        await notificationsRepository.zurueckziehen(n.id);
        relaisBeantworten(n, a.text);   // SMART CH4 (12.11) : la question se ferme aussi dans la Lage (smart.staffelstab_lage ; AUS : aucun appel)
        refresh();
        if (toast) toast(tt("Antwort gesendet ✓"));
      } catch (e) {
        console.warn("[relais] Antwort", e);
        if (toast) toast(tt("Die Nachricht konnte nicht gesendet werden."), "err");
      }
    }
  };

  //  Les trois portes de correction du 04.09 (G8 : elles étaient nées la
  //  veille sans un bouton). `quittiert === false` = vue empruntée : on ne
  //  défait pas plus la lecture de quelqu'un qu'on ne la pose.
  const korrigieren = quittiert ? async (n, art, grund) => { const k = n.id + "|rueck"; if (laufende().has(k)) return false; laufende().add(k);   // audit 11.11 : un retour à la fois par cloche, et il rend vrai/faux — le champ du motif ne se vide que s'il a réussi
    try {
      if (art === "ungelesen") await markUngelesen(n.id, grund);
      // Le motif corrigé EST le texte saisi ; la porte demande en plus
      // pourquoi il change, et l'ancien reste au Verlauf (vorher → nachher).
      else if (art === "ablehnungGrund")
        await ablehnungGrundKorrigieren(n.id, grund, tt("Grund der Ablehnung korrigieren"));
      else await quittungZuruecknehmen(n.id, grund);
      toast && toast("↩ " + tt("Entscheidung ändern") + " — " + tt("Erledigt")); return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; } finally { laufende().delete(k); }
  } : null;

  const lesemarkierungZurueck = quittiert ? async () => {
    const a = await frage({ titel: tt("Alle-gelesen zurücknehmen"),
      text: tt("Nur der letzte Klick „Alle als gelesen“ wird zurückgenommen"),
      eingabe: { label: tt("Grund"), pflicht: true },
      okLabel: tt("Zurücknehmen") });
    if (!a || !a.ok) return;
    try {
      const r = await letzteLesemarkierungZuruecknehmen(a.text);
      toast && toast("↩ " + (r && r.anzahl ? r.anzahl + " " : "") + tt("wieder ungelesen"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  } : null;

  return (
    <div className="nbell-wrap" ref={wrapRef} data-anker="schale-glocke">{andereDroles.length > 0 && <AndereLesen who={who} profile={andereDroles} gezeigt={list} onStand={setAndere} />}
      {/* 29.09.2026 · P3, clause 232 — LES ANCRES DE LA CLOCHE.
          Trois ancres, et pas une quatrième : l'enveloppe, le geste qui
          ouvre, le panneau qui s'ouvre. La PASTILLE (`i.nbell-badge`) n'en
          porte AUCUNE, et c'est voulu : le banc `charte4b.sweep-29-09`
          (l.617) lit cette ligne au caractère près pour prouver que le
          « 99+ » n'est pas une valeur inventée. Un attribut de confort ne
          casse pas une garde qui mesure. Le chiffre reste lisible par le
          panneau, qui le porte déjà dans son `aria-label`. */}
      <button
        className={"nbell" + (anzahl > 0 ? " has" : "") + (ruf ? " ruft-" + (ruf.nr % 2) : "")}
        data-anker="schale-glocke-knopf"
        title={tt("Benachrichtigungen")}
        aria-label={tt("Benachrichtigungen") + (anzahl ? ` (${anzahl})` : "")}
        aria-expanded={open}
        onClick={() => { setRuf(null); if (!open) { glockeVollFaellig(); refresh(); } setOpen((o) => !o); }}>
        {GLOCKE}
        {anzahl > 0 && <i className="nbell-badge">{anzahl > 99 ? "99+" : anzahl}</i>}
      </button>
      {/* Wortlaut 531 — la carte d'arrivée, quatrième ancre de la cloche
          (les trois de la clause 232 ne bougent pas, la pastille reste sans). */}
      {ruf && !open && (
        <div className="nbell-ruf" role="status" aria-live="polite" data-anker="schale-glocke-ruf"
          ref={rufRef}>{/* Au téléphone (styles.js), la carte se cale sous la cloche mesurée.
            PERF 03.11 : ref STABLE (useAnkerUnterkante) — mesurée à l'apparition
            et au redimensionnement, plus à chaque commit (layout forcé) :
            la ligne de code garde sa place (les fiches LAUF 4 citent ce fichier
            à la ligne). */}
          <button type="button" className="nbell-ruf-b" onClick={() => { setRuf(null); setOpen(true); }}>
            <span className="nbell-ruf-k">
              {ruf.liste.length > 1 ? ruf.liste.length + " " + tt("neue Benachrichtigungen") : tt("Neue Benachrichtigung")}
            </span>
            <span className="nbell-ruf-t">{tt(ruf.liste[0].titel || "")}</span>
          </button>
          <button type="button" className="nbell-ruf-x" aria-label={tt("Schließen")}
            onClick={() => setRuf(null)}>✕</button>
        </div>
      )}
      {open && huelle(
        <>
          {/* 12.09.2026 — LE RATTRAPE-CLIC EST PARTI, ET C'EST LUI QUI MENTAIT.
              `.nbell-ov` était un voile `position:fixed; inset:0` censé
              fermer le panneau au clic hors de lui. Mesuré à l'écran ce
              jour-là : il ne couvrait PAS l'écran mais la barre seule
              ({top:0, left:236, w:1044, h:68}) — `HEADER.mainbar` porte un
              `backdrop-filter`, qui fait de lui le cadre de ses descendants
              fixed. Le commentaire du `useEffect` ci-dessus le savait déjà :
              c'est le `pointerdown` écouté sur le document qui ferme, et lui
              seul. Le voile ne fermait donc rien qui ne fût déjà fermé, et il
              recouvrait la barre d'un calque z-index 40 : un clic sur un autre
              outil de la barre lui était pris. Retiré ; la fermeture reste où
              elle a toujours été, au-dessus. */}
          <div className="nbell-panel" data-gl2={panelNeu ? "" : undefined} ref={panelRef} data-anker="schale-glocke-panel">{pf.boxen.length > 1 && <PostfachWahl pf={pf} />}{!pf.fremd && <AndereProfile stand={andere} onWechseln={(p) => { setOpen(false); onAnderes(null, p); }} onOeffnen={(n, p) => { leise(andere.gelesen(p, n.id)); setOpen(false); onAnderes(n, p); }} />}{!pf.fremd && quittiert && who && who.art === "dispo" ? <GlockeAngekuendigt profil={who.drole} /> : null}
            <PushErreichbarkeit aktiv={open && !!who && who.art === "dispo" && quittiert} />
            <AnrufStammdaten.Provider value={who && who.art === "ma" ? null : stammdaten}><NotificationCenter
              list={klareGlocken(pf.liste || list, pf.fremd ? null : who)} laedt={laedt || pf.laedt} nichtGelesen={!bereit && !!leseFehler && !pf.liste} onErneut={refresh}   /* N1 (13.12) : premier chargement en panne = « nicht gelesen », jamais « Keine Benachrichtigungen » */
              onOeffnen={oeffne}
              onAktion={handleAktion}
              onAlleGelesen={quittiert ? markAlleGelesen : null}
              onKorrigieren={korrigieren}
              onLesemarkierungZurueck={lesemarkierungOffen ? lesemarkierungZurueck : null}
              onAufgeraeumt={quittiert && darfAufraeumen(who) ? refresh : null} toast={toast} wochen={wochen}
              onClose={panelZu} /></AnrufStammdaten.Provider>
          </div>
        </>
      )}
    </div>
  );
}
