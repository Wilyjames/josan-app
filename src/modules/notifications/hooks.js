// ============================================================
//  Hooks Notifications — TanStack Query + broadcast `user:{id}`
//  (PLAN-V2 §4.1 : invalidations par broadcast debouncé, jamais
//  de polling). En démo/local le broadcast est un no-op propre.
// ============================================================
import { letzteMitfahrerAntwort } from "./mitfahrerZurueck.js";
import { glockeSelect } from "./glockeNoetig.js";   /* 08.12 : le select de la cloche (glocke:noetig_1208) — AUS rend alsGelesenVorStichtag (stichtag.js) lui-même */ import { glockeFrischAn, GLOCKE_FRISCH_RUHIG_MS } from "../../lib/glockeFrisch.js";
import { useEffect, useMemo } from "react";
import { useQuery, replaceEqualDeep } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { subscribeBroadcast } from "../../data/broadcast.js";
import { kanalZustand } from "../../lib/kanalstatus.js";
import { notificationsRepository, notifKey, glockenNachholen } from "./repository.js"; import { ANRUFEN_MA } from "./anrufMa.js";   // anrufen-glocke (B) tour 3
import { lesemarkierungAbfrage } from "./lesemarkierungOffen.js"; import { erinnerungMarkieren } from "./logic.js";

// ------------------------------------------------------------
//  09.10.2026 · Wortlaut 526 ② — « la cloche n est pas echtzeit ».
//
//  La cloche n'avait AUCUN moyen à elle de se rafraîchir : le broadcast
//  `user:<id>` qu'elle écoute n'est émis par aucune fonction serveur, la
//  relecture au retour de la fenêtre est coupée (queryClient), et le seul
//  signal vivant est le canal temps réel du magasin (`app_state_rt`, App.jsx).
//  Quand ce canal est refusé (session expirée, réseau, n°342), l'app retombe
//  sur son filet de deux minutes, et sur RIEN tant que l'onglet est caché :
//  une cloche posée par quelqu'un d'autre arrivait deux minutes plus tard, ou
//  au rechargement. Deux gestes, bornés à la seule clé de la cloche :
//   ① au retour au premier plan, la cloche se relit ;
//   ② tant que le canal n'est PAS « SUBSCRIBED », elle se relit toutes les
//      vingt secondes, et jamais dans un onglet caché. Canal vivant : rien de
//      plus que le temps réel, le quota de sortie n'en paie pas le prix.
// ------------------------------------------------------------
export const GLOCKE_NETZ_MS = 20_000;
export function glockeNetzIntervall({ kanal = kanalZustand("app_state_rt"), versteckt = typeof document !== "undefined" && document.hidden, frisch = glockeFrischAn } = {}) {
  if (versteckt) return false; let an = false; try { an = !!frisch(); } catch { an = false; } if (an) return kanal && kanal.status === "SUBSCRIBED" ? GLOCKE_FRISCH_RUHIG_MS : GLOCKE_NETZ_MS;   // Lot 1061-b (glocke:frisch_1123) : visible = relue — 60 s canal vivant, 20 s sinon (charge 1061)
  return kanal && kanal.status === "SUBSCRIBED" ? false : GLOCKE_NETZ_MS;
}

/** Wortlaut 532 : le geste se voit sur SA cloche avant la relecture du
 *  serveur. Une relecture en vol est annulée d'abord (elle rapporterait
 *  l'état d'avant par-dessus). `nur` = l'id de la cloche, ou null pour toutes. */
export async function glockeVorab(qc, key, patch, nur = null) {
  await qc.cancelQueries({ queryKey: ["notifications", key] });
  qc.setQueryData(["notifications", key], (alt) => (Array.isArray(alt)
    ? alt.map((n) => (n && (nur === null || n.id === nur) ? { ...n, ...patch(n) } : n)) : alt));
}

