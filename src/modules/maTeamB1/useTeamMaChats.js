// ============================================================
//  08.11.2026 · LAUF 4 · B1 — Team MA · « Chats » : les lectures, mêmes chemins que MaChatSchichten
//  et MaTeamHeld (aucun magasin neuf). Écriture : seulement « Ich bin da » (porte unique
//  checkinAusfuehren, D2) ; la quittance de lecture reste au fil ouvert (ChatFil), jamais à la liste.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useMaBaustellen, useMaSchichten, useSchichtUnread, useMeineAbteilungsFaeden } from "../chat/hooks.js";
import { chatRepository, chatQK } from "../chat/repository.js";
import { heutigeSchicht } from "../chat/teamHeld.js";
import { useSonstigeAntraege } from "../antraege/hooks.js";
import { schichtStartIso, schonEingecheckt, checkinRef, checkinTagFehler, schichtFindetStatt } from "../antraege/logic.js";
import { checkinAusfuehren } from "../maHeute/checkin.js";
import { fuerDichAnsicht } from "../anforderungen/fuerDichAnsicht.js";
import { useSakraKanal } from "../ln/hooks.js";
import { istSakra } from "../ln/logic.js";
import { useAnschlaege } from "../anschlaege/hooks.js";
import { chatsZeilen, chatsZahlen } from "./chatsZeilen.js";
import { alleProfilRepository } from "../chat/alleProfil.js";   // 09.11 KOMM-12 : le nom et la photo de « Alle Mitarbeiter » (20261109110700)
import { teamLeser } from "./teamLeser.js"; import { usePrivatFaeden } from "../chat/privatFaeden.js";
import { usePaletteTeam } from "./paletteLaden.js";

const letzteVon = (list) => {
  const l = (list || []).filter(Boolean); const m = l[l.length - 1];
  return m ? { text: String(m.text || ""), von: String(m.vonName || m.von || ""), ts: m.ts || null } : null;
};

