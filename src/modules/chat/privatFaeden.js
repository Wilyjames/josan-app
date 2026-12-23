// ============================================================
//  A5 (23.12.2026) — LES CONVERSATIONS PRIVÉES DU MITARBEITER, DANS SA LISTE.
//  « ✉ Prénom » dans un chat de Baustelle ouvre un fil privé (chatRepository.direktOeffnen, id d_<fil>_<a>__<b>). Ce fil
//  n'était dans AUCUNE liste : le collègue ne le trouvait qu'en ouvrant le même chantier et en touchant le même prénom.
//  Mesuré dans l'app montée (23.12) : message écrit, rien chez l'autre, ni ligne, ni pastille.
//  Le magasin ne sait pas énumérer ; l'id se CALCULE (n°442) : mes chantiers × mes collègues. Un seul bilan (chat_faden_bilanz,
//  sous les droits du lecteur) dit lesquels existent, leur dernier mot et mes non-lus. Rien n'est écrit.
//  Jamais en vue empruntée (`aus`) : l'écran promet « nur du und diese Person seht diese Nachrichten ».
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sChatBilanz, sGetViele } from "../../lib/storage.js";
import { CHAT_KONV_KEY } from "./repository.js";
import { direktKonvId, chatBilanz } from "./logic.js";
import { clean } from "../../lib/format.js";

export const PRIVAT_MAX = 200;   // borne de chat_faden_bilanz (200 groupes) ; les chantiers actifs passent d'abord (maBaustellen)

/** Mes fils privés possibles : un par chantier-semaine (et ses anciens fragments) et par collègue. Pur. */
export function privatKandidaten(baustellen, name) {
  const out = [], da = new Set();
  if (!clean(name)) return out;
  for (const b of baustellen || []) for (const k of (b && b.teamOhneMich) || []) for (const id of [b.id, ...(b.fragmente || [])]) {
    if (!k || !clean(k.name) || out.length >= PRIVAT_MAX) continue;
    const konvId = direktKonvId(id, name, k.name);
    if (da.has(konvId)) continue;
    da.add(konvId); out.push({ konvId, partner: k.name, schicht: b });
  }
  return out;
}

/** Ceux qui existent vraiment, avec leur dernier mot et mes non-lus. */
export async function privatFaedenLesen(kandidaten, michId, { bilanz = sChatBilanz, viele = sGetViele } = {}) {
  if (!kandidaten.length) return [];
  const b = (await bilanz(kandidaten.map((k) => [CHAT_KONV_KEY(k.konvId)]), michId || null, true)) || kandidaten.map(() => null);
  const offen = kandidaten.map((k, i) => (b[i] ? null : CHAT_KONV_KEY(k.konvId))).filter(Boolean);
  if (offen.length) {   // démo, local, ou un message qui attend encore le réseau : le magasin lui-même
    const w = await viele(offen, null);
    kandidaten.forEach((k, i) => { if (b[i]) return; const s = w && w[CHAT_KONV_KEY(k.konvId)], m = ((s && s.messages) || []).filter(Boolean);
      if (m.length) b[i] = { anzahl: m.length, ungelesen: chatBilanz({ messages: m }, michId).ungelesen, letzte: m[m.length - 1] }; });
  }
  return kandidaten.flatMap((k, i) => (b[i] && b[i].anzahl ? [{ ...k, ungelesen: Number(b[i].ungelesen) || 0, letzterText: clean(b[i].letzte && b[i].letzte.text).slice(0, 160),
    letzterVon: clean(b[i].letzte && b[i].letzte.vonName), letzteTs: (b[i].letzte && b[i].letzte.ts) || null }] : []));
}

/** Le crochet partagé par la liste de Team et la pastille de la barre (une seule lecture). Clé « chat-unread » : relue à chaque message et à chaque lecture. */
export function usePrivatFaeden(baustellen, name, michId, { aus = false } = {}) {
  const kandidaten = useMemo(() => (aus ? [] : privatKandidaten(baustellen, name)), [aus, baustellen, name]);
  const q = useQuery({ queryKey: ["chat-unread", michId || "?", "privat", kandidaten.map((k) => k.konvId).join(",")],
    queryFn: () => privatFaedenLesen(kandidaten, michId), enabled: !aus && !!michId && kandidaten.length > 0 });
  return useMemo(() => ({ liste: q.data || [], fertig: aus || !kandidaten.length || q.isSuccess || q.isError }), [q.data, q.isSuccess, q.isError, aus, kandidaten.length]);
}

/** Le fil dont parle une cloche « Neue Nachricht » : `ziel.konvId`, sinon son id (chat:<fil>:<message>:ma:<id>). null = pas un message de chat. */
export function glockenFaden(n) {
  if (!n || n.typ !== "chat_nachricht") return null;
  const z = n.ziel && typeof n.ziel === "object" ? clean(n.ziel.konvId) : "";
  const m = /^chat:([^:]+):.+/.exec(String(n.quelle_id || n.id || ""));
  const konvId = z || (m ? m[1] : "");
  return konvId ? { konvId, von: clean(n.titel).replace(/^Neue Nachricht:\s*/, "") } : null;
}
