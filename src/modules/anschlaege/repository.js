// ============================================================
//  Repository Schwarzes Brett (Anschläge) — PLAN-V2 §2.8 / §7-P6.
//  Deux stores KV : state:anschlaege = { items:[…] } et
//  state:anschlag_lesungen = { [anschlagId]: { [leserId]: iso } }.
//  Coexiste avec le legacy (state:brett / state:brettack) qu'il MIGRE une
//  fois (idempotent), sans jamais réécrire les clés v1.
//
//  Backend : 'kv' (sert aussi la démo, en mémoire). Realtime : topic Broadcast
//  « anschlaege » → invalidation debouncée (§1.3).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { isoDay } from "../../lib/dates.js";
import { baueAnschlag, migriereBrett } from "./logic.js";

export const ANSCHLAEGE_KEY = "state:anschlaege";
export const LESUNGEN_KEY = "state:anschlag_lesungen";
export const ANSCHLAEGE_QK = ["anschlaege", "state"];
export const LESUNGEN_QK = ["anschlaege", "lesungen"];
export const ANSCHLAEGE_TOPIC = "anschlaege";
const MAX = 200; // borne de rétention KV

function invalidate() {
  try {
    queryClient.invalidateQueries({ queryKey: ANSCHLAEGE_QK });
    queryClient.invalidateQueries({ queryKey: LESUNGEN_QK });
  } catch { /* hors React */ }
}

const _anschlaegeRepositoryRoh = {
  async list() { return sGet(ANSCHLAEGE_KEY, { items: [] }); },
  async lesungen() { return sGet(LESUNGEN_KEY, {}); },

  /** Créer une annonce. */
  async erstellen({ titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle }) {
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const a = baueAnschlag({ titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle });
    if (!a.titel && !a.text) return { store, leer: true };
    const items = [...((store && store.items) || []), a].slice(-MAX);
    const neu = { ...store, items };
    await sSet(ANSCHLAEGE_KEY, neu);
    invalidate();
    return { store: neu, anschlag: a };
  },

  /** Supprimer une annonce (+ ses accusés). */
  async loeschen({ id }) {
    if (!id) return;
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const items = ((store && store.items) || []).filter((a) => a.id !== id);
    await sSet(ANSCHLAEGE_KEY, { ...store, items });
    const les = await sGet(LESUNGEN_KEY, {});
    if (les && les[id]) { const rest = { ...les }; delete rest[id]; await sSet(LESUNGEN_KEY, rest); }
    invalidate();
    return { ok: true };
  },

  /** Marquer une annonce lue par ce lecteur (idempotent). */
  async alsGelesen({ id, leserId, wann }) {
    if (!id || !leserId) return;
    const les = await sGet(LESUNGEN_KEY, {});
    const fuer = (les && les[id]) || {};
    if (fuer[leserId]) return { store: les };
    const neu = { ...(les || {}), [id]: { ...fuer, [leserId]: wann || new Date().toISOString() } };
    await sSet(LESUNGEN_KEY, neu);
    invalidate();
    return { store: neu };
  },

  /** Migration unique du legacy Schwarzes Brett vers les Anschläge (idempotent).
   *  Ne touche PAS state:brett/state:brettack (rétrocompat legacy). */
  async migriereVomLegacy() {
    const brett = await sGet("state:brett", []);
    const brettAck = await sGet("state:brettack", {});
    if (!brett || !brett.length) return { migriert: 0 };
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const les = await sGet(LESUNGEN_KEY, {});
    const r = migriereBrett(brett, brettAck, store, les);
    if (r.migriert > 0) {
      await sSet(ANSCHLAEGE_KEY, { ...store, items: r.items });
      await sSet(LESUNGEN_KEY, r.lesungen);
      invalidate();
    }
    return { migriert: r.migriert };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const anschlaegeRepository = seriellesRepository(ANSCHLAEGE_KEY, _anschlaegeRepositoryRoh, { nurLesen: ["list", "lesungen"] });

// ============================================================
//  Seed DÉMO — 2 annonces au Schwarzes Brett dont 1 CIBLÉE (Sakras).
//  Idempotent (flag `demo` sur les items seedés).
// ============================================================
export function seedeDemoAnschlaege() {
  const store = sGet(ANSCHLAEGE_KEY, { items: [] });
  if (store && Array.isArray(store.items) && store.items.some((a) => a.demo)) return store; // déjà semé
  const t = (min) => new Date(Date.now() - min * 60000).toISOString();
  const inTagen = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return isoDay(x); };
  const mk = (o) => ({ ...baueAnschlag(o), demo: true });
  const items = [
    mk({ titel: "Betriebsversammlung am Freitag", zielgruppe: "alle",
      text: "Liebe Kolleginnen und Kollegen, am Freitag um 15:00 Uhr findet unsere Betriebsversammlung im Lager statt. Bitte pünktlich erscheinen — es geht um die Planung des nächsten Quartals.",
      von: "Geschäftsführung", vonRolle: "chefin", gueltigBis: inTagen(7), ts: t(600) }),
    mk({ titel: "Leistungsnachweise: neue Frist", zielgruppe: ["sakra"],
      text: "An alle Sakras: Bitte die Leistungsnachweise künftig bis spätestens Freitag 12:00 Uhr hochladen. Danke für eure Mithilfe!",
      von: "LN-Management", vonRolle: "lnb", gueltigBis: inTagen(14), ts: t(120) }),
  ];
  const neu = { ...(store || {}), items: [...((store && store.items) || []), ...items] };
  sSet(ANSCHLAEGE_KEY, neu);
  invalidate();
  return neu;
}
