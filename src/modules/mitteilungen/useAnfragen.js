// ============================================================
//  09.11.2026 · KOMM-12 — la file « Anfragen der Mitarbeiter » sans l'ancien écran (Wilfrid : « l'intégration des Anfragen
//  est très mauvaise … dans Team tout l'ancien système doit disparaître »). Les lectures (useQuellen) sont celles de
//  MitteilungenZentrale, DÉPLACÉES ici telles quelles ; useAnfragen y ajoute la file (warteschlange.js). Mêmes sources,
//  mêmes droits (sichtbareArten : allow + schreibRechte du profil) — Team les dessine à sa façon.
// ============================================================
import { useMemo, useState } from "react";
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

/** `undefined` solange nicht gelesen (n°450 : nie « nichts offen » vortäuschen). */
const gelesen = (q, f) => (q.isSuccess && q.data != null ? f(q.data) : undefined);

export function useQuellen({ arten, drole, michId, marke, data, msgs, antraege, lnState }) {
  const an = (a) => arten.includes(a);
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
  }, [arten, weeks, lnState, sd, qDok.isSuccess, qDok.data]);   // eslint-disable-line react-hooks/exhaustive-deps
  const unterkunft = useMemo(() => {
    if (!an("unterkunft") || !weeks || !qUk.isSuccess) return undefined;
    return neueAnfragen({ weeks, unterkuenfte: qUk.data || [], mitarbeiter: baustellenPersonal((sd && sd.mitarbeiter) || []),
      baustellenAdr: (sd && sd.baustellenAdr) || {}, regeln: qUkR.data || REGELN_STANDARD, wochen: 4 });
  }, [arten, weeks, sd, qUk.isSuccess, qUk.data, qUkR.data]);   // eslint-disable-line react-hooks/exhaustive-deps

  return {
    posteingang: gelesen(qPost, (d) => d),
    mitteilungen: Array.isArray(msgs) ? msgs : undefined,
    antraege: Array.isArray(antraege) ? antraege : undefined,
    sonstige: gelesen(qSonst, (d) => d.antraege || []),
    kraftstoff, material, ln, unterkunft,
    stellungnahmen: gelesen(qNot, (d) => d.stellungnahmen || []),
  };
}


/** La file complète pour Team : { zeilen, arten, zahlen, auffrischen }. */
/** Ce qui n'est PAS une Anfrage d'un Mitarbeiter dans Team : les Nachrichten (Postfach) et le besoin d'Unterkunft (le plan). */
export const NICHT_IN_TEAM = new Set(["nachricht", "unterkunft"]);
export function useAnfragen({ data = null, drole = null, ansichten = [], schreibRechte = null, msgs, topics = null, antraege, lnState = null, michId = null }) {
  const [marke, setMarke] = useState(0);
  const mitarbeiter = (data && data.stammdaten && data.stammdaten.mitarbeiter) || [];
  const artenVorab = useMemo(() => anfragenWarteschlange({ drole, ansichten, schreibRechte }).arten, [drole, ansichten, schreibRechte]);
  const quellen = useQuellen({ arten: artenVorab, drole, michId, marke, data, msgs, antraege, lnState });
  const schlange = useMemo(() => anfragenWarteschlange({ drole, ansichten, schreibRechte, quellen, mitarbeiter, topics }),
    [drole, ansichten, schreibRechte, quellen, mitarbeiter, topics]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 09.11 (Wilfrid : « Anfragen reste juste avec les Anfragen des Mitarbeiter ») : les Nachrichten (fil MA → Abteilung, ancien
  //  brett msgs) ne sont plus une Anfrage — elles vivent dans Team (Postfach, fil du Mitarbeiter). La file Team ne les montre plus.
  // 09.11 (capture de Wilfrid, « Unterkunft prüfen » de Behzad Khairi : « les Anfragen, c'est ce qu'envoient les Mitarbeiter ») :
  //  le besoin d'Unterkunft vient du PLAN, pas d'un Mitarbeiter — il se traite dans le module Unterkunft, pas dans Team.
  const zeilen = useMemo(() => schlange.zeilen.filter((x) => !NICHT_IN_TEAM.has(x.art)), [schlange.zeilen]);
  const arten = useMemo(() => schlange.arten.filter((a) => !NICHT_IN_TEAM.has(a)), [schlange.arten]);
  const zahlen = useMemo(() => warteschlangeZahlen(zeilen), [zeilen]);
  const auffrischen = () => { setMarke((m) => m + 1); queryClient.invalidateQueries({ queryKey: ["chat-abt-buero"] }); };
  return { zeilen, arten, zahlen, auffrischen, laedt: schlange.ungelesen.length > 0 && schlange.zeilen.length === 0 };
}
