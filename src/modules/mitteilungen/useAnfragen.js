// ============================================================
//  09.11.2026 · KOMM-12 — la file « Anfragen der Mitarbeiter » sans l'ancien écran (le propriétaire : « l'intégration des Anfragen
//  est très mauvaise … dans Team tout l'ancien système doit disparaître »). Les lectures (useQuellen) sont celles de
//  MitteilungenZentrale, DÉPLACÉES ici telles quelles ; useAnfragen y ajoute la file (warteschlange.js). Mêmes sources,
//  mêmes droits (sichtbareArten : allow + schreibRechte du profil) — Team les dessine à sa façon.
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { chatRepository } from "../chat/repository.js";
import { sonstigeAntraegeRepository } from "../antraege/repository.js";
import { kraftstoffRepository } from "../kraftstoff/repository.js";
import { kraftstoffAusgabeRueckgabe } from "../kraftstoff/ausgabeRueckgabe.js";
import { materialRepository } from "../material/repository.js";
import { materialAusgabeRueckgabe } from "../material/ausgabeRueckgabe.js";
import { lnAusgabeRueckgabe } from "../ln/ausgabeRueckgabe.js";
import { dokumenteListeAbfrage } from "../../lib/dokument/listenLeser.js";
import { unterkunftRepository, UNTERKUNFT_QK, unterkunftRegelnRepository } from "../unterkunft/repository.js";
import { neueAnfragen } from "../unterkunft/ukBedarf.js";
import { REGELN_STANDARD } from "../unterkunft/logic.js";
import { baustellenPersonal } from "../../lib/einsatzbereich.js";
import { notationRepository } from "../notation/repository.js";
import { anfragenWarteschlange, warteschlangeZahlen } from "./warteschlange.js";

const LEER = Object.freeze([]);
const inhalt = (l) => (Array.isArray(l) ? l.join("|") : l);
/** L'horloge de la file : la minute courante ; l'écran ouvert est réveillé toutes les 20 s et ne se redessine que si elle a changé. */
const minute = () => Math.floor(Date.now() / 60000);
const minutenTakt = (f) => { const id = setInterval(f, 20000); return () => clearInterval(id); };

/** `undefined` solange nicht gelesen (n°450 : nie « nichts offen » vortäuschen). */
const gelesen = (q, f) => (q.isSuccess && q.data != null ? f(q.data) : undefined);

