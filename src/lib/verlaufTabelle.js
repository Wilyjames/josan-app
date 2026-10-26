// ============================================================
//  P15 (audit Welle 2, 26.10.2026) — LE JOURNAL DANS SA TABLE.
//
//  POURQUOI. Mesuré en Production (lecture seule, pg_stat depuis le 22.10) :
//  `state:eventlog` réécrit 66 951 fois, `state:eventlog_stand` 55 898 fois,
//  des tranches d'archive de 5 Mo réécrites des centaines de fois ; les
//  lectures de app_state par clé = 53 % du temps de la base. Chaque geste
//  relisait et réécrivait la ligne ENTIÈRE.
//
//  CE QUE CE MODULE FAIT. Une entrée = une ligne de public.event_log, par deux
//  portes serveur (migration 20261026200700) :
//   · `verlauf_anhaengen` — append-only, idempotent par l'id de l'entrée (un
//     rejeu de la file hors ligne ne double jamais), auteur posé par le
//     serveur ;
//   · `verlauf_seite` — lecture paginée (keyset), même règle de lecture que
//     le KV du journal.
//
//  LE CHEMIN SE CHOISIT PAR `app_config.read_from.verlauf` (backendFlag.js,
//  `modusFuer`) : 'kv' (rien ne change), 'dual' (KV + table, lecture unie),
//  'tables' (la table seule à l'écriture ; l'ancien format est TOUJOURS lu, et
//  une écriture refusée par la table retombe au KV — rien ne se perd).
//  Le retour en arrière = remettre le drapeau ; le KV n'est jamais vidé ici.
// ============================================================
import { istTeamModus, DEMO } from "./storage.js";
import { modusFuer } from "../data/backendFlag.js";

export const VERLAUF_DOMAENE = "verlauf";
/** Plafond d'une lecture entière (pages de 500) : au-delà, on le DIT. */
export const TABELLE_LESE_MAX = 5000;
/** La fenêtre vive (verlaufListe) couvre ces jours ; plus vieux = archive. */
export const LIVE_TAGE = 14;

async function sb() {
  const m = await import("../supabase.js");
  return m.supabase;
}

/** Le mode du journal pour CE poste : la table n'existe qu'en équipe. */
export function verlaufModus() {
  if (DEMO || !istTeamModus()) return "kv";
  try { return modusFuer(VERLAUF_DOMAENE); } catch { return "kv"; }
}

/** Ce que la table reçoit d'une entrée du client (mêmes champs, rien de plus). */
export function zeileAusEintrag(ev) {
  return {
    id: ev.id, ts: ev.ts, domaene: ev.domaene, aktion: ev.aktion,
    akteur: ev.akteur ?? null, rolle: ev.rolle ?? null, ref: ev.ref ?? null,
    vorher: ev.vorher ?? null, nachher: ev.nachher ?? null, grund: ev.grund ?? null,
    details: ev.details ?? null, dateien: ev.dateien ?? null, demo: !!ev.demo,
  };
}

/** Une ligne de `verlauf_seite` redevient une entrée telle que les vingt
 *  lecteurs la connaissent (forme du KV). `_server` garde le curseur. */
export function eintragAusZeile(z) {
  const e = {
    id: z.id, ts: typeof z.ts === "string" ? new Date(z.ts).toISOString() : z.ts,
    domaene: z.domaene, aktion: z.aktion, akteur: z.akteur, rolle: z.rolle ?? null,
    ref: z.ref ?? null, details: z.details ?? null, demo: !!z.demo,
  };
  if (z.vorher != null || z.nachher != null) { e.vorher = z.vorher; e.nachher = z.nachher; }
  if (z.grund) e.grund = z.grund;
  if (Array.isArray(z.dateien) && z.dateien.length) e.dateien = z.dateien;
  Object.defineProperty(e, "_server", { value: { id: z.server_id, ts: z.ts }, enumerable: false });
  return e;
}

/** Écrit des entrées dans la table. Lève sur refus : l'appelant décide du repli. */
export async function tabelleAnhaengen(eintraege) {
  const liste = (Array.isArray(eintraege) ? eintraege : [eintraege]).map(zeileAusEintrag);
  const supabase = await sb();
  const { data, error } = await supabase.rpc("verlauf_anhaengen", { p_eintraege: liste });
  if (error) throw Object.assign(new Error("verlauf_anhaengen : " + (error.message || error.code)), { cause: error });
  return data || { neu: 0, bereits: 0 };
}

/** Lit la table, page après page, jusqu'à `max` entrées. Rend
 *  `{ eintraege, abgeschnitten }`, le plus récent d'abord. */
export async function tabelleLesen({ domaene = null, von = null, bis = null, ref = null, max = TABELLE_LESE_MAX } = {}) {
  const supabase = await sb();
  const out = [];
  let vorAm = null, vorId = null;
  for (;;) {
    const limit = Math.min(500, max - out.length);
    if (limit <= 0) return { eintraege: out, abgeschnitten: true };
    const { data, error } = await supabase.rpc("verlauf_seite", {
      p_domaene: domaene, p_von: von, p_bis: bis, p_ref: ref, p_vor_am: vorAm, p_vor_id: vorId, p_limit: limit,
    });
    if (error) throw Object.assign(new Error("verlauf_seite : " + (error.message || error.code)), { cause: error });
    const zeilen = Array.isArray(data) ? data : [];
    for (const z of zeilen) out.push(eintragAusZeile(z));
    if (zeilen.length < limit) return { eintraege: out, abgeschnitten: false };
    const letzte = zeilen[zeilen.length - 1];
    vorAm = letzte.ts; vorId = letzte.server_id;
  }
}

/** L'UNION des deux formes, sans doublon (l'id de l'entrée), le plus récent
 *  d'abord. À égalité d'horodatage, l'ordre du KV est gardé (il dit l'ordre
 *  d'écriture ; voir verlaufListe). */
export function vereinigen(ausKv, ausTabelle) {
  const gesehen = new Set();
  const kv = [];
  for (const e of ausKv || []) {
    if (!e) continue;
    if (e.id != null) gesehen.add(String(e.id));
    kv.push(e);
  }
  const neu = (ausTabelle || []).filter((e) => e && !gesehen.has(String(e.id)));
  if (!neu.length) return kv;
  const out = [];
  let i = 0, j = 0;
  const ts = (e) => String((e && e.ts) || "");
  while (i < kv.length || j < neu.length) {
    if (j >= neu.length || (i < kv.length && ts(kv[i]) >= ts(neu[j]))) out.push(kv[i++]);
    else out.push(neu[j++]);
  }
  return out;
}

/** La borne entre fenêtre vive et archive, côté table (ISO). */
export function liveGrenze(jetzt = Date.now()) {
  return new Date(jetzt - LIVE_TAGE * 86400000).toISOString();
}
