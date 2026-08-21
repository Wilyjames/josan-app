// ============================================================
//  Repository chat par Schicht (PLAN-V2 §2.8, §7-P6). Un fil par Schicht
//  (groupe = équipe) + fils privés entre collègues d'un même Schicht.
//
//  Backends :
//    'kv'     → clés state à PART, coexistent avec les clés v1 (RÉTROCOMPAT :
//               state:msgs — le fil MA↔Disposition — reste INTACT et géré par
//               le legacy ; ce module n'y touche jamais). Un store par fil :
//               `chat:konv:{konvId}` = { messages:[…] } (append-only borné).
//    'tables' → konversationen / nachrichten / konversation_teilnehmer via
//               supabase-js (RLS = participants ; §2.8). Le konvId d'un Schicht
//               est l'uuid résolu depuis schicht_id.
//  Mode DÉMO : backend 'kv' EN MÉMOIRE (sGet/sSet → MEM), seedé par
//  seedeDemoChat(data) — même convention que le Sakra-Kanal (ln/kanalRepository).
// ============================================================
import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { backendFuer } from "../../data/backendFlag.js";
import { baueChatNachricht, sortNachrichten, chatBilanz, maBaustellen, direktKonvId } from "./logic.js";
import { slug, gleicherName } from "../../lib/format.js";

export const CHAT_KONV_KEY = (konvId) => "chat:konv:" + konvId;
export const chatQK = (konvId) => ["chat", konvId];
const CHAT_MAX = 300; // borne de rétention KV par fil

export function chatBackend() {
  if (DEMO) return "kv"; // démo = KV en mémoire (seedé)
  return backendFuer("chat"); // levier local OU d'équipe (System-Health)
}

function invalidate(konvId) {
  try {
    queryClient.invalidateQueries({ queryKey: chatQK(konvId) });
    // Les badges non-lus (useSchichtUnread, queryKey ["chat-unread", …]) doivent
    // suivre CHAQUE senden/alsGelesen — sinon ils restent figés après lecture.
    queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
  } catch { /* hors React */ }
}

// ============================================================
//  Backend KV (sert aussi la démo, en mémoire) — RÉTROCOMPAT : n'écrit jamais
//  state:msgs / chat:{tag} (clés v1 intactes) ; namespace neuf `chat:konv:*`.
// ============================================================
const kv = {
  async nachrichten(konvId) {
    return sortNachrichten(await sGet(CHAT_KONV_KEY(konvId), { messages: [] }));
  },
  async senden(konvId, msg) {
    const t = String((msg && msg.text) || "").trim();
    if (!t && !(msg && (msg.dateiName || msg.dateiId))) return { leer: true };
    const store = await sGet(CHAT_KONV_KEY(konvId), { messages: [] });
    const neu = baueChatNachricht(msg);
    const messages = [...((store && store.messages) || []), neu].slice(-CHAT_MAX);
    await sSet(CHAT_KONV_KEY(konvId), { ...store, messages });
    // Index incrémental pour le BACKUP (audit 23.07 : les chat:konv:* étaient
    // perdus à la restauration — pas d'API de listage). Best-effort.
    try{const idx=await sGet("state:chatindex",[]);
      if(!idx.includes(konvId))await sSet("state:chatindex",[...idx,konvId]);}catch{/* noop */}
    invalidate(konvId);
    return { msg: neu };
  },
  async alsGelesen(konvId, michId) {
    if (!michId) return;
    const store = await sGet(CHAT_KONV_KEY(konvId), { messages: [] });
    let geaendert = false;
    const messages = ((store && store.messages) || []).map((m) => {
      if (m.vonId === michId) return m;
      const gel = m.gelesenVon || [];
      if (gel.includes(michId)) return m;
      geaendert = true;
      return { ...m, gelesenVon: [...gel, michId] };
    });
    if (!geaendert) return;
    await sSet(CHAT_KONV_KEY(konvId), { ...store, messages });
    invalidate(konvId);
  },
  async bilanz(konvId, michId) {
    return chatBilanz(await sGet(CHAT_KONV_KEY(konvId), { messages: [] }), michId);
  },
  /** KV : le konvId d'un Schicht EST l'id logique (déjà calculé côté client). */
  async schichtKonvId(schicht) { return schicht.id; },
  /** KV : ouvre/retrouve un fil privé — id déterministe, aucune écriture serveur. */
  async direktOeffnen({ schichtId, michName, partnerName }) {
    return direktKonvId(schichtId, michName, partnerName);
  },
};