// ------------------------------------------------------------
//  05.11.2026 · Lot E5 (décision 4a) — LA CLOCHE SE LISAIT 72 FOIS AU DÉMARRAGE.
//  Chaque `sende` d'une sentinelle, chaque rafale du temps réel invalidait la
//  racine `["notifications"]` ; TanStack ANNULE alors la lecture en vol et en
//  relance une (`cancelRefetch`), et la lecture annulée court quand même
//  (`list` n'écoute pas le signal) : une lecture par invalidation. La règle
//  « un résultat TERMINÉ ne se réutilise pas » reste intacte. Ici seulement :
//   · une lecture EN VOL se partage — tout appel qui arrive pendant qu'elle
//     court reçoit la même promesse, une seule requête part ;
//   · une invalidation arrivée PENDANT le vol est retenue (`nochmal`) : la
//     lecture terminée en commande UNE seule de plus, qui part neuve. Au plus
//     deux lectures par rafale, et aucune écriture faite pendant le vol ne
//     se perd ;
//   · une invalidation arrivée APRÈS relance une lecture neuve, comme avant.
// ------------------------------------------------------------
const glockeImFlug = new Map();   // key -> { p, nochmal }
/** Pour les bancs : le nombre de lectures en vol. */
export function _glockeImFlug() { return glockeImFlug.size; }
export function glockeGeteiltLesen(key, lesen, { qc = queryClient } = {}) {
  const lauf = glockeImFlug.get(key);
  if (lauf) { lauf.nochmal = true; return lauf.p; }
  const neu = { p: null, nochmal: false };
  neu.p = Promise.resolve().then(lesen).finally(() => {
    if (glockeImFlug.get(key) === neu) glockeImFlug.delete(key);
    // Un tour de boucle plus tard : TanStack doit d'abord avoir rangé le
    // résultat (sinon la relance retomberait sur la lecture qui finit).
    if (neu.nochmal) setTimeout(() => { Promise.resolve(qc.invalidateQueries({ queryKey: ["notifications", key] })).catch(() => {}); }, 0);
  });
  glockeImFlug.set(key, neu);
  return neu.p;
}
// La première lecture (pas encore de données) : TanStack ne rappelle pas la
// fonction, il rend la promesse en cours, et l'invalidation serait perdue.
// Le cache le dit : on retient l'invalidation sur la lecture en vol.
let glockeHorcher = null;
export function glockeHorcherSetzen(qc = queryClient) {
  if (glockeHorcher) return glockeHorcher;
  if (!qc || typeof qc.getQueryCache !== "function") return () => {};   // client simulé (bancs de rendu) : rien à écouter
  const ab = qc.getQueryCache().subscribe((ev) => {
    if (!ev || ev.type !== "updated" || !ev.action || ev.action.type !== "invalidate") return;
    const qk = ev.query && ev.query.queryKey;
    if (!Array.isArray(qk) || qk[0] !== "notifications") return;
    const lauf = glockeImFlug.get(qk[1]);
    if (lauf) lauf.nochmal = true;
  });
  // E5 : un push arrivé pendant que l'app est OUVERTE relit la cloche tout
  // de suite (sw.js, « push-eingang ») — sans attendre le temps réel ni le
  // filet de 20 s. La relecture passe par la même porte partagée.
  const sw = typeof navigator !== "undefined" && navigator && navigator.serviceWorker;
  const hoere = (e) => { if (e && e.data && e.data.typ === "push-eingang") qc.invalidateQueries({ queryKey: ["notifications"] }); };
  try { if (sw && typeof sw.addEventListener === "function") sw.addEventListener("message", hoere); } catch { /* pas de worker */ }
  // notif-bout-en-bout A5 : les cloches gardées sans réseau repartent — une
  // fois au montage, puis à chaque retour du réseau.
  const nachholen = (e) => { glockenNachholen({ sofort: !!(e && e.type === "online") }).catch((e) => console.warn("[notifications] Glocken nachholen", e)); };
  const fenster = typeof window !== "undefined" && window && typeof window.addEventListener === "function" ? window : null;
  try { if (fenster) fenster.addEventListener("online", nachholen); } catch { /* pas de fenêtre */ }
  nachholen();
  glockeHorcher = () => { ab(); try { if (sw && sw.removeEventListener) sw.removeEventListener("message", hoere); } catch { /* déjà parti */ } try { if (fenster) fenster.removeEventListener("online", nachholen); } catch { /* déjà parti */ } glockeHorcher = null; };
  return glockeHorcher;
}
// ------------------------------------------------------------
//  06.11.2026 · anrufen-glocke tour 3 (n1, n2 de PREUVE-B2) — LE PARTAGE
//  STRUCTUREL GARDE LE MELDER.
//  `replaceEqualDeep` (le partage par défaut de TanStack) reconstruit un avis
//  changé avec `Object.keys` : la clé du Melder, sous Symbol (anrufMa.js),
//  tombait. `structuralSharing: false` (tour 2) la gardait, mais chaque
//  relecture identique rendait un `data` neuf (coque Dispo et cloche
//  re-rendues). `glockeTeilen` garde le partage et recopie le Symbol : un
//  avis dont les clés ET le Melder sont égaux garde sa référence ; sinon on
//  prend l'avis neuf, Symbol compris.
//  n2 : posé AUSSI en défaut de requête sur la racine ["notifications"]
//  (setQueryDefaults) : un autre lecteur de la même clé, avec les options
//  par défaut, ne fait plus tomber le Symbol.
// ------------------------------------------------------------
export function glockeTeilen(alt, neu) {
  const r = replaceEqualDeep(alt, neu);
  if (!Array.isArray(r) || !Array.isArray(neu)) return r;
  let anders = false;
  const aus = r.map((x, i) => {
    const n = neu[i];
    if (x === n || !n || typeof n !== "object" || !x || typeof x !== "object") return x;
    if (x[ANRUFEN_MA] === n[ANRUFEN_MA]) return x;
    anders = true;
    return n;
  });
  return anders ? aus : r;
}
try { queryClient.setQueryDefaults(["notifications"], { structuralSharing: glockeTeilen }); }
catch (e) { console.warn("[glocke] structuralSharing par défaut non posé", e); }   // bancs avec un queryClient factice