export function useQuellen({ arten, drole, michId, marke, data, msgs, antraege, lnState }) {
  const an = (a) => arten.includes(a);
  const artenKey = arten.join("|");   // 11.11 : le CONTENU, pas l'identité — `allow` (App.jsx) est une liste neuve à chaque rendu
  const weeks = (data && data.weeks) || null;
  const sd = (data && data.stammdaten) || null;
  const qPost = useQuery({ queryKey: ["chat-abt-buero", drole || "?", michId || "?", marke],
    queryFn: () => chatRepository.abteilungPosteingang({ drole, michId }), enabled: an("nachricht") && !!drole });
  const qSonst = useQuery({ queryKey: ["sonstige_antraege", "uebersicht"],
    queryFn: () => sonstigeAntraegeRepository.uebersicht(), enabled: an("antrag") });
  const qKf = useQuery({ queryKey: ["kraftstoff", "leitstand"], queryFn: () => kraftstoffRepository.leitstand(), enabled: an("kraftstoff") });
  const qMat = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht(), enabled: an("material") });
  const qDok = useQuery({ ...dokumenteListeAbfrage(), enabled: an("ln") });
  const qUk = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), enabled: an("unterkunft") });
  const qUkR = useQuery({ queryKey: ["unterkunft", "regeln"], queryFn: () => unterkunftRegelnRepository.lesen(), enabled: an("unterkunft") });
  const qNot = useQuery({ queryKey: ["notation", "uebersicht"], queryFn: () => notationRepository.uebersicht(), enabled: an("stellungnahme") });

  const material = useMemo(() => gelesen(qMat, (d) => {
    const ar = materialAusgabeRueckgabe({ inventar: d.inventar || [], bewegungen: d.bewegungen, rueckgaben: d.rueckgaben || [], weeks: weeks || [], now: new Date() });
    return ar ? ar.maAnfragen : undefined;
  }), [qMat.isSuccess, qMat.data, weeks]);   // eslint-disable-line react-hooks/exhaustive-deps
  const kraftstoff = useMemo(() => gelesen(qKf, (d) => {
    const ar = kraftstoffAusgabeRueckgabe(d.anfragen);
    return ar ? ar.maAnfragen : undefined;
  }), [qKf.isSuccess, qKf.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const ln = useMemo(() => {
    if (!an("ln") || !weeks || !qDok.isSuccess) return undefined;
    const ar = lnAusgabeRueckgabe(weeks, lnState || {}, sd, qDok.data || null);
    return ar ? ar.maAnfragen : undefined;
  }, [artenKey, weeks, lnState, sd, qDok.isSuccess, qDok.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const unterkunft = useMemo(() => {
    if (!an("unterkunft") || !weeks || !qUk.isSuccess) return undefined;
    return neueAnfragen({ weeks, unterkuenfte: qUk.data || [], mitarbeiter: baustellenPersonal((sd && sd.mitarbeiter) || []),
      baustellenAdr: (sd && sd.baustellenAdr) || {}, regeln: qUkR.data || REGELN_STANDARD, wochen: 4 });
  }, [artenKey, weeks, sd, qUk.isSuccess, qUk.data, qUkR.data]);   // eslint-disable-line react-hooks/exhaustive-deps

  // 11.11.2026 (audit mod-mitteilungen) : UN objet par état des sources. Avant, un objet neuf à chaque rendu : la file
  //  entière (lecture de toutes les sources, tri) et tous les mémos en aval étaient refaits à chaque frappe, à chaque rendu.
  const posteingang = gelesen(qPost, (d) => d);
  const sonstige = useMemo(() => gelesen(qSonst, (d) => d.antraege || []), [qSonst.isSuccess, qSonst.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const stellungnahmen = useMemo(() => gelesen(qNot, (d) => d.stellungnahmen || []), [qNot.isSuccess, qNot.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const mitteilungen = Array.isArray(msgs) ? msgs : undefined;
  const antraegeGelesen = Array.isArray(antraege) ? antraege : undefined;
  // Une lecture EN ÉCHEC (réseau, droit) n'est pas une lecture en cours : `fehler` la nomme, pour que l'écran puisse le dire.
  const fehlerKey = [qPost.isError && "posteingang", qSonst.isError && "sonstige", qKf.isError && "kraftstoff", qMat.isError && "material",
    qDok.isError && "ln", qUk.isError && "unterkunft", qNot.isError && "stellungnahmen"].filter(Boolean).join("|");
  return useMemo(() => ({
    posteingang, mitteilungen, antraege: antraegeGelesen, sonstige, kraftstoff, material, ln, unterkunft, stellungnahmen,
    fehler: fehlerKey ? fehlerKey.split("|") : LEER,
  }), [posteingang, mitteilungen, antraegeGelesen, sonstige, kraftstoff, material, ln, unterkunft, stellungnahmen, fehlerKey]);
}


/** La file complète pour Team : { zeilen, arten, zahlen, auffrischen }. */
/** Ce qui n'est PAS une Anfrage d'un Mitarbeiter dans Team : les Nachrichten (Postfach) et le besoin d'Unterkunft (le plan). */
export const NICHT_IN_TEAM = new Set(["nachricht", "unterkunft"]);
/** Leurs lectures : Team ne les montre pas — il ne les fait donc pas, et ne les attend pas (11.11, audit mod-mitteilungen). */
const QUELLEN_NICHT_IN_TEAM = new Set(["posteingang", "mitteilungen", "unterkunft"]);
export function useAnfragen({ data = null, drole = null, ansichten = [], schreibRechte = null, msgs, topics = null, antraege, lnState = null, michId = null }) {
  const [marke, setMarke] = useState(0);
  const mitarbeiter = (data && data.stammdaten && data.stammdaten.mitarbeiter) || LEER;
  const ansichtenKey = inhalt(ansichten), topicsKey = inhalt(topics);   // le CONTENU : `allow` (App.jsx) est une liste neuve à chaque rendu
  const artenVorab = useMemo(() => anfragenWarteschlange({ drole, ansichten, schreibRechte }).arten, [drole, ansichtenKey, schreibRechte]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 11.11 : Team ne LIT que ce qu'il montre. Avant, il lisait aussi le Posteingang et l'Unterkunft (liste, règles, besoin sur
  //  4 semaines de plan) pour jeter les lignes aussitôt — et leur état décidait de « Wird geladen … » (voir `laedt`).
  const artenTeam = useMemo(() => artenVorab.filter((a) => !NICHT_IN_TEAM.has(a)), [artenVorab]);
  const quellen = useQuellen({ arten: artenTeam, drole, michId, marke, data, msgs, antraege, lnState });
  // 11.11 : la file ne se refait que si une source, un droit ou la MINUTE change (`takt` : l'âge « seit 3 Std. » et les bandes
  //  Dringend / Diese Woche restent justes sur un écran ouvert toute la journée) — plus à chaque rendu.
  const takt = useSyncExternalStore(minutenTakt, minute, minute);
  const schlange = useMemo(() => anfragenWarteschlange({ drole, ansichten, schreibRechte, quellen, mitarbeiter, topics }),
    [drole, ansichtenKey, schreibRechte, quellen, mitarbeiter, topicsKey, takt]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 09.11 (le propriétaire : « Anfragen reste juste avec les Anfragen des Mitarbeiter ») : les Nachrichten (fil MA → Abteilung, ancien
  //  brett msgs) ne sont plus une Anfrage — elles vivent dans Team (Postfach, fil du Mitarbeiter). La file Team ne les montre plus.
  // 09.11 (capture de le propriétaire, « Unterkunft prüfen » de Behzad Khairi : « les Anfragen, c'est ce qu'envoient les Mitarbeiter ») :
  //  le besoin d'Unterkunft vient du PLAN, pas d'un Mitarbeiter — il se traite dans le module Unterkunft, pas dans Team.
  const zeilen = useMemo(() => schlange.zeilen.filter((x) => !NICHT_IN_TEAM.has(x.art)), [schlange.zeilen]);
  const arten = useMemo(() => schlange.arten.filter((a) => !NICHT_IN_TEAM.has(a)), [schlange.arten]);
  const zahlen = useMemo(() => warteschlangeZahlen(zeilen), [zeilen]);
  const auffrischen = () => { setMarke((m) => m + 1); queryClient.invalidateQueries({ queryKey: ["chat-abt-buero"] }); };
  // 11.11 (n°450 : ne jamais dire « rien d'ouvert » sans avoir lu) : `laedt` se juge sur les sources ET les lignes de TEAM.
  //  Avant, sur la file entière : une seule ligne d'Unterkunft ou de Posteingang (que Team ne montre pas) suffisait pour
  //  afficher « Alles beantwortet — niemand wartet. » pendant que les Anträge n'étaient pas encore lus ; et une lecture
  //  d'Unterkunft en panne laissait « Wird geladen … » pour toujours.
  const ungelesen = useMemo(() => schlange.ungelesen.filter((q) => !QUELLEN_NICHT_IN_TEAM.has(q)), [schlange.ungelesen]);
  const fehler = useMemo(() => quellen.fehler.filter((q) => ungelesen.includes(q)), [quellen.fehler, ungelesen]);
  return { zeilen, arten, zahlen, auffrischen, laedt: ungelesen.length > 0 && zeilen.length === 0, ungelesen, fehler };
}
