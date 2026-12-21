// ============================================================
//  Hooks chat par Schicht — TanStack Query + Broadcast privé
//  `chat:{konversation_id}` (PLAN-V2 §1.3 / §4.1 : invalidation debouncée,
//  jamais de polling). En démo/local le broadcast est un no-op propre.
// ============================================================
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query"; import { dossierAuditGefallen } from "../../lib/dossierAudit1219.js";
import { queryClient } from "../../data/queryClient.js";
import { subscribeBroadcast } from "../../data/broadcast.js";
import { chatRepository, chatQK, chatBackend, chatUngelesenServer, chatUngelesenTables, chatNachrichtenVorlesen } from "./repository.js"; import { chatBilanzServer } from "../../data/backendFlag.js";
import { maSchichten, maBaustellen, chatBilanz, todayMitternacht, sendeGelungen } from "./logic.js"; import { mitEigenen } from "./eigeneVorab.js"; import { chatNetzIntervall, eigeneZeigen } from "./fadenNetz.js"; export { chatNetzIntervall, eigeneZeigen };   // EXT-04 · CH1

/** Les Schichten du Mitarbeiter (unité de chat) — dérivés de `data` (mémoire). */
export function useMaBaustellen(data, name) {
  const tag = todayMitternacht().getTime(); return useMemo(() => maBaustellen(data, name, new Date(tag)), [data, name, tag]); // 11.11 : après minuit, le jour change
}

export function useMaSchichten(data, name) {
  const tag = todayMitternacht().getTime(); return useMemo(() => maSchichten(data, name, new Date(tag)), [data, name, tag]);
}

/** Un fil (groupe de Schicht OU privé) : messages + actions + temps réel. */
export function useKonversation(konvId, michId, { michName } = {}) {
  const q = useQuery({
    queryKey: chatQK(konvId || "?"),
    queryFn: () => chatRepository.nachrichten(konvId),
    enabled: !!konvId, refetchInterval: () => chatNetzIntervall(konvId), refetchIntervalInBackground: false,   // EXT-04 · CH1 : canal refusé → 3 s
  }); const gefallen = !!konvId && dossierAuditGefallen(["chat:konv:" + konvId + "*"]);   // fix:dossier_audit_1219 : la lecture tombée du fil passe par sGet (repli vide, jamais q.error) — le registre des Lesefehler le sait ; AUS : aucune clé suivie

  useEffect(() => {
    if (!konvId) return undefined;
    return subscribeBroadcast("chat:" + konvId, [chatQK(konvId)]);
  }, [konvId]);

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: chatQK(konvId || "?") });
    return {
      list: mitEigenen(konvId, q.data || []),   // EXT-04 · CH1 : l'envoi abouti se voit
      laedt: q.isLoading,
      fehler: q.error || null, ...(gefallen ? { gefallen: true } : {}),   // fix:dossier_audit_1219
      refresh,
      // Q30 (02.09.2026, agents) : `optionen` porte `nurLesen` jusqu'au
      // repository, qui tient désormais la règle « fil archivé = lecture
      // seule » — l'écran n'en est plus le seul gardien.
      senden: async (msg, optionen) => {
        const eingabe = { vonId: michId, vonName: michName, ...msg }; const r = await chatRepository.senden(konvId, eingabe, optionen);
        if (sendeGelungen(r).gesendet) eigeneZeigen(konvId, r, eingabe); refresh();
        return r;
      },
      alsGelesen: async () => { await chatRepository.alsGelesen(konvId, michId); refresh(); },
      // 04.09.2026 — R6 : les trois retours du fil. `michId` n'est jamais
      // deviné ici : c'est celui de la session, et `darfBearbeiten` refuse
      // tout quand il manque (on ne devine pas une identité pour ouvrir un
      // droit d'écriture).
      bearbeiten: async (nachrichtId, text, optionen) => {
        const r = await chatRepository.nachrichtBearbeiten(konvId, nachrichtId,
          { text, michId, ...(optionen || {}) });
        refresh();
        return r;
      },
      zuruecknehmen: async (nachrichtId, grund, optionen) => {
        const r = await chatRepository.nachrichtZuruecknehmen(konvId, nachrichtId,
          { grund, michId, ...(optionen || {}) });
        refresh();
        return r;
      },
      alsUngelesen: async () => {
        const r = await chatRepository.lesungZuruecknehmen(konvId, michId);
        refresh();
        queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
        return r;
      },
    };
  }, [q.data, q.isLoading, q.error, konvId, michId, michName, gefallen]);   // gefallen : false sous AUS (fix:dossier_audit_1219)
}

/** Badges non-lus par fil de Schicht (une lecture par konvId, dédiée au badge). */
export function useSchichtUnread(konvIds, michId, { aktiv = true } = {}) {   // AUD-D05-G2-006 (04.11.2026) : `aktiv:false` = l'écran n'est pas regardé, rien n'est lu
  const key = (konvIds || []).join(",");
  const q = useQuery({
    queryKey: ["chat-unread", michId || "?", key],
    queryFn: async () => {
      const kv = chatBackend() === "kv", srv = !chatBilanzServer() ? null : kv ? await chatUngelesenServer(konvIds || [], michId).catch(() => null) : await chatUngelesenTables(konvIds || []).catch(() => null); // EXT-32 P11 (interrupteur, éteint) : le bilan au serveur, sans le fil ; EXT-38 : en tables, une requête pour N fils · 26.10.2026 · W2 P11 — en KV le badge compte le fil lu par SA requête (chatQK) : un cache pour badge et fil, plus de seconde lecture du même contenu
      if (kv) { const ohne = (konvIds || []).filter((id) => !(srv && srv[id] != null) && queryClient.getQueryData(chatQK(id)) === undefined); if (ohne.length) await chatNachrichtenVorlesen(ohne); }   // 04.11.2026 · AUD-D20-G5-002 : les fils pas encore au cache, lus par LOT (un `sGetViele`) avant que chaque chatQK ne les prenne
      const paare = await Promise.all((konvIds || []).map(async (id) => [id, srv && srv[id] != null ? srv[id] : kv ? chatBilanz({ messages: await queryClient.fetchQuery({ queryKey: chatQK(id), queryFn: () => chatRepository.nachrichten(id), staleTime: Infinity }) }, michId).ungelesen
        : (await chatRepository.bilanz(id, michId)).ungelesen])); // tables : le compte serveur (curseur `letzte_lesung_am`), inchangé
      return Object.fromEntries(paare);
    },
    enabled: aktiv !== false && !!(konvIds && konvIds.length),
  });
  return q.data || {};
}

/** 12.09.2026 — les fils qu'un homme entretient avec les Abteilungen, et le
 *  courrier qu'une Abteilung reçoit. Deux lectures, un seul chemin : celui de
 *  la maison (react-query), pour que le rafraîchissement, le cache et
 *  l'invalidation se comportent comme partout ailleurs. */
export function useMeineAbteilungsFaeden(name, michId, marke = 0) {
  const q = useQuery({
    queryKey: ["chat-abt-ma", name || "?", michId || "?", marke],
    queryFn: () => chatRepository.meineAbteilungsFaeden({ name, michId }),
    enabled: !!name,
  });
  return q.data || [];
}

export function useAbteilungPosteingang(drole, michId, marke = 0) {
  const q = useQuery({
    queryKey: ["chat-abt-buero", drole || "?", michId || "?", marke],
    queryFn: () => chatRepository.abteilungPosteingang({ drole, michId }),
    enabled: !!drole,
  });
  return q.data || [];
}

export { chatBilanz };