/** Les options de LA requête de la cloche — une seule clé par destinataire,
 *  partagée par la cloche, la coque Dispo et l'assistant. */
export function glockeAbfrage(who) {
  const key = notifKey(who);
  glockeHorcherSetzen();
  return {
    queryKey: ["notifications", key],
    queryFn: () => glockeGeteiltLesen(key, () => notificationsRepository.list(who)),
    select: glockeSelect(who),   // 08.12.2026 · glocke:noetig_1208 (glockeNoetig.js) : AUS = alsGelesenVorStichtag lui-même ; 03.11.2026 : compté à partir du 01.11.2026 (stichtag.js) — une règle pour badge, panneau, « Zu erledigen »
    // 06.11.2026 · anrufen-glocke : M1 (tour 2) puis n1 (tour 3) — le partage
    // structurel qui garde la clé du Melder (voir `glockeTeilen`).
    structuralSharing: glockeTeilen,
    enabled: !!who,
    // Wortlaut 526 ② — voir `glockeNetzIntervall` plus haut.
    refetchOnWindowFocus: true,
    refetchInterval: () => glockeNetzIntervall(),
    refetchIntervalInBackground: false,
  };
}

/**
 * Liste de notifications du destinataire `who` ({art:'dispo'} ou
 * {art:'ma', id}) + actions. `userId` (uuid profil) branche le topic
 * Broadcast privé `user:{id}` → invalidation debouncée 500 ms.
 */