// ============================================================
//  Backend TABLES — konversationen/nachrichten (RLS = participants).
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

// Bascule 24.07 — résolution des konvIds LOGIQUES (KV) vers l'uuid tables :
//   s_<slugTag>_b<bi>_t<d> → schichten.source_key plan:<tag>:b<bi>:t<d>
//                            → konversationen (typ schicht, ref_id)
//   d_…                    → konversationen (typ direkt, titel 'kv:<konvId>' —
//                            marqueur posé par le backfill Phase 4)
//   b_<slugTag>_b<bi>      → konversationen (typ gruppe, titel '<Baustelle> · <tag>')
//   uuid                   → tel quel.
// null = pas (encore) de fil tables → la façade retombe sur le KV.
const konvUuidCache = new Map();
async function konvUuid(konvId) {
  const s = String(konvId || "");
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return s;
  if (konvUuidCache.has(s)) return konvUuidCache.get(s);
  let uuid = null;
  try {
    const supabase = await sb();
    const sm = s.match(/^s_(.+)_b(\d+)_t(\d+)$/);
    const bm = s.match(/^b_(.+)_b(\d+)$/);
    if (sm || bm) {
      const idx = (await sGet("plan:index", [])) || [];
      const tag = idx.find((t) => slug(t) === (sm ? sm[1] : bm[1]));
      if (tag && sm) {
        const { data: sch } = await supabase.from("schichten").select("id")
          .eq("source_key", `plan:${tag}:b${sm[2]}:t${sm[3]}`).maybeSingle();
        if (sch) {
          const { data: k } = await supabase.from("konversationen").select("id")
            .eq("typ", "schicht").eq("ref_id", sch.id).maybeSingle();
          uuid = (k && k.id) || null;
        }
      } else if (tag && bm) {
        const { unpackWeek } = await import("../../lib/woche.js");
        const w = unpackWeek((await sGet("plan:week:" + tag, null)) || { blocks: [] });
        const block = (w.blocks || [])[Number(bm[2])];
        const titel1 = block
          ? ((block.titles || []).find(Boolean) || block.addr || `Baustelle ${Number(bm[2]) + 1}`)
          : `Baustelle ${Number(bm[2]) + 1}`;
        const { data: k } = await supabase.from("konversationen").select("id")
          .eq("typ", "gruppe").eq("titel", `${titel1} · ${tag}`).maybeSingle();
        uuid = (k && k.id) || null;
      }
    } else if (s.startsWith("d_")) {
      const { data: k } = await supabase.from("konversationen").select("id")
        .eq("typ", "direkt").eq("titel", "kv:" + s).maybeSingle();
      uuid = (k && k.id) || null;
    }
  } catch { uuid = null; }
  konvUuidCache.set(s, uuid);
  return uuid;
}

const tables = {
  async nachrichten(konvId) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.nachrichten(konvId); // pas de fil tables → KV
    const supabase = await sb();
    const { data, error } = await supabase.from("nachrichten")
      .select("id,konversation_id,autor_id,text,datei_id,gepinnt,created_at")
      .eq("konversation_id", kid)
      .order("created_at", { ascending: true })
      .limit(CHAT_MAX);
    if (error) throw new Error("nachrichten: " + error.message);
    return (data || []).map((r) => ({
      id: r.id, text: r.text || "", vonId: r.autor_id, vonName: null,
      ts: r.created_at, dateiName: r.datei_id ? "Datei" : null, gepinnt: !!r.gepinnt, gelesenVon: [],
    }));
  },
  async senden(konvId, msg) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.senden(konvId, msg); // pas de fil tables → KV
    const supabase = await sb();
    const zeile = { konversation_id: kid, text: (msg && msg.text) || null };
    if (msg && msg.dateiId) zeile.datei_id = msg.dateiId;
    const { error } = await supabase.from("nachrichten").insert(zeile); // autor forcé par trigger
    if (error) throw new Error("nachrichten (senden): " + error.message);
    // Miroir KV best-effort (rollback d'équipe possible sans perte de fil).
    kv.senden(konvId, msg).catch(() => { /* le fil tables reste la référence */ });
    invalidate(konvId);
    return { ok: true };
  },
  async alsGelesen(konvId, michId) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.alsGelesen(konvId, michId);
    const supabase = await sb();
    const { data: auth } = await supabase.auth.getUser();
    const uid = auth && auth.user && auth.user.id;
    if (!uid) return;
    await supabase.from("konversation_teilnehmer")
      .update({ letzte_lesung_am: new Date().toISOString() })
      .eq("konversation_id", kid).eq("profil_id", uid);
  },
  async bilanz(konvId, michId) {
    const kid = await konvUuid(konvId);
    if (!kid) return kv.bilanz(konvId, michId);
    // Approximation : messages postérieurs à letzte_lesung_am du lecteur.
    const supabase = await sb();
    const { data: auth } = await supabase.auth.getUser();
    const uid = auth && auth.user && auth.user.id;
    const { data: t } = await supabase.from("konversation_teilnehmer")
      .select("letzte_lesung_am").eq("konversation_id", kid).eq("profil_id", uid).maybeSingle();
    const seit = t && t.letzte_lesung_am;
    let q = supabase.from("nachrichten").select("id", { count: "exact", head: true })
      .eq("konversation_id", kid).neq("autor_id", uid);
    if (seit) q = q.gt("created_at", seit);
    const { count } = await q;
    return { gesamt: 0, ungelesen: count || 0 };
  },
  /** TABLES : résout l'uuid de la konversation du Schicht (créée par trigger). */
  async schichtKonvId(schicht) {
    if (!schicht.dbId) return schicht.id; // pas encore migré : repli id logique
    const supabase = await sb();
    const { data } = await supabase.from("konversationen")
      .select("id").eq("typ", "schicht").eq("ref_id", schicht.dbId).maybeSingle();
    return (data && data.id) || null;
  },
  /** TABLES : RPC serveur (contrôle collègue + garde 2 participants). */
  async direktOeffnen({ partnerProfilId }) {
    const supabase = await sb();
    const { data, error } = await supabase.rpc("direkt_konversation_oeffnen", { p_partner_profil: partnerProfilId });
    if (error) throw new Error("direkt: " + error.message);
    return data;
  },
};