/** La liste des Chats et ses compteurs. `marke` relit les fils (après fermeture d'un fil). */
export function useTeamMaChats({ data, name, me, msgs = [], marke = 0, jetzt = null, nurLesen = false, glocke = [] }) {
  const les = useMemo(() => teamLeser(nurLesen), [nurLesen]);   // M3 : rien sous auth.uid en Nur-Ansicht
  const michId = (me && me.id) || null;
  const baustellen = useMaBaustellen(data, name);
  const konvIds = useMemo(() => baustellen.map((b) => b.id), [baustellen]);
  const unread = useSchichtUnread(konvIds, michId);
  const faeden = useQueries({ queries: konvIds.map((id) => ({ queryKey: chatQK(id), queryFn: () => chatRepository.nachrichten(id) })) });
  const abtFaeden = useMeineAbteilungsFaeden(name, michId, marke);
  const privat = usePrivatFaeden(baustellen, name, michId, { aus: !!nurLesen });   // A5 : les messages privés entre collègues, jamais en vue empruntée
  const alle = useQuery({ queryKey: ["team-alle", "b1", marke, !!nurLesen], queryFn: les.alleLesen });
  const gruppen = useQuery({ queryKey: ["team-gruppen-meine", "b1", marke, !!nurLesen], queryFn: les.gruppenMeine });
  const alleP = useQuery({ queryKey: ["alle-profil", marke], queryFn: () => alleProfilRepository.lesen(), staleTime: 60_000 });
  // B1-r2 : Sakra-Kanal (membre Sakra seulement, comme MaChatSchichten/SakraKanal) et Schwarzes Brett (MaAnschlaege)
  const sakraJa = useMemo(() => istSakra(data, name), [data, name]);
  const kanal = useSakraKanal(data, me || {});
  const leser = useMemo(() => ({ istDispo: false, istSakra: sakraJa, id: michId, name: (me && me.name) || name || "" }), [sakraJa, michId, me, name]);
  const brett = useAnschlaege(leser);
  const pal = usePaletteTeam();   // B1-r5 : monde palette seulement (DEV, import dynamique) — null en production
  const stand = faeden.map((q) => q.dataUpdatedAt).join(",");
  return useMemo(() => {
    // B1-r5 : monde palette seulement → les lignes de team.png (SEED_MA_TEAM_B1), jamais les hooks ; ailleurs null
    if (pal) { const z = chatsZeilen({ ...pal, jetzt: new Date(pal.jetzt) }); return { zeilen: z, zahlen: { ...chatsZahlen(z), ...pal.zahlen }, privatFertig: true }; }
    const letzte = Object.fromEntries(konvIds.map((id, i) => [id, letzteVon(faeden[i] && faeden[i].data)]));
    const zeilen = chatsZeilen({ baustellen, unread, letzte, alle: alle.data ? { ...alle.data, profil: alleP.data || null } : null, gruppen: (gruppen.data && gruppen.data.gruppen) || [],
      abtFaeden, privat: privat.liste, dispo: michId ? { maId: michId, msgs } : null, jetzt: jetzt || new Date(),
      sakra: sakraJa ? { nachrichten: kanal.nachrichten, bilanz: kanal.bilanz } : null, brett: { liste: brett.liste, ungelesen: brett.ungelesen }, glocke });
    return { zeilen, zahlen: chatsZahlen(zeilen), privatFertig: privat.fertig };
    // faeden : relu par `stand` (le tableau de useQueries change à chaque rendu)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baustellen, unread, stand, alle.data, alleP.data, gruppen.data, abtFaeden, privat, michId, msgs, jetzt, konvIds, sakraJa, kanal.nachrichten, kanal.bilanz, brett.liste, brett.ungelesen, glocke, pal]);
}

/** Le héros « Heute » : la Schicht du jour, les points ouverts de Für dich, et « Ich bin da » (D2). */
import { tagesStand, anwesenDerSchicht } from "../maHeute/tagesStand.js"; import { useAnwesenLesen } from "../maHeute/useAnwesen.js"; import { praesenzNeuLesen, praesenzUnklar } from "../maHeute/praesenzUngelesen.js"; import { vorOrtZuFrueh } from "../maHeute/vorOrtAb.js"; import { letzterPlanText } from "../ma-design/letzterPlan.js"; import { useFreiUngewiss } from "../ma-design/nichtGeladenStand.js";
import { heldOhneEinsatz, heldPlanFehlt, naechsteSchicht, laufendeSchicht, schichtZeit } from "./heldImmer.js";

export function useTeamMaHeld({ data, name, me, nurLesen = false, toast = null, eigeneLesung = true }) {
  const alleSchichten = useMaSchichten(data, name), ungewiss = useFreiUngewiss(data && data.weeks);
  const baustellen = useMaBaustellen(data, name);
  const sa = useSonstigeAntraege(); const [anwesen, anwesenLesen] = useAnwesenLesen((me && me.id) || "");
  const [offen, setOffen] = useState({ n: 0, ue: 0 });
  const [busy, setBusy] = useState(false);
  const s = useMemo(() => laufendeSchicht(alleSchichten, new Date(), { tagFehler: checkinTagFehler, findetStatt: schichtFindetStatt, heutige: heutigeSchicht }), [alleSchichten]);   // rev-mateam X3
  useEffect(() => {
    let tot = false; if (!eigeneLesung) return undefined;   // rev-mateam : Team passe le chiffre de Für dich (heldMitFuerDich) — pas une 2e lecture
    teamLeser(nurLesen).fuerDich()   // M3 : null en Nur-Ansicht → pas de chiffre
      .then((l) => { if (!tot) { if (!l) { setOffen({ n: 0, ue: 0 }); return; } const a = fuerDichAnsicht(l); setOffen({ n: a.offen || 0, ue: a.ueberfaellig || 0 }); } })
      .catch(() => { if (!tot) setOffen({ n: 0, ue: 0 }); });
    return () => { tot = true; };
  }, [nurLesen, eigeneLesung]);
  // le fil Bau du jour : celui qui réunit ce Kasten (maBaustellen groupe par Baustelle, n°485)
  const bau = s ? baustellen.find((b) => b.weekTag === s.weekTag && Array.isArray(b.blocks) && b.blocks.includes(s.block)) : null;
  const ref = s && me ? checkinRef({ tag: s.weekTag }, { block: s.block, tag: s.tag }, me.id) : null;
  const stPlan = s && me ? tagesStand({ anw: anwesenDerSchicht(anwesen, { weekTag: s.weekTag, block: s.block, tag: s.tag, name }) }) : null;   // MA-1 (23.12) : « Vor Ort » dit au Plan
  const da = ref ? schonEingecheckt(sa.checkins, ref) || !!(stPlan && stPlan.st !== "unterwegs") : false;
  const unklar = !!ref && !da && praesenzUnklar(anwesen, schichtStartIso(s.datum, s.uhrzeit));   // présence pas lue : relire avant d'écrire une arrivée trop tardive
  const checkin = useCallback(async () => {
    if (nurLesen || !ref || busy || !s) return;
    setBusy(true); if (unklar) { try { await praesenzNeuLesen(); await anwesenLesen(); } finally { setBusy(false); } return; }
    try {
      await checkinAusfuehren({ sa, me, nurLesen, toast, tagFehler: checkinTagFehler(s.datum, new Date(), schichtZeit(s)),
        schicht: { ref, startIso: schichtStartIso(s.datum, s.uhrzeit), baustelle: s.baustelle } });
    } finally { setBusy(false); }
  }, [nurLesen, ref, busy, s, sa, me, toast, unklar, anwesenLesen]);
  // FIX-TEAM 09.11 (ordre de Proprietaire) : la carte verte TOUJOURS — sans Einsatz aujourd'hui, la variante « Heute kein Einsatz »
  const held = s ? { konvId: bau ? bau.id : null, zeit: s.uhrzeit || "", titel: String(s.baustelle || ""), ort: String(s.funktion || ""), offen: offen.n, ueberfaellig: offen.ue, da, busy, unklar, frueh: da ? null : vorOrtZuFrueh(schichtStartIso(s.datum, s.uhrzeit)) }
    : { ...heldOhneEinsatz(naechsteSchicht(alleSchichten)), ...(ungewiss ? heldPlanFehlt(letzterPlanText((me && me.id) || "")) : null), offen: offen.n, ueberfaellig: offen.ue, da: false, busy: false };
  // B1-r5 : monde palette → le héros de team.png (texte et compte de l'image) ; le geste « Ich bin da » reste le vrai (da, busy)
  const pal = usePaletteTeam();
  const heldOut = pal ? { ...pal.held, konvId: held ? held.konvId : pal.held.konvId, da, busy, frueh: held.frueh || null } : held;
  return { held: heldOut, checkin, offen: pal ? { n: pal.held.offen, ue: pal.held.ueberfaellig } : offen };
}