export function useNotifications(who, { userId, lesemarkierung = false } = {}) {
  const key = notifKey(who);
  // r33 · Etappe 3 — gibt es einen „Alle gelesen“-Lot zum Zurücknehmen? (lesemarkierungOffen.js)
  const lm = useQuery(lesemarkierungAbfrage(who, lesemarkierung));
  const q = useQuery(glockeAbfrage(who));

  useEffect(() => {
    if (!userId) return undefined;
    return subscribeBroadcast("user:" + userId, [["notifications", key]]);
  }, [userId, key]);

  return useMemo(() => {
    const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["notifications", key] }),
      queryClient.invalidateQueries({ queryKey: ["notifications", "lesemarkierung-offen"] })]).then(() => {}, (e) => console.warn("[glocke] Auffrischung", e));
    // Wortlaut 532 : en mode table, la relecture de la liste part au serveur
    // (3 162 avis pour l'Administrator du staging, quatre pages) ; le magasin
    // la rendait de sa mémoire. Sans ceci, « Zur Kenntnis genommen » restait
    // affiché le temps de la relecture et le geste paraissait sans effet. Le
    // geste se voit tout de suite sur SA cloche ; la relecture qui suit le
    // confirme, ou remet l'état du serveur si l'écriture a échoué.
    const geste = async (patch, nur, tun) => {
      await glockeVorab(queryClient, key, patch, nur);
      try { return await tun(); } finally { await refresh(); }
    };
    const jetzt = () => new Date().toISOString();
    return {
      list: erinnerungMarkieren(letzteMitfahrerAntwort(q.data || []), who),   // K3-FIX-BEISEITE 29.10 : « Erinnerung » seulement là où le serveur prend la Frist (logic.js)
      laedt: q.isLoading,
      // Wortlaut 531 : une liste vraiment LUE (pas le vide du chargement ni
      // celui d'une erreur) — la cloche ne juge une arrivée que sur elle.
      bereit: q.data !== undefined,
      lesemarkierungOffen: lm.data === true,
      fehler: q.error || null,
      refresh,
      markGelesen: (id) => geste((n) => ({ gelesen_am: n.gelesen_am || jetzt() }), id,
        () => notificationsRepository.markGelesen(who, id)),
      markAlleGelesen: () => geste((n) => ({ gelesen_am: n.gelesen_am || jetzt() }), null,
        () => notificationsRepository.markAlleGelesen(who)),
      bestaetigen: (id) => geste((n) => ({ bestaetigt_am: n.bestaetigt_am || jetzt(), gelesen_am: n.gelesen_am || jetzt() }), id,
        () => notificationsRepository.bestaetigen(who, id)),
      // REFINEMENT #11 — Handlungen inline exécutées depuis la cloche.
      ablehnen: (id, grund) => geste((n) => ({ bestaetigt_am: n.bestaetigt_am || jetzt(), gelesen_am: n.gelesen_am || jetzt(),
        abgelehnt_am: n.abgelehnt_am || jetzt(), ...(grund ? { ablehnung_grund: grund } : {}) }), id,
        () => notificationsRepository.ablehnen(who, id, grund)),
      erinnern: async (id, stunden) => { await notificationsRepository.erinnern(who, id, stunden); await refresh(); },
      // ------------------------------------------------------------
      //  04.09.2026 — R7 · LES QUATRE CHEMINS DE RETOUR DE LA CLOCHE.
      //  Trois portes étaient nées la veille SANS aucun appelant d'écran
      //  (garde G8, rouge : `statusKorrigieren`, `markUngelesen`,
      //  `quittungZuruecknehmen`) — une porte que personne ne peut pousser
      //  n'existe pas. Le hook est le chaînon manquant : l'écran ne connaît
      //  pas `who`, il ne connaît que le geste.
      // ------------------------------------------------------------
      markUngelesen: async (id, grund) => {
        await notificationsRepository.markUngelesen(who, id, { grund }); await refresh();
      },
      quittungZuruecknehmen: async (id, grund) => {
        await notificationsRepository.quittungZuruecknehmen(who, id, { grund }); await refresh();
      },
      letzteLesemarkierungZuruecknehmen: async (grund) => {
        const r = await notificationsRepository.letzteLesemarkierungZuruecknehmen(who, { grund });
        await refresh();
        return r;
      },
      ablehnungGrundKorrigieren: async (id, neuerGrund, grund) => {
        await notificationsRepository.ablehnungGrundKorrigieren(who, id, { neuerGrund, grund }); await refresh();
      },
    };
    // key résume `who` (art+id) — l'objet inline peut changer d'identité à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.error, key, lm.data]);
}

// `useUnreadCount` a été RETIRÉ le 08.08 (inventaire des fonctions jamais
// appelées). Il enveloppait `useNotifications` + `zaehleUngelesen` — ce que
// NotificationBell fait déjà, en une ligne, avec la liste qu'il a déjà en
// main. Le brancher aurait ajouté une SECONDE requête pour le même chiffre.
// `zaehleUngelesen` reste la règle, et elle est appelée là où elle sert.