// ============================================================
//  Façade
// ============================================================
const backends = { kv, tables };

const _chatRepositoryRoh = {
  async nachrichten(konvId) { return backends[chatBackend()].nachrichten(konvId); },
  async senden(konvId, msg) { return backends[chatBackend()].senden(konvId, msg); },
  async alsGelesen(konvId, michId) { return backends[chatBackend()].alsGelesen(konvId, michId); },
  async bilanz(konvId, michId) { return backends[chatBackend()].bilanz(konvId, michId); },
  async schichtKonvId(schicht) { return backends[chatBackend()].schichtKonvId(schicht); },
  async direktOeffnen(args) { return backends[chatBackend()].direktOeffnen(args); },

  /** Audit 23.07 — dupB insère un bloc à `abBi` : les ids de chat portent
   *  l'INDEX du bloc → tous les fils bi ≥ abBi de la semaine glissent de +1,
   *  sinon ils s'attachent à la MAUVAISE Baustelle. Ordre descendant = pas de
   *  collision. Best-effort (les fils antérieurs à state:chatindex restent). */
  async bloeckeVerschieben(weekTag, abBi) {
    const slugTag = slug(weekTag);
    const idx = await sGet("state:chatindex", []);
    if (!Array.isArray(idx) || !idx.length) return 0;
    const parse = (id) => {
      const d = String(id || "").match(/^d_([bs]_.+?_b\d+(?:_t\d+)?)_(.+)$/);
      const basis = d ? d[1] : String(id || "");
      const m = basis.match(/^([bs]_(.+)_b)(\d+)((?:_t\d+)?)$/);
      return m ? { prefix: m[1], slugTag: m[2], bi: Number(m[3]), rest: m[4], paar: d ? d[2] : null } : null;
    };
    const moves = [];
    const indexNeu = idx.map((id) => {
      const p = parse(id);
      if (!p || p.slugTag !== slugTag || p.bi < abBi) return id;
      const nach = p.paar ? `d_${p.prefix}${p.bi + 1}${p.rest}_${p.paar}` : `${p.prefix}${p.bi + 1}${p.rest}`;
      moves.push({ von: id, nach, bi: p.bi });
      return nach;
    });
    if (!moves.length) return 0;
    moves.sort((a, b) => b.bi - a.bi); // du plus grand index vers le plus petit
    for (const m of moves) {
      const store = await sGet(CHAT_KONV_KEY(m.von), null);
      if (store != null) await sSet(CHAT_KONV_KEY(m.nach), store);
      await sSet(CHAT_KONV_KEY(m.von), null);
    }
    await sSet("state:chatindex", indexNeu);
    queryClient.invalidateQueries({ queryKey: ["chat"] });
    queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    return moves.length;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const chatRepository = seriellesRepository("chat:schreiben", _chatRepositoryRoh);

// ============================================================
//  Seed DÉMO — Daniel Hebinger, 2 Schichten AVEC équipe → 2 chats de groupe
//  (messages de l'équipe) + 1 conversation PRIVÉE avec un collègue de son
//  Schicht. Idempotent (flag `demo` sur le 1er message d'un fil).
// ============================================================
export async function seedeDemoChat(data, michName = "Daniel Hebinger") {
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  // Un fil par Baustelle (Wortlaut 19.07) — le seed suit la même unité de chat.
  const schichten = maBaustellen(data, michName, heute);
  // Les Baustellen AVEC coéquipier(s) — un chat de groupe n'a de sens qu'à ≥ 2.
  const mitTeam = schichten.filter((s) => s.teamOhneMich.length >= 1);
  const ziele = mitTeam.slice(0, 2); // 2 chats de groupe seedés
  const mk = (o) => ({ ...baueChatNachricht(o), demo: true });
  const t = (min) => new Date(Date.now() - min * 60000).toISOString();
  const michId = (maByNameSafe(data, michName) || {}).id || "daniel-hebinger";

  for (const [idx, s] of ziele.entries()) {
    const key = CHAT_KONV_KEY(s.id);
    // sGet est ASYNCHRONE — sans await, le test d'idempotence lisait une
    // Promise et chaque relance de la démo écrasait les messages utilisateur.
    const store = await sGet(key, { messages: [] });
    const apply = (cur) => {
      if (cur && Array.isArray(cur.messages) && cur.messages.some((m) => m.demo)) return cur; // déjà semé
      const kollege = s.teamOhneMich[0];
      const kId = (maByNameSafe(data, kollege.name) || {}).id || kollege.name;
      const messages = idx === 0 ? [
        mk({ text: `Servus zusammen 👋 — Treffpunkt für ${s.baustelle} steht. Ich bin 15 Min früher da.`,
          vonName: kollege.name, vonId: kId, ts: t(180) }),
        mk({ text: "Top, danke! Ich bringe die Absperrung mit. Bis gleich.",
          vonName: michName, vonId: michId, ts: t(150) }),
        mk({ text: "Wetter soll passen. Handschuhe nicht vergessen 🧤",
          vonName: kollege.name, vonId: kId, ts: t(60) }),
      ] : [
        mk({ text: `Für ${s.baustelle}: Zufahrt ist die Ostseite, Schranke ist offen.`,
          vonName: kollege.name, vonId: kId, ts: t(240) }),
        mk({ text: "Alles klar, ich fahre direkt zur Ostseite. Danke dir!",
          vonName: michName, vonId: michId, ts: t(210) }),
      ];
      return { ...(cur || {}), messages: [...((cur && cur.messages) || []), ...messages] };
    };
    const neu = apply(store);
    if (neu !== store) await sSet(key, neu);
    invalidate(s.id);
  }

  // 1 conversation PRIVÉE : Daniel ↔ 1er collègue de son 1er Schicht en équipe.
  if (ziele.length) {
    const s = ziele[0];
    const kollege = s.teamOhneMich[0];
    const kId = (maByNameSafe(data, kollege.name) || {}).id || kollege.name;
    const dId = direktKonvId(s.id, michName, kollege.name);
    const key = CHAT_KONV_KEY(dId);
    const store = await sGet(key, { messages: [] });
    if (!(store && store.messages && store.messages.some((m) => m.demo))) {
      const messages = [
        mk({ text: `Hey ${michName.split(" ")[0]}, kannst du mich morgen mitnehmen? 🚗`,
          vonName: kollege.name, vonId: kId, ts: t(120) }),
        mk({ text: "Klar, ich hol dich um 05:30 ab. Passt das?",
          vonName: michName, vonId: michId, ts: t(90) }),
        mk({ text: "Perfekt, danke dir! 🙏", vonName: kollege.name, vonId: kId, ts: t(45) }),
      ];
      await sSet(key, { ...(store || {}), messages: [...((store && store.messages) || []), ...messages] });
      invalidate(dId);
    }
  }
  return ziele.map((s) => s.id);
}

function maByNameSafe(data, name) {
  // n°321 : cette fonction est un `maByName` local, et elle répondait à
  // l'octet près pendant que l'autorité de `lib/lohn.js` répond `gleicherName`
  // (n°320). Deux réponses à la même question — le piège du n°319, une
  // troisième fois. Même règle ici, sans rien élargir d'autre.
  const list = (data && data.stammdaten && data.stammdaten.mitarbeiter) || [];
  return list.find((m) => m && gleicherName(m.name, name)) || null;
}
